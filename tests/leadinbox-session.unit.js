'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('/* ═══ 📬 홈페이지 문의 접수함 당겨오기');
const end = html.indexOf('/* ═══ /문의 접수함 당겨오기 ═══ */', start);
assert.ok(start >= 0 && end > start, '접수함 코드 구간');

function inboxUrl(id) {
  return 'https://script.google.com/macros/s/' + id.repeat(40) + '/exec';
}

function session(token) {
  return { token: token.repeat(80), expiresAt: Date.now() + 60_000 };
}

async function setup() {
  const requests = [], toasts = [];
  const window = {};
  let modal;
  function openModal(title, body) {
    window.__modalOnClose = null;
    const elements = new Map();
    const filters = [...body.matchAll(/data-lead-inbox-filter="([^"]+)"/g)].map(([, filter]) => ({ dataset: { leadInboxFilter: filter } }));
    for (const [, id] of body.matchAll(/\bid="([^"]+)"/g)) {
      elements.set(id, { value: '', disabled: false, textContent: '', focus() {} });
    }
    modal = {
      body, elements, filters,
      querySelector: selector => elements.get(selector.slice(1)) || null,
      querySelectorAll: selector => selector === '[data-lead-inbox-filter]' ? filters : [],
    };
  }
  function closeModal() {
    modal = null;
    const onClose = window.__modalOnClose;
    window.__modalOnClose = null;
    if (onClose) onClose();
  }
  const context = vm.createContext({
    URL, window, WEB_WORK_MAX_INPUT: 8000, crypto: require('node:crypto').webcrypto,
    __webWorkRegistering: false, __webWorkDraft: null, state: {},
    openModal, closeModal, webWorkCenterOpen: closeModal, webWorkDraftFromText: async (text, via) => ({ text, via }),
    escapeHtml: String, escapeAttr: String, toast: message => toasts.push(message),
    setTimeout: () => {}, idbGet: async key => key === 'lead_inbox_url' ? inboxUrl('A') : undefined,
    document: {
      querySelector: selector => {
        const attr = selector.match(/\[(data-lead-inbox-[\w-]+)\]/);
        return attr && modal && modal.body.includes(attr[1]) ? modal : null;
      },
      getElementById: id => modal?.elements.get(id) || null,
    },
    fetch: (url, options) => new Promise((resolve, reject) => requests.push({
      url,
      body: JSON.parse(options.body),
      reply: value => resolve({ ok: true, text: async () => JSON.stringify(value) }),
      replyWithBody: text => resolve({ ok: true, text }),
      fail: () => reject(new TypeError('synthetic network error')),
    })),
  });
  const api = vm.runInContext(
    html.slice(start, end) + '\n({ state: __leadInbox, leadInboxView, leadInboxFetchList, leadInboxRefresh, leadInboxLogin, leadInboxLogout, leadInboxLoginSubmit, leadInboxDraft, leadInboxAfterRegister });',
    context,
  );
  await window.__hjLeadInboxBootDone;
  return { ...api, requests, toasts, closeModal, modal: () => modal };
}

async function checkOldList(response, changeServer) {
  const { state, leadInboxFetchList, requests } = await setup();
  state.session = session('a');
  const old = leadInboxFetchList('신규');
  // A delayed reply must be consumed only by the session that issued the request.
  const rejected = assert.rejects(old, error => error.stale === true);
  if (changeServer) state.url = inboxUrl('B');
  const freshSession = session('b');
  state.session = freshSession;
  const fresh = leadInboxFetchList('승인');
  requests[1].reply({ ok: true, leads: [], counts: { '승인': 1 } });
  await fresh;
  requests[0].reply(response);
  await rejected;
  assert.equal(state.session, freshSession);
  assert.equal(state.filter, '승인');
  assert.equal(state.counts['승인'], 1);
}

const settle = () => new Promise(resolve => setImmediate(resolve));
const list = (key, count) => ({ ok: true, leads: [], counts: { [key]: count } });
const login = token => ({ ok: true, sessionToken: token.token, expiresAt: token.expiresAt });

async function checkReopen() {
  const app = await setup();
  app.state.session = session('a');
  app.leadInboxView();
  app.closeModal();
  app.requests[0].reply(list('신규', 4));
  await settle();
  assert.equal(app.state.leads, null, '닫힌 창의 응답은 목록을 채우지 않는다');
  app.leadInboxView();
  app.closeModal();
  app.leadInboxView();
  assert.equal(app.requests.length, 3, '이전 요청이 대기 중이어도 다시 연 창에서 불러온다');
  app.requests[2].reply(list('신규', 2));
  await settle();
  const current = app.modal();
  app.requests[1].reply(list('신규', 9));
  await settle();
  assert.equal(app.state.counts['신규'], 2);
  assert.equal(app.modal(), current);
}

