/* v649 숨김(.) 폴더 · 빈 기기 자료 · 더 많은 폴더 저장본 — 12/22 새 PC 실측.
   (가) 만물 폴더 안에 둔 .projects(현장웹·만물웹 소스 저장소)를 walk 가 그대로 읽어 사이트 그림 1,723장이 현장 사진으로, 다른 파일 1,151개가 목록에 들어갔고
       엣지가 그 목록을 서버에 올렸다(서버 기록 2,876건 — 현장·견적·서버 사본 연결은 0).
   (나) 크롬의 빈 자료(자동 일정만 · 15:07 저장)가 폴더 저장본(00:55 · 현장 89·견적 42·수금 32)을 '더 나중'이라 이겨 '파일만 연결'되고,
       자동 저장이 폴더 파일을 현장 40·견적 0 으로 다시 썼다. 크롬을 다시 열면 v532 확인 창이 '이 기기 자료 유지 (권장)'로 적은 자료를 권했다.
   합성 자료·가짜 폴더만(앱 IndexedDB 는 이 검사의 localhost 것), 바깥 쓰기 0.
   ① walk·hjScanListPaths·hjPhotoList: 숨김 폴더(.projects·.git·.claude·현장사진/.thumbnails)에 들어가지 않고 숨김 파일(.DS_Store)은 색인에 넣지 않는다 · 보통 사진은 그대로 (DOT)
   ② applyData(부팅·병합): 저장본의 숨김 폴더·파일 기록 4건은 되살리지 않고 보통 2건은 그대로 · 저장 표시 · 안내 글에 숨김 폴더 · 폴더 읽기 기준 수 6 → 2 (HEAL)
   ③ 정리 뒤 첫 폴더 읽기: 뺀 숨김 기록만큼 기준이 줄어 '평소보다 적어요'로 색인 정리를 끄지 않는다 (V100)
   ④ 이 기기 자료가 비어 있으면(자동 일정만 · 저장 시각은 더 나중) 폴더 저장본(현장 3·견적 2·수금 1)을 적용하고 다음 저장이 그 자료로 폴더를 쓴다 (EMPTY)
   ⑤ 폴더 저장본이 더 나중이고 현장·견적·수금이 더 많으면 [폴더 저장본 불러오기 (권장)] — 고르기 전에는 자동 저장·사진 보관이 폴더를 건드리지 않고 [저장]은 창을 다시 연다.
     불러오면 안전판 뒤 적용, 다음 저장이 그 자료로 쓴다. 이 기기 쪽이 더 많으면 v532 그대로(이 기기 자료 유지 권장 · 자동 저장 그대로) (RICHER)
   ⑥ 폴더 저장본이 더 이르지만 이 기기에 없는 견적·수금이 있으면(크롬을 나중에 다시 열어 적은 자료가 더 나중에 저장된 경우) 조용히 지키지 않고 묻는다 — 고르기 전 폴더 안 덮음,
     [이 기기 자료 유지]를 고르면 그때 쓴다. 현장 수만 더 많으면(이 기기에서 지운 것일 수 있다) 예전처럼 조용히 이 기기 유지 (LOST)
   ⑦ 핀 3곳(v649 이상·서로 같음) · 페이지 오류 0 · 바깥 쓰기 0 (MISC)
   HJ_V649_BASELINE=<commit>(v648 = 311c626) 은 ① 에서 실패해야 한다.
   HJ_V649_MUTATION=<아래 표 이름> — walk-dot·list-dot·photo-dot 은 ①, own-dot 은 ①(.DS_Store), base-own 은 ②, empty-guard 는 ④, richer-off·hold-off·zip-hold-off 는 ⑤,
   lost-off 는 ⑥ 에서 실패해야 한다. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
let chromium;
try { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); } catch (_) { ({ chromium } = require('playwright')); }
const APP = process.env.HJ_TEST_APP || 'http://127.0.0.1:8299/index.html', ORIGIN = new URL(APP).origin;
const BOOT = ['__hjRestoreDone', '__hjRelayConfigDone', '__hjOfficeOpsBootDone', '__hjRelayBootDone'];
const ROOT = path.resolve(__dirname, '..');
const SRC = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const MUT = {
  'walk-dot': ['      if(hjHiddenName(name)){try{window.__walkSkip&&window.__walkSkip.add(_sub);}catch(e){}continue;}\n', ''],
  'list-dot': ['    if(hjHiddenName(name))continue;   // v649 숨김(.) 폴더·파일은 walk 처럼 읽지 않는다\n', ''],
  'photo-dot': ['&&!hjHiddenName(name))children.push(', ')children.push('],
  'own-dot': ['    if(hjHiddenPath(prefix,n))return true;\n', ''],
  'base-own': ['    state._savedFileCount=Math.max(0,(state._savedFileCount||0)-__appOwnSkipped);\n', ''],
  'empty-guard': [' && __lastData && hjDataHasContent(__lastData));', ' && __lastData);'],
  'richer-off': ['return a.every((n,i)=>n>=b[i])&&a.some((n,i)=>n>b[i]);}', 'return false;}'],
  'lost-off': ['return hjFolderRicher(file,mine)&&(a[1]>b[1]||a[2]>b[2]);}', 'return false;}'],
  'hold-off': ['  if(window.__hjFolderChoiceHold){if(!silent){try{hjFolderNewerChoice(window.__hjFolderChoiceData);}catch(e){}}return;}\n', ''],
  'zip-hold-off': ["  if(window.__hjFolderChoiceHold)return 'folderchoice';", '']
};
let html = process.env.HJ_V649_BASELINE ? execFileSync('git', ['show', process.env.HJ_V649_BASELINE + ':index.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 }) : null;
const mutation = process.env.HJ_V649_MUTATION;
if (mutation) {
  assert(MUT[mutation], 'unknown mutation ' + mutation);
  const [from, to] = MUT[mutation];
  assert.equal(SRC.split(from).length, 2, 'mutation anchor ' + mutation);
  html = SRC.replace(from, () => to);
}

let browser, passed = 0;
const errors = [], network = { writes: 0 };
async function openPage() {
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 }, serviceWorkers: 'block', timezoneId: 'Asia/Seoul' });
  const page = await context.newPage(); page.setDefaultTimeout(20000);
  page.on('pageerror', error => errors.push(String(error)));
  page.on('dialog', dialog => { if (dialog.type() === 'beforeunload') return dialog.accept(); errors.push('dialog:' + dialog.type()); dialog.dismiss(); });
  await context.route('**/*', route => {
    const request = route.request(), url = new URL(request.url()), read = ['GET', 'HEAD'].includes(request.method());
    if (url.origin === ORIGIN && read) {
      if (html && url.pathname === new URL(APP).pathname) return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html });
      return route.continue();
    }
    if (!read) network.writes++;
    return route.abort('blockedbyclient');
  });
  await page.addInitScript(() => { localStorage.setItem('hj_onboard_done', '1'); localStorage.setItem('hj_gcal_auto', '0'); localStorage.setItem('hj_ver_checked_at', String(Date.now())); localStorage.setItem('hj_last_backup', JSON.stringify({ at: Date.now(), kind: 'file' })); });
  await page.goto(APP, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(keys => typeof serializeData === 'function' && keys.every(key => !!window[key]), BOOT);
  await page.evaluate(async keys => { await Promise.all(keys.map(key => window[key])); clearTimeout(__idbSaveTimer); await __appStateWriteQueue; __autoSaveOn = false; __gdToken = null; relayReady = () => false; aiOpsEnsureState().enabled = false; }, BOOT);
  // 가짜 만물 폴더: 사진은 이름마다 다른 작은 그림(같은 바이트 사진 묶기에 안 걸리게), _현장.json 만 읽고 쓴다, 지우기 금지. __v649Entered = 목록을 연 폴더(어느 읽기든).
  await page.evaluate(() => {
    const blobs = new Map();
    const blobOf = async (kind, name) => {
      const key = kind + '|' + name;
      if (blobs.has(key)) return blobs.get(key);
      let b;
      if (kind === 'jpg' || kind === 'png') {
        const c = document.createElement('canvas'); c.width = 24; c.height = 12; const g = c.getContext('2d');
        let h = 0; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
        g.fillStyle = '#' + (h & 0xffffff).toString(16).padStart(6, '0'); g.fillRect(0, 0, 24, 12); g.fillStyle = '#fff'; g.font = '8px sans-serif'; g.fillText(name.slice(0, 6), 1, 9);
        b = await new Promise(r => c.toBlob(r, kind === 'png' ? 'image/png' : 'image/jpeg', 0.92));
      } else b = new Blob([kind === 'txt' ? '메모 ' + name : new Uint8Array([0, 1, 2, 3, name.length])]);
      blobs.set(key, b); return b;
    };
    const notFound = n => new DOMException('not found ' + n, 'NotFoundError');
    const deny = () => { throw new DOMException('fixture delete prohibited', 'NotAllowedError'); };
    const typeOf = kind => kind === 'jpg' ? 'image/jpeg' : kind === 'png' ? 'image/png' : kind === 'txt' ? 'text/plain' : '';
    const fileHandle = (name, kind) => ({ kind: 'file', name,
      getFile: async () => new File([await blobOf(kind, name)], name, { type: typeOf(kind), lastModified: Date.parse('2026-12-01T01:00:00Z') }),
      createWritable: async () => { throw new DOMException('fixture write prohibited ' + name, 'NotAllowedError'); } });
    const dataHandle = { kind: 'file', name: '_현장.json',
      getFile: async () => { if (window.__folderFile == null) throw notFound('_현장.json'); return new File([window.__folderFile], '_현장.json', { type: 'application/json' }); },
      createWritable: async () => { const parts = []; return { write: async d => { parts.push(typeof d === 'string' ? d : String(d)); }, close: async () => { window.__folderFile = parts.join(''); window.__folderWrites.push(window.__folderFile); } }; } };
    function dirHandle(name, spec, at) {
      const subs = {}, files = {};
      for (const [n, v] of Object.entries(spec || {})) { if (v && typeof v === 'object') subs[n] = dirHandle(n, v, at + n + '/'); else files[n] = fileHandle(n, v); }
      const top = at === '';
      return { kind: 'directory', name,
        async *entries() { window.__v649Entered.push(at || '/'); if (top && window.__folderFile != null) yield ['_현장.json', dataHandle]; for (const e of Object.entries(subs)) yield e; for (const e of Object.entries(files)) yield e; },
        async getDirectoryHandle(n, o) { if (subs[n]) return subs[n]; if (o && o.create) return (subs[n] = dirHandle(n, {}, at + n + '/')); throw notFound(n); },
        async getFileHandle(n, o) { if (top && n === '_현장.json') { if (window.__folderFile == null && !(o && o.create)) throw notFound(n); return dataHandle; } if (files[n]) return files[n]; throw notFound(n); },
        queryPermission: async () => 'granted', requestPermission: async () => 'granted', removeEntry: deny };
    }
    window.__v649Mount = (spec, folderFile) => {
      window.__folderFile = folderFile == null ? null : folderFile; window.__folderWrites = []; window.__v649Entered = [];
      const root = dirHandle('만물', spec, ''); state.dirHandle = root; return root;
    };
    window.__v649Toasts = [];
    const realToast = window.toast;
    window.toast = function (m) { try { window.__v649Toasts.push(String(m)); } catch (_) {} return realToast.apply(this, arguments); };
  });
  return { context, page };
}
const REC = (name, prefix, kind, extra) => Object.assign({ key: prefix + name, name, prefix, kind, project: '', text: '', ocr: 'na', est: null, exSum: false, ledger: null, quote: null, contact: null, address: '', phase: null, worklabel: null, gdFolder: null, driveId: null, size: 1200, lat: null, lng: null, when: '2026-12-01T01:00:00.000Z' }, extra || {});
const P = name => ({ name, stage: 1, received: 0, phases: [], cost: { material: 0, labor: 0, outsource: 0 }, customer: { name: '', phone: '', addr: '' }, archived: false });
const Q = (id, title) => ({ id, title, date: '2026-12-01', place: '대전 중구', items: [{ name: '도배', qty: 1, price: 1500000 }], vatIncluded: false });
const BASE = savedAt => ({ version: 2, app: '현장', savedAt, projects: [], files: [], quotes: [], schedule: [], notes: [], payLog: [], expenses: [] });
// 저장본: 보통 기록 2건 + 숨김 폴더·파일 기록 4건(.projects 사이트 그림 · .git · .claude · 맨 위 .DS_Store)
const SAVED_JUNK = () => Object.assign(BASE('2026-12-21T15:55:30.000Z'), { _savedFileCount: 6, projects: [P('가온아파트')],
  files: [REC('가온_거실.jpg', '현장사진/', 'photo', { project: '가온아파트' }), REC('IMG_0102.jpg', '_정리완료/가온아파트/도배/', 'photo', { project: '가온아파트' }),
    REC('icon-192.png', '.projects/hyeonjang/', 'photo'), REC('HEAD', '.projects/hyeonjang/.git/', 'other'), REC('settings.local.json', '.claude/', 'other'), REC('.DS_Store', '', 'other')] });
