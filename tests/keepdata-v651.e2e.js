/* v651 🗂 [다시 스캔]·[정리(이동)]·되돌리기를 앱 그대로(진짜 scanDir·applyData·단추) 돌려 자료가 남는지 본다. 규칙 하나하나는 tests/keepdata-v651.unit.js.
   전제: tests/static-server.js(8299). 합성 자료·메모리 폴더만, 바깥 쓰기 0.
   ① 앱을 연 뒤 새 현장·받은 돈을 넣고 저장 전에 [다시 스캔] — 그대로 남고 묻지 않는다 · 새 사진은 목록에 (RESCAN)
   ② 폴더에 자동 저장한 뒤 받은 돈을 더 넣고 [다시 스캔] — 그대로 (AUTOSAVE)
   ③ 다른 곳에서 바뀐 폴더 저장본이 돈만 다르면 창이 뜨고 두 받은 돈이 보인다 · 고르기 전 지금 자료 유지 (OTHER)
   ④ 한 현장을 두 번 정리해도 정리본이 남고, 같은 이름은 덮지 않고, [되돌리기]로 처음 자리에 (MOVE)
   ⑤ 페이지 오류 0 · 바깥 쓰기 0 (MISC)
   HJ_V651_BASELINE=<commit>(v650 = df9c9c7) 은 ① 에서 실패해야 한다. */
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
let chromium;
try { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); } catch (_) { ({ chromium } = require('playwright')); }
const APP = process.env.HJ_TEST_APP || 'http://127.0.0.1:8299/index.html', ORIGIN = new URL(APP).origin;
const BOOT = ['__hjRestoreDone', '__hjRelayConfigDone', '__hjOfficeOpsBootDone', '__hjRelayBootDone'];
const ROOT = path.resolve(__dirname, '..');
const html = process.env.HJ_V651_BASELINE ? execFileSync('git', ['show', process.env.HJ_V651_BASELINE + ':index.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 }) : null;
const P = (name, received) => ({ name, stage: 1, received: received || 0, phases: [], cost: { material: 0, labor: 0, outsource: 0 }, customer: { name: '', phone: '', addr: '' }, archived: false });
const DOC = (savedAt, projects) => ({ version: 2, app: '현장', savedAt, projects, files: [], quotes: [], schedule: [], notes: [], payLog: [], expenses: [] });
const errors = []; let writes = 0, passed = 0, browser;

(async () => {
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE || process.env.PLAYWRIGHT_EXECUTABLE_PATH || (process.platform === 'win32' ? undefined : '/opt/pw-browsers/chromium') });
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 }, serviceWorkers: 'block', timezoneId: 'Asia/Seoul' });
  const page = await context.newPage(); page.setDefaultTimeout(20000);
  page.on('pageerror', e => errors.push(String(e)));
  page.on('dialog', d => { if (d.type() === 'beforeunload') return d.accept(); errors.push('dialog:' + d.type()); d.dismiss(); });
  await context.route('**/*', route => {
    const request = route.request(), url = new URL(request.url()), read = ['GET', 'HEAD'].includes(request.method());
    if (url.origin === ORIGIN && read) return html && url.pathname === new URL(APP).pathname ? route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }) : route.continue();
    if (!read) writes++;
    return route.abort('blockedbyclient');
  });
  await page.addInitScript(() => { localStorage.setItem('hj_onboard_done', '1'); localStorage.setItem('hj_gcal_auto', '0'); localStorage.setItem('hj_ver_checked_at', String(Date.now())); localStorage.setItem('hj_last_backup', JSON.stringify({ at: Date.now(), kind: 'file' })); });
  await page.goto(APP, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(keys => typeof serializeData === 'function' && keys.every(key => !!window[key]), BOOT);
  await page.evaluate(async keys => { await Promise.all(keys.map(key => window[key])); clearTimeout(__idbSaveTimer); await __appStateWriteQueue; __autoSaveOn = false; __gdToken = null; relayReady = () => false; aiOpsEnsureState().enabled = false; }, BOOT);
  // 메모리 폴더 — 없으면 NotFoundError, 핸들은 자리를 가리키고(지우면 못 읽음), 쓰기는 닫을 때 들어간다.
  await page.evaluate(() => {
    const no = n => new DOMException('not found ' + n, 'NotFoundError'), wrong = n => new DOMException(n, 'TypeMismatchError');
    const type = n => /\.jpg$/.test(n) ? 'image/jpeg' : 'application/json';
    const folder = (name, spec) => {
      const items = new Map();
      const file = n => ({ kind: 'file', name: n,
        getFile: async () => { const v = items.get(n); if (!(v instanceof Blob)) throw no(n); return new File([v], n, { type: type(n), lastModified: Date.parse('2026-12-01T01:00:00Z') }); },
        createWritable: async () => { const parts = []; return { write: async d => { parts.push(d); }, close: async () => { items.set(n, new Blob(parts, { type: type(n) })); } }; } });
      const dir = { kind: 'directory', name, items,
        async *entries() { for (const [n, v] of [...items]) yield [n, v instanceof Blob ? file(n) : v]; },
        async getDirectoryHandle(n, o) { const v = items.get(n); if (v instanceof Blob) throw wrong(n); if (v) return v; if (!(o && o.create)) throw no(n); const d = folder(n, {}); items.set(n, d); return d; },
        async getFileHandle(n, o) { const v = items.get(n); if (v && !(v instanceof Blob)) throw wrong(n); if (!v) { if (!(o && o.create)) throw no(n); items.set(n, new Blob([])); } return file(n); },
        async removeEntry(n) { const v = items.get(n); if (!v) throw no(n); if (!(v instanceof Blob) && v.items.size) throw new DOMException(n, 'InvalidModificationError'); items.delete(n); },
        queryPermission: async () => 'granted', requestPermission: async () => 'granted' };
      for (const [n, v] of Object.entries(spec)) items.set(n, typeof v === 'string' ? new Blob([v], { type: type(n) }) : folder(n, v));
      return dir;
    };
    window.__v651Tree = async (d = state.dirHandle, at = '', out = {}) => { for (const [n, v] of d.items) { if (v instanceof Blob) { if (n !== '_현장.json') out[at + n] = (await v.text()).slice(-1); } else await window.__v651Tree(v, at + n + '/', out); } return out; };
    window.__v651Mount = async (boot, onDisk, spec) => {
      try { closeModal(true); } catch (_) {}
      window.__hjFolderAt = undefined; window.__hjFolderChoiceHold = false; __lastData = null; __dataAt = '';
      state.files = []; state.projects = []; state.quotes = []; state.payLog = []; state.expenses = [];
      applyData(boot);
      state.dirHandle = folder('만물', Object.assign({ '_현장.json': JSON.stringify(onDisk) }, spec));
      await scanDir();
    };
    // 사진마다 크기·바이트가 다르다(같은 사진 묶기에 안 걸리게) — 마지막 글자로 알아본다
    window.__v651Photo = mark => '\u00ff\u00d8\u00ff' + mark.repeat(mark.charCodeAt(0));
  });
  const settle = () => page.evaluate(async () => { await new Promise(r => setTimeout(r, 1600)); try { closeModal(true); } catch (_) {} });
  const money = () => page.evaluate(() => ({ sites: Object.fromEntries(state.projects.map(p => [p.name, p.received])), pay: state.payLog.map(x => x.amt), choice: !!document.querySelector('[data-folder-choice]') }));
  const test = async (name, fn) => { await fn(); passed++; console.log('PASS keepdata-v651 e2e ' + name); };
  const T1 = '2026-12-25T08:00:00.000Z', T2 = '2026-12-25T08:30:00.000Z';

  await test('① 저장 전 새 현장·받은 돈 → [다시 스캔] → 그대로 (RESCAN)', async () => {
    await page.evaluate(async ({ boot }) => {
      await window.__v651Mount(boot, boot, { '현장사진': { 'IMG_1.jpg': window.__v651Photo('a') } });
      state.projects.find(p => p.name === '가온아파트').received = 3000000; state.payLog.push({ d: '2026-12-25', project: '가온아파트', amt: 3000000 });
      state.projects.push(Object.assign(structuredClone(state.projects[0]), { name: '새로연현장', received: 0 }));
      state.dirHandle.items.get('현장사진').items.set('IMG_2.jpg', new Blob([window.__v651Photo('b')], { type: 'image/jpeg' }));
      await scanDir(); await new Promise(r => setTimeout(r, 700));
    }, { boot: DOC(T1, [P('가온아파트')]) });
    assert.deepEqual(await money(), { sites: { '가온아파트': 3000000, '새로연현장': 0 }, pay: [3000000], choice: false });
    assert.ok(await page.evaluate(() => state.files.some(f => f.name === 'IMG_2.jpg')), 'RESCAN the new photo is listed');
    await settle();
  });
  await test('② 폴더 자동 저장 뒤 넣은 받은 돈 → [다시 스캔] → 그대로 (AUTOSAVE)', async () => {
    const saved = await page.evaluate(async () => {
      await saveProject(true); const d = JSON.parse(await state.dirHandle.items.get('_현장.json').text());
      state.projects.find(p => p.name === '가온아파트').received = 3500000; state.payLog.push({ d: '2026-12-25', project: '가온아파트', amt: 500000 });
      await scanDir(); await new Promise(r => setTimeout(r, 700)); return d.payLog.length;
    });
    assert.equal(saved, 1); assert.deepEqual(await money(), { sites: { '가온아파트': 3500000, '새로연현장': 0 }, pay: [3000000, 500000], choice: false });
    await settle();
  });
  await test('③ 다른 곳에서 바뀐 저장본 — 돈만 달라도 묻고, 고르기 전에는 지금 자료 (OTHER)', async () => {
    await page.evaluate(async ({ boot, other }) => {
      await window.__v651Mount(boot, boot, {}); state.projects[0].received = 700000;
      state.dirHandle.items.set('_현장.json', new Blob([JSON.stringify(other)])); await scanDir();
    }, { boot: DOC(T1, [P('가온아파트')]), other: DOC(T2, [P('가온아파트', 200000)]) });
    await page.waitForSelector('[data-folder-choice]');
    assert.equal((await money()).sites['가온아파트'], 700000);
    assert.match(await page.textContent('[data-folder-mine]'), /받은 돈 700,000원/); assert.match(await page.textContent('[data-folder-file]'), /받은 돈 200,000원/);
    await settle();
  });
  await test('④ 두 번 정리 · 같은 이름 · 되돌리기 (MOVE)', async () => {
    const start = await page.evaluate(async ({ boot }) => {
      const ph = window.__v651Photo;
      await window.__v651Mount(boot, boot, { '현장사진': { 'IMG_1.jpg': ph('a'), '받은것': { 'IMG_1.jpg': ph('b') } }, '_정리완료': { '가온아파트': { '타일': { 'IMG_9.jpg': ph('c') } } } });
      state.files.forEach(f => { f.kind = 'photo'; f.project = '가온아파트'; });
      return window.__v651Tree();
    }, { boot: DOC(T1, [P('가온아파트')]) });
    await settle();
    await page.evaluate(() => previewMove('가온아파트')); await page.click('#modalRoot .mfoot button.warn');
    await page.waitForFunction(() => state.lastMove && state.lastMove.undo.length === 2);
    const at = '_정리완료/가온아파트/', want = { [at + '타일/IMG_9.jpg']: 'c', [at + '현장사진/IMG_1.jpg']: 'a', [at + '현장사진/IMG_1_2.jpg']: 'b' };
    const once = await page.evaluate(() => window.__v651Tree());
    assert.deepEqual(Object.keys(once).sort(), Object.keys(want).sort()); assert.deepEqual(Object.values(once).sort(), ['a', 'b', 'c']);
    await page.evaluate(() => { try { closeModal(true); } catch (_) {} previewMove('가온아파트'); });
    assert.equal(await page.evaluate(() => !!document.querySelector('#modalRoot .mfoot button.warn')), false, 'MOVE nothing left to move');
    await page.evaluate(async () => { await doMove('가온아파트', state.files.slice()); });
    assert.deepEqual(await page.evaluate(() => window.__v651Tree()), once, 'MOVE a second run keeps every file');
    await page.evaluate(async ({ boot }) => {   // 되돌리기는 앞에서 옮긴 것으로 — 두 번째 실행은 옮긴 것이 없다
      const ph = window.__v651Photo;
      await window.__v651Mount(boot, boot, { '현장사진': { 'IMG_1.jpg': ph('a'), '받은것': { 'IMG_1.jpg': ph('b') } } });
      state.files.forEach(f => { f.kind = 'photo'; f.project = '가온아파트'; }); await doMove('가온아파트', state.files.slice()); render();
    }, { boot: DOC(T1, [P('가온아파트')]) });
    await page.evaluate(() => document.getElementById('btnUndo').onclick());
    const back = await page.evaluate(() => window.__v651Tree());
    delete start[at + '타일/IMG_9.jpg']; assert.deepEqual(back, start, 'MOVE undo puts both back');
    await settle();
  });
  await test('⑤ 페이지 오류 0 · 바깥 쓰기 0 (MISC)', async () => { assert.deepEqual(errors, []); assert.equal(writes, 0); });
  console.log('\nkeepdata-v651 e2e: ' + passed + ' 통과'); await browser.close();
})().catch(async e => { console.error(e); try { await browser.close(); } catch (_) {} process.exit(1); });
