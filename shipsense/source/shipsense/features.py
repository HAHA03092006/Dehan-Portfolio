"""Tạo lịch sử tại từng thời điểm, không truy vấn ngày giao của chính đơn đang xét."""
from collections import defaultdict
from heapq import heappush, heappop

import pandas as pd


class RollingMedian:
    """Hai heap giữ trung vị chính xác. Thêm O(log n), lấy trung vị O(1)."""

    def __init__(self):
        self.low, self.high = [], []

    def add(self, value):
        heappush(self.low, -value)
        heappush(self.high, -heappop(self.low))
        if len(self.low) < len(self.high):
            heappush(self.low, -heappop(self.high))

    def __len__(self):
        return len(self.low) + len(self.high)

    def median(self):
        if not self:
            raise ValueError("Chưa có lịch sử")
        if len(self.low) > len(self.high):
            return float(-self.low[0])
        return (self.high[0] - self.low[0]) / 2.0


def add_history(base):
    """Duyệt theo thời gian đặt. Chỉ nạp sự kiện giao trước thời điểm đó."""
    data = base.sort_values(["purchase_at", "order_id"]).reset_index(drop=True)
    if not data.order_id.is_unique or data.isna().any().any():
        raise ValueError("Mã đơn trùng hoặc còn dữ liệu thiếu")
    if (data.purchase_at >= data.delivered_at).any() or (data.promise_days < 0).any():
        raise ValueError("Ngày giao hoặc ngày hẹn không hợp lệ")
    data["weekday"] = data.purchase_at.dt.weekday
    elapsed = (data.delivered_at.dt.normalize() - data.purchase_at.dt.normalize()).dt.days
    # Dùng số nguyên để tránh chuyển đổi Timestamp nhiều lần trong vòng lặp.
    purchases = data.purchase_at.to_numpy()
    receipts = data.delivered_at.to_numpy()
    ready = receipts.argsort(kind="stable")
    paths = [tuple(sorted(set(v.split("+")))) for v in data.origin]
    destinations = data.destination.to_numpy()
    durations = elapsed.to_numpy()
    routes = defaultdict(RollingMedian)
    pooled = RollingMedian()
    records = []
    cursor = 0
    for i, now in enumerate(purchases):
        while cursor < len(ready) and receipts[ready[cursor]] < now:
            j = ready[cursor]
            duration = int(durations[j])
            pooled.add(duration)
            for state in paths[j]:
                routes[state, destinations[j]].add(duration)
            cursor += 1

        candidates = []
        for state in paths[i]:
            history = routes[state, destinations[i]]
            if history:
                median, n, source = history.median(), len(history), "route"
            elif pooled:
                median, n, source = pooled.median(), len(pooled), "global"
            else:
                median, n, source = 0.0, 0, "cold_start"
            candidates.append((median, n, source, state))
        # Nhiều bang gửi dùng trung vị dài nhất. Bằng nhau giữ bang đầu theo ABC.
        records.append(max(candidates, key=lambda item: item[0]))
    fields = ["route_median", "history_n", "median_source", "history_origin"]
    data[fields] = pd.DataFrame(records, columns=fields)
    data["slack"] = data.promise_days - data.route_median
    return data
