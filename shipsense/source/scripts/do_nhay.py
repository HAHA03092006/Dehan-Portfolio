"""Độ nhạy của chênh lệch Recall@10 theo cơ cấu tuần trong quý II/2018.

Chạy sau python -m shipsense.pipeline bằng python scripts/do_nhay.py.
Giữ nguyên dự báo, lấy mẫu lại theo khối 7 ngày, có hoàn lại và ghép cặp
cùng tuần giữa hai cách chọn. Các phân vị chỉ mô tả độ nhạy trên quý này.
Không tái huấn luyện, không mô phỏng các cú sốc mới hay hiệu quả can thiệp.
"""
from pathlib import Path

import numpy as np
import pandas as pd


ROOT = Path(__file__).resolve().parents[1] / "artifacts"
SEED = 42
DRAWS = 10_000
BLOCK_SIZE = 7


def daily_counts(predictions):
    """Đếm lại độc lập từ điểm chưa làm tròn để kiểm tra chéo metrics.csv."""
    data = predictions.copy()
    data["day"] = pd.to_datetime(data.purchase_at).dt.normalize()
    data = data.set_index("order_id", verify_integrity=True).reset_index()
    assert data["late"].isin([0, 1]).all() and data.score.between(0, 1).all()
    daily = data.groupby("day").late.agg(n="size", late="sum")
    expected = pd.date_range("2018-04-01", "2018-06-30")
    if not daily.index.equals(expected):
        raise ValueError("Cần đủ 91 ngày đặt hàng của quý II/2018.")
    daily["k"] = daily.n // 10
    daily["random"] = daily.k * daily.late / daily.n
    for method in ("selected", "nearest"):
        by = ["due_date", "purchase_at", "order_id"]
        if method == "selected":
            by.insert(0, "score")
        ranked = data.sort_values(by, ascending=[key != "score" for key in by])
        chosen = ranked.groupby("day").cumcount() < ranked.day.map(daily.k)
        data[method] = chosen
        data[f"{method}_hits"] = data.late.where(data[method], 0)
        daily[method] = data.groupby("day")[f"{method}_hits"].sum()
    return daily, data


def coverage(data):
    """Đo khả năng phát hiện theo bang nhận và số đơn trễ hai quy tắc cùng phát hiện."""
    data = data.assign(both_hits=data.late * data.selected * data.nearest)
    result = data.groupby("destination").agg(
        n=("late", "size"), late=("late", "sum"), selected=("selected", "sum"),
        selected_hits=("selected_hits", "sum"), nearest=("nearest", "sum"),
        nearest_hits=("nearest_hits", "sum"), both_hits=("both_hits", "sum")
    )
    for method in ("selected", "nearest"):
        result[f"{method}_recall"] = result[f"{method}_hits"] / result.late.where(result.late > 0)
    return result.sort_values("n", ascending=False, kind="stable")



def sensitivity(daily):
    blocks = daily.groupby(np.arange(len(daily)) // BLOCK_SIZE).sum()
    draws = np.random.default_rng(SEED).integers(len(blocks), size=(DRAWS, len(blocks)))
    total_late = blocks.late.to_numpy()[draws].sum(axis=1)
    if (total_late == 0).any():
        raise ValueError("Có mẫu không chứa đơn trễ nên không thể tính Recall.")
    rows = []
    for baseline in ("nearest", "random"):
        diff = daily.selected - daily[baseline]
        paired = (blocks.selected - blocks[baseline]).to_numpy()[draws].sum(axis=1)
        low, high = np.quantile(100 * paired / total_late, [0.025, 0.975])
        rows.append(dict(
            baseline=baseline, block_days=BLOCK_SIZE, blocks=len(blocks),
            n_resamples=DRAWS, seed=SEED, days_higher=int((diff > 0).sum()),
            days_equal=int((diff == 0).sum()), days_lower=int((diff < 0).sum()),
            gain_pp=100 * diff.sum() / daily.late.sum(), p025_pp=low, p975_pp=high,
        ))
    return pd.DataFrame(rows)


if __name__ == "__main__":
    counts, orders = daily_counts(pd.read_csv(ROOT / "predictions.csv", float_precision="round_trip"))
    metrics = pd.read_csv(ROOT / "metrics.csv")
    test = metrics[(metrics.split == "test") & (metrics.rate == 10)]
    for method in ("selected", "nearest", "random"):
        row = test[test.selected == 1] if method == "selected" else test[test.method == method]
        assert len(row) == 1
        for source, target in (("n", "n"), ("late", "late"), ("k", "k"), (method, "hits")):
            np.testing.assert_allclose(counts[source].sum(), row[target].item(), atol=1e-6)
    coverage(orders).to_csv(ROOT / "coverage.csv")
    result = sensitivity(counts)
    result.to_csv(ROOT / "do_nhay.csv", index=False)
    print(result.to_string(index=False))
