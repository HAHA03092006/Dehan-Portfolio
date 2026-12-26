-- Chạy lần lượt trên artifacts/olist.sqlite trong DB Browser for SQLite.
PRAGMA foreign_key_check;
SELECT order_status, count(*) AS n,
       count(*) - count(order_delivered_customer_date) AS missing_receipt
FROM orders GROUP BY order_status ORDER BY n DESC;

SELECT count(*) AS n, count(DISTINCT order_id) AS keys,
       sum(origin IS NULL OR destination IS NULL) AS missing_route,
       sum(seller_count > 1) AS multiple_sellers,
       sum(instr(origin, '+') > 0) AS multiple_states,
       sum(purchase_at >= delivered_at OR promise_days < 0) AS invalid_time
FROM order_base;

SELECT split, count(*) AS n, sum(late) AS late_count, round(avg(late)*100, 3) AS late_pct
FROM order_base GROUP BY split;

WITH d AS (
    SELECT * FROM sample WHERE date(purchase_at) = '2017-03-20'
)
SELECT count(*) AS n, count(*) * 10 / 100 AS capacity, min(due_date) AS first_due,
       sum(due_date = (SELECT min(due_date) FROM d)) AS tied
FROM d;

-- Đối chứng độc lập cho năm 2017 và Q2/2018. SQLite chia nguyên với hai toán hạng nguyên.
WITH by_day AS (
    SELECT date(purchase_at) AS day, late,
           row_number() OVER (PARTITION BY date(purchase_at)
                              ORDER BY due_date, purchase_at, order_id) AS pos
    FROM sample
    WHERE (purchase_at >= '2017-01-01' AND purchase_at < '2018-01-01')
       OR (purchase_at >= '2018-04-01' AND purchase_at < '2018-07-01')
), rates(rate) AS (VALUES (5), (10), (20)),
daily AS (
    SELECT day, rate, count(*) AS n, count(*) * rate / 100 AS k, sum(late) AS m
    FROM by_day CROSS JOIN rates GROUP BY day, rate
)
SELECT substr(day, 1, 4) AS year, rate, sum(pos <= k) AS checked,
       sum((pos <= k) * late) AS near_hits,
       round(sum(CASE WHEN pos = 1 THEN 1.0 * m * k / n ELSE 0 END), 1) AS expected
FROM by_day JOIN daily USING(day)
GROUP BY year, rate ORDER BY year, rate;
