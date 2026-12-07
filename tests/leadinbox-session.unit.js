'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const MUT = {
  'decision-no-seq': ['updatedAt<confirmed.updatedAt:seq<confirmed.seq', 'updatedAt<confirmed.updatedAt:false'],
  'decision-no-time': ['updatedAt<confirmed.updatedAt:seq<confirmed.seq', 'false:seq<confirmed.seq'],
  'list-no-time': ['lead.updatedAt&&confirmed.updatedAt?lead.updatedAt<confirmed.updatedAt:confirmed.listId>=listId', 'confirmed.listId>=listId'],
  'preview-redraw-same': ['if(box.dataset.leadInboxState!==status)webWorkPreviewOpen', 'if(true)webWorkPreviewOpen'],
  'preview-drop-as': ["if(select&&asProject){select.value=asProject;select.onchange();}", ''],
  'approval-hide-after-relogin': ["if(__leadInbox.url!==snap.url||(error?.stale&&error.confirmed))return false;", "if(__leadInbox.url!==snap.url||(error?.stale&&(error.confirmed||__leadInbox.session)))return false;"],
  'approval-hide-other-error': ["if(__leadInbox.url!==snap.url||(error?.stale&&error.confirmed))return false;", "if(__leadInbox.url!==snap.url||(error?.stale&&(error.confirmed||!error.serverExpired)))return false;"],
  'approval-ignore-confirmed': ['leadInboxStaleError(valid&&result.ok===true)', 'leadInboxStaleError()'],
  // v640 Neon 2회차 3·4
  'v640-retry-id-drop-on-error': ['if(reply.ok&&__leadInbox.req[key]===requestId)', 'if(__leadInbox.req[key]===requestId)'],
  'v640-register-lost-silent': ['if(__leadInbox.url===origin.url&&(LEAD_INBOX_NEXT', 'if(false&&(LEAD_INBOX_NEXT'],
  'v640-register-lost-any-url': ['if(__leadInbox.url===origin.url&&(LEAD_INBOX_NEXT', 'if((LEAD_INBOX_NEXT'],
  'v640-register-lost-any-status': ["(LEAD_INBOX_NEXT[leadInboxStatusOf(via)]||[]).includes('승인'))leadInboxApproveFailToast", 'true)leadInboxApproveFailToast'],
  'v640-register-lost-message': ['leadInboxApproveFailToast(!__leadInbox.session)', 'leadInboxApproveFailToast(false)'],
};
let html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const mutation = process.env.HJ_V637_MUTATION;
if (mutation) {
  assert.ok(MUT[mutation], 'unknown mutation ' + mutation);
  const [from, to] = MUT[mutation];
  assert.equal(html.split(from).length, 2, 'mutation anchor ' + mutation);
  html = html.replace(from, () => to);
}
const start = html.indexOf('/* ═══ 📬 홈페이지 문의 접수함 당겨오기');
const end = html.indexOf('/* ═══ /문의 접수함 당겨오기 ═══ */', start);
assert.ok(start >= 0 && end > start, '접수함 코드 구간');
const previewStart = html.indexOf('function webWorkPreviewOpen(');
const previewEnd = html.indexOf('function webWorkDupe(', previewStart);
const asStart = html.indexOf('function webWorkAsRecord(');
assert.ok(previewStart >= 0 && previewEnd > previewStart && asStart >= 0 && start > asStart);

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
  function openModal(title, body, buttons = []) {
    window.__modalOnClose = null;
    const elements = new Map();
    const filters = [...body.matchAll(/data-lead-inbox-filter="([^"]+)"/g)].map(([, filter]) => ({ dataset: { leadInboxFilter: filter } }));
    for (const [, id] of body.matchAll(/\bid="([^"]+)"/g)) {
      elements.set(id, { value: '', disabled: false, textContent: '', focus() {} });
    }
    const memo = body.match(/<textarea id="leadInboxMemo"[^>]*>([^<]*)<\/textarea>/);
    if (memo) elements.get('leadInboxMemo').value = memo[1];
    modal = {
      body, elements, filters, buttons,
      dataset: { leadInboxState: body.match(/data-lead-inbox-state="([^"]*)"/)?.[1] },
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
    __webWorkRegistering: false, __webWorkDraft: null, __modalCloseLocked: false, __idbSaveTimer: null,
    state: { projects: [{ name: '가상 현장 A' }], asLog: [] },
    openModal, closeModal, webWorkCenterOpen: closeModal,
    webWorkDraftFromText: async (text, via) => ({ id: via.leadId, text, via, fields: {}, service: text.startsWith('합성 AS') ? 'as' : 'interior' }),
    webWorkServiceCardsHtml: () => '', webWorkPreviewRows: () => '', webWorkAsCandidates: () => [],
    webWorkAsText: draft => draft.text, localDate: () => '2026-12-05', uid: () => 'as-1',
    webWorkMarkDirtyAfterPersist() {}, guardedPersistCurrentState: async () => true, hjSnapshot: async () => true,
    webWorkNote: () => ({}), render() {}, asManage() {}, clearTimeout,
    escapeHtml: String, escapeAttr: String, toast: message => toasts.push(message),
    setTimeout: () => {}, idbGet: async key => key === 'lead_inbox_url' ? inboxUrl('A') : undefined,
    document: {
      querySelector: selector => {
        const target = selector.match(/\[(data-lead-inbox-(?:row|open))="([^"]+)"\]/);
        if (target) {
          const [, attr, id] = target;
          if (!modal?.body.includes(`${attr}="${id}"`)) return null;
          if (attr === 'data-lead-inbox-open') return { dataset: { leadInboxOpen: id } };
          const article = new RegExp(`<article ${attr}="${id}"[\\s\\S]*?</article>`);
          return { set outerHTML(html) { modal.body = modal.body.replace(article, html); } };
        }
        const attr = selector.match(/\[(data-lead-inbox-[\w-]+)\]/);
        return attr && modal && modal.body.includes(attr[1]) ? modal : null;
      },
      getElementById: id => modal?.elements.get(id) || null,
      querySelectorAll: () => [],
    },
    fetch: (url, options) => new Promise((resolve, reject) => requests.push({
      url,
      body: JSON.parse(options.body),
      reply: value => resolve({ ok: true, text: async () => JSON.stringify(value) }),
      replyWithBody: text => resolve({ ok: true, text }),
      fail: () => reject(new TypeError('synthetic network error')),
      timeout: () => reject(Object.assign(new Error('synthetic timeout'), { name: 'AbortError' })),
    })),
  });
  const api = vm.runInContext(
    html.slice(previewStart, previewEnd) + html.slice(asStart, end) + '\n' + [
      'let duplicateDraft;',
      'function webWorkDupe(id) { return duplicateDraft?.id===id; }',
      'function openPreview(draft, duplicate) {',
      '  __webWorkDraft=draft;',
      '  duplicateDraft=duplicate?draft:null;',
      '  webWorkPreviewOpen(draft);',
      '}',
      '({ state: __leadInbox, getDraft: () => __webWorkDraft, leadInboxView, leadInboxFetchList, leadInboxRefresh, leadInboxLogin, leadInboxLogout, leadInboxLoginSubmit,',
      '   leadInboxDraft, leadInboxAfterRegister, leadInboxDecideClick, leadInboxOpenLead, leadInboxStatusOf, leadInboxUseUrl, data: state, webWorkPreviewOpen: openPreview });',
    ].join('\n'),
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
const list = (key, count, leads = []) => ({ ok: true, leads, counts: { [key]: count } });
const login = token => ({ ok: true, sessionToken: token.token, expiresAt: token.expiresAt });
const expired = { ok: false, error: 'session-expired' };
const syntheticLead = { leadId: '00000000-0000-4000-8000-000000000001', status: '신규', message: '합성 문의' };
const otherLead = { ...syntheticLead, leadId: '00000000-0000-4000-8000-000000000002' };
const asLead = { ...syntheticLead, message: '합성 AS 문의' };
const stamped = (status, seconds) => ({ ...syntheticLead, status, updatedAt: new Date(Date.UTC(2026, 11, 5, 0, 0, seconds)).toISOString() });

async function startPreview(initial = syntheticLead) {
  const app = await setup();
  app.state.session = session('a');
  const draft = await app.leadInboxDraft(initial);
  app.webWorkPreviewOpen(draft);
  return { app, draft };
}

function enterMemo(app, text) {
  const field = app.modal().elements.get('leadInboxMemo');
  field.value = text;
  field.oninput();
}

const canRegister = app => app.modal().buttons.some(button => button.label === '현장으로 등록');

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
  const { via } = await app.leadInboxDraft(syntheticLead);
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
  assert.deepEqual(Object.keys(app.state.req), [], '옛 세션에 도착한 판정 응답도 요청 ID를 비운다');
  const again = app.leadInboxAfterRegister(via, '가상 현장', 'site');
  assert.equal(app.requests.length, 3, '이전 세션에서 연 문의는 새 세션으로 승인 요청을 보내지 않는다');
  assert.equal(await again, false);
}

