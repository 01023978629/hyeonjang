'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const MUT = {
  'date-no-range': ['(m=line.trim().match(HJ_CHAT_MOBILE_DATE_RE))&&+m[1]>=1&&+m[1]<=12&&+m[2]>=1&&+m[2]<=31', '(m=line.trim().match(HJ_CHAT_MOBILE_DATE_RE))'],
  'date-no-lookahead': ['if(HJ_CHAT_MOBILE_RE.test(next)||HJ_CHAT_MOBILE_SYS_RE.test(next)||HJ_CHAT_PC_MSG_RE.test(next)){last=null;return;}', 'last=null;return;'],
  'date-no-header': ['if(HJ_CHAT_MOBILE_RE.test(next)||HJ_CHAT_MOBILE_SYS_RE.test(next)||HJ_CHAT_PC_MSG_RE.test(next)){last=null;return;}', ''],
  'date-no-system': ['HJ_CHAT_MOBILE_SYS_RE.test(next)||', ''],
  'system-any-time': [String.raw`\s*(?:오전|오후)\s*\d+:\d+[,:]\s/`, String.raw`\s*(?:오전|오후)?\s*\d+:\d+/`],
  'date-wide-month-day': [String.raw`\s*(\d{1,2})(?:월|\.)\s*(\d{1,2})(?:일|\.)?`, String.raw`\s*(\d{1,3})(?:월|\.)\s*(\d{1,3})(?:일|\.)?`],
  // v640 Neon 2회차: PC 머리줄의 오전·오후를 다시 선택으로 돌리면 본문 속 '[말머리] [14:00]' 줄과 뒤 현장 줄이 빠진다.
  'v640-pc-ampm-optional': [String.raw`\s*\[(오전|오후)\s*(\d+):(\d+)\]`, String.raw`\s*\[(오전|오후)?\s*(\d+):(\d+)\]`],
};
let html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const mutation = process.env.HJ_V637_MUTATION;
if (mutation) {
  assert.ok(MUT[mutation], 'unknown mutation ' + mutation);
  const [from, to] = MUT[mutation];
  assert.equal(html.split(from).length, 2, 'mutation anchor ' + mutation);
  html = html.replace(from, () => to);
}
const start = html.indexOf('const HJ_CHAT_PC_DATE_RE=');
const end = html.indexOf('function hjChatPick()', start);
assert.ok(start >= 0 && end > start, '채팅 가져오기 파서를 찾을 수 있어야 함');
const site = '가상테스트 현장';
const { hjChatParse: parse, hjChatReadFiles: readFiles, hjChatReports: reports } = vm.runInNewContext(
  html.slice(start, end) + '\n({hjChatParse,hjChatReadFiles,hjChatReports});',
  { TextDecoder, hjStmtMatch: text => text === site ? [{ name: site, score: 1 }] : [], hjNewSiteName: () => '' },
);

const stamp = ({ t }) => [
  t.getFullYear(), t.getMonth() + 1, t.getDate(), t.getHours(), t.getMinutes(),
];

const invalidDates = [
  ['2026', '2', '29'],   // 평년 2월 29일
  ['2024', '2', '30'],   // 윤년 2월 30일
  ['1900', '2', '29'],   // 100년 배수 평년
  ['2100', '2', '29'],   // 100년 배수 평년
  ['2026', '4', '31'],   // 30일 달의 31일
  ['2026', '3', '0'],    // 0일 (이전 달 말일로 밀림 방지)
  ['2026', '1', '32'],   // 32일 (다음 달 1일로 밀림 방지)
  ['2026', '0', '15'],   // 0월 (전년 12월로 밀림 방지)
  ['2026', '13', '1'],   // 13월 (다음 해 1월로 밀림 방지)
  ['2026', '100', '1'],  // 3자리 월이 있는 메시지는 무효, 날짜만 적힌 줄은 본문으로 유지
  ['0000', '1', '1'],    // 연도 하한 미만 (1900년 변환 방지)
];

// 1. PC: 잘못된 날짜 블록 무효화 및 다음 정상 헤더에서 복구
for (const [y, mo, d] of invalidDates) {
  const raw = [
    `--------------- ${y}년 ${mo}월 ${d}일 일요일 ---------------`,
    '[테스트] [오전 8:00] 처음 잘못된 블록',
    '처음 잘못된 둘째 줄',
    '--------------- 2026년 2월 28일 토요일 ---------------',
    '[테스트] [오전 9:00] 시작',
    '시작 둘째 줄',
    `--------------- ${y}년 ${mo}월 ${d}일 일요일 ---------------`,
    '[테스트] [오전 9:05] 잘못된 블록 첫 줄',
    '잘못된 블록 둘째 줄',
    '[다른이] [오후 2:10] 같은 잘못된 블록 다른 글',
    '--------------- 2026년 3월 1일 일요일 ---------------',
    '[테스트] [오전 10:15] 복구',
    '복구 둘째 줄',
  ].join('\n');
  const msgs = parse(raw.normalize('NFD')).msgs;
  assert.deepEqual(Array.from(msgs, ({ text }) => text), [
    '시작\n시작 둘째 줄',
    '복구\n복구 둘째 줄',
  ]);
  assert.deepEqual(Array.from(msgs, stamp), [
    [2026, 2, 28, 9, 0],
    [2026, 3, 1, 10, 15],
  ]);
}
console.log('PASS PC: 잘못된 날짜 블록 무효화·이어쓰기 차단·정상 헤더 복구');