// 폴더 저장본(엣지·옛 PC 가 쓴 많은 자료): 현장 3 · 견적 2 · 수금 1 · 사진 1(가온 배정)
const FOLDER = savedAt => JSON.stringify(Object.assign(BASE(savedAt), { _savedFileCount: 1,
  projects: [P('가온아파트'), P('나래아파트'), P('다솜아파트')],
  files: [REC('가온_거실.jpg', '현장사진/', 'photo', { project: '가온아파트' })],
  quotes: [Q('q-v649-1', '가온 도배'), Q('q-v649-2', '나래 욕실')],
  payLog: [{ id: 'pl-v649-1', project: '가온아파트', amount: 1500000, date: '2026-12-10' }] }), null, 1);
const TREE = () => ({
  '현장사진': { '가온_거실.jpg': 'jpg', '.thumbnails': { 't_가온.jpg': 'jpg' } },
  '자료': { '메모.txt': 'txt' },
  '.projects': { 'hyeonjang': { 'icon-192.png': 'png', 'index.html': 'txt', '.git': { 'HEAD': 'txt' } }, 'manmool': { 'og-image.jpg': 'jpg' } },
  '.claude': { 'settings.local.json': 'txt' },
  '.DS_Store': 'bin'
});
const HIDDEN = /(^|\/)\./;