// 독립 검토 3. 서버가 기록한 뒤 미리보기를 닫아도 다음 판정은 새 ID를 쓴다.
async function checkDecideAfterClose(first, opposite, initial) {
  const { app, draft } = await startPreview({ ...syntheticLead, status: initial });
  const recorded = new Map();
  let status = initial, memo = '';
  function reply(request) {
    const { requestId, decision, memo: sentMemo } = request.body.payload;
    const duplicate = recorded.has(requestId);
    if (!duplicate) {
      recorded.set(requestId, decision);
      status = decision;
      memo = sentMemo;
    }
    request.reply({ ok: true, lead: { status }, duplicate });
  }
  enterMemo(app, '가상 사유 A');
  const pending = app.leadInboxDecideClick(draft, first);
  const firstRequest = app.requests[0];
  app.closeModal();
  reply(firstRequest);
  assert.equal(await pending, false);
  assert.equal(status, first);
  assert.deepEqual(Object.keys(app.state.req), []);
  assert.deepEqual(app.toasts, [], '닫은 미리보기의 판정 완료 안내는 표시하지 않는다');

  const secondDraft = await app.leadInboxDraft({ ...syntheticLead, status });
  app.webWorkPreviewOpen(secondDraft);
  assert.equal(app.modal().elements.get('leadInboxMemo').value, '', 'A3 3: 확인된 판정의 메모는 창을 닫아도 비운다');
  if (opposite === '거절') {
    const withoutReason = app.leadInboxDecideClick(secondDraft, '거절');
    assert.equal(app.requests.length, 1);
    assert.equal(await withoutReason, false);
    assert.match(app.modal().elements.get('leadInboxDecideStatus').textContent, /사유 메모가 꼭 필요/);
  }
  enterMemo(app, '가상 사유 전환');
  const next = app.leadInboxDecideClick(secondDraft, opposite);
  reply(app.requests[1]);
  assert.equal(await next, true);
  assert.equal(status, opposite);
  if (opposite === '거절') {
    assert.equal(app.requests.at(-1).body.action, 'leadList');
    app.requests.at(-1).reply(list('신규', 0));
    await settle();
  }

  const thirdDraft = await app.leadInboxDraft({ ...syntheticLead, status });
  app.webWorkPreviewOpen(thirdDraft);
  enterMemo(app, '가상 사유 B');
  const retry = app.leadInboxDecideClick(thirdDraft, first);
  const thirdRequest = app.requests.at(-1);
  assert.equal(thirdRequest.body.action, 'leadDecide');
  assert.notEqual(thirdRequest.body.payload.requestId, firstRequest.body.payload.requestId);
  reply(thirdRequest);
  assert.equal(await retry, true);
  assert.equal(status, first);
  assert.equal(memo, '가상 사유 B');
}