// 2. 모바일(점 형식·한글 형식): 잘못된 날짜 건너뛰기 및 이어쓰기 끊기
const mobileFormats = [
  {
    name: '모바일 점',
    head: (y, mo, d) => `${y}. ${mo}. ${d}. 일요일`,
    msg: (y, mo, d, time, body) => `${y}. ${mo}. ${d}. ${time}, 테스트 : ${body}`,
  },
  {
    name: '모바일 한글',
    head: (y, mo, d) => `${y}년 ${mo}월 ${d}일 일요일`,
    msg: (y, mo, d, time, body) => `${y}년 ${mo}월 ${d}일 ${time}, 테스트 : ${body}`,
  },
];

for (const fmt of mobileFormats) {
  for (const [y, mo, d] of invalidDates) {
    const raw = [
      fmt.msg('2026', '2', '28', '오전 9:00', '시작'),
      '시작 둘째 줄',
      fmt.msg(y, mo, d, '오전 9:05', '잘못된 날짜'),
      '잘못된 뒤 줄',
      fmt.msg('2026', '2', '28', '오전 9:10', '중간'),
      fmt.head(y, mo, d),
      '잘못된 날짜 머리 뒤 줄',
      fmt.msg('2026', '3', '1', '오후 1:20', '복구'),
      '복구 둘째 줄',
    ].join('\n');
    const msgs = parse(raw.normalize('NFD')).msgs;
    assert.deepEqual(Array.from(msgs, ({ text }) => text), [
      '시작\n시작 둘째 줄',
      `중간\n${fmt.head(y, mo, d)}\n잘못된 날짜 머리 뒤 줄`,
      '복구\n복구 둘째 줄',
    ]);
    assert.deepEqual(Array.from(msgs, stamp), [
      [2026, 2, 28, 9, 0],
      [2026, 2, 28, 9, 10],
      [2026, 3, 1, 13, 20],
    ]);
  }
  console.log('PASS ' + fmt.name + ': 잘못된 날짜 건너뛰기·이어쓰기 차단·정상 복구');
}

// 3. 정상 윤년·연/월 경계값·점/한글 형식·NFD·시각 검증 유지
const validCases = [
  { y: '0004', mo: '2', d: '29', time: '오전 9:00', expected: [4, 2, 29, 9, 0] },
  { y: '0099', mo: '12', d: '31', time: '오전 12:00', expected: [99, 12, 31, 0, 0] },
  { y: '0999', mo: '12', d: '31', time: '오전 12:00', expected: [999, 12, 31, 0, 0] },
  { y: '1000', mo: '1', d: '1', time: '오전 12:00', expected: [1000, 1, 1, 0, 0] },
  { y: '1900', mo: '2', d: '28', time: '오전 9:30', expected: [1900, 2, 28, 9, 30] },
  { y: '2000', mo: '2', d: '29', time: '오후 12:00', expected: [2000, 2, 29, 12, 0] },
  { y: '2024', mo: '2', d: '29', time: '오후 3:45', expected: [2024, 2, 29, 15, 45] },
  { y: '2100', mo: '2', d: '28', time: '오전 11:59', expected: [2100, 2, 28, 11, 59] },
  { y: '9999', mo: '12', d: '31', time: '오후 11:59', expected: [9999, 12, 31, 23, 59] },
];

const pcValidRaw = validCases.flatMap(({ y, mo, d, time }, i) => [
  `--------------- ${y}년 ${mo}월 ${d}일 ---------------`,
  `[테스트] [${time}] 정상${i}`,
  '[테스트] [오후 13:00] 시각오류',
  '시각오류 둘째 줄',
]).join('\n');
const pcValidMsgs = parse(pcValidRaw.normalize('NFD')).msgs;
assert.deepEqual(Array.from(pcValidMsgs, ({ text }) => text), validCases.map((_, i) => `정상${i}`));
assert.deepEqual(Array.from(pcValidMsgs, stamp), validCases.map(({ expected }) => expected));
console.log('PASS PC: 정상 윤년·연/월 경계값·시각 검증 유지');

