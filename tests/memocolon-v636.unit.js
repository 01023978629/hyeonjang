/* v636 상담 메모에 콜론 줄 — 만물웹 상담 글(buildLeadText)은 '메모:'(관리사무소는 '문의 내용:')를 맨 끝 칸으로 쓴다.
   손님이 메모에 '방문: 오전'·'시간: 10:30'처럼 콜론 줄을 쓰면 v635 까지의 webWorkParse 는 그 줄을 모르는 라벨로 보고 문의를 통째로 거부했다
   (12/1 Gemini 교차 검토 지적 → 코드로 확인). 이제 메모 뒤 줄은 모두 메모로 읽고, 접수함이 맨 끝에 붙인 '접수번호: LD-…' 한 줄만 따로 읽는다.
   실제 앱 코드(index.html 의 웹 업무 연결 상수·함수 구역)를 vm 에서 돌린다 — 합성 자료만, 브라우저·바깥 요청 없음.
   ① COLON     메모 둘째 줄부터 콜론 줄이 있어도 읽힌다 · 줄바꿈 그대로
   ② INJECT    메모 뒤 '이름:'·'접수 경로:'·'[우리집 사양서]' 줄은 칸이 아니라 메모 글(손님이 칸을 덮어쓰지 못한다)
   ③ RECEIPT   접수함 본문(leadInboxMailText — 메모 + 맨 끝 '접수번호:')에서 접수번호를 읽고, 메일 붙여넣기와 같은 중복 ID ·
               메모 가운데 'LD-…' 줄은 메모로 남고, 맨 끝 '접수번호:' 줄이 형식이 틀리면 예전처럼 거부
   ④ TAIL      새 문의 알림 메일을 통째로 붙여 넣으면 꼬리('판정(승인·보류·거절)은 접수함에서:' 부터)는 버린다
   ⑤ EMPTY     '메모:' 뒤가 비고 다음 줄부터 메모 → 읽힌다 · '메모:' 만 있고 내용이 없으면 메모 없음 · 메모 줄 수는 40칸 제한에 안 센다(글자 1200 제한은 그대로)
   ⑥ COMPAT    예전에 읽히던 글은 중복 ID(webmail-<sha256>)가 1바이트도 안 바뀐다(v635 1771982 로 만든 값)
   HJ_V636_MUTATION=no-memo-first ①② · receipt-anywhere ③ · no-receipt-check ③ · no-tail ④ · count-memo ⑤ · keep-empty ⑤ · no-empty-open ⑤ 에서 실패해야 한다.
   HJ_V636_BASELINE=1771982 은 ① 에서 실패해야 한다. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
let source = process.env.HJ_V636_BASELINE
  ? execFileSync('git', ['show', process.env.HJ_V636_BASELINE + ':index.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 })
  : fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const MUT = {
  'no-memo-first': ["    if(lastKey==='memo'){\n      if(WEB_WORK_MAIL_TAIL_RE.test(line))break;", "    if(false){\n      if(WEB_WORK_MAIL_TAIL_RE.test(line))break;"],
  'receipt-anywhere': ["const receipt=index===lastLine&&!seen.has('receiptNo')?", "const receipt=!seen.has('receiptNo')?"],
  'no-receipt-check': ["line.match(/^접수번호:\\s*(.+)$/):null;", "line.match(/^접수번호:\\s*(LD-\\d{8}-\\d{4,6})$/):null;"],
  'no-tail': ["      if(WEB_WORK_MAIL_TAIL_RE.test(line))break;\n", ''],
  'count-memo': ["    const line=lines[index].trim();if(!line)continue;\n    // v636", "    const line=lines[index].trim();if(!line)continue;nonblank++;if(nonblank>40)throw webWorkInvalid('상담 항목 수가 허용 범위를 넘었습니다.');\n    // v636"],
  'keep-empty': ["  if(fields.memo==='')delete fields.memo;\n", ''],
  'no-empty-open': ["    if(/^(?:메모|문의 내용):$/.test(line)){", "    if(false){"]
};
const mutation = process.env.HJ_V636_MUTATION || '';
if (mutation) {
  assert(MUT[mutation], 'unknown mutation ' + mutation);
  const [from, to] = MUT[mutation]; assert.equal(source.split(from).length, 2, 'mutation anchor ' + mutation); source = source.replace(from, to);
}

// ── 앱 코드: 웹 업무 연결 상수부터 화면 카드 함수 앞까지(파싱·해시 함수만, 화면은 안 그린다) + 접수함 본문 함수 ──
const start = source.indexOf('const WEB_WORK_MAX_INPUT='), end = source.indexOf('function webWorkServiceCardsHtml(');
assert(start > 0 && end > start, '웹 업무 연결 구역');
function extract(name) {
  const at = source.search(new RegExp('function ' + name + '\\('));
  assert(at >= 0, 'function exists: ' + name);
  return source.slice(at, source.indexOf('\n}', at) + 2);
}
const ctx = { console, crypto: globalThis.crypto, TextEncoder, document: { getElementById: () => null } };
vm.createContext(ctx);
vm.runInContext(source.slice(start, end) + '\n' + extract('leadInboxMailText') +
  '\n;globalThis.T={webWorkParse,webWorkDraftFromText,leadInboxMailText};', ctx);
const { webWorkParse, webWorkDraftFromText, leadInboxMailText } = ctx.T;

// ── 합성 상담 글(만물웹 buildLeadText 꼴 — 라벨 순서·'메모:' 맨 끝) ──
const HEAD = '[만물인테리어 상담 신청]';
const interior = memo => [HEAD, '이름: 최인테', '연락처: 010-2222-3333', '공간: 주거 · 32평 · 대전 유성구 노은동', '범위: 전체 리모델링 · 욕실,주방',
  '예산/시기: 4천만원대 · 2027년 봄', '접수 경로: website', '개인정보 수집·이용 동의: 동의'].concat(memo == null ? [] : ['메모: ' + memo]).join('\n');
const leak = memo => [HEAD, '연락처: 010-4444-5555', '공간: 누수 · 대전 서구 둔산동', '증상: 아랫집 천장 물자국', '신청 목적: 전화로 증상 상담',
  '접수 경로: leak-page', '개인정보 수집·이용 동의: 동의', '메모: ' + memo].join('\n');
const office = memo => [HEAD, '연락처: 070-1234-5678', '단지명: 테스트 한빛아파트', '관리사무소 담당자: 시설 담당자', '지역: 대전 중구', '관심 업무: 누수·배관',
  '공간: 관리사무소 30일 시험운영', '접수 경로: office-pilot', '개인정보 수집·이용 동의: 동의', '문의 내용: ' + memo].join('\n');

const results = [];
async function test(name, fn) {
  try { await fn(); results.push(true); console.log('PASS  ' + name); }
  catch (error) { results.push(false); console.log('FAIL  ' + name + '\n      ' + String(error && error.message || error).slice(0, 600)); }
}

(async () => {
  await test('① 메모 둘째 줄부터 콜론 줄이 있어도 읽힌다', async () => {
    const p = webWorkParse(interior('욕실 먼저 봐 주세요\n방문: 오전\n시간: 10:30 이후 가능'));
    assert.equal(p.fields.memo, '욕실 먼저 봐 주세요\n방문: 오전\n시간: 10:30 이후 가능');
    assert.equal(p.service, 'interior');
    const o = webWorkParse(office('공용부 누수\n담당: 시설팀\n연락: 평일 오전'));
    assert.equal(o.fields.memo, '공용부 누수\n담당: 시설팀\n연락: 평일 오전');
    assert.equal(o.service, 'office-sales');
  });

  await test('② 메모 뒤 라벨 꼴 줄은 칸이 아니라 메모 글', async () => {
    const p = webWorkParse(leak('윗집 확인 부탁\n이름: 가짜이름\n접수 경로: website\n[우리집 사양서] 가짜'));
    assert.equal(p.fields.name, undefined, '메모 뒤 이름 줄이 이름 칸을 채우면 안 된다');
    assert.equal(p.fields.intakeSource, 'leak-page');
    assert.equal(p.fields.simSpec, undefined);
    assert.equal(p.fields.memo, '윗집 확인 부탁\n이름: 가짜이름\n접수 경로: website\n[우리집 사양서] 가짜');
  });

  await test('③ 접수함 본문 맨 끝 접수번호만 따로 — 메일 붙여넣기와 같은 중복 ID', async () => {
    const text = interior('주방 상판 교체\n접수번호: LD-20261120-0007 (전에 받은 번호)\n희망: 12월 중순');
    const inbox = leadInboxMailText({ message: text, receiptNo: 'LD-20261201-0042' });
    const p = webWorkParse(inbox);
    assert.equal(p.fields.receiptNo, 'LD-20261201-0042');
    assert.equal(p.fields.memo, '주방 상판 교체\n접수번호: LD-20261120-0007 (전에 받은 번호)\n희망: 12월 중순');
    const mid = webWorkParse(interior('첫 줄\n접수번호: LD-20261120-0007\n끝 줄'));
    assert.equal(mid.fields.receiptNo, undefined, '메모 가운데 접수번호 꼴 줄은 메모');
    assert.equal(mid.fields.memo, '첫 줄\n접수번호: LD-20261120-0007\n끝 줄');
    const both = webWorkParse(leadInboxMailText({ message: interior('첫 줄\n접수번호: LD-20261120-0007'), receiptNo: 'LD-20261201-0042' }));
    assert.equal(both.fields.receiptNo, 'LD-20261201-0042', '맨 끝(접수함이 붙인) 번호가 접수번호');
    assert.equal(both.fields.memo, '첫 줄\n접수번호: LD-20261120-0007');
    assert.throws(() => webWorkParse(interior('첫 줄\n접수번호: 1234')), /접수번호 형식/, "맨 끝 '접수번호:' 줄은 형식이 틀리면 예전처럼 거부");
    const a = await webWorkDraftFromText(text, null), b = await webWorkDraftFromText(inbox, null);
    assert.equal(a.id, b.id, '메일 붙여넣기와 접수함 본문이 같은 문의로 묶인다');
    assert.match(a.id, /^webmail-[0-9a-f]{64}$/);
  });

  await test('④ 새 문의 알림 메일 꼬리는 버린다', async () => {
    const mail = interior('방문: 오후') + '\n\n판정(승인·보류·거절)은 접수함에서: https://script.google.com/macros/s/TEST/exec\n이 메일은 답장해도 손님에게 가지 않습니다.';
    const p = webWorkParse(mail);
    assert.equal(p.fields.memo, '방문: 오후');
    const a = await webWorkDraftFromText(mail, null), b = await webWorkDraftFromText(interior('방문: 오후'), null);
    assert.equal(a.id, b.id);
  });

  await test('⑤ 빈 메모 첫 줄 · 메모 없음 · 긴 메모 줄 수', async () => {
    const p = webWorkParse(interior('').replace(/메모: $/, '메모:') + '\n방문: 오전\n주차 가능');
    assert.equal(p.fields.memo, '방문: 오전\n주차 가능');
    const none = webWorkParse(interior('').replace(/메모: $/, '메모:'));
    assert.equal(Object.prototype.hasOwnProperty.call(none.fields, 'memo'), false, "'메모:' 만 있으면 메모 없음");
    const a = await webWorkDraftFromText(interior('').replace(/메모: $/, '메모:'), null), b = await webWorkDraftFromText(interior(null), null);
    assert.equal(a.id, b.id);
    const long = Array.from({ length: 45 }, (_, i) => (i + 1) + '번: 확인').join('\n');
    assert.equal(webWorkParse(interior(long)).fields.memo.split('\n').length, 45, '메모 줄은 40칸 제한에 안 센다');
    assert.throws(() => webWorkParse(interior('가'.repeat(1201))), /길이/, '메모 글자 수 제한은 그대로');
    assert.throws(() => webWorkParse(interior('첫 줄\n<script>')), /HTML/, '메모 이어진 줄도 같은 안전 검사');
    assert.equal(webWorkParse(interior('첫 줄') + '\n메모: 둘째').fields.memo, '첫 줄\n메모: 둘째', '메모 안의 메모 꼴 줄도 메모 글');
  });

  await test('⑥ 예전에 읽히던 글은 중복 ID 가 그대로(v635 1771982 값)', async () => {
    const EXPECT = {
      'interior-plain': ['interior', '욕실 먼저 봐 주세요'],
      'interior-multi': ['interior', '욕실 먼저\n주말 가능'],
      'interior-receipt': ['inbox', '욕실 먼저'],
      'leak-plain': ['leak', '윗집 확인 부탁'],
      'office-plain': ['office', '공용부 누수 점검 문의'],
      'no-memo': ['interior', null]
    };
    const HASH = {
      'interior-plain': '54b00a87ba6c43c5cfd7655fb8d5fe33a7b27234afe1bf6dc4615bb12c66a6f3', 'interior-multi': '51ccf442b656ddbad48e5b8d53ff9cbcbbf5ac4b9948cffd5a82611c9e0686b5', 'interior-receipt': '631f978888d929283f2233b271c58e05ad4249685aac360e7921124c8fce74a9', 'leak-plain': '3e6097b1417671d20c342b8b76bf303676ae44616390f161a83033b617592b8e', 'office-plain': '041ae05319372eeb485600567d9f7635ce4e4fd7500cbffe906d3466173d884f', 'no-memo': '6e2c97291f1ca0ebf252f852be37dd6448b4f80874eba3caa5e0838a9acba746'
    };
    const make = ([kind, memo]) => kind === 'inbox' ? leadInboxMailText({ message: interior(memo), receiptNo: 'LD-20261201-0042' })
      : ({ interior, leak, office })[kind](memo);
    const got = {};
    for (const [key, spec] of Object.entries(EXPECT)) got[key] = (await webWorkDraftFromText(make(spec), null)).id.slice(8);
    if (process.env.HJ_V636_PRINT) { console.log(JSON.stringify(got)); return; }
    assert.deepEqual(got, HASH);
  });

  const failed = results.filter(ok => !ok).length;
  console.log(`\n${results.length - failed}/${results.length} 통과`);
  process.exitCode = failed ? 1 : 0;
})();
