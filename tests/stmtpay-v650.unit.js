/* v650 🤖 내역서 수금(stmt_pay) — 가짜 장부로 계획·미리보기·입금·카톡 승인 반영까지. 브라우저·폴더·서버 없이 VM 에서 돈다.
   변이 HJ_V650_MUTATION: amt-default-off ① · left-check-off ③ · paid-skip-off ④ · future-off ⑥ · auto-off ⑨
   after-off ⑭ · toast-off ⑮ · received-text ⑯ · duplicate-site ⑰ · replay-off ⑱ · site-key ⑳ */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
let html = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const MUT = {
  'left-check-off': ['if(a.left!==undefined&&Math.round(a.left)!==s.left)', 'if(false)'],
  'paid-skip-off': ["if(s.left===0)return {st:'same'", "if(false)return {st:'same'"],
  'auto-off': ["HJ_KAKAO_AUTO_TOOLS.add('stmt_pay');", '//'],
  'future-off': ["if(d>today)return '입금일이 미래예요", "if(false)return '입금일이 미래예요"],
  'amt-default-off': ['const amt=a.amt===undefined?s.left:Math.round(a.amt);', 'const amt=Math.round(a.amt);'],
  'after-off': ['남은돈:after?.left??null', '남은돈:after.left'],
  'toast-off': ["payWon+=out.합계", 'payWon+=0'],
  'received-text': ['p.received=num(p.received)+amt;', 'p.received=(p.received||0)+amt;'],
  'duplicate-site': ["if(dup)return bad('이름이 같은 현장", "if(false)return bad('이름이 같은 현장"],
  'replay-off': ["done.add(x.stmtPay.slice(3))", "void 0"],
  'site-key': ['const tot=Object.create(null);s.quotes.forEach', 'const tot={};s.quotes.forEach'],
};
if (process.env.HJ_V650_MUTATION) {
  const m = MUT[process.env.HJ_V650_MUTATION]; assert.ok(m, 'unknown mutation ' + process.env.HJ_V650_MUTATION);
  assert.equal(html.split(m[0]).length, 2, 'mutation anchor ' + process.env.HJ_V650_MUTATION); html = html.replace(m[0], () => m[1]);
}
// 한 줄 함수 또는 닫는 괄호가 맨 앞에 오는 함수. 도구 표와 .add 도 앱 그대로 쓴다.
function grab(name) {
  const head = html.match(new RegExp('^(?:async )?function ' + name + '\\(.*', 'm'));
  assert.ok(head, name + ' 이 없다');
  if (/}\s*(?:\/\/.*)?$/.test(head[0])) return head[0];
  const end = html.indexOf('\n}', head.index);
  assert.ok(end > head.index, name + ' 끝이 없다');
  return html.slice(head.index, end + 2);
}
function decl(name) {
  const m = html.match(new RegExp('^const ' + name + '\\s*=[\\s\\S]*?;.*(?:\\n+' + name + '\\.add\\(.*)*', 'm'));
  assert.ok(m, name + ' 이 없다'); return m[0];
}
const CONST = ['AI_WRITE', 'AI_ALWAYS_CONFIRM', 'CLAUDE_REQ_DENY', 'HJ_PROOF', 'HJ_TAX_ISSUE_STATUSES',
  'HJ_KAKAO_AUTO_TOOLS', 'HJ_KAKAO_PHOTO_TOOLS', 'HJ_KAKAO_AUTO_VIA', 'HJ_KAKAO_AUTO_DAYS', 'HJ_KAKAO_AUTO_MAX', 'HJ_KAKAO_HELD_MAX', 'HJ_KAKAO_FIX_KEYS'];