for (const fmt of mobileFormats) {
  const raw = validCases.flatMap(({ y, mo, d, time }, i) => [
    fmt.msg(y, mo, d, time, `정상${i}`),
    fmt.msg(y, mo, d, '오전 0:05', '시각오류'),
    '시각오류 둘째 줄',
  ]).join('\n');
  const msgs = parse(raw.normalize('NFD')).msgs;
  assert.deepEqual(Array.from(msgs, ({ text }) => text), validCases.map((_, i) => `정상${i}`));
  assert.deepEqual(Array.from(msgs, stamp), validCases.map(({ expected }) => expected));
  console.log('PASS ' + fmt.name + ': 정상 윤년·연/월 경계값·시각 검증 유지');
}

const mixed = parse([
  '--------------- 2026년 2월 29일 일요일 ---------------',
  '[테스트] [오전 9:00] 잘못된 PC 날짜',
  '2026. 3. 1. 오전 9:05, 테스트 : 유효한 모바일',
  '정상 둘째 줄',
  '[테스트] [오전 9:10] 여전히 잘못된 PC 날짜',
  '붙으면 안 되는 줄',
  '--------------- 2026년 3월 1일 일요일 ---------------',
  '[테스트] [오전 9:15] PC 복구',
].join('\n')).msgs;
assert.deepEqual(Array.from(mixed, ({ text }) => text), ['유효한 모바일\n정상 둘째 줄', 'PC 복구']);
console.log('PASS 혼합 입력: 잘못된 PC 날짜 구간과 모바일 메시지 격리');

const timeFormats = [
  {
    name: 'PC',
    header: '--------------- 2024년 2월 29일 목요일 ---------------\n',
    msg: (time, body) => `[테스트] [${time}] ${body}`,
  },
  ...mobileFormats.map(format => ({ ...format, header: '', msg: (time, body) => format.msg('2024', '2', '29', time, body) })),
];

for (const { name, header, msg } of timeFormats) {
  for (const invalid of ['24:00', '오전 24:00', '오후 24:00', '오전 0:05', '오후 13:05', '오후 11:60', '오전 9:99', '오전 9:000']) {
    const raw = header + [
      msg('오전 12:00', '시작'), '정상 둘째 줄',
      msg(invalid, '오류'), '오류 뒤 줄',
      msg('오후 12:59', '정오'), msg('오후 11:59', '끝'),
    ].join('\n');
    const result = parse(raw).msgs;
    // v640: PC 내보내기 머리줄은 늘 오전·오후가 있다 — 오전·오후 없는 '[테스트] [24:00]' 줄은 머리줄이 아니라 앞 글의 본문.
    const pcBody = name === 'PC' && !/^오[전후] /.test(invalid);
    assert.deepEqual(Array.from(result, ({ text }) => text), [pcBody ? `시작\n정상 둘째 줄\n${msg(invalid, '오류')}\n오류 뒤 줄` : '시작\n정상 둘째 줄', '정오', '끝'], invalid);
    assert.deepEqual(Array.from(result, stamp), [[2024, 2, 29, 0, 0], [2024, 2, 29, 12, 59], [2024, 2, 29, 23, 59]], invalid);
  }
  console.log('PASS ' + name + ': 없는 시각 거부·자정과 정오 보존');
}

function checkReportContinuation(header, msg, continuation) {
  const body = '작업 내용 확인했습니다';
  const raw = header + [msg('오전 9:00', '사진 3장'), msg('오전 9:01', body), continuation, site].join('\n');
  const chat = parse(raw);
  assert.deepEqual(Array.from(chat.msgs, ({ text }) => text), ['사진 3장', [body, continuation, site].join('\n')]);
  assert.deepEqual(Array.from(reports([chat]), report => [report.n, report.project]), [[3, site]]);
}

// 독립 검토 1. 폰 내보내기 본문에 붙여 넣은 PC 메시지 줄과 그 뒤 현장 글.
for (const { header, msg } of timeFormats.slice(1)) {
  checkReportContinuation(header, msg, '[가상 반장] [오전 8:50] 내일 방문 가능한가요?');
}
console.log('PASS 모바일: 붙여 넣은 PC 메시지와 사진 보고의 현장 유지');

// 독립 검토 2. 점으로 나눈 긴 숫자 줄은 기기 형식과 관계없이 본문에 둔다.
for (const { header, msg } of timeFormats) {
  for (const account of ['3333.01.1234567', '1002.123.456789']) {
    checkReportContinuation(header, msg, account);
  }
}
console.log('PASS PC·모바일: 점으로 쓴 계좌번호와 사진 보고의 현장 유지');

// A3 5. 3자리 월·일처럼 보이는 숫자 줄도 현장 글과 함께 남긴다.
for (const { header, msg } of timeFormats) {
  for (const line of ['1200.600.900', '1002.123.456', '1200.60.900', '2026. 100. 1.']) {
    checkReportContinuation(header, msg, line);
  }
}
console.log('PASS PC·모바일: 3자리 숫자 이어 줄과 사진 보고의 현장 유지');

