"""Chấm một lô đơn chưa có nhãn bằng mô hình Olist đã lưu."""
import argparse
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from .features import ROOT, add_history
from .ranking import BUDGETS, rank_orders

INPUT = ["order_id", "purchase_at", "due_date", "origin_state", "destination_state",
         "item_count", "freight_value"]
HISTORY = ["order_id", "delivered_at", "origin_state", "destination_state", "transit_days"]
STATES = set("AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split())
OUT = ROOT / "outputs"


def score(model, data):
    # Loại sai số khi thứ tự cộng của các cây thay đổi giữa những lần chạy song song.
    scores = model.predict_proba(data[model.feature_names_in_])[:, 1].round(12)
    return rank_orders(data.assign(risk_score=scores))


def prepare(raw):
    if set(raw.columns) != set(INPUT):
        raise ValueError("CSV phải có đúng 7 cột: " + ", ".join(INPUT))
    batch = raw[INPUT].copy()
    if batch.empty or batch.isna().any().any() or not batch.order_id.is_unique:
        raise ValueError("Lô rỗng, mã đơn trùng hoặc còn giá trị thiếu.")
    if not batch.order_id.str.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]*").all():
        raise ValueError("Mã đơn phải bắt đầu bằng một chữ hoặc số, có thể chứa thêm - và _.")
    for col in ["origin_state", "destination_state"]:
        if not batch[col].isin(STATES).all():
            raise ValueError(f"{col} cần mã bang Brazil gồm hai chữ in hoa.")
    for col in ["item_count", "freight_value"]:
        batch[col] = pd.to_numeric(batch[col], errors="raise")
        if not np.isfinite(batch[col]).all() or (batch[col] < 0).any():
            raise ValueError(f"{col} phải là số hữu hạn không âm.")
    if (batch.item_count < 1).any() or (batch.item_count % 1 != 0).any():
        raise ValueError("Số mặt hàng phải là số nguyên dương.")
    batch["item_count"] = batch.item_count.astype("int64")
    bought = pd.to_datetime(batch.purchase_at, format="%Y-%m-%d %H:%M:%S", errors="raise")
    due = pd.to_datetime(batch.due_date, format="%Y-%m-%d", errors="raise")
    if bought.isna().any() or due.isna().any() or (due < bought.dt.normalize()).any():
        raise ValueError("Ngày đặt hoặc hạn giao không hợp lệ.")
    batch["purchase_at"] = bought.dt.strftime("%Y-%m-%d %H:%M:%S")
    batch["purchase_date"] = bought.dt.strftime("%Y-%m-%d")
    batch["due_date"] = due.dt.strftime("%Y-%m-%d")
    batch["days_to_due"] = (due - bought.dt.normalize()).dt.days
    if batch.purchase_date.min() < "2018-04-01":
        raise ValueError("Chỉ chấm các đơn đặt sau khi chốt mô hình, từ 01/04/2018.")
    return batch


def predict_file(source: Path, destination: Path, budget: int):
    if budget not in BUDGETS:
        raise ValueError("Chọn hạn mức 5, 10 hoặc 20.")
    if source.resolve() == destination.resolve() or destination.suffix.lower() != ".csv":
        raise ValueError("Chọn tệp CSV đầu ra khác tệp đầu vào.")
    batch = prepare(pd.read_csv(source, dtype={"order_id": str}))
    history = pd.read_csv(OUT / "features.csv.gz", usecols=HISTORY)
    features = add_history(batch, history)
    model = joblib.load(ROOT / "models/selected.joblib")
    result = score(model, features)
    volume = result.groupby("purchase_date").order_id.transform("size")
    result["budget"] = budget
    result["selected"] = (result.risk_rank <= volume * budget // 100).astype(int)
    result.to_csv(destination, index=False)
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, default=OUT / "new_orders_example.csv",
                        help="CSV đơn hàng mới theo mẫu Olist")
    parser.add_argument("--output", type=Path, default=OUT / "predictions_example.csv",
                        help="CSV đầu ra, ghi đè nếu đã có")
    parser.add_argument("--budget", type=int, choices=BUDGETS, default=10, help="Tỷ lệ kiểm tra mỗi ngày")
    args = parser.parse_args()
    scored = predict_file(args.input, args.output, args.budget)
    print(f"Đã xếp hạng {len(scored)} đơn, chọn {int(scored.selected.sum())} đơn. Tệp: {args.output}")
