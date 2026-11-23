import 'reflect-metadata';
import { AppDataSource } from '../lib/data-source';
import {
  Ubp,
  UnitPembangkit,
  JenisAsset,
  User,
} from '../entities';
import { hash } from 'bcryptjs';

/**
 * Clean Seed script for production / fresh setup.
 * Seeds ONLY: UBPs, Unit Pembangkit, default JenisAsset, and default Users.
 * Does NOT seed Test Types, Parameters, Criteria, Damage Mechanisms, Assets, or Test Sessions.
 *
 * Run with: npm run seed:clean
 */
async function main() {
  console.log('🌱 Seeding database (Clean Setup)...');

  // Initialize connection
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }

  console.log('  Preparing database for synchronization (Raw SQL Clean)...');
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

  // 1. Break self-referencing hierarchy in report_directory
  try {
    await AppDataSource.query('UPDATE "report_directory" SET "parent_id" = NULL');
  } catch (e) {}

  // 2. Delete all records from tables in dependency order
  for (const table of tables) {
    try {
      await AppDataSource.query(`DELETE FROM "${table}"`);
      console.log(`    Deleted all records from ${table}`);
    } catch (e) {
      // Ignore if table does not exist yet
    }
  }

  // 3. Drop old siat_user if it exists to avoid conflicts
  try {
    await AppDataSource.query('DROP TABLE "siat_user" CASCADE CONSTRAINTS');
    console.log('    Dropped old siat_user table');
  } catch (e) {}

  // Synchronize database schema (create/modify tables)
  console.log('  Synchronizing database schema...');
  await AppDataSource.synchronize();
  console.log('  ✅ Database schema synchronized');

  const userRepo = AppDataSource.getRepository(User);
  const ubpRepo = AppDataSource.getRepository(Ubp);
  const unitRepo = AppDataSource.getRepository(UnitPembangkit);
  const jenisRepo = AppDataSource.getRepository(JenisAsset);

  // ==============================
  // 1. USERS
  // ==============================
  const adminPassword = await hash(process.env.SEED_ADMIN_PASSWORD || 'change_me_admin123', 12);
  const inputPassword = await hash(process.env.SEED_INPUT_PASSWORD || 'change_me_input123', 12);
  const viewerPassword = await hash(process.env.SEED_VIEWER_PASSWORD || 'change_me_viewer123', 12);
  const validatorPassword = await hash(process.env.SEED_VALIDATOR_PASSWORD || 'change_me_validator123', 12);

  async function upsertUser(email: string, data: Partial<User>) {
    let user = await userRepo.findOne({ where: { email } });
    if (!user) {
      user = userRepo.create({ email, ...data } as User);
      await userRepo.save(user);
    }
    return user;
  }

  await upsertUser('admin@TODO_REKADAYA_DOMAIN', {
    name: 'Administrator Rekadaya',
    passwordHash: adminPassword,
    role: 'ADMIN',
    allowedUbpIds: null,
  });

  await upsertUser('input@TODO_REKADAYA_DOMAIN', {
    name: 'Operator Input',
    passwordHash: inputPassword,
    role: 'INPUT',
    allowedUbpIds: null,
  });

  await upsertUser('validator@TODO_REKADAYA_DOMAIN', {
    name: 'QC Validator',
    passwordHash: validatorPassword,
    role: 'QC',
    allowedUbpIds: null,
  });

  await upsertUser('viewer@TODO_REKADAYA_DOMAIN', {
    name: 'Rekadaya Viewer',
    passwordHash: viewerPassword,
    role: 'VIEWER',
    allowedUbpIds: null,
  });

  console.log('  ✅ Users seeded (admin@TODO_REKADAYA_DOMAIN, input@TODO_REKADAYA_DOMAIN, validator@TODO_REKADAYA_DOMAIN, viewer@TODO_REKADAYA_DOMAIN)');

  // ==============================
  // 2. UBPs & UNIT PEMBANGKIT (Neutral Dummy Plants)
  // ==============================
  const unitMappings = [
    { ubp: 'PLANT ALPHA', units: ['Unit 1 (Steam)', 'Unit 2 (Steam)', 'Unit 3 (Steam)', 'Unit 4 (Steam)'] },
    { ubp: 'PLANT BETA', units: ['Unit 1 (Gas)', 'Unit 2 (Gas)', 'Unit 3 (Combined Cycle)'] },
    { ubp: 'PLANT GAMMA', units: ['Block 1 (Combined Cycle)'] },
    { ubp: 'PLANT DELTA', units: ['Unit 1 (Thermal)', 'Unit 2 (Thermal)'] },
    { ubp: 'PLANT EPSILON', units: ['Block 1 (Combined Cycle)', 'Block 2 (Combined Cycle)'] },
    { ubp: 'PLANT ZETA', units: ['Unit 1 (Geothermal)', 'Unit 2 (Geothermal)'] },
    { ubp: 'PLANT ETA', units: ['Unit 1 (Hydro)', 'Unit 2 (Hydro)', 'Unit 3 (Hydro)'] },
    { ubp: 'PLANT THETA', units: ['Unit 1 (Diesel)'] },
    { ubp: 'PLANT IOTA', units: ['Unit 1 (Steam)', 'Unit 2 (Steam)'] },
    { ubp: 'PLANT KAPPA', units: ['Central Maintenance Workshop'] },
  ];

  for (const mapping of unitMappings) {
    let ubpObj = await ubpRepo.findOne({ where: { name: mapping.ubp } });
    if (!ubpObj) {
      ubpObj = ubpRepo.create({ name: mapping.ubp });
      await ubpRepo.save(ubpObj);
    }

    for (const uName of mapping.units) {
      let unitObj = await unitRepo.findOne({ where: { name: uName, ubpId: ubpObj.id } });
      if (!unitObj) {
        unitObj = unitRepo.create({ name: uName, ubpId: ubpObj.id });
        await unitRepo.save(unitObj);
      }
    }
  }

  console.log('  ✅ UBPs & Unit Pembangkit seeded');

  console.log('  ✅ Clean Seed complete! (Jenis Asset, Test Types, Assets are completely empty)');

  console.log('');
  console.log('🎉 Clean Seeding complete!');
  console.log('📋 Login credentials:');
  console.log('  Admin:     admin@TODO_REKADAYA_DOMAIN / [SEED_ADMIN_PASSWORD]');
  console.log('  Input:     input@TODO_REKADAYA_DOMAIN / [SEED_INPUT_PASSWORD]');
  console.log('  Validator: validator@TODO_REKADAYA_DOMAIN / [SEED_VALIDATOR_PASSWORD]');
  console.log('  Viewer:    viewer@TODO_REKADAYA_DOMAIN / [SEED_VIEWER_PASSWORD]');
}

main()
  .catch((e) => {
    console.error('❌ Clean Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  });
