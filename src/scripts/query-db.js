const oracledb = require('oracledb');
oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

async function main() {
  const conn = await oracledb.getConnection({
    user: 'siat_admin',
    password: 'siat_secret_2024',
    connectString: 'localhost:1521/XEPDB1'
  });

  // Status summary
  const summary = await conn.execute(`
    SELECT "status", COUNT(*) as cnt FROM "test_session" GROUP BY "status" ORDER BY "status"
  `);
  console.log('=== Status Summary ===');
  summary.rows.forEach(r => console.log(`  ${String(r.status || r.STATUS).padEnd(12)}: ${r.cnt || r.CNT}`));

  // Dashboard perspective: VALIDATED sessions per jenis
  const dashQ = await conn.execute(`
    SELECT ja."name" as jenis_name, ts."test_year" as yr, COUNT(*) as cnt
    FROM "test_session" ts
    JOIN "asset" a ON ts."asset_id" = a."id"
    JOIN "jenis_asset" ja ON a."jenis_asset_id" = ja."id"
    WHERE ts."status" = 'VALIDATED'
    GROUP BY ja."name", ts."test_year"
    ORDER BY ja."name", ts."test_year"
  `);
  console.log('\n=== VALIDATED Sessions per Jenis & Year ===');
  dashQ.rows.forEach(r => {
    const jenis = r.JENIS_NAME || r.jenis_name;
    const yr = r.YR || r.yr;
    const cnt = r.CNT || r.cnt;
    console.log(`  ${String(jenis).padEnd(15)} | ${yr} | ${cnt} sessions`);
  });

  // Total VALIDATED
  const totalV = await conn.execute(`SELECT COUNT(*) as cnt FROM "test_session" WHERE "status" = 'VALIDATED'`);
  console.log(`\nTotal VALIDATED : ${totalV.rows[0].CNT || totalV.rows[0].cnt}`);

  // Test results with judgement
  const jdgQ = await conn.execute(`
    SELECT tr."judgement" as jdg, COUNT(*) as cnt
    FROM "test_result" tr
    WHERE tr."judgement" IS NOT NULL
    GROUP BY tr."judgement"
    ORDER BY tr."judgement"
  `);
  console.log('\n=== Test Result Judgements ===');
  jdgQ.rows.forEach(r => console.log(`  ${String(r.JDG || r.jdg).padEnd(6)}: ${r.CNT || r.cnt}`));

  await conn.close();
}

main().catch(console.error);
