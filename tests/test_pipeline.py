"""Kiểm thử dữ liệu, tránh lộ nhãn và tái hiện kết quả từ đề xuất."""
import json

import numpy as np
import pandas as pd
import pytest

from src.shipsense.features import ROOT, RunningMedian, add_history, load_olist, split_by_time
from src.shipsense.predict import INPUT, predict_file, prepare
from src.shipsense.ranking import BUDGETS, daily_stats, rank_orders, summarize

OUT = ROOT / "outputs"


@pytest.fixture(scope="module")
def features():
    return pd.read_csv(OUT / "features.csv.gz")


def test_source_to_features(features):
    frame, audit = load_olist(ROOT / "data/raw")
    assert (audit["orders"], audit["delivered_status"], len(frame)) == (99441, 96478, 96470)
    assert frame.order_id.is_unique
    assert frame.late.sum() == 6534
    np.testing.assert_array_equal(frame.late, (frame.delivered_date > frame.due_date).astype(int))
    pd.testing.assert_frame_equal(split_by_time(add_history(frame)), features)


def test_online_median():
    rng = np.random.default_rng(2026)
    values = rng.integers(0, 211, 300).tolist()
    running = RunningMedian()
    assert running.median() == 0
    for i, val in enumerate(values):
        running.add(val)
        assert len(running) == i + 1
        assert running.median() == np.median(values[:i + 1])


def test_history_excludes_simultaneous_future_and_batch():
    query = pd.DataFrame({
        "order_id": ["A", "B", "C"], "origin_state": ["SP", "SP", "MG"],
        "destination_state": ["RJ"] * 3, "days_to_due": [11] * 3,
        "purchase_at": ["2018-04-10 09:00:00", "2018-04-10 09:00:01", "2018-04-10 09:00:01"],
    })
    history = pd.DataFrame({
        "order_id": ["H1", "H2", "H3", "H4", "A", "B", "C"],
        "origin_state": ["SP", "SP", "SP", "RJ", "SP", "SP", "MG"],
        "destination_state": ["RJ"] * 7, "transit_days": [5, 10, 90, 3, 1, 1, 1],
        "delivered_at": ["2018-04-09 10:00:00", "2018-04-10 09:00:00",
                         "2018-05-01 12:00:00", "2018-04-09 10:00:00"] + ["2018-04-08 00:00:00"] * 3,
    })
    result = add_history(query, history)
    assert result.route_count.tolist() == [1, 2, 0]
    assert result.route_median_days.tolist() == [5, 7.5, 5]
    assert result.slack_days.tolist() == [6, 3.5, 6]


def test_splits(features):
    train = features.query("split == 'train'")
    val = features.query("split == 'validation'")
    test = features.query("split == 'test'")
    assert len(train) == 41197 and train.delivered_date.max() < "2018-01-01"
    assert val.purchase_date.min() >= "2018-01-01" and val.delivered_date.max() < "2018-04-01"
    assert (len(val), val.late.sum()) == (16782, 1158)
    assert test.purchase_date.between("2018-04-01", "2018-06-30").all()
    assert (len(test), test.late.sum()) == (19643, 820)
    assert test.delivered_date.max() > "2018-06-30"


def test_reproduce_2017_proposal(features):
    ranked = rank_orders(features[features.purchase_date.str.startswith("2017")])
    assert (len(ranked), ranked.late.sum()) == (43426, 2453)
    for budget, checked, found, expected in [(5, 2009, 100, 115.6), (10, 4186, 195, 238.4),
                                              (20, 8534, 390, 483.9)]:
        day = daily_stats(ranked, budget)
        assert (day.n_selected.sum(), day.due.sum()) == (checked, found)
        assert round(day.random.sum(), 1) == expected


def test_demo_quota_and_tie_breaks():
    demo = pd.read_csv(OUT / "demo_2017-03-20.csv")
    assert len(demo) == 113 and demo.order_id.is_unique
    assert demo.due_date.min() == "2017-04-06" and (demo.due_date == "2017-04-06").sum() == 19
    assert daily_stats(demo, 10).n_selected.sum() == 11
    assert demo.iloc[:11].risk_score.min() >= demo.iloc[11:].risk_score.max()
    # Tạo sáu đơn cùng điểm tại ngưỡng chọn, thứ tự do hạn, giờ đặt và mã đơn.
    trial = demo.copy()
    trial["risk_score"] = 0.01
    trial.loc[:9, "risk_score"] = 0.99
    trial.loc[10:15, "risk_score"] = 0.50
    trial.loc[10:15, "due_date"] = "2017-04-12"
    trial.loc[11:14, "due_date"] = "2017-04-10"
    trial.loc[11:14, "purchase_at"] = "2017-03-20 12:00:00"
    trial.loc[12:13, "purchase_at"] = "2017-03-20 09:00:00"
    trial.loc[12:13, "order_id"] = ["b", "a"]
    result = rank_orders(trial.sample(frac=1, random_state=1))
    assert result.iloc[10:12].order_id.tolist() == ["a", "b"]
    assert daily_stats(rank_orders(demo.head(9)), 10).n_selected.sum() == 0
    with pytest.raises(ValueError):
        rank_orders(pd.concat([demo, demo.head(1)]))


def test_quarter_metrics():
    model = pd.read_csv(OUT / "model_metrics.csv")
    chosen = model.query("split == 'validation'").sort_values(
        ["recall_10", "pr_auc", "roc_auc"], ascending=False).iloc[0]
    assert chosen.selected == 1 and chosen.model == "forest" and chosen.with_slack == 1
    ranked = pd.read_csv(OUT / "scored_orders.csv")
    reranked = rank_orders(ranked.sample(frac=1, random_state=5)).reset_index(drop=True)
    pd.testing.assert_frame_equal(ranked, reranked)
    summaries = pd.read_csv(OUT / "policy_metrics.csv").query("split == 'test'")
    for budget in BUDGETS:
        daily = daily_stats(ranked, budget)
        assert len(daily) == 91 and (daily.n_selected == daily.n_orders * budget // 100).all()
        expected = summaries[summaries.budget == budget].reset_index(drop=True)
        actual = pd.DataFrame(summarize(daily, budget, "test"))
        pd.testing.assert_frame_equal(expected, actual)
        if budget == 10:
            assert (daily.n_selected.sum(), daily.risk.sum(), daily.due.sum()) == (1925, 242, 63)
            assert daily.random.sum() == pytest.approx(80.523969, abs=1e-6)
    diagnostic = json.loads((OUT / "diagnostics.json").read_text(encoding="utf-8"))
    gap = diagnostic["q2_10pct_paired_bootstrap"]["recall_gap_risk_minus_due"]
    assert gap == pytest.approx((242 - 63) / 820)


def test_predict_without_labels(tmp_path):
    example = OUT / "new_orders_example.csv"
    batch = pd.read_csv(example)
    assert batch.columns.tolist() == INPUT
    assert "late" not in batch and "delivered_date" not in batch
    output = tmp_path / "pred.csv"
    predict_file(example, output, 10)
    result = pd.read_csv(output)
    assert len(result) == 201 and result.selected.sum() == 20
    expected = pd.read_csv(OUT / "scored_orders.csv").query("purchase_date == '2018-04-01'")
    cols = expected.columns.drop(["late", "delivered_date"])
    pd.testing.assert_frame_equal(result[cols], expected[cols])
    with pytest.raises(ValueError):
        prepare(batch.assign(late=0))
    with pytest.raises(ValueError):
        prepare(batch.assign(origin_state="VN"))
    with pytest.raises(ValueError):
        prepare(batch.assign(item_count=1.5))
