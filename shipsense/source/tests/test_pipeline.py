"""Kiểm thử tích hợp trên dữ liệu dựng lại từ bốn CSV Olist và SQL mẫu."""
from contextlib import closing
import hashlib
import json
import sqlite3

import joblib
import numpy as np
import pandas as pd
import pytest

from shipsense.pipeline import RAW, OUT, CANDIDATES, choose, columns, ingest, sql
from shipsense.ranking import select_day


@pytest.fixture(scope="module")
def database(tmp_path_factory):
    db_path = OUT / "olist.sqlite"
    if not db_path.is_file():
        temp = tmp_path_factory.mktemp("olist")
        ingest(temp)
        db_path = temp / db_path.name
    with closing(sqlite3.connect(db_path)) as db:
        yield db


def test_sql_boundary_and_grain():
    with closing(sqlite3.connect(":memory:")) as db:
        db.executescript(sql("schema"))
        db.execute("INSERT INTO customers VALUES('c','u','00001','city','SP')")
        db.executemany("INSERT INTO sellers VALUES (?, '00002','city',?)",
                       [("a","SP"), ("b","SP"), ("c","MG")])
        db.execute("""INSERT INTO orders VALUES
            ('o','c','delivered','2018-03-28 23:59:00',NULL,NULL,
             '2018-04-01 19:00:00','2018-04-01 00:00:00')""")
        db.executemany("INSERT INTO order_items VALUES('o',?,'x',?,'2018-03-30',1,2.5)",
                       [(1,"a"), (2,"b"), (3,"c")])
        db.executescript(sql("prepare"))
        row = db.execute("""SELECT origin, item_count, seller_count, freight,
                            promise_days, late, split FROM order_base""").fetchall()
        assert row == [("MG+SP", 3, 3, 7.5, 4, 0, "gap_validation")]


def test_sql_against_notebook_and_q2(database):
    results = [database.execute(q).fetchall() for q in sql("audit").split(";") if q.strip()]
    refs, statuses, checks, cohorts, example, baselines = results
    assert not refs
    assert sum(r[1] for r in statuses) == 99441
    assert statuses[0] == ("delivered", 96478, 8)
    assert checks == [(96470, 96470, 0, 1275, 509, 0)]
    assert sum(row[1] for row in cohorts) == 96470
    assert example == [(113, 11, "2017-04-06", 19)]
    assert baselines[:3] == [("2017", 5, 2009, 100, 115.6),
                            ("2017", 10, 4186, 195, 238.4),
                            ("2017", 20, 8534, 390, 483.9)]
    report = pd.read_csv(OUT / "metrics.csv").set_index(["split", "method", "rate"])
    for year, rate, k, hits, expected in baselines:
        cohort = "survey" if year == "2017" else "test"
        row = report.loc[cohort, "nearest", rate]
        assert row.k == k and row.hits == hits
        assert round(report.loc[cohort, "random", rate].hits, 1) == expected


def test_no_future_columns_or_test_selection():
    full = {"item_count", "freight", "promise_days", "weekday", "origin", "destination"}
    for method in CANDIDATES:
        assert set(columns(method)) == (full | ({"slack"} if method.endswith("slack") else set()))
    daily = pd.read_csv(OUT / "daily.csv")
    assert choose(daily[daily.split == "validation"]) == "rf_slack"
    with pytest.raises(ValueError):
        choose(daily)


def test_daily_budget_and_cutoff():
    cohorts = pd.read_csv(OUT / "cohorts.csv").set_index("split")
    assert cohorts.loc[["train", "validation", "test"], ["n", "late"]].values.tolist() == [
        [41197, 1765], [16782, 1158], [19643, 820]]
    daily = pd.read_csv(OUT / "daily.csv")
    assert (daily.k == daily.n * daily.rate // 100).all()
    assert (daily.groupby(["split", "day", "rate"])[["k", "n", "late"]].nunique() == 1).all().all()
    assert (daily.hits <= daily.k).all() and (daily.hits <= daily.late).all()


def test_predictions_and_model():
    info = json.loads((OUT / "run.json").read_text(encoding="utf-8"))
    for name, sha in info["source_sha256"].items():
        assert hashlib.sha256((RAW / name).read_bytes()).hexdigest() == sha
    test = pd.read_csv(OUT / "predictions.csv", float_precision="round_trip",
                       parse_dates=["purchase_at", "delivered_at", "due_date"])
    assert len(test) == test.order_id.nunique() == 19643
    assert test.purchase_at.between("2018-04-01", "2018-07-01", inclusive="left").all()
    assert test.late.eq(test.delivered_at.dt.normalize() > test.due_date).all()
    assert test.slack.eq(test.promise_days - test.route_median).all()
    test["weekday"] = test.purchase_at.dt.weekday
    if (OUT / "model.joblib").exists():
        fitted = joblib.load(OUT / "model.joblib")
        scores = fitted.predict_proba(test[info["features"]])[:, 1]
        np.testing.assert_allclose(scores, test.score, rtol=1e-12, atol=1e-15)
    queues = [select_day(day, 10) for _, day in test.groupby(test.purchase_at.dt.date)]
    selected = pd.concat(queues)
    assert len(queues) == 91 and len(selected) == 1925 and selected.late.sum() == 250


def test_history_against_independent_sql(database):
    routes = database.execute(sql("route_example")).fetchall()
    assert routes == [("SP", "RJ", 5219, 13.0, 12.0), ("RJ", "RJ", 562, 5.0, 20.0)]
    predictions = pd.read_csv(OUT / "predictions.csv")
    example = predictions.origin.eq("RJ+SP") & predictions.destination.eq("RJ")
    row = predictions.loc[example].sort_values(["purchase_at", "order_id"]).iloc[0]
    assert (row.history_origin, row.destination, row.history_n,
            row.route_median, row.slack) == routes[0]
