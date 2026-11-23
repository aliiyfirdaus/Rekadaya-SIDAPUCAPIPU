# Panduan Kustomisasi White-Label (B2B Multi-Client)
**Rekadaya Asset Assessment System — PT Rekadaya**

Dokumen ini memuat panduan lengkap bagi teknisi deployment PT Rekadaya untuk menyiapkan instalasi mandiri bagi setiap klien B2B pembeli produk tanpa perlu memodifikasi kode sumber (*zero-code branding*).

---

## Arsitektur White-Label

Branding aplikasi dikontrol sepenuhnya melalui berkas konfigurasi terpusat:
`src/config/brand.ts`

Konfigurasi tersebut secara otomatis membaca variabel lingkungan (*environment variables*) yang berawalan `NEXT_PUBLIC_*`. Seluruh komponen antarmuka pengguna (UI), metadata halaman, sidebar, header, login screen, footer, dan properti ekspor laporan Excel membaca dari satu sumber kebenaran ini.

---

## Pilihan Skema Branding

Aplikasi mendukung 2 skema branding:

### 1. Skema Vendor Penuh (Default PT Rekadaya)
Digunakan saat produk dipresentasikan atau digunakan dengan merk PT Rekadaya secara langsung.
- Variabel `NEXT_PUBLIC_CLIENT_NAME` dikosongkan.
- Seluruh antarmuka menampilkan logo dan identitas PT Rekadaya.
- Footer: `© {tahun} PT Rekadaya. All rights reserved.`

### 2. Skema White-Label Klien (*Co-Branding*)
Digunakan saat produk dijual ke klien korporat (misal: "PT Energi Bersama"):
- Variabel `NEXT_PUBLIC_CLIENT_NAME="PT Energi Bersama"`.
- Variabel `NEXT_PUBLIC_CLIENT_LOGO_PATH="/brand/clients/energi-bersama.svg"`.
- Logo dan nama klien tampil di posisi utama (header dan sidebar).
- Footer: `© {tahun} PT Rekadaya. All rights reserved. • Powered by PT Rekadaya`.

---

## Langkah Kustomisasi per Klien

Untuk menyiapkan instance baru bagi klien:

### Langkah 1: Siapkan Aset Logo Klien
1. Siapkan berkas logo klien format SVG atau PNG transparan.
2. Salin logo tersebut ke direktori `public/brand/clients/logo.svg`.
3. (Opsional) Jika klien ingin mengganti logo vendor sepenuhnya, letakkan logo baru di `public/brand/logo.svg` dan favicon di `public/brand/favicon.ico`.

### Langkah 2: Sesuaikan File `.env`
Buka file `.env` di root direktori instalasi dan sesuaikan blok White-Label:

```env
# Identitas Vendor Rekadaya
NEXT_PUBLIC_VENDOR_NAME="PT Rekadaya"
NEXT_PUBLIC_PRODUCT_NAME="Rekadaya Asset Assessment System"
NEXT_PUBLIC_PRODUCT_TAGLINE="Sistem Digitalisasi Assessment Peralatan Utama Pembangkit Listrik"
NEXT_PUBLIC_SUPPORT_EMAIL="support@rekadaya.co.id"
NEXT_PUBLIC_WEBSITE_URL="https://www.rekadaya.co.id"

# Identitas Klien Pembeli (White-Label)
NEXT_PUBLIC_CLIENT_NAME="PT Energi Nusantara"
NEXT_PUBLIC_CLIENT_LOGO_PATH="/brand/clients/energi-nusantara.svg"

# Warna Tema Utama (Hex Code)
NEXT_PUBLIC_PRIMARY_COLOR="#0096D2"
```

### Langkah 3: Re-build Aplikasi
Setelah mengubah variabel `NEXT_PUBLIC_*`, lakukan build ulang aplikasi Next.js agar token publik terkompilasi ke bundle klien:

```bash
npm run build
pm2 restart rekadaya-aas
```

---

## Checklist Deployment Klien Baru

Sebelum menyerahkan aplikasi ke klien, pastikan seluruh checklist berikut terpenuhi:

- [ ] **Environment**: `.env` sudah dikonfigurasi dengan kredensial database unik untuk klien.
- [ ] **Secret**: `NEXTAUTH_SECRET` sudah dibuat baru secara acak (bukan default).
- [ ] **Branding**: `NEXT_PUBLIC_CLIENT_NAME` dan `NEXT_PUBLIC_CLIENT_LOGO_PATH` terpasang dan tampil rapi di login dan sidebar.
- [ ] **Admin Password**: Password akun admin awal sudah disetel aman melalui `SEED_ADMIN_PASSWORD`.
- [ ] **Database Seed**: Data awal diinisialisasi bersih menggunakan `npm run seed`.
- [ ] **Akun Default**: Lakukan login pertama kali dan verifikasi bahwa email akun admin tidak menggunakan domain pengembang.
- [ ] **Ekspor Laporan**: Uji fitur ekspor Excel di menu Hasil Pengujian, pastikan metadata dokumen (`Author` dan `Company`) tertera nama klien/vendor yang benar.
- [ ] **Kerahasiaan**: Pastikan file `.env` tidak pernah tersimpan di repositori git publik.