async function checkDuplicateMismatch() {
  const { app, draft } = await startPreview();
  enterMemo(app, '다시 확인할 가상 메모');
  const lost = app.leadInboxDecideClick(draft, '보류');
  app.requests[0].fail();
  assert.equal(await lost, false);
  const retry = app.leadInboxDecideClick(draft, '보류');
  assert.equal(app.requests[1].body.payload.requestId, app.requests[0].body.payload.requestId, '응답을 잃으면 같은 ID로 재시도');
  app.requests[1].reply({ ok: true, duplicate: true, lead: { status: '거절' } });
  assert.equal(await retry, false);
  assert.equal(app.leadInboxStatusOf(draft.via), '거절');
  assert.deepEqual(Object.keys(app.state.req), []);
  assert.deepEqual(app.toasts, []);
  assert.match(app.modal().elements.get('leadInboxDecideStatus').textContent, /목록을 새로고침/);
  assert.equal(app.state.memo[draft.via.leadId], '다시 확인할 가상 메모');
}

// 독립 검토 4·8. 현장 등록 중 다시 연 목록이 승인 전의 행을 읽은 두 응답 순서.
async function checkApprovalAcrossList(approvalFirst) {
  const { app, draft } = await startPreview();
  app.closeModal();
  const approval = app.leadInboxAfterRegister(draft.via, '가상 현장', 'site');
  assert.equal(app.requests[0].body.action, 'leadDecide');
  app.leadInboxView();
  assert.equal(app.requests[1].body.action, 'leadList');
  const replyApproval = () => app.requests[0].reply({ ok: true, lead: { status: '승인' } });
  const replyList = () => app.requests[1].reply(list('신규', 1, [syntheticLead]));
  if (approvalFirst) {
    replyApproval();
    assert.equal(await approval, true);
    replyList();
    await settle();
  } else {
    replyList();
    await settle();
    assert.equal(app.state.leads[0].status, '신규');
    replyApproval();
    assert.equal(await approval, true);
  }
  assert.equal(app.state.leads[0].status, '승인');
  assert.equal(app.leadInboxStatusOf(draft.via), '승인');
  assert.match(app.toasts[0], /접수함에도 '승인'으로 표시/);
  const reopened = await app.leadInboxDraft(app.state.leads[0]);
  app.webWorkPreviewOpen(reopened, true);
  assert.match(app.modal().body, /data-lead-inbox-state="승인"/);
  assert.doesNotMatch(app.modal().body, /data-lead-inbox-decide="승인"/);
}

