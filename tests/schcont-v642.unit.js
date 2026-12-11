/* v642 여러 날 공정의 '끝' — 고객 일정 안내·현장 '🗓 이 현장 일정'·자재 공정 고르기·발주 점검·다음 공정 알리기가 🌙 오늘 마감과 같은 규칙(hjSchDoneNow)을 쓴다.
   예전에는 3일 공정의 1일째 저녁 '진행' 보고(🎙 음성 일지·[기록]·📋 일일 작업 보고) 하나로 그 공정이 끝난 것으로 빠져, 고객 글에
   '지금 잡혀 있는 남은 공사 일정이 없습니다'가 나가고 현장 화면 남은 일정이 0건이 됐다.
   브라우저 없이 돈다: index.html 앱 스크립트를 통째로 VM 에 올려(docsum-v639.unit.js 와 같은 틀) 진짜 함수를 합성 일정으로 부른다. 오늘은 2026-11-05(목)로 고정.
   ① RULE     hjSchDoneNow — 하루짜리는 보고 있으면 끝 · 여러 날은 진행 중 보고(진행·진행중·시작·NN%)면 안 끝남 · '완료'·진행률 없는 옛 보고면 끝
   ② CUST     고객 일정 안내 — 2일째인 3일 공정이 남은 일정에 남고, 그것뿐이면 '남은 일정 없음' 글이 나가지 않는다
   ③ MAT      자재 납품 '어느 공정용' 고르기에 진행 중 여러 날 공정이 남는다
   ④ PLAN     발주 점검 — 오늘 시작해 '진행' 보고한 여러 날 공정은 아직 대상 · 하루짜리 보고한 것은 아님
   ⑤ HANDOFF  다음 공정 알리기 — 진행 중인 여러 날 공정을 건너뛰지 않는다
   ⑥ SITE     현장 화면 '🗓 이 현장 일정'에 진행 중 여러 날 공정이 보인다
   HJ_V642_MUTATION=old-rule 은 ①에서, cust-old 는 ②에서, mat-old 는 ③에서, plan-old 는 ④에서, handoff-old 는 ⑤에서, site-old 는 ⑥에서 실패해야 한다.
   HJ_V642_BASELINE=52eaadb(v641) 은 ②에서 실패해야 한다(①은 그 판에 함수가 없어 건너뜀). */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
