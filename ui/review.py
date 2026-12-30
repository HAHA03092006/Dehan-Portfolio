"""Pure ranking, export and SQLite review operations for the Streamlit app."""
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
import sqlite3

import pandas as pd


BUDGETS = (5, 10, 20)
PENDING, CHECKED, ESCALATED = "Chưa kiểm tra", "Đã kiểm tra", "Chuyển trưởng ca"
STATUSES = (PENDING, CHECKED, ESCALATED)
# Labels, actual delivery times and rankings based on other policies are excluded.
FIELDS = (
    "order_id", "purchase_at", "purchase_date", "due_date", "origin_state",
    "destination_state", "days_to_due", "item_count", "freight_value",
    "route_count", "route_median_days", "slack_days", "risk_score",
)


def load_orders(path):
    data = pd.read_csv(
        path, usecols=list(FIELDS), dtype={"order_id": str}, float_precision="round_trip"
    )
    if data.empty or data.order_id.isna().any() or data.order_id.duplicated().any():
        raise ValueError("Danh sách rỗng, thiếu mã đơn hoặc có mã đơn trùng nhau.")
    if not data.risk_score.between(0, 1).all():
        raise ValueError("Điểm rủi ro phải nằm trong khoảng từ 0 đến 1.")
    for col in ["purchase_date", "due_date", "purchase_at"]:
        values = pd.to_datetime(data[col], errors="raise")
        if values.isna().any():
            raise ValueError("Thiếu ngày đặt hoặc hẹn giao.")
        data[col] = values.dt.strftime("%Y-%m-%d %H:%M:%S" if col == "purchase_at" else "%Y-%m-%d")
    if (data.purchase_at.str[:10] != data.purchase_date).any():
        raise ValueError("Ngày đặt không khớp với thời điểm đặt đơn.")
    return data


def prioritize(day, budget):
    """Input must represent one day. Break ties before truncating the list."""
    if budget not in BUDGETS:
        raise ValueError("Chỉ hỗ trợ mức kiểm tra 5%, 10% hoặc 20%.")
    if day.purchase_date.nunique() > 1:
        raise ValueError("Mỗi lần xếp hạng chỉ dành cho một ngày.")
    if day.order_id.duplicated().any() or day.order_id.isna().any():
        raise ValueError("Mỗi đơn phải có mã riêng.")
    result = day.loc[:, list(FIELDS)].sort_values(
        ["risk_score", "due_date", "purchase_at", "order_id"],
        ascending=[False, True, True, True],
    ).head(len(day) * budget // 100).reset_index(drop=True)
    result.insert(0, "risk_rank", range(1, len(result) + 1))
    return result


@contextmanager
def database(path):
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(path, timeout=8)
    db.row_factory = sqlite3.Row
    try:
        with db:
            db.execute("""
                CREATE TABLE IF NOT EXISTS reviews (
                    id INTEGER PRIMARY KEY,
                    order_id TEXT NOT NULL,
                    status TEXT NOT NULL,
                    note TEXT NOT NULL,
                    saved_utc TEXT NOT NULL
                )""")
            db.execute("CREATE INDEX IF NOT EXISTS reviews_order ON reviews(order_id, id)")
            yield db
    finally:
        db.close()


class ReviewChanged(Exception):
    """The order was edited by another session."""


def save_review(path, order_id, status, note, previous_id=0):
    text = note.strip()
    if not order_id or status not in STATUSES:
        raise ValueError("Mã đơn hoặc trạng thái không hợp lệ.")
    if status == ESCALATED and not text:
        raise ValueError("Hãy nhập lý do trước khi chuyển đơn cho trưởng ca.")
    if len(text) > 500:
        raise ValueError("Ghi chú tối đa 500 ký tự.")
    with database(path) as db:
        db.execute("BEGIN IMMEDIATE")
        current = db.execute(
            "SELECT COALESCE(MAX(id),0) FROM reviews WHERE order_id=?", (order_id,)
        ).fetchone()[0]
        if current != previous_id:
            raise ReviewChanged("Đơn vừa được cập nhật ở phiên khác. Hãy tải lại danh sách.")
        cursor = db.execute(
            "INSERT INTO reviews(order_id,status,note,saved_utc) VALUES (?,?,?,?)",
            (order_id, status, text, datetime.now(timezone.utc).isoformat(timespec="seconds")),
        )
        return cursor.lastrowid


def with_reviews(path, orders):
    ids = orders.order_id.tolist()
    items = {}
    if ids:
        placeholders = ",".join("?" for _ in ids)
        with database(path) as db:
            rows = db.execute(f"""
                SELECT order_id, status, note, saved_utc, id
                FROM reviews WHERE id IN (
                    SELECT MAX(id) FROM reviews WHERE order_id IN ({placeholders}) GROUP BY order_id
                )""", ids)
            items = {row["order_id"]: dict(row) for row in rows}
    result = orders.copy()
    for field, default in [("status", PENDING), ("note", ""), ("saved_utc", ""), ("id", 0)]:
        result[field] = [items.get(oid, {}).get(field, default) for oid in ids]
    return result


def history(path, order_id):
    with database(path) as db:
        return [dict(row) for row in db.execute(
            "SELECT status,note,saved_utc FROM reviews WHERE order_id=? ORDER BY id DESC",
            (order_id,),
        )]


def to_csv(orders):
    """Preserve original columns and protect user-entered notes opened in Excel."""
    result = orders.drop(columns="id").copy()
    result["note"] = result.note.map(
        lambda s: "'" + s if s.lstrip().startswith(("=", "+", "-", "@")) else s
    )
    return result.to_csv(index=False).encode("utf-8-sig")
