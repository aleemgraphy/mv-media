CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  image_url TEXT NOT NULL,
  image_alt TEXT NOT NULL,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  stripe_checkout_session_id TEXT UNIQUE,
  currency TEXT NOT NULL DEFAULT 'usd',
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'paid', 'failed', 'expired')),
  total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id_snapshot TEXT NOT NULL,
  product_name_snapshot TEXT NOT NULL,
  unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents >= 0),
  quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 10),
  image_url TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS stripe_webhook_events (
  event_id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS products_category_active_idx
  ON products (category, active);
CREATE INDEX IF NOT EXISTS orders_status_created_idx
  ON orders (status, created_at DESC);
CREATE INDEX IF NOT EXISTS order_items_order_id_idx
  ON order_items (order_id);

INSERT INTO products
  (id, slug, name, category, description, price_cents, image_url, image_alt, featured)
VALUES
  ('studio-headphones', 'studio-wireless-headphones', 'Studio wireless headphones', 'Audio',
   'Comfort-first sound for the long way home.', 12900,
   'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=85',
   'Over-ear headphones photographed in a studio', TRUE),
  ('everyday-earbuds', 'everyday-wireless-earbuds', 'Everyday wireless earbuds', 'Audio',
   'A pocket-sized pair for playlists on the move.', 7900,
   'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=1000&q=85',
   'Wireless earbuds and charging case', FALSE),
  ('field-watch', 'field-smart-watch', 'Field smart watch', 'Wearables',
   'A clear glance at the things that keep you moving.', 14900,
   'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85',
   'A wristwatch photographed against a clean background', TRUE),
  ('everyday-phone', 'everyday-smartphone', 'Everyday smartphone', 'Phones',
   'A familiar shape with room for the whole day.', 69900,
   'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1000&q=85',
   'A smartphone shown from the back', FALSE),
  ('room-speaker', 'room-wireless-speaker', 'Room wireless speaker', 'Audio',
   'Bring a little more sound into the room.', 8900,
   'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=1000&q=85',
   'A compact speaker on a neutral backdrop', FALSE),
  ('creator-camera', 'creator-mirrorless-camera', 'Creator mirrorless camera', 'Creator tools',
   'A hands-on camera for the ideas worth keeping.', 54900,
   'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1000&q=85',
   'A camera and lens photographed in warm studio light', TRUE),
  ('pocket-drive', 'pocket-solid-state-drive', 'Pocket solid-state drive', 'Accessories',
   'A small place to take your files with you.', 9900,
   'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=1000&q=85',
   'A portable storage drive', FALSE),
  ('play-controller', 'wireless-game-controller', 'Wireless game controller', 'Gaming',
   'Settle into another round, at your own pace.', 6900,
   'https://images.unsplash.com/photo-1607853202273-797f1c22a38e?auto=format&fit=crop&w=1000&q=85',
   'A video game controller in a colorful setup', FALSE)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  description = EXCLUDED.description,
  price_cents = EXCLUDED.price_cents,
  image_url = EXCLUDED.image_url,
  image_alt = EXCLUDED.image_alt,
  featured = EXCLUDED.featured,
  updated_at = NOW();
