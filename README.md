<div align="center">

# 🦅 LOS SINIESTROS — LST | Vice Side

**Website Profil Resmi Kartel GTA SA:MP Roleplay**  
*Power is built through discipline. Loyalty is our foundation. Legacy is our destination.*

![Vue 3](https://img.shields.io/badge/Vue.js-3.5-4FC08D?style=for-the-badge&logo=vuedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-12-F69220?style=for-the-badge&logo=pnpm&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-Ready-000000?style=for-the-badge&logo=vercel&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Production_Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Neon Postgres](https://img.shields.io/badge/Neon-PostgreSQL-00E599?style=for-the-badge&logo=postgresql&logoColor=black)

</div>

---

## ✨ Fitur Utama

- 🏛️ **Landing Page Kartel (`/`)** — Tampilan *dark & gold* responsif mencakup Hero 2-kolom dengan artwork kartel, Identity, Story (3 Chapter), High Command (terhubung langsung ke data member), Territory, Recruitment, dan sticky navbar di desktop.
- 👥 **Halaman Roster Anggota Penuh (`/members`)** — Dilengkapi pencarian *real-time* (nama IC, jabatan, divisi), filter Divisi & Status, pagination, serta **Modal Detail Anggota** dengan biografi IC berformat Markdown (`@tailwindcss/typography`).
- 📜 **Join Modal Interaktif** — Setiap tombol *Join The Family* menampilkan daftar **Requirements** dinamis disertai 2 tombol aksi (**Discord** & **WhatsApp**).
- 🛠️ **Dashboard Admin Dinamis (`/admin`)** — Terproteksi login JWT (`HttpOnly` cookie) untuk:
  - Mengubah seluruh teks beranda, label & tautan tombol, daftar *requirements*, dan link Discord/WhatsApp.
  - Mengganti gambar (Logo, Artwork Hero, Story, Territory, Avatar Member) via **Upload langsung ke Vercel Blob Storage** (otomatis dikompres ke WebP) atau **Paste URL**.
  - **CRUD Anggota** (Tambah, Edit, Hapus, atur High Command & urutan tampil, serta editor biografi IC dengan *live preview*).
- ⚡ **SEO, Aksesibilitas & Performa** — Meta tag dinamis & JSON-LD via `@unhead/vue`, `robots.txt` & `sitemap.xml`, modal WAI-ARIA (`@headlessui/vue`), *lazy-loaded route chunks*, dan fallback penyimpanan lokal saat development.

---

### 🖼️ Galeri & SSRP
- **Galeri** (`/gallery`, admin di `/admin/gallery`): foto dengan judul, kategori, dan tanggal.
- **SSRP** (`/ssrp`, admin di `/admin/ssrp`): cerita berupa panel screenshot dengan chatlog (`/me`, `/do`, dialog) dan narasi pembuka markdown.
- Thumbnail dibuat oleh Vercel Image Optimization. Kalau memakai Blob store sendiri, ganti `hostname` di `vercel.json` → `images.remotePatterns`; tanpa itu (atau di Docker) gambar asli yang dipakai.

## 🧰 Tech Stack

| Layer | Teknologi |
| :--- | :--- |
| **Frontend** | Vue 3 (`<script setup>`), Vite, TypeScript, Vue Router, Pinia |
| **UI & Styling** | Tailwind CSS v4, `@tailwindcss/typography`, `@headlessui/vue`, `lucide-vue-next` |
| **SEO & Markdown** | `@unhead/vue`, `marked`, `dompurify` |
| **Backend API** | Vercel Serverless Functions (`/api/*`) + Node Production Server (`server.ts`) + JWT (`jose`) |
| **Database** | Neon PostgreSQL (`@neondatabase/serverless`) & PostgreSQL (`pg`) |
| **Image Storage** | Vercel Blob Storage (`@vercel/blob`) atau Volume Disk Docker (`/uploads/*`) |
| **Package Manager** | `pnpm` |

---

## 📁 Struktur Proyek

```text
los-siniestros/
├── api/                     # Vercel Serverless Functions (/api/*)
│   ├── _lib/
│   │   ├── auth.ts          # JWT signing & verifikasi session cookie admin
│   │   └── db.ts            # Koneksi Neon Postgres, auto-seed, & fallback lokal
│   ├── auth/                # login.ts, logout.ts, session.ts
│   ├── members/             # index.ts (GET/POST), [id].ts (GET/PUT/DELETE)
│   ├── content.ts           # GET/PUT konten beranda & Join Modal
│   ├── health.ts            # Healthcheck endpoint (/api/health)
│   ├── gallery.ts           # Galeri, dan SSRP lewat ?type=ssrp
$1
├── public/
│   ├── images/              # logo-lst.webp, hero.webp
│   ├── favicon.svg
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── assets/main.css      # Konfigurasi tema Tailwind v4 & prose-cartel
│   ├── components/          # Komponen home, layout, common, members, admin
│   ├── data/defaultContent.ts
│   ├── router/index.ts
│   ├── services/api.ts
│   ├── stores/              # siteStore, authStore, toastStore
│   ├── types/content.ts
│   ├── utils/               # imageCompress.ts, markdown.ts
│   └── views/               # HomeView, MembersView, AdminLoginView, AdminDashboardView
├── .dockerignore
├── .env.example             # Template environment variables
├── docker-compose.yml       # Stack produksi App + PostgreSQL 16
├── Dockerfile               # Multi-stage Docker build (Node 22 Alpine)
├── server.ts                # Production HTTP server untuk Docker / VPS
├── vercel.json              # SPA rewrites & cache headers
├── vite.api-plugin.ts
├── vite.config.ts           # Konfigurasi Vite + dev API middleware
└── package.json
```

---

## 💻 Menjalankan di Lokal (Development)

### 1. Prasyarat
- **Node.js** `>= 20`
- **pnpm** (`npm install -g pnpm` jika belum terpasang)

### 2. Install Dependencies
```bash
pnpm install
```

### 3. Setup Environment (Opsional untuk Lokal)
Salin file `.env.example` menjadi `.env`:
```bash
cp .env.example .env
```
> 💡 **Mode Cepat Tanpa Database/Blob:**  
> Jika `DATABASE_URL` dan `BLOB_READ_WRITE_TOKEN` belum diisi di lokal, aplikasi tetap berjalan normal menggunakan penyimpanan lokal `.local-db.json` dan upload inline.  
> Password login admin default saat dev lokal (jika `ADMIN_PASSWORD` kosong) adalah **`admin123`**.

### 4. Jalankan Dev Server
```bash
pnpm dev
```
Buka browser ke `http://localhost:5173`. Endpoint `/api/*` otomatis berjalan di dev server melalui `vite.api-plugin.ts`.

### 5. Cek TypeScript & Build Production
```bash
pnpm typecheck
pnpm build
```

---

## 🗄️ Tutorial Membuat `DATABASE_URL` (Neon PostgreSQL)

> ✅ **Kabar baik:** Kamu tidak perlu membuat tabel SQL secara manual. Saat pertama kali website diakses, backend akan otomatis membuat tabel `site_settings` & `members` sekaligus mengisi data awal kartel!

Ada **2 cara** mendapatkan `DATABASE_URL`:

### Cara 1 — Langsung dari Dashboard Vercel *(Paling Mudah)*
1. Login ke [Vercel Dashboard](https://vercel.com/dashboard) dan buka proyek kamu.
2. Masuk ke tab **Storage** di bagian atas halaman proyek.
3. Klik **Create Database** (atau **Browse Marketplace**) → pilih **Neon (Serverless Postgres)**.
4. Ikuti wizard pembuatan database (pilih region terdekat, misalnya **Singapore / `ap-southeast-1`**) lalu klik **Create & Connect**.
5. Vercel akan **otomatis menambahkan** `DATABASE_URL` ke menu **Settings → Environment Variables** proyekmu.

### Cara 2 — Manual dari Website Neon (`neon.tech`)
1. Daftar / login ke [neon.tech](https://neon.tech) (tersedia paket Free).
2. Klik **New Project**, isi nama proyek (misal `los-siniestros`), pilih region **AWS Asia Pacific (Singapore)**, lalu klik **Create Project**.
3. Pada halaman **Dashboard / Connection Details**, salin **Connection String** (pilih opsi **Pooled connection** atau standar dengan `?sslmode=require`), contoh formatnya:
   ```env
   DATABASE_URL=postgresql://username:password@ep-xxxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
   ```
4. Tempel string tersebut ke file `.env` (untuk lokal) dan ke **Settings → Environment Variables** di Vercel (untuk production).

---

## 🖼️ Tutorial Membuat `BLOB_READ_WRITE_TOKEN` (Vercel Blob Storage)

Token ini digunakan agar Admin Dashboard bisa **mengunggah gambar langsung** (foto member, logo, artwork hero, gambar story/territory) ke CDN resmi Vercel.

1. Buka proyek kamu di [Vercel Dashboard](https://vercel.com/dashboard).
2. Pilih tab **Storage** → klik **Create Database** (atau **Create Store**).
3. Pilih **Blob** (*Fast object storage*).
4. Beri nama store, misalnya `los-siniestros-media`.
5. Pastikan akses store dipilih sebagai **Public** (wajib agar gambar avatar dan background dapat tampil di halaman publik).
6. Klik **Create**, lalu pada dialog koneksi pilih **Connect to Project** dan centang environment **Production**, **Preview**, dan **Development**.
7. Vercel otomatis membuat environment variable bernama **`BLOB_READ_WRITE_TOKEN`**.
8. *(Opsional untuk testing Blob dari laptop)*:
   - Buka **Settings → Environment Variables** di Vercel, salin nilai `BLOB_READ_WRITE_TOKEN`, lalu tempel ke file `.env` lokal, **atau**
   - Jalankan perintah berikut jika memakai Vercel CLI:
     ```bash
     pnpm dlx vercel env pull .env.local
     ```

---

## 🔐 Konfigurasi Environment Variables

Pastikan variabel berikut sudah terisi di **Vercel → Settings → Environment Variables**:

| Variable | Wajib di Production | Keterangan |
| :--- | :---: | :--- |
| `DATABASE_URL` | ✅ Ya | Connection string Neon PostgreSQL |
| `BLOB_READ_WRITE_TOKEN` | ✅ Ya | Token Vercel Blob Storage untuk fitur upload gambar |
| `ADMIN_PASSWORD` | ✅ Ya | Password login untuk mengakses `/admin` |
| `JWT_SECRET` | ✅ Ya | Kunci rahasia penandatangan cookie sesi admin (min. 32 karakter acak) |
| `CRON_SECRET` | Vercel | Kunci cron harian (03.00 WIB) yang menghapus file Blob tak terpakai berumur > 24 jam. Jangan pakai Blob store yang sama dengan lokal/preview yang databasenya berbeda. |

**Cara cepat membuat `JWT_SECRET` acak lewat terminal:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 🚀 Panduan Deploy ke Vercel

1. **Push kode ke GitHub / GitLab / Bitbucket.**
2. Buka [vercel.com/new](https://vercel.com/new), lalu import repository tersebut.
3. Pastikan pengaturan build (sudah otomatis terbaca dari `vercel.json`):
   - **Framework Preset:** `Vite`
   - **Install Command:** `pnpm install`
   - **Build Command:** `pnpm build`
   - **Output Directory:** `dist`
4. Klik **Deploy** terlebih dahulu (atau hubungkan Storage Neon & Blob dulu), lalu lengkapi **Environment Variables** (`DATABASE_URL`, `BLOB_READ_WRITE_TOKEN`, `ADMIN_PASSWORD`, `JWT_SECRET`).
5. Jika Environment Variables ditambahkan setelah deploy pertama, lakukan **Redeploy** dari tab **Deployments** agar variabel terbaru aktif.
6. Akses halaman admin di `https://domain-kamu.vercel.app/admin/login` untuk mulai mengelola konten dan anggota kartel.

---

## 🐳 Panduan Deploy Production dengan Docker

Selain Vercel, proyek ini sudah **production-ready untuk Docker / VPS** menggunakan multi-stage `Dockerfile` (berjalan dengan non-root user `node`, healthcheck `/api/health`, dan bundle server Node terkompilasi `dist-server/server.mjs`).

### Opsi A — Docker Compose (`App + PostgreSQL 16`) *(Direkomendasikan untuk VPS)*

Cocok jika kamu ingin menjalankan **website + database PostgreSQL + storage gambar** langsung di satu VPS tanpa perlu layanan eksternal berbayar.

1. **Siapkan file `.env`:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` dan wajib isi minimal `ADMIN_PASSWORD` & `JWT_SECRET` (serta ganti `POSTGRES_PASSWORD`):
   ```env
   ADMIN_PASSWORD=PasswordAdminKuat123!
   JWT_SECRET=isi_dengan_64_karakter_hex_acak
   POSTGRES_USER=lst
   POSTGRES_PASSWORD=PasswordDbKuat123!
   POSTGRES_DB=lossiniestros
   APP_PORT=3000
   COOKIE_SECURE=false
   ```
   > 🔒 **Penting untuk HTTPS / Domain:**  
   > Jika kamu memasang domain dengan HTTPS (via **Nginx**, **Caddy**, **Traefik**, atau **Cloudflare Tunnel**), ubah `COOKIE_SECURE=true` agar cookie sesi admin hanya dikirim melalui HTTPS.

2. **Build & Jalankan Container:**
   ```bash
   docker compose up -d --build
   ```

3. **Cek Status & Healthcheck:**
   ```bash
   docker compose ps
   docker compose logs -f app
   ```
   Jika status kedua service (`los-siniestros-db` dan `los-siniestros-app`) sudah **`healthy`**, buka:
   - Website: `http://localhost:3000` (atau `http://IP-VPS:3000`)
   - Healthcheck API: `http://localhost:3000/api/health`
   - Admin Login: `http://localhost:3000/admin/login`

4. **Perintah Operasional Harian (Docker Compose):**
   ```bash
   # Update & rebuild setelah tarik kode terbaru (git pull)
   docker compose up -d --build

   # Menghentikan container (data database & gambar tetap aman di volume)
   docker compose down
   ```

---

### Opsi B — Docker Standalone (`Dockerfile` + Neon Postgres Eksternal)

Cocok jika kamu sudah memakai **Neon PostgreSQL** (dan opsional **Vercel Blob**) dan hanya ingin menjalankan container aplikasinya saja:

1. **Build Image:**
   ```bash
   docker build -t los-siniestros:latest .
   ```

2. **Jalankan Container:**
   ```bash
   docker run -d \
     --name los-siniestros \
     --restart unless-stopped \
     -p 3000:3000 \
     -v lst_uploads:/app/data/uploads \
     -e NODE_ENV=production \
     -e DATABASE_URL="postgresql://user:pass@ep-xxxx.neon.tech/neondb?sslmode=require" \
     -e ADMIN_PASSWORD="PasswordAdminKuat123!" \
     -e JWT_SECRET="isi_dengan_64_karakter_hex_acak" \
     -e COOKIE_SECURE="false" \
     los-siniestros:latest
   ```
   > 💡 Jika ingin upload gambar disimpan ke Vercel Blob alih-alih volume disk `/app/data/uploads`, cukup tambahkan `-e BLOB_READ_WRITE_TOKEN="vercel_blob_rw_..."`.

---

<div align="center">

*Loyalty Above Everything — Los Siniestros (LST)*

</div>
