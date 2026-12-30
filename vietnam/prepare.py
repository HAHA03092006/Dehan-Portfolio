"""Tạo bản trích rút tối thiểu từ Xe dù v6. Không cần chạy để tái lập kết quả."""
import argparse
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile

import pandas as pd

ROOT = Path(__file__).resolve().parent
CHECKSUM = "75d7ced68725e653875cbd6ff7b4906a1dd8e86819ef6651ecbc2fc7a671d441"


def prepare(path: Path):
    if path.suffix.lower() == ".zip":
        with ZipFile(path) as archive:
            content = archive.read("uds-orders-aug2024.csv")
    else:
        content = path.read_bytes()
    if sha256(content).hexdigest() != CHECKSUM:
        raise ValueError("Cần tệp uds-orders-aug2024.csv nguyên bản, phiên bản 6.")
    dates = ["createdAt", "expectedDeliveryTime", "deliveredAt"]
    locations = ["senderLat", "senderLng", "receiverLat", "receiverLng"]
    df = pd.read_csv(BytesIO(content), usecols=dates + locations + [
        "id", "orderStatus", "serviceType", "weight", "shippingDistance"
    ])
    assert len(df) == df.id.nunique() == 2403 and df.orderStatus.eq("success").all()
    for field in dates:
        df[field] = pd.to_datetime(df[field], utc=True).dt.tz_convert("Asia/Ho_Chi_Minh").dt.tz_localize(None)
    df = df.sort_values("createdAt").reset_index(drop=True)
    reduced = pd.DataFrame({"order_id": [f"VN{i:04d}" for i in range(1, len(df) + 1)]})
    reduced[["created", "due", "delivered"]] = df[dates]
    # Mã ô chỉ định danh nhóm. Không lưu bảng ánh xạ ô và tọa độ.
    assert not df[locations].isna().any().any()
    for side, name in [("sender", "origin"), ("receiver", "destination")]:
        cells = (df[[side + "Lat", side + "Lng"]] * 20 // 1).astype(int)
        codes, _ = pd.factorize(pd.MultiIndex.from_frame(cells), sort=False)
        reduced[name] = [f"{name[0].upper()}{n+1:03d}" for n in codes]
    reduced["service"] = df.serviceType
    reduced["weight"] = df.weight
    reduced["distance_band"] = (df.shippingDistance // 500).astype(int)
    reduced.to_csv(ROOT / "orders_vn.csv", index=False)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Đường dẫn đến ZIP hoặc CSV gốc")
    prepare(parser.parse_args().source)
