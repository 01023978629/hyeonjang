/* v651 🗂 [정리(이동)]·되돌리기·[다시 스캔]이 자료를 잃지 않게 — 앱 함수를 그대로 꺼내 가짜 폴더(메모리)로 돌린다. 브라우저·서버 없음 · 합성 자료.
   (가) 한 현장을 두 번 [정리(이동)]하면 이미 _정리완료 안에 있는 파일을 제자리에 다시 쓴 뒤 '원본 삭제'가 그 파일을 지웠다. 같은 이름의 다른 파일은 덮어썼다.
   (나) [다시 스캔]은 앱을 열 때 적용한 자료(__lastData)를 다시 적용해, 연 뒤에 넣은 새 현장·받은 돈이 사라졌다. 받은 돈만 다르면 '같은 자료'로 보아 폴더 저장본이 덮었다.
   ① 두 번 정리해도 정리본이 남는다 · 공정 폴더 사진은 그대로 · 다른 현장 정리 폴더에 있던 것은 옮긴다 (TWICE)
   ② 같은 이름의 다른 파일(정리 폴더에 있던 것·한 번에 옮기는 둘)은 덮지 않고 _2 로 (NAME)
   ③ 쓰다 멈추거나 덜 쓰이면 원본을 지우지 않고 나머지를 잇는다 · 반쪽 파일은 치운다 (WRITE)
   ④ 되돌리기 — 원래 자리·원래 이름 · 그새 생긴 같은 이름은 안 덮음 · 원본을 못 지웠던 것은 그대로 · 못 되돌린 것만 남겨 다시 누를 수 있다 (UNDO)
   ⑤ [다시 스캔] — 저장 전 새 현장·받은 돈이 남는다(폴더가 더 이름 · 연 그대로 · 이 탭이 자동 저장한 뒤) · 묻지 않음 · 새것 판단 시각은 그대로 (RESCAN)
   ⑥ 다른 곳에서 바뀐 폴더 저장본 — 돈만 달라도 말없이 덮지 않고 묻는다 · 두 자료의 받은 돈을 보여 준다 · 같으면 예전처럼 조용히 적용 (OTHER)
   ⑦ 드라이브 자료가 더 오래됐을 때 처음 불러온 자료를 다시 적용하지 않는다 · 핀 (MISC)
   HJ_V651_MUTATION(아래 표): again ① · over ② · size ③ · undo-over ④ · last ⑤ · ours ⑤ · money ⑥ 에서 실패해야 한다. HJ_V651_BASELINE=<commit>(v650 = df9c9c7) 은 ① 에서 실패한다. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
const BASE = process.env.HJ_V651_BASELINE;
let html = (BASE ? execFileSync('git', ['show', BASE + ':index.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 })
  : fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')).replace(/\r\n/g, '\n');
const MUT = {
  'again': ["return p.startsWith('_정리완료/'+proj+'/')||p.startsWith('_정리완료/'+safeName(proj)+'/');}", 'return false;}'],
  'over': ["if(e&&e.name==='NotFoundError')return nm;if(!(e&&e.name==='TypeMismatchError'))throw e;}\n", "return nm;}\n    return nm;\n"],
  'size': ["if((await nh.getFile()).size!==src.size)throw new Error('복사한 파일의 크기가 원본과 다릅니다');", ''],
  'undo-over': ['if(!back){const c=await hjMoveCopy(destDir,backName,src);back=c.nh;backName=c.nm;}', 'if(!back){back=await destDir.getFileHandle(backName,{create:true});const w=await back.createWritable();await w.write(src);await w.close();}'],
  'last': ['const mine=ref&&hjDataHasContent(ref)?Object.assign({},ref,{savedAt:__dataAt||ref.savedAt}):__lastData;', 'const mine=__lastData;'],
  'ours': ['return !!at&&(at===__dataAt||at===window.__hjFolderAt);}', 'return false;}'],
  'money': ['fs.filter(f=>f&&f.project).length,hjDataMoney(d)]);}', 'fs.filter(f=>f&&f.project).length]);}']
};
if (process.env.HJ_V651_MUTATION) {
  const m = MUT[process.env.HJ_V651_MUTATION]; assert.ok(m, 'unknown mutation ' + process.env.HJ_V651_MUTATION);
  assert.equal(html.split(m[0]).length, 2, 'mutation anchor ' + process.env.HJ_V651_MUTATION); html = html.replace(m[0], () => m[1]);
}
function grab(name, optional) {
  const head = html.match(new RegExp('^(?:async )?function ' + name + '\\(.*', 'm'));
  if (!head && optional && BASE) return '';
  assert.ok(head, name + ' 이 없다');
  if (/}\s*(?:\/\/.*)?$/.test(head[0])) return head[0];
  const end = html.indexOf('\n}', head.index);
  assert.ok(end > head.index, name + ' 끝이 없다');
  return html.slice(head.index, end + 2);
}
const undoAt = html.indexOf("$('#btnUndo').onclick=async()=>{"), undoSrc = html.slice(undoAt, html.indexOf('\n};', undoAt) + 3);
assert.ok(undoAt > 0, 'btnUndo');
const NEW = ['hjOrganizedIn', 'hjFreeName', 'hjMoveCopy', 'hjDataMoney', 'hjFolderOurs'];
const NAMES = ['num', 'won', 'safeName', 'getFileOf', 'previewMove', 'doMove', 'deleteOriginal', 'loadProject', 'saveProject',
  'hjDataHasContent', 'hjDataSig', 'hjDataBrief', 'hjDataCounts', 'hjFolderRicher', 'hjFolderLost', 'hjFolderNewerChoice'];

/* 가짜 폴더 — 진짜와 같게: 없으면 NotFoundError, 폴더와 이름이 겹치면 TypeMismatchError, 쓰기는 닫을 때 한 번에, 핸들은 자리를 가리킨다(지우면 못 읽음). */
const err = (name, m) => Object.assign(new Error(m || name), { name });
const fault = { write: new Set(), short: new Set(), remove: new Set() };
function folder(name, spec = {}) {
  const items = new Map();
  const file = n => ({ kind: 'file', name: n,
    getFile: async () => { const v = items.get(n); if (typeof v !== 'string') throw err('NotFoundError', n); return { name: n, size: Buffer.byteLength(v), text: async () => v }; },
    createWritable: async () => { const parts = []; return {
      write: async d => { if (fault.write.has(n)) throw err('QuotaExceededError', '디스크가 가득 찼습니다'); parts.push(typeof d === 'string' ? d : await d.text()); },
      close: async () => { const v = parts.join(''); items.set(n, fault.short.has(n) ? v.slice(1) : v); } }; } });
  const dir = { kind: 'directory', name, items,
    getDirectoryHandle: async (n, o) => { const v = items.get(n); if (typeof v === 'string') throw err('TypeMismatchError', n); if (v) return v; if (!(o && o.create)) throw err('NotFoundError', n); const d = folder(n); items.set(n, d); return d; },
    getFileHandle: async (n, o) => { const v = items.get(n); if (v && typeof v !== 'string') throw err('TypeMismatchError', n); if (v === undefined) { if (!(o && o.create)) throw err('NotFoundError', n); items.set(n, ''); } return file(n); },
    removeEntry: async n => { const v = items.get(n); if (v === undefined) throw err('NotFoundError', n); if (fault.remove.has(n)) throw err('NotAllowedError', n); if (typeof v !== 'string' && v.items.size) throw err('InvalidModificationError', n); items.delete(n); } };
  for (const [n, v] of Object.entries(spec)) items.set(n, typeof v === 'string' ? v : folder(n, v));
  return dir;
}
const tree = (d, at = '', out = {}) => { for (const [n, v] of d.items) typeof v === 'string' ? (out[at + n] = v) : tree(v, at + n + '/', out); return out; };

