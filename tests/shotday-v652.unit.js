/* v652 📷 복사해 넣은 사진은 파일 이름의 날로 — '내역서에 아직 없는 작업'·내역서 줄 사진 수. 앱 함수를 그대로 꺼내 돌린다. 브라우저·서버 없음 · 합성 자료.
   촬영 정보가 없는 사진의 when 은 파일 시각이라, 나중에 복사해 넣으면 복사한 날이 된다. 이미 청구한 일이 다시 나오고 새 일의 날짜도 틀렸다.
   ① 이름의 날이 더 이르면 그날 · 더 늦거나 날이 아니면 when · when 이 없으면 이름의 날 (DAY)
   ② 내역서에 아직 없는 작업 — 청구한 일의 복사본은 안 나옴 · 새 일은 진짜 첫날부터 · when 은 그대로 (PLAN)
   ③ 내역서 줄 사진 수도 같은 날로 센다 (COUNT)
   HJ_V652_MUTATION: when(이름을 안 봄) 은 ① · later(더 늦은 이름도 씀) 는 ① 에서 실패해야 한다. HJ_V652_BASELINE=<commit>(v651 = 65d9bc9) 은 ② 에서 실패해야 한다. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
process.env.TZ = 'Asia/Seoul';
const ROOT = path.resolve(__dirname, '..');
const BASE = process.env.HJ_V652_BASELINE;
let html = (BASE ? execFileSync('git', ['show', BASE + ':index.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 })
  : fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')).replace(/\r\n/g, '\n');
const MUT = { when: ['return isRealIsoDate(named)&&(!day||named<day)?named:day;}', 'return day;}'], later: ['(!day||named<day)?named:day;}', '1?named:day;}'] };
if (process.env.HJ_V652_MUTATION) {
  const m = MUT[process.env.HJ_V652_MUTATION]; assert.ok(m, 'unknown mutation ' + process.env.HJ_V652_MUTATION);
  assert.equal(html.split(m[0]).length, 2, 'mutation anchor'); html = html.replace(m[0], () => m[1]);
}
function grab(name, optional) {
  const head = html.match(new RegExp('^function ' + name + '\\(.*', 'm'));
  if (!head && optional && BASE) return '';
  assert.ok(head, name + ' 이 없다');
  if (/}\s*(?:\/\/.*)?$/.test(head[0])) return head[0];
  const end = html.indexOf('\n}', head.index);
  assert.ok(end > head.index, name + ' 끝이 없다');
  return html.slice(head.index, end + 2);
}
const line = start => { const m = html.match(new RegExp('^' + start.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '.*', 'm')); if (!m && BASE) return ''; assert.ok(m, start); return m[0]; };
const box = vm.createContext({ state: {}, console, Intl, Date });
vm.runInContext([
  "function pad(n){return String(n).padStart(2,'0');}const pad2=pad;", 'function hjThumbUsable(){return false;}',
  line('const HJ_WORK_SPACE_RE='), line('const HJ_UNBILLED_DAYS='), line('let __hjUnbilledMemo='), line('const HJ_SHOT_NAME_RE='),
  ...['localDate', 'hjYmd', 'hjAddDays', 'hjDaysBetween', 'isRealIsoDate', 'hjWorkLabelClean', 'hjPrepOtherOk', 'hjKDayFast', 'hjUnbilledSkipped', 'hjUnbilledPlan', 'hjPzArchivedEach', 'hjStmtPhotoIndex', 'hjStmtPhotoCount'].map(n => grab(n)),
  grab('hjShotDay', true)].join('\n'), box);
let passed = 0;
function test(name, fn) { fn(); passed++; console.log('PASS shotday-v652 ' + name); }
const today = box.localDate(), d = n => box.hjAddDays(today, -n), flat = day => day.replace(/-/g, '');
const photo = (name, day) => ({ kind: 'photo', project: '가온', name, when: day ? new Date(day + 'T10:00:00+09:00') : null });

if (!BASE) test('① 이름의 날이 더 이르면 그날 (DAY)', () => {
  const at = (name, day) => box.hjShotDay(photo(name, day));
  for (const name of ['20261022_172158.jpg', 'KakaoTalk_20261022_101112345_01.jpg', 'IMG_20261022_172158.jpg', '2026-10-22 17.21.58.png']) assert.equal(at(name, '2026-10-31'), '2026-10-22', name);
  for (const name of ['IMG_0412.jpg', '20261105_090000.jpg', '20269944_1.jpg', '0420261022123.jpg', '']) assert.equal(at(name, '2026-10-31'), '2026-10-31', name);
  assert.deepEqual([at('20261022_1.jpg', null), at('IMG_1.jpg', null)], ['2026-10-22', '']);
});
test('② 청구한 일의 복사본은 안 나오고, 새 일은 진짜 첫날부터 (PLAN)', () => {
  box.state = { projects: [{ name: '가온' }], schedule: [], files: [photo(flat(d(40)) + '_1.jpg', d(10)), photo(flat(d(20)) + '_1.jpg', d(10)), photo(flat(d(19)) + '_1.jpg', d(19))],
    quotes: [{ project: '가온', stmt: { date: d(40), lines: [{ d: d(40) }] } }] };
  const before = JSON.stringify(box.state.files), rows = box.hjUnbilledPlan().rows;
  assert.equal(JSON.stringify(rows.map(r => [r.from, r.to, r.photos])), JSON.stringify([[d(20), d(19), 2]]));   // 다른 vm 의 배열이라 글로 견준다
  assert.equal(JSON.stringify(box.state.files), before, '자료는 읽기만');
});
test('③ 내역서 줄 사진 수도 같은 날로 (COUNT)', () => {
  assert.equal(box.hjStmtPhotoCount(box.hjStmtPhotoIndex('가온'), '가온', [d(40)]), 1);
  assert.equal(box.hjStmtPhotoCount(box.hjStmtPhotoIndex('가온'), '가온', [d(10)]), 0);
});
console.log('\nshotday-v652: ' + passed + ' 통과');
