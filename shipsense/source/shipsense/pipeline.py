"""Tái lập toàn bộ kết quả từ bốn CSV Olist. Chạy python -m shipsense.pipeline."""
from pathlib import Path
from tempfile import TemporaryDirectory
from contextlib import closing
import csv
import hashlib
import json
import sqlite3
import sys

import joblib
import numpy as np
import pandas as pd
import sklearn
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import average_precision_score, roc_auc_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder
from sklearn.tree import DecisionTreeClassifier

from .features import add_history
from .ranking import evaluate, rank_orders, summarize

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data/raw"
OUT = ROOT / "artifacts"
CANDIDATES = ("dt", "dt_slack", "rf", "rf_slack")
SEED = 42
CAT = ["origin", "destination", "weekday"]
NUM = ["item_count", "freight", "promise_days"]


def sql(name):
    return (ROOT / "sql" / f"{name}.sql").read_text(encoding="utf-8")


def ingest(output):
    """Chặn thay đổi lược đồ, khoá trùng và tham chiếu sai ngay lúc nạp."""
    profile = []
    fingerprints = {}
    with closing(sqlite3.connect(output / "olist.sqlite")) as db:
        db.executescript(sql("schema"))
        for table in ("customers", "sellers", "orders", "order_items"):
            file = RAW / f"olist_{table}_dataset.csv"
            fingerprints[file.name] = hashlib.sha256(file.read_bytes()).hexdigest()
            columns = [r[1] for r in db.execute(f"PRAGMA table_info({table})")]
            with file.open(encoding="utf-8-sig", newline="") as fp:
                reader = csv.reader(fp)
                if next(reader) != columns:
                    raise ValueError(f"Sai cột nguồn {file.name}")
                params = ",".join(["?"] * len(columns))
                rows = ([v or None for v in row] for row in reader)
                db.executemany(f"INSERT INTO {table} VALUES ({params})", rows)
            counts = ", ".join(f"count(*)-count({c})" for c in columns)
            n, *nulls = db.execute(f"SELECT count(*), {counts} FROM {table}").fetchone()
            for col, missing in zip(columns, nulls):
                profile.append(dict(table=table, column=col, rows=n, missing=missing))
        db.executescript(sql("prepare"))
        expected = db.execute("SELECT count(*) FROM sample").fetchone()[0]
        data = pd.read_sql_query("SELECT * FROM order_base", db,
                                 parse_dates=["purchase_at", "delivered_at"])
        if len(data) != expected or not data.order_id.is_unique:
            raise ValueError("Phép nối không giữ đúng một dòng cho mỗi đơn")
        statuses = pd.read_sql_query(
            "SELECT order_status, count(*) n, sum(order_delivered_customer_date IS NULL) "
            "missing_receipt FROM orders GROUP BY order_status ORDER BY n DESC", db)
        statuses.to_csv(output / "statuses.csv", index=False)
    pd.DataFrame(profile).to_csv(output / "profile.csv", index=False)
    return data, fingerprints


def describe(df, output):
    def stats(keys, dest):
        table = df.groupby(keys).agg(n=("late", "size"), late=("late", "sum"),
                                     late_rate=("late", "mean"),
                                     multi_seller=("seller_count", lambda s: (s > 1).sum()),
                                     multi_origin=("origin", lambda s: s.str.contains(
                                         "+", regex=False).sum()))
        table.to_csv(output / f"{dest}.csv")

    stats("split", "cohorts")
    stats(df.purchase_at.dt.strftime("%Y-%m").rename("month"), "eda_month")
    stats(["split", "median_source"], "history")
    df[NUM + ["seller_count", "route_median", "slack"]].describe().T.to_csv(
        output / "eda_numeric.csv", index_label="feature")
    train = df[df.split == "train"].copy()
    train["reserve"] = pd.cut(train.slack, [-np.inf, 0, 5, 10, 15, np.inf],
                              labels=["<=0", "(0,5]", "(5,10]", "(10,15]", ">15"])
    train.groupby("reserve", observed=True).late.agg(["size", "sum", "mean"]).to_csv(
        output / "train_slack.csv")


def columns(method):
    if method not in CANDIDATES:
        raise ValueError("Phương án không hợp lệ")
    return CAT + NUM + (["slack"] if method.endswith("_slack") else [])


def model(method):
    numeric = [name for name in columns(method) if name not in CAT]
    prep = ColumnTransformer([
        ("state_day", OneHotEncoder(handle_unknown="ignore", sparse_output=False), CAT),
        ("numeric", "passthrough", numeric),
    ])
    if method.startswith("dt"):
        estimator = DecisionTreeClassifier(max_depth=8, min_samples_leaf=80, random_state=SEED)
    else:
        # n_jobs=1 giữ thứ tự cộng điểm từng cây khi phân xử điểm bằng nhau.
        estimator = RandomForestClassifier(n_estimators=200, max_depth=14, min_samples_leaf=20,
                                           max_features="sqrt", n_jobs=1, random_state=SEED)
    return Pipeline([("prepare", prep), ("classifier", estimator)])


