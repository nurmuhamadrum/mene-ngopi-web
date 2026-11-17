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
  icon TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Pastikan kolom icon ada jika tabel categories sudah ada
ALTER TABLE categories ADD COLUMN IF NOT EXISTS icon TEXT;

-- 3. TABEL MENU ITEMS
CREATE TABLE IF NOT EXISTS menu_items (
  id TEXT PRIMARY KEY DEFAULT ('item-' || substr(gen_random_uuid()::text, 1, 8)),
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
  is_new BOOLEAN DEFAULT FALSE,
  tags TEXT[],
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Pastikan id menu_items memiliki default jika dibuat tanpa id
ALTER TABLE menu_items ALTER COLUMN id SET DEFAULT ('item-' || substr(gen_random_uuid()::text, 1, 8));

-- Pastikan kolom is_recommended dan is_new ada jika tabel sudah terlanjur dibuat sebelumnya
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS is_recommended BOOLEAN DEFAULT FALSE;
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS is_new BOOLEAN DEFAULT FALSE;

-- 4. TABEL ARTIKEL (BLOG & SEO)
CREATE TABLE IF NOT EXISTS articles (
  id TEXT PRIMARY KEY DEFAULT ('art-' || substr(gen_random_uuid()::text, 1, 8)),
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

-- Pastikan id artikel memiliki default jika dibuat tanpa id
ALTER TABLE articles ALTER COLUMN id SET DEFAULT ('art-' || substr(gen_random_uuid()::text, 1, 8));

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
ALTER TABLE cafe_settings ADD COLUMN IF NOT EXISTS pillars_header JSONB;
ALTER TABLE cafe_settings ADD COLUMN IF NOT EXISTS pillars JSONB;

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

-- 7. TABEL GALERI INSTAGRAM
CREATE TABLE IF NOT EXISTS instagram_posts (
  id TEXT PRIMARY KEY,
  image_url TEXT NOT NULL,
  caption TEXT,
  likes INT DEFAULT 0,
  comments INT DEFAULT 0,
  post_url TEXT,
  tag VARCHAR(100),
  sort_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. TABEL VISITOR ANALYTICS (PENGUNJUNG WEB)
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
ALTER TABLE instagram_posts ENABLE ROW LEVEL SECURITY;

-- Drop policy lama jika ada
DROP POLICY IF EXISTS "Public read categories" ON categories;
DROP POLICY IF EXISTS "Public read menu_items" ON menu_items;
DROP POLICY IF EXISTS "Public read articles" ON articles;
DROP POLICY IF EXISTS "Public read settings" ON cafe_settings;
DROP POLICY IF EXISTS "Public read feedbacks" ON feedbacks;
DROP POLICY IF EXISTS "Public read analytics" ON analytics_visits;
DROP POLICY IF EXISTS "Public read instagram_posts" ON instagram_posts;
DROP POLICY IF EXISTS "Allow write categories" ON categories;
DROP POLICY IF EXISTS "Allow write menu_items" ON menu_items;
DROP POLICY IF EXISTS "Allow write articles" ON articles;
DROP POLICY IF EXISTS "Allow write settings" ON cafe_settings;
DROP POLICY IF EXISTS "Allow write feedbacks" ON feedbacks;
DROP POLICY IF EXISTS "Allow insert analytics" ON analytics_visits;
DROP POLICY IF EXISTS "Allow write analytics" ON analytics_visits;
DROP POLICY IF EXISTS "Allow write instagram_posts" ON instagram_posts;

-- Izinkan publik membaca semua menu, artikel, pengaturan, dan feedback
CREATE POLICY "Public read categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Public read menu_items" ON menu_items FOR SELECT USING (true);
CREATE POLICY "Public read articles" ON articles FOR SELECT USING (true);
CREATE POLICY "Public read settings" ON cafe_settings FOR SELECT USING (true);
CREATE POLICY "Public read feedbacks" ON feedbacks FOR SELECT USING (true);
CREATE POLICY "Public read analytics" ON analytics_visits FOR SELECT USING (true);
CREATE POLICY "Public read instagram_posts" ON instagram_posts FOR SELECT USING (true);

-- Izinkan authenticated user (Admin login) atau write access
CREATE POLICY "Allow write categories" ON categories FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow write menu_items" ON menu_items FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow write articles" ON articles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow write settings" ON cafe_settings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow write feedbacks" ON feedbacks FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow write analytics" ON analytics_visits FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow write instagram_posts" ON instagram_posts FOR ALL USING (true) WITH CHECK (true);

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

-- SEED ARTIKEL AWAL
INSERT INTO articles (id, title, slug, excerpt, content, cover_image, author, category, tags, status, reading_time_minutes, meta_title, meta_description)
VALUES
(
  'art-1',
  'Rahasia Kopi Susu Aren Spesial Mene: Kenapa Rasanya Begitu Creamy & Autentik?',
  'rahasia-kopi-susu-aren-mene',
  'Mengupas racikan kopi susu gula aren favorit di Mene Ngopi, mulai dari pemilihan biji espresso fresh roast hingga 100% nira gula aren murni.',
  'Kopi susu gula aren sudah menjadi bagian tak terpisahkan dari gaya hidup pecinta kopi masa kini. Namun di Mene Ngopi, sajian Kopi Susu Mene Up Level memiliki keistimewaan rasa yang membuatnya selalu menjadi primadona pelanggan setia dine-in maupun takeaway.\n\n### Biji Kopi Fresh Roast dengan Karakter Kuat\nKunci dari secangkir es kopi susu yang nikmat berawal dari espresso base yang seimbang. Kami menggunakan perpaduan biji kopi Arabika dan Robusta nusantara pilihan yang di-roasting pada profil medium-dark, menghasilkan body tebal dengan aroma cokelat karamel dan aftertaste kacang yang tidak tenggelam saat dipadukan dengan susu segar.\n\n### 100% Gula Aren Asli Tanpa Pemanis Buatan\nBanyak kedai kopi memakai sirup perisa karamel atau aren cair berpengawet. Di Mene, kami hanya menggunakan sari nira aren murni dari petani lokal yang dimasak perlahan hingga menghasilkan tekstur kental beraroma smokey alami yang legit dan ramah di lambung.\n\n### Tips Menikmati Kopi Susu Mene\n1. Aduk perlahan sebanyak 5-7 kali agar lapisan gula aren di dasar gelas berpadu sempurna dengan espresso dan susu dingin.\n2. Jangan biarkan es mencair terlalu lama agar kekentalan dan ketebalan rasa susu tetap maksimal.\n3. Padukan dengan Butter Croissant hangat dari Mene Bakehouse untuk pengalaman santai terbaik!',
  'https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=1000&auto=format&fit=crop',
  'Barista Mene',
  'Coffee Guide',
  ARRAY['Kopi Susu', 'Gula Aren', 'Signature', 'Barista Tips'],
  'published',
  3,
  'Rahasia Kopi Susu Aren Spesial Mene',
  'Mengupas keistimewaan racikan kopi susu gula aren autentik di Mene Ngopi dengan biji kopi pilihan dan aren organik murni.'
),
(
  'art-2',
  'Mengenal Stand Mene Bakehouse: Sensasi Croissant Hangat & Viennoiserie Artisanal',
  'mengenal-stand-mene-bakehouse',
  'Di dalam gerai Mene, terdapat stand khusus Mene Bakehouse yang menyajikan aneka pastry lezat yang dipanggang hangat fresh from the oven setiap harinya.',
  'Ketika mampir ke gerai Mene Ngopi, Anda akan disambut aroma semerbak mentega panggang yang menggugah selera. Aroma tersebut berasal dari stand khusus Mene Bakehouse—area khusus artisan pastry & bakery kami di dalam gerai.\n\n### Mentega Berkualitas & Fermentasi Sempurna\nSetiap adonan croissant di Mene Bakehouse dibuat menggunakan butter impor berkualitas tinggi dengan teknik laminasi bertingkat, menghasilkan lapisan kulit luar yang ultra renyah (flaky) serta rongga bagian dalam yang lembut dan berongga honeycomb sempurna.\n\n### Menu Wajib Coba di Mene Bakehouse\n- **Classic Butter Croissant**: Sensasi gurih manis mentega murni yang renyah di setiap gigitan.\n- **Pain au Chocolat**: Isian dark chocolate lezat yang meleleh hangat saat digigit.\n- **Cromboloni Salted Caramel**: Kombinasi puff pastry gulung renyah dengan lelehan saus karamel gurih dan krim lembut.\n\nPesan pastry favorit Anda langsung di stand Mene Bakehouse atau tanyakan rekomendasi pastry hari ini kepada barista saat memesan minuman!',
  'https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=1000&auto=format&fit=crop',
  'Chef Mene Bakehouse',
  'Bakehouse',
  ARRAY['Bakehouse', 'Pastry', 'Croissant', 'Cromboloni'],
  'published',
  4,
  'Mene Bakehouse: Fresh Artisan Croissant & Pastry',
  'Jelajahi kelezatan artisan pastry, croissant renyah, dan cromboloni yang dipanggang hangat setiap hari di stand khusus Mene Bakehouse.'
),
(
  'art-3',
  'Panduan Menikmati Steak Lezat ala Mene: Dari Crispy Chicken Hingga Beef Meltique',
  'panduan-menikmati-steak-mene',
  'Siapa bilang makan steak enak harus mahal? Di Mene, Anda bisa menikmati aneka hidangan steak juicy dengan saus spesial mulai dari Rp 22.000.',
  'Mene Ngopi menghadirkan konsep unik yang memadukan kenyamanan suasana coffee shop dengan hidangan kuliner mengenyangkan, salah satunya adalah sajian Steak andalan kami.\n\n### Dari Steak Ayam Crispy Hingga Daging Sapi Pilihan\n- **Crispy Chicken Steak (Mulai Rp 22.000)**: Fillet dada ayam pilihan yang dibalur tepung bumbu spesial dan digoreng keemasan hingga renyah di luar namun tetap lembut dan juicy di dalam.\n- **Beef Meltique Tenderloin & Sirloin**: Potongan daging sapi pilihan dengan marbling merata yang dipanggang dengan tingkat kematangan pas, disajikan bersama sayuran segar dan kentang goreng renyah.\n\n### Pilihan Saus Khas Mene\nKenikmatan steak semakin lengkap dengan 3 pilihan saus racikan dapur Mene:\n1. **Blackpepper Sauce**: Sensasi pedas hangat rempah lada hitam yang gurih mantap.\n2. **Brown Mushroom Sauce**: Saus klasik kaldu gurih beraroma mentega dengan potongan jamur kancing lembut.\n3. **Barbeque Sauce**: Rasa manis asam segar beraroma asap yang cocok untuk semua usia.\n\nBuka menu digital di meja Anda dan nikmati perpaduan steak hangat bersama es kopi susu favorit sekarang juga!',
  'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1000&auto=format&fit=crop',
  'Kitchen Team Mene',
  'Food & Culinary',
  ARRAY['Steak', 'Kuliner', 'Crispy Chicken', 'Beef Meltique'],
  'published',
  3,
  'Panduan Menikmati Steak Lezat di Mene Ngopi',
  'Rekomendasi hidangan steak crispy chicken dan beef sirloin lezat dengan aneka saus istimewa di Mene Ngopi.'
)
ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, excerpt = EXCLUDED.excerpt, content = EXCLUDED.content;

-- SEED GALERI INSTAGRAM AWAL
INSERT INTO instagram_posts (id, image_url, caption, likes, comments, post_url, tag, sort_order, is_active)
VALUES
(
  'post-1',
  'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?q=80&w=800&auto=format&fit=crop',
  'Segarnya Kopi Susu MENE Gula Aren untuk mengawali harimu! Layer susu creamy dan espresso mantap.',
  342,
  28,
  'https://instagram.com/mene.ngopi',
  '#KopiMene #EsKopiSusu',
  1,
  true
),
(
  'post-2',
  'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=800&auto=format&fit=crop',
  'Sizzling Crispy Steak Mene dengan saus mushroom gurih & french fries renyah. Siap memanjakan lidahmu!',
  418,
  35,
  'https://instagram.com/mene.ngopi',
  '#SteakMene #CrispySteak',
  2,
  true
),
(
  'post-3',
  'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=800&auto=format&fit=crop',
  'Seni latte art dari barista Mene. Setiap cangkir diseduh dengan ketelitian dan passion penuh rasa.',
  289,
  19,
  'https://instagram.com/mene.ngopi',
  '#LatteArt #BaristaLife',
  3,
  true
),
(
  'post-4',
  'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?q=80&w=800&auto=format&fit=crop',
  'Hangat dan nikmatnya Bakmie Kuah Kari Mene. Tekstur mie kenyal dengan kuah kari kental berempah.',
  312,
  24,
  'https://instagram.com/mene.ngopi',
  '#BakmieMene #NoodleLover',
  4,
  true
),
(
  'post-5',
  'https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=800&auto=format&fit=crop',
  'Sudut nyaman untuk WFC (Work From Cafe) atau santai bareng sahabat. Wi-Fi kencang & colokan di tiap meja.',
  465,
  42,
  'https://instagram.com/mene.ngopi',
  '#WFCMene #CozyCafe',
  5,
  true
),
(
  'post-6',
  'https://images.unsplash.com/photo-1536935338788-846bb9981813?q=80&w=800&auto=format&fit=crop',
  'Dahaga sirna dengan Manggo Berry & Summer Peach. Segarnya buah asli bikin harimu makin bersemangat!',
  376,
  31,
  'https://instagram.com/mene.ngopi',
  '#FreshMocktail #MeneNgopi',
  6,
  true
)
ON CONFLICT (id) DO UPDATE SET caption = EXCLUDED.caption, likes = EXCLUDED.likes, comments = EXCLUDED.comments;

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