const NAMES = ['num', 'won', 'hjIsNegativeAmount', 'isRealIsoDate', 'quoteCalc', 'hjStmtGross', 'hjStmtSrcOf', 'hjStmtLineOdd', 'hjStmtMd',
  'hjTaxIssueMethod', 'hjTaxIssueDay', 'hjTaxIssueRead', 'hjTaxIssueNormalize', 'hjTaxIssueApply', 'hjPayRecordAdd',
  'hjStmtLedger', 'hjStmtPayPlan', 'hjStmtPayCheck', 'hjStmtPayApply', 'hjStmtPayToolPlan', 'hjStmtPayTool', 'hjBankStmtLabel', 'hjStmtPayToolPreview', 'hjStmtPayToolSummary',
  'aiToolsToOpenAI', 'aiToolRun', 'aiActionLabel', 'aiActionWarnings', 'aiResultBrief', 'aiWriteNeedsConfirm', 'claudeReqBad', 'claudeDoneSet',
  'hjKakaoAutoOk', 'hjKakaoUnitReady', 'hjKakaoAutoCanWrite', 'hjKakaoCanWriteWhy', 'hjKakaoHeldWhy', 'hjKakaoStamped', 'hjKakaoHeldPlan', 'hjKakaoHeldAll',
  'hjKakaoHeldEntry', 'hjKakaoHeldKeep', 'hjKakaoHeldSave', 'hjStmtFolderState', 'hjStmtApplyPrepAll', 'hjKakaoAutoApply', 'hjKakaoApplyBatch'];
const TODAY = '2026-12-23', NOW = Date.parse(TODAY + 'T03:00:00Z'), TOOL = 'stmt_pay';
const SRC = '작업내역서_가상거래.xlsx', LABEL = '가상거래 작업내역서 12/10', A = '가상현장 가', B = '가상현장 나';
const args = { src: SRC, d: '2026-12-22', left: 5200000, label: '다른 이름' };
let dirty = 0, seq = 0, staff = false, snaps = 0, passed = 0;
let notice = '';
const X = vm.createContext({
  structuredClone, localDate: () => TODAY, uid: () => 'test' + (++seq), markDirty: () => { dirty++; },
  aiOpsEnsureState: () => null, portalAutoSync: () => {}, hjStmtApplyMask: s => s, hjPayPct: () => '', window: {}, hjPhotoScanDir: () => null,
  __tabStale: false, __appVersionUpdating: false, __hjKakaoApplying: false, __hjKakaoPending: null, hjStaffOn: () => staff,
  hjSnapshot: () => { snaps++; }, hjClaudeInboxNoticeRefresh: () => {}, toast: s => { notice = s; }
});
const tools = html.match(/^const AI_TOOLS\s*=\s*\[[\s\S]*?^\];/m);
assert.ok(tools, 'AI_TOOLS');
vm.runInContext(['Date.now=()=>' + NOW + ';', tools[0], ...CONST.map(decl), ...NAMES.map(grab)].join('\n'), X);
const plain = v => JSON.parse(JSON.stringify(v));
const req = (a, id = 'kb-test') => ({ id, tool: TOOL, args: a, approved: { via: 'kakao', at: new Date(NOW).toISOString() } });
function seed() {
  const q = (project, price) => ({ project, items: [{ qty: 1, price }], stmt: { src: SRC, doc: '작업내역서', to: '가상거래', date: '2026-12-10' } });
  dirty = snaps = 0; staff = false; notice = '';
  X.state = { quotes: [q(A, 3200000), q(B, 2000000)], projects: [{ name: A }, { name: B }], payLog: [], claudeDone: [] };
  return X.state;
}
function block(a, st, why) {
  const before = JSON.stringify(X.state), n = dirty;
  const p = X.hjStmtPayToolPlan(a);
  assert.equal(p.st, st); assert.match(p.why, why);
  assert.throws(() => X.hjStmtPayTool(a), e => e.name === 'Error' && e.message === p.why);
  assert.ok(X.aiActionWarnings(TOOL, a).join(' ').includes(p.why));
  assert.equal(X.hjKakaoAutoCanWrite(req(a)), false);
  assert.deepEqual(plain(X.hjKakaoCanWriteWhy(req(a))), { st: 'hold', why: p.why, fix: st === 'miss' ? 'reload' : 'none' });
  assert.equal(JSON.stringify(X.state), before); assert.equal(dirty, n);
}
function test(name, fn) { seed(); fn(); passed++; console.log('PASS stmtpay-v650 ' + name); }

