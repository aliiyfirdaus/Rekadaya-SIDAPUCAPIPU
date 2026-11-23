/**
 * Seed 15 dummy test sessions per jenis asset (full parameters).
 *
 * Jenis yang bisa di-seed (yang punya test types):
 *  - Trafo GT  (31 test types, 2 existing assets)
 *  - Trafo UAT (13 test types, 0 assets → buat 3 asset dummy dulu)
 *
 * Run: node src/scripts/seed-dummy-tests.js
 */

const oracledb = require('oracledb');
oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
const { v4: uuidv4 } = require('uuid');

// ── Helper functions ────────────────────────────────
function rand(min, max, decimals = 4) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function generateValue(paramName, unit) {
  const name = (paramName || '').toLowerCase();
  const u = (unit || '').toLowerCase();

  if (u.includes('g ohm') || name.includes('insulation resistance') || name.includes('ir')) {
    return rand(0.5, 200, 3);
  }
  if (name.includes('tan delta') && u === '%') {
    return rand(0.001, 5.0, 4);
  }
  if (name.includes('polarization') || name.includes(' pi')) {
    return rand(1.0, 10.0, 2);
  }
  if (name.includes('winding resistance') || (u && u.includes('ohm') && !u.includes('g ohm'))) {
    return rand(0.01, 50.0, 6);
  }
  if (name.includes('oti') || name.includes('wti') || name.includes('temperature indicator')) {
    return rand(50, 120, 2);
  }
  if (u === 'mw/kv' || name.includes('watt loss')) {
    return rand(0.1, 50, 4);
  }
  if (name.includes('dga') || name.includes('gas') || name.includes('dissolve')) {
    return rand(0, 300, 2);
  }
  if (name.includes('sfra') || name.includes('frequency response')) {
    return rand(-20, 20, 4);
  }
  if (name.includes('grounding')) {
    return rand(0.01, 10.0, 4);
  }
  if (name.includes('short circuit') || name.includes('impedance')) {
    return rand(5.0, 15.0, 4);
  }
  if (name.includes('ratio') || name.includes('turn')) {
    return rand(0.01, 5.0, 4);
  }
  if (name.includes('dfr') || name.includes('dielectric frequency')) {
    return rand(0.001, 100, 4);
  }
  if (name.includes('visual') || name.includes('damage') || name.includes('crack') ||
      name.includes('leak') || name.includes('bushing') || name.includes('check')) {
    return rand(0, 3, 2); // visual check numeric score
  }
  if (name.includes('exciting')) {
    return rand(0.1, 5.0, 4);
  }
  if (name.includes('oil') || name.includes('furan') || name.includes('moisture')) {
    return rand(0.001, 50, 4);
  }
  if (u === '%') {
    return rand(0.01, 5.0, 4);
  }
  // Default
  return rand(0.1, 100, 4);
}

// ── Config ──────────────────────────────────────────
const YEARS = [2021, 2022, 2023, 2024, 2025];
const EVENTS = [null, null, null, 'Overhaul', 'Periodik', 'Emergency'];
const STATUSES = ['APPROVED', 'APPROVED', 'APPROVED', 'APPROVED', 'PENDING', 'PENDING', 'DRAFT'];

