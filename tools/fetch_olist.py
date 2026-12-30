"""Tải hoặc đọc ZIP Olist v2, kiểm tra và bổ sung bốn bảng đầu vào của ShipSense."""
import argparse
from hashlib import file_digest
from http.client import HTTPException
from pathlib import Path
from shutil import copyfileobj
from tempfile import TemporaryDirectory
from urllib.request import urlopen
from zipfile import BadZipFile, ZipFile
from zlib import error as ZlibError

ROOT = Path(__file__).resolve().parents[1]
API = "https://www.kaggle.com/api/v1/datasets/download/olistbr/brazilian-ecommerce"
V2 = "https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce/versions/2"
MAX_ZIP = 96 * 1024 * 1024
# Số byte và SHA-256 của từng CSV gốc, độc lập với cách đóng gói ZIP.
EXPECTED = {
    "olist_orders_dataset.csv": (
        17654914, "8df58ef3d2d7e9944010f7beecd9b75367f5588ec6e3c91cec19ae3345ef9ecf"),
    "olist_order_items_dataset.csv": (
        15438671, "0bc4d068c4fe38cbb01bd90e8746e3c613fe7b4baef75fab7b0e329701c3e279"),
    "olist_sellers_dataset.csv": (
        174703, "1f643d2b950373b85735e7794b20986f528d7a000432e7c6f9bcbb44d0846a0e"),
    "olist_customers_dataset.csv": (
        9033957, "983a422239e1712ded753b3bf9ecf47dc73f144d306029dcfa99e70a226883d2"),
}


def check_file(path):
    size, digest = EXPECTED[path.name]
    if path.is_file() and path.stat().st_size == size:
        with path.open("rb") as stream:
            if file_digest(stream, "sha256").hexdigest() == digest:
                return
    raise ValueError(f"{path.name} không khớp bản Olist v2 (kích thước hoặc SHA-256).")


def download(path):
    total = 0
    with urlopen(API, timeout=90) as response, path.open("xb") as out:
        while chunk := response.read(1024 * 1024):
            total += len(chunk)
            if total > MAX_ZIP:
                raise ValueError("ZIP vượt giới hạn 96 MiB.")
            out.write(chunk)


def prepare(root, archive=None):
    """Không ghi đè. Xác minh toàn bộ đầu vào trước khi bổ sung tệp còn thiếu."""
    raw = root / "data" / "raw"
    missing = []
    for name in EXPECTED:
        path = raw / name
        if path.exists() or path.is_symlink():
            check_file(path)
        else:
            missing.append(name)
    if not missing and archive is None:
        return 0

    with TemporaryDirectory(prefix="shipsense-olist-") as tmp:
        stage = Path(tmp)
        if archive is None:
            archive = stage / "olist.zip"
            download(archive)
        if archive.stat().st_size > MAX_ZIP:
            raise ValueError("ZIP vượt giới hạn 96 MiB.")
        with ZipFile(archive) as source:
            names = source.namelist()
            for name, (size, _) in EXPECTED.items():
                if names.count(name) != 1 or source.getinfo(name).file_size != size:
                    raise ValueError(f"ZIP thiếu, trùng hoặc sai kích thước tệp {name}.")
                # Không giải nén đường dẫn tùy ý hoặc các bảng ngoài phạm vi.
                with source.open(name) as src, (stage / name).open("xb") as dst:
                    copyfileobj(src, dst)
                check_file(stage / name)

        raw.mkdir(parents=True, exist_ok=True)
        for name in missing:
            # Chế độ xb ngăn ghi đè ngay cả khi có tiến trình khác vừa tạo tệp.
            with (stage / name).open("rb") as src, (raw / name).open("xb") as dst:
                copyfileobj(src, dst)
    return len(missing)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--archive", type=Path, help="Tệp ZIP Olist v2 có sẵn, không truy cập mạng")
    parser.add_argument("--root", type=Path, default=ROOT, help="Thư mục dự án đích")
    args = parser.parse_args()
    try:
        n = prepare(args.root, args.archive)
    except (OSError, ValueError, BadZipFile, RuntimeError, HTTPException, ZlibError) as exc:
        parser.exit(1, f"Không thể chuẩn bị Olist. {exc}\n"
                       "Không ghi đè tệp hiện có. Nếu có bản khác, chọn thư mục mới bằng --root.\n"
                       f"Nếu nguồn đã thay đổi hoặc không tải được, tải ZIP phiên bản 2 tại {V2}\n"
                       'Rồi chạy python tools/fetch_olist.py --archive "duong-dan/olist.zip"\n')
    print(f"Đủ 4 bảng Olist v2 trong {args.root / 'data' / 'raw'}. Đã bổ sung {n} tệp.")


if __name__ == "__main__":
    main()
