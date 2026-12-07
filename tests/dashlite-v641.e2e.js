/* v641 첫 화면에서 ☀️ 오늘의 브리핑·매출 칸 빼기 — 대표 지시(2026-12-08) "현장 웹에 오늘의 브리핑, 매출관련 제거해줘". 합성 자료만, 바깥 쓰기 0.
   ① 기본(이 기기 hj_dash_full 없음): 대시보드에 ☀️ 브리핑 카드·🌅 오늘 브리핑·돈 단추(주간 리포트·월말 결산·경영 현황·거래처 장부·수익 분석)·
      KPI(총 견적·매출·지출·마진·수금 완료)·수금률·💼 돈 흐름·현장별 수금액 표·지출·마진 표·정산 엑셀·견적서 내역·월별 견적 현황 없음 ·
      '매출'·'수금' 글 없음 · 🤖 AI 비서·🗺 지도·오늘 일정·진행 단계 분포(수)·보관 현장 안내는 남음 · 1280·390 넘침 없음 (LITE)
   ② 켜면(hj_dash_full=1) 예전 그대로 — 카드·단추·KPI·수금률·돈 흐름·수금액 칸·마진 표·견적서 내역·월별 견적 현황 (FULL)
   ③ ⚙️ 설정 → ⭐ 기타 '첫 화면에 오늘의 브리핑·매출 칸 보이기' — 체크하면 바로 보이고 저장, 끄면 바로 빠지고 키 지움 (TOGGLE)
   ④ 하루 창(🌅·🤖·📅·📊) — 꺼져 있으면 고르지 않고(hjDailyAutoPick null) 한눈 보기도 막지 않음(hjDailyAutoOwed false) · 켜면 예전처럼 고름 (AUTO)
   ⑤ 현장이 없는 첫 화면 — 견적서 내역·월별 견적 현황은 켰을 때만 · 자료(serializeData)는 켜고 끄기 전후 같음 (EMPTY)
   ⑥ 소스·핀 3곳(v641 이상·서로 같음) · 페이지 오류 0 · 외부 쓰기 0
   HJ_V641_BASELINE=<commit> 은 ① 에서 실패해야 한다. HJ_V641_MUTATION=money-gate(돈 칸 문 없앰)은 ①, auto-gate(하루 창 문 없앰)은 ④ 에서 실패해야 한다. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
let chromium;
try { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); } catch (_) { ({ chromium } = require('playwright')); }
const APP = process.env.HJ_TEST_APP || 'http://127.0.0.1:8299/index.html', ORIGIN = new URL(APP).origin;
const BOOT = ['__hjRestoreDone', '__hjRelayConfigDone', '__hjOfficeOpsBootDone', '__hjRelayBootDone'];
const ROOT = path.resolve(__dirname, '..');
const SRC = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const MUTATIONS = {
  'money-gate': ['  if(!__dashFull){   // v641 돈 칸', '  if(false){   // v641 돈 칸'],
  'auto-gate': ['  if(!hjDashFull())return null;   // v641 하루 창', '  if(false)return null;   // v641 하루 창'],
};
let html = process.env.HJ_V641_BASELINE ? execFileSync('git', ['show', process.env.HJ_V641_BASELINE + ':index.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 }) : null;
if (process.env.HJ_V641_MUTATION) {
  const m = MUTATIONS[process.env.HJ_V641_MUTATION];
  assert.ok(m, 'unknown mutation ' + process.env.HJ_V641_MUTATION);
  assert.equal(SRC.split(m[0]).length, 2, 'mutation anchor ' + process.env.HJ_V641_MUTATION);
  html = SRC.replace(m[0], m[1]);
}

let browser, passed = 0;
const errors = [], network = { writes: 0 };
async function test(name, fn) { await fn(); passed++; console.log('PASS dashlite-v641 ' + name); }
async function open(width, full) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: 'block', timezoneId: 'Asia/Seoul' });
  const page = await context.newPage(); page.setDefaultTimeout(20000);
  page.on('pageerror', error => errors.push(String(error)));
  page.on('dialog', dialog => { if (dialog.type() === 'beforeunload') return dialog.accept(); errors.push('dialog:' + dialog.type()); dialog.dismiss(); });
  await context.route('**/*', route => {
    const request = route.request(), url = new URL(request.url()), read = ['GET', 'HEAD'].includes(request.method());
    if (url.origin === ORIGIN && read) { if (html && url.pathname === new URL(APP).pathname) return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }); return route.continue(); }
    if (!read) network.writes++;
    return route.abort('blockedbyclient');
  });
  await page.addInitScript(full => {
    localStorage.setItem('hj_onboard_done', '1'); localStorage.setItem('hj_gcal_auto', '0'); localStorage.setItem('hj_ver_checked_at', String(Date.now()));
    localStorage.setItem('hj_last_backup', JSON.stringify({ at: Date.now(), kind: 'test' }));
    if (full) localStorage.setItem('hj_dash_full', '1');
  }, full);
  await page.goto(APP, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(keys => typeof serializeData === 'function' && keys.every(key => !!window[key]), BOOT);
  await page.evaluate(async keys => {
    await Promise.all(keys.map(key => window[key])); clearTimeout(__idbSaveTimer); await __appStateWriteQueue;
    taxCalendarEnsure = () => 0; coworkSchedEnsure = () => 0; backupBootCheck = () => 0; kakaoCheckNew = () => 0;
    __autoSaveOn = false; __gdToken = null; relayReady = () => false; aiOpsEnsureState().enabled = false; window.__geminiKey = '';
    weatherFetch = async () => ({ daily: { time: [localDate()], weather_code: [3], temperature_2m_max: [12], temperature_2m_min: [3], precipitation_probability_max: [10], relative_humidity_2m_max: [60] } });
  }, BOOT);
  return { context, page };
}
const SEED = () => {
  closeModal(true);
  const today = localDate(), YM = today.slice(0, 7);
  const P = (name, stage, extra) => Object.assign({ name, stage, received: 0, phases: [], cost: { material: 0, labor: 0, outsource: 0 }, customer: { name: '', phone: '', addr: '' }, archived: false }, extra || {});
  state.projects = [P('가온', 2, { received: 1100000 }), P('나래', 1), P('다솜', 3), P('옛집', 3, { archived: true })];
  state.quotes = []; state.notes = []; state.payLog = []; state.expenses = []; state._demo = false; state.dirHandle = null;
  const est = (id, name, project, amount, date) => ({ id, name, ext: 'xlsx', kind: 'estimate', project, prefix: '_정리완료/' + project + '/견적서/', size: 900 + amount % 991,
    est: { customer: name.replace(/\.xlsx$/, ''), amount, supply: Math.round(amount / 1.1), vat: amount - Math.round(amount / 1.1), date }, when: new Date(date + 'T09:00:00+09:00') });
  state.files = [est('E_A', '가온_견적서.xlsx', '가온', 3300000, YM + '-01')];
  const q = hjStmtBuildQuote({ src: 'S1.xlsx', file: 'S1.xlsx', doc: '작업내역서', to: '시험누수', date: YM + '-01', vat: 'included', project: '다솜', lines: [{ d: YM + '-01', loc: '다솜 101-1', work: '누수', amt: 220000 }] });
  state.quotes.push(q); syncQuoteToProject(q);
  state.schedule = [{ id: 'S1', date: today, time: '09:00', title: '옥상 방수', project: '가온', workers: '2', hours: 8 }];
  state.activeProject = null; state.tab = 'dashboard'; state.search = '';
  render();
  return true;
};
const MONEY_SEL = ['.brief-card', '.kpis', '.ratewrap', '#hjMoneyBoard', 'input[data-recv]', 'input[data-cost]', '#dashboardMarginTable', '#btnXlsxDash', '#btnXlsxTax', '#btnLoadCostLedger'];
const MONEY_BTN = ['🌅 오늘 브리핑', '📊 주간 리포트', '🗓 월말 결산', '📊 경영 현황', '📈 거래처 장부', '📊 수익 분석'];
const READ = ({ sel, btn }) => {
  const v = document.getElementById('view'), text = v.innerText;
  const buttons = [...v.querySelectorAll('.ai-dashrow button')].map(b => b.textContent.trim());
  const sd = [...v.querySelectorAll('.stagedist .sd')].map(x => x.querySelector('.sdn').textContent.trim() + x.querySelector('.sdl').textContent.trim());
  return {
    money: sel.filter(s => v.querySelector(s)), moneyBtn: btn.filter(b => buttons.includes(b)), buttons, sd,
    words: (text.match(/매출|수금|마진|월별 견적 현황|견적서 내역|돈 흐름|오늘의 브리핑/g) || []),
    today: text.includes('옥상 방수'), arc: text.includes('보관된 현장 1곳'), wide: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
};

(async () => {
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE || process.env.PLAYWRIGHT_EXECUTABLE_PATH || (process.platform === 'win32' ? undefined : '/opt/pw-browsers/chromium') });
  try {
    const lite = await open(1280, false);
    await lite.page.evaluate(SEED);
    await test('① 기본 — 브리핑·돈 칸·돈 단추 없음 · AI 비서·지도·일정·진행 단계 분포·보관 안내는 남음 · 넘침 없음 (LITE)', async () => {
      const r = await lite.page.evaluate(READ, { sel: MONEY_SEL, btn: MONEY_BTN });
      assert.deepEqual(r.money, [], '돈 칸이 남음 ' + r.money);
      assert.deepEqual(r.moneyBtn, [], '돈 단추가 남음 ' + r.moneyBtn);
      assert.deepEqual(r.words, [], '매출·수금 글이 남음 ' + r.words);
      assert.ok(r.buttons.includes('🤖 AI 비서에게 시키기') && r.buttons.includes('🗺 지도'), '남길 단추 ' + r.buttons);
      assert.deepEqual(r.sd, ['0상담', '1실측', '1시공', '1완료'], '진행 단계 분포(보관 현장 빠짐) ' + r.sd);
      assert.ok(r.today && r.arc, '오늘 일정·보관 안내');
      assert.ok(r.wide <= 1, '1280 넘침 ' + r.wide);
      await lite.page.setViewportSize({ width: 390, height: 844 }); await lite.page.evaluate(() => render());
      const m = await lite.page.evaluate(READ, { sel: MONEY_SEL, btn: MONEY_BTN });
      assert.deepEqual([m.money, m.moneyBtn, m.words], [[], [], []], '390 — 돈 칸 ' + JSON.stringify(m));
      assert.ok(m.wide <= 1, '390 넘침 ' + m.wide);
      await lite.page.setViewportSize({ width: 1280, height: 900 }); await lite.page.evaluate(() => render());
    });
    const full = await open(1280, true);
    await full.page.evaluate(SEED);
    await test('② 켜면(hj_dash_full=1) 예전 그대로 (FULL)', async () => {
      const r = await full.page.evaluate(READ, { sel: MONEY_SEL, btn: MONEY_BTN });
      assert.deepEqual(r.money, MONEY_SEL, '켠 화면 돈 칸 ' + r.money);
      assert.deepEqual(r.moneyBtn, MONEY_BTN, '켠 화면 돈 단추 ' + r.moneyBtn);
      assert.ok(r.words.includes('오늘의 브리핑') && r.words.includes('수금') && r.words.includes('월별 견적 현황'), '켠 화면 글 ' + r.words);
      assert.deepEqual(r.sd, ['0상담', '1실측', '1시공', '1완료'], '진행 단계 분포');
    });
    await test('③ ⚙️ 설정 → ⭐ 기타 체크 — 켜면 바로 보이고 저장, 끄면 빠지고 키 지움 (TOGGLE)', async () => {
      const r = await lite.page.evaluate(async () => {
        openGdriveSetup();
        const tab = document.querySelector('#modalRoot .setTab[data-tab="etc"]'); if (tab) tab.click();
        const box = document.querySelector('#modalRoot #hjDashFullToggle');
        const out = { box: !!box, checked0: box && box.checked, label: box ? box.closest('label').textContent.trim() : '' };
        box.checked = true; box.dispatchEvent(new Event('change', { bubbles: true }));
        out.key1 = localStorage.getItem('hj_dash_full'); out.card1 = !!document.querySelector('#view .brief-card'); out.kpi1 = !!document.querySelector('#view .kpis');
        box.checked = false; box.dispatchEvent(new Event('change', { bubbles: true }));
        out.key2 = localStorage.getItem('hj_dash_full'); out.card2 = !!document.querySelector('#view .brief-card'); out.kpi2 = !!document.querySelector('#view .kpis');
        closeModal(true);
        openGdriveSetup(); out.checked3 = document.querySelector('#modalRoot #hjDashFullToggle').checked; closeModal(true);
        return out;
      });
      assert.ok(r.box && r.checked0 === false, '체크 칸(처음 꺼짐) ' + JSON.stringify(r));
      assert.ok(r.label.includes('첫 화면에 ☀️ 오늘의 브리핑·매출 칸 보이기'), '글 ' + r.label);
      assert.deepEqual([r.key1, r.card1, r.kpi1], ['1', true, true], '켜기 ' + JSON.stringify(r));
      assert.deepEqual([r.key2, r.card2, r.kpi2, r.checked3], [null, false, false, false], '끄기 ' + JSON.stringify(r));
    });
    await test('④ 하루 창 — 꺼져 있으면 고르지 않고 한눈 보기도 막지 않음 · 켜면 예전처럼 고름 (AUTO)', async () => {
      // 시계는 그대로 — 새벽 5시 전(HJ_DAILY_AUTO_FROM_HOUR)이면 켠 기기도 owed 가 false 다
      const stub = () => { hjMorningMaybe = () => ({ k: 'morning', marks: {}, open: () => 0 }); hjTodayBriefSeen = () => false; localStorage.removeItem('hj_glance'); };
      const run = stub0 => { (0, eval)('(' + stub0 + ')')(); const p = hjDailyAutoPick(); return { pick: p && p.k, owed: hjDailyAutoOwed(), early: new Date().getHours() < HJ_DAILY_AUTO_FROM_HOUR }; };
      const off = await lite.page.evaluate(run, stub.toString());
      const on = await full.page.evaluate(run, stub.toString());
      assert.deepEqual([off.pick, off.owed], [null, false], '꺼짐 ' + JSON.stringify(off));
      assert.deepEqual([on.pick, on.owed], ['morning', !on.early], '켜짐 ' + JSON.stringify(on));
    });
    await test('⑤ 현장 없는 첫 화면 — 견적서 내역·월별 견적 현황은 켰을 때만 · 켜고 끄기 전후 자료 같음 (EMPTY)', async () => {
      const r = await lite.page.evaluate(() => {
        const before = serializeData();
        hjDashFullSet(true); hjDashFullSet(false);
        const after = serializeData();
        const diff = Object.keys(Object.assign({}, before, after)).filter(k => k !== 'savedAt' && JSON.stringify(before[k]) !== JSON.stringify(after[k]));   // savedAt 은 직렬화할 때마다 새 시각
        const same = diff.join() === '' ? true : diff.join();
        state.projects = []; render();
        const liteTxt = document.getElementById('view').innerText;
        hjDashFullSet(true); const fullTxt = document.getElementById('view').innerText; hjDashFullSet(false);
        return { same, lite: /월별 견적 현황|견적서 내역/.test(liteTxt), full: /월별 견적 현황/.test(fullTxt), empty: liteTxt.includes('아직 현장이 없습니다') };
      });
      assert.deepEqual(r, { same: true, lite: false, full: true, empty: true }, JSON.stringify(r));
    });
    await test('⑥ 소스·핀 3곳(v641 이상·서로 같음) · 페이지 오류 0 · 외부 쓰기 0', async () => {
      const build = (SRC.match(/const APP_BUILD='hyeonjang-v(\d+)-([a-z0-9-]+)';/) || []);
      const sw = (fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').match(/const C='hyeonjang-v(\d+)-([a-z0-9-]+)';/) || []);
      const vs = (fs.readFileSync(path.join(ROOT, 'tests', 'version-sync.check.js'), 'utf8').match(/const TARGET_BUILD = 'hyeonjang-v(\d+)-([a-z0-9-]+)';/) || []);
      assert.ok(+build[1] >= 641 && build[0] && sw[1] === build[1] && sw[2] === build[2] && vs[1] === build[1] && vs[2] === build[2], '핀 ' + [build[0], sw[0], vs[0]]);
      assert.ok(SRC.includes("const HJ_DASH_FULL_KEY='hj_dash_full';"), '키 이름');
      assert.deepEqual(errors, [], '페이지 오류');
      assert.equal(network.writes, 0, '외부 쓰기');
    });
    await lite.context.close(); await full.context.close();
    console.log('dashlite-v641 ' + passed + '/6 통과');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
