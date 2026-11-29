/* v633 📑 내역서 반영(stmt_apply)을 만물 폴더 권한 없이 — 카톡봇이 읽어 보낸 칸(args.sheets)으로 (단위 검사)
   대표 승인(11/29 B) "PC 만물 폴더 권한에 덜 매이게". 카톡봇 v1.9.33(mmbot/xlsxgrid.py)이 PC 에서 내역서 엑셀을 SheetJS 0.18.5 와 똑같이 읽어
   카톡 승인 요청에 {sha256, size, mtime, sheets:[{name,grid}], sheetsSha256, reader} 를 싣는다(설정 stmtGrids). 칸이 없으면 예전처럼 원본이 있는 PC 가 넣는다.
   ① 판 맞춤 — HJ_STMT_GRID_READER === 봇 READER('mmbot-xlsxgrid/sheetjs-0.18.5') · _CDN.xlsx 의 xlsx@판 === HJ_STMT_SHEETJS === 봇 SHEETJS · 읽기 옵션 그대로 ·
      CDN 판만 바뀌면 칸을 안 씀 (PIN)
   ② 봇 ↔ 현장웹 같은 글 — 봇 파이썬 코드가 만든 args(시험 파일 synA·synB·synC)의 sheetsSha256 이 현장웹 JSON.stringify(sheets) 의 sha256 과 바이트까지 같다 ·
      진짜 SheetJS 0.18.5 가 읽은 칸과 봇 칸이 같다 · 엑셀 바이트 sha256·크기 · 이스케이프·숫자 꼴(따옴표·역슬래시·제어 글자·U+2028·이모지·소수·큰 정수) (CROSS)
   ③ 원본 없는 기기(폰) — 봇 칸으로 저절로 넣음(안전판 먼저 · claudeDone · '공사내역서' · 받는 분·날짜) · 이 기기 목록에 없는 새 파일도 · 미리보기에 '카톡봇이 읽은 내용' (PHONE)
   ④ 봇 칸을 못 쓰면 예전처럼 기다림 — 칸 없음(예전 글 그대로)·noSheets 까닭·읽은 방식 다름·확인값 다름·sha256 없음·꼴 이상(셀 객체·행이 배열 아님·NaN)·너무 큼 · 안전판 0 (WAIT)
   ⑤ 원본이 있는 기기(PC) — 원본이 정본: sha256 같으면 원본으로(via file) · 요청 뒤에 바뀜(sha256 다름)·봇 칸 ≠ 원본 칸이면 애매함(hold — 조용히 안 넘김) ·
      진짜 엑셀 바이트(synB)도 원본·봇 칸이 같으면 그대로 · 목록의 같은 이름 파일 크기가 다르면 폰도 hold (PC)
   ⑥ 이름 — 이미 넣은 이름은 '이미'(폰·PC) · 같은 이름 파일 둘은 그대로 애매함 · 양식 파일은 목록 밖이면 안 넣음 (FIND)
   ⑦ PC 가 적은 hold·fail(dev folder)이 있으면 폰은 봇 칸으로 저절로 넣지 않음 · 폰이 적은 것은 막지 않음 (GUARD)
   ⑧ C 회귀 — 봇이 만든 공사내역서(design-1933 run5 — 시험현장, 공급자 칸은 가짜로 바꿈) 두 장: 수신 이름 없음·있음, 28줄, 비고 줄 —
      doc '공사내역서' · 합계 = 줄 합 · 경고 없음 · 위치 = 현장명 · 날짜 = 공사일자 · 단위·수량·단가가 줄 note · 현장이 있으면 hjStmtApplyPlan why '' (GONGSA)
   ⑨ 칸은 카톡 승인 요청에서만 — 링크·붙여넣기·AI 비서 인자의 칸은 무시(누구나 만들 수 있다) · 폰에서 📑 확인 창(카톡 승인 요청) (TRUST)
   시험 자료(tests/fixtures/stmtgrid-v633): syn*.xlsx·sheetjs_grids.json 은 카톡봇 저장소의 합성 시험 파일과 진짜 SheetJS 0.18.5(현장웹 _CDN.xlsx 와 같은 파일·SRI)로 읽은 칸,
   bot_args.json·bot_escapes.json 은 카톡봇 mmbot/xlsxgrid.py(stmt_payload·sheets_json)를 그대로 돌려 만든 값, gongsa_c.json 은 봇이 만든 합성 공사내역서의 칸(공급자 칸 가짜).
   실제 고객·주소·내역서 없음. 브라우저 없이 돈다(stmtapply-v631.unit.js 와 같은 틀 — 엑셀 라이브러리는 가짜: JSON 이면 그 격자, 진짜 엑셀이면 sheetjs_grids.json 의 칸).
   변이(HJ_V633_SHEETS_MUTATION): readsheets-opts·cdn-unpinned 은 ①, reader-loose·no-sheets-sha·no-shape·no-size-cap·no-hex-sha256 은 ④, find-miss·via-line 은 ③,
   no-file-sha·no-grid-cmp·no-size-guard 는 ⑤, guard-off 는 ⑦, trust-any 는 ⑨ 에서 실패해야 한다. HJ_V633_SHEETS_BASELINE=<commit>(예: d67c33a = v632) 은 ①에서. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
const FIX = path.join(__dirname, 'fixtures', 'stmtgrid-v633');
let html = process.env.HJ_V633_SHEETS_BASELINE
  ? execFileSync('git', ['show', process.env.HJ_V633_SHEETS_BASELINE + ':index.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  : fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const MUT = {
  'readsheets-opts': ["grid:XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,blankrows:false,defval:'',raw:true})}))};", "grid:XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,blankrows:false,defval:'',raw:false})}))};"],
  'cdn-unpinned': ["if(a.reader!==HJ_STMT_GRID_READER||String(_CDN.xlsx.src).indexOf('/xlsx@'+HJ_STMT_SHEETJS+'/')<0)return", 'if(a.reader!==HJ_STMT_GRID_READER)return'],
  'reader-loose': ["if(a.reader!==HJ_STMT_GRID_READER||", "if(!/sheetjs-0\\.18\\.5$/.test(String(a.reader))||"],
  'no-sheets-sha': ["if(!HJ_HEX64.test(String(a.sheetsSha256||''))||await documentHash(u8)!==a.sheetsSha256)return {skip:", 'if(false)return {skip:'],
  'no-shape': ["for(const c of row){const t=typeof c;if(!(t==='string'||t==='boolean'||c===null||(t==='number'&&Number.isFinite(c))))return odd;}", ''],
  'no-size-cap': ['HJ_STMT_SHEETS_JSON_MAX=256*1024;', 'HJ_STMT_SHEETS_JSON_MAX=1e9;'],
  'no-hex-sha256': ["  if(!HJ_HEX64.test(String(a.sha256||'')))return {skip:'봇이 보낸 파일 확인값이 없어요'};\n", ''],
  'find-miss': ["  if(!hit.length&&a.sheets!=null&&__hjStmtTrustedArgs.has(a)&&!/양식|서식|템플릿/.test(name))return {f:null,name,...C};", ''],   // v635 같은 이름 수정본 표시(C)가 붙음
  'via-line': ["    if(P.via==='bot'&&r)out.push(", '    if(false)out.push('],
  'no-file-sha': ["if(a&&HJ_HEX64.test(String(a.sha256||''))&&await documentHash(R.buf)!==a.sha256)return {bad:", 'if(false)return {bad:'],
  'no-grid-cmp': ['    if(A.sheets&&JSON.stringify(R.sheets)!==A.js){', '    if(false){'],
  'no-size-guard': ['    if(f&&Number(a.size)>0&&Number(f.size)>0&&Number(f.size)!==Number(a.size))return {bad:', '    if(false)return {bad:'],
  'guard-off': ["  if(!P||(P.st!=='auto'&&P.st!=='same')||P.via!=='bot'||!q||typeof q.id!=='string')return P;", '  return P;'],   // v634 same 도 막음
  'trust-any': ["  if(!__hjStmtTrustedArgs.has(a))return {skip:'카톡에서 승인한 요청만 봇이 읽은 칸을 써요'};\n", '']
};
if (process.env.HJ_V633_SHEETS_MUTATION) {
  const m = MUT[process.env.HJ_V633_SHEETS_MUTATION]; assert.ok(m, 'unknown mutation ' + process.env.HJ_V633_SHEETS_MUTATION);
  assert.equal(html.split(m[0]).length, 2, 'mutation anchor ' + process.env.HJ_V633_SHEETS_MUTATION); html = html.replace(m[0], () => m[1]);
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

// 시험 자료
const BOT = JSON.parse(fs.readFileSync(path.join(FIX, 'bot_args.json'), 'utf8'));
const ESC = JSON.parse(fs.readFileSync(path.join(FIX, 'bot_escapes.json'), 'utf8'));
const SJ = JSON.parse(fs.readFileSync(path.join(FIX, 'sheetjs_grids.json'), 'utf8'));
const GC = JSON.parse(fs.readFileSync(path.join(FIX, 'gongsa_c.json'), 'utf8'));
const SYN = ['synA_openpyxl.xlsx', 'synB_excel.xlsx', 'synC_handxml.xlsx'];
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const SJ_BY_SHA = new Map(Object.values(SJ.files).map(f => [f.sha256, f.sheets]));

// 가짜 엑셀 — JSON 바이트면 그 격자, 진짜 엑셀(zip)이면 진짜 SheetJS 가 읽은 칸(sheetjs_grids.json — 바이트 sha256 으로 찾음)
ctx.XLSX = {
  read: u8 => {
    const b = Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength);
    const j = b[0] === 0x50 && b[1] === 0x4b ? SJ_BY_SHA.get(sha(b)) : JSON.parse(b.toString('utf8'));
    if (!j) throw new Error('모르는 엑셀');
    return { SheetNames: j.map(s => s.name), Sheets: Object.fromEntries(j.map(s => [s.name, s.grid])) };
  },
  utils: { sheet_to_json: ws => JSON.parse(JSON.stringify(ws)) }
};

// 도장 시각은 카톡봇처럼 지역 시각 'YYYY-MM-DDTHH:MM'
const T0 = Date.UTC(2026, 10, 29, 3, 0, 0), TODAY = '2026-11-29';
const p2 = n => String(n).padStart(2, '0');
const at = ms => { const d = new Date(ms); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`; };
const MIN = 60 * 1000;
let seq = 0;
const stamp = () => ({ via: 'kakao', at: at(T0 - 5 * MIN), item: 1200 });
const req = (args, extra) => Object.assign({ id: 'kb-20261129-120000-a' + (1200 + (++seq)), tool: 'stmt_apply', args, why: '카톡봇 내역서 반영', approved: stamp() }, extra || {});

// 봇이 실을 args — 칸(sheets)의 sheetsSha256 은 봇처럼 sha256(UTF-8 JSON) (② 에서 파이썬 값과 같음을 확인한다)
const C101 = '공사내역서20261129_시험현장_101동101호.xlsx', C102 = '공사내역서20261129_시험현장_102동202호.xlsx';
const jsonBytes = sh => Buffer.from(JSON.stringify(sh), 'utf8');   // 가짜 엑셀의 '원본 파일' 바이트
function botArgs(file, sh, o = {}) {
  const js = JSON.stringify(sh.map(s => ({ name: s.name, grid: s.grid })));
  return Object.assign({ file, sha256: sha(jsonBytes(sh)), size: jsonBytes(sh).length, mtime: '2026-11-29T00:00:00+00:00', sheets: JSON.parse(js), sheetsSha256: sha(Buffer.from(js, 'utf8')), reader: BOT.reader }, o);
}
let fid = 0;
const fileRec = (name, sh, opt = {}) => Object.assign({ id: 'SF' + (++fid), name, prefix: opt.prefix || '작업내역서/', kind: 'other', ext: 'xlsx', size: opt.size != null ? opt.size : (sh ? jsonBytes(sh).length : 100), when: new Date('2026-11-20T01:00:00Z') },
  opt.nofile || !sh ? {} : { _file: new File([opt.bytes || jsonBytes(sh)], name) });

let relayLog = [], fileJson = { requests: [] };
ctx.relayCall = (action) => {
  relayLog.push(action);
  if (action === 'listFiles') return Promise.resolve({ ok: true, files: [{ id: 'FREQ1', name: '클로드_요청함.json', modifiedAt: '2026-11-29T03:00:00Z' }] });
  if (action === 'download') return Promise.resolve({ ok: true, dataB64: Buffer.from(JSON.stringify(fileJson), 'utf8').toString('base64') });
  return Promise.resolve({ ok: false, message: 'unexpected ' + action });
};
let toasts = [], snaps = [], modals = [], dirty = 0;
ctx.toast = (t) => { toasts.push(String(t)); };
ctx.openModal = (title, body, btns) => { modals.push({ title: String(title), body: String(body || ''), btns: btns || [] }); };
ctx.closeModal = () => {}; ctx.render = () => {}; ctx.markDirty = () => { dirty++; };
ctx.hjSnapshot = (label) => { snaps.push({ label: String(label), quotes: vm.runInContext('(state.quotes||[]).length', ctx) }); return Promise.resolve(true); };
ctx.__hjRelayBootDone = Promise.resolve();
ctx.__T__ = T0;
vm.runInContext('Date.now=()=>globalThis.__T__;', ctx);
const realLocalDate = ctx.localDate;
ctx.localDate = d => (d === undefined ? TODAY : realLocalDate(d));
const PJS = ['시험현장', '가상숲마을'];
function reset(stmtFiles, extra) {
  relayLog = []; toasts = []; snaps = []; modals = []; warns = []; dirty = 0; store.clear(); ctx.__T__ = T0;
  ctx.__seedFiles = PJS.map((p, i) => ({ id: 'PH' + i, name: 'ph' + i + '.jpg', ext: 'jpg', kind: 'photo', project: p, when: new Date('2026-11-14T01:00:00Z') })).concat(stmtFiles || []);
  vm.runInContext(`__hjCinbox={at:0,result:null,items:null,dismissed:null};__hjCinboxArmed=true;__hjStmtApplyMemo.clear();__tabStale=false;state._demo=false;state.claudeDone=[];
    state.projects=${JSON.stringify(PJS.map(name => ({ name, stage: 1, received: 0, phases: [] })))};state.aiOps=null;state.dirHandle=null;
    state.files=__seedFiles;state.quotes=[];state.payLog=[];state.schedule=[];state.notes=[];state.expenses=[];state.goals={};
    __relay.url='https://script.google.com/macros/s/AKfyTEST/exec';__relay.token='TEST-RELAY-TOKEN';`, ctx);
  if (extra) extra();
}
const quotes = () => run('return (state.quotes||[]).filter(q=>q&&q.stmt).map(q=>({project:q.project,src:q.stmt.src,doc:q.stmt.doc,to:q.stmt.to,date:q.stmt.date,total:quoteCalc(q).total,n:q.stmt.lines.length,d:q.stmt.lines[0].d}));');
const done = () => run('return state.claudeDone.slice();');
const apply = (reqs, via = 'drive') => runA(`return await hjKakaoAutoApply({ok:true,via:${JSON.stringify(via)},requests:${JSON.stringify(reqs)}});`);
const held = () => run('return hjKakaoHeldAll();');
const putToasts = () => toasts.filter(t => /카톡에서 승인한/.test(t));
// 앱 VM 안에서 args 를 카톡 승인 요청 것으로 표시하고 읽기(hjStmtArgSheets·hjStmtApplyRead 를 바로 부를 때)
const trusted = (a) => { ctx.__a = a; return vm.runInContext('__hjStmtTrustedArgs.add(__a),__a', ctx); };

let passed = 0;
async function test(name, fn) { await fn(); passed++; console.log('PASS stmtsheets-v633 ' + name); }

(async () => {
  await test('① 판 맞춤 — 봇 READER·SHEETJS = 현장웹 상수 = _CDN.xlsx 판 · 읽기 옵션 그대로 · CDN 판만 바뀌면 칸을 안 씀 (PIN)', async () => {
    const [reader, ver, src] = run('return [HJ_STMT_GRID_READER,HJ_STMT_SHEETJS,_CDN.xlsx.src];');
    assert.equal(reader, BOT.reader, '봇 xlsxgrid.READER 와 글자 그대로');
    assert.equal(reader, 'mmbot-xlsxgrid/sheetjs-0.18.5');
    assert.equal(ver, BOT.sheetjs, '봇 xlsxgrid.SHEETJS'); assert.equal(ver, SJ.version, '시험 칸을 만든 SheetJS 판');
    assert.equal((src.match(/\/xlsx@([\d.]+)\//) || [])[1], ver, '_CDN.xlsx 판을 올리면 봇 SHEETJS·HJ_STMT_SHEETJS 도 같이 올려야 한다(이 검사가 떨어진다)');
    // 봇이 그대로 옮긴 읽기(XLSX.read 옵션·sheet_to_json 옵션) — 바꾸면 봇 칸과 갈라진다
    const body = run('return hjStmtReadSheets.toString();');
    assert.ok(body.includes("XLSX.read(new Uint8Array(buf),{type:'array'})"), body);
    assert.ok(body.includes("XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,blankrows:false,defval:'',raw:true})"), body);
    assert.ok(run('return hjStmtReadFile.toString();').includes('hjStmtReadSheets(file)'), '📑 반영도 같은 읽기');
    // CDN 판만 바뀌면(봇은 0.18.5 그대로) 칸을 쓰지 않는다
    const a = trusted(botArgs(C101, GC[C101]));
    assert.ok((await runA('return await hjStmtArgSheets(__a);')).sheets, '지금은 씀');
    vm.runInContext("__cdnOld=_CDN.xlsx.src;_CDN.xlsx.src=_CDN.xlsx.src.replace('xlsx@0.18.5','xlsx@0.19.3');", ctx);
    try { assert.match((await runA('return await hjStmtArgSheets(__a);')).skip, /봇이 읽은 방식\(mmbot-xlsxgrid\/sheetjs-0\.18\.5\)이 이 현장웹과 달라요/); }
    finally { vm.runInContext('_CDN.xlsx.src=__cdnOld;', ctx); }
    assert.ok(a);
  });

  await test('② 봇 ↔ 현장웹 같은 글 — 봇 파이썬이 만든 sheetsSha256 = 현장웹 JSON.stringify 의 sha256 · 진짜 SheetJS 칸 = 봇 칸 · 엑셀 바이트 · 이스케이프·숫자 꼴 (CROSS)', async () => {
    assert.deepEqual(Object.keys(BOT.args), SYN);
    for (const name of SYN) {
      const a = BOT.args[name], bytes = fs.readFileSync(path.join(FIX, name));
      assert.equal(sha(bytes), a.sha256, name + ' 엑셀 바이트 sha256(PC 가 원본과 견주는 값)');
      assert.equal(bytes.length, a.size, name + ' 크기');
      assert.equal(a.reader, BOT.reader);
      const js = JSON.stringify(a.sheets);
      assert.equal(sha(Buffer.from(js, 'utf8')), a.sheetsSha256, name + ' — JS 로 다시 쓴 칸 글이 봇 파이썬 json.dumps 와 바이트까지 같다');
      assert.equal(JSON.stringify(SJ.files[name].sheets), js, name + ' — 진짜 SheetJS 0.18.5 칸 = 봇 칸');
      assert.equal(SJ.files[name].sheetsSha256, a.sheetsSha256, name + ' — 진짜 SheetJS 를 돌린 node 의 sha256 = 봇');
      // 앱(VM) 의 hjStmtArgSheets 도 같은 값을 받는다(앱 documentHash · TextEncoder)
      trusted(JSON.parse(JSON.stringify(a)));
      const got = await runA('const A=await hjStmtArgSheets(__a);return {skip:A.skip||"",js:A.js||""};');
      assert.deepEqual(got, { skip: '', js }, name);
    }
    // 숫자 꼴: 소수(46346.57326388889)·반올림 꼴(150000.5)·음수·정수 꼴 실수(봇은 정수로) · 참거짓 · 줄바꿈(\r\n) · null(#NULL!)
    assert.ok(JSON.stringify(BOT.args['synA_openpyxl.xlsx'].sheets).includes('46346.57326388889,'));
    assert.ok(JSON.stringify(BOT.args['synC_handxml.xlsx'].sheets).includes('[null,"",0,""]'));
    // 이스케이프 — 파이썬 json.dumps(ensure_ascii=False, separators=(',',':')) 글 = JS JSON.stringify 글
    assert.equal(JSON.stringify(ESC.sheets), ESC.json, '따옴표·역슬래시·제어 글자·U+2028·이모지·소수·큰 정수까지 같은 글');
    assert.equal(sha(Buffer.from(JSON.stringify(ESC.sheets), 'utf8')), ESC.sheetsSha256);
    for (const k of ['\\"', '\\\\', '\\u0001\\b\\t\\n\\u000b\\f\\r\\u001f', '  ', '😀', '0.00030000000000000003', '9007199254740991', '2500000000000000', '1000000000000000.5', ',0,1,'])
      assert.ok(ESC.json.includes(k), '이스케이프 시험 값이 들어 있음: ' + k);
    trusted({ file: 'x.xlsx', sha256: 'a'.repeat(64), sheets: ESC.sheets, sheetsSha256: ESC.sheetsSha256, reader: BOT.reader });
    assert.equal((await runA('const A=await hjStmtArgSheets(__a);return A.js||A.skip;')), ESC.json, '앱도 같은 글·같은 확인값');
  });

  await test("③ 원본 없는 기기(폰) — 봇 칸으로 저절로 · 이 기기 목록에 없는 새 파일도 · 미리보기 '카톡봇이 읽은 내용' (PHONE)", async () => {
    // 목록에는 있지만 원본을 못 여는 폰
    reset([fileRec(C101, GC[C101], { nofile: true })]);
    const R = req(botArgs(C101, GC[C101]));
    fileJson = { requests: [R] };
    assert.equal(await runA('return await hjKakaoAutoTick();'), true);
    assert.deepEqual(quotes(), [{ project: '시험현장', src: C101, doc: '공사내역서', to: '시험현장 101동 101호', date: '2026-11-29', total: 510000, n: 2, d: '2026-11-27' }], '봇 칸으로 넣음(확인 창 기본값 그대로)');
    assert.deepEqual(done(), [R.id]);
    assert.deepEqual(snaps.map(s => [s.label, s.quotes]), [['📲 카톡 승인 요청 반영 전 — 1건', 0]], '안전판 먼저');
    assert.deepEqual(putToasts(), ['📲 카톡에서 승인한 요청 1건을 현장웹에 넣었어요 · 📑 내역서 1장 510,000원']);
    assert.deepEqual(held(), {}, '까닭 없음');
    // 이 기기 목록에 아직 없는 새 파일(PC 가 아직 안 읽음) — 칸으로 넣음 · 미리보기에 봇 칸 줄
    reset([]);
    const R2 = req(botArgs(C102, GC[C102]));
    assert.equal(await apply([R2]), 1);
    assert.deepEqual(quotes().map(q => [q.src, q.to, q.total, q.n, q.d]), [[C102, '홍길동', 6235000, 28, '2026-11-25']]);
    assert.deepEqual(done(), [R2.id]);
    reset([]);
    const R3 = req(botArgs(C102, GC[C102]));
    await apply([Object.assign({}, R3, { approved: undefined })]);   // 도장 없는 요청은 안 넣음(셈만 하지 않음)
    assert.deepEqual(quotes(), []);
    ctx.__R3 = R3; await runA('__hjStmtTrustedArgs.add(__R3.args);await hjStmtApplyPrepAll([__R3]);return 1;');
    const pv = run(`return hjStmtApplyPreview(__R3.args);`);
    assert.ok(pv.includes('카톡봇이 읽은 내용으로 넣어요(원본 없는 기기에서도 · 확인값 sha256 맞음)'), JSON.stringify(pv));
    assert.equal(pv[pv.length - 1], '애매한 것이 없어 카톡 승인이면 저절로 넣어요(확인 창 기본값 그대로 · 새 현장·금액 바꾸기 없음)');
  });

  await test('④ 봇 칸을 못 쓰면 예전처럼 기다림 — 칸 없음·noSheets·읽은 방식·확인값·sha256 없음·꼴·크기 (WAIT)', async () => {
    const good = () => botArgs(C101, GC[C101]);
    const cases = {
      old: [{ file: C101 }, '이 기기에서 원본을 열 수 없어요 — 만물 폴더를 연 PC에서 넣어요'],   // 봇 stmtGrids 꺼짐 — 예전 글 그대로
      nosheets: [{ file: C101, noSheets: 'xlsx(zip) 가 아니에요 — xls·암호 걸린 파일은 칸을 싣지 않아요' }, '이 기기에서 원본을 열 수 없어요 · 봇이 칸을 못 실었어요(xlsx(zip) 가 아니에요 — xls·암호 걸린 파일은 칸을 싣지 않아요) — 만물 폴더를 연 PC에서 넣어요'],
      reader: [Object.assign(good(), { reader: 'mmbot-xlsxgrid/sheetjs-0.19.3' }), '이 기기에서 원본을 열 수 없어요 · 봇이 읽은 방식(mmbot-xlsxgrid/sheetjs-0.19.3)이 이 현장웹과 달라요 — 만물 폴더를 연 PC에서 넣어요'],
      reader2: [Object.assign(good(), { reader: 'other/sheetjs-0.18.5' }), '이 기기에서 원본을 열 수 없어요 · 봇이 읽은 방식(other/sheetjs-0.18.5)이 이 현장웹과 달라요 — 만물 폴더를 연 PC에서 넣어요'],
      badsha: [Object.assign(good(), { sheetsSha256: 'f'.repeat(64) }), '이 기기에서 원본을 열 수 없어요 · 봇이 보낸 칸이 확인값과 달라요 — 만물 폴더를 연 PC에서 넣어요'],
      tamper: [(() => { const a = good(); a.sheets[0].grid[6][7] = 3500000; return a; })(), '이 기기에서 원본을 열 수 없어요 · 봇이 보낸 칸이 확인값과 달라요 — 만물 폴더를 연 PC에서 넣어요'],
      nosha256: [Object.assign(good(), { sha256: '' }), '이 기기에서 원본을 열 수 없어요 · 봇이 보낸 파일 확인값이 없어요 — 만물 폴더를 연 PC에서 넣어요'],
      cellobj: [(() => { const a = good(); a.sheets[0].grid[6][2] = { t: 's' }; a.sheetsSha256 = sha(Buffer.from(JSON.stringify(a.sheets), 'utf8')); return a; })(), '이 기기에서 원본을 열 수 없어요 · 봇이 보낸 칸 꼴이 이상해요 — 만물 폴더를 연 PC에서 넣어요'],
      rowstr: [(() => { const a = good(); a.sheets[0].grid[9] = 'x'; a.sheetsSha256 = sha(Buffer.from(JSON.stringify(a.sheets), 'utf8')); return a; })(), '이 기기에서 원본을 열 수 없어요 · 봇이 보낸 칸 꼴이 이상해요 — 만물 폴더를 연 PC에서 넣어요'],
      wide: [(() => { const a = good(); a.sheets[0].grid[9] = Array(201).fill(''); a.sheetsSha256 = sha(Buffer.from(JSON.stringify(a.sheets), 'utf8')); return a; })(), '이 기기에서 원본을 열 수 없어요 · 봇이 보낸 칸 꼴이 이상해요 — 만물 폴더를 연 PC에서 넣어요'],
      nosheet: [Object.assign(good(), { sheets: [] }), '이 기기에서 원본을 열 수 없어요 · 봇이 보낸 칸 꼴이 이상해요 — 만물 폴더를 연 PC에서 넣어요'],
      big: [(() => { const a = good(); a.sheets.push({ name: '큰 시트', grid: Array.from({ length: 4000 }, (_, i) => ['가나다라마바사아자차카타파하 ' + i, i, '', '', '', '', '', '']) }); a.sheetsSha256 = sha(Buffer.from(JSON.stringify(a.sheets), 'utf8')); return a; })(), '이 기기에서 원본을 열 수 없어요 · 봇이 보낸 칸이 너무 커요 — 만물 폴더를 연 PC에서 넣어요']
    };
    assert.ok(Buffer.byteLength(JSON.stringify(cases.big[0].sheets), 'utf8') > 256 * 1024, '전제: 256KB 넘음');
    for (const [k, [args, why]] of Object.entries(cases)) {
      reset([fileRec(C101, GC[C101], { nofile: true })]);
      const R = req(args);
      assert.equal(await apply([R]), 0, k);
      assert.deepEqual([quotes(), done(), snaps.length], [[], [], 0], k + ' 안 넣음 · 처리로 안 표시 · 안전판 0');
      assert.deepEqual(held()[R.id] && [held()[R.id].st, held()[R.id].why, held()[R.id].fix], ['wait', why, 'pc'], k + ' 까닭(카톡봇이 읽음) ' + JSON.stringify(held()));
    }
    // NaN·무한대는 JSON 으로 못 오지만(봇 allow_nan=False) 앱도 숫자 칸을 확인한다
    reset([]);
    trusted(Object.assign(good(), { sheets: [{ name: 'S', grid: [[1, Infinity]] }] }));
    assert.equal((await runA('return (await hjStmtArgSheets(__a)).skip;')), '봇이 보낸 칸 꼴이 이상해요');
    trusted(Object.assign(good(), { sheets: [{ name: 'S', grid: Array(5001).fill(['']) }] }));
    assert.equal((await runA('return (await hjStmtArgSheets(__a)).skip;')), '봇이 보낸 칸 꼴이 이상해요', '행 5000 넘음');
  });

  await test('⑤ 원본이 있는 기기(PC) — 원본이 정본 · 요청 뒤에 바뀜·봇 칸 ≠ 원본이면 애매함 · 진짜 엑셀 바이트 · 목록 크기 다르면 폰도 hold (PC)', async () => {
    // 원본·봇 칸·sha256 이 모두 같음 → 원본으로(via file) 넣음
    reset([fileRec(C101, GC[C101])]);
    const R = req(botArgs(C101, GC[C101]));
    assert.equal(await apply([R]), 1);
    assert.deepEqual(quotes().map(q => [q.src, q.total]), [[C101, 510000]]);
    assert.deepEqual(warns, []);
    // 요청 뒤에 원본이 바뀜(PC 파일 바이트 ≠ 봇 sha256) → hold · 넣지 않음 · 까닭 'pc'(v634 — 예전 'stmt_review'. 원본 있는 PC 요청함은 📑 반영 열기를 원본으로 — heldfix-v634)
    const CHANGED = JSON.parse(JSON.stringify(GC[C101])); CHANGED[0].grid[7][7] = 170000; CHANGED[0].grid[7][6] = 85000; CHANGED[0].grid[8][7] = 520000;
    reset([fileRec(C101, CHANGED)], () => vm.runInContext("state.dirHandle={name:'만물',queryPermission:()=>Promise.resolve('granted')};", ctx));
    const R2 = req(botArgs(C101, GC[C101]));
    assert.equal(await apply([R2]), 0);
    assert.deepEqual([quotes(), done(), snaps.length], [[], [], 0]);
    assert.deepEqual(held()[R2.id] && [held()[R2.id].st, held()[R2.id].why, held()[R2.id].fix, held()[R2.id].dev],
      ['hold', '원본이 요청 뒤에 바뀌었어요(카톡봇이 읽은 파일과 내용이 달라요) — 📑 반영에서 금액을 확인해 주세요', 'pc', 'folder']);
    // 봇 칸 ≠ 원본 칸(sha256 은 원본과 같음 — 봇 읽기가 갈라짐) → hold · console.warn
    reset([fileRec(C101, GC[C101])]);
    const ODD = JSON.parse(JSON.stringify(GC[C101])); ODD[0].grid[6][2] = '욕실 바닥 방수';
    const R3 = req(Object.assign(botArgs(C101, ODD), { sha256: sha(jsonBytes(GC[C101])) }));
    assert.equal(await apply([R3]), 0);
    assert.deepEqual([quotes(), done()], [[], []]);
    assert.equal(held()[R3.id].why, '카톡봇이 읽은 칸이 원본과 달라요(봇 읽기 확인 필요) — 📑 반영에서 직접 확인해 주세요');
    assert.ok(warns.some(w => /카톡봇이 읽은 칸이 원본과 달라요/.test(w)), '콘솔에 남김 ' + JSON.stringify(warns));
    // 진짜 엑셀 바이트(synB) — 원본·봇 칸·sha256 이 같으면 원본으로 읽고 애매함 없음(봇 변환 = SheetJS)
    reset([]);
    const B = JSON.parse(JSON.stringify(BOT.args['synB_excel.xlsx']));
    ctx.__rec = fileRec('작업내역서_synB_excel.xlsx', [], { bytes: fs.readFileSync(path.join(FIX, 'synB_excel.xlsx')) });
    ctx.__rec._file = new File([fs.readFileSync(path.join(FIX, 'synB_excel.xlsx'))], 'synB_excel.xlsx'); ctx.__rec.name = 'synB_excel.xlsx';
    trusted(B);
    const RB = await runA('const R=await hjStmtApplyRead(__rec,__a);return {via:R.via||"",bad:R.bad||"",nofile:R.nofile||"",doc:R.r&&R.r.doc,stated:R.r&&R.r.stated};');
    assert.deepEqual(RB, { via: 'file', bad: '', nofile: '', doc: '공사내역서', stated: 450001 });
    const B2 = JSON.parse(JSON.stringify(BOT.args['synA_openpyxl.xlsx'])); trusted(B2);   // 다른 파일의 칸·sha256 → 요청 뒤에 바뀜
    assert.match((await runA('return (await hjStmtApplyRead(__rec,__a)).bad;')), /^원본이 요청 뒤에 바뀌었어요/);
    // 폰: 목록의 같은 이름 파일 크기가 봇 크기와 다름(PC 가 바뀐 파일을 이미 읽음) → hold
    reset([fileRec(C101, GC[C101], { nofile: true, size: 99999 })]);
    const R4 = req(botArgs(C101, GC[C101]));
    assert.equal(await apply([R4]), 0);
    assert.deepEqual([held()[R4.id].st, held()[R4.id].why], ['hold', '이 기기 목록의 같은 이름 파일과 크기가 달라요(요청 뒤에 바뀐 파일일 수 있어요) — 📑 반영에서 확인해 주세요']);
  });

  await test("⑥ 이름 — 이미 넣은 이름은 '이미' · 같은 이름 둘은 그대로 애매함 · 양식 파일은 목록 밖이면 안 넣음 (FIND)", async () => {
    reset([]);
    const R = req(botArgs(C101, GC[C101]));
    assert.equal(await apply([R]), 1);
    const R2 = req(botArgs(C101, GC[C101]));
    assert.equal(await apply([R2]), 0, '이미 넣은 내역서');
    assert.deepEqual(done(), [R.id, R2.id], '처리로만');
    assert.equal(quotes().length, 1, '두 번 안 넣음');
    reset([fileRec(C101, GC[C101], { nofile: true }), fileRec(C101, GC[C101], { nofile: true, prefix: '견적서/' })]);
    const R3 = req(botArgs(C101, GC[C101]));
    assert.equal(await apply([R3]), 0);
    assert.equal(held()[R3.id].why, '같은 이름 파일이 2개라 어느 것인지 몰라요');
    reset([]);
    const TPL = '공사내역서_양식.xlsx', R4 = req(botArgs(TPL, GC[C101]));
    assert.equal(await apply([R4]), 0);
    assert.match(held()[R4.id].why, /📑 아직 안 넣음 목록에 없는 파일이에요/);
  });

  await test('⑦ PC 가 적은 hold·fail 이 있으면 폰은 봇 칸으로 저절로 넣지 않음 · 폰이 적은 것은 막지 않음 (GUARD)', async () => {
    const R = req(botArgs(C101, GC[C101]));
    const pcHold = { st: 'hold', why: '원본이 요청 뒤에 바뀌었어요(카톡봇이 읽은 파일과 내용이 달라요) — 📑 반영에서 금액을 확인해 주세요', fix: 'stmt_review', at: '2026-11-29T02:00:00.000Z', dev: 'folder' };
    reset([fileRec(C101, GC[C101], { nofile: true })], () => { ctx.__h = { [R.id]: pcHold }; vm.runInContext('state.aiOps={enabled:true,queue:[],claudeHeld:__h};', ctx); });
    assert.equal(await apply([R]), 0, 'PC hold');
    assert.deepEqual([quotes(), done()], [[], []]);
    assert.deepEqual(held()[R.id], pcHold, 'PC 가 적은 까닭 그대로(폰이 덮지 않음)');
    assert.equal(dirty, 0, '바뀐 게 없어 저장 표시 0');
    reset([fileRec(C101, GC[C101], { nofile: true })], () => { ctx.__h = { [R.id]: Object.assign({}, pcHold, { st: 'fail', why: '넣다가 실패' }) }; vm.runInContext('state.aiOps={enabled:true,queue:[],claudeHeld:__h};', ctx); });
    assert.equal(await apply([R]), 0, 'PC fail');
    reset([fileRec(C101, GC[C101], { nofile: true })], () => { ctx.__h = { [R.id]: Object.assign({}, pcHold, { st: 'wait', fix: 'folder' }) }; vm.runInContext('state.aiOps={enabled:true,queue:[],claudeHeld:__h};', ctx); });
    assert.equal(await apply([R]), 1, 'PC wait(폴더 권한)는 막지 않음 — 폰이 봇 칸으로 넣는다');
    assert.deepEqual(held(), {}, '넣었으니 까닭도 지움');
    reset([fileRec(C101, GC[C101], { nofile: true })], () => { ctx.__h = { [R.id]: Object.assign({}, pcHold, { dev: 'nofolder' }) }; vm.runInContext('state.aiOps={enabled:true,queue:[],claudeHeld:__h};', ctx); });
    assert.equal(await apply([R]), 1, '폰이 적은 hold 는 막지 않음(다시 셈)');
  });

  await test("⑧ C 회귀 — 봇이 만든 공사내역서 두 장(수신 없음·있음 · 28줄 · 비고 줄): '공사내역서' · 합계 = 줄 합 · 경고 없음 · 위치 = 현장명 · 날짜 = 공사일자 · note · why '' (GONGSA)", async () => {
    reset([]);
    const P = (name) => run(`const r=hjStmtParse(${JSON.stringify(GC[name])},${JSON.stringify(name)});const A=hjStmtApplyPlan(r);
      return {doc:r.doc,to:r.to,date:r.date,stated:r.stated,sum:r.sum,warn:r.warn,n:r.lines.length,locs:[...new Set(r.lines.map(l=>l.loc))],ds:[...new Set(r.lines.map(l=>l.d))],notes:r.lines.map(l=>l.note),works:r.lines.map(l=>l.work),why:A.why,projects:A.projects};`);
    const a = P(C101);
    assert.deepEqual([a.doc, a.to, a.date, a.stated, a.sum, a.warn, a.n, a.locs, a.ds, a.why, a.projects],
      ['공사내역서', '시험현장 101동 101호', '2026-11-29', 510000, 510000, [], 2, ['시험현장 101동 101호'], ['2026-11-27'], '', [{ project: '시험현장', lines: 2 }]], JSON.stringify(a));
    assert.deepEqual(a.notes, ['방수 · 1식', '설비 · 고객 자재 · 2개소 × 80,000'], '공정·규격/비고·단위·수량·단가 → 줄 note');
    const b = P(C102);
    assert.deepEqual([b.doc, b.to, b.date, b.stated, b.sum, b.warn, b.n, b.locs, b.ds, b.why, b.projects],
      ['공사내역서', '홍길동', '2026-11-29', 6235000, 6235000, [], 28, ['시험현장 102동 202호'], ['2026-11-25'], '', [{ project: '시험현장', lines: 28 }]], JSON.stringify(b));
    assert.equal(b.notes[4], '설비 · 2.5㎡ × 50,000', '소수 수량·단위');
    assert.ok(!b.works.some(w => /비고|부가세|확인합니다/.test(w)), '비고·확인 문구 줄은 작업 줄이 아님');
    // 현장이 없으면 새 현장이 필요해 저절로 넣지 않음(대표가 고른다)
    vm.runInContext("state.projects=[{name:'가상숲마을',stage:1,received:0,phases:[]}];", ctx);
    assert.match(P(C101).why, /새 현장\(시험현장\)이 필요해요/);
  });

  await test('⑨ 칸은 카톡 승인 요청에서만 — 링크·붙여넣기·AI 비서 인자의 칸 무시 · 폰에서 📑 확인 창(카톡 승인 요청) (TRUST)', async () => {
    reset([]);
    const a = botArgs(C101, GC[C101]);
    // 링크(누구나 만들 수 있다) — 같은 칸이어도 넣지 않음(목록에도 없어 애매함) · 확인 창도 안 열림
    const viaLink = await runA(`const d=claudeReqDecode(${JSON.stringify(JSON.stringify({ requests: [req(a)] }))});return {via:d.via,applied:await hjKakaoAutoApply(d)};`);
    assert.deepEqual(viaLink, { via: 'link', applied: 0 });
    ctx.__la = JSON.parse(JSON.stringify(a));
    assert.equal(await runA('return await hjStmtApplyReview(__la,{});'), false, '링크 인자로는 확인 창 안 열림');
    assert.match(toasts[toasts.length - 1], /아직 안 넣음 목록에 없는 파일이에요/);
    // AI 비서(대화 인자)도 칸을 쓰지 않음
    await assert.rejects(runA(`return await aiToolRun('stmt_apply',${JSON.stringify(a)});`), /내역서를 넣지 않았어요 — 📑 아직 안 넣음 목록에 없는 파일이에요/);
    reset([fileRec(C101, GC[C101], { nofile: true })]);
    await assert.rejects(runA(`return await aiToolRun('stmt_apply',${JSON.stringify(a)});`), /내역서를 넣지 않았어요 — 이 기기에서 원본을 열 수 없어요 · 카톡에서 승인한 요청만 봇이 읽은 칸을 써요/);
    assert.deepEqual(quotes(), []);
    // 카톡 승인 요청이면 폰에서도 📑 확인 창이 열리고 [반영] 하면 들어감
    trusted(a);
    const n0 = modals.length;
    assert.equal(await runA("return await hjStmtApplyReview(__a,{snapLabel:'시험',onApplied:()=>{globalThis.__applied=(globalThis.__applied||0)+1;}});"), true);
    assert.equal(modals.length, n0 + 1); assert.equal(modals[modals.length - 1].title, '📑 공사내역서 반영');
    await modals[modals.length - 1].btns.find(b => b.label === '반영').fn();
    assert.deepEqual(quotes().map(q => [q.src, q.total]), [[C101, 510000]]);
    assert.equal(ctx.__applied, 1);
  });

  assert.equal(writes, fetchAtBoot, '바깥 요청 없음');
  console.log('stmtsheets-v633: ' + passed + '/9');
  if (passed !== 9) process.exit(1);
})().catch(e => { console.error('FAIL stmtsheets-v633', e && e.stack || e); process.exit(1); });
