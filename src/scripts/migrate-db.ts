import 'reflect-metadata';
import { AppDataSource } from '../lib/data-source';

async function runMigration() {
  console.log('🔄 Memulai migrasi database ke PT Rekadaya...');

  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }

  const queryRunner = AppDataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    const domain = process.env.TODO_REKADAYA_DOMAIN || 'TODO_REKADAYA_DOMAIN';
    console.log(`  📧 Memperbarui domain email pengguna menjadi @${domain}...`);
    await queryRunner.query(`
      UPDATE "app_user"
      SET "email" = REPLACE("email", '@pln.co.id', '@${domain}')
      WHERE "email" LIKE '%@pln.co.id%'
    `);

    console.log('  👤 Menormalkan nama pengguna default...');
    await queryRunner.query(`
      UPDATE "app_user"
      SET "name" = 'Rekadaya Viewer'
      WHERE "name" LIKE '%Ahmad Rizal%'
    `);

    console.log('  📋 Memperbarui standar referensi kriteria pengujian...');
    await queryRunner.query(`
      UPDATE "criteria"
      SET "standard" = REPLACE("standard", 'PLN P3B Manual', 'Standard Assessment Manual')
      WHERE "standard" LIKE '%PLN%'
    `);

    await queryRunner.commitTransaction();
    console.log('✅ Migrasi database Rekadaya berhasil diselesaikan!');
  } catch (error) {
    await queryRunner.rollbackTransaction();
    console.error('❌ Gagal menjalankan migrasi:', error);
    process.exit(1);
  } finally {
    await queryRunner.release();
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

runMigration().catch(console.error);
