-- SQLite. Thu gọn theo đơn hàng trước khi ghép với khách hàng, tránh nhân bản.
-- Chọn người bán có nhiều mặt hàng nhất, nếu hòa chọn seller_id nhỏ nhất.
WITH seller_summary AS (
    SELECT order_id, seller_id, COUNT(*) AS items, SUM(freight_value) AS freight
    FROM order_items
    GROUP BY order_id, seller_id
), seller_rank AS (
    SELECT order_id, seller_id,
           ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY items DESC, seller_id ASC) AS rn,
           SUM(items) OVER (PARTITION BY order_id) AS item_count,
           ROUND(SUM(freight) OVER (PARTITION BY order_id), 2) AS freight_value,
           COUNT(*) OVER (PARTITION BY order_id) AS seller_count
    FROM seller_summary
), sample AS (
    SELECT order_id, customer_id, order_purchase_timestamp AS purchase_at,
           order_delivered_customer_date AS delivered_at,
           DATE(order_estimated_delivery_date) AS due_date
    FROM orders
    WHERE order_status = 'delivered'
      AND DATE(order_purchase_timestamp) IS NOT NULL
      AND DATE(order_delivered_customer_date) IS NOT NULL
      AND DATE(order_estimated_delivery_date) IS NOT NULL
)
SELECT o.order_id, o.purchase_at, DATE(o.purchase_at) AS purchase_date,
       o.due_date, s.seller_state AS origin_state, c.customer_state AS destination_state,
       CAST(JULIANDAY(o.due_date) - JULIANDAY(DATE(o.purchase_at)) AS INTEGER) AS days_to_due,
       r.item_count, r.freight_value, r.seller_count,
       -- Các cột sau chỉ dùng cho kiểm tra, chia tập, tạo nhãn và cập nhật lịch sử sau giao.
       o.delivered_at, DATE(o.delivered_at) AS delivered_date,
       CAST(JULIANDAY(DATE(o.delivered_at)) - JULIANDAY(DATE(o.purchase_at)) AS INTEGER) AS transit_days,
       CASE WHEN DATE(o.delivered_at) > o.due_date THEN 1 ELSE 0 END AS late
FROM sample AS o
LEFT JOIN seller_rank AS r ON r.order_id = o.order_id AND r.rn = 1
LEFT JOIN sellers AS s ON s.seller_id = r.seller_id
LEFT JOIN customers AS c ON c.customer_id = o.customer_id
ORDER BY o.purchase_at, o.order_id;