let toasts, modal, dirty, undoButton, applied, choices;
const X = vm.createContext({
  window: {}, console, setTimeout: fn => { choices.push(fn); }, clearTimeout: () => {}, FS_OK: true, structuredClone,
  $: () => undoButton, KIND: { photo: { folder: '현장사진' }, estimate: { folder: '견적서' } }, requireEditMode: () => true, escapeHtml: s => String(s),
  toast: m => { toasts.push(m); }, openModal: (title, body, buttons) => { modal = { title, body, buttons }; }, closeModal: () => { modal = null; }, render: () => {}, markDirty: () => { dirty++; },
  documentMetaValid: () => null, directOrganizedRoot: () => false, hjScanDefer: () => false, guardedPersistCurrentState: async () => true, multiTabStaleWarn: () => {}, clearDirty: () => {}, hjSnapshot: async () => true
});
/* 저장본 적용·저장은 앱의 뼈대만: 적용한 자료와 시각을 기억하고(__lastData·__dataAt), 저장 시각은 저장할 때마다 새로 찍는다. 앱 그대로의 적용은 folderguard-v532·dotfolder-v649·이 판의 e2e 가 본다. */
vm.runInContext(`var state={},__lastData=null,__dataAt='',__saving=false,__saveQueued=null,__tabStale=false,__hjLocalSavePending=false,__autosaveTimer=null,__clock=0;
  function serializeData(){return JSON.parse(JSON.stringify({savedAt:'2026-12-25T09:00:'+String(++__clock).padStart(2,'0')+'.000Z',projects:state.projects,quotes:state.quotes,payLog:state.payLog,expenses:state.expenses,files:state.files.map(f=>({name:f.name,prefix:f.prefix,project:f.project}))}));}
  function applyData(d){__lastData=d;if(d.savedAt)__dataAt=d.savedAt;const c=JSON.parse(JSON.stringify(d));state.projects=c.projects||[];state.quotes=c.quotes||[];state.payLog=c.payLog||[];state.expenses=c.expenses||[];state.files.forEach(f=>{const s=(c.files||[]).find(x=>x.prefix===f.prefix&&x.name===f.name);if(s)f.project=s.project;});return state.files.length;}
`, X);
undoButton = {};
vm.runInContext([...NEW.map(n => grab(n, true)), ...NAMES.map(n => grab(n)), undoSrc].join('\n'), X);

