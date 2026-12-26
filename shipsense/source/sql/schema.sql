-- Dùng SQLite. Cột theo đúng thứ tự trong CSV. Lưu mã bưu chính ở dạng chuỗi.
PRAGMA foreign_keys = ON;
CREATE TABLE customers (
    customer_id TEXT PRIMARY KEY NOT NULL,
    customer_unique_id TEXT NOT NULL,
    customer_zip_code_prefix TEXT NOT NULL,
    customer_city TEXT NOT NULL,
    customer_state TEXT NOT NULL CHECK(length(customer_state) = 2)
);
CREATE TABLE sellers (
    seller_id TEXT PRIMARY KEY NOT NULL,
    seller_zip_code_prefix TEXT NOT NULL,
    seller_city TEXT NOT NULL,
    seller_state TEXT NOT NULL CHECK(length(seller_state) = 2)
);
CREATE TABLE orders (
    order_id TEXT PRIMARY KEY NOT NULL,
    customer_id TEXT NOT NULL REFERENCES customers(customer_id),
    order_status TEXT NOT NULL,
    order_purchase_timestamp TEXT,
    order_approved_at TEXT,
    order_delivered_carrier_date TEXT,
    order_delivered_customer_date TEXT,
    order_estimated_delivery_date TEXT
);
CREATE TABLE order_items (
    order_id TEXT NOT NULL REFERENCES orders(order_id),
    order_item_id INTEGER NOT NULL CHECK(order_item_id > 0),
    product_id TEXT NOT NULL,
    seller_id TEXT NOT NULL REFERENCES sellers(seller_id),
    shipping_limit_date TEXT NOT NULL,
    price REAL NOT NULL CHECK(price >= 0),
    freight_value REAL NOT NULL CHECK(freight_value >= 0),
    PRIMARY KEY (order_id, order_item_id)
);
CREATE INDEX ix_items_seller ON order_items(seller_id);
CREATE INDEX ix_purchase ON orders(order_purchase_timestamp);
CREATE INDEX ix_delivery ON orders(order_delivered_customer_date);
