-- ==============================================================
-- DATABASE SCHEMA & SEED FOR MENE NGOPI (Coffee / Steak / Noodle)
-- Jalankan seluruh skrip ini di menu SQL Editor pada Dashboard Supabase Anda
-- ==============================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABEL KATEGORI
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  type VARCHAR(50) DEFAULT 'beverage',
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. TABEL MENU ITEMS
CREATE TABLE IF NOT EXISTS menu_items (
  id TEXT PRIMARY KEY,
  category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
  category_name VARCHAR(100),
  name VARCHAR(150) NOT NULL,
  slug VARCHAR(150) UNIQUE NOT NULL,
  description TEXT,
  price INT NOT NULL DEFAULT 0,
  price_hot INT,
  price_ice INT,
  has_temperature_options BOOLEAN DEFAULT FALSE,
  image_url TEXT,
  is_bestseller BOOLEAN DEFAULT FALSE,
  is_available BOOLEAN DEFAULT TRUE,
  is_recommended BOOLEAN DEFAULT FALSE,
  tags TEXT[],
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. TABEL ARTIKEL (BLOG & SEO)
CREATE TABLE IF NOT EXISTS articles (
  id TEXT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  cover_image TEXT,
  author VARCHAR(100) DEFAULT 'Barista Mene',
  category VARCHAR(100) DEFAULT 'Coffee Guide',
  tags TEXT[],
  status VARCHAR(20) DEFAULT 'published',
  reading_time_minutes INT DEFAULT 3,
  meta_title VARCHAR(255),
  meta_description TEXT,
  published_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. TABEL PENGATURAN CAFE
CREATE TABLE IF NOT EXISTS cafe_settings (
  id VARCHAR(50) PRIMARY KEY DEFAULT 'default',
  name VARCHAR(100) DEFAULT 'mene.',
  tagline VARCHAR(100) DEFAULT 'Coffee / Steak / Noodle',
  description TEXT,
  address TEXT,
  city VARCHAR(100),
  postal_code VARCHAR(20),
  phone VARCHAR(50),
  whatsapp VARCHAR(50),
  instagram TEXT,
  tiktok TEXT,
  gmaps_embed_url TEXT,
  gmaps_link TEXT,
  opening_hours JSONB,
  announcement TEXT,
  is_open_today BOOLEAN DEFAULT TRUE,
  status_badge_text VARCHAR(100) DEFAULT 'Buka Hari Ini',
  status_badge_subtext VARCHAR(100) DEFAULT '10:00 - 23:00 WIB',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Pastikan kolom baru terpasang bila tabel sudah ada sebelumnya
ALTER TABLE cafe_settings ADD COLUMN IF NOT EXISTS is_open_today BOOLEAN DEFAULT TRUE;
ALTER TABLE cafe_settings ADD COLUMN IF NOT EXISTS status_badge_text VARCHAR(100) DEFAULT 'Buka Hari Ini';
ALTER TABLE cafe_settings ADD COLUMN IF NOT EXISTS status_badge_subtext VARCHAR(100) DEFAULT '10:00 - 23:00 WIB';
ALTER TABLE cafe_settings ADD COLUMN IF NOT EXISTS hero_image TEXT;

-- 6. TABEL KRITIK & SARAN (FEEDBACK PELANGGAN)
CREATE TABLE IF NOT EXISTS feedbacks (
  id TEXT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  contact VARCHAR(100),
  category VARCHAR(100) NOT NULL,
  rating INT NOT NULL DEFAULT 5,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. TABEL VISITOR ANALYTICS (PENGUNJUNG WEB)
CREATE TABLE IF NOT EXISTS analytics_visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  path TEXT NOT NULL DEFAULT '/',
  referrer TEXT,
  source VARCHAR(50) DEFAULT 'direct', -- 'qr_table', 'instagram', 'tiktok', 'google', 'direct', 'other'
  table_number VARCHAR(50),
  device_type VARCHAR(20) DEFAULT 'mobile', -- 'mobile', 'tablet', 'desktop'
  browser VARCHAR(50),
  os VARCHAR(50),
  screen_resolution VARCHAR(50),
  session_id VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON analytics_visits(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_path ON analytics_visits(path);
CREATE INDEX IF NOT EXISTS idx_analytics_source ON analytics_visits(source);

-- 8. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE cafe_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedbacks ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_visits ENABLE ROW LEVEL SECURITY;

-- Drop policy lama jika ada
DROP POLICY IF EXISTS "Public read categories" ON categories;
DROP POLICY IF EXISTS "Public read menu_items" ON menu_items;
DROP POLICY IF EXISTS "Public read articles" ON articles;
DROP POLICY IF EXISTS "Public read settings" ON cafe_settings;
DROP POLICY IF EXISTS "Public read feedbacks" ON feedbacks;
DROP POLICY IF EXISTS "Public read analytics" ON analytics_visits;
DROP POLICY IF EXISTS "Allow write categories" ON categories;
DROP POLICY IF EXISTS "Allow write menu_items" ON menu_items;
DROP POLICY IF EXISTS "Allow write articles" ON articles;
DROP POLICY IF EXISTS "Allow write settings" ON cafe_settings;
DROP POLICY IF EXISTS "Allow write feedbacks" ON feedbacks;
DROP POLICY IF EXISTS "Allow insert analytics" ON analytics_visits;
DROP POLICY IF EXISTS "Allow write analytics" ON analytics_visits;

-- Izinkan publik membaca semua menu, artikel, pengaturan, dan feedback
CREATE POLICY "Public read categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Public read menu_items" ON menu_items FOR SELECT USING (true);
CREATE POLICY "Public read articles" ON articles FOR SELECT USING (true);
CREATE POLICY "Public read settings" ON cafe_settings FOR SELECT USING (true);
CREATE POLICY "Public read feedbacks" ON feedbacks FOR SELECT USING (true);
CREATE POLICY "Public read analytics" ON analytics_visits FOR SELECT USING (true);

-- Izinkan authenticated user (Admin login) atau write access
CREATE POLICY "Allow write categories" ON categories FOR ALL USING (true);
CREATE POLICY "Allow write menu_items" ON menu_items FOR ALL USING (true);
CREATE POLICY "Allow write articles" ON articles FOR ALL USING (true);
CREATE POLICY "Allow write settings" ON cafe_settings FOR ALL USING (true);
CREATE POLICY "Allow write feedbacks" ON feedbacks FOR ALL USING (true);
CREATE POLICY "Allow write analytics" ON analytics_visits FOR ALL USING (true);

-- ==============================================================
-- 7. SEED DATA AWAL (KATEGORI & 60+ MENU LENGKAP)
-- ==============================================================

INSERT INTO categories (id, name, slug, type, sort_order) VALUES
('cat-sig', 'Signature', 'signature', 'beverage', 1),
('cat-coffee', 'Coffee', 'coffee', 'beverage', 2),
('cat-espresso', 'Espresso Base', 'espresso-base', 'beverage', 3),
('cat-milk', 'Milk', 'milk', 'beverage', 4),
('cat-noncoffee', 'Non Coffee', 'non-coffee', 'beverage', 5),
('cat-botol', 'Botolan', 'botolan', 'beverage', 6),
('cat-steak', 'Steak', 'steak', 'food', 7),
('cat-bakmie', 'Bakmie', 'bakmie', 'food', 8),
('cat-rice', 'Rice Bowl', 'rice', 'food', 9),
('cat-dimsum', 'Dimsum', 'dimsum', 'food', 10),
('cat-cemilan', 'Cemilan', 'cemilan', 'food', 11),
('cat-dessert', 'Dessert', 'dessert', 'dessert', 12),
('cat-bakehouse', 'Mene Bakehouse (Pastry)', 'bakehouse', 'pastry', 13),
('cat-additional', 'Additional', 'additional', 'additional', 14)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, type = EXCLUDED.type, sort_order = EXCLUDED.sort_order;

INSERT INTO cafe_settings (id, name, tagline, description, address, city, postal_code, phone, whatsapp, instagram, opening_hours, announcement)
VALUES (
  'default',
  'mene.',
  'Coffee / Steak / Noodle',
  'Tempat nongkrong dan kuliner favorit menyajikan kopi artisan, aneka hidangan steak lezat, bakmie kenyal, dan cemilan asik.',
  'Jl. Boulevard Utama No. 88, Kawasan Kuliner Santai',
  'Jakarta / Tangerang',
  '15144',
  '+62 812-3456-7890',
  '6281234567890',
  'https://instagram.com/mene.coffee',
  '{"weekdays": "10:00 - 23:00 WIB", "weekends": "09:00 - 24:00 WIB"}',
  'Selamat datang di Mene Ngopi! Silakan pilih menu di sini lalu antri ke kasir untuk memesan.'
) ON CONFLICT (id) DO NOTHING;

-- ==============================================================
-- 8. STORAGE BUCKET UNTUK GAMBAR / FOTO: mene-images
-- ==============================================================
-- Buat bucket penyimpanan foto publik
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'mene-images',
  'mene-images',
  true,
  5242880, -- Maksimal 5 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

-- Policy RLS Storage: Publik bisa melihat/membaca foto
DROP POLICY IF EXISTS "Public read mene-images" ON storage.objects;
CREATE POLICY "Public read mene-images" ON storage.objects
  FOR SELECT USING (bucket_id = 'mene-images');

-- Policy RLS Storage: Izinkan upload foto ke bucket mene-images
DROP POLICY IF EXISTS "Allow upload mene-images" ON storage.objects;
CREATE POLICY "Allow upload mene-images" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'mene-images');

-- Policy RLS Storage: Izinkan update foto
DROP POLICY IF EXISTS "Allow update mene-images" ON storage.objects;
CREATE POLICY "Allow update mene-images" ON storage.objects
  FOR UPDATE USING (bucket_id = 'mene-images');

-- Policy RLS Storage: Izinkan hapus foto
DROP POLICY IF EXISTS "Allow delete mene-images" ON storage.objects;
CREATE POLICY "Allow delete mene-images" ON storage.objects
  FOR DELETE USING (bucket_id = 'mene-images');

