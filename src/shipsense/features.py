"""Nạp bốn bảng Olist, tính lịch sử tuyến tại đúng thời điểm đặt hàng."""
import heapq
import sqlite3
from collections import defaultdict
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
COLUMNS = {
    "orders": ["order_id", "customer_id", "order_status", "order_purchase_timestamp",
               "order_delivered_customer_date", "order_estimated_delivery_date"],
    "order_items": ["order_id", "order_item_id", "seller_id", "freight_value"],
    "sellers": ["seller_id", "seller_state"],
    "customers": ["customer_id", "customer_state"],
}
KEYS = {
    "orders": ["order_id"], "order_items": ["order_id", "order_item_id"],
    "sellers": ["seller_id"], "customers": ["customer_id"],
}


def load_olist(raw: Path) -> tuple[pd.DataFrame, dict]:
    """Kiểm tra khóa chính trước khi chạy SQL. Không lặng lẽ loại bản ghi trùng."""
    audit = {}
    db = sqlite3.connect(":memory:")
    try:
        for table, cols in COLUMNS.items():
            data = pd.read_csv(raw / f"olist_{table}_dataset.csv", usecols=cols)
            if data.duplicated(KEYS[table]).any() or data[KEYS[table]].isna().any().any():
                raise ValueError(f"Khóa trùng hoặc thiếu trong bảng {table}")
            audit[table] = len(data)
            if table == "orders":
                audit["delivered_status"] = int((data.order_status == "delivered").sum())
            data.to_sql(table, db, index=False)
            db.execute(f"CREATE UNIQUE INDEX idx_{table} ON {table} ({','.join(KEYS[table])})")
        frame = pd.read_sql_query((ROOT / "sql/orders.sql").read_text(encoding="utf-8"), db)
    finally:
        db.close()
    if not frame.order_id.is_unique or frame.isna().any().any():
        raise ValueError("Kết quả ghép còn thiếu hoặc trùng dữ liệu, cần kiểm tra bốn bảng.")
    if (frame.delivered_at < frame.purchase_at).any():
        raise ValueError("Dữ liệu có đơn nhận trước lúc đặt.")
    audit.update(eligible=len(frame), multi_seller=int((frame.seller_count > 1).sum()),
                 late=int(frame.late.sum()), first_order=frame.purchase_at.min(),
                 last_order=frame.purchase_at.max())
    return frame, audit


class RunningMedian:
    """Hai heap cho phép cập nhật trung vị trong O(log n) mà không nhìn tương lai."""

    def __init__(self):
        self.left = []  # max heap dưới dạng số âm
        self.right = []

    def add(self, value):
        heapq.heappush(self.right, -heapq.heappushpop(self.left, -value))
        if len(self.left) < len(self.right):
            heapq.heappush(self.left, -heapq.heappop(self.right))

    def __len__(self):
        return len(self.left) + len(self.right)

    def median(self):
        if not self.left:
            return 0.0
        if len(self.left) == len(self.right):
            return (self.right[0] - self.left[0]) / 2
        return float(-self.left[0])


def add_history(orders: pd.DataFrame, history: pd.DataFrame | None = None) -> pd.DataFrame:
    """Ghi nhận giao thành công khi và chỉ khi delivered_at < purchase_at."""
    orders = orders.sort_values(["purchase_at", "order_id"]).reset_index(drop=True)
    cols = ["delivered_at", "origin_state", "destination_state", "transit_days"]
    if history is None:
        history = orders
    else:
        # Loại mọi mã cần chấm, kể cả khi mô phỏng trên các đơn đã biết kết quả.
        history = history.loc[~history.order_id.isin(orders.order_id)]
    events = history[cols].sort_values("delivered_at").itertuples(index=False, name=None)
    event = next(events, None)
    routes = defaultdict(RunningMedian)
    pooled = RunningMedian()
    counts, medians = [], []
    for ts, origin, dest in orders[["purchase_at", "origin_state", "destination_state"]].itertuples(
            index=False, name=None):
        while event is not None and event[0] < ts:
            _, src, dst, days = event
            routes[(src, dst)].add(days)
            pooled.add(days)
            event = next(events, None)
        route = routes[(origin, dest)]
        counts.append(len(route))
        medians.append(route.median() if route else pooled.median())
    orders["route_count"] = counts
    orders["route_median_days"] = medians
    orders["slack_days"] = orders.days_to_due - orders.route_median_days
    return orders


def split_by_time(orders: pd.DataFrame) -> pd.DataFrame:
    """Không đưa vào huấn luyện hoặc chọn mô hình các nhãn chưa biết khi chốt kỳ."""
    date = orders.purchase_date
    received = orders.delivered_date
    train = received < "2018-01-01"
    validation = (date >= "2018-01-01") & (received < "2018-04-01")
    test = (date >= "2018-04-01") & (date < "2018-07-01")
    return orders.assign(split=np.select([train, validation, test],
                                         ["train", "validation", "test"], default="history"))
