"""Hậu kiểm các danh sách đã chốt ở hạn mức 10%, không huấn luyện hay chọn bù.

Chạy python tools/sensitivity.py.
Đọc outputs/scored_orders.csv, vietnam/ranking.csv và vietnam/rolling.csv.
"""
from argparse import ArgumentParser
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]


def daily_picks(data, date):
    """Chọn riêng từng ngày, dùng cùng hạn mức cho hai chính sách."""
    budget = data.groupby(date)["order_id"].transform("size") // 10
    return data.risk_rank <= budget, data.due_rank <= budget


def overlap(data, label, risk, due):
    """Số mã và số ca trễ trong bốn tập rời nhau của hai chính sách."""
    assert data.order_id.is_unique and risk.sum() == due.sum()
    groups = {"both": risk & due, "risk_only": risk & ~due,
              "due_only": ~risk & due, "neither": ~risk & ~due}
    for group, mask in groups.items():
        yield {"scenario": label, "selection": group, "n_orders": int(mask.sum()),
               "n_late": int(data.loc[mask, "late"].sum())}


def warning_time(orders, trace):
    """Dùng thời điểm mở lượt thực tế của từng chính sách, không làm tròn."""
    data = orders.copy()
    for policy in ("risk", "due"):
        times = trace.set_index(policy + "_id").review_at
        assert times.index.is_unique and times.index.isin(data.order_id).all()
        reviewed = data.order_id.map(times)
        chosen = reviewed.notna()
        assert ((reviewed[chosen] >= data.created[chosen])
                & (reviewed[chosen] < data.due[chosen])
                & (reviewed[chosen] < data.delivered[chosen])).all()
        data[policy + "_minutes"] = (data.due - reviewed).dt.total_seconds() / 60
    return data


def timing_summary(timed, thresholds=(0, 15, 30, 60)):
    """Đếm cảnh báo trúng khi còn ít nhất h phút và giữ nguyên số lượt đã dùng."""
    hits = timed.late.eq(1)
    for minutes in thresholds:
        early = {p: timed[p + "_minutes"].ge(minutes) for p in ("risk", "due")}
        by_policy = {p: int((early[p] & hits).sum()) for p in early}
        yield {"min_minutes": minutes,
               "n_checked_per_policy": int(timed.risk_minutes.notna().sum()),
               "n_late": int(hits.sum()),
               "due_late": by_policy["due"], "risk_late": by_policy["risk"],
               "difference_risk_minus_due": by_policy["risk"] - by_policy["due"],
               "both_late": int((early["risk"] & early["due"] & hits).sum()),
               "due_recall": by_policy["due"] / hits.sum(),
               "risk_recall": by_policy["risk"] / hits.sum()}


def main(root, out):
    olist = pd.read_csv(root / "outputs/scored_orders.csv")
    vn = pd.read_csv(root / "vietnam/ranking.csv", parse_dates=["created", "due", "delivered"])
    trace = pd.read_csv(root / "vietnam/rolling.csv", parse_dates=["review_at"])
    assert np.array_equal(vn.late, (vn.delivered > vn.due).astype(int))
    timed = warning_time(vn, trace)
    rows = [
        *overlap(olist, "olist_daily", *daily_picks(olist, "purchase_date")),
        *overlap(vn, "vn_daily", *daily_picks(vn, "date")),
        *overlap(timed, "vn_rolling", timed.risk_minutes.notna(), timed.due_minutes.notna()),
    ]
    table = pd.DataFrame(rows)
    timing = pd.DataFrame(timing_summary(timed))
    late = timed.loc[timed.late.eq(1)]
    medians = late[["risk_minutes", "due_minutes"]].median()
    out.mkdir(parents=True, exist_ok=True)
    table.to_csv(out / "policy_overlap_10.csv", index=False)
    timing.to_csv(out / "vn_warning_time.csv", index=False)
    print(table.to_string(index=False))
    print(timing.to_string(index=False))
    print("Trung vị số phút còn lại ở các đơn trễ được chọn:")
    print(medians.to_string())
    same = late.dropna(subset=["risk_minutes", "due_minutes"])
    print(f"Trong {len(same)} đơn trễ cả hai cùng chọn, mô hình báo sớm hơn "
          f"{(same.risk_minutes > same.due_minutes).sum()} đơn, "
          f"cùng lúc {(same.risk_minutes == same.due_minutes).sum()} đơn, "
          f"muộn hơn {(same.risk_minutes < same.due_minutes).sum()} đơn.")


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=ROOT, help="Thư mục ShipSense")
    parser.add_argument("--out", type=Path, help="Thư mục kết quả, mặc định là outputs")
    args = parser.parse_args()
    main(args.root, args.out or args.root / "outputs")