// A3 2. 판정 쓰기 전에 읽은 목록이 보류·거절보다 앞뒤로 도착한다.
async function checkDecisionAcrossList(decision, decisionFirst, reopenPreview = false) {
  const { app, draft } = await startPreview();
  enterMemo(app, '보낸 가상 사유');
  const pending = app.leadInboxDecideClick(draft, decision);
  app.closeModal();
  app.state.filter = '전체';
  app.leadInboxView();
  assert.deepEqual(app.requests.map(request => request.body.action), ['leadDecide', 'leadList']);
  if (!decisionFirst) {
    app.requests[1].reply(list('신규', 2, [syntheticLead, otherLead]));
    await settle();
    if (reopenPreview) {
      assert.equal(await app.leadInboxOpenLead(draft.via.leadId), true);
      assert.equal(canRegister(app), true);
      enterMemo(app, '다시 연 뒤 입력한 가상 메모');
    }
  }
  app.requests[0].reply({ ok: true, lead: { status: decision } });
  assert.equal(await pending, false);
  if (decisionFirst) {
    app.requests[1].reply(list('신규', 2, [syntheticLead, otherLead]));
    await settle();
  }
  assert.equal(app.state.leads[0].status, decision, 'A3 2: 판정 전 목록으로 되돌리지 않는다');
  assert.equal(app.state.leads[1].status, '신규', '다른 문의에는 그 판정을 적용하지 않는다');
  if (!reopenPreview) {
    assert.ok(app.modal().body.includes(`data-lead-inbox-row="${draft.via.leadId}" data-lead-inbox-row-status="${decision}"`));
    assert.equal(await app.leadInboxOpenLead(draft.via.leadId), true);
  }
  assert.match(app.modal().body, new RegExp(`data-lead-inbox-state="${decision}"`));
  assert.doesNotMatch(app.modal().body, new RegExp(`data-lead-inbox-decide="${decision}"`));
  assert.equal(canRegister(app), decision !== '거절');
  if (reopenPreview) assert.equal(app.modal().elements.get('leadInboxMemo').value, '다시 연 뒤 입력한 가상 메모');

  app.closeModal();
  app.leadInboxView();
  const laterStatus = decision === '거절' ? '보류' : '거절';
  app.requests[2].reply(list(laterStatus, 1, [{ ...syntheticLead, status: laterStatus }, otherLead]));
  await settle();
  assert.equal(app.state.leads[0].status, laterStatus, '판정 응답 뒤에 보낸 목록은 서버의 새 상태를 받는다');
}

