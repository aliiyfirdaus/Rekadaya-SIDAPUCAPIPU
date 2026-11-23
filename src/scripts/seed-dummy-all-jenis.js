/**
 * Seed Dummy Data: Minimal 10 Assets & 10+ Test Sessions per Jenis Asset
 *
 * Jenis Asset covered:
 *  - Trafo GT
 *  - Trafo UAT
 *  - Generator
 *  - Turbin
 *
 * Run: node src/scripts/seed-dummy-all-jenis.js
 */

const oracledb = require('oracledb');
oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
const { v4: uuidv4 } = require('uuid');

// ── Helpers ──────────────────────────────────────────
function rand(min, max, decimals = 4) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function generateValue(paramName, unit) {
  const name = (paramName || '').toLowerCase();
  const u = (unit || '').toLowerCase();

  // Generator & Turbin specific
  if (name.includes('vibration') || u === 'mm/s') {
    return rand(0.8, 5.5, 2);
  }
  if (name.includes('temp') || u === '°c') {
    return rand(55, 92, 1);
  }
  if (name.includes('viscosity') || u === 'cst') {
    return rand(39, 47, 1);
  }
  if (name.includes('water content') || u === 'ppm') {
    return rand(20, 180, 0);
  }
  if (name.includes('closing time') || u === 'ms') {
    return rand(140, 280, 0);
  }
  if (name.includes('partial discharge') || u === 'pc') {
    return rand(200, 2500, 0);
  }

  // Trafo specific
  if (u.includes('g ohm') || name.includes('insulation resistance') || name.includes('ir')) {
    return rand(10, 200, 2);
  }
  if (name.includes('tan delta') && u === '%') {
    return rand(0.005, 3.5, 3);
  }
  if (name.includes('polarization') || name.includes('pi') || u === 'ratio') {
    return rand(1.2, 4.0, 2);
  }
  if (u.includes('mω') || u.includes('mohm') || name.includes('winding resistance')) {
    return rand(2.0, 25.0, 3);
  }
  if (u && u.includes('ohm') && !u.includes('g ohm')) {
    return rand(0.05, 10.0, 4);
  }
  if (name.includes('oti') || name.includes('wti') || name.includes('temperature indicator')) {
    return rand(50, 95, 1);
  }
  if (u === 'mw/kv' || name.includes('watt loss')) {
    return rand(0.1, 40, 2);
  }
  if (name.includes('dga') || name.includes('gas') || name.includes('dissolve')) {
    return rand(5, 150, 1);
  }
  if (name.includes('sfra') || name.includes('frequency response') || u === 'db') {
    return rand(-25, 5, 2);
  }
  if (name.includes('grounding')) {
    return rand(0.1, 5.0, 2);
  }
  if (name.includes('short circuit') || name.includes('impedance')) {
    return rand(6.0, 14.0, 2);
  }
  if (name.includes('ratio') || name.includes('turn')) {
    return rand(0.05, 3.5, 3);
  }
  if (name.includes('dfr') || name.includes('dielectric frequency')) {
    return rand(0.1, 50, 2);
  }
  if (name.includes('visual') || name.includes('damage') || name.includes('crack') ||
      name.includes('leak') || name.includes('bushing') || name.includes('check') ||
      name.includes('blade') || name.includes('nozzle') || name.includes('wedge') || u === 'score') {
    return rand(0, 2.5, 1);
  }
  if (name.includes('exciting')) {
    return rand(0.1, 4.0, 3);
  }
  if (name.includes('oil') || name.includes('furan') || name.includes('moisture')) {
    return rand(0.1, 30, 2);
  }
  if (u === '%') {
    return rand(0.1, 3.0, 3);
  }
  return rand(1.0, 50, 2);
}

const YEARS = [2021, 2022, 2023, 2024, 2025];
const EVENTS = ['Periodik', 'Overhaul', 'Periodik', 'Emergency', 'Periodik'];
const STATUSES = ['VALIDATED', 'VALIDATED', 'VALIDATED', 'VALIDATED', 'SUBMITTED', 'DRAFT'];

const JUDGEMENT_SETS = [
  { j: 'GOOD',  sMin: 8.0, sMax: 10.0 },
  { j: 'GOOD',  sMin: 8.0, sMax: 10.0 },
  { j: 'GOOD',  sMin: 8.5, sMax: 10.0 },
  { j: 'FAIR',  sMin: 5.5, sMax: 7.9 },
  { j: 'FAIR',  sMin: 5.0, sMax: 7.5 },
  { j: 'POOR',  sMin: 2.5, sMax: 4.8 },
  { j: 'BAD',   sMin: 0.5, sMax: 1.9 },
];

