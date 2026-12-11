/* v643 작업일지를 붙일 일정(hjWorkLogTarget) — 여러 날 공정 2일째 저녁 🎙 음성 일지·첫 화면 [기록]·AI add_work_log 가 새 '작업일지' 일정을 만들지 않고
   그 공정 보고에 덧붙게. 브라우저 없이 돈다(schcont-v642.unit.js 와 같은 VM 틀, 진짜 함수). 실제 저장은 tests/worklogcont-v643.e2e.js 가 본다.
   ① SAME    그날 시작하는 일정이 있으면 그것(예전 그대로, cont 없음) · 💰 일정은 고르지 않음
   ② CONT    그날 시작하는 일정이 없고 이어지는 여러 날 공정이 하나면 그것 + cont(몇째 날)
   ③ NONE    이어지는 공정이 둘이면·완료 보고된 공정이면·기간 밖·일요일이면 고르지 않음(→ 예전처럼 새 '작업일지')
   HJ_V643_MUTATION=no-cont 는 ②에서, pick-first 는 ③에서 실패해야 한다. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ROOT = path.resolve(__dirname, '..');
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const MUT = {
  'no-cont': ["  return cont.length===1?cont[0]:{sch:null,cont:null};\n}\nasync function workLogSave", "  return {sch:null,cont:null};\n}\nasync function workLogSave"],
  'pick-first': ["  return cont.length===1?cont[0]:{sch:null,cont:null};\n}\nasync function workLogSave", "  return cont.length?cont[0]:{sch:null,cont:null};\n}\nasync function workLogSave"]
};
if (process.env.HJ_V643_MUTATION) {
  const m = MUT[process.env.HJ_V643_MUTATION]; assert.ok(m, 'unknown mutation ' + process.env.HJ_V643_MUTATION);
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

const S = (id, date, title, x) => Object.assign({ id, project: '가현장', date, time: '09:00', title }, x || {});
const TILE = S('T', '2026-11-04', '타일 (3일차 시작)', { memo: '2026-11-04~2026-11-06 (3일)', report: { progress: '진행', done: '1일째' } });
function pick(list, project, date) {
  vm.runInContext('state.schedule=' + JSON.stringify(list) + ';', ctx);
  return run('const r=hjWorkLogTarget(' + JSON.stringify(project) + ',' + JSON.stringify(date) + ');return {id:r.sch?r.sch.id:null,c:r.cont?r.cont.day+"/"+r.cont.days:null};');
}
let passed = 0;
function test(name, fn) { fn(); passed++; console.log('PASS worklogcont-v643 ' + name); }

test('① SAME 그날 시작하는 일정이 먼저', () => {
  assert.deepEqual(pick([TILE, S('D', '2026-11-05', '줄눈')], '가현장', '2026-11-05'), { id: 'D', c: null }, '그날 일정');
  assert.deepEqual(pick([S('M', '2026-11-05', '💰 중도금'), S('D', '2026-11-05', '줄눈')], '가현장', '2026-11-05'), { id: 'D', c: null }, '💰 는 건너뜀');
});

test('② CONT 이어지는 공정 하나면 그것', () => {
  assert.deepEqual(pick([TILE], '가현장', '2026-11-05'), { id: 'T', c: '2/3' }, '2일째');
  assert.deepEqual(pick([TILE], '가현장', '2026-11-06'), { id: 'T', c: '3/3' }, '3일째');
  assert.deepEqual(pick([TILE, S('X', '2026-11-04', '도배 (3일차 시작)', { project: '나현장', memo: '2026-11-04~2026-11-06 (3일)' })], '가현장', '2026-11-05'), { id: 'T', c: '2/3' }, '다른 현장 공정은 세지 않음');
});

test('③ NONE 고르지 않는 경우', () => {
  const two = [TILE, S('P', '2026-11-04', '전기 (2일차 시작)', { memo: '2026-11-04~2026-11-05 (2일)' })];
  assert.deepEqual(pick(two, '가현장', '2026-11-05'), { id: null, c: null }, '이어지는 공정 둘 — 고르지 않음');
  assert.deepEqual(pick([Object.assign({}, TILE, { report: { progress: '완료', done: '끝' } })], '가현장', '2026-11-05'), { id: null, c: null }, '완료 보고된 공정');
  assert.deepEqual(pick([TILE], '가현장', '2026-11-07'), { id: null, c: null }, '기간 밖');
  assert.deepEqual(pick([S('L', '2026-11-07', '마루 (3일차 시작)', { memo: '2026-11-07~2026-11-10 (3일)' })], '가현장', '2026-11-08'), { id: null, c: null }, '일요일은 이어지는 날이 아님');
});

console.log('worklogcont-v643 ' + passed + ' passed');
