-- ==============================================================================
-- Migration Script: Netralisasi & Rebranding Database dari PLN ke PT Rekadaya
-- File: src/scripts/migrations/rename-pln-to-rekadaya.sql
-- ==============================================================================
-- PANDUAN PENGGUNAAN:
-- 1. Script ini dijalankan pada database Oracle yang berisi data riil PLN.
-- 2. Jalankan langsung via docker exec atau SQL*Plus:
--      docker exec -i siat-oracle sqlplus siat_admin/siat_secret_2024@//localhost:1521/XEPDB1 < src/scripts/migrations/rename-pln-to-rekadaya.sql
-- ==============================================================================

SET ECHO ON;
SET FEEDBACK ON;

-- 1. Update Domain Email Pengguna Sistem dari @pln.co.id menjadi @TODO_REKADAYA_DOMAIN
UPDATE "app_user"
SET "email" = REPLACE("email", '@pln.co.id', '@TODO_REKADAYA_DOMAIN')
WHERE "email" LIKE '%@pln.co.id%';

-- Bersihkan nama personal bawaan jika ada
UPDATE "app_user"
SET "name" = 'Rekadaya Viewer'
WHERE "name" LIKE '%Ahmad Rizal%';

-- 2. Bersihkan Nama Dokumen / Standard Referensi PLN pada Jenis Pengujian
UPDATE "test_type"
SET "standard" = REPLACE("standard", 'PLN P3B Manual', 'Standard Assessment Manual')
WHERE "standard" LIKE '%PLN%';

COMMIT;

PROMPT ==============================================================================;
PROMPT Migrasi Rebranding PLN ke PT Rekadaya selesai dijalankan.;
PROMPT ==============================================================================;
EXIT;
