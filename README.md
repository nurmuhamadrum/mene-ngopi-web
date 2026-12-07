# Mene Ngopi & Mene Bakehouse — Web Platform & Admin CMS

Website resmi dan katalog menu digital berbasis QR meja untuk **Mene Ngopi** (`Coffee / Steak / Noodle`) beserta sub-brand artisan pastry **Mene Bakehouse**. Dibangun dengan Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, dan Supabase, serta siap di-deploy ke Vercel.

Website: [https://www.menengopi.shop](https://www.menengopi.shop)

---

## Tampilan Aplikasi

| Halaman Utama (Hero) | Sub-Brand Mene Bakehouse |
| :---: | :---: |
| ![Halaman Utama Mene Ngopi](docs/screenshots/home.png) | ![Section Mene Bakehouse](docs/screenshots/bakehouse.png) |

| Katalog Menu Digital (`/menu`) | Lokasi & Jam Operasional (`/lokasi`) |
| :---: | :---: |
| ![Katalog Menu Digital](docs/screenshots/menu.png) | ![Halaman Lokasi & Jam Operasional](docs/screenshots/lokasi.png) |

---

## Fitur Utama

### 1. Katalog Menu Digital Meja (`/menu`)
- Pelanggan memindai QR code di meja untuk melihat katalog lengkap makanan, minuman, dan pastry lalu langsung memesan ke kasir.
- Mendukung pencarian menu, filter kategori, filter jenis (Minuman, Makanan, Pastry, Best Seller, Rekomendasi, Menu Baru), serta informasi varian Hot / Ice.
- Dilengkapi filter khusus untuk sub-brand **Mene Bakehouse** (`/menu?type=pastry`).
- Dilengkapi drawer ringkasan pilihan menu untuk memudahkan pelanggan mencatat pesanan sebelum ke kasir.

### 2. QR Barcode Universal Meja (`/admin/qr-meja`)
- Satu QR code universal yang mengarah langsung ke halaman `/menu`.
- Dilengkapi template kartu akrilik meja siap cetak (Print / Simpan PDF) lengkap dengan logo dan panduan penggunaan.

### 3. Admin Panel CMS (`/admin`)
- Desain tema terang (*light theme*) yang bersih dan nyaman digunakan di kasir maupun operasional.
- **Manajemen Menu & Kategori**: Tambah/edit item, harga Hot/Ice, foto produk, flagging Best Seller / Rekomendasi / Baru, serta toggle ketersediaan *Tersedia* / *Habis* dalam 1 klik.
- **CMS Artikel**: Editor artikel dengan pengaturan Meta Title dan Meta Description.
- **Galeri Instagram & Kritik Saran**: Kelola unggahan galeri dan pantau masukan pelanggan.
- **Analitik Pengunjung & Pengaturan Profil**: Pantau kunjungan halaman serta ubah jam operasional, tautan Google Maps, kontak WhatsApp, dan status buka/tutup outlet.

### 4. Autentikasi Admin (`/admin/login`)
- Terintegrasi dengan **Supabase Auth** (`supabase.auth.signInWithPassword`).
- Seluruh rute `/admin/*` diproteksi secara otomatis dan diberi meta tag `noindex, nofollow` agar tidak terindeks mesin pencari.

### 5. Kesiapan SEO & Google Search Console
- Mendukung `robots.txt` (`src/app/robots.ts`) dan `sitemap.xml` dinamis (`src/app/sitemap.ts`) yang otomatis menyertakan artikel berstatus *published*.
- Dilengkapi Structured Data JSON-LD (`WebSite`, `CafeOrCoffeeShop`, `Bakery` untuk Mene Bakehouse, dan `Article`), canonical URL per halaman, serta OpenGraph & Twitter Card.
- Menyertakan file verifikasi HTML Google Search Console di `public/`.

---

## Teknologi yang Digunakan

- **Framework**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS, Lucide React
- **Backend & Auth**: Supabase (`@supabase/supabase-js`, `@supabase/ssr`)
- **Utilitas**: `qrcode` untuk generator QR meja
- **Deployment**: Vercel

---

## Panduan Menjalankan di Lokal

### 1. Instalasi Dependensi
```bash
npm install
```

### 2. Konfigurasi Environment Variables
Salin `.env.example` menjadi `.env` lalu isi sesuai proyek Supabase Anda:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
NEXT_PUBLIC_SITE_URL=https://www.menengopi.shop
```

### 3. Setup Database & Akun Admin Supabase
1. Buka **SQL Editor** pada Dashboard Supabase, lalu jalankan isi file `supabase/schema.sql`.
2. Buat akun admin melalui **Authentication > Users > Add user** di Dashboard Supabase.
3. Login ke Admin Panel melalui `http://localhost:3000/admin/login`.

### 4. Jalankan Server Pengembangan
```bash
npm run dev
```

Buka `http://localhost:3000` di browser. Untuk memastikan build produksi berjalan baik:

```bash
npm run build
npm run start
```

---

## Panduan Deploy ke Vercel

1. Push perubahan terbaru ke repository Git:
   ```bash
   git add .
   git commit -m "docs: update README and add application screenshots"
   git push origin master
   ```
2. Import repository `mene-ngopi-web` di [Vercel](https://vercel.com).
3. Tambahkan Environment Variables berikut di pengaturan proyek Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (contoh: `https://www.menengopi.shop`)
4. Jalankan **Deploy**.