(async () => {
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE || process.env.PLAYWRIGHT_EXECUTABLE_PATH || (process.platform === 'win32' ? undefined : '/opt/pw-browsers/chromium') });
  async function test(name, fn) { await fn(); passed++; console.log('PASS dotfolder-v649 ' + name); }
  const { context, page } = await openPage();
  // 폴더 읽기 뒤 늦게 뜨는 창(배정 제안 등)·시트를 닫고 다음 검사로
  const settle = () => page.evaluate(async () => { await new Promise(r => setTimeout(r, 1600)); try { closeModal(true); } catch (_) {} });

  await test('① walk·hjScanListPaths·hjPhotoList — 숨김 폴더에 안 들어가고 숨김 파일은 색인에 없음 · 보통 사진 그대로 (DOT)', async () => {
    const r = await page.evaluate(async tree => {
      state.files = []; state.projects = []; state.quotes = []; __lastData = null; __dataAt = '';
      const root = window.__v649Mount(tree, null);
      await scanDir();
      const files = state.files.map(f => (f.prefix || '') + f.name).sort();
      const listed = [...await hjScanListPaths(root, '', new Set())].sort();
      const listing = { entries: [], parents: new Set(), partial: false, active: () => true };
      await hjPhotoList(await root.getDirectoryHandle('현장사진'), '현장사진/', listing, fn => fn());
      return { files, listed, photoKeys: listing.entries.map(e => e.key).sort(), parents: [...listing.parents].sort(), skip: [...(window.__walkSkip || [])].sort(), entered: [...new Set(window.__v649Entered)].sort() };
    }, TREE());
    assert(r.files.includes('현장사진/가온_거실.jpg'), 'DOT ordinary photo indexed ' + JSON.stringify(r.files));
    assert.deepEqual(r.files.filter(f => HIDDEN.test(f)), [], 'DOT no hidden record in the index ' + JSON.stringify(r.files));
    assert.deepEqual(r.entered.filter(d => HIDDEN.test(d)), [], 'DOT no hidden folder was opened by any reader ' + JSON.stringify(r.entered));
    assert(r.entered.includes('현장사진/') && r.entered.includes('자료/'), 'DOT ordinary folders are read ' + JSON.stringify(r.entered));
    assert(['.claude/', '.projects/', '현장사진/.thumbnails/'].every(d => r.skip.includes(d)), 'DOT hidden folders recorded as skipped (prune keeps out) ' + JSON.stringify(r.skip));
    assert(r.listed.includes('현장사진/가온_거실.jpg') && !r.listed.some(p => HIDDEN.test(p)), 'DOT path listing has no hidden paths ' + JSON.stringify(r.listed));
    assert(r.photoKeys.includes('현장사진/가온_거실.jpg') && !r.photoKeys.some(k => HIDDEN.test(k)) && !r.parents.some(p => HIDDEN.test(p)), 'DOT v638 photo listing skips hidden folders ' + JSON.stringify(r));
    await settle();
  });

  await test('② applyData — 숨김 기록 4건 제외 · 보통 2건 유지 · 저장 표시 · 안내 글 · 기준 수 6 → 2 (HEAL)', async () => {
    const rule = await page.evaluate(() => [
      hjHiddenPath('.projects/hyeonjang/', 'icon.png'), hjHiddenPath('현장사진/.thumbnails/', 't.jpg'), hjHiddenPath('', '.DS_Store'),
      hjHiddenPath('현장사진/', 'IMG_1.jpg'), hjHiddenPath('_정리완료/가온.아파트/', 'a.b.jpg'), hjHiddenPath('', '사진.jpg'),
      isAppOwnFile('IMG_1.jpg', '현장사진/'), isAppOwnFile('icon.png', '.projects/hyeonjang/'), isAppOwnFile('.DS_Store', '')]);
    assert.deepEqual(rule, [true, true, true, false, false, false, false, true, true], 'HEAL rule ' + JSON.stringify(rule));
    const r = await page.evaluate(async saved => {
      state.files = []; state.projects = []; state.dirty = false; window.__appOwnSkipped = 0; window.__appOwnToasted = false; window.__v649Toasts = [];
      const n = applyData(saved);
      await new Promise(res => setTimeout(res, 50));
      const dirty = state.dirty;
      await new Promise(res => setTimeout(res, 1700));
      return { n, names: state.files.map(f => f.prefix + f.name).sort(), skipped: window.__appOwnSkipped, base: state._savedFileCount, dirty, toasts: window.__v649Toasts };
    }, SAVED_JUNK());
    assert.deepEqual(r.names, ['_정리완료/가온아파트/도배/IMG_0102.jpg', '현장사진/가온_거실.jpg'], 'HEAL only ordinary records restored ' + JSON.stringify(r));
    assert(r.n === 2 && r.skipped === 4 && r.dirty === true, 'HEAL restored 2 · skipped 4 · marked dirty ' + JSON.stringify(r));
    assert.equal(r.base, 2, 'HEAL scan baseline drops the 4 removed records ' + JSON.stringify(r));
    assert(r.toasts.some(t => /앱이 관리하지 않는 폴더\(\.projects 같은 숨김\(\.\) 폴더·사례 작성·백업 등\)의 기록 4건을 목록에서 뺐습니다 — 폴더의 파일은 그대로입니다/.test(t)), 'HEAL notice names hidden folders ' + JSON.stringify(r.toasts));
  });

  await test("③ 정리 뒤 첫 폴더 읽기 — '평소보다 적어요'로 색인 정리를 끄지 않음 (V100)", async () => {
    const r = await page.evaluate(async () => {
      const real = Array.from({ length: 30 }, (_, i) => ({ key: 'r' + i, name: 'r' + i + '.jpg', prefix: '현장사진/', kind: 'photo', project: '', size: 1200, driveId: null, ocr: 'na', text: '' }));
      const junk = Array.from({ length: 40 }, (_, i) => ({ key: 'j' + i, name: 'img' + i + '.png', prefix: '.projects/site/', kind: 'photo', project: '', size: 900, driveId: null, ocr: 'na', text: '' }));
      state.files = []; state.projects = []; window.__appOwnToasted = true; __lastData = null; __dataAt = '';
      applyData({ version: 2, app: '현장', savedAt: '2026-12-22T06:13:20.000Z', _savedFileCount: 70, projects: [], files: real.concat(junk), quotes: [], schedule: [], notes: [], payLog: [], expenses: [] });
      const base = state._savedFileCount;
      const photos = {}; for (let i = 0; i < 25; i++) photos['r' + i + '.jpg'] = 'jpg';
      const site = {}; for (let i = 0; i < 40; i++) site['img' + i + '.png'] = 'png';
      window.__v649Mount({ '현장사진': photos, '.projects': { 'site': site } }, null);
      window.__v649Toasts = [];
      await scanDir();
      return { base, pruneOff: window.__pruneOff, scanned: window.__scanCount, hidden: state.files.filter(f => /(^|\/)\./.test((f.prefix || '') + f.name)).length, toasts: window.__v649Toasts };
    });
    assert.equal(r.base, 30, 'V100 baseline is the 30 ordinary records ' + JSON.stringify(r));
    assert.equal(r.scanned, 25, 'V100 scan read 25 photos ' + JSON.stringify(r));
    assert.equal(r.hidden, 0, 'V100 no hidden record ' + JSON.stringify(r));
    assert.equal(r.pruneOff, false, 'V100 index pruning stays on ' + JSON.stringify(r));
    assert(!r.toasts.some(t => /스캔된 파일이 평소보다 적어요/.test(t)), 'V100 no false "fewer files" warning ' + JSON.stringify(r.toasts));
    await settle();
  });

  await test('④ 빈 기기 자료(자동 일정만·더 나중) — 폴더 저장본 적용 · 다음 저장이 그 자료로 (EMPTY)', async () => {
    const r = await page.evaluate(async folder => {
      try { closeModal(true); } catch (_) {}
      state.projects = []; state.files = []; state.quotes = []; state.payLog = [];
      const d = serializeData(); d.savedAt = new Date().toISOString(); applyData(d);
      await guardedPersistCurrentState();
      const before = { has: hjDataHasContent(__lastData), at: __dataAt };
      window.__v649Mount({ '현장사진': { '가온_거실.jpg': 'jpg' } }, folder);
      window.__v649Toasts = [];
      await scanDir();
      await new Promise(res => setTimeout(res, 700));
      const after = { projects: state.projects.map(p => p.name).sort(), quotes: (state.quotes || []).length, pay: (state.payLog || []).length,
        photo: (state.files.find(f => f.name === '가온_거실.jpg') || {}).project || null, choice: !!document.querySelector('[data-folder-choice]'), toasts: window.__v649Toasts.slice() };
      await saveProject(true);
      const w = window.__folderWrites.slice(-1)[0];
      const written = w ? JSON.parse(w) : null;
      return { before, after, writes: window.__folderWrites.length, written: written && { projects: written.projects.map(p => p.name).sort(), quotes: written.quotes.length, pay: written.payLog.length } };
    }, FOLDER(new Date(Date.now() - 3600000).toISOString()));
    assert(r.before.has === false && !!r.before.at, 'EMPTY device data is empty with a newer save time ' + JSON.stringify(r.before));
    assert.deepEqual(r.after.projects, ['가온아파트', '나래아파트', '다솜아파트'], 'EMPTY folder 현장 applied ' + JSON.stringify(r.after));
    assert(r.after.quotes === 2 && r.after.pay === 1 && r.after.photo === '가온아파트' && r.after.choice === false, 'EMPTY folder 견적·수금·배정 applied, no prompt ' + JSON.stringify(r.after));
    assert(!r.after.toasts.some(t => /드라이브 최신 데이터 유지/.test(t)), 'EMPTY empty device not kept ' + JSON.stringify(r.after.toasts));
    assert.deepEqual(r.written, { projects: ['가온아파트', '나래아파트', '다솜아파트'], quotes: 2, pay: 1 }, 'EMPTY next save writes the restored data ' + JSON.stringify(r));
    await settle();
  });

  await test('⑤ 더 많은 폴더 저장본 — 폴더 쪽 권장 · 고르기 전 폴더 안 덮음 · [저장]은 창 다시 · 불러오면 적용 / 이 기기 쪽이 많으면 v532 그대로 (RICHER)', async () => {
    const r = await page.evaluate(async folder => {
      try { closeModal(true); } catch (_) {}
      state.projects = [{ name: '가온아파트', stage: 1, received: 0, phases: [], cost: { material: 0, labor: 0, outsource: 0 }, customer: { name: '', phone: '', addr: '' }, archived: false }];
      state.files = []; state.quotes = []; state.payLog = [];
      const d = serializeData(); d.savedAt = new Date().toISOString(); applyData(d);
      await guardedPersistCurrentState();
      window.__v649Mount({ '현장사진': { '가온_거실.jpg': 'jpg' } }, folder);
      await scanDir();
      for (let i = 0; i < 50 && !document.querySelector('[data-folder-choice]'); i++) await new Promise(res => setTimeout(res, 100));
      const box = document.querySelector('[data-folder-choice]');
      const btn = cls => (document.querySelector('#modalRoot .mfoot button.' + cls) || {}).textContent || '';
      const shown = { richer: !!(box && box.hasAttribute('data-folder-richer')), blue: btn('blue'), ghost: btn('ghost'), hold: window.__hjFolderChoiceHold === true, projects: state.projects.map(p => p.name) };
      await saveProject(true);
      const zip = hjPhotoZipBlock(true), silentWrites = window.__folderWrites.length;
      closeModal(true);
      await saveProject(false);
      const reopened = !!document.querySelector('[data-folder-choice][data-folder-richer]'), manualWrites = window.__folderWrites.length;
      return { shown, zip, silentWrites, reopened, manualWrites };
    }, FOLDER(new Date(Date.now() + 3600000).toISOString()));
    assert.equal(r.shown.richer, true, 'RICHER prompt marks the richer folder ' + JSON.stringify(r));
    assert(/폴더 저장본 불러오기 \(권장\)/.test(r.shown.blue) && /^이 기기 자료 유지$/.test(r.shown.ghost.trim()), 'RICHER recommends loading the folder ' + JSON.stringify(r.shown));
    assert(r.shown.hold && JSON.stringify(r.shown.projects) === '["가온아파트"]', 'RICHER device data kept until the choice ' + JSON.stringify(r.shown));
    assert.equal(r.silentWrites, 0, 'RICHER autosave does not overwrite the folder before the choice ' + JSON.stringify(r));
    assert.equal(r.zip, 'folderchoice', 'RICHER photo ZIP waits for the choice ' + JSON.stringify(r));
    assert(r.reopened && r.manualWrites === 0, 'RICHER manual save reopens the choice instead of writing ' + JSON.stringify(r));
    await page.click('#modalRoot .mfoot button.blue');
    await page.waitForFunction(() => state.projects.length === 3);
    const loaded = await page.evaluate(async () => {
      const hold = window.__hjFolderChoiceHold;
      await saveProject(true);
      const w = window.__folderWrites.slice(-1)[0];
      const snaps = ((await idbGet('hj_snaps')) || []).map(s => s.label);
      return { hold, quotes: state.quotes.length, pay: state.payLog.length, written: w ? JSON.parse(w).projects.length : 0, writes: window.__folderWrites.length, snap: snaps.includes('폴더 저장본 불러오기 전') };
    });
    assert.deepEqual(loaded, { hold: false, quotes: 2, pay: 1, written: 3, writes: 1, snap: true }, 'RICHER load applies the folder (after a snapshot) and the next save writes it ' + JSON.stringify(loaded));
    await settle();
    // 이 기기 쪽이 더 많으면(현장 4·견적 2·수금 1 vs 폴더 현장 1) v532 그대로 — 이 기기 자료 유지 권장, 자동 저장도 그대로 쓴다
    const mineFolder = JSON.stringify(Object.assign(BASE(new Date(Date.now() + 7200000).toISOString()), { projects: [P('가온아파트')] }), null, 1);
    const v = await page.evaluate(async folder => {
      try { closeModal(true); } catch (_) {}
      state.projects.push({ name: '라온아파트', stage: 1, received: 0, phases: [], cost: { material: 0, labor: 0, outsource: 0 }, customer: { name: '', phone: '', addr: '' }, archived: false });
      markDirty(); await guardedPersistCurrentState();
      window.__v649Mount({ '현장사진': { '가온_거실.jpg': 'jpg' } }, folder);
      await scanDir();
      for (let i = 0; i < 50 && !document.querySelector('[data-folder-choice]'); i++) await new Promise(res => setTimeout(res, 100));
      const box = document.querySelector('[data-folder-choice]');
      const blue = (document.querySelector('#modalRoot .mfoot button.blue') || {}).textContent || '';
      const out = { shown: !!box, richer: !!(box && box.hasAttribute('data-folder-richer')), blue, hold: window.__hjFolderChoiceHold === true };
      await saveProject(true);
      const w = window.__folderWrites.slice(-1)[0];
      out.written = w ? JSON.parse(w).projects.length : 0;
      return out;
    }, mineFolder);
    assert.deepEqual(v, { shown: true, richer: false, blue: '이 기기 자료 유지 (권장)', hold: false, written: 4 }, 'RICHER device-richer case stays v532 ' + JSON.stringify(v));
    await settle();
  });

  await test('⑥ 더 이른 폴더 저장본에 이 기기에 없는 견적·수금 — 묻고 고르기 전 안 덮음 · 이 기기 유지를 고르면 씀 / 현장 수만 많으면 예전처럼 (LOST)', async () => {
    const proj = name => ({ name, stage: 1, received: 0, phases: [], cost: { material: 0, labor: 0, outsource: 0 }, customer: { name: '', phone: '', addr: '' }, archived: false });
    const r = await page.evaluate(async ({ folder, ps }) => {
      try { closeModal(true); } catch (_) {}
      state.projects = ps; state.files = []; state.quotes = []; state.payLog = [];
      const d = serializeData(); d.savedAt = new Date().toISOString(); applyData(d);
      await guardedPersistCurrentState();
      window.__v649Mount({ '현장사진': { '가온_거실.jpg': 'jpg' } }, folder);
      window.__v649Toasts = [];
      await scanDir();
      for (let i = 0; i < 50 && !document.querySelector('[data-folder-choice]'); i++) await new Promise(res => setTimeout(res, 100));
      const box = document.querySelector('[data-folder-choice]');
      const out = { richer: !!(box && box.hasAttribute('data-folder-richer')), text: box ? box.textContent : '', blue: (document.querySelector('#modalRoot .mfoot button.blue') || {}).textContent || '',
        hold: window.__hjFolderChoiceHold === true, projects: state.projects.map(p => p.name).sort(), toasts: window.__v649Toasts.slice() };
      await saveProject(true);
      out.silentWrites = window.__folderWrites.length;
      return out;
    }, { folder: FOLDER(new Date(Date.now() - 3600000).toISOString()), ps: [proj('가온아파트'), proj('라온아파트')] });
    assert(r.richer && /저장 시각은 더 이르지만 이 기기에 없는 견적·수금 기록이 있습니다/.test(r.text), 'LOST older folder with 견적·수금 asks ' + JSON.stringify(r));
    assert(/폴더 저장본 불러오기 \(권장\)/.test(r.blue) && r.hold && r.silentWrites === 0, 'LOST folder recommended · not overwritten before the choice ' + JSON.stringify(r));
    assert(JSON.stringify(r.projects) === '["가온아파트","라온아파트"]' && !r.toasts.some(t => /드라이브 최신 데이터 유지/.test(t)), 'LOST device data kept until the choice, not silently ' + JSON.stringify(r));
    await page.click('#modalRoot .mfoot button.ghost');
    await page.waitForFunction(() => window.__folderWrites.length >= 1);
    const kept = await page.evaluate(() => ({ hold: window.__hjFolderChoiceHold, written: JSON.parse(window.__folderFile).projects.map(p => p.name).sort() }));
    assert.deepEqual(kept, { hold: false, written: ['가온아파트', '라온아파트'] }, 'LOST [이 기기 자료 유지] writes the device data when chosen ' + JSON.stringify(kept));
    await settle();
    // 현장 수만 더 많은 더 이른 폴더 저장본(이 기기에서 현장 하나를 지운 경우) — 예전처럼 창 없이 이 기기 유지
    const same = await page.evaluate(async ({ folder, ps }) => {
      try { closeModal(true); } catch (_) {}
      const f = JSON.parse(folder);
      state.projects = ps; state.files = []; state.quotes = f.quotes; state.payLog = f.payLog;
      const d = serializeData(); d.savedAt = new Date().toISOString(); applyData(d);
      await guardedPersistCurrentState();
      window.__v649Mount({ '현장사진': { '가온_거실.jpg': 'jpg' } }, folder);
      window.__v649Toasts = [];
      await scanDir();
      await new Promise(res => setTimeout(res, 700));
      return { choice: !!document.querySelector('[data-folder-choice]'), hold: window.__hjFolderChoiceHold === true, projects: state.projects.map(p => p.name).sort(), kept: window.__v649Toasts.some(t => /드라이브 최신 데이터 유지/.test(t)) };
    }, { folder: FOLDER(new Date(Date.now() - 3600000).toISOString()), ps: [proj('가온아파트'), proj('나래아파트')] });
    assert.deepEqual(same, { choice: false, hold: false, projects: ['가온아파트', '나래아파트'], kept: true }, 'LOST only more 현장 → silent keep as before ' + JSON.stringify(same));
    await settle();
  });

  await test('⑦ 핀 3곳 v649+ · 페이지 오류 0 · 바깥 쓰기 0 (MISC)', async () => {
    const ver = s => { const m = String(s || '').match(/hyeonjang-v(\d+)-/); return m ? +m[1] : 0; };
    const pin = [(SRC.match(/const APP_BUILD='([^']+)'/) || [])[1], (fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').match(/const C='([^']+)'/) || [])[1], (fs.readFileSync(path.join(ROOT, 'tests', 'version-sync.check.js'), 'utf8').match(/TARGET_BUILD = '([^']+)'/) || [])[1]];
    assert.deepEqual([ver(pin[0]) >= 649, pin[0] === pin[1], pin[0] === pin[2]], [true, true, true], 'pins ' + JSON.stringify(pin));
    await context.close();
    assert.deepEqual(errors, [], 'no page errors');
    assert.equal(network.writes, 0, 'no outside writes');
  });

  console.log(`dotfolder-v649: ${passed}/7 PASS; synthetic data; external writes=${network.writes}`);
  if (passed !== 7) process.exitCode = 1;
})().catch(async error => { console.error('FAIL dotfolder-v649', error.stack || error); process.exitCode = 1; })
  .finally(async () => { if (browser) await browser.close(); });
