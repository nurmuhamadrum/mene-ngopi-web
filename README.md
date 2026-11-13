# ☕ mene. (Coffee / Steak / Noodle) - Web Platform & Admin CMS

Website resmi dan katalog menu digital berbasis barcode meja untuk **mene. (Coffee / Steak / Noodle)**, dibangun menggunakan **Next.js (React)**, **Tailwind CSS**, dan **Supabase**, siap di-deploy ke **Vercel**.

---

## 🌟 Fitur Utama & Penyesuaian

### 1. 📱 Buku Menu Digital Meja (`/menu`)
- **Display Menu Murni**: Pelanggan memindai QR code di meja untuk membuka katalog menu digital. Tidak ada pemesanan via web; pelanggan memilih menu lalu langsung antri ke kasir.
- **Katalog Lengkap (60+ Menu)**: Minuman Signature (*Kopi Mene, Mene Up Level, Manggo Berry*), Milk Base, Non-Coffee, Espresso Base, Aneka Steak (*Crispy, Chicken & Beef*), Bakmie Kering & Kuah Kari, Rice Bowl, Dimsum, Cemilan, dan Dessert.
- **Informasi Varian & Suhu**: Pelanggan dapat melihat rincian rasa dan perbedaan harga Hot / Ice.
- **Pemberitahuan Kasir Jelas**: Terdapat banner informatif ramah pelanggan: *"Silakan pilih menu Anda, lalu pesan & bayar langsung di kasir"*.

### 2. 🔲 1 QR Barcode Universal untuk Semua Meja (`/admin/qr-meja`)
- **Satu Barcode Standar**: Cukup satu desain QR code universal yang mengarah ke `/menu`.
- **Siap Cetak / Print PDF**: Dilengkapi template kartu akrilik meja elegan dengan logo *mene.*, instruksi scan, dan panduan kasir. Cukup klik tombol **"Cetak Kartu Akrilik Meja"** atau simpan sebagai PDF.

### 3. ☀️ Admin Panel CMS Tema Terang (`/admin`)
- **Desain Bersih & Elegan**: Menggunakan tema terang (*Light Theme*) dengan latar putih, aksen oranye khas Mene, dan tipografi modern yang nyaman digunakan di kasir/kantor.
- **Kontrol Ketersediaan 1-Klik**: Tombol instan untuk mengubah menu menjadi *Tersedia* atau *Habis (Sold Out)* secara real-time.
- **Manajemen Menu**: Tambah, edit harga Hot/Ice, foto, dan deskripsi menu.
- **CMS Artikel SEO**: Editor artikel dengan optimasi Google Meta Title & Meta Description (terinspirasi Fore Coffee).
- **Pengaturan Profil**: Edit jam buka, tautan Google Maps, dan nomor WhatsApp.

### 4. 🔐 Autentikasi Admin Supabase (`/admin/login`)
- Terhubung langsung dengan **Supabase Auth** (`supabase.auth.signInWithPassword`).
- Halaman admin diproteksi secara otomatis; pengguna yang belum login akan dialihkan ke `/admin/login`.
- Sidebar admin menampilkan email yang sedang login serta tombol **Logout**.

---

## 🚀 Panduan Menjalankan Project

### 1. Jalankan di Lingkungan Lokal
```bash
npm run dev
```
Buka [http://localhost:3000](http://localhost:3000) di browser Anda.

### 2. Setup Supabase
1. File `.env` sudah terhubung dengan Supabase project Anda:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://wriafzlpzlrlisbxdcux.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
   ```
2. Salin isi file `supabase/schema.sql` dan jalankan di menu **SQL Editor** pada Dashboard Supabase Anda untuk membuat tabel dan data awal.
3. Buat akun admin di **Supabase Dashboard > Authentication > Users > Add user** (masukkan email dan password pilihan Anda).
4. Login ke Admin Panel melalui [http://localhost:3000/admin/login](http://localhost:3000/admin/login).

---

## 🚢 Panduan Deploy ke Vercel

1. Commit dan push project ke repository Git Anda:
   ```bash
   git add .
   git commit -m "feat: digital menu catalog display, 1 universal qr, light admin panel, supabase auth"
   git push origin master
   ```
2. Buka [vercel.com](https://vercel.com) dan import project `mene-ngopi-web`.
3. Tambahkan Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Klik **Deploy**!