test('① 금액 생략 → 전액 · 같은 묶음 · 장부 이름 · 현장별 누계', () => {
  const a = { ...args, method: '계좌이체' }, p = X.hjStmtPayToolPlan(a);
  assert.equal(p.st, 'ok'); assert.equal(p.amt, p.s.left); assert.equal(p.rows.length, 2);
  assert.equal(X.state.payLog.length, 0); assert.equal(dirty, 0);
  const out = X.hjStmtPayTool(a), log = X.state.payLog;
  assert.deepEqual(plain(out), { 적음: 2, 합계: 5200000, 내역서: LABEL, 남은돈: 0, 현장: [A + ' 3,200,000원', B + ' 2,000,000원'] });
  assert.equal(log.length, 2); assert.ok(log[0].stmtPay);
  assert.ok(log.every(r => r.stmt === SRC && r.stmtPay === log[0].stmtPay && r.d === a.d && r.method === a.method));
  assert.equal(log.reduce((n, r) => n + r.amt, 0), p.s.left);
  assert.deepEqual(X.state.projects.map(p => p.received), [3200000, 2000000]);
  assert.equal(X.hjStmtLedger()[0].left, 0); assert.equal(dirty, 1);
  assert.equal(X.aiResultBrief(TOOL, out), ' — 현장 2곳 · 5,200,000원');
});
test('② 일부 입금 — 이미 받은 돈을 뺀 비율 · 1원까지', () => {
  X.state.payLog.push({ stmt: SRC, project: A, amt: 1200000 });
  X.state.projects[0].received = 1200000;
  const a = { ...args, amt: 1001, left: 4000000.1, d: TODAY, method: '카드' };
  const out = X.hjStmtPayTool(a);
  assert.deepEqual(plain(out.현장), [A + ' 501원', B + ' 500원']);
  assert.equal(out.합계, 1001); assert.equal(out.남은돈, 3998999);
  assert.equal(X.hjStmtLedger()[0].left, out.남은돈); assert.equal(X.state.projects[0].received, 1200501);
  assert.equal(X.state.payLog[1].method, '카드');
});
test('③ 요청 뒤 다른 입금 또는 내역서 수정 → 보류', () => {
  X.hjStmtPayTool({ ...args, amt: 1200000 });
  block(args, 'changed', /5,200,000원.*4,000,000원/);
  seed(); X.state.quotes[1].items[0].price++;
  block({ ...args, amt: 1000 }, 'changed', /5,200,000원.*5,200,001원/);
});
test('④ 이미 다 받음 — 요청 때 남은 돈이 달라도 다시 쓰지 않는다', () => {
  X.hjStmtPayTool(args);
  assert.equal(X.hjStmtPayToolPlan(args).st, 'same'); assert.equal(X.hjKakaoAutoCanWrite(req(args)), true);
  const before = JSON.stringify(X.state), out = X.hjStmtPayTool(args);
  assert.deepEqual(plain(out), { 이미: true, 내역서: LABEL, 남은돈: 0 });
  assert.equal(X.aiResultBrief(TOOL, out), ' — 이미 다 받음');
  assert.equal(JSON.stringify(X.state), before); assert.equal(dirty, 1);
});
test('⑤ src 가 글자 그대로 같아야 함 · 지워진 현장이 있으면 다른 현장도 안 적음', () => {
  block({ ...args, src: SRC + ' ', label: LABEL }, 'miss', /내역서/);
  X.state.projects.pop();
  block(args, 'bad', /지워진 현장/);
});
test('⑥ 날짜·입금액·남은 돈·결제 방법·이름 확인', () => {
  block({ ...args, d: '2026-12-24' }, 'bad', /미래/);
  for (const d of ['2026-02-29', '2026-04-31', '2026-1-01', '', undefined]) block({ ...args, d }, 'bad', /입금일|날짜/);
  for (const amt of [5200001, 5200000.1, 0, -1, NaN, Infinity, null, '₩-1,000', '(100)']) block({ ...args, amt }, 'bad', /금액|입금액|남은 돈|마이너스/);
  for (const method of ['계좌', '이체', '', null]) block({ ...args, method }, 'bad', /방법|수단/);
  for (const method of ['현금', '계좌이체', '카드', '기타']) assert.equal(X.hjStmtPayToolPlan({ ...args, method }).st, 'ok');
  for (const label of [3, '가'.repeat(121)]) block({ ...args, label }, 'bad', /.+/);
  block({ ...args, left: NaN }, 'bad', /.+/);
  // 집계에서 빠진 현장의 입금도 장부에는 남는다. 나눌 수 있어도 장부 잔액을 넘으면 안 된다.
  X.state.payLog.push({ stmt: SRC, project: '가상현장 다', amt: 1000 });
  block({ src: SRC, d: TODAY, amt: 5200000 }, 'bad', /남은 돈/);
});
test('⑦ 요약·미리보기 — 장부와 입금일·현장별 금액 · 쓰지 않음', () => {
  const a = { ...args, amt: 1300000, label: LABEL }, before = JSON.stringify(X.state);
  assert.match(X.aiActionLabel(TOOL, a), /내역서 수금.*가상거래 작업내역서 12\/10.*1,300,000원.*12\/22/);
  const text = X.aiActionWarnings(TOOL, a).join(' ');
  for (const s of [LABEL, SRC, '5,200,000원', '1,300,000원', a.d, A, '800,000원', B, '500,000원']) assert.ok(text.includes(s), text);
  assert.match(X.aiActionLabel(TOOL, args), /5,200,000원/);
  assert.match(X.aiActionLabel(TOOL, { src: SRC, d: TODAY }), /남은 돈 전액/);
  assert.ok(X.aiActionWarnings(TOOL, args).join(' ').includes(LABEL), '요청이 보낸 다른 이름 대신 실제 장부를 보여 줌');
  assert.equal(JSON.stringify(X.state), before); assert.equal(dirty, 0);
});
test('⑧ 깨진 요청도 요약·미리보기·답 줄은 열린다', () => {
  for (const a of [null, undefined, {}, { d: [], label: {}, src: 1, amt: NaN }, { ...args, amt: {}, method: [] }]) {
    assert.equal(typeof X.aiActionLabel(TOOL, a), 'string');
    assert.ok(X.aiActionWarnings(TOOL, a).length);
    assert.equal(typeof X.aiResultBrief(TOOL, a), 'string');
  }
});
test('⑨ 도구 표·늘 확인·카톡 승인·7일 제한', () => {
  const decl = vm.runInContext("AI_TOOLS.find(t=>t.name==='stmt_pay')", X);
  assert.match(decl.description, /^\[변경\]/);
  assert.deepEqual(plain(decl.parameters.required).sort(), ['d', 'src']);
  const props = decl.parameters.properties;
  assert.deepEqual(Object.fromEntries(Object.entries(props).map(([k, v]) => [k, v.type])), {
    src: 'STRING', d: 'STRING', amt: 'NUMBER', left: 'NUMBER', method: 'STRING', label: 'STRING'
  });
  assert.deepEqual(plain(props.method.enum), ['현금', '계좌이체', '카드', '기타']);
  const compat = X.aiToolsToOpenAI().find(t => t.function.name === TOOL).function.parameters;
  assert.deepEqual(plain(compat.required), ['src', 'd']);
  assert.deepEqual(plain(compat.properties.method.enum), plain(props.method.enum));
  for (const k of ['AI_WRITE', 'AI_ALWAYS_CONFIRM', 'HJ_KAKAO_AUTO_TOOLS']) assert.ok(vm.runInContext(k + ".has('stmt_pay')", X), k);
  assert.equal(X.aiWriteNeedsConfirm(TOOL), true);
  const q = req(args);
  assert.ok(X.hjKakaoAutoOk(q, NOW)); assert.ok(X.hjKakaoAutoCanWrite(q)); assert.equal(X.hjKakaoHeldWhy(q, NOW), null);
  assert.equal(X.hjKakaoAutoOk(q, NOW + 7 * 86400000 + 1), false);
  assert.equal(X.hjKakaoAutoOk({ ...q, args: '오류' }, NOW), false);
});

