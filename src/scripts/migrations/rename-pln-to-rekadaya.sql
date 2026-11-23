-- ==============================================================================
-- Migration Script: Netralisasi & Rebranding Database dari PLN ke PT Rekadaya
-- File: src/scripts/migrations/rename-pln-to-rekadaya.sql
-- ==============================================================================
-- PANDUAN PENGGUNAAN:
-- 1. Script ini HANYA dijalankan pada database Oracle lama yang sudah memiliki data riil PLN.
-- 2. Untuk instalasi baru, gunakan npm run seed (data seed sudah otomatis bersih).
-- 3. Selalu buat backup/export schema (expdp / dump) sebelum menjalankan script ini.
-- 4. Jalankan script ini via SQL*Plus atau Oracle SQL Developer sebagai user DB_ADMIN:
--      sqlplus db_admin/db_secret_2024@//localhost:1521/XEPDB1 @rename-pln-to-rekadaya.sql
-- ==============================================================================

SET ECHO ON;
SET FEEDBACK ON;

-- 1. Update Domain Email Pengguna Sistem dari @pln.co.id menjadi @TODO_REKADAYA_DOMAIN
UPDATE app_user
SET email = REPLACE(email, '@pln.co.id', '@TODO_REKADAYA_DOMAIN')
WHERE email LIKE '%@pln.co.id%';

-- Bersihkan nama personal bawaan jika ada
UPDATE app_user
SET name = 'Rekadaya Viewer'
WHERE email = 'viewer@TODO_REKADAYA_DOMAIN' AND name LIKE '%Ahmad Rizal%';

-- 2. Bersihkan Nama Dokumen / Standard Referensi PLN pada Kriteria Pengujian
UPDATE criteria
SET standard = REPLACE(standard, 'PLN P3B Manual', 'Standard Assessment Manual')
WHERE standard LIKE '%PLN%';

-- 3. Netralisasi Nama Unit Bisnis Pembangkitan jika masih memakai lokasi fisik PLN
-- Contoh transformasi (opsional, sesuaikan dengan penamaan klien Rekadaya):
-- UPDATE ubp SET name = 'UNIT BISNIS A' WHERE name = 'UBP SURALAYA';
-- UPDATE ubp SET name = 'UNIT BISNIS B' WHERE name = 'UBP BALI';

COMMIT;

PROMPT ==============================================================================;
PROMPT Migrasi Rebranding PLN ke PT Rekadaya selesai dijalankan.;
PROMPT Harap periksa kembali tabel app_user dan criteria.;
PROMPT ==============================================================================;
