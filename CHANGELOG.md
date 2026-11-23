# Changelog
Seluruh pembaruan penting pada proyek ini dicatat dalam berkas ini.

Format berkas ini mengikuti panduan [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), dan versi produk mengikuti format [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0-rekadaya] - 2026-11-23

### Rebranding & White-Label Release
Rilis mayor pertama produk milik **PT Rekadaya** yang telah ditransformasikan secara menyeluruh dari sistem internal institusi sebelumnya menjadi produk komersial B2B yang siap dijual (*white-label ready*).

### Ditambahkan (Added)
- **Konfigurasi Brand Terpusat (`src/config/brand.ts`)**: Satu sumber kebenaran untuk identitas vendor, nama produk, tagline, aset logo, favicon, warna tema, serta dukungan kustomisasi klien white-label (`clientName`, `clientLogoPath`, `poweredBy`).
- **Dukungan Kustomisasi Dinamis via Environment Variables**: Variabel `NEXT_PUBLIC_VENDOR_NAME`, `NEXT_PUBLIC_PRODUCT_NAME`, `NEXT_PUBLIC_CLIENT_NAME`, `NEXT_PUBLIC_LOGO_PATH`, dan variabel pendukung lainnya.
- **Aset Visual Brand Rekadaya**: Placeholder `logo.svg`, `logo-dark.svg`, dan `favicon.ico` di direktori `public/brand/`.
- **Footer Standar White-Label**: Komponen footer dinamis pada halaman dashboard dan login yang menampilkan hak cipta vendor dan label *Powered by Rekadaya* untuk instalasi klien.
- **Skrip Migrasi Database Lama (`src/scripts/migrations/rename-pln-to-rekadaya.sql`)**: Skrip SQL untuk memigrasi dan membersihkan email pengguna serta referensi standar pada instalasi database yang sudah ada.
- **Dokumentasi White-Label (`docs/WHITE-LABEL.md`)**: Panduan operasional deployment per klien untuk tim teknis Rekadaya.

### Diubah (Changed)
- **Identitas Teknis (`package.json`)**: Nama paket diubah menjadi `rekadaya-asset-assessment-system`, lisensi ditetapkan sebagai `UNLICENSED`, status `private: true`, dan author `PT Rekadaya`.
- **Infrastruktur Docker (`docker-compose.yml`)**: Nama container dan volume diubah menggunakan penamaan standar `rekadaya-oracle-db` dan `rekadaya-db-data`.
- **Data Seed & Master Data (`src/scripts/seed-clean.ts`)**: Seluruh nama lokasi dan pembangkit listrik riil digantikan dengan data dummy netral (*Plant Alpha, Plant Beta, Unit 1, Unit 2, dst.*).
- **Akun Pengguna Default**: Email pengguna diubah dari domain lama ke format `@TODO_REKADAYA_DOMAIN`, password admin dibaca dari variabel `SEED_ADMIN_PASSWORD`, dan nama pengguna nyata dihapus.
- **Template & Metadata Ekspor Excel**: Metadata berkas (Author, Company, Title) kini membaca secara dinamis dari konfigurasi brand.
- **Kunci Session Storage**: `siat_input_form_state` diperbarui menjadi `rekadaya_input_form_state`.
- **Koreksi Bahasa**: Memperbaiki penulisan tipografi "Assesment" menjadi "Assessment" pada seluruh teks antarmuka dan dokumentasi.

### Dihapus (Removed)
- Seluruh aset visual dan logo lama (`public/logofix.webp`).
- Seluruh teks, rujukan, placeholder, dan metadata yang mengandung unsur institusi lama maupun kerja praktik dari antarmuka pengguna, kode sumber, komentar, dan data seed.