let html = process.env.HJ_V642_BASELINE
  ? execFileSync('git', ['show', process.env.HJ_V642_BASELINE + ':index.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  : fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const MUT = {
  'old-rule': ['function hjSchDoneNow(s){return hjSchSpan(s).days>1?hjSchContEnded(s):hjSchReported(s);}', 'function hjSchDoneNow(s){return hjSchReported(s);}'],
  'cust-old': ['s.project===projectName&&hjPrepOtherOk(s)&&!hjSchDoneNow(s)&&', 's.project===projectName&&hjPrepOtherOk(s)&&!hjSchReported(s)&&'],
  'mat-old': ['x.project===projectName&&hjMatSchOk(x)&&!hjSchDoneNow(x)&&', 'x.project===projectName&&hjMatSchOk(x)&&!hjSchReported(x)&&'],
  'plan-old': ['&&!x.matNone&&!hjSchDoneNow(x)&&', '&&!x.matNone&&!hjSchReported(x)&&'],
  'handoff-old': ['x.project===s.project&&!x._taxAuto&&!hjSchDoneNow(x)&&', 'x.project===s.project&&!x._taxAuto&&!hjSchReported(x)&&'],
  'site-old': ['s.project===p.name&&!s._taxAuto&&!hjSchDoneNow(s)&&', 's.project===p.name&&!s._taxAuto&&!hjSchReported(s)&&']
};
if (process.env.HJ_V642_MUTATION) {
  const m = MUT[process.env.HJ_V642_MUTATION]; assert.ok(m, 'unknown mutation ' + process.env.HJ_V642_MUTATION);
  assert.equal(html.split(m[0]).length, 2, 'mutation anchor'); html = html.replace(m[0], () => m[1]);
}

function any(name) {
  const fn = function () {};
  return new Proxy(fn, {
    get(t, k) { if (k === Symbol.iterator) return function* () {}; if (k === Symbol.toPrimitive) return () => ''; if (k === 'then') return undefined; if (k === 'length') return 0; return any(name + '.' + String(k)); },
    set() { return true; }, apply() { return any(name + '()'); }, construct() { return any('new ' + name); }, has() { return true; }
  });
}
const store = new Map();
function loadApp() {
  const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g; let m, code = '';
  while ((m = re.exec(html))) if (m[1].length > code.length) code = m[1];
  assert.ok(code.length > 1e6, '앱 스크립트를 찾음');
  const noop = () => {};
  const ctx = {
    console: { log: noop, info: noop, warn: noop, error: noop, debug: noop }, setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop,
    requestAnimationFrame: () => 0, queueMicrotask, Promise, Intl, URL, URLSearchParams, TextEncoder, TextDecoder, crypto: globalThis.crypto, performance, structuredClone,
    document: any('document'), navigator: any('navigator'), history: any('history'), indexedDB: any('indexedDB'), caches: any('caches'), visualViewport: any('vv'),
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
const TODAY = '2026-11-05';   // 목요일
vm.runInContext(`(()=>{const o=localDate;localDate=(d)=>d?o(d):${JSON.stringify(TODAY)};})()`, ctx);

const R = (progress, done) => ({ progress, done });
const SCH = {
  tile:   { id: 'S_TILE', project: '가현장', date: '2026-11-04', title: '타일 (3일차 시작)', memo: '2026-11-04~2026-11-06 (3일)', report: R('진행', '1일째 바닥 붙임') },
  paper:  { id: 'S_PAPER', project: '가현장', date: '2026-11-09', title: '도배' },
  demo:   { id: 'S_DEMO', project: '가현장', date: '2026-11-05', title: '철거', report: R('진행', '오전 철거') },
  bath:   { id: 'S_BATH', project: '가현장', date: '2026-11-04', title: '욕실 방수 (2일차 시작)', memo: '2026-11-04~2026-11-05 (2일)', report: R('완료', '방수 끝') },
  floor:  { id: 'S_FLOOR', project: '가현장', date: '2026-11-05', title: '마루 (3일차 시작)', memo: '2026-11-05~2026-11-07 (3일)', report: R('', '다 했음') },
  money:  { id: 'S_MONEY', project: '가현장', date: '2026-11-10', title: '💰 잔금' },
  done1:  { id: 'S_DONE1', project: '가현장', date: '2026-11-03', title: '설비', report: R('완료', '배관 끝') }
};
function setSched(list) {
  vm.runInContext('state.projects=[{name:"가현장",stage:2,customer:{name:"김고객"}},{name:"나현장",stage:2}];state.schedule=' + JSON.stringify(list) + ';', ctx);
}
const ids = (rows) => (rows || []).map(s => s.id);

let passed = 0;
function test(name, fn) { fn(); passed++; console.log('PASS schcont-v642 ' + name); }

if (!process.env.HJ_V642_BASELINE) test('① RULE 하루짜리·여러 날 끝 규칙', () => {
  const done = (s) => run('return hjSchDoneNow(' + JSON.stringify(s) + ');');
  assert.equal(done(SCH.demo), true, '하루짜리 진행 보고 = 끝(예전 그대로)');
  assert.equal(done(SCH.tile), false, '3일 공정 1일째 진행 보고 = 아직');
  for (const p of ['진행중', '시작', '50%']) assert.equal(done(Object.assign({}, SCH.tile, { report: R(p, 'x') })), false, '진행률 ' + p + ' = 아직');
  assert.equal(done(SCH.bath), true, '여러 날 완료 보고 = 끝');
  assert.equal(done(SCH.floor), true, '여러 날 진행률 없는 옛 보고 = 끝');
  assert.equal(done(SCH.paper), false, '보고 없음 = 아직');
});

test('② CUST 고객 일정 안내에 진행 중 공정이 남는다', () => {
  setSched(Object.values(SCH));
  const rows = run(`return hjCustSchedRows('가현장',${JSON.stringify(TODAY)});`);
  assert.deepEqual(ids(rows), ['S_TILE', 'S_PAPER'], '타일(2일째)·도배만 — 끝난 철거·방수·마루·💰 제외');
  setSched([SCH.tile, SCH.money]);
  const one = run(`const r=hjCustSchedRows('가현장',${JSON.stringify(TODAY)});return {n:r.length,t:hjCustSchedText(state.projects[0],r)};`);
  assert.equal(one.n, 1, '진행 중 타일 하나');
  assert.ok(!one.t.includes('남은 공사 일정이 없습니다'), '"남은 일정 없음" 글이 나가지 않는다');
  assert.ok(one.t.includes('11/4(수)~11/6(금) 타일'), '시작~끝과 작업 이름: ' + one.t);
  setSched([Object.assign({}, SCH.tile, { report: R('완료', '타일 끝') }), SCH.money]);
  assert.deepEqual(ids(run(`return hjCustSchedRows('가현장',${JSON.stringify(TODAY)});`)), [], '완료 보고하면 빠진다');
});

test('③ MAT 자재 공정 고르기', () => {
  setSched(Object.values(SCH));
  assert.deepEqual(ids(run(`return hjMatSchOptions('가현장');`)), ['S_TILE', 'S_PAPER'], '진행 중 타일과 도배');
});

test('④ PLAN 발주 점검', () => {
  const startToday = { id: 'S_PAPER2', project: '가현장', date: TODAY, title: '도배 (3일차 시작)', memo: '2026-11-05~2026-11-07 (3일)', report: R('진행', '1일째') };
  const filmDone = { id: 'S_FILM', project: '가현장', date: '2026-11-06', title: '필름', report: R('진행', '반만') };
  setSched([startToday, filmDone, SCH.paper]);
  assert.deepEqual(ids(run(`return hjMatPlanRows('가현장',7);`)), ['S_PAPER2', 'S_PAPER'], '오늘 시작한 여러 날 도배는 아직 대상 · 보고한 하루짜리 필름은 아님');
});

test('⑤ HANDOFF 다음 공정 알리기', () => {
  setSched(Object.values(SCH));
  const next = run(`return hjHandoffNext(state.schedule.find(x=>x.id==='S_DONE1'));`);
  assert.equal(next && next.id, 'S_TILE', '설비 다음은 진행 중인 타일(건너뛰지 않음)');
});

test('⑥ SITE 현장 화면 이 현장 일정', () => {
  setSched(Object.values(SCH));
  const h = String(run(`state.activeProject='가현장';let out='';try{out=viewProject();}catch(e){out='ERR '+(e&&e.message);}return String(out||document.getElementById&&'');`) || '');
  assert.ok(!h.startsWith('ERR '), '현장 화면을 그림: ' + h.slice(0, 200));
  const m = h.match(/data-pjsched[\s\S]*?남은 일정 (\d+)건/);
  assert.ok(m, '이 현장 일정 칸이 있음');
  assert.equal(Number(m[1]), 3, '타일·도배·💰 잔금(💰 포함 칸) = 3건');
  assert.ok(h.includes('data-pjschrow="S_TILE"'), '진행 중 타일 줄');
  assert.ok(!h.includes('data-pjschrow="S_DEMO"'), '끝난 철거는 없음');
});

console.log('schcont-v642 ' + passed + ' passed');
