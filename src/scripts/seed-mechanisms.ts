import 'reflect-metadata';
import { AppDataSource } from '../lib/data-source';
import { Parameter } from '../entities/Parameter';

const DEFAULT_MECHANISMS = [
  'Bushing-Electrical defect',
  'Bushing-Mechanical defect',
  'Deformation',
  'Winding & Connection',
  'Core defect',
  'Dielectric Problem',
  'Oil Problem',
  'Leakage',
  'Thermal Problem',
  'OTI/WTI Problem',
  'Grounding Problem',
  'Breating system',
  'LA Problem',
];

async function main() {
  console.log('Seeding master damage mechanisms...');

  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }

  // Ensure master lookup table exists
  await AppDataSource.query(`
    BEGIN
      EXECUTE IMMEDIATE 'CREATE TABLE damage_mechanism (name VARCHAR2(100) PRIMARY KEY)';
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE != -955 THEN RAISE; END IF;
    END;
  `);

  // Ensure junction table exists
  await AppDataSource.query(`
    BEGIN
      EXECUTE IMMEDIATE '
        CREATE TABLE parameter_damage_mechanism (
          parameter_id VARCHAR2(36) NOT NULL,
          damage_mechanism_name VARCHAR2(100) NOT NULL,
          CONSTRAINT pk_pdm PRIMARY KEY (parameter_id, damage_mechanism_name)
        )
      ';
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE != -955 THEN RAISE; END IF;
    END;
  `);

  // Seed default master mechanism names
  for (const name of DEFAULT_MECHANISMS) {
    await AppDataSource.query(`
      MERGE INTO damage_mechanism target
      USING (SELECT :name AS name FROM dual) source
      ON (target.name = source.name)
      WHEN NOT MATCHED THEN
        INSERT (name) VALUES (source.name)
    `, [name]);
  }

  // Map mechanisms to existing parameters if present
  const paramRepo = AppDataSource.getRepository(Parameter);
  const params = await paramRepo.find({ relations: ['testType'] });

  let mappedCount = 0;
  for (const p of params) {
    const ttName = (p.testType?.name || '').toUpperCase().trim();
    const pName = (p.name || '').toUpperCase().trim();
    const mechs: string[] = [];

    if (ttName.includes('TAN DELTA BUSHING') || ttName.includes('WATT LOSS BUSHING')) {
      mechs.push('Bushing-Electrical defect');
    }
    if (ttName.includes('VISUAL INSPECTION') && (pName.includes('BUSHING DEFECT') || pName.includes('CONTAMINANT'))) {
      mechs.push('Bushing-Mechanical defect');
    }
    if (ttName.includes('SFRA')) {
      mechs.push('Deformation');
    }
    if (ttName.includes('TURN TO TURN RATIO') || ttName.includes('WINDING RESISTANCE')) {
      mechs.push('Winding & Connection');
    }
    if (ttName.includes('EXC CURRENT') || ttName.includes('EXCITATION CURRENT')) {
      mechs.push('Core defect');
    }
    if (ttName.includes('INSULATION RESISTANCE') || ttName.includes('TAN DELTA WINDING') || ttName.includes('DIRANA MOISTURE')) {
      mechs.push('Dielectric Problem');
    }
    if (
      (ttName.includes('OIL ANALYSIS') && (pName.includes('STATUS') || pName.includes('BDV'))) ||
      ttName.includes('DIRANA OIL CONDUCT') ||
      ttName.includes('OIL CONDUCTIVITY')
    ) {
      mechs.push('Oil Problem');
    }
    if (
      ttName.includes('VISUAL INSPECTION') &&
      (pName.includes('BUSHING LEAKAGE') || pName.includes('BODY & RADIATOR LEAKAGE') || pName.includes('BODY & RADIATOR'))
    ) {
      mechs.push('Leakage');
    }
    if (
      (ttName.includes('DGA') && (pName.includes('STATUS') || pName.includes('DAMAGE MECHANISME') || pName.includes('DAMAGE'))) ||
      (ttName.includes('OIL ANALYSIS') && pName.includes('STATUS'))
    ) {
      mechs.push('Thermal Problem');
    }
    if (ttName.includes('OTI') || ttName.includes('WTI')) {
      mechs.push('OTI/WTI Problem');
    }
    if (ttName.includes('GROUNDING RESISTANCE')) {
      mechs.push('Grounding Problem');
    }
    if (
      ttName.includes('VISUAL INSPECTION') &&
      (pName.includes('SILICA GEL') || pName.includes('SILICA GEL PUDAR'))
    ) {
      mechs.push('Breating system');
    }
    if (ttName.includes('ARRESTER')) {
      mechs.push('LA Problem');
    }

    for (const m of mechs) {
      try {
        await AppDataSource.query(`
          INSERT INTO parameter_damage_mechanism (parameter_id, damage_mechanism_name)
          VALUES (:pid, :mname)
        `, [p.id, m]);
        mappedCount++;
      } catch {}
    }
  }

  console.log(`Master damage mechanisms seeded successfully (${DEFAULT_MECHANISMS.length} master items, ${mappedCount} mappings created).`);
}

main()
  .catch((e) => {
    console.error('Seeding damage mechanisms failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  });
