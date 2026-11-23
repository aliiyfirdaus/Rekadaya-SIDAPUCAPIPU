import 'reflect-metadata';
import { AppDataSource } from '../lib/data-source';
import { User } from '../entities';
import { hash } from 'bcryptjs';

/**
 * Clean seed script for production and fresh deployments.
 * Synchronizes schema and provisions a single initial administrator account.
 */
async function main() {
  console.log('Synchronizing database schema and provisioning initial administrator...');

  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }

  const tables = [
    'report_file',
    'report_directory',
    'audit_log',
    'test_result',
    'test_session',
    'asset',
    'unit_pembangkit',
    'jenis_asset',
    'ubp',
    'criteria',
    'parameter',
    'test_type',
    'app_user',
    'siat_user',
  ];

  try {
    await AppDataSource.query('UPDATE "report_directory" SET "parent_id" = NULL');
  } catch {}

  for (const table of tables) {
    try {
      await AppDataSource.query(`DELETE FROM "${table}"`);
    } catch {}
  }

  try {
    await AppDataSource.query('DROP TABLE "siat_user" CASCADE CONSTRAINTS');
  } catch {}

  await AppDataSource.synchronize();

  // Provision initial administrator account
  const userRepo = AppDataSource.getRepository(User);
  const adminPassword = await hash(process.env.SEED_ADMIN_PASSWORD || 'change_me_admin123', 12);
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@rekadaya.co.id';

  let admin = await userRepo.findOne({ where: { email: adminEmail } });
  if (!admin) {
    admin = userRepo.create({
      name: 'Administrator Rekadaya',
      email: adminEmail,
      passwordHash: adminPassword,
      role: 'ADMIN',
      allowedUbpIds: null,
      isActive: true,
    } as User);
    await userRepo.save(admin);
  }

  console.log(`Database schema synchronized. Initial admin account provisioned: ${adminEmail}`);
}

main()
  .catch((e) => {
    console.error('Clean seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  });
