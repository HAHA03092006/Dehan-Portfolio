"""Thử nghiệm độc lập trên dữ liệu Xe dù. Chạy bằng python vietnam/experiment.py."""
from collections import defaultdict
from pathlib import Path
from statistics import median

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import average_precision_score, roc_auc_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder
from sklearn.tree import DecisionTreeClassifier

ROOT = Path(__file__).resolve().parent
TIMES = ["created", "due", "delivered"]
CATEGORICAL = ["origin", "destination", "service"]
FEATURES = ["distance_band", "weight", "hour", "weekday", "lead_hours"]
TIES = ["due", "created", "order_id"]


def add_history(df):
    """Trung vị của các đơn có sự kiện giao xong trước lúc tạo đơn mới."""
    completed = df.sort_values("delivered").itertuples()
    event = next(completed, None)
    groups = defaultdict(list)
    medians, sources = [], []
    for row in df.itertuples():
        while event and event.delivered < row.created:
            duration = (event.delivered - event.created).total_seconds() / 3600
            for key in [(event.origin, event.destination), event.service, "*"]:
                groups[key].append(duration)
            event = next(completed, None)
        for key, level in [((row.origin, row.destination), "route"), (row.service, "service"), ("*", "global")]:
            if len(groups[key]) >= 5 or key == "*":
                medians.append(median(groups[key]) if groups[key] else 0)
                sources.append(level if groups[key] else "empty")
                break
    return df.assign(history_level=sources, history_hours=medians, slack_hours=df.lead_hours - medians)


def dataset():
    df = pd.read_csv(ROOT / "orders_vn.csv", parse_dates=TIMES)
    assert len(df) == df.order_id.nunique() == 2403 and df.created.is_monotonic_increasing
    assert df.due.isna().sum() == 105 and df.delivered.isna().sum() == 8
    df = df.dropna(subset=TIMES)
    df = df.loc[(df.due > df.created) & (df.delivered > df.created)].reset_index(drop=True)
    assert len(df) == 2287
    df["late"] = (df.delivered > df.due).astype(int)
    df["late_by_day"] = (df.delivered.dt.date > df.due.dt.date).astype(int)
    df["date"] = df.created.dt.strftime("%Y-%m-%d")
    df["hour"] = df.created.dt.hour
    df["weekday"] = df.created.dt.dayofweek
    df["lead_hours"] = (df.due - df.created).dt.total_seconds() / 3600
    df["split"] = np.select([
        df.delivered < "2024-04-01",
        (df.created >= "2024-04-01") & (df.delivered < "2024-07-01"),
        df.created >= "2024-07-01"
    ], ["train", "validation", "test"], default="history")
    return add_history(df)


def model_for(kind, slack):
    numeric = FEATURES + (["slack_hours"] if slack else [])
    transform = ColumnTransformer([
        ("cat", OneHotEncoder(handle_unknown="ignore", sparse_output=False), CATEGORICAL),
        ("num", "passthrough", numeric),
    ])
    if kind == "tree":
        clf = DecisionTreeClassifier(max_depth=5, min_samples_leaf=20, random_state=42)
    else:
        clf = RandomForestClassifier(n_estimators=200, max_depth=10, min_samples_leaf=5, random_state=42)
    return make_pipeline(transform, clf), CATEGORICAL + numeric


def evaluate(model, data, name):
    scores = model.predict_proba(data[model.feature_names_in_])[:, 1].round(12)
    out = data.assign(risk_score=scores)
    for col in ["risk", "due"]:
        keys = (["risk_score"] if col == "risk" else []) + TIES
        ordered = out.sort_values(keys, ascending=([False] if col == "risk" else []) + [True] * 3)
        out[col + "_rank"] = ordered.groupby("date").cumcount() + 1
    out["daily_n"] = out.groupby("date").order_id.transform("size")
    selected = out.risk_rank <= out.daily_n // 10
    hits = int(out.loc[selected, "late"].sum())
    return out, dict(split=data.split.iloc[0], model=name, n_checked=int(selected.sum()),
                     n_found=hits, recall=hits / out.late.sum(), precision=hits / selected.sum(),
                     average_precision=average_precision_score(out.late, scores),
                     roc_auc=roc_auc_score(out.late, scores))


def summary(data, mode, budget, policy, slots, hits):
    return dict(mode=mode, budget=budget, policy=policy, n_orders=len(data), n_late=data.late.sum(),
                n_checked=slots, n_found=hits, precision=hits / slots, recall=hits / data.late.sum())