for (const { header, msg } of timeFormats) {
  for (const line of ['2026.12.8', '2026. 12. 8.', '2026년 12월 8일 월요일', '1200.60.90', '2400.12.30']) {
    checkReportContinuation(header, msg, line);
  }
}
console.log('PASS PC·모바일: 본문 가운데 날짜·짧은 숫자 이어 줄 15건과 사진 보고의 현장 유지');

for (const { header, msg } of timeFormats) {
  const first = msg('오전 9:00', '사진 3장'), second = msg('오전 9:01', site);
  for (const line of ['2024. 02. 29.', '2024년 2월 29일 목요일', '2024.2.29']) {
    const chat = parse((header + [first, line, '', '  ', second].join('\n')).normalize('NFD'));
    assert.deepEqual(Array.from(chat.msgs, ({ text }) => text), ['사진 3장', site], line);
  }
  for (const line of ['1200.60.90', '2024.0.1', '2024.1.0', '2024.1.32', '2024.002.029']) {
    const chat = parse(header + [first, line, '', second].join('\n'));
    assert.deepEqual(Array.from(chat.msgs, ({ text }) => text), [`사진 3장\n${line}`, site], line);
  }
}
console.log('PASS PC·모바일: 다음 메시지 앞 정상 머리줄 9건·범위/자리수 밖 숫자 줄 15건');

// 클로드 4차 검토: 날짜 머리줄 바로 뒤가 알림 줄('…님이 들어왔습니다')이어도 머리줄 — 앞날 마지막 '사진' 글을 지킨다.
for (const { name, msg } of timeFormats.slice(1)) {
  const head = name === '모바일 점' ? '2024. 3. 1. 금요일' : '2024년 3월 1일 금요일';
  for (const notice of ['2024. 3. 1. 오전 8:00: 가상님이 들어왔습니다.', '2024년 3월 1일 오후 8:00, 가상님이 나갔습니다.']) {
    const chat = parse([msg('오후 11:50', '사진 3장'), head, notice, ''].join('\n'));
    assert.deepEqual(Array.from(chat.msgs, ({ text }) => text), ['사진 3장'], name + ' ' + notice);
  }
}
// 본문 속 날짜 줄 뒤에 시각이 적힌 일정 줄(오전·오후나 쉼표 없음)은 그대로 본문.
for (const { header, msg } of timeFormats) {
  checkReportContinuation(header, msg, '2026.12.8\n2026.12.9 10:00 철거 시작');
}
console.log('PASS 모바일: 날짜 머리줄 뒤 알림 줄 4건 · 본문 속 날짜 뒤 일정 줄 3건');

// v640 Neon 2회차: 본문 속 '[말머리] [시:분]' 줄(오전·오후 없음)은 PC 내보내기에서도 본문 — 그 줄과 뒤 현장 줄을 버리지 않는다.
for (const { header, msg } of timeFormats) {
  for (const line of ['[일정] [14:00] 방문 예정', '[101동] [1:100] 도면', '[방수] [1:2] 배합']) {
    checkReportContinuation(header, msg, line);
  }
  // 본문 속 날짜 줄 바로 뒤에 그런 줄이 와도 날짜 줄은 머리줄이 아니다.
  checkReportContinuation(header, msg, '2026.12.8\n[일정] [14:00] 철거 시작');
}
console.log('PASS PC·모바일: 오전·오후 없는 [말머리] [시:분] 본문 줄 12건과 사진 보고의 현장 유지');

async function checkPhotoReports() {
  const raw = [
    '2024. 2. 29. 오전 9:00, 테스트 : 사진 2장',
    '2024. 2. 30. 오전 9:01, 테스트 : 사진 9장',
    '무효한 사진 메시지의 둘째 줄',
    '2024. 2. 29. 오후 24:00, 테스트 : 사진 8장',
    '2024. 2. 29. 오전 9:05, 테스트 : ' + site,
  ].join('\n');
  const file = (name, content) => ({ name, arrayBuffer: async () => new TextEncoder().encode(content).buffer });
  const chats = await readFiles([
    file('가상대화.txt', raw),
    file('없는날짜.txt', '2100. 2. 29. 오전 9:00, 테스트 : 사진 3장'),
  ]);
  assert.deepEqual(Array.from(chats, chat => [chat.room, chat.msgs.length]), [['가상대화', 2]]);
  assert.deepEqual(Array.from(reports(chats), report => [report.n, report.project]), [[2, site]]);
  console.log('PASS 파일 가져오기와 사진 보고: 정상 사진 묶음의 장수·현장 유지');
}

checkPhotoReports().catch(error => { console.error(error); process.exitCode = 1; });
