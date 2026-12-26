-- Kiểm chứng trung vị của đơn thật có hai bang gửi. Chỉ dùng lịch sử cùng tuyến.
-- Chọn đơn đầu tiên theo giờ đặt trong quý II/2018 có tuyến RJ+SP đến RJ.
WITH target AS (
    SELECT * FROM order_base
    WHERE split = 'test' AND origin = 'RJ+SP' AND destination = 'RJ'
    ORDER BY purchase_at, order_id LIMIT 1
), origin_map AS (
    SELECT DISTINCT i.order_id, s.seller_state
    FROM order_items i JOIN sellers s USING (seller_id)
), history AS (
    SELECT r.seller_state AS origin, t.destination, t.promise_days,
           julianday(date(a.delivered_at)) - julianday(date(a.purchase_at)) AS days
    FROM target t
    JOIN origin_map r ON r.order_id = t.order_id
    JOIN origin_map p ON p.seller_state = r.seller_state
    JOIN sample a ON a.order_id = p.order_id AND a.delivered_at < t.purchase_at
    JOIN customers c ON c.customer_id = a.customer_id AND c.customer_state = t.destination
), ranked AS (
    SELECT *, row_number() OVER (PARTITION BY origin ORDER BY days) AS pos,
           count(*) OVER (PARTITION BY origin) AS n
    FROM history
)
SELECT origin, destination, n, avg(days) AS route_median,
       promise_days - avg(days) AS slack
FROM ranked WHERE pos IN ((n+1)/2, (n+2)/2)
GROUP BY origin, destination, n, promise_days ORDER BY slack, origin;
