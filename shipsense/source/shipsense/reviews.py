"""Nhật ký nghiệp vụ độc lập với CSDL phân tích, không thay đổi dữ liệu Olist."""
from contextlib import closing
from pathlib import Path
import re
import sqlite3

SCHEMA = (Path(__file__).resolve().parents[1] / "sql/reviews.sql").read_text(encoding="utf-8")


class InvalidReview(ValueError):
    pass


def connect(path):
    path = Path(path)
    path.parent.mkdir(exist_ok=True, parents=True)
    db = sqlite3.connect(path, timeout=5)
    db.row_factory = sqlite3.Row
    db.executescript(SCHEMA)
    return db


def append(path, order_id, role, action, note):
    """Mỗi bước chỉ được ghi một lần, kể cả khi hai tab cùng gửi."""
    if not isinstance(order_id, str) or not re.fullmatch("[0-9a-f]{32}", order_id):
        raise InvalidReview("Mã đơn không hợp lệ.")
    if (role, action) not in {("staff", "checked"), ("staff", "escalated"), ("lead", "resolved")}:
        raise InvalidReview("Thao tác không phù hợp với vai trò.")
    if not isinstance(note, str) or "\x00" in note:
        raise InvalidReview("Ghi chú không hợp lệ.")
    note = note.strip()
    if action != "checked" and not note:
        raise InvalidReview("Cần nhập lý do chuyển hoặc kết luận xử lý.")
    if len(note) > 500:
        raise InvalidReview("Nội dung tối đa 500 ký tự.")
    try:
        with closing(connect(path)) as db, db:
            db.execute("INSERT INTO review_events(order_id,role,action,note) VALUES (?,?,?,?)",
                       (order_id, role, action, note))
    except sqlite3.IntegrityError as exc:
        raise InvalidReview("Trạng thái đã thay đổi hoặc đơn chưa được chuyển. Hãy xem lại lịch sử.") from exc


def history(path):
    with closing(connect(path)) as db:
        rows = db.execute("SELECT * FROM review_events ORDER BY id")
        result = {}
        for row in rows:
            result.setdefault(row["order_id"], []).append(dict(row))
        return result
