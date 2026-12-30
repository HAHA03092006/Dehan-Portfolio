"""Chạy tại thư mục dự án bằng python -m src.shipsense.pipeline."""
import json
import platform

import joblib
import numpy as np
import pandas as pd
import sklearn
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import average_precision_score, roc_auc_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder
from sklearn.tree import DecisionTreeClassifier

from .diagnostics import diagnostics
from .features import ROOT, add_history, load_olist, split_by_time
from .predict import INPUT, predict_file, score
from .ranking import BUDGETS, daily_stats, rank_orders, summarize

SEED = 42
CATEGORICAL = ["origin_state", "destination_state"]
NUMERICAL = ["days_to_due", "item_count", "freight_value"]
EXPORT = ["order_id", "purchase_at", "purchase_date", "due_date", *CATEGORICAL, *NUMERICAL,
          "route_count", "route_median_days", "slack_days", "risk_score", "risk_rank",
          "due_rank", "late", "delivered_date"]
OUT = ROOT / "outputs"
MODELS = ROOT / "models"


def make_model(name, with_slack):
    numeric = NUMERICAL + (["slack_days"] if with_slack else [])
    preprocess = ColumnTransformer([
        ("states", OneHotEncoder(handle_unknown="ignore", sparse_output=False), CATEGORICAL),
        ("numeric", "passthrough", numeric),
    ])
    if name == "tree":
        model = DecisionTreeClassifier(max_depth=7, min_samples_leaf=80, random_state=SEED)
    elif name == "forest":
        model = RandomForestClassifier(n_estimators=200, max_depth=14, min_samples_leaf=20,
                                       max_features="sqrt", random_state=SEED, n_jobs=2)
    else:
        raise ValueError(name)
    return make_pipeline(preprocess, model), CATEGORICAL + numeric


def evaluate(model, name, with_slack, data, split):
    ranked = score(model, data)
    stats = next(row for row in summarize(daily_stats(ranked, 10), 10, split)
                 if row["policy"] == "risk")
    result = dict(split=split, model=name, with_slack=int(with_slack), selected=0,
                  roc_auc=roc_auc_score(ranked.late, ranked.risk_score),
                  pr_auc=average_precision_score(ranked.late, ranked.risk_score),
                  n_found_10=stats["n_found"], precision_10=stats["precision"],
                  recall_10=stats["recall"])
    return result, ranked


def run():
    OUT.mkdir(exist_ok=True)
    MODELS.mkdir(exist_ok=True)
    orders, audit = load_olist(ROOT / "data/raw")
    orders = split_by_time(add_history(orders))
    summary = orders.assign(no_route=(orders.route_count == 0)).groupby("split").agg(
        n_orders=("late", "size"), n_late=("late", "sum"), late_rate=("late", "mean"),
        n_no_route=("no_route", "sum"), first_purchase=("purchase_date", "min"),
        last_purchase=("purchase_date", "max"), last_delivery=("delivered_date", "max"))
    print(summary.to_string(), flush=True)
    summary.to_csv(OUT / "splits.csv")
    orders.to_csv(OUT / "features.csv.gz", index=False, compression={"method": "gzip", "mtime": 0})
    train, validation, test = [orders[orders.split == name]
                               for name in ["train", "validation", "test"]]
    models, results = {}, []
    for name in ["tree", "forest"]:
        for with_slack in [False, True]:
            model, features = make_model(name, with_slack)
            model.fit(train[features], train.late)
            models[(name, int(with_slack))] = model
            metrics, _ = evaluate(model, name, with_slack, validation, "validation")
            results.append(metrics)

    # Chốt cấu hình trước khi đánh giá bất kỳ mô hình nào trên quý II.
    best = max(results, key=lambda r: (r["recall_10"], r["pr_auc"], r["roc_auc"]))
    choice = (best["model"], best["with_slack"])
    chosen = models[choice]
    joblib.dump(chosen, MODELS / "selected.joblib", compress=3)
    audit.update(selected_model=choice[0], with_slack=choice[1], seed=SEED,
                 feature_names=chosen.feature_names_in_.tolist(),
                 versions=dict(python=platform.python_version(), sklearn=sklearn.__version__,
                               numpy=np.__version__, pandas=pd.__version__, joblib=joblib.__version__))
    (OUT / "audit.json").write_text(json.dumps(audit, indent=2, ensure_ascii=False), encoding="utf-8")
    baseline = orders[orders.purchase_date.str.startswith("2017")]
    rankings = {"baseline2017": rank_orders(baseline), "validation": score(chosen, validation)}
    for spec, model in models.items():
        metrics, ranked = evaluate(model, *spec, test, "test")
        results.append(metrics)
        if spec == choice:
            rankings["test"] = ranked
    for result in results:
        result["selected"] = int((result["model"], result["with_slack"]) == choice)
    comparison = pd.DataFrame(results)
    comparison.to_csv(OUT / "model_metrics.csv", index=False)
    print(comparison.to_string(index=False), flush=True)
    rankings["test"][EXPORT].to_csv(OUT / "scored_orders.csv", index=False)
    example = test.loc[test.purchase_date == "2018-04-01", INPUT]
    example.to_csv(OUT / "new_orders_example.csv", index=False)
    predict_file(OUT / "new_orders_example.csv", OUT / "predictions_example.csv", 10)
    demo = score(chosen, orders[orders.purchase_date == "2017-03-20"])
    demo[EXPORT].to_csv(OUT / "demo_2017-03-20.csv", index=False)

    reports, by_day = [], []
    for split, ranked in rankings.items():
        for budget in BUDGETS:
            daily = daily_stats(ranked, budget)
            reports.extend(summarize(daily, budget, split))
            by_day.append(daily.assign(split=split, budget=budget))
    policy = pd.DataFrame(reports)
    policy.to_csv(OUT / "policy_metrics.csv", index=False)
    pd.concat(by_day).to_csv(OUT / "daily_metrics.csv")
    diagnostics(orders, daily_stats(rankings["test"], 10), OUT / "diagnostics.json", SEED)
    print(policy.to_string(index=False), flush=True)


if __name__ == "__main__":
    run()
