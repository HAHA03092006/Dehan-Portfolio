"""Kiểm tra giới hạn và thứ tự xếp hạng tại đúng ranh giới ngân sách."""
import numpy as np
import pandas as pd
import pytest

from shipsense.ranking import evaluate, select_day, summarize


def orders(n=113):
    return pd.DataFrame({
        "order_id": [f"id{i:03d}" for i in range(n)],
        "purchase_at": ["2017-03-20 11:00:00"] * n,
        "due_date": ["2017-04-06"] * n,
        "score": [0.9] * min(10, n) + [0.5] * max(0, n - 10),
        "late": [int(i % 2 == 0) for i in range(n)],
    })


@pytest.mark.parametrize("rate,expected", [(5, 5), (10, 11), (20, 22)])
def test_daily_capacity(rate, expected):
    df = orders().sample(frac=1, random_state=42)
    queue = select_day(df, rate)
    assert len(queue) == queue.order_id.nunique() == expected
    assert queue.order_id.tolist() == sorted(df.order_id)[:expected]


def test_tie_at_cutoff():
    df = orders()
    # Chính xác hạng 11 và 12 đồng điểm. Mọi dòng sau đứng ngoài.
    df.loc[12:, "score"] = 0.1
    df.loc[11, "due_date"] = "2017-04-05"
    assert select_day(df, 10).iloc[-1].order_id == "id011"
    df.loc[10, "due_date"] = "2017-04-05"
    df.loc[11, "purchase_at"] = "2017-03-20 10:59:59"
    assert select_day(df, 10).iloc[-1].order_id == "id011"
    df.loc[10, "purchase_at"] = df.at[11, "purchase_at"]
    assert select_day(df.iloc[::-1], 10).iloc[-1].order_id == "id010"
    # Điểm gần bằng nhau vẫn phải xếp theo giá trị gốc.
    df.loc[11, "score"] = 0.500000001
    assert select_day(df, 10).iloc[-1].order_id == "id011"


def test_guard():
    df = orders(9)
    assert select_day(df, 10).empty
    with pytest.raises(ValueError):
        select_day(df, 15)
    with pytest.raises(ValueError):
        select_day(pd.concat([df, df]), 10)
    with pytest.raises(ValueError):
        select_day(df.assign(score=np.nan), 10)
    df.loc[2, "purchase_at"] = "2017-03-21 00:00:00"
    with pytest.raises(ValueError):
        select_day(df, 10)


def test_daily_floor_and_expected_random():
    day1 = orders(9)
    day2 = orders(19).assign(order_id=lambda d: "b" + d.order_id,
                              purchase_at="2017-03-21 10:00:00")
    totals = summarize(evaluate(pd.concat([day1, day2], ignore_index=True), "x", "random"))
    row = totals.query("rate == 10").iloc[0]
    assert row.k == 1   # 0 + 1 thay vì floor(28 / 10)
    assert row.hits == pytest.approx(10 / 19)
    assert row.precision == pytest.approx(10 / 19)
    assert row.recall == pytest.approx((10 / 19) / 15)


def test_zero_denominators():
    result = summarize(evaluate(orders(3).assign(late=0), "x", "nearest"))
    assert result.precision.isna().all() and result.recall.isna().all()