def daily(data, budget):
    k = data.daily_n * budget // 100
    slots = int(k.groupby(data.date).first().sum())
    random_hits = (data.late * k / data.daily_n).sum()
    yield summary(data, "daily", budget, "random", slots, random_hits)
    for policy in ["risk", "due"]:
        selected = data[data[policy + "_rank"] <= k]
        assert len(selected) == slots and selected.order_id.is_unique
        yield summary(data, "daily", budget, policy, slots, int(selected.late.sum()))


def rolling(data):
    """Mỗi lần nhận đủ 10 đơn mới, kiểm tra một đơn còn mở và chưa đến hạn."""
    trace, expected = [], 0.0
    for date, group in data.groupby("date"):
        orders = list(group.sort_values("created").itertuples())
        seen = {"due": set(), "risk": set()}
        # Phân phối xác suất của tập đã chọn ở những mốc trước, theo chính sách ngẫu nhiên.
        states = {frozenset(): 1.0}
        for step in range(10, len(orders) + 1, 10):
            now = orders[step-1].created
            # delivered > now tương đương chưa ghi nhận giao tại mốc này.
            pool = [o for o in orders[:step] if o.delivered > now and o.due > now]
            assert pool
            record = dict(date=date, review_at=now, arrivals=step, n_open=len(pool))
            for policy in seen:
                # Xếp ngay trên các đơn đang mở, không dùng thứ hạng tổng kết cuối ngày.
                choice = min((o for o in pool if o.order_id not in seen[policy]),
                             key=lambda o: (-o.risk_score if policy == "risk" else 0,
                                            o.due, o.created, o.order_id))
                seen[policy].add(choice.order_id)
                record[policy + "_id"] = choice.order_id
                record[policy + "_late"] = choice.late
            new_states = defaultdict(float)
            for previous, p in states.items():
                available = [o for o in pool if o.order_id not in previous]
                for o in available:
                    probability = p / len(available)
                    new_states[previous | {o.order_id}] += probability
                    expected += probability * o.late
            states = new_states
            assert np.isclose(sum(states.values()), 1.0)
            trace.append(record)
    records = pd.DataFrame(trace)
    records.to_csv(ROOT / "rolling.csv", index=False)
    yield summary(data, "rolling", 10, "random", len(trace), expected)
    for policy in ["risk", "due"]:
        assert records[policy + "_id"].is_unique
        yield summary(data, "rolling", 10, policy, len(trace), int(records[policy + "_late"].sum()))


def main():
    df = dataset()
    stats = df.groupby("split").agg(n_orders=("late", "size"), n_late=("late", "sum"),
                                     n_late_by_day=("late_by_day", "sum"), days=("date", "nunique"))
    stats.to_csv(ROOT / "splits.csv")
    train, validation, test = [df[df.split == s].copy() for s in ("train", "validation", "test")]
    options, scores = {}, []
    for kind in ("tree", "forest"):
        for slack in (False, True):
            model, columns = model_for(kind, slack)
            name = kind + ("_slack" if slack else "_base")
            options[name] = model.fit(train[columns], train.late)
            scores.append(evaluate(model, validation, name)[1])
    chosen = max(scores, key=lambda x: (x["recall"], x["average_precision"], x["roc_auc"]))["model"]
    joblib.dump(options[chosen], ROOT / "selected.joblib", compress=3)
    for name, model in options.items():
        result, values = evaluate(model, test, name)
        scores.append(values)
        if name == chosen:
            ranked = result
    comparison = pd.DataFrame(scores)
    comparison["selected"] = comparison.model.eq(chosen)
    comparison.to_csv(ROOT / "models.csv", index=False)
    ranked.to_csv(ROOT / "ranking.csv", index=False)
    k = ranked.daily_n // 10
    by_day = ranked.assign(
        n_checked=k,
        hit_risk=ranked.late * (ranked.risk_rank <= k),
        hit_due=ranked.late * (ranked.due_rank <= k),
        overlap=(ranked.risk_rank <= k) & (ranked.due_rank <= k),
    ).groupby("date").agg(n_orders=("late", "size"), n_late=("late", "sum"),
                           n_checked=("n_checked", "first"), hit_risk=("hit_risk", "sum"),
                           hit_due=("hit_due", "sum"), overlap=("overlap", "sum"))
    by_day.to_csv(ROOT / "daily_10.csv")
    rows = [r for budget in [5, 10, 20] for r in daily(ranked, budget)] + list(rolling(ranked))
    metrics = pd.DataFrame(rows)
    metrics.to_csv(ROOT / "metrics.csv", index=False)
    print(stats, comparison.to_string(index=False), metrics.to_string(index=False), sep="\n")


if __name__ == "__main__":
    main()
