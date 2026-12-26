"""UAT mô phỏng các tiêu chí nghiệp vụ, không thay thế ký duyệt của người dùng."""
from pathlib import Path
import pandas as pd
import pytest

from shipsense.dashboard import Dashboard, View
from shipsense.reviews import InvalidReview, history
from shipsense.ranking import select_day

ART = Path(__file__).resolve().parents[1] / "artifacts"


@pytest.fixture(scope="module")
def board():
    return Dashboard(ART)


@pytest.fixture
def db(tmp_path):
    return tmp_path / "review.db"


def test_uat_01(board):
    assert View().rate == 10
    for rate, count in [(5, 17), (10, 34), (20, 69)]:
        assert len(board.queue(View(rate=rate))) == count
    assert len(board.queue(View(day="2018-04-01"))) == 20
    for v in (View(day="2017-03-20"), View(rate=7)):
        with pytest.raises(ValueError):
            board.queue(v)


def fixture_orders():
    return pd.DataFrame(dict(order_id=[f"{n:032x}" for n in range(113)],
                             due_date="2017-04-06", purchase_at="2017-03-20 08:00:00",
                             score=[.8]*10+[.5]*2+[.1]*101))


def test_uat_02():
    sample = fixture_orders()
    selected = select_day(sample.sample(frac=1, random_state=2), 10)
    assert len(selected) == selected.order_id.nunique() == 11
    assert selected.score.tolist() == [.8]*10+[.5]
    assert select_day(sample.head(9), 10).empty


def test_uat_03():
    sample = fixture_orders()
    def winner():
        return int(select_day(sample.iloc[::-1], 10).order_id.iloc[-1], 16)
    assert winner() == 10
    sample.loc[11, "purchase_at"] = "2017-03-20 07:59:59"
    assert winner() == 11
    sample.loc[10, "due_date"] = "2017-04-05"
    assert winner() == 10
    sample.loc[11, "score"] = .5000001
    assert winner() == 11


def test_uat_04(board, db):
    rows = board.payload(View(), db)["rows"]
    assert all({"delivered_at", "late", "order_status"}.isdisjoint(r) for r in rows)
    first = rows[0]
    assert first["order_id"].startswith("51a204a8")
    assert (first["origin"], first["destination"], first["due_date"]) == ("SP", "MA", "2018-06-04")
    assert first["slack"] == first["promise_days"] - first["route_median"] == 0


def test_uat_05(board, db):
    oid = board.queue(View()).index[0]
    board.save(View(), db, oid, "checked", "")
    new_board = Dashboard(ART)
    assert new_board.payload(View(), db)["rows"][0]["events"][0]["action"] == "checked"


def test_uat_06(board, db):
    oid = board.queue(View()).index[0]
    for note in [" \n\t ", "a"*501]:
        with pytest.raises(InvalidReview):
            board.save(View(), db, oid, "escalated", note)
        assert not history(db)
    board.save(View(), db, oid, "escalated", "  " + "ế"*500 + " ")
    assert history(db)[oid][0]["note"] == "ế"*500


def test_uat_07(board, db):
    oid = board.queue(View()).index[19]
    assert oid.startswith("914ccbb5")
    board.save(View(), db, oid, "escalated", "Xác minh tuyến")
    assert oid not in board.queue(View(rate=5)).index
    with pytest.raises(InvalidReview):
        board.save(View(rate=5), db, oid, "checked", "")
    transferred = board.payload(View(day="2018-04-01", rate=5, page="lead"), db)["rows"]
    assert transferred[0]["order_id"] == oid and "late" not in transferred[0]
    assert board.payload(View(rate=20), db)["rows"][19]["events"][0]["note"] == "Xác minh tuyến"


def test_uat_08(board, db):
    lead = View(page="lead")
    oid = board.queue(View()).index[1]
    board.save(View(), db, oid, "escalated", "Thiếu dự phòng")
    for page, text in [(View(), "xong"), (lead, "  "), (lead, "x"*501)]:
        with pytest.raises(InvalidReview):
            board.save(page, db, oid, "resolved", text)
    board.save(lead, db, oid, "resolved", "Đã xác minh")
    events = board.payload(lead, db)["rows"][0]["events"]
    assert [e["note"] for e in events] == ["Thiếu dự phòng", "Đã xác minh"]
    assert events[1]["action"] == "resolved" and board.payload(lead, db)["waiting"] == 0


def test_uat_09(board, db):
    oid = board.queue(View()).index[0]
    with pytest.raises(InvalidReview):
        board.save(View(page="lead"), db, oid, "resolved", "Xong")
    board.save(View(), db, oid, "checked", "")
    for action in ["checked", "escalated", "resolved"]:
        with pytest.raises(InvalidReview):
            board.save(View(), db, oid, action, "Thao tác lặp")
    assert len(history(db)[oid]) == 1


def test_uat_10(board, db):
    v = View(page="history")
    data = board.payload(v, db)
    assert (data["k"], data["late"], data["near"]) == (34, 38, 3)
    assert sum(r["late"] for r in data["rows"]) == 9
    assert len(data["period"]) == 3 and {r["k"] for r in data["period"]} == {1925}
    assert [round(n, 1) for n in sorted(r["hits"] for r in data["period"])] == [63, 80.5, 250]
    with pytest.raises(InvalidReview):
        board.save(v, db, data["rows"][0]["order_id"], "checked", "")


def test_calendar_vs_datetime(board):
    received = pd.to_datetime(board.data.delivered_at)
    due = pd.to_datetime(board.data.due_date)
    assert (received > due).sum() == 1000
    assert (received.dt.normalize() > due).sum() == board.data.late.sum() == 820