async function checkLateHold(listFirst) {
  const { app, draft } = await startPreview();
  const hold = app.leadInboxDecideClick(draft, '보류');
  app.closeModal();
  app.state.filter = '전체';
  app.leadInboxView();
  const held = { ...syntheticLead, status: '보류' }, rejected = { ...syntheticLead, status: '거절' };
  app.requests[1].reply(list('보류', 1, [held]));
  await settle();
  assert.equal(await app.leadInboxOpenLead(draft.via.leadId), true);
  enterMemo(app, '가상 거절 사유');
  const reject = app.leadInboxDecideClick(app.getDraft(), '거절');
  app.requests[2].reply({ ok: true, lead: rejected });
  assert.equal(await reject, true);
  assert.equal(app.requests[3].body.action, 'leadList');
  if (listFirst) {
    app.requests[3].reply(list('거절', 1, [rejected]));
    await settle();
  }
  app.requests[0].reply({ ok: true, lead: held });
  assert.equal(await hold, false);
  assert.equal(app.leadInboxStatusOf(draft.via), '거절', '앞서 보낸 보류 답이 거절을 덮지 않는다');
  if (!listFirst) {
    app.requests[3].reply(list('거절', 1, [rejected]));
    await settle();
  }
  assert.equal(app.state.leads[0].status, '거절');
  assert.match(app.modal().body, /data-lead-inbox-row-status="거절"/);
  assert.equal(await app.leadInboxOpenLead(draft.via.leadId), true);
  assert.match(app.modal().body, /data-lead-inbox-state="거절"/);
  assert.equal(canRegister(app), false);
}

async function checkNewerServerList() {
  const { app, draft } = await startPreview(stamped('신규', 1));
  const hold = app.leadInboxDecideClick(draft, '보류');
  app.closeModal();
  app.state.filter = '전체';
  app.leadInboxView();
  app.requests[1].reply(list('거절', 1, [stamped('거절', 3)]));
  await settle();
  assert.equal(await app.leadInboxOpenLead(draft.via.leadId), true);
  app.requests[0].reply({ ok: true, lead: stamped('보류', 2) });
  assert.equal(await hold, false);
  assert.equal(app.state.leads[0].status, '거절', '다른 기기의 더 최신 판정을 늦은 응답으로 되돌리지 않는다');
  assert.match(app.modal().body, /data-lead-inbox-state="거절"/);
  assert.equal(canRegister(app), false);
}

async function checkStaleServerList() {
  const { app, draft } = await startPreview(stamped('신규', 1));
  const hold = app.leadInboxDecideClick(draft, '보류');
  app.closeModal();
  app.requests[0].reply({ ok: true, lead: stamped('보류', 3) });
  assert.equal(await hold, false);
  app.state.filter = '전체';
  app.leadInboxView();
  app.requests[1].reply(list('거절', 1, [stamped('거절', 2)]));
  await settle();
  assert.equal(app.state.leads[0].status, '보류', '목록을 나중에 요청해도 행의 서버 시각이 더 오래되면 판정 응답을 지킨다');
}

async function checkAsPickAfterLateDecision(status) {
  const { app, draft } = await startPreview(asLead);
  enterMemo(app, '판정에 보낸 가상 메모');
  const hold = app.leadInboxDecideClick(draft, '보류');
  app.closeModal();
  app.state.filter = '전체';
  app.leadInboxView();
  app.requests[1].reply(list(status, 1, [{ ...asLead, status }]));
  await settle();
  assert.equal(await app.leadInboxOpenLead(draft.via.leadId), true);
  const preview = app.modal();
  const select = preview.elements.get('webWorkAsProject');
  select.value = '가상 현장 A';
  select.onchange();
  app.requests[0].reply({ ok: true, lead: { status: '보류' } });
  assert.equal(await hold, false);
  const current = app.modal();
  assert.match(current.body, /data-lead-inbox-state="보류"/);
  assert.equal(current === preview, status === '보류', '상태가 같으면 미리보기 DOM을 그대로 둔다');
  assert.equal(current.elements.get('webWorkAsProject').value, '가상 현장 A');
  assert.match(current.elements.get('webWorkAsInfo').textContent, /보증 정보/);
  assert.equal(current.elements.get('leadInboxMemo').value, '', '상태가 같아도 보낸 메모는 비운다');
  const register = current.buttons.find(button => button.label.includes('AS 관리에 접수'));
  assert.ok(register);
  register.fn();
  await settle();
  assert.equal(app.data.asLog.length, 1);
  assert.equal(app.data.asLog[0].project, '가상 현장 A');
  assert.equal(app.requests[2].body.payload.decision, '승인');
  app.requests[2].reply({ ok: true, lead: { status: '승인' } });
  await settle();
}

