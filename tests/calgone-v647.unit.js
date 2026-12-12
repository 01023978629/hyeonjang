/* v647 🔄 구글 캘린더 맞추기 — 구글에서 지운 일정 알아보기(AGENTS 일정 후보 '구글에서 지운 일정 알아보기(사본만 남으면 이미 같음으로 숨는다)').
   구글에서 가져온 일정(icsUid = 구글 uid · 메모 끝줄 '구글 캘린더에서 가져옴')의 원래 구글 일정을 구글에서 지우면, 파수꾼이 '[현장] 제목' 사본(태그 hjKey)을 올린다.
   예전에는 그 사본과 '이미 같음'으로 짝이 되어 취소한 일이 앱에 남았다. 이제 '앱에만' 줄(gone — 체크 해제, 체크하면 앱에서 지움)로 낸다.
   브라우저 없이 돈다: index.html 앱 스크립트를 VM 에 올려(goingspan-v646.unit.js 와 같은 틀) 진짜 hjCalApiEvents·hjCalSyncPlan·hjCalSyncApply·hjCalApiRead 를 부른다.
   구글 일정은 Calendar API 꼴(items)로 만든다 — 사본은 extendedProperties.private.hjKey 태그. 날짜는 2026-11-05 로 고정. 실제 구글·고객 없음, 바깥 요청 없음.
   ①  GONE       원본 없음 + 사본 → gone 줄 하나(체크 해제) · 새 일정 줄 없음 · 체크해 반영하면 앱에서 지움 · 체크 안 한 채로는 그대로
   ②  ALIVE      원본 있음(+남은 사본) → 줄 없음
   ③  MOVED      원본이 11/12 로(같은 uid) + 11/10 사본 → 날짜 옮김 줄
   ④  RECREATED  원본을 지우고 11/12 에 같은 제목으로 다시 만듦(새 uid) + 11/10 사본 → 예전처럼 새 일정 줄 + gone 줄(더하기만 — 날짜 옮김으로 묶지 않는다)
   ⑤  FILE       📥 캘린더 파일로 넣은 일정(메모에 가져옴 줄 없음) + 사본 → 줄 없음(사본이 구글의 유일한 일정인 게 정상)
   ⑥  TRUNCATED  잘린 읽기(more) → 판단 안 함(줄 없음)
   ⑦  NOT-API    읽은 수(api)가 없는 목록 → 판단 안 함
   ⑧  REPORTED   보고한 일정 → 줄 없음, 이미 같음으로 셈
   ⑨  SAMEDAY    같은 날 같은 제목의 태그 없는 구글 일정(새 uid) + 사본 → 줄 없음
   ⑩  MIXED      같은 날 같은 제목 두 현장: 지운 일정 + 앱에서 만든 일정(사본 둘) → 지운 일정만 gone 줄
   ⑪  MULTIDAY   사흘 공정의 사본 셋(시작일·2일째·3일째) → gone 줄 하나, 새 일정 줄 없음
   ⑫  READ       hjCalApiRead 가 잘린 읽기를 계획에 넘김(more → 줄 없음 / 끝까지 → gone 줄 · 미리보기에 data-cs-gone)
   ⑬  OLDSTART   원본이 읽은 기간보다 앞에서 시작하는 여러 날 일정으로 바뀜(같은 uid) → 줄 없음
   ⑭  NOCOPY     원본 없음 + 사본도 없음 → 예전 그대로 '구글 캘린더에 없음' 줄(gone 아님)
   ⑮  RECUR      반복 회차(icsRecur) → 줄 없음
   ⑯  COVERED    같은 제목의 여러 날 구글 일정(새 uid)이 그 날을 덮음 + 사본 → gone 줄 없음
   ⑰  COPYTIME   구글에서 사본의 시각을 고침 → 예전처럼 시간 다름 줄(체크됨) + gone 줄(더하기만)
   HJ_V647_MUTATION 마다 실패해야 하는 검사: no-fromgcal ⑤ · no-more ⑥⑫ · no-api ⑦ · no-reported ⑧ · no-real-check ⑨ · start-day-only ⑯ · no-row ① ·
   checked ① · alluids-only ⑬ · no-copy-needed ⑭ · no-recur ⑮ · no-more-pass ⑫. HJ_V647_BASELINE=<v646 커밋> 은 ① 에서 실패해야 한다.
   앱 스크립트가 VM 에 안 올라가면 ctx 에 그 이름을 더하라 — 검사를 끄지 마라. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
let html = process.env.HJ_V647_BASELINE
  ? execFileSync('git', ['show', process.env.HJ_V647_BASELINE + ':index.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  : fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const MUT = {
  'no-fromgcal': ['||hjSchReported(a.s)||!hjSchFromGcal(a.s))return;', '||hjSchReported(a.s))return;'],
  'no-more': ['goneRead=stats.api>0&&!(events&&events.more);', 'goneRead=stats.api>0;'],
  'no-api': ['goneRead=stats.api>0&&!(events&&events.more);', 'goneRead=!(events&&events.more);'],
  'no-reported': ['seenUid.has(a.uid)||hjSchReported(a.s)||', 'seenUid.has(a.uid)||'],
  'no-real-check': ["    if(gs.some(g=>(g._copyOf.has(a)||(g.key===a.key&&g.date<=a.s.date&&a.s.date<=(g._base.to||g.date)))&&g.list.some(x=>!String(x.appId||''))))return;\n", ''],
  'start-day-only': ['(g.key===a.key&&g.date<=a.s.date&&a.s.date<=(g._base.to||g.date))', '(g.key===a.key&&g.date===a.s.date)'],
  'checked': ["rows.push({status:'apponly',check:false,gone:true,", "rows.push({status:'apponly',check:true,gone:true,"],
  'alluids-only': ['!a.uid||seenUid.has(a.uid)||', '!a.uid||allUids.has(a.uid)||'],
  'no-copy-needed': ['    if(!gs.some(g=>g.date===a.s.date&&g._copyOf.has(a)))return;\n', ''],
  'no-recur': ['if(a.recur||!a.uid||seenUid', 'if(!a.uid||seenUid'],
  'no-row': ["  gone.forEach(a=>{stats.gone++;rows.push(", "  gone.forEach(a=>{stats.gone++;[].push("],
  'no-more-pass': ['      evs.more=!!got.more;', '      evs.more=false;']
};
if (process.env.HJ_V647_MUTATION) {
  const m = MUT[process.env.HJ_V647_MUTATION]; assert.ok(m, 'unknown mutation ' + process.env.HJ_V647_MUTATION);
  assert.equal(html.split(m[0]).length, 2, 'mutation anchor'); html = html.replace(m[0], () => m[1]);
}
const FIXED = Date.parse('2026-11-05T10:00:00+09:00');
class FixedDate extends Date {
  constructor(...a) { if (a.length) super(...a); else super(FIXED); }
  static now() { return FIXED; }
}
function any(name) {
  const fn = function () {};
  return new Proxy(fn, {
    get(t, k) { if (k === Symbol.iterator) return function* () {}; if (k === Symbol.toPrimitive) return () => ''; if (k === 'then') return undefined; if (k === 'length') return 0; return any(name + '.' + String(k)); },
    set() { return true; }, apply() { return any(name + '()'); }, construct() { return any('new ' + name); }, has() { return true; }
  });
}
const store = new Map();
let dom = null;   // ⑫ 구글에서 바로 읽기 창의 요소 대역(id → 요소). null 이면 예전처럼 아무 요소나
function loadApp() {
  const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g; let m, code = '';
  while ((m = re.exec(html))) if (m[1].length > code.length) code = m[1];
  assert.ok(code.length > 1e6, '앱 스크립트를 찾음');
  const noop = () => {};
  const baseDoc = any('document');
  const doc = new Proxy({}, {
    get(t, k) {
      if (k === 'getElementById') return (id) => (dom && Object.prototype.hasOwnProperty.call(dom, id)) ? dom[id] : baseDoc.getElementById(id);
      return baseDoc[k];
    },
    set() { return true; }, has() { return true; }
  });
  const ctx = {
    Date: FixedDate,
    console: { log: noop, info: noop, warn: noop, error: noop, debug: noop }, setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop,
    requestAnimationFrame: () => 0, queueMicrotask, Promise, Intl, URL, URLSearchParams, TextEncoder, TextDecoder, crypto: globalThis.crypto, performance, structuredClone,
    document: doc, navigator: any('navigator'), history: any('history'), indexedDB: any('indexedDB'), caches: any('caches'), visualViewport: any('vv'),
    Notification: any('Notification'), speechSynthesis: any('ss'), getSelection: () => any('sel'), getComputedStyle: () => any('cs'),
    location: { href: 'http://127.0.0.1/index.html', search: '', hash: '', pathname: '/index.html', origin: 'http://127.0.0.1', protocol: 'http:', hostname: '127.0.0.1', reload: noop, replace: noop },
    localStorage: { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k), key: () => null, length: 0 },
    sessionStorage: { getItem: () => null, setItem: noop, removeItem: noop }, matchMedia: () => ({ matches: false, addEventListener: noop, addListener: noop }),
    fetch: () => new Promise(noop), addEventListener: noop, removeEventListener: noop, screen: { width: 1280, height: 800 }, innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1,
    alert: noop, confirm: () => false, prompt: () => null, scrollTo: noop, scrollBy: noop, open: () => null, print: noop,
    Blob: globalThis.Blob || function () {}, File: globalThis.File || function () {}, Response: globalThis.Response, Headers: globalThis.Headers, Request: globalThis.Request,
    AbortController: globalThis.AbortController, atob: globalThis.atob, btoa: globalThis.btoa, Event: function () {}, CustomEvent: function () {},
    HTMLElement: function () {}, Element: function () {}, Node: function () {}
  };
  for (const k of ['BroadcastChannel', 'MutationObserver', 'ResizeObserver', 'IntersectionObserver', 'Image', 'Worker', 'FileReader', 'DOMParser', 'XMLSerializer', 'FormData'])
    ctx[k] = function () { return any(k); };
  ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  try { vm.runInContext(code, ctx, { filename: 'index.html#app-script' }); }
  catch (e) { throw new Error('앱 스크립트를 VM 에 올리지 못함 — 새 브라우저 API 면 이 검사의 ctx 에 더하라: ' + (e && e.message)); }
  return ctx;
}
const ctx = loadApp();
const run = (src) => { const v = vm.runInContext('(()=>{' + src + '})()', ctx); return v === undefined ? null : JSON.parse(JSON.stringify(v)); };
const runA = async (src) => { const v = await vm.runInContext('(async()=>{' + src + '})()', ctx); return v === undefined ? null : JSON.parse(JSON.stringify(v)); };
ctx.toast = () => {}; ctx.render = () => {}; ctx.markDirty = () => {};
ctx.hjSnapshot = async () => true;


const U = 'tile-orig@google.com';
const FROM_G = '구글 캘린더에서 가져옴 (@ 제미나이 입력)';
// t1 = 구글에서 가져온 11/10 타일(가상현장A) · t9 = 구글 원본이 그대로 있는 11/20 도배(읽은 기간의 끝을 잡아 준다)
function seed(t1, more) {
  const base = { id: 't1', date: '2026-11-10', time: '', hours: 8, title: '타일 시공', project: '가상현장A', memo: FROM_G, crew: '', icsUid: U, icsBy: 'gemini' };
  const list = [Object.assign(base, t1 || {})].concat(more || [],
    [{ id: 't9', date: '2026-11-20', time: '', hours: 8, title: '거실 도배', project: '가상현장A', memo: FROM_G, crew: '', icsUid: 'dobae@google.com' }]);
  vm.runInContext(`{state._demo=false;state.asLog=[];__tabStale=false;
    state.projects=['가상현장A','가상현장B'].map(n=>({name:n,stage:2,received:0,phases:[],cost:{material:0,labor:0,outsource:0},customer:{name:'',phone:'',addr:''},geo:null}));
    state.schedule=${JSON.stringify(list)};}`, ctx);
}
const next = d => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + 1); return t.toISOString().slice(0, 10); };
// 태그 없는 구글 일정(사람·제미나이가 넣은 것) — endExcl = 종일 여러 날의 끝난 다음 날
const real = (uid, date, title, endExcl) => ({ id: uid.split('@')[0], iCalUID: uid, status: 'confirmed', summary: title, start: { date }, end: { date: endExcl || next(date) } });
// 파수꾼이 올린 사본 — 제목 머리 '[현장]', 설명 끝줄, 태그 hjKey(이어지는 날은 'id-dN')
const copy = (key, date, title) => ({ id: 'c' + key, iCalUID: 'c' + key + '@google.com', status: 'confirmed', summary: title, start: { date }, end: { date: next(date) },
  description: '현장: 가상현장A\n— 만물인테리어 현장 앱 일정(자동). 앱에서 고치거나 지우면 한 시간 안에 여기도 바뀝니다.', extendedProperties: { private: { hjKey: key } } });
const DOBAE = real('dobae@google.com', '2026-11-20', '@거실 도배');
const COPY1 = copy('t1', '2026-11-10', '[가상현장A] 타일 시공');
const plan = (items, o) => run(`const evs=hjCalApiEvents(${JSON.stringify(items)});${o && o.more ? 'evs.more=true;' : ''}${o && o.noApi ? 'evs.api=0;' : ''}
  const p=hjCalSyncPlan(evs);window.__p=p;
  return {stats:p.stats,rows:p.rows.map(r=>({status:r.status,check:r.check,date:r.date,gone:!!r.gone,app:r.app?r.app.id:null,from:r.app?r.app.date:'',text:hjCalSyncRowText(r)}))};`);
const GONE_TXT = '구글에서 지운 일정 같아요';

let passed = 0;
async function test(name, fn) { await fn(); passed++; console.log('PASS calgone-v647 ' + name); }

(async () => {
  await test('① GONE 원본이 지워지고 사본만 남으면 gone 줄(체크 해제) · 체크해 반영하면 앱에서 지움', async () => {
    seed();
    const p = plan([COPY1, DOBAE]);
    assert.equal(p.rows.length, 1, JSON.stringify(p.rows));
    const r = p.rows[0];
    assert.deepEqual({ status: r.status, gone: r.gone, check: r.check, app: r.app, date: r.date }, { status: 'apponly', gone: true, check: false, app: 't1', date: '2026-11-10' });
    assert.ok(r.text.includes(GONE_TXT) && r.text.includes('체크'), r.text);
    assert.equal(p.stats.gone, 1); assert.equal(p.stats.same, 2, '짝 짓기는 예전 그대로(사본과 이미 같음) — 줄만 더한다');
    // 체크하지 않으면 반영할 것이 없다(앱 일정 그대로)
    await assert.rejects(runA(`return await hjCalSyncApply(window.__p,[]);`), /체크/);
    assert.deepEqual(run(`return state.schedule.map(s=>s.id);`), ['t1', 't9']);
    const res = await runA(`return await hjCalSyncApply(window.__p,[{i:0}]);`);
    assert.equal(res.removed, 1);
    assert.deepEqual(run(`return state.schedule.map(s=>s.id);`), ['t9']);
  });

  await test('② ALIVE 원본이 구글에 있으면(남은 사본이 있어도) 줄 없음', async () => {
    seed();
    const p = plan([real(U, '2026-11-10', '@타일 시공'), COPY1, DOBAE]);
    assert.equal(p.rows.length, 0, JSON.stringify(p.rows)); assert.equal(p.stats.gone, 0); assert.equal(p.stats.same, 2);
  });

  await test('③ MOVED 원본이 다른 날로 옮겨졌으면(같은 uid) 날짜 옮김 줄', async () => {
    seed();
    const p = plan([real(U, '2026-11-12', '@타일 시공'), COPY1, DOBAE]);
    assert.deepEqual(p.rows.filter(r => r.app === 't1').map(r => [r.status, r.from, r.date, r.gone]), [['move', '2026-11-10', '2026-11-12', false]], JSON.stringify(p.rows));
    assert.equal(p.stats.gone, 0);
  });

  await test('④ RECREATED 지우고 이틀 뒤 같은 제목으로 다시 만들었으면 예전처럼 새 일정 줄 + gone 줄', async () => {
    seed();
    const p = plan([real('tile-new@google.com', '2026-11-12', '@타일 시공'), COPY1, DOBAE]);
    assert.deepEqual(p.rows.map(r => [r.status, r.app, r.date, r.check, r.gone]), [['new', null, '2026-11-12', true, false], ['apponly', 't1', '2026-11-10', false, true]], JSON.stringify(p.rows));
  });

  await test('⑤ FILE 📥 캘린더 파일로 넣은 일정은 사본만 있는 게 정상 — 줄 없음', async () => {
    seed({ memo: '장소: 가상로 1', icsBy: undefined });
    const p = plan([COPY1, DOBAE]);
    assert.equal(p.rows.length, 0, JSON.stringify(p.rows)); assert.equal(p.stats.same, 2);
  });

  await test('⑥ TRUNCATED 잘린 읽기에서는 판단하지 않는다', async () => {
    seed();
    const p = plan([COPY1, DOBAE], { more: true });
    assert.equal(p.rows.length, 0, JSON.stringify(p.rows)); assert.equal(p.stats.gone, 0);
  });

  await test('⑦ NOT-API 구글에서 바로 읽은 목록이 아니면 판단하지 않는다', async () => {
    seed();
    const p = plan([COPY1, DOBAE], { noApi: true });
    assert.equal(p.rows.length, 0, JSON.stringify(p.rows));
  });

  await test('⑧ REPORTED 보고한 일정은 그대로(이미 같음)', async () => {
    seed({ report: { progress: '완료', done: '타일 끝' } });
    const p = plan([COPY1, DOBAE]);
    assert.equal(p.rows.length, 0, JSON.stringify(p.rows)); assert.equal(p.stats.gone, 0);
  });

  await test('⑨ SAMEDAY 같은 날 같은 제목의 태그 없는 구글 일정이 있으면 줄 없음', async () => {
    seed();
    const p = plan([real('tile-new@google.com', '2026-11-10', '@타일 시공'), COPY1, DOBAE]);
    assert.equal(p.rows.length, 0, JSON.stringify(p.rows)); assert.equal(p.stats.gone, 0);
  });

  await test('⑩ MIXED 같은 날 같은 제목 두 현장 — 지운 일정만 gone 줄, 앱에서 만든 일정은 이미 같음', async () => {
    seed(null, [{ id: 't2', date: '2026-11-10', time: '', hours: 8, title: '타일 시공', project: '가상현장B', memo: '', crew: '' }]);
    const p = plan([COPY1, copy('t2', '2026-11-10', '[가상현장B] 타일 시공'), DOBAE]);
    assert.deepEqual(p.rows.map(r => [r.status, r.app, r.gone]), [['apponly', 't1', true]], JSON.stringify(p.rows));
    assert.ok(p.rows[0].text.includes('가상현장A'), '어느 현장 일정인지 줄에 적힘: ' + p.rows[0].text);
  });

  await test('⑪ MULTIDAY 사흘 공정의 사본 셋 — gone 줄 하나, 새 일정 줄 없음', async () => {
    seed({ memo: '2026-11-10~2026-11-12 (3일)\n' + FROM_G });
    const p = plan([copy('t1', '2026-11-10', '[가상현장A] 타일 시공 (3일 · ~11/12(목))'), copy('t1-d2', '2026-11-11', '[가상현장A] 타일 시공 (2/3일째)'),
      copy('t1-d3', '2026-11-12', '[가상현장A] 타일 시공 (3/3일째)'), DOBAE]);
    assert.deepEqual(p.rows.map(r => [r.status, r.app, r.gone, r.check]), [['apponly', 't1', true, false]], JSON.stringify(p.rows));
  });

  await test('⑫ READ 구글에서 바로 읽기가 잘린 읽기를 계획에 넘긴다 · 미리보기에 표시', async () => {
    const el = () => ({ disabled: false, textContent: '', dataset: {}, style: {}, innerHTML: '', querySelectorAll: () => [] });
    const read = async (more) => {
      seed();
      dom = { hjCalSync: el(), csGoogle: el(), csGoogleMsg: el(), csBody: el(), csApply: el() };
      ctx.getCalToken = async () => 'test-token';
      ctx.hjCalApiFetch = async () => ({ items: [COPY1, DOBAE], more });
      try {
        const rows = await runA(`const p=await hjCalApiRead();return p?p.rows.map(r=>({status:r.status,gone:!!r.gone,app:r.app?r.app.id:null})):null;`);
        return { rows, html: dom.csBody.innerHTML };
      } finally { dom = null; }
    };
    const cut = await read(true);
    assert.deepEqual(cut.rows, [], '잘린 읽기 — 줄 없음 ' + JSON.stringify(cut.rows));
    assert.ok(!cut.html.includes('data-cs-gone'), '잘린 읽기 미리보기에는 표시 없음');
    const full = await read(false);
    assert.deepEqual(full.rows, [{ status: 'apponly', gone: true, app: 't1' }], JSON.stringify(full.rows));
    assert.ok(full.html.includes('data-cs-gone>') && full.html.includes('data-cs-gone-hint') && full.html.includes(GONE_TXT), '미리보기 요약·줄·도움말');
    assert.ok(!/class="csChk" data-i="0" checked/.test(full.html), 'gone 줄은 체크 해제');
  });

  await test('⑬ OLDSTART 원본이 읽은 기간보다 앞에서 시작하는 여러 날 일정이 됐으면(같은 uid) 줄 없음', async () => {
    seed();
    const p = plan([real(U, '2026-10-27', '@타일 시공', '2026-11-11'), COPY1, DOBAE]);
    assert.equal(p.rows.filter(r => r.gone).length, 0, JSON.stringify(p.rows)); assert.equal(p.stats.gone, 0);
  });

  await test('⑭ NOCOPY 사본도 없으면 예전 그대로 구글 캘린더에 없음 줄', async () => {
    seed();
    const p = plan([real('etc@google.com', '2026-11-06', '@자재 반입'), DOBAE]);
    const r = p.rows.find(x => x.app === 't1');
    assert.ok(r && r.status === 'apponly' && !r.gone && r.text.includes('구글 캘린더에 없음') && !r.text.includes(GONE_TXT), JSON.stringify(p.rows));
    assert.equal(p.stats.gone, 0);
  });

  await test('⑮ RECUR 반복 회차는 판단하지 않는다', async () => {
    seed({ icsRecur: true });
    const p = plan([COPY1, DOBAE]);
    assert.equal(p.rows.length, 0, JSON.stringify(p.rows));
  });

  await test('⑯ COVERED 같은 제목의 여러 날 구글 일정이 그 날을 덮으면 gone 줄 없음', async () => {
    seed();
    const p = plan([real('tile-multi@google.com', '2026-11-09', '@타일 시공', '2026-11-12'), COPY1, DOBAE]);
    assert.equal(p.rows.filter(r => r.gone).length, 0, JSON.stringify(p.rows)); assert.equal(p.stats.gone, 0);
  });

  await test('⑰ COPYTIME 구글에서 사본의 시각을 고쳤으면 예전처럼 시간 다름 줄 + gone 줄', async () => {
    seed();
    const timed = Object.assign({}, COPY1, { start: { dateTime: '2026-11-10T09:00:00+09:00' }, end: { dateTime: '2026-11-10T17:00:00+09:00' } });
    const p = plan([timed, DOBAE]);
    assert.deepEqual(p.rows.map(r => [r.status, r.app, r.check, r.gone]), [['time', 't1', true, false], ['apponly', 't1', false, true]], JSON.stringify(p.rows));
  });

  console.log('calgone-v647 ' + passed + '/17');
})().catch(e => { console.error(e); process.exit(1); });
