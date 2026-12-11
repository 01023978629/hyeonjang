/* v645 📊 공정 진행률(hjPhaseProgress) — 여러 날 공정의 1일째 '진행' 보고가 '완료'로 세지지 않게(AGENTS v591 '다음 판 후보', v642 의 남은 화면).
   고객 페이지 '시공' 단계 메모·진행 보고 문안·브리핑이 쓰는 '공정 n개 중 m개 완료' 줄. 끝은 v642 한 규칙 hjSchDoneNow.
   브라우저 없이 돈다: index.html 앱 스크립트를 VM 에 올려(calsyncas-v644.unit.js 와 같은 틀) 진짜 hjPhaseProgress·hjPhaseProgressLine 을 부른다.
   날짜는 2026-11-05(목) 로 고정한다(VM 의 Date). 실제 고객 없음, 바깥 요청 없음.
   ① MULTI   11/4~11/6 타일, 1일째 '진행' 보고 → 진행 중(완료 아님) · 줄에 '0개 완료 · 진행 중: 타일'
   ② ENDED   같은 공정 '완료' 보고 → 완료 · '50%'·'진행중'·'시작' 은 진행 중
   ③ SINGLE  하루짜리 철거의 '진행' 보고는 예전처럼 완료(v642 규칙 — 하루짜리는 보고 있음 = 끝)
   ④ PAST    끝난 날이 지난 여러 날 공정에 '진행' 보고만 있으면 진행 중(예정으로 떨어지지 않음) · 보고 없는 지난 공정은 예정(날짜로 완료 치지 않음)
   HJ_V645_MUTATION=old-rule ①, no-started ④ 에서 실패해야 한다. HJ_V645_BASELINE=<v644 커밋> 은 ① 에서 실패해야 한다.
   앱 스크립트가 VM 에 안 올라가면 ctx 에 그 이름을 더하라 — 검사를 끄지 마라. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
let html = process.env.HJ_V645_BASELINE
  ? execFileSync('git', ['show', process.env.HJ_V645_BASELINE + ':index.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  : fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const MUT = {
  'old-rule': ['    if(hjSchDoneNow(s))reported.add(n);else if(hjSchReported(s)||', '    if(hjSchReported(s))reported.add(n);else if(hjSchReported(s)||'],
  'no-started': ['else if(hjSchReported(s)||s.date===today||hjSchContOn(s,today))todaySch.add(n);', 'else if(s.date===today||hjSchContOn(s,today))todaySch.add(n);']
};
if (process.env.HJ_V645_MUTATION) {
  const m = MUT[process.env.HJ_V645_MUTATION]; assert.ok(m, 'unknown mutation ' + process.env.HJ_V645_MUTATION);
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

// 현장 하나, 공정 셋. sch 는 그 현장 일정(제목이 공정 이름으로 시작하는 🗓 공정표 꼴).
function prog(sch) {
  return run(`state._demo=false;state.files=[];
    state.projects=[{name:'가상현장A',stage:2,phases:['철거','타일','도배'],customer:{name:'',phone:'',addr:''}}];
    state.schedule=${JSON.stringify(sch)};
    const p=state.projects[0],pr=hjPhaseProgress(p);
    return {done:pr.done,doing:pr.doing,todo:pr.todo,pct:pr.pct,line:hjPhaseProgressLine(pr)};`);
}
const TILE = (report, date, memo) => ({ id: 't1', date: date || '2026-11-04', time: '09:00', hours: 8, title: '타일',
  project: '가상현장A', memo: memo || '2026-11-04~2026-11-06 (3일)', crew: '', report });
const DEMO = (report) => ({ id: 'd1', date: '2026-11-02', time: '09:00', hours: 8, title: '철거', project: '가상현장A', memo: '', crew: '', report });

let passed = 0;
function test(name, fn) { fn(); passed++; console.log('PASS phaseprog-v645 ' + name); }

test('① MULTI 3일 공정 1일째 진행 보고는 진행 중', () => {
  const r = prog([TILE({ progress: '진행', done: '1일째 바닥 타일' })]);
  assert.deepEqual(r.done, [], '완료로 세지 않음 ' + JSON.stringify(r));
  assert.deepEqual(r.doing, ['타일']);
  assert.equal(r.pct, 0);
  assert.match(r.line, /^공정 3개 중 0개 완료 · 진행 중: 타일 · 다음: 철거$/);
});

test('② ENDED 완료 보고면 완료, 진행 중 보고(50%·진행중·시작)는 진행 중', () => {
  let r = prog([TILE({ progress: '완료', done: '타일 끝' })]);
  assert.deepEqual(r.done, ['타일']); assert.equal(r.pct, 33);
  for (const g of ['50%', '진행중', '시작']) {
    r = prog([TILE({ progress: g, done: '하는 중' })]);
    assert.deepEqual(r.done, [], g + ' ' + JSON.stringify(r)); assert.deepEqual(r.doing, ['타일'], g);
  }
});

test('③ SINGLE 하루짜리 공정의 진행 보고는 예전처럼 완료', () => {
  const r = prog([DEMO({ progress: '진행', done: '철거 끝냄' })]);
  assert.deepEqual(r.done, ['철거'], JSON.stringify(r));
  assert.match(r.line, /^공정 3개 중 1개 완료 \(철거\)/);
});

test('④ PAST 끝난 날이 지난 여러 날 공정에 진행 보고만 있으면 진행 중 · 보고 없는 지난 공정은 예정', () => {
  let r = prog([TILE({ progress: '진행', done: '1일째' }, '2026-10-26', '2026-10-26~2026-10-28 (3일)')]);
  assert.deepEqual(r.doing, ['타일'], '예정으로 떨어지지 않음 ' + JSON.stringify(r)); assert.deepEqual(r.done, []);
  r = prog([TILE(undefined, '2026-10-26', '2026-10-26~2026-10-28 (3일)')]);
  assert.deepEqual(r.done, []); assert.deepEqual(r.doing, []); assert.ok(r.todo.includes('타일'), '날짜가 지났다고 완료 치지 않음');
});

console.log('phaseprog-v645 ' + passed + '/4');
