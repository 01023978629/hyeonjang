/* worklogcont-v643.e2e.js — v643 여러 날 공정 2일째 작업일지 (Playwright)
   전제: tests/static-server.js(8299) 실행 중. serviceWorkers:'block'. 바깥 요청 없음(가로챔).
   ① 3일 공정 2일째 저녁 workLogSave(🎙 음성 일지·첫 화면 [기록]·AI add_work_log 공용) → 새 '작업일지' 없이 그 공정 보고에 'M/D(요일) …' 줄로 덧붙고 진행률은 '진행' 그대로
   ② 이어지는 공정이 둘이면 고르지 않고 예전처럼 새 '작업일지' 일정
   ③ 그날 시작하는 일정이 있으면 예전처럼 그 일정(날짜 줄 없음)
   · 오늘은 2026-11-05(목) 18:00 로 고정(page.clock). */
'use strict';
let chromium;
try { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
catch (_) { ({ chromium } = require('playwright')); }

const APP = 'http://127.0.0.1:8299/index.html';
const results = [];
async function test(name, fn) {
  try { await fn(); results.push({ name, ok: true }); console.log('PASS  ' + name); }
  catch (e) { results.push({ name, ok: false, err: String(e && e.stack || e).slice(0, 800) }); console.log('FAIL  ' + name + '\n      ' + String(e && e.message || e)); }
}
function assert(cond, msg) { if (!cond) throw new Error('assert: ' + msg); }

(async () => {
  const browser = await chromium.launch({ executablePath: process.platform !== 'win32' ? '/opt/pw-browsers/chromium' : undefined });
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 780 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.accept());
  await page.route('https://**/*', route => route.abort());
  await page.addInitScript(() => { try { localStorage.setItem('hj_onboard_done', '1'); } catch (e) {} });
  await page.clock.setFixedTime(new Date('2026-11-05T18:00:00+09:00'));
  await page.goto(APP, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1400);
  await page.evaluate(() => {
    window.taxCalendarEnsure = () => 0; window.coworkSchedEnsure = () => 0; window.backupBootCheck = () => 0; window.kakaoCheckNew = () => 0;
    try { aiOpsEnsureState().enabled = false; } catch (e) {}
  });
  const save = (list, project, text) => page.evaluate(async ({ list, project, text }) => {
    closeModal(true);
    state.projects = [{ name: '가현장', stage: 2, received: 0, phases: [], cost: {}, customer: {} }, { name: '나현장', stage: 2, received: 0, phases: [], cost: {}, customer: {} }];
    state.schedule = list;
    const r = await workLogSave(project, text, localDate());
    return { r: { 일정: r.일정 || '', 오류: r.오류 || '' }, rows: state.schedule.map(s => ({ id: s.id, title: s.title, date: s.date, done: s.report ? s.report.done : null, progress: s.report ? s.report.progress : null })) };
  }, { list, project, text });
  const S = (id, date, title, x) => Object.assign({ id, date, time: '09:00', title, project: '가현장', workers: '', memo: '', hours: 8, report: null }, x || {});
  const TILE = S('T', '2026-11-04', '타일 (3일차 시작)', { memo: '2026-11-04~2026-11-06 (3일)', report: { done: '1일째 바닥', progress: '진행', weather: '', issue: '', material: '', actualWorkers: '' } });

  await test('① 2일째 일지는 그 공정 보고에 날짜 줄로 덧붙는다(새 작업일지 없음)', async () => {
    const x = await save([TILE], '가현장', '벽 타일 절반');
    assert(x.r.오류 === '' && x.r.일정 === 'T', '붙은 일정: ' + JSON.stringify(x.r));
    assert(x.rows.length === 1, '일정 수 그대로: ' + JSON.stringify(x.rows));
    assert(x.rows[0].done === '1일째 바닥\n11/5(목) 벽 타일 절반' && x.rows[0].progress === '진행', '보고: ' + JSON.stringify(x.rows[0]));
  });

  await test('② 이어지는 공정이 둘이면 예전처럼 새 작업일지', async () => {
    const x = await save([TILE, S('P', '2026-11-04', '전기 (2일차 시작)', { memo: '2026-11-04~2026-11-05 (2일)' })], '가현장', '배선 정리');
    const log = x.rows.find(s => s.title === '작업일지');
    assert(x.r.오류 === '' && log && log.date === '2026-11-05' && log.done === '배선 정리' && x.rows.length === 3, '새 일지: ' + JSON.stringify(x.rows));
    assert(x.rows.find(s => s.id === 'T').done === '1일째 바닥', '타일 보고는 그대로');
  });

  await test('③ 그날 시작하는 일정이 있으면 그 일정(날짜 줄 없음)', async () => {
    const x = await save([TILE, S('D', '2026-11-05', '줄눈')], '가현장', '줄눈 시작');
    assert(x.r.일정 === 'D' && x.rows.find(s => s.id === 'D').done === '줄눈 시작' && x.rows.length === 2, '그날 일정: ' + JSON.stringify(x.rows));
    assert(x.rows.find(s => s.id === 'T').done === '1일째 바닥', '타일 보고는 그대로');
  });

  const pe = errs.length;
  console.log('\npageerrors:', pe, pe ? errs.slice(0, 4) : '');
  const passed = results.filter(r => r.ok).length;
  const failed = results.filter(r => !r.ok);
  console.log('\n== worklogcont-v643: ' + passed + '/' + results.length + ' passed, pageerrors=' + pe + ' ==');
  if (failed.length) failed.forEach(f => console.log('  FAIL ' + f.name + '\n    ' + (f.err || '')));
  await browser.close();
  process.exit(failed.length || pe ? 1 : 0);
})();
