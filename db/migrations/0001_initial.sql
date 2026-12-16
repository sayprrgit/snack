PRAGMA foreign_keys = ON;

CREATE TABLE dishes (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 2 AND 80),
  description TEXT NOT NULL DEFAULT '' CHECK (length(description) <= 300),
  allergens TEXT NOT NULL DEFAULT '' CHECK (length(allergens) <= 300),
  price_cents INTEGER NOT NULL CHECK (price_cents BETWEEN 1 AND 100000),
  photo_path TEXT,
  photo BLOB CHECK (photo IS NULL OR length(photo) <= 1500000),
  photo_type TEXT CHECK (photo_type IS NULL OR photo_type IN ('image/jpeg', 'image/png', 'image/webp')),
  is_on_menu INTEGER NOT NULL DEFAULT 0 CHECK (is_on_menu IN (0, 1)),
  is_available INTEGER NOT NULL DEFAULT 1 CHECK (is_available IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
) STRICT;

CREATE TABLE orders (
  id TEXT PRIMARY KEY NOT NULL,
  business_date TEXT NOT NULL,
  service TEXT NOT NULL CHECK (service IN ('MIDDAY', 'EVENING')),
  customer_first_name TEXT NOT NULL CHECK (length(customer_first_name) BETWEEN 1 AND 60),
  customer_last_name TEXT NOT NULL CHECK (length(customer_last_name) BETWEEN 1 AND 60),
  customer_phone TEXT NOT NULL CHECK (length(customer_phone) BETWEEN 8 AND 20),
  status TEXT NOT NULL DEFAULT 'RECEIVED' CHECK (status IN ('RECEIVED', 'PREPARING', 'READY', 'PICKED_UP')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
) STRICT;

CREATE TABLE order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  dish_id TEXT NOT NULL,
  dish_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 10),
  unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents BETWEEN 1 AND 100000)
) STRICT;

CREATE INDEX orders_business_date_created_at ON orders(business_date, created_at DESC);
CREATE INDEX order_items_order_id ON order_items(order_id);

CREATE TRIGGER order_items_check_availability
BEFORE INSERT ON order_items
WHEN NOT EXISTS (
  SELECT 1 FROM dishes
  WHERE id = NEW.dish_id AND is_on_menu = 1 AND is_available = 1
)
BEGIN
  SELECT RAISE(ABORT, 'dish_unavailable');
END;
