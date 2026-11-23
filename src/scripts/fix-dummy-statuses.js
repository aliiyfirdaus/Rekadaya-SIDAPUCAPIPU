/**
 * Fix dummy test sessions: update status ke nilai yang benar
 * DataStatus: 'DRAFT' | 'SUBMITTED' | 'VALIDATED' | 'REJECTED'
 * Dashboard hanya baca status VALIDATED
 *
 * Run: node src/scripts/fix-dummy-statuses.js
 */

const oracledb = require('oracledb');
oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
oracledb.autoCommit = true; // Auto-commit every statement

async function main() {
  console.log('🔧 Fixing dummy test session statuses...\n');

  const conn = await oracledb.getConnection({
    user: 'siat_admin',
    password: 'siat_secret_2024',
    connectString: 'localhost:1521/XEPDB1'
  });

  // 1. APPROVED → VALIDATED
  const approvedResult = await conn.execute(`
    UPDATE "test_session" SET "status" = 'VALIDATED' WHERE "status" = 'APPROVED'
  `);
  console.log(`✅ ${approvedResult.rowsAffected} sessions: APPROVED → VALIDATED`);

  // 2. PENDING → SUBMITTED
  const pendingResult = await conn.execute(`
    UPDATE "test_session" SET "status" = 'SUBMITTED' WHERE "status" = 'PENDING'
  `);
  console.log(`✅ ${pendingResult.rowsAffected} sessions: PENDING → SUBMITTED`);

  // 3. Set score & judgement pada test_result untuk semua VALIDATED sessions
  //    Score 0-10, judgement berdasarkan score
  //    Distribusi: GOOD 60%, FAIR 20%, POOR 15%, BAD 5%
  const validSessions = await conn.execute(`
    SELECT "id" FROM "test_session" WHERE "status" = 'VALIDATED' ORDER BY "created_at"
  `);

  const judgementSets = [
    { j: 'GOOD',  sMin: 8.0, sMax: 10.0 },
    { j: 'GOOD',  sMin: 8.0, sMax: 10.0 },
    { j: 'GOOD',  sMin: 8.0, sMax: 10.0 },
    { j: 'FAIR',  sMin: 5.0, sMax: 7.99 },
    { j: 'FAIR',  sMin: 5.0, sMax: 7.99 },
    { j: 'POOR',  sMin: 2.0, sMax: 4.99 },
    { j: 'POOR',  sMin: 2.0, sMax: 4.99 },
    { j: 'BAD',   sMin: 0.0, sMax: 1.99 },
    { j: 'GOOD',  sMin: 8.0, sMax: 10.0 },
  ];

  console.log(`\n📊 Setting score & judgement for ${validSessions.rows.length} VALIDATED sessions...`);

  for (let i = 0; i < validSessions.rows.length; i++) {
    const sessId = validSessions.rows[i].id || validSessions.rows[i].ID;
    const set = judgementSets[i % judgementSets.length];
    const score = parseFloat((Math.random() * (set.sMax - set.sMin) + set.sMin).toFixed(2));

    await conn.execute(`
      UPDATE "test_result"
      SET "score" = :score, "judgement" = :judgement
      WHERE "test_session_id" = :sessId
    `, { score, judgement: set.j, sessId });

    console.log(`  [${i+1}/${validSessions.rows.length}] Session ${sessId.slice(0,8)}... → ${set.j} (score: ${score})`);
  }

  // 4. Final summary
  const summary = await conn.execute(`
    SELECT "status", COUNT(*) as cnt FROM "test_session" GROUP BY "status" ORDER BY "status"
  `);

  console.log('\n📋 Status Summary Setelah Fix:');
  console.log('┌──────────────┬────────┐');
  console.log('│ Status       │ Count  │');
  console.log('├──────────────┼────────┤');
  summary.rows.forEach(r => {
    const s = String(r.status || r.STATUS).padEnd(12);
    const c = String(r.cnt || r.CNT).padStart(6);
    console.log(`│ ${s} │ ${c} │`);
  });
  console.log('└──────────────┴────────┘');

  const totalV = await conn.execute(`SELECT COUNT(*) as cnt FROM "test_session" WHERE "status" = 'VALIDATED'`);
  const jdgQ = await conn.execute(`
    SELECT tr."judgement" as jdg, COUNT(*) as cnt
    FROM "test_result" tr
    JOIN "test_session" ts ON tr."test_session_id" = ts."id"
    WHERE ts."status" = 'VALIDATED' AND tr."judgement" IS NOT NULL
    GROUP BY tr."judgement"
    ORDER BY tr."judgement"
  `);

  console.log(`\n🎯 Dashboard akan menampilkan:`);
  console.log(`   Total VALIDATED sessions : ${totalV.rows[0].CNT || totalV.rows[0].cnt}`);
  console.log('\n   Distribusi Kondisi (dari test_result):');
  jdgQ.rows.forEach(r => {
    const jdg = r.JDG || r.jdg;
    const cnt = r.CNT || r.cnt;
    console.log(`     ${String(jdg).padEnd(6)} : ${cnt} hasil`);
  });

  console.log('\n🎉 Fix complete! Refresh browser untuk melihat data di dashboard.');
  await conn.close();
}

main().catch(err => {
  console.error('❌ Error:', err.message || err);
  process.exit(1);
});
