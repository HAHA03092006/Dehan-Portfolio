-- Điều kiện hồi cứu. Bỏ phần giờ khi so sánh hạn, giữ nguyên giờ cho lịch sử.
CREATE VIEW sample AS
SELECT o.order_id, o.customer_id, o.order_purchase_timestamp AS purchase_at,
       date(o.order_estimated_delivery_date) AS due_date,
       o.order_delivered_customer_date AS delivered_at,
       CAST(julianday(date(o.order_estimated_delivery_date))
            - julianday(date(o.order_purchase_timestamp)) AS INTEGER) AS promise_days,
       date(o.order_delivered_customer_date) > date(o.order_estimated_delivery_date) AS late
FROM orders o
WHERE o.order_status = 'delivered'
  AND datetime(o.order_purchase_timestamp) IS NOT NULL
  AND date(o.order_estimated_delivery_date) IS NOT NULL
  AND datetime(o.order_delivered_customer_date) IS NOT NULL;

-- Khử trùng bang gửi TRƯỚC khi ghép chuỗi. Không khử trùng phí bằng DISTINCT.
CREATE VIEW item_rollup AS
WITH origins AS (
    SELECT order_id, group_concat(seller_state, '+') AS origin
    FROM (
        SELECT DISTINCT i.order_id, s.seller_state
        FROM order_items i JOIN sellers s USING(seller_id)
        ORDER BY i.order_id, s.seller_state
    ) GROUP BY order_id
), totals AS (
    SELECT order_id, count(*) AS item_count, count(DISTINCT seller_id) AS seller_count,
           round(sum(freight_value), 2) AS freight
    FROM order_items GROUP BY order_id
)
SELECT t.*, r.origin FROM totals t JOIN origins r USING(order_id);

-- LEFT JOIN để pipeline phát hiện và dừng nếu mất thông tin đầu vào.
CREATE VIEW order_base AS
SELECT a.order_id, a.purchase_at, a.due_date, b.origin,
       c.customer_state AS destination, b.item_count, b.seller_count, b.freight,
       a.promise_days, a.delivered_at, a.late,
       CASE WHEN a.delivered_at < '2018-01-01' THEN 'train'
            WHEN a.purchase_at < '2018-01-01' THEN 'gap_train'
            WHEN a.delivered_at < '2018-04-01' THEN 'validation'
            WHEN a.purchase_at < '2018-04-01' THEN 'gap_validation'
            WHEN a.purchase_at < '2018-07-01' THEN 'test'
            ELSE 'later' END AS split
FROM sample a
LEFT JOIN customers c USING(customer_id)
LEFT JOIN item_rollup b USING(order_id);
