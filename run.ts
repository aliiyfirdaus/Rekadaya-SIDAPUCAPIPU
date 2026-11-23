import { calculateScore, matchesQualitativeText, mapQualitativeValueToNumber } from '@/lib/scoring/calculateScore';
import { determineJudgement } from '@/lib/scoring/determineJudgement';
import { aggregateAssetStatus } from '@/lib/scoring/aggregateAssetStatus';
import { hasPermission, canModifySession } from '@/lib/auth/rbac';
import { getRateLimitStatus, recordFailedAttempt, clearAttempts } from '@/lib/auth/rate-limit';
import { validateFileType, validateFileSize, validateFilePath, MAX_FILE_SIZE_BYTES } from '@/lib/file-security';

type R = { id: string; input: string; expected: string; actual: string; pass: boolean };
const out: R[] = [];
const t = (id: string, input: string, expected: any, actual: any) => {
  const e = JSON.stringify(expected), a = JSON.stringify(actual);
  out.push({ id, input, expected: e, actual: a, pass: e === a });
};
// Threshold uji (IR): Good >=1000 ; Fair 500-999 ; Poor 100-499 ; Bad <100
const IR = ['>= 1000', '500 - 999', '100 - 499', '< 100'] as const;
const sc = (v: number | null, na = false) => calculateScore(v, na, ...IR);
// EP
t('EP-GOOD', 'IR=2500', 5, sc(2500));
t('EP-FAIR', 'IR=750', 4, sc(750));
t('EP-POOR', 'IR=250', 2, sc(250));
t('EP-BAD', 'IR=40', 1, sc(40));
t('EP-NA', 'IR=null', null, sc(null));
t('EP-NAFLAG', 'IR=300,isNA=true', null, sc(300, true));
// BVA
for (const [v, e] of [[1000,5],[999,4],[500,4],[499,2],[100,2],[99,1],[0,1]] as [number,number][]) t('BVA-'+v, `IR=${v}`, e, sc(v));
// Celah antar rentang (nilai desimal di antara batas integer)
t('GAP-999.5', 'IR=999.5 (di antara 500-999 dan >=1000)', 4, sc(999.5));
t('GAP-499.5', 'IR=499.5 (di antara 100-499 dan 500-999)', 2, sc(499.5));
// Judgement mapping
for (const [s, e] of [[5,'GOOD'],[4,'FAIR'],[2,'POOR'],[1,'BAD'],[null,'NA']] as any) t('JM-'+s, `score=${s}`, e, determineJudgement(s));
// Majemuk OR
t('OR-in', 'Excitation: bad="> 100 OR < 0", v=150', 1, calculateScore(150,false,'0 - 50','51 - 80','81 - 100','> 100 OR < 0'));
t('OR-neg', 'v=-5', 1, calculateScore(-5,false,'0 - 50','51 - 80','81 - 100','> 100 OR < 0'));
t('OR-good', 'v=20', 5, calculateScore(20,false,'0 - 50','51 - 80','81 - 100','> 100 OR < 0'));
// Kualitatif
t('QL-SFRA-normal', 'SFRA "Normal"', 5, calculateScore(mapQualitativeValueToNumber('Normal'),false,'Normal','Slight Deformation','Obvious Deformation','Severe Deformation'));
t('QL-SFRA-severe', 'SFRA "Severe Deformation"', 1, calculateScore(mapQualitativeValueToNumber('Severe Deformation'),false,'Normal','Slight Deformation','Obvious Deformation','Severe Deformation'));
t('QL-case', 'input "jernih" vs target "JERNIH"', true, matchesQualitativeText('jernih','JERNIH'));
t('NOCRIT', 'tanpa threshold terkonfigurasi', null, calculateScore(10,false,null,null,null,null));
// Agregasi worst-case
t('AGG-worst', '[GOOD,FAIR,BAD,GOOD]', 'BAD', aggregateAssetStatus(['GOOD','FAIR','BAD','GOOD']));
t('AGG-fair', '[GOOD,GOOD,FAIR]', 'FAIR', aggregateAssetStatus(['GOOD','GOOD','FAIR']));
t('AGG-na', '[null,NA]', 'NA', aggregateAssetStatus([null,'NA']));
t('AGG-ignoreNA', '[NA,POOR,GOOD]', 'POOR', aggregateAssetStatus(['NA','POOR','GOOD']));
// RBAC matrix
const perms = ['test-session:create','test-session:submit','test-session:approve','test-session:reject','master-data:write','user:write','audit-log:read','dashboard:read'] as const;
const EXP: Record<string,string[]> = {
  VIEWER:['dashboard:read'],
  INPUT:['dashboard:read','test-session:create','test-session:submit'],
  QC:['dashboard:read','test-session:approve','test-session:reject'],
  ADMIN:['dashboard:read','master-data:write','user:write','audit-log:read'],
};
for (const role of ['VIEWER','INPUT','QC','ADMIN'] as const)
  for (const p of perms) t(`RBAC-${role}-${p}`, `${role} -> ${p}`, EXP[role].includes(p) ? 'allow' : 'deny', hasPermission(role, p as any) ? 'allow' : 'deny');
