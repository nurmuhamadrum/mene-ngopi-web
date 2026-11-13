-- ==============================================================
-- DATABASE SCHEMA & SEED FOR MENE NGOPI (Coffee / Steak / Noodle)
-- Jalankan skrip ini di SQL Editor pada Dashboard Supabase Anda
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
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. TABEL DAFTAR MEJA & QR
CREATE TABLE IF NOT EXISTS tables (
  id TEXT PRIMARY KEY,
  table_number VARCHAR(20) UNIQUE NOT NULL,
  location VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE cafe_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE tables ENABLE ROW LEVEL SECURITY;

-- Izinkan publik membaca semua menu & artikel
CREATE POLICY "Public read categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Public read menu_items" ON menu_items FOR SELECT USING (true);
CREATE POLICY "Public read articles" ON articles FOR SELECT USING (true);
CREATE POLICY "Public read settings" ON cafe_settings FOR SELECT USING (true);
CREATE POLICY "Public read tables" ON tables FOR SELECT USING (true);

-- Izinkan operasi tulis untuk admin atau anon (sesuaikan sesuai kebutuhan auth)
CREATE POLICY "Allow write categories" ON categories FOR ALL USING (true);
CREATE POLICY "Allow write menu_items" ON menu_items FOR ALL USING (true);
CREATE POLICY "Allow write articles" ON articles FOR ALL USING (true);
CREATE POLICY "Allow write settings" ON cafe_settings FOR ALL USING (true);
CREATE POLICY "Allow write tables" ON tables FOR ALL USING (true);