async function checkFilters() {
  const app = await setup();
  const activeSession = session('a');
  app.state.session = activeSession;
  app.leadInboxView();
  app.modal().filters.find(button => button.dataset.leadInboxFilter === '보류').onclick();
  app.modal().filters.find(button => button.dataset.leadInboxFilter === '전체').onclick();
  assert.deepEqual(app.requests.map(request => request.body.payload.status), ['신규', '보류', '전체']);
  app.requests[2].reply(list('보류', 3));
  await settle();
  const current = app.modal();
  app.requests[0].reply({ ok: false, error: 'session-expired' });
  app.requests[1].fail();
  await settle();
  assert.equal(app.state.session, activeSession);
  assert.equal(app.state.filter, '전체');
  assert.equal(app.state.counts['보류'], 3);
  assert.equal(app.modal(), current);
}

async function checkRefreshFailure() {
  const app = await setup();
  app.state.session = session('a');
  app.leadInboxView();
  app.requests[0].reply(list('신규', 3));
  await settle();
  const older = app.leadInboxRefresh();
  let finishBody;
  app.requests[1].replyWithBody(() => new Promise(resolve => { finishBody = resolve; }));
  await settle();
  const newer = app.leadInboxRefresh();
  app.requests[2].fail();
  assert.equal(await newer, false);
  const current = app.modal();
  assert.match(current.elements.get('leadInboxListStatus').textContent, /인터넷 연결/);
  finishBody(JSON.stringify(list('신규', 9)));
  assert.equal(await older, false);
  assert.equal(app.state.counts['신규'], 3);
  assert.equal(app.modal(), current);
}

async function checkRelogin(oldReply) {
  const app = await setup();
  app.leadInboxView();
  app.modal().elements.get('leadInboxCode').value = 'synthetic-admin';
  const older = app.leadInboxLoginSubmit();
  app.closeModal();
  app.leadInboxView();
  const input = app.modal().elements.get('leadInboxCode');
  input.value = 'synthetic-admin';
  const newer = app.leadInboxLoginSubmit();
  oldReply(app.requests[0]);
  assert.equal(await older, false);
  assert.equal(app.state.session, null);
  assert.equal(input.disabled, true, '옛 응답이 새 로그인 버튼의 잠금을 풀지 않는다');
  app.requests[1].reply(login(session('b')));
  assert.equal(await newer, true);
  app.requests[2].reply(list('신규', 2));
  await settle();
  assert.equal(app.state.session.token, session('b').token);
  assert.equal(app.state.counts['신규'], 2);
}

async function checkApprovalAfterSessionChange() {
  const app = await setup();
  app.state.session = session('a');
  const { via } = await app.leadInboxDraft({
    leadId: '00000000-0000-4000-8000-000000000001', status: '신규', message: '합성 문의',
  });
  const approval = app.leadInboxAfterRegister(via, '가상 현장', 'site');
  assert.equal(app.requests[0].body.action, 'leadDecide');
  const logout = app.leadInboxLogout();
  const newer = app.leadInboxLogin('synthetic-admin');
  app.requests[2].reply(login(session('b')));
  await newer;
  app.requests[0].reply({ ok: true });
  app.requests[1].reply({ ok: false, error: 'session-expired' });
  assert.equal(await approval, false);
  await logout;
  assert.deepEqual(app.toasts, []);
  assert.equal(app.state.session.token, session('b').token);
  assert.deepEqual(Object.keys(app.state.statusById), []);
  assert.equal(await app.leadInboxAfterRegister(via, '가상 현장', 'site'), false);
  assert.equal(app.requests.length, 3, '이전 세션에서 연 문의는 새 세션으로 승인 요청을 보내지 않는다');
}

async function main() {
  const responses = [
    { ok: true, leads: [], counts: { '신규': 4 } },
    { ok: false, error: 'session-expired' },
  ];
  for (const response of responses) {
    for (const changeServer of [false, true]) {
      await checkOldList(response, changeServer);
    }
  }
  const { state, leadInboxLogin, leadInboxLogout, requests } = await setup();
  const pending = leadInboxLogin('synthetic-admin');
  const rejected = assert.rejects(pending, error => error.stale === true);
  await leadInboxLogout();
  const obsolete = session('a');
  requests[0].reply(login(obsolete));
  await rejected;
  assert.equal(state.session, null);
  await checkReopen();
  await checkFilters();
  await checkRefreshFailure();
  await checkRelogin(request => request.reply(login(session('a'))));
  await checkRelogin(request => request.reply({ ok: false, error: 'invalid-credentials' }));
  await checkApprovalAfterSessionChange();
  console.log('11/11 PASS: 창 재열기·연속 필터·실패 뒤 늦은 답·재로그인·등록 뒤 승인 격리');
}

main().catch(error => { console.error(error); process.exitCode = 1; });