// A3 1·4. 먼저 온 답이 세션을 비워도 등록 뒤 승인 실패 안내가 표시된다.
async function checkExpiryWhileLoading(approvalFirst, approvalReply = expired) {
  const { app, draft } = await startPreview();
  enterMemo(app, '등록 뒤에도 남길 가상 메모');
  const approval = app.leadInboxAfterRegister(draft.via, '가상 현장', 'site');
  app.closeModal();
  app.leadInboxView();
  assert.match(app.modal().body, /data-lead-inbox-list="loading"/);
  const [first, second] = approvalFirst ? [0, 1] : [1, 0];
  const replies = [approvalReply, expired];
  app.requests[first].reply(replies[first]);
  await settle();
  app.requests[second].reply(replies[second]);
  assert.equal(await approval, false);
  await settle();
  assert.equal(app.state.session, null);
  if (approvalReply.ok) {
    assert.deepEqual(app.toasts, [], '서버에서 확인한 승인은 목록이 만료돼도 실패로 알리지 않는다');
  } else {
    assert.equal(app.state.memo[draft.via.leadId], '등록 뒤에도 남길 가상 메모');
    assert.equal(app.toasts.length, 1, 'A3 1·4: 승인 실패 안내를 한 번 표시한다');
    assert.match(app.toasts[0], /로그인이 만료돼 '승인' 표시를 못 했어요.*다시 로그인.*\[✅ 접수함에 승인 표시\]/);
  }
  assert.match(app.modal().body, /data-lead-inbox-login/);
  assert.match(app.modal().body, /접수함 로그인이 만료됐어요/);
  assert.equal(app.requests.length, 2, '새로고침을 눌러 다시 요청할 필요가 없다');
}

async function checkLateApprovalFailure(kind) {
  const { app, draft } = await startPreview();
  enterMemo(app, '등록 뒤에도 남길 가상 메모');
  const approval = app.leadInboxAfterRegister(draft.via, '가상 현장', 'site');
  app.closeModal();
  app.leadInboxView();
  app.requests[1].reply(expired);
  await settle();
  assert.match(app.modal().body, /data-lead-inbox-login/);
  const relogin = kind === 'relogin';
  if (relogin) {
    app.modal().elements.get('leadInboxCode').value = 'synthetic-admin';
    const pending = app.leadInboxLoginSubmit();
    app.requests[2].reply(login(session('b')));
    assert.equal(await pending, true);
    app.requests[3].reply(list('신규', 1, [syntheticLead]));
    await settle();
  } else if (kind === 'different-url') {
    app.leadInboxUseUrl(inboxUrl('B'));
  }
  const request = app.requests[0], current = app.modal();
  if (relogin) request.reply(expired);
  else if (kind === 'timeout') request.timeout();
  else if (kind === 'server-error') request.reply({ ok: false, error: 'server-error' });
  else request.fail();
  assert.equal(await approval, false);
  assert.equal(app.modal(), current);
  if (kind === 'different-url') {
    assert.deepEqual(app.toasts, []);
    return;
  }
  assert.equal(app.state.session?.token, relogin ? session('b').token : undefined);
  assert.equal(app.state.memo[draft.via.leadId], '등록 뒤에도 남길 가상 메모');
  assert.equal(app.toasts.length, 1, '등록 뒤 승인 실패를 한 번 알린다');
  const expected = relogin ? /로그인이 만료돼 '승인' 표시를 못 했어요/ : /접수함 '승인' 표시를 못 했어요/;
  assert.match(app.toasts[0], expected);
}

