-- Kiểm tra bổ sung. Các cột duyệt đơn và chuyển hãng không phải đầu vào.
SELECT count(*) AS eligible,
       sum(date(a.delivered_at) = a.due_date AND time(a.delivered_at) > '00:00:00')
          AS received_on_due_after_midnight,
       sum(o.order_delivered_carrier_date > a.delivered_at) AS handoff_after_delivery,
       sum(o.order_approved_at > a.delivered_at) AS approval_after_delivery
FROM sample a JOIN orders o USING(order_id);

SELECT o.order_status, count(*) AS without_items
FROM orders o
WHERE NOT EXISTS (SELECT 1 FROM order_items i WHERE i.order_id = o.order_id)
GROUP BY o.order_status;

SELECT sum(item_count > 1) AS multi_item,
       count(DISTINCT destination) AS receiver_states,
       min(freight) AS min_freight, max(freight) AS max_freight,
       min(promise_days) AS shortest_promise, max(promise_days) AS longest_promise
FROM order_base;
