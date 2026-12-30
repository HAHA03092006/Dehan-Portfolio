"""Đối chiếu dữ liệu tối thiểu, lịch sử và các quyết định trong ngày của Xe dù."""
import numpy as np
import pandas as pd

from vietnam.experiment import ROOT, TIMES, add_history, dataset


def test_vn_data_and_cutoffs():
    orders = dataset()
    assert (len(orders), orders.late.sum(), orders.late_by_day.sum()) == (2287, 460, 18)
    assert set(orders.loc[orders.split == "train", "delivered"].dt.year) == {2023, 2024}
    assert orders.loc[orders.split == "train", "delivered"].max() < pd.Timestamp("2024-04-01")
    assert orders.loc[orders.split == "validation", "delivered"].max() < pd.Timestamp("2024-07-01")
    assert orders.loc[orders.split == "test", "created"].min() >= pd.Timestamp("2024-07-01")
    assert not {"senderAddress", "receiverAddress", "shipper", "image", "id"} & set(orders.columns)


def test_vn_only_completed_history():
    # Đơn giao trùng lúc tạo đơn tiếp theo chưa được tính vào trung vị.
    sample = pd.DataFrame({
        "created": pd.date_range("2024-01-01", periods=3, freq="h"),
        "delivered": pd.date_range("2024-01-01 01:00", periods=3, freq="h"),
        "service": "3h", "origin": "O", "destination": "D", "lead_hours": 3.0,
    })
    assert list(add_history(sample).history_hours) == [0, 0, 1]


def test_vn_intraday_eligibility_and_priority():
    ranked = pd.read_csv(ROOT / "ranking.csv", parse_dates=TIMES)
    trace = pd.read_csv(ROOT / "rolling.csv", parse_dates=["review_at"])
    assert len(trace) == (ranked.groupby("date").size() // 10).sum() == 64
    assert len(trace.date.unique()) == 41
    totals = pd.read_csv(ROOT / "metrics.csv").query("mode == 'rolling'").set_index("policy")
    for policy in ["risk", "due"]:
        checked = set()
        for row in trace.itertuples():
            now = row.review_at
            available = ranked[(ranked.date == row.date) & (ranked.created <= now)]
            assert len(available) == row.arrivals and row.arrivals % 10 == 0
            pool = available[(available.due > now) & (available.delivered > now)]
            assert len(pool) == row.n_open
            eligible = pool[~pool.order_id.isin(checked)]
            actual = getattr(row, policy + "_id")
            expected = eligible.nsmallest(1, policy + "_rank").order_id.iloc[0]
            assert actual == expected
            checked.add(actual)
        hits = ranked[ranked.order_id.isin(checked)].late.sum()
        assert hits == totals.loc[policy, "n_found"]
        assert np.isclose(hits / ranked.late.sum(), totals.loc[policy, "recall"])