async function main() {
  console.log('🌱 Seeding 15 dummy test sessions per jenis asset...\n');

  const conn = await oracledb.getConnection({
    user: 'siat_admin',
    password: 'siat_secret_2024',
    connectString: 'localhost:1521/XEPDB1'
  });

  // ── Fetch master data ──────────────────────────────
  const [jaRows, ttRows, paramRows, assetRows, unitRows, userRows] = await Promise.all([
    conn.execute('SELECT * FROM "jenis_asset"'),
    conn.execute('SELECT * FROM "test_type"'),
    conn.execute('SELECT * FROM "parameter"'),
    conn.execute('SELECT * FROM "asset"'),
    conn.execute('SELECT * FROM "unit_pembangkit"'),
    conn.execute('SELECT * FROM "app_user"'),
  ]);

  const jenisAssets = jaRows.rows;
  const testTypes = ttRows.rows;
  const parameters = paramRows.rows;
  let assets = assetRows.rows;
  const units = unitRows.rows;
  const users = userRows.rows;

  const inputUser = users.find(u => u.role === 'INPUT') || users[0];
  const validatorUser = users.find(u => u.role === 'QC') || users[1];
  console.log(`Input user   : ${inputUser.name} (${inputUser.id})`);
  console.log(`Validator    : ${validatorUser.name} (${validatorUser.id})`);

  // Group by
  const ttByJenis = {};
  testTypes.forEach(tt => {
    if (!ttByJenis[tt.jenis_asset_id]) ttByJenis[tt.jenis_asset_id] = [];
    ttByJenis[tt.jenis_asset_id].push(tt);
  });

  const paramByTt = {};
  parameters.forEach(p => {
    if (!paramByTt[p.test_type_id]) paramByTt[p.test_type_id] = [];
    paramByTt[p.test_type_id].push(p);
  });

  const assetByJenis = {};
  assets.forEach(a => {
    if (!assetByJenis[a.jenis_asset_id]) assetByJenis[a.jenis_asset_id] = [];
    assetByJenis[a.jenis_asset_id].push(a);
  });

  // ── Process each jenis ─────────────────────────────
  let grandTotal = 0;
  for (const jenis of jenisAssets) {
    const tts = ttByJenis[jenis.id] || [];
    if (tts.length === 0) {
      console.log(`\n⚠️  Jenis "${jenis.name}" - no test types, skipping.`);
      continue;
    }

    console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`📋 Jenis: ${jenis.name} | Test Types: ${tts.length}`);

    // Count total params for this jenis
    const totalParams = tts.reduce((s, tt) => s + (paramByTt[tt.id] || []).length, 0);
    console.log(`   Total parameters: ${totalParams}`);

    // Ensure assets exist for this jenis
    let jenisAssetList = assetByJenis[jenis.id] || [];

    if (jenisAssetList.length === 0) {
      console.log(`\n  🏗️  No assets found. Creating 5 dummy assets for "${jenis.name}"...`);
      const manufacturers = ['ABB', 'Siemens', 'GE', 'Mitsubishi', 'Schneider Electric'];
      const vectorGroups = ['YNd1', 'Dyn11', 'YNyn0', 'Dd0', null];
      const coolingMethods = ['ONAN', 'ONAF', 'OFAF', 'ODAF', null];
      const powers = [25, 50, 100, 150, 250, 370];
      const hvVoltages = [11, 20, 70, 150];
      const lvVoltages = [6.3, 11, 20];

      for (let i = 0; i < 5; i++) {
        const unitIdx = (i * 7) % units.length;
        const mfr = manufacturers[i];
        const hvV = pick(hvVoltages);
        const lvV = pick(lvVoltages);
        const power = pick(powers);

        const newAsset = {
          id: uuidv4(),
          name: `${jenis.name} - ${units[unitIdx].name.split(' ').slice(0, 3).join(' ')} #${i + 1}`,
          unit_pembangkit_id: units[unitIdx].id,
          jenis_asset_id: jenis.id,
          mfg_year: randInt(1990, 2018),
          manufacture: mfr,
          serial_number: `SN-${mfr.slice(0, 3).toUpperCase()}-${randInt(10000, 99999)}`,
          type_val: `Type-${String.fromCharCode(65 + i)}/${power}MVA`,
          vector_group: pick(vectorGroups),
          cooling_method: pick(coolingMethods),
          rated_power: `${power} MVA`,
          frequency: '50 Hz',
          hv_side: `${hvV} kV`,
          lv_side: `${lvV} kV`,
          hv_rated_current: `${rand(100, 2000, 1)} A`,
          lv_rated_current: `${rand(100, 5000, 1)} A`,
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

        // Link asset to test types
        for (const tt of tts) {
          await conn.execute(`
            INSERT INTO "asset_test_type" ("asset_id", "test_type_id") VALUES (:a, :t)
          `, { a: newAsset.id, t: tt.id });
        }

        jenisAssetList.push(newAsset);
        console.log(`    ✅ Asset: ${newAsset.name}`);
      }
    }

    // Create 15 test sessions
    console.log(`\n  📝 Creating 15 test sessions...`);
    let sessionIdx = 0;

    for (let i = 0; i < 15; i++) {
      const asset = jenisAssetList[i % jenisAssetList.length];
      const year = YEARS[i % YEARS.length];
      const testEvent = EVENTS[i % EVENTS.length];
      const statusChoice = STATUSES[i % STATUSES.length];
      const sessionId = uuidv4();

      // Calculate a realistic date
      const monthOffset = Math.floor(i / jenisAssetList.length);
      const testDate = new Date(year, randInt(0, 11), randInt(1, 28));

      let validatedById = null;
      let validatedAt = null;
      if (statusChoice === 'APPROVED') {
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
        id: sessionId,
        asset_id: asset.id,
        test_year: year,
        test_event: testEvent,
        status: statusChoice,
        created_by_id: inputUser.id,
        validated_by_id: validatedById,
        validated_at: validatedAt,
        created_at: testDate,
        updated_at: testDate,
      });

      // Insert test results for all parameters of all test types of this jenis
      let resultCount = 0;
      for (const tt of tts) {
        const ttParams = paramByTt[tt.id] || [];
        for (const param of ttParams) {
          const value = generateValue(param.name, param.unit);
          await conn.execute(`
            INSERT INTO "test_result" (
              "id", "test_session_id", "parameter_id", "value", "is_not_applicable",
              "created_at", "updated_at"
            ) VALUES (
              :id, :test_session_id, :parameter_id, :value, 0,
              CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
            )
          `, {
            id: uuidv4(),
            test_session_id: sessionId,
            parameter_id: param.id,
            value: value,
          });
          resultCount++;
        }
      }

      sessionIdx++;
      const assetShortName = (asset.name || '').substring(0, 35);
      console.log(`    [${String(sessionIdx).padStart(2)}/15] Year:${year} | ${statusChoice.padEnd(8)} | Asset: ${assetShortName} | Params: ${resultCount}`);
    }

    grandTotal += 15;
    console.log(`\n  ✅ Done: 15 sessions seeded for "${jenis.name}"`);
  }

  await conn.commit();
  console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`🎉 Seeding complete! Total sessions created: ${grandTotal}`);
  await conn.close();
}

main().catch(async (err) => {
  console.error('\n❌ Error:', err.message || err);
  process.exit(1);
});
