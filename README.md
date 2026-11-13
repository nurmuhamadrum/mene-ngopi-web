# ☕ mene. (Coffee / Steak / Noodle) - Web Platform & Admin CMS

Website resmi dan platform menu digital berbasis scan barcode meja untuk **mene. (Coffee / Steak / Noodle)**, dibangun menggunakan **Next.js (React)**, **Tailwind CSS**, dan **Supabase**, siap di-deploy ke **Vercel**.

---

## 🌟 Fitur Utama

### 1. 📱 Menu Digital & Barcode Scan Meja (`/menu?table=01`)
- **Scan Barcode di Meja**: Pelanggan memindai QR code di meja mereka, langsung membuka menu dengan identifikasi meja otomatis.
- **Katalog Lengkap (60+ Menu)**: Minuman Signature (*Kopi Mene, Mene Up Level, Manggo Berry*), Milk Base, Non-Coffee, Espresso Base, Aneka Steak, Bakmie Kering & Kuah Kari, Rice Bowl, Dimsum, Cemilan, dan Dessert.
- **Kustomisasi Pesanan**: Pilih temperatur (Hot/Ice), topping ekstra (Ice Cream, Nasi Putih), dan catatan khusus untuk dapur/barista.
- **Draft Pesanan (Order Slip)**: Pelanggan menyusun pesanan di HP dan menunjukkan layar order slip ke kasir untuk proses pembayaran.
- **Integrasi WhatsApp**: Opsional kirim draft pesanan langsung ke nomor WhatsApp kasir.

### 2. 🚀 Landing Page Interaktif (`/`)
- Hero banner dinamis dengan identitas visual brand *mene.*
- Penjelasan konsep *Trinity of Mene* (Coffee, Steak & Noodle).
- Showcase menu Best Seller terpopuler.
- Panduan cara pesan mudah 3 langkah dengan scan barcode meja.
- Informasi fasilitas: Wi-Fi kencang, banyak colokan (cocok WFC), AC indoor, dan outdoor smoking area.

### 3. ✍️ Blog & Kanal Artikel SEO (`/artikel` & `/artikel/[slug]`)
- Didesain terinspirasi dari strategi SEO *Fore Coffee* untuk menangkap pencarian Google organik seputar kopi, tempat nongkrong, dan rekomendasi makanan.
- Dilengkapi **JSON-LD Schema Markup** (`Article` & `BreadcrumbList`), OpenGraph metadata, dan social sharing button.
- **Cross-sell Widget**: Artikel otomatis menyematkan kartu menu terkait yang bisa langsung diklik menuju pemesanan.

### 4. 🛡️ Admin Panel CMS (`/admin`)
- **Dashboard Overview**: Pantau total menu, status ketersediaan, artikel SEO, dan jumlah meja terdaftar.
- **Kontrol Stok 1-Klik**: Tombol instan untuk mengubah status menu menjadi *Habis (Sold Out)* atau *Tersedia* secara real-time.
- **Manajemen Menu**: Tambah menu baru, edit harga Hot/Ice terpisah, deskripsi, dan upload gambar.
- **CMS Artikel SEO**: Editor teks artikel lengkap dengan konfigurasi Meta Title dan Meta Description khusus Google.
- **Generator QR Code Meja (`/admin/qr-meja`)**: Otomatis menghasilkan barcode QR resolusi tinggi untuk Meja 01 s/d Meja 20+ lengkap dengan tombol **Print / Simpan PDF** format kartu akrilik meja.
- **Pengaturan Cafe**: Kelola jam buka, alamat Google Maps, nomor WhatsApp kasir, dan pengumuman promo.

---

## 🛠️ Tech Stack
- **Framework**: Next.js 14+ (App Router, React 18, TypeScript)
- **Styling**: Tailwind CSS & Lucide React
- **Database & Backend**: Supabase (PostgreSQL, Supabase Storage, Auth) + LocalStorage Data Sync Fallback
- **QR Code Engine**: `qrcode`
- **Hosting Target**: Vercel

---

## 🚀 Panduan Menjalankan Project

### 1. Jalankan di Lingkungan Lokal
```bash
# Jalankan development server
npm run dev
```
Buka [http://localhost:3000](http://localhost:3000) di browser Anda.

### 2. Menghubungkan ke Supabase (Opsional tapi Direkomendasikan)
1. Buat project gratis di [supabase.com](https://supabase.com).
2. Buka menu **SQL Editor** di Supabase, lalu jalankan seluruh skrip SQL dari file `supabase/schema.sql`.
3. Buat file `.env.local` di folder root project:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJh......
```
4. Selesai! Web akan otomatis beralih dari penyimpanan lokal ke PostgreSQL Supabase.

---

## 🚢 Panduan Deploy ke Vercel

1. Push repository ini ke akun **GitHub / GitLab** Anda:
   ```bash
   git add .
   git commit -m "feat: complete mene ngopi website with digital menu and admin panel"
   git push origin main
   ```
2. Buka [vercel.com](https://vercel.com) dan klik **"Add New Project"**.
3. Import repository `mene-ngopi-web`.
4. Pada bagian **Environment Variables**, tambahkan:
   - `NEXT_PUBLIC_SUPABASE_URL` (jika menggunakan Supabase)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (jika menggunakan Supabase)
5. Klik **"Deploy"**. Website akan aktif dalam waktu kurang dari 2 menit!

