/* v639 📁 PC 문서함 — 카톡봇 v1.9.60 이 드라이브 견적서/문서함_요약.json 에 적는 현장별 서류 요약을 현장 화면 카드로(대표 12/7 '1,2번 진행').
   브라우저 없이 돈다: index.html 앱 스크립트를 통째로 VM 에 올려(claudeinbox-notice-v614.unit.js 와 같은 틀) **진짜 claudeInboxFetch·hjDocSumNote·
   hjDocSumCard** 를 가짜 relayCall(합성 목록·파일)로 부른다. 실제 중계·드라이브·고객 없음, 바깥 요청 없음.
   ① FETCH   요청함 목록에 요약 파일이 보이면 한 번 내려받아 메모리·localStorage 에 둔다 · 같은 id·modifiedAt 이면 다시 안 받음 · 바뀌면 다시 ·
             새로 고침(메모리 비움) 뒤에도 localStorage 로 바로 · 요청함 결과는 그대로
   ② CARD    흐름·계약(번호·날짜)·보험금 반환(D-n · 3일 안·지남 경고)·서류 건수·PDF 자리 · 값은 escapeHtml · pdf 는 true 일 때만 ·
             요약에 없는 현장은 숨은 자리만 · 다른 해 날짜는 'YYYY년 M/D'
   ③ BAD     v 가 1 이 아님·sites 가 배열·JSON 깨짐·2MB 넘음 → 버리고 예전 것 그대로 · 던지지 않음
   ④ STATE   state 에 새 키가 생기지 않는다(저장·서버로 안 나감)
   ⑤ OFF     요약 파일이 없는 목록 → 내려받기 없음 · 직원·체험 화면 → 받지도 그리지도 않음
   ⑥ PAINT   받은 뒤 열린 현장 화면의 카드 자리만 바꾼다
   HJ_V639_MUTATION=always-download·no-note·no-local-cache ①, no-escape·loose-pdf ②, no-version-check·no-size-cap ③, no-staff-hide ⑤, no-paint ⑥ 에서 실패해야 한다.
   HJ_V639_BASELINE=9177ac9(v638) 은 ①에서 실패해야 한다. 앱 스크립트가 VM 에 안 올라가면 아래 ctx 에 그 이름을 더하라 — 검사를 끄지 마라. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
let html = process.env.HJ_V639_BASELINE
  ? execFileSync('git', ['show', process.env.HJ_V639_BASELINE + ':index.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  : fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const MUT = {
  'always-download': ["    if(cur&&cur.fileId===String(hit.id)&&cur.fileAt===String(hit.modifiedAt||''))return null;\n", '\n'],
  'no-note': ['  try{hjDocSumNote(ls.files);}catch(e){}', '  '],
  'no-local-cache': ['  try{localStorage.setItem(HJ_DOCSUM_KEY,JSON.stringify(keep));}catch(e){}\n', '\n'],
  'no-escape': ["lines.push(row('계약',escapeHtml(c.label)+", "lines.push(row('계약',c.label+"],
  'loose-pdf': ['    if(s.pdf===true)lines.push(', '    if(s.pdf)lines.push('],
  'no-version-check': ['function hjDocSumOk(d){return !!d&&typeof d===\'object\'&&d.v===1&&', 'function hjDocSumOk(d){return !!d&&typeof d===\'object\'&&'],
  'no-size-cap': ['  if(b64.length>HJ_DOCSUM_MAX_B64)return false;\n', '\n'],
  'no-staff-hide': ["function hjDocSumOff(){return !!state._demo||(typeof hjStaffOn==='function'&&hjStaffOn());}", 'function hjDocSumOff(){return false;}'],
  'no-paint': ['  hjDocSumPaint();\n  return true;', '  return true;']
};
if (process.env.HJ_V639_MUTATION) {
  const m = MUT[process.env.HJ_V639_MUTATION]; assert.ok(m, 'unknown mutation ' + process.env.HJ_V639_MUTATION);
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

// 날짜는 오늘(검사를 돌리는 날) 기준으로 — 카드가 D-n·해 표시를 오늘로 셈한다
const pad = n => String(n).padStart(2, '0');
const day = (off) => { const d = new Date(); d.setDate(d.getDate() + off); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const md = (iso) => Number(iso.slice(5, 7)) + '/' + Number(iso.slice(8, 10));
const Y = new Date().getFullYear();
const SUM = (over) => Object.assign({ v: 1, updatedAt: Y + '-12-07T10:20:00', sites: {
  가현장: { state: '계약까지', contract: { label: '계약서 만듦 · 서명 전', number: '누수-20261207-01', date: day(0) }, refund: { got: day(-12), due: day(2) },
    docs: [{ k: 'contract', label: '계약서', n: 1 }, { k: 'estimate', label: '견적서', n: 2 }], pdf: true },
  나현장: { contract: { label: '<img src=x onerror=alert(1)>확정', date: (Y - 1) + '-10-19' }, refund: { got: day(-20), due: day(-1) }, pdf: 'yes' },
  다현장: { refund: { due: day(10) } }
} }, over || {});

let relayLog = [], files = [], fileBody = {}, relayMode = 'ok';
function fakeRelay(action, payload) {
  relayLog.push(action + (payload && payload.fileId ? ':' + payload.fileId : ''));
  if (relayMode === 'throw') return Promise.reject(new Error('끊김(가짜)'));
  if (action === 'listFiles') return Promise.resolve({ ok: true, files: files.slice() });
  if (action === 'download') {
    const body = fileBody[payload && payload.fileId];
    if (body === undefined) return Promise.resolve({ ok: false, message: 'not-found' });
    const b64 = typeof body === 'string' && body.startsWith('B64:') ? body.slice(4) : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body), 'utf8').toString('base64');
    return Promise.resolve({ ok: true, dataB64: b64 });
  }
  return Promise.resolve({ ok: false, message: 'unexpected ' + action });
}
ctx.relayCall = fakeRelay;
ctx.toast = () => {};
ctx.openModal = () => {};
const INBOX = { id: 'FREQ1', name: '클로드_요청함.json', modifiedAt: '2026-12-07T01:00:00Z' };
const DS = (id, at) => ({ id, name: '문서함_요약.json', modifiedAt: at, mimeType: 'application/json' });
function reset(opts = {}) {
  relayLog = []; relayMode = 'ok'; painted = []; paintTarget = false; store.clear();
  files = [INBOX]; fileBody = { FREQ1: { requests: [] } };
  vm.runInContext(`__hjDocSum=null;__hjDocSumBusy=null;state._demo=false;state.claudeDone=[];state.activeProject=null;
    state.projects=[{name:'가현장'},{name:'나현장'},{name:'다현장'},{name:'라현장'}];
    __relay.url='https://script.google.com/macros/s/AKfyTEST/exec';__relay.token='TEST-RELAY-TOKEN';`, ctx);
  if (opts.staff) store.set(run('return HJ_STAFF_KEY;'), 'staff');
}
const fetchInbox = async () => { const r = await runA('return await claudeInboxFetch();'); await runA('if(__hjDocSumBusy)await __hjDocSumBusy;'); return r; };
const downloads = (id) => relayLog.filter(x => x === 'download:' + id).length;
const card = (name) => run(`return hjDocSumCard((state.projects||[]).find(p=>p.name===${JSON.stringify(name)})||{name:${JSON.stringify(name)}});`);
const cached = () => run('return hjDocSumGet();');

let passed = 0;
async function test(name, fn) { await fn(); passed++; console.log('PASS docsum-v639 ' + name); }

(async () => {
  await test('① FETCH 바뀐 때만 받고 이 기기에 기억', async () => {
    reset();
    files = [INBOX, DS('FSUM1', '2026-12-07T01:20:00Z')]; fileBody.FSUM1 = SUM();
    const r = await fetchInbox();
    assert.equal(r.ok, true, '요청함 결과는 그대로');
    assert.equal(downloads('FSUM1'), 1, '요약을 한 번 받음');
    assert.equal(downloads('FREQ1'), 1, '요청함도 받음');
    assert.equal(cached().sites['가현장'].contract.number, '누수-20261207-01');
    assert.ok(store.has('hj_docsum_v1'), 'localStorage 에 기억');
    await fetchInbox();
    assert.equal(downloads('FSUM1'), 1, '같은 id·modifiedAt 이면 다시 안 받음');
    vm.runInContext('__hjDocSum=null;', ctx);                                           // 새로 고침 흉내 — 메모리만 비움
    assert.equal(cached().sites['가현장'].state, '계약까지', '새로 고침 뒤에도 localStorage 로');
    await fetchInbox();
    assert.equal(downloads('FSUM1'), 1, '새로 고침 뒤에도 같은 파일이면 다시 안 받음');
    files = [INBOX, DS('FSUM1', '2026-12-07T02:00:00Z')]; fileBody.FSUM1 = SUM({ sites: { 가현장: { state: '내역서까지' } } });
    await fetchInbox();
    assert.equal(downloads('FSUM1'), 2, '바뀌면 다시 받음');
    assert.equal(cached().sites['가현장'].state, '내역서까지');
    files = [INBOX, DS('FSUM2', '2026-12-07T02:00:00Z')]; fileBody.FSUM2 = SUM();
    await fetchInbox();
    assert.equal(downloads('FSUM2'), 1, '파일 id 가 바뀌어도 다시 받음');
  });

  await test('② CARD 흐름·계약·보험금·서류·PDF · 이스케이프', async () => {
    reset();
    files = [INBOX, DS('FSUM1', 't1')]; fileBody.FSUM1 = SUM();
    await fetchInbox();
    const a = card('가현장');
    assert.match(a, /data-docsum/);
    assert.match(a, /📁 PC 문서함/);
    assert.match(a, /12\/7 10:20 기준/);
    assert.ok(a.includes('<b>계약까지</b>'), '흐름');
    assert.ok(a.includes('계약서 만듦 · 서명 전 · 누수-20261207-01 · ' + md(day(0))), '계약 줄');
    assert.ok(a.includes(md(day(-12)) + ' 받음 → <b>' + md(day(2)) + '까지 남는 돈 돌려주기</b>'), '보험금 줄');
    assert.ok(a.includes('<b style="color:var(--warn)">D-2</b>'), '3일 안은 경고');
    assert.ok(a.includes('계약서 1 · 견적서 2'), '서류 건수');
    assert.ok(a.includes('계약서 PDF — 구글 드라이브 › 만물인테리어 › 데이터 › 계약서 › 가현장'), 'PDF 자리');
    const b = card('나현장');
    assert.ok(!b.includes('<img'), '값은 escapeHtml');
    assert.ok(b.includes('&lt;img src=x onerror=alert(1)&gt;확정'), '이스케이프한 글');
    assert.ok(b.includes((Y - 1) + '년 10/19'), '다른 해는 해를 붙임');
    assert.ok(b.includes('기한 1일 지남'), '지난 기한');
    assert.ok(!b.includes('계약서 PDF'), "pdf 는 true 일 때만('yes' 는 아님)");
    assert.ok(card('다현장').includes('D-10') && !card('다현장').includes('color:var(--warn)">D-'), '먼 기한은 경고색 없음');
    assert.equal(card('라현장'), '<div data-docsum hidden></div>', '요약에 없는 현장은 숨은 자리');
    assert.equal(run('return hjDocSumCard(null);'), '', '현장 없음');
  });

  await test('③ BAD 버전·꼴·깨짐·크기 — 버리고 예전 것', async () => {
    reset();
    files = [INBOX, DS('FSUM1', 't1')]; fileBody.FSUM1 = SUM();
    await fetchInbox();
    const bads = [SUM({ v: 2 }), SUM({ sites: [] }), '{깨진 JSON', SUM({ pad: 'x'.repeat(1600000) })];   // 마지막 것은 꼴은 맞지만 2MB 넘음
    for (let i = 0; i < bads.length; i++) {
      const id = 'FBAD' + i;
      files = [INBOX, DS(id, 't' + i)]; fileBody[id] = bads[i];
      const r = await fetchInbox();
      assert.equal(r.ok, true, '요청함은 그대로 ' + i);
      assert.equal(downloads(id), 1, '받아 봄 ' + i);
      assert.equal(cached().fileId, 'FSUM1', '예전 것 그대로 ' + i);
    }
    relayMode = 'throw';
    const r = await runA('try{return {v:await hjDocSumNote([{id:"FX",name:"문서함_요약.json",modifiedAt:"x"}])};}catch(e){return {err:String(e)}}');
    assert.equal(r.err, undefined, '중계가 끊겨도 던지지 않음');
  });

  await test('④ STATE 새 키 없음', async () => {
    reset();
    const before = run('return Object.keys(state).sort();');
    files = [INBOX, DS('FSUM1', 't1')]; fileBody.FSUM1 = SUM();
    await fetchInbox();
    card('가현장');
    assert.deepEqual(run('return Object.keys(state).sort();'), before);
    assert.ok(!run('return JSON.stringify(state);').includes('누수-20261207-01'), 'state 에 요약이 안 들어감');
  });

  await test('⑤ OFF 파일 없음·직원·체험', async () => {
    reset();
    await fetchInbox();
    assert.deepEqual(relayLog, ['listFiles', 'download:FREQ1'], '요약 파일이 없으면 요청함만');
    reset({ staff: true });
    files = [INBOX, DS('FSUM1', 't1')]; fileBody.FSUM1 = SUM();
    await fetchInbox();
    assert.equal(downloads('FSUM1'), 0, '직원 화면은 안 받음');
    store.set('hj_docsum_v1', JSON.stringify(Object.assign(SUM(), { fileId: 'FSUM1', fileAt: 't1' })));
    assert.equal(card('가현장'), '', '직원 화면엔 카드 없음');
    reset();
    store.set('hj_docsum_v1', JSON.stringify(Object.assign(SUM(), { fileId: 'FSUM1', fileAt: 't1' })));
    vm.runInContext('state._demo=true;', ctx);
    assert.equal(card('가현장'), '', '체험 화면엔 카드 없음');
  });

  await test('⑥ PAINT 열린 현장 카드 자리만', async () => {
    reset();
    vm.runInContext("state.activeProject='가현장';", ctx);
    paintTarget = true;
    files = [INBOX, DS('FSUM1', 't1')]; fileBody.FSUM1 = SUM();
    await fetchInbox();
    assert.equal(painted.length, 1, '받은 뒤 한 번 바꿈');
    assert.ok(painted[0].includes('누수-20261207-01'), '그 현장 카드로');
  });

  console.log(`docsum-v639: ${passed}/6 통과`);
})().catch((e) => { console.error(e); process.exit(1); });
