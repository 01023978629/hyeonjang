/* v632 📑 공사내역서(대표가 고객에게 직접 내는 내역서)도 작업내역서만큼 알아보기 (단위 검사)
   대표 요청(11/28~29) "공사 내역서를 반영에 더 잘 인식 되게해줘". 공사내역서 = 제목 '공 사 내 역 서' · 수신 '귀하'(이름 없음) · 현장명('단지 동 호') · 공사일자 · 작성일자 ·
   표 '순번 | 공정 | 항목 | 규격/비고 | 단위 | 수량 | 단가 | 금액' · '합 계 (금액 합계)' · 오른쪽 공급자 칸. v631 은 문서가 늘 '작업내역서', 받는 분이 비어(장부·수금 '거래처 미기재') 들어갔다.
   ① 실제 꼴(합성) — 문서 '공사내역서' · 받는 분 = 현장명 · 줄 날짜 = 공사일자 · 위치 = 현장명 · 경고 없음 · stmt_apply 저절로 · 견적 제목·품목 규격·가상 견적 파일 이름 (PARSE)
   ② stmt_apply 로 넣기 — stmt.doc·to · 📑 장부·미수 묶음이 고객마다 따로('거래처 미기재' 아님) · 미리보기 · 다시 넣으면 '이미' (APPLY)
   ③ 📑 확인 창 — 제목 '📑 공사내역서 반영' · 공사내역서 표시 · 받는 분 칸 = 현장명 · 줄 note · [반영] 하면 doc·to 그대로 (REVIEW)
   ④ 머리글 위 칸 — 수신이 비면 공급자 칸을 받는 분으로 안 읽음 · '님 귀하'·'귀중' 뗌 · 현장명이 비면 파일 이름 · 그것도 없으면 빈 위치(경고) · 공사일자 없음 ·
      협력사 양식에서 받는 분이 비면 다음 이름표('작성일')를 받는 분으로 안 읽음 (HEAD)
   ⑤ 표 — 항목이 빈 줄은 공정 · '품명' 머리글 · 금액 ≠ 수량×단가(수식 값 없는 파일)면 경고 → 저절로 안 넣음 · 1원 차이는 봐줌 ·
      '공급가액·부가세·합계' 줄이면 공급가 양식(합계 다름 경고 없음) · 부가세가 10%가 아니면 예전처럼 (TABLE)
   ⑥ 협력사 작업내역서는 그대로 — 4칸 양식·병합 셀 통합본의 읽기·현장·계획·견적(제목·규격)이 v631 과 같다(문서 칸만 더해짐) (PARTNER)
   ⑦ 이미 넣은 공사내역서의 이름표(hjStmtDocRelabel) — doc·빈 받는 분·손대지 않은 제목·가상 파일 이름 · 한 번만 · 협력사·새 공사내역서·손댄 제목은 그대로 ·
      오래된 창이면 저장 표시 안 함 · 불러오기(applyData)에서 가상 견적 동기화 전에 부름 (RELABEL)
   ⑧ ✏ 줄 고치기 — 날짜를 바꿔도 품목 규격 뒤의 공정·수량(note)은 남음 (EDIT)
   브라우저 없이 돈다: index.html 앱 스크립트를 통째로 VM 에 올려(stmtapply-v631.unit.js 와 같은 틀) 진짜 hjStmtParse·hjStmtApplyPlan·aiToolRun·hjStmtReview·
   hjStmtDocRelabel·hjStmtLineEditPlan 을 부른다. 엑셀 라이브러리는 가짜(XLSX.read 가 JSON 격자 — SheetJS sheet_to_json(header:1, raw:true, defval:'') 꼴, 날짜는 엑셀 일련번호).
   실제 고객·주소·내역서 없음 — 현장·거래처·파일 이름은 모두 가짜.
   변이(HJ_V632_MUTATION): doc-off·to-off·title-off·spec-off·plan-doc-off 는 ①, review-doc-off·review-title-off 는 ③, after-off·honor-off·loc-off·to-any-doc 는 ④,
   cat-off·pum-off·qty-off·qty-strict·vat-off 는 ⑤, spec-partner 는 ⑥, relabel-off·relabel-any-doc·relabel-title-any·relabel-call-off 는 ⑦, edit-tail-off 는 ⑧ 에서 실패해야 한다.
   HJ_V632_BASELINE=<commit>(예: fd448a3 = v631+배포 지킴) 은 ①에서. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
let html = process.env.HJ_V632_BASELINE
  ? execFileSync('git', ['show', process.env.HJ_V632_BASELINE + ':index.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  : fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const MUT = {
  'doc-off': ["  if(t)return t+'내역서';\n  return /공사\\s*내역서/.test(hjStmtCell(fileName))?'공사내역서':'작업내역서';", "  return '작업내역서';"],
  'to-off': ["(doc==='공사내역서'?(site||fileSite).slice(0,60):", "(doc==='공사내역서'?'':"],
  'to-any-doc': ["||(doc==='공사내역서'?(site||fileSite).slice(0,60):", "||(true?(site||fileSite).slice(0,60):"],
  'spec-partner': ["return n?(b?b+' · ':'')+n:b;}", "return (b?b+' · ':'')+n;}"],
  'title-off': ["same=!!(t&&pk&&hjStmtKey(t).indexOf(pk)===0);", 'same=false;'],
  'spec-off': ["function hjStmtItemSpec(l){const b=hjStmtSpecBase(l&&l.d,l),n=hjStmtCell(l&&l.note);", "function hjStmtItemSpec(l){const b=hjStmtSpecBase(l&&l.d,l),n='';"],
  'plan-doc-off': ["  const plan={src:r.file,file:r.file,doc:r.doc||'작업내역서',to:hjStmtCell(r.to||''),date:r.date,", "  const plan={src:r.file,file:r.file,doc:'작업내역서',to:hjStmtCell(r.to||''),date:r.date,"],
  'review-doc-off': ["      const plan={src:r.file,file:r.file,doc:r.doc||'작업내역서',", "      const plan={src:r.file,file:r.file,doc:'작업내역서',"],
  'review-title-off': ["  openModal('📑 '+(r.doc||'작업내역서')+' 반영',body,[", "  openModal('📑 작업내역서 반영',body,["],
  'after-off': ["return k&&(HJ_STMT_HEAD_LABEL_RE.test(k)||HJ_STMT_SUPPLIER_RE.test(k))?'':v;", 'return v;'],
  'honor-off': [".replace(HJ_STMT_HONOR_RE,'');   // v632", ".replace(/^귀하$/,'');   // v632"],
  'loc-off': ["  if(doc==='공사내역서')parsed.forEach(s=>{if(s.locSrc==='work')s.lines.forEach(l=>{l.loc=fileSite;});});", ''],
  'cat-off': ['    const wk=work||cat;', '    const wk=work;'],
  'pum-off': ['(작업명|작업내용|공사내용|품목|품명|내용|항목)$', '(작업명|작업내용|공사내용|품목|내용|항목)$'],
  'qty-off': ['      if(q!=null&&q>0&&p!=null&&Math.abs(Math.round(q*p)-amt)>1)out.qtyOff.push(wk||hjNum(amt));', ''],
  'qty-strict': ['Math.abs(Math.round(q*p)-amt)>1)out.qtyOff', 'Math.abs(q*p-amt)>0)out.qtyOff'],
  'vat-off': ["  else if(vatRow>0&&out.stated!=null&&out.stated===run+vatRow&&vatRow===Math.round(run*0.1)){out.vatHint='separate';out.vatRow=vatRow;}", ''],
  'relabel-off': ['function hjStmtDocRelabel(){\n  let n=0;', 'function hjStmtDocRelabel(){\n  let n=0;return n;'],
  'relabel-any-doc': ["if(!s||typeof s!=='object'||(s.doc&&s.doc!=='작업내역서'))return;", "if(!s||typeof s!=='object')return;"],
  'relabel-title-any': ["    if(String(q.title||'')===oldTitle){q.title=", '    if(true){q.title='],
  'relabel-call-off': ['  try{ hjStmtDocRelabel(); }catch(e){}', ''],
  'edit-tail-off': ["tail=ob&&sp.indexOf(ob+' · ')===0?sp.slice(ob.length+3):''", "tail=''"]
};
if (process.env.HJ_V632_MUTATION) {
  const m = MUT[process.env.HJ_V632_MUTATION]; assert.ok(m, 'unknown mutation ' + process.env.HJ_V632_MUTATION);
  assert.equal(html.split(m[0]).length, 2, 'mutation anchor ' + process.env.HJ_V632_MUTATION); html = html.replace(m[0], () => m[1]);
}

function any(name) {
  const fn = function () {};
  return new Proxy(fn, {
    get(t, k) { if (k === Symbol.iterator) return function* () {}; if (k === Symbol.toPrimitive) return () => ''; if (k === 'then') return undefined; if (k === 'length') return 0; return any(name + '.' + String(k)); },
    set() { return true; }, apply() { return any(name + '()'); }, construct() { return any('new ' + name); }, has() { return true; }
  });
}
let writes = 0;
const store = new Map();
const appCode = (() => {
  const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g; let m, code = '';
  while ((m = re.exec(html))) if (m[1].length > code.length) code = m[1];
  assert.ok(code.length > 1e6, '앱 스크립트를 찾음');
  return code;
})();
function loadApp() {
  const noop = () => {};
  const ctx = {
    console: { log: noop, info: noop, warn: noop, error: noop, debug: noop }, setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop,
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
  try { vm.runInContext(appCode, ctx, { filename: 'index.html#app-script' }); }
  catch (e) { throw new Error('앱 스크립트를 VM 에 올리지 못함 — 새 브라우저 API 면 이 검사의 ctx 에 더하라: ' + (e && e.message)); }
  return ctx;
}
const ctx = loadApp();
const fetchAtBoot = writes;
const run = (src) => JSON.parse(JSON.stringify(vm.runInContext('(()=>{' + src + '})()', ctx)) ?? null);
const runA = async (src) => { const v = await vm.runInContext('(async()=>{' + src + '})()', ctx); return v === undefined ? null : JSON.parse(JSON.stringify(v)); };
const J = JSON.stringify;

const TODAY = '2026-11-29';
const SER = d => (Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) - Date.UTC(1899, 11, 30)) / 86400000;
// 공사내역서 — 실제 양식과 같은 칸 배치(합성 이름·숫자). SheetJS 는 빈 줄을 빼고(blankrows:false) 병합 셀은 왼쪽 위만 값
const SITE = '가상숲마을 101동 1203호', NAME_G = '공사내역서20261120_가상숲마을_101동1203호.xlsx';
const ROWS_G = [[1, '미장·방수', '바닥 미장 및 욕실 방수', '', '식', 1, 400000, 400000], [2, '설비', '수도 작업', '', '개소', 2, 100000, 200000]];
function gongsa(o = {}) {
  const g = [['공 사 내 역 서', '', '', '', '', '', '', ''],
    ['수    신', '', o.to == null ? '            귀하' : o.to, '', '공급자: 가상인테리어  (대표 가상)', '', '', ''],
    ['현 장 명', '', o.site == null ? SITE : o.site, '', '사업자번호: 000-00-00000', '', '', ''],
    ['공사일자', '', o.wd === undefined ? SER('2026-11-14') : o.wd, '', '가상시 가상구 가상로 1', '', '', ''],
    ['작성일자', '', o.date === undefined ? SER('2026-11-20') : o.date, '', 'TEL 010-0000-0000', '', '', ''],
    o.hdr || ['순번', '공정', '항목', '규격/비고', '단위', '수량', '단가', '금액']];
  (o.rows || ROWS_G).forEach(r => g.push(r));
  (o.tail || [['합    계 (금액 합계)', '', '', '', '', '', '', (o.rows || ROWS_G).reduce((a, r) => a + r[7], 0)]]).forEach(r => g.push(r));
  g.push(['위와 같이 공사를 시행하였음을 확인합니다.', '', '', '', '', '', '', '']);
  return [{ name: '공사내역서', grid: g }];
}
const SH_G = gongsa();
ctx.XLSX = {
  read: u8 => { const j = JSON.parse(Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength).toString('utf8')); return { SheetNames: j.map(s => s.name), Sheets: Object.fromEntries(j.map(s => [s.name, s.grid])) }; },
  utils: { sheet_to_json: ws => ws }
};
let fid = 0;
const fileRec = (name, sh) => ({ id: 'SF' + (++fid), name, prefix: '작업내역서/', kind: 'other', ext: 'xlsx', size: 100, when: new Date('2026-11-20T01:00:00Z'), _file: new File([JSON.stringify(sh)], name) });

const PJS = ['가상숲마을', '가상별빛타운', '한울타운'];
let toasts = [], modals = [], dirty = 0;
ctx.toast = (t) => { toasts.push(String(t)); };
ctx.openModal = (title, body, btns) => { modals.push({ title: String(title), body: String(body || ''), btns: btns || [] }); };
ctx.closeModal = () => {}; ctx.render = () => {}; ctx.markDirty = () => { dirty++; };
ctx.hjSnapshot = () => Promise.resolve(true);
const realLocalDate = ctx.localDate;
ctx.localDate = d => (d === undefined ? TODAY : realLocalDate(d));
function reset(stmtFiles) {
  toasts = []; modals = []; dirty = 0; store.clear();
  ctx.__seedFiles = PJS.map((p, i) => ({ id: 'PH' + i, name: 'ph' + i + '.jpg', ext: 'jpg', kind: 'photo', project: p, when: new Date('2026-11-14T01:00:00Z') })).concat(stmtFiles || []);
  vm.runInContext(`if(typeof __hjStmtApplyMemo!=="undefined")__hjStmtApplyMemo.clear();__tabStale=false;state._demo=false;state.claudeDone=[];state.editingQuote=null;
    state.projects=${J(PJS.map(name => ({ name, stage: 1, received: 0, phases: [] })))};
    state.files=__seedFiles;state.quotes=[];state.payLog=[];state.schedule=[];state.notes=[];state.expenses=[];state.goals={};`, ctx);
}
const parse = (sh, name) => run(`const r=hjStmtParse(${J(sh)},${J(name)});return r;`);
const brief = r => ({ doc: r.doc, to: r.to, date: r.date, stated: r.stated, sum: r.sum, vat: r.vatHint, warn: r.warn, lines: r.lines.map(l => [l.d, l.loc, l.work, l.amt, l.note || '']) });
const planOf = (sh, name) => run(`const r=hjStmtParse(${J(sh)},${J(name)}),A=hjStmtApplyPlan(r);return {doc:A.plan.doc,to:A.plan.to,choice:A.plan.groups.map(g=>g.choice),why:A.why};`);
const stmtQuotes = () => run('return (state.quotes||[]).filter(q=>q&&q.stmt).map(q=>({project:q.project,title:q.title,doc:q.stmt.doc,to:q.stmt.to,date:q.stmt.date,total:quoteCalc(q).total,specs:q.items.map(i=>i.spec),lines:q.stmt.lines.map(l=>[l.d,l.loc,l.work,l.amt])}));');

// 협력사 작업내역서(합성) — 4칸 양식(받는 분·작성일 · 작업 날짜 | 위치 | 작업명 | 작업비용 · 이어지는 줄 · 금액 없는 줄은 위 작업명에 붙임 · 합계 · 비고)
const NAME_PA = '작업내역서20261030_가상누수.xlsx';
const PARTNER_A = [{ name: '작업 내역서', grid: [
  ['작업 내역서', '', '', ''], ['받는 분', '가상누수', '작성일', SER('2026-10-30')], ['작성자 / 업체명', '가상/가상인테리어', '연락처', '010-0000-0000'],
  ['아래와 같이 작업 내역을 보내드립니다.', '', '', ''], ['', '', '', '단위: 원'], ['작업 날짜', '위치', '작업명', '작업비용'],
  [SER('2026-10-13'), '가상동 가상숲마을 101동 1203호', '온냉수 교체 (10/13~14, 2일 작업)', 1800000],
  [SER('2026-10-15'), '가상별빛타운 7-802', '우수관 교체', 220000], ['', '가상별빛타운 7-803', '우수관 교체', 220000],
  [SER('2026-10-20'), '', '부분 줄눈 보수', 50000], ['', '', '실리콘', ''],
  ['합 계', '', '', 2290000], ['비고', '작업 기간 2026-10-13 ~ 2026-10-20', '', '']] }];
// 병합 셀(값이 0·3·6·9 칸) 개별 시트 + 통합본
const NAME_PB = '작업내역서_개별1건_통합본.xlsx';
const ROW12 = (a, b, c, d) => [a, '', '', b, '', '', c, '', '', d, '', ''];
const PARTNER_B = [
  { name: '01_가상센트럴', grid: [ROW12('작업 내역서', '', '', ''), ROW12('받는 분', '미기재', '작성일', SER('2026-09-29')), ROW12('작업 날짜', '위치', '작업명', '작업비용'),
    ROW12('미기재', '가상 센트럴\n602동 1005호', '화장실 방수 2개\n(1차)', 900000), ROW12('', '', '화장실 방수 2개\n(2차)', ''), ROW12('', '', '엑셀 2개', 100000), ROW12('', '', '샤워기', '서비스'), ROW12('합 계', '', '', 1000000)] },
  { name: '04_통합본', grid: [ROW12('작업 내역서', '', '', ''), ROW12('받는 분', '현장별 내역 참조', '작성일', SER('2026-09-29')), ROW12('작업 날짜', '위치', '작업명', '작업비용'),
    ROW12('미기재', '가상 센트럴\n602동 1005호', '화장실 방수 2개\n(1차)', 900000), ROW12('', '', '화장실 방수 2개\n(2차)', ''), ROW12('', '', '엑셀 2개', 100000), ROW12('', '', '샤워기', '서비스'),
    ROW12('가상 센트럴 소계', '', '', 1000000), ROW12('9월 7일', '가상 한빛아파트\n102동 109호', '베란다 방수\n(1차)', 500000), ROW12('9월 8일', '', '베란다 도막 방수', ''),
    ROW12('가상 한빛 소계', '', '', 500000), ROW12('합 계', '', '', 1500000)] }];

let passed = 0;
async function test(name, fn) { await fn(); passed++; console.log('PASS stmt-gongsa-v632 ' + name); }

(async () => {
  await test('① 실제 꼴(합성) — 공사내역서 · 받는 분 = 현장명 · 공사일자 · 경고 없음 · 저절로 · 견적 제목·규격·가상 파일 (PARSE)', async () => {
    reset();
    const r = parse(SH_G, NAME_G);
    assert.deepEqual(brief(r), {
      doc: '공사내역서', to: SITE, date: '2026-11-20', stated: 600000, sum: 600000, vat: 'included', warn: [],
      lines: [['2026-11-14', SITE, '바닥 미장 및 욕실 방수', 400000, '미장·방수 · 1식'], ['2026-11-14', SITE, '수도 작업', 200000, '설비 · 2개소 × 100,000']]
    }, '읽기 ' + J(brief(r)));
    assert.deepEqual(planOf(SH_G, NAME_G), { doc: '공사내역서', to: SITE, choice: ['가상숲마을'], why: '' }, 'stmt_apply 계획 — 애매한 것 없음(저절로 넣음)');
    const q = run(`const r=hjStmtParse(${J(SH_G)},${J(NAME_G)}),A=hjStmtApplyPlan(r),p=A.plan;
      const q=hjStmtBuildQuote({src:p.src,file:p.file,doc:p.doc,to:p.to,date:p.date,vat:p.vat,project:'가상숲마을',lines:p.groups[0].lines});
      const q2=hjStmtBuildQuote({src:p.src,file:p.file,doc:p.doc,to:p.to,date:p.date,vat:p.vat,project:'가상별빛타운',lines:p.groups[0].lines});
      state.quotes.push(q);syncQuoteToProject(q);
      return {title:q.title,title2:q2.title,file:(state.files.find(f=>f.id==='quote_'+q.id)||{}).name,doc:q.stmt.doc,to:q.stmt.to,total:q.stmt.total,specs:q.items.map(i=>i.spec),names:q.items.map(i=>i.name),
        lines:q.stmt.lines,memo:q.memo.split(String.fromCharCode(10))[0]};`);
    assert.equal(q.title, '공사내역서 ' + SITE + ' 11/20', '제목 — 받는 분이 현장 이름으로 시작하면 현장을 다시 안 붙임');
    assert.equal(q.title2, '공사내역서 ' + SITE + ' 11/20 · 가상별빛타운', '다른 현장에 넣으면 현장을 붙임');
    assert.equal(q.file, '[견적서] 공사내역서 ' + SITE + ' 11/20.pdf', '파일 목록 이름');
    assert.deepEqual([q.doc, q.to, q.total], ['공사내역서', SITE, 600000]);
    assert.deepEqual(q.specs, ['11/14 ' + SITE + ' · 미장·방수 · 1식', '11/14 ' + SITE + ' · 설비 · 2개소 × 100,000'], '품목 규격에 공정·수량');
    assert.deepEqual(q.names, ['바닥 미장 및 욕실 방수', '수도 작업'], '품목 이름 = 항목(공정을 앞에 안 붙임 — 같은 줄 알아보기 그대로)');
    assert.deepEqual(q.lines, [{ d: '2026-11-14', loc: SITE, work: '바닥 미장 및 욕실 방수', amt: 400000 }, { d: '2026-11-14', loc: SITE, work: '수도 작업', amt: 200000 }], '저장 줄 모양은 그대로(note 없음)');
    assert.equal(q.memo, '공사내역서 2026-11-20 · ' + SITE + ' — 📑 작업내역서 반영');
  });

  await test('② stmt_apply 로 넣기 — doc·to · 장부·미수 묶음이 고객마다 · 미리보기 · 다시 넣으면 이미 (APPLY)', async () => {
    const NAME_H = '공사내역서20261121_한울타운_3동101호.xlsx', SITE_H = '한울타운 3동 101호';
    reset([fileRec(NAME_G, SH_G), fileRec(NAME_H, gongsa({ site: SITE_H, date: SER('2026-11-21'), rows: [[1, '철거', '욕실 철거', '', '식', 1, 300000, 300000]] }))]);
    const P = await runA(`const P=await hjStmtApplyPrep({file:${J(NAME_G)}});return {st:P.st,why:P.why};`);
    assert.deepEqual(P, { st: 'auto', why: '' }, '저절로 넣어도 됨');
    const pv = run(`return aiActionWarnings('stmt_apply',{file:${J(NAME_G)}});`);
    assert.ok(pv.some(x => x.indexOf('📄 ' + NAME_G + ' · 공사내역서 · 받는 분 ' + SITE + ' · 작성일 2026-11-20 · 합계 600,000원') === 0), '미리보기 ' + J(pv));
    const out = await runA(`return await aiToolRun('stmt_apply',{file:${J(NAME_G)}});`);
    assert.equal(out.새견적, 1, J(out));
    await runA(`return await aiToolRun('stmt_apply',{file:${J(NAME_H)}});`);
    const qs = stmtQuotes();
    assert.deepEqual(qs.map(q => [q.project, q.doc, q.to, q.title, q.total]), [
      ['가상숲마을', '공사내역서', SITE, '공사내역서 ' + SITE + ' 11/20', 600000],
      ['한울타운', '공사내역서', SITE_H, '공사내역서 ' + SITE_H + ' 11/21', 300000]], J(qs));
    const led = run('return hjStmtLedger().map(s=>[s.doc,s.to,s.total,s.left]);');
    assert.deepEqual(led, [['공사내역서', SITE_H, 300000, 300000], ['공사내역서', SITE, 600000, 600000]], '장부 — 문서·받는 분');
    const dun = run('return hjStmtDunGroups().map(g=>[g.to,g.list.length,g.left]);');
    assert.deepEqual(dun, [[SITE, 1, 600000], [SITE_H, 1, 300000]], '미수 묶음이 고객마다 따로(거래처 미기재 한 묶음이 아님)');
    assert.ok(!run('return hjStmtDunText(' + J(SITE) + ',[]);').includes(SITE_H), '한 고객 안내 글에 다른 고객 내역서가 안 섞임');
    assert.equal(run(`return hjStmtDetailData(${J(NAME_G)}).doc;`), '공사내역서');
    const again = await runA(`return await aiToolRun('stmt_apply',{file:${J(NAME_G)}});`);
    assert.equal(again.이미, 1, '다시 넣으면 이미');
    assert.equal(stmtQuotes().length, 2);
  });

  await test('③ 📑 확인 창 — 제목·공사내역서 표시·받는 분 칸·줄 note · [반영] 하면 doc·to 그대로 (REVIEW)', async () => {
    reset();
    const anyDoc = ctx.document;
    const val = { stmtTo: '', stmtDate: '' };
    const fakeRoot = {
      querySelectorAll: () => [],
      querySelector: sel => (sel === '#stmtTo' ? { value: val.stmtTo } : sel === '#stmtDate' ? { value: val.stmtDate } : sel === 'input[name="stmtVat"]:checked' ? { value: 'included' } : null)
    };
    ctx.document = new Proxy({}, { get: (t, k) => (k === 'querySelector' ? (s => (s === '#modalRoot' ? fakeRoot : anyDoc.querySelector(s))) : anyDoc[k]) });
    try {
      run(`hjStmtReview(hjStmtParse(${J(SH_G)},${J(NAME_G)}));return 1;`);
      const m = modals[modals.length - 1];
      assert.equal(m.title, '📑 공사내역서 반영');
      assert.match(m.body, /<b data-stmt-doc>공사내역서<\/b>/);
      assert.match(m.body, new RegExp('id="stmtTo" value="' + SITE + '"'), '받는 분 칸 = 현장명');
      assert.match(m.body, /data-stmt-note-line[^>]*>\(미장·방수 · 1식\)/);
      val.stmtTo = SITE; val.stmtDate = '2026-11-20';
      await m.btns.find(b => b.label === '반영').fn();
      assert.deepEqual(stmtQuotes().map(q => [q.project, q.doc, q.to, q.total]), [['가상숲마을', '공사내역서', SITE, 600000]]);
      assert.ok(toasts.some(t => t.indexOf('📑 공사내역서 반영: 새 견적 1건') === 0), J(toasts));
      // 협력사 작업내역서는 예전 제목 그대로
      run(`hjStmtReview(hjStmtParse(${J(PARTNER_A)},${J(NAME_PA)}));return 1;`);
      assert.equal(modals[modals.length - 1].title, '📑 작업내역서 반영');
      assert.doesNotMatch(modals[modals.length - 1].body, /data-stmt-doc|data-stmt-note-line/);
    } finally { ctx.document = anyDoc; }
  });

  await test('④ 머리글 위 칸 — 공급자 칸·다음 이름표를 값으로 안 읽음 · 귀하 떼기 · 현장명 없으면 파일 이름 · 공사일자 없음 (HEAD)', async () => {
    reset();
    let r = parse(gongsa({ to: '' }), NAME_G);
    assert.equal(r.to, SITE, '수신이 비면 공급자 칸이 아니라 현장명 ' + J(r.to));
    r = parse(gongsa({ to: '가상고객 님 귀하' }), NAME_G);
    assert.equal(r.to, '가상고객');
    r = parse(gongsa({ to: '가상건설 귀중' }), NAME_G);
    assert.equal(r.to, '가상건설');
    r = parse(gongsa({ site: '' }), NAME_G);
    assert.deepEqual([r.to, r.lines.map(l => l.loc), r.warn], ['가상숲마을 101동1203호', ['가상숲마을 101동1203호', '가상숲마을 101동1203호'], []], '현장명이 비면 파일 이름의 현장 부분(사업자번호 칸 아님)');
    assert.deepEqual(planOf(gongsa({ site: '' }), NAME_G).choice, ['가상숲마을']);
    r = parse(gongsa({ site: '' }), '공사내역서20261120_가상숲마을_101동1203호 (1).xlsx');
    assert.equal(r.to, '가상숲마을 101동1203호', '사본 표시 뗌');
    r = parse(gongsa({ site: '' }), '20261120_공사내역서.xlsx');
    assert.deepEqual([r.to, r.lines.map(l => l.loc)], ['', ['', '']], '파일 이름에도 현장이 없으면 빈 위치(항목 글자를 위치로 안 씀)');
    assert.ok(r.warn.some(w => /위치가 빈 줄/.test(w)));
    assert.match(planOf(gongsa({ site: '' }), '20261120_공사내역서.xlsx').why, /위치가 빈 줄/);
    r = parse(gongsa({ wd: '' }), NAME_G);
    assert.deepEqual([r.lines.map(l => l.d), r.date, r.warn], [['', ''], '2026-11-20', []], '공사일자가 없으면 줄 날짜 없음(매출 월 = 작성일)');
    assert.equal(planOf(gongsa({ wd: '' }), NAME_G).why, '');
    assert.match(planOf(gongsa({ date: SER('2026-12-05') }), '공사내역서20261205_가상숲마을_101동1203호.xlsx').why, /작성일\(2026-12-05\)이 미래예요/, '미래 작성일은 저절로 안 넣음');
    assert.match(planOf(gongsa({ wd: SER('2026-11-25') }), NAME_G).why, /작성일보다 늦은 작업 날짜 2줄/);
    // 제목이 없어도 파일 이름에 공사내역서 · 제목이 공사내역서면 파일 이름과 상관없이
    const noTitle = gongsa(); noTitle[0].grid[0] = ['', '', '', '', '', '', '', 'x'];
    assert.equal(parse(noTitle, NAME_G).doc, '공사내역서');
    assert.equal(parse(SH_G, '가상숲마을 정산.xlsx').doc, '공사내역서');
    // 협력사 양식에서 받는 분이 비면 — 다음 이름표('작성일')를 받는 분으로 읽지 않는다
    const pa = JSON.parse(J(PARTNER_A)); pa[0].grid[1][1] = '';
    r = parse(pa, '작업내역서20261030.xlsx');
    assert.deepEqual([r.doc, r.to, r.date], ['작업내역서', '', '2026-10-30']);
    r = parse(pa, NAME_PA);
    assert.deepEqual([r.doc, r.to], ['작업내역서', '가상누수'], '받는 분이 비면 예전처럼 파일 이름의 거래처(공사내역서 규칙은 협력사에 안 씀)');
  });

  await test('⑤ 표 — 공정·품명 · 수량×단가 확인(1원 봐줌) · 부가세 줄 (TABLE)', async () => {
    reset();
    let r = parse(gongsa({ rows: [[1, '철거', '', '', '식', 1, 300000, 300000], [2, '설비', '수도 작업', '', '개소', 1, 300000, 300000]] }), NAME_G);
    assert.deepEqual(r.lines.map(l => [l.work, l.note || '']), [['철거', '1식'], ['수도 작업', '설비 · 1개소']], '항목이 빈 줄은 공정');
    r = parse(gongsa({ hdr: ['순번', '공종', '품명', '규격', '단위', '수량', '단가', '금액'] }), NAME_G);
    assert.deepEqual([r.lines.map(l => l.work), r.stated, r.warn], [['바닥 미장 및 욕실 방수', '수도 작업'], 600000, []], "'품명' 머리글");
    // 수식 값이 비어 0원으로 읽힌 파일(SheetJS 는 값 없는 수식 칸을 0 으로) — 0원 내역서를 저절로 넣지 않는다
    const zero = gongsa({ rows: ROWS_G.map(x => x.slice(0, 7).concat([0])) });
    r = parse(zero, NAME_G);
    assert.deepEqual([r.sum, r.stated], [0, 0]);
    assert.deepEqual(r.warn, ['금액이 수량×단가와 다른 줄 2개(‘바닥 미장 및 욕실 방수’, ‘수도 작업’) — 원본을 확인하세요(엑셀 수식 값이 비어 있으면 금액이 0원으로 읽혀요).']);
    assert.match(planOf(zero, NAME_G).why, /^⚠ 금액이 수량×단가와 다른 줄 2개/);
    // 반올림 1원은 봐준다(0.5 × 333,333 = 166,666.5)
    r = parse(gongsa({ rows: [[1, '도장', '벽 도장', '', '평', 0.5, 333333, 166666]] }), NAME_G);
    assert.deepEqual([r.warn, r.lines[0].note], [[], '도장 · 0.5평 × 333,333']);
    // 공급가액 · 부가세 · 합계 — 공급가 양식(합계 다름 경고 없이 공급가 경고 하나)
    const vat = gongsa({ tail: [['공급가액', '', '', '', '', '', '', 600000], ['부가세(10%)', '', '', '', '', '', '', 60000], ['합    계', '', '', '', '', '', '', 660000]] });
    r = parse(vat, NAME_G);
    assert.deepEqual([r.vatHint, r.stated, r.sum, r.warn], ['separate', 660000, 600000, ["부가세 줄(60,000원)이 따로 있는 양식입니다(합계 = 줄 합 + 부가세) — 부가세를 '공급가'로 골라 두었습니다."]]);
    const vq = run(`const r=hjStmtParse(${J(vat)},${J(NAME_G)}),p=hjStmtApplyPlan(r).plan;const q=hjStmtBuildQuote({src:p.src,file:p.file,doc:p.doc,to:p.to,date:p.date,vat:p.vat,project:'가상숲마을',lines:p.groups[0].lines});return [p.vat,q.stmt.total,quoteCalc(q).total];`);
    assert.deepEqual(vq, ['separate', 660000, 660000], '기본값대로 넣으면 매출 = 내역서 합계');
    // 부가세 줄이 10% 가 아니면 예전처럼(합계 다름 경고 · 포함)
    r = parse(gongsa({ tail: [['부가세', '', '', '', '', '', '', 50000], ['합    계', '', '', '', '', '', '', 650000]] }), NAME_G);
    assert.deepEqual([r.vatHint, r.warn], ['included', ['내역서 합계 650,000원과 줄 금액 합 600,000원이 다릅니다 — 원본을 확인하세요.']]);
  });

  await test('⑥ 협력사 작업내역서는 그대로 — 읽기·현장·계획·견적 제목·규격 (PARTNER)', async () => {
    reset();
    const a = run(`const r=hjStmtParse(${J(PARTNER_A)},${J(NAME_PA)}),A=hjStmtApplyPlan(r),p=A.plan;
      const qs=p.groups.filter(g=>g.choice&&g.choice.indexOf('__new__:')<0).map(g=>{const q=hjStmtBuildQuote({src:p.src,file:p.file,doc:p.doc,to:p.to,date:p.date,vat:p.vat,project:g.choice,lines:g.lines});return [q.title,q.items.map(i=>[i.name,i.spec,i.price]),q.stmt.doc,q.stmt.to];});
      return {r,plan:{doc:p.doc,to:p.to,choice:p.groups.map(g=>g.choice),why:A.why},qs};`);
    const { doc, ...rest } = a.r;
    assert.equal(doc, '작업내역서');
    assert.deepEqual(rest, {
      file: NAME_PA, to: '가상누수', date: '2026-10-30',
      lines: [{ d: '2026-10-13', loc: '가상동 가상숲마을 101동 1203호', work: '온냉수 교체 (10/13~14, 2일 작업)', amt: 1800000, sheet: '작업 내역서' },
        { d: '2026-10-15', loc: '가상별빛타운 7-802', work: '우수관 교체', amt: 220000, sheet: '작업 내역서' },
        { d: '2026-10-15', loc: '가상별빛타운 7-803', work: '우수관 교체', amt: 220000, sheet: '작업 내역서' },
        { d: '2026-10-20', loc: '가상별빛타운 7-803', work: '부분 줄눈 보수 · 실리콘', amt: 50000, sheet: '작업 내역서' }],
      stated: 2290000, sum: 2290000, sheets: ['작업 내역서'], skippedSheets: [], warn: [], vatHint: 'included'
    }, J(rest));
    assert.deepEqual(a.plan, { doc: '작업내역서', to: '가상누수', choice: ['가상숲마을', '가상별빛타운', '가상별빛타운'], why: '' });
    assert.deepEqual(a.qs, [
      ['작업내역서 가상누수 10/30 · 가상숲마을', [['온냉수 교체 (10/13~14, 2일 작업)', '10/13 가상동 가상숲마을 101동 1203호', 1636364]], '작업내역서', '가상누수'],
      ['작업내역서 가상누수 10/30 · 가상별빛타운', [['우수관 교체', '10/15 가상별빛타운 7-802', 200000]], '작업내역서', '가상누수'],
      ['작업내역서 가상누수 10/30 · 가상별빛타운', [['우수관 교체', '10/15 가상별빛타운 7-803', 200000], ['부분 줄눈 보수 · 실리콘', '10/20 가상별빛타운 7-803', 45455]], '작업내역서', '가상누수']], J(a.qs));
    // 병합 셀 양식 + 통합본(받는 분 '미기재'·'현장별 내역 참조') — 받는 분은 비고 통합본만 읽음
    const b = parse(PARTNER_B, NAME_PB);
    assert.deepEqual([b.doc, b.to, b.date, b.sheets, b.skippedSheets, b.stated, b.sum, b.warn, b.lines.map(l => [l.d, l.loc, l.work, l.amt])], ['작업내역서', '', '2026-09-29', ['04_통합본'], ['01_가상센트럴'], 1500000, 1500000,
      ['시트 ‘01_가상센트럴’는 다른 시트와 같은 줄이라 건너뛰었습니다.'],
      [['', '가상 센트럴 602동 1005호', '화장실 방수 2개 (1차) · 화장실 방수 2개 (2차)', 900000], ['', '가상 센트럴 602동 1005호', '엑셀 2개', 100000], ['', '가상 센트럴 602동 1005호', '샤워기(서비스)', 0],
        ['2026-09-07', '가상 한빛아파트 102동 109호', '베란다 방수 (1차) · 베란다 도막 방수', 500000]]], J(b));
  });

  await test('⑦ 이미 넣은 공사내역서의 이름표 — doc·받는 분·제목·가상 파일 · 한 번만 · 다른 견적은 그대로 (RELABEL)', async () => {
    reset();
    // v631 이 넣은 꼴: doc '작업내역서' · to '' · 제목 '작업내역서 11/20 · 현장'
    const mk = (id, src, doc, to, title, lines) => ({ id, title, no: 'Q' + id, date: '2026-11-20', project: '가상숲마을', vatIncluded: true, items: lines.map(l => ({ name: l.work, spec: '', qty: 1, price: Math.round(l.amt / 1.1) })), result: 'won',
      stmt: { v: 1, doc, to, date: '2026-11-20', file: src, src, key: src + '#가상숲마을', vat: 'included', total: lines.reduce((a, l) => a + l.amt, 0), lines } });
    const L = [{ d: '2026-11-14', loc: SITE, work: '바닥 미장', amt: 400000 }, { d: '2026-11-14', loc: SITE, work: '수도 작업', amt: 200000 }];
    ctx.__Q = [
      mk('g1', NAME_G, '작업내역서', '', '작업내역서 11/20 · 가상숲마을', L),
      mk('g2', '공사내역서20261120_가상숲마을_2동202호.xlsx', '작업내역서', '', '제가 고친 제목', [{ d: '2026-11-14', loc: '', work: 'a', amt: 100000 }, { d: '2026-11-14', loc: '', work: 'b', amt: 100000 }]),
      mk('g3', '공사내역서20261120_가상숲마을_3동303호.xlsx', '공사내역서', '', '공사내역서 11/20 · 가상숲마을', L),
      mk('p1', NAME_PA, '작업내역서', '', '작업내역서 11/20 · 가상숲마을', L),
      mk('t1', '20261021_공사내역서_가상.png', '공사내역서', '가상거래', '공사내역서 가상거래 10/21 · 가상숲마을', L)];
    vm.runInContext('state.quotes=JSON.parse(JSON.stringify(__Q));state.quotes.forEach(q=>syncQuoteToProject(q));', ctx);
    dirty = 0;
    assert.equal(run('return hjStmtDocRelabel();'), 2, '공사내역서 원본 + 예전 기본값인 것만');
    const got = run(`return state.quotes.map(q=>[q.id,q.stmt.doc,q.stmt.to,q.title,(state.files.find(f=>f.id==='quote_'+q.id)||{}).name]);`);
    assert.deepEqual(got, [
      ['g1', '공사내역서', SITE, '공사내역서 ' + SITE + ' 11/20', '[견적서] 공사내역서 ' + SITE + ' 11/20.pdf'],
      ['g2', '공사내역서', '가상숲마을 2동202호', '제가 고친 제목', '[견적서] 제가 고친 제목.pdf'],
      ['g3', '공사내역서', '', '공사내역서 11/20 · 가상숲마을', '[견적서] 공사내역서 11/20 · 가상숲마을.pdf'],
      ['p1', '작업내역서', '', '작업내역서 11/20 · 가상숲마을', '[견적서] 작업내역서 11/20 · 가상숲마을.pdf'],
      ['t1', '공사내역서', '가상거래', '공사내역서 가상거래 10/21 · 가상숲마을', '[견적서] 공사내역서 가상거래 10/21 · 가상숲마을.pdf']], J(got));
    assert.equal(dirty, 1, '저장 표시 한 번');
    assert.deepEqual(run('return state.quotes.map(q=>[quoteCalc(q).total,q.stmt.lines.length]);'), [[600000, 2], [200000, 2], [600000, 2], [600000, 2], [600000, 2]], '금액·줄 그대로');
    assert.equal(run('return hjStmtDocRelabel();'), 0, '두 번째는 할 일 없음(멱등)');
    assert.equal(dirty, 1);
    // 오래된 창 — 화면(메모리)만 고치고 저장 표시 안 함
    vm.runInContext('state.quotes=JSON.parse(JSON.stringify(__Q));__tabStale=true;', ctx); dirty = 0;
    assert.equal(run('return hjStmtDocRelabel();'), 2);
    assert.equal(dirty, 0, '오래된 창은 저장 표시 안 함');
    vm.runInContext('__tabStale=false;', ctx);
    // 불러오기(applyData) — 가상 견적 동기화 바로 앞에서 부른다(가상 파일이 새 제목으로 생기게)
    const fnSrc = run('return applyData.toString();');
    const iRel = fnSrc.indexOf('hjStmtDocRelabel()'), iSync = fnSrc.indexOf('state.quotes.forEach(q=>{ if(q&&q.project){ try{syncQuoteToProject(q);}catch(e){} } });');
    assert.ok(iRel > 0 && iSync > iRel, 'applyData 가 동기화 전에 이름표를 고침');
  });

  await test('⑧ ✏ 줄 고치기 — 날짜를 바꿔도 품목 규격 뒤의 공정·수량은 남음 (EDIT)', async () => {
    reset([fileRec(NAME_G, SH_G)]);
    await runA(`return await aiToolRun('stmt_apply',{file:${J(NAME_G)}});`);
    const qid = run('return state.quotes.find(q=>q.stmt).id;');
    const P = run(`const P=hjStmtLineEditPlan(${J(qid)},0,{d:'2026-11-13'});return P.why?{why:P.why}:{spec:P.c.items.map(i=>i.spec),d:P.c.stmt.lines[0].d};`);
    assert.deepEqual(P, { spec: ['11/13 ' + SITE + ' · 미장·방수 · 1식', '11/14 ' + SITE + ' · 설비 · 2개소 × 100,000'], d: '2026-11-13' }, J(P));
    // 협력사 줄(note 없음)은 예전 그대로 'M/D 위치'
    reset([fileRec(NAME_PA, PARTNER_A)]);
    await runA(`return await aiToolRun('stmt_apply',{file:${J(NAME_PA)}});`);
    const pq = run('return state.quotes.find(q=>q.stmt&&q.project==="가상숲마을").id;');
    const P2 = run(`const P=hjStmtLineEditPlan(${J(pq)},0,{d:'2026-10-12'});return P.why?{why:P.why}:P.c.items.map(i=>i.spec);`);
    assert.deepEqual(P2, ['10/12 가상동 가상숲마을 101동 1203호']);
  });

  assert.equal(writes, fetchAtBoot, '바깥 요청 없음');
  console.log('stmt-gongsa-v632: ' + passed + '/8');
  if (passed !== 8) process.exit(1);
})().catch(e => { console.error('FAIL stmt-gongsa-v632', e && e.stack || e); process.exit(1); });
