# SIDAPU (Sistem Digitalisasi Assessment Peralatan Utama)
**PT Rekadaya**

**SIDAPU** adalah platform enterprise web untuk digitalisasi, pelaporan, trending analysis, dan visualisasi hasil assessment kondisi peralatan utama pembangkit listrik (transformator, generator, turbin, boiler, dan peralatan pendukung lainnya), yang dikembangkan sebagai salah satu lini produk unggulan dari **PT Rekadaya**.

Sistem ini dirancang siap pakai untuk kebutuhan B2B (*white-label ready*), di mana setiap klien Rekadaya dapat menyesuaikan identitas brand (nama perusahaan, logo, warna tema, dan kop laporan) secara terpusat tanpa mengubah kode sumber aplikasi.

---

## Fitur Utama

- **Multi-Equipment Condition Assessment**: Manajemen assessment kondisi berbagai jenis peralatan pembangkit listrik dengan standarisasi parameter uji.
- **Automated Health Scoring**: Kalkulasi otomatis skor dan judgement kondisi kesehatan peralatan berdasarkan metode evaluasi terstandarisasi.
- **Trending & Historical Analytics**: Visualisasi histori pengujian untuk menganalisis tren degradasi peralatan dari waktu ke waktu.
- **Role-Based Access Control (RBAC)**: Pemisahan peran yang ketat (Administrator, Operator Input, QC Validator, Viewer).
- **Master Data & Dynamic Testing Engine**: Konfigurasi dinamis unit pembangkit, aset, jenis pengujian, parameter uji, kriteria evaluasi, dan damage mechanisms.
- **Standardized Master Database Export**: Ekspor komprehensif data hasil pengujian terverifikasi ke dalam format berkas Excel berstandar industri dengan format penamaan otomatis.
- **Audit Trail & System Logging**: Pencatatan riwayat aktivitas penting pengguna untuk kepatuhan dan akuntabilitas.
- **Centralized White-Label Architecture**: Kustomisasi identitas vendor dan klien hanya melalui variabel lingkungan (*environment variables*).

---

## Tech Stack

- **Framework**: Next.js 15 (App Router, React 19)
- **Bahasa**: TypeScript 5
- **Database & ORM**: Oracle Database (XE / 19c / 21c) dengan TypeORM
- **Autentikasi & Otorisasi**: NextAuth.js (JWT Session Strategy) & RBAC
- **Styling**: Tailwind CSS 4 dengan Design Tokens CSS Variables
- **Spreadsheet Engine**: SheetJS & xlsx-js-style
- **Visualisasi & Charts**: Recharts

---

## Prasyarat Sistem

Sebelum memulai instalasi, pastikan lingkungan server memenuhi persyaratan berikut:
1. **Node.js**: Versi 20.x LTS (minimal 18.x) dan npm versi 9.x atau lebih tinggi.
2. **Oracle Database**: Oracle Database 19c, 21c, atau Oracle XE.
3. **Oracle Instant Client**: Diperlukan jika server aplikasi berjalan di luar container Docker.
4. **Docker & Docker Compose** *(Opsional untuk development)*: Untuk menjalankan database Oracle XE secara lokal.

---

## Konfigurasi Lingkungan (Environment Variables)

Salin berkas template konfigurasi `.env.example` menjadi `.env` di root direktori proyek:

```bash
cp .env.example .env
```

Sesuaikan nilai-nilai berikut di dalam berkas `.env`:

```env
# Koneksi Oracle Database
ORACLE_HOST=localhost
ORACLE_PORT=1521
ORACLE_SERVICE_NAME=XEPDB1
ORACLE_SID=XEPDB1
ORACLE_USER=db_admin
ORACLE_PASSWORD=db_secret_2024

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="change-this-secret-in-production"

# Seed Admin Password
SEED_ADMIN_PASSWORD=change_me_admin123
```

---

## Konfigurasi White-Label & Kustomisasi Brand

Branding aplikasi dikelola secara terpusat melalui `src/config/brand.ts`. Anda dapat mengkustomisasi tampilan untuk setiap instalasi klien melalui variabel `NEXT_PUBLIC_*`:

