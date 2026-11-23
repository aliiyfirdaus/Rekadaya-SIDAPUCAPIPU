# Panduan Instalasi Server — Rekadaya Asset Assessment System
**PT Rekadaya**

Dokumen ini memuat prosedur resmi instalasi dan deployment aplikasi Rekadaya Asset Assessment System pada lingkungan server produksi (Windows Server atau Linux).

---

## Prasyarat Server

Pastikan komponen berikut sudah terpasang dan terkonfigurasi pada server:

- **Node.js 20.x LTS**: https://nodejs.org (disarankan Node.js 20.x LTS)
- **Oracle Database**: Oracle Database 19c, 21c, atau Oracle XE (dapat berjalan di server lokal maupun terpisah).
- **Oracle Instant Client**: https://www.oracle.com/database/technologies/instant-client.html  
  Tambahkan direktori Oracle Instant Client ke dalam `PATH` sistem operasi.
- **Git**: Untuk clone repositori source code.

Verifikasi kesiapan Node.js dan npm di Command Prompt / Terminal:

```cmd
node --version
npm --version
```

---

## Prosedur Instalasi

### 1. Menyiapkan Source Code

Clone repositori atau salin source code aplikasi ke direktori server, misalnya: `C:\apps\rekadaya-aas`.

```cmd
cd C:\apps\rekadaya-aas
```

### 2. Instal Dependensi

```cmd
npm install
```

### 3. Konfigurasi Environment Variables

Salin file `.env.example` menjadi `.env`:

```cmd
copy .env.example .env
```

Buka file `.env` dan lengkapi parameternya:

```env
# Koneksi Oracle Database
ORACLE_HOST=localhost
ORACLE_PORT=1521
ORACLE_SERVICE_NAME=XEPDB1
ORACLE_SID=XEPDB1
ORACLE_USER=db_admin
ORACLE_PASSWORD=db_secret_2024

# NextAuth Authentication
NEXTAUTH_URL="http://<IP-atau-Domain-Server>:3000"
NEXTAUTH_SECRET="<generate-rahasia-baru>"

# Application Mode
NODE_ENV=production

# Seed Admin Password
SEED_ADMIN_PASSWORD=<password-admin-anda>

# White-Label Customization (Opsional jika ingin override default)
NEXT_PUBLIC_VENDOR_NAME="PT Rekadaya"
NEXT_PUBLIC_PRODUCT_NAME="Rekadaya Asset Assessment System"
NEXT_PUBLIC_CLIENT_NAME=""
NEXT_PUBLIC_CLIENT_LOGO_PATH=""
```

Untuk menghasilkan `NEXTAUTH_SECRET` acak yang kuat:

```cmd
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 4. Sinkronisasi Skema Database

Perintah ini akan membuat dan menyesuaikan skema tabel TypeORM pada Oracle Database. Jalankan pada instalasi pertama:

```cmd
npm run sync-db
```

> **Catatan Migrasi Database Lama**: Jika server Anda menghubungkan database warisan (legacy) yang sebelumnya berisi data riil PLN, gunakan skrip migrasi SQL di `src/scripts/migrations/rename-pln-to-rekadaya.sql` melalui SQL*Plus sebelum menjalankan aplikasi.

### 5. Seeding Data Master Awal

Menyiapkan data master awal dan akun administrator default:

```cmd
npm run seed
```

### 6. Kompilasi & Build Produksi

Lakukan build optimasi produksi Next.js:

```cmd
npm run build
```

### 7. Uji Coba Menjalankan Aplikasi

```cmd
npm start
```

Aplikasi berjalan pada port 3000. Buka browser dan akses `http://<IP-server>:3000`.

---

## Menjalankan sebagai Background Service (PM2)

Untuk memastikan aplikasi terus berjalan di latar belakang dan otomatis restart saat server reboot, gunakan PM2:

```cmd
npm install -g pm2
pm2 start npm --name "rekadaya-aas" -- start
pm2 save
pm2 startup
```

### Perintah Pengelolaan PM2:

```cmd
pm2 status                  :: Melihat status service
pm2 logs rekadaya-aas       :: Melihat log aktivitas
pm2 restart rekadaya-aas    :: Restart service setelah pembaruan
pm2 stop rekadaya-aas       :: Menghentikan service sementara
```

---

## Prosedur Pembaruan (Update Version)

Saat menerima rilis versi baru:

```cmd
cd C:\apps\rekadaya-aas
git pull origin main
npm install
npm run sync-db
npm run build
pm2 restart rekadaya-aas
```

---

## Troubleshooting

1. **Error: `DPI-1047: Cannot locate a 64-bit Oracle Client library`**  
   Pastikan direktori Oracle Instant Client telah dimasukkan ke variabel sistem `PATH` Windows, kemudian restart terminal atau service PM2.

2. **Koneksi Database Gagal**  
   Periksa kembali `ORACLE_HOST`, `ORACLE_PORT`, `ORACLE_SERVICE_NAME`, serta kredensial `ORACLE_USER` dan `ORACLE_PASSWORD`. Pastikan port 1521 tidak terhalang firewall.

3. **Port Aplikasi Terblokir**  
   Pastikan Windows Defender Firewall mengizinkan koneksi masuk (*Inbound Rule*) pada port 3000 (atau port yang disesuaikan).
