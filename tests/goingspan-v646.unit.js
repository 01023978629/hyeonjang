/* v646 🔄 구글 캘린더 맞추기 — 진행 중인 여러 날 공정의 구글 기간 늘림(AGENTS v591 '다음 판 후보' '진행 중 공정의 구글 기간 변경').
   1일째 '진행' 보고가 붙은 11/4~11/6 타일을 비 때문에 구글에서 11/7 까지로 늘리면, 예전에는 보고가 있다고 '이미 같음'으로 숨어 넷째 날이 빠졌다.
   이제 진행 중 보고(hjCalSyncGoing)면 늘린 기간을 '기간 다름'(span) 줄로 낸다. 줄이는 것과 완료 보고한 공정은 예전 그대로(줄 안 냄).
   브라우저 없이 돈다: index.html 앱 스크립트를 VM 에 올려(calsyncas-v644.unit.js 와 같은 틀) 진짜 hjCalSyncParse·hjCalSyncPlan·hjCalSyncApply 를 부른다.
   날짜는 2026-11-05 로 고정한다. 실제 구글·고객 없음, 바깥 요청 없음.
   ① LONGER  진행 중 보고 + 구글이 끝을 11/7 로 → span 줄(체크됨, to 11/7) · 반영하면 메모 기간이 11/4~11/7 (4일) · 보고는 그대로
   ② SHORTER 진행 중 보고 + 구글이 끝을 11/5 로 → 줄 없음(이미 같음)
   ③ DONE    완료 보고 + 구글이 끝을 11/7 로 → 줄 없음
   ④ PLAIN   보고 없음 + 끝 11/7 → 예전처럼 span 줄
   HJ_V646_MUTATION=no-going ①, any-going ② 에서 실패해야 한다. HJ_V646_BASELINE=<v645 커밋> 은 ① 에서 실패해야 한다.
   앱 스크립트가 VM 에 안 올라가면 ctx 에 그 이름을 더하라 — 검사를 끄지 마라. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
let html = process.env.HJ_V646_BASELINE
  ? execFileSync('git', ['show', process.env.HJ_V646_BASELINE + ':index.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  : fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const MUT = {
  'no-going': ['(!hjSchReported(tgt.s)||(hjCalSyncGoing(tgt.s)&&base.to>sp.to))', '!hjSchReported(tgt.s)'],
  'any-going': ['(!hjSchReported(tgt.s)||(hjCalSyncGoing(tgt.s)&&base.to>sp.to))', '(!hjSchReported(tgt.s)||hjCalSyncGoing(tgt.s))']
};
if (process.env.HJ_V646_MUTATION) {
  const m = MUT[process.env.HJ_V646_MUTATION]; assert.ok(m, 'unknown mutation ' + process.env.HJ_V646_MUTATION);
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
let painted = [], paintTarget = false;
function loadApp() {
  const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g; let m, code = '';
  while ((m = re.exec(html))) if (m[1].length > code.length) code = m[1];
  assert.ok(code.length > 1e6, '앱 스크립트를 찾음');
  const noop = () => {};
  const baseDoc = any('document');
  const doc = new Proxy({}, {
    get(t, k) {
      if (k === 'querySelector') return (sel) => (paintTarget && sel === '#view [data-docsum]') ? { set outerHTML(v) { painted.push(v); } } : baseDoc.querySelector(sel);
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

function seed(report) {
  vm.runInContext(`{state._demo=false;state.asLog=[];__tabStale=false;
    state.projects=[{name:'가상현장A',stage:2,received:0,phases:[],cost:{material:0,labor:0,outsource:0},customer:{name:'',phone:'',addr:''},geo:null}];
    state.schedule=[{id:'t1',date:'2026-11-04',time:'',hours:8,title:'타일 시공',project:'가상현장A',
      memo:'2026-11-04~2026-11-06 (3일)\\n구글 캘린더에서 가져옴',crew:'',icsUid:'tile-uid@test',report:${JSON.stringify(report || null)}}];}`, ctx);
}
const ics = (endExcl) => ['BEGIN:VCALENDAR', 'BEGIN:VEVENT', 'UID:tile-uid@test', 'DTSTART;VALUE=DATE:20261104', 'DTEND;VALUE=DATE:' + endExcl,
  'SUMMARY:타일 시공', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
const plan = (text) => run(`const p=hjCalSyncPlan(hjCalSyncParse(${JSON.stringify(text)}),{from:'2026-10-01'});window.__p=p;
  return p.rows.map(r=>({status:r.status,check:r.check,date:r.date,to:r.to||'',span:!!r.span,shorter:!!r.shorter,app:r.app?r.app.id:null}));`);
const GOING = { progress: '진행', done: '1일째 바닥 타일' };

let passed = 0;
async function test(name, fn) { await fn(); passed++; console.log('PASS goingspan-v646 ' + name); }

(async () => {
  await test('① LONGER 진행 중 공정을 구글에서 늘리면 기간 다름 줄 · 반영하면 4일', async () => {
    seed(GOING);
    const rows = plan(ics('20261108'));
    const r = rows.find(x => x.status === 'span');
    assert.ok(r, '기간 다름 줄이 있어야 함 ' + JSON.stringify(rows));
    assert.equal(r.app, 't1'); assert.equal(r.to, '2026-11-07'); assert.equal(r.check, true); assert.equal(r.shorter, false);
    const i = rows.indexOf(r);
    await runA(`await hjCalSyncApply(window.__p,[{i:${i}}]);`);
    const s = run(`return state.schedule.find(x=>x.id==='t1');`);
    assert.match(s.memo, /^2026-11-04~2026-11-07 \(4일\)/, s.memo);
    assert.deepEqual(s.report, GOING, '보고는 그대로');
    assert.equal(run(`return state.schedule.length;`), 1, '새 일정 없음');
  });

  await test('② SHORTER 진행 중 공정을 구글에서 줄이면 줄 없음', async () => {
    seed(GOING);
    const rows = plan(ics('20261106'));
    assert.equal(rows.filter(x => x.status === 'span' || x.status === 'new').length, 0, JSON.stringify(rows));
  });

  await test('③ DONE 완료 보고한 공정은 늘려도 줄 없음', async () => {
    seed({ progress: '완료', done: '타일 끝' });
    const rows = plan(ics('20261108'));
    assert.equal(rows.filter(x => x.status === 'span').length, 0, JSON.stringify(rows));
  });

  await test('④ PLAIN 보고 없는 공정은 예전처럼 기간 다름 줄', async () => {
    seed(null);
    const rows = plan(ics('20261108'));
    const r = rows.find(x => x.status === 'span');
    assert.ok(r && r.to === '2026-11-07', JSON.stringify(rows));
  });

  console.log('goingspan-v646 ' + passed + '/4');
})().catch(e => { console.error(e); process.exit(1); });
