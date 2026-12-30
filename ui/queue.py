"""Data contract for the interactive console. Keep outcome fields out of reviews."""
import base64
import json
from pathlib import Path

import pandas as pd

from ui.review import BUDGETS, STATUSES, database, load_orders, prioritize, save_review, to_csv, with_reviews

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "outputs"
DEMO = "2017-03-20"
DEFAULT = "2018-05-15"


def records(frame):
    return frame.to_dict(orient="records")


def load_sources():
    orders = pd.concat([load_orders(OUT / filename) for filename in
                        ("scored_orders.csv", f"demo_{DEMO}.csv")], ignore_index=True)
    brazil = pd.read_csv(OUT / "policy_metrics.csv").query("split=='test'").assign(mode="daily")
    vietnam = pd.read_csv(ROOT / "vietnam/metrics.csv").rename(columns={"n_checked": "n_selected"})
    daily = pd.read_csv(OUT / "daily_metrics.csv").query("split=='test'")
    vn = pd.read_csv(ROOT / "vietnam/ranking.csv")
    rolling = pd.read_csv(ROOT / "vietnam/rolling.csv")
    trends = {"br": {}, "vn": {}}
    for b in BUDGETS:
        br = daily[daily.budget == b].rename(columns={"purchase_date": "date"})
        trends["br"][str(b)] = records(br[["date", "risk", "due"]])
        limit = vn.daily_n * b // 100
        v = vn.assign(risk=vn.late * (vn.risk_rank <= limit), due=vn.late * (vn.due_rank <= limit))
        trends["vn"][str(b)] = records(v.groupby("date", as_index=False)[["risk", "due"]].sum())
    chosen = rolling.groupby("date")[["risk_late", "due_late"]].sum()
    chosen = chosen.reindex(sorted(vn.date.unique()), fill_value=0).rename(
        columns={"risk_late": "risk", "due_late": "due"})
    trends["vn"]["rolling"] = records(chosen.reset_index())
    shared = {
        "calendar": orders.groupby("purchase_date").size().to_dict(),
        "states": json.loads((ROOT / "ui/assets/brazil.json").read_text(encoding="utf-8")),
        "metrics": {"br": records(brazil), "vn": records(vietnam)},
        "trends": trends,
        "statuses": STATUSES, "budgets": BUDGETS, "demo": DEMO,
    }
    return orders, shared


def daily_queue(orders, date):
    day = orders[orders.purchase_date == date]
    if day.empty:
        raise ValueError("Ngày này không có trong dữ liệu.")
    return prioritize(day, max(BUDGETS))


def apply_action(event, orders, path, date):
    """Validate every mutating client request against the server-side ranking."""
    action = event.get("action")
    if action == "save":
        if event.get("budget") not in BUDGETS:
            raise ValueError("Tỷ lệ không hợp lệ.")
        day = orders[orders.purchase_date == date]
        selected = prioritize(day, event["budget"])
        if event.get("order_id") not in selected.order_id.values:
            raise ValueError("Đơn nằm ngoài danh sách đã chọn.")
        if not isinstance(event.get("note"), str) or not isinstance(event.get("id"), int):
            raise ValueError("Nội dung phiếu không hợp lệ.")
        save_review(path, event["order_id"], event.get("status"), event["note"], event["id"])
        return date, "Đã lưu kết quả kiểm tra."
    if action == "refresh":
        return date, "Đã tải lại trạng thái."
    if action == "date" and event.get("date") in orders.purchase_date.values:
        return event["date"], ""
    raise ValueError("Yêu cầu không hợp lệ. Hãy kiểm tra ngày và thử lại.")


def payload(orders, shared, date, path):
    selected = with_reviews(path, daily_queue(orders, date))
    journal = {}
    ids = selected.order_id.to_list()
    if ids:
        qs = ",".join("?" for _ in ids)
        with database(path) as db:
            for row in db.execute(
                f"SELECT order_id, status, note, saved_utc FROM reviews WHERE order_id IN ({qs}) ORDER BY id DESC",
                ids,
            ):
                journal.setdefault(row["order_id"], []).append(dict(row))
    n = shared["calendar"][date]
    exports = {str(b): base64.b64encode(to_csv(selected.head(n * b // 100))).decode()
               for b in BUDGETS}
    return {**shared, "date": date, "orders": records(selected), "history": journal, "exports": exports}
