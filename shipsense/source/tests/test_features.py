"""Dữ liệu nhỏ cố ý đặt vào các ranh giới thời gian."""
from statistics import median

import pandas as pd
import pytest

from shipsense.features import RollingMedian, add_history


def sample():
    orders = [
        # Hai đơn đầu đi mất 1 và 5 ngày lịch.
        ("a", "2017-01-01 23:59", "2017-01-02 00:01", "SP"),
        ("b", "2017-01-01 23:59", "2017-01-06 00:01", "RJ"),
        ("c", "2017-01-02 00:01", "2017-01-15 12:00", "SP"),
        ("d", "2017-01-02 00:02", "2017-01-15 12:00", "RJ"),
        ("e", "2017-01-07 00:00", "2017-01-10 00:00", "RJ+SP"),
        ("f", "2017-01-11 00:00", "2017-01-20 00:00", "SP"),
        ("g", "2017-01-11 00:00", "2017-01-20 00:00", "BA"),
    ]
    df = pd.DataFrame(orders, columns=["order_id", "purchase_at", "delivered_at", "origin"])
    df["purchase_at"] = pd.to_datetime(df.purchase_at)
    df["delivered_at"] = pd.to_datetime(df.delivered_at)
    return df.assign(promise_days=4, destination="MG")


def test_median_sequence():
    m = RollingMedian()
    with pytest.raises(ValueError):
        m.median()
    values = [8, 9, 0, 8, 10, 100, 2, 3, 3, 4, 0]
    for i, v in enumerate(values):
        m.add(v)
        assert m.median() == median(values[:i+1])


def test_strict_history_and_multistate():
    data = add_history(sample().iloc[::-1]).set_index("order_id")
    assert data.at["c", "median_source"] == "cold_start"  # Trùng đúng giây giao nên loại
    assert data.at["d", "median_source"] == "global"
    assert data.at["d", "route_median"] == 1
    assert data.at["e", "slack"] == -1
    assert data.at["e", "history_origin"] == "RJ"
    assert data.at["f", "route_median"] == 2  # (1 + 3) / 2
    assert data.at["g", "history_n"] == 3     # đơn e chỉ tính một lần
    assert data.at["g", "route_median"] == 3


def test_future_mutation_has_no_effect_on_past():
    changed = sample()
    changed.loc[changed.order_id == "e", "delivered_at"] = pd.Timestamp("2017-03-01")
    before = add_history(sample()).iloc[:5].drop(columns="delivered_at")
    after = add_history(changed).iloc[:5].drop(columns="delivered_at")
    pd.testing.assert_frame_equal(before, after)


def test_bad_timestamp_fails_closed():
    changed = sample()
    changed.loc[0, "delivered_at"] = changed.at[0, "purchase_at"]
    with pytest.raises(ValueError):
        add_history(changed)
