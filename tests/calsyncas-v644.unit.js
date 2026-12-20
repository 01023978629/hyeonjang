/* v644 🔄 구글 캘린더 맞추기 — 21일 넘게 떨어진 AS 방문(v594 남은 것 ①).
   맞추기는 앞뒤 21일(HJ_CALSYNC_MOVE) 안의 같은 제목만 날짜 옮김으로 보므로, 제미나이가 구글에서 AS 방문을 한 달 뒤로 옮기면 체크된 '새 일정'으로 들어가
   이어지지 않은 방문 일정이 하나 더 생기고 AS 방문일은 그대로였다. 이제 같은 열쇠·현장의 보고 없는 AS 방문 일정이 있으면 새 일정 줄을 체크 해제로 두고 까닭을 적는다.
   브라우저 없이 돈다: index.html 앱 스크립트를 VM 에 올려(docsum-v639.unit.js 와 같은 틀) 진짜 hjCalSyncParse·hjCalSyncPlan·hjCalSyncRowText 를 부른다.
   날짜는 2026-11-05 로 고정한다(VM 의 Date). 실제 구글·고객 없음, 바깥 요청 없음.
   ① FAR     한 달 뒤로 옮긴 AS 방문 → 새 일정 줄 체크 해제 · 그 AS 방문 일정을 가리킴 · 줄 글에 까닭
   ② NEAR    21일 안이면 예전처럼 날짜 옮김(이 판이 바꾸지 않음)
   ③ PLAIN   AS 와 안 이어진 보통 일정은 멀리 옮겨도 예전처럼 체크된 새 일정
   ④ DONE    완료 보고한 AS 방문(지난 방문)은 가리키지 않는다 — 멀리 떨어진 같은 제목은 재방문일 수 있다
   ⑤ OTHER   다른 현장 표시('[현장]')가 붙은 구글 일정은 이 현장 AS 방문을 가리키지 않는다
   HJ_V644_MUTATION=no-asv ①, no-quiet ①, no-report-guard ④, no-proj-guard ⑤ 에서 실패해야 한다.
   HJ_V644_BASELINE=<v643 커밋> 은 ① 에서 실패해야 한다. 앱 스크립트가 VM 에 안 올라가면 ctx 에 그 이름을 더하라 — 검사를 끄지 마라. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
let html = process.env.HJ_V644_BASELINE
  ? execFileSync('git', ['show', process.env.HJ_V644_BASELINE + ':index.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  : fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const MUT = {
  'no-asv': ["rows.push(newRow(g,base,going?hjCalSyncGoingRef(going.s):asv?hjCalSyncAsRef(asv.s):near?{lagNear:", "rows.push(newRow(g,base,going?hjCalSyncGoingRef(going.s):false?hjCalSyncAsRef(asv.s):near?{lagNear:"],   // v648 lagNear 가 붙어 기준 글을 맞춤
  'no-quiet': ['(extra&&(extra.done||extra.going||extra.asv||extra.lagDel||extra.lagNear))', '(extra&&(extra.done||extra.going||extra.lagDel||extra.lagNear))'],   // v648 lagDel·lagNear 가 붙어 기준 글을 맞춤
  'no-report-guard': ['projOk(g,a.s.project)&&!hjSchReported(a.s)&&hjAsForSched(a.s));', 'projOk(g,a.s.project)&&hjAsForSched(a.s));'],
  'no-proj-guard': ['a.key===g.key&&projOk(g,a.s.project)&&!hjSchReported(a.s)&&hjAsForSched(a.s));', 'a.key===g.key&&!hjSchReported(a.s)&&hjAsForSched(a.s));']
};
if (process.env.HJ_V644_MUTATION) {
  const m = MUT[process.env.HJ_V644_MUTATION]; assert.ok(m, 'unknown mutation ' + process.env.HJ_V644_MUTATION);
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
ctx.toast = () => {};

function seed() {
  vm.runInContext(`{state._demo=false;
    const P=name=>({name,stage:3,received:0,phases:[],cost:{material:0,labor:0,outsource:0},customer:{name:'',phone:'',addr:''},geo:null});
    state.projects=[P('가상현장A'),P('가상현장B')];
    state.asLog=[
      {id:'as1',project:'가상현장A',date:'2026-11-02',text:'욕실 실리콘 들뜸',status:'open',visitAt:'2026-11-06',visitSchedId:'v1'},
      {id:'as2',project:'가상현장B',date:'2026-10-20',text:'현관 문틀 벌어짐',status:'done',visitAt:'2026-10-28',visitSchedId:'v2'}
    ];
    state.schedule=[
      {id:'v1',date:'2026-11-06',time:'10:00',hours:2,title:'🔧 AS 방문: 욕실 실리콘 들뜸',project:'가상현장A',asId:'as1',memo:'',crew:''},
      {id:'v2',date:'2026-10-28',time:'14:00',hours:2,title:'🔧 AS 방문: 현관 문틀 벌어짐',project:'가상현장B',asId:'as2',memo:'',crew:'',report:{progress:'완료',done:'문틀 보강'}},
      {id:'t1',date:'2026-11-09',time:'09:00',hours:8,title:'타일 시공',project:'가상현장A',memo:'',crew:''}
    ];}`, ctx);
}
const line = (time, title, d) => time + ', @' + title + ', 홍길동, 위치 없음, ' + d;
const plan = (text) => run(`const p=hjCalSyncPlan(hjCalSyncParse(${JSON.stringify(text)}),{from:'2026-10-01'});
  return p.rows.map(r=>({status:r.status,check:r.check,date:r.date,title:r.title,asv:r.asv||null,app:r.app?r.app.id:null,text:hjCalSyncRowText(r)}));`);
const SCH = () => run('return state.schedule.map(s=>s.id+":"+s.date).join(",");');

let passed = 0;
function test(name, fn) { fn(); passed++; console.log('PASS calsyncas-v644 ' + name); }

test('① FAR 한 달 뒤로 옮긴 AS 방문은 체크 해제된 새 일정 + 까닭', () => {
  seed();
  const before = SCH();
  const rows = plan(line('오전 10시~오후 12시', 'AS 방문: 욕실 실리콘 들뜸', '2026년 12월 10일'));
  const r = rows.find(x => x.date === '2026-12-10');
  assert.ok(r, '구글 12/10 줄이 있음 ' + JSON.stringify(rows));
  assert.equal(r.status, 'new', '날짜 옮김이 아니라 새 일정 줄(21일 넘음)');
  assert.ok(r.asv && r.asv.id === 'v1', '그 AS 방문 일정을 가리킴 ' + JSON.stringify(r));
  assert.equal(r.check, false, '체크 해제 — 이어지지 않은 방문 일정이 또 생기지 않게');
  assert.match(r.text, /AS 방문 ‘🔧 AS 방문: 욕실 실리콘 들뜸’\(11\/6\(금\)\)을 구글에서 옮긴 것일 수 있어 체크 해제/);
  assert.match(r.text, /AS 방문일도 따라감/);
  assert.equal(SCH(), before, '미리보기는 일정을 바꾸지 않음');
});

test('② NEAR 21일 안이면 예전처럼 날짜 옮김', () => {
  seed();
  const rows = plan(line('오전 10시~오후 12시', 'AS 방문: 욕실 실리콘 들뜸', '2026년 11월 20일'));
  const r = rows.find(x => x.date === '2026-11-20');
  assert.ok(r, JSON.stringify(rows));
  assert.equal(r.status, 'move'); assert.equal(r.app, 'v1'); assert.equal(r.check, true); assert.equal(r.asv, null);
});

test('③ PLAIN AS 와 안 이어진 보통 일정은 멀리 옮겨도 체크된 새 일정', () => {
  seed();
  const rows = plan(line('오전 9시~오후 5시', '타일 시공', '2026년 12월 14일'));
  const r = rows.find(x => x.date === '2026-12-14');
  assert.ok(r, JSON.stringify(rows));
  assert.equal(r.status, 'new'); assert.equal(r.check, true); assert.equal(r.asv, null);
  assert.doesNotMatch(r.text, /체크 해제/);
});

test('④ DONE 완료 보고한 AS 방문은 가리키지 않음(재방문일 수 있다)', () => {
  seed();
  const rows = plan(line('오후 2시~오후 4시', 'AS 방문: 현관 문틀 벌어짐', '2026년 12월 3일'));
  const r = rows.find(x => x.date === '2026-12-03');
  assert.ok(r, JSON.stringify(rows));
  assert.equal(r.status, 'new'); assert.equal(r.asv, null); assert.equal(r.check, true);
});

test('⑤ OTHER 다른 현장 표시가 붙은 구글 일정은 이 현장 AS 방문을 가리키지 않음', () => {
  seed();
  const ics = ['BEGIN:VCALENDAR', 'BEGIN:VEVENT', 'UID:far-as@test', 'DTSTART:20261210T100000',
    'SUMMARY:[가상현장B] 🔧 AS 방문: 욕실 실리콘 들뜸', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const rows = plan(ics);
  const r = rows.find(x => x.date === '2026-12-10');
  assert.ok(r, JSON.stringify(rows));
  assert.equal(r.status, 'new'); assert.equal(r.asv, null, '가상현장A 의 AS 방문을 가리키면 안 됨 ' + JSON.stringify(r));
});

console.log('calsyncas-v644 ' + passed + '/5');
