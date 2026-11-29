/* v635 넣은 내역서의 원본 확인값(q.stmt.sha256)·같은 이름 수정본 알아보기 · 공사내역서 고객용 미수 안내 — 대표 승인(11/30) (단위 검사)
   ① 넣으면 stmt.sha256 — 원본이 있으면 원본 바이트, 원본 없는 폰은 카톡 승인 요청의 sha256 · 같은 원본의 견적 모두 같은 값 · 다른 원본 견적은 안 건드림 · 64자 hex 만 (STAMP)
   ② 적힌 값과 같은 판의 요청은 '이미'(처리로만) (SAME)
   ③ 넣은 뒤 같은 이름으로 바뀐 내역서 — 저절로 넣지 않고 hold · fix stmt_review(금액 바뀐 줄·새 줄 수) · 📑 반영 열기 → 확인 창 → [반영] 뒤 금액 바꿈·새 sha256·처리 ·
      폰(봇 칸)도 같은 hold (CHANGED)
   ④ sha256 없는 옛 견적(v634 까지)은 이름 기준 그대로 '이미'(두 번 넣지 않음) · 카톡 승인이 아닌 인자의 sha256 은 보지 않음 (LEGACY)
   ⑤ 파일은 바뀌었지만 줄이 그대로면 '이미' · 새 파일에 없는 줄이 있으면 hold(지우지 않음) (NOLINES)
   ⑥ 받는 분 묶음이 모두 공사내역서면 고객에게 보낼 '공사 대금 안내'(담당자님·경과일·현장 수 없음) · 작업내역서가 섞이면 예전 협력사 글 (DUN)
   틀은 heldfix-v634.unit.js 그대로(봇 칸 시험 자료 tests/fixtures/stmtgrid-v633 · 요청함 가짜 뿌리). 실제 고객·주소 없음.
   변이(HJ_V635_MUTATION): no-stamp·stamp-other-src·bot-no-sha 는 ①, sha-ignored·changed-auto·review-shortcut 은 ③, untrusted-sha 는 ④(legacy-changed 는 처음 넣기부터 막혀 ①), gone-ignored 는 ⑤,
   dun-off·dun-mixed 는 ⑥ 에서 실패해야 한다. HJ_V635_BASELINE=<commit>(예: 866220e = v634) 은 ①에서. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
const FIX = path.join(__dirname, 'fixtures', 'stmtgrid-v633');
let html = process.env.HJ_V635_BASELINE
  ? execFileSync('git', ['show', process.env.HJ_V635_BASELINE + ':index.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  : fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const MUT = {
  'no-stamp': ['q.stmt.sha256=plan.sha256;res.stamped++;', 'res.stamped++;'],
  'stamp-other-src': ['q&&q.stmt&&hjStmtCell(hjStmtSrcOf(q))===src&&q.stmt.sha256!==plan.sha256', 'q&&q.stmt&&q.stmt.sha256!==plan.sha256'],
  'bot-no-sha': ["    return {r:hjStmtStampSha(hjStmtParse(A.sheets,hjStmtApplyName(a)),a.sha256),via:'bot'};   // v635", "    return {r:hjStmtParse(A.sheets,hjStmtApplyName(a)),via:'bot'};   // v635"],
  'sha-ignored': ['const changed=hjStmtShaChanged(a,name),C=', 'const changed=false,C='],
  'changed-auto': ["if(!none||gone)Object.assign(P,{st:'hold'", "if(false)Object.assign(P,{st:'hold'"],
  'review-shortcut': ["  if(F.applied){toast('📑 이미 넣은 내역서예요", "  if(F.applied||F.changed){toast('📑 이미 넣은 내역서예요"],
  'legacy-changed': ['  return shas.size>0&&!(shas.size===1&&shas.has(a.sha256));', '  return !(shas.size===1&&shas.has(a.sha256));'],
  'untrusted-sha': ['  if(!a||!__hjStmtTrustedArgs.has(a)||!HJ_HEX64.test(', '  if(!a||!HJ_HEX64.test('],
  'gone-ignored': ['if(!none||gone)Object.assign(P,', 'if(!none)Object.assign(P,'],
  'dun-off': ['  if(hjStmtDunCustomer(g)){', '  if(false){'],
  'dun-mixed': ["g.list.every(s=>s&&s.doc==='공사내역서')", "g.list.some(s=>s&&s.doc==='공사내역서')"]
};
if (process.env.HJ_V635_MUTATION) {
  const m = MUT[process.env.HJ_V635_MUTATION]; assert.ok(m, 'unknown mutation ' + process.env.HJ_V635_MUTATION);
  assert.equal(html.split(m[0]).length, 2, 'mutation anchor ' + process.env.HJ_V635_MUTATION); html = html.replace(m[0], () => m[1]);
}

function any(name) {
  const fn = function () {};
  return new Proxy(fn, {
    get(t, k) { if (k === Symbol.iterator) return function* () {}; if (k === Symbol.toPrimitive) return () => ''; if (k === 'then') return undefined; if (k === 'length') return 0; return any(name + '.' + String(k)); },
    set() { return true; }, apply() { return any(name + '()'); }, construct() { return any('new ' + name); }, has() { return true; }
  });
}
let writes = 0, warns = [];
const store = new Map();
function loadApp() {
  const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g; let m, code = '';
  while ((m = re.exec(html))) if (m[1].length > code.length) code = m[1];
  assert.ok(code.length > 1e6, '앱 스크립트를 찾음');
  const noop = () => {};
  const ctx = {
    console: { log: noop, info: noop, warn: (...a) => warns.push(a.map(String).join(' ')), error: noop, debug: noop }, setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop,
    requestAnimationFrame: () => 0, queueMicrotask, Promise, Intl, URL, URLSearchParams, TextEncoder, TextDecoder, crypto: globalThis.crypto, performance, structuredClone,
    document: any('document'), navigator: any('navigator'), history: any('history'), indexedDB: any('indexedDB'), caches: any('caches'), visualViewport: any('vv'),
    Notification: any('Notification'), speechSynthesis: any('ss'), getSelection: () => any('sel'), getComputedStyle: () => any('cs'),
    location: { href: 'http://127.0.0.1/index.html', search: '', hash: '', pathname: '/index.html', origin: 'http://127.0.0.1', protocol: 'http:', hostname: '127.0.0.1', reload: noop, replace: noop },
    localStorage: { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k), key: () => null, length: 0 },
    sessionStorage: { getItem: () => null, setItem: noop, removeItem: noop }, matchMedia: () => ({ matches: false, addEventListener: noop, addListener: noop }),
    fetch: () => { writes++; return new Promise(noop); }, addEventListener: noop, removeEventListener: noop, screen: { width: 1280, height: 800 }, innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1,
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
const fetchAtBoot = writes;
const run = (src) => JSON.parse(JSON.stringify(vm.runInContext('(()=>{' + src + '})()', ctx)) ?? null);
const runA = async (src) => { const v = await vm.runInContext('(async()=>{' + src + '})()', ctx); return v === undefined ? null : JSON.parse(JSON.stringify(v)); };

// 시험 자료 — 봇이 만든 합성 공사내역서 칸(stmtsheets-v633 와 같음)
const BOT = JSON.parse(fs.readFileSync(path.join(FIX, 'bot_args.json'), 'utf8'));
const SJ = JSON.parse(fs.readFileSync(path.join(FIX, 'sheetjs_grids.json'), 'utf8'));
const GC = JSON.parse(fs.readFileSync(path.join(FIX, 'gongsa_c.json'), 'utf8'));
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const SJ_BY_SHA = new Map(Object.values(SJ.files).map(f => [f.sha256, f.sheets]));
ctx.XLSX = {
  read: u8 => {
    const b = Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength);
    const j = b[0] === 0x50 && b[1] === 0x4b ? SJ_BY_SHA.get(sha(b)) : JSON.parse(b.toString('utf8'));
    if (!j) throw new Error('모르는 엑셀');
    return { SheetNames: j.map(s => s.name), Sheets: Object.fromEntries(j.map(s => [s.name, s.grid])) };
  },
  utils: { sheet_to_json: ws => JSON.parse(JSON.stringify(ws)) }
};
const realEnsureXLSX = ctx.ensureXLSX;

const T0 = Date.UTC(2026, 10, 30, 3, 0, 0), TODAY = '2026-11-30';
const p2 = n => String(n).padStart(2, '0');
const at = ms => { const d = new Date(ms); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`; };
const MIN = 60 * 1000, D = 24 * 60 * MIN;
let seq = 0;
const stamp = (ago = 5 * MIN) => ({ via: 'kakao', at: at(T0 - ago), item: 1400 });
const R = (tool, args, extra) => Object.assign({ id: 'kb-20261130-120000-a' + (1400 + (++seq)), tool, args, why: '카톡봇 결재', approved: stamp() }, extra || {});
const C101 = '공사내역서20261129_시험현장_101동101호.xlsx', COPY = '공사내역서20261129_시험현장_101동101호_사본.xlsx';
const jsonBytes = sh => Buffer.from(JSON.stringify(sh), 'utf8');
function botArgs(file, sh, o = {}) {
  const js = JSON.stringify(sh.map(s => ({ name: s.name, grid: s.grid })));
  return Object.assign({ file, sha256: sha(jsonBytes(sh)), size: jsonBytes(sh).length, mtime: '2026-11-29T00:00:00+00:00', sheets: JSON.parse(js), sheetsSha256: sha(Buffer.from(js, 'utf8')), reader: BOT.reader }, o);
}
const stmt = (file, sh, o) => R('stmt_apply', botArgs(file, sh, o));
// 요청 뒤에 PC 에서 고친 원본(둘째 줄 단가·금액·합계)
const CHANGED = JSON.parse(JSON.stringify(GC[C101])); CHANGED[0].grid[7][7] = 170000; CHANGED[0].grid[7][6] = 85000; CHANGED[0].grid[8][7] = 520000;
let fid = 0;
const fileRec = (name, sh, opt = {}) => Object.assign({ id: 'SF' + (++fid), name, prefix: opt.prefix || '작업내역서/', kind: 'other', ext: 'xlsx', size: opt.size != null ? opt.size : (sh ? jsonBytes(sh).length : 100), when: new Date('2026-11-20T01:00:00Z') },
  opt.nofile || !sh ? {} : { _file: new File([jsonBytes(sh)], name) });

ctx.relayCall = () => Promise.resolve({ ok: false, message: 'unexpected' });
let toasts = [], snaps = [], modals = [], dirty = 0;
ctx.toast = (t) => { toasts.push(String(t)); };
ctx.openModal = (title, body, btns) => { modals.push({ title: String(title), body: String(body || ''), btns: btns || [] }); };
ctx.closeModal = () => {}; ctx.render = () => {}; ctx.markDirty = () => { dirty++; };
ctx.hjSnapshot = (label) => { snaps.push(String(label)); return Promise.resolve(true); };
ctx.__hjRelayBootDone = Promise.resolve();
ctx.__T__ = T0;
vm.runInContext('Date.now=()=>globalThis.__T__;', ctx);
const realLocalDate = ctx.localDate;
ctx.localDate = d => (d === undefined ? TODAY : realLocalDate(d));
const PJS = ['시험현장', '가상숲마을'];
function reset(stmtFiles, extra) {
  toasts = []; snaps = []; modals = []; warns = []; dirty = 0; store.clear(); ctx.__T__ = T0; ctx.ensureXLSX = realEnsureXLSX;
  ctx.__seedFiles = PJS.map((p, i) => ({ id: 'PH' + i, name: 'ph' + i + '.jpg', ext: 'jpg', kind: 'photo', project: p, when: new Date('2026-11-14T01:00:00Z') })).concat(stmtFiles || []);
  vm.runInContext(`__hjCinbox={at:0,result:null,items:null,dismissed:null};__hjCinboxArmed=true;__hjStmtApplyMemo.clear();__tabStale=false;state._demo=false;state.claudeDone=[];
    state.projects=${JSON.stringify(PJS.map(name => ({ name, stage: 1, received: 0, phases: [], customer: { name: '', phone: '', addr: '' } })))};state.aiOps=null;state.dirHandle=null;
    state.files=__seedFiles;state.quotes=[];state.payLog=[];state.schedule=[];state.notes=[];state.expenses=[];state.goals={};state.asLog=[];
    __relay.url='https://script.google.com/macros/s/AKfyTEST/exec';__relay.token='TEST-RELAY-TOKEN';`, ctx);
  if (extra) extra();
}
const pcFolder = () => vm.runInContext("state.dirHandle={name:'만물',queryPermission:()=>Promise.resolve('granted'),requestPermission:()=>Promise.resolve('granted')};", ctx);
const putHeld = (h) => { ctx.__h = h; vm.runInContext('state.aiOps={enabled:false,claudeHeld:__h};', ctx); };
const quotes = () => run('return (state.quotes||[]).filter(q=>q&&q.stmt).map(q=>({src:q.stmt.src,total:quoteCalc(q).total}));');
const done = () => run('return state.claudeDone.slice();');
const held = () => run('return hjKakaoHeldAll();');
const apply = (reqs) => runA(`return await hjKakaoAutoApply({ok:true,via:'drive',requests:${JSON.stringify(reqs)}});`);
const STALE_WHY = '원본이 요청 뒤에 바뀌었어요(카톡봇이 읽은 파일과 내용이 달라요) — 📑 반영에서 금액을 확인해 주세요';
const pcStale = (o) => Object.assign({ st: 'hold', why: STALE_WHY, fix: 'pc', at: '2026-11-30T02:00:00.000Z', dev: 'folder' }, o || {});

// 요청함 화면의 가짜 뿌리(kakaostatus-v633 와 같음) — 마지막 창 HTML 에서 단추를 읽어 같은 객체를 돌려준다
const anyDoc = ctx.document;
let btnCache = { n: -1, list: [] };
function buttons() {
  if (btnCache.n !== modals.length) {
    const body = modals.length ? modals[modals.length - 1].body : '', list = [], re = /<button class="(cl\w+)[^"]*"([^>]*)>([^<]*)<\/button>/g; let m;
    while ((m = re.exec(body))) { const a = m[2]; list.push({ cls: m[1], dataset: { i: (a.match(/data-i="(\d+)"/) || [])[1], fix: (a.match(/data-fix="(\w+)"/) || [])[1] }, disabled: false, textContent: m[3] }); }
    btnCache = { n: modals.length, list };
  }
  return btnCache.list;
}
const fakeRoot = { querySelectorAll: sel => { const want = sel.split(',').map(s => s.trim().replace(/^\./, '')); return buttons().filter(b => want.includes(b.cls)); }, querySelector: () => null };
const withRoot = async (fn) => {
  ctx.document = new Proxy({}, { get: (t, k) => (k === 'getElementById' ? (id => (id === 'modalRoot' ? fakeRoot : anyDoc.getElementById(id))) : anyDoc[k]) });
  try { return await fn(); } finally { ctx.document = anyDoc; }
};
const view = async (reqs) => withRoot(async () => {
  ctx.__preset = { ok: true, via: 'drive', requests: reqs, unknown: [], total: reqs.length };
  await runA('return await claudeInboxView(__preset);');
  const body = modals[modals.length - 1].body;
  return { body, rows: body.split('<div data-claude-req=').slice(1), btns: buttons() };
});

let passed = 0;
async function test(name, fn) { await fn(); passed++; console.log('PASS stmtsha-v635 ' + name); }
const G0 = GC[C101], H0 = sha(jsonBytes(G0)), HC = sha(jsonBytes(CHANGED));
const variant = (f) => { const g = JSON.parse(JSON.stringify(G0)); f(g[0].grid); return g; };
const COSMETIC = variant(gr => { gr[9][0] = '위와 같이 공사를 시행했음을 확인합니다.'; });
const REMOVED = variant(gr => { gr.splice(7, 1); gr[7][7] = 350000; });
const setFile = (sh) => { ctx.__sh = jsonBytes(sh).toString('utf8'); vm.runInContext(`(()=>{const f=state.files.find(x=>x&&x.name===${JSON.stringify(C101)});f._file=new File([__sh],f.name);f.size=new TextEncoder().encode(__sh).length;})()`, ctx); };
const shas = () => run('return (state.quotes||[]).filter(q=>q&&q.stmt).map(q=>q.stmt.sha256||null);');
const trust = async (r) => { ctx.__ta = r.args; await runA('__hjStmtTrustedArgs.add(__ta.args||__ta);return 1;'); };
const prep = async (r) => { ctx.__pa = r.args; return runA('const P=await hjStmtApplyPrep(__pa);return {st:P.st,why:P.why,fix:P.fix||null,via:P.via||null};'); };
const dunAcc = [{ bank: '가상은행', no: '000-0000-0000', holder: '가상예금주' }];

(async () => {
  await test('① 넣으면 stmt.sha256 — 원본은 원본 바이트 · 폰은 카톡 승인 요청의 sha256 · 같은 원본 견적 모두 · 다른 원본은 안 건드림 (STAMP)', async () => {
    reset([fileRec(C101, G0)], pcFolder);
    assert.equal(await apply([stmt(C101, G0)]), 1);
    assert.deepEqual(shas(), [H0], 'PC — 원본 바이트 sha256');
    reset([fileRec(C101, G0, { nofile: true })]);
    assert.equal(await apply([stmt(C101, G0)]), 1);
    assert.deepEqual(shas(), [H0], '폰 — 봇이 읽은 파일의 sha256');
    // 같은 원본의 다른 현장 견적(옛 판으로 sha 없음)도 같은 값으로 · 다른 원본 견적은 그대로
    vm.runInContext(`(()=>{const q=JSON.parse(JSON.stringify(state.quotes[0]));q.id='Q2';q.project='가상숲마을';delete q.stmt.sha256;state.quotes.push(q);
      const o=JSON.parse(JSON.stringify(state.quotes[0]));o.id='Q3';o.stmt.src='작업내역서20261101_다른파일.xlsx';o.stmt.file=o.stmt.src;o.stmt.key=o.stmt.src+'#x';o.stmt.sha256='${'a'.repeat(64)}';state.quotes.push(o);})()`, ctx);
    dirty = 0;
    const res = run(`return hjStmtApply({src:${JSON.stringify(C101)},file:${JSON.stringify(C101)},groups:[],exclude:[],sha256:'${HC}'});`);
    assert.equal(res.stamped, 2);
    assert.deepEqual(shas(), [HC, HC, 'a'.repeat(64)], '같은 원본 둘 · 다른 원본 그대로');
    assert.equal(dirty, 1, '저장 표시');
    run(`return hjStmtApply({src:${JSON.stringify(C101)},file:${JSON.stringify(C101)},groups:[],exclude:[],sha256:'bad'});`);
    assert.deepEqual(shas(), [HC, HC, 'a'.repeat(64)], '64자 hex 가 아니면 안 씀');
  });

  await test("② 적힌 sha256 과 같으면 '이미' — 처리로만 (SAME)", async () => {
    reset([fileRec(C101, G0)], pcFolder);
    await apply([stmt(C101, G0)]);
    const R2 = stmt(C101, G0); await trust(R2);
    assert.deepEqual(await prep(R2), { st: 'same', why: '이미 넣은 내역서예요', fix: null, via: null });
    await apply([R2]);
    assert.ok(done().includes(R2.id)); assert.equal(quotes().length, 1);
  });

  await test('③ 넣은 뒤 같은 이름으로 바뀐 내역서 — 저절로 안 넣고 hold(stmt_review) · 📑 반영 열기 → 바뀐 줄 확인 → [반영] 뒤 새 sha256 · 폰도 같음 (CHANGED)', async () => {
    reset([fileRec(C101, G0)], pcFolder);
    await apply([stmt(C101, G0)]);
    setFile(CHANGED);
    const R2 = stmt(C101, CHANGED);
    assert.equal(await apply([R2]), 0, '저절로 넣지 않음');
    const h = held()[R2.id];
    assert.deepEqual([h.st, h.fix, h.why], ['hold', 'stmt_review', '넣은 뒤 같은 이름으로 바뀐 내역서예요 — 금액 바뀐 줄 1 · 새 줄 0'], JSON.stringify(h));
    assert.deepEqual([quotes(), done().includes(R2.id)], [[{ src: C101, total: 510000 }], false], '금액·처리 그대로');
    const v = await view([R2]);
    assert.match(v.rows[0], /data-fix="stmt_review"[^>]*>📑 반영 열기</);
    const n0 = modals.length;
    await withRoot(async () => { await v.btns.find(b => b.dataset.fix === 'stmt_review').onclick(); });
    const review = modals.slice(n0).find(m => /반영/.test(m.title) && m.btns.some(b => b.label === '반영'));
    assert.ok(review, '확인 창 ' + JSON.stringify(toasts));
    assert.ok(toasts.some(t => /^📑 넣은 뒤 같은 이름으로 바뀐 내역서예요/.test(t)), JSON.stringify(toasts));
    assert.ok(!done().includes(R2.id), '창만으로는 처리 안 함');
    await withRoot(async () => { await review.btns.find(b => b.label === '반영').fn(); });
    assert.deepEqual(quotes(), [{ src: C101, total: 520000 }], '바뀐 금액으로 바꿈(줄 하나 · 두 번 더하지 않음)');
    assert.deepEqual(shas(), [HC], '새 판 sha256');
    assert.ok(done().includes(R2.id));
    const R3 = stmt(C101, CHANGED); await trust(R3);
    assert.equal((await prep(R3)).st, 'same', '이제 같은 판은 이미');
    // 폰 — 원본 없이 봇 칸만: 같은 hold
    reset([fileRec(C101, G0, { nofile: true })]);
    await apply([stmt(C101, G0)]);
    const Rp = stmt(C101, CHANGED);
    assert.equal(await apply([Rp]), 0);
    assert.deepEqual([held()[Rp.id].st, held()[Rp.id].fix], ['hold', 'stmt_review']);
    assert.equal(quotes()[0].total, 510000);
  });

  await test('④ sha256 없는 옛 견적·카톡 승인이 아닌 요청은 이름 기준 그대로 — 이미 (LEGACY)', async () => {
    reset([fileRec(C101, G0)], pcFolder);
    await apply([stmt(C101, G0)]);
    vm.runInContext('state.quotes.forEach(q=>{if(q.stmt)delete q.stmt.sha256;});', ctx);
    setFile(CHANGED);
    const R2 = stmt(C101, CHANGED); await trust(R2);
    assert.deepEqual(await prep(R2), { st: 'same', why: '이미 넣은 내역서예요', fix: null, via: null }, '옛 견적');
    await apply([R2]);
    assert.ok(done().includes(R2.id)); assert.equal(quotes()[0].total, 510000, '두 번 넣지 않음');
    // sha 가 적힌 견적이어도 신뢰하지 않은 인자(링크·AI 비서)의 sha256 은 보지 않음
    vm.runInContext(`state.quotes.forEach(q=>{if(q.stmt)q.stmt.sha256='${H0}';});`, ctx);
    ctx.__ua = botArgs(C101, CHANGED);
    assert.deepEqual(run('const F=hjStmtApplyFind(__ua);return {applied:!!F.applied,changed:!!F.changed};'), { applied: true, changed: false });
    await trust({ args: ctx.__ua });
    assert.deepEqual(run('const F=hjStmtApplyFind(__ua);return {applied:!!F.applied,changed:!!F.changed};'), { applied: false, changed: true }, '카톡 승인 요청이면 바뀜');
  });

  await test('⑤ 바뀌었지만 줄이 그대로면 이미 · 새 파일에 없는 줄이 있으면 hold (NOLINES)', async () => {
    reset([fileRec(C101, G0)], pcFolder);
    await apply([stmt(C101, G0)]);
    setFile(COSMETIC);
    const R2 = stmt(C101, COSMETIC); await trust(R2);
    assert.deepEqual(await prep(R2), { st: 'same', why: '넣은 뒤 파일이 바뀌었지만 줄은 모두 이미 들어가 있어요', fix: null, via: 'file' });
    await apply([R2]); assert.ok(done().includes(R2.id));
    setFile(REMOVED);
    const R3 = stmt(C101, REMOVED);
    assert.equal(await apply([R3]), 0);
    assert.deepEqual([held()[R3.id].st, held()[R3.id].fix], ['hold', 'stmt_review']);
    assert.match(held()[R3.id].why, /^넣은 뒤 같은 이름으로 바뀐 내역서예요 — 금액 바뀐 줄 0 · 새 줄 0 · 새 파일에 없는 줄 1$/);
    assert.equal(quotes()[0].total, 510000, '지우지 않음');
  });

  await test('⑥ 공사내역서만인 묶음은 고객에게 보낼 공사 대금 안내 · 섞이면 협력사 글 그대로 (DUN)', async () => {
    reset();
    const TO = '가상마을 1동 1호';
    vm.runInContext(`state.quotes.push(hjStmtBuildQuote({src:'공사내역서20261120_가상.xlsx',file:'공사내역서20261120_가상.xlsx',doc:'공사내역서',to:${JSON.stringify(TO)},date:'2026-11-20',vat:'included',project:'시험현장',lines:[{d:'2026-11-18',loc:'욕실',work:'방수',amt:1100000}]}));
      state.payLog.push({stmt:'공사내역서20261120_가상.xlsx',project:'시험현장',amt:100000,d:'2026-11-25'});`, ctx);
    ctx.__acc = dunAcc;
    const L = run(`return hjStmtDunText(${JSON.stringify(TO)},__acc).split('\\n');`);
    assert.deepEqual(L.slice(0, 3), ['[만물인테리어] 공사 대금 안내', '안녕하세요, 고객님. 만물인테리어 ' + run('return COMPANY.owner;') + '입니다.', '맡겨 주신 공사의 공사내역서 금액 중 아직 입금 확인이 되지 않은 금액이 있어 안내드립니다.']);
    assert.ok(L.includes('· 11/20 공사내역서 · 공사 금액 1,100,000원 중 입금 100,000원 · 남은 금액 1,000,000원'), JSON.stringify(L));
    assert.ok(L.includes('입금계좌: 가상은행 000-0000-0000 (예금주 가상예금주)'));
    const all = L.join('\n');
    assert.ok(!/담당자님|일 지남|현장 \d+곳/.test(all), '협력사 말투·경과일·현장 수 없음 ' + all);
    assert.equal(run(`return hjStmtDunTitle(${JSON.stringify(TO)});`), '공사 대금 안내');
    // 같은 받는 분에 작업내역서가 섞이면 예전 협력사 글
    vm.runInContext(`state.quotes.push(hjStmtBuildQuote({src:'작업내역서20261121_가상.xlsx',file:'작업내역서20261121_가상.xlsx',doc:'작업내역서',to:${JSON.stringify(TO)},date:'2026-11-21',vat:'included',project:'시험현장',lines:[{d:'2026-11-19',loc:'주방',work:'수전',amt:200000}]}));`, ctx);
    const M = run(`return hjStmtDunText(${JSON.stringify(TO)},[]).split('\\n');`);
    assert.equal(M[0], '[만물인테리어] 작업내역서 미수 안내');
    assert.equal(M[1], TO + ' 담당자님, 아래 작업내역서 금액이 아직 입금 전으로 확인되어 안내드립니다.');
    assert.equal(run(`return hjStmtDunTitle(${JSON.stringify(TO)});`), '작업내역서 미수 안내');
  });

  assert.equal(writes, fetchAtBoot, '바깥 요청 없음');
  console.log('stmtsha-v635: ' + passed + '/6');
  if (passed !== 6) process.exit(1);
})().catch(e => { console.error('FAIL stmtsha-v635', e && e.stack || e); process.exit(1); });