// A3 6. 다른 문의의 등록 뒤 승인이 먼저 만료된 경우에도 열린 판정 창은 로그인으로 간다.
async function checkDecisionExpiryAfterApproval() {
  const { app, draft } = await startPreview(otherLead);
  const approval = app.leadInboxAfterRegister(draft.via, '가상 현장', 'site');
  app.closeModal();
  app.leadInboxView();
  app.requests[1].reply(list('신규', 1, [syntheticLead]));
  await settle();
  assert.equal(await app.leadInboxOpenLead(syntheticLead.leadId), true);
  enterMemo(app, '다른 문의에 남길 가상 메모');
  const pending = app.leadInboxDecideClick(app.getDraft(), '보류');
  assert.deepEqual(app.requests.map(request => request.body.action), ['leadDecide', 'leadList', 'leadDecide']);
  app.requests[0].reply(expired);
  assert.equal(await approval, false);
  assert.match(app.modal().body, /data-lead-inbox-box/);
  app.requests[2].reply(expired);
  assert.equal(await pending, false);
  assert.match(app.modal().body, /data-lead-inbox-login/, 'A3 6: 만료 안내를 stale 반환보다 먼저 처리한다');
  assert.equal(app.state.memo[syntheticLead.leadId], '다른 문의에 남길 가상 메모');
}

// 독립 검토 6. 보류에 실패해도 재로그인 후 같은 문의의 메모를 이어 쓴다.
async function checkMemoAfterExpiry() {
  const { app, draft } = await startPreview();
  enterMemo(app, '가상 고객 통화 후 결정');
  const pending = app.leadInboxDecideClick(draft, '보류');
  app.requests[0].reply(expired);
  assert.equal(await pending, false);
  assert.match(app.modal().body, /data-lead-inbox-login/);
  app.modal().elements.get('leadInboxCode').value = 'synthetic-admin';
  const relogin = app.leadInboxLoginSubmit();
  app.requests[1].reply(login(session('b')));
  assert.equal(await relogin, true);
  app.requests[2].reply(list('신규', 1, [syntheticLead]));
  await settle();
  assert.equal(await app.leadInboxOpenLead(draft.via.leadId), true);
  assert.equal(app.modal().elements.get('leadInboxMemo').value, '가상 고객 통화 후 결정');
  app.leadInboxUseUrl(inboxUrl('A'));
  assert.equal(app.state.memo[draft.via.leadId], '가상 고객 통화 후 결정');
  app.leadInboxUseUrl(inboxUrl('B'));
  assert.deepEqual(Object.keys(app.state.memo), [], '다른 접수함 주소에는 메모를 넘기지 않는다');
}

// v640 Neon 2회차 3. 응답을 잃은 판정을 다시 보냈다가 만료로 끝나도 같은 요청 ID 를 남긴다 —
// 서버는 성공한 판정만 ID 를 적으므로, 다시 로그인해 보내면 이미 들어간 판정을 중복으로 알아본다('바꿀 수 없는 상태' 오류 대신).
async function checkRetryIdAfterExpiry() {
  const { app, draft } = await startPreview();
  enterMemo(app, '가상 보류 사유');
  const lost = app.leadInboxDecideClick(draft, '보류');
  const firstId = app.requests[0].body.payload.requestId;
  app.requests[0].fail();
  assert.equal(await lost, false);
  const expiredRetry = app.leadInboxDecideClick(draft, '보류');
  assert.equal(app.requests[1].body.payload.requestId, firstId);
  app.requests[1].reply(expired);
  assert.equal(await expiredRetry, false);
  assert.equal(app.state.req[draft.via.leadId + '|보류'], firstId, '만료 답은 요청 ID 를 지우지 않는다');
  assert.match(app.modal().body, /data-lead-inbox-login/);
  app.modal().elements.get('leadInboxCode').value = 'synthetic-admin';
  const relogin = app.leadInboxLoginSubmit();
  app.requests[2].reply(login(session('b')));
  assert.equal(await relogin, true);
  app.requests[3].reply(list('신규', 1, [syntheticLead]));
  await settle();
  assert.equal(await app.leadInboxOpenLead(draft.via.leadId), true);
  const again = app.leadInboxDecideClick(app.getDraft(), '보류');
  const last = app.requests.at(-1);
  assert.equal(last.body.action, 'leadDecide');
  assert.equal(last.body.payload.requestId, firstId, '다시 로그인한 뒤에도 같은 ID 로 보낸다');
  last.reply({ ok: true, duplicate: true, lead: { status: '보류' } });
  assert.equal(await again, true);
  assert.equal(app.leadInboxStatusOf(draft.via), '보류');
  assert.deepEqual(Object.keys(app.state.req), [], '성공한 답은 ID 를 비운다');
}