async function main() {
  console.log('🚀 Starting Dummy Data Seeding (Minimal 10 per jenis asset)...\n');

  const conn = await oracledb.getConnection({
    user: 'siat_admin',
    password: 'siat_secret_2024',
    connectString: 'localhost:1521/XEPDB1'
  });

  // 1. Fetch Users & Units & Jenis Assets with explicit lowercase aliases
  const [jaRows, unitRows, userRows] = await Promise.all([
    conn.execute('SELECT "id" as "id", "name" as "name", "category" as "category" FROM "jenis_asset" ORDER BY "name"'),
    conn.execute('SELECT "id" as "id", "name" as "name", "ubp_id" as "ubp_id" FROM "unit_pembangkit" ORDER BY "name"'),
    conn.execute('SELECT "id" as "id", "name" as "name", "role" as "role" FROM "app_user"'),
  ]);

  const jenisAssets = jaRows.rows;
  const units = unitRows.rows;
  const users = userRows.rows;

  const adminUser = users.find(u => u.role === 'ADMIN') || users[0];
  const inputUser = users.find(u => u.role === 'INPUT') || users[0];
  const validatorUser = users.find(u => u.role === 'QC') || users[1];

  console.log(`Users: Input=${inputUser.name}, Validator=${validatorUser.name}`);

  // 2. Define test types for Generator and Turbin if they don't have any
  const customTestTypesByJenis = {
    'Generator': [
      {
        name: 'Insulation Resistance Stator',
        standard: 'IEEE 43-2013',
        params: [
          { name: 'IR 1 Min', unit: 'MΩ', good: '>= 100', fair: '50 - 99', poor: '20 - 49', bad: '< 20' },
          { name: 'IR 10 Min', unit: 'MΩ', good: '>= 200', fair: '100 - 199', poor: '50 - 99', bad: '< 50' },
        ]
      },
      {
        name: 'Polarization Index Stator',
        standard: 'IEEE 43-2013',
        params: [
          { name: 'PI Value', unit: 'Ratio', good: '>= 2.0', fair: '1.5 - 1.99', poor: '1.0 - 1.49', bad: '< 1.0' },
        ]
      },
      {
        name: 'Winding Resistance Stator',
        standard: 'IEEE 118',
        params: [
          { name: 'Phase U-V', unit: 'mΩ', good: '<= 15', fair: '15.1 - 20', poor: '20.1 - 25', bad: '> 25' },
          { name: 'Phase V-W', unit: 'mΩ', good: '<= 15', fair: '15.1 - 20', poor: '20.1 - 25', bad: '> 25' },
          { name: 'Phase W-U', unit: 'mΩ', good: '<= 15', fair: '15.1 - 20', poor: '20.1 - 25', bad: '> 25' },
        ]
      },
      {
        name: 'Tan Delta Stator',
        standard: 'IEEE 286',
        params: [
          { name: 'Tan Delta Tip-Up', unit: '%', good: '<= 1.0', fair: '1.01 - 2.5', poor: '2.51 - 4.0', bad: '> 4.0' },
        ]
      },
      {
        name: 'Insulation Resistance Rotor',
        standard: 'IEEE 43-2013',
        params: [
          { name: 'IR Rotor Winding', unit: 'MΩ', good: '>= 100', fair: '50 - 99', poor: '10 - 49', bad: '< 10' },
        ]
      },
      {
        name: 'Visual Inspection Generator',
        standard: 'Standard Assessment Manual',
        params: [
          { name: 'Stator End Winding Condition', unit: 'Score', good: '<= 1', fair: '1.1 - 2.0', poor: '2.1 - 2.5', bad: '> 2.5' },
          { name: 'Rotor Retaining Ring', unit: 'Score', good: '<= 1', fair: '1.1 - 2.0', poor: '2.1 - 2.5', bad: '> 2.5' },
        ]
      },
    ],
    'Turbin': [
      {
        name: 'Vibration Analysis',
        standard: 'ISO 10816-2/3',
        params: [
          { name: 'Bearing 1 Vibration', unit: 'mm/s', good: '<= 2.8', fair: '2.81 - 4.5', poor: '4.51 - 7.1', bad: '> 7.1' },
          { name: 'Bearing 2 Vibration', unit: 'mm/s', good: '<= 2.8', fair: '2.81 - 4.5', poor: '4.51 - 7.1', bad: '> 7.1' },
        ]
      },
      {
        name: 'Bearing Temperature Check',
        standard: 'OEM Manual',
        params: [
          { name: 'Thrust Bearing Temp', unit: '°C', good: '<= 80', fair: '80.1 - 90', poor: '90.1 - 105', bad: '> 105' },
          { name: 'Journal Bearing Temp', unit: '°C', good: '<= 75', fair: '75.1 - 85', poor: '85.1 - 95', bad: '> 95' },
        ]
      },
      {
        name: 'Lube Oil Analysis',
        standard: 'ASTM D4378',
        params: [
          { name: 'Viscosity at 40C', unit: 'cSt', good: '41 - 48', fair: '38 - 40.9', poor: '35 - 37.9', bad: '< 35' },
          { name: 'Water Content', unit: 'ppm', good: '<= 100', fair: '101 - 200', poor: '201 - 500', bad: '> 500' },
        ]
      },
      {
        name: 'Visual & Borescope Inspection',
        standard: 'OEM Inspection Manual',
        params: [
          { name: 'Turbine Blade Condition', unit: 'Score', good: '<= 1', fair: '1.1 - 2.0', poor: '2.1 - 2.5', bad: '> 2.5' },
          { name: 'Nozzle Diaphragm Condition', unit: 'Score', good: '<= 1', fair: '1.1 - 2.0', poor: '2.1 - 2.5', bad: '> 2.5' },
        ]
      },
      {
        name: 'Governing & Valve System',
        standard: 'IEEE 122',
        params: [
          { name: 'Main Stop Valve Closing Time', unit: 'ms', good: '<= 200', fair: '201 - 300', poor: '301 - 400', bad: '> 400' },
        ]
      },
    ]
  };

  // Seed test types for Generator and Turbin if missing
  for (const [jenisName, ttList] of Object.entries(customTestTypesByJenis)) {
    const jenis = jenisAssets.find(j => j.name === jenisName);
    if (!jenis) continue;

    const existingTT = await conn.execute(
      'SELECT COUNT(*) as "cnt" FROM "test_type" WHERE "jenis_asset_id" = :jid',
      { jid: jenis.id }
    );
    const count = existingTT.rows[0].cnt;

    if (count === 0) {
      console.log(`\n⚙️  Adding test types for "${jenisName}"...`);
      let orderIdx = 1;
      for (const ttDef of ttList) {
        const ttId = uuidv4();
        await conn.execute(`
          INSERT INTO "test_type" ("id", "name", "jenis_asset_id", "order_index", "standard", "created_at", "updated_at")
          VALUES (:id, :name, :jenis_asset_id, :order_index, :standard, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        `, {
          id: ttId,
          name: ttDef.name,
          jenis_asset_id: jenis.id,
          order_index: orderIdx++,
          standard: ttDef.standard || null,
        });

        let pOrder = 1;
        for (const pDef of ttDef.params) {
          const paramId = uuidv4();
          await conn.execute(`
            INSERT INTO "parameter" ("id", "test_type_id", "name", "unit", "order_index")
            VALUES (:id, :test_type_id, :name, :unit, :order_index)
          `, {
            id: paramId,
            test_type_id: ttId,
            name: pDef.name,
            unit: pDef.unit || null,
            order_index: pOrder++,
          });

          await conn.execute(`
            INSERT INTO "criteria" (
              "id", "parameter_id", "good_value", "fair_value", "poor_value", "bad_value",
              "effective_from", "created_by", "created_at"
            ) VALUES (
              :id, :parameter_id, :good_value, :fair_value, :poor_value, :bad_value,
              CURRENT_TIMESTAMP, :created_by, CURRENT_TIMESTAMP
            )
          `, {
            id: uuidv4(),
            parameter_id: paramId,
            good_value: pDef.good,
            fair_value: pDef.fair,
            poor_value: pDef.poor,
            bad_value: pDef.bad,
            created_by: adminUser.id,
          });
        }
        console.log(`   + Test Type: ${ttDef.name} (${ttDef.params.length} params)`);
      }
    }
  }

  // 3. Process Each Jenis Asset: Ensure >= 10 Assets
  const manufacturers = ['ABB', 'Siemens', 'GE', 'Mitsubishi', 'Toshiba', 'Hitachi', 'Schneider Electric', 'Alstom', 'Hyundai', 'Fuji Electric'];
  const powers = [25, 50, 60, 100, 150, 200, 250, 315, 370, 660];
  const hvVoltages = [11, 15.75, 20, 22, 70, 150, 500];
  const lvVoltages = [6.3, 10.5, 11, 20];

  for (const jenis of jenisAssets) {
    console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`📦 Checking Assets for Jenis: "${jenis.name}"`);

    // Fetch existing assets
    const curAssetsRes = await conn.execute(
      'SELECT "id" as "id", "name" as "name" FROM "asset" WHERE "jenis_asset_id" = :jid ORDER BY "name"',
      { jid: jenis.id }
    );
    let curAssets = curAssetsRes.rows;
    console.log(`   Current assets count: ${curAssets.length}`);

    // Fetch test types for this jenis
    const ttRes = await conn.execute(
      'SELECT "id" as "id", "name" as "name" FROM "test_type" WHERE "jenis_asset_id" = :jid',
      { jid: jenis.id }
    );
    const tts = ttRes.rows;
    console.log(`   Test types available: ${tts.length}`);

    const neededAssets = Math.max(0, 10 - curAssets.length);
    if (neededAssets > 0) {
      console.log(`   🏗️  Adding ${neededAssets} dummy assets to reach at least 10...`);
      for (let i = 0; i < neededAssets; i++) {
        const assetNumber = curAssets.length + 1;
        const unit = units[(curAssets.length * 5 + i * 3) % units.length];
        const mfr = manufacturers[(curAssets.length + i) % manufacturers.length];
        const power = powers[(curAssets.length + i) % powers.length];
        const hv = pick(hvVoltages);
        const lv = pick(lvVoltages);

        let assetName = '';
        if (jenis.name.includes('Trafo')) {
          assetName = `${jenis.name} - ${unit.name} #${assetNumber}`;
        } else if (jenis.name === 'Generator') {
          assetName = `Generator Unit #${assetNumber} - ${unit.name}`;
        } else if (jenis.name === 'Turbin') {
          assetName = `Turbin Gas/Uap #${assetNumber} - ${unit.name}`;
        } else {
          assetName = `${jenis.name} #${assetNumber} - ${unit.name}`;
        }

        const newAsset = {
          id: uuidv4(),
          name: assetName,
          unit_pembangkit_id: unit.id,
          jenis_asset_id: jenis.id,
          mfg_year: randInt(1995, 2022),
          manufacture: mfr,
          serial_number: `SN-${mfr.slice(0, 3).toUpperCase()}-${randInt(10000, 99999)}`,
          type_val: `Model-${String.fromCharCode(65 + (assetNumber % 26))}/${power}MVA`,
          vector_group: jenis.name.includes('Trafo') ? pick(['YNd1', 'Dyn11', 'YNyn0']) : null,
          cooling_method: jenis.name.includes('Trafo') ? pick(['ONAN', 'ONAF', 'OFAF']) : 'Air/Water Cooled',
          rated_power: `${power} MVA`,
          frequency: '50 Hz',
          hv_side: `${hv} kV`,
          lv_side: `${lv} kV`,
          hv_rated_current: `${rand(100, 2500, 1)} A`,
          lv_rated_current: `${rand(200, 6000, 1)} A`,
        };

        await conn.execute(`
          INSERT INTO "asset" (
            "id", "name", "unit_pembangkit_id", "jenis_asset_id",
            "mfg_year", "manufacture", "serial_number", "type",
            "vector_group", "cooling_method", "rated_power", "frequency",
            "hv_side", "lv_side", "hv_rated_current", "lv_rated_current",
            "created_at", "updated_at"
          ) VALUES (
            :id, :name, :unit_pembangkit_id, :jenis_asset_id,
            :mfg_year, :manufacture, :serial_number, :type_val,
            :vector_group, :cooling_method, :rated_power, :frequency,
            :hv_side, :lv_side, :hv_rated_current, :lv_rated_current,
            CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
          )
        `, newAsset);

        curAssets.push(newAsset);
        console.log(`     + Created Asset: ${newAsset.name}`);
      }
    }

    // Ensure all assets of this jenis are linked to all test types of this jenis
    for (const asset of curAssets) {
      for (const tt of tts) {
        try {
          await conn.execute(`
            INSERT INTO "asset_test_type" ("asset_id", "test_type_id") VALUES (:a, :t)
          `, { a: asset.id, t: tt.id });
        } catch (e) {
          // Ignore duplicate constraint
        }
      }
    }

    // 4. Ensure Test Sessions: >= 12 sessions per jenis
    const sessRes = await conn.execute(`
      SELECT ts."id" as "id"
      FROM "test_session" ts 
      JOIN "asset" a ON ts."asset_id" = a."id"
      WHERE a."jenis_asset_id" = :jid
    `, { jid: jenis.id });

    const curSessions = sessRes.rows;
    console.log(`   Current test sessions for ${jenis.name}: ${curSessions.length}`);

    const neededSessions = Math.max(0, 12 - curSessions.length);
    if (neededSessions > 0 && tts.length > 0) {
      console.log(`   📝 Adding ${neededSessions} dummy test sessions with full results...`);

      // Fetch parameters for all test types of this jenis
      const paramRows = await conn.execute(`
        SELECT p."id" as "id", p."name" as "name", p."unit" as "unit", p."test_type_id" as "test_type_id"
        FROM "parameter" p
        JOIN "test_type" tt ON p."test_type_id" = tt."id"
        WHERE tt."jenis_asset_id" = :jid
      `, { jid: jenis.id });
      const params = paramRows.rows;

      for (let s = 0; s < neededSessions; s++) {
        const asset = curAssets[s % curAssets.length];
        const year = YEARS[s % YEARS.length];
        const event = EVENTS[s % EVENTS.length];
        const status = STATUSES[s % STATUSES.length];
        const sessId = uuidv4();
        const testDate = new Date(year, randInt(0, 11), randInt(1, 28));

        let validatedById = null;
        let validatedAt = null;
        if (status === 'VALIDATED') {
          validatedById = validatorUser.id;
          validatedAt = new Date(testDate.getTime() + 86400000 * randInt(1, 5));
        }

        await conn.execute(`
          INSERT INTO "test_session" (
            "id", "asset_id", "test_year", "test_event", "status",
            "created_by_id", "validated_by_id", "validated_at",
            "created_at", "updated_at"
          ) VALUES (
            :id, :asset_id, :test_year, :test_event, :status,
            :created_by_id, :validated_by_id, :validated_at,
            :created_at, :updated_at
          )
        `, {
          id: sessId,
          asset_id: asset.id,
          test_year: year,
          test_event: event,
          status: status,
          created_by_id: inputUser.id,
          validated_by_id: validatedById,
          validated_at: validatedAt,
          created_at: testDate,
          updated_at: testDate,
        });

        // Pick judgement set for this session
        const jSet = JUDGEMENT_SETS[s % JUDGEMENT_SETS.length];

        for (const p of params) {
          const val = generateValue(p.name, p.unit);
          const score = status === 'VALIDATED' 
            ? parseFloat((Math.random() * (jSet.sMax - jSet.sMin) + jSet.sMin).toFixed(2))
            : null;
          const judgement = status === 'VALIDATED' ? jSet.j : null;

          await conn.execute(`
            INSERT INTO "test_result" (
              "id", "test_session_id", "parameter_id", "value", "is_not_applicable",
              "score", "judgement", "created_at", "updated_at"
            ) VALUES (
              :id, :sessId, :paramId, :val, 0,
              :score, :judgement, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
            )
          `, {
            id: uuidv4(),
            sessId: sessId,
            paramId: p.id,
            val: val,
            score: score,
            judgement: judgement,
          });
        }

        console.log(`     + Session [${s + 1}/${neededSessions}]: Year ${year} | ${status.padEnd(9)} | Asset: ${(asset.name || '').slice(0, 35)}`);
      }
    }
  }

  await conn.commit();

  // Final summary verification
  console.log(`\n===============================================`);
  console.log(`🎉 FINAL VERIFICATION SUMMARY PER JENIS ASSET`);
  console.log(`===============================================`);
  const finalSummary = await conn.execute(`
    SELECT 
      ja."name" as "JENIS_NAME",
      COUNT(DISTINCT a."id") as "ASSET_COUNT",
      COUNT(DISTINCT ts."id") as "TOTAL_SESSIONS",
      COUNT(DISTINCT CASE WHEN ts."status" = 'VALIDATED' THEN ts."id" END) as "VALIDATED_SESSIONS",
      COUNT(DISTINCT tt."id") as "TEST_TYPES_COUNT"
    FROM "jenis_asset" ja
    LEFT JOIN "asset" a ON a."jenis_asset_id" = ja."id"
    LEFT JOIN "test_session" ts ON ts."asset_id" = a."id"
    LEFT JOIN "test_type" tt ON tt."jenis_asset_id" = ja."id"
    GROUP BY ja."name"
    ORDER BY ja."name"
  `);
  console.table(finalSummary.rows);

  await conn.close();
}

main().catch(err => {
  console.error('❌ Error executing seed:', err);
  process.exit(1);
});