| Variabel Lingkungan | Nilai Default | Keterangan |
|---|---|---|
| `NEXT_PUBLIC_VENDOR_NAME` | `PT Rekadaya` | Nama vendor pemilik platform |
| `NEXT_PUBLIC_PRODUCT_NAME` | `SIDAPU` | Nama produk sistem (SIDAPU) |
| `NEXT_PUBLIC_PRODUCT_TAGLINE` | `Sistem Digitalisasi Assessment Peralatan Utama Pembangkit Listrik` | Tagline produk |
| `NEXT_PUBLIC_LOGO_PATH` | `/brand/logo.png` | Path berkas logo vendor resmi di folder `public/` |
| `NEXT_PUBLIC_FAVICON_PATH` | `/brand/favicon.ico` | Path berkas favicon di folder `public/` |
| `NEXT_PUBLIC_PRIMARY_COLOR` | `TODO_REKADAYA_PRIMARY_COLOR` | Kode warna tema utama |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | `TODO_REKADAYA_SUPPORT_EMAIL` | Email kontak bantuan teknis |
| `NEXT_PUBLIC_WEBSITE_URL` | `TODO_REKADAYA_WEBSITE` | Alamat website resmi vendor |
| `NEXT_PUBLIC_CLIENT_NAME` | `""` *(kosong)* | Nama klien pembeli (mode white-label) |
| `NEXT_PUBLIC_CLIENT_LOGO_PATH` | `""` *(kosong)* | Path logo klien (mode white-label) |

*Panduan lengkap kustomisasi per klien dapat dilihat pada berkas [docs/WHITE-LABEL.md](docs/WHITE-LABEL.md).*

---

## Langkah Instalasi & Menjalankan Aplikasi

### 1. Instalasi Dependensi
```bash
npm install
```

### 2. Menjalankan Database Lokal (Development via Docker)
```bash
docker-compose up -d
```

### 3. Sinkronisasi Skema Database
```bash
npm run sync-db
```

### 4. Inisialisasi Database dan Akun Administrator Awal
Melakukan sinkronisasi skema database dan membuat akun administrator awal:
```bash
npm run seed
npm run seed:mechanisms
```

Kredensial akun administrator awal:
- **Email**: `admin@rekadaya.co.id` (atau sesuai konfigurasi `SEED_ADMIN_EMAIL`)
- **Password**: Sesuai nilai variabel lingkungan `SEED_ADMIN_PASSWORD` (default: `change_me_admin123`)

Akun pengguna operasional lainnya (QC Validator, Operator Input, Viewer) dapat ditambahkan langsung oleh Administrator melalui menu **Master Data > Kelola Pengguna** di dalam aplikasi.

### 5. Menjalankan Server Development
```bash
npm run dev
```
Akses aplikasi melalui browser di `http://localhost:3000`.

### 6. Build Produksi
```bash
npm run build
npm start
```

---

## Struktur Direktori Utama

```
├── public/                 # Aset statis publik
│   └── brand/              # Aset logo dan favicon produk Rekadaya
├── src/
│   ├── app/                # Route handler & halaman Next.js (App Router)
│   │   ├── (auth)/         # Halaman autentikasi (login)
│   │   ├── (dashboard)/    # Halaman modul operasional dashboard & master data
│   │   └── api/            # REST API endpoints
│   ├── components/         # Komponen UI modular
│   ├── config/             # Konfigurasi terpusat (brand & white-label)
│   ├── entities/           # Definisi entitas TypeORM untuk skema Oracle
│   ├── lib/                # Database connection, auth session, logic skoring
│   ├── scripts/            # Skrip sinkronisasi, migrasi, dan seeding DB
│   │   └── migrations/     # Skrip migrasi database (mis. rename-pln-to-rekadaya.sql)
│   └── types/              # Deklarasi tipe TypeScript bersama
├── docs/                   # Dokumentasi teknis & deployment
├── docker-compose.yml      # Definisi container Oracle Database untuk dev
└── INSTALLATION.md         # Panduan deployment server produksi
```

---

## Hak Cipta & Lisensi

Hak Cipta &copy; PT Rekadaya. Seluruh hak cipta dilindungi undang-undang.
Penggunaan, modifikasi, dan pendistribusian source code ini diatur secara eksklusif oleh PT Rekadaya.