// v640 Neon 2회차 4. 미리보기를 연 로그인이 풀린 뒤 등록하면 새 로그인으로 승인하지는 않되, 같은 접수함이면 한 번 알린다.
async function checkRegisterAfterSessionLost(kind) {
  const { app, draft } = await startPreview(kind === 'approved' ? { ...syntheticLead, status: '승인' } : syntheticLead);
  app.closeModal();
  app.leadInboxView();
  app.requests[0].reply(expired);
  await settle();
  assert.equal(app.state.session, null);
  if (kind === 'relogin') {
    app.modal().elements.get('leadInboxCode').value = 'synthetic-admin';
    const pending = app.leadInboxLoginSubmit();
    app.requests[1].reply(login(session('b')));
    assert.equal(await pending, true);
    app.requests[2].reply(list('신규', 1, [syntheticLead]));
    await settle();
  } else if (kind === 'different-url') {
    app.leadInboxUseUrl(inboxUrl('B'));
  }
  const sent = app.requests.length;
  assert.equal(await app.leadInboxAfterRegister(draft.via, '가상 현장', 'site'), false);
  assert.equal(app.requests.length, sent, '미리보기를 연 로그인이 아니면 승인 요청을 보내지 않는다');
  if (kind === 'different-url' || kind === 'approved') {
    assert.deepEqual(app.toasts, [], kind);
    return;
  }
  assert.equal(app.toasts.length, 1, kind + ': 승인 못 한 것을 한 번 알린다');
  assert.match(app.toasts[0], kind === 'relogin' ? /등록은 됐지만 접수함 '승인' 표시를 못 했어요/ : /로그인이 만료돼 '승인' 표시를 못 했어요/);
}

let finished = false;
process.on('exit', code => {
  if (!finished && code === 0) {
    console.error('접수함 시험이 끝까지 실행되지 않았습니다.');
    process.exitCode = 1;
  }
});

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
  await checkDecideAfterClose('보류', '거절', '신규');
  await checkDecideAfterClose('거절', '보류', '보류');
  await checkDuplicateMismatch();
  await checkApprovalAcrossList(false);
  await checkApprovalAcrossList(true);
  for (const decision of ['보류', '거절']) {
    await checkDecisionAcrossList(decision, false);
    await checkDecisionAcrossList(decision, true);
  }
  await checkDecisionAcrossList('거절', false, true);
  await checkLateHold(false);
  await checkLateHold(true);
  await checkNewerServerList();
  await checkStaleServerList();
  await checkAsPickAfterLateDecision('신규');
  await checkAsPickAfterLateDecision('보류');
  await checkExpiryWhileLoading(true);
  await checkExpiryWhileLoading(false);
  await checkExpiryWhileLoading(false, { ok: true, lead: { status: '승인' } });
  for (const kind of ['relogin', 'network', 'server-error', 'timeout', 'different-url']) await checkLateApprovalFailure(kind);
  await checkDecisionExpiryAfterApproval();
  await checkMemoAfterExpiry();
  await checkRetryIdAfterExpiry();
  for (const kind of ['expired', 'relogin', 'different-url', 'approved']) await checkRegisterAfterSessionLost(kind);
  finished = true;
  console.log('42/42 PASS: 접수함 창·세션 격리, 판정과 목록 순서, A/S 현장 선택, 등록 뒤 승인 실패, v640 만료 뒤 같은 ID·로그인 풀린 등록 안내');
}

main().catch(error => { console.error(error); process.exitCode = 1; });
