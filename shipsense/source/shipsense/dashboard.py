"""Dữ liệu cho từng màn hình. Chỉ mở kết quả giao khi vào mục đối chiếu."""
from dataclasses import dataclass
import pandas as pd

from .ranking import RATES, select_day, rank_orders
from .reviews import InvalidReview, append, history

FIELDS = [
    "order_id", "purchase_at", "due_date", "origin", "destination",
    "item_count", "seller_count", "freight", "promise_days", "route_median",
    "slack", "score", "history_n", "median_source", "history_origin",
]
MODEL_NAMES = {
    "dt": "Decision Tree", "dt_slack": "Decision Tree + dự phòng",
    "rf": "Random Forest", "rf_slack": "Random Forest + dự phòng",
}


@dataclass(frozen=True)
class View:
    day: str = "2018-05-15"
    rate: int = 10
    page: str = "shift"


class Dashboard:
    def __init__(self, folder):
        data = pd.read_csv(folder / "predictions.csv", dtype={"order_id": str}, float_precision="round_trip")
        if (data[FIELDS].isna().any().any() or not data.order_id.is_unique
                or not data.score.between(0, 1).all()):
            raise ValueError("Điểm hoặc dữ liệu đầu vào không hợp lệ.")
        self.data = data.set_index("order_id", drop=False).rename_axis(None)
        self.days = self.data.purchase_at.str[:10]
        self.sizes = self.days.value_counts().sort_index().to_dict()
        self.test = pd.read_csv(folder / "metrics.csv").query("split == 'test'")
        self.winner = self.test.loc[self.test.selected.eq(1), "method"].iloc[0]

    def validate(self, view):
        if view.day not in self.sizes or view.rate not in RATES or view.page not in ("shift", "lead", "history"):
            raise ValueError("Không có ca kiểm tra tương ứng.")

    def queue(self, view):
        self.validate(view)
        return select_day(self.data.loc[self.days.eq(view.day), FIELDS], view.rate)

    def save(self, view, db, order_id, action, note):
        self.validate(view)
        if view.page == "shift" and order_id in self.queue(view).index:
            role = "staff"
        elif view.page == "lead" and order_id in self.data.index:
            role = "lead"
        else:
            raise InvalidReview("Đơn không thuộc danh sách hiện tại.")
        append(db, order_id, role, action, note)

    def payload(self, view, db):
        pending = self.queue(view)
        log = history(db)
        transfers = [key for key, events in log.items()
                     if key in self.data.index and events[0]["action"] == "escalated"]
        response = dict(
            page=view.page, day=view.day, rate=view.rate, n=self.sizes[view.day],
            k=len(pending), days=list(self.sizes), model=MODEL_NAMES[self.winner],
            waiting=sum(len(log[key]) == 1 for key in transfers),
        )
        if view.page == "history":
            day = self.data.loc[self.days.eq(view.day)]
            near = rank_orders(day, by_score=False).head(len(pending))
            rows = day.loc[pending.index, FIELDS + ["delivered_at", "late"]].copy()
            rows["nearest"] = rows.index.isin(near.index)
            stats = self.test.loc[self.test.rate.eq(view.rate) & self.test.method.isin(
                [self.winner, "nearest", "random"])]
            response.update(rows=rows.to_dict("records"),
                            late=int(day.late.sum()), near=int(near.late.sum()),
                            period=stats.to_dict("records"))
        else:
            if view.page == "lead":
                transfers.sort(key=lambda key: (len(log[key]), -log[key][-1]["id"]))
                pending = self.data.loc[transfers, FIELDS]
            response.update(rows=[dict(row, events=log.get(row["order_id"], []))
                                  for row in pending.to_dict("records")])
        return response