(async () => {
  // ⑩ 폴더 없는 기기 — 같은 내역서 두 건은 한 번 적고 두 번째는 '이미'. 못 찾은 것만 보류로 남는다.
  const state = seed(), r = { ok: true, requests: [req(args), req(args, 'kb-same'), req({ ...args, src: '없음' }, 'kb-miss')] };
  state._demo = true; assert.equal(await X.hjKakaoAutoApply(r), 0); state._demo = false;
  staff = true; assert.equal(await X.hjKakaoAutoApply(r), 0); staff = false;
  assert.equal(await X.hjKakaoAutoApply({ ...r, via: 'link' }), 0);
  assert.equal(state.payLog.length, 0); assert.equal(snaps, 0);
  assert.equal(await X.hjKakaoAutoApply(r), 1); assert.equal(state.payLog.length, 2); assert.equal(snaps, 1);
  assert.deepEqual(state.claudeDone, ['kb-test', 'kb-same']);
  const held = state.aiOps.claudeHeld['kb-miss'];
  assert.deepEqual([held.st, held.fix, held.dev], ['hold', 'reload', 'nofolder']); assert.match(held.why, /내역서/);
  console.log('PASS stmtpay-v650 ⑩ 카톡 승인 반영·이미·보류 기록'); passed++;

  // ⑪ 한 번 읽은 파일에 같은 id 가 두 번 있어도 일부 입금은 한 번만. 남은 돈을 안 보낸 요청도 마찬가지.
  seed();
  const q = req({ src: SRC, d: TODAY, amt: 1000 }), batch = { ok: true, requests: [q, plain(q)] };
  assert.equal(await X.hjKakaoAutoApply(batch), 1); assert.equal(await X.hjKakaoAutoApply(batch), 0);
  assert.equal(X.hjStmtLedger()[0].paid, 1000); assert.deepEqual(X.state.claudeDone, [q.id]);
  console.log('PASS stmtpay-v650 ⑪ 같은 id 일부 입금은 한 번만'); passed++;

  // ⑫ 한 묶음 안에서도 쓰기 직전 다시 셈한다. 먼저 들어간 일부 입금으로 남은 돈이 달라지면 뒤의 요청은 보류.
  seed();
  const partial = req({ ...args, amt: 1200000 }), stale = req(args, 'kb-stale');
  assert.equal(await X.hjKakaoAutoApply({ ok: true, requests: [partial, stale] }), 1);
  assert.equal(X.hjStmtLedger()[0].left, 4000000); assert.deepEqual(X.state.claudeDone, [partial.id]);
  const h = X.state.aiOps.claudeHeld[stale.id];
  assert.deepEqual([h.st, h.fix], ['hold', 'none']); assert.match(h.why, /5,200,000원.*4,000,000원/);
  console.log('PASS stmtpay-v650 ⑫ 같은 묶음에서 달라진 남은 돈도 보류'); passed++;

  test('⑬ 수금 이력 5천 건에서 맨 앞 입금이 밀려나도 답은 저장 뒤 장부와 같다', () => {
    X.state.payLog = Array.from({ length: 5000 }, () => ({ project: '다른 현장', amt: 1000 }));
    X.state.payLog[0] = { stmt: SRC, project: A, amt: 1200000 };
    X.state.projects[0].received = 1200000;
    assert.equal(X.hjStmtLedger()[0].left, 4000000);
    const out = X.hjStmtPayTool({ ...args, amt: 1000, left: 4000000 });
    assert.equal(X.state.payLog.length, 5000);
    assert.equal(X.hjStmtLedger()[0].left, 5199000);
    assert.equal(out.남은돈, X.hjStmtLedger()[0].left);
  });
  test('⑭ 쓰고 나서 내역서가 사라져도 입금 성공 · 잔액은 모름', () => {
    const apply = X.hjStmtPayApply;
    X.hjStmtPayApply = (...a) => { const r = apply(...a); X.state.quotes = []; return r; };
    try {
      const out = X.hjStmtPayTool({ ...args, amt: 1000 });
      assert.equal(out.남은돈, null); assert.equal(out.합계, 1000);
      assert.equal(X.state.payLog.length, 2);
    } finally { X.hjStmtPayApply = apply; }
  });

  seed();
  const other = '시험_다른장.xlsx';
  X.state.quotes.push({ project: A, items: [{ qty: 1, price: 600000 }], stmt: { src: other } });
  assert.equal(await X.hjKakaoAutoApply({ ok: true, requests: [
    req(args), req(args, 'kb-paid'), req({ src: other, d: TODAY }, 'kb-other'), req({ src: '없음' }, 'kb-held')
  ] }), 2);
  assert.match(notice, /이미 있던 1건.*💰 내역서 수금 2장 · 5,800,000원/);
  console.log('PASS stmtpay-v650 ⑮ 토스트는 적은 장수·입금 합계만'); passed++;

  test('⑯ 문자열 누계도 숫자로 더한다', () => {
    X.state.projects[0].received = '1,200,000';
    X.state.payLog.push({ stmt: SRC, project: A, amt: 1200000 });
    X.hjStmtPayTool({ ...args, left: 4000000, amt: 1001 });
    assert.equal(X.state.projects[0].received, 1200501);
  });
  test('⑰ 이름이 같은 현장이 둘이면 임의로 골라 적지 않는다', () => {
    X.state.projects.push({ name: B });
    block(args, 'bad', /이름이 같은 현장/);
  });

  seed();
  assert.equal(await X.hjKakaoAutoApply(batch), 1);
  const saved = plain(X.state);
  // 같은 자료를 받은 기기에서 처리 번호 500개가 전부 바뀌어도, 이력에 있는 일부 입금은 한 번만.
  X.state = { ...saved, claudeDone: Array.from({ length: 500 }, (_, i) => 'kb-new-' + i) };
  assert.equal(await X.hjKakaoAutoApply(batch), 0);
  assert.equal(X.hjStmtLedger()[0].paid, 1000);
  seed();
  assert.equal(await X.hjKakaoAutoApply(batch), 1);
  assert.deepEqual(plain(X.state.payLog), saved.payLog, '같은 승인 건을 두 기기에서 따로 읽어도 같은 묶음');
  console.log('PASS stmtpay-v650 ⑱ 처리 번호 상한 뒤 재수신·두 기기의 입금 묶음'); passed++;

  seed();
  X.hjStmtPayTool({ ...args, amt: 1200000 });
  assert.equal(await X.hjKakaoAutoApply({ ok: true, requests: [stale] }), 0);
  const retry = req({ ...args, amt: 4000000, left: 4000000 }, 'kb-new');
  const both = { ok: true, requests: [stale, retry] };
  assert.equal(await X.hjKakaoAutoApply(both), 1);
  assert.equal(await X.hjKakaoAutoApply(both), 0);
  assert.equal(X.hjStmtLedger()[0].paid, 5200000);
  assert.deepEqual(X.state.claudeDone, [retry.id, stale.id]);
  console.log('PASS stmtpay-v650 ⑲ 잔액 변경 보류 뒤 새 결재만 입금'); passed++;

  test('⑳ 현장 이름이 객체 속성과 같아도 배분에서 빠지지 않는다', () => {
    X.state.quotes[0].project = X.state.projects[0].name = 'constructor';
    X.hjStmtPayTool(args);
    assert.equal(X.state.projects[0].received, 3200000);
  });
  console.log(passed + ' passed');
})().catch(e => { console.error(e); process.exitCode = 1; });
