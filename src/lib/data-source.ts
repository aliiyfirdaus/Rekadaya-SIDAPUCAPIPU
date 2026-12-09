import 'reflect-metadata';
import { DataSource, type DataSourceOptions } from 'typeorm';
import fs from 'fs';
import path from 'path';

// Robust env loader for Node.js scripts (.env and .env.local)
const envFiles = ['.env.local', '.env'];
envFiles.forEach((file) => {
  try {
    const envPath = path.resolve(process.cwd(), file);
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, 'utf8').replace(/^\uFEFF/, '');
      content.split(/\r?\n/).forEach((line) => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
          const index = trimmed.indexOf('=');
          if (index > 0) {
            const key = trimmed.substring(0, index).trim();
            let val = trimmed.substring(index + 1).trim();
            if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
              val = val.substring(1, val.length - 1);
            }
            if (key) {
              process.env[key] = val;
            }
          }
        }
      });
    }
  } catch (e) {
    // Ignore manual load errors
  }
});
import { Ubp } from '@/entities/Ubp';
import { UnitPembangkit } from '@/entities/UnitPembangkit';
import { JenisAsset } from '@/entities/JenisAsset';
import { Asset } from '@/entities/Asset';
import { TestType } from '@/entities/TestType';
import { Parameter } from '@/entities/Parameter';
import { DamageMechanism } from '@/entities/DamageMechanism';
import { Criteria } from '@/entities/Criteria';
import { TestSession } from '@/entities/TestSession';
import { TestResult } from '@/entities/TestResult';
import { User } from '@/entities/User';
import { AuditLog } from '@/entities/AuditLog';
import { ReportDirectory } from '@/entities/ReportDirectory';
import { ReportFile } from '@/entities/ReportFile';

/**
 * TypeORM DataSource configuration for PostgreSQL.
 *
 * Connection parameters are read from environment variables:
 * - DATABASE_URL (preferred, provided by Railway Postgres, e.g.
 *   postgresql://user:password@host:5432/dbname)
 * - or PGHOST / PGPORT / PGUSER / PGPASSWORD / PGDATABASE
 *
 * For local development, use PostgreSQL in Docker (see docker-compose.yml).
 */
const globalForDataSource = globalThis as unknown as {
  appDataSource: DataSource | null;
};

// [SEC-02] Validate required env vars at startup — no hardcoded fallback credentials
const databaseUrl = process.env.DATABASE_URL;
const pgUser = process.env.PGUSER || process.env.PG_USER;
const pgPassword = process.env.PGPASSWORD || process.env.PG_PASSWORD;

if (!databaseUrl && (!pgUser || !pgPassword)) {
  throw new Error(
    '[data-source] DATABASE_URL atau PGUSER dan PGPASSWORD harus di-set di environment variables. ' +
    'Salin .env.example ke .env dan isi dengan nilai yang sesuai.'
  );
}

const entities = [
  Ubp,
  UnitPembangkit,
  JenisAsset,
  Asset,
  TestType,
  Parameter,
  DamageMechanism,
  Criteria,
  TestSession,
  TestResult,
  User,
  AuditLog,
  ReportDirectory,
  ReportFile,
];

const dataSourceOptions: DataSourceOptions = databaseUrl
  ? {
      type: 'postgres',
      url: databaseUrl,
      entities,
      synchronize: false, // Disabled in production (schema is managed via sync-db.ts script)
      logging: process.env.NODE_ENV === 'development' ? ['query', 'error'] : ['error'],
    }
  : {
      type: 'postgres',
      host: process.env.PGHOST || 'localhost',
      port: parseInt(process.env.PGPORT || '5432', 10),
      username: pgUser,
      password: pgPassword,
      database: process.env.PGDATABASE || 'sidapu',
      entities,
      synchronize: false, // Disabled in production (schema is managed via sync-db.ts script)
      logging: process.env.NODE_ENV === 'development' ? ['query', 'error'] : ['error'],
    };

export const AppDataSource = globalForDataSource.appDataSource || new DataSource(dataSourceOptions);

globalForDataSource.appDataSource = AppDataSource;