def compare(data, name, models, diagnostic):
    daily = [evaluate(data, name, method) for method in ("nearest", "random")]
    scores = {}
    for method, fitted in models.items():
        score = fitted.predict_proba(data[columns(method)])[:, 1]
        scores[method] = score
        daily.append(evaluate(data.assign(score=score), name, method))
        diagnostic.append({
            "split": name, "method": method, "roc_auc": roc_auc_score(data.late, score),
            "average_precision": average_precision_score(data.late, score),
        })
    return pd.concat(daily), scores


def choose(validation):
    """Chỉ so sánh trên Q1. Mẫu và mẫu số giữa phương án là như nhau."""
    if set(validation.split) != {"validation"}:
        raise ValueError("Chỉ dùng tập chọn mô hình")
    hits = summarize(validation).pivot(index="method", columns="rate", values="hits")
    return max(CANDIDATES, key=lambda method: tuple(hits.loc[method, [10, 5, 20]]))


def export_test(test, scores, winner, daily, output):
    selected = daily[daily.method == winner].copy()
    selected["month"] = selected.day.dt.strftime("%Y-%m")
    monthly = summarize(selected, ["month", "rate"])
    monthly["missed"] = monthly.late - monthly.hits
    monthly.to_csv(output / "monthly.csv", index=False)

    queue = rank_orders(test.assign(score=scores[winner]))
    fields = ["order_id", "purchase_at", "due_date", "origin", "destination", "item_count",
              "freight", "promise_days", "route_median", "slack", "score", "delivered_at",
              "late", "seller_count", "history_n", "median_source", "history_origin"]
    queue[fields].to_csv(output / "predictions.csv", index=False)
    by_day = queue.groupby("_day")
    queue["position"] = by_day.cumcount() + 1
    queue["k"] = by_day.order_id.transform("size") * 10 // 100
    chosen = queue.position <= queue.k
    queue["result"] = np.select(
        [chosen & queue.late.eq(1), chosen, queue.late.eq(1)], ["TP", "FP", "FN"], default="TN")
    cases = queue.groupby("result").head(1)
    cases[["result", "position", "k"] + fields].to_csv(output / "cases.csv", index=False)


def run(output):
    print("Nạp CSV, kiểm tra khoá và tổng hợp bằng SQLite...", flush=True)
    raw, fingerprints = ingest(output)
    data = add_history(raw)
    survey = data[data.purchase_at.dt.year == 2017]
    baseline = pd.concat([evaluate(survey, "survey", m) for m in ("nearest", "random")])
    print(summarize(baseline).to_string(index=False), flush=True)
    train = data[data.split == "train"]
    validation = data[data.split == "validation"]
    models, diagnostic = {}, []
    for method in CANDIDATES:
        print("Huấn luyện", method, flush=True)
        models[method] = model(method).fit(train[columns(method)], train.late)
    valid_daily, _ = compare(validation, "validation", models, diagnostic)
    winner = choose(valid_daily)
    print("Chốt theo quý I:", winner, flush=True)
    joblib.dump(models[winner], output / "model.joblib", compress=3)
    test = data[data.split == "test"]
    test_daily, scores = compare(test, "test", models, diagnostic)
    export_test(test, scores, winner, test_daily, output)
    daily = pd.concat([baseline, valid_daily, test_daily], ignore_index=True)
    report = summarize(daily)
    report["selected"] = (report.method == winner).astype(int)
    report.to_csv(output / "metrics.csv", index=False)
    daily.to_csv(output / "daily.csv", index=False)
    pd.DataFrame(diagnostic).to_csv(output / "diagnostics.csv", index=False)
    describe(data, output)
    info = dict(winner=winner, features=columns(winner), seed=SEED, source_sha256=fingerprints,
                python=sys.version.split()[0], pandas=pd.__version__, numpy=np.__version__,
                sklearn=sklearn.__version__, joblib=joblib.__version__, sqlite=sqlite3.sqlite_version)
    (output / "run.json").write_text(json.dumps(info, indent=2) + "\n", encoding="utf-8")
    print(report[report.rate == 10].to_string(index=False))


def main():
    # Không ghi đè kết quả cũ trong lúc tính toán. Không đụng CSDL nghiệp vụ.
    OUT.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=OUT) as temp:
        run(Path(temp))
        for result in Path(temp).iterdir():
            result.replace(OUT / result.name)


if __name__ == "__main__":
    main()