const S = '가상현장';
async function mount(spec, project = S) {
  toasts = []; choices = []; modal = null; dirty = 0; Object.values(fault).forEach(s => s.clear());
  const root = folder('만물', spec), files = [];
  const walk = async (d, prefix) => { for (const [n, v] of d.items) typeof v === 'string' ? n !== '_현장.json' && files.push({ name: n, prefix, kind: 'photo', project, handle: await d.getFileHandle(n) }) : await walk(v, prefix + n + '/'); };
  await walk(root, '');
  Object.assign(X.state, { dirHandle: root, files, projects: [], quotes: [], payLog: [], expenses: [], lastMove: null, _demo: false });
  Object.assign(X.window, { __hjPreScanData: null, __hjFolderAt: undefined, __hjFolderChoiceHold: false }); X.__lastData = null; X.__dataAt = '';
  return root;
}
const organize = async () => { modal = null; X.previewMove(S); if (!modal) return null; const text = modal.body, run = modal.buttons[1]; const job = new Promise(r => { const t = X.toast; X.toast = m => { t(m); if (/이동 완료|이동 오류/.test(m)) { X.toast = t; setImmediate(r); } }; }); run.fn(); await job; return text; };
const undo = () => undoButton.onclick();
let passed = 0;
async function test(name, fn) { await fn(); passed++; console.log('PASS keepdata-v651 ' + name); }

