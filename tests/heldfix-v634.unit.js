/* v634 카톡 승인 요청 '안 들어간 까닭'·내역서 반영 손질 — v633(PR 246) 교차 검토(Gemini 4 Neon, 11/30)가 찾은 6가지 (단위 검사)
   ① 봇 칸으로 셈한 '줄이 모두 이미 들어감'(same)도 PC(dev folder)가 적은 hold·fail 이 있으면 저절로 처리하지 않음 — 예전엔 폰이 처리로 표시해 PC 까닭을 지웠고,
      카톡봇은 처리된 결재라 바뀐 파일을 다시 올리지 않았다 · PC 까닭이 없으면 예전처럼 처리 (SAME)
   ② 📑 반영 열기 — 원본이 있는 PC 에서 '요청 뒤에 바뀜'(fix pc)이면 단추가 보이고 지금 원본으로 확인 창이 열림([반영] → 처리·까닭 지움) ·
      원본 없는 폰은 그 PC 까닭에 단추 없이 글만, 확인 창도 안 열림(낡은 봇 칸) · 목록에 없는 파일·같은 이름 둘은 단추 없음 (REVIEW)
   ③ 50개 상한 — 51개 넘는 까닭을 깨우기마다 다시 셈해도 저장 표시가 늘지 않음(예전엔 51번째가 옛 것을 밀어내며 1~5분마다 저장) · 자리가 나면 새것이 들어감 (CAP)
   ④ 넣다가 실패(fail)한 요청은 요청함에서도 '⏸ 안 들어간 까닭'(예전엔 셈으로는 넣을 수 있어 '저절로 들어가요'로 보였다) (FAIL)
   ⑤ 폰의 '모르는 도구'(tool)·'넣다가 실패'(fail)는 PC 가 적은 것을 덮지 않음 — 두 기기가 번갈아 덮어 저장이 이어지지 않게 · 7일(old)은 그대로 덮음 (KEEP)
   ⑥ PC 가 원본은 열었는데 엑셀 모듈만 못 받으면 원본 바이트 sha256 이 요청과 같을 때만 봇 칸으로 — 다르면 hold(fix pc) (NOXLSX)
   틀은 stmtsheets-v633.unit.js(봇 칸·시험 자료 tests/fixtures/stmtgrid-v633)와 kakaostatus-v633.unit.js(요청함 가짜 뿌리)를 그대로. 실제 고객·주소 없음.
   변이(HJ_V634_MUTATION): same-unguarded 는 ①, no-orig-open·pc-no-button·phone-stale-open·miss-review-btn 은 ②, cap-churn·cap-always-changed 는 ③, fail-hidden 은 ④,
   tool-overwrites 는 ⑤, noxlsx-bot 은 ⑥ 에서 실패해야 한다. HJ_V634_BASELINE=<commit>(예: 5e07756 = v633) 은 ①에서. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
const FIX = path.join(__dirname, 'fixtures', 'stmtgrid-v633');
let html = process.env.HJ_V634_BASELINE
  ? execFileSync('git', ['show', process.env.HJ_V634_BASELINE + ':index.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  : fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const MUT = {
  'same-unguarded': ["  if(!P||(P.st!=='auto'&&P.st!=='same')||P.via!=='bot'||!q||typeof q.id!=='string')return P;", "  if(!P||P.st!=='auto'||P.via!=='bot'||!q||typeof q.id!=='string')return P;"],
  'no-orig-open': ['  if(!R.r&&R.orig){', '  if(false){'],
  'pc-no-button': ["if(P&&P.orig)fix='stmt_review';", ''],
  'phone-stale-open': ["if(e&&typeof e==='object'&&e.dev==='folder'&&e.st==='hold'&&e.fix==='pc'){toast(", 'if(false){toast('],
  'miss-review-btn': ["why:F.miss,fix:F.fix||'none'};", 'why:F.miss};'],
  'cap-churn': ['const had=id=>Object.prototype.hasOwnProperty.call(cur,id)?0:1;', 'const had=id=>0;'],
  'cap-always-changed': ['changed=nk.length!==Object.keys(cur).length||nk.some(id=>next[id]!==cur[id]);', 'changed=true;'],
  'fail-hidden': ["  if(!h){const e=hjKakaoHeldAll()[id];return e&&typeof e==='object'&&e.st==='fail'?e:null;}", '  if(!h)return null;'],
  'tool-overwrites': ["  if(n.st==='tool'||n.st==='fail')return e.dev==='folder';", ''],
  'noxlsx-bot': ['if(h!==a.sha256)return {bad:', 'if(false)return {bad:']
};
if (process.env.HJ_V634_MUTATION) {
  const m = MUT[process.env.HJ_V634_MUTATION]; assert.ok(m, 'unknown mutation ' + process.env.HJ_V634_MUTATION);
  assert.equal(html.split(m[0]).length, 2, 'mutation anchor ' + process.env.HJ_V634_MUTATION); html = html.replace(m[0], () => m[1]);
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
async function test(name, fn) { await fn(); passed++; console.log('PASS heldfix-v634 ' + name); }

(async () => {
  await test("① 봇 칸 '줄이 모두 이미 들어감'도 PC 까닭이 있으면 처리 안 함 · 없으면 예전처럼 처리 (SAME)", async () => {
    // 폰 — 같은 줄이 다른 이름 파일(사본)로 이미 들어가 있음: 이름은 '아직 안 넣음'이지만 봇 칸의 줄은 모두 장부에 있다
    reset([fileRec(C101, GC[C101], { nofile: true })]);
    assert.equal(await apply([stmt(COPY, GC[C101])]), 1, '전제: 사본 이름으로 같은 줄이 들어감');
    const R1 = stmt(C101, GC[C101]);
    ctx.__R1 = R1; await runA('__hjStmtTrustedArgs.add(__R1.args);return 1;');
    const P = await runA('const P=await hjStmtApplyPrep(__R1.args);return {st:P.st,via:P.via,why:P.why};');
    assert.deepEqual(P, { st: 'same', via: 'bot', why: '줄이 모두 이미 들어가 있어요' }, '전제: 폰은 봇 칸으로 same');
    // PC 가 '원본이 요청 뒤에 바뀜'을 적어 두었다 → 폰은 처리로 표시하지 않고 PC 까닭을 그대로 둔다
    putHeld({ [R1.id]: pcStale() }); dirty = 0;
    assert.equal(await apply([R1]), 0);
    assert.ok(!done().includes(R1.id), '처리로 표시하지 않음(카톡봇이 바뀐 파일을 다시 올릴 수 있게) ' + JSON.stringify(done()));
    assert.deepEqual(held()[R1.id], pcStale(), 'PC 까닭 그대로');
    assert.equal(dirty, 0, '바뀐 것 없음 — 저장 표시 0');
    assert.equal(quotes().length, 1, '줄을 다시 넣지 않음');
    // PC 의 fail 도 같다
    putHeld({ [R1.id]: pcStale({ st: 'fail', why: '넣다가 실패', fix: 'stmt_review' }) });
    assert.equal(await apply([R1]), 0); assert.ok(!done().includes(R1.id));
    // PC 까닭이 없으면(또는 폰이 적은 것이면) 예전처럼 '이미'로 처리
    putHeld({ [R1.id]: pcStale({ dev: 'nofolder' }) });
    await apply([R1]);
    assert.ok(done().includes(R1.id), '폰이 적은 까닭은 막지 않음 — 처리');
    assert.deepEqual(held(), {}, '처리했으니 까닭도 지움');
    // 원본으로 이미 넣은 이름(F.applied)의 same 은 via 가 없어 PC 까닭과 상관없이 처리(두 번 넣지 않음)
    const R2 = stmt(COPY, GC[C101]);
    putHeld({ [R2.id]: pcStale() });
    await apply([R2]);
    assert.ok(done().includes(R2.id), '이미 넣은 이름은 처리');
  });

  await test('② 📑 반영 열기 — PC 는 원본으로 열림 · 폰은 PC 의 원본 바뀜에 단추·확인 창 없음 · 못 여는 까닭엔 단추 없음 (REVIEW)', async () => {
    // PC — 원본이 요청 뒤에 바뀜: 저절로는 안 넣고 까닭 fix 'pc' · 요청함에 📑 반영 열기 → 지금 원본으로 확인 창
    reset([fileRec(C101, CHANGED)], pcFolder);
    const Rq = stmt(C101, GC[C101]);
    assert.equal(await apply([Rq]), 0);
    assert.deepEqual([held()[Rq.id].st, held()[Rq.id].why, held()[Rq.id].fix, held()[Rq.id].dev], ['hold', STALE_WHY, 'pc', 'folder']);
    const v = await view([Rq]);
    assert.match(v.rows[0], /⏸ 안 들어간 까닭: 원본이 요청 뒤에 바뀌었어요/);
    assert.match(v.rows[0], /data-fix="stmt_review"[^>]*>📑 반영 열기</, '원본 있는 PC 는 단추');
    const n0 = modals.length;
    await withRoot(async () => { await v.btns.find(b => b.dataset.fix === 'stmt_review').onclick(); });
    const review = modals.slice(n0).find(m => /공사내역서 반영/.test(m.title) && m.btns.some(b => b.label === '반영'));
    assert.ok(review, '확인 창이 열림 ' + JSON.stringify(toasts));
    assert.ok(toasts.some(t => /^📑 원본이 요청 뒤에 바뀌었어요\(카톡봇이 읽은 파일과 내용이 달라요\) — 지금 원본으로 열어요/.test(t)), JSON.stringify(toasts));
    assert.deepEqual(done(), [], '창만으로는 처리 안 함');
    await withRoot(async () => { await review.btns.find(b => b.label === '반영').fn(); });
    assert.deepEqual(quotes(), [{ src: C101, total: 520000 }], '지금 원본(고친 금액)으로 들어감');
    assert.ok(done().includes(Rq.id), '[반영] 뒤 처리'); assert.ok(!held()[Rq.id], '까닭 지움');
    // 폰 — 같은 요청에 PC 까닭(원본 바뀜, fix pc): 단추 없이 글 · 확인 창도 안 열림(낡은 봇 칸)
    reset([fileRec(C101, GC[C101], { nofile: true })], () => putHeld({ [Rq.id]: pcStale() }));
    const Rp = Object.assign({}, Rq, { args: botArgs(C101, GC[C101]) });
    assert.equal(await apply([Rp]), 0);
    const vp = await view([Rp]);
    assert.ok(!/data-fix="stmt_review"/.test(vp.rows[0]), '폰은 단추 없음 ' + vp.rows[0]);
    assert.match(vp.rows[0], /data-kakao-fix="pc"[^>]*>→ PC\(만물 폴더 연결\)에서 들어가요/);
    const m0 = modals.length;
    ctx.__a = Rp.args; ctx.__id = Rp.id;
    assert.equal(await runA('return await hjStmtApplyReview(__a,{reqId:__id,snapLabel:"시험"});'), false);
    assert.equal(modals.length, m0, '확인 창 안 열림');
    assert.match(toasts[toasts.length - 1], /원본을 가진 PC 가 이 내역서가 요청 뒤에 바뀐 것을 찾았어요/);
    // PC 까닭이 '현장 후보 여럿' 같은 것(fix stmt_review)이면 폰에서도 열림 — 봇 칸 = 원본
    putHeld({ [Rp.id]: pcStale({ why: '‘시험현장 101동 101호’ 현장 후보가 여럿', fix: 'stmt_review' }) });
    assert.equal(await runA('return await hjStmtApplyReview(__a,{reqId:__id,snapLabel:"시험"});'), true, '폰도 열림');
    assert.equal(modals.length, m0 + 1);
    // 확인 창을 못 여는 까닭 — 목록에 없는 파일(fix pc)·같은 이름 둘(fix none)은 단추 없음
    reset([fileRec(C101, GC[C101], { nofile: true }), fileRec(C101, GC[C101], { nofile: true, prefix: '견적서/' })]);
    const Rt = stmt('공사내역서_양식.xlsx', GC[C101]), Rd = stmt(C101, GC[C101]);
    await apply([Rt, Rd]);
    assert.deepEqual([held()[Rt.id].fix, held()[Rd.id].fix], ['pc', 'none'], JSON.stringify(held()));
    const vm2 = await view([Rt, Rd]);
    assert.ok(vm2.rows.every(r => !/data-fix="stmt_review"/.test(r)), '단추 없음');
    assert.match(vm2.rows[1], /data-kakao-fix="none"/);
  });

  await test('③ 50개 상한 — 넘는 까닭을 거듭 셈해도 저장 표시가 늘지 않음 · 자리가 나면 새것 (CAP)', async () => {
    reset();
    const olds = Array.from({ length: 55 }, (_, i) => R('add_schedule', { title: '가상 옛 일정 ' + i, date: '2026-12-03' }, { approved: stamp(8 * D) }));
    await apply(olds);
    const first = held(), d1 = dirty;
    assert.equal(Object.keys(first).length, 50); assert.equal(d1, 1, '처음 한 번');
    for (let k = 1; k <= 3; k++) {   // 5분마다 깨우기 — 같은 55건
      ctx.__T__ = T0 + k * 6 * MIN;
      await apply(olds);
    }
    assert.equal(dirty, d1, '저장 표시 늘지 않음(예전엔 깨우기마다 한 번)');
    assert.deepEqual(held(), first, '같은 50개 · at 그대로');
    // 적힌 것 하나가 처리되면 그 자리에 새것이 들어감 — 한 번
    const gone = Object.keys(first)[0];
    vm.runInContext(`state.claudeDone.push(${JSON.stringify(gone)});`, ctx);
    ctx.__T__ = T0 + 30 * MIN;
    await apply(olds);
    const now = held();
    assert.equal(Object.keys(now).length, 50); assert.ok(!now[gone]);
    assert.equal(Object.keys(now).filter(id => !first[id]).length, 1, '새것 하나');
    assert.equal(dirty, d1 + 1);
    await apply(olds); assert.equal(dirty, d1 + 1, '다시 셈해도 그대로');
  });

  await test("④ 넣다가 실패한 요청은 요청함에서도 '⏸ 안 들어간 까닭' (FAIL)", async () => {
    reset();
    const F = R('add_schedule', { title: '없는 날짜 일정', date: '2026-02-30' }), ok = R('add_schedule', { title: '곧 들어갈 일정', date: '2026-12-08' });
    await apply([F]);
    assert.equal(held()[F.id].st, 'fail', '전제: 실패로 적힘');
    const v = await view([F, ok]);
    assert.match(v.rows[0], /data-kakao-held="fail"/); assert.match(v.rows[0], /⏸ 안 들어간 까닭: /);
    assert.ok(!/저절로 들어가요/.test(v.rows[0]), '실패한 요청을 저절로 들어간다고 하지 않음');
    assert.match(v.rows[0], /data-kakao-fix="none"/);
    assert.match(v.rows[1], /📲 카톡에서 승인됨 · 저절로 들어가요/, '까닭 없는 것은 그대로');
  });

  await test('⑤ 폰의 tool·fail 은 PC 가 적은 것을 덮지 않음 · old 는 덮음 (KEEP)', async () => {
    const K = (e, n) => run(`return hjKakaoHeldKeep(${JSON.stringify(e)},${JSON.stringify(n)});`);
    const E = (st, dev, why = 'PC', fix = 'stmt_review') => ({ st, why, fix, dev });
    assert.equal(K(E('hold', 'folder'), E('tool', 'nofolder', '모르는 도구', 'reload')), true);
    assert.equal(K(E('wait', 'folder', '사진', 'photos'), E('fail', 'nofolder', '폰 실패', 'none')), true);
    assert.equal(K(E('fail', 'folder', 'PC 실패', 'none'), E('fail', 'nofolder', '폰 실패', 'none')), true);
    assert.equal(K(E('hold', 'nofolder'), E('fail', 'nofolder', '폰 실패', 'none')), false, '폰끼리는 덮음');
    assert.equal(K(E('hold', 'folder'), E('old', 'nofolder', '7일', 'reapprove')), false, 'old 는 어느 기기든 같은 사실');
    assert.equal(K(E('tool', 'nofolder', '모르는 도구', 'reload'), E('hold', 'folder')), false, 'PC 것은 덮음');
    // 실제 깨우기 — PC 가 적은 hold 를 옛 판 폰(그 도구를 모름 → tool)이 덮지 않아 저장 표시 0
    const T = R('set_stage', { project: '가상숲마을', stage: '완료' });
    reset([], () => putHeld({ [T.id]: { st: 'hold', why: 'PC 가 적은 까닭', fix: 'name', at: '2026-11-30T01:00:00.000Z', dev: 'folder' } }));
    await apply([T]);
    assert.equal(held()[T.id].dev, 'folder'); assert.equal(dirty, 0);
  });

  await test('⑥ 엑셀 모듈만 못 받은 PC — 원본 바이트 sha256 이 같을 때만 봇 칸 · 다르면 hold (NOXLSX)', async () => {
    reset([fileRec(C101, CHANGED)], () => { pcFolder(); ctx.ensureXLSX = () => Promise.reject(new Error('CDN 오류')); });
    const R1 = stmt(C101, GC[C101]);
    assert.equal(await apply([R1]), 0, '바뀐 원본 — 낡은 봇 칸으로 넣지 않음');
    assert.deepEqual([quotes(), done()], [[], []]);
    assert.deepEqual([held()[R1.id].st, held()[R1.id].why, held()[R1.id].fix], ['hold', STALE_WHY, 'pc']);
    reset([fileRec(C101, GC[C101])], () => { pcFolder(); ctx.ensureXLSX = () => Promise.reject(new Error('CDN 오류')); });
    const R2 = stmt(C101, GC[C101]);
    assert.equal(await apply([R2]), 1, '같은 원본 — 같은 바이트에서 봇이 읽은 칸으로 넣음');
    assert.deepEqual(quotes(), [{ src: C101, total: 510000 }]);
    ctx.ensureXLSX = realEnsureXLSX;
  });

  assert.equal(writes, fetchAtBoot, '바깥 요청 없음');
  console.log('heldfix-v634: ' + passed + '/6');
  if (passed !== 6) process.exit(1);
})().catch(e => { console.error('FAIL heldfix-v634', e && e.stack || e); process.exit(1); });
