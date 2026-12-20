/* v648 🔄 구글 캘린더 맞추기 — 앱에서 고치거나 지운 직후의 옛 사본(AGENTS v647 '보다가 알게 된 것': 사본은 앱보다 최대 한 시간 늦다).
   파수꾼(apps-script/Watchdog.gs watchCalSync_)은 앱 일정마다 '[현장] 제목' 사본을 올리고 태그 hjKey(앱 일정 id)·hjSig(올린 내용의 지문 watchSig_)를 남긴다.
   앱에서 일정을 지우거나 옮기거나 시각·제목을 고친 직후 구글에서 바로 읽으면, 예전에는 그 옛 사본이 구글 쪽 기록으로 읽혀 체크된 '새 일정'(지운 일정이 되살아남)·
   '날짜 옮김'(옮긴 것을 되돌림)·'시간 다름'이 나왔다. 이제 지문이 그대로인(구글에서 손대지 않은) 사본은 앱 기록대로 둔다 — 구글에서 고친 사본은 예전처럼 구글이 기준.
   브라우저 없이 돈다: index.html 앱 스크립트를 VM 에 올려(calgone-v647.unit.js 와 같은 틀) 진짜 hjCalApiEvents·hjCalSyncPlan·hjCalSyncApply·hjCalSyncRender 를 부른다.
   사본은 Watchdog.gs 의 watchCalItems_·watchSig_ 를 그대로 돌려 만들고 CalendarApp 이 만든 꼴(Calendar API items · 태그는 extendedProperties.private)로 바꾼다 —
   사본 꼴이나 지문 규칙이 바뀌면 ① 이 안다. 날짜는 2026-11-05 로 고정. 실제 구글·고객 없음, 바깥 요청 없음.
   ①  SIG        파수꾼 사본(종일·시각·주소·여러 날 각 날·shared 태그)은 asIs · 구글에서 제목·날짜·시각·끝 시각·설명·위치·종일 기간을 고치거나 태그가 엉뚱하면 asIs 아님
   ②  DELETED    앱에서 지운 일정의 사본 → 체크된 새 일정 없음 · 체크 해제한 lagDel 줄 하나(현장 미리 고름) · 체크해 반영하면 다시 들어감(시각·메모 줄)
   ③  MOVED      앱에서 11/10 → 11/12 로 옮김 → 날짜 옮김 줄 없음 · lag 1 · 앱에만 줄도 없음
   ④  TIME       앱에서 09:00 → 13:00 → 시간 다름 줄 없음 · lag 1
   ⑤  RENAME     앱에서 제목을 고침 → 옛 이름의 새 일정 줄 없음 · lag 1
   ⑥  MULTIDEL   앱에서 지운 사흘 공정의 사본 셋 → lagDel 줄 하나(끝 11/18) · 체크해 반영하면 사흘 기간째로
   ⑦  SHORTEN    앱에서 사흘 → 이틀로 줄임 → 셋째 날 사본이 새 일정 줄로 안 나옴
   ⑧  SAME       아무것도 안 바뀜 → 줄 없음 · lag 0 · 이미 같음 5(이어지는 날 2)
   ⑨  GMOVE      구글에서 사본을 11/12 로 옮김(지문 그대로) → 예전처럼 날짜 옮김 줄(체크됨)
   ⑩  GTIME      구글에서 사본 시각을 14:00 으로 → 예전처럼 시간 다름 줄(체크됨)
   ⑪  GSPAN      구글에서 종일 사본을 사흘로 늘림 → 예전처럼 기간 다름 줄(체크됨)
   ⑫  REALWINS   앱에서 11/14 로 옮겼고 구글에도 11/14 에 태그 없는 같은 제목 일정 → 그 일정과 짝(줄 없음) · 옛 사본은 lag
   ⑬  ICS        같은 MOVED 를 .ics 로 읽으면(태그 없음) 예전 그대로 날짜 옮김 줄 — 한계
   ⑭  RENDER     미리보기 요약 data-cs-lag · 도움말 data-cs-lag-hint · lagDel 줄 체크 해제
   ⑮  SYNTH      파수꾼 'n…' 열쇠(id 없는 앱 일정) 사본은 예전 그대로 짝(지운 일정으로 보지 않음)
   ⑯  NEARSPAN   (검토) 앱에서 11/12 로 옮겼고 구글에 태그 없는 같은 제목 여러 날 일정(11/11~11/14) → 체크 해제한 새 일정 줄(lagNear) · 앱 일정은 그대로
   ⑰  NEARDAY    (검토) 같은데 구글 일정이 11/9 하루 → 체크 해제한 새 일정 줄(lagNear)
   ⑱  TIMEONLY   (검토) 앱에서 시각만 고친 일정 근처의 같은 제목 구글 일정(11/20) → 예전처럼 체크된 새 일정
   ⑲  READD      (검토) lagDel 줄을 체크해 다시 넣고 파수꾼이 새 사본을 올린 뒤 → 줄 없음(v647 '구글에서 지운 일정'이 안 나옴)
   ⑳  TITLES     (검토) '[긴급] 누수 점검'(현장 없음)·현장 이름이 든 제목 · 사흘 공정을 통째로 옮김 → lag 는 앱 일정 하나에 한 번, 안 바뀐 것은 lag 0
   HJ_V648_MUTATION 마다 처음 실패하는 검사: no-asis·allday-any·sig-no-desc ① · lagdel-checked·no-memo-filter ② · lag-in-main ④ · title-key ⑤ · no-fold·no-to ⑥ ·
   lag-per-copy ⑦ · lag-first ⑫ · no-lag-hint ⑭ · no-synth ⑮ · no-near ⑯ · near-any ⑱ · lagdel-uid ⑲. HJ_V648_BASELINE=<v647 커밋> 은 ① 에서 실패해야 한다(asIs 가 없다).
   앱 스크립트가 VM 에 안 올라가면 ctx 에 그 이름을 더하라 — 검사를 끄지 마라. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
let html = process.env.HJ_V648_BASELINE
  ? execFileSync('git', ['show', process.env.HJ_V648_BASELINE + ':index.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  : fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const MUT = {
  'no-asis': ['    asIs:hjCalApiAsIs(ev,s,e)};', '    asIs:false};'],
  'allday-any': ['  else if(!e||e.date!==hjAddDays(s.date,1))return false;\n', ''],
  'sig-no-desc': ["String(ev.description||''),String(ev.location||'')].join", "'',String(ev.location||'')].join"],
  'lag-in-main': ['    if(g._lag&&!g._pair)return;   // v648', '    if(false)return;   // v648'],
  'lag-first': ['    if(g._lag&&!g._pair)return;   // v648', '    if(g._lag&&!g._pair){g.list.forEach(x=>{const a=copyOf(x.appId);if(a)a.used=true;});return;}   // v648'],
  'lagdel-checked': ['extra.asv||extra.lagDel||extra.lagNear)', 'extra.asv||extra.lagNear)'],
  'no-fold': ['        if(all[0]!==x)return;   // 앱에서 지운', '        if(false)return;   // 앱에서 지운'],
  'no-to': ["to:last>x.date?last:''", "to:''"],
  'no-memo-filter': ["memo:mm?mm[1].trim():''", "memo:String(x.memo||'')"],
  'no-synth': ['&&!copySynth(x.appId));', ');'],
  'no-near': ['const near=going||asv?null:[...held]', 'const near=true?null:[...held]'],
  'near-any': ['if(a&&(df.day||g.key!==a.key))held.add(a);', 'if(a)held.add(a);'],
  'lagdel-uid': ["uid:'',dupN:1,marks:[x.mark]", "uid:x.uid||'',dupN:1,marks:[x.mark]"],
  'lag-per-copy': ['lagIds.add(copyBase(x.appId));', 'lagIds.add(String(x.appId));'],
  'title-key': ["title:String(x.raw||'')!==hjWatchCopyTitle(a.s,x.date)", "title:(!!x.tag&&x.tag!==String(a.s.project||''))"],
  'no-lag-hint': ["(st.lag||plan.rows.some(r=>r.lagDel)?'<p class=\"hint\" data-cs-lag-hint", "(false?'<p class=\"hint\" data-cs-lag-hint"]
};
if (process.env.HJ_V648_MUTATION) {
  const m = MUT[process.env.HJ_V648_MUTATION]; assert.ok(m, 'unknown mutation ' + process.env.HJ_V648_MUTATION);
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

// 파수꾼 — Watchdog.gs 를 그대로 올린다(사본 꼴·지문은 여기서만 나온다)
const wd = { Logger: { log() {} }, console }; vm.createContext(wd);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'apps-script', 'Watchdog.gs'), 'utf8'), wd);
const PROJECTS = [{ name: '가상현장A', addr: '가상시 가상로 1' }, { name: '가상현장B', addr: '' }];
// 파수꾼이 한 시간 전에 본 앱 일정(BEFORE). t1 종일 · t2 시각+주소 · t3 사흘 공정(11/16 월 ~ 11/18 수)
const BEFORE = [
  { id: 't1', date: '2026-11-10', time: '', hours: 8, title: '타일 시공', project: '가상현장A', memo: '현관 쪽부터', crew: '' },
  { id: 't2', date: '2026-11-11', time: '09:00', hours: 3, title: '욕실 방수', project: '가상현장A', memo: '', crew: '' },
  { id: 't3', date: '2026-11-16', time: '', hours: 8, title: '거실 도배', project: '가상현장B', memo: '2026-11-16~2026-11-18 (3일)', crew: '' }
];
const p2 = n => String(n).padStart(2, '0');
const kst = ms => { const k = new Date(ms + 9 * 3600000); return k.getUTCFullYear() + '-' + p2(k.getUTCMonth() + 1) + '-' + p2(k.getUTCDate()) + 'T' + p2(k.getUTCHours()) + ':' + p2(k.getUTCMinutes()) + ':00+09:00'; };
const next = (d, n) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + (n || 1)); return t.toISOString().slice(0, 10); };
// 사본 하나 = CalendarApp 이 만든 일정(watchCalCreate_) + 태그 두 개(setTag → extendedProperties.private)
function copies(schedule) {
  const data = { projects: PROJECTS.map(p => ({ name: p.name, customer: { name: '', phone: '', addr: p.addr } })), schedule };
  const items = JSON.parse(JSON.stringify(wd.watchCalItems_(data, new Date(2026, 10, 5, 12)).items));
  const out = {};
  items.forEach(it => {
    const id = 'c' + it.key.replace(/[^0-9a-z]/gi, '');
    const ev = { id, iCalUID: id + '@google.com', status: 'confirmed', summary: it.title, description: it.desc, extendedProperties: { private: { hjKey: it.key, hjSig: wd.watchSig_(it) } } };
    if (it.loc) ev.location = it.loc;
    if (it.time) { const st = Date.parse(it.date + 'T' + it.time + ':00+09:00'); ev.start = { dateTime: kst(st) }; ev.end = { dateTime: kst(st + it.hours * 3600000) }; }
    else { ev.start = { date: it.date }; ev.end = { date: next(it.date) }; }
    out[it.key] = ev;
  });
  return out;
}
const C = copies(BEFORE);
const ALL = () => Object.values(C).map(e => JSON.parse(JSON.stringify(e)));
const edit = (key, fn) => ALL().map(e => (e.extendedProperties.private.hjKey === key ? (fn(e) || e) : e));
const real = (uid, date, title, endExcl) => ({ id: uid.split('@')[0], iCalUID: uid, status: 'confirmed', summary: title, start: { date }, end: { date: endExcl || next(date) } });
function seed(change) {
  const list = JSON.parse(JSON.stringify(BEFORE));
  const after = change ? change(list) || list : list;
  vm.runInContext(`{state._demo=false;state.asLog=[];__tabStale=false;
    state.projects=${JSON.stringify(PROJECTS)}.map(p=>({name:p.name,stage:2,received:0,phases:[],cost:{material:0,labor:0,outsource:0},customer:{name:'',phone:'',addr:p.addr},geo:null}));
    state.schedule=${JSON.stringify(after)};}`, ctx);
}
const plan = (items) => run(`const evs=hjCalApiEvents(${JSON.stringify(items)});
  const p=hjCalSyncPlan(evs);window.__p=p;
  return {stats:p.stats,rows:p.rows.map(r=>({status:r.status,check:r.check,date:r.date,to:r.to||'',time:r.time||'',title:r.title,project:r.project||'',lagDel:!!r.lagDel,app:r.app?r.app.id:null,text:hjCalSyncRowText(r)}))};`);
const sch = () => run(`return state.schedule.map(s=>({id:s.id,date:s.date,time:s.time||'',title:s.title,project:s.project||'',memo:s.memo||''}));`);
const DEL_TXT = '앱에서 지운 일정의 옛 사본';

let passed = 0;
const ONLY = process.env.HJ_V648_ONLY || '';   // 검사 하나만(기준선·변이 확인용) — 예: HJ_V648_ONLY=③
async function test(name, fn) { if (ONLY && !name.startsWith(ONLY)) return; await fn(); passed++; console.log('PASS copylag-v648 ' + name); }

(async () => {
  await test('① SIG 파수꾼 사본은 asIs · 구글에서 고친 사본·엉뚱한 태그는 asIs 아님', async () => {
    assert.deepEqual(Object.keys(C).sort(), ['t1', 't2', 't3', 't3-d2', 't3-d3'], '사본 다섯(사흘 공정은 날마다)');
    assert.equal(C.t2.location, '가상시 가상로 1', '시각 사본에 현장 주소');
    assert.ok(C['t3-d2'].summary.includes('(2/3일째)') && C.t3.summary.includes('3일'), '여러 날 사본 제목 꼬리 — ' + C.t3.summary);
    const asIs = items => run(`return hjCalApiEvents(${JSON.stringify(items)}).map(e=>e.asIs);`);
    assert.deepEqual(asIs(ALL()), [true, true, true, true, true], '다섯 모두 파수꾼이 올린 그대로');
    const shared = ALL().map(e => Object.assign(e, { extendedProperties: { shared: e.extendedProperties.private } }));
    assert.deepEqual(asIs(shared), [true, true, true, true, true], '태그가 shared 로 와도');
    const one = (fn) => asIs([fn(JSON.parse(JSON.stringify(C.t2)))])[0];
    const oneDay = (fn) => asIs([fn(JSON.parse(JSON.stringify(C.t1)))])[0];
    assert.equal(one(e => Object.assign(e, { summary: e.summary + ' (변경)' })), false, '제목을 고침');
    assert.equal(one(e => Object.assign(e, { start: { dateTime: '2026-11-11T14:00:00+09:00' }, end: { dateTime: '2026-11-11T17:00:00+09:00' } })), false, '시각을 고침');
    assert.equal(one(e => Object.assign(e, { end: { dateTime: '2026-11-11T15:00:00+09:00' } })), false, '끝 시각을 늘림');
    assert.equal(one(e => Object.assign(e, { description: e.description + '\n사다리 챙기기' })), false, '설명을 고침');
    assert.equal(one(e => Object.assign(e, { location: '가상시 다른로 2' })), false, '위치를 고침');
    assert.equal(one(e => { delete e.end; return e; }), false, '끝 시각이 없으면 판단 안 함');
    assert.equal(one(e => { e.extendedProperties.private.hjSig = 'x'; return e; }), false, '지문이 엉뚱함');
    assert.equal(one(e => { delete e.extendedProperties.private.hjSig; return e; }), false, '지문 태그 없음');
    assert.equal(one(e => { delete e.extendedProperties.private.hjKey; return e; }), false, '열쇠 태그 없음');
    assert.equal(oneDay(e => Object.assign(e, { start: { date: '2026-11-12' }, end: { date: '2026-11-13' } })), false, '종일 사본 날짜를 옮김');
    assert.equal(oneDay(e => Object.assign(e, { end: { date: '2026-11-13' } })), false, '종일 사본을 사흘로 늘림(지문에 안 드러나는 끝)');
    assert.equal(oneDay(e => Object.assign(e, { start: { dateTime: '2026-11-10T09:00:00+09:00' }, end: { dateTime: '2026-11-10T17:00:00+09:00' } })), false, '종일 → 시각');
    // 앱이 그리는 사본 제목 = Watchdog.gs 사본 제목(대괄호 제목·현장이 든 제목·공정표 꼬리·일요일을 건너는 여러 날·완료 보고 뒤·현장 없음)
    const TT = [
      { id: 'x1', date: '2026-11-13', title: '[긴급] 누수 점검', project: '' },
      { id: 'x2', date: '2026-11-13', title: '가상현장A 마감 점검', project: '가상현장A' },
      { id: 'x3', date: '2026-11-13', title: '타일 (3일차 시작)', project: '가상현장B', memo: '2026-11-13~2026-11-17 (3일)' },
      { id: 'x4', date: '2026-11-19', title: '도장', project: ' 가상현장A ', memo: '2026-11-19~2026-11-20 (2일)', report: { progress: '진행', done: '1차' } },
      { id: 'x5', date: '2026-11-19', title: '철거', project: '가상현장B', memo: '2026-11-19~2026-11-21 (3일)', report: { progress: '완료', done: '끝' } },
      { id: 'x6', date: '2026-11-20', title: '', project: '가상현장B' }
    ].map(o => Object.assign({ time: '', hours: 8, memo: '', crew: '' }, o));
    const items = JSON.parse(JSON.stringify(wd.watchCalItems_({ projects: [], schedule: TT }, new Date(2026, 10, 5, 12)).items));
    assert.ok(items.length >= 9, '사본 ' + items.length);
    vm.runInContext(`state.schedule=${JSON.stringify(TT)};`, ctx);
    for (const it of items) {
      const id = it.key.replace(/-d\d+$/, '');
      assert.equal(run(`return hjWatchCopyTitle(state.schedule.find(s=>s.id===${JSON.stringify(id)}),${JSON.stringify(it.date)});`), it.title, '사본 제목 ' + it.key);
    }
    // 앱 지문 = Watchdog.gs 지문(아무 글자나)
    for (const t of ['', 'a', '현장 앱 일정(자동)', '😀 이모지 · 줄\n바꿈', 'x'.repeat(2000)])
      assert.equal(run(`return hjWatchHash(${JSON.stringify(t)});`), wd.watchHash_(t), 'hjWatchHash = watchHash_ — ' + JSON.stringify(t.slice(0, 20)));
  });

  await test('② DELETED 앱에서 지운 일정의 사본 → 체크 해제한 lagDel 줄 · 체크해 반영하면 다시 들어감', async () => {
    seed(l => l.filter(s => s.id === 't3'));
    const p = plan(ALL());
    assert.deepEqual(p.rows.map(r => [r.status, r.check, r.lagDel, r.date, r.time, r.title, r.project]),
      [['new', false, true, '2026-11-10', '', '타일 시공', '가상현장A'], ['new', false, true, '2026-11-11', '09:00', '욕실 방수', '가상현장A']], JSON.stringify(p.rows));
    assert.ok(p.rows.every(r => r.text.includes(DEL_TXT) && r.text.includes('다시 넣을 일이면 체크')), p.rows[0].text);
    assert.equal(p.stats.lag, 0); assert.equal(p.stats.same, 3);
    await assert.rejects(runA(`return await hjCalSyncApply(window.__p,[]);`), /체크/);
    assert.deepEqual(sch().map(s => s.id), ['t3'], '체크 안 하면 그대로');
    const res = await runA(`return await hjCalSyncApply(window.__p,[{i:0,project:'가상현장A'},{i:1,project:'가상현장A'}]);`);
    assert.equal(res.added, 2);
    const tile = sch().find(s => s.title === '타일 시공'), bath = sch().find(s => s.title === '욕실 방수');
    assert.deepEqual([tile.date, tile.time, tile.project, bath.date, bath.time, bath.project], ['2026-11-10', '', '가상현장A', '2026-11-11', '09:00', '가상현장A']);
    assert.ok(tile.memo.includes('현관 쪽부터'), '사본 설명의 메모 줄은 옮긴다 — ' + tile.memo);
    for (const s of [tile, bath]) assert.ok(!s.memo.includes('현장 앱 일정(자동)') && !s.memo.includes('현장: '), '사본의 자동 설명(현장·자동 끝줄)은 메모에 안 옮긴다 — ' + s.memo);
  });

  await test('③ MOVED 앱에서 날짜를 옮긴 직후 → 날짜 옮김 줄 없음 · 앱에만 줄 없음', async () => {
    seed(l => { l[0].date = '2026-11-12'; });
    const p = plan(ALL());
    assert.deepEqual(p.rows, [], JSON.stringify(p.rows));
    assert.equal(p.stats.lag, 1); assert.equal(p.stats.same, 4);
  });

  await test('④ TIME 앱에서 시각을 고친 직후 → 시간 다름 줄 없음', async () => {
    seed(l => { l[1].time = '13:00'; });
    const p = plan(ALL());
    assert.deepEqual(p.rows, [], JSON.stringify(p.rows)); assert.equal(p.stats.lag, 1);
  });

  await test('⑤ RENAME 앱에서 제목을 고친 직후 → 옛 이름의 새 일정 줄 없음', async () => {
    seed(l => { l[0].title = '욕실 벽 타일'; });
    const p = plan(ALL());
    assert.deepEqual(p.rows, [], JSON.stringify(p.rows)); assert.equal(p.stats.lag, 1);
  });

  await test('⑥ MULTIDEL 앱에서 지운 사흘 공정 → lagDel 줄 하나(끝 11/18) · 다시 넣으면 사흘째로', async () => {
    seed(l => l.filter(s => s.id !== 't3'));
    const p = plan(ALL());
    assert.deepEqual(p.rows.map(r => [r.status, r.check, r.lagDel, r.date, r.to, r.title, r.project]),
      [['new', false, true, '2026-11-16', '2026-11-18', '거실 도배', '가상현장B']], JSON.stringify(p.rows));
    assert.equal(p.stats.lag, 0, '둘째·셋째 날 사본은 첫 줄에 묶임 — 지운 일정은 줄이 알린다(앱 변경으로 다시 안 셈)');
    await runA(`return await hjCalSyncApply(window.__p,[{i:0,project:'가상현장B'}]);`);
    const back = run(`const s=state.schedule.find(x=>x.title==='거실 도배');const sp=hjSchSpan(s);return {date:s.date,to:sp.to,days:sp.days};`);
    assert.deepEqual(back, { date: '2026-11-16', to: '2026-11-18', days: 3 });
  });

  await test('⑦ SHORTEN 앱에서 사흘 → 이틀로 줄인 직후 → 셋째 날 사본이 새 일정 줄로 안 나옴', async () => {
    seed(l => { l[2].memo = '2026-11-16~2026-11-17 (2일)'; });
    const p = plan(ALL());
    assert.deepEqual(p.rows, [], JSON.stringify(p.rows)); assert.equal(p.stats.lag, 1);
  });

  await test('⑧ SAME 아무것도 안 바뀌면 줄 없음 · lag 0 · 이미 같음 5(이어지는 날 2)', async () => {
    seed();
    const p = plan(ALL());
    assert.deepEqual(p.rows, [], JSON.stringify(p.rows));
    assert.deepEqual([p.stats.lag, p.stats.same, p.stats.cont], [0, 5, 2]);
  });

  await test('⑨ GMOVE 구글에서 사본을 옮겼으면 예전처럼 날짜 옮김 줄(구글이 기준)', async () => {
    seed();
    const p = plan(edit('t1', e => Object.assign(e, { start: { date: '2026-11-12' }, end: { date: '2026-11-13' } })));
    assert.deepEqual(p.rows.map(r => [r.status, r.check, r.app, r.date]), [['move', true, 't1', '2026-11-12']], JSON.stringify(p.rows));
    assert.equal(p.stats.lag, 0);
  });

  await test('⑩ GTIME 구글에서 사본 시각을 고쳤으면 예전처럼 시간 다름 줄', async () => {
    seed();
    const p = plan(edit('t2', e => Object.assign(e, { start: { dateTime: '2026-11-11T14:00:00+09:00' }, end: { dateTime: '2026-11-11T17:00:00+09:00' } })));
    assert.deepEqual(p.rows.map(r => [r.status, r.check, r.app, r.time]), [['time', true, 't2', '14:00']], JSON.stringify(p.rows));
  });

  await test('⑪ GSPAN 구글에서 종일 사본을 사흘로 늘렸으면 예전처럼 기간 다름 줄', async () => {
    seed();
    const p = plan(edit('t1', e => Object.assign(e, { end: { date: '2026-11-13' } })));
    assert.deepEqual(p.rows.map(r => [r.status, r.check, r.app, r.to]), [['span', true, 't1', '2026-11-12']], JSON.stringify(p.rows));
  });

  await test('⑫ REALWINS 앱에서 옮긴 날에 태그 없는 같은 제목 구글 일정 → 그 일정과 짝 · 옛 사본은 lag', async () => {
    seed(l => { l[0].date = '2026-11-14'; });
    const p = plan(ALL().concat([real('tile-g@google.com', '2026-11-14', '@타일 시공')]));
    assert.deepEqual(p.rows, [], JSON.stringify(p.rows));
    assert.equal(p.stats.lag, 1); assert.equal(p.stats.same, 5);
  });

  await test('⑬ ICS 태그가 없는 .ics 로 읽으면 예전 그대로(한계) — 날짜 옮김 줄', async () => {
    seed(l => { l[0].date = '2026-11-12'; });
    const esc = t => String(t).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
    const ics = ['BEGIN:VCALENDAR', 'BEGIN:VEVENT', 'UID:' + C.t1.iCalUID, 'DTSTART;VALUE=DATE:20261110', 'DTEND;VALUE=DATE:20261111', 'SUMMARY:' + esc(C.t1.summary), 'DESCRIPTION:' + esc(C.t1.description), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const rows = run(`const p=hjCalSyncPlan(hjCalSyncParse(${JSON.stringify(ics)}));return p.rows.map(r=>[r.status,r.app?r.app.id:null,r.date]);`);
    assert.deepEqual(rows.filter(r => r[1] === 't1'), [['move', 't1', '2026-11-10']], JSON.stringify(rows));
  });

  await test('⑭ RENDER 미리보기 요약·도움말 · lagDel 줄은 체크 해제', async () => {
    const box = { innerHTML: '', querySelectorAll: () => [] };
    dom = { csBody: box, csApply: { disabled: false, textContent: '' } };
    try {
      seed(l => { l[0].date = '2026-11-12'; return l.filter(s => s.id !== 't2'); });
      run(`hjCalSyncRender(hjCalSyncPlan(hjCalApiEvents(${JSON.stringify(ALL())})));return null;`);
      assert.ok(box.innerHTML.includes('data-cs-lag>') && box.innerHTML.includes('앱 변경 1건'), '요약에 lag');
      assert.ok(box.innerHTML.includes('data-cs-lag-hint'), '도움말');
      assert.ok(box.innerHTML.includes(DEL_TXT), 'lagDel 줄 글');
      assert.ok(!/class="csChk" data-i="0" checked/.test(box.innerHTML), 'lagDel 줄 체크 해제');
      seed();
      run(`hjCalSyncRender(hjCalSyncPlan(hjCalApiEvents(${JSON.stringify(ALL())})));return null;`);
      assert.ok(!box.innerHTML.includes('data-cs-lag'), '바뀐 것 없으면 표시 없음');
    } finally { dom = null; }
  });

  await test('⑮ SYNTH 파수꾼의 n… 열쇠(id 없는 앱 일정) 사본은 예전 그대로 짝', async () => {
    const noId = JSON.parse(JSON.stringify(BEFORE[0])); delete noId.id;
    const cs = copies([noId]); const key = Object.keys(cs)[0];
    assert.ok(/^n[0-9a-f]{8}/.test(key), '파수꾼 합성 열쇠 ' + key);
    vm.runInContext(`state.schedule=${JSON.stringify([noId])};state.projects=${JSON.stringify(PROJECTS)}.map(p=>({name:p.name,stage:2,phases:[],customer:{name:'',phone:'',addr:p.addr}}));`, ctx);
    const p = plan(Object.values(cs));
    assert.deepEqual(p.rows, [], JSON.stringify(p.rows)); assert.deepEqual([p.stats.lag, p.stats.same], [0, 1]);
  });

  await test('⑯ NEARSPAN 앱에서 옮긴 날을 덮는 태그 없는 같은 제목 여러 날 구글 일정 → 체크 해제 새 일정(lagNear) · 앱 그대로', async () => {
    seed(l => { l[0].date = '2026-11-12'; });
    const p = plan(ALL().concat([real('tile-g@google.com', '2026-11-11', '@타일 시공', '2026-11-15')]));
    assert.deepEqual(p.rows.map(r => [r.status, r.check, r.date, r.to, r.app]), [['new', false, '2026-11-11', '2026-11-14', null]], JSON.stringify(p.rows));
    assert.ok(p.rows[0].text.includes('앱에서 방금 고친 ‘타일 시공’') && p.rows[0].text.includes('11/12'), p.rows[0].text);
    assert.equal(p.stats.lag, 1);
  });

  await test('⑰ NEARDAY 앱에서 옮긴 일정 근처 하루짜리 같은 제목 구글 일정 → 체크 해제 새 일정(lagNear)', async () => {
    seed(l => { l[0].date = '2026-11-12'; });
    const p = plan(ALL().concat([real('tile-g@google.com', '2026-11-09', '@타일 시공')]));
    assert.deepEqual(p.rows.map(r => [r.status, r.check, r.date, r.app]), [['new', false, '2026-11-09', null]], JSON.stringify(p.rows));
    assert.ok(p.rows[0].text.includes('같은 작업일 수 있어 체크 해제'), p.rows[0].text);
  });

  await test('⑱ TIMEONLY 시각만 고친 일정 근처의 같은 제목 구글 일정 → 예전처럼 체크된 새 일정', async () => {
    seed(l => { l[1].time = '13:00'; });
    const p = plan(ALL().concat([real('bath-g@google.com', '2026-11-20', '@욕실 방수')]));
    assert.deepEqual(p.rows.map(r => [r.status, r.check, r.date]), [['new', true, '2026-11-20']], JSON.stringify(p.rows));
    assert.equal(p.stats.lag, 1);
  });

  await test('⑲ READD lagDel 줄로 다시 넣고 파수꾼이 새 사본을 올린 뒤 → 줄 없음(gone 아님)', async () => {
    seed(l => l.filter(s => s.id !== 't1'));
    const p = plan(ALL());
    assert.equal(p.rows.length, 1, JSON.stringify(p.rows));
    await runA(`return await hjCalSyncApply(window.__p,[{i:0,project:'가상현장A'}]);`);
    const now = run(`return state.schedule;`);
    const re = now.find(s => s.title === '타일 시공');
    assert.ok(re && /^gcal:/.test(String(re.icsUid || '')), '다시 넣은 일정은 합성 uid — ' + (re && re.icsUid));
    const p2 = plan(Object.values(copies(now)));   // 파수꾼 다음 실행: 옛 사본(t1)은 지우고 새 id 의 사본을 올림
    assert.deepEqual(p2.rows, [], JSON.stringify(p2.rows)); assert.equal(p2.stats.gone, 0);
  });

  await test('⑳ TITLES 대괄호 제목·현장 이름이 든 제목은 안 바뀌면 lag 0 · 사흘 공정을 통째로 옮기면 lag 1', async () => {
    const more = [{ id: 'u1', date: '2026-11-13', time: '', hours: 8, title: '[긴급] 누수 점검', project: '', memo: '', crew: '' },
      { id: 'u2', date: '2026-11-13', time: '', hours: 8, title: '가상현장A 마감 점검', project: '가상현장A', memo: '', crew: '' }];
    const cs = copies(BEFORE.concat(more));
    seed(l => l.concat(JSON.parse(JSON.stringify(more))));
    let p = plan(Object.values(cs));
    assert.deepEqual(p.rows, [], JSON.stringify(p.rows)); assert.deepEqual([p.stats.lag, p.stats.same], [0, 7]);
    seed(l => { l[2].date = '2026-11-23'; l[2].memo = '2026-11-23~2026-11-25 (3일)'; return l.concat(JSON.parse(JSON.stringify(more))); });
    p = plan(Object.values(cs));
    assert.deepEqual(p.rows, [], JSON.stringify(p.rows)); assert.equal(p.stats.lag, 1, '앱 일정 하나 — 사본 셋');
  });

  console.log('copylag-v648 ' + passed + '/20');
})().catch(e => { console.error(e); process.exit(1); });