(async () => {
  await test('① 두 번 정리해도 정리본이 남는다 · 공정 폴더 그대로 · 다른 현장 폴더의 것은 옮김 (TWICE)', async () => {
    const root = await mount({ '현장사진': { 'a.jpg': 'AAA' }, '_정리완료': { [S]: { '타일': { 't.jpg': 'TILE' } }, '옛현장': { '현장사진': { 'o.jpg': 'OLD' } } } });
    await organize();
    const once = tree(root), want = { ['_정리완료/' + S + '/현장사진/a.jpg']: 'AAA', ['_정리완료/' + S + '/현장사진/o.jpg']: 'OLD', ['_정리완료/' + S + '/타일/t.jpg']: 'TILE' };
    assert.deepEqual(once, want, 'TWICE first run'); assert.equal(dirty, 1, 'TWICE new places are saved');
    assert.equal(await organize(), null, 'TWICE nothing left to move'); assert.match(toasts.at(-1), /이미 정리돼 있어요/);
    await X.doMove(S, X.state.files.slice());   // 예전 창이 열려 있었더라도
    assert.deepEqual(tree(root), want, 'TWICE second run keeps every file');
    X.state.files.push({ name: 'n.jpg', prefix: '', kind: 'photo', project: S, handle: await root.getFileHandle('n.jpg', { create: true }) }); root.items.set('n.jpg', 'NEW');
    assert.match(await organize(), /아래 1개 파일.*이미 정리된 3개는 그대로 둡니다/s); assert.deepEqual(tree(root), { ...want, ['_정리완료/' + S + '/현장사진/n.jpg']: 'NEW' });
  });
  await test('② 같은 이름의 다른 파일은 덮지 않는다 (NAME)', async () => {
    const root = await mount({ 'IMG_1.jpg': 'ONE', '받은사진': { 'IMG_1.jpg': 'TWO' }, '_정리완료': { [S]: { '현장사진': { 'IMG_1.jpg': 'THREE', 'IMG_1_2.jpg': {} } } } });
    await organize();
    assert.deepEqual(Object.values(tree(root)).sort(), ['ONE', 'THREE', 'TWO'], 'NAME all three survive');
    const at = '_정리완료/' + S + '/현장사진/'; assert.equal(tree(root)[at + 'IMG_1.jpg'], 'THREE'); assert.deepEqual(Object.keys(tree(root)).sort(), [at + 'IMG_1.jpg', at + 'IMG_1_3.jpg', at + 'IMG_1_4.jpg']);
    for (const f of X.state.files) assert.equal(await (await X.getFileOf(f)).text(), tree(root)[f.prefix + f.name], 'NAME the list points at the right file');
  });
  await test('③ 쓰다 멈추거나 덜 쓰이면 원본을 지우지 않는다 (WRITE)', async () => {
    const root = await mount({ 'full.jpg': 'FULL', 'short.jpg': 'SHORT', 'ok.jpg': 'OK' }); fault.write.add('full.jpg'); fault.short.add('short.jpg');
    await organize();
    assert.deepEqual(tree(root), { 'full.jpg': 'FULL', 'short.jpg': 'SHORT', ['_정리완료/' + S + '/현장사진/ok.jpg']: 'OK' }, 'WRITE originals stay, no half file');
    assert.match(toasts.at(-1), /이동 완료 \(1개\) · 옮기지 못한 2개는 그 자리에 있습니다/); assert.equal(X.state.files[0].prefix, '');
  });
  await test('④ 되돌리기 — 원래 자리·이름 · 그새 생긴 파일 안 덮음 · 못 되돌린 것만 다시 (UNDO)', async () => {
    const start = { 'a.jpg': 'AAA', '받은사진': { 'a.jpg': 'BBB' }, 'stay.jpg': 'STAY' }, root = await mount(start), before = tree(root); fault.remove.add('stay.jpg');
    await organize(); assert.equal(tree(root)['stay.jpg'], 'STAY'); fault.remove.clear();
    await undo(); assert.deepEqual(tree(root), before, 'UNDO back to the start'); assert.deepEqual(X.state.files.map(f => f.prefix + f.name).sort(), Object.keys(before).sort()); assert.equal(X.state.lastMove, null);
    await organize(); root.items.set('a.jpg', 'NEWER'); await undo();
    assert.equal(tree(root)['a.jpg'], 'NEWER', 'UNDO a newer file of that name stays'); assert.deepEqual(Object.values(tree(root)).sort(), ['AAA', 'BBB', 'NEWER', 'STAY']);
    const again = await mount({ 'x.jpg': 'XX', 'y.jpg': 'YY' }); await organize(); fault.write.add('x.jpg'); await undo();
    assert.equal(X.state.lastMove.undo.length, 1); assert.deepEqual(Object.values(tree(again)).sort(), ['XX', 'YY'], 'UNDO nothing lost'); fault.write.clear(); await undo();
    assert.deepEqual(tree(again), { 'x.jpg': 'XX', 'y.jpg': 'YY' }, 'UNDO second press finishes');
  });
  // [다시 스캔] = 지금 자료를 적어 두고 목록을 비운 뒤 폴더를 읽고 loadProject (hjScanDirRun 의 차례)
  const P = (name, received = 0) => ({ name, received });
  const doc = (savedAt, projects, payLog = []) => ({ savedAt, projects, quotes: [], payLog, expenses: [], files: [] });
  async function open(boot, onDisk) { const root = await mount({}); X.applyData(boot); if (onDisk) root.items.set('_현장.json', JSON.stringify(onDisk)); toasts = []; dirty = 0; return root; }
  async function rescan() { X.window.__hjPreScanData = X.serializeData(); choices = []; dirty = 0; await X.loadProject(); }
  const now = () => JSON.parse(JSON.stringify({ sites: X.state.projects, pay: X.state.payLog }));
  await test('⑤ [다시 스캔] — 저장 전 새 현장·받은 돈이 남는다 · 묻지 않는다 (RESCAN)', async () => {
    const T1 = '2026-12-25T08:00:00.000Z', T0 = '2026-12-25T07:00:00.000Z', edit = () => { X.state.projects[0].received = 3000000; X.state.payLog.push({ d: '2026-12-25', project: '가온', amt: 3000000 }); X.state.projects.push(P('새현장')); };
    const want = { sites: [P('가온', 3000000), P('새현장')], pay: [{ d: '2026-12-25', project: '가온', amt: 3000000 }] };
    await open(doc(T1, [P('가온')]), doc(T0, [P('가온')])); edit(); await rescan();
    assert.deepEqual(now(), want, 'RESCAN older folder'); assert.equal(X.__dataAt, T1, 'RESCAN the stamp for newer/older does not move');
    await open(doc(T1, [P('가온')]), doc(T1, [P('가온')])); edit(); await rescan();
    assert.deepEqual(now(), want, 'RESCAN same folder copy'); assert.equal(choices.length, 0, 'RESCAN no question'); assert.equal(dirty, 1, 'RESCAN saved afterwards');
    const root = await open(doc(T1, [P('가온')]), doc(T1, [P('가온')])); X.state.payLog.push({ d: '2026-12-24', project: '가온', amt: 1000 }); X.state.projects[0].received = 1000; await X.saveProject(true);
    assert.equal(JSON.parse(root.items.get('_현장.json')).payLog.length, 1); X.state.projects[0].received = 5000; X.state.payLog.push({ d: '2026-12-25', project: '가온', amt: 4000 }); await rescan();
    assert.equal(X.state.projects[0].received, 5000, 'RESCAN money typed after the autosave'); assert.equal(X.state.payLog.length, 2); assert.equal(choices.length, 0);
    await rescan(); assert.equal(X.state.payLog.length, 2, 'RESCAN twice');
  });
  await test('⑥ 다른 곳에서 바뀐 폴더 저장본 — 돈만 달라도 묻는다 · 같으면 조용히 (OTHER)', async () => {
    const T1 = '2026-12-25T08:00:00.000Z', T2 = '2026-12-25T08:30:00.000Z';
    await open(doc(T1, [P('가온')]), doc(T2, [P('가온')])); X.state.projects[0].received = 700000; await rescan();
    assert.equal(X.state.projects[0].received, 700000, 'OTHER money kept until the choice'); assert.equal(choices.length, 1); choices[0]();
    assert.match(modal.body, /받은 돈 700,000원 · 저장/); assert.match(modal.body, /받은 돈 0원 · 저장/);
    await open(doc(T1, [P('가온', 500)]), doc(T2, [P('가온', '500')])); await rescan(); assert.equal(choices.length, 0, 'OTHER same content — no question'); assert.equal(X.__dataAt, T2);
  });
  await test('⑦ 드라이브가 더 오래되면 지금 자료 그대로 · 핀 3곳 (MISC)', async () => {
    assert.doesNotMatch(grab('gdLoad'), /applyData\(__lastData\)/); assert.doesNotMatch(grab('loadProject'), /applyData\(__lastData\)/);
    const pin = html.match(/const APP_BUILD='(hyeonjang-v(\d+)-[a-z0-9]+)'/), sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').match(/const C='([^']+)'/)[1];
    assert.equal(pin[1], sw); assert.ok(Number(pin[2]) >= 651);
  });
  console.log('\nkeepdata-v651: ' + passed + ' 통과');
})().catch(e => { console.error(e); process.exit(1); });