// canModifySession
t('MOD-own-draft','INPUT own DRAFT',true,canModifySession('INPUT','u1','u1','DRAFT'));
t('MOD-own-rej','INPUT own REJECTED',true,canModifySession('INPUT','u1','u1','REJECTED'));
t('MOD-own-sub','INPUT own SUBMITTED',false,canModifySession('INPUT','u1','u1','SUBMITTED'));
t('MOD-own-val','INPUT own VALIDATED',false,canModifySession('INPUT','u1','u1','VALIDATED'));
t('MOD-other','INPUT other user DRAFT',false,canModifySession('INPUT','u1','u2','DRAFT'));
t('MOD-qc','QC DRAFT',false,canModifySession('QC','u1','u1','DRAFT'));
t('MOD-admin','ADMIN DRAFT',false,canModifySession('ADMIN','u1','u1','DRAFT'));
// Rate limit
const ip='1.2.3.4'; clearAttempts(ip);
for (let i=1;i<=4;i++){ recordFailedAttempt(ip); t('RL-'+i,`gagal login ke-${i}`,false,getRateLimitStatus(ip).blocked); }
recordFailedAttempt(ip); const s5=getRateLimitStatus(ip);
t('RL-5','gagal login ke-5',true,s5.blocked); t('RL-5-retry','retryAfter<=900',true,s5.retryAfterSeconds<=900&&s5.retryAfterSeconds>0);
clearAttempts(ip); t('RL-clear','setelah login sukses',false,getRateLimitStatus(ip).blocked);
// File security
t('FS-pdf','laporan.pdf application/pdf',true,validateFileType('laporan.pdf','application/pdf').valid);
t('FS-exe','virus.exe',false,validateFileType('virus.exe','application/octet-stream').valid);
t('FS-noext','README',false,validateFileType('README','').valid);
t('FS-mime','a.pdf image/svg+xml?',false,validateFileType('a.pdf','application/x-msdownload').valid);
t('FS-size-ok','100MB',true,validateFileSize(MAX_FILE_SIZE_BYTES).valid);
t('FS-size-over','100MB+1',false,validateFileSize(MAX_FILE_SIZE_BYTES+1).valid);
let trav=false; try{ validateFilePath('/etc/passwd'); }catch{ trav=true; } t('FS-trav','/etc/passwd ditolak',true,trav);
let trav2=false; try{ validateFilePath(process.cwd()+'/public/uploads/reports/../../../.env'); }catch{ trav2=true; } t('FS-trav2','../ traversal',true,trav2);
console.log(JSON.stringify(out,null,1));
process.exit(0);
