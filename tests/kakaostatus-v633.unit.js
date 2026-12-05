/* v633 📲 승인은 카톡 한 곳 — 요청함은 '저절로 들어감' 또는 '안 들어간 까닭' (단위 검사)
   대표 승인(11/29 A) "대표 승인은 카톡 '승인 N' 만". 카톡봇 v1.9.33 이 카톡에서 승인한 현장웹 요청에 도장(approved.via 'kakao' · 옛 'manager')을 찍어 드라이브 요청 파일에 넣는다.
   현장웹은 그 요청에 다시 ✓ 를 묻지 않고, 안 들어간 까닭을 state.aiOps.claudeHeld 에 적어 카톡봇(mmbot/sites.py held_of → 카톡 '까닭 → 고치는 법')이 읽게 한다.
   ① 까닭 — 도구(tool·모르는 도구)·7일(old)·원본 없음(wait: 폴더 핸들·권한이 없으면 folder, 아니면 pc — 가짜 dirHandle 로)·사진 없음(photos + 장 수)·애매한 내역서(stmt_review)·
      고객 칸·작업일지 현장 이름(name)·메모 너무 김·넣다가 실패(fail)·10건 넘은 것은 안 적음·넣은 것은 지움 · 전화번호 가림·120자 · 봇 열쇠(st·fix)만 (REASON)
   ② 합치기 — 폰(nofolder) wait 는 PC hold·fail·PC wait 를 덮지 않음 · 폰이 봇 칸으로 셈한 hold 도 PC hold 를 덮지 않음 · PC(folder) 것은 덮음 · 같으면 그대로 (MERGE)
   ③ 바뀔 때만 적음 — 1~5분 깨우기를 거듭해도 저장 표시 0 · at 그대로 · 바뀌면(사진이 들어옴) 한 번 (WRITE)
   ④ 지우기·상한 — 처리한 id·요청 파일에서 빠진 id 는 지움(받기 성공 때만) · 50개까지(새것부터) (CLEAN)
   ⑤ aiOps — 없으면 {enabled:false, claudeHeld} 로 만들어 운영 루프를 켜지 않음 · 있던 대기열은 그대로 · 적을 것이 없으면 만들지 않음 · 맨 위 키 안 늘림(직렬화·유료 검사 왕복) (STATE)
   ⑥ 요청함 — 카톡 승인 요청은 ✓·건너뛰기 없음: '📲 카톡에서 승인됨 · 저절로 들어가요' 또는 '⏸ 안 들어간 까닭' + 고치는 단추(📑 반영 열기·📁 만물 폴더 권한 허용·새로고침) 또는 글 ·
      도장 없는 요청은 '카톡 결재 없이 들어온 요청 — 넣지 않아요' + [치우기] · 링크·붙여넣기는 예전 그대로 ✓ · 단추 동작 (INBOX)
   ⑦ 첫 화면 줄 — 곧 저절로 들어갈 카톡 승인 요청은 안 그림 · 안 들어간 것은 '📲 카톡에서 승인한 요청 N건이 아직 안 들어갔어요' + [까닭 보기] · 도장 없는 요청만 '승인을 기다려요' (NOTICE)
   ⑧ 다른 문 그대로 — 링크·직원·체험은 까닭도 안 적음 · AI 비서 확인·CLAUDE_REQ_DENY·HJ_KAKAO_AUTO_VIA 그대로 (GATE)
   브라우저 없이 돈다(stmtapply-v631.unit.js 와 같은 틀 — 진짜 hjKakaoAutoTick·claudeInboxFetch·hjKakaoAutoApply·claudeInboxView·hjClaudeInboxNoticeInner).
   요청함 화면의 단추는 가짜 뿌리(openModal 로 받은 HTML 에서 단추를 읽어 onclick 을 받는다). 실제 고객·주소 없음 — 현장·파일 이름은 모두 가짜.
   변이(HJ_V633_KAKAO_MUTATION): tool-no-reason·old-no-reason·fix-pc-always·fail-not-recorded·no-mask·no-held-save 는 ①, wait-overwrites·hold-overwrites 는 ②, always-write 는 ③,
   no-cleanup 은 ③(넣은 요청의 까닭이 남음)·④, no-cap 은 ④, loop-on 은 ⑤, stamped-check·plain-check·no-fix-button 은 ⑥, notice-soon·notice-wait-word 는 ⑦, link-held 는 ⑧ 에서 실패해야 한다.
   HJ_V633_KAKAO_BASELINE=<commit>(예: d67c33a = v632) 은 ①에서. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
let html = process.env.HJ_V633_KAKAO_BASELINE
  ? execFileSync('git', ['show', process.env.HJ_V633_KAKAO_BASELINE + ':index.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  : fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const MUT = {
  'tool-no-reason': ["  if(!HJ_KAKAO_AUTO_TOOLS.has(q.tool))return {st:'tool',", "  if(false)return {st:'tool',"],
  'old-no-reason': ['  if(n-t>HJ_KAKAO_AUTO_DAYS*86400000)return {st:\'old\',', '  if(false)return {st:\'old\','],
  'fix-pc-always': ["fix:P.fix||(D&&D.ask?'folder':'pc')}", "fix:P.fix||'pc'}"],
  'fail-not-recorded': ["      }catch(e){failed.set(q.id,{st:'fail',", "      }catch(e){({st:'fail',"],
  'no-mask': ['const why=hjStmtApplyMask(String(h&&h.why||', 'const why=(String(h&&h.why||'],
  'no-held-save': ['    const heldChanged=!!held&&!__hjKakaoPending&&!state._demo&&hjKakaoHeldSave(held,failed,r);', '    const heldChanged=false;'],
  'wait-overwrites': ["  if(n.st==='wait')return e.st==='hold'||e.st==='fail'||(e.st==='wait'&&e.dev==='folder');", "  if(n.st==='wait')return false;"],
  'hold-overwrites': ["  if(n.st==='hold')return e.dev==='folder'&&(e.st==='hold'||e.st==='fail');", "  if(n.st==='hold')return false;"],
  'always-write': ['  if(e.st===n.st&&e.why===n.why&&e.fix===n.fix)return true;\n  if(n.dev', '  if(n.dev'],
  'no-cleanup': ['    Object.keys(cur).forEach(id=>{if(done.has(id)||!live.has(id))changed=true;else next[id]=cur[id];});', '    Object.keys(cur).forEach(id=>{next[id]=cur[id];});'],
  'no-cap': ['const HJ_KAKAO_HELD_MAX=50,', 'const HJ_KAKAO_HELD_MAX=5000,'],
  'loop-on': ['state.aiOps={enabled:false,claudeHeld:{}};}', 'state.aiOps={claudeHeld:{}};}'],
  'stamped-check': ["    const kind=!drive?'link':hjKakaoStamped(q)?'kakao':'plain';", "    const kind='link';"],
  'plain-check': ["    const kind=!drive?'link':hjKakaoStamped(q)?'kakao':'plain';", "    const kind=!drive?'link':hjKakaoStamped(q)?'kakao':'link';"],
  'no-fix-button': ["      (fix==='stmt_review'&&q.tool==='stmt_apply'?fixBtn(i,'stmt_review','📑 반영 열기')", "      (false?fixBtn(i,'stmt_review','📑 반영 열기')"],
  'notice-soon': ['return (all||hjClaudeInboxPending()).filter(x=>!x.s||Object.prototype.hasOwnProperty.call(held,x.id));', 'return (all||hjClaudeInboxPending()).slice();'],
  'notice-wait-word': ["'<b data-claude-inbox-stuck=\"'+d.stuck+'\" style=\"display:block\">📲 카톡에서 승인한 요청 '+d.stuck+'건이 아직 안 들어갔어요</b>'", "'<b data-claude-inbox-stuck=\"'+d.stuck+'\" style=\"display:block\">🤖 카톡봇·클로드 요청 '+d.stuck+'건이 승인을 기다려요</b>'"],
  'link-held': ["  if(r.via==='link')return 0;", '  if(false)return 0;']
};
if (process.env.HJ_V633_KAKAO_MUTATION) {
  const m = MUT[process.env.HJ_V633_KAKAO_MUTATION]; assert.ok(m, 'unknown mutation ' + process.env.HJ_V633_KAKAO_MUTATION);
  assert.equal(html.split(m[0]).length, 2, 'mutation anchor ' + process.env.HJ_V633_KAKAO_MUTATION); html = html.replace(m[0], () => m[1]);
}

function any(name) {
  const fn = function () {};
  return new Proxy(fn, {
    get(t, k) { if (k === Symbol.iterator) return function* () {}; if (k === Symbol.toPrimitive) return () => ''; if (k === 'then') return undefined; if (k === 'length') return 0; return any(name + '.' + String(k)); },
    set() { return true; }, apply() { return any(name + '()'); }, construct() { return any('new ' + name); }, has() { return true; }
  });
}
let writes = 0, reloads = 0;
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
    location: { href: 'http://127.0.0.1/index.html', search: '', hash: '', pathname: '/index.html', origin: 'http://127.0.0.1', protocol: 'http:', hostname: '127.0.0.1', reload: () => { reloads++; }, replace: noop },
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

const T0 = Date.UTC(2026, 10, 29, 3, 0, 0), TODAY = '2026-11-29';
const p2 = n => String(n).padStart(2, '0');
const at = ms => { const d = new Date(ms); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`; };
const MIN = 60 * 1000, D = 24 * 60 * MIN;
const stamp = (via = 'kakao', ago = 5 * MIN) => ({ via, at: at(T0 - ago), item: 1300 });
let seq = 0;
const nid = () => 'kb-20261129-130000-a' + (1300 + (++seq));
const R = (tool, args, extra) => Object.assign({ id: nid(), tool, args, why: '카톡봇 결재', approved: stamp() }, extra || {});
const sch = (title, date = '2026-12-02', extra) => R('add_schedule', { title, date }, extra);

// 가짜 엑셀(stmtapply-v631 과 같음) — 파일 내용이 [{name,grid}] JSON
const SER = d => (Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) - Date.UTC(1899, 11, 30)) / 86400000;
const sheets = (rows, to = '가상거래', date = '2026-11-20') => {
  const g = [['작업 내역서', '', '', ''], ['받는 분', to, '작성일', SER(date)], ['작업 날짜', '위치', '작업명', '작업비용']];
  rows.forEach(([d, loc, work, amt]) => g.push([SER(d), loc, work, amt]));
  g.push(['합 계', '', '', rows.reduce((s, r) => s + r[3], 0)]);
  return [{ name: '작업 내역서', grid: g }];
};
ctx.XLSX = {
  read: u8 => { const j = JSON.parse(Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength).toString('utf8')); return { SheetNames: j.map(s => s.name), Sheets: Object.fromEntries(j.map(s => [s.name, s.grid])) }; },
  utils: { sheet_to_json: ws => ws }
};
let fid = 0;
const fileRec = (name, sh, opt = {}) => Object.assign({ id: 'SF' + (++fid), name, prefix: '작업내역서/', kind: 'other', ext: 'xlsx', size: 100, when: new Date('2026-11-20T01:00:00Z') },
  opt.nofile ? {} : { _file: new File([JSON.stringify(sh)], name) });
const OK_FILE = '작업내역서20261120_가상거래.xlsx', NEW_FILE = '작업내역서20261121_가상새벌.xlsx';
const SH_OK = sheets([['2026-11-14', '가상숲마을 101동 1203호', '욕실 방수', 300000]]);
const SH_NEW = sheets([['2026-11-14', '가상새벌마을 3동 101호', '누수 보수', 200000]]);

let relayLog = [], fileJson = { requests: [] }, relayFail = false;
ctx.relayCall = (action) => {
  relayLog.push(action);
  if (relayFail) return Promise.resolve({ ok: false, message: '중계 오류' });
  if (action === 'listFiles') return Promise.resolve({ ok: true, files: [{ id: 'FREQ1', name: '클로드_요청함.json', modifiedAt: '2026-11-29T03:00:00Z' }] });
  if (action === 'download') return Promise.resolve({ ok: true, dataB64: Buffer.from(JSON.stringify(fileJson), 'utf8').toString('base64') });
  return Promise.resolve({ ok: false, message: 'unexpected ' + action });
};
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
const PJS = ['가상숲마을', '가상별빛타운'];
function reset(stmtFiles, extra) {
  relayLog = []; toasts = []; snaps = []; modals = []; dirty = 0; reloads = 0; relayFail = false; store.clear(); ctx.__T__ = T0;
  ctx.__seedFiles = PJS.map((p, i) => ({ id: 'PH' + i, name: 'ph' + i + '.jpg', ext: 'jpg', kind: 'photo', project: p, when: new Date('2026-11-14T01:00:00Z') })).concat(stmtFiles || []);
  vm.runInContext(`__hjCinbox={at:0,result:null,items:null,dismissed:null};__hjCinboxArmed=true;__hjStmtApplyMemo.clear();__tabStale=false;state._demo=false;state.claudeDone=[];
    state.projects=${JSON.stringify(PJS.map(name => ({ name, stage: 1, received: 0, phases: [], customer: { name: '', phone: '', addr: '' } })))};state.aiOps=null;state.dirHandle=null;
    state.files=__seedFiles;state.quotes=[];state.payLog=[];state.schedule=[];state.notes=[];state.expenses=[];state.goals={};state.asLog=[];
    __relay.url='https://script.google.com/macros/s/AKfyTEST/exec';__relay.token='TEST-RELAY-TOKEN';`, ctx);
  if (extra) extra();
}
const held = () => run('return hjKakaoHeldAll();');
const brief = () => { const h = held(); return Object.fromEntries(Object.entries(h).map(([k, v]) => [k, [v.st, v.fix, v.dev]])); };
const done = () => run('return state.claudeDone.slice();');
const tick = () => runA('return await hjKakaoAutoTick();');
const apply = (reqs, via = 'drive', more) => runA(`return await hjKakaoAutoApply(Object.assign({ok:true,via:${JSON.stringify(via)},requests:${JSON.stringify(reqs)}},${JSON.stringify(more || {})}));`);
const dirHandle = (perm) => vm.runInContext(`state.dirHandle={name:'만물',queryPermission:()=>Promise.resolve(${JSON.stringify(perm)}),requestPermission:()=>{globalThis.__asked=(globalThis.__asked||0)+1;if(globalThis.__onGrant)globalThis.__onGrant();return Promise.resolve('granted');}};`, ctx);

// 요청함 화면의 가짜 뿌리 — 마지막 창 HTML 에서 단추(class·data-i·data-fix·글)를 읽어 같은 객체를 돌려준다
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
const view = async (preset) => withRoot(async () => { ctx.__preset = preset; const out = await runA('return await claudeInboxView(__preset);'); return { out, body: modals[modals.length - 1].body, btns: buttons() }; });

let passed = 0;
async function test(name, fn) { await fn(); passed++; console.log('PASS kakaostatus-v633 ' + name); }

(async () => {
  await test('① 까닭 — tool·old·wait(folder/pc)·photos·stmt_review·name·메모·fail · 10건 넘음 · 넣은 것 · 가림·120자 · 봇 열쇠 (REASON)', async () => {
    reset([fileRec(OK_FILE, SH_OK, { nofile: true }), fileRec(NEW_FILE, SH_NEW)]);
    const reqs = {
      tool: R('set_stage', { project: '가상숲마을', stage: '완료' }),
      old: sch('8일 전 승인 일정', '2026-12-03', { approved: stamp('kakao', 8 * D) }),
      oldManager: sch('관리 프로그램 9일 전', '2026-12-03', { approved: stamp('manager', 9 * D) }),
      wait: R('stmt_apply', { file: OK_FILE }),
      photos: R('assign_photo_files', { project: '가상숲마을', files: ['KakaoTalk_가상_01.jpg', 'KakaoTalk_가상_02.jpg', 'ph0.jpg'] }),
      hold: R('stmt_apply', { file: NEW_FILE }),
      cust: R('fill_customer', { items: [{ project: '없는 가상현장', name: '가상', phone: '010-0000-0000' }] }),
      wl: R('report_worklog', { items: [{ project: '없는 가상현장', date: '2026-11-27', text: '가상 작업' }] }),
      note: R('add_note', { text: '가'.repeat(4001), project: '가상숲마을' }),
      fail: sch('없는 날짜 일정', '2026-02-30'),
      ok: sch('들어갈 일정', '2026-12-04'),
      manager: sch('관리 프로그램 승인 일정', '2026-12-05', { approved: stamp('manager', 2 * D) })
    };
    fileJson = { requests: Object.values(reqs).concat([{ id: nid(), tool: 'mark_schedule_skipped', args: { items: [] }, approved: stamp() }]) };
    const unknownId = fileJson.requests[fileJson.requests.length - 1].id;
    assert.equal(await tick(), true);
    const h = held(), id = k => reqs[k].id;
    assert.deepEqual(brief(), {
      [id('tool')]: ['tool', 'reload', 'nofolder'], [id('old')]: ['old', 'reapprove', 'nofolder'], [id('oldManager')]: ['old', 'reapprove', 'nofolder'],
      [id('wait')]: ['wait', 'pc', 'nofolder'], [id('photos')]: ['wait', 'photos', 'nofolder'], [id('hold')]: ['hold', 'stmt_review', 'nofolder'],
      [id('cust')]: ['hold', 'name', 'nofolder'], [id('wl')]: ['hold', 'name', 'nofolder'], [id('note')]: ['hold', 'none', 'nofolder'], [id('fail')]: ['fail', 'none', 'nofolder'],
      [unknownId]: ['tool', 'reload', 'nofolder']
    }, JSON.stringify(brief()));
    assert.deepEqual(done().sort(), [id('ok'), id('manager')].sort(), "넣은 것(옛 도장 'manager' 7일 안 포함)은 처리 · 까닭 없음");
    assert.equal(h[id('tool')].why, '이 현장웹이 저절로 넣지 못하는 작업이에요(set_stage)');
    assert.equal(h[unknownId].why, '이 현장웹이 아직 모르는 작업이에요(mark_schedule_skipped) — 새 판이 필요해요');
    assert.equal(h[id('old')].why, '승인한 지 7일이 지나 저절로 넣지 않아요');
    assert.equal(h[id('wait')].why, '이 기기에서 원본을 열 수 없어요 — 만물 폴더를 연 PC에서 넣어요');
    assert.equal(h[id('photos')].why, '사진 2장이 아직 이 기기 현장웹에 없어요');
    assert.equal(h[id('hold')].why, "‘가상새벌마을 3동 101호’ 는 새 현장(가상새벌마을)이 필요해요 — 새 현장은 대표가 골라요");
    assert.equal(h[id('cust')].why, '현장 이름이 맞는 곳이 없거나 여럿이에요');
    assert.equal(h[id('note')].why, '메모 글이 너무 길어요(4000자까지)');
    assert.match(h[id('fail')].why, /^.{2,120}$/);
    for (const v of Object.values(h)) {   // 카톡봇 held_of 가 받는 꼴만
      assert.ok(['wait', 'hold', 'fail', 'old', 'tool'].includes(v.st), v.st);
      assert.ok(['stmt_review', 'folder', 'pc', 'photos', 'reload', 'name', 'reapprove', 'none'].includes(v.fix), v.fix);
      assert.ok(typeof v.why === 'string' && v.why && v.why.length <= 120);
      assert.ok(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v.at) && ['folder', 'nofolder'].includes(v.dev));
    }
    assert.ok(Object.keys(h).every(k => /^kb-/.test(k)));
    // 폴더 핸들이 있는데 권한이 없음(PC — 크롬이 권한을 거둠) → folder · 권한이 있으면 pc
    reset([fileRec(OK_FILE, SH_OK, { nofile: true })], () => dirHandle('prompt'));
    const W = R('stmt_apply', { file: OK_FILE });
    assert.equal(await apply([W]), 0);
    assert.deepEqual(brief(), { [W.id]: ['wait', 'folder', 'folder'] });
    reset([fileRec(OK_FILE, SH_OK, { nofile: true })], () => dirHandle('granted'));
    assert.equal(await apply([W]), 0);
    assert.deepEqual(brief(), { [W.id]: ['wait', 'pc', 'folder'] });
    // 오래된 창 → reload
    reset([fileRec(OK_FILE, SH_OK)], () => vm.runInContext('__tabStale=true;', ctx));
    assert.equal(await apply([W]), 0);
    assert.deepEqual(brief(), { [W.id]: ['wait', 'reload', 'nofolder'] });
    // 한 번에 넣는 10건을 넘은 것은 적지 않음(다음 차례) · 넣은 10건도 까닭 없음
    reset();
    const many = Array.from({ length: 12 }, (_, i) => sch('가상 일정 ' + i, '2026-12-1' + (i % 9)));
    assert.equal(await apply(many), 10);
    assert.deepEqual(held(), {}, '10건 넘은 2건은 적지 않음');
    // 전화번호 가림·120자
    const E = run("return hjKakaoHeldEntry({st:'hold',why:'연락처 010-1234-5678 확인 '+'가'.repeat(200),fix:'name'},'nofolder');");
    assert.ok(!/1234/.test(E.why) && /5678/.test(E.why) && E.why.length === 120, JSON.stringify(E));
    assert.deepEqual(run("return hjKakaoHeldEntry({st:'hold',why:'x',fix:'모르는 열쇠'},'?');").fix, 'none');
  });

  await test('② 합치기 — 폰 wait 는 PC hold·fail·PC wait 를 안 덮음 · 폰 hold 도 PC hold 를 안 덮음 · PC 것은 덮음 · 같으면 그대로 (MERGE)', async () => {
    const W = R('stmt_apply', { file: OK_FILE });
    const put = (e) => { ctx.__h = { [W.id]: e }; vm.runInContext('state.aiOps={enabled:true,queue:[{id:"q1",title:"가상 대기"}],claudeHeld:__h};', ctx); };
    const E = (st, dev, why = 'PC 가 적은 까닭', fix = 'stmt_review') => ({ st, why, fix, at: '2026-11-29T01:00:00.000Z', dev });
    for (const e of [E('hold', 'folder'), E('fail', 'folder'), E('wait', 'folder', '이 기기에서 원본을 열지 못했어요', 'folder'), E('hold', 'nofolder'), E('fail', 'nofolder')]) {
      reset([fileRec(OK_FILE, SH_OK, { nofile: true })], () => put(e));   // 폰(폴더 없음) — 원본도 칸도 없어 wait
      assert.equal(await apply([W]), 0);
      assert.deepEqual(held()[W.id], e, '폰 wait 가 ' + e.st + '/' + e.dev + ' 를 덮지 않음');
      assert.equal(dirty, 0, '저장 표시 0');
    }
    // 폰 wait 는 폰 wait(다른 글)는 덮음 · PC(folder) wait 는 무엇이든 덮음
    reset([fileRec(OK_FILE, SH_OK, { nofile: true })], () => put(E('wait', 'nofolder', '옛 글', 'pc')));
    await apply([W]);
    assert.equal(held()[W.id].why, '이 기기에서 원본을 열 수 없어요 — 만물 폴더를 연 PC에서 넣어요'); assert.equal(dirty, 1);
    reset([fileRec(OK_FILE, SH_OK, { nofile: true })], () => { put(E('hold', 'nofolder')); dirHandle('prompt'); });
    await apply([W]);
    assert.deepEqual([held()[W.id].st, held()[W.id].fix, held()[W.id].dev], ['wait', 'folder', 'folder'], 'PC 셈은 덮음');
    // 폰이 봇 칸으로 셈한 hold(새 현장)도 PC hold 는 덮지 않음 — 함수로 바로
    assert.equal(run("return hjKakaoHeldKeep({st:'hold',why:'PC',fix:'stmt_review',dev:'folder'},{st:'hold',why:'폰',fix:'stmt_review',dev:'nofolder'});"), true);
    assert.equal(run("return hjKakaoHeldKeep({st:'hold',why:'폰',fix:'stmt_review',dev:'nofolder'},{st:'hold',why:'폰2',fix:'stmt_review',dev:'nofolder'});"), false);
    assert.equal(run("return hjKakaoHeldKeep({st:'wait',why:'폰',fix:'pc',dev:'nofolder'},{st:'hold',why:'PC',fix:'stmt_review',dev:'folder'});"), false);
    assert.equal(run("return hjKakaoHeldKeep({st:'hold',why:'PC',fix:'stmt_review',dev:'folder'},{st:'old',why:'7일',fix:'reapprove',dev:'nofolder'});"), false, 'old 는 어느 기기든 같은 사실');
    assert.deepEqual(run('return state.aiOps.queue;'), [{ id: 'q1', title: '가상 대기' }], '운영 루프 대기열 그대로');
  });

  await test('③ 바뀔 때만 적음 — 깨우기를 거듭해도 저장 표시 0 · at 그대로 · 바뀌면 한 번 (WRITE)', async () => {
    reset([fileRec(OK_FILE, SH_OK, { nofile: true })]);
    const P = R('assign_photo_files', { project: '가상숲마을', files: ['KakaoTalk_가상_09.jpg'] }), Wq = R('stmt_apply', { file: OK_FILE }), Tq = R('set_stage', { project: '가상숲마을', stage: '완료' });
    fileJson = { requests: [P, Wq, Tq] };
    assert.equal(await tick(), true);
    const first = held(), d1 = dirty;
    assert.equal(Object.keys(first).length, 3); assert.equal(d1, 1, '처음 한 번');
    for (let k = 1; k <= 4; k++) {   // 5분마다 깨우기 — 같은 까닭
      ctx.__T__ = T0 + k * 6 * MIN;
      assert.equal(await tick(), true);
    }
    assert.equal(relayLog.filter(a => a === 'download').length, 5, '다섯 번 읽음');
    assert.deepEqual(held(), first, 'at 까지 그대로');
    assert.equal(dirty, d1, '저장 표시 늘지 않음');
    // 사진이 들어오면(PC 가 불러와 저장) 그 요청은 들어가고 까닭은 지움 — 한 번
    ctx.__T__ = T0 + 40 * MIN;
    vm.runInContext("state.files.push({id:'PH9',name:'KakaoTalk_가상_09.jpg',ext:'jpg',kind:'photo',project:'',when:new Date('2026-11-29T01:00:00Z')});", ctx);
    assert.equal(await tick(), true);
    assert.ok(done().includes(P.id), '사진 넣기 들어감');
    assert.deepEqual(Object.keys(held()).sort(), [Wq.id, Tq.id].sort());
    assert.equal(held()[Wq.id].at, first[Wq.id].at, '나머지 at 그대로');
  });

  await test('④ 지우기·상한 — 처리한 id·요청 파일에서 빠진 id 는 지움(받기 성공 때만) · 50개까지 (CLEAN)', async () => {
    reset([fileRec(OK_FILE, SH_OK, { nofile: true })]);
    const A = R('stmt_apply', { file: OK_FILE }), B = R('set_stage', { project: '가상숲마을', stage: '완료' });
    fileJson = { requests: [A, B] };
    await tick();
    assert.deepEqual(Object.keys(held()).sort(), [A.id, B.id].sort());
    // 다른 기기가 A 를 넣음(claudeDone 동기화) · B 는 카톡봇이 거절해 파일에서 뺌
    vm.runInContext(`state.claudeDone.push(${JSON.stringify(A.id)});`, ctx);
    fileJson = { requests: [A] };
    ctx.__T__ = T0 + 10 * MIN; const d0 = dirty;
    await tick();
    assert.deepEqual(held(), {}, '처리한 것·빠진 것 지움'); assert.equal(dirty, d0 + 1);
    // 받기가 실패하면 아무것도 안 지움
    reset([fileRec(OK_FILE, SH_OK, { nofile: true })]);
    fileJson = { requests: [B] }; await tick();
    relayFail = true; ctx.__T__ = T0 + 10 * MIN;
    assert.equal(await tick(), false);
    assert.deepEqual(Object.keys(held()), [B.id], '받기 실패 — 그대로');
    // 50개까지(새것부터)
    reset();
    const olds = Array.from({ length: 55 }, (_, i) => sch('가상 옛 일정 ' + i, '2026-12-03', { approved: stamp('kakao', 8 * D) }));
    await apply(olds);
    assert.equal(Object.keys(held()).length, 50, '50개');
  });

  await test('⑤ aiOps — 없으면 {enabled:false} 로 만들어 운영 루프를 켜지 않음 · 대기열 그대로 · 적을 것 없으면 안 만듦 · 맨 위 키 안 늘림 (STATE)', async () => {
    reset();
    await apply([sch('넣을 일정', '2026-12-04')]);
    assert.equal(run('return state.aiOps;'), null, '적을 까닭이 없으면 aiOps 를 만들지 않음');
    const T = R('set_stage', { project: '가상숲마을', stage: '완료' });
    await apply([T]);
    const o = run('return state.aiOps;');
    assert.deepEqual(Object.keys(o).sort(), ['claudeHeld', 'enabled']); assert.equal(o.enabled, false);
    assert.equal(run('aiOpsEnsureState();return [state.aiOps.enabled,!!state.aiOps.claudeHeld[' + JSON.stringify(T.id) + '],Array.isArray(state.aiOps.queue)];').join(','), 'false,true,true', '운영 루프는 꺼진 채 · 까닭 남음');
    assert.equal(run('return aiOpsShouldRunDaily();'), false);
    // 직렬화 왕복 — 유료 저장 검사(정확한 키 목록) 통과 · 맨 위 키 42개 그대로 · aiOps.claudeHeld 남음
    const keys = run('return PAID_SERIALIZED_STATE_KEYS.slice();');
    assert.equal(keys.length, 42); assert.ok(!keys.includes('claudeHeld'));
    const rt = run(`const d=JSON.parse(JSON.stringify(serializeData()));let ok='';try{validatePaidSerializedState(d);ok='ok';}catch(e){ok=String(e&&e.message);}
      const saved=JSON.stringify(d.aiOps);state.aiOps=null;applyData(d);return {ok,keys:Object.keys(d).length,top:Object.prototype.hasOwnProperty.call(d,'claudeHeld'),saved,back:JSON.stringify(state.aiOps)};`);
    assert.equal(rt.ok, 'ok', '유료 저장 검사 ' + rt.ok); assert.equal(rt.keys, 42); assert.equal(rt.top, false);
    assert.equal(rt.back, rt.saved, 'applyData 가 aiOps.claudeHeld 를 되살림');
    assert.ok(JSON.parse(rt.saved).claudeHeld[T.id]);
  });

  await test("⑥ 요청함 — 카톡 승인 요청은 ✓·건너뛰기 없음 · '저절로 들어가요'/'안 들어간 까닭'+단추 · 도장 없음 [치우기] · 링크 ✓ · 단추 동작 (INBOX)", async () => {
    reset([fileRec(OK_FILE, SH_OK, { nofile: true }), fileRec(NEW_FILE, SH_NEW)], () => dirHandle('prompt'));
    const q = {
      ready: sch('곧 들어갈 일정', '2026-12-04'),
      hold: R('stmt_apply', { file: NEW_FILE }),
      wait: R('stmt_apply', { file: OK_FILE }),
      tool: R('set_stage', { project: '가상숲마을', stage: '완료' }),
      photos: R('assign_photo_files', { project: '가상숲마을', files: ['KakaoTalk_가상_07.jpg'] }),
      plain: { id: 'kb-20261129-140000-1', tool: 'add_project', args: { name: '가상 도장없는현장' }, why: '도장 없음' }
    };
    const list = Object.values(q);
    fileJson = { requests: list.concat([{ id: nid(), tool: 'mark_schedule_skipped', args: {}, approved: stamp() }]) };
    const r = await runA('return await claudeInboxFetch();');
    assert.equal(r.unknown.length, 1);
    const v = await view(r);
    assert.deepEqual(v.out, { 요청: 7 });
    assert.ok(!/✓ 승인·적용|건너뛰기/.test(v.body), '드라이브 요청에는 ✓·건너뛰기 없음');
    assert.deepEqual(v.btns.map(b => b.cls).filter(c => c === 'clai' || c === 'clsk'), []);
    assert.match(v.body, /대표 승인은 카톡 '승인 N' 한 곳/);
    const rows = v.body.split('<div data-claude-req=').slice(1);
    assert.equal(rows.length, 7);
    assert.match(rows[0], /📲 카톡에서 승인됨 · 저절로 들어가요/);
    assert.match(rows[1], /⏸ 안 들어간 까닭: ‘가상새벌마을 3동 101호’ 는 새 현장/); assert.match(rows[1], /data-fix="stmt_review"[^>]*>📑 반영 열기</);
    assert.match(rows[2], /⏸ 안 들어간 까닭: 이 기기에서 원본을 열 수 없어요/); assert.match(rows[2], /data-fix="folder"[^>]*>📁 만물 폴더 권한 허용</);
    assert.match(rows[3], /⏸ 안 들어간 까닭: 이 현장웹이 저절로 넣지 못하는 작업이에요\(set_stage\)/); assert.match(rows[3], /data-fix="reload"[^>]*>새로고침</);
    assert.match(rows[4], /사진 1장이 아직/); assert.match(rows[4], /data-kakao-fix="photos"[^>]*>→ PC 현장웹이 사진을 불러와 저장하면 들어가요</);
    assert.match(rows[5], /^"plain"/); assert.match(rows[5], /카톡 결재 없이 들어온 요청 — 넣지 않아요/); assert.match(rows[5], />치우기</);
    assert.match(rows[6], /이 현장웹이 모르는 작업\(mark_schedule_skipped\)/); assert.match(rows[6], />새로고침</);
    assert.deepEqual([done(), snaps.length], [[], 0], '열기만으로는 넣지 않음');
    // [치우기] — 처리로만(넣지 않음)
    await withRoot(async () => { const b = v.btns.find(x => x.cls === 'clclr'); await b.onclick(); });
    assert.deepEqual(done(), [q.plain.id]);
    assert.equal(run("return state.projects.some(p=>p.name==='가상 도장없는현장');"), false, '현장 안 만듦');
    // [📑 반영 열기] — 확인 창 → [반영] → 처리 · 까닭 지움
    ctx.__h = { [q.hold.id]: { st: 'hold', why: 'x', fix: 'stmt_review', at: '2026-11-29T01:00:00.000Z', dev: 'folder' } }; vm.runInContext('state.aiOps={enabled:false,claudeHeld:__h};', ctx);
    const v2 = await view(r);
    await withRoot(async () => { await v2.btns.find(x => x.dataset.fix === 'stmt_review').onclick(); });
    const review = modals.find(m => /작업내역서 반영/.test(m.title) && m.btns.some(b => b.label === '반영'));
    assert.ok(review, '📑 확인 창');
    assert.deepEqual(done(), [q.plain.id], '창만으로는 처리 안 함');
    await withRoot(async () => { await review.btns.find(b => b.label === '반영').fn(); });
    assert.ok(done().includes(q.hold.id), '[반영] 뒤에 처리');
    assert.ok(!held()[q.hold.id], '까닭 지움');
    assert.ok(snaps.some(s => /🔗 요청 적용 전 — 내역서 반영/.test(s)), '[반영] 직전 안전판');
    // [📁 만물 폴더 권한 허용] — 권한을 묻고(누른 자리에서) 다시 읽어 넣음
    ctx.__onGrant = () => vm.runInContext(`state.files.find(f=>f.name===${JSON.stringify(OK_FILE)})._file=new File([${JSON.stringify(JSON.stringify(SH_OK))}],${JSON.stringify(OK_FILE)});`, ctx);
    const v3 = await view(r);
    await withRoot(async () => { await v3.btns.find(x => x.dataset.fix === 'folder').onclick(); });
    assert.equal(ctx.__asked, 1, 'requestPermission 한 번');
    assert.ok(done().includes(q.wait.id), '권한을 받자 그 내역서가 들어감');
    ctx.__onGrant = null;
    // [새로고침]
    const v4 = await view(r);
    await withRoot(async () => { await v4.btns.find(x => x.dataset.fix === 'reload').onclick(); });
    assert.equal(reloads, 1);
    // 링크·붙여넣기(대표가 직접 붙여 넣은 것)는 예전 그대로 ✓
    const link = await runA(`return claudeReqDecode(${JSON.stringify(JSON.stringify({ requests: [sch('링크 일정', '2026-12-06')] }))});`);
    const v5 = await view(link);
    assert.match(v5.body, /✓ 승인·적용/); assert.match(v5.body, /건너뛰기/); assert.match(v5.body, /링크로 받은 요청 1건입니다/);
    assert.ok(!/카톡에서 승인됨|안 들어간 까닭/.test(v5.body));
  });

  await test("⑦ 첫 화면 줄 — 곧 들어갈 카톡 승인 요청은 안 그림 · 안 들어간 것 '아직 안 들어갔어요'+[까닭 보기] · 도장 없는 것만 '승인을 기다려요' (NOTICE)", async () => {
    const inner = () => run('return hjClaudeInboxNoticeInner();');
    reset();
    fileJson = { requests: Array.from({ length: 12 }, (_, i) => sch('가상 일정 ' + i, '2026-12-1' + (i % 9))) };
    await tick();
    assert.equal(run('return hjClaudeInboxNoticeData().n;'), 2, '남은 2건(다음 차례)');
    assert.equal(inner(), '', '곧 저절로 들어갈 것 — 줄 없음');
    reset([fileRec(NEW_FILE, SH_NEW)]);
    fileJson = { requests: [R('stmt_apply', { file: NEW_FILE }), R('set_stage', { project: '가상숲마을', stage: '완료' }), sch('곧 들어갈 일정', '2026-12-04')] };
    await tick();
    let h = inner();
    assert.match(h, /📲 카톡에서 승인한 요청 2건이 아직 안 들어갔어요/); assert.match(h, />까닭 보기</);
    assert.ok(!/승인을 기다려요/.test(h), '카톡 승인 요청에 승인을 기다린다고 하지 않음');
    assert.match(h, /data-claude-inbox-open/);
    // 도장 없는 요청이 섞이면 그것만 '승인을 기다려요'
    reset([fileRec(NEW_FILE, SH_NEW)]);
    fileJson = { requests: [R('stmt_apply', { file: NEW_FILE }), { id: 'kb-20261129-150000-1', tool: 'add_project', args: { name: '가상 새현장' } }] };
    await tick();
    h = inner();
    assert.match(h, /🤖 카톡봇·클로드 요청 1건이 승인을 기다려요/); assert.match(h, /data-claude-inbox-count="1"/);
    assert.match(h, /📲 카톡에서 승인한 요청 1건이 아직 안 들어갔어요/); assert.match(h, />요청함 열기</);
    assert.match(h, /🏗 새 현장: 가상 새현장/);
    // ✕ 는 보이던 것만 숨김
    run('hjClaudeInboxNoticeDismiss();');
    assert.equal(inner(), '');
    assert.equal(JSON.parse(store.get('hj_claude_inbox_dismissed')).length, 2);
  });

  await test('⑧ 다른 문 그대로 — 링크·직원·체험은 까닭도 안 적음 · AI 비서 확인·CLAUDE_REQ_DENY·HJ_KAKAO_AUTO_VIA 그대로 (GATE)', async () => {
    const T = R('set_stage', { project: '가상숲마을', stage: '완료' });
    reset();
    assert.equal(await apply([T], 'link'), 0);
    assert.equal(run('return state.aiOps;'), null, '링크 — 까닭 안 적음');
    store.set('hj_role', 'staff');
    assert.equal(await apply([T]), 0); assert.equal(run('return state.aiOps;'), null, '직원 모드');
    store.delete('hj_role'); run('state._demo=true;');
    assert.equal(await apply([T]), 0); assert.equal(run('return state.aiOps;'), null, '체험');
    run('state._demo=false;');
    assert.deepEqual(run('return [...HJ_KAKAO_AUTO_VIA].sort();'), ['kakao', 'manager']);
    assert.deepEqual(run('return [...HJ_KAKAO_AUTO_TOOLS].sort();'), ['add_note', 'add_project', 'add_schedule', 'apt_unit_link', 'assign_photo_files', 'fill_customer', 'report_worklog', 'stmt_apply', 'stmt_line_edit'],
      '카톡봇 approvals.AUTO_TOOLS 와 같다');
    assert.deepEqual(run("return ['delete_project','delete_schedule','send_receipt','send_settle_doc','batch_receive','set_received','export_ledger','customer_portal','calendar_sync'].every(t=>CLAUDE_REQ_DENY.has(t));"), true);
    assert.equal(run("window.__aiAuto=true;const r=aiWriteNeedsConfirm('stmt_apply');window.__aiAuto=false;return r;"), true, 'AI 비서 확인 카드 그대로');
    // Claude 도장·도장 없음·카톡봇 id 아님은 '카톡 승인 요청'이 아니다(까닭도 안 적음)
    await apply([sch('Claude 도장', '2026-12-04', { approved: stamp('claude') }), Object.assign(sch('id 아님', '2026-12-04'), { id: 'cl-20261129-1' }), sch('도장 없음', '2026-12-04', { approved: undefined })]);
    assert.equal(run('return state.aiOps;'), null);
    assert.deepEqual(done(), []);
  });

  vm.runInContext('state.dirHandle=null;', ctx);
  assert.equal(writes, fetchAtBoot, '바깥 요청 없음');
  console.log('kakaostatus-v633: ' + passed + '/8');
  if (passed !== 8) process.exit(1);
})().catch(e => { console.error('FAIL kakaostatus-v633', e && e.stack || e); process.exit(1); });
