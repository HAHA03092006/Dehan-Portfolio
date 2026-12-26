-- Sổ xử lý cục bộ. Hạng/điểm có thể được tính lại, mã đơn thì không đổi.
-- Chỉ ghi nối tiếp. Một đơn có 1 sự kiện nhân viên và tối đa 1 kết luận trưởng ca.
CREATE TABLE IF NOT EXISTS review_events (
    id INTEGER PRIMARY KEY,
    order_id TEXT NOT NULL CHECK(length(order_id) = 32),
    role TEXT NOT NULL CHECK(role IN ('staff','lead')),
    action TEXT NOT NULL CHECK(action IN ('checked','escalated','resolved')),
    note TEXT NOT NULL CHECK(length(note)<=500 AND (action='checked' OR length(trim(note))>0)),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    UNIQUE(order_id,role),
    CHECK((role='lead')=(action='resolved'))
);
CREATE TRIGGER IF NOT EXISTS require_escalation
BEFORE INSERT ON review_events WHEN NEW.action='resolved' AND NOT EXISTS (
    SELECT 1 FROM review_events WHERE order_id=NEW.order_id AND action='escalated'
)
BEGIN
    SELECT RAISE(ABORT, 'missing escalation');
END;
CREATE VIEW IF NOT EXISTS current_reviews AS
SELECT e.* FROM review_events AS e JOIN (
    SELECT order_id, MAX(id) AS last_id FROM review_events GROUP BY order_id
) AS s ON s.last_id=e.id;
