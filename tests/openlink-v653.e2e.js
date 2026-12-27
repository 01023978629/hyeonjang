/* v653 🔗 #open=<현장 이름> — 진짜 부팅(콜드 스타트)으로. 틀은 morningboot-v592.lib.js, 합성 자료만.
   ① 이 기기에 있는 현장 — 하루 창(🌅) 없이 그 현장 화면 · 주소에서 이름이 지워짐 · 저장본은 그대로 · 다음에 평범하게 열면 🌅 가 예전처럼 뜬다 (OPEN)
   ② 다른 기기에서 만든 현장 — 서버 자료를 받은 뒤 그 현장 화면 · 서버에 쓰지 않는다 (LATE)
   ③ 설치 앱(홈 화면)으로 열려도 한눈 보기가 그 현장을 덮지 않는다 (GLANCE)
   ④ 이미 열린 탭에서 주소만 바뀌어도 열린다 · 견적을 쓰는 중이면 옮기지 않는다 (HASH)
   열린 탭에서 주소가 바뀌면 떠 있던 창은 '뒤로'를 누른 것처럼 닫힌다(popstate, 예전부터). Jin 은 늘 새 탭으로 연다. */
'use strict';
const assert = require('node:assert/strict');
let chromium;
try { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); } catch (_) { ({ chromium } = require('playwright')); }
const { createKit, P, kst, THU } = require('./morningboot-v592.lib.js');
const APP = process.env.HJ_TEST_APP || 'http://127.0.0.1:8299/index.html';
const link = name => '#open=' + encodeURIComponent(name);
let passed = 0;
async function test(name, fn) { await fn(); passed++; console.log('PASS openlink-v653 ' + name); }
const look = page => page.evaluate(async () => ({ done: await window.__hjOpenLinkDone, active: state.activeProject, tab: state.tab, hash: location.hash,
  view: (document.getElementById('view') || {}).textContent || '' }));

(async () => {
  const browser = await chromium.launch({ executablePath: process.platform !== 'win32' ? '/opt/pw-browsers/chromium' : undefined });
  const { newContext, seed, cold, errors, network } = createKit({ APP, html: null, browser });
  try {
    await test('① 이 기기에 있는 현장 · 하루 창 없음 · 주소 지움 · 자료 그대로 (OPEN)', async () => {
      const ctx = await newContext(true); await seed(ctx, THU);
      const a = await cold(ctx, THU, link('나래아파트')), s = await look(a.page);
      assert.deepEqual([s.done, s.active, s.tab, s.hash], ['open', '나래아파트', 'project', ''], JSON.stringify([s.done, s.active, s.tab, s.hash]));
      assert.ok(s.view.includes('나래아파트'), '그 현장 화면'); assert.deepEqual(a.log, [], '하루 창 없음 ' + JSON.stringify(a.log));
      assert.deepEqual(a.projects, ['가온아파트', '나래아파트']);
      await a.page.close();
      const b = await cold(ctx, THU);
      assert.deepEqual(b.log, ['🌅 오늘의 브리핑'], '평범하게 열면 예전처럼 ' + JSON.stringify(b.log));
      await b.page.close(); await ctx.close();
    });
    await test('② 다른 기기에서 만든 현장 — 서버 자료를 받은 뒤 (LATE)', async () => {
      const ctx = await newContext(true), data = JSON.parse(JSON.stringify(await seed(ctx, THU, { relay: {} })));
      data.projects.push(P('다온아파트')); data.savedAt = kst(THU, '08:10').toISOString();
      ctx.__relay.data = data; ctx.__relay.delay = 800;
      const a = await cold(ctx, THU, link('다온아파트')), s = await look(a.page);
      assert.deepEqual([s.done, s.active, s.tab], ['late', '다온아파트', 'project'], JSON.stringify([s.done, s.active, s.tab, a.projects]));
      assert.ok(!ctx.__relay.calls.includes('save'), '서버에 쓰지 않는다 ' + JSON.stringify(ctx.__relay.calls));
      await a.page.close(); await ctx.close();
    });
    await test('③ 설치 앱으로 열려도 한눈 보기가 덮지 않는다 (GLANCE)', async () => {
      const ctx = await newContext(true, { standalone: true, glance: 'once', glanceAt: kst(THU, '07:00').getTime() }); await seed(ctx, THU);
      const a = await cold(ctx, THU, link('나래아파트')), s = await look(a.page);
      assert.deepEqual([s.done, s.active, a.glance, a.log], ['open', '나래아파트', false, []], JSON.stringify([s.done, s.active, a.glance, a.log]));
      await a.page.close(); await ctx.close();
    });
    await test('④ 열린 탭에서 주소만 바뀌어도 · 견적을 쓰는 중이면 그대로 (HASH)', async () => {
      const ctx = await newContext(true); await seed(ctx, THU);
      const a = await cold(ctx, THU, link('나래아파트'));
      const go = async name => { await a.page.evaluate(h => { window.__hjOpenLinkDone = null; location.hash = h; }, link(name)); await a.page.waitForFunction(() => !!window.__hjOpenLinkDone); return look(a.page); };
      let s = await go('가온아파트');
      assert.deepEqual([s.done, s.active, s.hash], ['open', '가온아파트', ''], JSON.stringify([s.done, s.active, s.hash]));
      await a.page.evaluate(() => { state.editingQuote = { id: 'v653' }; });
      s = await go('나래아파트');
      assert.deepEqual([s.done, s.active, s.tab], ['busy', '가온아파트', 'project'], JSON.stringify([s.done, s.active, s.tab]));
      await a.page.close(); await ctx.close();
    });
    assert.deepEqual(errors, []); assert.equal(network.writes, 0);
    console.log('openlink-v653 e2e: ' + passed + '/4 통과');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
