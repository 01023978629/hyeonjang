/* v653 🔗 #open=<현장 이름> — 주소로 그 현장 화면을 바로 연다. 앱 함수를 그대로 꺼내 돌린다. 브라우저·서버 없음 · 합성 자료.
   ① 이름이 맞으면 그 현장의 '전체' 보기로 가고, 주소에서 이름을 지운다. 자료는 바꾸지 않는다 (OPEN)
   ② 기기 자료를 되살린 뒤에 찾는다. 그때 없으면 서버 자료를 확인한 뒤 한 번 더 찾는다 (LATE)
   ③ 창이 떠 있거나 쓰는 중이면, 기다리는 사이 다른 화면을 눌렀으면 옮기지 않는다 (BUSY)
   ④ 없는 이름·읽을 수 없는 이름은 말만 하고 그대로 둔다. 비슷한 이름으로 대신 가지 않는다 (NONE)
   ⑤ 이 주소로 들어온 첫 화면에는 하루 창을 띄우지 않는다 (ENTRY)
   HJ_V653_MUTATION: early(복원을 안 기다림) 은 ② · force(쓰는 중에도 옮김) 은 ③ · keep(주소를 안 지움) 은 ① 에서 실패해야 한다. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
let html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const MUT = {
  early: ["  try{await Promise.resolve(window.__hjRestoreDone);}catch(e){}\n  if(relayEditingNow()){toast('쓰던", "  if(relayEditingNow()){toast('쓰던"],
  force: ["  if(relayEditingNow()){toast('쓰던 것을 마치고 다시 눌러 주세요');return 'busy';}\n", ''],
  keep: ["let name='';try{name=decodeURIComponent(m[1]).trim();}catch(e){}\n  try{history.replaceState(null,'',location.pathname);}catch(e){}", "let name='';try{name=decodeURIComponent(m[1]).trim();}catch(e){}"]
};
if (process.env.HJ_V653_MUTATION) {
  const m = MUT[process.env.HJ_V653_MUTATION]; assert.ok(m, 'unknown mutation ' + process.env.HJ_V653_MUTATION);
  assert.equal(html.split(m[0]).length, 2, 'mutation anchor'); html = html.replace(m[0], () => m[1]);
}
const grab = re => { const m = html.match(re); assert.ok(m, String(re)); return m[0]; };
const CODE = [grab(/^const HJ_OPEN_LINK_RE=.*$/m), grab(/^function hjOpenLinkGo\([\s\S]*?\n}/m), grab(/^async function hjOpenLinkBoot\([\s\S]*?\n}/m)].join('\n');
const gate = () => { let open; const wait = new Promise(r => { open = r; }); return { wait, open }; };
const turn = () => new Promise(r => setImmediate(r));

function boot(hash, names, opts) {
  opts = opts || {};
  const said = [], restored = gate(), fresh = gate();
  const box = vm.createContext({
    console, Promise, setTimeout: (f, ms) => { if (opts.slow) setImmediate(f); return ms; },
    state: { projects: names.map(name => ({ name })), activeProject: null, tab: 'dashboard' }, drawn: 0,
    location: { hash, pathname: '/hyeonjang/' }, toast: t => said.push(t), syncMobileNav() {}, editing: !!opts.editing,
    window: { __hjRestoreDone: restored.wait, __hjRelayFreshDone: fresh.wait }
  });
  box.history = { replaceState(a, b, url) { box.location.hash = ''; box.url = url; } };
  vm.runInContext('let __projView=2,__hjBootTouched=false;const HJ_DAILY_AUTO_RELAY_WAIT=12000;function render(){drawn++;}function relayEditingNow(){return editing;}\n' + CODE + '\nfunction seen(){return __projView;}function touch(){__hjBootTouched=true;}', box);
  return { box, said, restored, fresh, done: vm.runInContext('hjOpenLinkBoot()', box) };
}
let passed = 0;
async function test(name, fn) { await fn(); passed++; console.log('PASS openlink-v653 ' + name); }
const HASH = name => '#open=' + encodeURIComponent(name);

(async () => {
  await test('① 이름이 맞으면 그 현장으로, 주소는 지우고 자료는 그대로 (OPEN)', async () => {
    const name = '가람 101동 1203호 & 욕실 #2';
    const t = boot(HASH(name), ['가람 101동', name]);
    assert.equal(t.box.location.hash, ''); assert.equal(t.box.url, '/hyeonjang/');
    const before = JSON.stringify(t.box.state.projects);
    t.restored.open(); assert.equal(await t.done, 'open');
    assert.equal(t.box.state.activeProject, name); assert.equal(t.box.state.tab, 'project');
    assert.equal(vm.runInContext('seen()', t.box), null); assert.equal(t.box.drawn, 1);
    assert.equal(JSON.stringify(t.box.state.projects), before); assert.deepEqual(t.said, []);
    const gap = boot(HASH('나래 상가'), ['나래 상가 ']); gap.restored.open(); assert.equal(await gap.done, 'open'); assert.equal(gap.box.state.activeProject, '나래 상가 ');
  });
  await test('② 복원 뒤에 찾고, 없으면 서버 자료 뒤에 한 번 더 (LATE)', async () => {
    const t = boot(HASH('늦은 현장'), ['늦은 현장']);
    await turn(); assert.equal(t.box.state.activeProject, null, '복원 전에 옮겼다');
    t.box.state.projects = []; t.restored.open(); await turn(); assert.equal(t.box.state.tab, 'dashboard');
    t.box.state.projects = [{ name: '늦은 현장' }]; t.fresh.open(); assert.equal(await t.done, 'late');
    assert.equal(t.box.state.activeProject, '늦은 현장');
  });
  await test('③ 쓰는 중이거나 다른 화면을 눌렀으면 옮기지 않는다 (BUSY)', async () => {
    const a = boot(HASH('가람'), ['가람'], { editing: true });
    a.restored.open(); assert.equal(await a.done, 'busy'); assert.equal(a.box.state.activeProject, null); assert.equal(a.said.length, 1);
    const b = boot(HASH('가람'), []);
    b.restored.open(); await turn(); vm.runInContext('touch()', b.box); b.box.state.projects = [{ name: '가람' }]; b.fresh.open();
    assert.equal(await b.done, 'busy'); assert.equal(b.box.state.activeProject, null); assert.equal(b.said.length, 1);
  });
  await test('④ 없는 이름·읽을 수 없는 이름은 말만 한다 (NONE)', async () => {
    const a = boot(HASH('가람 101동'), ['가람 101동 1203호'], { slow: true });
    a.restored.open(); assert.equal(await a.done, 'none'); assert.equal(a.box.state.activeProject, null); assert.equal(a.said.length, 1);
    const b = boot('#open=%E0%A4%A', ['가람']); assert.equal(await b.done, 'bad'); assert.equal(b.box.location.hash, ''); assert.equal(b.said.length, 1);
    const c = boot('#lead=abc', ['가람']); assert.equal(await c.done, ''); assert.equal(c.box.location.hash, '#lead=abc'); assert.deepEqual(c.said, []);
  });
  await test('⑤ 이 주소로 들어온 첫 화면에는 하루 창을 띄우지 않는다 (ENTRY)', () => {
    const re = vm.runInNewContext(grab(/^const HJ_BOOT_LINK_RE=(.*);$/m).replace(/^const HJ_BOOT_LINK_RE=/, '('  ).replace(/;$/, ')'));
    assert.ok(re.test(HASH('가람'))); assert.ok(re.test('#hjreq=a')); assert.ok(!re.test('#reopen=a')); assert.ok(!re.test(''));
    assert.ok(/link:__hjBootLinkEntry/.test(html)); assert.ok(/entry\.share\|\|entry\.link\|\|entry\.view/.test(html));
  });
  console.log('openlink-v653: ' + passed + '/5 통과');
})().catch(e => { console.error(e); process.exit(1); });
