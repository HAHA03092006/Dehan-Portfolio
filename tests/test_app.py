"""Acceptance tests for ShipSense. All writes use disposable SQLite databases."""
from io import BytesIO
from pathlib import Path

import pandas as pd
import pytest
from ui.queue import apply_action, load_sources, payload

from ui.review import (
    BUDGETS, CHECKED, ESCALATED, PENDING, ReviewChanged,
    history, load_orders, prioritize, save_review, to_csv, with_reviews,
)

ROOT = Path(__file__).resolve().parents[1]
DEMO = ROOT / "outputs" / "demo_2017-03-20.csv"
TEST = ROOT / "outputs" / "scored_orders.csv"


def test_demo_budget_and_no_labels():
    day = load_orders(DEMO)
    assert len(day) == day.order_id.nunique() == 113
    assert (day.due_date == "2017-04-06").sum() == 19
    assert [len(prioritize(day, b)) for b in BUDGETS] == [5, 11, 22]
    top = prioritize(day, 10)
    assert list(top.risk_rank) == list(range(1, 12))
    assert top.risk_score.is_monotonic_decreasing
    assert top.order_id.is_unique
    assert not {"late", "delivered_date", "due_rank"}.intersection(top.columns)
    assert list(top.order_id) == list(pd.read_csv(DEMO).sort_values("risk_rank").order_id[:11])


@pytest.mark.parametrize(
    "due_a,due_b,hour_a,hour_b,winner",
    [
        ("04-10", "04-09", "08", "09", "B"),
        ("04-10", "04-10", "09", "08", "B"),
        ("04-10", "04-10", "08", "08", "A"),
    ],
)
def test_ties_at_rank_11(due_a, due_b, hour_a, hour_b, winner):
    # Rank 11 and 12 have identical scores. All other scores are strictly higher/lower.
    orders = load_orders(DEMO)
    orders["risk_score"] = [0.8] * 10 + [0.6, 0.6] + [0.2] * 101
    for i, code, due, hour in [(10, "A", due_a, hour_a), (11, "B", due_b, hour_b)]:
        orders.loc[i, ["order_id", "due_date", "purchase_at"]] = [
            code, "2017-" + due, f"2017-03-20 {hour}:00:00",
        ]
    ranked = prioritize(orders.iloc[::-1], 10)
    assert len(ranked) == 11 and ranked.order_id.iloc[-1] == winner


def test_invalid_batch_and_zero_budget():
    orders = load_orders(DEMO)
    with pytest.raises(ValueError):
        prioritize(pd.concat([orders, orders.iloc[:1]]), 10)
    with pytest.raises(ValueError):
        prioritize(orders, 25)
    assert prioritize(orders.iloc[:9], 10).empty
    orders.loc[0, "purchase_date"] = "2017-03-21"
    with pytest.raises(ValueError):
        prioritize(orders, 10)


def test_all_test_days_reproduce_committed_rankings():
    labels = pd.read_csv(TEST, usecols=["order_id", "risk_rank", "late"]).set_index("order_id")
    days = load_orders(TEST)
    assert days.purchase_date.nunique() == 91
    selected = []
    for _, day in days.groupby("purchase_date"):
        top = prioritize(day, 10)
        assert list(top.risk_rank) == list(labels.loc[top.order_id, "risk_rank"])
        selected.extend(top.order_id)
    assert len(selected) == len(set(selected)) == 1925
    assert labels.loc[selected, "late"].sum() == 242


def test_review_history_concurrent_edit_and_safe_export(tmp_path):
    path = tmp_path / "review.sqlite3"
    top = prioritize(load_orders(DEMO), 10)
    code = top.order_id.iloc[0]
    assert with_reviews(path, top).status.eq(PENDING).all()
    with pytest.raises(ValueError):
        save_review(path, code, ESCALATED, "   ")
    version = save_review(path, code, ESCALATED, "Cần kiểm tra hành trình.")
    with pytest.raises(ReviewChanged):
        save_review(path, code, CHECKED, "")
    save_review(path, code, CHECKED, "=2+2", version)
    assert [r["status"] for r in history(path, code)] == [CHECKED, ESCALATED]
    current = with_reviews(path, top)
    assert current.status.eq(CHECKED).sum() == 1
    data = pd.read_csv(BytesIO(to_csv(current)))
    assert data.note.iloc[0] == "'=2+2"
    assert not {"id", "late", "delivered_date"}.intersection(data.columns)


def test_streamlit_escalate_and_reload(tmp_path):
    """Exercise the backend of the v2 component, including stale browser events."""
    path = tmp_path / "reviews.db"
    day = "2017-03-20"
    orders, shared = load_sources()
    snapshot = payload(orders, shared, day, path)
    assert snapshot["calendar"][day] == 113
    assert len(snapshot["orders"]) == 22
    assert all("late" not in row and "delivered_date" not in row for row in snapshot["orders"])
    event = {"action": "save", "id": 0, "status": ESCALATED, "note": "",
             "order_id": snapshot["orders"][1]["order_id"], "budget": 10}
    with pytest.raises(ValueError, match="nhập lý do"):
        apply_action(event, orders, path, day)
    event["note"] = "Cần liên hệ hãng vận chuyển."
    outside = snapshot["orders"][11]["order_id"]
    with pytest.raises(ValueError, match="ngoài danh sách"):
        apply_action({**event, "order_id": outside}, orders, path, day)
    with pytest.raises(ValueError):
        apply_action({**event, "budget": 100}, orders, path, day)
    apply_action(event, orders, path, day)
    with pytest.raises(ReviewChanged):
        apply_action(event, orders, path, day)
    fresh = payload(orders, shared, day, path)
    assert fresh["orders"][1]["status"] == ESCALATED
    assert fresh["history"][event["order_id"]][0]["note"] == event["note"]
    assert apply_action({"action": "refresh"}, orders, path, day)[0] == day
    with pytest.raises(ValueError):
        apply_action({"action": "date", "date": "2019-01-01"}, orders, path, day)


def test_streamlit_evaluation_views():
    """Every graph endpoint must equal its matrix total for both policies."""
    _, shared = load_sources()
    for view in ("br", "vn"):
        for row in shared["metrics"][view]:
            if row["policy"] == "random":
                continue
            key = str(row["budget"]) if row["mode"] == "daily" else "rolling"
            trend = shared["trends"][view][key]
            assert sum(day[row["policy"]] for day in trend) == row["n_found"]
    assert len(shared["calendar"]) == 92 and len(shared["states"]) == 27
