# 코덱스 인수인계서 — hyeonjang (현장 앱)

> 이 저장소에서 작업하는 모든 AI 에이전트(Codex·Claude)가 시작 전에 읽는 문서.
> 2026-09-07 기준. 낡은 내용을 발견하면 **이 문서부터 고쳐라.**

## 2026-12-27 v653 `hyeonjang-v653-openlink` — 🔗 주소로 그 현장 바로 열기 (`#open=<현장 이름>`)

대표 12/27 "너가 1시간동안 개발해줘". Jin '공사 진행'에서 챙길 곳을 보고도 현장웹에서 그 현장을 다시 찾아야 했다.
- `#open=<encodeURIComponent(현장 이름)>` 으로 열면 그 현장 화면(`state.activeProject`, 탭 `project`)으로 간다. **보기만 한다** — 자료·저장·서버에 쓰지 않는다.
- 이름은 # 뒤에만 있어 서버로 가지 않고, 읽자마자 `history.replaceState` 로 주소에서 지운다. 이름이 똑같을 때만 연다(비슷한 이름으로 대신 가지 않는다).
- `hjOpenLinkBoot`: 기기 자료 복원(`__hjRestoreDone`) 뒤에 찾고, 없으면 서버 자료 확인(`__hjRelayFreshDone`, 최대 12초) 뒤 한 번 더. 쓰는 중(입력칸·견적 편집)이거나 그 사이 다른 화면을 눌렀으면 옮기지 않는다. 이미 열린 탭에서 주소만 바뀌면 떠 있던 창은 '뒤로'처럼 닫힌다(예전부터) — Jin 은 늘 새 탭으로 연다.
- `HJ_BOOT_LINK_RE` 에 `open` 을 더해, 이 주소로 들어온 첫 화면에는 하루 창도 첫 안내도 띄우지 않는다. 설치 앱의 한눈 보기도 건너뛴다(그 현장을 덮는다).
- 검사 `tests/openlink-v653.unit.js` 5/5(변이 early·force·keep 검출) · `tests/openlink-v653.e2e.js` 4건.

## 2026-12-26 v652 `hyeonjang-v652-shotday` — 📷 복사해 넣은 사진은 파일 이름의 날로 (내역서에 아직 없는 작업)

Jin 의 새 규칙(현장웹 v566 과 같은 규칙)을 PC 작업이 진짜 자료와 견주다 찾았다: 촬영 정보가 없는 사진의 `when` 은 파일 시각이라, 나중에 복사해 넣으면 복사한 날이 된다.
이미 청구한 일이 '내역서에 아직 없는 작업'으로 다시 나오고, 새 일의 첫날도 틀렸다.
- `hjShotDay(f)`: 파일 이름에 적힌 날(`20261022_172158` · `KakaoTalk_20261029_…`)이 `when` 보다 이르면 그날, 아니면 예전처럼 `hjKDayFast`. `when` 은 바꾸지 않는다(읽을 때만).
- 쓰는 곳 둘: `hjUnbilledPlan`(🧾 내역서에 아직 없는 작업 · 🩺 건강 줄) · `hjStmtPhotoIndex`(내역서 줄 📷 n장). 사진 탭·갤러리·보고서·ZIP 보관의 날짜는 안 건드렸다.
- 한계: 이름에 날이 없는 복사본(`IMG_0412.jpg`)은 여전히 복사한 날이다. 카톡에서 받은 사진 이름의 날은 받은 날이다.
- 검사 `tests/shotday-v652.unit.js` 3/3 · 기준 v651(`HJ_V652_BASELINE=65d9bc9`)은 ② 에서 실패(청구한 일이 다시 나옴 재현) · 변이 2개 검출. 진짜 자료로는 아직 못 해 봤다.

## 2026-12-25 v651 `hyeonjang-v651-keepdata` — 🗂 [정리(이동)]·되돌리기·[다시 스캔]이 자료를 잃지 않게

대표 12/25 "협업을 위에 너가 개발해서 전해줘"(고도화 1단계 '잃지 않기'). PC 작업이 찾아 둔 두 곳을 고쳤다.
- **현장마다 있는 [정리(이동)]**(`previewMove`·`doMove`): 배정된 파일을 모두 옮기느라 이미 `_정리완료/현장/…` 안에 있는 파일도 제자리에 다시 쓴 뒤 `deleteOriginal` 이 그 파일을 지웠다
  (한 현장을 두 번 정리하면 정리본이 사라짐). 같은 이름의 다른 파일은 덮어썼다. 이제 `hjOrganizedIn` 이 그 현장 정리 폴더 안의 것은 그대로 두고(공정 폴더 포함 · 다른 현장 폴더의 것은 예전처럼 옮김),
  `hjMoveCopy` 가 빈 이름(`hjFreeName` — `이름_2`)으로 쓰고 크기를 본 뒤에만 원본을 지운다. 한 개가 안 되면 그 파일만 제자리에 두고 나머지를 잇는다. 옮긴 자리는 저장한다(markDirty).
- **[되돌리기]**: 원래 자리에 그새 생긴 같은 이름의 파일을 덮지 않는다. 못 되돌린 것만 `state.lastMove` 에 남아 다시 누를 수 있다. 전체 정리(`doMoveAll`)가 바꾼 이름도 처음 이름으로 돌아온다.
- **[다시 스캔]·폴더 연결**(`loadProject`): 폴더 저장본이 더 이르면 앱을 열 때 적용한 자료(`__lastData`)를 다시 적용해, 연 뒤에 넣은 새 현장·받은 돈이 사라졌다 → 폴더를 읽기 직전의 지금 자료(`mine`)를 적용한다
  (저장 시각은 적용했던 것 그대로 — 서버와의 새것 판단은 안 바뀐다). 폴더 저장본이 이 탭이 읽거나 쓴 바로 그것이면(`hjFolderOurs` · `__hjFolderAt`) 묻지 않고 지금 자료를 지킨다.
- **돈만 다른 저장본**: `hjDataSig` 가 받은 돈·수금 이력·지출(`hjDataMoney`)도 견준다. 예전에는 '같은 자료'로 보아 말없이 덮었다. 창의 두 줄에 '받은 돈'을 보여 준다.
- `gdLoad` 의 '이 기기 자료가 더 최신' 갈래도 `__lastData` 를 다시 적용하지 않는다.
- 한계: 폴더를 **읽는 동안**(스캔 중) 넣은 내용은 예전처럼 읽기 직전 자료로 돌아간다. 일정·메모만 다르고 다른 곳에서 바뀐 저장본은 예전처럼 '같은 자료'다. 전체 정리·사진 한 장 이동·공정 지정의 이름 짓기는 안 건드렸다.
- 검사 `tests/keepdata-v651.unit.js` 7/7(앱 함수 그대로 · 메모리 폴더) · 기준 v650(`HJ_V651_BASELINE=df9c9c7`)은 ① 에서 실패(정리본이 지워짐 재현) · 변이 7개 모두 검출.
  `tests/keepdata-v651.e2e.js` 는 진짜 `scanDir`·`applyData`·단추로 같은 것을 본다(개발한 곳에 브라우저가 없어 PR 검사에서 처음 돈다). 실제 엣지·크롬 폴더로는 못 해 봤다.

## 2026-12-23 v650 `hyeonjang-v650-stmtpay` — 🤖 요청함 '내역서 수금'(stmt_pay) · 카톡봇 '수금완료'

대표 12/23 "수금완료 누수나라 12/10 입금 12/22" → 카톡봇 v1.9.68 결재에서 '승인 N' → 현장웹이 요청함을 읽으면 📑 작업내역서 장부 [💰 입금]처럼 한 장의 입금을 기록한다.
현장별 수금 도구로는 장부에 그 내역서로 받은 돈이 안 잡힌다. 폴더·엑셀 원본 없이 폰에서도 된다.
- `hjStmtPayToolPlan` 한 곳에서 미리보기·카톡 승인 고르기·보류 까닭·쓰기 직전에 확인. `hjStmtLedger` 의 src 가 글자 그대로 같은 한 장만 찾는다.
  입금일 d 는 실제 날짜(YYYY-MM-DD · 오늘까지). amt 를 빼면 남은 돈 전액, 주면 0보다 크고 장부 잔액 이하인 금액만. 현장 미지정 입금이 있으면 현장별 잔액 합이 장부 잔액보다 클 수 있다.
  결제 방법 method 는 현금·계좌이체·카드·기타. label 은 표시용(120자까지), 미리보기·결과에는 장부 이름(`hjBankStmtLabel`)을 쓴다.
- 이미 다 받았으면(same) 다시 적지 않고 처리로만. 그 밖에는 요청 때 본 남은 돈 left 가 있으면 원 단위로 견준다. 다르면(changed) 두 금액을 알려 주고 보류한다.
  `hjStmtPayCheck`·`hjStmtPayPlan` 으로 미래 날짜·지워진 현장까지 확인하고 ok 일 때만 `hjStmtPayTool` → `hjStmtPayApply`(남은 돈 비율로 나눠 현장마다 `hjPayRecordAdd` · payLog.stmt 와 같은 묶음 stmtPay · markDirty).
  카톡 승인은 ok·same 만 고른다. 못 찾음(miss)은 reload, 잔액 변경·잘못된 값은 none 으로 `aiOps.claudeHeld` 에 까닭을 남긴다. 같은 묶음의 앞 입금으로 잔액이 달라져도 hold. 같은 id 의 일부 입금도 한 번만.
- AI 비서는 늘 확인(`AI_WRITE`·`AI_ALWAYS_CONFIRM`). 도구 175종. OpenAI 호환 변환(`aiToolsToOpenAI`) 때 required·enum 이 숫자 키 객체가 되던 것도 배열로 유지한다.
  카톡 승인 7일·링크·직원·체험 제한과 안전판 그대로. 새 저장 키·고객 발송 없음.
- 검사 `node tests/stmtpay-v650.unit.js` 13/13(가짜 장부·VM · 입금 이력·승인 묶음·보류 저장까지). 변이 `HJ_V650_MUTATION` 5개 모두 검출(amt-default-off ① · left-check-off ③ · paid-skip-off ④ · future-off ⑥ · auto-off ⑨).
  `tests/kakaostatus-v633.unit.js` 의 자동 도구 목록과 fail-not-recorded 변이 기준 글을 맞췄다(변이 ①에서 실패). 관련 기존 단위 검사 15개 파일과 정적 검사 7개 통과.
  이 샌드박스에서 `node tests/run-all.js` 는 자식 프로세스, stmtpay-v527·stmtdone-v590 e2e 는 Chromium 을 띄울 때 `spawn EPERM` 으로 시작하지 못했다. 실제 카톡봇·폰 연동은 미확인.
- 한계 — left 를 안 보내면 요청 뒤 잔액이 바뀌었는지 모른다. 기존 수금 이력 5천 건 상한도 그대로라 예전 입금이 밀려나면 장부 잔액이 늘 수 있다. 답의 남은돈은 저장 뒤 장부를 다시 읽는다(⑬).
- 2차(12/23 · 코덱스2 → 사용 한도로 멈춘 뒤 Claude 가 시험·마무리) — 카톡 승인 번호를 입금 묶음 id 로(stmtPay `sp-kb-…`): claudeDoneSet 이 수금 이력에서 그 번호를 읽어
  처리 번호 500개 상한에서 밀려나거나 다른 기기에서 다시 받아도 한 번만 적는다. hjPayRecordAdd 는 received 가 '1,200,000' 같은 문자열이어도 num 으로 더한다.
  배분 표는 Object.create(null)(현장 이름이 __proto__ 같아도 빠지지 않게) · 이름이 같은 현장이 여럿이면 보류 · after 없음 대비 · 카톡 반영 토스트에 '💰 내역서 수금 N장 · 금액'.
  검사 20건 · 변이 11개(after-off ⑭ · toast-off ⑮ · received-text ⑯ · duplicate-site ⑰ · replay-off ⑱ · site-key ⑳ 추가) 모두 검출. 카톡봇 쪽 계약 검사(tests/test_v1968_stmtpay_contract.py, HJ_REPO)가
  봇 collect.build 와 이 장부의 src·합계·남은 돈이 같은지(부가세·집계 제외·현장 없는 견적·일부 입금 포함), 봇 결재 payload 가 hjKakaoApplyBatch 로 들어가고 두 번째는 '이미'인지 본다.

## 2026-12-22 v649 `hyeonjang-v649-dotfolder` — 📂 새 PC: 숨김(.) 폴더를 현장 자료로 읽지 않게 · 빈 자료·적은 자료가 폴더 저장본을 덮지 않게

대표 12/22 "현장웹 이동 했는데 서버와 사진이 수가 안맞아" → 진단 뒤 "수정 시작". 새 PC 에서 세 가지가 겹쳤다.
- **숨김 폴더 색인**: PC 를 옮기며 현장웹·만물웹 소스 저장소를 `만물\.projects` 에 두었는데, walk 의 건너뛰기는 `_백업|데이터|_중복정리_보관|_사진보관|사례 작성` 뿐이라
  사이트 그림 1,723장이 현장 사진으로, 다른 파일 1,151개가 목록에 들어갔다. 엣지가 그 목록을 서버에 올려 서버 자료에도 2,876건(.projects 2,875 · .claude 1 — 현장·견적·서버 사본 연결 0).
  · `hjHiddenName`(이름이 '.' 으로 시작) · `hjHiddenPath`(경로의 어느 칸이든). walk·`hjScanListPaths`·v638 `hjPhotoList` 가 숨김 폴더에 들어가지 않는다(walk 는 `__walkSkip` 에 적어 정리 판정에서 뺀다).
  · `isAppOwnFile` 이 숨김 경로를 앱이 관리하지 않는 파일로 본다 → v525 길 그대로: 부팅·서버 병합·되돌리기의 applyData 가 그 저장 기록을 되살리지 않고(저장 표시 + 안내 1회 —
    숨김 기록이 있으면 글에 '.projects 같은 숨김(.) 폴더'), 폴더 읽기 뒤 v101 자가치유도 뺀다. 폴더의 파일은 그대로. 정리된 목록은 다음 저장·서버 올리기로 퍼진다
    (서버 기록 정리 = 서버가 연결된 기기가 v649 로 한 번 열고 저장).
  · applyData 가 뺀 수만큼 `state._savedFileCount`(v100 '평소보다 적어요' 기준)도 줄인다 — 안 줄이면 12/22 실자료로 정리 뒤 첫 폴더 읽기가 1,277 / 4,263(사진 ZIP 1,050 을 뺀 값)이라
    색인 정리를 껐다. 줄이면 1,277 / 1,387.
- **빈 기기 자료가 폴더 저장본을 이김(P0)**: 크롬의 빈 자료(자동 일정만 · 15:07 저장)가 폴더 저장본(00:55 · 현장 89·견적 42·수금 32)보다 '나중'이라 `loadProject` 첫 갈래가 이 기기 자료를 지키고
  ('파일만 연결'), 자동 저장이 폴더 파일을 현장 40·견적 0·수금 0 으로 다시 썼다. 첫 갈래 조건(`__older`)에 `hjDataHasContent(__lastData)` — 이 기기 자료가 비면 첫 연결처럼 폴더 저장본을 적용한다.
- **적은 자료가 더 많은 폴더 저장본을 덮음**: 같은 PC 의 다른 브라우저(엣지·크롬은 서로의 기기 저장본을 모른다)가 더 많은 자료로 폴더 파일을 쓰면, 적은 쪽에서 v532 확인 창이
  '이 기기 자료 유지 (권장)'를 권했고 3분 자동 저장이 고르기 전에 폴더를 덮었다. `hjFolderRicher`(폴더 쪽 현장·견적·수금 수가 모두 같거나 많고 하나라도 많음)면 창이
  [폴더 저장본 불러오기 (권장)]을 앞에 두고(`data-folder-richer`), 고르기 전(`__hjFolderChoiceHold`)에는 saveProject(silent) 가 폴더를 쓰지 않고 [저장]은 창을 다시 열며
  `hjPhotoZipBlock` 이 'folderchoice'(PC 원본을 지우지 않음)를 낸다. 이 기기 쪽이 같거나 많으면 v532 그대로. 폴더를 다시 읽을 때마다 새로 정한다
  (`loadProject` 맨 앞에서 풀고 — 폴더에 _현장.json 이 없어도 — 아래 갈래가 다시 건다).
- **더 이른 폴더 저장본이라도 이 기기에 없는 견적·수금이 있으면 묻는다**: 크롬을 나중에 다시 열면 부팅 저장(자동 일정 등)으로 적은 자료의 저장 시각이 폴더 파일보다 나중이 될 수 있고,
  그러면 첫 갈래가 조용히 적은 자료를 지키고('파일만 연결') 자동 저장이 폴더를 다시 덮는다 — 12/22 과 같은 길. `hjFolderLost`(hjFolderRicher 이면서 견적이나 수금 수가 더 많음)면
  이 기기 자료를 지킨 채(파일만 재매칭) 확인 창을 띄우고(글 '저장 시각은 더 이르지만 이 기기에 없는 견적·수금 기록이 있습니다'), 고르기 전에는 폴더를 덮지 않는다.
  현장 수만 더 많으면(이 기기에서 현장을 지운 것일 수 있다) 예전처럼 조용히 이 기기 유지. 폰에서 견적·수금만 지운 뒤 PC 가 서버 자료를 받고 옛 폴더를 읽으면 이 창이 뜬다
  (드묾 — 지운 것이 맞으면 [이 기기 자료 유지]).
- 검사 `tests/dotfolder-v649.e2e.js` 7/7(합성 자료·가짜 폴더 · 바깥 쓰기 0). 기준 v648(`HJ_V649_BASELINE=311c626`)은 ① 에서 실패(.DS_Store·.claude·.projects 기록이 색인에 들어감 — 12/22 재현).
  변이 `HJ_V649_MUTATION` 10개 모두 검출(walk-dot·list-dot·photo-dot·own-dot 은 ①, base-own ②, empty-guard ④, richer-off·hold-off·zip-hold-off ⑤, lost-off ⑥).
  기존 변이 기준 글은 안 건드렸다(새 줄만 더함 — mutation-anchors 통과).
- 실자료 사본(서버 `현장데이터.json` 15:13 · 크롬이 쓴 폴더 `_현장.json` 15:57)을 이 검사용 localhost 브라우저에서 읽기만 해 봤다(바깥 요청 차단):
  서버 기록 5,271 중 숨김 2,876(현장·서버 사본·견적 연결 0)을 빼면 2,437(사진 2,227 · 서버 사본 1,721), 현장 89·견적 42·수금 32·일정 109 그대로, 폴더 읽기 기준 2,437 − 사진 ZIP 1,050 = 1,387.
  엣지(현장 89·견적 42)가 크롬 폴더 파일(현장 40·견적 0)을 읽으면 '폴더 쪽이 더 많다' 아님, 크롬이 엣지가 다시 쓴 폴더 파일을 읽으면 '폴더 쪽이 더 많다'(불러오기 권장).
- 전체 회귀 `node tests/run-all.js`(새 PC · 17.0분) 558개 중 555 통과. 떨어진 3개(logotap-v558 · mobilealert-v443 · publicweb-v446)는 v648 main 도 이 PC 에서 똑같이 떨어진다 —
  mobilealert·publicweb 은 core.autocrlf 로 sw.js 가 CRLF 라서(LF 로 받은 사본에 v649 를 얹으면 통과), logotap-v558 은 이 PC 화면에서 '360 큰 글씨 — 검색 줄 바로 위는 로고'
  판정이 어긋난다(원인 미확인 · CI 에서 확인). 새 PC 는 얕은 복제라 `git fetch --unshallow` 로 기록을 받았고(옛 커밋을 읽는 검사), python3 가 없어 임시 venv 의 python3 로 돌렸다.
- 한계: 크롬·엣지가 같은 폴더를 둘 다 연결해 쓰면 여전히 '나중에 저장한 쪽'이 폴더 파일을 쓴다 — 한 PC 에서는 브라우저 하나로 쓴다. 현장·견적·수금 수가 같고 이름만 다르면
  (이름 바꾸기) 예전처럼 이 기기 쪽을 권한다. 실제 엣지·크롬에서는 못 해 봤다(실자료는 사본으로 규칙만 확인 — 대표 PC 확인 대상).
- 보다가 알게 된 것: applyData 의 `_savedFileCount` 는 들어온 자료의 파일이 0이면 이전 상태 값을 이어받는다(`||state._savedFileCount`) — 빈 자료를 적용한 뒤 첫 폴더 읽기는 '평소보다 적어요'가
  날 수 있다(정리만 한 번 건너뜀, 해는 없음). 이번에는 안 고쳤다.

## 2026-12-20 v648 `hyeonjang-v648-copylag` — 🔄 구글 캘린더 맞추기: 앱에서 고치거나 지운 직후의 옛 사본이 앱을 되돌리지 않게

대표 12/20 '현장 앱 다음 작업'(무엇을 할지는 맡김). v647 '보다가 알게 된 것': 파수꾼 사본은 앱보다 최대 한 시간 늦다. 앱에서 일정을 **지우거나·옮기거나·시각/제목을 고친 직후**
📅 구글에서 바로 읽으면 옛 사본이 구글 쪽 기록으로 읽혀 **체크된** 줄이 나왔다 — 지운 일정 → '🆕 새 일정'(되살아남, 사흘 공정이면 날마다 세 줄) · 옮긴 일정 → '📆 날짜 옮김'(옛 날로 되돌림) ·
시각 → '⏰ 시간 다름'(옛 시각으로) · 제목 → 옛 이름의 '🆕 새 일정'(한 번 더 들어감). 그대로 [체크한 일정 반영]을 누르면 방금 고친 것이 풀렸다.
- **지문으로 가린다**: 파수꾼은 사본마다 태그 `hjSig`(Watchdog.gs `watchSig_` — 제목·날짜·시각·시간 수·설명·위치의 FNV 지문)를 남기고, 사람이 구글에서 고쳐도 태그는 그대로다.
  `hjCalApiEvent` 가 지금 구글 일정으로 같은 지문을 다시 만들어(`hjWatchHash` = `watchHash_`, `hjCalApiAsIs`) 태그와 같으면 `asIs` — 아무도 구글에서 손대지 않은 사본 = 앱의 옛 모습.
  종일 사본은 하루짜리일 때만(구글에서 여러 날로 늘리면 지문에 안 드러남), 시각 사본은 끝 시각을 읽을 때만. 태그는 v600 처럼 private·shared 둘 다 본다.
- `hjCalSyncPlan`: 칸(같은 날·같은 제목)이 **asIs 사본뿐**이면(`g._lag`) 그 칸으로 앱을 바꾸지 않는다.
  · 사본이 가리키는 앱 일정(hjKey)이 있으면 그 일정과 짝(앱 기록 그대로 · used — v580·날짜 옮김이 그 일정을 다른 구글 일정으로 옮기지 않는다). 앱에서 고친 것이면
    (`copyDiff` — 그날/이어지는 날의 몇째 날 · 제목은 파수꾼이 지금 올릴 제목 `hjWatchCopyTitle`(watchCalItem_ 제목 규칙)과 글자 그대로 · HH:MM) 줄 없이 `stats.lag`(앱 일정 하나에 한 번).
  · 앱에서 날짜를 옮기거나 제목을 고친 일정(held) 근처(±21일)의 같은 제목·현장 **새 일정 줄은 체크 해제**(`lagNear` — '앱에서 방금 고친 ‘…’과 같은 작업일 수 있어 체크 해제') —
    구글에도 그 작업을 따로 넣어 둔 것일 수 있다(예전에는 그 구글 일정으로 날짜 옮김이 났다). 시각만 고친 일정은 예전처럼(체크된 새 일정).
  · 앱에 그 일정이 없으면(앱에서 지움 — 또는 이 기기 자료가 아직 옛것) **체크 해제한** '🆕 새 일정' 줄 하나(`lagDel` · '앱에서 지운 일정의 옛 사본 같아요 … 다시 넣을 일이면 체크').
    여러 날 공정의 사본은 첫 사본 줄에 묶고 마지막 사본 날을 `to` 로(다시 넣으면 기간째로). 메모는 사본 설명의 '메모:' 줄만(현장·주소·자동 끝줄은 안 옮김).
    uid 는 비운다(반영이 합성 'gcal:' uid) — 옛 사본 uid 를 남기면 파수꾼이 새 사본을 올린 뒤 v647 gone 이 방금 되살린 일정을 '구글에서 지운 일정'이라 한다.
  · 짝은 **같은 날 짝(첫 차례)이 다 끝난 뒤** 짓는다(lag 차례 — v580·날짜 옮김·새 일정보다 먼저). 앱에서 옮긴 날에 태그 없는 같은 제목 구글 일정이 있으면 그쪽이 먼저 짝이 되게
    (옛 사본이 먼저 잡으면 그 구글 일정이 체크된 새 일정으로 한 번 더 들어간다 — 검사 ⑫).
  · 태그 없는 구글 일정이나 구글에서 고친 사본이 같은 칸에 있으면 예전 그대로(**구글이 기준** — 사본을 구글에서 옮기거나 시각·기간을 고치면 예전처럼 체크된 줄). 파수꾼이 id 없는 일정에 붙이는 'n…' 열쇠는 예전 그대로.
- 미리보기: 요약 `data-cs-lag`('아직 구글에 안 올라간 앱 변경 n건(옛 사본 — 앱 기록대로 둠)') · 도움말 `data-cs-lag-hint`. `stats` 에 `lag` 가 생겨 `tests/calsync-v567.e2e.js` 의 stats 통째 비교에 `lag: 0`.
- **Watchdog.gs 는 안 바꿨다**(대표 수동 배포 없음). 지문 규칙을 바꾸면 앱 `hjWatchHash`·`hjCalApiAsIs` 의 자리 차례도 같이 — 검사 ① 이 Watchdog.gs 를 돌려 대조한다.
- 한계: .ics·화면 글 읽기에는 태그가 없어 예전 그대로(검사 ⑬). 구글에서 사본을 고친 뒤 앱에서도 고치면 미리보기는 구글 쪽(파수꾼은 다음 실행 때 앱 쪽으로 덮는다 — 예전과 같음).
  실제 구글 캘린더로는 못 해 봤다 — CalendarApp `setTag` 의 hjSig 가 API extendedProperties 로 오는지(v600 과 같은 미확인)·설명 글이 바이트까지 그대로 오는지. 다르면 asIs 가 거짓이라 예전 동작(해는 없음).
  다른 기기에서 새로 넣었는데 이 기기 자료가 옛것이면 그 일정 사본도 lagDel 줄(체크 해제 — 도움말에 '그 기기 자료를 먼저 받으세요').
- 검사 `tests/copylag-v648.unit.js` 20/20(VM · 날짜 고정 · 사본은 Watchdog.gs `watchCalItems_`·`watchSig_` 를 그대로 돌려 CalendarApp 꼴로 · 지문·사본 제목을 Watchdog.gs 와 대조 · 실제 반영까지).
  `HJ_V648_ONLY=③` 처럼 검사 하나만 돌릴 수 있다. 기준 v647(`HJ_V648_BASELINE=0dffaed`)은 ①~⑦·⑫·⑭ 에서 실패(⑧⑨⑮ 는 `stats.lag` 가 없어서만) · ⑩⑪⑬ 는 옛 코드도 통과(구글이 기준 그대로).
  변이 `HJ_V648_MUTATION` 16개 모두 검출(머리 주석에 처음 실패하는 검사). 독립 검토(서브에이전트)가 찾은 넷 — lag 일정이 v580·날짜 옮김에서 빠져 체크된 새 일정이 됨(⑯⑰ lagNear) ·
  다시 넣은 일정의 gone(⑲ uid 비움) · '[긴급]' 같은 대괄호 제목이 늘 lag(⑳ 제목 그대로 대조) · lag 를 사본마다 셈(⑳ 앱 일정 단위) — 모두 고치고 검사를 더했다.
  `stats` 의 `lag` 때문에 다른 검사 변이 기준 글 넷을 맞췄다(calapi-v588 invite-checked · calsyncas-v644 no-quiet·no-asv · xreview-v597 going-off — 각자 원래 자리에서 실패 확인).
  이 작업 환경 전체 검사 557개 중 551 통과 — 떨어진 6개(apartment-projects·bathroom-quality-v410·document-select·document-upload·taxissue-v428·team-workboard)는
  고치기 전 main 에서도 똑같이 떨어진다(내려받기 파일 이름·막힌 CDN — 이 환경 탓). CI 의 PR 검사가 진짜 판정.

## 2026-12-12 v647 `hyeonjang-v647-calgone` — 🔄 구글 캘린더 맞추기: 구글에서 지운 일정을 알아본다(사본만 남아 '이미 같음'으로 숨던 것)

대표 12/12 '깃허브 개발 진행 만물 현장 카톡봇 개발 진행'(무엇을 할지는 맡김). 일정 후보에 남아 있던 '구글에서 지운 일정 알아보기': 구글에서 가져온 일정의 원래 구글 일정을
구글에서 지우면(제미나이에게 취소시킴), 파수꾼(watchCalSync_)이 '원본이 없다'고 보고 '[현장] 제목' 사본(태그 hjKey)을 올린다. 맞추기는 그 사본과 같은 날·같은 제목으로
짝을 지어 '이미 같음'으로 숨겼다 — 취소한 일이 앱 오늘 일정·📤 내일 팀 지시에 남고 구글에도 사본으로 되살아났다.
- `hjCalSyncPlan` 이 그런 일정을 '📱 앱에만' 줄(`gone:true` · **체크 해제** · '⚠ 구글에서 지운 일정 같아요 … 취소된 일이면 체크(앱에서 지움)')로 **하나 더** 낸다. 미리보기 요약에
  `data-cs-gone`, 아래 도움말 `data-cs-gone-hint`. 반영은 예전 '앱에만' 그대로(체크한 줄만 지움 · 안전판 뒤) — 지우면 사본은 파수꾼이 다음 실행 때 지운다(Watchdog.gs 는 안 바꿈).
- 조건(다 맞아야): 구글에서 바로 읽음(`stats.api`) · 끝까지 읽음(`events.more` 아님 — `hjCalApiRead` 가 넘긴다) · 앱 일정이 진짜 구글 uid 인데 읽은 일정 어디에도 그 uid 가 없음
  (`seenUid` — 제목으로 건너뛴 것·읽은 기간보다 앞에서 시작한 것 포함) · 메모 끝줄 '구글 캘린더에서 가져옴'(`hjSchFromGcal` — 📥 캘린더 파일로 넣은 일정은 사본이 구글의 유일한 일정인 게
  정상이라 뺀다) · 반복 회차 아님 · 보고 없음 · 그 일정 시작일의 사본(태그가 그 일정을 가리킴)이 읽힘 · 그 사본 칸과 그 날을 덮는 같은 제목 칸(여러 날 구글 일정 포함)에 태그 없는 구글 일정이 없음.
- **더하기만 한다**: 짝 짓기·다른 줄은 v646 과 같다(사본과 짝이 되어 '이미 같음'에 세고, 구글에서 사본의 시각을 고쳤으면 '시간 다름' 줄도 그대로). 처음에는 사본 칸을 건너뛰고 가까운 날의
  같은 제목 구글 일정으로 '날짜 옮김'을 내게 했다가 되돌렸다 — uid 가 사라진 것은 '옮김'이 아니라 '지움'의 증거고(옮기면 uid 가 남는다), 흔한 공정 이름('타일 시공')의 다른 현장 새 일정과 묶일 수 있다.
- 한계: 기본 캘린더만 읽는다 — 다른 캘린더로 옮긴 일정·🔄 맞추기에 다른 캘린더의 .ics 로 넣은 일정도 '안 보임'이라 줄이 나온다(그래서 체크 해제 · 도움말에 적음). .ics·화면 글 읽기에는
  태그가 없어 판단하지 않는다. 체크하지 않으면 읽을 때마다 줄이 다시 보인다(일정이 지나거나 보고가 붙으면 사라짐).
- 보다가 알게 된 것(→ v648 에서 고침 — 위 v648 항목): 사본은 앱보다 최대 한 시간 늦다. 앱에서 일정을 **지우거나 날짜를 옮긴 직후** 구글에서 바로 읽으면 옛 사본이 체크된 '새 일정'·'날짜 옮김'
  (앱에서 옮긴 것을 되돌림) 줄로 나온다. '구글이 기준'(사본을 구글에서 고치면 앱이 따라감)과 겹쳐 사본만으로는 못 가린다 — 가리려면 사본의 태그 `hjSig`(파수꾼이 올릴 때의 앱 내용)를 앱이 견줘야 한다.
- 검사 `tests/calgone-v647.unit.js` 17/17(VM · 날짜 고정 · Calendar API 꼴 items · 실제 반영과 `hjCalApiRead`·미리보기까지 · 변이 `HJ_V647_MUTATION` 12개 · 기준 v646 은 ①에서 실패).
  `stats` 에 `gone` 이 생겨 `tests/calsync-v567.e2e.js` 의 stats 통째 비교 한 곳에 `gone: 0` 을 더했다.
  빠른 검사(check 22 + unit 72) 통과. e2e 는 이 작업 환경에 브라우저가 없어 PR 검사(Verify release before merge)에서 돈다.

## 2026-12-11 v646 `hyeonjang-v646-goingspan` — 🔄 구글 캘린더 맞추기: 진행 중인 여러 날 공정을 구글에서 늘리면 앱 기간도 늘린다

대표 12/11 '계속 진행해 2시간동안'. AGENTS v591 '다음 판 후보' '진행 중 공정의 구글 기간 변경': 1일째 '진행' 보고가 붙은 11/4~11/6 타일을 비 때문에 구글에서 11/7 까지로
늘리면, 맞추기(sameDay)의 '기간 다름'(span) 줄이 `!hjSchReported` 에 막혀 '이미 같음'으로 숨었다 — 넷째 날이 오늘 일정·📋 내 업무·달력·파수꾼에서 빠졌다.
- span 조건을 `!hjSchReported(tgt.s)||(hjCalSyncGoing(tgt.s)&&base.to>sp.to)` 로 — 진행 중 보고(진행·진행중·NN%)면 **늘리는 것만** 줄로 낸다(체크됨). 반영은 예전 span 그대로(메모 기간만, 보고는 그대로).
- 줄이는 것(보고가 붙은 날을 지울 수 있음)과 완료 보고한 공정은 예전처럼 줄을 안 낸다.
- 안 한 것: 제미나이가 넷째 날을 **하루짜리 일정 따로**('타일 시공' 11/7)로 넣는 꼴은 지금도 체크 해제된 새 일정 + '진행 중인 ‘타일’과 같은 작업일 수 있어' 안내(v591 통합 검토)다. 거기서 기간을 늘리는 것은 다음 판 후보.
- 변이 기준 글 calmulti-v580 `span-reported` 를 새 줄에 맞춤(뜻은 같음 — 보고 막기를 빼면 완료 보고 공정에도 줄이 생긴다).
- 검사 `tests/goingspan-v646.unit.js` 4/4(VM · 날짜 고정 · 실제 반영까지 · 변이 `HJ_V646_MUTATION` no-going ①, any-going ② · 기준 v645 는 ①에서 실패).
- v645(#260) 위에 쌓은 판 — #256 → #258 → #259 → #260 → 이 판 순서로 합친다.

## 2026-12-11 v645 `hyeonjang-v645-phaseprog` — 📊 공정 진행률: 여러 날 공정의 1일째 '진행' 보고를 '완료'로 세지 않게

대표 12/11 '계속 진행해 2시간동안'. AGENTS v591 '다음 판 후보'(v642 가 남긴 화면): `hjPhaseProgress` 는 보고 글만 있어도 그 공정을 완료로 세어,
3일 타일의 1일째 저녁 '진행' 보고 하나로 고객 페이지 '시공' 단계 메모·진행 보고 문안·브리핑에 '공정 3개 중 1개 완료 (타일)'이 나갔다.
- 완료는 v642 한 규칙 `hjSchDoneNow`(여러 날 공정은 진행 중 보고면 아직 안 끝남, 하루짜리는 예전처럼 보고 있음 = 끝).
- 끝나지 않은 보고가 있는 공정은 날짜가 지나도 '진행 중'(예정으로 떨어지지 않게). 보고 없는 지난 공정은 예전처럼 예정(날짜로 완료 치지 않음).
- `hjPhaseDelays`(지연 점검)는 그대로 — 보고가 있으면 손댄 공정이라 지연으로 안 친다(이 판으로 바뀌는 것 없음).
- 검사 `tests/phaseprog-v645.unit.js` 4/4(VM · 날짜 2026-11-05 고정 · 변이 `HJ_V645_MUTATION` old-rule ①, no-started ④ · 기준 v644 는 ①에서 실패).
- v644(#259) 위에 쌓은 판 — #256 → #258 → #259 → 이 판 순서로 합친다.

## 2026-12-11 v644 `hyeonjang-v644-calsyncas` — 🔄 구글 캘린더 맞추기: 21일 넘게 옮긴 AS 방문이 체크된 새 일정으로 겹치지 않게

대표 12/11 '계속 진행해 2시간동안'. AGENTS v594 '남은 것' ①: 맞추기는 앞뒤 21일(HJ_CALSYNC_MOVE) 안의 같은 제목만 날짜 옮김으로 보므로,
제미나이가 구글에서 AS 방문을 한 달 뒤로 옮기면 체크된 '🆕 새 일정'으로 들어가 asId 없는 방문 일정이 하나 더 생기고 AS 방문일(visitAt)은 그대로였다.
- 새 일정 줄을 만들 때(진행 중 공정 `going` 다음) 같은 열쇠·현장(`projOk`)의 **보고 없는** AS 방문 일정(`hjAsForSched`)이 있으면 `hjCalSyncAsRef` → 줄의 `asv`,
  체크 해제(`quiet`), 줄 글 ' — AS 방문 ‘제목’(M/D)을 구글에서 옮긴 것일 수 있어 체크 해제 · 옮긴 거면 그 일정 날짜를 바꾸세요(AS 방문일도 따라감) · 따로 가는 방문이면 체크'.
- 짝을 짓지는 않는다(날짜 옮김으로 바꾸지 않음) — 멀리 떨어진 같은 제목은 재방문일 수 있다. 완료 보고한 AS 방문은 가리키지 않는다. 21일 안은 예전 그대로 날짜 옮김.
- 남은 것: v594 ②(바뀐 일정 알리기의 AS 줄 글·보관 현장 단추 — 대표 확인 필요) · ③(.ics 가져오기의 옮긴 AS 방문).
- 검사 `tests/calsyncas-v644.unit.js` 5/5(VM · 날짜 2026-11-05 고정 · 변이 `HJ_V644_MUTATION` no-asv·no-quiet ①, no-report-guard ④, no-proj-guard ⑤ · 기준 v643 은 ①에서 실패).
- v643(#258) 위에 쌓은 판 — #256 → #258 → 이 판 순서로 합친다.

## 2026-12-11 v643 `hyeonjang-v643-worklogcont` — 여러 날 공정 2일째 작업일지가 새 '작업일지' 일정을 만들지 않고 그 공정에 붙게

대표 12/11 '계속 진행해 2시간동안'. AGENTS v591 '다음 판 후보': workLogSave 는 date===그날로만 찾아서, 3일 공정 2일째 저녁 🎙 음성 일지·첫 화면 [기록]·AI add_work_log 가
새 '작업일지' 일정을 하나 더 만들었다(그날 일정 수 +1, 공정 보고엔 1일째 글만).
- 새 `hjWorkLogTarget(project,date)` — 그날 시작하는 그 현장 일정(💰 제외)이 먼저(예전 그대로), 없으면 그날이 이어지는 날(`hjSchContOn`)인 여러 날 공정이 **딱 하나**일 때 그것.
  둘 이상이면 고르지 않고 예전처럼 새 '작업일지'. 이어지는 날에 붙일 때는 글 앞에 'M/D(요일) '(어느 날 한 일인지). 진행률은 예전 규칙(complete 아니면 '진행' 유지).
- `workLogSave` 의 '일정의 현장이나 날짜가 바뀌었습니다' 검사는 이어지는 날이면 날짜 차이를 허용. schId 를 주는 📋 내 업무 완료 보고는 그대로.
- 검사 `tests/worklogcont-v643.unit.js` 3/3(VM · 변이 `HJ_V643_MUTATION` no-cont ②·pick-first ③) · `tests/worklogcont-v643.e2e.js` 3/3(실제 저장, 시계 고정).
- v642(#256) 위에 쌓은 판 — #256 을 먼저 합친다.

## 2026-12-11 v642 `hyeonjang-v642-schcont` — 여러 날 공정이 첫날 '진행' 보고로 끝나 보이지 않게(고객 일정 안내·이 현장 일정·자재·다음 공정)

대표 12/11 '1번 진행'(AGENTS v591·v594 '다음 판 후보' ② 고객 쪽). 3일 공정의 1일째 저녁 '진행' 보고(🎙 음성 일지·[기록]·📋 일일 작업 보고) 하나로
그 공정이 끝난 것으로 빠져, 🗓 고객 일정 안내 글에 '지금 잡혀 있는 남은 공사 일정이 없습니다'가 나가고 현장 '🗓 이 현장 일정'이 0건이 됐다.
- 새 `hjSchDoneNow(s)` = 여러 날(hjSchSpan days>1)이면 `hjSchContEnded`(진행·진행중·시작·NN% 보고면 아직), 하루짜리는 예전처럼 `hjSchReported`. 🌙 오늘 마감(hjDayCloseData)과 같은 셈.
- 바꾼 곳 다섯: `hjCustSchedRows`(고객 일정 안내) · viewProject 'v364 🗓 이 현장 일정' · `hjMatSchOptions`(자재 '어느 공정용') · `hjMatPlanRows`(📋 발주 점검) · `hjHandoffNext`(다음 공정 알리기).
- 안 바꾼 것: `hjPhaseDelays`·🔄 맞추기(45756·45764·45833 줄, hjCalSyncGoing 따로)·서버 Watchdog `watchReported_`(같은 문제 — 바꾸려면 Apps Script 다시 올림, 대표 확인). 저장 형식·새 키 없음, 고객 발송 없음.
- 검사 `tests/schcont-v642.unit.js` 6/6(VM, 오늘 2026-11-05 고정) · 변이 `HJ_V642_MUTATION` old-rule·cust-old·mat-old·plan-old·handoff-old·site-old 가 각각 ①~⑥에서 실패 · `HJ_V642_BASELINE=52eaadb`(v641) 은 ②에서 실패.

## 2026-12-11 파수꾼 watch-v6.3 — 여러 날 공정의 1일째 '진행' 보고로 9시 알림·구글 사본이 끊기지 않게 (앱 판 변경 없음)

대표 12/11 '계속 진행해 2시간동안'(다음 할 일 2번). AGENTS v594 '반박된 것 ①'(서버 Watchdog 은 아직 '보고 글 있음 = 끝')을 고침.
- `apps-script/Watchdog.gs` 새 `WATCH_GOING_RE`·`watchContEnded_`(앱 HJ_SCH_GOING_RE·hjSchContEnded 와 같은 셈)를 `watchContOn_`·`watchContDates_` 가 쓴다 →
  진행 중 공정의 둘째 날부터도 9시 '[일정 알림]' 내일 줄과 구글 캘린더 날마다 사본에 남는다. `watchReported_` 자체는 그대로.
- 검사 `tests/watchdog.unit.js` 41/41(새 v6.3 칸 — 옛 규칙 사본 `HJ_WATCHDOG_SRC` 에서 실패) · `office-ops-server-isolation.check.js` 에 v6.3 본문 SHA-256 승인 추가.
- **운영 Apps Script 반영은 하지 않았다** — 병합 뒤 대표 확인을 받아 Watchdog.gs 만 바꾼다(트리거·배포·실행 그대로).

## 2026-12-08 v641 `hyeonjang-v641-dashlite` — 첫 화면에서 ☀️ 오늘의 브리핑·매출 칸 빼기

대표 지시(12/8) "현장 웹에 오늘의 브리핑, 매출관련 제거해줘". **기본(이 기기에 `hj_dash_full` 없음)** 운영 대시보드에서 뺀 것:
- ☀️ 오늘의 브리핑 카드(`hjDailyBriefHTML`) · 🌅 오늘 브리핑 단추 · 돈 단추(📊 주간 리포트·🗓 월말 결산·📊 경영 현황·📈 거래처 장부·📊 수익 분석).
- 돈 칸 — KPI(총 견적·매출·지출·마진·수금 완료)·수금률·💼 돈 흐름(`hjMoneyBoardHTML`)·현장별 현황(수금액 입력)·현장별 지출·마진 표(원가 입력)·정산 엑셀/세무 분기 단추·견적서 내역·월별 견적 현황. 현장이 없는 첫 화면의 견적서 내역·월별 견적 현황도.
- 열 때 저절로 뜨는 하루 창 넷(🌅 아침 브리핑·🤖 오늘의 브리핑·📅 주간 브리핑·📊 운영 리포트 — 모두 수금·매출 숫자가 든다): `hjDailyAutoPick` 이 null, `hjDailyAutoOwed` 는 false(한눈 보기를 막지 않음).
- 남긴 것: 일정·오늘 할 일·파수꾼·🤖 AI 비서·🗺 지도·자료 건강·챙길 일·백업·진행 단계 분포(+보관 현장 수). 자료·계산·저장 형식(serializeData)은 그대로 — 견적·정산(📑 내역서)·💼 회계 탭과 AI 비서·더보기에서 부르는 창(월말 결산·경영 현황 등)도 그대로 열린다.
- 되돌리기: ⚙️ 설정 → ⭐ 기타 → '첫 화면에 ☀️ 오늘의 브리핑·매출 칸 보이기'(`#hjDashFullToggle` → `hjDashFullSet`, 이 기기 localStorage `hj_dash_full='1'`). 켜면 v640 과 같은 화면.
- 검사: 새 `tests/dashlite-v641.e2e.js` 6/6(변이 `HJ_V641_MUTATION` money-gate·auto-gate, `HJ_V641_BASELINE=c529957`(v640) 은 ①에서 실패). 대시보드 돈 칸·브리핑·하루 창을 보는 기존 검사 22개(brief-actions·briefslim-v564·briefweather-v563·dailyfix-v586·darkcards-v453·dash-cards·leakquote-v421·margin·margin1280-v464·marginstmt-v562·material2-v455·mobile-tap-table·moneyboard-v548·nav5-v550·numwrap2-v542·pcdark-v452·photo-safety-ui·polish-v456·salesbasis-v561·salesdefault-v589·uiux, morningboot-v592.lib.js)는 시작할 때 `hj_dash_full='1'` 을 넣어 켠 화면을 그대로 검사한다.
- CI 안정화(PR 첫 검사 실패 뒤 더함): `warrantycare-v438`(병렬·단독 재시도 둘 다)·`leakdetect-v420`(병렬 한 번)이 **방금 누른 단추** 높이를 43.99998px 로 쟀다 — `button{transition:transform .08s}` + `button:hover{transform:translateY(-1px)}` 들뜸 중이라 경계 좌표가 소수가 되어 생기는 계산 오차다(앱 문제 아님 · PC 에서도 누른 직후 0.15초 동안 잰 123번 중 5번이 43.99997/44.00003). 두 검사는 저장소 도우미 `waitForTouchLayout`(tests/test-stability-fixture.js — 전환·예약 렌더가 끝난 뒤 재고, 크기값·44px 기준은 보정하지 않는다)으로 잰다(처음 올린 1/64px 반올림은 그 규칙에 어긋나 되돌림). `warrantycare-v438` 은 실패하면 오류 요약을 마지막 줄에 한 번 더 찍는다(실행기 `run-all.js` 가 끝 20줄만 보여 줘 창 글에 오류가 가려졌다). 두 번째 검사에서는 549개가 다 통과했고, 변이 점검(`test-stability.mutations.js`)의 단독 기준 실행에서 `warranty-v313` ⑤(⑦)이 '공정' 알림을 8초 안에 못 봤다(같은 실행의 전체 검사·PC 12번은 통과) — 알림을 화면 글 대신 `toast` 부른 기록으로 보고 15초까지 기다린다. 결과 확인 8초는 그대로라 `warranty-stale-photo` 변이는 여전히 ⑤(⑦)에서 잡힌다.

## 2026-12-08 v640 `hyeonjang-v640-neon2` — Gemini 4 Neon 2회차(v637 3차 검토)에서 남은 낮은 지적 3건

대표 12/8 휴대폰 Antigravity 원격 제어로 Neon 이 v637 3차(0422bdc)를 검토 → Claude 가 main(v639)과 대조: 높음 1건(늦은 판정 답)은 4차에서 이미 고침, 아래 3건이 남아 고침.
- **카톡 가져오기(PC 내보내기):** `HJ_CHAT_PC_MSG_RE` 의 오전·오후를 다시 필수로(v636 처럼). v637 이 선택으로 바꿔 본문 속 `[일정] [14:00] 방문 예정`·`[101동] [1:100] 도면` 같은 줄을
  머리줄로 보고(시각 무효 → `last=null`) 그 줄과 뒤 현장 줄을 버렸다 → 사진 보고의 현장 짝짓기를 놓침. 오전·오후가 있고 숫자가 틀린 줄(`[오후 13:05]`·`[오전 9:000]`)은 그대로 경계.
  날짜 줄 머리 판정의 다음 줄 검사도 같은 식을 쓰므로 함께 엄격해진다. 그래서 오전·오후 없는 PC `[테스트] [24:00]` 은 이제 앞 글의 본문(chat-date 기대값 바꿈).
- **접수함 판정 재시도 ID:** `leadInboxDecide` 의 onReply 는 `reply.ok` 일 때만 `__leadInbox.req[key]` 를 지운다(v637 은 오류 답에도 지움).
  서버(만물웹 apps-script-lead-inbox `leadDecide_`)는 세션 확인이 ID 중복 확인보다 먼저이고 성공한 판정만 이력에 ID 를 적는다 →
  응답을 잃은 첫 요청이 서버엔 들어간 뒤 재시도가 만료로 끝나도 같은 ID 를 남겨, 다시 로그인해 보내면 `duplicate:true` 로 알아본다(전에는 새 ID → `invalid-transition` 안내).
- **등록 뒤 승인 안내:** `leadInboxAfterRegister` 의 첫 origin 검사(미리보기를 연 로그인이 그사이 풀림)는 새 로그인으로 승인하지 않는 것은 그대로,
  같은 접수함 주소이고 그 문의가 아직 승인 가능하면 `leadInboxApproveFailToast`(만료면 '로그인이 만료돼', 다시 로그인했으면 일반 문구)를 한 번 띄운다. 주소가 바뀌었거나 이미 승인이면 조용히.
- 검사: `tests/chat-date.unit.js`(+12건, 변이 `v640-pc-ampm-optional`) · `tests/leadinbox-session.unit.js` 42/42(+5, 변이 `v640-*` 5개) — 두 파일의 옛 변이 14개 포함 20개 모두 잡힘(`HJ_V637_MUTATION`).
  빠른 검사 88/88 · 관련 e2e 6/6(chatnewsite-v602·chatphoto-v528·leadinbox-pull-v612·reportfill-v408·web-work-bridge·webwork-as-v612).

## 2026-12-07 v639 `hyeonjang-v639-docsum` — 현장 화면 '📁 PC 문서함'(카톡봇 v1.9.60 문서함 요약)

대표 12/7 '이어서 개발 · 계약서도 편하게 쓸 수 있게 · 1,2번 진행' — 2번이 이 판. 카톡봇 v1.9.59(관리 프로그램 계약서 쓰기)·v1.9.60(요약 쓰기)과 한 묶음.
- 카톡봇 v1.9.60 이 10분 정리 차례마다(내용이 바뀔 때만) 드라이브 `만물인테리어/견적서/문서함_요약.json` 에 적는다:
  `{v:1, updatedAt, sites:{현장:{state?, contract?:{label, number?, date, signed?}, refund?:{got, due}, docs?:[{k,label,n}], pdf?:true}}}`.
  state = 흐름 단계 이름(견적만·계약까지·내역서까지·받을 돈 남음·다 받음·입금만) · contract = 계약 대장 대표 줄(확정·계약서 만듦 · 서명 전/서명본 받음·직접 넣음·제안) ·
  refund = 보험금 대리 수령(위임장) 받은 날·돌려줄 날(+14일) · docs = PC 만물 폴더 서류 종류별 건수(양식·초안 자리 빼고) · pdf = 계약서 쓰기가 드라이브 `데이터/계약서/<현장>` 에 둔 인쇄용 PDF 있음.
  **고객 이름·연락처·금액은 없다**(봇이 넣지 않음 — 금액은 PC 화면에만).
- 읽기: `claudeInboxFetch` 가 이미 받는 문서 폴더 목록(listFiles kind 'doc')에서 `hjDocSumNote` 가 이 파일을 보면 id·modifiedAt 이 바뀐 때만 한 번 내려받는다
  (기다리지 않음 · 목록을 더 부르지 않음 · 받는 중이면 그 약속). 요약은 **state 에 넣지 않는다** — 메모리 `__hjDocSum` 과 이 기기 localStorage `hj_docsum_v1` 에만(저장·서버로 안 나감, `PAID_SERIALIZED_STATE_KEYS` 그대로).
  v 가 1 이 아니거나·sites 가 객체가 아니거나·JSON 이 깨졌거나·base64 2MB 를 넘으면 버리고 예전 것을 쓴다. 직원·체험 화면은 받지도 그리지도 않는다(`hjDocSumOff`).
- 그리기: `hjDocSumCard(p)` — viewProject 의 📑 작업내역서 카드(`hjProjStmtCard`) 바로 다음. 흐름 · 계약(번호·M/D, 다른 해는 'YYYY년 M/D') · 보험금 반환(D-n, 3일 안·지남은 경고색) ·
  서류 건수 · 폰에서 계약서 PDF 자리(pdf === true 일 때만). 요약에 그 현장이 없으면 숨은 자리 `<div data-docsum hidden>` 만 — 받은 뒤 `hjDocSumPaint` 가 그 자리만 바꾼다(화면 전체를 다시 그리지 않음). 값은 모두 escapeHtml.
- 검사 `tests/docsum-v639.unit.js` 6/6 · 변이 `HJ_V639_MUTATION` 9개 모두 실패 · `HJ_V639_BASELINE=9177ac9`(v638) 는 ①에서 실패.

## 2026-12-05 v638 `hyeonjang-v638-autoscan` — PC 만물 폴더에서 새 사진 자동 읽기·저장

- 기기 저장본과 중계 부팅 뒤 기억한 폴더의 읽기 권한으로 새 사진을 바로 확인한다. 부팅에서 전체 스캔을 저절로 돌리지 않는다. 전체 스캔은 진행 중 목록을 다시 채우고 폴더 저장본을 열기 때문이다. [다시 열기]는 손으로 폴더를 연결하고 전체 스캔한다. 복원 실패 창은 안내 줄만 띄운다.
- 읽기 권한이 없으면 파일·폴더 선택 단추를 제외한 첫 손짓에서 한 번 묻는다. [✕]는 이 창의 자동 요청·읽기를 끈다. 이후 1분 깨우기에서 탭 공용 시각으로 5분마다 `현장사진/`만 읽는다. 파일 10초·한 차례 60초 한도. 새 사진에는 현장·세대를 붙이지 않는다.
- 이름·크기가 같은 기록이나 정리 표시가 있으면 새 줄을 만들지 않는다. 유일한 로컬 원본의 옛 위치를 읽었고 파일이 사라졌으며 새 파일의 수정 시각까지 같을 때만 경로를 바꾼다. 전송 대기열이 옛 키를 쓰면 이동을 미룬다. 서버 받기·사진 목록 맞추기와 읽기가 겹치면 후보를 버린다.
- `hjKakaoAutoApply`는 사진 없는 요청을 먼저 처리하고 사진 확인은 최대 10초 기다린다. 사진 도구 실행 직전과 응답 뒤에 새로 빠진 사진 이름을 확인한다. 적용 중 받은 가장 새 응답은 다음에 처리한다.
- 전체 스캔 중 숨김·닫기와 예약 기기 저장은 앱 저장 잠금 안에서도 목록 쓰기를 미룬다. 견적·접수함 등의 명시적 기기 저장은 v637과 같다. 미뤄진 예약 저장은 창 닫기 경고에 남는다.
- 부팅·화면 복귀·저장 충돌에서 확인한 서버 리비전을 이 창에 기억한다. 서버가 더 최신이거나 저장 충돌 상태이면 증분 읽기와 자동 ZIP을 미룬다. 자동 ZIP은 중계의 첫 최신본 확인도 기다린다. 검사 `tests/autoscan-v638.e2e.js` · `tests/autoscan-v638.unit.js` · `HJ_V638_MUTATION`.

## 2026-12-04 v637 `hyeonjang-v637-chatdate` — 카톡 가져오기는 없는 날짜·시각을 막고, 복사한 PC 메시지·점으로 쓴 숫자 이어 줄과 사진의 현장 연결을 지킨다(날짜 머리줄 월·일 1~2자리). 접수함은 현재 창·세션의 최신 목록을 쓴다. 판정 응답을 받으면 요청 ID를 비우고, 성공하면 창을 닫았어도 보낸 메모를 비운다. 만료 시 메모를 남긴다. **12/5 4차** — 판정·목록은 서버 갱신 시각과 요청 순번으로 늦은 답을 거르고, A/S 현장 선택을 지킨다. 등록 뒤 승인 실패는 재로그인 뒤에도 한 번 알린다. 구분선 없는 날짜 머리줄은 월·일 범위와 다음 줄(메시지·'…님이 들어왔습니다' 알림 줄)을 확인한다. 검사 `tests/chat-date.unit.js` · `tests/leadinbox-session.unit.js` · `HJ_V637_MUTATION`.

## 2026-12-01 v636 상담 메모의 콜론 줄 — 메모 뒤 줄은 모두 메모(Gemini 교차 검토 지적)

12/1 코덱스가 맡긴 Gemini 4 Neon 검토가 찾고 Claude 가 코드로 확인. 만물웹 상담 글(`buildLeadText`)은 `메모:`(관리사무소 `문의 내용:`)를 **맨 끝 칸**으로 쓰는데,
`webWorkParse` 가 메모 뒤 줄을 라벨부터 보고 `방문: 오전` 같은 손님 글을 모르는 라벨로 거부했다(📥 붙여넣기·📬 접수함 둘 다 등록 불가).
- 이제 `lastKey==='memo'` 면 라벨·`[우리집 …]` 검사보다 먼저 메모로 잇는다. 예외 둘: 맨 끝 줄이 `접수번호:`(접수함 `leadInboxMailText` 가 붙임)면 접수번호(형식 틀리면 예전처럼 거부),
  `판정(승인·보류·거절)은 접수함에서:`(`WEB_WORK_MAIL_TAIL_RE` — 만물 접수함 새 문의 알림 메일 꼬리)부터는 버린다. 메모 뒤 `이름:`·`접수 경로:` 줄은 칸을 덮지 않고 메모 글.
- `메모:` 뒤가 비면 다음 줄부터 메모(비면 메모 없음) · 메모 줄은 40칸 제한에 안 셈(글자 1200·안전 검사는 그대로).
- 중복 ID(`webmail-<sha256>`)는 예전에 읽히던 글에서 그대로 — `WEB_WORK_FIELD_ORDER`·`webWorkCanonical` 안 바꿈(검사 ⑥이 v635 값으로 고정).
- 검사: 새 `tests/memocolon-v636.unit.js` 6/6 · 변이 `HJ_V636_MUTATION` 7개 모두 실패 · `HJ_V636_BASELINE=1771982` 는 ①~⑤ 실패 ·
  `web-work-bridge.e2e` 중복 라벨 경우는 메모 앞에 둠(메모 뒤 줄은 이제 메모 글).
- 12/1 날짜 시한폭탄 셋(main 에서도 떨어짐): `apt-stats.e2e` 지난달 '2026-06' 고정 → 오늘에서 셈 · `extraprogress-v346.e2e` 안 한 공정 '2026-12-01' 고정 → 30일 뒤 ·
  `salesbasis-v561.e2e` 발행 대조 끝날 `PYM-31`(11월엔 없는 날 → 0건) → 월 `PYM`.

## 2026-11-30 v635 넣은 내역서의 원본 확인값(stmt.sha256)·같은 이름 수정본 · 공사내역서 고객용 미수 안내

대표 승인(11/30). 예전엔 '이미 넣음'이 파일 이름뿐이라, 한 번 넣은 내역서를 같은 이름으로 고쳐(줄·금액) 다시 요청하면 '이미'로 처리됐다.
- 적기: `hjStmtApply` 가 넣은 원본(`plan.src`)의 견적 **모두**에 `q.stmt.sha256`(64자 hex · 새 최상위 키 없음 — `PAID_SERIALIZED_STATE_KEYS` 그대로).
  값은 📑 반영·파일 고르기 = 원본 바이트(`hjStmtReadFile`), `stmt_apply` = 원본 바이트 또는 카톡 승인 요청의 `a.sha256`(봇 칸 — `hjStmtStampSha`).
  확인 창에서 [반영]하면 줄이 다 이미 들어 있어도 적는다(`res.stamped` — 그 판을 대표가 봤다). 이름이 다른 수정본(`revFiles`)으로 금액만 바꾼 견적은 그 원본 것이 아니라 안 건드림.
- 보기(`hjStmtShaChanged` → `hjStmtApplyFind` 의 `changed`): 카톡 승인 요청(`__hjStmtTrustedArgs`)의 `a.sha256` 만 견준다. sha 가 적힌 견적이 없으면(v634 까지의 옛 견적) 이름 기준 그대로 '이미'.
  같으면 '이미', 다르면 `hjStmtApplyPrep` 이 읽어서 `hjStmtClassify`·`hjStmtRevisions` 로 금액 바뀐 줄·새 줄·새 파일에 없는 줄을 세어 **hold · fix `stmt_review`**(저절로 안 넣음).
  줄이 모두 그대로면 `same`. 요청함 [📑 반영 열기] → 확인 창(이미 든 줄은 건너뜀 · 금액 바꾸기는 안전판 먼저 — v583 그대로).
- v634 와의 관계: 바뀐 파일은 hold 라 `hjStmtApplyHeldGuard` 와 무관(줄 그대로인 봇 칸 `same` 은 가드가 PC 까닭을 봄) · 요청 뒤에 또 바뀌면 예전처럼 `fix pc`+`orig` ·
  폰 차단은 `fix pc` 일 때만이라 바뀐 파일(`stmt_review`)은 폰도 봇 칸으로 확인 창.
- **카톡봇은 아직 이름 기준**(`collect.unapplied()` — 넣은 이름은 후보에서 빠지고, 결재 열쇠 `stmt-apply:{name}` 가 이미 '넘김'이라 다시 못 올림). 봇 v1.9.35 에서
  현장웹 sha ≠ 파일 sha 면 후보로, 열쇠 `stmt-apply:{name}@{sha12}`, `stmt_changed` 가 접두로 거두기 — **v635 공개 뒤에**(v634 는 바뀐 파일을 '이미'로 처리해 버린다).
- 미수 안내(`hjStmtDunText`·`hjStmtDunSend`·`hjStmtDunView`): 받는 분 묶음이 **모두** `stmt.doc==='공사내역서'` 면(`hjStmtDunCustomer`) 고객에게 보낼 '공사 대금 안내'
  (공유 제목 `hjStmtDunTitle` · '담당자님'·현장 수·경과일 없음). 섞이면 예전 협력사 글. 묶음 기준(`stmt.to`)은 그대로.
- 검사: 새 `tests/stmtsha-v635.unit.js` 6/6 · 변이 `HJ_V635_MUTATION` 11개 모두 실패 · `HJ_V635_BASELINE=866220e` 는 ①에서 실패 · v631~v634 변이 88개 그대로 실패.
  앵커 고침: `stmtapply-v631` 'no-applied-check', `stmtsheets-v633` 'find-miss'.

## 2026-11-30 v634 카톡 승인 '안 들어간 까닭'·내역서 반영 손질 — v633 교차 검토(Gemini 4 Neon)가 찾은 6가지

v633(PR 246) 공개 뒤 대표가 Gemini 4 Neon(구독 · Antigravity CLI, 읽기 전용 plan 모드 — 대표가 직접 실행)에게 같은 변경을 검토시켰다. 지적 7개 중 6개가 코드로 확인됐고(Claude 가 v633 을 만들고 검토할 때 놓친 것) 이 판에서 고쳤다. 핀 `hyeonjang-v634-heldfix`.
나머지 1개(봇 sha256 교차 시험에 -0.0·작은 음수·외톨이 서로게이트가 없다)는 헛짚음 — 봇 `xlsxgrid._num` 이 -0.0 을 정수 0 으로, `sheets_json` 이 `0<abs(c)<1e-4` 를 음수까지 막고, 외톨이 서로게이트는 sha256 이 달라 기다림(PC)으로 안전하게 떨어진다.
- ① `hjStmtApplyHeldGuard`: 봇 칸으로 셈한 `same`(줄이 모두 이미 들어감)도 PC(dev folder)의 hold·fail 이 있으면 hold. 예전엔 폰이 처리로 표시해 PC 까닭을 지웠고, 카톡봇 `bot.py stmt_changed` 는 처리된(applied) 결재를 다시 올리지 않아 바뀐 내역서가 조용히 빠졌다. 원본으로 이미 넣은 이름(`F.applied` — via 없음)의 same 은 그대로 처리.
- ② 📑 반영 열기: `hjStmtApplyRead` 의 `{bad}` 에 `fix`(원본 바뀜·봇 칸 ≠ 원본·목록 크기 다름 = `pc`, 못 읽음 = `none`)와 원본을 읽었으면 `orig`(지금 원본을 읽은 결과).
  `hjStmtApplyPrep` hold 가 그 fix·orig 를 싣고, `hjStmtApplyFind` 의 miss 도 fix(목록에 없음 `pc` · 그 밖 `none`) — 예전엔 모두 `stmt_review` 라 PC 요청함 단추가 토스트만 되풀이했다.
  요청함 카드(`kakaoCard`): fix `pc`·st hold·이 기기 셈(`__hjStmtPrepOf`)에 orig 가 있으면(= 원본 있는 PC) 📑 반영 열기 단추. `hjStmtApplyReview`: `!R.r&&R.orig` 면 토스트 '… — 지금 원본으로 열어요' + 원본으로 확인 창(대표가 금액을 보고 [반영]).
  폰: 봇 칸(`via:'bot'`)인데 `opts.reqId` 의 적힌 까닭이 PC hold·fix `pc` 면 확인 창을 열지 않는다(낡은 봇 칸으로 넣으면 이름이 '이미 넣음'이 돼 바뀐 파일이 다시 안 들어감). PC 까닭이 `stmt_review`(현장 후보 여럿 등 — 봇 칸 = 원본)면 폰도 연다. clfix 가 `reqId:q.id` 를 넘긴다.
  카톡봇 FIX_TEXT['pc'] 는 '만물 폴더가 연결된 PC 현장웹을 열어 두기' 그대로(원본이 바뀐 요청은 봇이 10분 안에 거두고 새 결재로 올리므로 오래 남지 않는다).
- ③ `hjKakaoHeldSave` 50개 상한: 이미 적힌 id 를 먼저 남기고(그다음 새것부터), 바뀐 게 있는지는 자른 뒤 적힌 것과 견줘 정한다. 예전엔 51번째가 차례마다 새 at 으로 들어와 옛 것을 밀어내 1~5분마다 끝없이 저장했다(v633 ④ 검사는 한 번만 돌려 못 봄).
- ④ `hjKakaoHeldShown`: 이 기기 셈에 까닭이 없어도 적힌 것이 `fail` 이면 그것을 보인다 — 넣다가 실패한 요청이 요청함에서 '저절로 들어가요'로 보였다.
- ⑤ `hjKakaoHeldKeep`: 폰(nofolder)의 `tool`(옛 판이라 모르는 도구)·`fail`(기기마다 글이 다름)은 PC(folder)가 적은 것을 덮지 않는다(두 기기가 번갈아 덮어 저장이 이어지지 않게). `old` 는 예전처럼 덮음(어느 기기든 같은 사실).
- ⑥ `hjStmtApplyRead`: 원본은 열었는데 `ensureXLSX` 만 실패하면 원본 바이트 sha256 이 요청과 같을 때만 봇 칸(같은 바이트에서 봇이 읽은 칸) — 다르면 hold fix `pc`. 예전엔 원본을 버리고 대조 없이 봇 칸으로 넣었다.
- 검사: 새 `tests/heldfix-v634.unit.js` 6/6(변이 `HJ_V634_MUTATION` 10개 모두 실패 · `HJ_V634_BASELINE=5e07756`(v633) 은 ①에서 실패). 바뀐 기존 검사: `stmtsheets-v633` ⑤ PC 원본 바뀜의 fix `stmt_review`→`pc`, 변이 `guard-off` 앵커.
  v633 변이 32개(kakaostatus 18 · stmtsheets 14)도 v634 코드에서 그대로 모두 실패.
- 교차 검토 방법(다음 PR 도): 공개 저장소를 `Documents\neon\hyeonjang` 에 받아 `.ai/`(git 제외)에 변경분·`review_request.md` 를 두고, 대표가 터미널에서 `agy -p … --model gemini-4-neon-high --mode=plan` 을 직접 실행 → `.ai/review.md`.
  **Claude 는 agy 를 실행하지 않는다**(Antigravity 소비자 약관 — 제3자 에이전트가 감싸 부르는 것 금지). 고객 자료·카톡봇 폴더·설정은 Neon 에 보내지 않는다. 큰 파일 주의: index.html(5.7MB)은 Neon 이 통째로 못 읽었고 AGENTS.md 는 규칙 파일로 앞 24KB 만 읽힌다.

## 2026-11-29 v633 📲 승인은 카톡 한 곳 · 📑 내역서 반영은 만물 폴더 없이도(카톡봇이 읽은 칸)

대표 승인(11/29) — 카톡봇 v1.9.33(같은 날 공개)과 한 묶음. ① **대표 승인은 카톡 '승인 N' 한 곳**: 🤖 클로드 요청함은 카톡봇이 승인 도장을 찍은 요청에 ✓ 를 다시 묻지 않는다. ② **내역서 반영(stmt_apply)은 PC 만물 폴더 권한 없이도**: 카톡봇이 PC 에서 엑셀을 읽어 요청에 칸을 실어 보내면 폰 현장웹도 넣는다. 핀 `hyeonjang-v633-kakaostatus`.
- 카톡 승인 요청 = 드라이브 요청 파일의 요청 중 id `kb-…` · `approved.via` 가 `HJ_KAKAO_AUTO_VIA`(kakao·옛 manager — 그대로) (`hjKakaoStamped`). 요청함(`claudeInboxView`, 링크가 아닌 결과 `r.via!=='link'`)은
  카톡 승인 요청이면 '📲 카톡에서 승인됨 · 저절로 들어가요' 또는 '⏸ 안 들어간 까닭: …' + 고치는 단추 하나(`.clfix` — 📑 반영 열기 `stmt_review` · 📁 만물 폴더 권한 허용 `folder`(누른 자리에서 requestPermission → 연결 안 됐으면 `setMountedDirectory`+`scanDir` → 다시 읽어 `hjKakaoAutoApply`) · 새로고침 `reload`) 또는 글(`HJ_KAKAO_FIX_TEXT`).
  도장 없는 드라이브 요청은 '카톡 결재 없이 들어온 요청 — 넣지 않아요' + [치우기](`.clclr` — claudeDone 만). **링크·붙여넣기(?hjreq=)는 예전 그대로 [✓ 승인·적용]·[건너뛰기]**(대표가 직접 붙여 넣은 것). 취소는 카톡 '거절 N'(봇이 파일에서 뺀다).
  카톡 승인인데 이 현장웹이 모르는 도구(새 봇 도구)는 `claudeInboxFetch` 가 `r.unknown` 으로 남겨 '⏸ … 새로고침' 줄로 보인다.
- 안 들어간 까닭 → `state.aiOps.claudeHeld = {요청 id: {st, why, fix, at, dev}}` — 카톡봇 `mmbot/sites.py held_of`·`approvals.FIX_TEXT` 가 읽어 카톡 글에 '까닭 → 고치는 법'을 붙인다(열쇠를 바꾸면 봇도 같이).
  st `wait`(원본·사진·시계)·`hold`(애매함)·`fail`(넣다가 실패)·`old`(승인 7일 지남 → `reapprove`)·`tool`(이 현장웹이 저절로 못 넣는 도구 → `reload`) · fix `stmt_review`·`folder`·`pc`·`photos`·`reload`·`name`·`reapprove`·`none` · why 는 `hjStmtApplyMask`·120자 · dev `folder`(만물 폴더 핸들 — `state.dirHandle` 또는 기억한 `lastDir`)·`nofolder`.
  내역서 wait 의 fix: 폴더 핸들이 있는데 연결 안 됐거나 read 권한이 없으면 `folder`, 아니면 `pc` · 오래된 창이면 `reload`. 계산은 `hjKakaoHeldPlan`(읽기만 — 요청함 화면도 같은 셈) · 적기는 `hjKakaoAutoApply` 끝의 `hjKakaoHeldSave` 만.
  **맨 위 키를 새로 만들지 않는다**(유료 저장 경로가 `PAID_SERIALIZED_STATE_KEYS` 정확 목록을 본다) — aiOps 가 없으면 `{enabled:false, claudeHeld:{}}`(운영 루프를 켜지 않음), 적을 것이 없으면 만들지 않음.
  합치기 `hjKakaoHeldKeep`: 폰(nofolder) wait 는 hold·fail·PC wait 를 안 덮고, 폰이 봇 칸으로 셈한 hold 도 PC(folder) hold·fail 은 안 덮는다(두 기기가 번갈아 덮어 저장이 이어지지 않게) · st·why·fix 가 같으면 안 적음(at 도 그대로 — 1~5분 깨우기에 저장 없음) ·
  처리한 id·요청 파일에서 빠진 id 는 받기에 성공한 차례에 지움 · 50개(새것부터) · 한 번에 넣는 10건을 넘은 요청은 안 적음(다음 차례) · 넣다가 실패하면 `fail`(내역서는 fix `stmt_review`).
- 첫 화면 줄(`hjClaudeInboxNoticeData`·`Inner`): 알림 요약에 `s:1`(카톡 승인) — 곧 저절로 들어갈 카톡 승인 요청은 줄에 안 그림 · 까닭이 적힌 것은 '📲 카톡에서 승인한 요청 N건이 아직 안 들어갔어요' + [까닭 보기] · '승인을 기다려요' 는 도장 없는 요청만(`plain`). `n` 은 예전처럼 대기 요청 모두. ✕ 는 보이던 것만 숨김.
- 내역서 칸(`args.sheets`): 봇 args `{file, sha256, size, mtime, sheets:[{name,grid}], sheetsSha256, reader}` · 못 실으면 `{file, noSheets}` · 봇 설정 `stmtGrids` 가 꺼져 있으면 `{file}` 뿐(예전 길 — 원본이 있는 PC).
  `hjStmtArgSheets` 가 확인: 카톡 승인 요청의 args 만(`__hjStmtTrustedArgs` — 링크·붙여넣기·AI 비서 인자의 칸은 무시) · `reader === HJ_STMT_GRID_READER`('mmbot-xlsxgrid/sheetjs-'+`HJ_STMT_SHEETJS`) 이고 `_CDN.xlsx` 가 그 판 ·
  sha256 64자 · 시트 1~20 · 행 5000·열 200 · 셀은 글자·유한 수·참거짓·null · JSON 256KB · `sheetsSha256 === documentHash(UTF-8 JSON.stringify(sheets))`(봇 파이썬 json.dumps(ensure_ascii=False, separators) 와 같은 글 — 검사가 봇이 만든 값으로 확인).
  `hjStmtReadFile` = `hjStmtReadSheets`(칸) + `hjStmtParse`(같은 결과). `hjStmtApplyRead(f,a)`: 원본을 열면 원본이 정본 — args sha256 과 다르면 hold '원본이 요청 뒤에 바뀌었어요', 봇 칸과 다르면 hold(+console.warn) · 원본이 없으면 봇 칸(`via:'bot'` — 목록의 같은 이름 파일 크기가 다르면 hold) · 둘 다 없으면 wait(까닭에 noSheets·칸 문제).
  `hjStmtApplyFind`: 이 기기 목록에 없어도 카톡 승인 요청에 칸이 있으면 `{f:null}`(양식 이름 제외) · 이미 넣은 이름·같은 이름 둘은 그대로. 저절로 넣는 규칙(`hjStmtApplyPlan` why — 이미 있는 현장만·금액 바꾸기 없음·경고 없음·합계 줄·안전판 먼저)은 그대로.
  `hjStmtApplyHeldGuard`: 봇 칸으로 넣으려는 기기는 PC(dev folder)가 그 요청에 hold·fail 을 적어 두었으면 저절로 넣지 않는다(PC 가 원본과 견줘 바뀐 것을 찾은 경우). 미리보기에 '카톡봇이 읽은 내용으로 넣어요'.
- SheetJS 판을 올리면 **봇 `mmbot/xlsxgrid.py` SHEETJS·읽기 규칙도 같이** — 안 그러면 reader 가 달라 칸을 안 쓰고 PC 원본을 기다린다(`tests/stmtsheets-v633.unit.js` ①이 판 셋·읽기 옵션을 핀으로 본다).
- 검사: 새 `tests/kakaostatus-v633.unit.js` 8/8(변이 `HJ_V633_KAKAO_MUTATION` 18개 모두 실패) · `tests/stmtsheets-v633.unit.js` 9/9(변이 `HJ_V633_SHEETS_MUTATION` 14개 모두 실패 — 봇 파이썬이 만든 args·진짜 SheetJS 칸·이스케이프 sha256 교차 · C 회귀 공사내역서 두 장).
  기존 카톡 자동 반영·요청함 검사(v614·v617~v621·v624·v625·v630~v632)의 변이 190개도 v633 코드에서 그대로 모두 실패.
  시험 자료 `tests/fixtures/stmtgrid-v633/`(합성 — 카톡봇 시험 엑셀 3개·진짜 SheetJS 칸·봇 args·봇이 만든 공사내역서 칸(공급자 칸 가짜)). 바뀐 기존 검사: stmtapply-v631 ⑧(✓ 는 링크 요청에서) · claude-inbox.e2e(드라이브 ✓ 없음·[치우기], 상업 ✓ 는 링크) · claudeinbox-notice-v614.e2e ④⑤([치우기]).
- 안 한 것: 넣은 견적에 `stmt.sha256` 남기기(같은 이름 다른 내용 알아보기) · `mark_schedule_skipped` · 문의 경로(leadSrc·협력사) · stmt_apply 의 data(내용 직접) — 따로.

## 2026-11-29 v632 📑 공사내역서(고객에게 직접 내는 내역서)도 작업내역서만큼 알아보기

대표 요청(11/28~29) "공사 내역서를 반영에 더 잘 인식 되게해줘". 공사내역서 = 제목 '공 사 내 역 서' · 수신 '귀하'(이름 없음) · 현장명('단지 동 호') · 공사일자(줄 모두 같은 날) · 작성일자 · 표 `순번|공정|항목|규격/비고|단위|수량|단가|금액` · '합 계 (금액 합계)' · 오른쪽 공급자 칸. v631 까지 줄·합계·날짜·현장은 맞았지만 문서가 늘 '작업내역서', 받는 분이 비어(📑 장부·카톡봇 수금 '거래처 미기재') 들어갔다. 핀 `hyeonjang-v632-gongsastmt`.
- `hjStmtParse` 반환에 `doc`(시트 맨 위 6줄 제목 '공사/작업 내역서' → 없으면 파일 이름에 '공사내역서' → 아니면 '작업내역서'). 📑 확인 창(`hjStmtReview` — 제목 '📑 공사내역서 반영'·토스트도)·`hjStmtApplyPlan`(stmt_apply)·견적 `stmt.doc` 가 이 값.
- 받는 분 `to`: 수신·받는 분 칸(끝 '귀하'·'귀중'·'님 귀하' 뗌 `HJ_STMT_HONOR_RE`) → **공사내역서면** 현장명 → 파일 이름의 현장 부분(`hjStmtFileSite`). 작업내역서는 예전 그대로(파일 이름 '_거래처').
  고정 이름('고객(직접)')을 쓰지 않는 까닭: 📑 장부 거래처별 남은 돈·📋 미수 안내 글(`hjStmtDunGroups` — `to` 로 묶음)·카톡봇 `mmbot/collect.py` byTo 가 모두 `stmt.to` 로 묶는다 — 고정 이름이면 다른 고객들 내역서가 한 묶음·한 안내 글이 된다. 고객마다 현장명이 곧 거래처.
- 머리글 위 칸 `after()`: 이름표 뒤가 비어 다음 칸이 이름표(`HJ_STMT_HEAD_LABEL_RE`)나 공급자 칸(`HJ_STMT_SUPPLIER_RE` 공급자·사업자·주소·TEL …)이면 값 없음 — 예전엔 수신이 비면 받는 분 '공급자: …', 현장명이 비면 위치 '사업자번호: …'(→ 엉뚱한 새 현장), 협력사 양식 받는 분이 비면 '작성일'.
- 공사내역서에 위치 칸·현장명이 모두 없으면(시트 `locSrc==='work'`) 줄 위치 = 파일 이름의 현장 부분(없으면 '' → 위치 빈 줄 경고). 예전엔 항목 글자가 위치였다.
- 표: 항목이 빈 줄은 공정(`c.cat` 공정|공종) · 머리글 '품명'도 작업명 · 공정·규격/비고·수량·단위·단가는 줄의 `note`(확인 창 줄·견적 품목 규격 `hjStmtItemSpec` 에만 — ✏ 줄 고치기도 규격 뒤 note 를 남김). **저장 줄 모양 `{d,loc,work,amt}`·`hjStmtLineId` 는 그대로** — 공정을 작업명에 붙이지 않는 까닭(이미 넣은 공사내역서를 다시 넣을 때 두 번 잡히지 않게). 품목 수량은 여전히 1(`hjStmtQuoteEdited` 기준).
- 금액이 수량×단가와 1원 넘게 다르면 경고(값 없는 수식 칸을 SheetJS 가 0 으로 읽은 파일 — 예전엔 0원 내역서가 경고 없이 저절로 들어갈 수 있었다). '공급가액·부가세·합계' 줄에서 합계 = 줄 합 + 부가세 줄 · 부가세 줄 = 줄 합의 10%(반올림)면 `vatHint 'separate'` + 공급가 경고(합계 다름 경고 없음).
- 견적 제목 `hjStmtQuoteTitle`: 받는 분이 현장 이름으로 시작하면 ' · 현장' 을 빼고 '공사내역서 ○○마을 101동 1203호 11/20'(가상 견적 파일 '[견적서] …pdf' 도). 협력사 제목은 그대로.
- 이미 넣은 공사내역서: `applyData` 가 가상 견적 동기화 바로 전에 `hjStmtDocRelabel()` — `stmt.src` 가 '공사내역서…'이고 doc 가 예전 기본값('작업내역서'·없음)인 견적만 doc='공사내역서' · 빈 받는 분 = 줄 위치가 하나면 그 위치(= 현장명) 아니면 파일 이름의 현장 · 제목은 예전 꼴 그대로일 때만(가상 파일 이름도). 금액·줄 그대로 · doc 가 바뀌어 한 번만 · 오래된 창(`hjRefHealOk`)이 아니면 `markDirty` 한 번.
- 협력사 작업내역서 회귀: 실자료 3장(협력사 9/17·10/13·10/30)·통합본·양식 — 읽기·현장·계획·견적 제목/규격이 v631 과 같다(`r.doc='작업내역서'` 칸만 더해짐). 검사 `stmtimport-v526.e2e` 의 공사내역서 기대값만 바뀜(doc·to=현장명).
- 남은 것: 이미 넣은 공사내역서를 같은 이름으로 고쳐 저장한 파일은 '이미 넣음'(`hjStmtUsedSet` — 이름 기준)이라 stmt_apply 가 넣지 않는다 — 고친 금액은 ✏ 줄 고치기(`stmt_line_edit`)로. 📋 미수 안내 글은 고객에게도 '담당자님'·'작업내역서 미수 안내' 글귀 그대로.
- 검사 `tests/stmt-gongsa-v632.unit.js` 8/8(변이 `HJ_V632_MUTATION` 22개 모두 실패 · v631 기준 글은 ①에서 실패).

## 2026-11-28 배포 — 공개 직전에 이 커밋이 아직 main 머리인지 본다(옛 커밋이 새 공개를 덮지 않게)

11/28 만물웹(manmool)에서 PR 두 개가 6초 사이에 병합됐는데, GitHub 이 두 push 의 배포 실행을 10분쯤 늦게, 거꾸로(새 커밋 실행이 26초 먼저) 만들었다.
`concurrency: pages` 는 실행을 **만들어진 순서대로** 하나씩 돌리므로 새 커밋이 먼저 공개되고, 기다리던 옛 커밋 실행이 그 뒤 검사를 마치고 옛 트리를 덮어 공개했다
(새 PR 내용이 수동 실행 전까지 빠짐). 현장웹도 같은 `pages` 묶음·`cancel-in-progress: false` 라 같은 일이 날 수 있다. 앱(index.html) 변경 없음 — 판 번호 그대로.
- `Stage public site allowlist` 뒤·`Upload site artifact` 바로 앞에 `Check this commit is still the head of main`(id `head` · `scripts/pages-head-guard.mjs`):
  main 머리(API `commits/main` 세 번 → 안 되면 `git ls-remote`)가 이 실행의 커밋과 다르면 `publish=false` — 로그 `main moved on to <sha> — newer run will publish`.
  그 커밋의 실행이 이 커밋까지 든 새 트리를 공개한다. 머리를 못 읽으면 `publish=true`(예전처럼 공개). 스크립트는 늘 0 — 건너뛴 실행은 'success', 공개 세 단계만 skipped.
- 올리기·기다리기·공개 세 단계는 `if: steps.head.outputs.publish != 'false'` 하나만(출력이 없으면 공개 — `== 'true'` 로 쓰면 확인 못 할 때 공개가 빠진다).
  검사 단계에는 조건을 더하지 않았다. 머리 확인 이름에 'Deploy to GitHub Pages' 를 넣지 마라(카톡봇 규칙 — 11/24 기다리기 단계와 같음).
- `cancel-in-progress: true` 로는 못 막는다 — 나중에 만들어진 실행(이번엔 옛 커밋)이 먼저 것을 끊어 오히려 옛 커밋만 남고, 공개 중인 실행까지 끊긴다. false 그대로.
- 수동 실행(workflow_dispatch, main)은 그때의 main 머리를 돌리므로 그대로 공개된다.
- `scripts/verified-tree.mjs` 의 '마지막 성공 배포'에 공개를 건너뛴 실행도 들어간다 — 그 실행도 검사는 다 통과했으므로 ②(검사 장치가 바뀐 뒤 배포 쪽 전체 검사 한 번)의 뜻은 같다(주석만 더함).
- 남은 틈(바꾸지 않음): 묶음의 대기 자리는 하나라, 기다리던 새 커밋 실행이 더 늦게 만들어진 옛 커밋 실행에 밀려 취소되면 새 커밋은 아무도 공개하지 않는다
  (예전에도 같은 경우 옛 커밋이 공개됐다 — 사이트가 뒤로 가지는 않는다). 카톡봇이 취소된 배포를 알리면 main 수동 실행으로 푼다.
- 검사: 새 `tests/pages-head-guard.unit.js` 5/5(판단 · 머리 읽기 · 127.0.0.1 가짜 API+임시 저장소로 실제 명령 · 워크플로 구조 · 변이 15종 파일 안에서 모두 잡음).
  `tests/deploy-wait.check.js` ③⑤(기다리기 조건은 올리기와 같은 머리 확인 조건 하나만 · 변이 3종 더함) · `tests/verified-tree.unit.js` ③(올리기·공개는 머리 확인 조건만 허용) ·
  `tests/mutation-anchors.check.js` 대상에 `scripts/pages-head-guard.mjs`.

## 2026-11-28 v631 🤖 요청함 '내역서 반영'(stmt_apply)

대표 결정(11/28 "반영 도구 만들어") — 📑 작업내역서 장부의 '아직 안 넣음' 작업·공사내역서 엑셀을 대표가 손으로 [📑 반영] 하던 것을 카톡봇·Claude 가 요청(결재)으로 올리면 현장웹이 넣는다. 핀 `hyeonjang-v631-stmtapply`.
- 도구 `stmt_apply`(AI_TOOLS 174종·AI_WRITE·AI_ALWAYS_CONFIRM·HJ_KAKAO_AUTO_TOOLS): args `{file: "<'아직 안 넣음'에 보이는 파일 이름 그대로>.xlsx"}`. 파일 id 는 쓰지 않는다(`state.files` id 는 불러올 때마다 `uid()` — 기기마다 다름).
- 원본이 있어야 한다: `hjStmtApplyRead` = [📑 반영](`hjStmtImportFromFile`)과 같은 `getFileOf` → `hjStmtReadFile`(같은 읽기). 이 기기에서 못 열면(폰) `wait` — 카톡 승인 반영은 `hjKakaoUnitReady` 가 고르지 않아 요청함에 남고 PC 가 넣는다(사진 도구의 이틀 기다림 없음 — 원본 없이는 절대 안 넣음).
- 계획 `hjStmtApplyPlan` = 📑 확인 창 기본값 그대로(`hjStmtGroups` 기본 현장 · 받는 분·작성일·부가세는 파일에서 · `exclude []`). 저절로(카톡·AI 비서) 넣는 것은 `why` 가 빌 때만: 내역서 경고(`r.warn`) 없음 · 합계 줄 있음 · 작성일이 미래 아님 · 작성일보다 늦은 작업 날짜 없음 · 위치 묶음마다 점수 `HJ_STMT_APPLY_MIN`(0.5) 이상 후보가 딱 하나이고 그게 기본 선택(이미 있는 현장 — `__new__` 새 현장은 안 함) · 금액만 바뀐 줄(`hjStmtClassify().rev` — `hjStmtRevisePlan` reps 의 출처) 없음 · 같은 이름 파일 하나뿐.
- `hjStmtApplyPrep` 상태: `same`(이미 넣음 `hjStmtUsedSet` — 원본 없이도 · 줄이 모두 이미 듦) · `wait`(원본 못 엶·오래된 창) · `hold`(애매함 — why) · `auto`. 카톡 반영은 `hjStmtApplyPrepAll` 로 미리 셈(WeakMap `__hjStmtPrepOf`) → `hjKakaoUnitReady`(wait 거름)·`hjKakaoAutoCanWrite`(hold 거름) → 안전판 → `aiToolRun` → `hjStmtApplyRun`(다시 셈, auto 아니면 throw, `이미` 면 건너뜀으로 셈).
- 요청함 ✓ 는 저절로 넣지 않고 `hjStmtApplyReview` → 📑 확인 창(`hjStmtReview(r,{snapLabel,onApplied})`)을 연다 — 대표가 [반영]해야 처리로. 원본이 없으면 토스트·요청이 남음. 이미 넣은 내역서는 처리로만.
- 미리보기 `hjStmtApplyPreview`(요청함 화면·AI 비서 확인 카드가 먼저 원본을 읽어 10분 메모): 파일·받는 분·작성일·합계·줄·현장·견적이 따로 있는 현장·저절로 넣는지(아니면 까닭). 전화번호는 `hjStmtApplyMask` 로 모두 뒷 4자리.
- 카톡 반영의 미리 셈은 한 번에 `HJ_STMT_APPLY_PREP_MAX`(50)건 — 10이면 애매한 요청 10건 뒤의 좋은 요청이 밀렸다(검사 ③). 줄을 하나도 못 읽은 파일은 `same` 이 아니라 `hold`.
- 검사 `tests/stmtapply-v631.unit.js` 8/8(변이 `HJ_V631_MUTATION` 24개 모두 실패 · v630 기준 글은 ①에서 실패).

## 2026-11-28 v630 📝 카톡 승인 메모(add_note) 저절로 반영

대표 승인(11/28 "위 내용 진행") — 카톡봇 결재로 승인한 메모 요청(의뢰 내용·시공 내용 메모)이 `add_note` 가 `HJ_KAKAO_AUTO_TOOLS` 에 없어 🤖 클로드 요청함에서 ✓ 를 기다렸다. 핀 `hyeonjang-v630-noteauto`.
- `HJ_KAKAO_AUTO_TOOLS.add('add_note')` — 메모 더하기만(지우거나 고치지 않음). `add_note` 는 원래 `SAFE_AUTO`·`AI_WRITE`, `AI_ALWAYS_CONFIRM` 에는 넣지 않음. 다른 문(카톡·관리 프로그램 승인만 · 7일 · 링크·붙여넣기 절대 아님 · 직원·체험·오프라인 안 함 · 넣기 전 안전판)은 그대로.
- `hjKakaoAutoCanWrite`: 글(text)이 글자이고 앞뒤 빈칸을 빼도 남으며 `HJ_KAKAO_NOTE_MAX`(4000)자 이하 · 현장(project)은 없거나 글자일 때만 고름(`aiAddNote` 는 빈 글에 throw 없이 {오류} 를 돌려줘 처리로 표시될 뻔). 못 고른 요청은 요청함에 남음.
- `hjKakaoAutoApply`: 같은 현장(앞뒤 빈칸 무시 · 현장 없음끼리도)에 같은 글(앞뒤 빈칸 뺀 것) 메모가 이미 있으면(`hjKakaoNoteHas` — 대표가 손으로 먼저 적었거나 같은 묶음에 두 번) 넣지 않고 처리로만('이미 있던 n건은 건너뜀').
- 요청함 이름표 '메모 기록'·미리보기는 그대로. 검사 `tests/noteauto-v630.unit.js`(변이 `HJ_V630_MUTATION`).

## 2026-11-27 v629 🤖 요청함 '내역서 줄 고치기'(stmt_line_edit)

대표 요청(11/27) "고쳐줘" — v628 공개 뒤 9/17 누수나라 내역서 ⚠ 4줄('10/15' → 실제 9/15)을 Claude 가 대신 고치게. Claude 는 현장웹 자료를 요청함(결재)으로만 바꾼다. 핀 `hyeonjang-v629-stmtfix`.
- 도구 `stmt_line_edit`(AI_TOOLS·AI_WRITE·AI_ALWAYS_CONFIRM·HJ_KAKAO_AUTO_TOOLS): items [{src, project, d, work, loc, amt, to_d, to_amt, skip}] 최대 50줄.
- `hjStmtFixResolve`: 원본 파일·현장이 같은 내역서 견적에서 작업명이 같고 날짜·금액이 지금 값이나 파일 원래 값(d0·amt0)과 같은 줄, 여럿이면 위치까지 — 하나가 아니면 못 찾음.
- `hjStmtFixApply`: 줄마다 v628 `hjStmtLineEditPlan`(✏ 와 같은 막기) → `hjStmtLineEditWrite`(✏ 저장과 같이 쓰는 쓰기). 이미 그 값이면 '이미'. 한 줄도 못 고쳤는데
  못 찾은·막힌 줄이 있으면 throw(요청함에 남음). 안전판은 부르는 쪽(카톡 승인 반영·요청함 ✓). 카톡 승인 반영(`hjKakaoAutoCanWrite`)은 고칠(또는 이미 그 값인) 줄이 하나라도 있을 때만.
- 미리보기 `hjStmtFixPreview` · 답 줄 `aiResultBrief`. 검사 `tests/stmtfix-v629.unit.js`(변이 `HJ_V629_MUTATION`).

## 2026-11-27 v628 📑 내역서 월 = 작업한 날 · 내역서 줄 고치기(날짜·금액·미포함)

대표 요청(11/27) "현장웹에 내역서가 월 분류가 잘못되었어 내역서에 미 포함 이나 금액 수정 기능 추가해줘". 핀 `hyeonjang-v628-stmtedit`.
- 월: 내역서 탭(📅 월별 매출·이번 달·지난달·올해)과 브리핑 💰(`hjStmtMonthSales`)는 `hjStmtEntries` 한 벌 — 견적마다 `hjStmtQuoteMonths`로 **줄의 작업 날짜** 달 조각
  (조각 합 = 그 견적 매출, 나머지 원은 큰 달부터). 10/13 내역서의 9/21 작업 = 9월. 작성일보다 늦은 작업 날짜(9/17 내역서 '10/15' — 실제 9/15 오기)는
  `hjStmtLineOdd` → 작성 월로 세고 ⚠ 날짜 확인(월 목록 줄·장부 줄·내역서 보기). 부가세·세무사 xlsx·대시보드의 매출 한 벌 `hjSalesEntries` 는 작성일 그대로.
- 줄 칸(새 최상위 키 없음): `skip`(미포함 — 합계·매출·받을 돈에서 빠짐, 줄은 남김) · `d0`·`amt0`(처음 고칠 때 파일 값, 파일 값으로 되돌리면 지움) · `edAt`.
  금액은 `hjStmtLineAmt`(미포함 = 0) 하나로 — `hjStmtReprice`·`hjStmtAppend`·`hjStmtQuoteEdited`·내역서 보기 줄 합계.
- 📄 내역서 보기 줄마다 [✏] → `hjStmtLineEditView` → `hjStmtLineEditPlan`(쓰기 전 모두: 오래된 창·견적 작성 화면에 열림·손으로 고친 견적·날짜 꼴·미래·금액 꼴·바뀐 것 없음)
  → `hjStmtLineEditSave`(🛡 안전판 '작업내역서 줄 고치기 전' → 다시 셈 → 줄·품목 단가·stmt.total·가상 견적 파일·비고 '[내역서 줄 고침]').
  받은 돈이 새 합계보다 많아져도 막지 않고 알림(v589 '돈은 메모용' — 입금 기록 그대로, 장부·보기에 '받은 돈이 n원 많아요').
  작성일보다 늦은 날짜 줄은 한두 달 앞 같은 날 무렵에 그 현장 사진이 있으면 그 날을 권한다(`hjStmtLineDaySuggest` — 없으면 권하지 않음).
- 같은 파일 다시 넣기(`hjStmtClassify`)는 파일 원래 값·지금 값 둘 다로 알아본다(날짜 고친 줄·미포함 줄이 새 줄로 두 번 들어가지 않게). v583 수정본으로 금액을 바꾸면 `amt0` 를 지운다.
- 내역서에 아직 없는 작업(v566): 미포함 줄은 청구 안 한 일, 날짜는 고친 날짜. 현장 화면 내역서 칸: 미포함 줄 표시.
- 독립 검토 반영: 할인(마이너스) 줄은 금액을 그대로 두면 날짜·빼기 됨 · 수정본 금액이 미포함 줄에 닿으면 `hjStmtRevBlock` 이 기본값을 막고(고르게) 바꾸면 skip 을 지움 ·
  안전판은 10분에 한 번(`__hjStmtEditSnapAt`) · 파일에 미래로 적힌 날짜는 그대로 두면 됨 · 금액 칸은 숫자·쉼표·원·빼기만 · 현장 없는 줄은 ⚠ 단추 없음.
  남긴 것(드묾): 원래 값 열쇠(d0)가 남아, 뒤 파일에 오기 날짜와 똑같은 위치·작업·금액·날짜 줄이 진짜로 오면 '이미 든 줄'로 본다.
- 검사 `tests/stmtedit-v628.unit.js`(변이 `HJ_V628_MUTATION`) · `tests/stmtedit-v628.e2e.js`(`HJ_V628E_MUTATION`) · stmttab-v565·stmtrevise-v583·briefslim-v564 기준 글을 새 줄로.

## 2026-11-26 v627 🏢 현장 방문 묶음을 동·호수별로

대표 요청(11/26) "동호수가 다르면 사진 분류해줘"(월평타운 11/26 방문 한 묶음에 106동 806호 19장 · 105동 905호 18장). 핀 `hyeonjang-v627-unitsplit`.
- `clusterPhotos` 끝에 `hjClusterSplitUnits` — 한 묶음에 연결된 동·호수(aptUnitForPhoto)가 둘 이상이면 동·호수마다 묶음(그 동·호수 첫 사진 순), 연결 없는 사진은 맨 뒤 한 묶음
  (짐작해 붙이지 않음 — hjClusterUnits 원칙). 하나뿐이면 그대로. 새 묶음 칸은 clusterPhotos 와 같음(first·last·앵커 = 첫 GPS·표시 좌표 = 마지막 GPS).
- `groupRevisits`: 같은 `_partKey`(나눈 묶음)는 재방문 한 번. `hjClusterUnitHTML`: 나누고 남은 묶음은 '🏢 동·호수 미지정 n장'.
- 캐시 열쇠 photoFingerprint 는 v610 부터 _aptUnit 을 담아 연결이 바뀌면 다시 나눈다. 사진 기록은 바꾸지 않는다(읽기만).
- 검사 `tests/unitsplit-v627.unit.js`(변이 `HJ_V627_MUTATION`).

## 2026-11-26 v626 🗂 한 달 지난 사진 ZIP 안을 동·호수 폴더로

대표 요청(11/26) "한달 지난 사진 동호수 분류가 안되어 있어 동호수를 파일로 분류해서 넣어서" · 결정 '둘 다 해줘'(ZIP 정리 + 앞으로 보관도). 핀 `hyeonjang-v626-pzunit`.
- `hjPzEntryDir(day,unit)` — 동·호수(세대·공용 구역 이름, hjPzMeta 의 unit = aptUnitForPhoto 로 연결된 것만)가 있으면 ZIP 항목을 `<동·호수>/<촬영일>/<이름>`, 없으면 예전 `<촬영일>/<이름>`.
  csv '압축 안 파일'이 새 이름이라 되살리기·덧붙이기·요약은 그대로. v611 원본 ZIP 바꾸기(hjPzMigratePart)는 옛 이름 유지.
- 이미 있던 ZIP 43개(974장)는 클로드가 PC 에서 같은 꼴로 다시 씀(11/26): 동·호수 520장 폴더로 · csv 동·호수 빈 칸 140 채움(현장웹 연결 22 · 같은 날 작업 이력 한 세대 118 — 대표 확인) ·
  원래 ZIP 22개는 `_백업\클로드\사진보관_원본_20261126`. 118장의 현장웹 연결은 카톡봇 결재(apt_unit_link) 1037~1046.
- 검사 `tests/photozip-unit-v626.unit.js`(앱 스크립트 VM · 변이 `HJ_V626_MUTATION`) · `photozip-v612.e2e.js` A1(101동 501호) 기대 이름을 새 꼴로.

## 2026-11-25 v625 📋 작업일지 적기 요청(report_worklog) · ⏸ 안 쓰는 메뉴 더 접기(⑮) · 🧹 첫 화면 단계 정리 한 줄(④)

대표 결정(11/25 개발 품목 ④·⑤·⑮). 핀 `hyeonjang-v625-worklog`(index.html `APP_BUILD` · sw.js `C` · tests/version-sync.check.js `TARGET_BUILD`). 새 저장 키 없음 · AI_TOOLS 172종.
- **H1 `report_worklog {items:[{project, date:'YYYY-MM-DD', text, photos?}]}`(최대 `HJ_WORKLOG_MAX`=50줄) — 카톡봇과의 약속(도구 이름·args·답 칸이 정확히 같아야 한다)**:
  카톡봇이 모은 끝난 작업 보고를 결재(카톡 승인)로 지난 일정의 📋 작업 보고(`schedule[].report`)에 적는다. 옛 `add_worklog`(aiAddWorkLog → workLogSave)는 그대로 둔다 — 카톡 자동에 쓰면
  못 찾음이 {오류} 답이라 처리로 사라지고 · 현장 찾기가 느슨하고 · 두 번 하면 두 번 붙고 · 일정이 없으면 '작업일지' 새 일정을 만들어(파수꾼이 구글 캘린더로 보냄) 새 엄격 도구를 만들었다.
  · 현장은 정확히 같은 이름이 하나일 때만(보관 현장도 이름이 하나면 적는다) · 그 현장 일정 가운데 그 날짜를 덮는 것(`hjSchSpan` — 여러 날 공정 포함 · 💰·세금 자동 일정(`hjPrepOtherOk`)·꼴이 깨진 보고는 뺀다).
  · 일정 고르기(검토 뒤): `hjWorklogScheds` 는 하루짜리 먼저·여러 날 공정은 뒤 · 같은 무리는 시각 차례 · 그다음 원래 차례. `hjWorklogPlan` 은 계획·방문 일정(`hjWorklogPlanLike` —
    제목 `HJ_PLAN_SKIP_RE`(상담·실측·AS 방문) · `hjIsAsVisitSched` · AS 기록 `visitSchedId`)을 빼고 고르고, 그날 그런 일정뿐일 때만 거기에 적는다.
  · 여러 날 공정(`hjSchSpan(s).days>1`)에 적는 줄은 앞에 `hjMdDow(날짜)+' '` — 다른 날 같은 글이 '이미'로 빠지지 않게. '이미'는 일정마다 **그 일정에 적을 줄**과 견준다(미리보기도 그 줄).
  · 차례: 같은 글(줄 단위 · 띄어쓰기·끝 '(사진 N장)' 무시)이 그날 그 일정들 보고에 이미 있으면 `이미`(두 번 승인·다시 읽어도 한 번) → 보고가 빈 일정(null 또는 칸이 모두 빈 것)이 있으면 첫 번째에
    v623 `hjPastRepApply` 꼴 `{done, actualWorkers:'', material:'', issue:'', progress:'완료', weather:'', filledAt: 그 날짜 0시(로컬)}`(누수 '확인' 문자 `hjLeakSmsSent` 가 풀리지 않게) — 여러 날 공정의 **중간 날**(`date < hjSchSpan(s).to`)은 progress '진행'(중간 날 '완료'면 v591 진행률로 공정 전체가 끝난 것으로 보인다), 마지막 날·하루 일정만 '완료' →
    모두 보고가 있으면 첫 일정 done 에 줄바꿈으로 덧붙임(progress·filledAt 그대로 — 단 여러 날 공정의 **마지막 날**(`date >= hjSchSpan(s).to`) 덧붙임이고 progress 가
    '하는 중'(`HJ_SCH_GOING_RE`)이면 '완료'·filledAt 그날 0시 · 하루짜리 일정은 그대로). 그날 덮는 일정이 없으면 **새 일정을 만들지 않고** `일정없음`.
  · 값 거르기 `hjWorklogLine`: 글만 · NFKC 먼저(전각 숫자) · 줄바꿈·제어 글자·꺾쇠는 빈칸(한 줄) · 200자 · 전화번호 꼴(`HJ_WORKLOG_PHONE_RE`) **또는 AI 비서 가림 `hjAiMaskText` 가
    바꾸는 글**('010/…/…'·9자리 넘는 숫자열·끝이 잘린 번호)이면 그 줄은 `잘못된값`(자르기 전에 본다) · 날짜는 진짜 날짜이고 **오늘까지**(앞날은 잘못된값 — 앞 일정을 '완료'로 만들지 않게) ·
    photos 는 0~9999 정수(아니면 잘못된값) — 0 보다 크면 글 끝의 '(사진 N장)' 꼬리를 떼고(떼고 나서 비면 잘못된값) ' (사진 N장)' 하나만 붙인다 · '이미' 견줄 때는 끝 꼬리를 몇 개든 뗀다.
  · 한 줄도 못 적었는데 못찾음·일정없음·잘못된값이 있으면 **throw**(카톡 승인 요청이 요청함에 남는다 — v624 문) · 50줄 넘으면 자르지 않고 throw.
  · 답 `{결과:'작업일지 적기', 적음, 덧붙임, 이미, 일정없음, 못찾음, 잘못된값}` — 글·이름·번호 없음(AI 비서 답은 바깥 LLM). 판단은 `hjWorklogPlan` 한 곳(도구·미리보기가 같이 쓴다).
  · `AI_TOOLS`·`AI_WRITE`·`HJ_KAKAO_AUTO_TOOLS`(더하기만 — 카톡 승인이면 저절로)·`AI_ALWAYS_CONFIRM` · `aiActionLabel` '작업일지 적기 → "현장" 외 n건' · `aiResultBrief` ·
    승인 화면 `aiActionWarnings` → `hjWorklogPreview`(이 기기 화면만 · 현장·날짜·글 앞 40자 · 8줄 + 외 n줄 · 못 쓰는 줄은 글을 안 보인다).
  · `hjKakaoAutoApply`: 적음+덧붙임이 0이면(이미뿐) '건너뜀' · 일부만 못 적으면 토스트 '작업일지 못 적은 줄 n개'.
    **쓸 것이 없는 요청은 고르지 않는다**(`hjKakaoAutoCanWrite` — 한 번에 넣는 10건(`HJ_KAKAO_AUTO_MAX`)을 자르기 **전에** 거른다): report_worklog 는 50줄 이하이고 new·add·same 인 줄이 하나라도,
    fill_customer 는 100곳 이하이고 이름이 하나뿐인 현장에 `hjCustFillValues` 로 넣을 값이 하나라도, 그 밖의 도구는 예전대로. 고르지 않은 요청은 안전판도 찍지 않고 요청함에 남는다
    (예전엔 못 쓰는 요청 열 건이 자리를 다 차지해 뒤의 요청이 못 들어가고 읽을 때마다 안전판을 찍었다).
  · 카톡봇: `approvals.py` `AUTO_TOOLS` 에 'report_worklog' · 제안은 config `worklogToApp`(기본 false) — **현장웹 v625 공개 뒤(대표 PC·폰의 판 번호가 v625 로 바뀐 것을 본 뒤) 켠다**
    (옛 판은 '알 수 없는 도구'로 넣지 못해 요청함에 남는다).
- **H2 ⑮ 안 쓰는 메뉴 더 접기** — v613 ⏸ 보류 표에만 더했다(까닭 + 셈 함수 — 기록이 한 건이라도 생기면 저절로 다시 보인다). `HJ_HOLD_DEFAULT` 에
  expense·expenseclassify·scanreceipt(n = expenses) · trips(n = trips) · worktime(n = workLogs, **직원 모드 기기면 +1 — 직원 기기는 ⏱ 를 접지 않는다**) · contacts(n = contacts + 명함 사진 files kind 'card') ·
  scancard(n = suppliers + contacts + 명함 사진 — 명함 스캔은 거래처로도 넣는다 · 까닭 '안 쓰는 메뉴 — 명함으로 넣은 거래처·연락처 0건').
  `HJ_HOLD_EXTRA`(더보기 칸이 아닌 것): trips(💼 회계 탭 [🚗 운행일지]·현장 화면 🚗 → `tripView(true)`) · worktime(현장 화면 ⏱ 시작·📋 → `workView()`) ·
  contacts(PC 위 연락처 탭·더보기 바로가기 → `hjGoTab('contacts')`). **보류 id 'contacts' 는 탭 이름과 같다** — `hjMoreNavItems(held)`(바로가기에서 뺌)·`hjHoldTabsSync()`(PC 위 탭 숨김 —
  보고 있는 동안은 그대로 · render 와 보류를 바꾼 뒤)가 그 이름으로 본다. 탭 ←/→ 는 숨긴 탭을 건너뛴다 · `hjHoldAfterChange` 는 회계 탭·현장 화면도 다시 그린다 ·
  📖 '차량 운행일지' 설명에 '⏸ 보류' 한 줄(`HJ_HELP_HOLD`). 기능 찾기·더보기 검색은 그대로 찾는다.
  보류 후보 25개(자동 6 + 처음 보류 20 — ☁ 팀 공유 할일은 둘 다) · 더보기 칸 126 그대로(분류 109 + 보류 17).
  이번에 안 접은 것(대표 결정): 고객 관리·반복 고객·리뷰 요청·실측 노트·하자점검표·추가공사·부대사항·AS·아파트 오더 · 📝 음성 현장일지(일정 보고라 workLogs 와 다르다) · 품목 세트·단가장.
  옛 검사 맞춤: hold-v612.unit/e2e 숫자(18→25 등) · stopmemo-v541.e2e 시작 때 `hj_more_hold={show:['worktime']}` · mobile-more-tools.e2e 시작 때 `{show:['contacts']}`(그 기능 자체를 보는 검사).
- **H3 ④ 첫 화면 🧹 단계 정리 한 줄** — ✅ 오늘 현장 업무 칸(🤖 요청함 알림 아래 자리 `#dashboardStageTidy`)에 `hjStageTidyBtnN()`(v613 규칙 그대로 — 새 판단 없음 · 직원·체험 0)이 1 이상이면
  '🧹 단계 정리 — 완료로 볼 현장 N곳 [보기]'(`[data-stage-tidy-dash]` → 기존 `hjStageTidyView` — 체크한 것만 바뀐다). 세기는 실자료 20~25ms 라 그릴 때마다 세지 않는다 —
  지난번 수(`__hjStageTidyDashN`)로 그리고 `HJ_STAGE_TIDY_SIDE_MS` 뒤 `hjStageTidyDashRefresh` 가 그 자리만 고친다(수가 같으면 그대로 · 첫 화면이 아니면 세지 않음).
- 검사 `tests/worklog-v625.unit.js` 5/5(앱 스크립트를 VM 에 올림 · 변이 `HJ_V625_MUTATION` 60개 — 머리글 목록대로 ①~⑤ 의도한 곳에서 실패 · 기준선 `HJ_V625_BASELINE=6f4b990` 은 ①에서 '알 수 없는 도구').
  custfill-v624 머리글: v625 부터 넣을 값이 없는 요청은 고르지 않아 그 ③ '요청함에 남김'은 no-throw-empty 와 상관없이 지켜진다(변이는 ①에서 그대로 실패).
  PC 빠른 검사 71/71. 바꾼 e2e 셋(hold-v612·stopmemo-v541·mobile-more-tools)은 PC 에 브라우저 검사 도구가 없어 못 돌렸다 — PR 검사(CI)에서 처음 돈다.

## 2026-11-24 배포 — 올린 사이트 묶음이 목록에 보일 때까지 기다렸다 배포

11/24 배포 실패 5번(v620 3번·v621·v622 각 1번 + 다시 돌린 1번)이 모두 같은 꼴: `Upload site artifact` 가 묶음을 올린 바로 그 초(0~1초 뒤)에
`Deploy to GitHub Pages` 가 'Fetching artifact metadata failed · No artifacts named "github-pages"' 로 끝났다. 묶음은 실제로 있었고(API 로 보임)
성공한 실행은 1초 뒤에 시작했다 · GitHub 상태 페이지는 정상. → 두 단계 사이에 `Wait until the site artifact is listed`
(`gh api repos/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID/artifacts?name=github-pages` 가 1개 이상일 때까지 5초마다 · 최대 2분 · 보이면 10초 더).
- 이 단계는 **실패로 끝나지 않는다**(`exit 1` 없음 · 못 보면 경고만 남기고 배포를 해 본다). 이름에 'Deploy to GitHub Pages' 를 넣지 마라 —
  카톡봇(v1.9.16~)은 실패한 단계가 모두 그 이름이면 GitHub 쪽 실패로 보고 새 실행(workflow_dispatch)으로 다시 돌린다. 읽기만(권한 `actions: read` — B 에서 더함).
- 검사 `tests/deploy-wait.check.js`(올리기 → 기다리기 → 배포 순서 · 실패 없음 · 같은 실행의 github-pages 만 · 변이 표).

## 2026-11-24 v624 👤 고객 칸 채우기 요청(fill_customer)

대표 결정(11/24 'C ⑨ 고객 칸 0/84 — 채우고 싶어요'). 그날 자료: 현장 84곳 모두 `customer.name·phone·addr` 가 비어 있다(v394 👤 채우기는 손으로 한 곳씩).
Claude 가 견적서·보고 글·캘린더에서 모은 값을 카톡봇 결재(app.request · tool `fill_customer`)로 올리고, 대표가 카톡에서 승인하면 저절로 들어간다.
- 도구 `fill_customer {items:[{project,name,phone,addr}]}`(최대 `HJ_CUST_FILL_MAX`=100곳) — **빈 칸만** 채운다. 적힌 값은 그대로(같으면 `이미같음`, 다르면 `다름`으로 셈만 —
  고치기는 현장 화면에서 대표가 직접). 없는 현장·같은 이름이 여럿인 현장은 `못찾음`. 값 거르기 `hjCustFillValues`: 이름 40자 · 연락처는 0 으로 시작하는 숫자 9~12자리(아니면 `잘못된값`) · 주소 120자 ·
  줄바꿈·제어 글자·꺾쇠는 빈칸 · 글이 아닌 값은 `잘못된값` · 연락처는 **자르기 전에** 본다(20자 넘으면 `잘못된값` — 잘린 조각이 다른 번호가 되지 않게) ·
  주소의 동·호수는 뺀다(`동호수뺌`, `hjWoAddrSafe` 와 같은 문). 답에는 이름·번호가 없다(AI 비서 답은 바깥 LLM 으로 간다).
- 한 칸도 못 넣었는데 못찾음·잘못된값이 있으면 **throw** — 카톡 승인 요청이 처리로 사라지지 않고 요청함에 남는다(봇이 '✅ 반영됐어요'라고 하지 않게).
  100곳 넘으면 자르지 않고 throw. 고객 칸 꼴이 깨진 현장(배열·글)은 `못찾음`. 같은 요청에 같은 현장 두 줄이면 `현장` 은 한 번.
- 누수 현장(`kind:'leak'`): 주소를 넣으면 이름에서 읽던 세대(`hjLeakPlace` legacy-name)가 사라지는 경우 주소를 넣지 않는다(`세대보호`) — 재발·보증 판정.
- 승인 화면(요청함 카드·AI 비서 확인 카드)은 `aiActionWarnings` → `hjCustFillPreview` 로 넣을 값을 보여 준다(번호 뒷 4자리 · 이미 적힌 칸은 뺌 · 8줄 + 외 n곳).
  AI 비서는 ⚡자동 실행이어도 늘 확인(`AI_ALWAYS_CONFIRM`). 일부만 못 넣으면 자동 반영 토스트에 '고객 칸 못 넣은 줄 n개'.
- `HJ_KAKAO_AUTO_TOOLS` 에 더함(더하기만이라서) — 카톡봇 v1.9.21 `AUTO_TOOLS` 와 같아야 한다. 채울 빈 칸이 하나도 없었으면 자동 반영 셈에서 '건너뜀'.
- 주소에는 동·호수를 넣지 않는다 — 사진 위치가 없는 현장은 지도가 `customer.addr` 를 바깥 지오코딩(`ensureProjGeo` · nominatim)에 보낸다. 세대는 [동·호수 관리].
- 검사 `tests/custfill-v624.unit.js`(앱 스크립트를 VM 에 올림 · 변이 `HJ_V624_MUTATION`).

## 2026-11-24 v623 📋 지난 일정 보고 정리

대표 결정(11/24 'C ⑧ 지난 일정 작업 보고'). 그날 자료: 일정 84건 중 작업 보고(📋 report) 있는 일정 0건 · 현장이 이어진 지난 일정 15건 가운데 8건은
그날 그 현장 사진이 있다. 보고가 없으면 공정 진행(`hjPhaseProgress`)·🐢 공정 지연(`hjPhaseDelays`)·누수 출동 기록(`s.urgent` + 완료 보고)이 '안 한 일'로 본다.
- 일정 탭 띠 `hjPastRepBanner`(체험·직원 모드 없음) → `hjPastRepView` 창 → 체크한 것만 `hjPastRepApply`. 후보 `hjPastRepCands(today)`:
  지난 60일(`HJ_PAST_REP_DAYS`) · 진행 현장(보관 빼고)에 이어진 · `s.report` 가 비어 있는(쓰다 만 보고도 있으면 안 건드림) · 여러 날 공정은 끝난 뒤(`hjSchSpan(s).to<today`) ·
  상담·실측(`HJ_PLAN_SKIP_RE`)·💰(`HJ_INQ_MONEY_RE`)·세금(`_taxAuto`)·AS 방문(`hjIsAsVisitSched`·asLog visitSchedId) 빼고. 최근 날짜 먼저.
- 사진 수: `state.files` 사진(kind photo) 중 같은 현장 · `localDate(new Date(f.when))` 가 그 일정 기간 안(v403 `hjPhotoDayGroups` 와 같은 날 셈). 사진이 있으면 미리 체크.
- 남기는 보고: 📋 일일 작업 보고와 같은 칸만 `{done:'제목 (사진 N장)', actualWorkers:'', material:'', issue:'', progress:'완료', weather:'', filledAt}`(v403 📷 사진으로 기록과 같은 꼴, 새 칸 없음).
  `filledAt` 은 누른 때가 아니라 **그 일정 날 0시** — 누수 '확인' 문자(`hjLeakSmsSent`)는 완료 보고의 filledAt 뒤에 보낸 문자만 보냄으로 본다(누른 때로 적으면 그날 보낸 문자가 '안 보냄'으로 돌아간다).
  그사이 보고가 생긴 일정은 건너뛴다. 일정을 지우거나 옮기지 않는다. 알림·고객 문자·다음 공정 묻기 없음(지난 일 정리라서).
- 📋 `saveReport`: 이미 '완료'였던 보고를 고쳐 다시 '완료'로 저장하면 `filledAt` 그대로(예전엔 저장할 때마다 지금 시각 — 같은 까닭으로 누수 문자 '보냄'이 풀렸다).
  '진행' 등에서 '완료'로 바꿀 때는 예전처럼 지금 시각.
- 검사 `tests/pastreport-v623.unit.js`(앱 스크립트를 VM 에 올림 · 변이 `HJ_V623_MUTATION`).

## 2026-11-24 배포 검사 — 병합 전 검사를 통과한 같은 내용이면 배포 때는 빠른 검사만 · PC 빠른 검사 2개

대표 결정(11/24 'B' — 공개 빨리, 덜 깨지게). 공개 한 번에 같은 전체 검사가 두 번 돌았다: PR 검사(verify-release.yml, 최근 30번 중앙 20분)를 통과한
커밋을 병합하면 배포(deploy-pages.yml)가 병합 커밋으로 같은 `node tests/run-all.js` 를 또 18분 돌렸다. 앱(index.html) 변경 없음 — 판 번호 그대로.
- PR 검사 맨 끝(위 단계가 **모두** 통과했을 때만)에 검사한 바로 그 트리 이름으로 기록 `verified-tree-<HEAD^{tree}>`(아티팩트, 14일)을 남긴다.
  PR 검사는 refs/pull/N/merge(그때 main 과 합친 것)를 검사하므로, 병합 커밋의 트리가 그 트리와 같으면 내용이 바이트까지 같다. 이 단계 뒤에 검사를 더하지 마라.
- 배포의 `scripts/verified-tree.mjs`(판단 — 실패로 끝나지 않는다): HEAD 가 PR 병합 커밋(부모 둘)이고 · 같은 트리 기록이 있고 · 만료 전 · 이 저장소(포크 아님) ·
  verify-release.yml · pull_request · success · 그 실행의 head_sha 가 병합된 PR 머리(HEAD^2) 이고, 마지막으로 공개에 성공한 배포(조상) 이후 바뀐 파일이
  검사 장치(`.github/`·`tests/run-all.js`·`package*.json`·이 스크립트 · 따옴표로 싼 이름)를 안 건드렸을 때만 `run=<실행 id>`(이름은 quotePath=false·--no-renames).
  그러면 브라우저 설치·전체 검사를 건너뛰고 빠른 검사(`node tests/run-all.js .check.js .unit.js`)만. 그 밖에는(기록 없음·API 오류·모르는 커밋 …) 지금처럼 전체 검사.
  **이제 진짜 전체 검사 관문은 PR 검사다** — verify-release.yml 의 전체 검사 단계는 인자 없이·조건(if)·continue-on-error·`||` 없이(verified-tree.unit.js ③이 지킨다).
  전체 검사 단계는 그대로 `node tests/run-all.js`(인자 없이 — pages-artifact.e2e.js 가 지킨다, 예전 '82개 중 8개' 사고). 배포 권한에 `actions: read`.
- PC 빠른 검사가 늘 2개 실패하던 것: ① sri.check — 윈도우 git(core.autocrlf=true)이 고정 파일 `tests/fixtures/vendor/*` 줄끝을 CRLF 로 바꿔 sha384 가 달랐다 →
  `.gitattributes` `tests/fixtures/vendor/** -text`. 이미 받은 윈도우 사본은 `touch tests/fixtures/vendor/* && git checkout -- tests/fixtures/vendor` 한 번(그냥 checkout 은
  stat 가 같아 아무것도 안 바꾼다 — sri 실패 글에도 나온다). 그 전에 `git add --renormalize`·`add -A`·`commit -a` 하지 마라(-text 라 CRLF 가 그대로 저장된다).
  ② mutation-anchors — e2e 검사 몇 개가 표 앞에서 playwright 를 불러 표를 못 읽었다 → `require('playwright')`(이름)를 못 찾을 때만 빈 대역(검사는 돌리지 않는다 ·
  '/opt/…/playwright' 같은 경로는 그대로 실패시켜 검사 파일이 NODE_PATH 의 진짜로 넘어간다). 변이 표 대상에 판단 스크립트·두 워크플로·.gitattributes.
  이제 PC 에서 `node tests/run-all.js .check.js .unit.js` 67/67.
- 검사: `tests/verified-tree.unit.js` 4/4(판단 · 임시 저장소(PR 병합 커밋)+127.0.0.1 가짜 API 로 실제 명령 · 워크플로 구조(PR 검사 전체 검사 지킴 포함) · PC 빠른 검사 — 변이 21개 머리글 목록대로 ①~④에서 실패). 독립 검토(4관점+반박 검증) 지적 반영.

## 2026-11-24 v622 🔄 손대지 않은 창은 새 판을 저절로

대표 결정(11/24 'A' — 승인한 일이 PC 창에 묶이지 않게). 11/24 PC 크롬의 현장웹 창이 11/23 07:00 부터 v618 그대로 열려 있어
카톡 승인 요청(1011~1014)을 7시간 넘게 못 넣었다 — 새 판 확인(`appVersionAutoCheck`)은 켤 때·다시 볼 때(6시간에 한 번)뿐, 숨은 창은 확인조차 안 했다.
- `hjVerIdleTick`(1분마다): 손을 안 댄 지 오래면(`HJ_VER_IDLE_HIDDEN_MS` 숨은 창 15분 · `HJ_VER_IDLE_SHOWN_MS` 보이는 창 60분 — 손댄 시각 `__hjLastInputAt` 은
  누르기·키·터치·휠로 센다) 기기에서 30분에 한 번(`hj_ver_idle_at`) 서버 sw.js 번호를 보고, 새 판이면 띠의 [지금 새로고침]과 같은 길
  (`guardedPersistCurrentState` 로 기기 저장을 끝낸 뒤 `appVersionUpdate`)로 바꾼다. 묻는 사이 손을 대거나 저장이 시작되면 그만.
- `hjVerAutoBlocked`: 체험 · 받는 중 · 사진/서류 넣는 중 · 폴더에 저장 안 한 변경(`dirty&&dirHandle` — 폰의 늘 참인 dirty 는 막지 않음, v450) · 기기 저장 중 ·
  다른 탭이 더 최근에 저장(`__tabStale` — 그 창은 띠의 '안전판 보관하고 새로고침'으로) · 서버에 못 올린 변경(`__relayUnsynced`) · 서버 저장 중/충돌/인증 · 창(모달) · 글 칸 ·
  작업 깃발(`__hjScanBusy`·`__hjScanDirtyDeferred`·`__hjPzBusy`·`__relayFlushing`·`__hjOutboxFlushing` — `hjScanBusy()` 는 15분 뒤 놓아서 깃발 그대로) ·
  편집 중(`relayEditingNow` — 쓰던 견적서 `state.editingQuote` 는 저장 자료에 없다).
- 깨어난 창: 1분 깨우기가 5분 넘게 멈췄다 보이는 채 돌면(폰 앱·잠든 탭) 방금 손댄 것으로 본다 · 보이게 됨·pageshow·focus 도 손댄 것.
  받는 사이(최대 15초) 손대면 다시 열기 직전(`hjVerAutoAbort`, appVersionUpdate 의 700ms 뒤)에 그만두고 횟수를 되돌린다 — 단추로 누른 것은 그대로.
- 같은 판으로 두 번(`HJ_VER_AUTO_TRIES`) 바꿨는데도 그대로면 더 하지 않고 새 판 띠만(횟수는 실제로 바꿀 때만 센다). 바꾼 뒤 처음 열릴 때 `hjVerAutoNotice` 가 한 번 알린다(`hj_ver_auto`).
- 한계: 이 판을 한 번은 열어야 다음 판부터 저절로 바뀐다(지금 열려 있는 옛 창은 이 코드가 없다). 꺼진 창·잠든 PC·크롬이 버린(메모리 절약) 탭은 못 깨운다 —
  카톡봇 v1.9.17 이 안 들어간 요청을 보고 PC 크롬에 현장웹을 연다.
- 하지 않은 것: 카톡 요청 읽기를 부팅 끝(드라이브 사진 목록 맞추기 뒤, 11/24 실측 68초)보다 앞당기기 — 사진 목록 맞추기·저장과 겹쳐 서버 저장 충돌 창이 뜰 수 있다.
- 검사: `tests/autoupdate-v622.unit.js` 6/6(변이 18개 — 파일 머리글의 목록대로 ①~⑥ 의도한 곳에서 실패 · 기준선 `HJ_V622_BASELINE=993c31b` 은 ①에서). 독립 검토(1명)의
  지적 4건(쓰던 견적서·작업 깃발·깨어난 창·횟수)을 반영. 핀 `hyeonjang-v622-autoupdate`.

## 2026-11-24 v621 📅 구글에서 온 일정은 구글 캘린더 창을 다시 띄우지 않는다 · 팀 글에서 카톡봇 출처 줄도 뺀다

11/24 카톡 승인 1011번(카톡봇이 구글 캘린더에서 가져온 일정)을 현장웹 v620 이 저절로 넣자 📅 구글 캘린더 자동 열기(`hj_gcal_auto`)가 PC 에
'새 일정 만들기' 창을 띄웠다 — 이미 구글에 있는 일정이라 저장하면 둘이 된다. 카톡 승인 요청은 손대지 않아도 들어오므로 창이 아무 때나 뜬다.
- `hjSchFromGcal(s)`: 메모 어느 줄이든 그 줄 전체가 출처 표시(`HJ_CALSYNC_FROM_RE` — 꼬리 없음 · 🔄 맞추기 '(@ 제미나이 입력)' · 카톡봇 '(카톡봇)')면 참
  (띄어쓰기·줄끝 \r 무시). `hjGcalMaybeOpen` 이 이것이면 띄우지 않는다 — 손으로 만든 새 일정은 지금처럼 띄운다.
  📄 일정 복사(`hjScheduleCopyDraft`)는 출처 줄을 옮기지 않는다 — 복사본은 구글에 없는 새 일정이라 창이 떠야 한다(검토에서 찾음).
  구글 출처가 아닌 카톡 승인 일정은 그대로 창을 띄운다(구글에 없는 일정 — 안 띄우면 구글에 영영 안 들어간다).
- `HJ_CALSYNC_FROM_RE` 에 '(카톡봇)' 꼬리를 더함 — 카톡봇 v1.9.x `approvals.schedule_args` 가 메모 끝줄에 '구글 캘린더에서 가져옴 (카톡봇)' 을 적는다.
  v605 처럼 📤 일정 공유 글·작업자 문안·📤 하루치 팀 지시(`hjMemoOut`·`hjWoMemoSafe`)에서 이 줄이 빠진다(그 글을 바꾸면 카톡봇도 같이).
- 검사: `tests/gcalskip-v621.unit.js` 5/5(변이 origin-any-text·origin-first-line·origin-no-trim·origin-no-bot 은 ①, open-ignores-origin 은 ②, copy-keeps-origin 은 ⑤에서 실패 ·
  기준선 `HJ_V621_BASELINE=16f485a` 은 ①에서). 핀 `hyeonjang-v621-gcalskip`.

## 2026-11-24 v620 🖼 사진 넣기(assign_photo_files) · 일정 ↔ 현장 · 열면 카톡 승인 요청을 바로

대표 결정(11/24) '위 개발 내용 진행'(1단계). 카톡봇 v1.9.15 와 짝.
- `assign_photo_files {project, files}`: 카톡봇이 현장사진\<현장> 으로 옮긴 사진을 **파일 이름으로** 그 현장에 넣는다(동·호 없는 현장 사진 — 11/23 16장은
  폴더만으로는 배정되지 않아 손으로 골랐다). 현장이 없는 사진만: 이미 그 현장이면 그대로, 다른 현장 사진·같은 이름이 여럿인 사진은 건드리지 않는다(apt_unit_link 와 같은 문).
  옛 `assign_photos` 를 쓰지 않는 까닭: 옛 판은 `files` 를 몰라 `unassigned` 만 보고 미배정 전체를 한 현장에 넣을 수 있다 — 새 이름이면 옛 판은 '모르는 도구'로 건너뛴다.
  `HJ_KAKAO_AUTO_TOOLS` 에 더함(정의 줄은 v618 변이 기준 글이라 그대로 두고 `.add`) · `HJ_KAKAO_PHOTO_TOOLS` — 사진이 이 기기에 다 있을 때만(v619 `hjKakaoUnitReady` 그대로 넓힘). AI_TOOLS 170종.
- 일정 ↔ 현장: `hjSchGuessProject(title)` — 제목에 현장 이름이 **하나만** 들어 있으면 그 현장(띄어쓰기 무시 · 단지 뒤 'A'=아파트 · 괄호 안 뺀 이름 · 3글자 이상 ·
  긴 이름 먼저 · 진행 현장 먼저, 없을 때만 보관 현장 · 둘 이상이면 ''). `add_schedule` 에 현장이 없으면 이것으로. 일정 탭 맨 위 '🔗 현장 없는 일정 N건 — 현장 잇기'
  (`hjSchLinkBanner`·`hjSchLinkView`·`hjSchLinkApply` — 체크한 것만 · 그새 현장이 생긴 일정·없어진 현장은 건너뜀 · 직원·체험 모드엔 안 보임). 위임은 `[data-sch-link]` 한 줄.
  참고: 11/24 자료의 '현장 없는 일정' 63건 가운데 다수는 지원사업 공고·세금·비행기·파수꾼 줄이라 현장이 없는 게 맞다 — 짐작은 제목에 현장 이름이 있을 때만.
- `hjKakaoOpenCheck`: 부팅 6초 뒤·다시 볼 때 1.5초 뒤 카톡 승인 요청을 바로 읽는다(기기에서 1분에 한 번 — `hj_kakao_tick_at`·30분 알림 확인 시각을 같이 센다).
  v619 는 30분 알림 확인이 쉬면 5분 깨우기를 기다려 최대 5분 걸렸다(11/24 1011번). v619 의 `hjKakaoAutoTick`·부팅 줄 변이 기준 글은 그대로.
- 검사: `tests/photoassign-v620.unit.js` 4/4(변이 put-other-site·put-dups 는 ①, not-auto·no-photo-wait 는 ②, no-guess·guess-short-wins·guess-no-a·guess-first·
  link-overwrites 는 ③, no-open-boot·open-no-gap·open-ignores-staff 는 ④에서 실패 · 기준선 `HJ_V620_BASELINE=e530ff3` 은 ①에서). 핀 `hyeonjang-v620-photoassign`.

## 2026-11-23 v619 📲 카톡 승인 요청을 5분 안에 — 현장웹이 켜져 있으면 요청 파일을 5분마다 읽는다 · 세대 연결은 사진이 이 기기에 있을 때만

대표 요청(11/23) "다음번에는 카톡봇에서 승인하면 넣어지게". 카톡봇 결재(1007·1008·1009)가 요청함에 1시간 넘게 남았다 — 현장웹은 요청 파일을
부팅·다시 보기·첫 화면에서 30분에 한 번만 읽었고, 사진 탭에 계속 있으면 읽지 않았다.
- `hjKakaoAutoTick`: 부팅(중계 연결) 뒤 1분마다 깨어, 요청 파일을 읽은 지 `HJ_KAKAO_TICK_MS`(5분) 지났으면 읽고 `hjKakaoAutoApply` 그대로 넣는다
  (도장·7일·도구·링크 아님·직원/체험 문 같음). 숨은 탭에서도 돈다. 시각은 localStorage `hj_kakao_tick_at` — 탭이 여럿이어도 기기에서 5분에 한 번,
  30분 알림 확인(`hjClaudeInboxAutoCheck`, 그대로)으로 방금 읽었으면 그것도 센다.
- `hjKakaoUnitReady`: 세대 연결(`apt_unit_link`)은 그 사진 파일 이름이 이 기기 자료(state.files)에 **다** 있을 때만 저절로 넣는다. 사진이 아직 없는 기기(폰)가
  먼저 넣으면 '못찾음'으로 처리 표시돼 연결이 빠졌다. 승인 뒤 이틀(`HJ_KAKAO_UNIT_WAIT_MS`)이 지나면 있는 것만이라도 넣는다. 카톡봇 v1.9.14 도
  사진이 드라이브 자료에 들어온 뒤에만 요청을 넘긴다(두 겹).
- 검사: `tests/kakaotick-v619.unit.js` 3/3(변이 slow-tick·no-tick-throttle·no-tick-start·tick-ignores-staff·no-unit-ready·unit-no-timeout 이 각각 실패,
  기준선 `HJ_V619_BASELINE=f3031a6` 은 ①에서). 기존 kakaoauto-v617·claudeinbox-notice-v614(30분 알림)·aptunitlink-v618 그대로 통과. 핀 `hyeonjang-v619-kakaotick`.

## 2026-11-22 v618 🏢 동·호수 연결 요청 `apt_unit_link` — 사진을 동·호 폴더로 옮겨도 세대 연결을 되살린다

대표 요청(11/22) "동·호수가 빠져 있어 · 폴더도 동·호로 · 현장웹과 연동". 카톡봇(v1.9.5)이 현장 사진을 `현장사진\단지\동 호\` 로 저장·정리한다.
재스캔 때 현장·공정은 이름으로 되살아나지만 **세대 연결(_aptUnit)은 경로가 같아야만** 되살아난다(`restoreUserEdits` exactUnitPath — 사본이 세대를 물려받지 않게 한 v557 규칙, 그대로 둔다).
- 새 도구 `apt_unit_link` {project, dong·ho 또는 area(공용부), note, files[사진 파일 이름 ≤300]} — 세대가 없으면 `aptUnitSave` 로 등록(있으면 그대로),
  사진은 **파일 이름**으로 찾아 `aptUnitAssign` 으로 연결(화면 [동·호수 관리]와 같은 안전판·원자 저장).
  그 현장 사진 또는 미배정 사진만(미배정은 그 현장으로 배정) · 다른 현장 사진·이미 다른 세대에 연결된 사진·같은 이름이 여럿인 사진은 건너뛴다(결과에 수).
- 요청함(`CLAUDE_REQ_DENY` 아님)·AI_WRITE 에 넣었다. 카톡 승인 자동 반영 `HJ_KAKAO_AUTO_TOOLS` 에도 — 더하기만이다(지우거나 다른 세대로 옮기지 않는다).
- 검사: `tests/aptunitlink-v618.unit.js`(앱 스크립트 VM — aptUnitSave·aptUnitAssign 은 가짜로 세워 고르는 규칙만 본다. 진짜 저장 길은 `apt-unit-assign.e2e.js` 가 지킨다).
  변이 steal-other-project·relink-other-unit·dup-name-pick·no-assign-free·not-auto 가 각각 실패, 기준선(`HJ_V618_BASELINE`)은 ①에서. 핀 `hyeonjang-v618-aptunitlink`.

## 2026-11-21 v617 📲 카톡 승인 요청 저절로 반영 — 카톡봇 결재함에서 대표가 승인한 일정·현장 추가

대표 결정(11/21) "추천대로" — 카톡봇(v1.9.1)이 대표를 대신하는 관리자(상위), 현장웹은 일터. 카톡봇 결재함에서 대표가 **카톡 나와의 채팅**(`승인 1001`)이나
**카톡봇 관리 프로그램 결재함**으로 승인한 현장웹 추가 요청은, 봇이 드라이브 `견적서\클로드_요청함.json` 에 `approved:{via,at,item}` 도장을 찍어 넣고
현장웹이 요청 파일을 읽을 때(`hjClaudeInboxAutoCheck` — 부팅·다시 보기·첫 화면, 30분에 한 번) **요청함을 다시 열지 않아도** 들어간다.
- `hjKakaoAutoApply(r)` · `hjKakaoAutoOk(q,now)` — 조건(모두): 드라이브 파일에서 받은 것(`claudeInboxFetch` — **링크·붙여넣기 `?hjreq=` 는 절대 아님**) · id `kb-…` ·
  `approved.via` ∈ `HJ_KAKAO_AUTO_VIA`(kakao·manager) · `approved.at` 7일 안(미래 10분 넘으면 안 됨) · 도구 ∈ `HJ_KAKAO_AUTO_TOOLS`(add_schedule·add_project — 더하기만) ·
  `claudeReqBad` 통과 · `claudeDone` 아님. 직원 모드·체험·서버 미연결이면 안 함. 한 번에 10건. 넣기 전 `hjSnapshot` 한 번, 넣은 뒤 `claudeDone`·`markDirty`·토스트 한 번.
  같은 날 같은 제목 일정(띄어쓰기·대소문자 무시)이 이미 있으면 넣지 않고 처리로만(🔄 맞추기로 먼저 들어온 경우). 넣다가 실패하면 처리로 표시하지 않는다(요청함에 남음).
- **도구를 늘리지 마라**: 지우기·바꾸기·발송·돈(`CLAUDE_REQ_DENY`·`set_stage`·`set_received` 등)은 대표가 앱에서 직접. 늘리려면 대표 결정과 카톡봇 `approvals.AUTO_TOOLS` 를 같이.
  저절로 반영은 되돌리기 쉬운 더하기만 — 잘못 들어가도 안전판(hjSnapshot)이나 손으로 지우면 된다.
- `add_schedule` 에 `allDay:true`(시각 없음)면 종일('') — 카톡봇이 종일 일정을 보낼 때만. 다른 길(AI 비서 등)은 예전처럼 시각이 비면 09:00.
- 카톡봇 쪽: 결재·도장·병합은 카톡봇 v1.9.1(`문서\mm-kakaobot\mmbot\approvals.py`) — 이 저장소 밖. 메모 끝 '구글 캘린더에서 가져옴 (카톡봇)' 으로 파수꾼 v6.1 이 구글에 다시 올리지 않는다.
- 검사: `tests/kakaoauto-v617.unit.js`(앱 스크립트 VM — 가짜 relayCall 요청 파일). 기준선(`HJ_V617_BASELINE`)은 ①, 변이 no-via-check·no-age-check·any-tool·link-auto·no-done·no-dup-check·no-snapshot·staff-auto·allday-ignored 가 각각 실패. 핀 `hyeonjang-v617-kakaoauto`.

## 2026-11-21 파수꾼 watch-v6.1 — 구글에서 가져온 일정은 다시 올리지 않기 · 겹쳐 돌지 않기 · 조용히 멈추지 않기 (서버 파일만)

대표 요청(11/21) "파수꾼 v6 더 보강해서 올리자". `apps-script/Watchdog.gs` 만 바꾼다(앱 index.html·핀 무변경, 현장데이터는 그대로 읽기만).
- **문제(실제)**: 11/20 🔄 구글 캘린더 맞추기로 앱에 들인 하이츠빌 일정을 운영 v5 맞추기가 '[하이츠빌아파트 …] …' 사본으로 다시 올려 11/23 에 같은 일정이 둘 떴다.
  `watchCalHasManual_` 는 원본 제목에 작업 이름과 **현장 이름**이 다 있어야 '이미 있음'으로 봐서, 현장 이름이 없는 제미나이 '@' 원본은 못 알아봤다.
  (11/21 실자료: 동기화 범위 안 앱 일정 70건 중 55건이 가져온 일정. 운영 v5 기록 'sync =46 이미있음 22'.)
- **고침**: 가져온 일정(`watchFromGoogle_` — `icsUid` 또는 메모 '구글 캘린더에서 가져옴')은 `watchCalHasOriginal_` 로 **원본이 캘린더에 실제로 있을 때만** 사본을 두지 않는다
  — 같은 iCalUID(`getId()` = icsUid, 화면 글의 'gcal:' 합성 값은 빼고) 또는 그날을 덮는 일정(여러 날 원본은 이어지는 날도)의 제목 핵심이 같을 때(현장 이름은 안 봄).
  그때만 예전 사본(태그 hjKey)이 stale 로 지워진다. **원본이 없는 가져온 일정(📥 캘린더 파일로 들인 📌 지원사업 마감 등)은 v5 처럼 사본을 둔다 — 그 사본이 캘린더의 유일한 일정이다.**
  ⚠️ 11/21 첫 v6.1(가져옴 표시만 보고 모두 빼기)을 운영에 올려 `watchPreview` 를 돌렸더니 '지울 37' 에 📌 일정 사본들이 들어 있었다 — 트리거가 돌기 전(:15) 바로 v5 로 되돌렸고(지운 것 없음) 이렇게 고쳤다.
  변이 'no-original-check' 가 그 실수를 다시 잡는다. 가져온 일정의 표시를 바꾸려면 **반드시 운영 `watchPreview` 로 지울 목록을 먼저 보라.**
  앱에 잘못 들어온 '[파수꾼]'·'[일정 알림]' 요약 일정은 `watchWorkOk_` 가 뺀다(그 사본만 지운다). 알려진 한계: 원본이 있는 가져온 일정을 앱에서 날짜를 옮겨도 구글 원본은 그대로.
- **겹쳐 돌지 않기**: 스크립트 속성 `WATCH_RUN`(실행 중 표시, 10분 지나면 멈춘 실행으로 봄)이 있으면 그 시간은 'busy' 로 건너뛴다.
  **`LockService.getScriptLock()` 은 쓰지 마라** — 중계 `Code.gs` save·OfficeIntake 가 같은 스크립트 잠금을 써서, 파수꾼이 잡으면 앱 저장이 기다린다.
  `watchTriggerTidy_` — `dailyWatch` 트리거가 둘 이상이면 하나만 남긴다(다른 함수 트리거는 그대로).
- **조용히 멈추지 않기**: 실행마다 `WATCH_LAST`(시각·판·결과) · `WATCH_FAILS`(load-failed·no-data·sync-failed·alert-failed·error 잇단 횟수, 성공하면 0).
  3번 잇달아 실패하면 기본 캘린더에 `[파수꾼] ⚠️ 일정 자동 맞추기가 n번 잇달아 안 됐어요`(하루 한 번 `WATCH_FAIL_ALERTED`, 설명에 결과만 — 고객·금액 없음).
  `WATCH_FAIL_ALARM=0` 이면 끔. 접두가 '[파수꾼]' 이라 앱 맞추기(hjCalSyncSkip)·내일 일정 알림·카톡봇 일정 보기가 이 일정을 건너뛴다.
- **편집기 도구(쓰기 없음)**: `watchStatus`(판·트리거 수·최근 실행·잇단 실패·오늘 알림) · `watchPreview`(`watchCalSync_(…, dry=true)` — 만들·고칠·지울 수와 제목, 구글에서 온 일정 수).
- **보호 파일 승인**: `tests/office-ops-server-isolation.check.js` 에 `approvedWatchdogV61Sha256`(이 본문, 줄끝 LF) 추가 — v6 본문 승인도 그대로 둔다. PR 설명에 따로 드러냈다.
  이 검사는 얕은 클론에서 기준 커밋(19657c3)이 없어 로컬에서 실패한다 — `git fetch --unshallow` 뒤 돌려라.
- 검사: `tests/watchdog.unit.js` 39/39(새 v6.1 5개 — 변이 no-original-check·never-skip·junk-kept·uid-ignored·dry-writes·no-lease·no-alarm·no-tidy 8개가 각각 실패) ·
  `tests/timedspan-v595.e2e.js` 의 사본 만들기 도우미는 가져옴 표시를 떼고 사본을 만든다(예전에 올라간 사본 꼴을 그대로 시험).
- **운영 반영 순서**: 운영 Apps Script 의 Watchdog.gs 본문을 먼저 따로 보관 → 이 본문으로 바꿔 저장(시간 트리거는 저장한 본문으로 돈다, 웹 앱 배포는 새로 하지 않아도 됨) →
  `watchPreview` 로 지울 목록에 원본이 있는 사본·요약 사본만 있는지(📌 같은 유일한 일정이 없는지) 확인 → `watchStatus`. 새 권한은 필요 없다(Calendar·ScriptApp·Properties 는 v5 부터 승인됨).
## 2026-11-20 v616 🧭 AI 모델 역할 배정 — 무료 Gemini 한도를 모델마다 나눠 쓴다

대표 지시(11/20) "모델 역할 구분해서 배정해줘". Gemini 를 결제계정 없이 쓰면 한도를 **구글 프로젝트·모델마다 따로** 센다(분당·하루 — 하루 한도는 한국 오후 4~5시에 다시 참).
예전에는 모든 기능이 `gemini-flash-latest` 를 먼저 부르고 429 를 받으면 **다른 모델을 보지 않고 멈췄다** — Flash 하루 한도를 넘기면 Flash-Lite 한도가 남아도 AI 기능 전부가 멈췄다.
- **역할표** `HJ_AI_ROLES`(정확한 모델 이름 — 별칭 `-latest` 는 정확한 이름이 모두 단종됐을 때의 예비로 Gemini 차례 끝에만):
  `bulk` 많이 도는 글(정하지 않은 기능 전부) 3.5 Flash-Lite → 3.1 Flash-Lite → (flash-lite-latest) → Gemma 4 31B(글만) ·
  `vision` 사진 Flash-Lite 차례(Gemma 없음 — 사진은 Gemini 만, bulk 를 넘겨도 vision) · `tools` AI 비서 `aiFC` Flash-Lite 차례(비서 한 번에 여러 번 부르므로 3.8 Flash 안 씀) ·
  `smart` 돈·계약·하자 판단 3.8 Flash → 3.5 → 3.1 Flash-Lite → (flash-latest). smart 기능은 `HJ_AI_SMART_FEATURES` 13개
  (aiQuoteItems·aiQuoteFromText·reviewQuote·negotiateDialog·lossAlert·profitAnalysis·bizAnalysis·contractReview·contractAiTerms·schedulePlanDialog·yearReport·photoDefectCheck·photoQuoteScan) — 늘리거나 빼면 목록과 호출을 같이 고쳐라(검사가 수를 맞춘다).
- **한 곳** `hjAiGenerate(role,body,read)` — `geminiAsk(prompt,role)`·`geminiVision(prompt,imgs,role)`·`aiFC`(tools) 가 모두 이것을 탄다. `aiAsk(prompt,role)` 은 Gemini 일 때만 role 을 넘긴다(ChatGPT·Llama 길은 그대로). **같은 판 고침**: `aiAsk` 기본 길이 기기 키(`__geminiKey`)만 봐서, 계약 서버에만 키를 넣으면 aiAsk 를 쓰는 기능 약 20개(브리핑·보고·계약서 검토 등)가 'AI 키 없음'으로 멈췄다 — 이제 `aiRelayProbe().gemini` 도 본다.
  다음 모델로: 404(단종)·429(그 모델 한도)·5xx·네트워크·빈 답·차단(서버 중계의 `AI_UPSTREAM '(429)'` 도 같은 뜻). **멈춤**: 400·401·403(키·요청 문제), 서버 보호선 `AI_QUOTA`(geminiCall 이 `__aiStop` 을 붙인다 — ai-relay ⑤ 우회 금지 그대로).
  앱 보호선 `quotaReserve('gemini')`(분당 8·하루 200)은 예전처럼 요청 한 번에 한 건 — 구글에서 200 을 한 번도 못 받았을 때만 되돌린다(`.reached`). 답의 생각(`thought`) 조각은 글에서 뺀다(비서 화면의 말에서도).
- 설정 › AI·지도 키 › 🤖 AI 도우미 칸에 배정 한 줄(`hjAiRolesText`). 키 [🔎 확인]은 `gemini-3.5-flash-lite` 로(3.8 Flash 의 작은 하루 한도를 쓰지 않게).
- 무변경: 서버 중계(만물웹 저장소 apps-script-contract `AiService.gs` — 모델 이름을 그대로 넘긴다), AI_TOOLS·AI_WRITE·SAFE_AUTO, 저장 키, 영수증(기기 안 Tesseract 그대로).
- 모델 이름·한도는 구글이 자주 바꾼다 — 한도 숫자는 AI Studio 의 프로젝트 한도 화면이 정답. 모델이 단종되면 `HJ_AI_ROLES` 와 `HJ_AI_MODEL_NAMES` 만 고친다.
- 검사: `tests/ai-roles-v616.unit.js`(앱 스크립트 VM — 기기 키 길·서버 중계 길을 가짜로. `HJ_V616_BASELINE` 은 ①, 변이 break-on-429 ②·no-stop-quota ③·gemma-in-vision ①·smart-dropped·aiask-no-relay ⑤·thought-kept ⑥ 에서 실패). 핀 `hyeonjang-v616-airoles`.

## 2026-11-20 v615 🤖 클로드 요청함 알림 — 카톡봇·클로드 요청을 첫 화면 한 줄로

- v614 를 먼저 내보낸 뒤(PR #224) 그 위에 따로 낸 판. 핀 `hyeonjang-v615-inboxnotice`. 기능 설명은 아래 v614 항목의 '🤖 클로드 요청함 알림' 줄 그대로다
  (그 줄은 v614 작업 중에 썼고 실제로는 v615 에 들어간다). 새 저장 키·AI 도구·apps-script 변경 없음.

## 2026-11-20 v614 현장 옛 이름 기억(formerNames) — 카톡봇 연동

대표 요청 "현장웹과 카톡봇 프로젝트 명 관리를 연동". 카톡봇은 드라이브 `현장데이터.json` 의 현장 목록을 읽는데, 현장웹에서 현장 이름을 바꾸면 옛 이름이 사라져
봇의 사진 폴더(`현장사진/<현장 이름>/`)·톡방 기본값이 옛 이름에 남았다. **카톡봇 v1.8.6 이 현장 객체의 `formerNames` 를 별칭으로 읽는다** — 이 칸의 이름·꼴을 바꾸지 마라.
- **칸**: 현장 객체 안 `formerNames: string[]` — 바꾸기 전 이름들, 겹침 없음, 오래된 것 앞·최근 것 뒤, 최근 10개(`HJ_FORMER_NAMES_MAX`), 지금 이름은 넣지 않는다(옛 이름으로 되돌리면 목록에서 빠진다).
  이름을 한 번도 안 바꾼 현장에는 칸이 없다. 계산은 `hjFormerNamesNext(list,oldName,newName)`, 읽기는 `hjProjectFormerNames(p)`(글 아님·빈 글·지금 이름 뺌).
- **쓰는 곳 하나**: `hjRenameProjectRefs`(현장 이름을 바꾸는 유일한 길 — UI `renameProject` 가 부른다). 다른 길에서 `p.name` 을 바꾸지 마라(바꾸면 이 함수를 거쳐라).
- **저장**: 새 최상위 저장 키 없음(serialized-keys 그대로). `projectBackupSafe`·`applyData` 가 현장 칸을 통째로 옮기므로 드라이브·중계·안전판·내보내기를 그대로 탄다.
- **읽는 곳(현장웹 안)**: 사진 폴더 이름 단서 `hjPhotoNewHint` 만 — 지금 그 이름을 쓰는 현장(보관 포함)이 없을 때 옛 이름 폴더의 사진을 바뀐 현장 '참고'로(`out.former`,
  🧭 창 글 '…이 현장의 옛 이름과 같아요', 체크 안 함) · 옛 이름을 '＋ 새 현장'으로 제안하지 않음 · 같은 옛 이름을 가진 진행 현장이 둘이면 고르지 않음.
  자동 배정·현장 만들기(`recoverOrganizedMetadata`·`ensureProjectExists`)는 이 칸을 **보지 않는다**(옛 이름으로 새 현장을 일부러 다시 만드는 경우를 자동으로 덮지 않게).
- **개인정보 정리(3년)와 함께**: 정리(`hjRetAnonymize` 꼴 — 고객 이름이 든 현장 이름을 '고객'으로 바꿈)도 `hjRenameProjectRefs` 를 지나므로 옛 이름에 고객 이름이 남았다(PR #224 첫 CI `tests/retention-v447` ② 'customer name is gone everywhere'). 정리한 현장은 `formerNames` 칸을 지운다(예전에 손으로 바꾼 옛 이름까지) — 카톡봇도 그 현장의 옛 이름을 더는 모른다.
- formerNames 갈래의 나머지는 그대로: AI 도구·클로드 요청 도구·CLAUDE_REQ_DENY·apps-script/ 무변경, 이 칸 때문에 생긴 화면 단추·바깥 요청 없음. 핀 `hyeonjang-v614-formernames`(아래 알림도 같은 판).
- 검사: `tests/formernames-v614.unit.js`(앱 스크립트 VM — 변이 7개·`HJ_V614_BASELINE` 은 ①에서 실패) · `tests/project-rename.e2e.js` ②③ 에 formerNames 단언.
- **🤖 클로드 요청함 알림(같은 판)**: 카톡봇 v1.8.6 이 '현장 만들기' 요청을 드라이브 `견적서/클로드_요청함.json` 에 쓰는데, 대표가 🤖 요청함을 열기 전엔 안 보였다. 서버(중계)가 연결된 기기는
  부팅(중계 부팅 뒤 4초)·앱 다시 보기·첫 화면 그리기 때 **합쳐 30분에 한 번**(`HJ_CINBOX_CHECK_MS` · 시각은 메모리 + localStorage `hj_claude_inbox_checked_at`, 받기 전에 적어 실패도 셈)
  `hjClaudeInboxAutoCheck` → `claudeInboxFetch`(처리한 id·형식 오류·금지 도구 거름은 그대로)로 **읽기만** 하고, ✅ 오늘 현장 업무 칸(`dashboardTodoHTML`, 대표 할 일 줄 바로 아래 자리 `#dashboardClaudeInbox`)에
  '🤖 카톡봇·클로드 요청 n건이 승인을 기다려요' + 새 현장 이름 3개 '외 n곳' + [요청함 열기](이 창에서 받은 결과를 claudeDone 으로 다시 걸러 `claudeInboxView(preset)`, 없으면 새로 받기)·[✕](그때 id 를 `hj_claude_inbox_dismissed` 에 — **새 id 가 오면** 다시 보임).
  대기 요약(id·도구·이름 40자 ≤100건)은 `hj_claude_inbox_pending`(새로 고친 뒤 30분 안에도 줄 유지 · 그릴 때 claudeDone 으로 다시 거름). 미연결·체험·직원 모드·오프라인 → 요청 0, 실패는 console.debug 만(토스트·창 없음).
  **부팅 때(중계 설정 복원 순간 `__hjRelayConfigDone.ready`) 이미 연결된 기기만** 켠다(`__hjCinboxArmed`) — 쓰다가 방금 연결한 기기·부팅 뒤 `__relay` 를 넣고 `relayCall` 을 '부르면 안 됨' 가짜로 바꾸는 검사(document-upload·my-work·shared-todo 꼴)는 자동 확인을 안 탄다. 검사에서 켜려면 `__hjCinboxArmed=true`.
  자동 적용 없음 · 새 저장 키 없음(localStorage 셋은 이 기기 기록) · 중계는 원래 쓰던 `listFiles{kind:'doc'}`·`download` 만. 검사 `tests/claudeinbox-notice-v614.unit.js`(VM — 변이 10개·`HJ_V614_CINBOX_BASELINE` 은 ①) · `tests/claudeinbox-notice-v614.e2e.js`(390px·어두운 화면·열기·승인·✕).

## 2026-11-19 v613 정리 묶음 — 📥 웹 업무 연결 A/S·📬 접수함 당겨오기 · 📣 누수 접수 링크를 만물웹으로 · ⏸ 보류 묶음 · 🧹 현장 단계 한 번에 정리 · 🏢 관리사무소 접수 분리 스위치

대표 지시(11/19 세 시스템 정리 목록 "8,11,12,14,16,17,18,20,21,22,23,24,25,26,27,28,29,30,32,33,38") 중 **현장웹 몫 = 11·12·14·17·18·22·23·24·28·32**. 나머지 번호는 이 판에 없다(만물웹·감시웹 쪽 일).
네 갈래(`claude/hj-intake` 11·12·28 · `claude/hj-hide` 23·14·18·22 · `claude/hj-stage` 24 · `claude/hj-office` 32·17)를 각각 origin/main(2c8160d, v611) 위에서 구현·새 검사·변이·기준선 실패 확인 →
`claude/v612-tidy` 에서 차례로 `--no-ff` 병합(네 번 모두 자동 병합 — 충돌 없음) → 판 한 번. 분석 근거는 갈래마다 OV D6·D7 · AD DA5·DA6·DA7·DA18·WA2·WA3·WA5·WA6·WA20 · W5·W15·W17·D12.
**v613 으로 올림(11/19)**: v612 번호는 main 의 🗜 사진 ZIP·구글 사본 판(`hyeonjang-v612-photozipdrive`, PR #222 · 7787c66)이 먼저 썼다 — 이 묶음을 그 위로 올렸다(`claude/v612-tidy` 에 origin/main 을 `--no-ff` 병합 · 충돌은 핀 셋·AGENTS·reviewfix-v387 init 한 줄뿐, 양쪽 다 살림). 새 검사 파일 이름은 `*-v612` 그대로.
**핀** `hyeonjang-v613-tidy`(index.html `APP_BUILD` · sw.js `C` · tests/version-sync.check.js `TARGET_BUILD`).
**저장**: 새 최상위 저장 키 없음(직렬화 42개 그대로 — serialized-keys). 기록 안 칸만 — AS 기록 `sourceInquiryId`·`sourceReceiptNo`, 현장 `source:'lead-inbox'` 값, 현장 `stage`·`doneAt`·`doneAtPrev`(있던 칸).
**이 기기에만**(state·serializeData·안전판·동기화 밖): IDB `lead_inbox_url` · localStorage `hj_more_hold` · 접수함 세션은 **창 메모리에만**(`__leadInbox.session`, 검토 뒤 — 아래 접수함 갈래).
AI_TOOLS·SAFE_AUTO·MORE_CATS(126칸) 무변경, 고객 발송 없음. 바깥 요청은 대표가 [📬 접수함에서 가져오기]를 누를 때 만물웹 접수함(Apps Script)으로만, 부팅 때 같은 출처 `./team-config.js` 한 번(GET).
apps-script: `apps-script/OfficeIntake.gs`·`README_APPS_SCRIPT.md`(속성 스위치 — 속성이 없으면 중계는 예전과 한 글자도 다르지 않다) + 새 source-only `apps-script-office-intake/`. Code.gs 무변경.

**배포 순서(바꾸지 마라)**
1. 현장웹 v613(이 판) Pages 배포가 먼저. 대표가 붙여 넣거나 바꿀 서버 설정은 없다.
2. **만물웹 상담 폼 '공간 유형' A/S 선택지는 현장웹 v613 배포가 끝나고, 대표 PC·폰 앱의 판 번호가 `v613-tidy` 로 바뀐 것을 확인한 뒤**(⚙️ 설정의 판 번호 —
   새로고침해야 바뀐다) — 반대로 나가면 v612(photozipdrive) 이하가 남은 기기에서 A/S 메일 붙여넣기가 '공간 첫 항목' 오류.
3. 📬 접수함 당겨오기는 만물웹 접수함(apps-script-lead-inbox)을 대표가 배포하고 ⚙️ 설정 › ⭐ 기타에 /exec 주소를 기기마다 넣기 전까지 안내만 보인다(요청 0).
4. **관리사무소 접수 분리는 대표가 새 Apps Script 프로젝트를 만들고 중계에 `OFFICE_INTAKE_MODE`·`OFFICE_INTAKE_STORE_ID` 속성을 넣기 전까지 아무것도 바뀌지 않는다**(중계 OfficeIntake.gs 를 새 판으로 바꿔 넣어도 동작 같음). 순서·되돌리기는 `docs/office-intake-split-20261119.md`(값 없음). 만물웹 office-api.json 주소 교체는 대표가 새 /exec 주소를 준 뒤 manmool PR.
   **보호 서버 파일 변경**: 이 판은 보호 경로 `apps-script/OfficeIntake.gs`·`README_APPS_SCRIPT.md` 를 바꾸고 격리 검사(`office-ops-server-isolation.check.js`)에 승인 지문(SHA-256)을 같은 갈래에서 넣었다 —
   근거는 11/19 번호 목록 항목 32뿐이다. **PR 설명에 따로 드러내고 대표의 명시 승인을 받은 뒤 병합하라. 승인 전에는 운영 중계에 붙여 넣지 않는다**(docs '준비' 앞에 한 줄).
5. 배포 뒤 PC 앱 왼쪽 현장 목록의 [🧹 단계 정리 n곳]은 대표가 직접 보고 반영한다 — 자동 반영 없음. 그 창의 표(현장마다 제안 단계·준공일·근거, 체크한 것만 반영)가 곧 미리보기다.
   실자료 미리보기 표는 현장 이름이 들어 있어 저장소에 두지 않는다 — 반영 전에 따로 보여 줄 때는 저장소 밖 실자료 사본으로 다시 만든다
   (index.html 앱 스크립트를 node vm 에 올려 `applyData(사본)` → `hjStageTidyPlan({today})`, 쓰기 없음 — 표는 PR 인계로 따로 전한다).

**입구 갈래(11·12) — 🔧 웹 업무 연결 A/S·하자 → 고른 현장 AS 관리 · 📣 누수 접수 링크를 만물웹으로 · 공개 페이지 noindex**
- A/S 약속(현장웹·만물웹 공통, 바꾸지 마라): 만물웹 `<option value="A/S">A/S·하자 (시공했던 집)</option>` — 값에 '·' 가 없어 메일 '공간' 줄 첫 칸이 정확히 'A/S'(webWorkClassify 가 ' · ' 로 나눔).
  현장웹 `webWorkClassify` 는 첫 칸 'A/S'(별칭 AS·하자·하자보수, 대소문자 무관) → service `'as'`·표시 'A/S·하자'(`webWorkServiceLabel`). 접수 경로는 `website` 만. 모르는 유형은 여전히 오류(문구에 A/S 추가).
  만물웹이 본문에 **새 라벨을 더하면 WEB_WORK_LABEL_MAP 이 거절**한다 — 라벨을 늘릴 때는 양쪽을 같이 고쳐라. 두 저장소를 잇는 자동 교차 검사는 없다(만물웹 ensure-lead-route-parity 는 현장웹을 읽지 않는다).
- 미리보기(`webWorkPreviewOpen`): A/S 는 [현장으로 등록] 대신 [🔧 AS 관리에 접수], 카드 넷(2×2, 🔧 A/S·하자 추가). `webWorkAsPickHtml` — `#webWorkAsProject`(맨 위 '현장을 고르세요' · 추천 optgroup · 진행 · 보관),
  `webWorkAsCandidates`(읽기만: 전화 끝 8자리 10 · 고객 이름 같음 4 · 현장 이름에 고객 이름 2 · 주소/단지 낱말 3(동·호 숫자·'서구' 같은 구/시/군 1) · 2점 미만 제외 · 5곳) — **미리 고르지 않는다**.
  고르면 `#webWorkAsInfo` 에 `hjWarranty` 보증 한 줄·처리 중 AS 수·누수면 원인 확인 안내. 안 고르면 `#webWorkAsIssue` '현장을 먼저 고르세요'(AS 관리는 현장 없는 AS 를 받지 않는다).
- 접수 `webWorkAsRegister`: 안전판 '웹 업무 연결 AS 접수 전' → 중복 다시 확인 → `state.asLog` 에 AS 관리 [+ 접수]와 같은 꼴 `{id,project,date:localDate(),text:'[홈페이지] 증상/메모',status:'open',sourceInquiryId(,sourceReceiptNo)}` +
  그 현장에 '[웹 업무 연결]' 메모(리드ID 줄 — `webWorkNote`) → `guardedPersistCurrentState`(실패면 되돌림) → AS 관리가 그 기록을 펼쳐 연다. 새 현장·새 리드 없음, 현장 고객 칸·주소·단계 안 바꿈.
  누수 현장은 AS 관리와 같이 v423 `hjLeakAsView`(원인 확인, `options.web`)로 보내고, 같은 원인일 때 `hjLeakAsSave` 의 같은 원자 저장에 표시·메모를 담는다(`context.web` 없으면 예전 그대로). 취소하면 미리보기로 돌아온다.
  중복 판정은 `webWorkDupeIn(data,…)` 한 곳(현장 sourceInquiryId/ReceiptNo · AS 기록 sourceInquiryId/ReceiptNo · 메모 리드ID 줄). `webWorkRegister` 는 A/S 초안을 거절한다.
- 📣 광고 탭: `HJ_LEAK_WEB_URL` = 만물웹 leak.html canonical. `hjLeakWebIntroText` 는 만물웹 폼 그대로(연락처·증상만, 평수·예산 안 물음, 사진은 회신 때 문자로, 평일 확인) — 금액·동호수·협력사 이름·번호 없음. 카드 아래 `[data-leakweb-route]`.
- 현장웹 `leak.html` = '누수 접수는 만물인테리어 홈페이지로 옮겼어요' + 큰 버튼 `#leakGo[data-leak-moved]` + 전화 + `noindex,nofollow`, 인라인 CSS만. `leak.js`·`leak.css` 는 저장소에 남기고 `scripts/stage-pages.mjs` 공개 목록에서만 뺐다.
  **옛 '[누수접수]' 문자 파서(hjLeakWebParse·붙여넣기·공유 받기)는 그대로**. `bathroom.html` 은 noindex 메타만.

**접수함 갈래(28) — 📬 웹 업무 연결에서 홈페이지 문의 접수함 가져오기 · 등록 뒤 '승인' 회신**
- 서버 계약(만물웹 97c4d0b apps-script-lead-inbox): POST text/plain JSON `{action,ts,payload[,sessionToken]}` → `{ok,…}`. leadLogin → `{sessionToken,expiresAt}`(8시간) · leadList `{status}` → `{leads,counts}`(상태별 200건) ·
  leadDecide `{leadId,decision,memo(거절 필수),requestId(UUID v4 멱등)}` · leadLogout. 전이 신규→승인·보류·거절 / 보류→승인·거절 / 거절→보류 / 승인 끝(`LEAD_INBOX_NEXT`). 오류 코드 → 쉬운 문구 `LEAD_INBOX_MESSAGES`.
- **저장 위치(바꾸지 마라)**: 접수함 주소 IDB `lead_inbox_url`(`leadInboxUrlOk` — script.google.com 의 /exec 꼴만) — 이 기기에만. 서버 세션 `{token,expiresAt}`(8시간)은 **창 메모리 `__leadInbox.session` 에만**
  (v613 묶음 검토 — 만물웹 lead-inbox.html 과 같은 규칙: 세션은 기기 저장소(IDB·localStorage)에 남기지 않는다).
  앱을 닫거나 새로고침하면 다시 로그인. `leadInboxBoot` 는 세션을 이어 쓰지 않고 예전 개발판이 남긴 IDB `lead_inbox_session` 을 지운다.
  로그인 창 `[data-lead-inbox-dest]` 에 비밀번호를 보낼 접수함 주소의 배포 ID 끝 6자리(`leadInboxUrlTail`) — 대표가 보낼 곳을 눈으로 확인하게.
  관리 비밀번호는 입력 칸에서 읽자마자 비우고 로그인 요청 한 번에만 쓴다(어디에도 저장 안 함). 받은 목록(`__leadInbox.leads`)은 메모리에만 — 창을 닫거나 등록하면 버린다. 세션이 끝나면 `leadInboxForgetSession` 이 메모리 세션을 버리고 로그인 창.
- 구역: `/* ═══ 📬 홈페이지 문의 접수함 당겨오기 … ═══ */` — **웹 업무 연결 구역(붙여넣기 길) 밖, 바로 뒤**. 붙여넣기 구역은 여전히 fetch·IndexedDB·localStorage·location 을 쓰지 않는다(web-work-bridge 단언 그대로).
  붙여넣기 구역에는 훅만: `webWorkDraftFromText(text,via)` 의 `via`(`{kind:'lead-inbox',leadId,receiptNo,status,receivedAt}`) · `webWorkPreviewOpen` 의 `leadInboxPreviewHtml`·`leadInboxRegisterAllowed`·[← 접수함 목록] ·
  `webWorkNote` '접수경로' 줄 · 현장 `source:'lead-inbox'` · 저장 성공 뒤 `leadInboxAfterRegister(via,현장,'site'|'as')`(webWorkRegister·webWorkAsRegister·누수 `hjLeakAsView` 성공 분기 — `context.web.via`).
- 📥 웹 업무 연결 칸: 주소를 넣기 전(만물웹 접수함 배포 전)에는 큰 단추 없이 한 줄 안내 + 작은 [켜는 법](`#webWorkLeadPull.ghost` — 누르면 설정 자리 안내만, 요청 0). 주소가 있으면 큰 [📬 접수함에서 가져오기].
- 흐름: 📥 웹 업무 연결 `#webWorkLeadPanel`/`#webWorkLeadPull` → 로그인 창 `[data-lead-inbox-login]` → 목록 `[data-lead-inbox-list]`(칩 신규·보류·전체, 카드 `[data-lead-inbox-row]`, `leadInboxKnown` = 현장·AS 기록 sourceReceiptNo) →
  미리보기는 붙여넣기와 **같은** `webWorkPreviewOpen`(본문 = 서버 message + '접수번호: LD-…' — 같은 중복 ID·접수번호 중복 막기) + 접수함 칸 `[data-lead-inbox-box]`(`#leadInboxMemo`·`[data-lead-inbox-decide]`).
  거절한 문의는 등록 버튼 없음. 등록은 안전판 → 이 기기 저장 → **그 뒤** leadDecide '승인'. 승인이 실패해도 등록은 그대로 — `__leadInbox.req[leadId|결정]` 의 같은 requestId 로 다시 보낸다(서버 멱등).
- ⚙️ 설정 › ⭐ 기타에 `#leadInboxSettings`(`leadInboxSettingsMount` — openGdriveSetup 의 root 뒤 한 줄, 탭 수 5 그대로). 주소를 바꾸면 옛 세션을 버린다.
- CSP 를 더할 때는 connect-src 에 script.google.com·script.googleusercontent.com 을 넣어라(지금 index.html 에 CSP 메타 없음).
- 폰에서 `<aside>` 는 `body.mobile-mode aside{display:none}` 로 숨는다 — 모달 안 안내는 `<div role="note">` 로 써라(기존 웹 업무 연결 안내 aside 는 폰에서 안 보이는 채로 남음 — 다음 정리 후보).

**보류 갈래(23·14·18·22) — 더보기 '쓰는 것만' · ✍ 새 견적서 보류 · 할 일 하나 · 🧰 옮긴 명령** — **기능을 지우지 않는다 — 접고(보류) 거기서 그대로 연다.**
- 모듈(더보기 MORE_RUN_CONFIRM 바로 뒤): `HJ_HOLD_AUTO`(서버 주소·설정이 없으면 보류) · `HJ_HOLD_DEFAULT`(처음 보류 — `why` + 자료 수 `n()`: **자료가 1건이라도 있으면 보류하지 않는다**) ·
  `HJ_HOLD_EXTRA`(더보기 칸이 아닌 항목: quotenew·teamboard·teamroom·sharedtodo·adpostlog, `open`) · `HJ_HOLD_NEVER`(사진·일정·내역서/견적 목록·수금·AS·웹 업무 연결·관리사무소 접수함(aptorders)·officework·클로드 요청함·🧰·계약·AI 비서·백업) ·
  `hjHoldReason/hjHoldWhy/hjHeld/hjHoldState/hjHoldShow/hjHoldReset`. **새로 접을 기능은 이 표에만 더하라 — 화면마다 따로 숨기지 마라. 처음 보류에는 꼭 `n()`(그 기능의 저장 칸)을 달아라.**
  - 자동 6: kakaoin·ptlist(`state.portalCfg.base` 없고 받은 문의·게시한 주소도 없음 — 주소는 현장 화면 [🔗 고객 페이지] › ⚙️ 서버 설정) · officeops(`__officeOps.url&&token`) · teamboard(team-config apiUrl 없고 열린 팀 업무 0) ·
    teamroom(apiUrl 없음 — `hjHoldTeamCheck`, 읽기 전·실패도 보류, 까닭 글은 없음/확인 중/확인 못 함을 나눔) · sharedtodo(`relayReady()` + exec 주소가 없으면).
  - 처음 13: quotenew·aiquote·photoquote(대표 결정 — 늘 보류) · inventory·materials·matdue·suppliers·satisfaction·goal(goals.month/year 만 — **salesBasis 는 목표가 아님**)·budget·
    budgetalert(**예산 현장 수 + `budgetAlertData().length`** — 예산이 없어도 견적 70% 대비 지출 경고가 생기면 보임)·adpostlog · **sharedtodo**(중계가 연결돼 있어도 처음 보류 — 18 '할 일 하나'.
    n = 📋 내 업무가 **마지막으로 읽기에 성공한** 남은 공유 할일 수 `__hjMyWork.sharedOpenN` — 다시 여는 중(읽는 중)·잠깐의 읽기 실패에도 그대로, 중계가 끊기면 0 · 남은 공유 할일이 있으면 보임.
    읽은 뒤 내 업무 창 [☁ 팀 공유 할일](`hjMyWorkSharedBtnSync`)과 대시보드 단추 줄(`hjHoldDashRefresh`)을 제자리에서 고친다 — 검토 2: 예전엔 읽기 상태가 'ready' 일 때만 세어 내 업무를 열 때마다 단추가 빠졌다). 근거: 11/18 `_현장.json` 에서 모두 0.
  - 까닭 글은 대표가 읽는 말 — 파일 이름(team-config.js·.md)·'OfficeOps' 단독 말을 쓰지 않는다(설정 탭 이름은 '⚙️ 설정 › 🏢 OfficeOps 탭'처럼 자리로만). hold-v612.unit ② 가 지킨다.
- 설정 = 이 기기 localStorage `hj_more_hold` = `{show:[다시 보이게 한 id]}`(즐겨찾기·최근 사용과 같은 자리 — 새 최상위 키를 만들지 않고, 자동 판정이 기기마다 다른 연결값을 보기 때문).
- 더보기(`openMoreSheetV2`): 분류에서 보류를 빼고(분류 6개·칸 126개 그대로) 맨 아래 `details.more-cat-block.more-hold#moreHold`(접힘) '보류 n개 보기' — 줄 `[data-hold-row]`(자동 `[data-hold-auto]`)·까닭·`[data-more-unhold]` [다시 보이기]·`[data-more-holdreset]` [처음 보류로].
  더보기 칸은 그 칸 단추 그대로 열고, 따로 항목은 `[data-hold-open]`. 검색 결과에는 `[data-hold-tag]` '⏸ 보류'. 최근 사용은 보류 뺌, 즐겨찾기는 그대로.
- 대시보드 ✅ 오늘 현장 업무: `dashboardTodoBtnsHTML`(`#dashboardTodoBtns[data-hold-sig]`) — 팀 공유 할일·팀 업무·인수인계·직원 작업실은 보류가 아닐 때만, '✅ 할 일 확인·추가'. 바뀌면 `hjHoldDashRefresh` 가 **그 줄만 제자리에서**.
  **할 일 하나(18, 검토 뒤)**: 할 일은 ✅ 할 일(현장 자료와 함께 저장) 한 곳 — 대표 PC·폰처럼 중계가 연결된 기기에서도 대시보드 할 일 단추는 하나, 안내 글도 '한 곳에'(분석 D12 — 주인은 기본 할 일).
  내 업무 창: `#mwBoard`·`#mwShared`(공유 할일 보류면 없음)·'🏢 직원 작업실' 줄(`hjMyWorkTeamShown` — teamroom 보류가 아니거나 이 창이 서버를 확인했을 때만, `[data-mw-teamh]`).
  ☁ 팀 공유 할일 창: 직원 작업실 링크·'직원 포털 이전 초안' 단추는 teamroom 보류면 없음. 남은 공유 할일은 내 업무 목록에 그대로 섞여 보인다(숨기지 않음).
- 📖 사용설명서: `hjHelpHoldNote(it,rows)` — 보류 중인 기능의 설명(예 '더보기 [📸 사진 견적]')에 `[data-help-hold]` '⏸ 지금 보류 중 — 더보기 맨 아래 [⏸ 보류]에서 열 수 있어요'(광고 관리 = adpostlog, `HJ_HELP_HOLD`).
- 📑 매출 기준 칸(#goalSalesStmt)은 📊 매출 목표 안에 있다 — goal 이 보류면 [📑 작업내역서만 세기] 알림이 '더보기 맨 아래 ⏸ 보류 › 📊 매출 목표'를 가리킨다.
- 14 견적: '✍ 견적 작성' 탭 목록·편집·작업내역서 반영은 그대로, `#qmNew` 만 보류 · `[data-qm-claude]` '실제 견적서는 Claude 견적 만들기(단가표 엑셀)로' · `hjQuoteStartFor` · 검색 '새 견적서'(`hjQuoteNewOpen`)는 보류면 `hjQuoteNewHeldView`
  ([이번만 앱에서 쓰기] = 예전 길). 보류 칸의 '새 견적서 작성'은 `hjQuoteNewDirect`. AI 비서 도구(create_quote_draft·ai_quote·photo_quote)는 그대로.
- 광고 탭 `[data-adadd]` [＋ 게시 기록]은 adpostlog 보류면 없음(안내는 카톡봇 '홍보' 명령 → PC 홍보 게시 기록 — 파일 이름 없이). 22 🧰: 맨 위 `#cwKakaoBot` 안내 · `CW_MOVED`(cw_sitesort·cw_photoin·cw_chatphoto·cw_photoassign — 카톡봇 관리 프로그램 「클로드 명령」과 겹침)는 맨 아래 접힌 `#cwMoved`(저장·복사 그대로).
  관리 프로그램 screens.js 대조(검토 뒤 바로잡음): 「일정 정리」(m3)는 감시 방 일정 → 구글 캘린더 **와** '구글 캘린더에만 있는 공사 일정을 현장 앱에 넣을 수 있게 정리'까지 해서 cw_calsync 와 일부 겹친다 ·
  「월간 정리」(e10 '현장별 매출·지출·미수금 리포트')는 cw_month(📊 월간 자료 종합 정리 — 카드·세금계산서·통장 + 현장별 수입·지출·이익)와 현장별 손익이 겹친다.
  둘 다 남기고 `#cwKakaoBot` 아래 `[data-cw-diff]` 한 줄로 차이(여기 = 현장웹 맞추기 창·엑셀 보고서 / 관리 프로그램 = 봇)를 적었다. cw_month 는 활성 Cowork 예약이 있어 대표 확인 대기(⑦).
- **크로미움의 접힌 `<details>` 안 요소는 getClientRects 가 상자를 준다 — 접힌 칸 안이 보이는지는 `checkVisibility()` 로 보라**(claudecmds-v529 ④).

**단계 갈래(24) — 🧹 받을 돈을 다 받은 '상담' 현장을 근거 날짜로 '완료'**
- 문제: 11/18 실자료 현장 82곳 중 77곳이 단계 0(상담)이라 🛡 파수꾼 '멈춘 현장'·보증 만료·진행률이 뜻이 없었다. **파수꾼(`hjWatchScan`)·보증(`hjWarranty`)·방치 현장은 stage 가 아니라 doneAt 을 본다.**
  `setStage` 로 '완료'를 누르면 doneAt 이 오늘이 되므로 이 창은 setStage 를 쓰지 않고 근거 날짜를 doneAt 에 바로 적는다(v381 '한꺼번에 완료'와 같은 꼴). **여러 현장을 한꺼번에 완료로 바꾸는 새 길도 setStage 를 쓰지 마라.**
- 대상·근거 `hjStageTidyPlan({today,stats})`(읽기만): 보관 안 한 단계 0 현장 중 이름이 하나뿐인 것. 돈은 `projStats` 그대로, 마지막 입금일(payLog 금액>0·오늘까지), 마지막 작업일(작업내역서 줄 `d`/`stmt.date` · 그 현장 일정(상담|실측|견적 제목·💰·루틴 빼고, 여러 날은 끝날) ·
  작업 공정 사진 `hjPhotoWorkPhases`·v611 `hjPzArchivedEach`), 앞으로 일정. 규칙 `hjStageTidyRule(f)`(순수): 완납 → '완료' 체크(**준공일 = 마지막 작업일**, 작업 날짜 기록이 없을 때만 마지막 입금일 ·
  마지막 입금일은 근거 글 '마지막 입금 M/D'로만) · 일부/미입금/금액 없는 입금/작업만은 체크 끈 '완료'(앞으로 일정 있으면 '시공') · 나머지 `left`.
  **검토 뒤 바뀜(11/19)**: 처음엔 '마지막 입금일 먼저'였는데, 실자료 미리 체크 19곳의 준공일이 모두 협력사 일괄 입금일 11/5·11/11 에 몰려 실제 작업 끝(9/1~11/11)보다 최대 71일 늦었다 —
  보증서 '작업완료일'·`hjWarranty` 만료·파수꾼·AS 보증 판정이 doneAt 을 그대로 쓰므로, setStage 가 doneAt 을 오늘로 미는 것을 막으려던 이 창의 목적과 같은 방향의 왜곡이었다. 입금일로 되돌리려면 대표 결정을 받아 이 줄과 화면 글을 같이 고쳐라.
  **남은 돈 금액·'미수' 글자는 보이지 않는다**(receivable-removed).
- 창 `hjStageTidyView({back})` `#hjStageTidy`(표 `.std-table` · 날짜 `.stdDate` max 오늘 · `.stdChk` · `#stdPickDefault`·`#stdPickNone` · 폰 ≤640px 카드).
  **날짜를 고쳐도 체크는 저절로 켜지지 않는다**('체크한 것만') — 체크가 꺼진 줄의 날짜를 고치면 그 칸 아래 `[data-stage-tidy-datehint]` '체크해야 바뀌어요'. 반영 `hjStageTidyApply(plan)`: 직원 모드·오래된 창 거부 → 빈/미래 날짜면 안전판 전에 멈춤 →
  안전판 '현장 단계 정리 전' 1회 → 줄마다 다시 보고 그 사이 바뀐 현장은 그대로 → stage·doneAt 만(완료가 아니면 doneAt 을 doneAtPrev 로) → `portalAutoSync` → `markDirty`. [↩ 되돌리기] `hjStageTidyUndo`(안전판 '…되돌리기 전', 그 뒤 안 바뀐 현장만).
- 입구: 왼쪽 현장 목록 `#sideStageTidy`(render 뒤 `HJ_STAGE_TIDY_SIDE_MS` 600ms 에 한 번 세어 그 단추만 고침 — 실자료 한 번 20~25ms. **폰(`__mobileMode`)이거나 목록이 화면에 없으면 다시 세지 않는다**) ·
  폰 현장 시트 `#psStageTidy` — 이 둘은 체크해 둘 제안(on)이 있을 때만. 💤 방치 현장 창 `#stpStageTidy`(`hjStageTidyCounts` — **제안이 하나라도 있으면**, '2곳 (+확인 2곳)'·'— 확인할 제안 n곳') ·
  기능 찾기 `HJ_ACTIONS` '현장 단계 정리' — 한 번 반영해 on 이 0 이 된 뒤에도 남은 제안으로 돌아오는 길. 직원 모드·데모는 0. (방치 현장이 0곳이면 그 창에는 입구가 없다 — 기능 찾기로.)
- 실자료(11/18 사본, 읽기만, 검토 뒤 규칙): 단계 0 진행 현장 67곳 → 미리 체크 19곳(준공일 = 마지막 작업일, 13개 날짜 9/1~11/11 · 예전 규칙이면 입금일까지 0~71일 늦음) · 체크 끈 제안 25곳 · 뺀 현장 23곳.
  체크 끈 25곳에는 일부 입금·미입금·작업만 현장이 들어 있다(분석 WA6 '입금까지 끝난 현장'보다 넓다 — 체크는 꺼 둠). 표는 저장소에 두지 않는다(다시 만드는 법은 위 배포 순서 5).
  **v613(사진 ZIP v612 병합 뒤)**: v612 가 보관한 사진은 앱 기록(구글 사본 기록 — 종류·촬영일시·현장·작업명 그대로)으로 남아 위 '작업 공정 사진'으로 그대로 잡힌다. `hjPzArchivedEach`(v611 요약 days/labels)는 v612 가 옛 원본 ZIP 을 되살리기 전까지만 남는다(되살리는 같은 저장에서 days 를 뺀다 — 두 번 안 셈). 실자료 사본(현장 요약 photoArchive 0곳)으로 다시 계산 = 같은 결과(19·25·23, 제안 JSON 똑같음). 합성으로 그 사본의 '작업 사진' 근거 현장 22곳 사진 737장을 v612 보관 꼴로 바꿔도 제안이 똑같다.

**관리사무소 갈래(32·17) — 관리사무소 접수를 별도 Apps Script 프로젝트로 나눌 스위치 · 포털 소스 옛 판 표시**
- 관리사무소 접수(공개 action officeLogin·officeList·officeGet·officeCreate·officeUpdate·officeCancel·officeUpload·officePhoto)를 별도 Apps Script 프로젝트로 나눌 수 있게 했다(배포·잠금·실행 시간 분리). 앱(index.html) 무변경.
  **공개 저장소 — 왜 나누는지는 저장소에 적지 않는다**(항목 17과 같은 방식, 검토 뒤): docs·apps-script-office-intake README·IntakeMain.gs 는 '무엇을 나누는지(잠금·실행 시간)'만 쓴다.
  보호 경로 `apps-script/OfficeIntake.gs` 의 분리 스위치 머리 주석·`README_APPS_SCRIPT.md` 스위치 절의 첫 글도 같은 방식으로 다듬을 몫이다 —
  고치면 격리 검사 승인 지문을 다시 넣어야 해서(사람 승인 필요) 이 판에서는 두었다. 대표 승인(⑬) 때 같이 고친다(접수 프로젝트의 OfficeIntake.gs 도 글자 하나까지 같게 복사).
- `apps-script-office-intake/`: 별도 Apps Script 프로젝트(source-only — 자체 Script Properties·수동 deployment, `APP_TOKEN` 을 공유하지 않으며 Pages merge 로 배포되지 않는다). 붙여넣을 파일 넷(IntakeMain.gs·OfficeIntake.gs·OfficeIntakePure.gs·appsscript.json).
  **OfficeIntake.gs·OfficeIntakePure.gs 는 apps-script/ 와 글자 하나까지 같아야 한다 — apps-script 쪽을 고치고 복사**(검사가 지킨다). 공개 action 만 받고 내부·현장 자료 action 은 bad-request. `setupOfficeIntake`(편집기 1회)가 접수 폴더·공개 저장 파일을 만들고 ID 를 자기 속성에 적는다.
- 중계 스위치(`OfficeIntake.gs` 의 `oiRole_`): `OFFICE_INTAKE_MODE` 가 정확히 `external` + `OFFICE_INTAKE_STORE_ID` → 공개 action 은 잠금·Drive 전에 `office-intake-moved`, 내부 action 은 그대로 APP_TOKEN 뒤에서 바깥 저장소를 읽어 예전 모양으로 돌려준다.
- **두 Apps Script 프로젝트는 잠금을 나눌 수 없다 — 한 JSON 을 둘이 쓰지 마라.** 파일마다 쓰는 쪽 하나: `관리사무소접수_공개.json`(접수 프로젝트) · `관리사무소접수_내부.json`(중계). 읽을 때 `oiSplitMerge_` 로 합쳐 예전 한 파일 모양, 쓸 때 `oiSplitWrite_` 가 자기 칸만.
  상태가 부딪히면 현장 쪽 결정이 이긴다(두 기록 남음). 단지 목록은 중계 속성에만 두고 내부 파일에 사본, 접수 쪽은 30초 기억. 사진 폴더는 만물인테리어 안(현장웹이 중계로 관리사무소 사진을 본다).
- `tests/office-ops-server-isolation.check.js` 에 승인 본문 SHA-256(apps-script/OfficeIntake.gs·README_APPS_SCRIPT.md, 줄끝 LF) — **두 파일을 고치면 핀도 같은 커밋에서**. 속성 계약(office-intake-server)에 OFFICE_INTAKE_MODE·OFFICE_INTAKE_STORE_ID.
- 항목 17(11/19 바뀜): 현장웹 `apps-script-office-portal/` 은 옛 판 — **지금 정본은 대표 PC 의 외부 작업본**(`manmool-sites-portal/apps-script-office-portal`). **만물웹 저장소로 옮기는 일은 보안 검토가 끝날 때까지 미뤘다(2026-11-19).**
  README 맨 위 안내와 붙여 넣는 파일 `Code.gs`·`PortalPure.gs` 맨 위 주석 두 줄(옛 판·고치지 마세요·정본 위치)만 고치고 파일은 남김(기존 office-portal-*.unit.js 용 — office-intake-split ⑫ 가 안내·파일을 지킨다). 그 밖에는 이 폴더를 고치지 마라.

**통합에서 더한 것(이 판)**
- 도움말 두 줄: '홈페이지 문의 가져오기'(📥 웹 업무 연결 붙여넣기·📬 접수함·설정 자리 — 'AS 관리' 다음) · '현장 단계 한 번에 정리'('방치 현장 알림' 다음). 갈래가 더한 줄('AS 관리' 한 줄·'클로드 명령어 모음' 고침·'보류 묶음')은 그대로.
- `tests/mobile-field-flow.e2e.js` ③ 접힌 더보기 높이 — **기준 1150 그대로**(검토 뒤): 맨 아래 접힌 ⏸ 보류 줄은 따로 재서(`holdBlock` = 앞 분류 아래 끝 → 보류 줄 아래 끝, < 90px) 빼고 본다.
  '견적 작성' 바로가기 설명은 '저장된 견적·내역서 보기·고치기'(두 줄 안)로 줄였다. 폰 390 로컬 실측: 전체 1128 · 보류 줄 58 → 1070(= v611 과 같음, 여유 80px).
- `tests/office-intake-split.unit.js` ⑫ 포털 README 단언을 11/19 안내(옛 판·고치지 마세요·외부 작업본·보안 검토 뒤로 미룸, 만물웹을 정본이라 하지 않음)로 — 옛 안내로 되돌리면 실패 확인.

**검사**
- 새 검사: `webwork-as-v612.unit`(7)·`.e2e`(5) · `leadinbox-pull-v612.unit`(9)·`.e2e`(7) · `hold-v612.unit`(7)·`.e2e`(8) · `stagetidy-v612.unit`(8)·`.e2e`(6) · `office-intake-split.unit`(13구간·변이 15종). 단위 검사의 변이는 갈래마다 의도한 곳에서 실패 확인(기준선 2c8160d·5a87511 은 webwork-as·leadinbox-pull ①).
- 검토 반영(11/19 뒤) 검사: stagetidy unit ①⑤⑦(준공일 = 마지막 작업일·입금일은 근거 글 · 새 변이 `pay-first` → ① 실패) · e2e ①②③⑤⑥(날짜를 고쳐도 체크 안 켜짐·안내 · 반영 뒤 방치 창·기능 찾기 입구) ·
  hold unit ②③(중계 연결에도 공유 할일 처음 보류·남은 공유 할일이면 보임·까닭 글 · 예산 없이 지출 경고 → 예산 경고 보임 · 새 변이 `shared-when-relay` ② · `alert-budget-only` ③) · e2e ③④⑥(대시보드 할 일 하나·보류 15개 · 내 업무 직원 작업실 줄·공유 할일 창 링크 없음 · 도움말 ⏸ 줄 · 광고 안내 글) ·
  leadinbox unit ①②⑨(IDB 키는 주소 하나 · 세션 메모리 · 부팅 때 옛 IDB 세션 지움 · 로그인 창 보낼 곳 · 새 변이 `store-session` ①) · e2e ①②⑦ · my-work ⑦(미설정이면 직원 작업실 줄 없음) ·
  shared-todo(시작 때 `hj_more_hold={show:['sharedtodo']}` — 공유 할일 기능 자체를 본다) · mobile-field-flow ③(1150 유지·보류 줄 따로).
  로컬(Windows · VS Code Electron node · CDP 대역): *.check+*.unit 57개 중 54 통과(실패 3 = 위와 같은 환경 문제 — office-ops-server-isolation 은 얕은 클론의 기준 커밋 없음, 보호 파일 두 개의 LF SHA-256 은 지금 핀과 같음) ·
  대역 e2e: stagetidy 6/6 · hold 8/8 · leadinbox-pull 7/7 · webwork-as 5/5 · mobile-field-flow ②③★(①은 대역 탓) · web-work-bridge · claudecmds-v529 · action-search · darkfix-v399 · operations-review · donemany-v381 · donedate-v380 ·
  menu-integrity · mobile-more-tools · mobile-more-sweep · mobile-list · sitecmd-v604 · leakintakeweb-v431 · ownertodo-v460 · todo-list · mobile-todo-nav · app-version 통과.
  shared-todo·my-work 는 대역에서 기준선(90a2141)도 같은 곳(새로고침 뒤 상태 대기·filechooser)에서 멈춘다 — CI 에서 본다.
  e2e 의 변이·기준선은 hold-v612 만 로컬 대역으로 확인했다 — webwork-as·leadinbox-pull·stagetidy e2e 의 변이 표는 CI(playwright)에서 처음 돈다.
  `HJ_MANMOOL_ROOT=<만물웹 사본>` 이면 webwork-as·leadinbox-pull 이 만물웹 leak.html·buildLeadText·접수함 전이·오류 코드까지 대조한다.
- 의도를 지키며 고친 옛 검사: leakintakeweb-v431 · pages-artifact · demofix-v554 ⑤ · web-work-bridge(카드 4) · claudecmds-v529 · sitecmd-v604 · mobile-field-flow · darkfix-v399 · operations-review ·
  consultquote-v384·dcsales-v391·quotelink-v388·quotewait-v389·reviewfix-v387·reviewfix-v398·bathlink-v411(시작 때 `hj_more_hold={show:['quotenew']}` — 새 견적 길 자체를 검사) · office-intake-server(속성 2개).
- 통합 트리 로컬(Windows · Node 대신 VS Code Electron node · playwright 없음): `*.check.js`+`*.unit.js` 57개 중 54 통과 — 실패 3개(mutation-anchors 의 playwright require 표 2개 · office-ops-server-isolation 얕은 클론에 기준 커밋 없음 · sri CRLF fixture)는 v611 기준선에서도 똑같은 환경 문제.
  office-ops-server-isolation 의 새 SHA-256 핀 두 개는 LF 본문 해시로 따로 맞춰 봤다. e2e 는 설치된 Chrome 을 CDP 로 모는 임시 대역(저장소 밖)으로: 새 e2e 4개 26/26 · web-work-bridge · leakintakeweb-v431 · claudecmds-v529 · sitecmd-v604 · pages-artifact ·
  operations-review · darkfix-v399 · consultquote-v384 · mobile-more-tools · menu-integrity · action-search · mobile-more-sweep · donemany-v381 · donedate-v380 · app-version · mobile-list 통과, mobile-field-flow ②③★ 통과.
  대역에서만 떨어지는 것(v611 기준선에서도 똑같음 — 대역 탓): mobile-field-flow ①(카메라 시트) · demofix-v554 ②(대역 크롬의 스크롤바 15px). **진짜 판정은 PR 뒤 CI 전체 회귀**.
- **v613 병합 트리 로컬(11/19, 같은 Windows·대역)**: `*.check`+`*.unit` 57개 중 54 통과 — 실패 3 은 위와 같은 환경 문제(mutation-anchors 는 대역을 NODE_PATH 로 주면 검사 53개·기준 글 437곳 통과 · office-ops-server-isolation 은 보호 파일 두 개 LF SHA-256 = 지금 핀, AGENTS 단언 따로 통과 · sri 는 LF fixture 로 통과).
  대역 e2e: 새 e2e 4개 26/26 · photozip-v612 8/8(LF fixture·python3 zipfile) · reviewfix-v387 7/7(시계 고정 줄 포함) · menu-integrity 8/8 · action-search 10/10 · app-version 8/8 · stmtphoto-v568 5/5 · unbilled-v566 6/6 · photo-tools-select · healthline-v524 4/4 통과.
  대역에서 떨어지는 것은 기준선 둘(05616db · origin/main 7787c66 을 같은 8299 에 띄움)에서도 같은 곳: mobile-field-flow ①(카메라 시트 4개) · mobile-more-sweep 세 번째 판(폰 모드 768 form close timeout) · folderguard-v532(stale appState). **진짜 판정은 PR 뒤 CI 전체 회귀**.
- **v613 검토 2(11/19)**: ☁ 팀 공유 할일 보류 판정 = 내 업무가 **마지막으로 읽기에 성공한** 남은 수(`sharedOpenN`) · 읽은 뒤 내 업무 단추·대시보드 줄 제자리 갱신 · 공개 저장소 글 정리(접수함 주석·이 문서·검사 머리글의 저장 위치 이유를 중립 문장으로, 동작 무변경 · 포털 README·이 문서의 대표 PC 폴더 경로 → 작업본 이름만).
  hold unit ②(실제 `hjMyWorkSharedLoad` 로 읽기 성공·다시 여는 중·읽기 실패·다 끝냄·중계 끊음·처음부터 실패 · 새 변이 `shared-state-only` → ② 실패) · hold e2e ④(읽은 뒤 내 업무 [☁ 팀 공유 할일]·대시보드 단추가 제자리에서 생기고, 다시 열어도(읽는 중) 그대로, 다 끝내면 빠짐 · 새 변이 `no-shared-sync` → ④ 실패 · 고치기 전 9cbaa0b 도 ④ 실패).
  로컬(같은 Windows·대역): `*.check`+`*.unit` 57개 중 54 통과(실패 3 = 위와 같은 환경 문제 · mutation-anchors 는 대역 NODE_PATH 로 검사 53개·기준 글 439곳 통과 · 보호 파일 두 개 LF SHA-256 = 지금 핀 · AGENTS 단언 통과) ·
  대역 e2e: hold-v612 8/8 · leadinbox-pull-v612 7/7 · ownertodo-v460 · todo-list · mobile-todo-nav · menu-integrity 통과 · my-work 는 filechooser(④ 사진) 전까지·그 칸만 뺀 사본 통과 · shared-todo 는 1~4 통과 뒤 새로고침 대기에서 멈춤(9cbaa0b 를 같은 8299 에 띄워도 같은 줄 — 대역 탓).
- 대표 확인 대기: ① A/S 접수일 = 붙여 넣은 날(보증 판정 기준) ② 웹 A/S 는 현장 고객 칸(전화)을 채우지 않음 ③ 누수 '다른 원인'이면 그 메일은 접수되지 않고 새 현장 제안으로 ④ 접수함 승인 메모에 현장 이름
  ⑤ 접수함 로그인은 창 메모리에만(검토 뒤 — 세션을 기기 저장소에 남기지 않는다) → 앱을 새로 열 때마다 관리 비밀번호로 다시 로그인
  ⑥ 처음 보류 13개 목록(☁ 팀 공유 할일 포함)·보류 설정은 기기별 ⑦ cw_calsync·cw_stmt·cw_month 는 남기고 cw_photoassign ↔ '확인필요 정리' 판정 · cw_month 와 관리 프로그램 「월간 정리」 중 어느 쪽을 쓸지(현장별 손익이 겹침, cw_month 예약이 켜져 있음)
  ⑧ 상담 끝·대시보드 '견적 안 쓴 현장'·서류 만들기의 [🧾 견적서 쓰기]도 보류 안내를 거친다 — **안내를 닫으면 예전과 달리 단계가 상담 → 실측으로 바뀌지 않는다**([이번만 앱에서 쓰기]에서만). 이 단추들을 보류 때 숨길지·'단계만 실측으로'를 둘지 대표 결정
  ⑨ 단계 정리 완료일 = **마지막 작업일**(검토 뒤 바뀜 — 입금일이면 보증 시작이 최대 71일 늦다. 실자료 표를 보여 주고 확인받는다)
  ⑩ 관리사무소 접수 30초 반영 지연 ⑪ 스위치 사이 짧은 공백(만물웹 주소 바꾼 뒤 중계 스위치까지 관리사무소 로그인 안 됨 — 지금 단지 0곳) ⑫ 되돌리면 새 프로젝트로 들어온 접수는 옮겨야 보임
  ⑬ 보호 서버 파일(apps-script/OfficeIntake.gs·README_APPS_SCRIPT.md) 변경과 격리 검사 승인 지문 — 명시 승인 뒤 병합(위 배포 순서 4).
     승인할 때 두 파일의 분리 스위치 머리 글을 '무엇을 나누는지(잠금·실행 시간)'만 쓰게 다듬고 승인 지문을 새로 넣을지도 같이 정한다(공개 저장소 글 — 접수 프로젝트 OfficeIntake.gs 도 같게).
  ⑭ 더 접을 메뉴: 11/18 실자료에서 expenses·trips·quoteSets·priceBook·contacts·workLogs 도 0건이다 — 간편 장부·경비 분류·영수증 스캔·차량 운행일지·품목 세트·단가장·연락처·⏱ 작업시간(workLogs) 등은 아직 보인다.
     (v625 바로잡음: 📝 음성 현장일지는 workLogs 가 아니라 일정의 작업 보고 schedule.report 에 적는다 — workLogs 는 ⏱ 작업시간(출퇴근 시각). v625 에서 expenses·trips·workLogs·contacts 는 접었다.)
     품목 세트·단가장은 앱 안 견적 편집기(보류)만 쓴다. 대표가 고르면 `HJ_HOLD_DEFAULT` 에 n() 과 함께 더한다(지금 목록은 처음 13개뿐).
- 안 한 것(다음 판 후보): 메일 수신 시각으로 A/S 접수일 적기 · AS 이력 엑셀에 웹 접수 표시 · 실제 배포된 접수함 서버와 붙여 보기 · 자동 당겨오기·새 문의 알림 · 웹 업무 연결 안내 aside → div ·
  단계 1~2 현장 완료 제안·더보기 칸(기능 찾기 '현장 단계 정리'는 더함) · 아무 기능이나 접는 편집(지금은 [처음 보류로]만) · 일정 ⋯ 📋 작업지시·#lead= 수신부·📱 진행 공유·💬 셀프 견적은 보류 안 함(분석 DA7 이름 — 대표 확인 ⑭) ·
  옛 관리사무소접수.json 옮기기(지금 0건) · 보호 서버 파일의 이유 문장 중립화(승인 지문 필요 — ⑬) · 방치 현장 0곳일 때 그 창의 단계 정리 입구.

## 2026-11-19 v612 🗜 한 달 지난 현장 사진 — PC 에는 줄인 사진 ZIP, 앱(폰·PC)에서는 구글 서버 사본 (v611 바꿈)

대표 지시(11/19 "Pc에서는 압축 관리하고 구글서버에는 사진 자료가 올라왔게해서 pc에서만 용량을 주릴 수 있게해줘"). 물음 두 개에 대표 답:
원본 = **원본은 안 남김**(구글에는 앱이 늘 올리던 사본 긴 변 1600px, PC ZIP 에는 줄인 사진 긴 변 2000px — 원본 화질은 어디에도 안 남는다), PC = **줄인 사진 ZIP**(2.9GB → 약 0.4GB 짐작).
사진은 앱(폰·PC)에서 구글 사본으로 그대로 보인다 — v611 처럼 앱 목록에서 빠지지 않는다.
**핀** `hyeonjang-v612-photozipdrive`. 새 최상위 저장 키 없음(현장 안 `p.photoArchive` 그대로), apps-script·AI_TOOLS 무변경, 고객 발송 없음. 바깥 요청은 기존 중계 action(listFiles·upload·thumbnail)뿐.
- 대상 `hjPhotoZipPlan` 은 v611 그대로(+ `noDrive` = 구글 사본 ID 없는 수). **구글 서버 연결(`relayReady`)이 없으면 아무것도 안 한다** — block 'relay'(손으로는 안내·[지금 보관] 잠김, 자동은 마지막 결과에만 why 'relay' — 기다려도 안 생기니 15초 재시도 안 함).
- 구글 사본 확인: 실행마다 `hjPzDriveIndex`(cloudApiListFiles('photo') — deep·2000개 상한) 한 번. `hjPzDriveHas` = 목록에 있으면 있음 · 목록이 다 왔는데 없으면 없음(서버에서 사라짐) ·
  목록이 잘렸으면(truncated) 그 사진만 `cloudApiThumbnail`(ok·not-ready·too-large = 있음, not-found·forbidden = 없음, 그 밖·연결 오류 = **모름 → 이번엔 안 지움** `res.unknown`). 목록을 못 받으면 why 'drivelist'(아무것도 안 함).
  없으면 `hjPzDriveUpload` = relayBuildUploadPayload + relayCall('upload')(relayUploadFiles 와 같은 사본·같은 _driveSize 셈) → 기록에 `_driveId`·`_driveMimeType`·`_driveSize`·`_relayLink` + markDirty(멈춰도 다시 안 올리게).
  bad-request·too-large·형식 = 못 올림(그 사진은 PC 에 그대로 `res.noDrive`), 인증 오류면 그 실행의 나머지 올리기를 멈춘다. 목록에 없는 Drive ID(만물인테리어 폴더 밖·지워짐)는 새로 올려 ID 를 바꾼다.
- 줄인 사진 `hjPzShrink`: jpg·png·webp·gif·bmp 만 그려(EXIF 방향 반영 `imageOrientation:'from-image'`, 흰 바탕) 긴 변 `HJ_PZ_SHRINK_PX`(2000) JPEG q0.85 → `hjPzExifJpeg` 가 캔버스 JPEG 의 JFIF(APP0)를 빼고 SOI 바로 뒤에
  Exif(APP1) — IFD0 → Exif `DateTimeOriginal`(**한국 시각**) · GPS(위·경도, 0,0 이면 안 적음). 앱 판독기(EXIF.js·parseExifDate·dms)로 같은 값이 읽히는 것을 검사가 본다.
  못 그리는 HEIC·TIFF 나 줄여도 안 작아지면 그 바이트 그대로. 같은 그림으로 긴 변 `HJ_PZ_THUMB_PX`(320) 미리보기를 만들어, 기록을 바꾼 뒤 IDB `thumb:<Drive ID>`(relayGetThumbnail 캐시)에 넣어 둔다 — PC 가 서버에 다시 안 묻는다.
- ZIP: v611 과 같은 자리·같은 쓰기(STORE·UTF-8·`hjPzVerify`·`.작성중`), 이름 `촬영일/원래 이름`(줄여서 JPEG 가 되면 .jpg). 끝(EOCD) 주석 **`HJ_PZ_ZIP_TAG` = 'hj-photozip-v2'**(영문 — 압축 프로그램 글자판과 무관) = 줄인 사진 ZIP 표시.
  표시가 있는 ZIP 에만 덧붙이고(`hjPzOpenPart`), 검사도 표시를 본다. csv v2 열(`HJ_PZ_CSV_HEAD`): …·원본 크기·보관 크기·줄임(예/원본 그대로)·구글 사본 ID·**원본 CRC32**·CRC32 — `hjPzCsvParse` 는 v611 의 '크기(바이트)'를 원본 크기로 읽는다.
- 마무리 순서 `hjPzFinish`: ZIP 검사 → 읽은 뒤 그대로인지(`hjPzSame` 크기·수정 시각) → **기록을 구글 사본 기록으로 바꿔 저장**(`hjPzConvert` → `hjPzGoogleBacked`: handle·_file·_heicFile·thumb 없음,
  `_virtual`, `_relayLink`, ocr 'pending' → 'na', 나머지 칸·id 그대로 — `guardedPersistMediaFiles` 원자 저장, 정리 표시·다시 불러오지 않기 없음) → **저장된 뒤에만** 원본 지우기(`hjPzDeleteSource` — 같은 파일·크기·수정 시각).
  저장이 끝내 안 되면 원본을 지우지 않고 why 'commit'(ZIP 에는 있으니 다음 실행이 다시 안 담고 마무리). 원본을 못 지우면 기록은 이미 구글 사본 — 다음 폴더 읽기에서 PC 기록으로 다시 잡히면 다음 실행이 지운다.
  **v611 의 순서(지우고 나서 목록 저장)로 되돌리지 마라** — 이번에 올린 사본 ID 가 저장되기 전에 원본이 사라지면, 앱을 다시 열 때 그 기록이 Drive ID 없이 폴더 읽기 prune 에 빠진다.
- 이미 ZIP 에 든 사진(같은 원래 위치·원본 크기·**원본 CRC32**)은 다시 안 담고 기록만 바꾸고 원본을 지운다(later). 같은 자리·크기라도 내용이 다르면 새로 담는다(' (2)').
  파일이 이미 없는 기록(heal)은 구글 사본이 확인되면 기록만 바꾸고, 없으면 그대로(`res.missing`).
- 현장 요약 `p.photoArchive` 는 실행 끝(`hjPzProject` finally)에 그 현장 ZIP 들의 csv 로 다시 센다(`hjPzSummaryFrom`, 바뀌었을 때만 markDirty):
  `{v:2(옛 원본 ZIP 이 남았으면 1), n, bytes(원본), zbytes(ZIP), zips, from, to, at, days?, labels?}`. 지금 있는 다른 현장 이름의 줄은 빼고, 지금 없는 현장 이름(바꾼 이름)의 줄은 센다.
  `days/labels` 는 v611 때 앱에서 빠진 사진만 남는다(`hjPzArchivedEach` — 📑 내역서 사진 수). ZIP 찾기 `hjPzParts` = 이름 사슬(`<현장>_사진보관(_k).zip`, 덧붙이는 곳) + 요약 zips 에 적힌 ZIP(이름을 바꾼 현장).
- **v611 옛 원본 ZIP(표시 없음) 바꾸기** `hjPzMigratePart` — 요약이 v!==2 이고 zips 가 있는 현장은 대상 사진이 없어도 돈다(`hjPzLegacyProjects`):
  ① csv 줄마다 앱 기록을 되살린다 — 정리 표시의 Drive ID 가 서버에 있으면 그 ID, 없으면 ZIP 원본으로 지금 올림(못 올리는 형식은 ZIP 에 원본 그대로·앱엔 없음, 모름·일시 실패는 ② 를 미룸).
  applyData 꼴 가상 기록(현장·공정·작업명·동·호수(라벨로 다시 찾음)·촬영일시·위치·주소) · 정리 표시 되살림(그 Drive ID 와 '' 의 열쇠, `hjTombUpdate` added) · 다시 불러오지 않기에서 뺌 ·
  그 현장 days/labels 에서 뺌(`hjPzSummaryRestore`) — 20장씩 한 원자 저장(실패면 표시·요약 되돌림). ② ①이 다 됐으면 ZIP 을 `.작성중` 에 다시 쓴다(앱에 구글 사본 기록이 있는 사진만 줄이고, 나머지는 원본 그대로,
  날짜는 옛 항목 그대로, 새 csv 하나) → 검사 → 원래 이름으로 옮겨 쓰기 → 검사. 깨진 항목이 든 옛 ZIP 은 그대로 두고(`res.badZip`) 다른 일은 이어서.
- 실행 끝에 기록을 바꿨으면 `saveProject(true)`(폴더 `_현장.json` 을 지금 자료로) — 같은 세션에 [다시 스캔]하면 `loadProject` 가 폴더 저장본·처음 불러온 자료(`__lastData`)로 맞추는데,
  거기엔 이번에 올린 구글 사본 ID 가 없어 PC 원본 없는 기록이 prune 으로 빠진다. **`__lastData` 는 저장으로 바뀌지 않는다** — PC 원본 없는 기록을 세션 중에 만드는 새 길도 이것을 보라.
- 폴더 읽기 '⚠️ 스캔된 파일이 평소보다 적어요'(v100 안전장치) 기준 = `_savedFileCount − hjPzArchivedCount()`(v2 요약 n 합) — 빼지 않으면 보관 뒤 폴더를 읽을 때마다 거짓 경고 + 색인 정리 끔.
- 화면: ⋯ 사진 도구 항목·창 글(줄인 사진·원본 화질 안 남김·구글 사본) · `[data-pz-nodrive]` 구글에 먼저 올릴 n장 · `[data-pz-legacy]` 예전 방식 현장 안내 · 현장 줄 '원본 X → ZIP Y'·`[data-pz-old]` ·
  결과 글(올림·되살림·옛 ZIP·못 올림·모름·저장 못 함) · 도움말 줄. 바뀌지 않는 것: 동영상·현장 미지정·최근 한 달·구글 사본(지우지 않음)·원본 전송(_mediaOriginal) 기록·Web Lock·자동·[멈추기]·
  안전판 1회·자동화 브라우저 예약 없음·`_사진보관` 스캔 안 함.
- 검사 `tests/photozip-v612.e2e.js` 8/8 — **v611 검사(photozip-v611.e2e.js)는 지웠다**(옛 동작 — 원본 ZIP·목록에서 뺌 — 을 지키던 검사). OPFS + python3 zipfile + 페이지 안 가짜 중계(relayCall: listFiles·upload·thumbnail,
  앱의 다른 서버 길은 끔) + EXIF.js 2.3.0 고정본: ① PLAN(+EXIF·막음) ② RUN(확인·올림·못 올림·줄임·EXIF·csv·표시·기록·저장본·미리보기·요약·내역서) ③ APPEND(덧붙임·later·CRC 가드·heal·missing·_2·멈춤)
  ④ GUARD(깨짐 둘·안전판·바뀐 원본·저장 실패 → 다음 실행·서버 없음·목록 실패·잘린 목록+미리보기·막음·스캔 거부) ⑤ MIGRATE(**진짜 v611 2c8160d 페이지로** 원본 ZIP·정리 표시·removed_ids·days 를 만들고,
  같은 기기 자료를 v612 로 열어 되살림·다시 씀·내역서 사진 수 두 번 안 셈·다시 열어도 그대로·두 번째는 할 일 없음) ⑥ AUTO(진짜 scanDir → 자동 → 다시 읽기: 기록 남음·평소보다 적어요 없음 · 서버 없으면 기록만)
  ⑦ UI · ⑦-2 폰 390·핀·오류 0·바깥 쓰기 0. 기준선 2c8160d(v611)는 ① 실패. 변이 16종 모두 의도한 곳에서 실패: all-ages ① · no-drive-check·no-shrink·no-exif·remove-records ② · no-crc-guard·no-heal ③ ·
  no-verify·no-tmp·delete-first ④ · no-restore·no-days·no-tomb-revive ⑤ · no-scan-guard·no-auto·no-scan-skip ⑥. 관련 32개(scandup·relayscan·folderguard·project-scan-order·casefolder·settings-safety·
  photo-intake-safety·photo-no-recovery·gd-reingest·stmtphoto·unbilled·stmttab·healthline·photo-tools·mobile-more 둘·photodupsync·phototwins·drivetomb·photodupclean·placejudge·photoview·visitunit·worklabel·
  chatphoto·photo-source·photo-delete 둘·photo-safety·relay-queue·relaysync·pcupload) 통과, 정적 *.check.js 전부.
  전체 회귀(이 컨테이너, `LANG=C.UTF-8` · 동시 3 · 20분): 505개 중 504 통과 — 실패 1 = reviewfix-v387 R4(아래, main 에서도 같은 날 떨어짐), 재시도 통과 1(leakdetect-v420 — 병렬 부하).
- 같이 고친 것: `tests/reviewfix-v387.e2e.js` R4 가 **11/19 부터 어느 가지에서나 떨어졌다** — 시험이 `localDate` 만 2026-11-05 로 고정하고, 앱 `staleProjectData` 는 실제 시계(`new Date()`)로 '14일 방치'를 세서
  오늘(11/19)이 그날부터 14일째가 되자 '방금 받은 문의'가 방치 현장이 됐다. `page.clock.setFixedTime(2026-11-05 10:00 +09:00)`(다른 검사와 같은 꼴)로 시계도 고정 → 7/7. 앱 코드는 그대로.
  **날짜를 고정하는 검사는 `localDate` 만 바꾸지 말고 시계(page.clock)도 같이** — v552 notefilter-v475 와 같은 종류.
- 대표 확인 대기: ① 첫 실행은 구글 사본이 없는 사진을 올린다(한 장 2~3초 — 수백 장이면 수십 분, 진행 띠·[멈추기], 다음 실행이 이어서) ② PC 에 ☁️ 서버 연결이 돼 있어야 한다 ③ HEIC 은 줄이지 않는다(구글에도 HEIC 그대로)
  ④ v611 이 이미 돌았다면 첫 v612 실행이 그 사진을 앱에 되살리고 ZIP 을 줄인다(못 올리는 형식은 ZIP 에만) ⑤ 줄인 ZIP 크기(2.9GB → 약 0.4GB)는 짐작 — 사진에 따라 다르다.
- 안 한 것: 실제 Windows 탐색기·7-Zip 으로 연 확인 · 실제 Apps Script·실기기 확인(합성) · 원본 화질 보관(대표 선택으로 안 함) · 동영상 · 폰 전용 사진 · 잘린 목록의 미리보기 확인을 여러 개 동시에 · 올리기 동시에 여러 장.

## 2026-11-18 v611 🗜 한 달 지난 현장 사진 → 현장별 ZIP 보관 · 낱장 삭제 (PC 에서 폴더를 열면 자동)

> **v612 에서 바뀜**(위) — 원본 ZIP·앱 목록에서 뺌 → 줄인 사진 ZIP·기록은 구글 사본으로 앱에 남음. v611 이 만든 원본 ZIP 은 v612 가 바꾼다. 아래는 v611 당시 기록이고, 검사 photozip-v611.e2e.js 는 v612 검사로 바뀌었다.

대표 지시(11/18 "프로젝트에서 1달 넘어간 사진은 압축해서 보관해서 정리 될 수 있게해줘 원본은 압축본으로 보관 사진은 삭제 코드 수정 해줘").
물음 두 개에 대표 답: 압축 방식 = **현장별 ZIP 으로 묶기**(원본 화질 그대로 · 용량은 거의 안 줄고 · 낱장은 앱 사진 목록에서 빠짐 — '사진마다 작게 줄이기'(긴 변 2000px)가 아님),
실행 = **PC 에서 앱 열면 자동**(묻지 않음). 그날 대표 PC 자료(읽기만): 한 달 지난 PC 폴더 사진 870장 2.9GB(모두 `_정리완료/` · 현장 37곳 · 동영상 7개 별도), Drive 전용 기록 496장, 전체 사진 1,829장.
**핀** `hyeonjang-v611-photozip`. 새 최상위 저장 키 없음(현장 안 `p.photoArchive`), apps-script·AI_TOOLS 무변경, 고객 발송 없음, 바깥 요청 없음.
**이 판부터 앱이 PC 원본 사진 파일을 지운다** — v297 부터의 '원본은 지우지 않는다(앱 목록만)'의 첫 예외(대표 지시). 지우기 전에 같은 바이트가 ZIP 에 들어갔고 ZIP 을 다시 읽어 CRC32 가 맞는 것을 확인한다.
다른 길(🗑 사진 삭제·중복 정리·AI 도구)은 여전히 목록만 — **새 길에서 원본을 지우려면 이 판의 '검사한 보관본이 있을 때만' 규칙을 따르라.**
- 대상 `hjPhotoZipPlan({today})`(읽기만): 현장이 정해진(지금 있는 현장 이름) PC 폴더 사진 — 이번 스캔의 `handle` 이 있는 기록, 사진 확장자(`IMG`), 크기>0 — 중
  촬영일(한국 날짜 `hjKDayFast`)이 `hjPzCutoff(오늘)` = **한 달 전 같은 날**(그 달에 없는 날이면 그 달 마지막 날 · 11/18 → 10/18)보다 앞선 것.
  Drive 전용 가상 기록·동영상·현장 미지정·지운 현장('(삭제됨) …')·견적에서 온 기록은 그대로. 현장별 묶음, 먼저 찍은 차례. 손잡이(handle)는 저장되지 않으므로 **폴더를 읽은 세션에서만** 대상이 있다.
- 어디에: 만물 폴더 맨 위 **`_사진보관/<현장>_사진보관.zip`** — 현장마다 하나(이름의 `\/:*?"<>|`·제어문자 → `_`, 80자). `HJ_PZ_PART_MAX`(500MB)를 넘으면 `_2`·`_3` …(`hjPzRoom` 한 셈).
  ZIP 안 = `촬영일/원래 이름`(겹치면 ' (2)') + 실행마다 `_목록/<YYYYMMDD-HHMMSS>.csv`(UTF-8 BOM: 원래 위치·현장·촬영일시·공정·작업명·동·호수·위도·경도·주소·크기·CRC32 —
  **앱 목록에서 빠지는 정보는 여기에만 남는다**, `= + - @` 로 시작하는 칸은 ' 를 붙임). 중앙 목록 주석 = 원래 위치. 날짜·시각 = 촬영 시각(한국).
  ZIP 은 앱이 직접 쓴다(`hjPzLocal`·`hjPzCentral`·`hjPzEnd` — 무압축 STORE · 이름 UTF-8 표시 0x0800 · ZIP64 없음 · JSZip 안 씀 → 바깥 라이브러리·메모리 없이 한 장씩 흘려 쓴다).
  원본 바이트 그대로라 화질·EXIF(촬영일·GPS)가 그대로고 작업 폴더의 [📦 압축 사진 불러오기(zip)](JSZip)로 다시 넣을 수 있다(현장 배정은 다시 해야 함 — csv 참고).
  **`_사진보관` 은 스캔하지 않는다**(walk·hjScanListPaths·isAppOwnFile 세 곳 — `_백업|데이터|_중복정리_보관|_사진보관`).
- 순서(현장마다 `hjPzProject`): 이미 있는 조각을 읽어(`hjPzReadDir` — 여러 조각·ZIP64·앞뒤에 다른 자료가 낀 ZIP 은 null → 그 ZIP 은 건드리지 않고 다음 번호) 담긴 사진 색인(크기·CRC32·이름 / 원래 위치·크기) →
  사진마다 읽어 크기 확인·CRC32(`hjCrc32Async`) → 같은 사진(크기·CRC32·파일 이름)이 이미 있으면 다시 담지 않고 원본만 지움(dup) → 담기(`hjPzPut`) →
  조각 마무리 `hjPzClosePart`: csv · 중앙 목록 · 끝 → 닫기 → **다시 읽어 검사 `hjPzVerify`**(개수 · 새 항목마다 목록·자리·머리·이름·크기·방식, 그리고 담긴 바이트의 CRC32 를 다시 계산) →
  이미 있는 ZIP 에 덧붙일 때는 **`<ZIP>.작성중` 파일에 옛 내용(중앙 목록 앞까지 그대로)+새 사진을 쓰고 검사한 뒤 원래 이름으로 옮겨 쓰고 다시 검사**(원래 ZIP 은 닫는 순간 한 번에 바뀌어 깨진 채 남는 때가 없다 ·
  옮겨 쓴 뒤 검사에 떨어지면 검사를 통과한 `.작성중` 은 남긴다) → 검사를 통과한 조각의 사진만 `hjPzDeleteSource`(같은 파일 `isSameEntry` · 읽은 뒤 크기·수정 시각 그대로일 때만 `removeEntry`) →
  지운 사진만 `hjPzCommit` — `deletePhotoRecordsSafely` 와 같은 규칙(정리 표시 `{tomb:true}` · Drive ID 를 '다시 불러오지 않기' · 같은 Drive 파일을 쓰는 남는 기록이 있으면 안 올림)으로
  `guardedPersistMediaFiles` 원자 저장, **같은 저장에 현장 요약 `p.photoArchive`**(실패면 요약을 되돌림, 다른 곳이 `state.files` 를 바꿨으면 400ms 뒤 세 번까지 다시).
  검사·쓰기 실패면 우리가 만든 파일만 지우고 그 실행을 멈춘다(원본·기록 그대로). 안전판은 한 실행에 한 번 '한 달 지난 사진 ZIP 보관 전'(실패면 아무것도 안 함). 변경 기록 `hjAuditAdd('delete',…)`.
  파일이 이미 없는데 ZIP 에 같은 원래 위치·크기가 있는 기록(지난번 원본을 지운 뒤 목록 저장 전에 멈춘 꼴)은 목록에서만 뺀다(heal). 원본을 지웠는데 목록 저장이 끝내 실패하면 `why:'commit'` 로 멈추고 다음 실행의 heal 이 정리한다.
- `p.photoArchive` = `{n, bytes, zips:['_사진보관/…zip'], days:{날짜:장수}, labels:{날짜:{작업명:장수}(많은 셋)}, from, to, at}`. `hjPzArchivedEach` 로
  **📑 내역서 줄 📷 사진 수(`hjStmtPhotoIndex`)와 '내역서에 아직 없는 작업'(`hjUnbilledPlan` — 미리보기 id 없음)이 보관한 날을 그대로 센다** — 대표의 청구 방식(내역서)이 사진 날짜를 작업 근거로 쓰기 때문.
  사진 날짜를 근거로 쓰는 새 기능을 만들면 `hjPzArchivedEach` 도 같이 보라. 시공 전/후 비교·공사 스토리·사례·보험 증빙·AS 사진 같은 '사진 자체'가 필요한 곳은 한 달 지난 PC 사진이 없다(대표 선택 — ZIP 에서 다시 넣는다).
- 자동 `hjPhotoZipAutoSchedule()`: **`scanDir` 이 정상으로 끝나면**(finally) `HJ_PZ_AUTO_DELAY_MS`(4초) 뒤 `hjPhotoZipAutoTry` → `hjPhotoZipRun({auto:true})`.
  PC 앱을 열고 [📁 열기]·[다시 스캔]·폴더 연결로 폴더를 읽을 때마다(폴더 권한은 사람이 눌러야 해서 그 전에는 대상이 없다). 쓰기 권한(`queryPermission readwrite`)이 이미 있을 때만 — 자동은 묻지 않는다.
  데모·오래된 창·직원 모드·폴더 없음·`_정리완료` 만 연결(`directOrganizedRoot`)이면 그 번은 안 함 · 폴더 읽는 중·사진 넣는 중·창 숨김·원자 저장 중(`__modalCloseLocked`)이면 15초마다 다시(40번=10분).
  이 기기에서 끄고 켬: `localStorage hj_photo_zip_auto`('0' = 끔, 기본 켬) — ⋯ 사진 도구 창의 [자동 끄기]. **자동화 브라우저(`navigator.webdriver`)는 예약하지 않는다**(옛 검사의 합성 폴더를 지우지 않게 — v592 와 같은 이유).
  다른 창과는 Web Lock `hj-photo-zip-v1`(ifAvailable) 으로 한 번에 하나. 보관 중(`window.__hjPzBusy`)에는 `scanDir` 이 '보관하는 중' 토스트로 안 읽는다(목록을 비우는 사이 지운 기록이 정리 표시 없이 빠지면 Drive 사본이 미배정으로 되살아난다).
- 손으로: ⋯ 사진 도구 › 정리 (PC 폴더 연결 시) › '🗜 한 달 지난 사진 ZIP 보관 n장' → `hjPhotoZipView` 창(`[data-pz-view]` 대상 `[data-pz-pending]` · 자동 `[data-pz-auto]`·`#pzAutoToggle` ·
  마지막 결과 `[data-pz-last]`(localStorage `hj_photo_zip_last`, `hjPhotoZipResultText`) · 막는 까닭 `[data-pz-block]` · 보관한 현장 `[data-pz-arch]`·`[data-pz-row]` 40곳) → `#pzRunNow` [🗜 지금 보관 (n장)] —
  손으로 누르면 쓰기 권한을 물을 수 있다(사용자 동작). 대상이 없거나 막힌 경우 잠김. 진행 띠 `#hjPzBar`(role=status, 오른쪽 아래 · 폰은 하단 메뉴 위, [멈추기] `#hjPzStop` 44px → 지금 사진을 담은 조각까지 마무리하고 멈춤, 다음 실행이 같은 ZIP 에 이어서).
  도움말 '📷 현장 사진 자동분류'에 한 줄.
- 바뀌지 않는 것: Drive 사본(중계 서버에 지우는 길이 없다 — 다시 불러오지 않기만, Drive 용량은 그대로) · 동영상 · 현장 미지정 · 최근 한 달 · 폴더(빈 공정 폴더도 남음) · 폰(폴더가 없어 대상 없음).
- 검사 `tests/photozip-v611.e2e.js` 7/7 — **OPFS(브라우저 안의 진짜 폴더 손잡이: 만들기·쓰기·바꿔 쓰기·지우기가 PC 폴더와 같은 API)** 와 python3 zipfile(쓴 ZIP 을 Node 로 꺼내 testzip·이름·주석·날짜·sha256·csv 대조):
  ① PLAN(한 달 전 같은 날 6가지·대상 아닌 것 9가지·묶음 차례·읽기만·자동화 브라우저 예약 없음) ② RUN(현장별 ZIP 둘·원본 바이트·csv·원본 삭제와 남길 것·기록·정리 표시·removed_ids·요약·안전판 1회·내역서 사진 수와 내역서에 없는 작업 그대로)
  ③ APPEND(덧붙임·옛 바이트 그대로·.작성중 없음·같은 사진·heal·조각 _2·[멈추기] 뒤 이어서) ④ GUARD(쓴 바이트를 일부러 깨면 새 ZIP 지움·덧붙이던 ZIP 한 바이트도 안 바뀜·원본·기록 그대로 · 안전판 실패 · 읽은 뒤 바뀐 원본 · 막는 경우 5 · 보관 중 스캔 거부)
  ⑤ AUTO(진짜 `scanDir`: EXIF 촬영일 6/29 JPEG + 방금 만든 JPEG + 이미 있는 `_사진보관` — 읽은 뒤 묻지 않고 보관, `_사진보관` 은 목록에 안 들어감, 끄면 예약 안 함) ⑥ UI·폰 390(넘침 0·44px·하단 메뉴 안 가림)·핀·오류 0·바깥 쓰기 0.
  기준선 9eacace(v610)는 ① 실패. 변이 all-ages ① · no-tomb·no-stmt ② · no-dedupe·no-heal ③ · no-verify(CRC 다시 계산 안 함)·no-tmp(덧붙일 때 원래 ZIP 에 바로 씀) ④ · no-scan-skip·no-auto ⑤ — 모두 의도한 곳에서 실패 확인.
  **이 컨테이너 크로미움은 로캘(LANG)이 비어 있으면 OPFS 의 한글 파일·폴더 이름을 버린다**(이름이 빈 글자가 되어 '한글폴더'가 부모 폴더를 가리킴·파일은 TypeMismatchError·브라우저가 닫히기도 함) —
  이 검사는 `LANG=C.UTF-8` 로 크로미움을 띄운다(CI 는 원래 UTF-8). **옛 '컨테이너 전용 실패 5개'(한글 내려받기 이름 — apartment-projects·bathroom-quality-v410·document-select·document-upload·team-workboard)도
  같은 원인이었다** — `LANG=C.UTF-8 LC_ALL=C.UTF-8 node tests/run-all.js` 로 돌리면 모두 통과한다. 이 컨테이너에서 전체 회귀를 돌릴 때는 그렇게 돌려라.
  관련 28개(scandup-v557·relayscan-v570·drivetomb-v560·photodupsync-v556·phototwins-v556·folderguard-v532·casefolder-v525·settings-safety·project-scan-order·photo-intake-safety·photo-no-recovery·gd-reingest·
  chatphoto-v528·photo-source-status·worklabel-v405·stmtphoto-v568·unbilled-v566·stmttab-v565·healthline-v524·photoview-v584·stmtdraft-v579·photo-delete(-access)·photo-safety-ui·photodupclean-v522·visitunit-v610·mobile-more-sweep·uiux) 통과, 정적 *.check.js 전부.
  전체 회귀(이 컨테이너, `LANG=C.UTF-8` · 동시 3 · 22분): **505개 중 505 통과, 0 실패, 재시도 0**.
- 대표 확인 대기: ① 기준 = '한 달 전 같은 날'(30일 아님) ② ZIP 한 개 상한 500MB ③ 같은 사진(크기·CRC32·이름이 같은 것)은 한 번만 담는다 ④ Drive 사본은 지우지 않는다(용량 그대로) ⑤ 만물 폴더가 구글 드라이브와 동기화 중이면
  첫 실행 때 ZIP 2.9GB 가 새로 올라가고 지운 사진은 드라이브 휴지통에 30일 남는다(그동안 드라이브 용량이 잠깐 늘 수 있다) ⑥ 빈 공정 폴더는 그대로 둔다.
- 안 한 것(다음 판 후보): 폰·Drive 전용 사진(496장)의 보관(중계 서버에 Drive 파일을 지우거나 옮기는 길이 없다 — apps-script 변경·대표 수동 배포가 필요) · 동영상 · 사진마다 작게 줄이기(대표가 고르지 않음) ·
  ZIP 안 사진을 앱에서 바로 보기(지금은 [📦 압축 사진 불러오기(zip)]로 다시 넣음 — 현장 배정은 csv 보고 다시) · 빈 공정 폴더 지우기 · 실제 Windows 탐색기·7-Zip 으로 연 확인(python zipfile·unzip 만 확인 — 이름 UTF-8 표시는 JSZip·7-Zip 과 같은 방식).

## 2026-11-17 v610 🏢 사진 탭 '현장 방문' 묶음 머리에 동·호수

대표 지시(11/17 "현장 방문에 동호수도 보이게 코드 수정해줘"). **핀** `hyeonjang-v610-visitunit`. 새 저장 키 없음, 자료 쓰기 없음(화면만), apps-script·AI_TOOLS 무변경, 고객 발송 없음.
번호: 열려 있는 PR #217(초안)이 v608, #218 이 v609 를 써서 v610 으로 잡았다(서로 다른 곳을 고친다 — #218 과 같은 규칙). 먼저 병합되는 쪽 뒤에 다른 쪽은 핀 3곳과 이 문서 맨 위만 다시 맞춘다.
CI: ubuntu-latest(26.04)에서 playwright@1.55.0 이 브라우저를 못 깔아 검사가 시작도 못 한다 — #218 의 고침(검사·배포 기계 ubuntu-24.04 고정, cfc0b8a)을 그대로 가져왔다(같은 글이라 어느 쪽이 먼저 병합돼도 충돌 없음).
- 문제: 사진 탭 묶음 머리('현장 방문 n · 날짜' / '사진 묶음 n · 날짜')에 현장·위치·재방문은 있는데 세대가 없었다. 같은 단지 여러 세대를 다니는 누수 일감은 묶음마다 어느 세대인지 사진을 열어 봐야 했다
  (11/17 운영 자료: 묶음 266개 중 세대가 이어진 묶음 67개 — 사진 1,773장 중 618장이 [동·호수 관리]로 세대에 연결돼 있었다).
- `hjClusterUnits(c,memo)`(읽기만): 묶음 사진의 `_aptUnit` 을 `aptUnitForPhoto` 로 풀어 세대별 장수(많은 순 · 같으면 먼저 찍은 순) · linked · rest(동·호수를 관리하는 현장의 사진인데 세대가 없거나 끊긴 연결) · total.
  **이름·일정·폴더 글에서 읽어낸 동·호수는 쓰지 않는다**(aptUnitBadge 와 같은 원칙 — 등록값처럼 보이면 앱이 멋대로 정한 것이 된다). 현장 없는 사진은 rest 에 안 센다('현장 미지정 n장' 배지가 센다).
  한 묶음은 한 현장만 담는다(clusterPhotos 의 projectOk) — 세대 이름에 현장 이름을 안 붙인다. memo 로 한 번 그릴 때 현장마다 aptUnitList 한 번(운영 자료 266묶음 3ms).
- `hjClusterUnitHTML(c,memo)` → `.cluster-unit[data-cluster-unit=세대 수]`: 세대 하나·모두 연결 '🏢 101동 501호' · 여럿이거나 연결 안 한 사진이 섞이면 '101동 501호 2장 · 102동 1203호 1장 · 미지정 1장'
  (`HJ_CLUSTER_UNIT_SHOW` 2곳 넘으면 '외 n곳') · 이어진 세대가 없으면 ''. title 에 전부('동·호수 — …'), 공용부는 그 이름, 🏢 는 aria-hidden. 누르는 것 없음(재방문 칩과 같은 꼴 — 44px 대상 아님).
- 자리: 머리에서 '현장 미지정' 배지·재방문 뒤, 📍 위치 앞 — photo-order ⑦ 의 '현장 미지정 배지는 첫 줄' 그대로. 폰은 칩이 둘째 줄로 내려가므로 `__clEst`(content-visibility 자리 짐작)에 +24.
- **`photoFingerprint`(사진 묶음 캐시 열쇠)에 세대 연결(project/unitId)을 넣었다** — [동·호수 관리]의 배정·해제는 원자 저장(durableLocalMutation → applyPaidCommittedState) 뒤 state.files 가 새 객체가 되는데,
  열쇠가 같으면 묶음이 옛 객체를 들고 있어 칩이 안 바뀌었다(검사 ③ 변이 stale-cache 가 재현). 묶음 머리에 사진 칸 값을 새로 그릴 때는 그 칸이 캐시 열쇠에 있는지 먼저 보라.
- 도움말 '📷 현장 사진 자동분류'에 동·호수 한 줄.
- 검사 `tests/visitunit-v610.e2e.js` 4/4: ① CHIP — PC 1280 일곱 묶음(하나·여럿+미지정·외 1곳·공용부·끊긴 연결·연결 없음·동·호수 안 쓰는 현장), 자리, title, 자료 불변
  ② PHONE — 폰 390 밝은·어두운+큰 글씨 2단계: 머리 안·가로 넘침 0·대비 4.5↑ ③ LIVE — 실제 aptUnitAssign·aptUnitSave(안전판·원자 저장)로 연결 → 칩 생김 · 동·호 고침 → 새 이름 · 꺾쇠·따옴표·& 든 공용부 이름은 글자로 · 풀면 사라짐
  ④ 도움말·핀 3곳·페이지 오류 0·바깥 쓰기 0. 기준선 2da3942(v607)는 ① 실패. 변이 no-chip·count-all·order-first 는 ①, stale-cache·no-escape 는 ③ 에서 실패 확인.
- 안 한 것(다음 판 후보): 세대가 안 이어진 묶음에 '동·호수 미지정' 표시·그 자리에서 세대 고르기(지금은 현장 → [동·호수 관리]) · 일정·카톡 보고 글의 동·호수 짐작
  (11/17 운영 자료에서 연결 없는 관리 현장 묶음 77개 중 그날 일정에 동·호수가 든 것 2개뿐) · 🏷 작업명 요약 줄·현장별 보기의 세대 표시.

운영 메모(11/17 같은 대화 — 코드 변경 아님, 대표 승인 뒤 Claude 가 앱 화면 함수로 운영 자료를 손질함. 각 단계 앞에 앱 안전판):
- 미배정 사진 4장은 이미 정리된 사진의 사본(카톡 저화질 3 · 같은 파일 1)이라 원본이 있는 현장으로 넣었다. 🧭 추측 배정은 '올린 날'만 같은 다른 현장을 제안했다(같은 날 = Drive 에 올라간 날).
- 위치정보로 다른 현장 것이 분명한 카톡 묶음 22장(위치 17장 모두 그 현장 300m 안, 원래 현장과 5.5km)을 앱 안에서 옮겼다 — **파일은 원래 현장 폴더 그대로**라 카톡봇 기록·작업 이력과 다르다(PC 연결 때 봇 move 로 맞출 것).
- 미배정 파일 22개 현장 연결(사본은 '비교·참고'), 사본 4장이 올라온 날을 세 현장 청구 점검에서 뺌(stmtSkip), 🧩 공정 빈칸 474장 채움(같은 날 공정·작업명·일정 글 제안만, '현장사진' 제안 3장과 단서 없는 331장은 그대로).

## 2026-11-15 v607 🔗 현장 없는 일정 — 한 창에서 현장에 잇기·새로 만들기

대표 지시(11/14 "개발 아이디어 및 개발 진행", 11/15 "이어서"). v599~v606 이 여러 곳에 '남은 것 ①'로 적어 둔 것 — 대표가 11/12~13 두 번 맡긴 일
('캘린더를 보고 현장을 만들어 정리')의 마지막 고리. v606 위에 같은 PR #216 으로 얹었다. **핀** `hyeonjang-v607-nosite`.
새 최상위 저장 키 없음, apps-script 무변경, 고객 발송 없음, AI_TOOLS·SAFE_AUTO 무변경. 일정 레코드는 `project` 칸만 바뀐다.
- 문제: 🔄 맞추기는 '현장 없이'로 들어온 일정을 다시 보여 주지 않고(같은 구글 일정 = 이미 같음), 현장 없는 일정은 📤 내일 팀 지시(`hjWoDayOk`)에서 **말없이** 빠지고
  사진 현장 판단(`hjPlaceSchedNames`)에도 안 잡혔다. 일정마다 ✏️ 를 열어 현장 칸을 골랐고, 앱에 없는 현장이면 현장을 먼저 만든 뒤 돌아와야 했다.
- 대상 `hjSchNoSiteOk(s)`: 현장 칸이 빈 일정 — 💰 수금·세금 자동(`hjPrepOtherOk`)·개인 일정(`sourceUid` — 시험 등)·운영 루틴(`routine`)은 현장 일이 아니라 뺀다.
  지난 일정은 `HJ_SCH_NOSITE_BACK`(60)일까지, 앞으로는 모두. `hjSchNoSiteCount()`·`hjSchNoSiteOn(day)`(그날 시작 + 여러 날 공정의 이어지는 날)·`hjSchNoSiteRows()`(읽기만 —
  오늘부터 앞으로 가까운 날 먼저, 뒤에 지난 일정 최근 먼저, 줄마다 `suggest`=`hjNewSiteName(제목)||hjNewSiteName(장소,{addr:true})`(v601 맞추기와 같은 제안)·`exact`·`cands`(이름 맞추기 0.5↑ 세 곳)).
- 창 `hjSchNoSiteView({back})` `#hjSchNoSite`: 줄 `[data-nosite-row]` 마다 체크 `.snsChk`·고르기 `.snsSel`(맨 위 '＋ 새 현장: 이름'(`hjNewSiteOptionHtml`, 만들 수 있을 때만)·
  늘 '＋ 새 현장 (이름 입력)'·`<optgroup>` 추천·진행 현장). **미리 고르지 않는다 — 제안 이름이 진행 현장 이름과 똑같을 때만 그 현장을 골라 두고(`[data-nosite-exact]`) 체크는 안 한다.**
  고르면 그 줄이 체크되고(현장 고르기로 돌리면 풀림), 새 현장이면 v603 이름 칸(`hjPhotoNewBoxHtml(...,'sched')` — `data-what="sched"` 면 `hjPhotoNewSync` 가 '이 일정을 잇습니다')이 열린다.
  보관한 같은 이름·비슷한 현장이면 선택지 대신 `[data-nosite-sim]` 안내. 80줄(`HJ_SCH_NOSITE_MAX`) 넘으면 `[data-nosite-more]` 로 남은 수를 적는다.
- 반영 `hjSchNoSiteApply(ids,back)`: 직원 모드 거부 → 막힌 새 이름(비슷한 현장·보관한 같은 이름·짧음)이 하나라도 있으면 **안전판 전에 통째로 멈춤**(그 이름 칸으로 초점 — 💬·🧭·🧹 와 같은 규칙) →
  오래된 창 거부 → 안전판 '현장 없는 일정 잇기 전' 1회(실패면 무변경) → 다시 오래된 창 확인 → 줄마다 다시 본다: 그 사이 지워졌거나 다른 곳(✏️·맞추기·다른 기기)에서 현장이 붙은 일정은
  **덮지 않고 새 현장도 만들지 않는다**('그 사이 바뀐 일정 n건은 그대로') · 새 이름은 `hjNewSiteTarget` 으로 다시(앞 줄이 만든 같은 이름 = 잇기만, 비슷해진 이름 = 그 줄만 그대로) ·
  새 현장은 그 일정을 이을 때만 `ensureProjectExists`(단계 0·유형 없음·고객 칸 빈칸 — **주소도 비워 둔다**: 팀 글은 일정 메모의 '장소:'를 주소 줄로 쓴다, v605) · 고른 현장이 그 사이 없어졌으면 그 줄은 그대로.
  일정의 날짜·시각·제목·메모는 바꾸지 않는다. 토스트 '🔗 일정 n건을 현장에 이었어요 · 🆕 새 현장 m곳(이름)'.
- 입구: 📅 일정표 툴바 `#schNoSite` '🔗 현장 없는 일정 n건'(`hjSchNoSiteBtnHtml` — 있을 때만, 직원 모드에서는 없음; 위임 셀렉터에 `#schNoSite`) ·
  📤 내일 일정 팀에 보내기(`hjWoTomorrowView`) `[data-wo-day-nosite]` '현장 없는 일정 n건은 지시에서 빠져요' + `[data-wo-day-nosite-open]`(창 안이라 `hjWoNoSiteBind` 로 직접 묶음) →
  이은 뒤 그 지시 창으로 돌아와 다시 짠다(현장 일정이 하나도 없는 날의 빈 창에도 안내) · 🧰 `cw_sitesort` 6번이 이 창을 가리킨다(예전엔 '📅 일정표에서 일정을 열어 ✏️').
- 검사 `tests/nosite-v607.e2e.js` 5/5(① ROWS ② VIEW ③ APPLY ④ GUARD ⑤ ENTRY, 합성·시계 11/16 고정·폰 390). 변이 7종: include-money·no-continuing ① · preselect-new ② ·
  no-block·no-stale-first·no-recheck ④ · no-wo-note ⑤ — 모두 의도한 곳에서 실패, 기준선 122f3b5 는 ① 실패. 바뀐 옛 검사(의도): sitecmd-v604 의 6번 문구 기대값.
  photonewsite-v603 no-recheck 기준 글과 같은 세 줄을 새로 쓰지 않게 고쳐 썼다(기준 글은 앱에 한 번 — 그 변이 그대로 실패).
- 대표 확인 대기: 여기서 만든 현장의 주소 칸은 비워 둔다(🧭·🧹·💬 와 같음 — 🔄 맞추기에서 만든 현장만 구글 위치를 주소로) · 지난 일정은 60일까지만 보인다.

## 2026-11-15 v599~v606 새 현장 바로 만들기 묶음 — 이름 제안 한 곳 · 맞추기 같은 제목 나누기·'＋ 새 현장' · 카톡 보고·추측 배정 '＋ 새 현장' · 🧰 톡방·구글 포토 명령 · 팀 글 꼬리표 · 팀 지시 출입 번호

대표 지시(11/14 "개발 아이디어 및 개발 진행", 11/15 "이어서"). 일곱 분야에서 후보를 찾기로 했는데 사용량 한도로 넷(인수인계에 남은 일·사진/현장·일정·돈)만 끝났고
폰 화면 실측·검사 안정성·명령어/안내 글 셋은 못 돌렸다. 나온 19개 가운데 **대표가 11/12~13 두 번 맡긴 일**(현장 웹 캘린더·톡서랍 톡방·구글 포토를 보고 현장을 만들어 사진을 정리,
위치 정보가 없으면 주소로)을 앱에서 줄이는 것부터 골랐다. v597(PR #216, 병합 전) 위에 같은 PR 로 얹었다.
**핀은 묶음 끝 번호 하나** `hyeonjang-v606-newsite`. 새 최상위 저장 키 없음, apps-script 무변경, 고객 발송 없음, AI_TOOLS·SAFE_AUTO 무변경.
v599·v606 은 직접, v600~v605 는 갈래마다 작업 트리에서 구현·새 검사·변이·기준선 실패 확인(v600 → v601 은 차례로) → 합침(충돌 없음) → 같은 함수 한 곳으로 → 통합 검토.

**'＋ 새 현장' 창 넷(🔄 맞추기 · 💬 카톡 보고 대조 · 🧭 추측 배정 · 🧹 AI 자동 정리)의 공통 규칙**
- 선택지는 내놓기만 한다 — 미리 고르지 않고, 그 줄을 미리 체크하지 않는다. 이름은 그 자리에서 고칠 수 있다.
- 같은 이름의 진행 현장이면 만들지 않고 그 현장에 잇는다. 비슷한 현장·보관한 같은 이름·두 글자 미만이면 막고 그 현장 이름을 알린다(빈 쌍둥이 현장 방지).
- 만들기는 그 창의 안전판 뒤 `ensureProjectExists`(단계 0·유형 없음·고객 칸 빈칸). 현장 유형(누수/인테리어)·동·호수 세대는 짓지 않는다.
- **새 '＋ 새 현장' 창을 만들면 v599 묶음(hjNewSiteName·hjNewSiteCheck·hjNewSiteOptionHtml·hjNewSiteChoice·hjNewSiteTarget)을 써라 — 창마다 이름 규칙·막는 규칙을 따로 두지 마라**
  (세 갈래가 '어디에 넣는가' 함수를 이름만 달리 따로 만들어 왔고, 통합 때 hjNewSiteTarget 하나로 모았다).

**v599 새 현장 이름 제안 한 곳** (`tests/newsite-v599.e2e.js` 3/3 · 변이 8종)
- 왜: '＋ 새 현장'은 📑 내역서 반영(v526)에만 있었고, 그 이름 함수 `hjStmtNewName` 은 짧은 '위치' 칸용이라 문장을 넣으면 문장이 통째로 나온다.
- `hjNewSiteName(text,opts)`(읽기만) — 토막 하나만 고른다.
  - ① 단지·건물 낱말(`APT_WORDS` + `HJ_NEWSITE_EXTRA_WORDS` 빌라·빌딩·상가·프라자·타워…)로 **끝나는** 토막. 동·호수·도시·조사('에서'·'로'…)를 떼고 뒤의 'N단지·N차'는 붙인다.
    낱말만 있는 토막('아파트'·'더샵')은 앞 토막과 잇는다('둔산 더샵'). 낱말이 토막 가운데면('단지내') 이름이 아니다. '선비마을로 12' 는 길 이름이라 단지로 읽지 않는다.
  - ② 없으면 주소 꼴만 — 도로명+번호('새벽로 12'·'돌다리로 19번길 9') 또는 동+번지('달빛동 55-3'). 대표 11/13 "위치 정보가 없는 것은 주소로".
    `opts.addr`(구글 위치·사진 주소처럼 주소 칸인 글)이 아니면 앞에 행정구역(○○시·구·동…)이 있거나 번지에 '-'·'번지'가 있을 때만 — '욕실로 2번'·'출동 3건'을 주소로 읽지 않게.
  - ③ 둘 다 아니면 '' — 작업 글·사람 이름으로 현장을 만들지 않는다.
- `hjNewSiteCheck(name)` → `{name, ok, why:''|'short'|'exists'|'similar', similar}`: 같은 이름(보관 포함)·비슷한 이름(`hjSimilarProjects`)·이름 맞추기 0.6↑(`hjStmtMatch`)·보관한 같은 이름이면 ok=false.
- `hjNewSiteOptionHtml(name,selected)` = '＋ 새 현장: 이름' 선택지(값 `__new__:이름` — v526 과 같은 꼴, 만들 수 없으면 ''). `hjNewSiteChoice(v)` = 그 값의 이름.
- `hjNewSiteTarget(name)` → `{to, fresh, why, similar}` — 적용 직전에 다시 보는 한 곳: 새 이름 = fresh · 같은 이름의 **진행** 현장 = 잇기('exists') · 보관한 같은 이름 = 막음('archived') · 비슷함·짧음 = 막음. `hjNewSiteSimText`.
- 한계: 낱말이 토막 끝이 아닌 이름('래미안퍼스트하임')은 못 뽑는다(이름 칸에 직접 적는다). 도시 이름(`HJ_STMT_CITY_RE`)은 토막 안에서도 지운다. 적은 이름에 동·호수가 있어도 막지 않는다.
- 변이: whole-line·no-josa·mid-word·road-as-complex·free-road ① · no-similar·no-archived·link-archived ②. 기준선 0120a26 은 ①.

**v600 🔄 구글 캘린더 맞추기 — 같은 날 같은 제목이라도 '다른 구글 일정'은 한 줄로 삼키지 않기** (`tests/calsplit-v600.e2e.js` 6/6 · 변이 11종)
- 문제(AGENTS v588~v589 운영 메모 '같은 날 같은 제목은 맞추기가 한 줄로 합친다 — 제목에 동·호수를 넣어라'): 맞추기는 읽은 일정을 '날짜|제목 열쇠' 하나로 묶었다. '@제목'과 앱이 올린 사본 '[현장] 제목'을 한 줄로 보려던 규칙인데, uid·시각·위치가 다 다른 구글 일정도 제목만 같으면 한 줄('구글에 n번')이 됐다. 하루에 세 현장으로 잡힌 '@우수관 1개' 세 건 → 미리보기 1줄·반영 1건·다시 읽으면 '같아요' — 나머지 두 현장 작업은 일정표·팀 지시·일정 공유에 영영 안 들어왔다.
- 규칙 `hjCalSyncSlots(list,uidOf)` — 한 묶음(같은 날·같은 열쇠)을 칸으로 나눈다(칸 = 미리보기 줄).
  - 사본이 아닌 일정끼리 uid 가 다르고(또는 없고) **시작 시각이 다르거나, 둘 다 위치가 있는데 위치가 다르면** 다른 칸. 같은 uid, 같은 시각 + 같은(한쪽이 빈) 위치는 예전처럼 한 칸(진짜 겹침 — gdup 은 이것만 센다). 종일(시각 없음)과 시각 있는 일정도 '시각이 다름'이다.
  - 앱이 올린 사본(제목 머리 '[현장]' · 태그 hjKey · 설명 끝줄 `HJ_CALSYNC_COPY_NOTE`)은 제 칸을 만들지 않는다 — 그 사본이 가리키는 앱 일정(appId)의 구글 원본(icsUid)이 있는 칸 → 시각이 같은 칸 → 첫 칸에 붙는다. 사본뿐인 묶음·칸이 하나인 묶음은 묶음을 그대로 돌려준다(읽은 차례·대표 한 건 고르기 예전 그대로 — 옛 검사 시드는 모두 이 꼴).
  - 구글 바로 읽기(`hjCalApiEvent`)가 `copy`·`appId`(태그 hjKey — `hjCalSyncCopyKey`, extendedProperties 의 **private·shared 둘 다**)를 싣는다. `hjCalSyncAppCopy` 도 shared 태그를 본다(CalendarApp setTag 가 어느 쪽으로 오는지 실물 미확인). 태그의 이어지는 날 꼬리 'id-dN' 은 떼고 찾는다(`HJ_CALSYNC_COPY_DAY_RE`).
- 같은 날 짝: 칸이 여럿인 묶음은 묶음의 첫 칸 차례에 칸마다 **시각이 같은 앱 일정을 먼저** 짓는다(`timePair` — 그중 그 칸의 사본이 가리키는 일정 먼저). 한 칸이어도 '같은 날 같은 제목' 후보 중 현장 표시 다음으로 시각이 같은 일정을 고른다. uid 없는 화면 글 기록도 다시 읽으면 제 칸과 짝('이미 같음'), 앱에서 시각을 고친 기록이 다른 칸의 기록을 가로채지 않는다, 구글에서 한 건이 지워져 한 줄만 남아도 엉뚱한 기록의 시각을 바꾸지 않는다. uid 짝(v588)이 여전히 먼저다.
- 이어지는 날(v588 contOf): 칸이 여럿인 날은 **한 공정이 하루에 한 칸만** 이어지는 날로 삼는다(그 날을 덮는 공정 수만큼) — 나머지 칸은 날짜 옮김·새 일정 줄로. 칸이 하나인 날은 예전 그대로.
- 화면 글(`hjCalSyncParseText`): 위치까지 같은 줄만 '똑같은 줄'로 버린다(예전에는 위치만 다른 줄을 읽을 때 버렸다). uid 없는 새 일정의 합성 uid 는 기록마다 다르게 — 'gcal:날짜|열쇠'(예전 꼴, v580 fix·v595 hfix 가 이 꼴로 옛 기록을 알아본다) → 이미 쓰였으면 'gcal:날짜|열쇠|HH:MM' → 그래도 겹치면 '#n'(`hjCalSyncApply` 의 synUid).
- 미리보기: 줄마다 제 시각·위치, 칸이 여럿이면 `[data-cs-sibs]` '· 같은 날 같은 제목 n건(시각·위치가 달라 따로 봄)' + 안내 `[data-cs-sibs-hint]`. 줄 자료에 `sibs`(그 묶음의 칸 수). 새 일정 줄은 예전처럼 체크된 채, 일정 레코드 꼴·저장 키 그대로, 구글은 읽기만.
- 알아둘 것·남은 한계:
  - 화면 글에는 태그·설명이 없어 제목 머리 '[현장]' 없는 사본(현장 없는 일정·제목에 현장 이름이 든 일정)은 사본인 줄 모른다. 시각이 같고 위치가 같거나 한쪽이 비면 한 칸이지만, 앱에서 시각을 고쳤거나 현장 주소가 구글 위치 글과 다르면 체크된 새 일정 줄로 한 번 더 보인다(말없이 삼키는 것보다 보이는 쪽 — 구글 바로 읽기·.ics 는 태그·설명으로 알아본다). 주소로 사본을 짐작하는 길은 일부러 넣지 않았다(다른 현장의 새 일정을 다시 삼킬 수 있다).
  - 사본이 uid·장소(통합 검토)·시각으로도 칸을 못 찾으면 첫 칸에 붙는다(결정대로) — 앱에서 직접 만든 같은 제목 일정(구글 원본 없음)이 그날 다른 시각에 있으면 첫 칸이 그 일정의 '시간 다름'으로 보일 수 있다(v600 전과 같은 판정, 나머지 칸은 이제 새 일정으로 보인다).
  - 사본뿐인 묶음(앱에서 만든 같은 제목 일정 둘의 사본)은 예전처럼 한 줄 — 짝 못 지은 앱 일정은 체크 해제 '앱에만'으로 보인다. 손으로 '[A] 제목'·'[B] 제목' 꼴로만 넣은 두 현장 일정도 사본으로 보아 한 줄이다.
  - 이어지는 날에 같은 제목의 다른 현장 일정이 하나뿐이면 여전히 이어지는 날로 본다(v588 규칙 — '[현장]' 표시가 다를 때만 가른다).
- 검사: ① 구글 바로 읽기 3건 → 3줄 → 반영 3건 → 다시 읽으면 0줄 ② 한 줄로 남는 것(사본 넷 꼴·진짜 겹침·같은 uid·사본뿐) ③ 사본은 제 칸(앱에서 시각을 고친 일정·'id-dN'·태그 없으면 같은 시각 칸) ④ 화면 글(시각·위치로 따로·합성 uid·차례가 뒤집혀도·한 줄만 남아도·시각을 고쳐도) ⑤ 이어지는 날 한 칸·uid 옮김 옆 새 일정·읽기만 ⑥ 폰 390·핀·오류 0·바깥 쓰기 0. 기준선 3439ab8 은 ① 실패. 변이 no-split ①, copy-own-slot·split-same-time·no-shared-tag ②, no-appid-attach·no-day-key ③, synth-uid-same·loc-dedupe ④, cont-all ⑤, no-time-pref·no-time-tie 는 통합 검토 뒤 ⑦ 의 위치 없는 기록에서(위치가 있는 기록은 위치가 먼저 가려 ④ 에선 더 안 걸린다). 관련 calsync-v567·calapi-v588·calmulti-v580·calsyncdone-v581·calextras-v576·timedspan-v595·asvisitsync-v594·xreview-v597·calcmd-v569·ics-import·office-ops-isolation·정적 *.check.js 통과. 옛 변이 기준 글은 한 줄도 안 바꿨다 — hjCalSyncAppCopy·contOf·'같은 날 같은 제목' 줄은 기준 글을 남긴 채 뒤에 덧붙였고, hjCalSyncPlan 쪽 옛 변이 31종을 다시 돌려 모두 여전히 실패하는 것을 확인했다. **hjCalSyncPlan 의 '같은 날 같은 제목' 줄 앞에 모든 묶음의 짝을 먼저 짓는 코드를 두지 마라** — calapi-v588 변이 cont-first 가 죽는다(한 번 그렇게 했다가 되돌렸다, timePair 는 칸이 여럿일 때만).

**v601 🔄 구글 캘린더 맞추기 — 맞는 현장이 없는 새 일정에서 '＋ 새 현장'** (`tests/calnewsite-v601.e2e.js` 5/5 · 변이 9종)
- 문제: 대표가 11/12~13 두 번 맡긴 일('캘린더를 보고 프로젝트 생성·정리')의 첫 단계가 앱에 없었다. 맞추기 미리보기의 고르기 칸은 '현장 없이'+이미 있는 현장뿐이고 반영은 모르는 이름을 버렸다(`names.has(project)?project:''`). 협력사 누수 일감처럼 늘 새 현장인 구글 일정이 현장 없는 일정으로 들어가 📤 내일 팀 지시(hjWoDayOk)·사진 현장 판단(hjPlaceSchedNames)에서 빠졌고, 현장은 따로 만든 뒤 일정마다 열어 다시 이어야 했다.
- 계획 `hjCalSyncPlan` newRow: 새 일정 줄에 `siteNew`(= 현장 추천이 비었고 받은 초대·반복 회차가 아님)와 `suggest`(= `hjNewSiteName(제목) || hjNewSiteName(구글 위치,{addr:true})`, 없으면 ''). 읽기만 — 현장(project)은 미리 고르지 않는다. 맞는 현장이 있는 줄·받은 초대·반복 회차는 예전 그대로.
- 미리보기 `hjCalSyncRender`: siteNew 줄의 고르기 칸에 추천 현장 바로 뒤로 '＋ 새 현장: 이름'(`hjNewSiteOptionHtml` — 만들 수 있을 때만)과 늘 '＋ 새 현장 (이름 입력)'(값 `__new__:`). **미리 고르지 않는다 — 기본값·체크는 예전 그대로.** 고르면 줄 아래 `.csNewBox` 가 열린다: 이름 칸 `.csNew`(16px·44px, 제안 이름이 적혀 있고 고칠 수 있음) · `.csNewMsg[data-state=new|join|exists|similar|archived|short]` · `.csNewAddr`('📍 현장 주소로 저장: …'). 제안 이름과 같은·비슷한 현장이 있으면 선택지 대신 `[data-cs-sim]` 줄로 그 현장 이름을 알려 준다. 줄 맞추기는 `hjCalSyncNewSync(box)` 한 곳 — 고르기·이름 입력·체크가 바뀔 때마다(#csBody 는 #modalRoot 안이라 직접 묶음). 체크된 줄 여럿이 같은 새 이름이면 첫 줄이 만들고('new') 나머지는 잇는다('join').
- 이름으로 무엇이 되나 `hjNewSiteTarget(name)` → `{to, fresh, why, similar}`(v599 `hjNewSiteCheck` 를 그대로 씀): 새 이름이면 fresh · 같은 이름의 **진행** 현장이면 잇기만(why 'exists') · 비슷한 현장·짧은 이름·**보관한 같은 이름** 현장이면 `to:''`(막힘). 까닭 글 `hjCalSyncNewWhy`(비슷한 현장 이름, 보관이면 '(보관)')·할 일 글 `hjCalSyncNewFix`.
- 반영 `hjCalSyncApply`: picks 의 project 가 `'__new__:이름'`(미리보기는 이름 칸에 적은 글을 붙여 넘긴다)이고 그 줄이 siteNew 일 때만. 안전판·오래된 창·stamp 가드 **뒤에** 줄 차례대로 `siteOf` — fresh 면 `ensureProjectExists`(단계 0·유형 없음·고객 빈칸) 한 번, 앞 줄이 만든 이름은 다음 줄에서 '있는 현장'이라 잇기만(같은 이름 여러 줄 = 현장 하나). 막힌 이름의 줄은 **넣지 않는다**(다른 줄은 그대로) → `out.blocked[{date,time,title,name,why,similar}]`. 반영할 것이 막힌 줄뿐이면 안전판도 만들지 않고 멈춘다(창이 그대로라 줄 아래 까닭이 보인다). 결과에 `out.newProjects`.
- 주소: **여기서 만든 현장에만**, 아직 비어 있을 때만 `customer.addr = hjCalSyncNewAddr(구글 위치)`(120자, **동·호수는 뗀다**(통합 검토 — `hjAddrNoUnit`), 출입 번호처럼 보이거나(`hjLooksLikeAccessCode`) 링크(`HJ_CALSYNC_LINK_RE`)면 ''). 첫 줄에 적을 위치가 없으면 같은 이름의 다음 줄 위치. 이미 있던 현장의 주소는 비어 있어도 건드리지 않는다. 현장 유형(누수/인테리어)·동·호수 세대는 짐작해 넣지 않는다.
- 결과: 토스트 '· 🆕 새 현장 n곳(이름) · ⚠ 새 현장 이름이 막힌 n줄은 넣지 않음(비슷한 현장: …)', 결과 창 `hjCalSyncDone` 에 `[data-csd-newsite]` '🆕 새 현장 n곳: …'·`[data-csd-blocked]`. 미리보기 아래 안내 `[data-cs-newsite-hint]`.
- 새 저장 키 없음, 핀 그대로, apps-script·AI_TOOLS 무변경, 고객 발송 없음. 현장을 단 일정은 Watchdog 이 '[현장] 제목' 사본을 구글에 올린다(v567 부터의 동작 — v600 칸 나누기가 제 칸에 붙인다).
- 검사 ① 미리보기(줄마다 siteNew·suggest·선택지, 미리 안 고름, 초대·반복·맞는 현장 줄엔 없음, 보관 같은 이름 안내, 읽기만) ② 반영(같은 새 이름 두 줄 → 현장 하나·주소 = 첫 줄 위치, 고친 이름, 이름 입력, 체크를 풀면 다음 줄이 만드는 줄, 안전판 1회·그때 현장 3곳, 결과 창·토스트, hjWoDaySchedules·hjPlaceSchedNames 에 들어감, 다시 읽으면 0줄, 고르지 않으면 예전 그대로) ③ 이름 규칙(있는 현장 잇기·빈 주소 그대로, 비슷한·보관·짧은 이름은 그 줄만 안 넣음, 출입 번호·링크 위치, 다음 줄 위치, siteNew 아닌 줄의 '__new__' 는 버림) ④ 가드(막힌 줄뿐·안전판 실패·오래된 창·stamp·직원 모드 → 현장도 일정도 안 생김) ⑤ 폰 390(실제 키보드로 이름 고침·비슷한 이름 안내·44px·16px·넘침 0·핀·오류 0·바깥 쓰기 0).
  변이: new-preselected·invite-newsite·archived-link ① · create-before-snapshot ② · similar-create·addr-existing·access-addr·link-addr ③ · no-dead-stop ④. 기준선 3439ab8·fb7edd6(v600) ① 실패. 관련 calsync-v567·calapi-v588·calmulti-v580·calsyncdone-v581·calextras-v576·timedspan-v595·asvisitsync-v594·xreview-v597·calsplit-v600·newsite-v599·calcmd-v569·office-ops-isolation 그대로 통과(옛 검사 기대값 변경 없음).
- 검사 시드 주의: 반영 뒤 `markDirty` 가 '작업 중' 자동 안전판을 따로 찍는다 — 안전판 횟수는 '구글 캘린더 맞추기 전' 이름만 세라.
- 남은 것(다음 판 후보): ① (v607 에서 함 — 📅 일정표 [🔗 현장 없는 일정] `hjSchNoSiteView`) ② (통합 검토에서 해결 — 미리보기가 앞 줄 새 이름을 있는 셈 치고 다시 본다) ③ 막힌 줄이 있고 바뀐 일정이 0건이면 결과 창이 안 떠 토스트로만 알린다 ④ '[현장명]' 표시가 붙었는데 그 현장이 앱에 없는 일정은 표시 이름을 제안으로 쓰지 않는다(제목·위치만 본다).

**v602 💬 카톡 보고 대조 — 앱에 없는 현장 보고를 '적은 글'과 함께 보이고 '＋ 새 현장'으로 그 자리에서 만들기** (`tests/chatnewsite-v602.e2e.js` 5/5 · 변이 8종)
- 문제(AGENTS v528 '안 한 것' · 11/12~13 대표가 맡긴 '톡방 내용·사진을 현장사진에 저장하고 프로젝트 정리'): `hjChatReports` 는 현장 후보(hjStmtMatch 0.5↑)가 없는 보고의 text 를 사진 메시지 자체('사진 N장')로 남겨, 바로 뒤에 적은 현장 글을 버렸다. 확인 창의 고르기 칸은 이미 있는 현장뿐이고 `hjChatApply` 는 모르는 이름을 버려서, 협력사 일감(늘 새 현장)은 창을 닫고 → 현장을 손으로 만들고 → 대화 파일을 다시 읽어야 했다(10/31 실자료 64건 중 15건 '현장 못 찾음').
- 보고: 현장을 못 찾은 보고(project '')에 `hint`(같은 사람이 10분 전~30분 뒤에 적은 가장 가까운 글 — **새 현장 이름이 읽히는 줄이 있으면 인사말보다 그 줄**, 여러 줄 글이면 그 줄)와 `suggest`(v599 `hjNewSiteName(hint)`, 장소 글이 아니면 '')를 남긴다. 찾은 보고는 둘 다 ''. **상대가 쓴 글은 내 사진 보고에 쓰지 않는다**(기존 같은 사람 거르기 그대로). `text` 는 그대로 둔다 — 서류 사진 판정(HJ_CHAT_DOC_RE)·날짜 기준(hjChatAnchor)이 text 를 본다. 보고 객체는 화면용(저장 안 함)이라 레코드 꼴·최상위 키 변화 없음.
- 합치기 `hjChatMerge`: 현장을 못 찾은 것끼리는 **suggest 가 같을 때만** 합친다(둘 다 '' 면 예전처럼). 예전에는 30분 안에 앱에 없는 두 현장을 연달아 보고하면 한 묶음이 되어 두 현장 사진이 한 '새 현장'으로 갈 뻔했다(게다가 30분 간격이 이어지면 끝없이 한 보고로 이어 붙었다). '사진 30장'+'사진 22장'+현장 글 하나는 여전히 한 보고.
- 화면 `hjChatReview`: 못 찾은 보고 줄(대조 줄·묶음 줄)에 '사진 N장' 대신 적은 글(`said(e)` = hint 있으면 hint). 묶음 고르기 칸 **맨 위**에 `hjNewSiteOptionHtml(suggest)` — **미리 고르지 않고 묶음도 체크하지 않는다**, 고르면 체크 + 이름 칸 `.chatNewBox/.chatNew`(고칠 수 있음, 16px·44px)과 까닭 글 `.chatNewMsg[data-state=new|exists|similar|archived|short]`(`hjChatNewSync`). `hjNewSiteCheck` 가 ok 가 아니면 선택지 대신 `[data-chat-sim]` '비슷한 현장: … — 같은 곳이면 위에서 그 현장을 고르세요'(보관 현장뿐이면 '보관을 풀면 고를 수 있어요'). 폰(≤480px)에서는 묶음 글이 사진 아래 줄로 내려간다(`.psr-txt{flex:1 1 150px}` + wrap — 이 창의 style 블록만).
- 배정 `hjChatApply`: ① 오래된 창이면 거부(예전엔 가드가 없었다 — 여기서 만든 현장은 저장되지 않는다) ② '＋ 새 현장' 묶음은 이름 칸의 이름으로 `hjNewSiteTarget(name)` → {to, fresh, why, similar}: 새 이름 = fresh · 같은 이름의 **진행** 현장 = 그 현장에 넣기만('exists') · 비슷한 현장·두 글자 미만·보관한 같은 이름 = to '' → **그 묶음 아래 까닭을 적고 안전판 전에 전체를 멈춘다**(막힌 묶음만 말없이 건너뛰지 않는다) ③ 안전판 '카톡 보고 배정 전' 1회(실패면 아무것도 안 함) → 다시 오래된 창 확인 ④ 묶음마다 **넣을 사진이 있을 때만**, fresh 면 한 번 더 확인하고(`같은 이름을 고른 앞 묶음`이 만들었으면 넣기만) `ensureProjectExists`(0단계·유형 없음·고객 빈칸) → 그 묶음 사진만 배정. 토스트에 '새 현장 n곳(이름)'.
- 대화 글은 여전히 저장하지 않는다 — 저장본에는 현장 이름만 남는다(검사 ④가 대화 문구 일곱 개가 serializeData 에 없는 것을 본다). 현장 유형(누수/인테리어)은 짓지 않는다. 고객 발송 없음.
- 검사 `tests/chatnewsite-v602.e2e.js` 5/5(합성 대화·시계 고정·폰 390): ① REPORT(hint·suggest, 장소 글 먼저, 여러 줄, 주소 꼴 '달빛동 55-3', 상대 글 안 씀, 아는 현장 v528 그대로) ② MERGE(두 새 현장 따로·52장 한 보고·이름 없는 것끼리 예전처럼·대조 상태 그대로·사진 묶음이 옆 현장으로 안 넘어감) ③ UI(적은 글·선택지 맨 위·고르지 않은 채·고르면 체크+이름 칸·까닭 글 네 가지·비슷한 현장 안내·넘침 0·44px·16px·자료 불변) ④ APPLY(안전판 실패 무변경 · 비슷한 이름 → 까닭·안전판 0 · 성공: 안전판 1회·고친 이름 '달빛동 주택' 생성·같은 이름 두 묶음 = 현장 하나·있는 이름은 넣기만·안 고른 묶음 그대로·대화 글 저장 안 함·다시 열면 그 보고는 ✓) ⑤ GUARD(넣을 사진이 없으면 현장 없음·오래된 창 무변경·핀·오류 0·바깥 쓰기 0). 기준선 3439ab8 은 ① 실패. 변이: any-sender ① · merge-ignores-suggest ② · preselect-new·no-similar-guard ③ · no-precheck·create-before-snapshot ④ · empty-site·no-stale ⑤ — 모두 의도한 곳에서 실패. 관련 chatphoto-v528 6/6(변이 no-me·merge-doc 그대로 실패)·newsite-v599·photoassign-v523·placejudge-v571·stmtimport-v526·photoview-v584·photo-suggest·office-ops-isolation 통과, 정적 *.check.js 전부.
- 안 한 것: 사진 메시지 없이 글만 있는 보고·상대가 적은 장소 글로 '🆕 앱에 없는 현장' 목록 만들기(지시대로 뺌) · 현장 없는 사진이 앱에 없는 보고(묶음 줄이 없음)에서 현장만 먼저 만들기 · 비슷한 현장이 있는데도 '그래도 새로 만들기'(이 창에서는 안 됨 — 그 현장을 고르거나 다른 화면에서 만든다) · 보관한 같은 이름 현장에 넣기(보관을 풀어야 한다) · 서류 사진 글('○○빌라 견적서 송부')에서 읽힌 이름도 새 현장 후보로 나온다(text 가 '사진'이라 서류 판정을 안 탄다 — v528 부터 그 묶음은 줄에 있었다).

**v603 🧭 추측 배정·🧹 AI 자동 정리 — 처음 간 곳 사진을 그 창에서 '＋ 새 현장'으로** (`tests/photonewsite-v603.e2e.js` 6/6 · 변이 5종: preselect-new·generic-folder ① · no-block ③ · no-recheck ④ · day-merge ⑤)
- 문제: 대표가 11/12~13 맡긴 일('구글 포토 나머지 사진 위치를 확인해서 프로젝트 생성')에서 두 창은 '이미 있는 현장'만 고를 수 있었다(🧭 `popt=selectableProjects('')` · 적용 `if(!names.has(to))return;`). 처음 간 곳 사진은 창을 닫고 현장을 만든 뒤 돌아와 그 묶음을 다시 찾아야 했다(v571: 사진의 절반이 그 현장 첫 방문). PC 에서 '현장사진/<이름>/' 으로 나눠 둔 폴더 이름과 사진에 저장된 주소는 단서로 안 쓰였고, 🧹 창은 하루에 처음 간 두 곳 사진을 한 줄('단서 없음')로 합쳤다.
- 이름 규칙은 v599 한 곳(hjNewSiteName·hjNewSiteCheck)만 쓴다. 제안 `hjPhotoNewHint(미배정 사진들)` → `{folder, exist, name, src}`(읽기만):
  - ① 폴더 — 묶음의 미배정 사진이 **모두** '현장사진/<폴더>/' 한 폴더(하위 폴더 포함)에 있을 때만(`hjPhotoSiteDir`). 흔한 이름(`HJ_PHOTO_DIR_GENERIC` — __importTree 의 GENERIC 과 같은 생각 + 카톡·톡클라우드·구글포토·다운로드·시공 전/중/후)·숫자/밑줄/점으로 시작(날짜 꼴)·공정 이름(HJ_PHASE_SEQ)·24자 넘는 이름은 단서가 아니다. 이름은 `hjPhotoNamedSite` — 단지·주소 꼴이면 그 토막('시험시 달빛로 77 달빛아파트' → '달빛아파트'), 아니면 동·호수만 뗀 글.
  - 폴더가 진행 현장과 같은 이름(hjNormName — 띄어쓰기·'아파트' 차이만, 하나로 정해질 때만 · 통합 검토 뒤 폴더의 동·호수·주소를 뗀 글 `hjPhotoDirBare` 로 비교)이면 새 현장이 아니라 **그 현장을 '참고'**: `sg.why='folder'`(같은 날·그날 일정 짐작보다 먼저, gpsck 는 그대로) — 미리 고르되 체크 안 함, PHOTO_SUGGEST_SURE 에 넣지 마라.
  - ② 주소 — 위치 있는 사진에 저장된 f.address(예전에 조회해 둔 글, **여기서 새로 조회하지 않는다**)의 ' · ' 뒤 건물 이름 먼저, 없으면 도로명+번호(`hjPhotoAddrSite`). 위치 없는 사진의 옛 주소는 안 쓴다.
  - ③ 둘 다 없거나 hjNewSiteCheck 가 막으면(같은·비슷한·보관 현장) 제안 없이 '＋ 새 현장 (이름 입력)'.
- 🧭 창: **확실한 추천(체크된 줄)만 고정 글** — 참고(같은 날·그날 일정·위치 확인·폴더 이름)와 단서 없는 줄은 고르기 칸(`.psrSel`, 참고는 제안 현장을 미리 골라 둠). 모든 고르기 칸 맨 위(placeholder 다음)에 `hjPhotoNewOptionHtml` — '＋ 새 현장: 이름'(값 `__new__:이름`) 또는 '이름 입력'(값 `__new__:`). **미리 고르지 않고, 새 현장 줄은 미리 체크하지 않는다.** 고르면 이름 칸 `.hjPnBox/.hjPnName`(44px·16px, 고칠 수 있음)이 열리고 `hjPhotoNewSync(sel)` 가 적은 이름으로 무엇이 되는지 `.hjPnMsg[data-state=new|exists|similar|archived|short]` 에 적는다. 줄 머리에 `[data-psr-folder]` 📁 폴더, 제안 출처 `[data-psr-newhint=folder|addr]`.
- 배정(`hjPhotoSuggestReviewApply`): `hjNewSiteTarget(이름)` → 새 이름(fresh) · 같은 이름의 진행 현장(만들지 않고 넣기만) · 비슷한 현장·보관한 같은 이름·한 글자(to='' — 만들지도 넣지도 않음).
  - 체크한 새 현장 줄 중 하나라도 막히면 **안전판 전에 통째로 멈춘다**(그 이름 칸으로 초점, 까닭은 그 줄 아래 — 창이 열려 있어야 그 현장을 고르거나 이름을 바꿀 수 있다).
  - 안전판 '추측 배정 전' 1회 → 줄마다 이름을 다시 본다: 그 사이(또는 같은 이름을 적은 앞 줄이) 만든 이름이면 그 현장에 넣고, 비슷해졌으면('달빛아파트' 다음의 '달빛 아파트') 그 줄은 그대로 두고 알림에 그 현장 이름. 새 현장은 넣을 사진이 남아 있을 때만 `ensureProjectExists`(단계 0·kind 없음·고객 칸 빈칸 — **조회한 주소를 customer.addr 에 적지 않는다**) → 그 줄 사진만.
  - 새 현장 줄이 체크돼 있으면 오래된 창(`typeof __tabStale!=='undefined'&&__tabStale`)에서는 아무것도 하지 않는다(안전판 전·후 두 번). 기존 현장만 넣는 배정은 예전 그대로.
  - 만든 현장은 배정된 사진의 중앙값이 hjPlaceRefs 에 잡혀 다음 사진부터 위치로 알아본다(검사 ④ — v571 '첫 방문 현장' 빈칸).
- 🧹 창: `hjPhotoOrgPlan` 이 '단서 없음 + 위치 있음'(k none · ll) 사진을 **자리별**로 나눈다 — 그날 첫 사진 자리에서 150m(HJ_PLACE_NEAR_M) 안이면 같은 자리(묶음 열쇠 끝에 자리 번호). 다른 판단 묶음·placejudge-v571 기대값은 그대로. 그 줄에만 같은 선택지·이름 칸 + `[data-org-where]`(📍 저장된 주소·📁 폴더·제안 이름 — 창에서만, AI 도구 '근거'에는 주소를 싣지 않는다). 적용은 🧭 와 같은 순서(막힘 → 안전판 'AI 자동 정리 전' 1회 → 다시 봄 → 만들기 → 그 묶음 id 로만 assign_photos), 요약에 '새 현장: n곳'. **자동 실행(`aiAutoOrganize({auto:true})`)·AI 도구는 일치 묶음만 넣고 현장을 만들지 않는다.**
- 바뀐 옛 검사(의도): photoassign-v523 ① — 그날 일정 참고 줄이 고정 글 대신 제안 현장을 미리 고른 고르기 칸.
- 검사: 기준선 3439ab8 은 ① 에서 실패. 관련 photoassign-v523 · placejudge-v571 · photo-suggest · photofill-v545 · photogrid-v549 · photoview-v584 · healthline-v524 · chatphoto-v528 · newsite-v599 와 그 변이 26종, headerui-v546 · ai-high-risk-confirm · office-ops-isolation, 정적 *.check.js 전부 통과.
- 안 한 것(다음 판 후보): 위치 없는 사진의 시간 추정(nogps-time) · 주소의 건물 이름이 진행 현장과 같을 때 그 현장을 참고로 올리기(지금은 제안만 안 냄) · 🧹 창의 위치 없는 묶음·엇갈림 묶음에 '＋ 새 현장' · 🧹 창에서 폴더가 진행 현장과 같을 때 미리 고르기 · 사진 탭 묶음 머리 👉 단추에 폴더 단서 · 적은 이름에 동·호수가 들어간 경우 막기(공용 hjNewSiteCheck 에 없다 — 넣으려면 세 창이 같이).

**v604 🧰 클로드 명령어 '🗂 톡방·구글 포토 사진 → 현장사진·현장 정리' — 복사할 때 최근 일정표·현장 목록을 채운다** (`tests/sitecmd-v604.e2e.js` 4/4 · 변이 7종)
- 문제: 대표가 11/12·11/13 두 번 같은 일을 맡겼다 — '현장 웹 캘린더를 보고 톡서랍 톡방·구글 포토 사진을 현장사진에 저장하고 현장별로 정리, 위치 정보가 없는 것은 주소로'. 기본 명령 16개에는 그 일이 없어(cw_photoin 은 사진이 이미 다운로드 폴더에 있다고 본다) 그때마다 손으로 쓴 명령을 건넸고, `cwFill` 은 {오늘}만 바꿔 PC 클로드가 현장웹을 열어 일정표부터 읽어야 했다.
- 기본 명령 16 → 17: `cw_sitesort`(🗂, `CW_META` cat 'photo'·o 0 = 사진 분류 맨 앞, 준비물 줄, `CW_SKILL_MAP` manmul-hyeonjang, 스킬 카탈로그 한 줄).
  - 할 일: 일정 칸으로 '날짜 | 현장 | 작업' 표 → 톡방(카카오 톡서랍)·구글 포토 사진을 `현장사진/<현장 이름>/` 으로 → 현장은 ① 사진 위치(GPS) ② 그날 일정 ③ 톡방 보고 글 순서(셋이 다르면 정하지 않음) → 위치 없는 사진은 톡방에 적힌 주소로 폴더 이름 → 못 정한 것은 `현장사진/확인필요/` + '확인필요' 표를 보여 주고 멈춤.
  - 지킬 것: 옮기기만(지우기·이름 바꾸기 없음) · **_현장.json 을 고쳐 현장을 만들지 않는다** — 새 현장·배정은 앱 화면의 '＋ 새 현장' 셋(🔄 구글 캘린더 맞추기 · 💬 카톡 보고 대조·사진 배정 · 🧭 추측 배정 보기)에서, 화면이 내놓은 이름을 먼저 보여 주고 대표가 좋다고 한 줄만 · 카카오·구글 자동 로그인 안 함 · 톡방 글은 현장웹에 저장 안 함 · `CW_SAFE`.
  - 이미 쓰던 목록에는 빠진 기본 명령만 뒤에 붙는 옛 규칙 그대로(`coworkTasksEnsure`). 저장 모양 {id,title,icon,prompt,builtin}·최상위 키 그대로.
- `cwFill` — `CW_FILL_RE`(`{오늘}|{최근일정}|{현장목록}`)를 **한 번에 훑어** 바꾼다(채워 넣은 일정 제목의 '{오늘}'·'$&' 는 글자 그대로). 자리 글자가 든 명령만, 복사·전체 보기 때만 — **저장된 명령은 바꾸지 않는다**.
  - `cwRecentScheduleText()` = 오늘−14일 ~ +3일(`CW_SCHED_BACK`·`CW_SCHED_AHEAD`), 줄 꼴 'M/D(요일) HH:MM 제목 — 현장|현장 없음 · 장소'. `hjSchShareDays` 를 그대로 써서 💰·세금 자동 제외, 여러 날 공정의 이어지는 날('2/3일째') 포함. 개인 일정(sourceUid) 제외. 제목은 `hjMemoOut`(출입 번호 토막 뺌) + `hjAiMaskText`(전화 '···1234'), 장소는 `hjSchPlaceOf(s)`(메모의 '장소:' 토막 — 출입 번호처럼 보이면 없음) + 전화 가림. **메모·고객 이름·전화·현장 주소 칸은 싣지 않는다.** 60줄(`CW_SCHED_MAX`) 넘으면 오래된 쪽을 줄이고 '(앞선 n건은 줄였습니다)', 없으면 '(일정 없음)'.
  - `cwSiteListText()` = 보관 아닌 현장 이름 '- 이름', 80곳(`CW_SITES_MAX`) 넘으면 최근 일정({최근일정} 기간)의 현장과 나중에 만든 현장을 남기고(차례는 그대로) '외 n곳'(통합 검토 — 예전엔 가장 오래된 80곳을 남겼다), 없으면 '(현장 없음)'.
  - 읽다가 오류가 나도 복사는 된다 — 그 자리에 '(일정표를 읽지 못했습니다 — 현장웹에서 직접 읽어 주세요)'.
- `cwOrderOf(t)` — 분류 안 순서. 예전 `(o||99)` 는 **o:0 을 '없음'으로 읽어** v569 cw_calsync(o:0)가 현장웹 분류 맨 뒤에 있었다(v569 는 맨 앞을 뜻했고, calcmd-v569 ③ 은 화면이 아니라 자기 정렬로 봐서 못 잡았다). 이제 둘 다 화면에서 맨 앞.
- 고치는 창(`coworkTaskEdit`)에 `#cwSlotHint` '{오늘} · {최근일정} · {현장목록} 은 복사할 때 바뀝니다 · 저장된 글은 그대로'.
- 바뀐 옛 검사(의도): claudecmds-v529 — 기본 17 · 합친 목록 18 · 사진 분류 6줄 · 단추 18.
- 검사 ① 명령·분류 순서·준비물·스킬 줄·할 일·지킬 것·쓰던 목록 ② 채우기(기간 경계·순서·빼는 것·가리는 것·넘침·못 읽을 때) ③ 복사·전체 보기·고치는 창·저장본 불변 ④ 폰 390·핀. 변이 order-zero ① · title-raw·no-mask·include-personal·window-wide·include-archived ② · fill-saved ③. 기준선 3439ab8 은 ①(기본 명령 수 16).
- 안 한 것: 실제 PC 클로드로 돌려 보지 않았다 · 지금 보는 현장을 명령에 넣는 것 없음 · 기간·줄 수는 상수.

**v605 📤 팀에게 나가는 일정 글 — '구글 캘린더에서 가져옴 (@ 제미나이 입력)' 꼬리표 빼고, 구글 '장소'를 주소 줄로** (`tests/teamtext-v605.e2e.js` 5/5 · 변이 7종)
- 문제: 맞추기(`hjCalSyncApply`)는 새 일정 메모에 '장소: …' 와 끝줄 '구글 캘린더에서 가져옴 (@ 제미나이 입력)' 을 적는다(🤖 칩 `hjSchGemini` 가 옛 기록을 이 글로 알아봐 메모에서 지울 수 없다). 팀에 나가는 글은 메모를 그대로 실어 줄마다 꼬리표가 붙었고, 메모 60자 자르기를 꼬리표가 먹었다. 현장 주소가 없거나 현장 없는 일정은 구글 위치가 있어도 '주소:' 줄이 없었다.
- 규칙(읽기만):
  - `HJ_CALSYNC_FROM_RE` — `hjMemoOut` 이 그 토막을 뺀다. 출입 번호가 아니라 **cut(🔒 n곳)에는 세지 않는다**. 맞추기가 쓰는 글을 바꾸면 이 정규식도 같이(검사가 진짜 맞추기 길로 만든 일정으로 대조한다).
  - `hjMemoParts(t)` = 출입 번호 토막을 빼고 첫 토막의 공정표 기간을 뗀 토막 — `hjMemoOut` 과 `hjSchPlaceOf` 가 같은 토막을 본다.
  - `hjSchShareAddr(s)` = 현장 주소(`hjSchProjAddr`) → 없으면 `hjSchPlaceOf(s)`. '장소: 공동현관 1234' 처럼 출입 번호로 보이는 토막은 장소가 아니다.
  - `hjSchMemoOut(s)` = `hjMemoOut(memo, 현장 주소 없음)` — 장소를 주소 줄로 쓴 일정은 첫 '장소:' 토막을 메모 글에서 뺀다(한 번만). 현장 주소가 있으면 그 주소가 먼저고 장소는 메모에 '장소: …' 로 남는다.
- 따라오는 곳: 📤 일정 공유 글·.ics·팀원별 글(`hjSchShareText`·`hjSchShareIcsItems`) · 작업자 캘린더 보내기(`hjSchCalSendItems`) · 🔔 작업자 문안(`notifyDrafts` — 주소도 hjSchShareAddr) · 🔨 다음 공정 안내의 주소(`hjHandoffText` — 같은 함수라 따라온다) · 📤 하루치 팀 지시(`hjWoBuildDay`): `hjWoMemoSafe(p,memo,usedPlace)` 가 출처 줄을 빼고, 현장 주소가 비면 `project.addr = hjWoAddrSafe(장소)`(동·호수 뗌)·그 '장소:' 줄은 detail 에서 한 번 뺀다. **고객 이름·전화·금액으로 읽히는 장소(`hjWoPrivacyIssues`)와 전화·메일이 든 장소(hjRetScrub 이 바꾸는 글 — 관리실 042·070, 통합 검토)는 주소로 쓰지 않고** 메모 줄로 남겨 hjRetScrub 이 지운다.
- 그대로: 일정 메모 자체 · 일정표 화면 · 🤖 칩 · 내 폰 캘린더 .ics(`hjAlertIcsItems` — v577 대표 결정) · 고객 문안(메모를 싣지 않는다) · 🔒 뺀 수.
- 바뀐 옛 검사: memoscrub-v577 변이 no-scrub 의 기준 글(hjSchShareMemo 한 줄)만 — ② 에서 그대로 실패.
- 검사 ① 공유 글(꼬리표 없음·'주소: <장소>' 한 번·현장 주소 먼저·전달 사항 안 잘림·창 글상자·카톡 공유) ② .ics·작업자 캘린더·작업자 문안·팀 지시 detail/addr·스키마·개인정보 검사·고객 문안 ③ 출입 번호 장소·🔒 수 ④ 메모·일정표·🤖·내 폰 캘린더·저장본 불변 ⑤ 손 메모 회귀·v577 규칙·이어지는 날·다음 공정 안내·폰 390·핀. 변이 keep-tag·place-twice·place-first ① · packet-keep-tag·packet-raw-addr ② · access-as-addr ③ · scrub-own-ics ④. 기준선 3439ab8 은 ①.
- 남은 것(다음 판 후보): 📤 팀에 업무 보내기 한 건(v432 `hjWoBuild`)의 주소는 현장 주소만 · 위치 글 안에 ' · '·' / ' 가 있으면 첫 토막만 장소로 본다 · 손으로 적은 '장소: …' 메모도 현장 주소가 없으면 '주소:' 줄로 나간다(이름표만 바뀜) · 공유 .ics 의 LOCATION 칸은 안 채운다.

**v606 📤 하루치 팀 지시 detail 에서 출입 번호 빼기** (`tests/wocode-v606.e2e.js` 3/3 · 변이 no-scrub ① · no-note ②)
- 문제(v605 갈래가 탐침으로 확인): 📤 일정 공유 글·.ics·작업자 문안·다음 공정 안내는 v552·v577 부터 출입 번호처럼 보이는 토막을 뺐는데, [📤 내일 일정 팀에 보내기]의 지시 내용(`hjWoMemoSafe`, v444)만
  고객 이름·전화·돈 줄만 지우고 '현관 5678#' 을 그대로 실었다. 패킷은 팀 앱·카톡으로 퍼진다(출입정보는 다른 기기로 퍼지지 않게 — v284·v552).
- `hjWoMemoSafe` 가 줄마다 `hjAccessScrub` 으로 그 토막을 뺀다. **뺄 것이 없는 줄은 한 글자도 안 바꾼다**('벽지 확인 / 주차 B2' 그대로 — teamtext-v605 ② 가 고정).
  `hjWoMemoCut(memo)` = 뺀 토막 수 → `hjWoBuildDay` refs 의 `cut` → 그 지시 줄에 `[data-wo-day-cut]` '🔒 출입 번호처럼 보이는 메모 n곳은 지시에서 뺐어요'.
- 그대로: 일정 메모 자체(대표 화면), 개인정보 검사(`hjWoPrivacyIssues`), 📤 팀에 업무 보내기 한 건(v432 — 메모를 싣지 않는다). 기준선 e345911 은 ①.

**합친 판 통합 검토(세 묶음 — 🔄 맞추기 · 💬🧭 새 현장 이름 · 🧰 명령어/📤 팀 글, 읽기 전용 검토 + 탐침 재현, 24건) 뒤 고친 것** — 새 검사 칸 calsplit-v600 ⑦ · newsite-v599 ④ · teamtext-v605 ⑥, 보강 calnewsite-v601 ②⑤ · chatnewsite-v602 ①③ · photonewsite-v603 ① · sitecmd-v604 ①②③
- 이름(v599): 낱말만 있는 토막('아파트'·'타워')은 앞 토막이 이름일 때만 잇는다(`hjNewSitePrevOk` — 두 글자↑·숫자·'님'·행정구역·`HJ_NEWSITE_PREV_STOP`(고객·사장·오늘·관리소·누수…) 아님) — 사람 이름·전화 끝자리·작업 글이 현장 이름으로 나오던 것.
  'N단지'만 있는 토막도 같은 규칙, 흔한 이름(`HJ_NEWSITE_GENERIC` 냉각타워·지하상가…)·꺾쇠·따옴표(`HJ_NEWSITE_BAD_RE`)는 이름 아님, '…가'는 숫자 뒤만('2가'), '…리'는 읍·면·군 뒤만, '303-704' 꼴은 번지 아님(`hjNewSiteLotOk`).
  주소 이름: `hjNewSiteAddrOf`(주소 토막·열쇠·led = 단지 낱말 없이 주소가 곧 이름)·`hjNewSiteAddrHit`(토막 단위 — '새벽로 123' 은 '새벽로 12' 가 아님). **`hjStmtMatch` 는 한쪽이 주소 이름이면 그 주소가 다른 쪽 글에 있어야 맞음(0.95)** — '○○동 55-3' 현장이 생기면
  같은 동의 다른 번지 보고가 그 현장으로 체크된 채 배정되던 것. 둘 다 주소가 있는데 다르면 안 맞음. `hjNewSiteCheck` 도 주소가 다른 이웃(번지만 다른 곳)은 '비슷한 현장'으로 막지 않는다.
- 💬 카톡(v602): 가까운 글 `HJ_CHAT_LINE_MAX` 120자 · 아는 현장 줄보다 새 현장 이름 줄이 더 가까우면 그 줄 — 아는 현장 글이 30분 창에 한 줄만 있어도 새 현장 보고가 통째로 그 현장으로 체크되던 것.
  묶음 고르기 칸에 늘 '＋ 새 현장 (이름 입력)'(이름이 안 읽히거나 막혀도 만들 길 — `hjPhotoNewIs` 로 읽는다), 막힌 제안은 그 까닭 줄.
- 🧭 사진(v603): `HJ_PHOTO_DIR_GENERIC` 에 확인필요·보류·임시·작업 사진·영상·공간(욕실·주방·베란다…)·전/중/후 — v604 명령이 만드는 '현장사진/확인필요/' 가 '＋ 새 현장: 확인필요' 가 되던 것(검사가 명령 글의 폴더를 직접 대조한다).
  폴더 '참고'는 동·호수·주소를 뗀 글(`hjPhotoDirBare`)이 진행 현장 이름과 같을 때만 — 폴더에 든 단지 토막만 같아도 그 현장을 미리 골랐다.
- 🔄 맞추기(v600·v601):
  - 새 현장 주소는 동·호수를 뗀다(`hjAddrNoUnit`·`HJ_ADDR_UNIT_RE`, 번지·층은 남김 — 줄에 '(동·호수는 떼고 — 세대는 일정마다 장소로 남아요)'). 첫 세대가 같은 단지 다른 세대 일정의 팀 글 '주소:'·팀 지시 unit·구글 사본 위치로 나가던 것.
  - 앱 일정의 장소 열쇠(`locA` = 메모 '장소:')로 가린다: 칸이 여럿이면 위치가 같은 기록을 시각보다 먼저(`timePair` 위치 단계) · 시각 단계도 둘 다 위치가 있으면 같은 위치만(`locFit`) · 한 칸일 때도 위치가 같은 기록 먼저.
    화면 글로 넣은 기록(합성 uid)이 다시 읽을 때 다른 현장 기록의 시각·기간을 바꾸고, 지워진 일정 대신 남의 기록을 '앱에만'으로 내고, 새 현장 일정을 '이미 같음'으로 삼키던 것. 위치 없는 기록은 예전처럼 시각.
  - 사본은 태그가 가리키는(화면 글이면 제목 머리 '[현장]' 의 그날 같은 제목 앱 일정) 일정의 장소와 같은 칸 → 사본 자신의 시각·위치 → 시각 → 첫 칸.
  - 칸이 여럿인 날 이어지는 날 한 칸은 그 공정에 가장 맞는 칸(`contBetter`·`fitCont` — 사본 4 > 같은 시각 2 > 같은 위치 1). 예전엔 읽은 차례라 더 이른 다른 현장 일정이 삼켜졌다.
  - 읽은 사본(태그)이 가리키는 앱 일정은 짝이 없어도 '앱에만(체크하면 지움)'이 아님(`copied`). · 같은 날 같은 제목 앱 일정이 여럿이면 시간·기간·날짜·제목·지우기 줄에 '[현장 · 장소]'.
  - 새 일정의 제안 이름이 진행 현장 이름과 똑같으면 그 현장으로 미리 고른다(맞추기로 만든 현장은 사진·견적이 없어 이름 맞추기가 0.6 밑 — 다음 일감이 '현장 없이'로 들어갔다).
  - 미리보기가 앞 줄이 만들 새 이름을 있는 셈 치고 다시 본다(ghost — 띄어쓰기만 다른 두 새 이름이 반영 때에야 막혔다).
- 📤 팀 글(v605·v606):
  - `hjSchShareAddr`: 세대가 다르면 장소. 같은 곳(`hjSchPlaceSame` — 동·호수를 뗀 낱말이 같거나 짧은 쪽이 긴 쪽의 끝과 같음: 낱말 단위라 '가온로 1'≠'가온로 12', 뒤에 글이 더 붙은 장소('… 상가동 2층')는 다른 곳)인데
    장소에 세대가 있거나 더 자세하면 장소(세대까지 한 줄). 같은 곳이면 메모·팀 지시 detail 에 '장소:' 를 다시 싣지 않는다(60자 자르기가 전달 사항을 먹던 것). 팀 지시 주소도 같은 곳이고 장소가 더 자세하면 장소.
  - 제목의 출입 번호: `hjTitleOut`(그 부분만 — '누수 탐지 (공동현관 1234#)' → '누수 탐지')·`hjSchTeamTitle` 을 📤 공유 글·.ics·작업자 캘린더·🔔 작업자 문안·🔨 다음 공정 안내·팀 지시 제목에(v552 부터 메모만 걸렀다). 🔒 수에 같이 센다(문구 '메모 n곳' 그대로).
    `hjWoPrivacyIssues` 는 패킷에 출입 번호가 남으면 막는다. 대표 화면(일정표·🌙 오늘 마감 — `hjSchShareTitle` 그대로)·고객 문안·내 폰 캘린더는 그대로. **팀에게 나가는 새 글은 `hjSchTeamTitle` 을 써라.**
  - `hjWoAddrSafe` — '둔산1호점'·'2호선' 은 호수가 아님. · 그 현장 고객 번호가 메모에 있으면 팀 글에서 '(고객 번호 뺌)'(`hjSchCustPhoneOut` — 카카오 문의 일정 메모, v356 약속), 관리실 등 다른 번호는 그대로.
- 🧰 명령어(v604): cw_sitesort 6번에 '현장 없음'으로 이미 들어온 일정의 길(맞추기엔 그 줄이 다시 안 나온다 — 💬·🧭 로 만든 뒤 📅 일정 ✏️ 에서 현장을 고름) · 폴더 이름은 목록 이름 그대로(새로 지을 때만 고객 이름 금지 — 둘이 부딪혔다) ·
  {현장목록} 80곳 넘침 규칙(위) · ⏰ Cowork 예약 지시서 파일(`coworkOrderText`)도 자리를 채운다(예전엔 '{최근일정}' 글자 그대로).
- 새 변이(모두 의도한 곳에서 실패 확인): calsplit-v600 no-who ④ · loc-blind·no-loc-pass·no-loc-tie·copy-loc-attach·cont-first-come·copied-apponly ⑦ / calnewsite-v601 addr-unit·no-exact-site ② · no-ghost ⑤ /
  newsite-v599 prev-any·sub-alone·lot-any·bad-chars ①·addr-blind·addr-neighbor ④ / chatnewsite-v602 far-new-line ① · no-name-input ③ / photonewsite-v603 hold-folder·folder-token ① /
  teamtext-v605 share-same-place·packet-same-place·place-same-substr·place-phone-addr·addr-ho-store·title-raw-team·packet-title-raw·title-count·no-code-check·cust-phone ⑥ / sitecmd-v604 sites-oldest·no-recent-site ② · order-raw ③.
  기준 글이 바뀐 옛 변이(calsplit no-appid-attach · calnewsite access-addr·link-addr · calapi-v588 cont-first · chatnewsite preselect-new · teamtext place-twice·share-unit)도 다시 돌려 의도한 곳에서 실패.
- 남은 것: (현장 없는 일정 잇기는 v607 에서 함) · 제목 머리 '[현장]' 없는 화면 글 사본은 여전히 사본인 줄 모른다 · 공유 글 '주소:' 의 관리실 번호는 v605 그대로 실린다(팀 지시 패킷만 지움).

**대표 확인 대기(이 묶음의 기본값 — 11/12 "문제 되면 이야기할께" 에 따라 보수적으로 정함)**
- 비슷한 이름의 현장이 있으면 네 창에서는 새로 만들 수 없다(그 현장을 고르거나 이름을 바꾼다). 정말 다른 현장이면 현장 추가의 '그래도 새로 등록'으로.
- 보관한 현장과 이름이 같으면 잇지도 만들지도 않는다(보관을 풀어야 한다).
- 🔄 맞추기에서 만든 현장에만 구글 '위치' 글을 현장 주소로 적는다(동·호수는 떼고 — 통합 검토. 번지·층은 남김 · 계약서·팀 글에 실리는 칸). 🧭·🧹·💬 에서 만든 현장의 주소 칸은 비워 둔다.
- (통합 검토) 팀에게 나가는 일정 **제목**의 출입 번호도 뺀다(메모와 같은 🔒 안내 — 작업자에게는 전화로) · 일정 메모에 든 **그 현장 고객 번호**는 팀 글에서 뺀다(관리실 번호는 그대로) ·
  같은 단지 다른 세대 일정은 팀 글 '주소:'·팀 지시 세대가 그 일정의 장소(세대까지) · 🧰 {현장목록} 이 80곳을 넘으면 최근 일정·새 현장을 남긴다.
- 🔄 맞추기에서 이름이 막힌 줄은 일정도 넣지 않는다('현장 없이'로도 안 넣음 — 다시 읽으면 그 줄이 다시 보인다). 💬·🧭·🧹 는 막힌 줄이 하나라도 있으면 안전판 전에 통째로 멈춘다.
- 🧭 추측 배정 창의 '참고' 줄이 고정 글에서 고르기 칸으로(제안 현장을 미리 골라 둠·체크 해제).
- v604 명령의 일정 칸은 2주 전 ~ 3일 뒤·60줄. 실제 PC 클로드로 돌려 보지 않았다. 실제 구글 캘린더·카톡 대화 파일·실기기로도 확인하지 못했다(합성 자료).

**다음 판 후보(이번 탐색에서 나왔지만 안 한 것 — 고르기 전에 코드에서 아직 비어 있는지 다시 보라)**
- 돈: 📑 탭·브리핑의 '내역서 n건'이 장 수가 아니라 현장 견적 수(hjStmtTabData·hjStmtMonthSales) + 협력사별 월 정리표·세무사용 글 · 세금계산서를 내역서 한 장 단위로 기록(q.stmt.tax) ·
  다음 내역서 초안을 거래처별로(hjSitePartner) · 내역서 바로잡기(거래처·작성일 고치기·입금 묶음 취소·반영 취소) · 고친 내역서의 '작업명만 바뀐 줄'.
- 일정: (현장 없는 일정 잇기는 v607 에서 함) · (구글에서 지운 일정 알아보기는 v647 에서 함 · 앱에서 고친 직후의 옛 사본은 v648 에서 함) ·
  진행 중인 여러 날 공정의 남은 hjSchReported 화면 한 규칙(고객 일정 안내·공정 진행률·현장 일정 칸·자재) + 2일째 작업일지 붙이기 · 진행 중 공정의 구글 기간 변경.
- 사진: 위치 없는 사진을 앞뒤 사진 시각으로 짐작(nogps-time) · 카톡에서 저장한 사진을 '저장한 날' 일정으로 짐작하지 않기.
- 못 돌린 탐색: 폰 390·360 실측 스윕(v565~v606 화면) · 날짜에 따라 떨어지는 검사 찾기(가짜 날짜로 돌려 보기) · 도움말·안내 글의 낡은 문구.

## 2026-11-12 v591~v597 다음 판 후보 묶음 (v598 은 이미 됨) — 오늘 일정의 이어지는 날 · 아침 자동 창 · 사진 크게 보기 찾기 · AS 방문일 · 시각 여러 날 · 팀 지시 이어지는 날 · 견적 비고 내부 기록

대표 답(11/12, v590 뒤 물음 여섯): ① "문제 되면 이야기할께"(기본값 그대로) ② 같은 서버의 `#hjcontract=` 토큰 교체 "허용"(지금 동작 그대로) ③ 후기 QR "넣어줘"(v446 부터 기본 켬 — 그대로)
④ 외부 스크립트 integrity 를 못 단 것들 "클로드에 필요할 때 지시할께" ⑤ 엑셀 실물 확인 "다음에 확인할께" ⑥ "나머지는 진행해줘" → 이 문서의 '다음 판 후보'를 v591~v598 로.
갈래마다 작업 트리에서 구현·새 검사·변이·기준선 실패 확인 → 두 관점(자료 무결성·현장 사용) 검토 → 재현된 것을 모두 고침(반박 0건, 실재하지만 범위 밖 2건은 '남은 것') → 합침(충돌 없음) → 세 관점 통합 검토.
**핀은 묶음 끝 번호 하나** `hyeonjang-v597-revmemo`. 새 최상위 저장 키 없음, apps-script 무변경, 고객 발송 없음, AI_TOOLS·SAFE_AUTO 무변경.

**v598 남은 것 점검 — 코드 변경 없음**: AGENTS v329/v330 '남은 것' 다섯 가지를 a510e95 에서 다시 확인하니 모두 v331(v334 #165 로 병합)에서 이미 고쳐져 있었다.
① 대기열 업로드 성공 뒤 기록에 못 붙인 경우 → '기록 연결 대기'(relayLinkItemFrom·relayLinkItemRetry, photo-intake-safety ③-2) ② AI set_labor → '현장전체일당합계원'(laborProjectTotal)
③ 선택 복원의 같은 이름 현장 → 근거 있는 '(삭제됨)' 한 벌이면 다시 잇고 수금 약속일은 dueTaken(restore-delete-safety ⑥) ④ 전체장부 AS이력 시트 새 칸(ledger-roundtrip ⑧) ⑤ 사례 내보내기 #cpCand summary 44px(case-pack ⑦·mobile-more-sweep).
v330 의 '남은 것' 줄을 다시 후보로 고르기 전에 위 함수·검사를 먼저 보라.


**v591 '오늘 일정' 아홉 곳에 여러 날 공정의 이어지는 날 · 진행 중 보고가 공정을 끝내지 않게 (v586 '아직 date===오늘만 세는 곳' 해결)**

- 아홉 곳 — AI get_overview·🔔 스마트 알림(hjNotifyItems)·📅 일정 브리핑(todayScheduleBrief)·🤖 능동 브리핑(aiActiveBriefData)·🗣 음성 브리핑(ttsBriefText)·운영 루프 계획(aiPlannerScan)·☀️ 운영 일일 브리핑(aiOpsDailyBrief)·🗺 오늘 동선(routeToday)·🧠 AI 브레인(aiOpsBrain) — 이 hjDaySchView(그날, 그곳이 예전에 거르던 조건)를 쓴다(이어지는 날 복사본 제목 '(2/3일째)', date 그날, id 원본). 💰 를 거르던 여덟 곳은 `hjDaySchNoMoney`(정규식은 상수 `HJ_MONEY_SCH_RE`), get_overview 는 hjDaySchView(today) 그대로(aiBriefData 와 같은 목록), 🗺 동선은 현장 있음 + 💰 아님(현장 없는 일정은 방문지도 '위치 정보 없는 현장'도 아님). 세금·개인 일정은 새로 거르지 않는다. hjAlertTodayHtml(시작 시각 알림)·aiPlannerScan 내일 줄은 그대로. 읽기만 — 원본 일정은 안 바뀐다.
- **수는 일부러 다르다**: get_overview 만 🤖 오늘 챙길 일(hjTodaySchRows — 💰·세금도 셈)과 같은 목록이고, 💰 를 거르는 여덟 곳은 그날 💰 일정 수만큼 적다. 맞춘다고 여덟 곳의 💰 거르기를 빼지 마라(수금 일정이 '현장 일정'·🗺 방문지가 된다).
- 운영 루프 계획의 '일정 충돌'(같은 날 같은 시각 2건↑, 담당 안 봄) 대략 규칙은 이어지는 날(`_cont`)을 세지 않는다 — 🗓 공정표가 공정마다 09:00 이라 두 현장 여러 날 공정이 겹치는 날마다 높음 작업·폰 알림이 생겼고, 담당이 다르면 충돌이 아니라는 🔍 일정 점검(scheduleConflicts, v362)과 어긋났다. 이어지는 날은 건수·브리핑 줄에만.
- 긴 공정 이름은 `hjDaySchCutTitle(s,n,speak)` — 바탕 제목만 hjCut 하고 '(2/3일째)'를 붙인다(🤖 능동 10자·get_overview 40자), 🗣 음성은 '3일 중 2일째'('2/3'은 분수로 읽힌다). 복사본 제목을 통째로 hjCut 하지 마라(꼬리가 '…'로 사라진다).
- **v354 고침 `hjSchContEnded`**: hjSchContOn·hjSchContDates 는 hjSchReported(보고 글만 있어도 참) 대신 hjSchContEnded = 보고 있음 && 진행률이 `HJ_SCH_GOING_RE`(시작·진행·진행중·NN%)가 아님. 예전엔 1일째 저녁 🎙 음성 일지·첫 화면 [기록]·AI add_work_log(workLogSave — 진행률 '진행')나 📋 일일 작업 보고('진행중'·'50%')를 남기면 둘째·셋째 날이 오늘 일정·📋 내 업무·달력·알림·🗺 동선·🤖 오늘 챙길 일 어디에도 안 나왔다(가장 흔한 흐름). '완료', 글이 있는데 진행률이 비었거나 '보류'인 옛 보고는 예전처럼 끝. **hjSchReported 자체는 그대로**(지연 점검·고객 일정 안내 등이 '보고가 있나'로 쓴다 — 🌙 오늘 마감·🔄 맞추기는 아래 통합 검토 고침에서 여러 날 공정에 이 규칙).
- 검사 `tests/todaycount-v591.e2e.js` 4/4(시계 고정·합성 자료): ① 아홉 곳 모두 어제 시작 3일 공정을 오늘 '(2/3일째)'(🗣 은 '3일 중 2일째') ② 💰·완료 보고·내일 제외, get_overview 수 = hjTodaySchRows, 여덟 곳 = 💰 뺀 수, 저장 자료 불변 ③ 토요일 시작 공정 — 일요일 없음·월요일 2/3 ④ REVIEW: 실제 workLogSave('진행')·'진행중' 보고 뒤 다음 날 아홉 곳·hjTodaySchRows·hjSchContDates 에 이어지는 날, 글만 있는 옛 보고는 끝, 담당 다른 09:00 두 공정 → 계획 충돌 없음(🔍 일정 점검도 0), 현장 없는 여러 날 일정은 동선 아님, 33자 이름도 몇째 날 남음. 기준선 a510e95 는 ① 실패. 변이 19종 모두 검출(overview/notify/brief/active/tts/planner/opsdaily/route/brain-old·tts-cut ①, no-money·overview-money ②, cont-reported·contdates-reported·going-legacy·planner-conflict-cont·route-noproject·active-cut·overview-cut ④). 관련 38개(dailyfix-v586·multiday-v354·dayinfo-v355·crewclash-v362·dayclose-v359·wodaymulti-v587·calmulti-v580·calapi-v588·calsync 계열·my-work·schcopy-v361·team2-v444 등)·watchdog.unit·정적 *.check.js 통과.
- 다음 판 후보(이 판에서 안 함 — 🌙 오늘 마감의 '보고함' 셈은 아래 통합 검토에서 고침): 공정 진행률 hjPhaseProgress(v346 — '진행중'을 완료 공정으로 셈)·지연 점검 hjPhaseDelays(v347)·고객 일정 안내 hjCustSchedRows(v363)·현장 일정 칸(v364)은 아직 '보고 글 있음 = 끝' · workLogSave 는 2일째에 그 공정이 아니라 새 '작업일지' 일정을 만든다(date===그날로 찾음 — 그날 수가 하나 늘어난다) · 운영 루프 계획 충돌 규칙은 시작하는 일정끼리도 담당을 안 본다(🔍 일정 점검과 다를 수 있음, v591 전부터).

**v592 🌅 아침 자동 창 콜드 스타트 — 첫 안내·하루 자동 창을 기기 자료 복원·서버 자료 확인 뒤에 정한다**

- **문제**: 부팅 끝 줄(첫 안내·hjMorningMaybe·weekBriefMaybe·aiActiveBriefMaybe·opsReportMaybe·hjNotifyFire)이 IDB 복원(`__hjRestoreDone`)보다 먼저 돌아 늘 빈 state 를 봤다. 그래서 다음 문제가 있었다(v586 기록).
  - 🌅·🤖·📅·📊 하루 창이 콜드 스타트에서 한 번도 안 떴다.
  - 🔔 은 빈 목록으로 '오늘 보냄'을 적었다.
  - hj_onboard_done 이 없는 기존 사용자에게 첫 안내가 떴다.
- **고침 — `hjBootAutoAfterRestore(entry)` 한 곳에서 정한다**. 결과는 `window.__hjBootAutoDone` = `{k,shown,why}`.
  - **복원 뒤**: 복원이 실패하면 아무것도 하지 않는다.
  - **서버 자료 확인 뒤**: relayBoot 의 새 신호 `__hjRelayFreshDone` 을 최대 `HJ_DAILY_AUTO_RELAY_WAIT`(12초) 기다린다.
    - 이 신호는 health 확인과 (더 최신이면) v530 자동 반영·배너까지다. 느린 사진 목록 맞추기 relayLoadDriveFiles 는 빼고, relayBoot finally 에서도 알린다.
    - 창이 먼저 뜨면 v530 자동 반영이 relayEditingNow('손대는 중')에 막혀 배너로 바뀌고, 아침 브리핑이 어제 자료로 떴다.
    - 상한을 넘기면 `why:'relay'` 로 이번 부팅은 건너뛴다(표시 없음).
  - **🔔 hjNotifyFire 도 같은 대기 뒤**에 보낸다. 들어온 길과 상관없이 보내지만, 🌅·🤖 가 뜬 부팅에는 보내지 않고 `hj_notify_fired` 만 적는다(같은 오늘 요약).
- **부팅 한 번에 자동 창은 하나**. 우선순위는 🌅 → 🤖 → 📅(월요일) → 📊(일요일·월말)이고, 각 `…Maybe()` 는 띄우지 않고 계획 `{k,marks,open}` 만 돌려준다.
  - **표시는 창이 실제로 열린 뒤에 적는다**(`hjDailyAutoOpen`). 동기 throw 나 거절이면 창 함수가 스스로 적은 표시까지 되돌린다 — 브리핑이 오류로 죽어도(v564→v586) 그날 몫을 잃지 않는다.
  - 다른 창에 밀린 주간·운영 리포트는 표시하지 않는다. 그날 나중 부팅에서 뜬다.
- **🌅 와 🤖 는 같은 '오늘 브리핑'**이다. `hjTodayBriefSeen()` 로 두 키(hj_morning_shown·hj_active_brief)를 같이 보고, 손으로 연 🤖(aiActiveBrief)도 hj_active_brief 를 적는다. AI 도구·더보기로 연 날 두 번째 브리핑이 뜨지 않는다.
- **띄우지 않는 경우**(`hjDailyAutoBusy`, 표시 없이 다음에): 아래 중 하나라도 해당하면 띄우지 않는다.
  - 열린 창·사진 크게 보기·공유 수신함·새 버전 띠
  - 서버 최신 자료 띠(`#relayNewBar`)·한눈 보기(`#hjGlance`)
  - 시트(AI·현장 고르기·촬영)·사진 넣는 중
  - relayEditingNow(입력 포커스·견적 편집)
  - 숨겨진 화면
  - 부팅 뒤 사람이 누르거나 친 적 있음(trusted click·keydown·input — 스크롤만은 안 셈)
- **들어온 길이면 하루 창도 첫 안내도 없음**: 리드(#lead=)·욕실 상담·공유·#hjreq=·#hjcontract=·?view=.
  - #hjreq=·#hjcontract= 는 즉시 함수가 주소에서 지우기 전에 `HJ_BOOT_LINK_RE` 로 읽어 둔다.
  - ?view= 는 hjBootExtras 가 지우기 전에 `__hjBootView` 로 읽어 둔다.
- **하루 창이 뜨지 않는 경우**:
  - 사용자 자료가 없는 기기(`hjDailyAutoHasData` — 현장 또는 _taxAuto·BUILTIN_CALENDAR_IMPORTS 를 뺀 사용자 일정)에는 띄우지 않는다.
  - 새벽 5시 전(`HJ_DAILY_AUTO_FROM_HOUR`)에는 창·🔔 모두 없다.
  - 자동화 브라우저(navigator.webdriver)에는 띄우지 않는다. 기존 검사 화면을 가리지 않게(v443 과 같은 이유).
- **첫 안내**: 복원 뒤 `hjBootHasUserData()`(현장·파일·견적·사용자 일정)가 없고 hj_onboard_done 이 아닐 때만 띄운다. 이것도 바쁨 검사를 거친다.
- **한눈 보기**: hjBootExtras 는 복원 전 자리 그대로 늘 부른다. 복원 뒤로 옮기면 유상 저장본에 기본값을 끼운다.
  - 설치 앱 한눈 보기는 `hjDailyAutoOwed()`(복원 전 localStorage·날짜만)가 참이면 건너뛴다. 하루 창이 같은 요약을 대신한다.
  - 한눈 보기 캐시에 `u`(사용자 자료 있음)를 더했다.
- 검사: `morningboot-v592`(①~⑤ COLD·WEEK·ENTRY·ONBOARD·GUARD)와 `morningboot2-v592`(⑥ RELAY — 가짜 relay 지연·띠·사진 목록 무응답·상한 / ⑦ GLANCE — standalone·🔔 / ⑧ USER — 새벽·입력 중·오류 주입·손으로 연 브리핑·빈 기기).
  - 공통 틀은 `tests/morningboot-v592.lib.js`(검사 파일 아님, 변이 표 포함)에 있다. 파일당 180초 상한 때문에 검사를 둘로 나눴다.
  - 콜드 스타트 페이지는 navigator.webdriver 를 false 로 바꾼다. 기준선 a510e95 는 두 파일 모두 실패하고, 변이 21종도 모두 실패한다.
- 대표 확인 대기:
  - ① 새벽 기준 5시
  - ② 서버 확인 상한 12초 — 넘기는 날은 그 부팅 건너뜀
  - ③ 손으로 연 🤖 도 그날 자동 🌅 를 막음
  - ④ 🌅 가 뜬 부팅엔 🔔 시스템 알림을 보내지 않음
- 남은 것: 설치 앱 한눈 보기가 켜진 기기에서 일요일·월말에 운영 리포트가 활동이 없어 안 뜨면, 그날 부팅마다 한눈 보기도 건너뛴다(복원 전에는 활동을 모른다).

**v593 🔍 사진 크게 보기 — 미리보기·서버 사본 없는 사진을 '같은 이름'으로 아무 Drive 사진이나 열고 그 ID 를 저장하던 것** (`tests/lightboxname-v593.e2e.js` 5/5 · 변이 16종)

무엇이 문제였나(AGENTS v584 '다음 판 후보'): `renderLightbox` 는 미리보기(thumb)도 Drive ID 도 없는 사진을 크게 볼 때, 이 기기에 원본(핸들·_file)이 있어도 드라이브 전체를 같은 이름으로 찾았다. 같은 이름이 여럿이거나 크기가 달라도 첫 것을 열고, 그 ID 를 f._driveId 에 적고 markDirty 했다. 이름 일부(name contains)로도 찾았다. 그래서 다른 해의 IMG_1001 이 열리고 남의 Drive ID 가 저장됐다.

이제 이렇게 연다.
- **① 이 기기 원본을 먼저 그린다.** f._heicFile → getFileOf(핸들·_file·공유함) 순서다. 드라이브 요청·토큰·쓰기는 없다.
  - 원본을 못 그리면(손상·열 수 없는 형식) 빈 화면 대신 'decode' 까닭을 남기고, 드라이브로 넘어가지 않는다.
  - 안내는 그림이 다 그려진 뒤(onload)에 지운다. onerror 면 까닭을 남긴다.
- **② 원본이 없을 때만, 마지막 수단으로 드라이브에서 이름이 정확히 같은 사진을 찾는다.**
  - 질의는 `name='…'` 만 쓴다(이름 일부 질의는 지웠다).
  - 드라이브의 name= 은 대소문자를 가리지 않으므로, 받은 목록도 `x.name===f.name` 로 다시 대조한다.
  - 딱 하나여야 하고, 사진 크기를 알면(>0) 목록 크기와 받은 원본 크기가 모두 같아야 한다.
  - 같은 이름이 여럿이면 크기 하나가 맞아도 고르지 않는다('ambiguous'). 단 하나의 예외: 사진 크기를 알고, 모든 사본이 그 크기·같은 `md5Checksum` 이면 같은 사진의 사본으로 본다. 정리본이나 `_중복정리_보관`처럼 중복을 지우지 않고 옮겨 둔 경우다. 이때는 하나를 받아 보여 주기만 한다.
  - 그 밖에는 받지도 적지도 않고 안내만 남긴다. `#lbNote[data-lb-note]` 값은 open·search·ambiguous·size·notfound·auth·fail·decode·unverified·local-fail 이다.
- **③ Drive ID 는 '딱 하나·크기 같음·받은 원본 크기 같음'일 때만 적는다.**
  - 크기를 모르는 사진(0)은 보여 주되 'unverified' 조심 글을 남기고 연결하지 않는다. 같은 사진이라는 근거가 없는, v584 의 바로 그 경우다.
  - 사본이 여럿이면 어느 사본에 이을지 몰라 보여 주기만 한다.
  - 다음 경우에도 적지 않는다(v556·v570): 그 사이 다른 곳에서 _driveId 가 정해졌을 때, 기록이 새 객체로 바뀌었을 때(state.files.includes), 다른 기록이 이미 그 ID 를 쓸 때.
  - 원본을 찾은 뒤와 목록을 받은 뒤에 `__stillCurrent()` 를 다시 본다. 그 사이 넘기거나 닫았으면 드라이브 찾기·로그인 창·원본 받기를 하지 않는다.
- **안내 글 자리.** 안내 글은 사진 칸 '아래' 흐름에 둔다(`stage.after`, 상수 `HJ_LB_NOTE_CSS`).
  - 좌우 84px 는 ‹ ›(20+52px) 자리로 비우고, pointer-events:none 을 준다.
  - 예전처럼 사진 칸 안에 절대 위치로 띄우면, 폰 390·360 에서 ‹ › 단추 윗부분이 글자에 막혀 눌리지 않고 파일 이름과 겹친다.
- **그대로인 것:** 미리보기·Drive ID 있는 사진, 동영상, 로컬 HEIC(_file) 변환 길.

검사 방법
- 드라이브 대역은 둘로 나눈다.
  - 페이지에서는 getRoToken 만 바꿔 끼운다.
  - 목록·원본 받기는 앱의 진짜 roList·fetch 가 돌고, www.googleapis.com/drive/v3/files 를 Playwright route 로 가로챈다. 대역의 name= 은 대소문자를 가리지 않고 md5Checksum 을 준다.
  - gates('list:이름'·'media:id')로 응답을 붙잡아 ④ 늦은 응답을 시험한다.
- 기준선 a510e95 는 ① 에서 실패한다. 변이 16종도 각자 실패한다.
  - ①: drive-first, no-decode-note
  - ②: first-hit, size-pick, no-size, no-raw-size, copies-size-only, no-name-filter, note-overlay
  - ③: no-taken, size0-write, copies-write
  - ④: no-still-after-local, no-still-after-list, no-own-driveid-guard, no-includes-guard

**사진 크게 보기에 새 '찾아 잇기' 길을 만들 때**
- 이름만으로 Drive ID 를 적지 마라. 크기·유일성 근거가 있어야 한다.
- 안내 글을 .lb-stage 안에 절대 위치로 띄우지 마라.

**v594 AS 방문일은 일정 날짜를 따라간다 — 🔄 구글 캘린더 맞추기에서도 (AGENTS v580~v587 '통합 검토'·v330 남은 것)**

- 문제: AS 방문 일정의 날짜를 바꾸면 AS 기록의 방문일(visitAt)도 같이 바뀌어야 하는데(v331 '날짜 따라가기'), 그 규칙이 일정 창 저장(saveScheduleEdit) 안에만 있었다. 🔄 구글 캘린더 맞추기의 '날짜 옮김'(hjCalSyncApply — 제미나이가 구글에서 AS 방문을 옮긴 것)은 일정만 옮겨 AS 관리·현장 AS 카드·보증 화면·AS 이력 엑셀의 방문일이 옛 날짜로 남았다.
- 규칙 한 곳 `hjAsVisitFollow(s)` → 바꾼 AS 기록 수(저장·markDirty 는 부르는 쪽). 잇는 기준은 `hjAsForSched` 와 같다 — AS 의 visitSchedId 가 이 일정이거나 이 일정의 asId 가 가리키는 AS. 단 그 AS 의 visitSchedId 가 **지금 있는 다른 일정**이면 그쪽이 방문 일정이라 건드리지 않는다(예전 방문 일정을 옮겨 새 방문일을 덮지 않게). visitSchedId 가 **지워진 일정**을 가리키면(일정 삭제·맞추기 '앱에만' 지우기는 visitSchedId 를 비우지 않는다) 남은 asId 일정이 방문 일정이라 따라간다. AS 방문 일정이 아니면 아무것도 바꾸지 않는다. 날짜가 바뀌었는지는 부르는 쪽이 본다(날짜 그대로인 저장은 어긋난 옛 자료도 그대로 — v331).
- 부르는 곳: 일정 창 저장(이제 asId 만 남은 옛 기록·지워진 방문 일정 기록도 따라감) · 맞추기 날짜 옮김(move·fix 줄 — 안전판·오래된 창·stamp 가드·결과 list 는 그대로, 결과에 `asMoved`, 토스트 'AS 방문일 n건도 맞춤'). 📥 캘린더 파일 가져오기(importICS)의 같은 uid 갱신도 부르지만 **안전장치**다 — 앱이 만든 AS 방문 일정(AS 관리 [📅 방문 일정]·방문일 칸)에는 icsUid·sourceUid 가 없고(uid 는 가져오기·맞추기 '새 일정'만 붙인다) uid 없는 짝은 같은 날짜일 때만이라 지금은 그 길로 AS 방문 날짜가 바뀌지 않는다(나중에 AS 방문 일정에 uid 를 붙이면 그때 살아난다). 반대 방향(AS 방문일 칸 → 일정)은 asManage 가 둘 다 옮기고, 🔁 뒤 일정 같이 옮기기는 AS 방문 일정을 후보에서 빼며(v365), AI 도구에는 있는 일정의 날짜를 바꾸는 것이 없다. **일정 날짜를 바꾸는 새 길을 만들면 hjAsVisitFollow 를 불러라.**
- 남은 것(v567·v581 부터의 한계, 다음 판 후보): ① 맞추기가 21일(HJ_CALSYNC_MOVE) 넘게 떨어진 AS 방문을 날짜 옮김이 아니라 체크된 '🆕 새 일정'으로 넣어, asId 없는 방문 일정이 하나 더 생기고 방문일은 그대로(같은 현장·같은 열쇠의 AS 이어진 일정이면 짝 짓기 또는 새 일정 줄 체크 해제+안내). ② 맞추기 뒤 '🔄 바뀐 일정 알리기'가 AS 방문 줄에도 일반 '공사 일정 변경' 글을 쓰고, 보관 현장(AS 는 흔히 보관 현장)에는 고객 단추가 없다(AS 줄은 hjAsVisitText 로 — v581 '보관 현장 단추 없음' 계약을 바꾸는 일이라 대표 확인). ③ 구글 .ics 를 가져오면 옮겨진 AS 방문이 이어지지 않은 새 일정으로 들어온다(v594 전부터).
- 검사 `tests/asvisitsync-v594.e2e.js` 4/4(① 맞추기 날짜 옮김·보통 일정은 AS 안 건드림·list·안전판 1회·오래된 창/stamp 거부 ② asId 만 남은 기록·지워진 방문 일정 기록 따라감·다른 방문 일정 AS 그대로·맞추기 창 토스트·일정 창 같은 규칙 ③ 가져오기 안전장치(uid 를 손으로 붙인 합성 꼴) ④ 폰 390·핀·오류 0·바깥 쓰기 0). 변이 no-calsync ①·visit-only·no-live-guard·live-true ②·no-ics·ics-always ③ 모두 실패, 기준선 a510e95 ① 실패. 관련 v331-follow·asvisit-v365·asclose-v366·asview-v367·as-record·cascade-v353·ics-import·handoff-v374·schedule-safety·calsync-v567·calmulti-v580·calsyncdone-v581·calapi-v588·calextras-v576·calcmd-v569·field-issue-more·dayinfo-v355·ledger-roundtrip·office-ops-isolation 통과, 정적 *.check.js 전부. 검토(자료 무결성·현장 사용) 뒤 지워진 방문 일정 가드 검사·live-true 변이를 더하고 가져오기를 '안전장치'로 바로잡았다.

**v595 🔄 구글 캘린더 맞추기 — 시각 있는 여러 날 일정의 기간** (`tests/timedspan-v595.e2e.js` 6/6 · 변이 17종)
- 해결한 것: v580·v588 의 '안 한 것'인 시각 있는 여러 날 일정. 제미나이가 '11/16 오전 9시 ~ 11/18 오후 6시'로 넣은 사흘 공정이 앱에서는 하루로 들어가, 둘째·셋째 날이 대시보드·내 업무·달력에서 사라졌다.
- 규칙 `hjCalSyncTimedRange(s,e)`
  - 끝이 한국 날짜로 뒤이고 24시간 이상일 때만 여러 날이다. to 는 끝 날짜이고, 끝이 정확히 0시면 그 전날까지다.
  - 60일을 넘으면 하루짜리다. 시작 시각은 그대로 둔다.
  - 하루 시간 수는 끝 시각이 시작 시각보다 늦을 때만 그 차이다. 아니면 예전 기본값 1이다.
  - 24시간이 안 되는 밤샘(22시~새벽 2시)은 하루다.
  - 이 규칙을 쓰는 곳은 셋이다: 구글 바로 읽기(`hjCalApiEvent`), .ics(`hjCalSyncParseIcs`), 화면 글(`hjCalSyncParseText`).
  - 화면 글은 세 꼴을 읽는다. 머리 꼴 '2026년 11월 16일 오전 9:00~2026년 11월 18일 오후 6:00, …'(`HJ_CALSYNC_TIMED_HEAD_RE`, 끝의 연도·월 생략 가능), 줄 끝 꼴 '오전 9시~오후 6시, …, 시작일~끝일', 그리고 '–'(대시)로 이은 시각(`HJ_CALSYNC_DASH_RE`)이다.
  - to 는 종일 여러 날과 같은 칸이다. 그래서 계획·반영(같은 날 짝, ⏳ 기간 다름, 날짜 옮김의 메모 머리, 반영 뒤 기간 planned 로 보는 이어지는 날)이 그대로 쓴다.
- 앱이 올린 구글 사본 (검토 뒤 고친 것)
  - 운영 캘린더에는 Watchdog(watch-v5/v6)이 매시간 올린 앱 일정 사본이 함께 있다. 여러 날 공정은 날마다 '[현장] 제목 (3일 · ~11/18(수))'·'(2/3일째)'로 올라가고, 공정표 꼬리 ' (N일차 시작)'는 떼고 올라간다.
  - `hjCalSyncTitle` 은 구글·앱 양쪽에서 사본 꼬리(`HJ_CALSYNC_COPY_TAIL_RE`)와 공정표 꼬리를 떼고 열쇠를 만든다. 앱 제목은 그대로 둔다. 예전에는 사본마다 체크된 '새 일정'이 생겼다. 종일·공정표 여러 날 공정은 v595 전부터 그랬다.
  - 사본(`hjCalSyncAppCopy`: 태그 hjKey · 제목 머리 '[현장]' · 설명 끝줄 `HJ_CALSYNC_COPY_NOTE` '현장 앱 일정(자동)')에는 시각 여러 날 규칙을 쓰지 않는다. 24시간짜리 하루 일정의 사본이 이틀로 늘던 것을 막는다.
  - Watchdog 의 사본 제목 꼴이나 설명 끝줄을 바꾸면 앱도 같이 바꿔라. 검사가 Watchdog.gs 를 vm 으로 돌려 대조한다.
  - 사장님이 손으로 '[현장] 제목' 꼴로 넣은 시각 여러 날 일정은 예전처럼 시작일 하루로 읽는다.
  - 남은 한계: 화면 글에는 태그·설명이 없어 현장 없는 24시간 사본은 알아볼 수 없다. 검사 ⑥이 이것을 고정한다.
- v595 전 맞추기가 시작일 하루·1시간으로 넣은 기록 (검토 뒤 고친 것)
  - 대상은 그 구글 일정이 넣은 기록이다(같은 uid, 또는 화면 글 맞추기의 'gcal:날짜|열쇠').
  - 아직 하루짜리이고 1시간이면, 기간 다름·시간 다름·제목 바뀜 줄이 구글의 하루 시간 수를 싣는다(hfix, 줄 글 '· 하루 1시간 → 9시간').
  - 반영 때는 기간이 실제로 늘었고 아직 1시간일 때만 바꾼다. 사람이 고친 시간과 미리보기 뒤에 고친 시간은 그대로 둔다.
- 바뀐 옛 검사(의도):
  - calmulti-v580 ①: '긴 모임' 11/2~11/8, 하루 2시간.
  - calsync-v567 ①: 날짜로 시작하는 여러 날 줄의 시간 수 2.
- 대표 확인 대기: 여러 밤 작업(월 22:00 → 목 06:00)은 지금 규칙대로 목요일까지 4일·하루 1시간이다. 끝 시각이 시작 시각 이하이면 끝을 전날로 보고(0시 규칙을 넓힘) 하루 시간 수를 밤샘 차이로 할지 정해 주세요.
- 실제 구글 화면 글에서 시각 있는 여러 날 일정이 어떤 꼴로 나오는지는 아직 확인하지 못했다.

**v596 📤 팀에 업무 보내기 — 여러 날 공정의 이어지는 날도 지시 후보에** (`tests/packetcont-v596.e2e.js` 4/4 · 변이 10종: no-cont·no-filter-cont·no-window·start-before·joint-slice·crew-first·no-n·bundle-reuse·no-used·no-dup-check)
- 문제(AGENTS v587 '안 한 것'): v432 한 건 보내기(`hjWoCandidates`)는 date>=오늘인 일정만 골랐다. 그래서 어제 시작한 3일짜리 타일은 오늘(2/3일째)·내일(3/3일째)이 후보에 없었다.
- 후보 짜는 법: 시작일 후보는 예전처럼 따로 10개까지 고른다(`slice(0,10)`). 이어지는 날은 **기준일과 다음 작업일(`hjShiftWorkDays(from,1)` — 토요일이면 월요일)만** 따로 더해 한데 정렬한다.
  - 대상은 s.date<=기준일인 공정이다. 오늘 시작한 공정의 내일(2/2일째)도 들어간다.
  - 공정마다 많아야 2줄이다. 기간 전체를 늘어놓으면 두 주짜리 목공 한 건이 10칸을 다 채워 같은 현장의 다른 일정을 밀어냈다. 기본 체크라 '내일 기한' 지시 하나에 열흘치가 실렸다(검토가 재현).
  - 거르기는 `hjSchContDates/hjSchContOn`(일요일·완료 보고) + `hjWoSchOk`(💰·세금 자동)로, v587 hjWoDayOk 와 같다.
  - 제목은 '타일 (2/3일째) (날짜 시각)' 꼴이다. key 는 'sch:<id>:<n>', due·day 는 그날이다.
- 기록: `hjWoRecord` 가 일정 항목을 v587 꼴 `{kind:'sched',ref,day,n,text}`로 남긴다. 준비물·할 일 항목은 예전 꼴 그대로다.
- **번호 규칙(검토 고침)**: v587 `hjWoBuildDay` sentId 는 **일정 하나짜리 지시(`w.items.length===1`)의 번호만** 다시 쓴다. 대상은 v587·v444 기록과, v432 로 일정 하나만 보낸 지시다.
  - v432 는 기본으로 준비물·여러 날·여러 팀원을 한 지시로 묶는다. 그 번호를 하루치로 다시 쓰면 네 가지가 깨졌다.
    - 둘째·셋째 날이 같은 번호로 나가 팀 앱에서 셋째 날이 둘째 날을 덮었다.
    - 같은 날 일정 둘이 한 패킷에 같은 번호로 실려 한 팀 지시가 사라졌다.
    - 묶음 기록의 기한이 날마다 바뀌었다.
    - 하루치 완료 보고가 묶음의 준비물까지 완료로 만들었다(`hjWrApply`).
  - 한 패킷 안에서 같은 번호는 한 번만 쓴다(`used`). `hjWoValidate` 도 한 패킷 안의 같은 번호를 'orders[i].id 중복'으로 막는다.
  - `hjWoRecordMany` 는 기준선 그대로다(찾는 기록이 늘 일정 하나짜리다).
- 담당 기본값: 체크된 일정의 팀원이 한 사람일 때만 그 사람을 넣는다. 여럿이면 비우고 `[data-wo-crew-mixed]` 안내를 띄운다. 예전에는 첫 일정의 팀원을 골라, 전기 지시까지 타일 팀원에게 갔다.
- 개인정보 검사(`hjWoPrivacyIssues`)와 같은 화면 다시 보냄 = 같은 번호(v432)는 그대로다.
- **대표 결정 대기**: v432 로 여러 항목을 묶어 보낸 날을 [📤 내일 일정 팀에 보내기]로 다시 보내면 새 번호가 나간다. 그래서 팀 앱에는 묶음과 하루치 지시가 따로 보인다. 묶음을 하루치로 덮어도 되는지는 팀 앱 규칙을 정해야 하는 일이라 v432 자기 규칙만 남겼다. 일정 하나만 보낸 이어지는 날은 같은 번호로 다시 보낸다.
- 검사 결과: 기준선 a510e95 는 ① 에서 실패한다. 관련 teampacket-v432·wodaymulti-v587(변이 6종 그대로 실패 — no-day-key·date-key 고정 문자열을 유지했다)·team2-v444·ordername-v484·team3-v458·office-ops-isolation 이 통과했다.

**v597 견적서 비고에서 '[금액 수정]' 내부 기록 빼기** (`tests/revmemo-v597.e2e.js` 4/4 · 변이 11종)
- 문제: v583 `hjStmtApply` 가 고친 작업내역서를 다시 반영하면 견적 비고(q.memo)에 '[금액 수정] YYYY-MM-DD · 작업 옛→새원 · 원본 ‘수정본 파일’' 줄을 덧붙이는데(내부 기록), 그 비고가 견적서 PDF(📤 보내기·☁️ 드라이브 저장 — `quotePdfBlob`)·🖨 인쇄(`printQuote`)가 쓰는 `quoteHTML` 과 엑셀(`exportQuoteXlsx`) '비고' 칸에 그대로 찍혀 거래처·고객에게 옛 금액·수정본 파일 이름이 나갔다.
- `hjQuoteMemoOut(memo)` 한 곳 — 밖으로 나가는 견적서(quoteHTML·exportQuoteXlsx)만 쓴다. **저장된 비고는 그대로**(견적 작성 화면 비고 칸·세무사용 증빙 '비고(내부)'·📦 현장 ZIP 은 기록을 본다). 거래명세서·청구서·고객 페이지·카톡 카드·공사 스토리는 원래 비고를 싣지 않는다(확인함). 비고를 밖으로 내보내는 새 문서를 만들면 이 함수를 지나게 하라.
- 빼는 것은 **v583 이 쓰는 꼴뿐**: 기록 하나하나(`HJ_REVMEMO_ENTRY_RE`)를 줄 어디에 있든 먼저 빼고 남은 글은 살린다 — 비고 칸이 한 줄 입력이라 고치면 줄바꿈이 사라져 기록이 앞뒤 글에 붙는다. **줄 머리로 줄째 빼지 마라**(검토 고침: 비고가 기록으로 시작하면 뒤에 적은 '계약금 선입금' 까지 말없이 사라졌다 — 변이 start-drop). 파일 이름 끝은 내역서 확장자(.xlsx·.xls·.xlsm·.csv, 대소문자 무관) 뒤 ’ → 뒤가 빈칸·다음 기록·줄 끝인 ’ → 첫 ’ 순, 어느 것도 다음 '[금액 수정]' 을 넘지 않는다(’ 든 파일 이름 꼬리가 새던 것). 손으로 고쳐 꼴이 깨진 기록(날짜 머리 `HJ_REVMEMO_STAMP_RE` '[금액 수정] YYYY-MM-DD · ' 는 남음)은 그 머리부터 줄 끝까지 뺀다. **날짜 머리 없는 '[금액 수정] …' 은 대표가 고객에게 쓴 글일 수 있어 그대로 찍힌다.** v526 '원본:' 줄 등 다른 줄은 그대로. 기록을 뺀 자리 빈칸은 하나로·앞뒤 trim(변이 no-gap). v583 의 기록 쓰는 줄은 손대지 않았다 — 꼴을 바꾸면 두 정규식도 같이.
- 견적 작성 화면 비고 칸 아래, 빠지는 글이 있을 때만 '‘[금액 수정]’ 기록은 앱 안 기록이라 견적서·엑셀에는 나가지 않아요'(`data-qm-memo-hint`).
- 검사: 진짜 v583 길(hjStmtApply → hjStmtApplySafe)로 만든 기록 — ① HTML·인쇄 iframe·PDF·엑셀 ② 편집 칸·세무사용 증빙·안내 ③ 실제 키보드로 칸을 고친 붙은 기록·앞부분을 지워 기록으로 시작한 비고 뒤 글의 [📄 PDF 출력]·[⬇ 엑셀] + 단위 사례 ④ 폰 390·기록 없는 비고엔 안내 없음. 검사 주의: [📄 PDF 출력]의 인쇄 iframe 은 0.2초 뒤 초점을 가져간다 — 그 뒤 바로 칸에 글을 치는 검사는 옛 `#printFrame` 을 먼저 치워라(치던 글이 잘린다). 기준선 a510e95 는 ① 에서 실패.

**합친 판 통합 검토(세 관점 — 자료·현장 사용·검사, 지적마다 반박 검증) 뒤 고친 것** (`tests/xreview-v597.e2e.js` 3/3 · 변이 dayclose-old·going-off·uid-done · morningboot2-v592 ⑥ 에 변이 fresh-after-photos)
- **v592 '최신' 신호가 서버가 더 최신인 아침엔 사진 목록 뒤에 왔다**: 같은 revision 일 때만 사진 목록 맞추기 전에 알렸고, 다른 기기가 밤에 저장한 아침(자동 반영 — 가장 흔한 경우)에는 relayLoadApply 가 `relayLoadDriveFiles` 까지 기다린 뒤 finally 에서야 알려 12초 상한을 넘기고 🌅·🔔 를 건너뛰었다(설치 앱은 한눈 보기도 이미 건너뜀 → 그 부팅엔 아무것도). 이제 relayLoadApply 가 자료를 적용·저장하면 바로 `relayFreshComplete()`(부팅 밖에서는 아무 일 없음). **사진 목록 맞추기를 기다린 뒤에 알리게 되돌리지 마라.** 상한을 넘긴 부팅(서버 자체가 느림)은 여전히 아무것도 안 띄운다 — 대표 확인 대기 ②.
- **🌙 오늘 마감**: `hjDayCloseData` 의 done 이 hjSchReported 라 v591 이 이어지게 한 진행 중 공정(1일째 '진행' 보고)을 '이미 보고함'으로 셌다 — 📋 내 업무는 '끝나면 완료 보고'인데 오늘 마감은 '모두 보고했어요', 마지막 날 완료 보고를 안 물었다. 이제 여러 날 공정은 `hjSchContEnded`(첫날·가운데 '내일도 계속', 마지막 날 '보고할 일정'), 하루짜리는 예전처럼 보고 글이 있으면 보고함.
- **🔄 맞추기**: 진행 중 공정은 완료 보고처럼 날짜 옮김·기간 다름 후보에서 빠지므로(보고가 붙은 날을 바꾸지 않는다) 구글에서 하루 미루면 체크된 '새 일정'으로 한 번 더 들어가 같은 날 두 번 보였다(v591 전에는 옛 공정이 보고에서 끝나 겹치지 않았다). `hjCalSyncGoing(s)`(보고 있음·진행 중·여러 날) — 같은 열쇠·현장의 진행 중 공정이 앞뒤 21일 안에 있으면 새 일정은 체크 해제 + '진행 중인 ‘제목’(시작~끝)과 같은 작업일 수 있어 체크 해제 · 따로 하는 작업이면 체크'. 같은 uid 를 다른 날로 옮긴 줄도 '완료 보고한' 대신 이 글. 보고 없음·완료 보고·하루짜리 진행 보고는 예전 그대로.
- 반박된 것(이 묶음이 만든 것도 더 나쁘게 한 것도 아님 — 다음 판 후보): ① 서버 Watchdog(watchReported_·watchContOn_·watchContDates_)은 아직 '보고 글 있음 = 끝' — 진행 중 공정의 둘째 날부터 구글 사본·9시 '[일정 알림]'에 안 나온다(v591 전 앱과 같음, Watchdog.gs 주석 '앱 hjSchContDates 와 같은 셈'은 이제 틀림 — 바꾸려면 office-ops-server-isolation 의 승인 SHA 와 대표 수동 배포) ② 고객 쪽 — hjPhaseProgress(고객 페이지·진행 보고 '완료'로 셈)·hjCustSchedRows(고객 일정 안내)·현장 '🗓 이 현장 일정'(v364)·hjMatSchOptions·hjMatPlanRows 는 아직 hjSchReported 라 진행 중 공정을 끝난 것으로(남은 일정 0건). 바꿀 때는 한 규칙(여러 날이면 hjSchContEnded)으로 ③ 맞추기에서 진행 중 공정을 구글이 늘리거나 줄여도(⏳ 기간 다름) 반영 안 함(v580 부터).
- 검사: 합친 판 전체 회귀 492개 중 486(실패 6 = 컨테이너 전용 — 한글 내려받기 이름 5·jsDelivr 차단 1, main 에서도 같음), 고친 뒤 관련 20개(calmulti·calsync·calapi·calsyncdone·calextras·timedspan·asvisitsync·dayclose-v359·todaycount·morningboot 두 파일·crewclash·dcsales·matplan·matdue·adcase·relaysync·stalelock·multiday·wodaymulti·packetcont) 통과. 기준선 a510e95 는 xreview ① 에서 실패.
- **변이 기준 글이 낡아 있었다** — 변이는 CI 에서 돌지 않아 앱 코드가 그 줄을 고치면 'mutation anchor' 로 시작도 못 한 채 아무도 몰랐다. 이 묶음이 깬 다섯(dailyfix-v586 brief-old — v591 get_overview 가 같은 글을 하나 더 씀 · calmulti-v580·calapi-v588 shorter-unchecked — v595 hfix 칸 · calapi-v588 reported-hidden·invite-checked — 위 hjCalSyncGoing)과 예전부터 깨져 있던 둘(bankstmt-v533 no-stmt — v538, stmtunit-v537 check-all — v539)을 지금 코드에 맞추고 일곱 모두 의도한 시나리오에서 실패하는 것을 다시 확인했다.
  새 정적 검사 **`tests/mutation-anchors.check.js`**: 검사 파일의 변이 표(`const MUT = {…}`)를 읽어 기준 글(바꿀 앞 글, 여러 쌍이면 차례로)이 앱 파일 하나(index.html·sw.js·Watchdog.gs·bathroom.js·leak.js·team-*.js 등)에 **정확히 한 번** 있는지 본다(변이는 돌리지 않음, 1초). 표가 위쪽 상수를 쓰면 파일 앞부분만 실행해 표를 얻는다. 이 점검이 떨어지면 기준 글만 맞추고 끝내지 말고 그 변이를 한 번 돌려 의도한 곳에서 실패하는지 보라. 새 변이 표는 이름을 `const MUT = {` 로 — 다른 이름이면 이 점검이 못 본다. 고치기 전 코드에서는 위 일곱을 잡는다.

## 2026-11-12 v590 · 일정 알림 watch-v6 — 다 받은 내역서의 현장 줄 남은 돈 숨김 · '[파수꾼]' → 매일 9시 '[일정 알림]' 내일 일정 요약

대표 답(11/12, 아래 v588~v589 의 확인 대기 ①~③): ① "다 받은 현장 줄의 남은 돈은 숨겨" ② "구글에서 하루로 줄인 여러 날 공정은 지금처럼 '날짜 옮김'"(코드 그대로)
③ Calendar API 사용 설정·데이터 액세스 민감한 범위 calendar.readonly 추가 — **대표가 마침**(앱 로그인 OAuth 프로젝트, 게시 상태 프로덕션·미인증 → 처음 바로 읽기 때 '확인되지 않은 앱' 경고, 고급 → 계속)
④ "[파수꾼] 이름을 '일정 알림'으로. 매일 오전 9시에 다음날 일정을 요약, 다음날 일정이 없으면 안 보냄. hyeonjang #200 watch-v5 와 겹치니 같이 정리" ⑤ 병합 승인(manmool #223 먼저, 그다음 #162).
**'[파수꾼]'이 11/4 뒤로 안 보인 까닭**: 운영 Apps Script 에 #200 watch-v5(병합 안 된 PR, 11/4 '파수꾼을 보내지 말고 실제 일정만')가 반영돼 있었다 — 매시간 도는 `dailyWatch` 가
요약 대신 앱 일정 하나 = 캘린더 일정 하나('[현장명] 제목', 태그 hjKey)로 맞춘다(v567 이 11/10 본 '[현장명] 제목' 겹침도 이것). 오류가 아니라 설계였다. #200 은 이 판에 합치고 닫는다.

**v590 📄 다 받은 내역서의 현장 줄 남은 돈 숨김** (`tests/stmtdone-v590.e2e.js` 3/3 · 변이 show-left·card-all)
- 📄 내역서 보기(`hjStmtDetailView`): 머리가 '✓ 다 받음'(장부 셈 D.left=0)이면 현장 줄 `[data-sd-site-sum]` 에 '남은 돈'을 쓰지 않는다(현장 몫까지 다 받은 줄은 그대로 '✓ 다 받음'). 자료 `hjStmtDetailData().sites[].left` 는 그대로 — 화면만.
- 현장 화면 '📑 이 현장 작업내역서'(`hjProjStmtData`): 남은 돈 = **아직 다 받지 않은 내역서만** 내역서마다 max(0, 이 현장 몫 − 이 현장으로 받은 그 내역서 입금). 합계·받은 돈 글자는 예전 그대로
  (그래서 '합계 − 받은 돈'과 남은 돈이 다를 수 있다 — 다 받은 내역서의 현장 몫 차이·다른 내역서 초과 입금은 남은 돈에 안 섞는다).
- 바뀐 옛 검사(의도): stmtdetail-v582 ③ — 다 받은 뒤 현장 줄 남은 돈 0줄(예전 2줄), 자료의 현장 몫 합 33,000 은 그대로.

**일정 알림 watch-v6** (`apps-script/Watchdog.gs` — 서버 파일만, `tests/watchdog.unit.js` 34/34 · v6 변이 18종)
- #200 watch-v5 를 그대로 가져왔다(앱 일정 → 기본 캘린더 매시간 맞추기: 태그 hjKey/hjSig 일정만 만들고·고치고·지움, 범위 −31~+180일, 넣을 것 0·지울 것 4↑이면 보류, 💰·세금·개인 일정·금액·출입 번호 제외).
  `WATCH_CALSYNC=0` 이면 맞추기만 멈춘다(이미 넣은 태그 일정은 그대로 — 지우려면 따로). 예전 '[파수꾼]' 요약(WATCH_SUMMARY=1)도 선택 사항으로 그대로.
- 새 기본: `watchAlertRun_` — 매시간 트리거가 **8~11시대**(ALERT_HOUR 기본 9, 한 시간 전~세 시간 뒤)에 하루 한 번, 기본 캘린더에 30분짜리 **'[일정 알림] 내일 M/D(요일) 일정 n건'** + 시작 시각 팝업.
  8시대에 돌면 그날 9:00 시작으로 미리 꽂아 9시에 울리고, 9시가 지나 처음 돌면 5분 뒤 시작(지난 시각 일정은 폰이 안 울린다). 보냈는지는 스크립트 속성 `ALERT_SENT`(오늘 날짜) **또는** 오늘 캘린더의 '[일정 알림]' 일정.
  **내일 일정이 없으면 보내지 않는다**(기록도 안 남겨, 창 안에서 다시 돌 때 생겼으면 그때 보낸다). `testWatchNow` = 시각 무관하게 다시 보냄(오늘 알림은 하나만 남김).
- 내일 일정(`watchAlertItems_`) = 앱 작업 일정(시작일 = 내일 + 여러 날 공정 이어지는 날 'N/M일째', `watchWorkOk_` 로 💰·세금·개인 제외, 완료 보고면 이어지는 날 없음)
  \+ 기본 캘린더 내일 일정(제미나이 '@'·개인 일정 등). 캘린더 쪽에서 빼는 것: 태그 hjKey(앱 일정으로 이미 셈) · '[일정 알림]'·'[파수꾼]' · 💰/수금 낱말 · 생일·근무지·부재중·집중 시간·메일 예약(getEventType) · 거절한 초대(getMyStatus 'NO').
  같은 일정(`watchAlertSame_`): '@'·'[현장명]'·공정표 꼬리·'(N/M일째)' 를 뗀 핵심이 같거나 한쪽이 품고, 시각이 같거나 한쪽이 종일, 캘린더 제목의 '[현장명]'이 있으면 앱 현장과 맞을 때만.
  자정을 넘겨 이어지는 오늘 시작 일정은 '(이어서)'. 본문은 제목·시각·현장·담당·장소만(장소가 출입 번호·금액처럼 보이면 뺌) — 메모·설명·고객 이름·전화·금액 없음. 30줄 넘으면 '…외 n건'.
- 채널은 WATCH_CHANNEL 그대로(calendar 기본 · sheet → '일정 알림 현황판' · both · mail → 제목 '[일정 알림] …', 보내는 이름 '만물인테리어 일정 알림'). 알림을 끄려면 `ALERT_OFF=1`.
- **앱 맞물림**: `hjCalSyncSkip`(index.html — 🔄 구글 캘린더 맞추기·v588 바로 읽기)이 '[일정 알림]'도 건너뛴다(안 그러면 알림이 앱 일정으로 들어온다) — 접두를 바꾸면 두 곳 같이(검사가 index.html 을 읽어 대조한다).
  첫 화면 🛡 파수꾼 카드 부제의 '폰 캘린더로도 매일 아침 갑니다'(v5 뒤로 틀린 말)를 '이 카드는 앱에서만 — 폰 캘린더에는 매일 9시 「일정 알림」으로 내일 일정이 갑니다'로.
- 서버 보호: `tests/office-ops-server-isolation.check.js` 의 Watchdog 허용을 watch-v6 정확한 본문 SHA-256 하나(`approvedWatchdogV6Sha256`)로(사용자 요청·승인 11/12). 커밋 전에는 HEAD(v4) 대조에서 떨어진다 — 커밋 뒤 통과.
  변이는 `HJ_WATCHDOG_SRC=<사본>`·`HJ_INDEX_SRC=<사본>` 으로 돌린다(none-sends·no-dedupe·no-window·no-sent-check·cal-only-sent·start-now·no-tagged-skip·no-proj-check·no-money·no-self-skip·no-declined·no-type·
  no-access-loc·no-calsync-off·no-alert-off·no-popup·old-tag·app-skip — 18종 모두 실패 확인).
- 🅱 **운영 반영은 대표 손**: 병합만으로는 Apps Script 가 안 바뀐다. '만물인테리어 중계서버' 편집기 → Watchdog.gs 내용을 **메모장 등 프로젝트 밖에** 복사 보관(같은 프로젝트에 사본 .gs 를 두면 함수 이름이 겹친다)
  → 새 Watchdog.gs 로 바꿔 저장 → 트리거가 이미 매시간(v5)이면 그대로, 아니면 `installDailyWatch` 실행 → 확인하려면 `testWatchNow`(내일 일정이 있으면 5분 뒤 '[일정 알림]'이 꽂힌다). 웹앱(중계) 배포 버전은 그대로.

## 2026-11-12 v588~v589 — 📅 구글 캘린더에서 바로 읽기·구글 우선 맞추기 · 💰 매출 기준 기본값 = 작업내역서

대표 답(11/12, 아래 v580~v587 의 확인 대기 ①~⑤): ① "구글 캘린더와 연동해서 사용할 거야" — 구글이 주인 ② "돈은 메모용이니 매출을 내역서 정리만 하면 돼"
③ v583 소급 매출 — "세금계산서를 한 건으로 하니 신경 안 써도 돼"(그대로) ④ v585 약한 경고 — "안 끼워도 돼"(안 함) ⑤ 구글 캘린더 아이폰 월 보기 사진.
같은 PR(#162)에 얹었다. **핀은 묶음 끝 번호 하나** `hyeonjang-v589-gcalstmt`. 두 갈래를 각자 작업 트리에서 만들고 → 갈래마다 세 관점(자료 무결성·보안/개인정보·현장 사용/검사 구멍)
읽기 전용 검토 → 재현된 것만 고쳤다(캘린더 16건·매출 7건 고침, 1건 대표 확인으로 남김). 새 최상위 저장 키 없음, 구글에 쓰는 요청 없음, 고객 발송 없음.

**v588 📅 구글 캘린더에서 바로 읽기 · 구글 우선** (`tests/calapi-v588.e2e.js` 6/6 · 변이 35종)
- 맞추기 창 맨 위 `#csGoogle` → `getCalToken(interactive)`(getRoToken 꼴, GD_CLIENT_ID + `calendar.readonly`, **토큰은 메모리 `__calTok` 에만** — IDB·localStorage·저장본에 없음, 검사가 훑는다).
  아이폰 팝업 때문에 **클릭 처리 안에서 await 전에** 부른다. `requestAccessToken({prompt:''})` — 처음 한 번만 동의 화면. 읽기 `hjCalApiFetch` 는 **GET 만**: 기본 캘린더 오늘−7일 ~ +60일,
  singleEvents·startTime·250개·nextPageToken 최대 8쪽. `hjCalApiEvent(s)` 가 .ics 파서와 같은 꼴로(uid=iCalUID, 종일 end.date−1·60일 상한, 시각 오프셋 → 한국 시각, 설명 HTML 벗김 300자,
  생일·근무지·부재중·집중·메일 예약·거절한 초대·날짜 없음 건너뜀, 응답 전 초대는 체크 해제·현장 미리 안 고름) → 기존 hjCalSyncPlan → hjCalSyncApply(안전판·오래된 창·stamp 가드 그대로).
- 실패는 창 안 `#csGoogleMsg` 에만, 자료 무변경: 권한 거부·닫음 · **403 Calendar API 꺼짐**(켜는 곳 안내) · 403 권한 부족(토큰 버림) · 403 사용량 제한(`HJ_CALAPI_RATE_RE`, 토큰 유지) ·
  401(토큰 버리고 한 번만 다시) · 오프라인 · 팝업 막힘('한 번 더 눌러 주세요' — 이 창에 없는 [이동 방식 로그인]을 가리키지 마라) · 창을 닫은 뒤 늦은 응답은 버림.
- 직원 모드 `hjCalStaffBlocked()`: 창·바로 읽기·반영 막음, 일정 탭 단추 숨김, 직원 모드를 켜면 `hjCalApiDropToken()`(대표가 읽어 둔 토큰으로 대표 개인 캘린더가 보이던 것).
- 구글 우선: 앱 기간을 **줄이는** '⏳ 기간 다름'도 체크된 채('구글 기간대로 줄여요'). 앱에만 있는 일정(지우기)은 여전히 체크 해제.
- 짝 순서: **같은 구글 일정(uid) 먼저**(같은 날 → 가까운 날, ±21일 제한 없음, 'gcal:'·'nouid:' 합성 uid 는 안 봄) → 같은 날 → 이어지는 날 → 기간 안(inr)·옮김·새 일정.
  uid 짝: 날짜 다르면 move(제목도 다르면 rename 실음), 같은 날 제목만 다르면 새 상태 **`rename`**(✏️, 결과 창에 옛 제목, 고객 안내 글에서 뺌). 그 날 같은 제목 앱 일정이 따로 있으면 uid 짝 안 지음.
  완료 보고한 일정은 안 바꾸고, 그 구글 일정이 다른 날이면 체크 해제 새 줄('완료 보고한 …과 같은 구글 일정').
- **이어지는 날**(제미나이 '@'가 여러 날 작업을 날마다 따로 만든다): 구글 하루짜리가 같은 열쇠의 앱 공정 **'반영 뒤 기간'(planned)** 의 이어지는 날이면 이미 같음 —
  그 공정의 시작이 구글에서 짝을 찾았거나 시작이 읽은 기간보다 앞일 때만, '[현장명]' 이 같을 때만. 공정을 하루 늦춘 구글(16~18 → 17·18·19)은 첫 구글 날로 옮기고, 날마다 있으면 그 끝까지(같은 현장 날만).
  **지금 기간으로 이어지는 날을 보지 마라** — 첫 판이 그렇게 해서 늦춘 공정이 마지막 날로 끌려가고 다음 읽기에서 같은 작업이 겹쳤다(검토 data-F1).
- 구글 여러 날 vs 따로 된 앱 일정: 같은 현장이고 작업일(일요일 빼고)을 **다 덮을 때만** 짝. 끝만 비면 가장 늦게 끝나는 앱 일정을 구글 끝까지 늘리고, 가운데가 비면 늘린 뒤 겹치는 일정을 '앱에만 — 구글 여러 날 일정과 겹쳐요'(체크 해제).
- 반복 일정: 새 회차는 한 줄 '🔁 반복 n회'(체크 해제, 체크하면 회차마다 하나, `icsRecur`), 회차는 날짜 옮김 후보가 아님. importICS 는 icsRecur 기록을 같은 날짜일 때만 갱신(같은 uid 의 RRULE 원본이 첫 회차를 덮지 않게).
- **실제 구글과는 확인하지 못했다**(이 컨테이너는 바깥 요청 차단 — 가짜 GIS·가짜 API JSON). 🅱 대표: 운영 OAuth 클라이언트(GD_CLIENT_ID 의 구글 클라우드 프로젝트)에서 **Google Calendar API 사용 설정** +
  동의 화면에 calendar.readonly 범위. 꺼져 있으면 403 안내만 뜬다. '확인되지 않은 앱' 경고는 고급 → 계속.
- 바뀐 옛 검사(의도): calmulti-v580(짧아지는 기간 다름이 이제 체크·변이 span-shorter → shorter-unchecked, 몰딩 U·도배 W 씨앗은 원래대로 — 시작일이 구글에 없으면 다시 날짜 옮김) · calsync-v567(stats 에 api·cont) ·
  calsyncdone-v581·calextras-v576(변이 기준 글만).

**v589 💰 매출 기준 기본값 = 작업내역서 · 📄 내역서 보기 남은 돈은 장부 셈 하나** (`tests/salesdefault-v589.e2e.js` 9/9 · 변이 20종)
- `hjSalesBasis()` = `hjSalesBasisPref()`('stmt'|'all'|'') — 'stmt' 내역서만, **'all' = 사람이 끈 것**(예전처럼 견적 포함), **'' = 저절로**: 내역서 견적(q.stmt.key)·가상 파일(_stmt)이 하나라도 있으면(`hjStmtDataExists()`) 내역서, 없으면 예전 그대로
  (데모·내역서 없는 옛 검사는 숫자·글자 불변). `hjSalesBasisSet(false)` 는 키를 지우지 않고 **'all' 을 적는다**(지우면 다음에 열 때 저절로 다시 켜진다). 옛 판 기기는 'stmt' 만 보므로 'all' 도 예전과 같게 읽는다
  — 다만 옛 판 기기에서 끄면 키를 지우므로, 모든 기기가 v589 가 되기 전에는 끈 것이 다시 켜질 수 있다.
- `hjStmtDataExists` 는 견적 파일마다 불리므로 한 동기 실행 안에서만 기억(queueMicrotask 로 비움)하고, 그 사이에도 quotes·files **배열이 바뀌거나 길이가 달라지면** 다시 센다(길이만 보지 마라 — 변이 memo-len-only).
- 이 기준을 따라 저절로 바뀌는 곳: 대시보드 매출 칸·월말 결산·부가세 준비·세무 엑셀·마진(v562)·브리핑·내역서 탭. 안내 글: 📑 탭 `[data-stmt-basis-hint]` 는 끈('all') 때만,
  📊 매출 목표 체크는 실제 기준 + 저절로면 `[data-sales-basis-note]`(`hjSalesBasisAutoHtml()` 한 곳, 체크를 바꿀 때마다 다시 그림). 견적을 '매출에 반영'이라 하던 안내(오늘 챙길 일·견적 저장 알림·안 여러 개·안 확정·
  예전 견적 화면 합계 칸·최종본 안내·📑 반영 창 집계 제외 상자)는 `hjEstSumWord()` 로 내역서 기준이면 '견적 합계'.
- 증빙 묶음: '매출(내역서)' 줄은 **세무사용(o.internal)에만** — 고객용·보험용 00_목록·06_수금발행기록.xlsx 에 내부 지표가 나가던 것. `hjEvidenceLedgerRows(p,o)` 는 o 없이 부르면 예전처럼(세무사용).
- 📄 내역서 한 장 보기: 머리 '남음' = 장부 셈 하나. 차이 경고 줄 `[data-sd-gap]` 과 그 셈(siteLeft·orphanPaid·overPaid·gap)을 뺐다 — v580~v587 의 "지워 숨기지 마라"는 대표 답 ②로 풀렸다.
  현장별 받은 돈·남은 돈, '현장 목록에 없음'·'현장 미지정' 칸, `[data-sd-lines-off]` 는 그대로.
- 바뀐 옛 검사(의도): salesbasis-v561·marginstmt-v562·stmtimport-v526·briefslim-v564 는 예전 숫자를 지키려고 시드에 salesBasis:'all' · stmttab-v565(저절로면 안내 줄 없음) · stmtdetail-v582(gap 없음, 변이 site-left-head) · dailyfix-v586 ②(미연결 견적 글).

**대표 확인 대기(이 묶음 — 11/12 대표 답으로 풀림, 위 v590·watch-v6 첫 줄)**: ① 내역서 다 받은 뒤 머리는 '✓ 다 받음'인데 현장 줄에 '남은 돈'이 남는 경우(현장 미지정 입금 등) — 현장 줄의 남은 돈을 계속 보일지(검토 deferred, 셋 다 대표 결정과 부딪힘)
② 시작일에 구글 일정이 없는 여러 날 공정(구글이 하루로만 보이게 옮긴 것)을 '날짜 옮김'으로 보는 지금 동작이 맞는지 ③ Google Calendar API 켜기(위 🅱).
관찰(보고만): 11/12 대표 사진에서 '[파수꾼]' 아침 점검 일정이 11/4 뒤로 없다 — 작업이 있는 날(11/6·7·9…)에도 없어 시간 트리거가 멈췄거나 v4 수동 배포 뒤 오류일 수 있다(Apps Script 실행 기록 확인 필요, 저장소 코드는 안 바꿈).
운영 메모: 11/12 대표가 "11/13 일정 3건 현장 웹에 추가"를 요청 — 이 세션은 기기·중계 접근이 없어 🔄 맞추기 창에 붙여 넣을 화면 글 3줄을 만들어 줬다. **같은 날 같은 제목은 맞추기가 한 줄로 합친다**
(예: 두 현장의 '우수관 1개') — 그런 글을 만들 때는 제목에 동·호수를 넣어라. 시각만 있고 끝이 없으면 1시간으로 들어간다.

## 2026-11-12 v580~v587 운영 묶음 — 🔄 캘린더 여러 날·바뀐 일정 알리기 · 📄 내역서 한 장 보기 · 📑 고친 내역서 다시 반영 · 🔍 확인필요 사진 크게 보기 · 📸 오늘 일정 현장 먼저 · 🤖 오늘 챙길 일·📤 이어지는 날 지시

대표 지시(11/11 "최조본 확인 후 운영 관련 개발 진행", 11/12 "이어서"). v579 위에 같은 PR(#162)로 얹었다. **핀은 묶음 끝 번호 하나** `hyeonjang-v587-wodaymulti`(v580~v586 번호는 검사 파일 이름에 남는다).
여섯 갈래를 각자 작업 트리에서 만들고(구현·새 검사·변이·기준선 실패 확인) → 갈래마다 두 관점(돈·자료 무결성 / 현장 사용·검사 구멍) 검토 → 찾은 46건을 고친 뒤 합쳤다. 합칠 때 충돌은 위임 셀렉터 한 줄뿐
(`…,[data-stmtproof],[data-stmtdetail],#qmBathroom,…,#qmMeasure,[data-unbilled-photo]'` — 순서 고정 검사들 때문에 v582 는 `[data-stmtproof]` 뒤, v584 는 맨 끝). 새 최상위 저장 키 없음, 서버·고객 발송 변경 없음.

**대표 확인 대기(이 묶음 — 11/12 대표 답으로 풀림, 위 v588~v589 첫 줄)**: ① v580 구글이 더 짧은 여러 날이면 '줄임'을 체크 해제로 제안 — 맞는지 ② v582 내역서 '남은 돈'을 장부 셈(합계 − 이 내역서로 받은 돈 전부)과 현장별 셈(현장마다 합계 − 그 현장이 받은 돈) 중 어느 쪽으로 할지 — 정하기 전에는 차이 한 줄 `[data-sd-gap]` 을 지워 숨기지 마라
③ v583 금액 바꾸기는 옛 작성 월 매출·부가세 매출을 소급해 바꾼다 — 결산·신고를 마친 달이면 고친 날의 달로 옮길지 ④ v585 ⏱ 를 안 누르고 오늘 현장이 여럿인 날에도 약한 경고를 띄울지 ⑤ 실제 구글 캘린더 화면 글에 여러 날 종일 일정이 어떤 꼴로 나오는지(실물 미확인).

**v580 🔄 구글 캘린더 맞추기 — 여러 날 일정의 기간 지키기** (`tests/calmulti-v580.e2e.js` 5/5 · 변이 8종 last-date·loose-last·no-inrange·span-reported·span-shorter·no-shift·ignore-to·move-own-ignored)
- 문제: '날짜 옮김'이 s.date 만 바꿔 메모 머리 '시작~끝 (N일)'(HJ_RANGE_MEMO_RE)이 남의 날짜가 되고 hjSchSpan 이 3일 공정을 하루로 봤다(둘째·셋째 날이 대시보드·내 업무·달력·지연 점검에서 사라짐). 화면 글 '종일, …, 시작~끝' 은 끝 날짜를 시작일로 읽었고 '시작~끝, 제목, …' 은 안 읽었다.
- 읽기 `hjCalSyncParseText`: 두 날짜(`HJ_CALSYNC_RANGE_HEAD_RE`·`HJ_CALSYNC_RANGE_TAIL_RE` → `hjCalSyncRangeOf` — 끝 연도·월 생략, 해·달 넘김). 끝은 종일만·그날 포함·60일 상한(.ics 와 같은 결과). 시각 있는 여러 날 줄은 .ics 처럼 하루.
  **줄 끝(꼬리) 꼴**('종일/오전/오후, …, 위치…, 날짜~날짜')에 아는 꼴이 아닌 두 날짜(요일 괄호 '(월)~'·' - '·뒤에 ', 반복' — `HJ_CALSYNC_LOOSE_RANGE_RE`)가 오면 그 줄을 건너뛰고 '날짜를 못 읽은 줄 n개'(plan.stats.unread → `[data-cs-unread]`). 마지막 날짜를 시작일로 되돌리지 마라. 위치 칸 안의 날짜는 범위가 아니다.
  **줄 머리 꼴**('날짜~날짜, 제목, …')은 '~·–' 만 읽고, 요일 괄호·하이픈이 붙은 머리 꼴은 v580 전처럼 `HJ_CALSYNC_LINE_RE` 에 안 걸려 세지도 않고 넘어간다 — 실제 구글 화면 글 꼴을 확인한 뒤(대표 확인 ⑤) 넓힐 일.
- 계획: 구글 기간 [시작, 끝] 안에 같은 열쇠의 앱 일정이 있으면 짝 — 완료 보고면 '이미 같음', 아니면 날짜 옮김. v567~v579 맞추기가 끝 날짜로 넣은 바로 그 기록(icsUid 'gcal:끝|열쇠'·하루짜리·날짜 = 구글 끝)이면 r.fix '예전 맞추기가 끝 날짜로 넣은 일정 바로잡기'(이 단계를 빼면 '새 일정'으로 두 번 들어간다 — 변이 no-inrange).
  '⏳ 기간 다름'(span)은 **구글이 끝 날짜를 줄 때만**, 완료 보고한 일정엔 만들지 않음, 앱 기간을 줄이는 쪽은 체크 해제('앱 기간보다 짧아요 — 맞으면 체크').
- 반영: move 는 머리가 그 일정 것(`hjCalSyncMemoOwn` — 머리 없음 또는 시작 = 일정 날짜)이면 구글 끝으로(`hjCalSyncSpanMemo`), 없으면 v353 `hjShiftRangeMemo`. span 은 머리만 갈아 끼움(`HJ_RANGE_HEAD_RE`). **사람이 고친 머리(시작 ≠ 일정 날짜 — v567~v579 옮김이 남긴 낡은 머리 포함)는 건드리지 않는다**(미리보기 '메모의 기간은 손으로 고친 것이라 그대로 — 날짜만 옮겨요'). `hjCalSyncStamp` 에 메모 머리 기간도.

**v581 맞추기 반영 뒤 '🔄 바뀐 일정 알리기'** (`tests/calsyncdone-v581.e2e.js` 6/6 · 변이 no-done·first-only·any-crew·no-escape·cust-archived·fix-cust)
- `hjCalSyncApply` → `{…, ids, list}`(지운 것 빼고, 바뀌기 전·뒤 `hjCalSyncSnap`, '뒤' 는 모든 줄 반영 뒤에 찍음). 1건 이상이면 `hjCalSyncDone(r)` 창 `#hjCalSyncDone`: 현장별 `[data-csd-group]`·`[data-csd-row=new|time|span|move]`, [📤 바뀐 일정 팀에 공유], 현장마다 `.csdCust` [✉️ 고객 일정 안내](번호 없으면 글 복사). 보관 현장은 '(보관한 현장)' 만·단추 없음, fix 줄은 '🛠 … 앱 기록 바로잡기(고객 안내 글에서 뺌)'. 창은 아무것도 저장하지 않는다, 자동 발송 없음.
- `hjSchShareView({ids,label,back})` 가 여러 일정을 받는다(예전 ids[0] 만). 번호는 **고른 일정이 모두 같은 한 사람 담당일 때만** 미리 채우고, 섞이면 비우고 '👥 팀원별로 보내기'(v360). 출입 번호는 v577 `hjMemoOut`.
- 고객 글은 v353 `hjScheduleChangeText` 재사용(m.fromTime·toTime·fromEnd·toEnd·'(새 일정)' 칸, 없으면 v353 글 그대로).
- 바뀐 옛 검사(의도된 변경): calsync-v567 — plan.stats 에 `unread: 0`, ④ 반영 뒤 결과 창 확인·닫기(단언 꼴, 시간 초과 아님).

**v582 📄 내역서 한 장 보기** (`tests/stmtdetail-v582.e2e.js` 4/4 · 변이 wrong-paid·same-day-merge·no-unassigned·no-dun-fallback·no-entry·no-gap-note·no-lines-off·no-back·proof-noback·wide-head)
- 📑 장부 줄 [📄 보기] `[data-stmtdetail]` → `hjStmtDetailData(src)`(읽기만) → `hjStmtDetailView(src,back)`: 머리 = 장부(`hjStmtLedger`)와 같은 값 + 경과일·원본 파일, 현장별 합계·받은 돈·남은 돈·📷(v568)·줄(날짜순 40줄), 입금 이력은 **stmtPay 묶음별**(같은 날 두 묶음은 두 줄, 묶음 id 없는 옛 기록은 날짜별).
- **현장별 받은 돈은 이 내역서 입금(stmt===src)만**(hjStmtPayPlan 과 같은 셈 — 변이 wrong-paid). 줄에서 빠진 현장(집계 제외·견적 삭제)·현장 미지정 입금은 '현장 목록에 없음'·'현장 미지정' 칸 → 현장별 받은 돈 합 = 머리 받은 돈. '이름 바뀜'은 까닭이 아니다(hjProjectRefWalk 가 payLog 도 옮긴다).
- 머리 '남음'(장부 셈)과 현장별 남은 돈 합이 갈리면(빠진 현장·미지정 입금·더 받은 현장) 머리에 `[data-sd-gap]` '⚠ 현장별 남은 돈을 더하면 …'. 반영 뒤 견적을 고쳐 줄 금액 합과 quoteCalc 가 1원 넘게 다르면 `[data-sd-lines-off]`.
- `hjStmtPayView(src,back)`·`hjStmtProofView(src,back)`(v578) 는 back 이 있으면 '‹ 뒤로'·저장 뒤 back(), `hjStmtDunView(to,back)` 는 '‹ 뒤로'만(보내기 단추는 창을 닫는다). 기존 입구는 인자 하나 그대로. 장부 줄 📄·💰·🧾 단추에 aria-label('거래처 문서 M/D' + 같은 이름이면 파일 이름).
  (증빙 저장 뒤 복귀는 통합 검토에서 더함 — 변이 proof-noback.)
- 공통 `.modal h3`·장부 협력사 미수 줄에 `overflow-wrap:anywhere`(띄어쓰기 없는 긴 거래처 이름이 360px 를 넘었다 — mobile-more-sweep 위반 0 확인). 넘침 검사는 상자뿐 아니라 '상자 안 글자 넘침(scrollWidth > clientWidth)'도 본다.

**v583 📑 고친 작업내역서 다시 반영 — 금액만 바뀐 줄을 두 번 더하지 않기** (`tests/stmtrevise-v583.e2e.js` 5/5 · 변이 20종)
- 문제: 이미 들어간 줄을 [날짜,위치,작업명,금액]으로만 알아봐 금액만 고친 줄이 '새 줄'로 더해졌다(220,000 → 330,000 이면 매출 600,000 — 맞는 값 380,000). v579 초안 엑셀을 채워 반영한 뒤 고쳐 다시 넣는 흐름.
- `hjStmtClassify(lines)`(읽기만): 이미 들어간 줄 / 금액만 다른 줄(`hjStmtLineKey` = 날짜·hjStmtKey(위치)·hjStmtKey(작업명), 옛 줄 하나는 한 번만 짝) / 새 줄. 반영(`hjStmtApply` → `hjStmtRevisePlan`)과 미리보기(`hjStmtRevisions`)가 같은 나누기.
  줄마다 `[data-stmt-rev]` [새 금액으로 바꾸기|따로 더하기|넣지 않기]. 기본값은 **`hjStmtRevBlock(e,l,src,ctx)` 한 곳** — 손으로 고친 견적·집계 제외·지운 현장·보관 현장·그 줄 묶음에서 고른 현장과 다름·다른(또는 모르는) 거래처·날짜 없는 줄인데 다른 파일이면 기본값 없음(사람이 고르기 전엔 반영 안 함).
- 바꾸기는 `hjStmtApplySafe(plan)`(막힐 것 먼저 확인 → `hjSnapshot('작업내역서 금액 수정 전',true,true)` → `hjStmtApply(plan,{snapped:true})`). snapped 없이 바꾸기를 부르면 거부. `hjStmtApply` 는 동기 그대로(v526 검사가 바로 부른다).
  막는 것(그러면 아무것도 안 바뀜): 손으로 고친 견적(`hjStmtQuoteEdited` — 품목 이름·수량·순서·품목별 단가 대조, 허용 줄 수×2+2원) · **그 내역서·그 현장 입금(payLog.stmt===src && project===p)이 그 현장의 새 합계보다 큼**, 그다음 내역서 전체 · 견적 작성 화면에 열려 있음 · 미리보기 뒤 옛 줄이 바뀜(`cur.revAmt` 에 그릴 때 본 옛 금액 — 누르는 순간 state 를 다시 읽지 마라) · 같은 옛 줄 두 번.
- 바꾸면 `stmt.lines[i].amt`·`hjStmtReprice`·`syncQuoteToProject`, 견적 비고에 '[금액 수정] 날짜 · 작업 옛→새원 · 원본 ‘파일’', **`stmt.revFiles`**(이 견적의 금액을 바꾼 파일, 마지막이 가장 최근, 20개까지)에 그 파일 — hjStmtFiles 가 stmt.src·stmt.file·revFiles 를 다 봐서 바꾸기만 한 수정본도 '반영함'. 확인 창 요약 '⚠ 옛 작성일(YYYY-MM) 매출이 바뀝니다'.
  **`stmt.file` 은 처음 만든 원본 파일 그대로 둔다**(통합 검토 — 한 칸에 마지막 수정본을 덮어쓰면 앞선 수정본이 '아직 안 넣음'으로 되살아나고, 📄 내역서 보기의 '원본 파일'도 수정본 이름이 됐다). 이 견적에 이미 넣었던 파일(원본·revFiles)인데 그 뒤 다른 파일로 또 바꿨으면 `hjStmtRevBlock` 이 기본값을 비운다('이미 넣었던 옛 파일이라 골라 주세요' — 새 금액이 옛 금액으로 돌아가지 않게). 처음 보는 다음 수정본은 막지 않는다. 변이 rev-overwrite·no-oldfile. 새 파일에 없는 옛 줄은 `[data-stmt-missing]` 알림만(지우지 않음). 확인 창 [반영]은 async — 진행 중 `__modalCloseLocked`·단추 잠금.
- 안 한 것: 같은 반영에서 그 내역서에 새 줄이 함께 붙어 합계가 다시 늘어나는 경우의 입금 셈(조심 쪽으로 막힘 — 두 번 나눠 반영), 이미 두 번 잡힌 옛 자료 정리, 작업명이 바뀐 줄.

**v584 🔍 확인필요 사진을 창 안에서 크게 보기 · '내역서에 아직 없는 작업' 줄 사진** (`tests/photoview-v584.e2e.js` 6/6 · 변이 10종)
- 🧹 AI 자동 정리(`[data-org-photo]`)·🧭 추측 배정(`[data-psr-photo]`) 미리보기를 `hjThumbStrip` 단추로(체크 label 밖, 44px), openModal 뒤 `hjThumbBind` → `hjThumbOpen(id, 그 묶음 ids)` → 창 위에 겹쳐 `openLightbox`(닫으면 창·체크·고른 현장 그대로, 초점은 그 썸네일). 내역서 줄(v566)에 `[data-unbilled-thumbs]` 3장 `[data-unbilled-photo]` + '+n'(#view 위임 셀렉터 **끝**). `hjUnbilledPlan` run.ids 는 날짜마다 `HJ_UNBILLED_DAY_IDS`(4)장, 복사 글·v579 초안엔 넣지 않는다.
- **크게 보기로 넘기는 것은 '지금 보여 줄 수 있는 사진'뿐**(`hjThumbCanShow` = thumb·_driveId·동영상). `renderLightbox` 는 미리보기도 서버 사본도 없는 사진을 드라이브 전체에서 **같은 이름**으로 찾아 첫 것을 열고 `_driveId` 를 적고 markDirty 한다(엉뚱한 해의 IMG_1001 이 열리고 남의 Drive ID 가 저장된다 — 이번 검토가 재현). 그 함수는 손대지 않았다(다음 판 후보: 기기 원본 먼저, 크기가 정확히 하나로 맞을 때만 Drive ID).
  원본만 있는 사진(`hjThumbLocal` — PC 스캔 직후 thumb:null·handle·_file·_heicFile)은 `hjThumbMake` 로 미리보기를 먼저 만든다(화면 메모리만, 누른 사진 + 묶음 앞 `HJ_THUMB_PREP_MAX` 24장, `queueHeicPreview` 셋째 인자 done 은 선택). 둘 다 아니면 `[data-thumb-none]` '미리보기 없음' 칸. **사진 확인 창에 새 썸네일 입구를 만들면 이 세 함수를 써라 — `openLightbox(id, 아무 ids)` 를 직접 부르지 마라**(빈 ids 면 전체 사진으로 떨어진다).
- 창(#modalRoot)은 observeHeicLazy(#view 만 봄)가 못 보니 `hjThumbPrep` 이 보이는 썸네일부터. 창을 연 뒤 id 가 바뀐 사진은 넘겨 볼 목록에서 빼고, 누른 사진이 없으면 토스트.
- 검사 시드 주의: thumb 있는 사진만 심으면 위 길을 안 지난다 — PC 스캔 모양과 폰의 PC 전용 모양을 같이 심어라. 폰(≤480px) 썸네일 44px, 글 칸(flex 1 1 150px) 줄바꿈 — 글 칸 ≥150px 를 잰다(현장 고르기 칸 폭은 글자 폭이라 재지 않는다).

**v585 📸 촬영·현장 고르기에 '📅 오늘 일정 현장' 먼저 + 사진 추가 확인 창 경고** (`tests/todaysite-v585.e2e.js` 6/6 · 변이 11종)
- `hjTodaySiteNames(ymd)` = ⏱ 작업 중 현장(`hjTodayWorkNames` — 그날 시작·out 없음, **팀 보고로 만든 기록(w.teamReport)은 세지 않음**) 먼저 + 그날 일정 현장(v571 `hjPlaceSchedNames`). **state.workLogs 는 읽기만** — `workData()` 는 빈 배열을 state 에 붙이므로 쓰지 마라(변이 workdata).
- 현장 고르기(`openProjectSheet`)·촬영(`openCameraProjectSheet`) 목록 위 `hjTodaySiteStripHtml` 줄(`data-ps-today`·`data-camera-today`, `HJ_TODAY_SITE_SHOW` 6곳, 넘치면 `[data-today-more]`), 검색 중엔 숨김. **기존 `[data-psel]`·`.ps-row`·`[data-camera-project]` 목록·순서는 그대로**(project-scan-order·mobile-field-flow·field-search-recovery 가 고정) — 오늘 줄 단추에 그 속성을 붙이지 마라.
- 사진 추가 확인 창 `#photoIntakeToday [data-intake-today]` 칩(칸 값만, '현장 검색'으로 줄어 있으면 비우고 change, 오류 글 지움) + `hjIntakeTodayWarn(source,picked,todayAll,todayWork)` → ''·'out'(오늘 일정 현장 밖)·'work'(오늘 현장이지만 ⏱ 작업 중 현장이 따로 있음). 촬영·공유만, **막지 않는다**. 판정·경고 글은 **자르지 않은 전체 목록**으로(칩만 6곳). `openCamera` 의 '골라져 있으면 바로 카메라'는 그대로.
- 큰 글씨: 칩 이름은 전역 `body.a11y-bigN button` 이 키우고, px 고정 머리글·작은 글·경고는 1·2단계 크기를 따로(.ps-meta 방식).

**v586 🤖 오늘 챙길 일 바로잡기** (`tests/dailyfix-v586.e2e.js` 4/4 · 변이 10종)
- '🗓 오늘 일정 n건'은 `hjTodaySchRows(오늘)` = 오늘 시작 + `hjSchContinuing`(3일 공정 둘째·셋째 날이 빠졌다), 한 줄 글 `hjTodaySchLine`('(2/3일째)'). 한눈 보기·AI daily_check·**하단 캘린더 배지**가 같은 수.
  '그날 일정' 화면용 `hjDaySchView(day,filter)` = 그날 시작 + 이어지는 날 복사본(제목 '(2/3일째)', date 그날, `_cont`, id 원본 그대로 — 원본은 안 바꿈): ☀️ 오늘의 브리핑(hjDailyBrief 오늘·내일·칩·복사 글)·🌅 aiBriefData·📊 bizDashData.todaySched·날씨 주의 모음.
  아직 date===오늘만 세는 곳(다음 판 후보): get_overview·hjNotifyItems·todayScheduleBrief·aiActiveBriefData·ttsBriefText·aiPlannerScan·aiOpsDailyBrief·routeToday(🗺 오늘 동선)·aiOpsBrain(hjAlertTodayHtml 은 시작 시각 알림이라 그대로).
- 견적 작성 탭으로 데려가는 줄('🧾 현장 미연결 견적' → `hjQuoteUnlinkedOpen`, v536 '30일 넘은 협력사 미수' → `hjStmtDunOpen`)은 `hjQuoteListGo(find, 없을 때 알림, 무엇을)` 한 길: **저장 안 한 작성 중 견적(quoteEditDirty)은 버리지 않고** 탭만 바꿔 알림, 직원 모드로 탭이 안 열리면 거기서 끝, 찾은 요소로 스크롤·테두리 2초·초점(tabindex -1). 새 줄도 editingQuote 를 그냥 비우지 말고 이 길로.
- 🌅 오늘의 브리핑 창(hjMorningBrief — 단추로 열 때)·AI morning_brief 는 v564 뒤로 없어진 d.시공중현장을 읽어 TypeError 로 죽어 있었다 → `hjMorningData().doing`. aiBriefData 에서 칸을 빼면 그 칸을 읽는 곳도 찾아 고쳐라.
  **아침 자동 창은 이것과 별개로 콜드 스타트에서 원래 안 뜬다**(오래된 결함) — 부팅 줄의 `hjMorningMaybe()` 가 기기 자료 복원(`__hjRestoreDone`)보다 먼저 돌아 `hjMorningShouldShow` 가 빈 state 로 false. 뜨게 하려면 복원 뒤로 옮기고, 1.2초 뒤 🤖 오늘의 브리핑(aiActiveBriefMaybe)이 같은 모달을 덮는 순서도 같이 정해야 한다(다음 판 후보).

**v587 📤 내일 일정 팀에 보내기 — 이어지는 날도 지시에** (`tests/wodaymulti-v587.e2e.js` 5/5 · 변이 start-only·no-filter-cont·no-day-key·date-key·no-due-update·trim-drop)
- `hjWoDaySchedules(day)` = 그날 시작 + `hjSchContinuing(day,hjWoDayOk)`(일요일·완료 보고 제외, 💰·세금·현장 없음·지운 현장('(삭제됨) …') 제외). 이어지는 날 지시 제목 '(2/3일째)', due 그날, items `{kind:'sched',ref,day,n,text}`.
- **같은 지시인지는 달력 날짜가 아니라 '몇째 날'(items[].n — 시작일 1, 이어지는 날 hjSchContOn().day)로 본다**: 같은 날 다시 보내면 같은 번호, 다음 날은 새 번호, 보낸 뒤 일정을 옮겨도 같은 번호(v444 그대로 — 다시 보낼 때 due·date·items.day 도 새 날짜로). n 없는 옛 기록은 1. day===그날 대조로 되돌리지 마라(일정을 옮기면 팀 앱에 지시가 둘 — 변이 date-key).
- 지시 기록 50개 상한은 `hjWoTrim(target,list)` 한 곳(hjWoRecordMany·hjWoRecord·hjWorkOrderLog): 밀려나는 지시의 팀 보고(wo.reports)는 p.teamReports 로 옮기고 order 에 지시 번호 — 팀 공수 정산·완료보고서 줄·hjWrApplied 가 그대로 읽는다. 지시 기록을 자르는 새 코드는 splice/slice 대신 이것을.

**통합 검토(합친 판, 읽기만 하는 세 관점 + 반박) 뒤 고친 것**: 위 v582 증빙 복귀·v583 revFiles 와 함께 —
- **오래된 창 가드 다섯 곳이 실제로는 꺼져 있었다**(v566 hjUnbilledSkip/Unskip · v567 hjCalSyncApply · v578 hjStmtProofSave 두 곳): `let __tabStale` 은 클래식 스크립트 최상위 let 이라 **window 속성이 아니다** — `window.__tabStale` 는 늘 undefined.
  앱 다른 곳과 같은 꼴 `(typeof __tabStale!=='undefined'&&__tabStale)` 로 바꿨고, hjCalSyncApply 는 안전판을 기다린 뒤에도 한 번 더 본다(오래된 창에서 바꾸면 저장은 막히는데 '바뀐 일정 알리기'가 저장 안 된 날짜를 알리게 된다).
  검사들도 `window.__tabStale = true` 로 앱과 다른 변수를 켜고 있어 통과했다 → page.evaluate 안에서 `__tabStale = true`(렉시컬). **새 코드·검사에 `window.__tabStale` 를 쓰지 마라.** 가드를 window 꼴로 되돌린 사본에서 unbilled-v566·stmtproof-v578·calsync-v567 이 실패하는 것을 확인.
- 반박자들이 '갈래 안·기존 결함'으로 범위 밖이라 본 것(다음 판 후보): v587 날마다 지시는 일정 기간을 줄이거나 지워도 팀 앱에서 취소되지 않음(규격에 취소 없음) · v583 '[금액 수정]' 줄이 견적 비고라 견적서 PDF·엑셀 '비고'에 찍힘(v526 원본 줄과 같은 칸) · 맞추기 '날짜 옮김'이 AS 방문 일정의 asLog.visitAt 을 안 옮김(v567 부터) · 아침 자동 창(위).

검사: 새 검사 8개 + 갈래마다 관련 검사(합쳐 100개 넘게 — 캘린더·일정 공유·내역서·사진 배정·폰 화면·팀 지시·브리핑) 통과, 정적 `*.check.js` 전부. 기준선 7bc7623 은 새 검사 8개 모두 ① 에서 실패.
전체 run-all(합친 판, 이 컨테이너 · 동시 3 · 17분): 481개 중 475 통과 — 실패 6개는 main 에서도 같은 컨테이너 전용(한글 다운로드 파일 이름 5 · jsDelivr 차단 1). 통합 검토 고침 뒤 결과는 PR #162 본문.
안 한 것: 시각 있는 여러 날 일정의 기간, renderLightbox 같은 이름 찾기 고침, 위 '아직 date===오늘' 9곳, v432 한 건 보내기 후보에 이어지는 날.

## 2026-11-11 v577~v579 — 🔒 팀에게 나가는 메모의 출입 번호 · 🧾 내역서 입금 증빙 한 번에 · 📝 다음 작업내역서 초안(엑셀)

대표 지시(11/11 "개발 진행"·"이어서 진행"). v572~v576 위에 같은 PR(#162)로 얹었다. **핀은 묶음 끝 번호 하나** `hyeonjang-v579-stmtdraft`(v577·v578 번호는 검사 파일 이름에 남는다).
셋 다 결정 없이 할 수 있는 빈칸(AGENTS 의 '안 한 것'·'후속 후보')이고, 새 저장 키·서버·고객 발송 변경이 없다.

**v577 🔒 팀에게 나가는 일정 메모에서 출입 번호 빼기** (`tests/memoscrub-v577.e2e.js` 5/5 · 변이 no-scrub)
- v552 는 '작업자 캘린더로 보내기'만 걸렀다. 이제 📤 일정 공유 글·.ics·팀원별 글(v356·v360), 🔔 작업자 문안(`notifyDrafts`, 한 건·전체 묶음), 🔨 다음 공정 안내의 '전달 사항'(`hjHandoffText`)도 같은 규칙.
- 규칙은 `hjMemoOut(t)` 한 곳 → `{text,cut}`: 줄·' / '·' · ' 토막 중 `hjLooksLikeAccessCode` 인 것을 빼고 ' · ' 로 잇고, 첫 토막의 공정표 기간을 뗀다. `hjSchShareMemo`·`hjSchCalSendItems` 가 이것을 쓴다.
  공유 창 `[data-sh-cut]`·알림 카드 `[data-sn-cut]` 에 '🔒 … n곳은 뺐어요'.
- **일정 메모 자체·대표 화면·내 폰 캘린더(🔔 알림 .ics `hjAlertIcsItems`)·구글 캘린더 추가 링크는 그대로** — 대표 본인 것이라 거르지 않는다(대표 결정 11/11 "그대로 둬", 검사 ⑤가 고정).

**v578 🧾 내역서 입금 증빙 한 번에** (`tests/stmtproof-v578.e2e.js` 4/4 · 변이 no-recheck)
- 협력사는 내역서 한 장에 세금계산서 한 장인데 입금은 현장마다 나눠 적혀(v527) 증빙도 줄마다 눌렀다(AGENTS v533 '안 한 것'). 📑 장부 줄 `[data-stmtproof]` '🧾 증빙 n건 아직' → `hjStmtProofView(src)`.
- 대상 `hjStmtProofTargets(src)` = 그 내역서 입금 중 증빙 없음 · 견적 받은 돈과 이어진 기록(v543 `paid.payLogId`) 제외. 뜻은 `hjProofSet` 과 같게 `hjStmtProofInput` → `hjTaxIssueNormalize`·`hjTaxIssueApply`.
- 저장 `hjStmtProofSave` 는 **한 번의 `durableLocalMutation`(안전판 1개)** — 줄마다 `hjTaxIssueSave` 를 부르면 안전판이 줄 수만큼 생겨 12칸을 밀어낸다. 연 뒤 입금 기록이 바뀌면(목록·stamp) 아무것도 적지 않는다. 데모는 화면에서만.
- 위임 셀렉터의 `[data-stmtproof]` 는 `[data-stmtunit]` **뒤**에 둔다 — stmtpay-v527·bankstmt-v533·stmtdun-v535 가 `#qmStmt,[data-stmtpay],[data-stmtfile],[data-stmtbank],[data-stmtdun]` 순서를 정규식으로 고정한다.

**v579 📝 다음 작업내역서 초안(엑셀)** (`tests/stmtdraft-v579.e2e.js` 4/4 · 변이 amount-filled)
- v566 '내역서에 아직 없는 작업' 칸 `[data-unbilled-draft]` → `hjStmtDraftView()` → `hjStmtDraftDownload(rows,to,date)`. 격자는 `hjStmtDraftGrid` — **[📑 작업내역서 반영](`hjStmtParse`)이 읽는 꼴 그대로**:
  위에 '받는 분'·'작성일'·안내 한 줄, 머리글 '작업 날짜 | 위치 | 작업명 | 작업비용', 끝에 합계(D 칸 SUM 수식). 머리글 아래에 글을 넣지 마라(금액 없는 줄은 위 줄 작업명에 붙는다).
- 작업비용은 비운다(금액은 사람이). 위치 = 그 현장의 지난 내역서 줄 위치(`hjStmtDraftLoc`), 없으면 현장 이름. 작업명 = 일정 제목(없으면 사진 작업명), 여러 날이면 '(11/5~11/6)'.
- 파일 이름 `작업내역서초안_YYYYMMDD_거래처.xlsx`(`hjStmtDraftName` — 반영 때 이름에서도 거래처를 읽는다). 받는 분 기본값은 가장 최근 내역서 거래처(`hjStmtDraftPartners`). 읽기만, 고객 이름·전화 없음.
- 검사 ②가 '금액을 채운 격자 → hjStmtParse → 같은 줄·거래처·작성일·합계', '안 채우면 매출 줄 0' 을 고정한다. 엑셀 라이브러리는 검사에서 가짜다.
  실제 SheetJS(npm xlsx@0.18.5 = `_CDN.xlsx` 바이트)로 앱에서 한 번 만들어 확인(11/11): 시트 '작업내역서', 열 너비, D 합계 칸 `SUM(D6:D8)` 수식, 금액을 채운 파일을 `hjStmtReadFile` 로 읽으면 줄·거래처·작성일·합계(990,000) 일치.
  그때 찾은 것: 빈칸 '' 을 그대로 넣으면 '빈 글자' 칸(t="str")이 된다 → aoa_to_sheet 전에 '' 를 null 로 바꿔 진짜 빈 칸으로 쓴다.
- 알아둘 것: 초안 파일을 만물 폴더에 두면 `hjStmtFiles` 가 '아직 안 넣음'으로 보인다(이름에 '작업내역서'). 채운 뒤 [📑 반영]하면 되고, 안 채운 채 반영하면 0건이다.

검사: 새 검사 3개 + 주변(schshare-v356·crew-v357·percrew-v360·calsend-v552·handoff-v374·multiday-v354·mwmat-v370·mobilealert-v443·stmtpay-v527·bankstmt-v533·bankmulti-v538·stmtdun-v535·stmtunit-v537·payproof-v348·vatproof-v349·taxmerge-v543·stmttab-v565·stmtphoto-v568·unbilled-v566·stmtimport-v526·healthline-v524) 통과, 정적 `*.check.js` 전부. 기준선 3305d36 은 세 검사 모두 ① 에서 실패. 전체 결과는 PR #162 본문.

## 2026-11-11 v572~v576 한 묶음 — 📑 계약·확인 양식 9종 · 사진 뒷정리 3건 · 외부 스크립트 무결성·설치 QR 확인 · 리뷰 링크 기본값 · 캘린더 맞추기 덧붙임

대표 지시(11/9 "문서 양식도 넣어주고 위내용 개발 진행" — 11/8 운영 분석 보고의 권장 순서, 11/10 "최종본을 확인하여 개발 진행"). 클라우드 세션이 갈래 다섯을
v564 기준 작업 트리에서 만들고 main(v569, PC 쪽 v565~v569 병합 뒤) 위로 옮겼다. 갈래 번호는 검사 파일 이름에 남는다(핀은 아래 v577~v579 끝의 하나).
**번호 다시 매김(11/11 저녁)**: PC 쪽이 v570(relayscan)·v571(placejudge)을 먼저 병합해 이 묶음의 옛 번호 v570~v577 이 겹쳤다 → main 을 합치고 v572~v579 로 한 칸씩 밀었다(옛 v570 = 새 v572 … 옛 v577 = 새 v579). 검사 파일 이름·`HJ_Vnnn_*` 변이 변수·주석도 같이. 대표에게 보고한 'v575~v577' 은 지금 v577~v579 다.
이 세션이 같은 날 먼저 만든 'v565 캘린더 가져오기 보강'(importICS 쪽)은 main 의 v567·v569 와 겹쳐 접었다(옛 PR #162 내용 v328~v333 은 `archive/pr162-v333` 브랜치).

**v572 📑 계약·확인 양식 9종** (`tests/forms-v572.e2e.js` 5/5 · 변이 9종)
- 📎 서류 만들기 '보관' 앞 묶음 「📑 계약·확인 양식(9종)」(`data-act="form9:<key>"`) → `hjForm9View` 입력 → 기존 `hjDocDeliverView`(PDF·워드·HTML). 01 공사도급계약서 CT · 02 마감재 선택 확인서 FS ·
  03 추가·변경 합의서 CO · 04 사진 활용 동의서 PC · 05 외주 발주·확인서 SW · 06 일용근로계약서 DL · 07 노임 지급 확인서 WP · 08 AS 처리 확인서 AF · 09 해제 합의서 CX.
- 문구의 정본은 `docs/문서양식/`(대표가 준 docx·pdf — Pages 허용목록 밖). 앱 템플릿(`HJ_FORM9_HTML`)의 조항·안내문을 고치려면 원본과 같이 — 검사 ① PHRASES 가 글자를 고정한다.
- `hjForm9Model`·`hjForm9View` 는 읽기 전용. 발행 기록은 실제로 가져갈 때만 `hjDoc433IssueQuiet`(p.docs, 접두는 `HJ_FORM9` 한 곳 + `HJ_DOC433_NO_RE`).
- **06·07 주민등록번호·입금 계좌·소득세·지방소득세·실지급액, 09 받을 계좌는 모델에 칸 자체가 없다 — 입력칸을 만들지 마라.** 모르는 값은 빈칸, □ 는 근거가 있을 때만 ☑(자료 없는 현장은 ☑ 0개).
- 인쇄 쪽수는 원본과 같다(계약서 2쪽·나머지 1쪽) — 조항 묶음을 통째로 keep 하면 3쪽이 된다.
- 대표 확인 대기: 서명일 기본값이 오늘(비우면 손글씨) · 01 계약금액 출처(전자계약 서명 기록 → 청구 공사대금) · 02 견적 품목 미리 적기 기본 켜짐 · 워드에서 □·표가 실제로 어떻게 보이는지(Chromium 만 확인).

**v573 사진 뒷정리 3건** (`tests/photosync-v573.e2e.js` 4/4 · 변이 5종)
- 폰 머리 `#hjSyncAt` '☁ 서버 자료 HH:MM 받음'(오늘이 아니면 M/D HH:MM) — `__relay.syncAt` 을 **읽기만**. 경고 상태(offline·netfail·conflict·auth·qfail·stale)·`__tabStale`·중계 미설정이면 숨긴다
  (안심시키는 줄이 실패를 가리면 안 된다). PC 머리에는 안 그린다. `relaySetStatus` 에서 `typeof relaySyncAtRender==='function'` 로 부른다(함수만 떼어 도는 단위 검사).
- **Drive 에서 새 사진 기록을 만드는 길은 모두 정리 표시의 Drive ID 를 대조한다** — 중계 `relayLoadDriveFiles`(v560)·OAuth `__gdIngestOne`(v573). 이미 있는 기록에 잇는 길·되살린 표시(r>t)는 막지 않는다.
  `__gdTombDrive()` 는 `state.photoTombs` 배열 신원+길이로 기억한다 — **photoTombs 를 제자리에서 push/splice 하지 말고 새 배열로 대입**하라.
- 📤 PC 사진 올리기: 같은 원본('같은 경로+크기+수정 시각' 또는 같은 handle 객체)의 두 기록은 한 번만 올리고 Drive ID 를 둘 다에. 이름·크기·바이트가 같아 보여도 경로가 다르면 둘 다 올린다. 진행 글 '· 같은 원본 연결 n'.

**v574 외부 스크립트 무결성 · pdf.js eval 끔 · 설치 QR 확인** (`tests/sri.check.js` 정적 · `sri-loader-v574` · `contract-qr-link-v574` · 변이 30종)
- 외부 라이브러리 주소·sha384 는 `_CDN` 표 **한 곳**. jsDelivr `/npm/<패키지>@<x.y.z>/<경로>` 꼴 13항목, 줄마다 `// 패키지@버전 경로, N바이트`. cdnjs·버전 없는 주소 금지(exifr 는 7.1.3 고정).
  로더는 `loadExtLib(_CDN.키, check)`·`_cdnScriptEl(_CDN.키)`. 실패는 재시도 없이 `CDN_SRI_FAIL_MSG` 토스트. head 의 exif-js·leaflet css 도 같은 주소·integrity + `crossorigin="anonymous"`.
- **해시는 `npm pack` tarball 의 파일에서 계산했다. jsDelivr 가 그 바이트를 그대로 주는지는 개발 컨테이너에서 확인할 수 없다(바깥 주소 차단)** — PR 검사(`verify-release.yml`)의
  `node tests/tools/sri-live.mjs --strict` 단계가 병합 전 확인이다. 해시가 다르면 그 라이브러리(엑셀·PDF·지도·OCR·HEIC·EXIF)는 폰에서 아예 실행되지 않는다. 버전을 올리면 해시·바이트를 다시 계산하고 그 단계를 통과시켜라.
- 네트워크가 필요한 검사는 `tests/` 바로 아래 `*.check.js` 로 두지 마라(run-all 이 전부 돌린다) — `tests/tools/`.
- CDN 주소를 가로채는 검사는 가짜 바이트가 막힌다 — 진짜 바이트를 주거나 `_CDN[k].sri` 를 그 바이트 해시로 바꾸고 응답에 `access-control-allow-origin: *`. `tests/fixtures/vendor/exif-js-2.3.0.js` 는 npm 바이트 그대로(주석도 붙이지 마라).
- `pdfjsLib.getDocument` 는 전부 `isEvalSupported:false`, worker 주소는 `_CDN.pdfworker.src`(Worker 는 integrity 를 못 받는다 — 해시는 sri-live 가 대조).
- `#hjcontract=` 설치 QR 링크: 다른 계약 서버가 이미 저장돼 있으면 거부(설정에서 직접), 아니면 배포 ID 뒤 4자리를 입력해야 저장. 바뀐 때는 IDB `contract_changed {at,via}`(직렬화 밖) → 설정 › 전자계약 '연결값 마지막 변경'.
- integrity 를 못 단 것: Google api.js·GIS·카카오 지도 SDK(버전 없는 사업자 로더), tesseract 가 스스로 받는 worker·언어 자료, **`team-projects.js` 의 heic2any**(버전만 고정 — 위 v333 절의 '둘 다 integrity' 는 main 에 없는 커밋 이야기다).

**v575 리뷰 링크 기본값 = 홈페이지 후기 페이지** (`tests/reviewlink-v575.e2e.js` 7/7 · 변이 5종 — PR #190 v426 을 다시 얹음)
- 규칙은 `hjReviewLink()` 한 곳: 설정 링크(`hjReviewLinkCustom()`, https:// 로 시작하는 것만) → 없으면 `REVIEW_FALLBACK_URL`. **빈 문자열을 돌려주지 않는다** — `if(link)` 분기를 되살리지 마라, `__reviewUrl` 을 직접 읽지 마라.
- 문자 세 입구(`hjReviewSms`·`reviewRequestSms`·`msgTemplate('review')`)는 링크 정확히 한 줄(자동 발송 없음). QR 카드·끝 QR 토글도 기본 주소로 나온다(칸이 사라지는 경우는 설정 링크가 213바이트를 넘을 때뿐).
- 설정 저장은 https:// 값만, 빈 값 저장 = 기본으로 돌아감(키 입력칸의 '빈 값 = 안 바꿈' 과 다르다). 준공 카드 힌트는 `data-review-link-missing` 그대로(글자만 'ⓘ 홈페이지 후기 링크 — 설정').
- **기본 주소는 manmool `review.html` 에 의존한다 — manmool PR #223 이 병합·배포되기 전에는 손님에게 404 다.** 이 묶음을 #223 보다 먼저 병합하면 안 된다(먼저 나가야 하면 `REVIEW_FALLBACK_URL` 을 홈페이지 첫 화면으로).
  그쪽 경로를 바꾸면 상수와 검사 3개(reviewlink-v575·warranty-review·publicweb-v446)의 주소를 같이.

**v576 🔄 구글 캘린더 맞추기 덧붙임** (`tests/calextras-v576.e2e.js` 5/5 · 변이 2종 — v567 '안 한 것' 두 가지)
- 종일 여러 날: `hjCalSyncParseIcs` 가 DTEND(끝난 다음 날)에서 하루 뺀 날을 `to` 로(60일 넘으면 하루짜리), `hjCalSyncApply` 가 메모 머리를 공정표 꼴 `시작~끝 (N일)` 로 — `hjSchSpan`·`hjSchContOn`(v354)이 그대로 읽는다.
  화면 글 붙여 넣기(`hjCalSyncParseText`)의 여러 날 줄과 '날짜 옮김' 줄의 기간은 아직 안 다룬다.
- 🤖 제미나이 칩(`[data-schgemini]`, 일정표 제목 옆): `hjSchGemini(s)` = 레코드 `icsBy:'gemini'`(v576 부터 '@' 일정에) 또는 v567~v575 이 메모에 남긴 '(@ 제미나이 입력)' 글. 읽기만 — 메모에서 그 글을 지우면 옛 일정의 칩도 사라진다.

검사: 묶음 새 검사 6개 + 주변 통과, 정적 `*.check.js` 전부. 전체 run-all·CI 결과는 PR #162 본문.
## 2026-11-11 v571 📍📅 사진 현장 판단 = 위치 + 그날 일정 — 🧹 AI 자동 정리가 '그날 일정 하나'로 고르던 것 고침, 🧭/👉 추천에 위치 확인

- 대표 질문(11/11): "AI가 위치를 잘못 판단할 가능성은?" → 실자료(11/7 저장본, 위치 있는 사진 1,055장·현장 46곳)를 날짜 순으로 넣어 본 결과를 보고하고 규칙을 정함 → "이어서 진행".
  같은 현장 사진 90%가 현장 중심 100m 안(95% 200m), 현장끼리 가장 가까운 곳 144m(300m 안 4쌍). 사진의 절반은 그 현장 첫 방문이라 위치로 알 길이 없다(현장 좌표가 없음).
  위치만 보고 고르면(150m 안 한 곳) 430장 중 17장(4%) 틀림 — 모두 '처음 간 현장이 옛 현장 150m 안'. 위치 없는 사진 36%.
- 원인(옛 `suggest_photo_organization`): 미배정 사진을 **날짜**로만 묶고 그날 첫 일정(`find`)의 현장으로 그날 사진 전부를 제안, 일정이 없을 때만 그날 사진 GPS **평균**을 현장(평균 중심, 400m)과 비교.
  힌트도 날짜 범위라 체크하면 그날 미배정 사진이 다 들어갔다. 자동 실행(가져오기 뒤 자동 켬·AI 비서 auto_organize_photos — SAFE_AUTO)은 이것을 묻지 않고 넣었다.
- 규칙(공통, 읽기만): `hjPlaceRefs` 현장 위치 기준 = 현장 lat/lng → 배정된 위치 있는 사진의 **중앙값** → 주소 좌표 geo, 보관 현장 제외. `hjPlaceSchedNames(날짜)` = 그날 일정 현장(💰·세금 자동·개인 일정 sourceUid 제외, 여러 날 공정 이어지는 날 포함).
  `hjPlaceJudge(사진)` — 150m(`HJ_PLACE_NEAR_M`) 안 한 곳(둘째가 150m(`HJ_PLACE_GAP_M`) 더 멀어야)이고 그날 일정에 그 현장이 있으면 **agree(유일한 추천)**,
  일정 없음 gps · 일정이 다른 현장 conflict · 150m 안 여럿 near2 · 일정 현장에 위치 기록 없음 new · 일정 현장에서 150m 넘게 떨어짐 far · 위치 없음+일정 한 곳 sched · 일정 여러 곳 multi · none.
  `hjPhotoOrgPlan()` = (한국 날짜 × 판단 × 후보) 묶음 + 근거 글(`hjPlaceGroupText`) + 미리 고른 현장(pre: gps·new·sched·near2 의 일정 후보·500m 안 far). 동·호수는 위치로 정하지 않는다.
- 🧹 창(`aiAutoOrganize`): '✅ 위치·일정 일치 — 체크해 두었어요' / '🔎 확인필요 — 현장을 확인하고 체크하세요' 두 칸. 줄마다 사진 3장·판단·근거·현장 고르기(후보 먼저, 고르면 체크).
  적용은 **묶음의 사진 id 로만**(`hjOrgHints` → assign_photos `ids`, 500장씩) — 같은 날 다른 묶음은 안 건드린다. 안전판 'AI 자동 정리 전' 1회 그대로. 현장 안 고른 묶음은 그대로(요약에 적음).
  자동 실행·AI 비서 `auto_organize_photos` 는 agree 묶음만 넣고 결과에 확인필요 수·안내, 요약 창에 [🔎 확인필요 n장 보기]. `suggest_photo_organization` 의 실행힌트도 agree 묶음에만(ids).
  `aiPickPhotos` 에 `ids`(배열) 거르기, assign_photos 선언에 `ids`(ARRAY of STRING). 도구 수는 그대로(ai-tools-count).
- 🧭 추측 배정·👉 묶음 추천(`photoSuggestFor`, v523): 'gps'(500m 안 가장 가까운 현장)·'revisit' 가 150m 밖 · 근처에 다른 현장(첫째+150m 안) · 그날 일정이 다른 현장이면 **'gpsck'(참고)** —
  `hjPlaceSuggestCaution` 의 이유 글을 붙여 미리 체크·일괄 배정(PHOTO_SUGGEST_SURE 그대로)에서 빠진다. 문제없으면 예전 그대로 확실.
  🧭 창의 참고(gpsck) 줄은 고정 글 대신 현장 고르기 칸(제안 현장을 미리 골라 둠 — 그날 일정 현장으로 바꿀 수 있게), 배정은 고른 칸 값(고르기 칸이 있으면 그 값, 없으면 제안).
- 실자료 재생(저장소 밖·읽기만 — 11/11 11:54 저장본 + 그날 톡클라우드 사진 51장을 미배정으로): 옛 판은 11/10 사진 36장을 한 현장으로, 11/6 사진 15장을 그날 일정 현장으로.
  v571 은 11/10 을 세 현장으로 나눠 35장 추천(16·12·7 — 그날 카톡 글로 확인한 배정과 같음) + 1장 확인필요(일정 세 곳·150m 안 현장 없음), 11/6 은 '그날 일정 현장에서 12km 떨어진 곳' 확인필요.
  ⚠ 그 11/6 사진은 그날 Claude 가 대표 답("글 써있는데로")을 일정 글로 읽고 그 현장에 넣었다 — 위치는 그 현장 사진들에서 12km, 다른 현장 사진들에서 306m. 대표 확인 대기(자료 그대로).
- 핀3곳 hyeonjang-v571-placejudge. 신규 tests/placejudge-v571.e2e.js 7/7(합성 이름: ① 판단 묶음 13·근거 글 ② 도구 실행힌트·ids ③ 창 체크·고르면 체크·체크한 묶음만·안전판 1회
  ④ 자동 실행 agree 만·확인필요 보기·AI 비서 ⑤ 🧭/👉 gpsck 3가지·확실 4·🧭 고르기 칸으로 다른 현장 배정 ⑥ 폰 390 넘침 없음·44px ⑦ 핀·오류 0·바깥 쓰기 0).
  기준선 main(e27c2df, v570)과 변이 sched-first 는 ①, date-hint 는 ③, no-caution 은 ⑤ 에서 실패 확인.
  같이 돌림: photo-* 37개 · photoassign-v523 · photo-suggest · ai-high-risk-confirm · ai-relay · ai-tools-count · chatphoto-v528 · calsync-v567 · multiday-v354 · estbackfill-v521 · dash-cards · healthline-v524 ·
  mobile-tap-table · mobile-photo-upload · office-ops-ui · project-scan-order · relayscan-v570 · scandup-v557 · stmtphoto-v568 · serialized-keys · syntax · version-sync — 55/55 통과.
- 전체 검사(run-all, 이 컨테이너 · 동시 2 · 23분): 463개 중 458 통과. 실패 5 = 기준선 main 에서도 똑같이 떨어지는 내려받기 파일 이름 환경 문제(apartment-projects · bathroom-quality-v410 ·
  document-select · document-upload · team-workboard — v570 때 기준선으로 확인). tests/*.check.js 19/19.
- 안 한 것: 현장 주소를 좌표로 저장하는 입력(지도용 `ensureProjGeo` 는 그대로 — 첫 방문 현장을 위치로 확인하려면 다음 판), 사진 점검(`photoAssignmentAuditData`)의 500m 기준, 🧭 의 같은 날·그날 일정 참고 단서.

## 2026-11-11 v570 🔁 [다시 열기](스캔) 도중 서버 사진 목록 맞추기가 미배정 사본을 만들던 것 고침 + 예전 사본 정리

- 실측(11/11, 대표 PC): 앱을 연 직후 [다시 열기]를 누르자 사진 72장이 '현장사진/' 미배정으로 새로 들어왔다(이미 정리된 사진의 Drive 사본 — 같은 Drive ID·같은 이름, 현장 다섯 곳).
  원인: 부팅 때 시작한 서버 사진 목록 맞추기(`relayLoadDriveFiles`)는 **시작할 때만** 스캔 중인지 봤다(v557). 서버 응답을 기다리는 사이 스캔이 목록을 비우자, 응답 뒤 '없는' 사진을 미배정 사본으로 들이고
  반쪽 목록을 기기에 저장했다(검사 ① 기준선에서 그대로 재현 — 사본 D1·D2 두 개씩 + 스캔 도중 저장 1회). 스캔이 원래 기록을 되살린 뒤에도 사본은 남았다:
  이 기기 부팅은 정확 복원(유상 generation)이라 applyData 의 이름 짝 합치기(`mergeOrganizedPhotoDuplicates`)를 안 거치고, 목록 맞추기는 원래 기록에 이미 Drive ID 가 있어 손대지 않는다.
  (그날 Claude 가 운영 자료에서 72건을 손으로 뺐다 — 백업 `_현장_백업_클로드_20261111_1553_중복기록정리전.json`. 그때 `durableLocalMutation` 으로 기록을 빼다가
  `_savedFileCount` 가 어긋나 PC 앱이 잠깐 빈 화면이 됐다 — 정확 복원 경로는 파일 수가 바뀌는 변경을 못 받는다. 파일 기록을 빼는 일은 durable 이 아니라 보통 저장(`guardedPersistCurrentState`)으로.)
- 고침 ①: `relayLoadDriveFiles` 가 마지막 기다림(전송 영수증 다시 보기) 뒤, 기다림 없이 한 번에 도는 합치기 직전에 스캔 중인지 **다시** 본다 — 스캔 중이면 들이지도 저장하지도 않고
  `window.__hjRelayFilesDeferred` 를 세운다(시작할 때 막힌 경우도 같이). `scanDir` 이 정상으로 끝나면 미룬 맞추기를 한 번 다시 돈다(멈춘 스캔 뒤엔 다음 스캔까지 미룸, 중계가 꺼져 있으면 안 돎).
- 고침 ②: `hjDropBareRelayTwins()` — 같은 Drive ID 에 사본 아닌 기록이 있고 이름이 같은 '손대지 않은 미배정 서버 사본'(`hjRelayBareCopy`: '현장사진/' 바로 아래 · 현장·공정·작업명·세대·누수 태그·
  공유함·원본 증빙·글자·견적·주소·위치 없음 · 이 기기 원본(handle·_file) 없음 · 크기 = 서버 크기)을 목록에서 뺀다. 이름이 다르거나(다른 사진일 수 있음) 모두 사본이면 그대로.
  목록 맞추기의 합치기 바로 뒤에 돌고, 뺐으면 저장 + 손으로 불렀으면 안내 '· 서버 사본 중복 n장 정리'. 파일·Drive 사진은 그대로. 정리 표시(photoTombs)는 남기지 않는다 —
  다른 기기도 이 판이면 부팅 때 스스로 정리한다(옛 판 기기가 병합으로 되돌려 놓으면 다음 맞추기에서 다시 빠진다).
  스캔 끝에는 넣지 않았다 — 저장본에 든 사본은 스캔의 저장본 적용(applyData → 이름 짝 합치기)이 이미 정리본으로 합친다(시험해 봄).
- 핀3곳 hyeonjang-v570-relayscan. 신규 tests/relayscan-v570.e2e.js 3/3(합성 폴더·가짜 서버 목록: ① 목록을 기다리는 사이 스캔 시작 → 도중 저장 0·사본 0·끝난 뒤 한 번 다시 맞춰 새 사진만 미배정
  ② 사본 정리 — 이름 다름·모두 사본·작업명 있음·크기가 서버와 다름·이 기기 원본 있음은 남김·안내·기기 저장·두 번째 0 ③ 핀·오류 0·바깥 쓰기 0).
  기준선 main(30da46b, v569)과 변이 no-recheck 는 ① 에서, no-heal 은 ② 에서 실패 확인.
  같이 돌림: relay · relaysync-v530 · stalelock-v534 · pcupload-v531 · drivetomb-v560 · scandup-v557 · photodupsync-v556 · phototwins-v556 · photodupclean-v522 · photo-intake-safety · photo-no-recovery ·
  gd-reingest · folderguard-v532 · casefolder-v525 · healthline-v524 · ai-relay · relay-queue-preservation · media-relay-server · serialized-keys · syntax · version-sync 22/22 통과.
- 전체 검사(run-all, 이 컨테이너 · 동시 2 · 23분): 462개 중 457 통과. 실패 5 = 기준선 main(30da46b)에서 다시 돌려도 똑같이 떨어지는 내려받기 파일 이름 환경 문제
  (apartment-projects · bathroom-quality-v410 · document-select · document-upload · team-workboard). instanotel-v415 는 병렬에서 한 번 떨어지고 재시도 통과. tests/*.check.js 19/19. PR CI(verify) 통과.
- 안 한 것: 스캔 뒤 뜨는 🧹 AI 자동 정리 제안이 그날 일정만 보고 현장을 고른 것(11/11 — 다른 동네 GPS 사진 15장을 그날 일정의 다른 현장으로, 세 현장에서 찍은 36장을 한 현장으로 제안).
  사진 GPS 와 그 현장의 기존 사진 위치를 맞춰 보는 것은 다음 판 후보.

## 2026-11-11 v569 🔄 클로드 명령 '구글 캘린더 일정 → 현장웹 맞추기' · 📥 캘린더 파일 가져오기의 …Z(UTC) 시각 고침

- 대표 지시(11/11): "더 개발 진행 — 제미나이는 제미나이에 현장 캘린더 수정을 요청할 거야 · 다른 부분도". 일정은 제미나이가 구글 캘린더에 넣고 고친다 → 그 일정을 현장웹으로 옮기는 길(v567 맞추기 창)을 클로드에게 한 번에 시킬 수 있게.
- 🧰 클로드 명령어 기본 명령 15 → 16: `cw_calsync` '🔄 구글 캘린더 일정 → 현장웹 맞추기'(`cwDefaultsV529` 안, `CW_META` cat 'app'·o 0 = 현장웹 분류 맨 앞, `CW_SKILL_MAP` 스킬 줄).
  명령 내용: PC 크롬에서 구글 캘린더 월 보기 글을 읽어 [🔄 구글 캘린더 맞추기]에 붙여 넣고, 미리보기를 표로 보여 준 뒤 대표가 좋다고 한 줄만 반영. **구글은 읽기만 · 일정표를 직접 고쳐 쓰지 않고 맞추기 창만 · 오래된 창이면 먼저 알림 · 애매한 현장은 '현장 없이'.**
  이미 쓰던 목록에는 빠진 기본 명령만 뒤에 붙는 옛 규칙 그대로(coworkTasksEnsure).
- `parseICS`: DTSTART 가 '…Z'(UTC)면 한국 시각(+9, 날짜 넘김 포함)으로 — 예전에는 Z 를 버려 구글 내보내기의 오전 9시 일정이 0시로 들어왔다(v567 '안 한 것'). TZID·떠 있는 시각·종일(VALUE=DATE)은 그대로.
  `importICS` 는 같은 UID 면 갱신하므로, 예전에 Z 파일을 넣어 어긋난 일정은 같은 파일을 다시 넣으면 바로잡힌다.
- 바뀐 옛 검사(의도된 변경): claudecmds-v529 — 기본 명령 16 · 합친 목록 17 · 현장웹 분류 4줄 · NEW_IDS 에 cw_calsync.
- 핀3곳 hyeonjang-v569-calcmd. 신규 tests/calcmd-v569.e2e.js 4/4(① parseICS 5꼴 ② importICS 09:00·다시 넣으면 갱신만 ③ 명령·분류·준비물·스킬 줄·지킬 것 ④ 핀). 기준선 v568(3b335cd)과 변이 no-z 는 ① 에서 실패 확인. claudecmds-v529 7/7.
- 전체 검사(run-all, 이 컨테이너 · 동시 2 · 24분, v568·v569 포함): 461개 중 456 통과. 실패 5 = main 에서도 떨어지는 내려받기 파일 이름 환경 문제(apartment-projects · bathroom-quality-v410 · document-select · document-upload · team-workboard).
  instanotel-v415 는 병렬에서 한 번 떨어지고 단독 재시도 통과(이 판과 무관한 화면). tests/*.check.js 19/19.

## 2026-11-11 v568 📷 내역서 줄 ↔ 현장 사진 · 📑 현장 화면의 작업내역서 칸 · 🩺 '내역서에 없는 작업'

- 대표 지시(11/11): "더 개발 진행 — 다른 부분도". v565 로 정산이 내역서 탭으로 왔지만 ① 내역서 줄에 사진(증빙)이 있는지 ② 현장 화면에서 그 현장이 내역서로 얼마 청구됐고 얼마 받았는지 ③ 첫 화면에서 내역서에 빠진 작업이 있는지는 따로 찾아야 했다. 모두 읽기만(새 저장 키 없음).
- `hjStmtPhotoIndex(only)`(현장 → 한국 날짜 → 사진 수) · `hjStmtPhotoCount(idx,현장,[작업일…])` = 첫 작업일 하루 전 ~ 끝 작업일 하루 뒤의 그 현장 사진 수(v566 과 같은 여유) · `hjStmtPhotoBadge(n)` → `[data-stmt-photo=n]` '📷 n장' / '📷 사진 없음'(경고색).
  날짜는 `hjKDayFast(f)` — `hjPhotoKoreanDay` 와 같은 값인데 Intl 포맷터를 다시 쓴다(사진 수천 장을 훑는 곳용. v566 `hjUnbilledPlan` 도 이것으로 바꿈).
- 📑 내역서 탭 월별 현장 줄(`[data-stmt-item]`) 끝에 배지, 머리에 `[data-stmt-nophoto]` '· 📷 사진 없는 줄 n건'. 현장 미지정 줄은 배지 없음.
- 현장 화면(현장 하나를 열었을 때, 🚚·🔧 칸 다음·준공 카드 앞) `hjProjStmtCard(p)` → `[data-pjstmt]` '📑 이 현장 작업내역서 · 협력사 청구 n줄': `[data-pjstmt-sum]` 합계(집계 제외 견적은 빼고)·받은 돈(payLog 중 stmt 있고 그 현장)·남은 돈,
  줄 `[data-pjstmt-row]`(최근 먼저 8줄 — 작업일·작업·거래처·'집계 제외'·📷·금액), [📑 내역서 탭에서 입금·장부 보기](`data-stmt-go="estimates"`). 내역서 견적이 없는 현장엔 칸이 없다(옛 검사 화면 불변).
- 🩺 자료 건강 줄(v524): `hjHealthData().unbilled` = `hjUnbilledCount()` — **내역서 탭이 켜져 있을 때만**(내역서 없는 자료·옛 검사는 0) v566 rows 수. 1건 이상이면 `[data-health="unbilled"]` '🧾 내역서에 없는 작업 n' → `hjUnbilledOpen()`(내역서 탭 그 칸으로). clean 조건에 포함.
  건강 줄은 모든 화면 그리기마다 불리므로 `__hjUnbilledMemo`(자료 수·오늘 날짜가 같으면 30초) — [청구 안 함]·[다시 보기]는 바로 비운다. 머리 캡슐(v546)에는 넣지 않았다.
- 바뀐 옛 검사(의도된 변경): stmttab-v565 ③ 현장별 줄 글에 '📷 사진 없음'.
- 핀3곳 hyeonjang-v568-stmtphoto. 신규 tests/stmtphoto-v568.e2e.js 5/5(① 탭 줄 사진 수(앞뒤 하루)·사진 없는 줄 ② 현장 화면 칸·합계/받은 돈/남은 돈·줄 순서·없는 현장 ③ 건강 줄·누르면 탭·넘기면 바로 줄어듦·내역서 없는 자료에선 없음 ④ 폰 390·자료 불변 ⑤ 핀).
  기준선 v567(dad8e8a)과 변이 same-day(앞뒤 하루 여유 삭제)는 ① 에서 실패 확인. 같이 돌림: stmttab-v565 · unbilled-v566 · calsync-v567 · healthline-v524 · headerui-v546 · dash-cards · stmtunit-v537 · mobile-screen-layout · photo-first-screen · pconly-v536 · casefolder-v525 · bentodash-v547 · board-v351 통과.
- 안 한 것: 사진 없는 줄에서 그날 '현장 없는 사진'을 그 현장으로 배정 제안(운영 자료의 미배정 사진은 11/10 기준 1장), 현장 목록(전체 보기)에 내역서 합계 표시.

## 2026-11-10 v567 🔄 구글 캘린더 맞추기 — 읽은 일정을 미리보기로 견줘 고른 것만 반영

- 대표 지시(11/10): "현장 웹 개발을 맡아서 진행 — 최근 운영 방법에 개발 가능 부분". 그날 대표는 "구글 캘린더를 보고 현장 웹에 반영해줘, @ 표시는 제미나이가 한 거야"라고 했고,
  클로드가 PC 크롬에서 캘린더 화면 글을 읽어 일정 5건을 손으로 넣고(오래된 PC 탭이라 서버 최신본을 먼저 받아야 했다) 구글 쪽 중복('@제목' + 앱 일정이 올라간 '[현장명] 제목')을 손으로 지웠다.
  기존 📥 캘린더 파일 가져오기(`importICS`)는 미리보기·현장 연결·중복 가리기가 없고, `parseICS` 가 '…Z'(UTC)를 그대로 써 구글 내보내기 시각이 9시간 어긋난다(이번에 importICS 는 손대지 않음).
- 입구: 📅 일정표 달력 아래 `#schCalSync` [🔄 구글 캘린더 맞추기] → `hjCalSyncView()`(창 `#hjCalSync`): [📂 캘린더 파일(.ics) 고르기](`#csFile`) 또는 글 붙여 넣기(`#csText`) + [읽기](`#csRead`) → 미리보기(`#csBody`) → [체크한 일정 반영](`#csApply`).
- 읽기 `hjCalSyncParse(text)`: 'BEGIN:VEVENT' 가 있으면 `hjCalSyncParseIcs`(…Z → 한국 시각 +9 · VALUE=DATE 종일 · TZID 는 적힌 시각 그대로 · DTEND 로 시간 수 · STATUS:CANCELLED),
  아니면 `hjCalSyncParseText` — 구글 캘린더 화면 글 한 줄 꼴만: '오전 9시~오후 5시, 제목, 캘린더(주인), 위치: …|위치 없음, 2026년 11월 6일' · '종일, …' · '2026년 11월 2일 오후 7:20~…, 제목, …, 위치: …,'.
  제목은 첫 ', ' 와 마지막 ', 위치' 사이에서 끝 조각(캘린더·주인)을 뗀 것 — 제목 안 쉼표는 남는다. 휴일·생일·'일정 n개' 같은 다른 줄은 안 읽는다. 똑같은 줄은 한 번.
- 견주기 `hjCalSyncPlan(events,{from})`(읽기만): 제목 맨 앞 '@'(제미나이)·'[현장명]'(앱이 올린 표시)을 떼고(`hjCalSyncTitle`) 글자·숫자만 남긴 열쇠(`hjCalSyncKey`)로 비교. 같은 날 같은 열쇠는 한 줄(`dupN`, stats.gdup).
  `status`: new(체크됨 — 현장 제안: '[현장명]' 이 보관 안 한 현장이면 그것, 아니면 `hjStmtMatch(제목+위치)` 0.6↑) · time(같은 날 시각 다름) · move(앞뒤 21일 안 같은 제목 → 구글 날짜로, 작업 보고한 일정 제외) ·
  apponly(읽은 날짜 범위 안에서 구글에 없는 앱 일정 — 체크 해제, 작업 보고한 일정·💰·세금 자동·개인 일정(sourceUid) 제외). 건너뜀: '[파수꾼]'·💰·생일·취소·7일보다 오래된 일정(`HJ_CALSYNC_BACK`).
- 반영 `hjCalSyncApply(plan,picks)`: 오래된 창 거부 → 미리보기 뒤 일정표가 바뀌었으면(`hjCalSyncStamp`) 거부 → `hjSnapshot('구글 캘린더 맞추기 전')` 1회(실패면 무변경) → new 는 `newSchedule()` + 제목(표시 뗀 것)·현장·시간 수·메모('장소: …', '구글 캘린더에서 가져옴 (@ 제미나이 입력)')·`icsUid`,
  time·move 는 그 일정의 시각·날짜만, apponly 는 confirm 뒤 삭제. **구글 캘린더는 읽기만** — 구글 쪽 중복 정리는 사람이 구글에서(창에 안내). 새 저장 키 없음.
- 알아둘 것: 앱 일정에 현장을 달면 운영 쪽 동기화가 구글에 '[현장명] 제목'을 올려 '@제목'과 두 번 보인다(11/10 실측 — 이 저장소 Watchdog.gs 에는 그 코드가 없다, 운영 스크립트가 다름). 다음에 읽으면 한 줄로 보고 '이미 같음'.
  폰에서는 구글 캘린더 앱이 .ics 를 내보내지 못한다 — PC 구글 캘린더 설정 › 가져오기/내보내기, 또는 클로드가 캘린더 화면 글을 읽어 붙여 넣는다.
- 핀3곳 hyeonjang-v567-calsync. 신규 tests/calsync-v567.e2e.js 6/6(시계 2026-11-10 고정 · 합성 이름: ① 글 읽기 ② .ics(…Z·종일·TZID·취소) ③ 계획 8줄·통계 ④ 창에서 반영·안전판·제목에 '@' 없음
  ⑤ 앱에만 있는 일정은 체크·확인 뒤에만 지움 · 안전판 실패·일정표 바뀜·오래된 창 무변경 ⑥ 폰 390·핀). 기준선 v566(79a1e4e)은 ①, 변이 utc-raw(…Z 를 안 바꿈)는 ② 에서 실패 확인.
- 전체 검사(run-all, 이 컨테이너 · 동시 2 · 24분, v565~v567 한꺼번에): 459개 중 454 통과. 실패 5 = apartment-projects · bathroom-quality-v410 · document-select · document-upload · team-workboard —
  main 에서도 떨어지는 내려받기 파일 이름 환경 문제(v557·v564 기록과 같은 5개). warrantycare-v438 은 병렬에서 한 번 떨어지고 단독 재시도 통과(v564 기록의 그 흔들림). tests/*.check.js 19/19(office-ops-server-isolation 은 얕은 복제면 기준 커밋이 없어 떨어진다 — `git fetch --depth=4000 origin main` 뒤 통과).
- 안 한 것: 구글 캘린더를 직접 읽기(서버 Apps Script 의 CalendarApp — apps-script/ 는 보호 대상이고 배포는 대표 손), 기존 importICS 의 …Z 고침, 여러 날 일정(끝 날짜) 반영, 🧰 클로드 명령어에 '캘린더 맞추기' 명령 추가.

## 2026-11-10 v566 🧾 내역서에 아직 없는 작업 — 사진·일정 ↔ 작업내역서 대조

- 대표 지시(11/10): "사진 및 현장 관리에 개발 가능 부분 개발 진행". 내역서로 청구하려면 한 일이 내역서 줄에 들어가야 하는데, 빠진 작업은 사진 날짜와 내역서를 손으로 맞춰야 찾았다(10/31 클로드가 손으로 — 🧰 '청구 안 된 작업 찾기').
- `hjUnbilledPlan({days})`(읽기만): 최근 90일(`HJ_UNBILLED_DAYS`), 보관 안 한 현장의 사진 찍은 날(`hjPhotoKoreanDay`)과 일정 날(💰·세금 자동·개인 일정 제외, 오늘까지)을 현장별로 모아 하루 이내로 이어지는 날을 한 작업(run {project,from,to,photos,titles,works})으로.
  그 현장 내역서 줄(`q.stmt.lines[].d`, 없으면 작성일 — 집계 제외 내역서도 청구한 것으로 봄)이 작업 **앞뒤 하루 안**에 있으면 들어간 작업. 남은 것 = rows(최근 먼저).
  참고(refs): 견적서로 청구하는 현장(견적 파일·보통 앱 견적은 있고 내역서는 없음 — `byEst`) · 사진 없이 방문·견적·상담·실측·미팅·점검 일정만 있는 날(`visit`, `HJ_UNBILLED_VISIT_RE`).
- 화면 `hjUnbilledHTML()` — 📑 내역서 탭(v565) 장부 바로 아래 `[data-unbilled]`: '🧾 내역서에 아직 없는 작업 n건'(`data-unbilled-n`), 줄 `[data-unbilled-row=현장]`('11/5(목)~11/6(금) 현장 — 일정 제목(없으면 사진 작업명) · 사진 n장') + [현장](`data-open`) + [청구 안 함](`data-unbilled-skip` · data-from·data-to),
  20줄 넘으면 '외 n건', 참고는 `<details data-unbilled-refs>`(접힘), 다 들어가 있으면 `[data-unbilled-ok]`. [📋 글로 복사](`data-unbilled-copy` → `hjUnbilledText` — 다음 내역서를 쓸 때 붙일 글, 금액·고객 정보 없음).
- [청구 안 함] `hjUnbilledSkip(name,from,to)`: 그 현장 안 `p.stmtSkip=[{from,to,at}]`(60개까지)에만 적는다 — 새 최상위 저장 키 없음(serialized-keys 42 그대로), 오래된 창이면 안 적음. [넘긴 작업 다시 보기] `hjUnbilledUnskip()` 는 최근 90일 표식을 지운다.
- 핀3곳 hyeonjang-v566-unbilled. 신규 tests/unbilled-v566.e2e.js 6/6(날짜는 오늘 기준 합성: ① 묶음·앞뒤 하루·보관/90일 밖/💰/내일 일정/현장 없는 사진 제외·참고 2종·읽기만 ② 장부 아래·월별 위·복사 글 ③ stmtSkip·다시 보기·오래된 창 ④ 내역서 반영 뒤 ✓ ⑤ 폰 390 ⑥ 핀).
  기준선 v565(bca637c)와 변이 no-tolerance(앞뒤 하루 여유 삭제)는 ① 에서 실패 확인.
- 안 한 것: 첫 화면 '오늘 챙길 일'·🩺 건강 줄에 건수 넣기, 줄에서 바로 내역서 줄 만들기(금액은 사람이 정한다), 사진 미리보기.

## 2026-11-10 v565 📑 내역서 탭 — '견적·정산' 탭을 작업내역서 중심으로

- 대표 지시(11/10): "견적, 정산은 내역서로 대체할 거야". v561~v564 로 매출·마진·브리핑은 작업내역서 기준이 됐지만 '견적·정산' 탭(폰 하단 [정산])은 견적서 파일 목록 그대로였고, 📑 장부는 ✍ 견적 작성 탭 안에 있었다.
- `hjStmtTabOn()` = 매출 기준이 작업내역서(`hjSalesBasis()==='stmt'`)이거나 📑 반영한 내역서 견적(`q.stmt.key`)이 하나라도 있음. 켜지면 render 가 `hjStmtTabApply()` 로 탭 글자 '📑 내역서'·배지(`#bEst` = 장부 장 수)·제목 '작업 내역서'·
  폰 하단 칸(📑 내역서, aria-label '내역서, 작업내역서 장부')을 바꾸고 `estimates` 탭이 `viewStatements()` 를 그린다. **탭 id(`estimates`)·`data-mnav` 는 그대로**(즐겨찾기·딥링크·직원 모드 숨김 유지).
  꺼져 있으면(내역서 0건 + 매출 기준 견적) 예전 '견적·정산' 그대로 — 데모·옛 검사는 한 글자도 안 바뀐다. 11/10 운영 자료: 매출 기준은 아직 '견적', 앱 견적 32건이 모두 내역서 견적 → 배포되면 바로 내역서 탭.
- `viewStatements()`(`[data-stmt-view]`, 읽기만): [📑 작업내역서 반영](같은 `#qmStmt`)·[✍ 견적 작성] → 매출 기준이 견적이면 안내 줄 `[data-stmt-basis-hint]` + [📑 매출은 작업내역서만 세기](`data-stmt-basis` → `hjSalesBasisSet(true)`, 대표가 직접 누름)
  → 숫자 칸 `[data-stmt-kpi=cur|prev|left|paid|year]`(이번 달·지난달 매출(내역서) = `hjStmtEntries()` — 매출 한 벌에서 내역서 줄만, v564 와 같은 거르기 · 받을 돈 = `hjStmtLedger` 남은 돈 합 · 이번 달 받은 돈 = payLog 중 stmt 기록 · 올해 누계)
  → v527 장부 `hjStmtLedgerHTML()` 그대로(💰 입금·🏦 통장 맞추기·📋 미수 안내·📂 폴더 내역서·🏢 세대 등록 — #view 위임이라 이 탭에서도 눌린다) → (v566 줄) → 월별 `[data-stmt-ym=YYYY-MM]`(aria-pressed, 그 달 받은 돈 포함)
  → 고른 달 현장별 `[data-stmt-month-list]`·`[data-stmt-item]`(작업일 · 현장 단추(`data-open`) · 작업 2개까지 · 거래처 · 금액) → 맨 아래 `<details data-stmt-old>` '📄 견적서 파일 · 예전 견적·정산 화면 (n건)' — **펼칠 때만** `viewEstimates()` 를 그린다(`__hjStmtOldOpen`, 화면만).
  고른 달 `__hjStmtYm`·펼침은 저장하지 않는다. ✍ 견적 작성 탭의 장부는 그대로 뒀다(같은 함수).
- 핀3곳 hyeonjang-v565-stmttab. 신규 tests/stmttab-v565.e2e.js 6/6(① 꺼짐 = 예전 그대로 ② 탭·배지·제목·숫자 칸(견적서·수주 앱 견적·집계 제외 빠짐)·장부 ③ 월 줄·현장 단추·[💰 입금] 창 ④ 예전 화면 접힘/펼침 유지·매출 기준 켜기·내역서 0건이어도 기준이 내역서면 내역서 탭 ⑤ 폰 390·자료 불변 ⑥ 핀).
  기준선 main(909eb28, v564)과 변이 count-all(내역서 거르기 삭제)은 ② 에서 실패 확인. 같이 돌림: nav5-v550 · mobile-screen-layout · mobile-todo-nav · stmtpay-v527 · stmtimport-v526 · stmtdun-v535 · stmtunit-v537 · salesbasis-v561 · marginstmt-v562 · briefslim-v564 · claudecmds-v529 · quote-edit-safety · rehearsalfix-v450 통과.
- 안 한 것(대표 결정 대기): 탭 줄에서 ✍ 견적 작성·💼 회계와의 자리 정리, 현장 화면의 '견적·정산' 칸 이름, 더보기·도움말 글의 '견적·정산' 낱말, 고객에게 나가는 청구 숫자(est·bill·due — v561 부터 그대로).

## 2026-11-08 v564 ☀️ 오늘의 브리핑 줄이기 — 날씨·일정·💰 이번 달 매출(작업내역서)만

- 대표 지시(11/8, v563 브리핑 목록을 보고): "2,3,4,5,6은 브리핑에서 빼고 7번은 내역서로 월 매출로 표시해줘".
  뺀 것: ✅ 오늘의 체크 · 🏥 현장 보드 · 🔥 진행 중 현장 · 📞 챙길 연락 · ⏰ 견적 팔로업 · 💰 대금 현황(수금·견적). 남은 것: 🌤 날씨 · 📅 오늘·내일 일정 ·
  💰 이번 달 매출(작업내역서) · 📋 복사. 요약 칩도 '📅 오늘 일정 N' · '💰 N월 매출(내역서) X만원'(`data-brief-sales-chip`) 둘만.
- 💰 칸(`data-brief-sales`): `hjStmtMonthSales(ym)` — 매출 한 벌(hjSalesEntries, 사본·집계 제외 규칙 그대로)에서 작업내역서 가상 파일(_stmt)·내역서 견적(q.stmt)만
  골라 그 달을 더한다. **매출 기준 설정(goals.salesBasis)과 상관없이 내역서만**(대표가 '내역서로'라고 함). 지난달 금액을 옆에 작게. 이번 달 내역서가 없으면
  '✍️ 견적 작성의 [📑 작업내역서 반영]' 안내. 영수증 미발행 안내(hjLeakReceiptPendingHtml — leakquote-v421 이 대시보드에서 본다)는 💰 칸 아래 남겼다.
- 복사 글(hjDailyBriefText)·🌅 오늘 브리핑(aiBriefData·aiBriefRuleText·AI 지시문)도 같은 구성 — AI 자료에서 시공중현장·미배정사진을 빼고 `이번달매출_작업내역서`.
- **자료는 그대로**: `hjDailyBrief()` 는 checks·doing·leadNotes·followups·quoteFollow·pay 를 계속 센다(다른 카드·검사가 쓴다). 화면 단추만 없어졌다 —
  체크의 현장 단추(data-recvquick·custquick·punchquick·progressquick·extraquick·delayquick·proofquick)는 이제 첫 화면에 안 나오고(입금 기록은 현장 화면에 있음),
  🏥 현장 보드(hjHealthBoardHTML)는 그리는 곳이 없다(함수는 남김). 다시 넣을 때 쓰도록 검사는 함수 호출·보드 조각을 #view 에 붙여 지킨다.
  v563 의 [더 보기](`__briefMore`·`hjBriefMoreBtn`·`data-briefmore`)는 칸이 없어져 지웠다.
- 고친 검사(대표 결정으로 기대값이 바뀜): brief-actions(뺀 칸·단추 없음, 작업지시·리드 딥링크는 함수로) · health-board·board-v351(보드 조각을 #view 에 붙여 배지·현장명 확인) ·
  delay-v347·extraprogress-v346·payproof-v348·quickinput-v344·punchlist-v345(체크 단추 대신 체크 자료의 acts + 창 함수 직접) · briefweather-v563(칸 순서·더 보기 부분 정리).
- 핀3곳 hyeonjang-v564-briefslim. 신규 tests/briefslim-v564.e2e.js 5/5(① 펼침: 일정 → 💰 두 칸, 뺀 칸·단추 없음 / 접힘: 날씨·칩만 ② 💰 = 이번 달 내역서만 1,320,000·2건
  — 견적서·수주 앱 견적·집계 제외·지난달 빠짐, 매출 기준을 켜도 같음 ③ 복사 글·🌅 브리핑 같은 구성 ④ 영수증 미발행 안내 남음·내역서 없을 때 안내·390px
  ⑤ 핀·오류 0·외부 쓰기 0). 기준선 v563(facfa8e)은 ① 에서, 변이 no-stmt-filter 는 ① 요약 칩 금액에서 실패 확인.
  전체 검사(run-all): 456개 중 450 통과. 실패 6 = 내려받기 이름 환경 문제 5개(main 에서도 실패) + warrantycare-v438 1개 —
  이 하나는 그 회차에서만 두 번(병렬·단독 재시도) 떨어지고 그 뒤 단독 3번·부하 아래 1번·run-all 단독 1번 모두 통과(재현 안 됨, 브리핑과 무관한 AS 판정 화면).

## 2026-11-08 v563 ☀️ 오늘의 브리핑 정돈 + 날씨

- 대표 지시(11/8): "오늘의 브리핑을 정돈해줘 날씨도 추가해주고".
- 날씨: 🌤 날씨 공정과 같은 공개 예보(`weatherFetch` — Open-Meteo, 키 없음, `HJ_WEATHER_CITY` 대전)를 받아 브리핑 카드 머리 바로 아래
  `[data-brief-weather]`(ok·none·error)에 오늘·내일 한 줄. 비 50%↑·습도 80%↑ 인 날의 날씨 민감 공정(`WEATHER_SENSITIVE`, `weatherRisksForDate`)은
  일정 줄 옆에 `[data-brief-wx]` '☔ 비 80% · 방수 주의'/'💧 습도 85% · 도배 주의'(`hjBriefWxBadge`), 날씨 줄 아래 ⚠️ 모음. 일정 줄은 `data-brief-sch=<id>`.
  예보는 이 기기 localStorage `hj_brief_weather` 에 3시간(`hjBriefWeatherCached`) — 저장본에 안 실린다. 읽기(`hjBriefWeatherNow`)는 캐시만 보고,
  받기(`hjBriefWeatherLoad`)는 한 번에 하나·실패하면 10분 동안 저절로 다시 안 부른다(`[다시]` 는 force). 받으면 **브리핑 카드만** 새로 그리고
  (대시보드 전체를 다시 그리지 않는다 — 누르던 단추·입력이 끊기지 않게), 못 받으면 날씨 칸만 '못 불러왔어요 [다시]'.
  검사 환경은 바깥 요청을 막으므로 대시보드를 그리는 검사는 날씨 칸이 error 로 남는 것이 정상이다(가짜 예보는 `weatherFetch` 를 바꿔 끼운다).
  바깥 요청을 전부 세는 검사(apartment-projects 'workflow must not upload data')는 공개 GET 허용 목록에 대전 예보 주소를 **정확히 한 줄** 더했다
  (첫 CI #210 에서 이 검사만 떨어짐 — 로컬은 내려받기 파일 이름 환경 문제로 그 줄 앞에서 멈춰 못 봤다. 내려받기 단언만 막은 임시 사본으로 재현·통과 확인).
- 정돈: 펼친 칸 순서 일정 → ✅ 오늘의 체크(맨 끝에서 올림) → 🏥 현장 보드(펼쳤을 때만 이 자리, 접으면 예전처럼 칩 아래) → 진행 현장 → 연락 → 견적 팔로업 → 대금.
  날씨 위험 모음은 한 일정을 한 번만(낱말이 여럿 맞으면 '방수·외부 작업'처럼 잇는다). 체크·진행 현장 5, 연락(리드 3·후속 5)이
  넘으면 `[data-briefmore]` '외 N건 더 보기 ▼'/'접기 ▲'(`__briefMore`, 메모리). 내일 일정도 줄마다(6건까지). 체크 문구 '받은 돈을 입력해야
  미수·독촉이 작동해요'(2026-08-13 결정과 어긋남) → '받은 돈을 입력해 두면 장부·세무 자료가 맞아요'. 매출 기준이 작업내역서면 '다른 업체 이름
  견적이 매출에 잡혀 있어요' 체크는 안 띄운다. 복사 글(`hjDailyBriefText`)도 같은 순서 + 둘째 줄 날씨.
- 🌅 오늘 브리핑(aiBriefing): 내일 일정이 늘 비어 있었다 — `nextDayYmd` 는 구글 캘린더용 'YYYYMMDD' 를 돌려줘 일정 날짜('YYYY-MM-DD')와
  안 맞았다. `hjBriefTomorrow` 로 고침. 날씨를 2.5초까지 기다려 맨 위에 넣는다(AI JSON 에도 '날씨').
- 핀3곳 hyeonjang-v563-briefweather. 신규 tests/briefweather-v563.e2e.js 7/7(① 날씨 줄·위험 모음 ② 일정 옆 표시·복사 글 ③ 칸 순서·더 보기·옛 문구·
  작업내역서 기준 ④ 실패 → [다시] · 캐시 3시간 · 저장본에 없음 ⑤ 🌅 브리핑 날씨·내일 일정 ⑥ 390px 넘침 없음·44px ⑦ 핀·오류 0·외부 쓰기 0).
  기준선 v562(af14a6d)는 ① 에서, 변이 no-badge 는 ② 에서 실패 확인. 같이 돌림: brief-actions · health-board · watch-card · delay-v347 ·
  extraprogress-v346 · payproof-v348 · vatproof-v349 · bankimport-v350 · dash-cards · dash-reports · mobile-more-tools · quickinput-v344 ·
  salesbasis-v561 · marginstmt-v562 통과, tests/*.check.js 19/19. 전체 검사(run-all) 결과는 작업일지에.

## 2026-11-08 v562 📈 마진 = 작업내역서 기준 · 퍼센트 먼저 (v561 매출 기준을 켰을 때)

- 대표 지시(11/8): "마진은 퍼센트로 작업내역서 기준으로 진행". v561 은 매출만 작업내역서로 바꾸고 마진(견적 − 지출)은 그대로 뒀다.
- 고침: `projStats` 에 `marginBase`·`marginBaseSupply`·`marginNA` — 매출 기준이 작업내역서(`hjSalesBasis()==='stmt'`)면 바탕은 sales(내역서 묶음),
  아니면 est·supply(예전과 한 글자도 같음). margin·marginNet·marginEff 와 율은 이 바탕에서 센다. **작업내역서가 없는 현장은 marginNA**(마진 0) —
  인테리어처럼 내역서 없는 현장의 지출이 마진을 '−지출'로 끌어내리지 않게 대시보드 총 마진·마진 요약(projMarginSummary)·수익 분석·수익성 순위·
  적자 경보(lossAlertData)·월말 결산 완료 현장 합계에서 뺀다(지출 칸 '총 지출'은 그대로 전부). est·bill·due(청구·고객 숫자)는 이 판에서도 그대로.
- 퍼센트 먼저: `projectMarginLabel`/`projectMarginCellHtml`('77% · 170,000원 (작업내역서 기준)', 바탕 없으면 '작업내역서 없음') · 대시보드
  '총 마진(내역서) 65% · 92만원'(`data-margin-kpi`) · 파일철 `hjMarginShort` · 건별 마진(`hjProjectMargin` 바탕도 marginBase, `hjMarginText`) ·
  수익성 순위 '이익 73% · 80만원' · 월말 결산 완료 줄. 바탕 매출 이름은 `hjMarginWord()`(stmt 면 '매출(내역서)', 아니면 '매출') — v561 이
  수익 분석·월말 결산 완료 줄에 붙인 `hjEstWord()`('견적')는 이 판에서 바탕이 내역서로 바뀌어 `hjMarginWord()` 로 바꿨다(거래처 장부는 견적 합이라 그대로).
  전체 장부 엑셀 ① 현장의 마진·마진율 칸은 marginNA 면 빈칸.
- 핀3곳 hyeonjang-v562-marginstmt. 신규 tests/marginstmt-v562.e2e.js 5/5(① 설정 없음 = 예전 마진·경보·수익 분석 ② 켜면 마진 = 내역서 − 지출 · 나래 marginNA ·
  est·bill·due 그대로 ③ 화면 글(퍼센트 먼저·작업내역서 없음) ④ 합계·분석에서 내역서 없는 현장 빠짐 ⑤ 핀·오류 0·외부 쓰기 0). 기준선 v561(5195b38)과
  변이 no-base(마진 바탕을 est 로)는 ② 에서 실패 확인. 같이 돌림: margin · margin-v429 · margin1280-v464 · insight-v445 · dash-cards · dash-reports ·
  revenue-basis · sales-basis · salesbasis-v561 · stmtimport-v526 · stmtpay-v527 · season-v448 · rehearsalfix-v449 · health-board · board-v351 ·
  settle-docs · portal-key · extras-settle 등 e2e 35개 통과, tests/*.check.js 19/19. (margin1280 류는 PC 폭에서 ' · ' 가 숨으므로 칸 글은 textContent 로 본다.)

## 2026-11-08 v561 📑 매출 기준 = 작업내역서 — 켜면 견적은 '견적', 매출은 작업내역서만

- 대표 결정(11/7): "견적은 매출로 세지마 매출은 내역서로 변경 할 거야". 지금까지 매출 한 벌(`hjSalesEntries` — 월말 결산·부가세 준비·세무 엑셀·
  매출 추이·경영 현황 이 달 숫자·세금계산서 발행 대조 '수주 기준')과 대시보드 '총 견적(매출)'은 현장의 견적 묶음(견적서 파일 + 앱 견적의 가상 파일)을 다 셌다.
- 고침: 저장본 `goals.salesBasis==='stmt'` 이면(📊 매출 목표 화면의 '📑 매출은 작업내역서만 셉니다' 켜기, `hjSalesBasisSet(on)`) 매출 한 벌은
  작업내역서 가상 파일(`_stmt`, v526 📑 반영)과 현장 없는 '수주' 앱 견적 중 `q.stmt.key` 가 있는 것만 센다(`hjSalesFileOk`·`hjSalesQuoteOk`).
  `projStats` 에 `sales`·`salesSupply`(내역서 묶음만, 설정 없으면 est 와 같음)를 더했다. **est·bill·due(청구서·거래명세서·고객 페이지·입금 문자)와 마진은
  이 판에서 그대로** — 고객에게 나가는 숫자라 다음 판에서 따로 정한다. 설정이 없으면 예전과 한 글자도 같다.
- 이름: `hjEstLabel()`(견적 합계 — stmt 면 '견적', 아니면 '견적(매출)') · `hjEstWord()`(견적 합계를 '매출'이라 부르던 수익 분석·거래처 장부·월말 결산의
  완료 현장 줄 — stmt 면 '견적') · `hjSalesLabel()`(매출 한 벌 숫자 — stmt 면 '매출(내역서)'). 대시보드는 stmt 일 때 '매출(내역서)' 칸(`data-sales-kpi`)이,
  완료 현장 정산 카드·증빙 묶음·현장 ZIP 요약은 '매출(내역서)' 줄이 더 붙는다. 견적 정산 엑셀 시트1 헤더 '견적(매출)'은 receivable-removed.check 가 지키는
  글자라 그대로 두고, 시트2 '집계' 칸이 '견적만 — 매출 아님(작업내역서 기준)'을 적는다. 세무 엑셀 상세 시트는 stmt 면 '매출상세(내역서)'.
- 설정은 goals 안의 값이라 새 최상위 저장 키가 없다(serialized-keys 42개 그대로). applyData 는 받은 goals 를 통째로 쓰므로 저장본을 따라 기기끼리 같은 기준을 쓴다.
  현장별 수익성 랭킹의 '매출'(견적·수금 중 큰 값)·연간/월간 보고서의 '연 매출'(수금 기준)은 이번에 손대지 않음 — 마진 기준과 함께 다음 판.
- 핀3곳 hyeonjang-v561-salesbasis. 신규 tests/salesbasis-v561.e2e.js 6/6(① 설정 없음 = 예전 10,890,000 · 글자 그대로 ② 켜면 매출 한 벌 220,000 —
  월말 결산·부가세 준비·매출 추이·발행 대조 같은 값 ③ est·bill·due 그대로 · sales 만 내역서 ④ 대시보드·표 머리·월말 결산 문구·경영 현황·증빙 줄 글자
  ⑤ 목표 화면 켜기 44px·끄기 · serializeData→applyData 로 따라감 · 월·연 목표 그대로 ⑥ 핀·오류 0·외부 쓰기 0). 기준선 main(80a13cb, v560)과
  변이 no-filter(견적 파일 거르기 한 조각 삭제)는 ② 에서 실패 확인. 같이 돌림: revenue-basis · sales-basis · dash-cards · dash-reports · stmtimport-v526 ·
  stmtpay-v527 · stmtdun-v535 · stmtunit-v537 · margin(-v429·1280-v464) · vatproof-v349 · quote-vat · taxissue-v428 · evidence-v427 · evidencefix-v555 ·
  settle-docs · portal-key · extras-settle · relay · relaysync-v530 · drivetomb-v560 등 e2e 35개 통과, tests/*.check.js 19/19.
  (relay 와 relaysync-v530 은 같은 mock-relay(8398)를 써서 동시에 돌리면 서로 방해해 relaysync 가 떨어진다 — 따로 돌리면 통과.)
- 운영 자료에 켜는 것은 대표 승인 뒤(배포 뒤 📊 매출 목표 화면에서 켜거나 Claude 가 켬). 11/7 자료로 미리 센 작업내역서 매출 합계는 14,414,000원.

## 2026-11-07 v560 🪦 서버 Drive 사진 목록이 정리 표시를 지킨다 — 다른 기기에서 뺀 사본이 '미배정'으로 되살아나지 않게

- 실측(11/7 PC 실자료, 자료 맞추기 뒤): 정리로 뺀 '현장사진/' 압축본 2장(정리 표시 있음)이 PC 부팅 뒤 미배정 사진으로 다시 들어와 있었다.
  들인 곳은 `relayLoadDriveFiles` — 서버 Drive 사진 목록에서 기록에 안 이어진 사진을 '현장사진/' 미배정 가상 기록으로 새로 만든다. 거르는 것은
  `__removedIds`('다시 불러오지 않기', **정리한 그 기기 IDB 에만**)뿐이라, 정리를 안 한 기기(폰)는 정리 표시만 있고 removed_ids 가 없는 Drive 사진을
  그대로 들인다(그날 서버 목록 1,363장 중 기록에 안 이어진 113장이 모두 이 경우 — PC 는 removed_ids 295개라 2장만 샜다). v556 정리 표시는
  저장·병합(applyData)과 스캔만 지켰고 이 길은 몰랐다. 폰이 들인 사본은 다음 저장으로 서버에 올라가 다른 기기와 핑퐁이 된다.
- 고침: `hjTombDriveIds(list)` — 살아 있는 정리 표시(t>r)의 Drive ID 모음. `relayLoadDriveFiles` 가 **새 기록을 만들기 직전**(recoverOnly 다음 줄)에만
  대조해 건너뛴다. 이미 있는 기록에 잇는 길(같은 Drive ID · 이름·크기 연결 takeRecord)은 그대로 — 다시 스캔으로 Drive ID 를 잃은 남긴 기록이 같은 Drive 파일에
  다시 이어져야 하기 때문. 복구함·안전판으로 되살린 표시(r>t)는 빠지므로 되살린 사진은 다시 들어온다. 손으로 [서버 사진 불러오기] 하면
  '· 정리한 사진 N장은 다시 넣지 않음' 을 붙여 알린다. OAuth 직접 길(`__gdIngestOne`)은 중계가 켜져 있으면 안 쓰여(5084행) 이번에 손대지 않음 — 백로그.
- 핀3곳 hyeonjang-v560-drivetomb. 신규 tests/drivetomb-v560.e2e.js 5/5(① 새 기기(removed_ids 비어 있음)에서 불러오기 → 표시된 D_GONE·D_DEL 안 들어옴 ·
  D_NEW·되살린 D_BACK 들어옴 · O1 그대로 ② Drive ID 잃은 K1 은 표시된 D_LINK 에 이어짐 · 새 기록 0 ③ 손 불러오기 안내 · 두 번째는 0(멱등)
  ④ hjTombUpdate 로 되살리면 다시 들어옴 ⑤ 핀·오류 0·외부 쓰기 0). 기준선 main(995a8be, v559)과 변이 no-skip(대조 한 줄 삭제)은 ① 에서 실패 확인.
  같이 돌림: relay · relaysync-v530 · stalelock-v534 · pcupload-v531(mock-relay 8398 필요) · photo-intake-safety · scandup-v557 · photodupsync-v556 ·
  phototwins-v556 · gd-reingest · photo-no-recovery · photo-delete(-access) · photo-safety-ui · restore-* · snapshot-revert 등 e2e 32개 통과, tests/*.check.js 19/19.
- 운영 자료(11/7 15:00 기준 서버 rev 28): 정리 표시 1,986 · 기록에 안 이어진 Drive 사진 113장 모두 표시됨. 이 판이 폰에 깔리기 전에 폰이 부팅하면
  그 사진들이 폰에 미배정으로 보일 수 있다(PC 는 다음 불러오기 때 정리 표시로 숨김). 이 판 배포 뒤에는 새로 안 생긴다.

## 2026-11-07 v559 📎 #202(v556 사진 쌍 접기)를 v558 위에 다시 얹음 — 판 번호만 v559

- 배경: 11/7 아침 대표 지시로 #205(v558 — #203 v556 photoTombs · #204 v557 scanfix 포함)를 먼저 병합(8240a07, 운영 v558). 그래서 #202(`claude/v556-phototwins`, 11/5 CI 초록·병합 대기)가
  핀 3곳과 AGENTS.md 맨 위에서 충돌 — 코드는 자동으로 합쳐졌다(11/6 시험 병합과 같음).
- 한 것: main(v558) 위에 #202 의 세 커밋(e336a81 사진 탭 같은 사진 쌍 접기 · 6de0f71 photo-delete-access 합성 사진 크기 · 883e5c6 PC 실자료 101쌍 보강)을 한 커밋으로(squash) 얹고
  핀 3곳만 hyeonjang-v559-phototwins. 기능·검사 내용은 아래 '2026-11-05 v556 사진 탭 같은 사진 쌍 접기' 항목 그대로. AGENTS 는 날짜 순(11/6 항목들 아래에 11/5 접기 항목).
- 두 v556 은 다른 단계다: 정리 표시(photoTombs)는 저장·병합 때 기록을 빼고(되살아남 막기), 쌍 접기(phototwins)는 사진 탭을 그릴 때 남은 기록 중 같은 사진을 한 장으로 보인다(자료 그대로).
- 합쳐진 뒤 처음이라 같이 돌림: phototwins-v556 · photodupsync-v556 · scandup-v557 · logotap-v558 · photo-delete-access · photo-safety-ui 포함 사진 관련 e2e 30개 통과, tests/*.check.js 19/19.
  phototwins-v556 은 기준선 main(8240a07, v558)과 변이 nofold 에서 ①(7 기록 → 5 카드)로 실패 확인. #202 는 이 PR 로 대체(병합 뒤 닫기).

## 2026-11-06 v558 📱 폰 머리 '현장.' 누르는 곳 44px — 첫 화면으로 가는 단추가 55x23 이었다 (11/6 금요일 점검: 최신 판 v557)

- 배경: 11/6 금요일 예약 개발 — 백로그 일감의 남은 [ ] 두 줄(⏱ 종료 '오늘 한 일' · 숫자 점검 2차)은 이미 v541·v542 로 main 에 있었고(v557 에서 stopmemo-v541 5/5 · numwrap2-v542 5/5 재확인),
  나머지는 모두 결정 대기 → 대표 답 "최신 판 점검 + 고칠 것 1건". v557 데모 자료로 탭 11개 × 폰 390·360 · PC 1280 훑기(가로 넘침 · 44px · 페이지 오류): 넘침 0 · 오류 0,
  44px 미달은 ① 머리 '현장.'(#hjLogoHome) 55x23 — 모든 탭 ② 바닥 글자 링크 3개(개인정보처리방침 · 서비스 이용약관 · 문의, 높이 15) ③ 360 폭에서 달력 날짜 칸 폭 41(대시보드 · 캘린더 탭).
  ①만 고침 — v550 부터 폰 하단 5칸에 대시보드가 없어 첫 화면으로 가는 길이 이 로고 하나인데, 9px 아래가 [🏗 전체 보기] 칩이라 조금 빗나가면 현장 고르기가 열리고 사이 틈은 반응이 없었다. ②③은 백로그 수요일 후보로 적음.
- 한 것(CSS 한 줄, `@media(max-width:640px)` 폰 머리 규칙 옆): `body.mobile-mode #hjLogoHome{line-height:44px;min-height:44px;min-width:44px;margin:-8px 0}`.
  위아래 -8px 가 머리 위 여백(8)과 검색 줄 간격(8)을 쓴다 → 로고 상자 = 머리 위 끝 ~ 검색 줄 위 끝(겹침 0), 머리 95 → 98px(+3), 글자 크기 그대로(가운데 맞춤으로 1px 남짓 내려감).
  PC(모바일 모드 아님)는 안 건드림(73x31 그대로). 함수 · 저장 모양 변화 없음. 데모 띠(--hj-topbars) · 직원 모드 띠 아래에서도 머리 위 끝부터.
- 핀3곳 hyeonjang-v558-logotap. 신규 tests/logotap-v558.e2e.js 4/4(① 390: 상자 44x44 · 위 끝 = 머리 위 끝 · 아래 끝 = 검색 줄 위 끝 · 머리 맨 위 2px · 검색 줄 바로 위 3px 탭 → 첫 화면 · 칩 가운데는 칩
  → ② 360 · 큰 글씨(a11y-big2) · 데모 띠 아래 → ③ PC 규칙 안 걸림 · 클릭 → 첫 화면 → ④ 핀). 기준선 v557(df9285c)과 변이 no-rule(규칙 삭제)은 ① 상자 크기에서, no-margin(머리가 19px 커지는 쉬운 길)은 ① 위 끝에서 실패 확인.
  관련 19개 통과: mobile-screen-layout · nav5-v550 · demofix-v554 · headerui-v546 · dashcal-v553 · leakintake-v419 · bentodash-v547 · healthline-v524 · mobile-tap-table · mobile-field-flow · demo-banner ·
  multi-tab-guard · stalelock-v534 · app-version · uiux · mobile-more-tools · stopmemo-v541 · numwrap2-v542 · scandup-v557. tests/*.check.js 19/19. 전체 run-all 은 이 판에서 안 돌림(병합 전에 한 번).
- 기반 claude/v557-scanfix(df9285c, v556-phototombs 위). v556-phototwins(PR #202)와는 갈라져 있다 — 병합 순서는 보고\인수인계_20261022.md §6.
- (뒤 커밋, CI 고침) #203(v556-phototombs)·#204(v557) CI 가 '449개 중 447 통과' 로 빨간불이었다 — tests/document-select·document-upload 가 저장본 최상위 키를 41 로 기대했는데
  v556 photoTombs 로 42 가 됐다(v556 이 고친 목록에서 빠진 두 곳). 두 검사의 41 → 42(의도된 변경). 이 컨테이너에서는 두 검사가 main(v555)에서도 '내려받기 이름 download'
  한 건으로 떨어진다(헤드리스 다운로드 환경 — CI 에서는 통과) — 그래서 v557 이 '기준선에서도 같다'고 본 것. 키 수는 PR #205 의 CI 로 확인한다.

## 2026-11-06 v557 🔁 [다시 스캔] 고침 — 0바이트 사진 멈춤 · 스캔 도중 저장 · 정리한 사본 되살아남 · 이름만 같은 사본의 엉뚱한 연결

- 배경(현장 11/6 실측, PC 폴더 1,764개): ① `_정리완료/용전신동아파트/현장사진/…공사_06.jpg` 가 0바이트라 EXIF.js 가 FileReader 콜백 안에서 RangeError → 콜백이 영영 안 와서
  스캔이 910번째 파일에서 멈췄다. 그 사이 자동 저장(기기·서버·폴더)이 반쯤 읽은 목록을 저장했고(사진 1,738 → 848), 서버 Drive 사진 불러오기가 '목록에 없는' 사진 386장을
  미배정으로 새로 들였다. ② 0바이트 파일을 옮긴 뒤 스캔은 끝까지 돌았지만 사진 1,704 → 2,230: 목록에서 뺀 중복((1) 사본·폰 압축본·다른 폴더 사본)의 실제 파일이 PC 에 남아
  스캔이 기록을 다시 만들었고, 같은 Drive ID 기록 387쌍. ③ 이름만 같은 압축본이 `restoreUserEdits` 이름 복구(v101 BUG-5)로 원본의 Drive ID·현장을 물려받았다.
- 스캔 안전장치(`scanDir` → `hjScanDirRun`): `window.__hjScanBusy`(15분 넘으면 풀린 것으로 봄, `hjScanBusy()`·`hjScanDefer()`). 스캔 중에는 markDirty(안전판·자동 저장 포함)·persistLocal 타이머·
  scheduleFolderAutoSave·saveProject·relaySaveNow·gdSave·gdBackup 을 미루고(`__hjScanDirtyDeferred`), relayLoadApply·relayLoadDriveFiles·__gdIngestOne 은 하지 않는다.
  정상으로 끝나면(마지막 `return true`) markDirty 한 번, 오류·중단이면 저장하지 않는다(화면에는 남음). 스캔 중 다시 누르면 안내만.
- 멈춤: walk 가 0바이트 사진·동영상을 건너뛴다(`__scanEmptySkipped`, 토스트 '내용 없는 0바이트 사진 N개 건너뜀'). extractImage 는 `EXIF.getData` 대신 같은 판독기
  `EXIF.readFromBinaryFile(await file.arrayBuffer())` 를 try 안에서 — 깨진 JPEG 는 촬영 정보 없이 넘어간다. 4초 안전 시한. 날짜·GPS 판독 결과는 같다(검사 ①이 조립한 EXIF 로 확인).
- 되살림: 정리 표시(v556 photoTombs)를 PC 원본이 있는 기록(handle·파일)에 한해 [경로, 이름, 크기]로도 대조(`hjTombPath*`·`hjTombHide`). 살아 있는 저장 기록이 같은 [경로, 이름, 크기]면 숨기지 않음.
  applyData 는 거르기를 **맞추기 전에** — v556 은 맞춘 뒤 걸러서, 표시된 PC 사본이 남긴 기록(Drive 경로, PC 에 없음)을 먼저 '가져간' 뒤 통째로 빠져 남긴 사진까지 사라졌다(미배포 판에서 발견).
  표시된 저장 기록은 맞추기에서도 뺀다. 스캔 끝(loadProject 뒤)에도 `hjTombHide(state.files, 스캔 전 저장 목록, photoTombs)` 한 번 — _현장.json 이 없어 applyData 를 안 거쳐도.
  토스트 '정리한 사진 N장은 다시 넣지 않음'.
- 엉뚱한 연결: 스캔 전에 폴더 경로만 훑고(`hjScanListPaths` → `window.__scanDiskPaths`, walk 와 같은 건너뛰기, 내용은 안 읽음) 이름 복구 후보의 원래 경로(`_rec.__path`)가 아직 폴더에 있으면
  '옮긴 파일'이 아니라 '사본'이라 물려주지 않는다. 옮긴 파일(원래 경로가 없음)은 종전대로 복구. 경로를 훑는 사이 데모에 들어가면 목록을 비우기 전에 멈춘다(settings-safety A⑩).
- 운영 자료: v556 전에 정리한 사진(11/4 637장·11/5 373장)은 표시가 없다 — 배포 뒤 운영 앱에서 안전판 '복구 직전'(11/6 00:52 스캔 결과 2,400건)과 지금 목록의 차이로 표시를 채운다(안전판 먼저).
  그 전에는 [다시 스캔] 하면 표시 없는 사본이 미배정으로 다시 보일 수 있다(Drive ID·현장은 더 이상 물려받지 않음).
- 핀3곳 hyeonjang-v557-scanfix. 신규 tests/scandup-v557.e2e.js 6/6 — 합성 폴더(실제 폴더 모양) + 검사용 exif-js 2.3.0(tests/fixtures/vendor, MIT, 앱과 같은 판; 없으면 멈춤이 재현 안 됨).
  ① 멈춤·0바이트 안내·깨진 JPEG·EXIF 날짜/GPS → ② 스캔 도중 저장·서버 받기/올리기 0 → ③ 뺀 사본 4가지·남긴 기록·같은 Drive ID 0·현장별 장수 → ④ 옮긴 파일·같은 경로 남긴 기록·표시 없는 압축본 → ⑤ 두 번 → ⑥ 핀.
  기준선 v556(dec599a)·v555(049ea3c)는 ① 에서 HANG(실제 PC 와 같음), 멈춤 파일을 빼면 ② 에서 실패. 변이 no-path 는 ③, no-gate 는 ④ 에서 실패 확인.
  바뀐 옛 검사: photodupsync-v556 변이 기준 문장(거르기 위치 이동)·핀 검사를 'v556 이상·서로 같음'으로.
  전체 run-all(이 컨테이너, 동시 3): 449개 중 444 통과 — 실패 5개(apartment-projects·bathroom-quality-v410·document-select·document-upload·team-workboard)는 기준선 v555 에서도 같다.
  스캔 확인 함수는 `typeof hjScanDefer==='function'&&…` 로 부른다 — 함수 하나만 떼어 도는 단위 검사(relay-queue-preservation).

## 2026-11-06 v556 🪦 정리한 사진 표시(photoTombs) — 중복 정리·삭제한 사진이 다른 기기·옛 저장본 병합으로 되살아나지 않게

- 배경(현장 11/5 실측): 중복 정리로 뺀 사진 기록이 다음에 보면 다시 들어와 있었다(1,514 → 2,111장, 이미 '다시 불러오지 않기'에 오른 Drive 사본 37/44 포함).
  `__removedIds`(idb removed_ids)는 이 브라우저에만 있고 Drive 불러오기 길만 막는다. 빼기 전 자료를 가진 폰·옛 저장본이 `applyData` 병합(기본 = 합치기)으로
  기록을 다시 넣고 저장하면 서버에 실리고, PC 가 그걸 병합해 되살아났다. 같은 날 현장 합치기(가온마을·세종 가온마을 → 세종 가온마을아파트, 케이투커피 → 망월카페)가
  두 폴더의 같은 사진을 한 현장에 모아 '중복으로 보이는' 증상이 커졌다(자료는 대표 요청으로 Claude 가 정리 — 안전판 'Claude 중복 사진 346개 정리 전'·'원본·압축본 중복 27개 정리 전').
- 새 최상위 저장 키 `photoTombs`(여섯 곳 — serializeData·applyData·PAID_SERIALIZED_STATE_KEYS·배열 목록·검사 허용목록 2곳): `[{k,t?,r?}]`, k = `hjTombKey`([경로, 이름, 크기, Drive ID]) JSON,
  t = 뺀 시각, r = 되살린 시각. 유효 = t>r(`hjTombActiveKeys`). 합치기(`hjPhotoTombsSafe`)는 같은 k 의 t·r 을 각각 큰 쪽 — 순서 무관·멱등, 키 순 정렬(유상 왕복 대조), 상한 6000(오래된 것부터).
- 쓰기: `guardedPersistMediaFiles(files,stillCurrent,removedIds,photoJournal,tombOpts)` 5번째 인자 — `{tomb:true}` 면 빠진 기록을 표시, `{revive:true}` 면 다시 넣은 기록의 표시를 끈다.
  표시는 같은 원자 저장에 실리고 성공 뒤에만 `state.photoTombs` 를 바꾼다(실패하면 표시도 없음). 남는 기록과 신원이 같으면 표시하지 않는다(`hjTombUpdate` — 그 사진까지 빠지면 안 됨).
  tomb: saveVerifiedDuplicates(현장이 다른 같은 사진 hjCrossDupMerge 포함)·hjRemoveDriveGhosts·deletePhotoRecordsSafely, 파일 한 개 삭제 창(직접 state.files). revive: restoreDuplicateBatch.
- 읽기: `applyData` 병합 — 들어온 표시를 합치고, 유효 표시 신원의 저장 기록은 들여오지 않고(`window.__photoTombSkipped`), 이 기기에 남은 같은 신원 기록(PC 스캔 (1) 사본 포함)은 뺀다.
  되돌리기(revert, 안전판·드라이브 되돌리기)는 거르지 않고 되살아난 기록마다 r 을 찍는다 — 그 뒤 옛 표시를 든 저장본을 병합해도 유지.
- 옛 판 호환: v555 저장본(키 없음)으로 부팅 → 정상·자료 그대로·저장 성공(⑥). 옛 판 기기는 키를 모르고 저장 때 떨어뜨리지만, 새 판 기기가 자기 표시를 다시 합쳐 싣는다.
  removed_ids(Drive 불러오기 막기)는 그대로 이 기기 전용 — 이번에 공유하지 않았다(남는 기록이 같은 Drive 파일을 쓰는 중복이 많아 Drive ID 단위로 막을 수 없음).
- 핀3곳 hyeonjang-v556-phototombs. 신규 tests/photodupsync-v556.e2e.js 7/7(① 정리 뒤 옛 저장본 병합 → 안 돌아옴 → ② 옛 자료 기기가 새 저장본 병합 → 그 기기 사본도 빠지고 표시 실림
  → ③ 복구함 되살림 → ④ 안전판 되돌리기 → ⑤ 합치기 규칙·남는 기록 보호·상한 → ⑥ v555 저장본에서 올라오기 → ⑦ 핀). 기준선 v555(049ea3c)와 변이 no-skip(병합 거르기 삭제)은 ① 에서 실패 확인.
  바뀐 옛 검사(의도된 변경): health-board·marketing-draft 허용목록에 photoTombs, 최상위 키 41 → 42(as-record·bankimport-v350·bankstmt-v533·completion-links·crew-v357·delay-v347·
  extraprogress-v346·extras-settle·payproof-v348·photo-refs·schedule-safety·vatproof-v349). 전체 run-all(이 컨테이너, 동시 3): 448개 중 실패 5 = apartment-projects·bathroom-quality-v410·
  document-select·document-upload·team-workboard — 기준선 v555(049ea3c)에서도 같은 5개가 실패(이 판과 무관). 관련 옛 검사(photodupclean-v522·estimate-photo-dup-v342·dup-functions·photo-delete·photo-delete-access·
  photo-no-recovery·delete-guard·apo-delete-guard·mobile-docdelete·restore-parity·restore-safety·restore-select·restore-delete-safety·bootrestore-v520·snapshot-guard·snapshot-policy·
  snapshot-restore-guard·snapshot-revert·sync-conflict-preview·relay·relaysync-v530·multi-tab-guard·settings-safety·paid-work-gate·office-ops-conversion(+recovery)·serialized-keys·version-sync·syntax) 통과.
- 배포 뒤 할 일: 11/5 정리분(373장)은 v556 전에 뺐으므로 표시가 없다 — 운영 앱에서 위 두 안전판과 현재 목록의 차이로 표시를 한 번 채운다(같은 `hjTombUpdate`, 안전판 먼저).

## 2026-11-05 v556 사진 탭 같은 사진 쌍 접기 — 폰(서버 자료)에서 사진이 두 장씩 보이던 것 (대표 폰 화면 11/5 13:59)

- 현상: 10/21 탄방동 보일러·분배기 사진마다 카드가 둘 — 왼쪽 '10/21 탄방동 … — 현장 확인필요 · 현장 먼저'(미배정), 오른쪽 '보일러·난방 분배기 확인 (10/21) · 공정 없음'(현장 있음).
  한 사진에 **기록이 둘**(정리된 기록 + 원본 폴더에 남은 기록 = v522 '정리본 사본' 쌍)이고 자료가 폰에도 그대로 가 있어 둘 다 그려졌다. 사진 탭의 markDuplicates(같은 크기 + 2초 안 촬영시각)는 이미 이 쌍을 '중복 의심'으로 셌지만
  "원본 검증 전에는 모두 화면과 배정 대상에 유지" 원칙이라 그대로 보여 줬다.
- 고침(화면만, 자료 불변): `hjPhotoTwinFold(dupSets)` — 의심 묶음마다 대표 한 장(`hjPhotoTwinPick`: 현장 있음 > `_정리완료/` > 작업명·공정 > Drive 연결 > 비교 기준 첫 장)만 묶음(clusterPhotos)에 넣고 나머지는 접는다.
  대표 카드 `.ph-meta` 끝에 `📎 사본 n`(.ph-twin, title 에 접힌 기록의 현장·작업명·폴더). 토글 `#btnTwinToggle` '📎 같은 사진 n장 접음 · 펼치기' — PC 는 요약 줄(photo-bar), 폰은 [도구 더보기] 안(요약 줄 334px 약속·첫 사진 y≤650 을 지키려고).
  `__photoTwinsOpen`(세션) 로 펼치면 둘 다 그리고 배지 없음. '의심 사진 보기'(__showDup)는 종전 그대로 묶음마다 둘 다.
  접지 않는 묶음: 크기 0 또는 촬영시각 없음(날짜 없는 Drive 가상 기록이 크기 0 으로 한 묶음이 되던 것). 한 장짜리도 아님.
  바뀐 옛 검사(의도된 변경): photo-safety-ui(v324) — '의심 중복은 모두 보인다'(칸 3) → '자료 3건 그대로 + 접힌 카드 1(📎 배지) = 칸 2'. photo-delete-access(v340) — 합성 사진 셋의 크기가 모두 70 이라 한 묶음으로 접혀 삭제 단추를 못 찾았다(PR #202 CI 1차) → 크기 70·71·72 로(변이 6/6 여전히 검출).
  **검사 시드 주의**: 사진을 여러 장 심을 때 크기·촬영시각이 같으면 v556 부터 사진 탭에서 한 장으로 접힌다 — 서로 다른 사진이면 크기를 다르게 두라. 안전 원칙(원본 검증 전 정리 금지·배정 대상 유지)은 그대로고 화면만 접는다.
  바뀌지 않는 것: state.files·저장본, '중복 의심 n' 수(전체에서 셈), 현장 없는 사진 수(🧭 추측 배정·🩺 건강 줄·미배정 배지)는 접힌 기록도 센다, 중복 정리 도구(원본 검증)도 종전대로. 현장별 보기는 손대지 않음(쌍의 한쪽은 미배정이라 거기선 겹치지 않는다).
  캐시: markDuplicates 는 매 render 전체에서(_dup 표시 유지), 묶음 캐시 열쇠 = 접은 목록 지문 + '|twins'.
- **(11/5 저녁 보강, 같은 판) PC 에도 중복** — 대표 PC 크롬의 기기 저장본(IndexedDB, 읽기만 — 같은 출처 privacy.html 탭에서 `hyeonjang-db/kv/appState` 를 readonly 로 열어 셈, 앱은 띄우지 않음):
  사진 2,139장 중 같은 크기·촬영시각 쌍 101(모두 2장): 같은 현장 78(정리본 두 폴더 44 — `_정리완료/가온마을` ↔ `_정리완료/세종 가온마을` 31(현장 이름 바꾼 뒤 옛 폴더 사본)·수정타운 11 등 / 정리본 + 원본 폴더 맨 위 34 — 선비마을아파트 1단지),
  한쪽 미배정 7(codex-clipboard-*.jpg ↔ 삼성아파트), **다른 현장 16**(망월카페 ↔ 케이투커피 14, 가온마을 ↔ 세종 가온마을 2). 저장본 파일 기록에는 id 가 없다(불러올 때 붙는다) — 저장본을 셀 때 id 로 묶지 말 것.
  보강: ① 서로 다른 현장 두 곳의 쌍은 **접지 않고** 두 카드 모두 `⚠ 다른 현장에도: X`(`data-twin-cross`, 배정 오류라 대표가 골라야 함) ② **현장별 보기도 접는다** — 전체 사진에서 묶어(`hjPhotoTwinGroups`, 표시 플래그 안 건드림) 같은 현장 쌍은 대표 한 장 + 📎(`.ph-twin-ov`, 사진 위 오른쪽 아래), 머리 '현장 사진 · n' 은 접은 수, 같은 `#btnTwinToggle` ③ 대표 고르기에 '그 현장 이름 폴더(_정리완료/<현장>/)' +3 — 옛 이름 폴더 사본이 아니라 지금 이름 폴더 것을 남김.
  PC 실자료 모의(읽기만): 사진 탭 2,139 → 2,054 카드(85장 접힘), ⚠ 32카드(16쌍), 현장별 보기 가온마을 31·선비마을 1단지 34·수정타운 11·용전신동 1·케이투커피 1 접힘.
- 서버 자료 쪽 다음 후보(백로그): PC 의 v522 '중복 사진 원본만 남기기'로 쌍을 실제로 정리하면 접을 것도 없어진다 — 폰은 원본을 못 읽어 그 도구를 못 쓴다. 그 도구는 원본 바이트를 이 기기 복구함에 128MB 까지만 보관하므로 HEIC 85장(약 200MB+)은 한 번에 안 될 수 있다 — 현장별로 나눠 정리.
- 핀3곳 hyeonjang-v556-phototwins. 신규 tests/phototwins-v556.e2e.js 6/6(① 폰 접힘·배지·title·중복 의심 수·자료 불변 → ② 도구 더보기 토글 펼침/접음·의심 사진 보기 → ③ 규칙(크기 0·촬영시각 없음·대표 순서·현장 이름 폴더) → ④ PC 토글·선택 모드 → ⑥ 다른 현장 쌍 ⚠·현장별 보기 접힘/토글 → ⑤ 핀).
  기준선 v555(049ea3c)와 변이 nofold(접기 끔)는 ① 에서 실패 확인. 관련 옛 검사(사진 탭 32개: photogrid-v549·photo-first-screen·photoassign-v523·photofill-v545·photo-suggest·photodupclean-v522·mobile-tap-table·mobile-screen-layout·nav5-v550·dash-cards·healthline-v524 등) 통과 — PR CI 가 전체.

## 2026-11-05 v555 🗂 증빙 묶음 — 발행한 간이영수증을 문서로 담기 · [지금 생성] 새 번호 안내 (리허설 r1-11 관찰 2건)

- 배경: 11/5 리허설 r1(누수 하루) 11단계. ① 앱이 발행한 간이영수증(MM-…)이 보험용 증빙 ZIP 에 번호만(06_수금발행기록.xlsx) 들어가고 문서는 "서류 만들기에서 다시 뽑으세요"였다.
  ② 6단계에서 LR-…-01 을 발행했는데 ZIP 의 [지금 생성]이 같은 날 LR-…-02 를 하나 더 발행해 둘 다 담겼다(보험사가 두 번호를 받는다).
- ① `hjEvidencePayRcptHtml(p,r)`: 발행 기록(p.docs payrcpt — no·purpose·name·ref=입금 줄 id)과 그 입금 줄(날짜·금액·방법)로 `payRcptHTML` 을 그대로 불러 `03_영수증/간이영수증_<번호>.html` 로 담는다(금액 숨김이면 종전대로 안 담음).
  입금 줄이 없으면 기록 이름의 '…원' 금액으로, 그것도 없으면 안 만들고 빠진 것에 번호(만들어 내지 않는다). 품목·입금자명·QR·안내 문자 동의 줄은 기록에 없어 빈칸·없음 — 00_목록 `[참고]`(새 칸 plan.infos) 와 화면 '참고:' 줄에 적는다.
  문서 안의 고객명·연락처는 명세서·청구서·보증서와 같은 규칙(문서 원문 그대로, 00_목록만 가림). 저장 모양 변화 없음(계획은 읽기 전용, 묶음 기록 'evidence' 종전 그대로).
- ② [지금 생성]은 설계대로 늘 새 번호다(PDF 는 기기에 남지 않는다 — v422; 발행 때 적은 조치·소견 글도 기록에 없어 같은 번호로 똑같이 다시 만들 수 없다). 대신 누르기 전에 알 수 있게:
  체크 옆 `hjEvidenceLeakNoHint` — '새 번호 LR-…-02 로 발행됩니다(이미 발행한 LR-…-01 과 다른 번호)', 계획 경로 `04_보고서/누수보고서_<새 번호>_(지금 생성).pdf`, 참고 줄 '내용이 같다면 보험사에는 하나만 보내세요',
  끄면 빠진 것 줄에 발행 번호와 '보낸 PDF 를 그대로 쓰려면 받은 파일을 함께 보내세요'. 같은 번호로 다시 받기(발행 입력 보관)는 저장 모양이 바뀌는 일이라 백로그 [결정 필요]로.
- 바뀐 옛 검사(의도된 변경): evidence-v427 — 세무사용 묶음 파일 14 → 15(간이영수증 html), 03_ 목록·ZIP 키·화면 '파일 N개'. 보험용 금액 숨김(11개)은 그대로.
- 핀3곳 hyeonjang-v555-evidencefix. 신규 tests/evidencefix-v555.e2e.js 4/4(① 세무사용 계획·html 내용·참고·00_목록·읽기 전용 → ② 입금 줄 없는 기록·빈 기록·금액 숨김·ZIP 실제 포함·묶음 기록 → ③ 발행 LR 있을 때/없을 때 안내 3곳 → ④ 핀).
  기준선 v554(f3d1ae3)와 변이 no-rcpt(담기 삭제)는 ① 에서 실패 확인. 관련 옛 검사(evidence-v427·doccenter-v433·expenseocr-v435·insurance-v442·leakreport-v422·leakwarranty-v423·leakquote-v421·leaksms-v424·pay-receipt·payproof-v348·
  receipt-project·rehearsalfix-v449~451·retention-v447·taxissue-v428·warrantycare-v438) 통과. 전체 run-all(이 컨테이너, 동시 2): 결과는 보고\작업일지_20261105_v554-v555.md.
- 검사 시드 주의: 견적을 심을 때 `syncQuoteToProject` 를 **files 를 다 채운 뒤** 불러야 한다 — 저장본 복원이 견적마다 가상 견적 파일을 기대해, 없으면 발행 기록 저장(durableLocalMutation)이 'paid exact saved file count conflict' 로 조용히 실패한다(토스트만).

## 2026-11-05 v554 데모 고침 4건 + leak.html 칩 44px — 수요일 품질 점검(보고\웹앱_테스트_20261104.md)이 찾은 P2

- 배경: 11/4~5 수요일 품질 작업(운영 v553 폰·PC 점검 + 전체 검사 + 리허설 r1)이 찾은 고칠 것 중 앱 쪽 5건을 한 판에. 기능 추가 없음, 저장 모양 변화 없음(데모 자료는 저장되지 않는다).
- ① **데모에 들어가면 '⚠️ 다른 탭이 더 최근에 저장했습니다' 가짜 띠**: 자료 없는 새 기기에서 부팅 4~5초 안에 [예시 넣기]를 누르면 났다. 원인 — 부팅 시더(`taxCalendarEnsure` 4.0s·`coworkSchedEnsure` 4.5s)가
  `markDirty` → `persistLocal` 800ms 타이머를 걸고, 타이머가 데모 진입 **뒤**에 실행되면 `guardedPersistCurrentState()` 가 `state._demo` 라 `false` 를 돌려주는데 `persistLocal` 은 그 `false` 를 '다른 탭 충돌'로 읽어
  `__tabStale=true` + 띠. `loadDemo` 는 실제 자료가 있는 분기에서만 `clearTimeout(__idbSaveTimer)` 를 했다. 고침 — 타이머 안에서 `state._demo` 면 조용히 끝(`__hjLocalSavePending=false`), 그리고 `state._demo=true` 직전에
  분기와 무관하게 `clearTimeout(__idbSaveTimer);__hjLocalSavePending=false`(데모 끝내기 새로고침 때 창 닫기 경고도 안 뜨게). 데모 중 자료 손상은 원래 없었다(hjSnapshot·persist 모두 데모 거부).
- ② **데모 띠(#hjDemoBar, fixed top)가 머리를 덮음**: PC 1280 에서 로고·[전체 보기]·검색칸·🌙 윗부분, 폰에서는 경고 띠와 겹쳐 머리 전체. `hjTopBarsSync()` 가 띠 아래 y 를 `--hj-topbars` 로 두고
  `header{margin-top:var(--hj-topbars,0px)}` + sticky `top:var(--hj-topbars,0px)`(폰·PC 규칙 둘 다). 데모 띠가 있을 때만 잰다 — 경고 띠(#hjTabWarn) 혼자일 때의 화면은 종전 그대로(옛 검사 좌표 보존). 띠 위치는 hjDemoBarPosition(경고 띠 아래) 그대로.
- ③ 확인창 문구 '가상 현장 3곳' ↔ 실제 4곳 → `HJ_DEMO_PROJECT_COUNT`(=4, loadDemo 위) 로. 시드와 어긋나면 demofix-v554 ③ 이 잡는다.
- ④ 데모 '견적 작성'(state.quotes) 0건이라 견적 협상·유사 견적·계약 검토·공정표 생성이 데모에서 토스트만 띄웠다 → 데모 시드에 quotemaker 모양(newQuote) 견적 2건: 성수동 사무실(상담 단계, PDF 견적서와 같은 8,500,000 — 부가세 별도)·
  은행동 한빛아파트(견적서 파일 없는 현장). `syncQuoteToProject` 는 부르지 않는다(가상 견적 파일이 생기면 파일 17·견적·정산 합계가 바뀐다 — demo-v462 토스트 검사). 토스트 끝에 '· 견적 작성 2건'. 데모는 저장되지 않으므로 실제 quotes 는 [데모 끝내기] 새로고침으로 돌아온다(settings-safety).
- ⑤ leak.html 한 글자 칩('벽') 42.9px < 44px — `.chip` 에 `min-width:44px`(leak.css). leakintakeweb-v431 이 로컬에서 떨어지던 원인(CI 글꼴에서는 통과했었다).
- 핀3곳 hyeonjang-v554-demofix. 신규 tests/demofix-v554.e2e.js 6/6(① 타이머가 데모 안에서 실행·loadDemo 실제 길 → ② 폰·PC 머리가 띠 아래·검색칸 눌림·스크롤 뒤 sticky → ③ 확인창 N → ④ 견적 2건·4개 창·파일 17·토스트 → ⑤ 칩 44 → ⑥ 핀).
  기준선 v553(f911fe1)과 변이 timer(타이머 데모 가드 삭제)는 ① 에서 실패 확인. 관련 옛 검사(app-version·demo-banner·demo-v462·demo3·demomonth·demotour·demotour2·tour2col·tour6·headerui-v546·leakintakeweb-v431·leakintake-v419·
  mobile-screen-layout·mobile-more-tools·mobile-todo-nav·multi-tab-guard·nav5-v550·ownertodo-v460·settings-safety·stalelock-v534) 통과 — 아래 v555 절의 전체 검사 결과도 함께.
- 리허설 대본(`리허설\rehearsal-r1.js`, PC)이 v550 하단 5칸 개편 전 버튼(`[data-mnav="dashboard"]`·`[data-mnav="__todo"]`)을 눌러 12/12 첫 클릭에서 멈추던 것은 대본 쪽을 고쳤다(저장소 밖) — 대시보드 = `#hjLogoHome`, 할 일 = `myWorkView()`.

## 2026-11-03 v553 운영 대시보드 맨 위에 달력 (현장 요청 11/3) + 달력 날짜 숫자 대비

- 요청: 폰 첫 화면(운영 대시보드) 사진과 함께 "운영 대시보드 맨 위를 캘린더를 위로 올려줘". 종전 맨 위는 📅 오늘 일정 → ✅ 오늘 현장 업무(벤토) 순.
- `hjDashCalendarHTML()` = 캘린더 탭과 같은 `calendarHTML()`(v551 칸마다 일정 제목)을 `#hjDashCal`(data-dash-cal)로 감싸 `viewDashboard` 맨 앞(`hjDemoTourHtml()` 다음)에.
  순서: 달력 → 📅 오늘 일정 → 벤토 → 나머지 종전 그대로. 날짜 있는 일정이 하나도 없으면 안 그린다(빈 달력이 첫 화면을 차지하지 않게).
  현장 0곳 첫 화면(드라이브 불러오기 안내, 일찍 return 하는 갈래)은 손대지 않았다.
- 누르기: 대시보드 달력의 날짜(마우스·Enter) = `__calSelDate`·`__calYM` 를 그날로 두고 `hjGoTab('schedule')` — 캘린더 탭에서 그날 일정만 목록(위임 처리기의 `d.calday` 갈래, 대시보드일 때만).
  ‹ › 오늘 은 종전 `calNav` 그대로라 대시보드에 머문 채 달만 넘기고, 캘린더 탭과 같은 달을 쓴다.
- 대비(첫 화면이 되니 같이 고침, CSS 만): 밝은 화면 오늘 숫자 var(--clay) → #0b4ea2(연파랑 오늘 칸 위 3.9 → 6.5), 일요일 숫자·요일 #d04545 → #c03838(4.2 → 5.1);
  어두운 화면 오늘 숫자 #9cc8ff(3.6 → 7.2)·오늘 칸 칩 시각 #9cc8ff(4.0 → 5.2), 고른 칸이 토·일이어도 흰 숫자(요일색이 이기던 것).
- 핀3곳 hyeonjang-v553-dashcal. 신규 tests/dashcal-v553.e2e.js 5/5(폰 순서·첫 화면 안·칸 제목 → PC·어두운+큰 글씨 대비 → 날짜 누르기/Enter → 캘린더 탭 그날·‹ ›·오늘
  → 일정 0건·날짜 없는 일정만·현장 0곳 → 핀). 기준선 v552(8ed1845)는 ① 에서, 변이 stay(날짜 누르면 대시보드에 머묾)는 ③ 에서 실패 확인.
  대시보드 위치에 민감한 기존 검사(bentodash-v547·dash-cards·watch-card·mobile-screen-layout·mobile-field-flow·mobile-tap-table·healthline-v524·headerui-v546·
  moneyboard-v548·demotour-v467·nav5-v550·leakintake-v419·darkcards-v453·numwrap2-v542·uiux)와 달력 검사(calnames-v551·calsend-v552·multiday-v354·menu-schedule·schedule-safety·ics-save) 모두 통과.

## 2026-11-03 파수꾼 watch-v4 — 구글 캘린더에는 작업 일정만 (💰 수금·금액 제외) · 앱 판 그대로(v552)

- 요청(현장, 11/3): 매일 아침 구글 캘린더에 꽂히는 `[파수꾼]` 일정에 "금액·수금 내용은 안 오게, 작업 일정 관련으로". 받은 화면은 '🔔 방치 26' — 21일 넘게 조용한 현장 26곳 목록이 전부였다.
- `apps-script/Watchdog.gs` watch-v3 → watch-v4(서버 파일만, index.html 변경 없음):
  · 캘린더 본문 = ■ 오늘 작업 · ■ 내일 작업(없으면 '잡힌 작업 없음') · ■ 다가오는 작업(모레~7일, 12건까지) · ■ 밀린 AS. 줄 = 시각(없으면 종일)·작업·현장·담당,
    여러 날 공정은 이어지는 날에도 'N/M일째'(앱 v354 와 같은 셈 — 일요일 제외·완료 보고면 끝, `watchSpan_`·`watchContOn_`), 공정표 꼬리 '(N일차 시작)' 뗌.
  · 작업 일정이 아닌 것은 어디에도 안 넣는다(`watchWorkOk_`): 제목이 💰 로 시작하거나 수금·입금·잔금·계약금·중도금·미수가 든 일정, 세금 자동(`_taxAuto`), 앱이 넣은 개인 일정(`sourceUid`). 금액도 안 쓴다.
  · 제목 = '📅 오늘 작업 N · 내일 N' / 없으면 '📅 다음 작업 M/D(요일)' / '🔧 AS n'. 조용한 날(`watchQuiet_`) = 오늘·내일 작업과 밀린 AS 가 없을 때 — 월요일만 보낸다(예전 규칙).
  · 보증 만료·방치 현장은 계산은 그대로(시트 현황판 칸) 두고 캘린더·메일 본문·제목에서만 뺐다 — 스크립트 속성 `WATCH_SECTIONS=all` 이면 예전처럼 붙는다.
- 서버 보호: tests/office-ops-server-isolation.check.js 는 apps-script/ 를 기준선(19657c3)에 묶는다. 이번 Watchdog 변경은 사용자 요청·승인으로
  **정확한 본문 SHA-256 하나만** 허용(`approvedWatchdogV4Sha256`) — 한 글자라도 다르면 막히는 변이 검사도 넣었다. README_APPS_SCRIPT.md(보호 파일)는 고치지 않았다 — 설명은 Watchdog.gs 머리와 여기.
- **운영 배포는 따로**: 운영 Watchdog 는 로컬과 다르다(2026-09-13 기록). 이 커밋은 저장소만 바꾼다. 운영 반영은 Apps Script 편집기에서 사람이 Watchdog.gs 를 바꾸거나(먼저 운영 본문 보관),
  PC 의 운영 원본 보관본과 비교해 최소 변경으로. 시간 트리거는 HEAD 코드를 돌리므로 저장만 하면 다음 아침부터 적용되고, 웹앱(중계) 배포 버전은 그대로다.
- tests/watchdog.unit.js 21/21: 기존 시험 3개를 새 기본에 맞춤(본문 보증 절은 'all' 에서만, 조용한 날 문구·제목) + 신규 4개(💰·세금·개인 일정 제외와 금액 없음, 여러 날 공정, work/all 절, 제목).
  `process.exit` 뒤에 있어 한 번도 안 돌던 '미수금 경보는 되살아나지 않는다' 시험을 앞으로 옮기고 없는 `seed()` 호출을 고쳤다.

## 2026-11-03 v552 📅 작업자 캘린더로 보내기 — 한 달 일정을 골라서·전체로 .ics (현장 요청 11/3) + notefilter 날짜 흔들림 고침

- 요청: "이번 달 일정을 선택해서 보내기·전체 보내기로 작업자 삼성·아이폰 캘린더에 공유 — 카톡으로 보낼 것". 📤 일정 공유(v356)는 오늘·이번 주 같은 범위를 통째로만 .ics 로 보냈다.
- 들어가는 곳: 일정표 달력 아래 [📤 N월 일정 작업자 캘린더로](`#schCalSend`, 보고 있는 달) · 📤 일정 공유 창 [📅 한 달 일정 골라서 작업자 캘린더로](`#shMonth`, 그 범위의 달 — ‹ 뒤로 = 공유 창).
- 창(`hjSchCalSendView`): ‹ › 달 옮기기 · 그달에 걸친 팀 일정(`hjSchMonthRows` — 💰·세금 자동·앱이 넣은 개인 일정 `sourceUid` 제외, 지난달에서 이어지는 여러 날 공정 포함)을
  날짜·시각 순 체크 목록으로(처음엔 전부 체크) · [👤 담당] 칩(그 사람 담당만 체크) · 모두 선택/해제 · [📅 선택한 N건 보내기](0건이면 잠김) · [📅 전체 M건 보내기](체크와 무관) ·
  [💬 받는 법 안내 글](삼성·아이폰 넣는 순서·달·건수·문의 — `kakaoShareText`, 안 되면 복사). 저장하는 것 없음, 자동 발송 없음.
- 파일(`hjSchCalSendItems`): 📤 일정 공유와 같은 꼴(여러 날 공정은 날마다 하나 `id-dN`, 고객 이름·전화·작업 보고 없음, 주소·메모 있음). 메모는 줄·' / '·' · ' 토막으로 나눠
  출입 번호처럼 보이는 토막(`hjLooksLikeAccessCode`)을 빼고 ' · ' 로 잇는다(`hjAccessScrub`) — 출입정보는 다른 기기로 퍼지지 않게(앱 원칙). 뺀 곳이 있으면 알림.
  예전 공유 길(📤 일정 공유 글·.ics)은 그대로라 거기 메모는 아직 거르지 않는다(후속 후보). 파일 이름 `만물인테리어_YYYY년M월_작업일정_N건.ics`.
- 보내기 = `saveICSToPhone`: 파일 공유가 되면 공유 시트(→ 카카오톡), 안 되면 내려받기(→ 카톡 대화방에 파일로). PC·안드로이드 크롬은 .ics 를 공유 시트로 못 넘겨 내려받기가 된다.
  알림 글만 `opts.shareMsg`·`opts.saveMsg` 로 작업자용으로 바꿨다(안 주면 예전 '내 폰 캘린더' 글 그대로).
- 받는 쪽(삼성 캘린더·아이폰 캘린더)에서 파일을 넣는 실제 순서는 실기기로 확인하지 못했다 — 안내 글은 일반적인 순서. 같은 파일을 두 번 넣으면 폰 캘린더에 겹칠 수 있다.
- 같이 고친 것: tests/notefilter-v475 — v504 '📅 이번 달' 칩은 보고 일부만 이번 달일 때만 생겨, 매달 1~5일에는 5~1일 전 합성 보고가 두 달로 갈려 칩이 하나 늘었다
  (aria-pressed 9개 ≠ 8개, ②의 '칩 없음'도 1~2일에 깨짐). v551 CI(11/3)가 이것 하나로 떨어졌다. 시험 안의 오늘을 2026-10-20 으로 고정(localDate 가로챔) — 앱 코드는 그대로, 변이 no-filter 는 여전히 실패.
- 핀3곳 hyeonjang-v552-calsend. 신규 tests/calsend-v552.e2e.js 7/7(일정표 단추 → 창 → 고르기 → 선택 보내기(내려받기·공유 두 길, 출입 번호 토막·고객 정보 없음) →
  전체·달 옮기기·안내 글 → 공유 창에서 → 폰 390 → 핀). 기준선 v551 은 ① 에서, 변이 no-scrub(토막 빼기 삭제)은 ③ 에서 실패 확인.
  옛 검사는 고치지 않았다(notefilter 제외): schshare-v356·ics-save·ics-import·team2-v444·crew-v357·uiux·mobile-tap-table·mobile-more-sweep·mobile-screen-layout·mobile-field-flow 등 로컬 통과.

## 2026-11-03 v551 달력 칸에 그날 일정 제목 — 날짜별로 보이는 일정표 (현장 요청 11/3)

- 문제: 일정표(폰 '캘린더') 달력 칸에 점(●·숫자)만 있어 무슨 일인지 날짜를 하나씩 눌러 봐야 했다. PC 는 131px 정사각 칸이 거의 비어 달력만 760px.
  거래처가 보내는 월간 일정표(날짜 칸에 '철거·방수·타일' 이 적힌 표)처럼 칸만 봐도 보이게 해 달라는 요청.
- 바꾼 것(`calendarHTML` + `hjCalEvItems`·`hjCalEvHTML`·`hjCalEvNames`·`hjCalEvLabel`·`hjCalNarrow`, 읽기 전용):
  · 칸마다 그날 시작하는 일정 제목 — 시각 순(종일 먼저, 아래 목록과 같은 순서). PC 는 앞에 시각(`<b>`), 폰은 시각 없이. 공정표 꼬리 '(N일차 시작)' 은 뗀다.
  · 여러 날 공정의 이어지는 날(v354 `hjSchContDates`, 일요일 제외)은 맨 위에 '↳ 제목' 점선 칸 — 예전 옅은 막대(`.cal-cont`)를 이 칸이 이어받았다(클래스 이름 그대로).
  · 줄 수: PC 3줄 · 폰(모바일 모드 또는 ≤720px) 2줄. 넘치면 마지막 줄이 '+N건'. 남는 줄은 첫 일정이 써서 하루 한 건이면 제목이 PC 3줄·폰 2줄로 접힌다
    (`-webkit-line-clamp` 인라인, `.cal-ev.ml`). PC 는 낱말 단위(keep-all), 폰은 글자 단위 줄바꿈(keep-all 이면 칸 폭 네 글자에 첫 낱말 하나만 쓰고 끝났다).
  · 완료 보고 `.rep`(초록 바탕)·긴급 `.urgent`(빨강 바탕)·고른 칸은 흰 칸에 어두운 글자. 어두운 화면 색 따로(대비 4.5↑ 검사).
  · 칸 높이: 정사각(aspect-ratio:1) → PC min-height 88px(달력 약 760 → 600px), 폰 52px(약 356 → 390px).
  · 화면읽기: 칸 aria-label = 종전 '…일 일정 N건 이어지는 공정 N건' 뒤에 ': 제목 3개(24자 자름) 외 N건'. 제목 칸(`.cal-evs`)은 aria-hidden, 제목 칸마다 `title`(마우스를 올리면 전체 제목).
  · 날짜 누르기(그날만 아래 목록)·아래 목록(날짜별 묶음)은 그대로. 점(`.cal-dot`) 마크업·CSS 는 지웠다.
- 같이 고친 옛 결함: 고른 칸에 마우스가 머물면 `.cal-cell:not(.empty):hover` 흰 바탕이 이겨 흰 날짜 숫자가 안 보였다 → `.cal-cell.sel:not(.empty):hover` 도 파랑.
  어두운 화면 고른 칸(#3a8bf0)의 흰 숫자 대비 3.5 → 고른 칸만 #1d6fe0(4.8).
- 핀3곳 hyeonjang-v551-calnames. 신규 tests/calnames-v551.e2e.js 5/5(PC 칸 제목·3줄·+N·↳·완료·긴급·aria·안 잘림·높이 → 날짜 누르기·고른 칸 대비(마우스 올린 채) →
  폰 → 어두운+큰 글씨 2단계 폰·PC → 꺾쇠·따옴표는 글자·핀·오류·외부 쓰기). 기준선 v550 과 변이 dots(칸 제목 그리기 삭제)는 ① 에서 실패 확인.
- 옛 검사는 고치지 않았다(multiday-v354 의 '이어지는 날 .cal-cont 있음/없음' 은 이어지는 칸이 같은 클래스라 그대로 통과). 로컬 통과: multiday-v354·darkcards-v453·uiux·
  leakintake-v419·nav5-v550·menu-schedule·mobile-nav-badges·mobile-nav-scroll·schedule-add-prefill·schedule-safety·schshare-v356·ics-import·ics-save·crew-v357·prep-check·
  rehearsalfix-v449·team2-v444·mobile-screen-layout·mobile-field-flow·mobile-tap-table(새 검사·multiday·tap-table·screen-layout·nav5 는 CI 글꼴 흉내로도).

## 2026-11-01 v550 폰 하단 5칸 — 현장 · 캘린더 · [카메라] · 정산 · 설정 + 어두운 화면·큰 글씨 대비 마감 (대표 PDF 10번)

- 하단 메뉴(#mobileNav) 6칸 → 5칸. **옛 칸을 이름만 바꿔 이었다**(새 화면 없음): 현장 = `photos`(현장사진, 미배정 배지 그대로·접근성 이름 '현장사진') ·
  캘린더 = `schedule`(일정표, 오늘 일정 배지, 접근성 이름 '캘린더') · 카메라 = `__camera`(가운데 동그라미) · 정산 = `estimates`(견적·정산 탭, 새 칸) · 설정 = `__more`(더보기 시트 그대로).
- **빠진 두 칸의 길**(대표 PDF 에 자리가 없어 이렇게 정함 — 대표 확인 필요):
  · 대시보드(첫 화면): 머리 '현장.' 글자(`#hjLogoHome`, role=button·Enter/Space)와 설정 바로가기 맨 앞 [📊 대시보드]. 앱을 열면 처음 화면은 종전대로 대시보드.
  · 내 업무(예전 [오늘 할일] = `myWorkView`, 다른 입구가 없던 창): 설정 바로가기 둘째 [✅ 내 업무](`tab:'__mywork'` — 탭이 아니라 지금 화면 위에 창, 닫으면 [설정]으로 초점)
    + 폰 캘린더 위 [✅ 내 업무](`#schMyWork`). 한 번 누르던 것이 두 번이 됐다.
  · 되돌리려면 #mobileNav 마크업만 바꾸면 된다(`__todo`·`dashboard` 처리 코드는 그대로 남겨 둠).
- 다크·큰 글씨 마감: 폰 어두운 화면 + 큰 글씨 2단계에서 하단 글자 대비·안 잘림·배지·v549 큰 단추, 네 탭(현장·캘린더·정산·대시보드) 가로 넘침 0,
  PC 어두운 화면 + 큰 글씨 2단계에서 v546 캡슐·v547 칩·메모·v548 칸·눈금 대비 4.5↑ 를 신규 검사로 고정 — 이번에 고칠 곳은 나오지 않았다.
- 바뀐 옛 검사(의도된 메뉴 변경): mobile-todo-nav(6칸 → 5칸 순서·글자, 내 업무는 설정 바로가기로, 바로가기 6 → 8, 변이 route 는 새 길을 막게),
  my-work·shared-todo(내 업무 여는 길 = 설정 → 내 업무, 닫으면 초점 [설정]), mobile-nav-badges(일정 접근성 이름 '일정표' → '캘린더'), leakintake-v419(대시보드 = 머리 글자).
  mobile-todo-nav 변이 route·quote-shortcut 은 여전히 실패 확인.
- 핀3곳 hyeonjang-v550-nav5. 신규 tests/nav5-v550.e2e.js 5/5(다섯 칸·44px·가운데 카메라·배지·정산 → 대시보드·내 업무 길·머리 글자 → 폰 어두운+큰 글씨 →
  PC 어두운+큰 글씨 → 소스·핀). 기준선 v549 와 변이 no-settle(정산 칸 삭제)은 ① 에서 실패 확인.
- 마감 중 고친 것(같은 판): ① 폰 사진 탭 첫 화면 — CI 글꼴에서 첫 사진 y=661(>650). 접힌 🪜 공정 관리 단추를 v549 큰 단추 줄 끝으로 옮겨(`hjPhotoTopActionsHTML(...,phaseToggle)`,
  같은 `#btnPhaseBarToggle`·같은 위임, 큰 줄이 없을 때만 종전 접힌 공정 줄) 첫 사진 77px 위로. 펼치면 종전 펼친 공정 줄(큰 줄에서는 빠짐, id 하나).
  ② 폰 2열 묶음 자리 짐작 — `.cluster{content-visibility:auto;contain-intrinsic-size:auto 420px}` 그대로면 2열로 커진 화면 밖 묶음이 다음 묶음 머리와 겹쳐 재지고
  (CI mobile-tap-table '버튼 겹침 1건': 공정 ▾ ↔ 주소 조회) 스크롤 때 자리가 튄다 → 폰은 묶음마다 `__clEst`(머리·GPS·추천 줄·사진 줄 수)로 넉넉히 인라인 지정.
  ③ 설정 바로가기 두 칸 설명을 짧게(칸 높이 84px 로 다른 칸과 같게). ⑤ 큰 글씨 1·2단계에서는 큰 단추 둘 반반 + 🪜 아랫줄 가득, 글자는 줄바꿈(잘림 0 — nav5 ③ 이 잰다). ④ 신규 검사 10개 shot() 끝 `//` 주석이 한 줄 함수의 `}` 를 먹어 문법 오류 —
  66262e5 CI 에서 10개가 0.0초 실패, 다음 커밋에서 고침(검사 판정과 무관한 사진 찍기 줄).
- 옛 검사 더 고친 것: mobile-field-flow(더보기 첫 높이 기준 1000 → 1150 — 바로가기 한 줄 늘어 약 1,050px, 다 펼치면 수천 px), mobile-screen-layout(대시보드는 머리 글자, 정산 칸도 훑음),
  recv-entry(일부 입금 저장 150ms 뒤 뜨는 '🧾 입금 확인증' 창을 보고 닫고 넘어감 — v543 원자 저장이 비동기라 ⑧ 의 입금 창을 늦게 덮었다. amount-sign 과 같은 원인).
- CI 글꼴 흉내: `fontconfig` 를 DejaVu·Liberation·FreeFont·WenQuanYi·Noto Color Emoji·IPA·TLWG·Unifont 만(+ /etc/fonts/conf.d)으로 — Playwright `--with-deps` 와 같은 묶음.
  이걸로 CI 만의 실패(photo-first-screen y 661, mobile-tap-table 겹침)를 로컬에서 그대로 재현했다. 앞으로 폰 화면 높이·겹침 검사는 이 설정으로도 돌려 볼 것.
  회귀: 전체 run-all(로컬 3동시) — 환경 문제 6개(apartment-projects·bathroom-quality-v410·document-select·document-upload·leakintakeweb-v431·team-workboard: 다운로드 한글 파일 이름·글꼴 폭, CI 는 통과)
  밖에서 이번 판 때문에 바뀐 3개(mobile-field-flow·mobile-screen-layout·recv-entry)를 고친 뒤 통과. CI 글꼴 흉내로 photo-first-screen·mobile-tap-table·photo-suggest·photoassign-v523·
  photofill-v545·photogrid-v549·mobile-friendly-ui·mobile-field-flow·nav5-v550·mobile-screen-layout·mobile-todo-nav·recv-entry·numwrap2-v542·bentodash-v547·moneyboard-v548 통과.

## 2026-11-01 v549 폰 사진 탭 — 사진 2열 격자 · 📍 위치 배지 · 위쪽 큰 단추 줄 [🧭 추측 배정][🧩 공정 채우기] (대표 PDF 9번) + OfficeOps 부팅 대기

- 폰(`__narrow` = 모바일 모드 또는 폭 720px 이하) 요약 줄 바로 아래 `hjPhotoTopActionsHTML(unN,fillN,sureN)` — 있던 단추 그대로 같은 id:
  `#btnSuggestReview`(v523 🧭 추측 배정 보기) · `#btnPhotoFill`(v545 🧩 공정·작업명 빈칸 채우기). 반반 한 줄, 하나면 한 줄 가득, 할 일 없으면 줄 없음.
  🧭 는 폰 요약 줄에서 빠졌다(줄이 66→45px) — 그래서 큰 줄(44px+여백)을 더해도 첫 사진 y≤650(photo-first-screen 실측 598→627). ✨ 추천 일괄은 요약 줄 그대로(photo-suggest).
  PC 는 종전 그대로(요약 줄 단추, 큰 줄 없음).
- 사진 칸 2열: `body.mobile-mode .cluster-body` 와 `@media(max-width:720px)` 에서 `repeat(2,minmax(0,1fr))` — 390 에서 칸 105→163px(현장을 알아보게).
  PC 는 auto-fill 그대로. 현장별 보기(.phase-group)는 모바일 모드에서만 2열.
- 📍 위치 배지: `hjPhotoGpsBadge(p)` — `hjPhotoHasGps` 인 사진만, 칸 왼쪽 아래(선택 네모 왼쪽 위·⋯ 오른쪽 위와 안 겹침), 누르는 것 없음. 사진 탭 칸(photoCell)만.
- OfficeOps: `officeOpsCall` 이 주소·토큰이 비었을 때 `window.__hjOfficeOpsBootDone` 을 먼저 기다린 뒤 '연결이 필요합니다' 를 판단 — v547 CI 에서
  office-ops-conversion-recovery 가 새로고침 직후(복원만 끝남) officeOpsLoad 를 불러 두 번 연속 막혔다(로컬은 통과). 부팅은 officeOpsCall 을 안 불러 서로 기다리지 않는다.
- 바뀐 옛 검사(의도된 화면 변경): photoassign-v523 폰 단추 글자 '🧭 10' → '🧭 추측 배정 10장'(+ 큰 줄 안), photofill-v545 폰 '#btnPhotoFill 0개' → '요약 줄 안 0개 · 큰 줄 안 1개'.
- 핀3곳 hyeonjang-v549-photogrid. 신규 tests/photogrid-v549.e2e.js 5/5(요약 줄·큰 줄 반반·2열·배지·첫 사진 → 두 창·자료 불변 → 하나·없음·600 PC 모드·어두운 대비 →
  PC 그대로·OfficeOps 부팅 대기 → 소스·핀). 기준선 v548 과 변이 three-col 은 ① 에서 실패 확인. 현장 이름이 길면 묶음 머리 select 가 다음 줄로 가 +29px(이번 판과 무관, 종전 그대로).
  회귀(사진·폰 51개 + OfficeOps): photo-first-screen · photo-suggest · photoassign-v523 · photofill-v545 · photo-order · photo-audit · phototags-v454 · worklabel-v405 ·
  photo-tools-select · photo-safety-ui · photodupclean-v522 · photo-intake-safety · photo-location · photo-original-keep · photo-refresh-search · photo-report(·media·output) ·
  photo-source-status · photo-no-recovery · mobile-friendly-ui · mobile-nav-badges · mobile-nav-scroll · mobile-todo-nav · mobile-photo-upload · mobile-screen-layout ·
  mobile-more-sweep · mobile-more-tools · mobile-back · mobile-list · mobile-tap-table · mobile-office-connect · my-work · shared-todo · document-estimate-ui · menu-schedule ·
  geocode-label · media-intake · media-safety · media-batch-audit · chatphoto-v528 · leakdetect-v420 · apartment-units · project-scan-order · shareinbox-v416 · team2-v444 ·
  video-files · polish-v456 · expenseocr-v435 · field-search-recovery · office-ops-conversion-recovery · office-ops-ui · pcdark-v452 통과.

## 2026-11-01 v548 💼 이번 달 돈 흐름 보드 — 지출 · 손익(마진) · 증빙 세 칸 + 최근 6개월 수금·지출 막대 (대표 PDF 8번)

- 자리: PC 첫 화면 수금률 막대(`.ratewrap`) 바로 아래, '진행 단계 분포' 위. `hjMoneyBoardHTML()` — **PC 만**(모바일 모드면 안 그림 + CSS, 폭 720px 이하는 PC 모드여도 CSS 로 숨김:
  막대 글자가 7px 로 작아져 못 읽고 dash-cards ④ 360 가로 넘침 0 약속). 넓은 PC(1180px↑)는 왼쪽 세 칸 | 오른쪽 막대, 좁은 PC 는 세 칸 한 줄 + 아래 막대(높이 250px 까지).
- **새 기준을 만들지 않았다** — 있던 계산을 읽기만: 지출·손익·이익률 = `pnlData(이번 달)`(💰 월별 손익 창과 같음: 수금 = 실제 입금 payLog, 지출 = 지출 장부),
  6개월 = `pnlTrend(6)`, 발행 확인 = `hjTaxIssuePending()`(🧾 발행 확인 창과 같은 건수, 기간 제한 없음), 영수증 없는 지출 = `hjMoneyNoProof(ym)` —
  이번 달 세무 자료(`hjTaxPackData`)와 같은 규칙(영수증 사진이 이어진 지출·카드 월 합계 줄 `_fromLedger` 는 뺀다). 그리기만으로 자료 불변.
- 누르면 있던 창만: 지출 → `expenseLedger(ym)` · 손익 → `pnl(ym)` · 발행 확인 → `hjTaxIssueView({})` · 영수증 없는 지출 → `hjTaxPackView(ym)` (`[data-money]` 위임 → `hjMoneyOpen`).
- 막대(`hjMoneyChartSVG`): dataviz 규격 — 한 축(원), 수금 파랑 #2a78d6 · 지출 주황 #eb6834(어두운 화면 #3987e5 · #d95926, 검증 스크립트로 밝음·어두움 둘 다 통과),
  막대 24px 이하·끝만 4px 둥글게·두 막대 사이 2px, 눈금 1·2·5×10ⁿ 로 3~4칸(0/100만/200만…), 범례 늘, 달마다 투명 칸 전체에 모든 값이 든 풍선말(title),
  숫자는 막대에 안 적고 '표로 보기'(details — 펼침은 메모리 `__hjMoneyTableOpen`, toggle 이벤트는 클릭 뒤 따로 온다) 와 aria-label 로. 기록이 없으면 빈 안내.
- 핀3곳 hyeonjang-v548-moneyboard. 신규 tests/moneyboard-v548.e2e.js 5/5(시계 2026-11-15 고정 — 자리·두 칸·숫자·막대 비례·눈금·자료 불변 → 네 창 숫자 일치 →
  표·풍선말·굵기 → 1024·폰·폰 폭 PC 모드·모드 전환·빈 안내·어두운 색·대비 → 소스·핀). 기준선 v547 과 변이 ledger-proof(카드 월 합계 줄을 영수증 없음으로 셈)는 ① 에서 실패 확인.
  회귀: dash-cards(처음엔 ④ 폭 360 PC 모드 #view 가로 46px 넘침 → 720px 이하 숨김으로 고침) · margin1280-v464 · pcdark-v452 · darkcards-v453 · polish-v456 · numwrap2-v542 ·
  bentodash-v547 · headerui-v546 · demo-v462 · demo3-v489 · demotour-v467 · demotour2-v470 · tour6-v495 · expenseocr-v435 · rehearsalfix-v449 · trip-expense-overlap ·
  evidence-v427 · extras-settle · revenue-basis · health-board · marketing-draft · office-ops-conversion · v219-operations · taxissue-v428 · taxmerge-v543 · payproof-v348 ·
  vatproof-v349 · receipt-project · amount-sign · bankimport-v350 · brief-actions · case-pack · delay-v347 · estassign-v544 · extraprogress-v346 · healthline-v524 ·
  inqpending-v386 · mobile-operations · mobile-shell-a11y · mobile-more-tools · mobile-tap-table · operations-review · ownertodo-v460 · photofill-v545 · stopmemo-v541 ·
  ui-feedback · watch-card 통과.

## 2026-11-01 v547 PC 첫 화면 두 칸(벤토) — ✅ 오늘 현장 업무 | 🏗 진행 현장 (대표 PDF 7번 '최종 UI 2') + v543 CI 보강

- 첫 화면 맨 위(데모 길잡이 다음)를 `<div class="hj-bento" data-bento>` 로 감싸 `dashboardTodoHTML()`(그대로) + `hjBentoProgressHTML()`.
  넓은 PC(1180px↑·모바일 모드 아님)는 1.2fr:1fr 두 칸, 좁은 PC 는 한 칸 차례대로. **폰(모바일 모드)은 진행 현장 칸을 안 그린다**(그릴 때 + CSS 둘 다 — 모드만 바꿔도 바로 숨음).
  폰 첫 화면은 할 일 → 오늘 일정 차례(v254)이고, 단계는 현장 화면·'오늘 한 일'은 [⏱ 종료](v541)·🎙 음성 일지에 이미 있다.
- 진행 현장(`hjBentoProjects`, 읽기만) = 보관 안 된 실측·시공(stage 1~2) 현장 최대 3곳 — 오늘 일정 있는 현장 먼저 → 최근 작업시간(state.workLogs)·사진 시각 → 단계 → 이름.
  줄마다 현장 이름(`data-open`) · '오늘 한 일 한 줄' + [기록] · [시공 전·시공 중·완료] 칩(= 실측·시공·완료). 칩은 기존 `data-stage`+`data-proj` 위임 → `setStage` 그대로
  (올리면 착공·준공 체크 창, 내리면 바로, 준공일 규칙 그대로) — 새 단계 쓰기 길을 만들지 않았다.
- [기록]·Enter(한글 조합 중 Enter 는 글자 확정이라 건너뜀) = `hjBentoMemoSave(name)` → `workLogSave`(🎙 음성 일지와 같은 자리: 오늘 그 현장 일정의 작업 보고 done 에 덧붙임,
  없으면 '작업일지' 일정). 빈칸은 안내만. 데모는 원자 저장이 데모를 거부하므로 같은 자리에 화면에서만 적고 '데모라 저장은 안 함'.
- v543 CI 보강(같은 판에 묶음): ① CI 글꼴(DejaVu/WenQuanYi)에선 17.5cqi 로도 첫 화면 숫자 칸 '원' 이 둘째 줄로 → `hjKpiFit(root)`: render 뒤 대시보드 `.kpis>.kpi .kv` 가
  두 줄이면 1px 씩 줄임(14px 바닥·14번 한도·이미 인라인 style 이 있는 칸은 안 건드림·`data-kv-fit` 표시로 다음 render 에 다시 맞춤).
  ② 통합한 `hjTaxIssueReceive` 가 원자 저장이라 데모 입금 기록이 'demo mode — not saved' → 데모면 `hjPayRecordAdd` 로 메모리에서만(통합 전 v450 과 같게).
  ③ amount-sign: 입금 저장이 비동기라 부팅 타이머(aiOps·세무 달력·협업 일정)를 미리 돌리고 5초까지 기다림 + 저장 150ms 뒤 뜨는 '🧾 입금 확인증' 창을 보고 닫음
  (안 기다리면 늦게 뜬 그 창이 다음 검사 '영수증 확인 창'을 덮어 부하 걸린 기계에서 '정상 OCR 금액이 막힘: []'). numwrap2-v542: 숫자 칸만 고르고 글자 14px 이상, 변이는 hjKpiFit 호출도 뺀다.
- 핀3곳 hyeonjang-v547-bentodash. 신규 tests/bentodash-v547.e2e.js 6/6(두 칸·목록·칩 눌림·44px·자료 불변 → 칩 내리기·올리기 체크 창 → 기록·빈칸·Enter 일지 일정 →
  1024 한 칸·폰 없음·모드 전환·어두운 대비 → 데모 기록·데모 입금 → 소스·핀). 기준선 v546 과 변이 one-col 은 ① 에서 실패 확인.
  회귀: amount-sign · numwrap2-v542 · dash-cards · demo-v462 · demo3-v489 · demotour-v467 · demotour2-v470 · tour6-v495 · ownertodo-v460 · mobile-tap-table · mobile-operations ·
  mobile-shell-a11y · operations-review · healthline-v524 · headerui-v546 · stopmemo-v541 · inqpending-v386 · watch-card · brief-actions · case-pack · delay-v347 · extraprogress-v346 ·
  ui-feedback · taxissue-v428 · taxmerge-v543 · payproof-v348 · vatproof-v349 · bankimport-v350 · estassign-v544 · photofill-v545 통과.
  team-workboard 는 이 기계 Chromium 이 blob 한글 파일명을 'download' 로 떨어뜨리는 알려진 환경 문제(그 검사 주석 참고)로만 실패 — CI 에서 확인.

## 2026-11-01 v546 상단 머리 — 판 배지 · 🩺 자료 건강 캡슐 · [🧩 공정 일괄 채우기] · PC 머리 고정 (대표 PDF 6번 '최종 UI 1')

- 머리(`<header>`)에 `#hjBuildBadge`(APP_BUILD 의 vNNN)와 `#hjHeadHealth` 를 더함. `hjHeadApply()` 를 render 마다(빈 화면으로 일찍 끝나는 길 앞) 부르고, 같은 HTML 이면 DOM 을 안 건드린다.
  캡슐 `hjHeadHealthHTML()` = v524 `hjHealthData` 숫자(미배정 사진·안 읽은 견적·(있으면)중복 후보·백업) + 공정 빈칸이 있으면 `[🧩 공정 일괄 채우기 n]`(v545). 상태색 ok/todo/bad(백업 7일↑).
  누르면 v524 `hjHealthOpen(k)` 그대로 / 채우기는 `hjPhotoFillView()`. 머리는 #view 밖이라 위임이 안 닿아 상자에 직접 한 번 붙인다(`__hjBound`).
- **PC 만** 캡슐 — 폰 머리는 검색·현장 칩으로 꽉 차고 첫 화면 🩺 줄(v524)이 같은 숫자. 캡슐이 보이면 PC 꾸밈 글(.tagline 글자)만 접어 머리 한 줄(1280 에서 138→76px).
  `warn` 클래스는 전역 빨간 단추라 캡슐 강조는 `is-warn`. 어두운 화면은 캡슐·글자색 따로(단추 color transition 이 있어 대비는 전환 뒤에 잰다).
- PC 머리 고정: `body:not(.mobile-mode) header{position:sticky;top:0}` — 그런데 `html,body{height:100%}` 라 body 상자(화면 한 장) 끝에서 머리가 밀려 올라갔다 →
  PC body 만 `height:auto;min-height:100%`, 왼쪽 열 높이는 `.wrap{min-height:calc(100vh - 76px)}`. 직원 모드 PC 는 `top:44px`(직원 줄 아래).
- 핀3곳 hyeonjang-v546-headerui. 신규 tests/headerui-v546.e2e.js 5/5(배지·캡슐·한 줄·고정 → 누르면 → 숫자 갱신·DOM 그대로·상태색 → 폰 없음·직원·어두운 대비·1024 → 소스·핀).
  기준선 v545 와 변이 no-collapse 는 ① 에서 실패 확인.

## 2026-11-01 v545 🧩 사진 공정·작업명 빈칸 묶음 채우기 (대표 PDF 5번)

- 있던 것: 🏷 작업명 빈 사진 채우기(`hjLabelGaps` — 같은 날 작업명이 있는 묶음의 빈 작업명만). 없던 것: 공정 빈칸, 같은 날 작업명이 하나도 없는 묶음.
- 한 것: `hjPhotoFillGroups()`(읽기만) — 보관 안 된 현장 사진을 '현장 + 촬영일(한국 시각)' 묶음으로, 공정·작업명 빈칸이 있는 것만, 최근 날짜 먼저.
  제안 작업명 = 같은 묶음 최빈(🏷 와 같은 기준), 제안 공정 = 같은 묶음 최빈 공정 → 없으면 제안 작업명을 `HJ_PHASE_MAP`(v406) → 없으면 그날 그 현장 일정 제목을 `HJ_PHASE_MAP`.
  미리 체크(`sure`)는 빈칸 쪽 제안이 모두 같은 묶음 사진에서 나왔을 때만. `hjPhotoFillView()` — 줄마다 사진 3장·공정 칩(현장 공정표, 비면 `HJ_PHASE_SEQ`, 제안 덧붙임)·
  한 줄 작업명(datalist `hjWorkOptionsHtml('')`). 제안으로 눌린 칩을 누르면 끄지 않고 줄만 체크, 다른 칩은 하나만, 켠 칩 다시 누르면 끔. 작업명을 적으면 체크.
- 채우기(`hjPhotoFillApply(sel, seen0)`): 오래된 창 거부 → 열 때 본 빈칸(id 목록)과 지금이 다르면 통째로 거부 → `hjSnapshot('공정·작업명 채우기 전')` 1회(실패면 무변경)
  → **빈칸만** 채움(적힌 공정·작업명 그대로) → 현장 공정표에 없던 공정은 끝에 더함 → 공정은 표시(태그)만, `__moveMode==='instant'` 여도 `ensurePhaseDir` 안 부름(수백 장을 한 번에 옮기지 않게).
- 입구: PC 사진 탭 요약 줄 `#btnPhotoFill` '🧩 공정·작업명 빈칸 n장'. **폰 요약 줄은 한 줄 약속(v523·photo-suggest — 단추 하나 더 넣으면 66→124px)이라 넣지 않았다** — 폰 입구는 v549 의 큰 단추.
- 핀3곳 hyeonjang-v545-photofill. 신규 tests/photofill-v545.e2e.js 5/5(묶음·제안 → 칩·작업명·안전판·빈칸만·공정표·폴더 이동 0 → 안전판 실패·바뀜·고른 것 없음 → PC 단추·폰 창 44px → 소스·핀).
  기준선 v544 는 ①, 변이 no-snapshot 은 ② 에서 실패 확인. 회귀: phototags-v454 · photoassign-v523 · photo-first-screen · photo-suggest · photo-order · photo-audit · worklabel-v405 ·
  dash-cards · mobile-tap-table · healthline-v524 · apt-photos · geocode-label 통과.

## 2026-11-01 v544 📄 견적 빠른 배정 — 현장 없는 견적서 · 다른 업체 견적(매입·비교 후보)을 견적 탭 위 한 창에서 (대표 PDF 4번, v521 '안 한 것')

- 대상(`hjEstAssignTargets`, 읽기만): 견적 파일(앱 견적 가상 파일·서류 센터 기록·이미 매입·집계 제외 빼고) 중 현장 없음 또는 파일 이름에 다른 인테리어 업체(`hjEstVendorName`, v343).
  `estimateGroups` 묶음 하나가 한 줄(엑셀·PDF 사본 'n건 함께') — 사본은 같은 현장으로 함께 옮긴다(대표만 옮기면 사본이 미배정에 남는다).
- 추정(`hjEstAssignGuess`): 현장 이름 전체(정규화 `hjStmtNormName`)가 폴더+파일 이름에 3점 > 아파트 단지(`hjStmtCore`) 2점 > 이름 낱말(흔한 말 빼고) 1점, 같은 점수 두 현장이면 추정 안 함.
  미리 체크는 '업체 이름 없음 + 현장 없음 + 2점 이상'만 — 업체 이름이 있으면 매입인지 비교인지 사람이 고른다. 현장·종류를 바꾸면 그 줄이 체크된다.
- 적용(`hjEstAssignApply(sel, seen0)`): 오래된 창 거부 → 열 때 본 묶음(id·현장·매입·제외)과 지금이 다르면 통째로 거부 → 바꿀 게 없으면 안전판도 안 만듦 → `hjSnapshot('견적 빠른 배정 전')` 1회(실패면 무변경)
  → 현장 연결(사본까지) → 매입: v343 과 같은 규칙(사본까지 est.purchase·purchaseKey, 현장·금액 있으면 외주 지출 sourceKey 로 한 번) / 비교·참고: exSum(매출·원가 둘 다 아님) / 매출: 현장만.
- 입구: 견적 탭 `hjUnreadEstimateBarHTML()` 옆 `hjEstAssignBarHTML()` '현장 없는 견적서 n건 · 다른 업체 견적 후보 m건 [빠른 배정]'(`[data-est-assign]` 위임).
- 핀3곳 hyeonjang-v544-estassign. 신규 tests/estassign-v544.e2e.js 5/5(대상·추정 7줄 → 적용·안전판·사본·매입 지출 1번·비교 → 안전판 실패·바뀜 거부·바꿀 것 없음 → 탭 줄·폰 390 → 소스·핀).
  기준선 v543 은 ①, 변이 rep-only 는 ② 에서 실패 확인. 회귀: estbackfill-v521 · estimate-info · estimate-dedupe · estimate-photo-dup-v342 · document-estimate-ui · quote-vat · margin ·
  sales-basis · revenue-basis · dash-cards · healthline-v524 통과.
- 안 한 것: 격자 파서가 견적서 안 '공급자' 칸을 읽어 업체를 찾기(지금은 파일 이름만) · 자료 건강 줄에 숫자 넣기(v546 헤더 캡슐에서).

## 2026-11-01 v543 PR #189(v428 수금 발행 확인) 통합 — 대표 PDF 3번

- 무엇: #189(`codex/money-v428`, v425 기준 5커밋 · index.html +313 −47)의 '입금 기록에 결제 방법·발행 종류·상태·번호·발행일, 미발행 목록·5일 알림, 손익·세무 화면의
  발행/업종 구분, 세금 캘린더 발행 마감(매월 10일) 제안, 엑셀 발행 열'을 지금 코드에 다시 얹었다(`git diff 3c7db67 origin/codex/money-v428` 를 3-way 로 — 31조각 중 25조각 그대로).
- 충돌 6곳 정리: ① 핀=우리 ② 손익 6개월 추이 — 지출 색은 v452 `var(--hj-warn-fg)`, 본문은 #189 의 발행 구분 줄 ③④ 세금 캘린더 — #189 발행 마감 제안 카드 + v435 [📤 세무사 전달 자료] 둘 다
  ⑤ 💰 입금 저장 — #189 의 `hjTaxIssueReceive`(durableLocalMutation) ⑥ 누수 받은 돈 — #189 의 `sync();toLegacy()` + v433 간이영수증 제안(`hjPayRcptOffer`) 유지.
- 합친 뒤 고친 것(검사가 찾음): 결제 방법 칸이 v450 `#rqMethod` 와 #189 `#rqTaxMethod` 둘 → `hjTaxIssueFields(…,{noMethod:true})` + `hjTaxIssueBind/Input/LegacySelect(…,'rqMethod')` 하나로.
  `hjTaxIssueApply` 가 '모름'(빈 값)이면 method 키를 지움(v450 약속 — rehearsalfix-v450 ④). 누수 받은 돈 창이 열자마자 `toLegacy()` 로 견적의 '세금계산서'를 '없음'으로 덮어
  미발행 알림이 사라지던 것 — 발행 정보 없는 예전 기록이면 견적의 영수증 종류에서 시작(`fromLegacy`, doccenter-v433 이 찾음). 앱 안 📋 대표 할 일 'pr189' 문구 → '#198 병합 뒤 #189 닫기(병합 말고)'.
- 검사: #189 의 tests/taxissue-v428.e2e.js 그대로 들임(`#rqTaxMethod`→`#rqMethod`) 11/11, payproof-v348·vatproof-v349 의 #189 변경 들임. bankimport-v350 ④ 는 증빙 고르기를 change 로 보내고
  (지름길이 됐다) 저장 뒤 현장을 다시 찾는다(사본에 쓰고 통째로 바꿈). 신규 tests/taxmerge-v543.e2e.js 5/5(입금 창 칸 하나·지름길·모름·카드 → 손익 → 세금 캘린더 → 누수 예전 기록 → 할 일·핀).
  기준선 v542 와 변이 dup-method 는 ① 에서 실패 확인. 돈 관련 67개(run-all 필터) — 이 환경에서만 떨어지는 document-select·document-upload·leakintakeweb-v431 빼고 통과, 정적·단위 50개 통과.
- 핀3곳 hyeonjang-v543-taxissue. **#198 을 병합하면 #189 는 병합하지 말고 닫는다.**

## 2026-11-01 v542 폰에서 숫자가 중간에서 끊기지 않게 2차 (대표 PDF 2번 — 대시보드 KPI·현장 카드 금액·마진 요약)

- 전수 진단(데모 자료 금액 37배, 360·390, 탭 9·현장 4·돈 창 11 — 글자 범위의 줄 상자로 숫자 덩어리 끊김 측정): 현장 카드·마진 요약·돈 창은 v518 까지로 이미 안 끊겼다.
  남은 것 셋 — ① 첫 화면 숫자 칸(.kpis, 26px)이 360px 에서 '123,580' / '만원' 두 줄(칸 안 글자 폭 122px, 필요 123px — 안드로이드 기본 Noto CJK 기준)
  ② 연락처 전화번호가 '-' 에서 끊김('02-' / '555-7777', 390) ③ 월말 결산 글(#mcText)의 '6,895만원' 이 360 에서 끊김.
- 한 것: ① `.kpis>.kpi{container-type:inline-size}` + `.kpis>.kpi .kv{font-size:clamp(18px,17.5cqi,26px);word-break:keep-all;overflow-wrap:anywhere}` —
  칸 폭에 맞춰 글자만 조금 줄인다(PC 26px 그대로, 390 은 24px, 360 은 21px). 글자로 된 칸(인라인 13px·20px)은 인라인 크기가 이긴다.
  **flex 줄에 쓰인 .kpi(아파트 관리 화면)는 건드리지 않게 `.kpis` 격자 안만** — inline-size 컨테이너는 내용 폭을 0 으로 쳐서 flex 칸이 쪼그라든다.
  ② `.hj-nw{white-space:nowrap}` 로 전화번호 하나하나를 감쌈 + **명함 연락처 줄의 번호가 이스케이프 없이 HTML 로 들어가던 것**도 `escapeHtml` 로 고침.
  ③ #mcText 에 `word-break:keep-all;overflow-wrap:anywhere`.
- CI 글꼴(DejaVu·WenQuanYi)은 숫자가 더 좁아 로컬(Noto CJK)이 더 빠듯하다 — 두 글꼴 모두 통과 확인(FONTCONFIG_FILE 로 CI 글꼴만 보이게).
- 핀3곳 hyeonjang-v542-numwrap2. 신규 tests/numwrap2-v542.e2e.js 5/5(숫자 칸 360·390·1280 + flex .kpi 그대로 → 전화번호·이스케이프 → 결산 글 → 전수 360·390 → 소스·핀).
  기준선 v541 과 변이 no-scale 은 ① 에서 실패 확인. 회귀: numwrap-v518 · dash-cards · margin1280-v464 · mobile-tap-table · contactimport-v397 · contactpick-v393 ·
  health-board · darkcards-v453 · pcdark-v452 · margin · paylog-correction · revenue-basis · sales-basis 통과.

## 2026-11-01 v541 📝 작업 종료 때 '오늘 한 일' 한 줄 (대표 PDF '최종 UI 시안 · 자동 개발' 1번 — PDF 의 v526~v535 는 이 PR 의 v541~v550 으로 이어서)

- 대표가 11/1 보낸 PDF(최종 UI 시안 + 10판 계획)는 main(v525) 기준 번호라 이 PR(v526~v540)과 겹친다 → 대표 결정 "PR #198 에 이어서": PDF 의 1~10번을 v541~v550 으로.
- 한 것: `workPunch` 가 [⏱ 종료] 직후 `hjStopMemoOffer(id)` — body 에 붙는 작은 줄 `#hjStopMemo`(현장 이름 · 입력 16px · [저장]·[건너뛰기] 44px).
  PC 는 위쪽 토스트 바로 아래(입력에 바로 커서), 폰은 아래쪽 토스트 위(키보드를 억지로 띄우지 않음). z 65 = 모달(70) 아래 · 하단 메뉴(50) 위.
  [저장]·Enter(한글 조합 중 Enter 제외) → `hjStopMemoSave(id,text)`: 방금 끝낸 **그 기록**(id)의 메모에 — 이미 있으면 ' · ' 로 잇고 같은 글이면 그대로, 120자.
  [건너뛰기]·Esc·손대지 않고 25초(`HJ_STOP_MEMO_IDLE`)는 아무것도 안 바꾼다. 직원 모드(by:'staff')도 같다. 오래된 창(`__tabStale`)이면 저장하지 않고 줄을 남긴다(적은 글 보존).
  메모는 ✏️ 수정 창과 같은 칸 — v514 작업시간 줄 '📝 …' 에 바로 보인다.
- 핀3곳 hyeonjang-v541-stopmemo. 신규 tests/stopmemo-v541.e2e.js 5/5(PC 줄·토스트와 안 겹침·Enter 저장·작업시간 줄 → 건너뛰기·Esc 자료 불변 → 폰 390 직원 모드 위치·by:staff·저절로 닫힘
  → 잇기·같은 글·오래된 창 → 소스·핀). 기준선 v540 은 ①, 변이 skip-saves 는 ② 에서 실패 확인. `HJ_SHOTS=<폴더>` 면 화면을 남긴다(화면 모음용).
  회귀: wlmemo-v514 · wleditkeep-v487 · team2-v444 · punchlist-v345 · mobile-tap-table · dash-cards 통과.

## 2026-11-01 v540 🧪 데모 영수증은 늘 '이번 달' 안 — 매달 1~3일 둘러보기 [월말 장부]가 비던 것 + 날짜 경계 검사 보강

- 드러난 경위: v539 CI 가 마침 11/1 00:15(한국 시각)에 돌아 5개가 떨어졌다. demo-v462·demotour-v467·demotour2-v470 은 데모 영수증 2건(사흘 전·하루 전)이
  지난달로 넘어가 이번 달 장부(`expenseLedger(localDate().slice(0,7))`)가 비어서, expenseocr-v435 는 '1일' 식대와 오늘 영수증이 같은 날이라 줄 순서가 바뀌어서.
  v536 기준선(10/31 초록불)도 그 시각엔 똑같이 떨어진다 — v537~v539 탓이 아니라 날짜 경계.
- 뒤따른 검사 고침(test(v540-fix), 핀 그대로): relaysync-v530 ② BOOT 는 v540 CI 에서도 떨어졌다(로컬 8번은 통과). CPU 를 6배 느리게 한 진단으로 재현 —
  부팅 4초 뒤 타이머 `taxCalendarEnsure`(세금 일정)가 막 받은 PC 자료에 일정을 더해 markDirty → `cloudAutoSave` → `relayMarkUnsynced` 로 폰이 '안 올린 변경'이 되고,
  다음 부팅의 자동 반영이 배너로 바뀌었다(PC 의 rev 1 이 자기 타이머보다 먼저 저장돼 세금 표식이 없었기 때문 — 오래 쓴 실제 자료엔 표식이 있어 거의 안 남).
  검사의 `booted()` 가 부팅 직후 `taxCalendarEnsure(); coworkSchedEnsure();` 를 미리 돌린다(apartment-units 와 같은 방법). 6배 느리게 2/2·보통 2/2 통과, 변이 no-ff 는 ② 에서 그대로 실패.
- 앱: 데모 씨앗의 영수증 날짜를 `inMonth(n)` 으로 — 사흘 전·하루 전이 지난달이면 이번 달 1일로 당긴다(보통 날은 그대로). 둘러보기 5단계가 매달 1~3일에도 🧾 두 줄.
- 검사: expenseocr-v435 ③ 은 지출 줄을 '날짜순'과 '줄 내용(순서 무관)'으로 나눠 본다(같은 날이면 넣은 순서라 1일엔 식대가 맨 뒤).
- 날짜가 들어가는 새 검사는 `page.clock.setFixedTime(...)` 으로 시계를 박아 두고 1일·월말·해 바뀜을 따로 돌려라 — CI 가 자정 근처에 돌면 '오늘' 기준 검사가 갈린다.
- 핀3곳 hyeonjang-v540-demomonth. 신규 tests/demomonth-v540.e2e.js 3/3(합성, 시계 고정): ① 1·2·3·20일·해 바뀐 2일의 영수증 날짜·파일 이름 ② 1일 폰 둘러보기 [월말 장부] 두 줄
  ③ 소스·핀. 기준선 v539 와 변이 no-clamp 는 ① 에서 실패 확인. 회귀: demo-v462 3/3 · demotour-v467 3/3 · demotour2-v470 2/2 · expenseocr-v435 4/4 (11/1 에 통과).

## 2026-11-01 v539 🏢 내역서 동·호수 등록 다듬기 — PC 실자료 검토 + 자료 무결성 검토 반영 (대표 "PC를 사용하여 검토하고 개발")

- PC 실자료 검토(읽기만 · 컨테이너 안에서만 · 실자료는 커밋하지 않음): PC 폴더의 10/31 11:58 저장본(내역서 반영 전)에 실제 작업내역서 3장(협력사 1곳, 줄 28개)을
  v538 빌드로 다시 반영해 새 기능을 돌려 봤다. 장부·경과일·미수 안내 글·오늘 챙길 일('30일 넘은 협력사 미수 1장')은 기대대로. 세대 후보 11곳 중 9곳이
  '○○아파트 303-603' 꼴이라 v537 은 2곳만 미리 체크했고, 위치 단지 이름이 현장 이름과 다른 줄(예: '○○아파트' 줄이 '○○로운아파트' 현장으로)도 체크했다.
  같은 날 확인: 폴더 `_현장.json` 이 23:13 에 또 아침 자료(현장 56·견적 0)로 다시 써졌다 — v525 로 열린 옛 창이 아직 있다(v532·v534 배포 전).
- 자료 무결성 검토(별도 에이전트, 읽기 전용) 지적 M1~M3·L1~L6 를 반영:
  ① 읽기(`hjStmtUnitOf` → `{dong,ho,sure,why}`): '동 호' 꼴은 `HJ_STMT_UNIT_DONGHO_RE` — 동 숫자 앞에 한글이 붙으면('○○2동') 안 되고 '…호라인'·'…호기' 는 제외.
     **아파트 이름(APT_WORDS) 바로 뒤 '동-호'(호 3~4자리, 앞뒤 숫자·'-' 없음, 0 으로 시작 안 함)도 확실**(`HJ_STMT_UNIT_HYPHEN_RE`).
     나머지(`HJ_STMT_UNIT_RES` — 짧은 호수·전화·날짜·'B1-101'·'101호 903호')는 확인 필요 + 까닭.
  ② 후보: 위치 원문(`locs`, 2개까지)을 미리보기에 보인다. 이름이 이미 한 세대인 현장(`aptNameParse`)에 다른 세대, 위치 단지 이름(`hjStmtCore`)이 현장 이름과 다른 줄은
     체크 안 함 + 까닭(`warn`). 종결(lost) 견적은 뺀다. 📑 장부 줄은 **미리 체크될 것만** 센다(확인 필요만 남으면 줄이 사라진다).
  ③ 저장: 옛 미리보기는 **안전판을 찍기 전에** 거부(누를 때마다 안전판이 쌓여 예전 안전판을 밀어내던 것), 호출자 seen0 를 바꾸지 않음, 보관 현장 거부,
     같은 묶음 id 겹침 방지(20번 넘게 겹치면 통째로 멈춤 — 겹친 id 저장 0). 빈 미리보기 문구는 '등록할 동·호수가 없어요'.
- stmtunit-v537 의 픽스처 '103-704' → '103-74'(이제 '아파트 뒤 동-호'는 확실이라 확인 필요 사례로 짧은 호수를 씀)·문구·장부 줄 기대를 새 동작으로 고침.
- 핀3곳 hyeonjang-v539-unitreview. 신규 tests/unitreview-v539.e2e.js 4/4(합성): ① 읽기 12가지 ② 후보 6줄(체크·까닭·위치) + 장부 줄 2곳 + 미리보기 위치 원문
  ③ 옛 미리보기 두 번 눌러도 안전판 그대로 · 보관 거부 · 난수 고장 시 통째로 멈춤 ④ 소스·핀. 기준선 v538 은 ①, 변이 no-own 은 ②, snap-first 는 ③ 에서 실패 확인.
  회귀: stmtunit-v537 4/4 · apartment-units 12 · apartment-manage 6 · apt-unit-assign 7/7 · stmtimport-v526 · stmtpay-v527 · bankstmt-v533 · bankmulti-v538 · stmtdun-v535 통과.

## 2026-10-31 v538 🏦 통장 한 줄 = 작업내역서 여러 장 (대표 "문제 없어 일단 더 개발 진행")

- 왜: 협력사는 한 달 치 내역서를 한 번에 보내기도 한다. v533 은 그런 줄을 '합계와 같아요 — 장부에서 장마다 [💰 입금]' 힌트로만 보여 손으로 나눠 적어야 했다.
- 한 것:
  ① `hjBankStmtMatch`: 단일 내역서가 딱 맞으면 예전 그대로 먼저. 아니면 입금자가 **거래처 하나**와 맞고(이름이 둘 이상 거래처에 걸리면 안 함), 그 거래처의 남은 돈 있는
     내역서를 **오래된 순**으로 더해 줄 금액과 딱 맞는 첫 묶음(2장 이상)이면 `combo:[src…]` 제안(체크). 중간을 건너뛴 조합은 제안하지 않는다(예전 '합계' 힌트는 이것으로 바뀜 —
     bankstmt-v533 ① 의 'sum' 단정을 새 동작으로 고침).
  ② 화면: 그 줄 목록에만 '📑 거래처 내역서 n장(날짜·날짜) 합계 · 금액'(`combo:i`). 고르면 지금도 합이 맞는지(`hjBankStmtComboBad`)·이미 기록됐는지 다시 본다.
  ③ 저장: 묶음은 먼저 장마다 `hjStmtPayCheck`(새 — `hjStmtPayApply` 와 같은 확인을 쓰지 않고)로 한 장이라도 막히면(지워진 현장·미래 날짜) **아무 장도 적지 않는다**.
     다른 줄과 같은 내역서를 겹쳐 고르면 기존 '남은 돈보다 많은 입금' 막음이 그대로 잡는다. 적을 때는 장마다 남은 돈 전부(현장마다 남은 돈 비율)를 **한 묶음 id**
     (`hjStmtPayApply` 가 `o.grp` 를 받음)로.
  ④ '이미 기록됨': `hjBankStmtDupIndex()` 가 묶음 id 하나가 내역서 2장 이상에 걸친 것은 장별 집합에서 빼고 `idx.combo`(날짜·합계 → [src…])로 따로 둔다 —
     묶음 안 한 장의 금액이 다른 통장 줄과 우연히 같아도 '이미 기록됨'으로 잡지 않게. `hjBankStmtComboDup` 은 같은 날·같은 합계·같은 내역서 묶음.
     `hjBankDup(row,'')`(현장을 안 정하고 볼 때)도 내역서 나눔 기록(`x.stmt`)은 뺀다 — 현장을 고르면 예전처럼 그 현장 기록 전부.
- 핀3곳 hyeonjang-v538-bankmulti. 신규 tests/bankmulti-v538.e2e.js 5/5(정적 서버만 · 합성 · 390px): ① 규칙(2장·3장·한 장 우선·건너뛴 조합·입금자 다름·거래처 둘·초과)
  ② 묶음 줄 체크 → 같은 내역서 겹치면 아무것도 안 적음 → 빼고 저장 → 장마다 다 받음·한 묶음 id ③ 다시 넣기(묶음 이미 기록됨·억지 체크 거부·묶음 한 장과 금액만 같은 줄 오판 없음)
  ④ 묶음 둘째 장 현장이 지워졌으면 첫 장도 안 적음 ⑤ 소스·핀. 기준선 v537 은 ①, 변이 no-combo-dup 은 ③, no-precheck 는 ④ 에서 실패 확인.
  회귀: bankstmt-v533 5/5 · bankimport-v350 4/4 · stmtpay-v527 · stmtdun-v535 · pconly-v536 · stmtunit-v537 · stmtimport-v526 · payproof-v348 · pay-receipt 14 · paylog-correction 5/5 · recv-entry 11 통과.

## 2026-10-31 v537 🏢 내역서 동·호수 → 세대 등록(확인 뒤) (대표 "최고의 개발자로 개발 진행")

- 왜: v331 규칙(아파트 이름 = 현장, 동·호수 = 그 현장 세대 `aptUnits`). v526 내역서 반영은 위치('○○아파트 101동 1001호 …')에서 동·호수를 떼어
  아파트 현장으로 넣지만 세대로 등록하지는 않아, 세대별 사진·오더·AS 이력과 내역서 매칭 가점(`hjStmtMatch` '세대 … 있음')이 비어 있었다.
  읽은 값은 **제안까지만**(자동 추정·배정 금지) — 미리보기에서 사람이 체크하고 [등록]을 눌러야 들어간다. 사진·견적·입금은 건드리지 않는다.
- 한 것:
  ① `hjStmtUnitOf(loc)`: `HJ_STMT_UNIT_RES` 순서대로 — '101동 1001호' 꼴만 확실(sure), '101-1001'·'101호 1001호' 꼴은 확인 필요. 동만 있는 위치는 후보 아님.
  ② `hjStmtUnitPlan(only)`: 내역서 견적 줄마다, 이름이 하나뿐이고 보관 안 한 현장에 아직 없는 세대 — 같은 세대는 한 줄(줄 수·작업 2개).
     세대 정보가 손상된 현장은 빼고, 현장마다 500곳 한도를 넘지 않게 자른다. 기본 체크 = 확실 + 아파트 이름(`aptIsComplexName`).
  ③ `hjStmtUnitView(only)`: 미리보기(300줄까지) — 체크 안 된 줄은 이유('‘101-1001’ 꼴…확인' / '현장 이름이 아파트로 보이지 않아요'). 연 순간의 현장별 세대 목록을
     `hjStmtUnitStamp` 로 잡아 두고, `hjStmtUnitApply(sel, seen0)` 는 `aptBulkApply` 와 같은 한 번의 안전판 거래(`aptUnitMutation` — 🛡 '내역서 동·호수 등록 전')에서
     **미리보기를 연 뒤 그 현장 세대가 바뀌었으면 등록하지 않고 '다시 열어 주세요'**, 손상·중복·500 을 다시 본다. 오류는 `#aptUnitIssue`(aptUnitUiWrite).
  ④ 입구: 📑 장부 '🏢 내역서에 나온 동·호수 n곳이 아직 그 현장 세대로 등록되지 않았어요 [🏢 세대 등록]'(`data-stmtunit=""`),
     현장 동·호수 카드 `aptUnitProjectCard` 의 '📑 내역서 동·호수 n곳 등록'(`data-stmtunit="현장"` — 그 현장만).
- 핀3곳 hyeonjang-v537-stmtunit. 신규 tests/stmtunit-v537.e2e.js 4/4(정적 서버만 · 합성 · 390px): ① 읽기·후보(확실/확인·한 줄로·제외 3종·기본 체크·한 현장·읽기만 불변)
  ② 장부 → 미리보기(체크 3·확인 2) → 3곳 등록·안전판·기기 저장본·사진·견적·입금 불변·남은 2곳 ③ 카드 → 그 현장만 · 연 뒤 다른 곳에서 세대가 바뀌면 거부 → 다시 열어 등록 → 단추 사라짐 ④ 소스·핀.
  기준선 v536 과 변이 check-all 은 ①, no-before 는 ③ 에서 실패 확인. 회귀: apartment-units 12 · apartment-manage 6 · apt-unit-assign 7/7 · apt-commercial-ui ·
  stmtimport-v526 · stmtpay-v527 · bankstmt-v533 · stmtdun-v535 · pconly-v536 통과.

## 2026-10-31 v536 📵 이 기기에 안 보이는 사진(폴더 없는 기기) · 📑 30일 넘은 협력사 미수(오늘 챙길 일) (대표 "계속 진행")

- 왜: 10/31 검토에서 사진 기록 1,272장 중 610장이 PC 폴더에만 있어 폰에서 빈 칸이었다. v531 📤(올리기)은 폴더+서버가 연결된 PC 에서만 보여, 폰에서는
  사진이 사라진 것처럼 보이고 무엇을 해야 하는지 알 길이 없었다. v535 로 내역서 경과일을 보게 됐지만 첫 화면에서 오래된 미수를 알려 주지는 않았다.
- 한 것:
  ① `hjPcOnlyFiles()` = 사진(동영상 아님) 중 서버 사본(`_driveId`)도, 이 기기 원본(`_shareInboxId`·`shareInboxId` 공유함·`handle`·`_file`)도 없는 것.
     `hjPcOnlyCount()` 는 서버를 쓰는 기기(`relayReady`)에서만, 폴더를 연 PC(`FS_OK&&state.dirHandle`)·데모는 0. 🩺 줄 `hjHealthData().pconly`(📤 pcup 이 있으면 계산 안 함)
     → 세그먼트 '📵 이 기기에 안 보이는 사진 n'(clean 조건에 포함) → `hjPcOnlyView()`: '사진이 사라진 것은 아닙니다' + PC 에서 할 일 3단계 + 현장별 수(8곳까지)
     + [☁️ 최신 자료 확인](`__relayResumeAt=0` 으로 1분 제한을 풀고 v530 `relayResumeCheck`). 읽기 전용 — 이 기기에서 바꾸는 것 없음.
  ② `dailyCheckData` 에 '📑 30일 넘은 협력사 미수 n장 · 금액 — 📑 장부에서 미수 안내 글'(w 2.8, 남은 돈 있고 `hjStmtAgeDays`≥30 인 내역서만) → 견적 작성 탭(장부).
- 핀3곳 hyeonjang-v536-pconly. 신규 tests/pconly-v536.e2e.js 4/4(정적 서버만 · 합성 · 390px): ① 세기(공유함·서버 사본·핸들·동영상·문서 제외, 서버 없음·폴더 PC·데모 0, 자료 불변)
  ② 🩺 줄 → 창(현장별·할 일) → 최신 자료 확인이 1분 제한을 풂 ③ 오늘 챙길 일(다 받은·10일 된 내역서 제외) → 장부 ④ 소스·핀.
  기준선 v535 와 변이 count-inbox 는 ①, no-daily 는 ③ 에서 실패 확인. 회귀: healthline-v524 · casefolder-v525 · dash-reports · estbackfill-v521 · photoassign-v523 ·
  worklabel-v405 · pcupload-v531 · stmtdun-v535 · stmtpay-v527 통과.

## 2026-10-31 v535 📑 내역서 미수 경과일 · 협력사 미수 안내 글 (대표 "계속 진행")

- 왜: v527 📑 장부는 내역서마다 남은 돈만 보여, 얼마나 오래됐는지·협력사마다 얼마를 요청할지 손으로 세야 했다(협력사는 내역서 한 장 단위로 입금).
- 한 것(견적 작성 탭 📑 장부):
  ① 남은 돈 있는 내역서 줄마다 'n일 지남'(`hjStmtAgeDays` — 작성일부터 오늘까지, 미래·빈 날짜는 0). 30일 이상 주황·굵게, 60일 이상 빨강(`hjStmtAgeChip`, 줄바꿈 안 함).
  ② 장부 위에 협력사별 미수 줄(`hjStmtDunGroups` — 남은 돈 있는 내역서만 거래처별·오래된 순, 남은 돈 큰 거래처부터): '거래처 · 내역서 n장 · 남은 돈 · 가장 오래된 것 n일 지남' + [📋 미수 안내 글](`data-stmtdun`).
  ③ 안내 글(`hjStmtDunText`): 내역서마다 날짜·현장 수·(일부 받았으면 합계·받은 돈)·남은 돈·경과일, 남은 돈 합계, 문의처. **현장 이름은 넣지 않는다.**
     계좌는 대표가 고른다 — 창(`hjStmtDunView`)에 미리보기와 장부의 계좌(COMPANY.accounts) 그대로의 단추·'계좌 없이 글만'. **어느 계좌도 앞세우지 않는다**(대표 규칙: 계좌는 건마다 대표가 고름).
     보내기는 공유(navigator.share) 또는 복사만 — 자동 발송 없음, 자료를 바꾸지 않음.
- 핀3곳 hyeonjang-v535-stmtdun. 신규 tests/stmtdun-v535.e2e.js 4/4(정적 서버만 · 합성 자료 · 계좌는 검사 안에서 가짜로 바꿔 끼움 · 390px):
  ① 묶음·경과일·색 ② 글(일부 입금·합계·계좌는 넘긴 것만·둘이면 ①②·현장 이름 없음) ③ 화면(협력사 줄·경과일·단추 44px·창 미리보기·계좌 단추 중 기본 없음·고른 계좌만 복사·'계좌 없이 글만') ④ 소스·핀.
  기준선 v534 와 변이 no-age 는 ①, auto-account(묻지 않고 첫 계좌) 는 ③ 에서 실패 확인. 회귀: stmtpay-v527 · bankstmt-v533 · stmtimport-v526 · bankimport-v350 · claudecmds-v529 통과.

## 2026-10-31 v534 🔒 오래된 창 잠금 — 서버 저장·대기열·충돌 창 ②·서버 불러오기 적용을 막고 띠에 [🔄 새로고침]

- 왜(10/31 실측): 아침부터 열려 있던 창이 몇 시간 뒤 서버 충돌 창(서버 rev 899 · 이 창 892)을 띄웠다. 다른 창이 더 최근에 저장한 창(`__tabStale`)은
  기기 저장(v457)·폴더 저장(v532)·대기함(`hjOutboxGuard`)은 막혔지만 **서버 쪽은 열려 있었다**: `relaySaveNow`(자동·수동)·`cloudFlushQueue`(대기열 save 는 보내는 순간의
  `serializeData()`)·충돌 창 ② '내 기기 데이터로 덮어쓰기'. ② 를 누르면 그날 작업이 옛 자료로 서버까지 덮일 수 있었다(대표에게는 ③ 을 누르라고만 안내했었다).
  또 오래된 창에서 ①·③·[⬇️ 서버에서 불러오기]로 서버 자료를 적용하면 기기 저장은 문지기에 막히고 **기준 revision(`relay_rev`)만 기기에 남아**,
  새로고침 뒤 다음 저장이 충돌 없이 서버를 덮을 수 있었다.
- 한 것:
  ① `relaySaveNow`: 오래된 창이면 보내지 않고 상태 `stale`('🔒 오래된 창 — 서버 저장 멈춤(새로고침)'). `cloudFlushQueue` 는 **save 항목만** 건너뛰고 남겨 둔다(최신 창이 보낸다).
     사진 업로드 항목은 예전(v331) 그대로 보내고 기록 연결 대기(link)로 남긴다 — 처음엔 대기열 전체를 멈췄다가 photo-intake-safety ③-2 가 잡아 고쳤다.
     `cloudAutoSave` 도 멈춘다 — 다른 창과 같이 쓰는 '안 올린 변경' 표시(localStorage `hj_relay_unsynced`)를 남기지 않는다.
  ② `relayConflictModal`: 오래된 창이면 ② 없는 창(`[data-stale-conflict]` — 차이 확인 + [닫기]·[🔄 안전판 보관하고 새로고침]).
     창이 떠 있는 사이 오래돼도 ② 와 첫 연결 '이 기기 자료를 서버에 올리기'는 기준 revision 을 바꾸기 전에 멈춘다.
  ③ `relayLoadApply`: 오래된 창이면 적용하지 않는다(서버 불러오기도 안 함).
  ④ 오래된 창 경고 띠(`multiTabStaleWarn`)에 단추 `#hjTabWarnAct` [🔄 안전판 보관하고 새로고침] → `hjStaleReload()`: 이 창 자료를 🛡 안전판('오래된 창 자료(새로고침 전)')에
     먼저 넣고(실패하면 확인) `window.__hjStaleReload` 를 세워 창 닫기 경고 없이 새로고침. `__tabBanner(msg, act)` 가 단추를 붙이고, 단추 없는 경고로 바뀌면 뗀다.
     '다른 탭에도 열려 있음' 경고가 오래된 창 경고를 덮지 않게 했다. 문구는 '자동저장을 멈췄어요(서버 저장 포함)' — multi-tab-guard 가 '자동저장을 멈췄' 을 본다.
     방송만 받은 오래된 창(아직 저장 시도 전이라 띠 없음)을 **다시 볼 때(visibilitychange visible)** 띠를 바로 띄운다 — 방송 수신 순간에는 여전히 띄우지 않는다(v240 규칙·multi-tab-guard ③).
- 검사 수정: `relay.e2e.js` 11-2 는 정리 단계에서 저장본(appState)을 직접 되돌리면서 탭의 `__tabStamp` 는 그대로 둬 그 탭이 '오래된 창'이 됐다(그 뒤 v457 문지기가 기기 저장을 막음).
  v534 부터는 서버 저장도 멈추므로 19~21 이 서버 저장을 못 기다렸다 → 정리 때 `__tabStamp` 도 되돌린 저장본에 맞춘다(앱 코드는 appState 를 문지기 거래로만 쓰고 그때 stamp 를 맞춘다).
- 핀3곳 hyeonjang-v534-stalelock. 신규 tests/stalelock-v534.e2e.js 4/4(mock relay · 같은 브라우저 두 창 · 390px):
  ① 오래된 창 수정 → 서버 저장 0·자료가 서버에 안 감·🔒 상태·띠 단추·'안 올린 변경' 안 남김·수동 저장·대기열 보내기 0 → 최신 창이 대기열을 보냄
  ② 다시 보면 띠가 바로 · 오래된 창 충돌 창(② 없음) · 최신 창 ①②③ · 떠 있는 사이 오래되면 ② 가 서버·기준 rev 그대로 · 불러오기 적용 안 함
  ③ 띠 단추 → 안전판(그 창 자료·늦은 수정) → '나가시겠습니까?' 없이 새로고침 → 최신 자료·잠금 풀림 ④ 소스·핀.
  기준선 v533 과 변이 no-relay-guard 는 ①, two-in-stale 은 ②, no-bypass 는 ③ 에서 실패 확인.
  회귀: relay 30/30 · relaysync-v530 · multi-tab-guard 6 · demo-banner · sync-conflict-preview 8/8 · relay-queue-preservation · test-stability · delay-v347 · office-intake(-auto)-sync ·
  pages-artifact · backup-visible · settings-safety · office-ops-conversion · folderguard-v532 · pcupload-v531 · photo-intake-safety 20 · paid-work-gate · legacy-commercial-gate ·
  shared-todo 15/15 · version-banner · shareinbox-v416 · bathlink-v411 · mobile-photo-upload · media-intake 통과. 가짜 relay 를 쓰는 검사 묶음 37개: 33 통과,
  실패 4 = 이 컨테이너 환경 실패(document-select·document-upload·team-workboard — main 에서도 같음) + photo-intake-safety(위에서 고친 뒤 통과).

## 2026-10-31 v533 🏦↔📑 통장 입금 ↔ 작업내역서 자동 맞추기 (대표 "다른거 개발" → "이어서 진행")

- 왜: v527 로 협력사 작업내역서(현장 여러 곳)의 받을 돈을 📑 장부로 보게 됐지만, 협력사는 **내역서 한 장 단위로** 입금한다. 통장 가져오기(v350)는
  입금자가 고객명·현장명과 맞을 때만 현장을 제안해서 협력사 입금 줄은 '맞는 현장을 모르겠어요'로 남았고, 장부에서 한 장씩 [💰 입금]으로 다시 적어야 했다.
  게다가 내역서 입금을 현장마다 같은 입금자로 나눠 적으면, 다음 가져오기에서 v350 의 '전에 같은 입금자' 단서가 그 협력사 입금을 엉뚱한 현장 하나로 제안할 수 있었다.
- 한 것:
  ① `hjBankStmtMatch(row, hjStmtLedger())` — 입금자(또는 메모 열)가 내역서 거래처(`stmt.to`, 정규화 `hjBankNorm` · 은행이 잘라 보인 이름 포함)와 맞고
     **금액이 그 내역서 남은 돈과 같을 때만** 그 내역서를 제안(체크). 같은 금액 내역서가 둘·같은 거래처 여러 장 합계와 같음·일부 입금(남은 돈보다 적음)·
     금액만 같음(입금자 다름)은 **힌트만**(체크 안 함). 1글자 이름은 맞추지 않는다. 우선순위: 이미 나눠 적은 입금 → 내역서 제안 → 현장 제안(v350 그대로) → 힌트(내역서 힌트 먼저).
  ② 가져오기 화면: 현장 고르기 목록 끝에 `<optgroup>📑 작업내역서</optgroup>`(남은 돈 있는 것 + 지금 고른 것), 값은 `stmt:<src>`. 요약 줄에 '📑 내역서 제안 n건'.
     직접 고르면 '→ 현장 n곳에 남은 돈 비율로 나눠 적어요', 남은 돈보다 많으면 체크를 풀고 알림. 내역서에 든 현장을 현장으로 바로 고르면 '협력사 입금이면 그 내역서를 고르세요'
     (현장으로 바로 적으면 장부에 받은 돈으로 안 잡힌다 — 기존부터 있던 어긋남을 화면에서 막는다).
  ③ 저장: 내역서 줄은 v527 `hjStmtPayApply(src,{amt,d,method:'계좌이체',payer})`. 한 내역서에 고른 줄 합계가 지금 남은 돈보다 많으면 **아무것도 적지 않고** 멈춤.
     확인 창 문구에 '📑 작업내역서 입금 n건은 … 나눠 적어요' 한 줄. 저장 뒤 '다음 할 일'(입금 확인 문자·증빙)은 **현장 줄만** — 협력사 입금을 그 현장 고객에게 확인 문자로 보내지 않게.
  ④ `hjStmtPayApply` 가 `o.payer` 를 받고, 한 번에 나눠 적은 기록에 같은 `stmtPay`(묶음 id)를 붙인다. `hjBankStmtDup` = 같은 내역서·같은 날 묶음 합계가 그 줄 금액과 같으면 '이미 기록됨'
     (묶음 id 없는 v527 기록은 그날 합계). 같은 날 두 번 받은 것은 묶음마다 본다. 색인 `hjBankStmtDupIndex()` 는 화면마다 한 번.
  ⑤ `hjBankMatch` 의 '전에 같은 입금자' 단서에서 내역서 입금 기록(`x.stmt`)을 뺀다. 📑 장부에 [🏦 통장 파일로 맞추기](`data-stmtbank` → `hjBankImportView()`, 남은 돈 있을 때만).
- payLog 기록에 `stmtPay` 필드가 늘었을 뿐 최상위 키 수(41)·직렬화 경로는 그대로.
- 핀3곳 hyeonjang-v533-bankstmt. 신규 tests/bankstmt-v533.e2e.js 5/5(정적 서버만 · 합성 자료 · 바깥 요청 0):
  ① 규칙 12가지 ② 묶음·예전 기록·같은 날 두 번·'전에 같은 입금자' 제외 ③ 390px 장부 단추 → csv → 내역서 2줄 체크·힌트 2줄·현장 1줄 → 저장(현장 4곳 나눔·다음 할 일 1줄)
  ④ 같은 파일 다시(이미 기록됨·억지 체크도 안 적음)·직접 고르기·내역서 현장 직접 고름 알림·남은 돈 초과 막음 ⑤ 소스·핀.
  기준선 c35148f(v532) 는 ①, 변이 no-stmt 는 ③, no-dup·prev-stmt 는 ②에서 실패 확인.
  회귀: bankimport-v350 4/4 · stmtpay-v527 6/6 · stmtimport-v526 9/9 · pay-receipt 14 · paylog-correction 5/5 · payproof-v348 3/3 · receipt-project · recv-entry 11 · vatproof-v349 4/4 통과.
- 안 한 것: 한 줄을 여러 내역서에 나눠 적기(합계가 같으면 힌트로 장부 [💰 입금]을 안내), 협력사 입금 증빙(세금계산서) 일괄 기록, 은행 xlsx 의 실제 열 이름 추가 확인(v350 규칙 그대로).

## 2026-10-31 v532 🛡 오래된 탭이 폴더 _현장.json 을 덮지 않게 + 폴더 저장본이 '더 새것'처럼 보여도 내용이 다르면 자동으로 덮지 않기

- 왜(10/31 실측, PC 폴더 파일을 읽기만 해서 확인): 15:14 에 폴더 `_현장.json` 이 그날 아침 자료(현장 56·견적 0 — 그날 반영한 견적·내역서가 없음)로 다시 써졌다.
  11:14 백업과 aiOps 만 다르고 같았다 — 아침부터 열려 있던 다른 앱 창이 몇 시간마다 AI 점검(aiOps)으로 markDirty → 3분 뒤 폴더 자동 저장을 한 것.
  그 창의 기기 저장(IndexedDB)은 다중 탭 문지기(`guardedPersistCurrentState` — 저장본 savedAt 대조)가 막았지만, **폴더 쓰기(`saveProject`)에는 문지기가 없었다.**
  그 파일은 저장 시각이 더 나중이라 다음 폴더 연결 때 `loadProject` 가 '로컬 저장본이 더 새것'으로 보고 오늘 작업을 옛 자료로 바꿀 수 있었다(그 뒤 서버까지).
- 한 것:
  ① `saveProject` 는 먼저 `guardedPersistCurrentState()` 를 통과해야 폴더에 쓴다 — 다른 탭이 더 최근에 저장했으면(방송이 없어도) false/throw → 쓰지 않고 `__tabStale`·경고 띠.
     최신 탭은 기기 저장본과 폴더 파일이 같은 내용이 된다(폴더가 더 나중 시각이어도 내용이 같아 다음 연결 때 조용히 적용).
  ② `scanDir` 이 폴더를 읽기 직전의 이 기기 자료를 `window.__hjPreScanData` 로 잡아 두고, `loadProject` 는 폴더 저장본이 더 오래됐으면 예전 그대로(이 기기 유지),
     그렇지 않은데 이 기기에 저장 자료를 적용한 적이 있고(`__dataAt` — 기존 '로컬이 더 새것' 분기와 같은 전제. 없으면 첫 연결로 보고 예전처럼 폴더 적용 —
     project-scan-order 의 첫 연결 경로가 이것을 지킨다) 내용 서명(`hjDataSig` — 현장 이름·견적 id·파일 수·서버 사본 수·배정 수)이 다르면 **자동으로 덮지 않고** 이 기기 자료를 유지한 뒤
     확인 창(`hjFolderNewerChoice` — 두 자료 요약): [이 기기 자료 유지(권장)] = 폴더 파일을 지금 자료로 다시 씀 / [폴더 저장본 불러오기] = 🛡 안전판 먼저.
     이 기기 자료가 없으면(첫 연결) 예전처럼 폴더를 적용한다.
- 핀3곳 hyeonjang-v532-folderguard. 신규 tests/folderguard-v532.e2e.js 5/5(같은 브라우저 두 탭 — 방송 끈 채 저장본 문지기만으로 막힘 · 더 나중·다른 내용 → 유지+창 → 유지가 다시 씀 · 불러오기는 안전판 먼저 · 같은 내용/더 오래됨/첫 연결).
  기준선 v531 과 변이 no-guard 는 ①, 변이 no-choice 는 ②에서 실패 확인. `pcupSave` 도 기기 저장본 문지기가 false 면 서버·폴더에 쓰지 않고 멈춘다.
  폴더 저장·불러오기·스캔·다중 탭을 건드리는 회귀 81개: 75 통과, 실패 6 = 이 컨테이너 환경 실패 5(main 에서도 같음 — apartment-projects·document-select·
  document-upload·leakintakeweb-v431·team-workboard) + project-scan-order(첫 연결 회귀 — __dataAt 전제를 둬 고친 뒤 통과).
- 사람이 할 일(10/31 대표에게 알림): 아침부터 열려 있던 앱 창·폴더의 옛 `현장.html` 창을 닫기. PC 의 그 폴더 파일은 백업(`_현장_백업_클로드_20261031_1625_오래된탭저장본.json`)만 해 두었다 —
  `_현장.json` 을 고쳐 쓰는 것은 자동 승인에서 막혀 대표 확인을 기다린다. v532 가 배포되면 그 파일이 남아 있어도 확인 창이 막는다.

## 2026-10-31 v531 📤 PC 사진을 다른 기기에서도 — 서버 사본이 없는 사진 일괄 올리기(이어하기) + 폴더 자동 저장 최대 대기 (대표 "네 올려주고" → "개발 진행")

- 왜: PC 에만 있는 사진(서버 사본 `_driveId` 없음) 600여 장이 폰에서 빈칸이었다. 클로드가 PC 탭에 스크립트를 넣어 10장씩 올리다가
  크롬이 뒤에 있던 탭을 닫아(메모리 절약으로 보임) 135장쯤 뒤에 멈췄고, 새로 뜬 탭은 확장 프로그램 접근도 막혀 이어 갈 수 없었다.
  탭에 넣는 일회용 스크립트 대신 앱 기능으로 만든다 — 대표가 단추 하나로 이어서 올릴 수 있게.
- 같은 날 확인한 결함: 폴더 자동 저장(`_현장.json`)은 '마지막 변경 뒤 3분'이라, 3분 안쪽 간격으로 계속 손대면(업로드가 2분마다 저장) 몇 시간이고 안 써졌다.
  업로드 중 폴더 파일의 savedAt 이 업로드 전 그대로였다.
- 한 것:
  ① `pcupTargets()` = 사진·동영상 아님·`_driveId` 없음(저장본에서 되살린 `_virtual` 기록 포함 — 새로고침 직후 PC 기록은 전부 _virtual 이다).
     `pcupFile` 은 `getFileOf`(핸들·_file) → 없으면 저장 경로(prefix/name)로 폴더에서 찾는다. 크기가 기록과 다르면 건너뜀. 형식을 모르는 HEIC 등은 확장자로 image/heic 를 붙여
     해석 못 해도 원본을 올리게 한다(서버 허용 형식).
  ② `pcupRun` 10장씩 `relayUploadFiles`(기존 경로 그대로 — `_driveId` 주입) → 묶음마다 `guardedPersistCurrentState` + `relaySaveNow`, 5묶음마다·끝에 폴더 저장.
     멈춤: [멈추기]·`__tabStale`·relay 없음·인증 실패·대기열로 간 것(연결 끊김)·업로드 3묶음 연속 0장. 못 읽은 원본은 그 실행(세션)에서만 건너뛴다.
     진행은 localStorage `hj_pcup` — 탭이 죽으면 running:true 로 남아 다음 창이 '지난번에 n/m장까지 올리다 멈췄어요'를 보여 준다. 화면 꺼짐 방지(wakeLock).
     올린 사진은 실행 안에서 fileKey → 서버 id 로 기억하고(`run.uploaded`), 묶음마다·끝에 지금 `state.files` 에서 표시 없는 같은 기록에 다시 붙인다(`pcupRelink`).
     10/31 탭 업로드 뒤 15:14 폴더 저장본에 새 사본 표시가 하나도 없었다 — 업로드 사이 사진 기록이 옛 사본으로 바뀌는 경로가 있으면 표시를 잃고 다음에 또 올리게 된다. 그 방어선.
  ③ 입구: 🩺 건강 줄 '📤 폰에 안 보이는 사진 N'(폴더+서버가 연결된 PC 에서만, 0 이면 숨김) · 🔄 PC↔폰 동기화 창의 단추. 더보기 항목은 늘리지 않았다(126개 핀 검사 12곳).
  ④ `scheduleFolderAutoSave()` — 이미 예약돼 있으면 미루지 않는다(최대 대기 3분). `saveProject` 성공 때 예약을 비운다. markDirty·자동저장 켜기·웹 업무 연결 세 곳이 같이 쓴다.
- 핀3곳 hyeonjang-v531-pcupload. 신규 tests/pcupload-v531.e2e.js 6/6(mock relay + 가짜 폴더: 건강 줄→창→올리기·건너뛰기·HEIC·서버/기기/폴더 저장 →
  멈추기·이어서(중복 0) → 새로고침 뒤 남은 수·지난번 안내 → 자동저장 예약 → 업로드 사이 기록이 옛 사본으로 바뀌어도 다시 붙임 → 폰엔 항목 없음·핀).
  기준선 v530 과 변이 no-done 은 ①, 변이 debounce 는 ④, 변이 no-relink 는 ⑤에서 실패 확인.
  관련 healthline-v524·casefolder-v525·relaysync-v530·photo-intake-safety·project-scan-order·shared-todo·office-intake(-auto)-sync·mobile-more-tools·settings-safety·board-v351·v526~v529 통과, 정적·단위 전부 통과.
- 안 한 것: 폰에서 'PC 에서 올려야 보이는 사진 N장' 안내, 같은 원본을 가리키는 기록 두 개를 한 번만 올리기, 크롬 메모리 절약 예외 등록(브라우저 설정 — 대표가 직접).

## 2026-10-31 v530 📱 다른 기기 최신 자료 자동 반영 — 이 기기에 안 올린 변경이 없으면 열 때·다시 볼 때 서버 최신본을 자동으로 (대표 "모바일로 접속했을 때 최신 자료로 보여지는지 확인하고 검토진행해줘")

- 확인(10/31 14:18, PC 탭에서 읽기만): PC 의 그날 작업은 서버(relay)에 다 올라가 있었다 — revision 919, 현장 61·견적 32·파일 1,378·미배정 사진 107 이 PC 와 같았다.
  그런데 폰은 열 때 '☁️ 서버에 더 최신 자료가 있습니다' 배너의 [불러오기]를 눌러야만 바뀌었고(v105 설계 — 자동 적용 금지), 배너를 놓치거나 [나중에]를 누르면 옛 자료 그대로였다.
  앱을 백그라운드에서 다시 볼 때는(완전히 다시 열지 않으면) 확인조차 하지 않았다.
- 한 것:
  ① '안 올린 변경' 표시 `hj_relay_unsynced`(localStorage — 동기 쓰기, `idbSet` 을 가로채는 검사·저장 경로와 섞이지 않게) + 이번 세션 변경 번호 `__relayEditSeq`: 서버로 자동 올리기(`cloudAutoSave`)를 예약할 때 켜고, 저장(`relaySaveNow`·대기열 `cloudFlushQueue`)이나 불러오기(`relayLoadApply`)가 성공하면 끈다 — 보내는 사이 또 손댔으면 끄지 않는다.
     값이 없는 기기(이 판을 처음 연 기기)는 '모름' → 자동 반영 안 함. 한 번 저장·불러오기가 성공하면 0.
  ② 서버가 더 최신(revision)이면 `relayServerNewer`: 이 기기에 안 올린 변경이 없고, 이번 세션 변경 없음·전송 대기열·사진 대기함(outbox) 비어 있음·사진 넣는 중 아님·창(모달)·견적 편집·입력 칸에 있지 않으면 자동으로 받는다(`relayLoadApply` 그대로 — 🛡 안전판 '다른 기기 자료 자동 반영 전' 먼저, 받는 사이 손대면 'blocked' 로 멈춤).
     하나라도 걸리면 예전 그대로 배너(서버 자료가 이 기기 자료보다 나중에 저장된 것일 때). 내 변경이 있는 기기는 충돌 창에서 사람이 고른다(자동 덮어쓰기 금지 원칙 유지).
  ③ 부팅 때와 앱을 다시 볼 때(`visibilitychange` → `relayResumeCheck`, 1분에 한 번) 확인한다.
  ④ 지난번에 3초 안에 앱을 닫아 서버에 못 올린 변경이 남아 있고 서버가 그대로면 부팅 때 바로 올린다(서버 revision 검사가 그대로 지킨다).
  ⑤ 불러오기로 받은 자료를 이 기기 저장본에도 바로 쓴다(`guardedPersistCurrentState`) — 예전에는 revision 만 새것으로 남고 저장본은 화면을 떠날 때에야 바뀌어, 앱이 그냥 꺼지면 다음에 옛 자료가 뜰 수 있었다.
     받은 뒤에는 '더 최신 자료' 배너를 내린다(충돌 창 ①로 받은 뒤에도 남아 있었다). 배너 단추 44px.
  - 함수만 떼어 돌리는 단위 검사(relay-queue-preservation·test-stability)를 위해 새 전역·함수는 `typeof` 로 확인하고 쓴다.
- 핀3곳 hyeonjang-v530-latestsync.
  - 신규 tests/relaysync-v530.e2e.js 6/6(mock relay, PC + 폰 390): 처음 쓰는 폰은 배너 · 다시 열면 자동 · 안 올린 변경이 있으면 충돌 창 · 다시 볼 때 자동/창이 떠 있으면 배너 · 남은 변경 올리기 · 핀.
  - 실패해야 할 때 실패하는 것도 확인했다: 기준선 v529 는 ①에서, 변이 no-ff(자동 반영 끔)는 ②에서 떨어진다.
  - 기준선·변이 index.html 은 테스트가 따로 띄운 로컬 서버(8301)로 준다 — route.fulfill 로 준 문서는 크롬이 주소를 'unknown' 으로 보고 localhost(mock relay) 요청을 로컬 네트워크 접근 규칙으로 막아, 앱과 다른 이유로 떨어졌다.
- 검토에서 같이 찾은 것(코드 변경 없음): 사진 기록 1,272장 중 610장은 원본이 PC 폴더에만 있고 서버(드라이브)에 없다(`_driveId` 없음) — 폰에서는 '빈 사진'으로 보인다(`needsPreviewRepair`).
  대부분 예전 `_정리완료/` 사진이고, 10/31 정리한 `현장사진/` 일부도 있다. 서버로 올리는 일괄 도구는 아직 없다(다음 판 후보 — 올리기는 대표 확인 뒤).
- 안 한 것:
  - 폰 화면에 '마지막으로 받은 시각' 상시 표시.
  - 부팅 때 자동 시드(세금 달력·Cowork 예약 등)가 서버 확인보다 먼저 끝나 '이번 세션 변경'으로 잡히면 그 부팅은 예전처럼 배너(안전 쪽).

## 2026-10-31 v529 🧰 클로드 명령어 모음 — 옛 🖥 Cowork 작업 지휘부를 분류·준비물·찾기가 있는 명령어 모음으로, 10/31 클로드가 손으로 한 일 10가지를 기본 명령으로 (대표 "이렇게 클로드가 개입할 수 있도록 명령어 모음집을 추가해줘")

- 왜: 10/31 하루 동안 클로드가 대표 말을 받아 손으로 한 일(톡클라우드에서 받은 사진 정리·카톡 대조·미배정 배정·중복 정리·작업내역서 반영·매출 점검·청구 누락 찾기·현장웹 두 창 저장·앱 개발)을 다음에는 대표가 명령 한 번 붙여 넣어 시킬 수 있게. 앱에는 이미 'Cowork 작업 지휘부'(명령 5개, 복사·수정·추가)가 있었으나 분류·준비물 안내가 없고 이름도 'Cowork'였다(지금은 클로드).
- 한 것:
  ① 기본 명령 10개 추가(`cwDefaultsV529`): 📥 받은 사진 정리·배정 · 💬 카톡 대화로 누락 사진 찾기 · 🧭 현장 없는 사진 배정 · 🔎 중복 사진·파일 정리 · 📑 작업내역서·견적서 반영 · 🧮 매출 점검 · 💰 협력사 입금 기록 · 🔍 청구 안 된 작업 찾기 · 💾 현장웹 저장·백업 확인 · 🛠 현장웹 기능 개발·오류 고치기.
     - 자료를 만지는 명령에는 지킬 것(`CW_SAFE`: 삭제 금지·_중복정리_보관_{오늘}·_현장.json 백업 먼저·앱 파일 손대지 않기·현장웹 두 창이면 먼저 알리기·애매하면 멈춤)이 붙는다. 입금은 '애매하면 기록하지 말고 묻기·로그인 안 함', 내역서는 '계좌 비움', 개발은 'PR 만, 병합 안 함·공개 저장소라 실제 고객 정보 금지'.
     - 이미 쓰던 목록에는 빠진 기본 명령만 뒤에 붙는다(기존 `coworkTasksEnsure` 규칙) — 대표가 고친 명령·내 명령은 그대로. 저장 모양 {id,title,icon,prompt,builtin} 은 바꾸지 않았다(분류·준비물은 id 로 `CW_META`).
  ② 화면(`coworkTasksManage`): 제목 '🧰 클로드 명령어 모음', 분류 📸 사진 · 📑 견적·매출·입금 · 🧾 정산·세무 · 🛠 현장웹 저장·개발 · ✏️ 내 명령. 분류 안은 정해진 순서(옛 명령이 앞에 저장돼 있어도). 명령마다 '준비:' 한 줄(무엇을 받아 두고 무엇을 채울지).
     - 🔍 찾기(이름·준비물, 여러 낱말은 모두 들어간 것). 내가 쓴 이름·아이콘은 글자로만 그린다(옛 코드는 아이콘을 그대로 넣었다).
  ③ 복사: 스킬 줄 + 명령, 명령 안의 {오늘} 은 복사할 때 오늘 날짜(YYYYMMDD)로(`cwFill`, 저장된 명령은 그대로). 안내 '— 클로드에 붙여넣으세요'(옛 'Cowork에').
  ④ 이름: 더보기 '🖥 Cowork 지휘부' → '🧰 클로드 명령어'(id `cowork` 그대로 — 즐겨찾기·최근 사용 유지), 도움말·AI 도우미 도구(`cowork_tasks`)·사용 안내·스킬 명령문 카탈로그도 '클로드'로. 카탈로그에 새 명령 6줄과 manmul-as·manmul-contract·manmul-tax 를 더했다. ⏰ Cowork 예약은 그대로 뒀다.
- 핀3곳 hyeonjang-v529-claudecmds.
  - 신규 tests/claudecmds-v529.e2e.js 7/7: 기본 명령·화면·복사·찾기·카탈로그·폰 390·핀.
  - 실패해야 할 때 실패하는 것도 확인했다: 기준선 v528 은 ①에서, 변이 no-fill({오늘} 안 바꿈)은 ③에서 떨어진다.
  - rehearsalfix-v449 의 복사 안내 단언을 '클로드에 붙여넣으세요'로 바꿨다(의도한 문구 변경).
- 안 한 것:
  - 지금 보는 현장 이름을 명령에 자동으로 넣기. 명령의 [ ] 칸은 사람이 채운다.
  - 기본 명령 문구를 고쳐도 이미 저장된 기본 명령은 바뀌지 않는다(옛 규칙 — [기본값 복원]을 눌러야 새 문구).

## 2026-10-31 v528 💬 카톡 보고 대조·사진 배정 — 협력사 톡방의 '사진 N장 + 현장 이름' 보고로 앱에 없는 사진(누락 의심)을 찾고 현장 없는 사진의 현장을 제안 (대표 "개발 계속 진행")

- 왜: 10/31 실자료에 현장 없는 사진 107장(드라이브, 6~10월)이 있었다. 협력사 톡방에는 사진을 보낸 바로 뒤 현장(아파트·동·호수)을 적은 보고가 남아 있다. 10/31 에 클로드가 대화 내보내기(.txt)와 사진 시각을 손으로 맞춰 배정했고, '현장 웹에 누락된 사진' 날짜 확인도 손으로 했다. 이 일을 앱이 한다.
- 한 것:
  ① 입구: 사진 탭 ⋯ 사진 도구 → '💬 카톡 보고 대조·사진 배정', 🧭 추측 배정 창 아래 [💬 카톡 대화 파일로 찾기]. .txt 여러 개를 한 번에 고른다(utf-8, 깨지면 euc-kr). 대화 파일은 저장하지 않는다.
  ② 읽기(`hjChatParse`): PC 내보내기(날짜 줄 + '[이름] [오후 h:mm] 내용', 다음 줄로 이어지는 글)와 폰 내보내기('2026년 8월 4일 오후 4:12, 이름 : 내용' · '2026. 8. 4. 오후 4:12, 이름 : 내용'). 오전 12시는 0시.
  ③ 보고(`hjChatReports`): '사진 N장'·'동영상' 메시지마다 같은 사람이 10분 전 ~ 30분 뒤에 쓴 글에서 현장 후보(v526 `hjStmtMatch` 0.5 이상)가 있는 가장 가까운 줄.
     - 연달아 보낸 사진 메시지는 한 보고(`hjChatMerge` — 카톡은 30장씩 묶어 보내 52장이 '사진 30장'·'사진 22장' 두 메시지가 된다).
     - '나' = 사진 메시지를 가장 많이 보낸 사람(`hjChatMe`). 상대가 보낸 사진(확인 요청 등)은 쓰지 않는다.
     - 사진 메시지마다 앞뒤 시간 창만 훑는다(대화는 시각순) — 합성 2만 줄 단톡방에서 3.6초 → 0.04초(전체를 훑으면 화면이 멈춘다).
  ④ 대조(`hjChatAudit`, 읽기 전용): 내 보고마다 그 현장 사진이 보고 전 72시간 ~ 뒤 1시간 안에 앱에 몇 장 있는지. 모자라면 ⚠ 누락 의심.
     - 서류 사진(견적서·내역서 송부)은 '서류 사진'으로 따로 — 사진 보고와 합치면 장수가 부풀어 누락으로 잘못 잡힌다.
     - 14일 안에 같은 현장 사진을 다시 보낸 것(앞선 보고가 ✓, 장수 80% 이상)은 '앞서 보낸 사진'. 글에 작업 날짜('9월 23일 …')가 있으면 그날 밤 기준.
     - 사진 시각은 폰 카메라 이름(20260702_104320)이 먼저(`hjChatPhotoTime`) — 드라이브 기록 시각(when)이 올린 날인 사진이 있다.
  ⑤ 제안(`hjChatPhotoPlan`): 현장 없는 사진을 촬영 뒤 첫 내 보고(72시간 안)로 묶는다. 카톡에서 저장한 사진(KakaoTalk_…, 이름 시각이 저장 시각)·화면 캡처는 뺀다.
     - 기본 체크는 '현장 찾음 + 보낸 장수와 같음 + 보고 12시간 안에 찍음'만, 나머지는 참고(체크 해제, 현장은 미리 골라 둠). 보낸 것보다 훨씬 많으면 '확인' 표시.
     - [체크한 묶음 배정] 전 안전판 '카톡 보고 배정 전' 1회 — 못 만들면 아무것도 바꾸지 않는다(🧭 추측 배정과 같은 규칙). 배정은 현장까지만(세대 연결은 기존 화면).
- 핀3곳 hyeonjang-v528-chatphoto.
  - 신규 tests/chatphoto-v528.e2e.js 6/6: 읽기·보고·대조·제안·화면·핀. 합성 대화·사진만.
  - 실패해야 할 때 실패하는 것도 확인했다: 기준선 v527 은 ①에서, 변이 no-me(상대 보고도 씀)는 ④에서, merge-doc(서류 사진을 사진 보고와 합침)은 ③에서 떨어진다.
  - stmtpay-v527 의 핀 검사는 'v527 이상 + 세 곳 같음'으로 바꿨다.
- 실제 자료(읽기만, 바꾸지 않음): 10/31 협력사 톡방 6개 대화로 미리 돌려 보니 내 보고 64건 중 ✓ 32 · ⚠ 누락 의심 13(6~10월) · 현장 못 찾음 15 · 서류 사진 3 · 앞서 보낸 사진 1. 현장 없는 사진 제안은 3묶음, 모두 참고(장수가 다르거나 보고와 12시간 넘게 떨어짐).
- ⚠ 개인정보: 이 저장소는 공개다. v526 테스트·주석과 이 문서에 실제 고객 주소(아파트·동·호수)와 매출 금액이 들어가 있던 것을 합성 이름·호수로 바꿨다(최종 코드 기준). PR #198 의 앞 커밋 3개(v526·v526 검토·v527)에는 아직 남아 있으니 병합은 'Squash and merge' 로(main 기록에 안 남게) — 앞 커밋까지 지우는 강제 푸시는 대표 승인 뒤. 테스트·주석·이 문서·커밋 메시지에 실제 고객 주소·사람 이름·매출 금액을 쓰지 말 것 — 실자료 확인은 저장소 밖(스크래치)에서.
- 안 한 것:
  - 누락 의심 사진을 톡클라우드에서 받아 오기(로그인 필요 — 사람이 받아 넣는다).
  - 사진 메시지 없이 글만 있는 보고, 상대가 보낸 사진의 현장 제안.

## 2026-10-31 v527 📑 작업내역서 장부 · 💰 내역서 입금 · 📂 폴더의 내역서 바로 반영 (대표 "개발 계속 진행")

- 왜: v526 으로 내역서를 현장별 견적(수주)으로 넣으면 협력사가 돈을 줄 때까지 그 현장들이 모두 미수로 잡힌다(10/31 실자료: 현장 32곳). 협력사는 내역서 한 장 단위로 입금한다 — 현장마다 💰 입금 기록을 32번 넣을 수는 없다. 또 앱이 이미 색인한 `작업내역서/` 폴더의 엑셀을 반영하려면 파일을 다시 골라야 했다.
- 한 것:
  ① 견적 작성 탭 맨 위에 '📑 작업내역서 — 협력사에서 받을 돈' 장부(`hjStmtLedger`/`hjStmtLedgerHTML`). 내역서(stmt.src)별로 거래처·작성일·현장 수·합계·받음·남음을 보여 준다.
     - 합계는 그 내역서 견적의 합계다(집계 제외 견적은 뺀다). 받은 돈은 수금 이력 중 `stmt` 가 그 내역서인 기록의 합이다. 맨 위에 남은 돈 합계.
  ② [💰 입금](`hjStmtPayView` → `hjStmtPayApply`): 받은 금액을 그 내역서 현장들에 남은 돈 비율로 나눠(원 단위, 큰 나머지 순 — 합이 정확) 현장마다 입금 기록을 남긴다.
     - 입금 기록은 기존 한 곳(`hjPayRecordAdd`)을 그대로 쓴다: 받은 돈 누계·수금 이력·미수 독촉 작업 닫기.
     - 기록에 `stmt`(내역서)·`memo`·결제 방법·증빙(세금계산서 등)이 붙는다.
     - 막는 것: 남은 돈보다 많은 금액, 미래 날짜, 지워진 현장(나눈 금액이 어긋나지 않게 아무것도 안 적음). 창에서 나눔 미리보기가 금액을 고칠 때마다 바뀐다.
  ③ 📂 앱이 색인한 작업내역서 엑셀(`작업내역서/` 폴더, 또는 이름에 작업내역서·공사내역서 — 양식·서식 제외)을 장부 아래에 '아직 안 넣음'으로 보여 준다.
     - [📑 반영]은 파일 고르기 없이 원본(`getFileOf`)을 읽어 v526 확인 창을 연다. 반영한 파일은 목록에서 빠진다(stmt.src = 파일 이름).
- 핀3곳 hyeonjang-v527-stmtpay.
  - 신규 tests/stmtpay-v527.e2e.js 6/6: 장부·나누기·입금·화면·폴더 파일·핀.
  - 실패해야 할 때 실패하는 것도 확인했다: 기준선 v526 은 ①에서, 변이 no-split(큰 나머지 나눔 제거)은 ②에서 떨어진다.
  - stmtimport-v526 의 핀 검사는 'v526 이상 + 세 곳 같음'으로 바꿨다.
- 실제 자료: 이 판은 자료를 바꾸지 않는다. 배포되면 장부에 내역서 7장과 남은 돈 합계(v526 의 1원 보정이 들어간 값)가 보인다. 협력사 입금이 들어오는 대로 [💰 입금]으로 적으면 된다.
- 안 한 것:
  - 통장 거래내역 가져오기(🏦)에서 협력사 입금을 내역서에 자동으로 맞추기. 지금은 금액이 같아도 사람이 [💰 입금]을 누른다.
  - 내역서별 받을 돈의 기간(에이징) 표시.

## 2026-10-31 v526 📑 작업내역서 반영 — 협력사에 보낸 작업내역서 엑셀(작업 날짜 | 위치 | 작업명 | 작업비용)을 현장마다 견적 1건(수주)으로 (대표 요청 10/31 "내역에 있어 해줘")

- 왜: 누수나라·더케이 같은 협력사 일감은 견적서 없이 작업내역서로 청구한다. 10/31 실자료에는 작업내역서 7장(공사내역서·세금계산서 품목표 포함), 현장 32곳이 있었다. 이 금액은 앱 매출에 하나도 없었다. 대신 같은 현장의 입찰본과 다른 업체 이름의 비교견적이 매출로 잡혀 있었다(실제의 약 2.7배). 손으로 옮기면 내역서 한 장에 현장이 8곳이다.
- 한 것:
  ① 견적 작성 탭에 [📑 작업내역서 반영] 단추를 넣었다. 엑셀은 `hjStmtParse` 가 읽는다.
     - 머리글 줄(위치 + 작업비용/금액 + 작업명/날짜)을 찾아 그 칸만 읽는다. 병합 셀 양식(0·3·6·9 칸)도 같다.
     - 날짜·위치가 빈 줄은 위 줄을 잇는다. 금액이 빈 줄은 위 줄 작업명에 붙인다.
     - '소계' 줄은 건너뛰고, '합계' 줄은 줄 합과 대조한다. '서비스'는 0원이다.
     - 시트가 여럿이면 이름에 '통합'이 든 시트만 읽는다.
     - 받는 분·작성일은 엑셀에서 읽고, 없으면 파일 이름 `…YYYYMMDD_거래처` 에서 가져온다.
     - 위치 칸이 없는 양식도 읽는다: 공사내역서(머리글 위 '현장명'·'공사일자', 항목·단가·금액 칸), 세금계산서 품목표(월 | 일 | 품목 | … | 공급가액 | 세액 — 품목 글자를 위치로 쓰고 부가세 기본값을 '공급가'로).
  ② 위치를 현장 후보로 바꾸는 건 `hjStmtMatch` 다.
     - 이름은 동·호수·도시·'아파트'를 뺀 뒤, 포함 관계와 2글자 조각 유사도로 비교한다.
     - 앞 글자가 같으면 후보다(신탄진 '평화'아파트 → 평화로운아파트).
     - 그 현장에 등록된 동·호수와 같으면 +0.35.
     - 사진·견적이 없는 빈 현장은 −0.2. 실자료에 동네 이름이나 호수가 붙은 빈 중복 현장('솔동보람아파트'·'보람아파트 101호' 꼴)이 있었다.
     - 동점이면 자료가 많은 현장이 먼저다. 도시 이름 현장('대전')에는 붙지 않는다.
     - 0.5 미만인데 앱에 없는 아파트면 '＋ 새 현장'을 기본으로 고른다(새벽동 모란아파트 303-704 → 모란아파트).
  ③ 확인 창에서 사람이 고른다.
     - 위치마다 현장을 고른다. 받는 분과 작성일(= 매출 월)을 고칠 수 있다.
     - 부가세: '부가세 포함 합계'가 기본이다. '공급가'를 고르면 +10%.
     - 그 현장에 이미 매출로 잡힌 견적은 목록으로 보여 준다. 체크한 것만, 이번에 새 줄이 들어가는 현장에서만 집계에서 뺀다 — 확인 창의 묶음 그대로(엑셀·PDF 사본, 앱 견적은 견적 레코드 exSum). 현장을 바꾸거나 '반영 안 함'으로 돌리면 체크도 사라진다. 기본은 해제.
  ④ [반영]은 `hjStmtApply` 가 한다.
     - 현장마다 견적 1건(result 'won')을 만든다. 같은 현장의 여러 위치는 한 건으로 묶는다.
     - 계좌(accountIdx)는 null 로 비운다. 계좌는 건별로 대표가 고른다.
     - 견적에 `q.stmt={v,doc,to,date,file,key:'파일#현장',vat,total,lines}` 를 단다.
     - 이미 들어간 줄(날짜·위치·작업명·금액이 같은 줄 — 어느 내역서 견적이든, 이름만 바꾼 사본 '(1).xlsx' 도)은 건너뛴다. 그래서 같은 내역서를 다시 넣으면 0건이다.
     - 같은 파일(이름)을 고쳐 줄이 늘었으면 그 현장의 기존 내역서 견적에 새 줄만 붙인다(이미 있는 품목은 그대로, 새 마지막 품목만 1원 단위로 맞춤). 원본 파일 이름은 `stmt.src` 에 따로 둔다(이름에 '#'이 있어도).
     - 새 현장은 실제로 견적이 생길 때만 만든다.
  ⑤ 견적 목록에 📑 내역서 배지를 단다.
- 금액 규칙(`hjStmtGross` — quoteCalc·hjEstBill·taxInvoiceData):
  - 부가세 포함 작업비용은 단가를 공급가로 역산한다. 그런데 앱 견적의 세액은 round(공급가×10%)다. 그래서 합계를 정확히 만들 수 없는 금액이 11개에 1개꼴로 생긴다(270,000·1,150,000·50,000·600,000…). 예: 270,000 → 270,001.
  - 작업내역서 견적(stmt.vat 'included')은 계산 합계가 stmt.total 과 1원 이내로 다르면 stmt.total 을 합계로 쓴다. 세액은 합계 − 공급가다.
  - 품목을 고쳐 차이가 2원 이상이 되면 이 보정은 꺼진다. 보통 견적은 그대로다(245,455 → 270,001).
- 같이 고친 것:
  - 잠복 결함: estimateGroups 2차 병합은 같은 현장·같은 금액이면 이름에 글자가 없는 가상 파일('[견적서] …')을 사본으로 묶었다. 그래서 앱 견적 2건의 금액이 같으면 하나가 매출에서 사라졌다. 예: 같은 아파트 우수관 220,000 두 달 치가 220,000 하나로 잡혔다.
    - 이제 작업내역서 견적(가상 파일 `_stmt` = stmt.key)은 다른 어떤 견적과도 사본으로 묶지 않는다 — 같은 현장의 관계없는 같은 금액 견적 파일의 'PDF 사본'으로 묶여 사라지던 것까지. 같은 공사의 견적 파일이 따로 있으면 반영 확인 창에서 체크해 집계 제외한다.
    - 보통 앱 견적끼리의 규칙은 그대로 뒀다. 복제 견적이 이중 계상될 위험이 있어 대표 확인 뒤 다음 판에 다룬다.
  - 다른 업체 이름 견적 안내(대시보드 점검·견적 배지)에 '비교 견적(들러리)이면 [Σ 집계 제외]'를 더했다. 외주(매입)로 바꾸면 외주비 지출까지 생겨 마진이 틀어진다.
- 실제 자료(10/31): 클로드가 이 판 이전 코드에서 브라우저로 직접 반영했다.
  - 내역서 7장 → 견적 32건. stmt 키가 이 판과 같은 형식이라 같은 엑셀을 다시 넣어도 건너뛴다.
  - 집계에서 뺀 것: 다른 업체 이름의 비교견적, 입찰본, 내역서와 겹치는 견적 — exSum 52건(사본 포함).
  - 새 현장 4곳.
  - 매출이 내역서 기준으로 바뀌었다. 이 판이 배포되면 1원 보정 2건(부가세 포함 합계를 역산하면 1원 어긋나던 것)이 들어간다.
- 핀3곳 hyeonjang-v526-stmtimport.
  - 신규 tests/stmtimport-v526.e2e.js 9/9: 읽기·현장 맞추기·금액·병합·반영·화면·읽기 함정·반영 함정·핀.
  - 독립 검토(별도 에이전트)가 찾은 결함을 고쳤다: ① 내역서 견적이 관계없는 같은 금액 견적과 사본으로 묶여 매출이 사라짐 ② 체크한 뒤 현장을 바꾸거나 '반영 안 함'으로 돌려도 기존 견적이 제외됨 ③ 앱 견적 + PDF 사본 묶음은 반만 제외됨 ④ '총액·계·청구금액' 합계 줄과 '소 계'(띄어 쓴 소계)가 작업 줄로 읽힘 ⑤ 통합 시트 이름이 '전체'면 줄이 두 번 셈 ⑥ 첫 '합계'에서 읽기를 멈춰 다음 구역이 빠짐 ⑦ 같은 내용의 '(1).xlsx' 는 두 번 들어가고, 줄이 는 같은 이름 파일은 통째로 건너뜀, 파일 이름 '#' 에서 깨짐. 덤으로 '작업 위치' 머리글, '자재비용 | 작업비용'(작업비용을 고름), ₩·만원·(VAT포함)·'1.300.000' 금액(못 읽은 금액 칸은 확인 창에 알림), '현장명 | 작성일자 | 합계금액' 같은 정보 줄을 머리글로 잡지 않기, 세액 칸에 금액이 있을 때만 공급가 기본값.
  - 실패해야 할 때 실패하는 것도 확인했다: 기준선 main 은 ①에서, 변이 no-gross 는 ③에서, no-pair 는 ④에서 떨어진다.
  - casefolder-v525 의 핀 검사는 'v525 이상 + 세 곳이 같음'으로 바꿨다. 판이 바뀔 때마다 떨어지지 않게.
  - 견적·매출 관련 테스트 59개(quote-*·estimate-*·revenue-basis·dash-reports·extras-settle·ledger-roundtrip·margin·leakquote 등, 정적 검사 포함)가 마지막 코드로 통과했다. 전체 417개 중 411 통과 — 떨어진 6개(apartment-projects·bathroom-quality-v410·document-upload·document-select·leakintakeweb-v431·team-workboard)는 main(v525)에서도 같은 단언으로 떨어지는 이 컨테이너 환경 문제(다운로드 파일 이름·글꼴 너비)다.
  - 실제 내역서 엑셀 4개(누수나라 9/17·10/13·10/30, 더케이 통합본)를 10/31 실자료 현장 목록으로 읽어 보니, 줄 35개·합계가 모두 맞았고 위치 26곳이 손으로 맞춘 현장과 모두 같았다.
- 안 한 것:
  - 사진으로 보낸 공사내역서·세금계산서 읽기. 글자 읽기 정확도가 금액에 쓰기엔 낮다.
  - 앱에 색인된 작업내역서 파일(작업내역서/ 폴더)에서 바로 반영. 지금은 파일을 직접 고른다.
  - 동·호수 세대 자동 등록.
  - 협력사 입금 기록. 지금은 반영한 견적이 미수로 잡힌다.

## 2026-10-30 v525 '사례 작성' 폴더 제외 — 홍보 글용 사진·파일 모음은 현장 배정 대상이 아니다 (대표 결정 10/30 "빼")

- 왜: 10/30 자료 점검(읽기 전용)에서 미배정 사진 52장 중 30장이 `사례 작성/`(화·목 홍보 원고 작업이 만드는 사례 폴더, GPS 없음)였다. 기타 파일 18건까지 56건이 색인에 들어 미배정 수·🧭 추측 배정·🩺 건강 줄·AI 제안을 흐렸다. 대표가 "빼"라고 결정.
- 한 것: ① `isAppOwnFile` 에 **맨 위** `사례 작성*/` 폴더(어느 깊이의 파일이든, NFC) 추가 — `_정리완료/` 안의 현장 이름이나 `현장사진/사례 작성/` 같은 하위 폴더는 해당 없음. ② `walk` 는 맨 위 `사례 작성*` 폴더에 들어가지 않는다(`__walkSkip`, 기존 `_백업`·`데이터`·`_중복정리_보관`과 같은 줄). ③ `applyData` 의 '저장 기록 되살리기' 루프 맨 앞에서 `isAppOwnFile` 인 기록을 건너뛴다(`__appOwnSkipped`) — 스캔 뒤 자가치유 필터는 PC 스캔 때만 돌아 **폰·서버 병합·되돌리기 경로엔 기록이 남아 있었다**. 건너뛴 게 있으면 다음 틱에 `markDirty()`(저장본도 그렇게 바뀌게), 세션당 한 번 토스트('앱이 관리하지 않는 폴더(사례 작성·백업 등)의 기록 n건을 목록에서 뺐습니다 — 폴더의 파일은 그대로'), 되돌리기(`opts.revert`)에선 조용히. 폴더의 실제 파일은 건드리지 않는다.
- 실제 자료 영향(10/30 저장본 기준): 56건(사진 38 — 그중 현장 있음 8, 기타 18)이 다음 부팅·스캔 때 목록에서 빠진다. 사진 8장의 현장 배정은 사본의 것이고 원본은 `_정리완료/` 에 있다.
- 핀3곳 hyeonjang-v525-casefolder. 신규 tests/casefolder-v525.e2e.js 5/5(규칙 7가지 → applyData 부팅: 3건 제외·2장 유지·dirty·토스트·건강 줄 → 되돌리기도 같고 토스트 없음 → 가짜 디렉터리 핸들로 walk: 맨 위 폴더만 건너뜀 → 소스·핀). 기준선 main 실패(규칙 전부 false)·변이 no-heal(applyData 건너뛰기 제거) 실패 확인. 관련 restore-*·snapshot-*·project-scan-order(+mutations)·boot-config-sync·bootrestore-v520·photo-order·photo-first-screen·photoassign-v523·healthline-v524·importnote-v473·estbackfill-v521·dash-cards 통과, 정적 19개 통과.
- 같이 고친 것(CI 가 토요일 새벽에 돌아 찾음): 어두운 화면 일정표의 '오늘' 칸 배경이 반투명 파랑(`rgba(29,111,224,.1)`)이라 오늘이 토요일이면 요일색 글자(#8fc3ff)와 대비가 낮다고 `tests/darkcards-v453.e2e.js`(calendar saturday)가 떨어졌다 — 날짜에 따라만 나오는 잠복 결함. `body.dark .cal-cell.today{background:#1f3550}` 단색 + `body.dark .cal-cell.sun .cal-d{color:#ffa1a1}`. darkcards-v453·darkfix-v399·darkrest-v459·pcdark-v452·schedule-* 통과.
- 안 한 것: 사례 폴더 사진을 "홍보 자료" 종류로 보여 주기(지금은 색인에서 뺌 — 대표가 원하면 다음 판). Drive 쪽에 같은 폴더가 동기화돼 있으면 Drive 가져오기 경로(`__importTree`)는 별도 — 10/30 저장본엔 driveId 없음.

## 2026-10-30 v524 🩺 자료 건강 줄 — 첫 화면 '오늘 챙길 일' 바로 위 한 줄: 읽지 않은 견적 n · 미배정 사진 n · 중복 후보 n · 백업 n일 전 (개발_구상_20261030 §2-5)

- 왜: '오늘 챙길 일' 카드는 무게순 5줄에서 잘리고 [오늘 그만]으로 하루 숨겨져 v521(안 읽은 견적)·v523(미배정 사진)·중복 정리의 입구가 사라졌다. 자료가 있는 한 늘 보이는 숫자 한 줄이 필요했다.
- 한 것: `hjHealthData()`(읽기 전용: `hjUnreadEstimates().length` · 현장 없는 사진 수 · `hjDupSuspectCount()` · `backupDaysSince()`), `hjDupSuspectCount()` 는 사진 탭 '중복 의심'과 같은 기준(크기+촬영 2초 버킷)인데 `markDuplicates` 와 달리 `_dup` 표시를 건드리지 않는다. `hjHealthLineHTML()` → `[data-health-line="todo|clean"]` 안에 0 이 아닌 항목만 `[data-health=est|photo|dup]` 단추(44px) + 항상 `[data-health=backup]`('백업 n일 전' / '오늘 백업함' / '백업 기록 없음', 7일 넘으면 경고색). 셋 다 0 이면 '🩺 자료 깨끗'. 자료가 없으면 줄 없음. 대시보드 `…+hjHealthLineHTML()+dailyCheckCardHTML()+…`. 클릭 위임 `[data-health]` → `hjHealthOpen(k)`: est→`hjEstimateAutoRead({silent:false,auto:false})`, photo→`hjPhotoSuggestReview({from:'health'})`, dup→`trimDuplicates()`, backup→`backupNow()`. 기존 백업 경고 카드(7일)·백업 넘음 줄(v447)은 그대로(이 줄은 경고가 아니라 상태).
- 핀3곳 hyeonjang-v524-healthline(v522 위; 한 PR 에 v523→v522→v524, 배포 핀 v524). 신규 tests/healthline-v524.e2e.js 4/4(시드 → 글자·순서·오늘 그만 뒤에도 남음 → 네 단추가 각 도구를 부름(전역 함수 바꿔치기로 확인) → 깨끗/경고색/기록 없음/자료 없음 → _dup 불변·폰 390 44px·넘침 없음·두 줄 이하). 기준선 v522 실패(줄 없음)·변이 zero-photo 실패 확인. 관련 dash-cards·health-board·mobile-tap-table·mobile-more-sweep·estbackfill-v521·photoassign-v523·bootrestore-v520·photodupclean-v522 통과, 정적 19개 통과.

## 2026-10-30 v522 중복 정리 도구 '정리본 사본' 거르기 — 원본 폴더에 남은 (1)·사본이 _정리완료 정리본과 바이트가 같으면 정리본을 남기고 사본을 뺀다 (개발_구상_20261030 §2-3)

- 찾은 것: 스캔 때 `settleScannedPhotoCopies` 는 **이름·크기가 같은** 원본↔정리본 짝만 해시로 합친다 → "IMG_0001 (1).jpg" 같은 사본 이름은 남는다. [중복 사진 원본만 남기기](`verifyDuplicatePhotos`)의 자동 정리는 **현장·작업 정보(duplicateMetadata)가 같아야** 후보라서, 사본(현장 비어 있음) ↔ 정리본(현장·공정 있음) 짝은 늘 '정보 달라 자동 정리 대상 아님'(metaDiff)으로 빠졌다. [현장이 다른 같은 사진]은 둘 다 현장이 있을 때만.
- 한 것: ① `hjOrganizedCopyCandidates(refs)` — 정리본 아닌 사진(읽을 원본 있는 것만: `_file`·handle·서버 원본; Drive 만 있는 가상 기록은 조용히 제외 — 매번 읽기 실패로 [다음 묶음 검사]를 막는다)마다 크기가 같고 촬영 시각이 같거나 `baseName`(사본 꼬리 뗀 이름)이 같은 정리본(`_정리완료/`+현장 있음)들을 keeps 로. 사본 쪽에 정리본과 다른 정보(현장·공정·작업명·동호수·누수 태그·메모/글자/견적·드라이브 연결·원본 증빙)가 있으면 `why` 를 적고 읽지 않는다(유지 목록에 이유). ② `verifyDuplicatePhotos` 끝에 두 번째 패스 — 같은 50장·128MB 예산, 사본 해시 → 정리본 해시(파일별 캐시) 같으면 `pairs.push({keep:정리본,file:사본,hash,keepMeta,fileMeta,copy:true})`, 다르면 유지 목록 + `__dupCleanSigs` 메모(두 번째 검사가 미끼를 다시 안 읽음). `stats.copyPairs`. ③ `saveVerifiedDuplicates` 의 정보 재확인은 **검증 때 적어 둔 keepMeta·fileMeta 와 같은지** 본다(옛 쌍은 keepMeta 없음 → 종전처럼 둘이 같아야 함) — 정리 직전 사본에 현장이 생기면 정리하지 않는다. 복구함·안전판·CAS·되돌리기(`restoreDuplicateBatch`)는 그대로 탄다. ④ 창: "안전 정리 가능 n장 (그중 원본 폴더에 남은 정리본 사본 m장)" `[data-dup-copy]` + 쌍마다 '정리본 사본 → 현장 / 공정'. 새 화면·새 저장 키 없음. 사진 탭 배지는 안 달았다 — 같은 크기·시각 짝은 이미 '중복 의심' 수에 들어 있다.
- 핀3곳 hyeonjang-v522-dupcopy(v523 위). 신규 tests/photodupclean-v522.e2e.js 5/5(정리본 2↔사본 2 바이트 같음 · 미끼(바이트 다름) · 사본에만 작업명 · 사본에만 드라이브 · 가상 기록 → 쌍 2·유지 이유·두 번째 검사는 미끼 안 읽음 → 창 표시 → 정리(안전판 1·복구함 1묶음 2장·정리본 그대로) → 복구 → 정리 직전 정보 생기면 거부). 기준선 v523 실패(쌍 0, metaDiff)·변이 no-hash 는 미끼가 쌍에 들어와 실패 확인. 관련 photo-safety-ui(+변이 9)·photo-original-keep(+변이 4)·photo-no-recovery(+변이 5)·estimate-photo-dup-v342(처음엔 Drive 가상 기록을 후보로 잡아 두 번째 검사가 다시 읽어 실패 → readable 제외로 고침)·estimate-dedupe·photo-audit·photo-location·mobile-more-sweep·dash-cards·photoassign-v523·photo-suggest 통과, 정적 19개 통과.
- 안 한 것: 사본 쪽 드라이브 연결·메모를 정리본으로 옮기고 정리하기(`plan.current()` 가 keep 변경도 막아 구조 손질이 필요) — 지금은 '유지' 로 남기고 이유를 보여 준다.

## 2026-10-30 v523 🧭 추측 배정 보기 — 현장 없는 사진 묶음을 한 창에서(추정 현장·근거·사진 3장) 체크해 배정, 안전판 1회, AI 키 없이 (개발_구상_20261030 §2-4)

- 찾은 것: 구상서는 "추측이 AI 패널 안에만 있다"고 썼지만 틀렸다 — 사진 탭에 이미 묶음별 👉 추천(`photoSuggestFor`: gps·revisit·partial 확실 / sameday 참고)과 [✨ 추천대로 n묶음 배정](안전판 뒤)이 있고, 가져오기 뒤 `aiAutoOrganize` 제안 창(날짜 묶음, 일정→GPS 400m, 체크→`assign_photos`, **안전판 없음**, 사진 없음)도 있었다. 없던 것은 ① 사진 탭 쪽 추천에 '그날 일정' 단서 ② 사진을 보며 묶음 단위로 고르는 창 ③ 단서 없는 묶음의 현장 고르기.
- 한 것: ① `photoSuggestFor` 에 `schedule` 참고 단서 — 그날 일정표(💰 제외)가 **한 현장만** 가리킬 때(두 현장이면 없음), GPS·재방문·같은 날 단서가 모두 없을 때만. `PHOTO_SUGGEST_SURE` 는 그대로(일괄 배정에 안 들어감). 라벨 '참고: 그날 일정(표에 이 현장만 있음)'. ② `hjPhotoSuggestReview()` — `clusterPhotos`+`photoSuggestFor` 를 그대로 써서 현장 없는 묶음을 최신순으로: 체크(확실=체크됨, 참고=해제) · `photoImg` 3장(+n) · 날짜·미배정 n장·위치 · 추정 현장+근거 또는 `.psrSel` 현장 고르기(고르면 체크됨). [체크한 묶음 배정] → `hjSnapshot('추측 배정 전',true,true)` 1회, 못 만들면 아무것도 안 바꿈 → 그 묶음의 현장 없는 사진만 배정(`portalAutoSync`), `__photoCache.key=null`, markDirty, 토스트. 입구: 사진 탭 요약 줄 `#btnSuggestReview`(PC '🧭 미배정 n장 추측 배정 보기', 폰은 ✨ 와 나란히면 '🧭 n' — 요약 줄 334px 에 338px 이 되어 두 줄로 접히는 걸 실측으로 피함) · 첫 화면 점검 줄 '미배정 사진 n장 — 추측 배정 보기'(전엔 aiAutoOrganize). ③ `aiAutoOrganize` 제안 창의 [선택 적용]도 안전판 뒤로. 가져오기 뒤 제안(`aiAutoOrgOffer`)·AI 비서 도구는 그대로.
- 핀3곳 hyeonjang-v523-photoassign(v521 위). 신규 tests/photoassign-v523.e2e.js 6/6(일정·GPS·단서 없음·두 현장 일정·💰 일정만·나머지 묶음 → 창 내용 → 안전판 실패 무변경 → 참고 체크+현장 고르기 배정 4묶음 8장+안전판 1개 → 안전판 복원 → 점검 줄·폰 390 44px·넘침 없음 → 소스 훅). 기준선 v521 실패(단추 없음)·변이 no-snapshot 은 SNAPSHOT 에서 실패 확인. 관련 photo-suggest·photo-first-screen·photo-location(unit·e2e·mutations)·photo-safety-ui(+mutations)·photo-order·photo-audit·project-scan-order(+mutations)·dash-cards·mobile-more-sweep·mobile-tap-table·bootrestore-v520·estbackfill-v521 통과, 정적 19개 통과.
- 안 한 것: 폰에서 ✨ 와 🧭 를 하나로 합치기(photo-suggest 검사의 '✨ 추천 n묶음 배정' 문구를 바꿔야 함) · 창 안에서 사진 크게 보기(사진 탭 묶음에서 보라고 안내만).

## 2026-10-30 v521 안 읽은 견적서 — 스캔 뒤 견적서(엑셀·PDF)만 배경에서 자동 읽기 + '읽지 않은 견적서 n건 → [지금 읽기]' (개발_구상_20261030 §2-2)

- 찾은 것: 견적서 폴더의 xlsx·pdf 는 스캔 때 `ocr:'pending'`·`est:null` 로 들어오고 [일괄 글자 읽기(OCR)] 를 눌러야 `hjReadDocFile`(옛 runBatchOCR 안쪽) 이 금액·품목을 채운다 → 그 전엔 `salesEstimateFiles`(대시보드 매출·현장 마진·월말 결산·부가세 준비)에서 빠진다. 안 읽은 건수를 보여 주는 곳이 없었다.
- 한 것: ① `hjReadDocFile(f)` — runBatchOCR 의 파일 하나 읽기를 그대로 뺀 것(동작 같음). 엑셀·PDF 라이브러리를 못 받으면(오프라인) `ocr` 을 'done' 으로 찍지 않고 pending 으로 둔다(`xlsxEstimate` 가 `unavailable:true` 를 돌려줌, `_readFail` 횟수) — 안 그러면 '읽지 않음'이 사라진 채 금액만 비었다. ② `hjUnreadEstimates()`(읽기 함수: pending + xlsx/xls/pdf + 서류 센터 아님 + `_edited` 아님 + 종류 견적서 또는 이름에 '견적') · `hjEstimateReadable(f)`(handle·_file·공유함만 — Drive 만 있는 기록은 이 기기에서 못 읽음). ③ `hjEstimateAutoRead({limit:20,silent})` — 엑셀 먼저, 20건, 세 번 못 읽은 파일은 자동에서 건너뜀, 끝나면 markDirty·render·토스트. 스캔 끝·파일 선택 끝 900ms 뒤 silent 로 건다. 사진 OCR(유료 한도)은 그대로 수동. ④ 견적 탭 위 `hjUnreadEstimateBarHTML()`(`[data-unread-est]`, 원본 없는 n건 안내, `[data-est-read]` 44px) · 첫 화면 점검 줄(dailyCheckData) '읽지 않은 견적서 n건'. 집계 규칙(대표 1건·exSum·purchase)은 그대로.
- 핀3곳 hyeonjang-v521-estunread(v520 위). 신규 tests/estbackfill-v521.e2e.js 4/4(가짜 XLSX 로 격자→견적 진짜 코드 통과, PDF 글자 대역; 읽기 전 4건·_edited 제외·줄·점검 줄 → 오프라인이면 pending 유지 → [지금 읽기] 엑셀 2+PDF 1, 같은 현장 xlsx·pdf 사본은 매출 1건, 원본 없는 1건 남음, 다시 눌러도 중복 없음 → 스캔·선택 훅 소스 확인). 기준선 v520 실패(함수 없음)·변이 mark-done 은 OFFLINE 에서 실패 확인. 관련 estimate-photo-dup-v342·estimate-info·quote-vat·margin·vatproof-v349·dash-cards·mobile-more-sweep + 정적 19개 통과(document-select/upload 는 이 환경의 다운로드 이름 검사만 떨어짐 — main 도 같음).
- 안 한 것: 타사 상호(용진인테리어 등)를 읽어 '매입·비교 견적 후보' 표시 — 격자 파서가 공급자 칸을 안 읽어 다음 판.

## 2026-10-30 v520 푸터 'build vNNN' 표시 누락 고침 — 비동기 부팅이 파서보다 먼저 끝나면 footer 가 아직 없었다

- 찾은 것: 부팅 `(async()=>{…})()` 끝에서 `#buildTag` 에 `build vNNN` 을 쓰는데, 그 `<footer>` 는 본문 스크립트와 외부 스크립트 3개(media-safety·shared-todo-backup·operations-review) 뒤라 부팅이 먼저 끝나면(`document.readyState==='loading'`) 쓸 곳이 없다. PC 1280 에서 60번 중 16번 빈 채, 폰 390 은 거의 없음. IndexedDB 막힘·멈춤 아님(열기 37번 모두 정상) — v519 항목의 "설정 복원이 드물게 안 끝남"은 틀린 진단이었고 다크·글꼴·모바일 모드는 원래 끝까지 복원됐다. 설정 탭의 '앱 버전'(`#appVerNow`)은 영향 없음.
- 한 것: `hjBuildTagApply()` — `readyState==='loading'` 이면 `DOMContentLoaded` 뒤에, 아니면 바로 쓴다. 부팅이 만지는 요소 중 스크립트 뒤에 있는 건 footer 뿐(나머지는 1100~1250행 머리글).
- 핀3곳 hyeonjang-v520-buildtag(v519 위, main 기반). 신규 tests/bootrestore-v520.e2e.js 2/2 — ① 외부 스크립트를 1.5초 늦춰 경합을 일부러 만든 부팅(1280·390)에서 buildTag + 저장한 다크·글꼴·모바일 모드 복원 + 오류 0, ② 보통 부팅 12번 buildTag 12/12. 기준선 origin/main(v519)은 ① BUILDTAG 1280 에서 실패 확인. 관련 dash-cards·mobile-tap-table·note2col-v492·margin1280-v464 + 정적 19개 통과.
- 2026-10-30 부터 올리기 흐름: 묶음(stack) 끝. 판마다 main 위 브랜치 `claude/vNNN-이름` 하나 → `패치\push-vNNN.cmd`(본보기 `push-vNNN-본보기.cmd`) → PR → CI → 병합.

## 2026-10-29 v519 PR #192 CI 고침 — 날짜 따라 깨지던 세금 기한 검사 · CI 글꼴에서 20px 넘치던 마진 표 · 느린 CI 에서 부팅이 되돌리던 모바일 모드

- 찾은 것: 묶음 PR #192 의 첫 CI(run #95)가 410개 중 407 통과, 3개 실패. ① `estimate-photo-dup-v342` 의 '세금 기한은 휴일이면 다음 영업일' — 2026-10-25 기한을 쓰는 검사라 10/26 이 지나자 앱이 지난 기한을 더 다루지 않아 날짜 따라 깨짐(운영 main 도 같은 검사). ② `margin1280-v464` — CI 글꼴(숫자 DejaVu·한글 WenQuanYi)에서 금액 칸이 107px 로 넓어져 표가 982px / 962px 로 넘침(이 환경 Noto CJK 에선 962px 딱 맞음). ③ `note2col-v492` ② — 검사가 모바일 모드를 정한 뒤 부팅의 설정 복원이 폭·터치로 모바일 모드를 다시 정해 되돌림(느린 CI 에서만).
- 한 것: 마진 표 PC 칸 안쪽 여백 `8px 6px` → `8px 4px`(index.html, 표 한 곳). 검사: v342 세금 검사에 `page.clock.setFixedTime(2026-10-01)`, margin1280·note2col 은 푸터 `#buildTag`('build …')가 채워질 때까지 기다린 뒤 모바일 모드를 정함(dash-cards·mobile-tap-table 과 같은 방법, 15초 넘으면 그냥 진행).
- 핀3곳 hyeonjang-v519-cifix(v518 위). CI 글꼴을 흉내 낸 fontconfig(DejaVu·Liberation·FreeFont·WenQuanYi·IPA·Loma·Unifont만) + TZ=UTC 에서 세 검사 통과, 기준선 v518 에선 margin1280 982px 실패 재현. 관련 16개(margin·margin-v429·dash-cards·pcdark·darkcards·polish·insight·numwrap 등) 통과.
- 덤으로 본 것: 부팅의 설정 복원(다크·글꼴·모바일 모드·buildTag)이 드물게(로컬 12번 중 1번) 끝나지 않음 — 그때 앱은 저장된 화면 설정을 못 되살린다. 운영 main 도 같은 부팅 코드. 백로그로.
- 뒤따른 검사 고침(test(v519-fix), 핀 그대로): 두 번째 CI(run #96)는 전체 410/410 통과 뒤 `document-select.mutations` 단계에서 멈춤 — `tests/document-select.e2e.js` 의 settlement 변이 기준 문자열이 v435 가 `documentRoleKind` 에 'receipt' 를 더한 뒤로 맞지 않았다(unique mutation anchor). 기준을 지금 코드로 바꿈. CI 의 변이 단계 6개(biz-select·test-stability·document-select·document-upload·photo-original-keep·photo-no-recovery)를 로컬에서 돌려 확인(document-upload 의 layout 변이는 이 환경의 다운로드 이름 검사만 빼고 돌려 잡힘 확인).

## 2026-10-25 v518 폰(390px)에서 금액·시간 숫자가 중간에서 끊기지 않게 (운영 화면 다듬기)

- 찾은 것: 데모 자료로 폰 화면을 훑다가 💼 견적 정산 탭 위 '견적 합계 · 매출 집계 기준' 칸이 '55,500,00 / 0원' 으로, ⏱ 작업시간 통계 칸이 '60시간 30 / 분' 으로 숫자·단위 중간에서 줄이 바뀌는 것 — 돈을 잘못 읽을 수 있다(운영 main 도 같음).
- 한 것: `.estimate-overview b` 에 `word-break:keep-all`(띄어쓰기에서 먼저 줄바꿈, 못 들어가면 예전처럼 아무 데서나 — 넘침 위험 없음), 폰(모바일 규칙)에서 마지막 칸(금액)은 `flex-basis:100%` 로 한 줄 전체. 통계 칸을 그리는 `tile` 9곳(작업시간·손익·현금 흐름 등)의 값 글자에 `word-break:keep-all;overflow-wrap:anywhere`. 글자·숫자 내용은 그대로.
- 핀3곳 hyeonjang-v518-numwrap(v517 위). 신규 tests/numwrap-v518.e2e.js 2/2(합계 금액 한 줄·줄 전체 폭·작은 칸 둘 나란히 · '60시간 30분' 이 단위 앞에서 안 끊김), 기준선(582ec22)·변이 no-fullrow 실패 확인. estimate-photo-dup-v342·wlmemo-v514·정적 19개 통과.
- 이 판 무렵 운영 리허설 R1~R6(폰 390px·합성 자료) 다시 돌림: R1 12/12 · R2R3 15/15 · R4R5 12/12 · R6 8/8(보증 안부 확인 한 줄은 v451 의 '보관 현장도 안부 대상'에 맞게 대본만 고침) — 오류 0·바깥 쓰기 0. v425 데모 자료를 이 앱에 넣고 탭 10·현장·더보기 126·주요 창 5개를 열어 새 오류 0.

## 2026-10-25 v517 '📋 대표 할 일' 체크 칸 22px → 44px (전체 검사가 찾은 회귀)

- 찾은 것: v457 뒤 처음 돌린 전체 검사에서 `team-workboard`(팀 업무 보드: 보드 안 모든 단추·입력칸 44px·입력 글자 16px 규칙)가 '44px controls' 로 떨어짐 — v460 대표 할 일 카드의 체크 칸이 22×22px(줄 label 은 44px 지만 input 자체가 작다). 판마다 관련 검사만 돌려서 못 잡았다. main 은 이 단계 통과(카드가 없음).
- 한 것: 체크 칸을 `width:44px;height:44px;margin:0;font-size:16px`. ownertodo-v460 그대로 통과(줄 44px·체크·저장·자동 확인). 이 환경의 다운로드 파일 이름(headless 'download') 확인만 뺀 team-workboard 12개 시나리오 전부 통과.
- 핀3곳 hyeonjang-v517-todo44.

## 2026-10-25 v516 검사 고침 — offlinequeue-v425 의 Drive 모의가 사진 썸네일 '원본 받기'에 던지던 것 (병합 준비)

- 찾은 것: v515 로 캐시 이름 문제가 풀린 뒤 이 묶음에서 offlinequeue-v425 e2e 가 'direct Drive upload' 단계에서 `UNEXPECTED_MOCK_DRIVE_ROUTE: GET /drive/v3/files/TEST_DRIVE_3?alt=media` 로 죽었다. 사진 탭 썸네일이 lh3·drive 썸네일 둘 다 막히면 앱이 토큰으로 원본을 받아 작게 만드는 `__driveThumbRescue`(main 에도 있음)가, main 에선 오프라인 중(모의가 abort)에 끝나고 이 묶음에선 다시 온라인이 된 뒤(모의가 켜진 사이)에 와서다. main 에서 같은 검사를 돌려도 그 GET 4번이 똑같이 나간다(시점만 다름).
- 한 것: 검사의 Drive 모의가 `GET /drive/v3/files/<id>?alt=media` 는 404 로 조용히 돌려보내고 세지 않음(검사가 보는 올리기 경로 — 폴더 찾기 GET·만들기 POST·PATCH — 는 그대로). 앱 코드는 안 바꿈.
- 남은 흔들림: HTTP500 재시도 단계는 부하가 있으면 main 에서도 4번 중 1번 떨어진다('automatic retry must stop at five' 등) — run-all 이 떨어진 파일을 끝에 혼자 한 번 더 돌린다.
- 핀3곳 hyeonjang-v516-oqthumb. offlinequeue-v425 3번 중 2번 13/13(1번은 위 HTTP500 흔들림), main 4번 중 3번 13/13.

## 2026-10-25 v515 PR #189 순서 바꿈 — 오프라인 검사 고침 2개를 묶음에 넣고, #189 는 '먼저 병합하지 않기'

- 찾은 것: 그동안 '#189 먼저 병합'이라 안내했는데, #189 는 오프라인 검사 고침만이 아니라 **v428 수금 발행 확인(index.html 수금 입력·손익·세무 화면)** 이다. #189 를 먼저 넣으면 이 묶음 PR 이 AGENTS.md·index.html(6곳: 핀·손익 6개월 추이·세무 화면 2곳·수금 입력·누수 수금)·sw.js·version-sync 에서 **충돌**해 GitHub 단추로 병합할 수 없다(`git merge-tree` 로 확인). 그리고 run-all 은 정적·단위 검사가 하나라도 떨어지면 브라우저 검사를 시작하지 않아서, `offlinequeue-cache-v425.unit`(v425 캐시 이름 고정) 하나 때문에 CI 가 e2e 를 통째로 건너뛴다.
- 한 것: #189 의 검사만 고친 커밋 2개(c330e82 offlinequeue-v425 e2e·6c708ec offlinequeue-cache-v425.unit — 캐시 이름을 지금 핀에서 읽음)를 작성자 그대로 이 묶음에 넣음(코드 변경 없음). 앱 안 '📋 대표 할 일'의 `pr189` 를 '먼저 병합하지 않기'(그대로 두면 묶음 병합 뒤 Claude 가 새 판에 맞춰 다시 올림)로, `merge-stack` 의 방법을 지금 길(브랜치 → PR → CI → 병합)로 고침. id·종류(link)는 그대로라 ownertodo-v460 그대로 통과.
- 남은 것: offlinequeue-v425 e2e 는 이 묶음에서 시점에 따라 떨어진다 — 사진 탭 썸네일 구조(`__driveThumbRescue`, main 에도 있음)가 Drive 모의 응답이 켜진 사이에 `GET /drive/v3/files/<id>?alt=media` 를 보내 모의가 '예상 못 한 경로'로 던지거나, HTTP500 재시도 단계에서 '자료가 변경되었습니다' 로 남는다. 다음 판에서 다룸.
- 핀3곳 hyeonjang-v515-pr189order. ownertodo-v460·offlinequeue-cache-v425.unit·정적 19개 통과.

## 2026-10-25 v514 ⏱ 작업시간 줄에 메모 '📝 …' (운영 기능의 빈칸, 개발_백로그)

- 찾은 것: 작업시간 기록의 메모(무슨 일을 했는지)가 ✏️ 수정 창·글/엑셀 복사·찾기에만 있고 **목록 줄엔 안 보였다**(운영 main v425 의 줄도 같음). 대표가 적은 내용을 다시 보려면 줄마다 수정 창을 열어야 했다.
- `hjWorkMemoText(w,tr)`·`hjWorkMemoHtml(w,tr)`: 현장 칸(`.worklog-project`) 안, 이름(과 팀 보고 배지) 아래 `[data-wl-memo]` '📝 메모' — 공백 정리, 60자 넘으면 59자 + '…', 전체는 `title`. 팀 보고 줄은 머리 '[팀 보고 · 이름]'을 뗌(배지와 겹침). 메모 없으면 줄 없음. 화면만.
- 핀3곳 hyeonjang-v514-wlmemo(v513 위). 신규 tests/wlmemo-v514.e2e.js 2/2(메모·팀 머리·빈 메모·긴 메모·수정 뒤 바로·390/1280 넘침), 기준선(331a00c)·변이 keep-prefix 실패 확인. 작업시간 관련 18개(mobile-screen-layout 포함)·정적 19개 통과. (offlinequeue-v425 는 PR #189 전이라 알려진 실패)
- 이 판부터 전체 검사(run-all)를 v513 사본(별도 폴더·8299)에서 돌리는 동안, 개발 서버는 8301(`HJ_TEST_APP=http://127.0.0.1:8301/index.html`).

## 2026-10-25 v513 👷 팀 보고 노트 창 — 폰에서 보고가 먼저: 🧰 복사·정산은 목록 아래로 (개발_백로그)

- 왜: 390px·보고 8건·보고자 4명에서 첫 보고가 686px(첫 화면 791px의 맨 아래) — 찾기·칩 11개·복사 3단추·보고자별 시간·공수 정산 단추를 지나야 보였다(가치 점검에서 찾음).
- `hjTeamReportNoteRender`: 찾기·칩(고르는 것)은 위 그대로, 복사·엑셀용·모두 확인함(`hjTeamReportNoteCopyHtml`)과 보고자별 시간·공수 정산(`hjTeamReportNoteHoursHtml`)은 목록 아래 `[data-team-note-tools]`('🧰 복사·정산 — 위에서 고른 보고 기준')로. 보이는 보고가 0건이면 묶음 없음. 단추·동작·속성 이름은 그대로라 노트 창 검사 28개가 손대지 않고 통과.
- 결과: 같은 화면에서 첫 보고 444px — 첫 화면에 보고 2건.
- 핀3곳 hyeonjang-v513-notefirst(v512 위). 신규 tests/notefirst-v513.e2e.js 2/2(첫 화면·순서·칩·찾기 0건·PC 두 칸), 기준선(396bac6)·변이 no-tools 실패 확인. 노트 창 검사 28개·정적 19개 통과.

## 2026-10-25 v512 👷 팀 공수 정산 창 — 👷 인건비 장부와 맞춰 보기('장부에 없는 날') (개발_백로그)

- `hjTeamHoursLedger(D)`: 같은 달 `hjCrewSettleData`(일정 줄의 사람별 1/½ = 👤 사람별 정산표)와 비교. 보고자마다 `{days, miss}`(보고한 날 중 장부 공수가 없는 날, ½ 도 있는 것으로) 또는 `{none}`(장부에 그 이름 없음). 장부에 이 달 사람별 공수가 하나도 없으면 `any:false`(사람마다 적지 않음). '보고자 없음'은 줄 없음. 읽기만.
- `hjTeamHoursLedgerHtml`: 카드에 `[data-team-hours-ledger="ok|miss|none"]` — '👷 인건비 장부 공수 n — ⚠ 장부에 없는 날 n일: M/D' / '✓ 보고한 날이 장부에 다 있어요' / '👷 인건비 장부에 이 달 기록 없음'. 색은 `--hj-warn-fg`·`--hj-ok-fg`(어두운 화면 대응).
- 합계 아래 `[data-team-hours-ledger-empty]`(장부가 빈 달) · `[data-team-hours-settle]` '👤 사람별 정산표 (인건비 장부)'(44px) → `hjCrewSettleView(m, ()=>hjTeamHoursView(m,back))` — 정산표 [← 뒤로]가 같은 달 이 창으로, 노트에서 열었으면 [← 팀 보고 노트]도 그대로.
- 핀3곳 hyeonjang-v512-teamledger(v511 위). 신규 tests/teamledger-v512.e2e.js 2/2(없는 날·½·기록 없음·채우면 ✓·정산표 왕복·빈 장부 달), 기준선(7c59508)·변이 half-missing 실패 확인. 관련 7개(crew-v440 포함)·정적 19개 통과.

## 2026-10-25 v511 👷 팀 공수 정산 창 — 보고자별 '📅 보고한 날 n일' + 글·엑셀용 복사에 일수 (개발_백로그)

- `hjTeamHoursData`: 보고자·현장마다 서로 다른 작업일 집합 → `dates`(오름차순)·`days`, 현장 `days`. 같은 날 두 현장은 하루, 막힘(0시간) 보고도 '보고한 날'. 읽기만.
- `hjMd(ymd)`: 'M/D'(요일 없이). 날짜 줄용.
- 카드 머리 아래 `[data-team-hours-days]` '📅 보고한 날 n일 · M/D · …'. 현장 줄·합계 줄은 v508 그대로(검사 고정).
- 글 복사: '- 이름 n건 · h시간 · 보고한 날 n일 (M/D · …)' + 현장 줄 '· n일'. 엑셀용 표: 끝에 '일수' 열. teamhours3-v510 기대값 손봄(오늘이 1일이면 첫날과 같은 날이라 하루).
- '일한 날'이 아니라 '보고한 날'이라 적은 이유: 팀 앱 보고 기준이라서(일당 지급은 👷 인건비 장부·👤 사람별 정산표가 기준).
- 핀3곳 hyeonjang-v511-teamdays(v510 위). 신규 tests/teamdays-v511.e2e.js 2/2(같은 날 두 현장·막힘·다른 달·보관·31일 줄바꿈), 기준선(44b475a)·변이 count-reports 실패 확인. 관련 5개·정적 19개 통과.

## 2026-10-25 v510 👷 팀 공수 정산 창 — [📋 글로 복사] · [📊 엑셀용 복사] (개발_백로그)

- `hjTeamHoursText(D)`: '👷 팀 공수 정산 — YYYY년 M월 (팀 앱 보고 시간 기준)' + 보고자 줄('- 이름 n건 · h시간') + 현장 줄('  · 현장 n건 · h시간') + '합계 n건 · h시간 · 보고자 m명'. 읽기만.
- `hjTeamHoursTsv(D)`: 머리 '월 보고자 현장 건수 시간' + 보고자×현장 줄(시간은 숫자만). 셀 안 탭·줄바꿈은 빈칸. 고객 이름·전화 없음.
- `hjTeamHoursCopy(D,tsv)`: 클립보드 → 막히면 `coworkCopyFallback`. 알림 '📋 공수 정산을 글로 복사했어요…' / '📊 공수 정산을 표(엑셀용)로 복사했어요…'.
- `hjTeamHoursView`: 보고가 있는 달만 body 맨 위 `[data-team-hours-copy-row]`(44px 단추 둘: `[data-team-hours-copy]`·`[data-team-hours-tsv]`). ◀/▶ 로 옮긴 달은 그 달 내용. v509 변이 바늘 `'+nav+body+'` 그대로.
- 핀3곳 hyeonjang-v510-teamhours3(v509 위). 신규 tests/teamhours3-v510.e2e.js 2/2(글·표·지난달·빈 달·예전 방식), 기준선(8a13055)·변이 no-head 실패 확인. 관련 4개·정적 19개 통과.

## 2026-10-25 v509 👷 팀 공수 정산 창 — 달 옮기기 ◀ n월 / n월 ▶ (개발_백로그)

- `hjYmShift(ym,d)`: 'YYYY-MM' 을 d 달 옮김(해 넘김 처리). 읽기만.
- `hjTeamHoursView`: 창 맨 위 `[data-team-hours-nav]` — `[data-team-hours-prev]` '◀ n월'(언제나), `[data-team-hours-next]` 'n월 ▶'(이번 달보다 앞 달일 때만). 둘 다 44px. 누르면 같은 back(현장 이름)으로 다시 열어 [← 팀 보고 노트]가 남는다.
- 핀3곳 hyeonjang-v509-teamhours2(v508 위). 신규 tests/teamhours2-v509.e2e.js 2/2(지난달·지지난달·되돌아오기·해 넘김), 기준선(df2db7a)·변이 no-nav 실패 확인. 관련 4개·정적 19개 통과.

## 2026-10-25 v508 👷 팀 공수 정산(월, 전체 현장) — 노트 창에서 열기 (개발_백로그)

- `hjTeamHoursData(ym)`: 모든 현장(보관 포함)의 `hjTeamReportsOf` 중 작업일이 ym(YYYY-MM)인 보고를 보고자별로 {name,n,h,pj:[{name,n,h}]}(시간 많은 순·같으면 이름 순, 보고자 없으면 '보고자 없음') + 전체 n·h. 읽기만.
- `hjTeamHoursView(ym, back)`: '👷 팀 공수 정산 — YYYY년 M월' 창 — 보고자 카드(`[data-team-hours-reporter]`, n건 · h시간) 안에 현장별 줄(`[data-team-hours-site]`), 끝에 '합계 n건 · h시간 · 보고자 m명 — 팀 앱 보고의 시간 기준(⏱ 작업시간 기록과 따로)'. 없는 달은 `[data-team-hours-empty]`. back(현장 이름)이 있으면 [← 팀 보고 노트].
- 입구: v502 '⏱ 보고자별 시간' 줄 바로 아래 `[data-team-hours-month]` '📊 이번 달 전체 현장 공수 정산'(44px, 그 줄 div 밖이라 v502 글자 비교는 그대로).
- 참고: 병렬 4개 중 note2col-v492('1280 에서 한 칸')가 한 번 흔들림 — 모바일 모드 전환·창 크기 바꾸기 순서 경합, 혼자 돌리면 통과. 이 판은 CSS 를 건드리지 않음.
- 핀3곳 hyeonjang-v508-teamhours(v507 위). 신규 tests/teamhours-v508.e2e.js 2/2, 기준선(9b1b9b4)·변이 no-month-filter 실패 확인. 노트 관련 15개·정적 19개 통과.

## 2026-10-25 v507 ⏱ 작업시간 창 — '🔍 찾기' (개발_백로그)

- 찾기 글자는 모듈 변수 `__hjWlQ`(화면만). `workView` 를 opts 없이(밖에서 새로) 열면 비우고, 칩·더 보기·삭제·수정→[← 작업시간]처럼 opts 를 넘기는 안쪽 다시 그리기에선 유지 — 그래서 v487 `workEditView(...)` 변이 바늘 등 기존 줄을 건드리지 않았다. 현장 고르기(`workView(sel.value||'')`)는 새로 여는 것이라 비운다.
- `const list=prevOnly?…` (v493 바늘) 바로 뒤 `const found=wlQ?list.filter(wlMatch):list;` — 현장·메모·날짜·팀 보고자에 글자(대소문자 무시). `rest`·`visible` 이 found 를 쓴다 → 복사(머리줄 '· 🔍 글자', flags.q)·📊 엑셀용·📊 현장별 소계도 같은 줄. 팀 칩 합계 줄(v480)은 칩 기준 그대로.
- 줄 8개 이상(또는 찾기 중)이면 타일 아래 `[data-wl-search]`(44px, 16px 글씨) + 찾기 중이면 `[data-wl-search-sum]` '🔍 “글자” n줄 · 합계'. 입력이 250ms 멈추면 다시 그리고, openModal 이 창에 주는 포커스(setTimeout 0) 뒤 40ms 에 새 입력칸으로 포커스·커서를 돌린다. 맞는 줄이 없으면 '찾는 글자에 맞는 기록이 없어요'.
- 검사 손질: v496~v507 새 검사 12개의 시드에 `taxCalendarEnsure(); coworkSchedEnsure();` 를 미리 불러 둔다 — 부팅 4~4.5초 뒤 도는 자료 씨앗이 병렬 실행 중 늦게 끼어들어 '자료 불변'이 흔들리던 것(v502 참고). 둘 다 이미 한 번 하면 다시 안 하는 함수.
- 핀3곳 hyeonjang-v507-wlsearch(v506 위). 신규 tests/wlsearch-v507.e2e.js 2/2, 기준선(d4c38e8)·변이 no-wlsearch 실패 확인. 작업시간 관련 12개·새 검사 12개 병렬 4·정적 19개 통과.

## 2026-10-25 v506 👷 팀 보고 노트 창 — '🔍 찾기' (개발_백로그)

- `hjTeamReportNoteMatch(p,r,q)`: 한 일·이슈·보고자·지시 이름(`hjTeamReportOrderTitle`)에 글자가 들어 있으면 참(대소문자·앞뒤 빈칸 무시). `hjTeamReportNoteRows` 첫 줄 끝(v504 이번 달 필터 뒤)에 `.filter(r=>!f.q||hjTeamReportNoteMatch(p,r,f.q))`.
- `hjTeamReportNoteSearchHtml`: 보고 5건 이상(또는 찾기 글자가 있을 때) 칩 위에 `[data-note-search]`(type=search, 44px, 16px 글씨 — iOS 확대 방지). 입력이 200ms 멈추면 다시 그리고 새 입력칸에 포커스·커서를 돌려놓는다(`__hjNoteSearchT`).
- 칩 단추 처리를 `Object.assign({},f,{바꿀 것})` 으로 바꿔 다른 조건·찾기 글자를 그대로 들고 간다(예전엔 칸마다 나열). [✕ 조건 모두 끄기]는 찾기도 비우고, `act2` 에 찾기도 센다. 복사 머리줄 '· 🔍 글자', 빈 글 안내 '·🔍 찾기 지우기'.
- 핀3곳 hyeonjang-v506-notesearch(v505 위). 신규 tests/notesearch-v506.e2e.js 2/2, 기준선(92681b7)·변이 no-search 실패 확인. 노트 관련 21개·정적 19개 통과(기존 검사 손질 없음).

## 2026-10-25 v505 👷 팀 보고 노트 창 — [📊 엑셀용 복사] (개발_백로그)

- `hjTeamReportNoteTsv(p,filter)`: 머리 '날짜·상태·보고자·시간·한 일·이슈·사진·지시·확인'(탭 구분) + `hjTeamReportNoteRows`(칩 반영) 줄. 상태는 글자만(완료·검수 요청·막힘·진행·대기), 시간·사진은 숫자(0이면 빈칸), 지시는 `hjTeamReportOrderTitle`, 확인한 검수·막힘은 '확인함'. 셀 안 탭·줄바꿈은 빈칸. 현장 이름·고객 정보 없음.
- `hjTeamReportNoteCopyTsv` + `[data-team-note-tsv]`(44px)를 [📋 글로 복사] 옆에(v483 복사 줄). 클립보드가 막히면 coworkCopyFallback.
- 핀3곳 hyeonjang-v505-notetsv(v504 위). 신규 tests/notetsv-v505.e2e.js 2/2, 기준선(3ee026f)·변이 no-head 실패 확인. 노트 관련 15개·정적 19개 통과.

## 2026-10-25 v504 👷 팀 보고 노트 창 — '📅 이번 달' 칩(월 정산용) (개발_백로그)

- `hjTeamReportThisMonth(r)`: 작업일(유효한 날짜)의 YYYY-MM 이 `localDate()` 와 같으면 참. 읽기만.
- `hjTeamReportNoteRows`: v497 `.filter(r=>!f.recent||…)` 바로 뒤에 `.filter(r=>!f.month||hjTeamReportThisMonth(r))` — v475·v494·v497 변이 바늘은 그대로. 화면·복사(머리줄 '· 📅 이번 달')·모두 확인함·⏱ 보고자별 시간(v502)이 같은 줄.
- `hjTeamReportNoteChipsHtml`: 이번 달 보고가 일부면 🗓 최근 7일 칩 뒤에 `[data-note-filter-month]` '📅 이번 달 n'. 모든 칩 단추가 `month:!!f.month` 를 들고 다님. v501 `act` 줄(변이 바늘)은 그대로 두고 `act2=act+(f.month?1:0)` 로 [✕ 조건 모두 끄기] 판단. 빈 글 안내에 '·📅 이번 달 끄기'.
- 기존 검사 손질: notefilter-v475·demo3-v489 의 전체 칩 목록 비교에서 '📅 이번 달 n' 칩은 빼고 비교(월초 날짜엔 상대 날짜 보고가 지난달로 넘어가 칩이 끼므로). 두 검사의 변이는 여전히 실패.
- 핀3곳 hyeonjang-v504-notemonth(v503 위). 신규 tests/notemonth-v504.e2e.js 2/2(지난달 말일·중순 / 이번 달 1일), 기준선(d95d4fa)·변이 no-month 실패 확인. 노트 관련 18개·정적 19개 통과.

## 2026-10-25 v503 ⏱ 작업시간 창 — [📊 엑셀용 복사] (개발_백로그)

- `hjWorkTsvText(rows)`: 머리 '날짜·현장·시작·종료·시간·메모·팀 보고'(탭 구분) + 보이는 줄(화면 순서). 시간은 시간 단위 숫자(분/60, 소수 둘째 자리까지 — 3·4·1.5), 진행 중은 종료·시간 빈칸, 셀 안 탭·줄바꿈은 빈칸, 팀 보고 줄은 보고자. 현장 없으면 '현장 미지정'. 고객 이름·전화 없음.
- `hjWorkCopyTsv(rows)` + 버튼 `[data-wl-copy-tsv]`(44px)를 [📋 글로 복사] 옆에. 칩·현장·더 보기는 `visible` 을 그대로 따른다. 클립보드가 막히면 coworkCopyFallback.
- 핀3곳 hyeonjang-v503-wltsv(v502 위). 신규 tests/wltsv-v503.e2e.js 2/2, 기준선(614257f)·변이 no-head 실패 확인. 작업시간 관련 11개·정적 19개 통과(기존 검사 손질 없음).

## 2026-10-25 v502 👷 팀 보고 노트 창 — '⏱ 보고자별 시간'(공수 정산용) (개발_백로그)

- `hjTeamReportNoteHoursHtml(p,filter)`: `hjTeamReportNoteRows`(칩 반영)를 보고자별로 묶어 '👤 이름 n건 · h시간'(보고의 hours 합, 소수 한 자리, 시간 많은 순·같으면 이름 순, 보고자 없으면 '보고자 없음'), 둘 이상이면 끝에 '합 h시간'. 시간이 하나라도 있을 때만 `[data-team-note-hours]` 줄. 읽기만.
- `hjTeamReportNoteRender`: 복사 줄 아래·목록 위에 넣음. 복사 글·모두 확인함은 그대로.
- 참고: 병렬 4개로 돌릴 때 note7d-v497·notephotos-v479 의 '자료 불변'이 한 번 흔들림 — 부팅 뒤 늦게 도는 세금 일정 자동 추가(calendarImports 'tax:…', 10/25 가 부가세 예정 신고일)가 검사 중에 끼어든 것. 혼자 돌리면 통과. 이 판과 무관.
- 핀3곳 hyeonjang-v502-notehours(v501 위). 신규 tests/notehours-v502.e2e.js 2/2, 기준선(052fc1c)·변이 no-hours 실패 확인. 노트 관련 18개·정적 19개 통과.

## 2026-10-25 v501 👷 팀 보고 노트 창 — [✕ 조건 모두 끄기] (개발_백로그)

- `hjTeamReportNoteChipsHtml`: 켜 둔 조건 수 `act=(status)+(reporter)+(issue)+(recent)` 가 2 이상이면 칩 줄 끝에 `[data-note-filter-reset]` '✕ 조건 모두 끄기'(44px, aria-pressed 없음). 하나뿐이면 그 칩을 다시 누르면 되니 안 보인다.
- `hjTeamReportNoteBind`: 누르면 `{status:'',reporter:''}` 로 다시 그림(이슈·최근도 꺼짐) — 화면만. 복사·모두 확인함은 다시 전부 기준.
- 핀3곳 hyeonjang-v501-notereset(v500 위). 신규 tests/notereset-v501.e2e.js 2/2, 기준선(c813d47)·변이 no-reset 실패 확인. 노트 관련 12개·정적 19개 통과(기존 검사 손질 없음 — 처음 칩 목록엔 단추가 없어서).

## 2026-10-25 v500 👷 팀 보고 노트 줄 — 작업일 옆 '오늘·어제·n일 전' (개발_백로그)

- `hjTeamReportAgoText(workDate)`: `hjDaysBetween(workDate, localDate())` 가 0 → '오늘', 1 → '어제', 2~6 → 'n일 전'(v497 최근 7일과 같은 창). 7일 넘음·작업일이 오늘 뒤·날짜 이상은 ''. 읽기만.
- `hjTeamReportNoteHtml` 줄 머리 `<b>M/D(요일) · 상태</b>` 안 끝에 `[data-team-note-ago]` ' · 오늘'(굵기 600·muted). [📋 글로 복사](v483) 글은 그대로(날짜만).
- 핀3곳 hyeonjang-v500-noteago(v499 위). 신규 tests/noteago-v500.e2e.js 2/2(0·1·2·6·7·9일·앞날·날짜 이상), 기준선(1c2a868)·변이 no-ago 실패 확인. 노트 관련 18개·정적 19개 통과(기존 검사 손질 없음).

## 2026-10-25 v499 ⏱ 작업시간 창 — 화면에도 '📊 현장별 소계' (개발_백로그)

- `hjWorkSubtotals(rows)` 로 계산을 한 곳에 모음({open, groups:[{name,n,m}]}, 끝난 줄만·분 많은 순) — `hjWorkSubtotalLines`(v496 복사)도 이것을 쓴다. v496 변이 바늘(`const subLines=pjName?[]:hjWorkSubtotalLines(list);`)은 그대로.
- `workView`: 전체 창이고 보이는 끝난 줄의 현장이 둘 이상이면 [📋 글로 복사] 아래 `<details data-wl-subtotal>` '📊 현장별 소계 n곳 · 진행 중 n줄 제외'(summary 44px, 처음엔 접힘) → 줄마다 `[data-wl-subtotal-row]` 현장 · n줄 · 시간. 펼침은 `__hjWlSubOpen`(화면만)으로 칩·더 보기 다시 그리기에도 유지.
- 핀3곳 hyeonjang-v499-wlsubtotal2(v498 위). 신규 tests/wlsubtotal2-v499.e2e.js 2/2(390·1280), 기준선(8b3767b)·변이 no-screen 실패 확인. 관련 10개·정적 19개 통과, v496 변이 여전히 실패.

## 2026-10-24 v498 ⏱ 작업시간 창 '현장' 칸 — 보관한 현장 '(보관)' (개발_백로그)

- `workView` 현장 고르기(v485): `archSet`(state.projects 중 archived 인 이름) — 정렬 맨 앞에 `(archSet.has(a[0])?1:0)-(archSet.has(b[0])?1:0)` 을 더해 보관 현장을 맨 뒤로(보관 아닌 것끼리·보관끼리는 최근 기록 순 그대로), 보이는 글자에만 ' (보관)'. option value·창 제목·복사 글은 이름 그대로.
- 기록만 있고 현장 목록에 없는 이름은 보관 아님으로 친다. 보관 현장 창에서 열어도 칸이 그 현장을 가리킨다. 화면만(저장 없음).
- 핀3곳 hyeonjang-v498-wlarchived(v497 위). 신규 tests/wlarchived-v498.e2e.js 2/2(390px), 기준선(85de1dc)·변이 no-archived 실패 확인. 관련 9개·정적 19개 통과(기존 검사 손질 없음).

## 2026-10-24 v497 👷 팀 보고 노트 창 — '🗓 최근 7일' 칩 (개발_백로그)

- `hjTeamReportRecent(r)`: 작업일이 오늘 포함 7일 안(`hjDaysBetween(workDate, localDate()) <= 6`, 즉 0~6일 전). 날짜가 없거나 이상하면 아님, 작업일이 오늘 뒤면 최근으로 친다. 읽기만.
- `hjTeamReportNoteRows`: 첫 줄을 `const f=…,all=hjTeamReportsOf(p).slice().reverse().filter(r=>!f.recent||hjTeamReportRecent(r))` 로 — v475 `const rows=…` 줄과 v494 `return f.issue?…` 줄(변이 바늘)은 그대로. 화면·[📋 글로 복사](머리줄 '· 🗓 최근 7일')·[✔ 모두 확인함]이 같은 줄을 쓴다.
- `hjTeamReportNoteChipsHtml`: 최근 보고가 일부(0 < n < 전부)면 ⚠ 이슈 칩 뒤에 `[data-note-filter-recent]` '🗓 최근 7일 n'(aria-pressed, 44px). 칩 단추들은 `recent:!!f.recent` 를 들고 다니고, 최근 칩은 켜고 끈다. 빈 글 안내는 최근 칩이 켜져 있으면 '·🗓 최근 7일 끄기'를 덧붙인다('⚠ 이슈 끄기' 글은 그대로).
- 기존 검사 손질: demo3-v489 칩 목록에 '🗓 최근 7일 2'(데모 완료 보고는 2025년 날짜라 빠짐). v489 변이 no-blocked 는 여전히 실패.
- 핀3곳 hyeonjang-v497-note7d(v496 위). 신규 tests/note7d-v497.e2e.js 2/2(390px, 6·7·8일 경계), 기준선(d13de91)·변이 no-recent 실패 확인. 관련 17개·정적 19개 통과.

## 2026-10-24 v496 ⏱ 작업시간 [📋 글로 복사] — 현장별 소계 (개발_백로그)

- `hjWorkCopyText(pjName,rows,flags)`: 전체 창(pjName 없음)이면 합계 줄 뒤에 `hjWorkSubtotalLines(list)` — '현장별 소계'(진행 중 줄이 있으면 ' (진행 중 n줄 제외)') + '- 현장 · n줄 · 시간'(끝난 줄만, 분 합 내림차순·같으면 이름 순, 현장 없으면 '현장 미지정', 시간은 `workHM(…).trim()`). 끝난 줄의 현장이 둘 이상일 때만 붙인다(하나면 합계와 같다). 그래서 소계 합 = 합계. 현장 창은 그대로(합계까지).
- 화면·클립보드만(저장 없음). 소계는 복사에 넘기는 `visible` 줄 기준이라 칩·[더 보기]를 따른다.
- 기존 검사 손질: wlcopy-v490(전체 창 30·35줄 복사 — 줄 수 35, 합계 위치 L[31]/L[36], 소계 3줄 기대값). v490 변이 no-visible 은 여전히 실패.
- 핀3곳 hyeonjang-v496-wlsubtotal(v495 위). 신규 tests/wlsubtotal-v496.e2e.js 2/2(390px), 기준선(b4a8996)·변이 no-subtotal 실패 확인. 관련 8개·정적 19개 통과.

## 2026-10-24 v495 🧭 데모 둘러보기 6단계 — 셋째 '👷 팀 보고 노트' (개발_백로그)

- `HJ_DEMO_TOUR` 에 {n:3, icon:'👷', t:'팀 보고 노트', go:'note'} — 뒤 단계는 4 아파트 서류 · 5 월말 장부 · 6 끝내기로 번호가 밀린다. `hjDemoTourGo('note')` → 표시(hj_demo_tour_done) + `hjTeamReportNoteView(HJ_DEMO_CAFE)`(v489 데모 보고 3건이라 칩·⚠ 이슈·글로 복사가 다 보인다).
- 요약 글: '봤어요 n/'+(끝내기 뺀 단계 수) · '+HJ_DEMO_TOUR.length+'단계 · 3분' — 숫자를 세어서(예전엔 '/4'·'5단계' 글자 그대로).
- PC 두 칸(v474): 끝 줄 가득은 `li:last-child:nth-child(odd)` 일 때만 — 6단계면 5·6(끝내기)이 나란히.
- 기존 검사 손질: demotour-v467(6단계·단추 목록), demotour2-v470(장부 단계 번호 5·'봤어요 n/5 · 6단계'), tour2col-v474(5·6 나란히, 한 칸 반복을 단계 수만큼).
- 핀3곳 hyeonjang-v495-tour6(v494 위). 신규 tests/tour6-v495.e2e.js 2/2(390·1280), 기준선(098d363)·변이 no-note 실패 확인. 데모 관련 11개 통과, demotour2-v470·tour2col-v474 변이 여전히 실패 확인, 정적 19개 통과.

## 2026-10-24 v494 👷 팀 보고 노트 창 — '⚠ 이슈' 칩 (개발_백로그)

- `hjTeamReportNoteChipsHtml`: 이슈 글(trim 해서 빈 것 제외)이 있는 보고가 일부(0 < n < 전부)면 상태 칩 뒤에 `[data-note-filter-issue]` '⚠ 이슈 n'(aria-pressed, 44px). filter 에 `issue`(bool) — 상태·보고자 칩을 눌러도 `issue:!!f.issue` 를 들고 다니고, 이슈 칩은 켜고 끈다.
- `hjTeamReportNoteRows`: v475 줄 문자열은 그대로 두고 `return f.issue ? rows.filter(이슈 있음) : rows` — 화면·[📋 글로 복사](머리줄 '· ⚠ 이슈')·[✔ 모두 확인함](v491)이 같은 줄을 쓴다. 빈 글 안내를 '위 칩을 바꿔 보세요([전부]·[👤 모두], 켜 둔 ⚠ 이슈 끄기)'로.
- 기존 검사 손질: notefilter-v475·demo3-v489 의 칩 목록에 '⚠ 이슈 n'(둘 다 이슈 있는 보고가 일부라 칩이 뜬다).
- 핀3곳 hyeonjang-v494-noteissue(v493 위). 신규 tests/noteissue-v494.e2e.js 2/2(390px), 기준선(7d45e4a)·변이 no-issue 실패 확인. 관련 13개 통과, notefilter-v475·demo3-v489 변이 여전히 실패 확인, 정적 19개 통과.

## 2026-10-24 v493 ⏱ 작업시간 창 — '📅 지난달' 칩 (개발_백로그, 월초 정산용)

- `workView`: `ymPrev = hjAddDays(ymNow+'-01',-1).slice(0,7)`(1월이면 지난해 12월), `isPrev`. 지난달 기록이 일부(0 < prevN < 전부)일 때만 `[data-wl-filter="prev"]` '📅 지난달 n'. `prevOnly` 는 `!monthOnly` 일 때만 — 이번 달·지난달은 하나만 켜진다(칩 클릭: month → prev 끔, prev → month 끔, team 은 둘 다 그대로, [전부] 는 셋 다 끔).
- 줄 고르기: `view`(v488, 줄 문자열 그대로 — wlmonth-v488 변이가 그대로 문다) → `list = prevOnly ? view.filter(isPrev) : view`. 더 보기·남은 줄·합계 줄·`visible`(v490)은 `list` 기준. 합계 줄·[📋 글로 복사] 머리줄에 '📅 지난달'. 더 보기·삭제·[✏️ 수정](v487) 모두 prevOnly 를 넘긴다. 화면만.
- 기존 검사 손질: wlmonth-v488 칩 비교를 앞 셋으로(넷째 '📅 지난달'), wleditkeep-v487 변이 문자열에 prevOnly.
- 핀3곳 hyeonjang-v493-wlprev(v492 위). 신규 tests/wlprev-v493.e2e.js 2/2(390px, 지난달 1일·말일·지지난달 경계, localDate 를 2027-01-15 로 바꿔 1월 → 12월), 기준선(6b93f34)·변이 no-prev 실패 확인. 관련 11개 통과, wleditkeep-v487·wlmonth-v488·wlcopy-v490 변이 여전히 실패 확인, 정적 19개 통과.

## 2026-10-24 v492 👷 팀 보고 노트 창 — PC 두 칸 (개발_백로그)

- CSS 만(≥900px 미디어 블록, v474 규칙 뒤): `body:not(.mobile-mode) #hjTeamNote [data-team-note-list]{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-items:start}`, 줄의 인라인 margin-bottom 은 `!important` 로 0, 줄이 아닌 자식(빈 글·'보고가 없어요')은 `grid-column:1/-1`. DOM 순서 그대로라 줄 순서·초점(scrollIntoView)·칩·사진 격자(v479)는 바뀌지 않는다. 폰·PC 모바일 모드는 한 칸.
- 핀3곳 hyeonjang-v492-note2col(v491 위). 신규 tests/note2col-v492.e2e.js 2/2(1280 두 칸·390/모바일 모드 한 칸·사진 격자 칸 안), 기준선(48afc69)·변이 one-col 실패 확인. 관련 12개(teamnote-v466·notephotos-v479·notefilter-v475·ackall-v491·notecopy-v483·teamnote2-v469·unack-v472·ordername-v484·tour2col-v474·margin1280-v464·pcdark-v452·mobile-screen-layout) 통과, 정적 19개 통과.

## 2026-10-24 v491 👷 팀 보고 노트 창 — [✔ 보이는 검수·막힘 n건 모두 확인함] (개발_백로그)

- `hjTeamReportNoteUnacked(p,filter)` = `hjTeamReportNoteRows`(칩 반영) 중 key 있고 review·blocked 이며 !ack. `hjTeamReportNoteCopyHtml` 의 `[data-team-note-copy-row]` 가 flex 줄이 되어 [📋 글로 복사] 옆에 `[data-team-note-ackall]` '✔ 보이는 검수·막힘 n건 모두 확인함'(44px, 2건 이상일 때만 — 1건이면 줄 [확인함]).
- 누르면 confirm 한 번('…n건을 모두 확인함으로 내릴까요?') → 줄마다 `hjTeamReportAck`(v465 와 같은 ack·ackAt·markDirty) → 같은 칩으로 다시 그림 + render() + 알림('잘못 눌렀으면 줄마다 [확인 취소]'). 취소면 아무것도 안 바뀐다. 보이지 않는(칩 밖) 보고와 이미 확인한 보고는 건드리지 않는다.
- 핀3곳 hyeonjang-v491-ackall(v490 위). 신규 tests/ackall-v491.e2e.js 2/2(390px, 저장 확인 포함), 기준선(1e490a8)·변이 no-filter-ack 실패 확인. 관련 12개(teamack-v465·teamnote-v466·teamnote2-v469·unack-v472·notefilter-v475·notecopy-v483·notephotos-v479·ordername-v484·pendingall-v477·teamage-v481·demo3-v489·mobile-screen-layout) 통과, 정적 19개 통과.

## 2026-10-24 v490 ⏱ 작업시간 창 — [📋 보이는 n줄 글로 복사] (개발_백로그)

- `workView`: `visible = view.slice(0,limit)`(지금 그려지는 줄). 표 바로 위 `[data-wl-copy-row]` + `[data-wl-copy]` '📋 보이는 n줄 글로 복사'(44px, 줄이 있을 때만) → `hjWorkCopy(pjName,visible,{teamOnly,monthOnly})`.
- `hjWorkCopyText(pjName,rows,flags)`: 머리줄 '⏱ 작업시간 — 현장|전체( · 👷 팀 보고)( · 📅 이번 달) · n줄', 줄마다 '- M/D(요일) (현장) 시작~종료 (시간) 메모'(현장 이름은 전체 창에서만, 진행 중 줄은 '~진행 중'·시간 없음, 메모 공백 한 칸으로), 끝 '합계 …'(끝난 줄만). `hjWorkCopy` 는 clipboard → 실패 시 coworkCopyFallback(v483 과 같은 방식). 보내기·저장 없음.
- 핀3곳 hyeonjang-v490-wlcopy(v489 위). 신규 tests/wlcopy-v490.e2e.js 2/2(390px), 기준선(a8f54ce)·변이 no-visible 실패 확인. 관련 10개(wlchip-v480·wlmore-v482·wlpick-v485·wleditkeep-v487·wlmonth-v488·wlteam-v476·doccenter-v433·mobile-more-tools·mobile-screen-layout·v219-operations) 통과, 정적 19개 통과.

## 2026-10-24 v489 🧪 데모 팀 보고 3건 — 노트 창 칩 시연 (개발_백로그)

- `loadDemo`: 망원동 카페 `cafe.teamReports=[{key:'wr_demo_blocked',status:'blocked',workDate:이번 날짜-3,reporter:'김 기사',issue:'베란다 배수구 부속 미도착 — 내일 오전 입고 예정',…}]`(지시 없는 '보고만'). 보고 3건·보고자 2명이라 데모 노트 창에 칩(v475)이 뜨고, 첫 화면에 '⛔ 막힘 1건' 줄 '· 3일째'(v481). 데모는 여전히 어디에도 저장되지 않는다(_demo).
- 데모 알림의 팀 보고 수는 세어서(`hjTeamReportsOf` 합) — 예전엔 '팀 보고 2건' 글자 그대로였다.
- tests/demo-v462 기대값 손질: 알림 '팀 보고 3건', 보고 목록에 ['blocked', 사흘 전, 0, '김 기사'], pending 에 막힘 1건.
- 핀3곳 hyeonjang-v489-demo3(v488 위). 신규 tests/demo3-v489.e2e.js 2/2(390px), 기준선(75c6983)·변이 no-blocked 실패 확인. 데모를 쓰는 검사 17개(demo-v462·demotour-v467·demotour2-v470·tour2col-v474·teamage-v481·settings-safety·teamack-v465·teamnote-v466·notefilter-v475·notecopy-v483·mobile-screen-layout·action-search·amount-sign·aptdocs-v441·demo-banner·mobile-tap-table·trip-expense-overlap) 통과, 정적 19개 통과.

## 2026-10-24 v488 ⏱ 작업시간 창 — '📅 이번 달' 칩 (개발_백로그)

- `workView`: `isMonth`(date 앞 7자 = localDate 앞 7자). 이번 달 기록이 일부(0 < monthN < 전부)일 때만 `[data-wl-filter="month"]` '📅 이번 달 n'. 칩 줄은 팀 보고 줄이 있거나 이번 달 칩이 있을 때. `opts.monthOnly` 는 칩이 보일 때만 켜진다.
- 줄 고르기: `shown`(팀 보고만, v480 줄 문자열 그대로 — wlchip-v480 변이가 그대로 문다) → `view = monthOnly ? shown.filter(isMonth) : shown`. 더 보기·남은 줄·합계 줄은 `view` 기준. 합계 줄 '👷 팀 보고 · 📅 이번 달 n줄 · 합계 …'(켠 것만).
- 칩 누르기: [전부] = 둘 다 끔, 팀·이번 달은 따로 켜고 끈다(다른 쪽은 그대로). 더 보기·삭제·[✏️ 수정](v487) 모두 monthOnly 를 넘긴다. 화면만, 저장 없음.
- 기존 검사 손질: wlchip-v480 은 칩 앞 둘만 비교(셋째 '📅 이번 달'은 오늘 날짜에 따라 있음/없음), 마지막 팀 줄 삭제 뒤엔 칩 줄 대신 팀 칩이 없어지기를 기다린다. wleditkeep-v487 변이 문자열에 monthOnly 반영.
- 핀3곳 hyeonjang-v488-wlmonth(v487 위). 신규 tests/wlmonth-v488.e2e.js 2/2(390px, 이번 달 1일·지난달 말일 경계), 기준선(9a59702)·변이 no-month 실패 확인. 관련 11개 통과, wlchip-v480·wleditkeep-v487 변이 여전히 실패 확인, 정적 19개 통과.

## 2026-10-24 v487 ⏱ 작업시간 [✏️ 수정] — 돌아올 때 칩·펼친 줄 수·스크롤 그대로 (개발_백로그)

- `workView` 의 [✏️ 수정] 은 떠나기 전에 `#modalRoot .modal,.mbody` scrollTop 을 재서 `workEditView(id,pjName,{teamOnly,limit,scrollTops})` 로 넘긴다. `workView` 는 `opts.scrollTops`(배열)가 있으면 그 값으로, 없고 `keepScroll` 이면 지금 값으로 되돌린다(v482).
- `workEditView(id,pjName,back)`: 아래 단추 [← 작업시간](저장 없이 `workView(pjName,back)`) · [닫기](다 닫음). 저장은 `markDirty(); closeModal(); workView(pjName,back)`. 현장 창에서 열었으면 그 현장 창으로 돌아간다. 저장 내용은 예전 그대로(날짜·시작·종료·메모).
- 핀3곳 hyeonjang-v487-wleditkeep(v486 위). 신규 tests/wleditkeep-v487.e2e.js 2/2(390px, 스크롤 자리 확인 포함), 기준선(add0450)·변이 no-keep 실패 확인. 관련 10개(wlchip-v480·wlmore-v482·wlpick-v485·wlteam-v476·doccenter-v433·mobile-more-tools·mobile-screen-layout·teampacket-v432·v219-operations·team3-v458) 통과, 정적 19개 통과.

## 2026-10-24 v486 📄 완료보고서 — 팀 보고 사진 묶음 썸네일 → 크게 보기 (개발_백로그)

- `hjTeamReportPhotosHtml`: 묶음 줄 썸네일(썸네일 있는 사진 4장까지)을 `<button data-rp-team-photo=file.id>`(44×44, img 꽉 채움)로, 넘치면 `[data-rp-team-more]` '+n'. 줄(label)은 `flex-wrap` + 글 `flex:1 1 160px` — 390px 에선 썸네일 줄이 아래로 내려간다.
- `aptReportView`: `[data-rp-team-photo]` onclick → preventDefault·stopPropagation 후 `openLightbox(id, 그 묶음의 썸네일 있는 사진 ids)`(보고서 창 위에 겹쳐 열림). label 안의 단추라 눌러도 체크(빼기/넣기, v463)는 안 바뀐다 — 체크 칸을 누르면 여전히 빼기/넣기. 화면만, 저장 없음.
- 핀3곳 hyeonjang-v486-rpphoto(v485 위). 신규 tests/rpphoto-v486.e2e.js 2/2(390px), 기준선(0503fa9)·변이 no-view 실패 확인. 관련 14개(team4-v463·teampdf-v468·demo-v462·demotour-v467·doccenter-v433·doneall-v478·doneview-v471·leakreport-v422·publicweb-v446·reportfill-v408·team3-v458·teamnote2-v469·notephotos-v479·mobile-screen-layout) 통과, 정적 19개 통과.

## 2026-10-24 v485 ⏱ 작업시간 창 — 현장 고르기 (개발_백로그 '작업시간 전체 창에서 현장 고르기')

- `workView`: workData 전체에서 기록이 있는 현장(이름 빈 줄 제외)을 최근 기록 날짜 순으로 모아, 둘 이상이면 맨 위 `<label data-wl-pick>` + `<select data-wl-project>`('전체 · n줄' + '현장 · m줄', 44px). 기록 없는 현장 창에서 열면 그 현장을 '· 0줄'로 맨 앞에 넣어 골라 둔다. onchange → `workView(sel.value||'')`(전체면 ''), 칩·더 보기는 새로 시작. 화면만, 저장 없음.
- `.mbody > div` 첫 div 는 여전히 위 칸(작업 일수…) — 고르기 칸은 label 이라 wlchip-v480 검사의 tiles 선택자에 안 걸린다.
- 핀3곳 hyeonjang-v485-wlpick(v484 위). 신규 tests/wlpick-v485.e2e.js 2/2(390px), 기준선(0a76b51)·변이 no-pick 실패 확인. 관련 9개(wlchip-v480·wlmore-v482·wlteam-v476·doccenter-v433·mobile-more-tools·mobile-screen-layout·teampacket-v432·v219-operations·team3-v458) 통과, 정적 19개 통과.

## 2026-10-24 v484 👷 팀 보고 노트 줄 — '지시 wo_…' → 사람이 읽는 지시 이름 (개발_백로그)

- `hjTeamReportOrderTitle(p,orderId)`: `hjWoOrders(p)` 에서 packetId 가 같은 지시의 title(hjWoText 40자) + '(M/D)'(지시 date, 없으면 due; 진짜 날짜일 때만). title 이 없으면 ''. `hjTeamReportOrderHtml` → `<span data-team-note-order title="wo_…">지시: 제목(M/D)</span>`(escapeHtml — 제목의 <b>·& 는 글자로), 없으면 예전처럼 '지시 wo_…'. 지시 없는 보고는 '보고만' 그대로.
- [📋 글로 복사](v483) 줄 괄호 끝에 '지시: 제목(M/D)' — 번호만 있는 지시는 복사에서 뺀다(단톡방에 번호는 쓸모없다). 읽기만, 저장 없음.
- 핀3곳 hyeonjang-v484-ordername(v483 위). 신규 tests/ordername-v484.e2e.js 2/2(390px), 기준선(ae81de3)·변이 no-title 실패 확인. 관련 14개(teamnote-v466·teamnote2-v469·notefilter-v475·notecopy-v483·notephotos-v479·unack-v472·importnote-v473·doneview-v471·pendingall-v477·doneall-v478·wlteam-v476·demo-v462·teampacket-v432·team3-v458) 통과, 정적 19개 통과.

## 2026-10-24 v483 👷 팀 보고 노트 창 — [📋 보이는 보고 n건 글로 복사] (개발_백로그)

- `hjTeamReportNoteRows(p,filter)`: v475 칩 필터 줄을 함수로 뺐다(그 줄 문자열은 여전히 한 곳 — notefilter-v475 변이 no-filter 가 그대로 문다). `hjTeamReportNoteHtml` 과 복사가 같은 줄을 쓴다 = 보이는 것만 복사된다.
- `hjTeamReportNoteText(p,filter)`: 머리줄 '[현장] 팀 작업 보고 n건( · 상태 칩)( · 👤 보고자)' + 줄마다 '- M/D(요일) 상태 — 한 일 / 이슈: … (보고자 · n시간 · 사진 n장)', 확인한 검수·막힘은 ' [확인함]'. 현장 이름만, 고객 이름·전화 없음.
- `hjTeamReportNoteCopyHtml` → 칩 아래·목록 위 `[data-team-note-copy-row]` + `[data-team-note-copy]` '📋 보이는 보고 n건 글로 복사'(44px, 보이는 줄이 0이면 없음). `hjTeamReportNoteCopy(name,filter)`: navigator.clipboard.writeText, 실패하면 `coworkCopyFallback`(execCommand) — v461 관리사무소 명단 복사와 같은 방식. 알림 '보고 n건을 글로 복사했어요'. 보내기·저장 없음.
- 핀3곳 hyeonjang-v483-notecopy(v482 위). 신규 tests/notecopy-v483.e2e.js 2/2(390px, 클립보드·대체 경로), 기준선(2424ab6)·변이 no-filter-copy 실패 확인. 관련 12개(notefilter-v475·teamnote-v466·teamnote2-v469·unack-v472·notephotos-v479·importnote-v473·doneview-v471·pendingall-v477·doneall-v478·wlteam-v476·teamage-v481·mobile-screen-layout) 통과, notefilter-v475 변이 여전히 실패 확인, 정적 19개 통과.

## 2026-10-24 v482 ⏱ 작업시간 창 — 30줄 넘으면 [더 보기] (개발_백로그)

- `workView(pjName,opts)`: `opts.limit`(기본 30, 30 이상) 만큼만 그리고, 남으면 표 아래 `[data-wl-more]` + `[data-wl-more-btn]` '외 n줄 — min(30,n)줄 더 보기'(44px) → `workView(pjName,{teamOnly,limit:limit+30,keepScroll:true})`. 예전엔 31줄째부터 말없이 숨었다(v478 과 같은 문제).
- `opts.keepScroll`: openModal 전에 `#modalRoot .modal,.mbody` 의 scrollTop 을 재고, 다시 그린 뒤(모바일 스크롤 class 를 붙인 다음) 같은 순서로 되돌린다 — [더 보기]·[🗑 삭제] 뒤 맨 위로 튀지 않는다. 삭제는 펼친 만큼(limit)·칩 유지, 칩을 바꾸거나 바깥에서 새로 열면 30줄부터. 화면만, 저장 없음.
- 핀3곳 hyeonjang-v482-wlmore(v481 위). 신규 tests/wlmore-v482.e2e.js 2/2(390px, 스크롤 자리 확인 포함), 기준선(6afa3c9)·변이 no-more 실패 확인. 관련 8개(wlchip-v480·wlteam-v476·doccenter-v433·mobile-more-tools·mobile-screen-layout·teampacket-v432·v219-operations·team3-v458) 통과, 정적 19개 통과.

## 2026-10-24 v481 🔎⛔ 검수 요청·막힘 줄 — '· n일째' (개발_백로그 '검수 요청·막힘 줄 n일째 표시')

- `hjTeamReportAgeDays(workDate)`: `isRealIsoDate` 이고 `hjDaysBetween(작업일, localDate())` 가 2 이상일 때만 그 날 수, 아니면 0(오늘·어제·미래·빈·잘못된 날짜). `hjTeamReportAgeHtml(workDate,prefix)` → `<span data-team-days=n>· n일째</span>`(주황, nowrap).
- 첫 화면 `hjTeamReportPendingHtml` 줄 글 끝(이슈 뒤)에 붙는다. v477 목록 창은 현장마다 가장 오래 묵은 미확인 보고로 '· 가장 오래된 것 n일째'(g.oldest/g.oldestDate). 읽기만.
- 데모(v462): 검수 요청 보고 `wr_demo_20250312` 의 workDate·at 을 이틀 전(상대 날짜)으로 — 2025-03-12 그대로면 첫 화면에 '590일째'로 보였다. 완료 보고(2025-03-10, 사진 묶음 날짜)는 그대로. tests/demo-v462 의 기대값을 `hjAddDays(localDate(),-2)` 로 바꿨다.
- tests/teamack-v465 줄 글 정규식에 `( · \d+일째)?` 허용(2일 전 보고라 붙는다).
- 핀3곳 hyeonjang-v481-teamage(v480 위). 신규 tests/teamage-v481.e2e.js 2/2(390px, 날짜 경계 단위 확인 포함), 기준선(d2578c3)·변이 no-age 실패 확인. 관련 12개(teamack-v465·pendingall-v477·demo-v462·demotour-v467·demotour2-v470·tour2col-v474·team3-v458·teamnote-v466·teampacket-v432·doneall-v478·mobile-screen-layout·settings-safety) 통과, 정적 19개 통과.

## 2026-10-24 v480 ⏱ 작업시간 창 — '👷 팀 보고만' 칩 (개발_백로그)

- `workView(pjName,opts)`: 팀 보고 줄(`w.teamReport.key`, v476)이 하나라도 있으면 표 위에 `[data-wl-chips]` — `[data-wl-filter=""]` '전부 n' · `[data-wl-filter="team"]` '👷 팀 보고만 m'(44px, aria-pressed, 눌린 칩은 blueprint). 칩 → `workView(pjName,{teamOnly})` 로 다시 그림. `opts.teamOnly` 인데 팀 보고 줄이 0이면 전부로.
- 팀 보고만일 때 `shown`(팀 보고 줄)에서 최근 30줄 — 예전 30줄 밖에 있던 팀 보고 줄도 보인다. `[data-wl-team-sum]` '👷 팀 보고 m줄 · 합계 h — 위 칸은 전부 기준이에요'. 위 칸(작업 일수·누적·이번 달)은 전부 기준 그대로. [🗑 삭제] 뒤 다시 그릴 때 칩 유지, 바깥에서 새로 열면 전부(기존 호출은 인자 하나 그대로). 화면만, 저장 없음.
- 핀3곳 hyeonjang-v480-wlchip(v479 위). 신규 tests/wlchip-v480.e2e.js 2/2(390px), 기준선(a6b1111)·변이 no-filter 실패 확인. 관련 9개(wlteam-v476·doccenter-v433·mobile-more-tools·mobile-screen-layout·teampacket-v432·v219-operations·team3-v458·importnote-v473·notephotos-v479) 통과, 정적 19개 통과.

## 2026-10-24 v479 👷 팀 보고 노트 줄 — 📷 사진 펼쳐 보기 (개발_백로그 '노트 줄 사진 n장 → 사진 펼쳐 보기')

- `hjTeamNotePhotoMap(p)`: 보고 열쇠 → 이 기기 사진(썸네일 있는 photo, 동영상 제외, when 순). 완료·검수 요청은 `hjTeamReportPhotos`(v463) 결과 그대로(완료보고서와 같은 묶음), 막힘은 남은 사진에서 `_teamReport` 열쇠 → 없으면 보고 사진 수>0 일 때만 작업일 일치. 읽기만.
- 노트 줄: 사진이 있으면 단추 맨 앞 `[data-team-note-photos=key][data-n]` '📷 사진 n장 보기'(aria-expanded, 44px) ↔ '📷 사진 접기'. 펼치면 줄 끝에 `[data-team-note-photo-grid=key]`(64px 칸 격자) + 썸네일 단추 `[data-team-note-photo=file.id]` → `openLightbox(id, 그 보고 사진 ids)`(창 위에 겹쳐 열림, 닫으면 창·격자 그대로). 메타 줄 '사진 n장'(보고가 적은 수)은 그대로.
- 펼침 상태는 모듈 `__hjNotePhotoOpen`(Set) — `hjTeamReportNoteView` 가 비우고, [확인함]·칩 다시 그리기에선 유지. 토글은 그 줄만 DOM 으로(스크롤 안 튐), 썸네일 클릭은 `#hjTeamNote` root.onclick 위임(격자를 나중에 끼우므로). 화면만, 저장 없음.
- 주의: 사진 when 은 Date 다(복원 `when:s.when?new Date(s.when):null`, fmtDate 가 getFullYear 를 부른다) — 검사에서 ISO 문자열로 심으면 사진 크게 보기가 TypeError. `#lightbox` 자체는 크기 0(안쪽 fixed)이라 Playwright 는 `#lightbox #lbClose` 를 기다린다.
- 핀3곳 hyeonjang-v479-notephotos(v478 위). 신규 tests/notephotos-v479.e2e.js 2/2(390px), 기준선(1fc340e)·변이 no-grid 실패 확인. 관련 13개(team4-v463·teampdf-v468·teamnote-v466·teamnote2-v469·unack-v472·notefilter-v475·importnote-v473·doneview-v471·pendingall-v477·doneall-v478·wlteam-v476·demo-v462·mobile-screen-layout) 통과, 정적 19개 통과.

## 2026-10-24 v478 📄 첫 화면 '팀 보고 n건 들어옴' 줄 — 3곳 초과 [외 n곳 — 모두 보기] (개발_백로그)

- `hjTeamDoneDocHtml`: `hjTeamDoneDoc()` 이 4곳 이상이면 줄 3개 뒤에 `<p data-team-done-more>` + `[data-team-done-all]` 단추 '외 n곳 — 모두 보기'(44px). 예전엔 넷째 현장부터 말없이 숨었다. #view 위임 closest 목록 + `d.teamDoneAll` → `hjTeamDoneAllView()`.
- `hjTeamDoneAllView()`: 창 `#hjTeamDoneAll` — 줄 `[data-team-done-all-row=현장]`('✅ 완료 보고 n건 · 사진 m장 · 최근 MM/DD', hjTeamDoneDoc 순서 = 최근 작업일 순), `[data-team-done-all-open]` [완료보고서 초안](v469 처럼 closeModal → setTimeout aptReportView), `[data-team-done-all-note][data-key]` [👷 노트 보기] → `hjTeamReportNoteView(현장,key,{filter:{status:'done'}})`(칩이 없으면 전부, v477). [넘기기]는 목록에 두지 않는다(첫 화면 줄에만). 읽기만, 저장 없음.
- 핀3곳 hyeonjang-v478-doneall(v477 위). 신규 tests/doneall-v478.e2e.js 2/2(390px), 기준선(b74ec62)·변이 no-more 실패 확인. 관련 9개(demo-v462·demotour-v467·doneview-v471·team3-v458·teamack-v465·pendingall-v477·teamnote2-v469·notefilter-v475·mobile-screen-layout) 통과, 정적 19개 통과.

## 2026-10-24 v477 🔎⛔ 첫 화면 검수 요청·막힘 줄 '외 n건' → [모두 보기] (개발_백로그 '검수 요청·막힘 줄 외 n건 → 모두 보기')

- `hjTeamReportPendingHtml`: 검수 요청·막힘이 각각 3건을 넘으면 '외 n건' 힌트 대신 `[data-team-pending-all=review|blocked]` 단추 '외 n건 — 모두 보기'(44px). #view 위임 `d.teamPendingAll`(closest 목록에도 추가 — 빠뜨리면 단추가 죽는다) → `hjTeamPendingAllView(status)`.
- `hjTeamPendingAllView(status)`: `hjTeamReportPending()` 중 그 상태만 현장별로 묶은 창 `#hjTeamPendingAll` — 줄 `[data-team-pending-all-row=현장]`(🔎/⛔ 건수 + '최근 날짜 한 일/이슈'), 최근 보고 순. `[data-team-pending-all-note=현장][data-key=가장 최근 보고]` → `hjTeamReportNoteView(현장,key,{filter:{status}})`. 읽기만 — 확인함은 노트 창 줄(v469)에서. 저장 없음(검사 ① serializeData 동일).
- `hjTeamReportNoteView(name,focusKey,opts)` 가 `opts.filter` 를 받는다 — 단 칩이 보일 때만(`hjTeamReportNoteChipsHtml(p,{})` 이 비면 전부). 보고 1~2건·보고자 1명 현장에서 칩 없이 줄이 숨는 일을 막는다.
- 핀3곳 hyeonjang-v477-pendingall(v476 위). 신규 tests/pendingall-v477.e2e.js 2/2(390px), 기준선(3d9d261)·변이 no-filter 실패 확인. 관련 10개(teamack-v465·teamnote-v466·teamnote2-v469·doneview-v471·unack-v472·importnote-v473·notefilter-v475·wlteam-v476·demo-v462·mobile-screen-layout) 통과, 정적 19개 통과.

## 2026-10-24 v476 ⏱ 작업시간 줄 — 👷 팀 보고 표시 + [👷 노트] (개발_백로그 '작업일지 줄 팀 보고 표시 + 노트 열기')

- `workView` 줄: `w.teamReport`(객체, key 있음 — 📥 팀 작업 가져오기가 만든 줄)이면 `[data-wl-team=key]` 와 현장 이름 아래 초록 작은 글 '👷 팀 보고 · 보고자', 단추 맨 앞에 `.wkNote`(data-project·data-key, 44px) → `hjTeamReportNoteView(project,key)` 로 그 보고 줄에 초점. 보통 줄(teamReport 없음)은 배지·단추 없이 그대로. 읽기만 — 자료·저장 없음(검사 ① serializeData 동일).
- 핀3곳 hyeonjang-v476-wlteam(v475 위). 신규 tests/wlteam-v476.e2e.js 2/2(390px), 기준선(494f2ed)·변이 no-note 실패 확인. 관련 8개(doccenter-v433·mobile-more-tools·mobile-screen-layout·teampacket-v432·v219-operations·team3-v458·teamnote-v466·notefilter-v475) 통과, 정적 19개 통과.

## 2026-10-24 v475 👷 팀 보고 노트 창 — 상태·보고자 칩 (개발_백로그 '팀 보고 노트 창 상태 필터')

- `hjTeamReportNoteChipsHtml(p,filter)`: 보고 3건 이상이거나 보고자 2명 이상일 때만 `[data-note-filter]` — 상태 칩 `[data-note-filter-status=''|review|blocked|done]`(건수 붙임, 0건 상태는 생략)과 보고자 칩 `[data-note-filter-reporter=''|이름]`(둘 이상일 때만, '👤 모두' 포함). 44px, `aria-pressed`, 눌린 칩은 blueprint 배경.
- `hjTeamReportNoteRender(name,focusKey,filter)` 가 힌트 아래에 칩 + `[data-team-note-list]` 를 다시 그리고 `hjTeamReportNoteBind(name,focusKey,filter)` 로 묶는다 — [확인함]·[확인 취소] 뒤에도 같은 filter 로 다시 그려 칩이 유지된다. `hjTeamReportNoteHtml(p,focusKey,filter)` 는 status·reporter 둘 다 맞는 줄만, 없으면 `[data-team-note-empty]` 힌트. 화면만, 저장 없음(검사 ① serializeData 동일). hjTeamReportNoteView 는 빈 껍데기를 열고 Render 를 부른다.
- 핀3곳 hyeonjang-v475-notefilter(v474 위). 신규 tests/notefilter-v475.e2e.js 2/2(390px), 기준선(cd8a8e7)·변이 no-filter 실패 확인. 관련 7개(teamnote-v466·teamnote2-v469·unack-v472·importnote-v473·doneview-v471·teamack-v465·demo-v462) 통과, 정적 19개 통과.

## 2026-10-24 v474 🧭 데모 둘러보기 카드 — PC 두 칸 (개발_백로그)

- `@media(min-width:900px)` + `body:not(.mobile-mode)` 에서 `#view [data-demo-tour] ol{grid-template-columns:1fr 1fr}`, 마지막 단계(끝내기)는 `grid-column:1/-1`. 폰·모바일 모드는 한 칸 그대로. 글·단추·저장 방식은 v467·v470 그대로.
- 핀3곳 hyeonjang-v474-tour2col(v473 위). 신규 tests/tour2col-v474.e2e.js 2/2(1280·390), 기준선(64644cd)·변이 one-col 실패 확인. 관련 6개(demotour-v467·demotour2-v470·demo-v462·pcdark-v452·settings-safety·dash-cards) 통과, 정적 19개 통과.

## 2026-10-24 v473 📥 팀 작업 가져오기 — 반영 결과 창 [👷 노트 보기] (개발_백로그)

- `hjTeamReportImportView.apply` 가 방금 반영한 보고를 `done[]{project,key,status}` 로 모아, **사진이 없을 때만** `hjWrResultView(done,{applied,dup,failed})` 를 연다(현장별 n건·상태 글, `[data-wr-note=현장][data-key=마지막 반영 보고]` [👷 노트 보기] → hjTeamReportNoteView 초점). 사진이 있으면 사진 넣기 결과 창이 마지막 화면이라 그대로(첫 화면 줄 [보기]). 반영 0건(전부 중복)이면 안 연다. 반영 로직·토스트는 그대로.
- 핀3곳 hyeonjang-v473-importnote(v472 위). 신규 tests/importnote-v473.e2e.js 2/2(390px), 기준선(bb2b147)·변이 no-result 실패 확인. 관련 8개(teampacket-v432·team2-v444·company-team-ui·teamnote-v466·teamnote2-v469·unack-v472·team3-v458·teamack-v465) 통과, 정적 19개 통과.

## 2026-10-24 v472 ↩ 팀 보고 확인 취소 (개발_백로그 '팀 보고 확인 취소')

- `hjTeamReportUnack(name,key)`: review·blocked 이고 `ack` 인 보고의 `ack`·`ackAt` 키를 지운다(v465 와 같은 방식, markDirty → 저장). 노트 창(hjTeamReportNoteHtml) 줄에 `[data-team-note-unack=key]` [확인 취소](44px) — 미확인 줄의 [확인함]과 서로 바뀐다. `hjTeamReportNoteBind` 가 처리(창 안 목록 다시 그림 + render() → 첫 화면 '🔎 검수 요청' 줄이 다시 올라옴 + 토스트).
- 핀3곳 hyeonjang-v472-unack(v471 위). 신규 tests/unack-v472.e2e.js 2/2(390px, IDB 에서 키가 지워짐·그 밖 불변), 기준선(eaec8bc)·변이 no-clear 실패 확인. 관련 6개(teamnote2-v469·teamnote-v466·teamack-v465·doneview-v471·team3-v458·demo-v462) 통과, 정적 19개 통과.

## 2026-10-24 v471 📄 첫 화면 '팀 보고 n건 들어옴' 줄에 [보기] (개발_백로그)

- `hjTeamDoneDoc()` 행에 `key`(완료보고서 안 만든 완료 보고 중 가장 최근 것) 추가(읽기만). `hjTeamDoneDocHtml` 줄 단추가 [완료보고서 초안]·**[보기]**(`[data-team-note=key][data-project]`, 기존 v466 위임 → 노트 창, 그 보고에 초점)·[넘기기] 셋(44px).
- 핀3곳 hyeonjang-v471-doneview(v470 위). 신규 tests/doneview-v471.e2e.js 2/2(390px), 기준선(fe48d2c)·변이 no-key 실패 확인. 관련 9개(team3-v458·teamnote-v466·teamnote2-v469·teamack-v465·demo-v462·demotour-v467·dash-cards·inqpending-v386·mobile-more-sweep) 통과, 정적 19개 통과.

## 2026-10-24 v470 🧭 데모 둘러보기 — 본 단계 ✓ (개발_백로그 '데모 둘러보기 — 단계 완료 표시')

- 이 기기 localStorage `hj_demo_tour_done`(열쇠 배열: pending·report·aptdocs·ledger) — `hjDemoTourDone/MarkDone/Clear`. `hjDemoTourGo` 가 단계 단추마다 MarkDone(카드 `[data-demo-tour]` 만 outerHTML 로 다시 그림), 줄은 `data-done` + '✓' + 단추 글 '다시', 요약 `[data-demo-tour-seen]` '봤어요 n/4 · 5단계 · 2분'. 끝내기는 표식에 안 센다.
- 지우는 때: loadDemo 들어갈 때(`state._demo=true` 바로 뒤)와 hjDemoExit·[끝내기] — 지난 데모의 ✓ 가 새 데모에 안 남는다. 앱 자료 변경 없음(검사 ① serializeData 동일).
- 핀3곳 hyeonjang-v470-demotour2(v469 위). 신규 tests/demotour2-v470.e2e.js 2/2(390px), 기준선(480af26)·변이 no-mark 실패 확인. 관련 7개(demotour-v467·demo-v462·settings-safety·demo-banner·mobile-tap-table·aptdocs-v441·dash-cards) 통과, 정적 19개 통과.

## 2026-10-24 v469 👷 팀 보고 노트 창의 줄 단추 — [확인함] · [완료보고서 초안] (개발_백로그 '팀 보고 노트에서 바로 [확인함]·[완료보고서]')

- `hjTeamReportNoteHtml` 줄 끝에 단추(44px): 검수 요청·막힘이고 `!ack` 면 `[data-team-note-ack=key]` [확인함], 완료(done)면 `[data-team-note-report]` [완료보고서 초안](docAt 있으면 '완료보고서 다시'). 그 밖의 줄은 단추 없음 — 창은 여전히 그 두 동작 외엔 읽기만.
- `hjTeamReportNoteBind(name,focusKey)`: [확인함] → `hjTeamReportAck`(v465, 저장) → `#hjTeamNote` 안 목록만 다시 그리고(힌트 유지, 다시 bind) 뒤 화면 `render()`(첫 화면 줄도 내려감) + 토스트 · [완료보고서 초안] → closeModal 뒤 aptReportView(name). openModal 뒤 호출.
- 핀3곳 hyeonjang-v469-teamnote2(v468 위). 신규 tests/teamnote2-v469.e2e.js 2/2(390px, IDB 저장·그 밖의 자료 불변 — 정렬된 키라 `"ack":true,` 가 객체 맨 앞), 기준선(211ad92)·변이 no-save 실패 확인. 관련 8개(teamnote-v466·teamack-v465·team3-v458·team4-v463·demo-v462·demotour-v467·teampdf-v468·doccenter-v433) 통과, 정적 19개 통과.
- 같은 날 PC 에서 `apply-stack-v427-v468.cmd` 를 실제로 돌려 보니 `git cat-file -e %BASE%^{commit}` 의 `^` 를 cmd 가 먹어 "base commit not in repo" 로 멈췄다 → cmd 는 `git cat-file -e %BASE%` 로(CRLF). 고친 cmd 로 브랜치 `claude/stack-v427-v468` 이 올라갔다(트리 동일 확인). 이후 판의 cmd 는 고친 것을 복사한다.

## 2026-10-24 v468 📄 완료보고서 PDF 사진 대장 — '팀 보고 · 한 일' 머리글 먼저 (개발_백로그 '완료보고서 팀 보고 사진 묶음 — PDF 사진 대장 머리글')

- `hjReportPhotoGroups(photos, teamBundles)` 두 번째 인자(선택): v463 묶음(`{key,workDate,status,done,files}`)이 오면 그 사진은 작업일 순 `{label:'팀 보고 · '+한 일(40자), team:true, teamKey}` 그룹으로 **맨 앞**, 나머지 사진만 예전처럼 작업명(누수 태그) 그룹 + rank 정렬. 인자가 없으면 결과는 예전과 같다(hjReportDraft 는 그대로 인자 없이 → 작업 내용 줄 불변). 읽기만.
- aptReportView 가 PDF `o` 에 `teamBundles`(빼기 `__rpExcluded` 반영, 빈 묶음 제외)를 넣고 buildAptReportPDF 가 `hjReportPhotoGroups(o.photos,o.teamBundles)` 로 머리글(`■ 팀 보고 · … — MM/DD (n장)`)을 만든다. 6장/페이지 계산·사진 수는 그대로.
- 핀3곳 hyeonjang-v468-teampdf(v467 위). 신규 tests/teampdf-v468.e2e.js 3/3(진짜 buildAptReportPDF 본문에 `o.teamBundles` 가 있는지 확인한 뒤 그룹 결과만 기록하는 대역 — jsPDF 는 바깥 스크립트라 막힘), 기준선(ecdd7e6)·변이 no-pass 실패 확인. 관련 10개(team4-v463·team3-v458·reportfill-v408·phototags-v454·leakreport-v422·demo-v462·demotour-v467·doccenter-v433·publicweb-v446·rehearsalfix-v449) 통과, 정적 19개 통과.

## 2026-10-24 v467 🧭 데모 둘러보기 — 데모 첫 화면 맨 위 '이렇게 보세요' 5단계 (개발_백로그 '데모 둘러보기 순서 안내')

- `hjDemoTourHtml()`(데모가 아니면 '') 을 viewDashboard 맨 앞에 — `<details data-demo-tour ontoggle="hjDemoTourToggle(this)">`, 열림 기본, 접힘은 이 기기 localStorage `hj_demo_tour`('0' 접힘; `hjDemoTourOpen()`) — 앱 자료 변경 없음(검사 ① serializeData 동일). 5단계 `HJ_DEMO_TOUR`(상수: 검수 요청 줄 찾기 → 완료보고서 초안 → 아파트 서류 4종 → 월말 장부 🧾 → 데모 끝내기), 줄마다 `[data-demo-tour-go=pending|report|aptdocs|ledger|exit]`(44px). `hjDemoTourGo`: pending 은 `[data-team-report-pending]` 테두리 1.8초(없으면 토스트), report → aptReportView(HJ_DEMO_CAFE), aptdocs → hjAptDocsView(HJ_DEMO_APT), ledger → expenseLedger(이번 달), exit → hjDemoExit. 데모 현장 이름 상수 `HJ_DEMO_CAFE`·`HJ_DEMO_APT`(loadDemo 의 이름과 같아야 한다 — 바꾸면 둘 다).
- toggle 이벤트는 다음 틱에 오므로 검사는 localStorage 값을 기다린다. 핀3곳 hyeonjang-v467-demotour(v466 위). 신규 tests/demotour-v467.e2e.js 3/3(390px, 끝내기 → reload 뒤 저장본에 데모 없음), 기준선(9675715)·변이 no-remember 실패 확인. 관련 13개(demo-v462·settings-safety·demo-banner·mobile-tap-table·action-search·amount-sign·trip-expense-overlap·aptdocs-v441·dash-cards·inqpending-v386·mobile-screen-layout·custfill-v394·teamnote-v466) 통과, 정적 19개 통과.

## 2026-10-24 v466 👷 팀 보고 노트 보기 — 보고 전문 읽기 전용 창 (개발_백로그 '팀 보고 노트 보기')

- `hjTeamReportNoteHtml(p,focusKey)`·`hjTeamReportNoteView(name,focusKey,{back})`: 현장의 팀 작업 보고 전부(hjTeamReportsOf, 최근 것부터) — 날짜(hjMdDow)·상태(HJ_WR_STATUS_LABEL)·👤 보고자·시간·사진 수·지시 번호(없으면 '보고만')·한 일·이슈·체크리스트(✓/○)·표식(확인함 날짜·완료보고서 날짜/넘김). 단추는 닫기(와 `back` 일 때 [← 서류 만들기])뿐 — **읽기만, 저장·변경 없음**(검사 ① serializeData 동일). `[data-team-note=key]`, focusKey 는 `data-focus` + clay 테두리 + scrollIntoView. 보고 없으면 `.empty` 안내.
- 들어가는 길: 첫 화면 검수 요청·막힘 줄 `[data-team-note=key][data-project]` [보기](확인함 앞, 44px; #view 위임 `d.teamNote`) · 📎 서류 만들기 '시공 중' 그룹 `data-act="teamnote"`('보고 n건 · 검수·막힘 k건', 막힘·검수가 있으면 warn) → `{back:true}`. docHubView 에 teamRows/teamAll/teamPend(읽기만).
- teamack-v465 ① 줄 글 정규식에 `(보기 )?` 허용. 핀3곳 hyeonjang-v466-teamnote(v465 위). 신규 tests/teamnote-v466.e2e.js 2/2(390px), 기준선(a04b72b)·변이 no-entry 실패 확인. 관련 13개(teamack-v465·team3-v458·team4-v463·demo-v462·doccenter-v433·pcdark-v452·teampacket-v432·team2-v444·dash-cards·evidence-v427·insurance-v442·proposal-v437·aptdocs-v441) 통과, 정적 19개 통과.

## 2026-10-23 v465 🔎 첫 화면 '검수 요청 · 막힘' 줄 — [확인함]으로 내리기 (v432 이후 내릴 길이 없던 줄)

- v432 의 `hjTeamReportPending()` 은 `!r.ack` 만 걸렀는데 ack 를 적는 곳이 없어 검수 요청·막힘 줄이 영영 남았다. `hjTeamReportAck(name,key)` 가 보고 레코드(wo.reports[]·p.teamReports[]) 안에 `ack:true, ackAt`(v458 docAck 와 같은 방식 — 새 저장 키 없음, markDirty → 이 기기 저장)을 적는다. review·blocked 만, 이미 ack 면 0.
- `hjTeamReportPendingHtml` 은 줄마다 `[data-team-report-row=key][data-project]` — '🔎/⛔ 현장 — MM/DD 한 일/이슈(60자)' + `[data-team-ack=key][data-project]` [확인함](44px, aria-label). 보고자 이름은 안 넣는다. 3줄 넘으면 '외 n건'. `hjTeamReportPending()` 행에 `key` 추가. #view 위임 `d.teamAck` → hjTeamReportAck + render + 토스트.
- demo-v462 ① 의 검수 줄 정규식을 `[\s\S]*` 로 느슨하게(줄이 둘로 나뉨). 핀3곳 hyeonjang-v465-teamack(v464 위). 신규 tests/teamack-v465.e2e.js 2/2(390px, IDB 저장 확인), 기준선(192a19d)·변이 no-ack 실패 확인. 관련 10개(company-team-ui·demo-v462·team2-v444·team4-v463·teampacket-v432·team3-v458·dash-cards·inqpending-v386·custfill-v394·ownertodo-v460) 통과, 정적 19개 통과.

## 2026-10-23 v464 📊 첫 화면 '현장별 지출 · 마진' 표 — PC 1280 맞춤 (개발_백로그 5번)

- 1280px(옆 메뉴 포함 본문 ≈962px)에서 표 자연 폭이 1379px 이라 늘 옆으로 밀렸다. 고친 것(≥900px·PC 모드만): 열 제목·마진 칸은 줄바꿈 허용(`word-break:keep-all`, 낱말은 안 쪼갬), 마진 칸은 `projectMarginCellHtml` — `.mg-wrap > b.mg-amt(금액, nowrap·PC 에선 block) + .mg-sep(' · ', PC 에선 숨김) + .mg-note('30% (입력 원가 기준)', PC 에선 아래 줄)`; 글(innerText)은 projectMarginLabel 과 같은 뜻. 칸 여백 `8px 6px`, 원가 입력칸 `input.mg-in` 84px(border-box, 12px) — 예전 인라인 `width:96px` 는 기본 규칙 `#dashboardMarginTable input.mg-in{width:96px}` 로 옮김(폰은 .dash-cards 의 `width:auto!important` 가 그대로 이김). `min-width` 1180 → 900.
- 결과: 1280 자연 폭 949px → 안 밀림, 1024(706px)는 그대로 스크롤, 금액은 안 꺾임(pcdark-v452 ⑦ 계약 유지, 이름 칸 150px 유지). 폰 카드형은 `.mg-wrap` 한 덩어리라 예전과 같은 한 줄 글.
- 핀3곳 hyeonjang-v464-margin1280(v463 위). 신규 tests/margin1280-v464.e2e.js 3/3(1280·1024·1440·390), 기준선(1c80132: 1379px)·변이 wide(84px 규칙 제거 → 985px) 실패 확인. 관련 16개(pcdark-v452·mobile-tap-table·dash-cards·photo-safety-ui·margin·margin-v429·darkcards-v453·polish-v456·rehearsalfix-v449·board-v351·extras-settle·insight-v445·quote-vat·ledger-roundtrip·trip-expense-overlap·mobile-screen-layout) 통과, 정적 19개 통과.

## 2026-10-23 v463 👷 팀 앱 연동 4차 — 완료보고서의 '팀 보고 사진' 묶음 빼기/넣기 (개발_백로그 4번)

- `hjTeamReportPhotos(p,photos)`(읽기만): 완료·검수 요청 보고마다 사진 묶음 — 이 세션에 `_teamReport===key` 가 남은 사진이 있으면 그것만(key), 없으면 보고 workDate 와 사진 한국 날짜(hjPhotoKoreanDay)가 같고 아직 다른 보고에 안 묶인 현장 사진(day; 같은 날 보고 둘이면 먼저 온 보고가 가져간다). `_teamReport` 는 직렬화되지 않아 새로 열면 day 로 떨어진다 — 그래서 묶음 줄에 '(보고 n장 · 이 기기 m장)' 을 같이 쓴다. 막힘·대기 보고, 사진 0장 + 못 찾은 보고는 줄이 없다.
- `aptReportView` 입력칸 **위**에 `[data-rp-teamphotos]`: 줄마다 `[data-rp-team-bundle=key]`(label 44px, 체크 `[data-rp-team-include]`, 썸네일 4장까지; 이 기기에 0장이면 disabled). 체크를 풀면 그 사진이 `__rpExcluded`(창 안 변수)에 들어가 PDF `photos` 에서만 빠지고(`photos:ph.filter(f=>!__rpExcluded.has(f))`), 작업 내용 줄·저장 자료는 그대로. `[data-rp-photo-count]` 가 따라 바뀐다. 저장 키 없음, 빼기는 저장하지 않는다(창을 닫으면 원래대로).
- 핀3곳 hyeonjang-v463-teamphotos(v462 위). 신규 tests/team4-v463.e2e.js 3/3(390px), 기준선(355625f)·변이 no-exclude 실패 확인. 관련 10개(team3-v458·demo-v462·doccenter-v433·leakreport-v422·phototags-v454·publicweb-v446·reportfill-v408·v219-operations·contract-terms·mobile-more-sweep) 통과, 정적 검사 통과.

## 2026-10-23 v462 🧪 데모 자료 보강 — 팀 보고 2건 · 아파트 서류 발행 1건 · 영수증 지출 2건 (개발_백로그 3번)

- loadDemo 가 기존 저장 자리만 채운다(새 키·새 현장 없음, 현장 4곳 그대로 — settings-safety 의 `projects.length === 4` 계약 유지): 망원동 카페 `p.workOrders[0]`(wo_20250309_001) `.reports` 완료 1(03/10, 사진 3)·검수 요청 1(03/12) → 첫 화면 '🔎 검수 요청 1건'·'📄 팀 보고 1건 들어옴 · 사진 3장' 줄, 📎 서류 만들기 '👷 팀 보고 1건', [완료보고서 초안] 작업 내용에 '03/10 …' 줄(v458 hjReportDraft).
- 은행동 한빛아파트 `p.docs` 에 **이웃 동의서(AC-)만** 3일 전 발행 — 신청서(aptapply)는 일부러 안 넣는다(aptdocs-v441 ③ 의 시공 D-2 '서류 4종 만들기' 할 일이 데모의 핵심). 📎 서류 만들기엔 '발행 1/4'.
- 영수증 지출 2건: `state.expenses=[]` 로 비운 뒤 src:'receipt' 2줄(3일 전 한밭철물 38,500 현금 @망원동 카페 · 어제 SK주유소 55,000 카드 공통) + kind:'receipt' 가상 파일 2개(이름은 hjReceiptFileName 꼴 `영수증_YYYYMMDD_상호_금액원.jpg`, `_file` 에 SVG File 을 넣어 🧾 보기(hjReceiptPreview → getFileOf)가 그림을 연다). 실제 지출은 데모 화면에서만 안 보이고 저장본은 그대로([데모 끝내기]=reload 로 복귀, demo-v462 ③).
- 토스트·mountHint 는 세어서 쓴다('현장 4곳 · 파일 17개 · 팀 보고 2건 · 영수증 2장'). 데모 숫자를 바꾸면 demo-v462 ① 의 토스트 단언도 같이.
- 핀3곳 hyeonjang-v462-demo(v461 위). 신규 tests/demo-v462.e2e.js 3/3(390px 씨앗·화면, 1280px 저장 안 됨), 기준선(3606800)·변이 no-reports 모두 ① 에서 실패 확인. 관련 15개(settings-safety·demo-banner·aptdocs-v441·mobile-tap-table·action-search·amount-sign·trip-expense-overlap·team3-v458·dash-cards·mobile-more-sweep·inqpending-v386·expenseocr-v435·receipt-project·ledger-roundtrip·custfill-v394) 통과. 정적 19개 통과.

## 2026-10-22 v461 📇 관리사무소 명단 — 아파트 관리 탭 카드 · prompt() 대신 인라인 폼 (개발_백로그 2번)

- 🏢 아파트 관리 탭 KPI 아래 `#aptOfficeList`(data-aptoff-list): state.aptOffices 전체 — 단지·담당자·📞 전화 링크·현장 수(aptMgmtGroups 단지 키 일치)·오더 수, 현장 많은 순. aptOfficeListRows/Text/Html 은 읽기만. [📋 복사](aptOfficeListCopy → clipboard, 실패 시 coworkCopyFallback) 글줄은 '단지 관리사무소 · 담당자 · 번호' — 고객 정보 없음.
- 인라인 폼 `#aptOfficeForm`(aofId·aofComplex·aofManager·aofPhone, `[data-aptoff-save]`·`[data-aptoff-cancel]`): [+ 등록](data-aptoff-new)·줄의 [✎](data-aptoff-edit=id)·단지 카드의 [🏢 관리사무소 등록](data-aptoffadd → aptMgmtOfficeAdd 가 폼이 화면에 있으면 prompt 대신 aptOfficeFormOpen) 모두 같은 폼. 저장은 v457 hjAptOfficeUpsert(같은 단지 = 한 줄, 새 값이 덮음) + 고치기(id)일 땐 빈 값으로 지우기도 허용. #view 위임.
- tests/apartment-manage 는 dialog 두 번 대신 폼을 채우고, 단지 카드 선택자를 `.cust-card:not(#aptOthers):not(#aptOfficeList)` 로.
- 핀3곳 hyeonjang-v461-officelist(v460 위). 신규 tests/officelist-v461.e2e.js 3/3(390px, prompt 가 뜨면 실패로 셈), 기준선·변이 list-off(OFFICE_LIST) 실패 확인. 관련 10개 통과. 정적 19개 통과.

## 2026-10-22 v460 📋 대표 할 일 — Claude 인수인계 (앱 안에서 보는 '대표가 할 일' 표)

- `HJ_OWNER_TODO`(상수 9건: 묶음 병합·PR #189·리뷰 링크·결정 3건·카카오 채널 주소·원고 게시·병합 뒤 폰 확인; 판마다 갱신)와 체크 저장 `localStorage hj_owner_todo_done`({id:날짜}) — **앱 자료는 바뀌지 않는다**(새 저장 키 없음, 기기별). 항목 `auto()` 가 참이면 '자동 확인'(리뷰 링크가 들어감 / github.io 에서 실행 중 = 병합됨).
- 팀 업무·인수인계 보드(hjTeamBoard) 맨 위 `[data-owner-todo-card]`(남은 것 n건·체크박스 44px·[설정 열기] hjOpenSettingsTab(tab,focus)·[열기 ↗] 링크·[끝난 것 n건 보기] — `filters.ownerDone` 으로 재그림) · 첫 화면 오늘 현장 업무 `[data-owner-todo-line]` "📋 대표 할 일 n건 — 첫 항목" + [보기](`data-owner-todo-open` → hjTeamBoard, #view 위임). 직원 모드(hjStaffOn/body.hj-staff)에선 둘 다 없음.
- 핀3곳 hyeonjang-v460-ownertodo(v459 위). 신규 tests/ownertodo-v460.e2e.js 3/3(390·1280, 저장본 불변·새로고침 유지·자동 확인·설정 탭·직원 모드), 기준선(OWNER_TODO_LINE)·변이 no-persist(OWNER_TODO_PERSIST) 실패 확인. 관련 12개 통과. 정적 19개 통과. 체크박스는 바뀌면 카드를 다시 그리므로 검사에서 `check()` 대신 `click()`.

## 2026-10-22 v459 어두운 화면 남은 8건 + 밝은 화면 '미연결' (리허설 R7 를 v458 판에서 다시 돌려 찾음)

- R7 PC 스윕(514화면, 6.5분) v458 판: 밝은 화면 저대비 42→4(남은 4는 disabled 단추·이모지), 어두운 화면 15→8(모두 1노드). 고친 것 — v453 속성 선택자 목록에 배경 `#dbeafe`(코드 칩)·`#fef9c3`(키 배지)·`#f3f4f6`(승인 칩) 추가, 글자색 `#9a3412`→warn-fg·`#166534`→ok-fg·`#475569`→ink 추가 · `body.dark .ai-b.u{background:#1d6fe0;color:#fff}`(어두운 blueprint #6ab0ff 위 흰 글씨 2.3:1) · 💾 백업 센터 '미연결'·공개 페이지 '승인 대기' 칩 `#9ca3af`→var(--muted).
- 남긴 것: `button:disabled{opacity:.4}` 글자(📨 전자계약 준비중·🏢 동·호수 일괄 등록) — 비활성 요소는 대비 예외. 이모지 아이콘. 'tabs-wrap'(PC 탭 줄 2줄, 511화면)은 v451 부터 같은 값 — 탭 14개가 한 줄에 안 들어가는 설계값이라 두었다.
- 핀3곳 hyeonjang-v459-darkrest(v458 위). 신규 tests/darkrest-v459.e2e.js 3/3(1280 어두운/밝은, disabled 제외 4.5:1 샘플러), 기준선(DARK_REST_READABLE llamaSetup) 실패 확인. 관련 10개 통과. 정적 19개 통과. 리허설 결과 `리허설\r7-result.json`(v458 판, 이전 판은 r7-result-v452.json).

## 2026-10-22 v458 팀 앱 연동 3차 — 팀 작업 보고 → 📄 완료보고서 · 시기 줄 0명 숨김 · 묵은 검사 2개 고침

- 보고는 v432 자리(wo.reports[]·p.teamReports[]) 그대로 읽는다 — hjTeamReportsOf(p)(order 붙여 날짜순), hjTeamDoneLines(p)(done 보고의 한 일 → 'MM/DD 한 일' 줄, 보고자 이름·이슈·검수(review) 보고는 안 넣음 — 관리사무소·고객에게 가는 문서). hjReportDraft 가 공정 줄 뒤에 이 줄을 날짜순으로 붙이고(같은 글은 한 번) 기간(days)에 보고 작업일을 넣는다 · 돌려주는 값에 team·teamPhotos. aptReportView 에 `[data-rp-team]` 안내.
- 첫 화면 `[data-team-done-doc]` "📄 팀 보고 n건 들어옴 · 사진 m장 — 현장 [완료보고서 초안][넘기기]"(hjTeamDoneDocHtml, 팀 검수 줄 바로 뒤·v386 문의 줄 계약 유지, 3현장까지). [완료보고서 초안] → aptReportView · [넘기기] → hjTeamDoneMark(name,'skip') 보고 레코드 docAck · PDF 를 만들면 hjTeamDoneMark(name,'doc') docAt=오늘 → 줄이 내려간다. 새 저장 키 없음(보고 레코드 안 표식). 📎 서류 만들기 완료보고서 줄에 '👷 팀 보고 n건'.
- HJ_WO_PHASE_LABEL.during '작업 중' → '시공 중'(v454 단계 이름과 같게 — 보고서 묶음이 합쳐진다).
- hjSeasonDueHtml: 보낼 수 있는 고객이 0명이면 첫 화면 줄을 띄우지 않는다(시기 내내 '0명' 줄이 남았고 custfill-v394 의 줄 순서 계약도 깼다 — 10/22 환절기 결로 시기에 드러남). 원고는 더보기 › 계절 캠페인에서.
- 묵은 검사(전체 333개를 한 번 돌려 찾음): geocode-label ⑮ 는 String(openGdriveSetup) 을 봤는데 v444 직원 모드 감싸기 뒤로는 감싼 함수라 늘 실패 → 실제로 열어 `#setTab-keys` 의 DOM 을 본다 · pages-artifact 허용목록 기대값에 v431 의 leak.css/html/js 가 빠져 있었다 · mobile-screen-layout 큰 글자 모드는 v454 단계 칸 때문에 .mbody 가 스크롤돼 scrollIntoView 가 0.2px 걸친다 → 1px 여유(닿는지는 elementFromPoint 가 본다). crew-v440 ③ 의 44px 단언은 4병렬에서만 43.99998 로 흔들린다(혼자 돌리면 통과). 환경 전용 실패: apartment-projects·bathroom-quality-v410·document-select/upload·team-workboard(다운로드 파일 이름), offlinequeue-v425·offlinequeue-cache-v425.unit(PR #189 캐시 이름), relay·office-intake-sync 는 mock-relay(8398)를 띄우면 통과.
- 핀3곳 hyeonjang-v458-team3(v457 위). 신규 tests/team3-v458.e2e.js 3/3(390px, PDF 스텁), 기준선·변이 team-lines(TEAM_LINES_IN_REPORT) 실패 확인. 관련 13개 통과(teampacket-v432·team2-v444·photo-report·photo-report-output·reportfill-v408·inqpending-v386·dash-cards·doccenter-v433·app-version·phototags-v454·season-v448·custfill-v394·geocode-label). 정적 19개 통과. 이번엔 전체 묶음(333개)도 한 번 돌렸다 — 아래 v457 항목의 '묵은 검사' 참고.

## 2026-10-22 v457 아파트 서류 2 — 손으로 적은 기간이 남음 · 관리사무소 명단에 바로 적기 · 낡은 탭 창 닫기 경고

- 🏢 아파트 서류 화면에서 고친 값은 현장 안 `p.aptDocs` 에 **자동값과 다른 것만**(complex·dong·ho·from·to·hours·noisyHours·works·elevator·route·waste, officeId, at) 남긴다 — hjAptDocsRemember(이름,s): 칸 change·단추 누름·창 닫힘(__modalOnClose) 때. 바뀐 게 없으면 저장하지 않는다(aptdocs-v441 "열고 닫기만 하면 저장본 불변" 유지). hjAptDocModel 은 저장값 위에 화면값을 얹고(`{__auto:true}` 면 자동값만), 끝이 시작보다 앞서면 시작일로. 기간을 손으로 고치면 `[data-ad-period-manual]` "📌 손으로 적은 기간 — 일정은 …" + [일정대로](저장값에서 from·to 삭제), 일정이 없으면 `[data-ad-period-empty]` 안내.
- 첫 화면 "🏢 관리사무소 서류 4종 만들기 (시공 D-n)"(hjAptDocsDue)은 hjAptDocsStart — 손으로 적은 from 이 있으면 그것, 없으면 일정 첫날. 동·호수도 저장값을 본다.
- 관리사무소 명단(state.aptOffices): 서류 화면 `[data-ad-office]` 줄에서 바로 — 없으면 [+ 관리사무소 등록](단지 미리 채움, 담당자·번호 → hjAptOfficeUpsert: 같은 단지 키면 그 줄, 빈 칸만 채움·새 번호는 덮음), 명단에 있는데 이름이 달라 못 찾으면 `#adOffice` <select> 로 골라 `officeId` 연결, 있는 줄은 [✎ 고치기/번호 넣기]. 번호 없이 [💬 관리사무소 문자]를 누르면 보내지 않고 칸을 연다. prompt() 창은 쓰지 않는다.
- 낡은 탭(__tabStale): persistLocal 이 저장을 건너뛰면 `__hjLocalSavePending` 도 내린다 · beforeunload 는 `pending&&!__tabStale` 일 때만 — '새로고침하세요' 띠를 띄워 놓고 창 닫기 경고로 막던 것(settings-safety ⑤가 v450 부터 깨져 있었다).
- tests/mobile-tap-table "PC에서 불필요한 안내": v452 부터 PC 마진 표(10열·금액 줄바꿈 금지, 자연 폭 1369px)는 1280px 에서도 일부러 옆으로 민다 → 안내는 **넘치지 않는 표에 붙은 것만** 불필요한 것으로 센다(v452 부터 깨져 있던 단언).
- 핀3곳 hyeonjang-v457-aptdocs2(v456 위). 신규 tests/aptdocs2-v457.e2e.js 2/2(390px), 기준선·변이 no-remember(MANUAL_PERIOD_KEPT) 실패 확인. 관련 21개 통과(aptdocs-v441·rehearsalfix-v451·apartment-manage/units·apt-orders/edit·doccenter-v433·mobile-tap-table·settings-safety·multi-tab-guard·rehearsalfix-v450·demo-banner·dash-cards·polish-v456·insurance-v442·evidence-v427·action-search). 정적 19개 통과.

## 2026-10-22 v456 다듬기 (R2·R7 남은 것) — 리뷰 링크 힌트 · 밝은 화면 작은 글자 · PC 영수증 확인 두 칸 · 키 없는 AI 두뇌 카드

- 🎉 준공 관리 카드: `__reviewUrl` 이 비면 [⚠ 리뷰 링크 없음 — 설정](`[data-review-link-missing]`, hjOpenSettingsTab('etc','rvUrl')) — 링크 없이 리뷰 요청을 보내기 전에 보이게(R2). 링크를 넣으면 사라진다.
- 밝은 화면 작은 글자(R7 42건): `.st-tab small`·`.st-prog` #9fb3c6→#6b7f95 · `.ph-hint` 는 뒤쪽 규칙(571행 부근)이 v453 의 앞쪽 규칙을 덮어 효과가 없었다 → 그 규칙 자체를 고침 · `.ph-chk` 배경 .4→.62 · 글자색 `#e8912d` 12곳→`var(--hj-warn-fg)`(그래프 선·점은 그대로) · 글자색 `#94a3b8`/`#9ca3af`→`var(--muted)`/#6b7280(원가 출처 '없음', 비교표 '—', 시즌 상태, 수요·등급·위험 낮음, 고객 페이지) · 비준공 준공 카드 opacity .5→.8+본문 ink(warranty-review 가 style 의 opacity 를 확인하므로 opacity 는 남김) · 문서 센터 예정 줄·시즌 비선택 줄·보존 비대상 줄은 opacity 대신 `background:var(--paper-2)`.
- AI 두뇌 선택(.provPick)·AI 운영 모드(.opProvPick): 키 없는 카드가 `disabled`+흐림이라 '눌러서 등록'이 눌리지 않았다 → disabled 제거, 점선 테두리(`data-available`/`data-ready`), 누르면 hjOpenSettingsTab('keys')(llama 는 llamaSetup). 키 있는 카드 동작은 그대로.
- PC(≥900px, 비모바일) 🧾 영수증 확인 `#hjRcConfirm`: grid 두 칸 — 사진 `[data-rc-photo]` 1칸 sticky(60vh), 나머지 자식은 모두 2칸(`>:not([data-rc-photo]){grid-column:2}` — 12행 span 만 주면 13번째부터 사진 아래로 흘렀다). 폰은 그대로 한 줄.
- 핀3곳 hyeonjang-v456-polish(v455 위). 신규 tests/polish-v456.e2e.js 4/4(1280·390 두 컨텍스트, 조상 opacity 를 섞은 4.5:1 대비 샘플러), 기준선(REVIEW_LINK_HINT)·변이 rc-grid(RECEIPT_TWO_COL) 실패 확인. 관련 15개 통과. 정적 19개 통과.
- 알아둘 것: 부팅 토스트 '📅 전우철 시험 일정 2건…'(BUILTIN_CALENDAR_IMPORTS, 9/1·9/14 — 이미 지난 날짜)은 새 기기마다 한 번 뜬다 — 지울지는 대표 결정(수험번호가 공개 소스에 있다).

## 2026-10-22 v455 자재 뒷정리 (R6·R7 남은 것) — 입고 취소 뒤 재고 되돌림 · 단가 이력 중복 · 1024px 견적서 내역 표

- hjMatReceive(id,false) 가 hjMatLeftFromInventory 로 📦 재고에 옮긴 남은 자재(o.items[].left·movedToInv)를 그 수량만큼 뺀다(0 아래 없음, 표식 지움) — 예전엔 입고 취소 뒤에도 재고에 남아 재입고 때 또 더해졌다.
- hjSupPriceAdd: 같은 품목·규격·단가·날짜·출처 기록은 한 번만 — 입고 취소→재입고→원가 반영을 반복하면 '단가 6개'로 불었다.
- PC 첫 화면 견적서 내역 표 `#dashboardQuoteTable`(.dash-margin-scroll 안, 900px 이상 min-width 900px) — 1024px 에서 이름 칸이 71px·4줄이었다. 폰 카드(dash-cards)는 그대로.
- 핀3곳 hyeonjang-v455-material2(v454 위). 신규 tests/material2-v455.e2e.js 3/3, 기준선(LEFTOVER_REVERTED) 실패 확인. 관련 8개 통과. 정적 19개 통과.

## 2026-10-22 v454 인테리어 사진 시공 전/중/후 칸 · 완료보고서 공정 줄 중복 (R2 남은 것)

- 사진 추가 확인 창(openPhotoIntake) — 인테리어(누수 아님) 현장을 고르면 `#photoIntakeStageTags` 칩 [시공 전][시공 중][완료 (시공 후)](HJ_PHOTO_STAGE_LABELS, 누수 태그 단추와 같은 모양·44px). approved.stageTag → runPhotoIntake 가 새 기록의 공정 칸 `_phase`(저장 phase, 새 키 없음)에 HJ_PHOTO_STAGE_PHASE('시공 전'·'시공 중'·'완료') 를 넣는다 — PHASE_SIDE_NAME 과 같은 이름이라 전/후 갤러리(beforeAfterPairs)·하자보증서 풀(hjPhaseHit)이 그대로 읽는다. 재사용 기록·누수 현장·호출자 훅(onRecord)이 정한 공정은 건드리지 않는다. '시공 중'은 전/후 어느 쪽도 아니다(의도).
- 완료보고서 초안(hjReportDraft) 작업 줄: 공정 줄과 사진 묶음을 **묶음 이름의 공종 낱말(HJ_PHASE_MAP)·묶음 사진의 공정 칸**으로도 맞춘다(groupKeys) — 예전엔 이름이 똑같을 때만 맞춰 '철거'와 '시공 전 — 기존 욕실 철거 (2장)'이 둘 다 들어갔다. 한 묶음은 한 번만.
- 핀3곳 hyeonjang-v454-phototags(v453 위). 신규 tests/phototags-v454.e2e.js 4/4(실제 사진 추가 창·runPhotoIntake), 변이 report-dup(REPORT_NO_DUP_LINES)·기준선(PHOTOTAGS_API_PRESENT) 실패 확인. 관련 20개 통과(leakdetect-v420 은 4개 동시일 때 '실패한 저장은 appState 를 안 바꾼다' 단언이 800ms 자동 저장과 겹쳐 흔들림 — 혼자 10/10 두 번). 정적 19개 통과.

## 2026-10-22 v453 어두운 화면 — 인라인 파스텔 카드·진한 글자색 (R7 남은 48화면)

- 인라인 style 로 박힌 밝은 배경(#eff6ff·#eef6ff·#f0fdf4·#fffbeb·#fff5f5·#fef2f2·#fff7ed·#f4f7fb·#f8fafc·#fee2e2·#fecaca·#dcfce7·#f7fafd)은 `body.dark [style*="#…"]{background:var(--paper-2)!important}` 로, 진한 글자색(#0b4ea2·#1d4ed8·#2563eb → --blueprint, #b91c1c·#c2410c·#991b1b → --hj-danger-fg, #0a7f43·#15803d → --hj-ok-fg, #b45309 → --hj-warn-fg, #64748b·#94a3b8 → --muted)은 `[style^="color:#…"],[style*=";color:#…"],[style*=" color:#…"]` 로만(배경·테두리에 쓴 같은 색은 그대로 — darkcards-v453 ④ 가 지킨다). 밝은 화면은 손대지 않는다.
- 그 밖 어두운 화면: 달력 토요일(.cal-dow.sat·.cal-cell.sat .cal-d) · .ph-hint 알약(밝은 화면도 9px 글자 #6b7f95 로) · 아바타·현장 단계 탭·탭 배지 글자 #06111c · class 없는 링크 --blueprint · 첫 화면 백업 카드(--hj-danger-bg) · ghost 단추 글자 · 모달 안 색 단추의 부제 span · 비교표 차이 줄 --hj-diff-bg 는 불투명 #3a2a20(반투명이면 대비를 잴 수 없다).
- R7 PC 점검 다시: 어두운 화면 3:1 미만 48화면 → 15화면(남은 건 ✨ 아이콘·'26개월 남음' 알약처럼 아이콘·배지), 밝은 화면 42(9~11px 보조 글자 2.5~2.9:1 — 다음).
- 핀3곳 hyeonjang-v453-darkcards(v452 위). 신규 tests/darkcards-v453.e2e.js 4/4(글자/배경 대비 측정), 기준선(DARK_CARDS_READABLE) 실패 확인. 관련 12개 통과(proposal-v437 은 부팅 2.5초 뒤 백업 토스트와 겹치면 '마지막 토스트' 단언이 흔들린다 — 혼자 4/4). 정적 19개 통과.

## 2026-10-22 v452 PC 화면·어두운 화면 고침 (리허설 R7 — 1280·1024·다크 514화면 점검 → 찾은 것)

- 점검 대본 /mnt/user-data/outputs/리허설/sweep-r7-pc.js(결과 r7-result.json): PC 1280·1024·다크 1280 에서 탭·현장·견적 편집기·설정·새 화면 35·더보기 115 를 열어 가로 넘침·가림·대비·죽은 단추를 쟀다. 넘침 0·페이지 오류 0·죽은 단추 0, 아래를 고쳤다.
- **견적 편집기 합계 칸 잘림(1024px)**: `.qm-wrap{grid-template-columns:minmax(0,1fr) 260px}` — 1fr 은 품목표 최소 폭 아래로 못 줄어 `.qm-side` 가 `#view{overflow-x:clip}` 밖으로 나갔다(공급가·부가세·총액이 안 보임). 761~1100px PC 는 한 칸으로 쌓고 합계를 위로.
- **PC 더보기**: 126개 기능 목록이 폰 하단 메뉴에만 있었다 → 탭 줄 끝 `#btnMorePc`(⋯ 더보기, `.tab-more`, 폰 모드는 숨김) 가 같은 openMoreSheet() 를 열고 PC 에선 가운데 창(`body:not(.mobile-mode) .more-sheet`). 검색창 바로가기(hjCmdRender)도 HJ_ACTIONS 30개 뒤에 더보기 기능(hjMoreCmdHits → moreOpenFeature)을 붙인다(같은 이름 한 번, 8개까지). `.tab` 이 아니라 탭 키보드 순환·roving 계약(uiux) 그대로.
- **🤖 비서 창 z-index 9998 → 66**(모달 70·토스트 80 아래): 비서가 연 손익·설정 창이 폰에서는 통째로, PC 에선 닫기 단추가 비서 창 뒤에 숨었다. 키 없을 때는 hjOpenSettingsTab('keys') 로 🔑 탭을 바로 연다.
- **officeOpsCall 주소·토큰 문**(commercialCall 과 같은 것, code 'office-setup'): 빈 주소로 postIsolated → fetch('') 가 앱 페이지 자신에게 POST 를 보냈다.
- **어두운 화면**: `--card`(설정 탭 배경, 정의가 없어 흰색)·`--hj-soft-bg`·`--hj-diff-bg` 변수 + `body.dark` 값; 비교표 차이/합계 줄(`#hjQuoteCompare [data-qc-diff|data-qc-total]`); 단추 hover(`button:hover` 가 `--ink`=#e8eef5 바탕에 흰 글자라 글자가 사라짐) → 어두운 바탕; `.blue/.clay/.moss` 단추 글자 #06111c(#6ab0ff·#3fb89e 위 흰 글자 2.3:1); 선택된 설정 탭 글자; 계절 캠페인 '· 지금 시기'(`[data-season-now]`, 인라인 색 → CSS). 밝은 화면 선택 칩도 #bbf7d0.
- **PC 배치**: 첫 화면 '현장별 지출·마진' 표 `#dashboardMarginTable`(td.nm 150px·금액 nowrap·min-width 1180·`.dash-margin-scroll` 가로 스크롤 — @media(min-width:900px) 안에서만, dash-cards 폰 카드 계약 유지); 인건비 장부 `#llRows`·사용설명서 `#hgBody` 의 안쪽 스크롤 상자는 PC 에서 max-height 없음(모달이 스크롤); 📎 서류 만들기는 PC 두 칸(`.mbody:has(.docHubBtn)`), '예정 · v437' 내부 표기 → '준비 중'; 문서 미리보기 `.doc-preview-frame` PC 60vh; PC 토스트도 위; `input[type=password]` 기본 상자 스타일; 백업 안내 토스트가 홈 카드와 같은 말('아직 백업한 적이 없어요').
- 🧾 영수증 넣기(hjReceiptAdd)는 폰에서도 먼저 창을 연다(바로 고르려면 {pick:true}) — 더보기에서 바로 파일 선택창이 뜨는 건 mobile-more-sweep 의 '화면 없는 기능' 위반이었다(v435 부터 떨어져 있던 검사). 리허설 r4r5 대본도 맞춤.
- 남은 것(다음): 다크 파스텔 인라인 배경(#eff6ff·#f0fdf4·#fffbeb·#fef2f2 27화면)·하드코딩 글자색(#0b4ea2·#b91c1c·#1d4ed8)·주 탭 11개 두 줄·외주 요청 범위 두 번(v451 에서 중복 제거함)·영수증 확인 PC 두 칸.
- 핀3곳 hyeonjang-v452-pcdark(v451 위). 신규 tests/pcdark-v452.e2e.js 7/7(1280·1024·390 세 창), 변이 qm-grid(QM_SIDE_VISIBLE_1024)·기준선(PCDARK_API_PRESENT) 실패 확인. 관련 23개 통과(dash-cards 는 PC 표 규칙을 900px 이상으로 묶어 고침, mobile-more-sweep 126/126). 리허설 R4·R5 다시 12/12. 정적 19개 통과.

## 2026-10-22 v451 리허설 R6 고침 (관리·사후·안전 — 아파트 서류·보험·보증/AS·자재·외주·데이터 안전·공개 웹 → 찾은 것)

- 리허설: /mnt/user-data/outputs/리허설/rehearsal-r6.js(8단계, 390px·합성·외부 쓰기 0) 결과 r6-result.json — 8/8 되지만 11가지 문제를 찾았고 그중 돈·개인정보·흐름 9가지를 여기서 고쳤다.
- **외주팀 일당(hjCrewRate)**: 팀원 연락처(c.dayRate)에 없으면 📇 거래처 외주(s.rate{type:'day',amount})도 본다 — 👷 인건비 장부 [1][½] 에서 외주팀 공수가 0원으로 들어가 정산표·지급 명세·현장 인건비가 줄었다. 장부 이름 토글은 사람별 공수(labor.by)가 있으면 그 이름만(띄어쓴 외주팀 이름이 낱말마다 유령 토글이 됐다).
- **보존 정리(v447)**: hjRetContactLive — 같은 번호의 다른 현장이 아직 살아 있으면(최근 활동 3년 안·활동일 없는 진행 중) 📇 연락처는 익명화하지 않고 contactsKept 로 센다(미리보기 data-ret-contact-live, 완료 토스트 '… 연락처 n명은 남김'). hjRetScrub 은 '고객 고객' 을 '고객' 으로.
- **백업(backupNow)**: 백업 기록(backupMarkDone)은 exportData 의 공유가 끝났을 때(then)만 — 공유 창을 닫아도 '0일 전 백업'이 되고 3·7일 경고가 꺼졌다.
- **문자 받는 사람**: msgCenterCompose(kind,{to:{name,phone}}) — 고객이 아닌 받는 사람(외주팀·작업자)이면 현장 고르기 칸을 감추고(data-mc-to) 그 번호로만 보낸다(번호 없으면 복사). hjDocDeliverView 의 sms.to 가 넘긴다 — 지급 명세(hjCrewPayslipView)·외주 요청서 PDF(hjSubQuoteView) 의 💬 문자 초안이 현장 고객에게 가던 것. 보관(archived) 현장이 preset.project 면 목록에 넣는다(안부·AS 문자가 첫 현장 고객에게 가던 것). 아래 '편집으로' 라벨은 leakquote-v421·leakreport-v422 가 누르므로 그대로.
- **아파트 서류(v441)**: hjAptSchedRows 가 상담·실측·견적·현장 확인·AS 방문 일정(HJ_APT_NONWORK_RE·hjIsAsVisitSched)을 뺀다 — 지난 상담 일정 때문에 D-n 줄이 안 뜨고 공사 시작일이 상담일이 됐다.
- **한국 날짜**: hjIsoLocalDay/hjIsoLocalStamp(ISO Z → 이 기기 날짜·시각) — hjAptDocsIssue 의 '오늘 이미 발행' 비교(새벽 0~9시에 같은 서류가 -02 로 또 발행), 외주 요청 기록 날짜, 변경 기록 보기·CSV 시각. 다른 `.at.slice(0,10)` 자리(보증서 서명·세대 발행 이력·만족도·카카오 리드)는 표시용이라 두었다 — 같은 도우미로 바꾸면 된다.
- **문서용 사진 미리보기**: hjDocThumbLater — 사진 넣기(runPhotoIntake)가 끝난 뒤 새 사진의 480px JPEG data: 를 만들어 thumb 과 thumb-local: 캐시에 둔다. 화면용 blob: 만 있어 하자보증서·피해 확인서·누수 보고서·외주 요청서의 사진 고르기(hjDocThumbOk)에 방금 찍은 사진이 안 나왔다(드라이브 재수신 사진만 됐다). thumb 은 직렬화하지 않는다(파일 화이트리스트 그대로).
- 그 밖: 보증 만료 안부(hjWarrantyCareRows)는 📦 보관 현장도(끝낸 현장을 보관하는 게 정상 흐름) · 무상 판정 문자는 '무상 보수 대상으로 보여요 … 방문해서 확인한 뒤 확정'(방문 전 확정 약속 없음) · 첫 답장(hjInquiryNoReply)은 문의 30일 안만(HJ_FIRST_REPLY_DAYS, 시각 모르면 그대로) · 외주 요청 범위 품목 중복 제거 + 같은 날 같은 요청은 기록 1건.
- 안 고친 것(대표 결정·다음): 삭제 요청 뒤 안전판 12칸에 정리 전 개인정보가 남음(안내문에 적을지·지울지) · 입고 취소 뒤 재고에 남은 자재 · 재입고 단가 이력 중복 · 인테리어 사진 전/중/후 칸 · 완료보고서 공정 줄 중복 · 사례 내보내기 누수 문구.
- 핀3곳 hyeonjang-v451-rehearsal3(v450 위). 신규 tests/rehearsalfix-v451.e2e.js 7/7, 변이 crew-rate·sms-to·ret-live·기준선(REHEARSALFIX_API_PRESENT) 실패 확인. 관련 40여 개 통과(leakdetect-v420 은 4개 동시일 때 한 번 시간 차 — 혼자 10/10, offlinequeue-v425 는 #189 전 버전 문자열 문제 그대로). 정적 19개 통과.

## 2026-10-17 v450 리허설 R2·R3 고침 (인테리어 하루·폰 갤러리/설치/오프라인 → 찾은 것)

- 리허설: /mnt/user-data/outputs/리허설/rehearsal-r2r3.js(R2 인테리어 하루 10단계 — 욕실 상담 페이지 연결 포함, R3 폰 5단계 — 공유·촬영·오프라인·설치·알림) — 390px·합성·외부 쓰기 0.
- **견적 안 확정이 다시 켜면 풀리던 돈 문제(v437 내 코드)**: 가상 견적 파일(_fromQuote)은 직렬화되지 않아 f.exSum 이 앱을 다시 열면 사라지고 두 안이 다 매출에 더해졌다. 이제 견적 레코드가 주인 — 고르지 않은 안 q.exSum=true + q.tierLost=<고른 안 id>, 고른 안은 둘 다 지움(hjQuoteTierApply), 가상 파일을 만드는 두 곳 — syncQuoteToProject(옛 appState 복원·견적 저장)와 paidExactQuoteRuntimeFiles(확정 저장 durableLocalMutation 직후·paid-generation 복원 — 리허설 R3 가 탄 길) — 이 다 f.exSum=!!q.exSum. 견적·정산 Σ 단추도 앱 견적이면 q 에 같이 쓰고(다시 넣으면 tierLost 도 지움), quoteCommitEditing 은 저장된 견적의 exSum·tierLost 를 지킨다(현장을 바꾸면 푼다). estFinalCandidates 는 앱 견적을 뺀다(이름 '제YYYYMMDD' 로 ★ 최종본 묶음에 걸렸다).
- 고르지 않은 안 = quoteStatus 'lost'(사유 '다른 안 확정', hjQuoteLostReason) — 수동 '수주' 표시는 풀고 수동 '종결'은 그대로. 수주율(winRateData·funnelData·견적 이력 '결정')에서는 뺀다(hjQuoteTierAlt — 한 공사의 다른 구성). 견적 이력 줄 data-qh-tieralt, 비교표 data-qc-confirmed·확정된 안 단추 aria-pressed. 다른 안을 🎉 수주로 누르면 그 안으로 다시 확정(quoteMark).
- 견적 번호 hjQuoteNextNo: 같은 날 두 번째부터 '제YYYYMMDD-2'… (newQuote). 💰 입금 기록 #rqMethod(계좌이체 기본·현금·카드·기타·모름) → payLog.method → 간이영수증·세무 자료(rqAmt·rqDate 그대로, 미수 자동 채움 없음 — receivable-removed 계약).
- 💬 방문은 잡았는데 답장 안 한 문의(문의 3일 안, hjInquiryBookedNoReply) — 대시보드 #dashboardInquiryBookedNoReply [data-firstreply-booked], v386 줄 바로 위(#dashboardInquiryPending + div 계약 유지).
- 📲 폰 첫 화면 앱 설치 줄 #dashboardInstall(beforeinstallprompt 있을 때만, ✕ = localStorage hj_install_chip_off, PC 화면은 CSS 로 숨김 — 사이드바 ⤓ 단추). 모바일 모드에선 aside 가 숨겨져 설치 안내가 아무 데도 없었다.
- 대기함(v425): hjOutboxBackendReady()(relayReady()||__gdToken) 없으면 '☁ 대기 사진 n장 올리는 중' 안 띄움, 손으로 누르면 '서버·드라이브 연결 전이라 … 이 기기에 보관', 아래 띠 '💾 서버·드라이브 연결 전 — … 이 기기에 보관'. hjOutboxOnline 은 flush 를 quiet 로 불러 토스트 한 번만.
- 창 닫기 경고: (state.dirty&&state.dirHandle)||__hjLocalSavePending(persistLocal 의 기기 저장이 안 끝남)||photoIntakePending() — 폴더 없는 폰은 dirty 가 풀릴 길이 없어 공유로 다시 열 때마다 '나가시겠습니까?'가 떴다.
- 📤 견적서 보내기(sendQuote) 공유 창이 끝나면 sentAt(비어 있을 때만, 편집 사본·저장본 같이 — hjQuoteMarkSentShared). 사진 공정 [모두 추가]는 시공 순서(HJ_PHASE_SEQ 철거·설비·방수·미장·타일·넥산·처마·도장·실리콘).
- 욕실 상담(bathroom.html/js): #priceEstimateNotice 를 editor-only + 추정 단가 있을 때만, #methodScopeNotice(전체 철거인데 철거·폐기물이 빠짐 — 견적서 '미포함'으로 나감) editor-only.
- 안 고친 것: 리뷰 링크 없이 ⭐ 리뷰 요청(토스트 안내만 — completion-links·warranty-review 가 지금 흐름을 지킴) · 인테리어 사진 추가 창 전/중/후 칸 · 완료보고서 공정 줄 중복.
- 핀3곳 hyeonjang-v450-rehearsal2(v449 위). 신규 tests/rehearsalfix-v450.e2e.js 10/10(다시 켜기 두 길 — legacy-appState·paid-generation), 변이 tier-persist(TIER_PERSISTS_AFTER_RELOAD)·tier-exact(TIER_PERSISTS_AFTER_EXACT_RESTORE)·기준선(REHEARSALFIX_API_PRESENT) 실패 확인. 리허설 R2·R3 다시 15/15(관찰 21→10). 관련 80여 개 통과(bathroom-quality-v410·team-workboard·document-select·document-upload 의 다운로드 파일 이름 'download' 는 v449 에서도 같은 환경 문제). 정적 19개 통과.

## 2026-10-16 v449 리허설 R1·R4·R5 고침 (스택 끝에서 합성 리허설 → 찾은 것)

- 리허설: /mnt/user-data/outputs/리허설/rehearsal-r1.js(누수 하루 12단계)·rehearsal-r4r5.js(월말 8 + 팀 4) — 390px·합성·외부 쓰기 0, HJ_REHEARSAL_APP 로 대상 주소. v436 끝에서 24/24 통과하며 찾은 문제를 고쳤고, v449 에서 다시 24/24.
- 월말 마감 2단계 잔금 줄(mcData.due): 위 주석대로 진행/완료(단계≥2·준공·받은 돈 있음) 현장만 — 상담·실측 단계 견적에 '잔금 안내' 문자가 나갈 수 있었다. **'미수금 정리' 단계 자체는 그대로**(extras-settle·revenue-basis 가 지키는 기존 기능 — 2026-08-13 결정과 맞는지는 v434 결정 때 대표에게 묻는다).
- 👷 직원 모드(v444) 구멍: 현장 고객 카드의 이름·번호·주소 입력칸(.cust-card .cust-grid)·고객 문자/페이지/전자계약/일정 안내·연락처 수정·고객 빠른 입력·일정 탭 👷 인건비(#schLabor)를 숨기고, 돈·고객 창 함수(laborLedger·expenseLedger·pnl·monthCloseView·recvQuickView·payHistoryView·hjProofView·settleDocs·hjTaxPackView·hjInsightView·hjMarginBoardView·hjCrewSettleView·hjCustQuickView·hjSeasonView)는 직원 모드면 토스트만 띄우고 false — 더보기·음성·AI 길로도 안 열린다. 통화·길찾기는 그대로. 변이 staff-cust 가 STAFF_CUSTOMER_HIDDEN 에서 잡는다.
- 💰 마진 보드(v429): 수주 전(단계<2·준공 없음·받은 돈 없음 — hjMarginWon, 📈 분석의 '수주'와 같은 기준) 견적은 매출에서 빼고 요약에 '수주 전 견적 n곳은 뺐어요'(data-margin-pending).
- 👷 인건비 장부: 달 목록에서 세금 자동 일정·💰 수금 일정을 빼고(내년 세금 일정 때문에 1년 뒤 빈 달이 열렸다) 기본은 이번 달, 다른 해는 'YY년 M월'. 작업자별 합계는 v440 사람별 공수·일당(labor.by)이 있으면 그 값(사람별 정산표와 같은 값). 일당 합계 칸 390px 안(min-width:0).
- 💬 첫 답장(v436): 이 현장에 다가오는 일정이 있으면(hjFirstReplyBooked) 새 시간을 묻지 않고 '{오늘/내일 …} 방문으로 잡아 두었습니다' + 화면 data-fr-booked. 누수 문자 '접수 확인'·'출동 안내'를 보냈음 체크했으면 답장한 것(hjInquiryReplied) — 📈 분석 첫 답장 분(hjInsightReplyMin(notes,p))에도 그 시각.
- 누수 단계 체크: 누수 현장은 STAGE_CHECK_LEAK(📋 수리 전 체크: 물 잠금·전기 차단/아랫집·관리사무소 알림/보양/원인 사진, 📋 수리 마무리 체크: 재확인/복구·청소/추가공사/잔금 청구/보증 안내/완료 문자(💬 단추)/사진 정리) — 저장 키(start/done)는 같다(hjStageCheckDef). 인테리어는 그대로.
- 누수 문자(v424): 완료 문자는 일반 일정 완료 보고가 없고 끝난 현장이면 출동 일정 완료 보고를 수리 내용으로 쓴다. 🌙 오늘 마감 '탐지 결과 문자 안 보낸 현장'에서 완료(3단계)·완료 문자 보낸 현장은 뺀다.
- 그 밖: coworkCopy 토스트는 Cowork 명령(라벨 없음 또는 {cowork:true})만 'Cowork에 붙여넣으세요', 나머지는 '복사됨 — 붙여 넣어 쓰세요' · 📎 서류 만들기 견적 수에서 앱 견적의 가상 파일 빼기 + 카드 글자색 var(--ink)(button:hover 의 흰 글자) · 증빙 묶음 기간 시작은 누수 접수일/문의일(hjEvidenceStartOf), 간이영수증 n건 줄 · 사진 찍는 법 leakRepair 카드 + '누수 수리' 지시 guideKey(인터페이스 문서에도) · 지시 메모 '고객 고객' 한 번으로 · 계절 캠페인 기본은 지금 시기(이미 보냈어도) · 증빙 묶음·세무 자료에서 [← 월말 마감] · 폰에서 창이 열려 있으면 토스트는 위(:has).
- 안 고친 것(다음): 사진 넣을 때 '☁ 대기 사진 올리는 중' 토스트 두 번(v425, 서버 없어도) — offlinequeue 검사가 #189 전에는 버전 문자열 때문에 깨져 있어 그 뒤에.
- 핀3곳 hyeonjang-v449-rehearsal(v443-fix 위). 신규 tests/rehearsalfix-v449.e2e.js 6/6, 변이 staff-cust·기준선(REHEARSALFIX_API_PRESENT) 실패 확인. 관련 29개 통과(leakdetect-v420 은 브라우저 4개 동시일 때 한 번 시간 차로 실패 — 혼자 다시 10/10, v436 끝에서도 10/10), team2-v444 는 사진 찍는 법 카드 5장으로 고침. 정적 19개 통과.

## 2026-10-16 v436 💬 첫 답장 60초 — 채널별 템플릿 · 문의함 연결

- 자동 발송 없음 — hjFirstReplyView(pj) 초안을 [📋 복사](navigator.clipboard → 실패 시 coworkCopyFallback)하거나 [💬 문자 앱](hjSendSms, 고객 번호가 있을 때만). 채널·유형 고르기·초안 보기는 읽기 전용(검사가 저장본 비교).
- HJ_FIRST_REPLY: 채널 6(당근·네이버·인스타 DM·카카오 채널·문자·소개 — 기본값은 p.leadSrc 에서 HJ_FIRST_REPLY_SRC, 모르면 문자) × 유형 2(인테리어·누수, 기본은 현장 kind). 문구 = 인사(회사·대표·채널 인사) → 가능 시간 2개 → 필요한 정보(인테리어: 공사할 곳·평수 / 누수: 사진 2장 넓게·가까이 + 아랫집 연락 여부) → 마무리(회사 번호, 인스타는 'DM 으로 답 주세요'). 200자(공백 빼고) 안.
- 가능 시간 hjFirstReplySlots(now): 오늘 시각 있는 일정(💰·세금 자동 일정 빼고, 끝 시각 없으면 hours·없으면 2시간)의 앞뒤 30분을 이동 여유로 막고, 지금부터 1시간 뒤 정시~18시의 1시간 칸 2개. 모자라면 다음 작업일(hjShiftWorkDays) 9시부터. 이름은 '오늘/내일/M/D(요일) 오전·오후 N시'.
- 인스타 규칙 hjFirstReplyTelOk(ch) — 인스타 DM 이면 번호 줄을 빼고 혹시 남은 번호 모양도 지운다(v415). 사람이 고친 글에 번호가 들어가면 data-fr-tel 경고만(막지 않음, v415 수동 원고와 같은 태도). 변이 insta-tel 이 INSTA_NO_TEL 에서 잡는다.
- 기록 hjFirstReplyRecord: 그 현장의 가장 최근 문의 노트(HJ_INQ_NOTE_RE)에 '[첫 답장] M/D HH:MM 채널' 한 줄 + replyAt(ISO, 처음 한 번만 — 두 번째부터 '[다시 답장]'이고 replyAt 그대로). 문의 노트가 없는 현장(카카오 리드 등)은 '[첫 답장] …' 노트를 새로(replyAt) — v445 첫 답장 시간 계산(hjInsightReplyMin)은 문의 노트만 보므로 거기엔 안 들어간다. hjInquiryReplied = 그 현장 노트 중 replyAt 이 있나.
- 자리: 대시보드 #dashboardInquiryPending 안(v386 줄·다음 형제 div 구조 그대로) '💬 그중 답장 안 한 곳 n곳'(data-inq-noreply) + [💬 첫 답장](data-firstreply, 인라인 onclick) · 🌙 오늘 마감 영업 칸(#dcSales — 단추 목록 그대로) 밑 #dcFirstReply '오늘 들어와서 답장 안 한 문의'(inquiryAt 오늘) · 📞 새 문의 받기 다음 창 본문 #inqFirstReply(아래 단추 3개 그대로).
- 핀3곳 hyeonjang-v436-firstreply(v435 위). 신규 tests/firstreply-v436.e2e.js 4/4, 변이 insta-tel·기준선(FIRSTREPLY_API_PRESENT) 실패 확인. 관련 9개(inqpending-v386·dcsales-v391·instanotel-v415·inquiry-v383·insight-v445·estfollow-v395·darkfix-v399·leadsrc-v379·expenseocr-v435)·정적 19개 통과.

## 2026-10-16 v435 🧾 영수증 → 경비(기기 안 글자 읽기) · 월별 세무사 전달 자료

- 넣는 곳: 사진 탭 도구 #btnReceiptAdd(빈 사진 탭 #btnReceiptAddEmpty) · 💳 간편 장부 #expReceipt · 월말 마감 3단계 · 더보기 [🧾 영수증 스캔](cardReceiptScan('receipt') 가 hjReceiptAdd 로 감 — 옛 Gemini 영수증 길은 안 탄다, 명함 스캔은 그대로). 폰은 바로 카메라/갤러리, PC 는 끌어놓기 칸(#rcDrop)+고르기. 여러 장이면 한 장씩.
- 글자 읽기 hjReceiptOcrText = 기기 안 Tesseract(getWorker, kor+eng)만 — Vision·Gemini 키가 있어도 영수증 사진을 바깥으로 보내지 않는다(HEIC 는 heic2any 로 JPG 바꿔 읽음). [✍ 직접 입력]으로 기다리지 않고 넘어갈 수 있다. 풀이 hjReceiptParse(날짜 여러 형식·400일 안, 합계/결제금액 줄 우선·없으면 전화·사업자 줄 뺀 가장 큰 금액, 상호/가맹점 줄·없으면 첫 이름 줄, 카드/현금, 분류 HJ_EXP_CAT_DICT — 상호 먼저·글자는 가장 많이 걸린 분류). 실제 Tesseract(5.1, kor+eng)로 합성 영수증 3장을 읽혀 날짜·금액·상호·분류가 다 맞는 것을 확인했다(검사는 스텁).
- 확인 화면 hjReceiptConfirmView(큰 입력칸 52px): 날짜·금액·상호·결제·분류 7종(HJ_EXP_CAT7 자재/공구/유류/식대/주차·통행/외주/기타)·현장(공통=없음)·[이 현장 원가에 넣기](기본 켬)·메모. 같은 날짜·금액(상호가 둘 다 있으면 상호까지 — hjReceiptDups, 카드 월 합계 제외) 지출이 있으면 data-rc-dup 경고 + 단추 '⚠️ 그래도 저장'(변이 dup-off 가 RECEIPT_DUP_WARNS 에서 잡는다).
- 저장 hjReceiptSave = durableLocalMutation 한 번: 원본은 서류 길 그대로 IDB 'document_blob:<uuid>'(beforeCommit 에서 보관·확인), 파일 레코드 kind 'receipt'·documentMeta role 'receipt'(DOCUMENT_ROLES·KIND·documentRoleKind·documentMovable·서류 탭 목록에 receipt 추가)·이름 '영수증_YYYYMMDD_상호_금액원.ext'·text=읽은 글자, 지출 {src:'receipt', fileId:'k:'+fileKey, cat, category=HJ_EXP_CAT_LEDGER(공구→장비, 주차·통행→기타), ocr{raw≤800,guess}}. 새 최상위 키 없음.
- 원가 반영 = 지출을 그 현장에 단다(projStats 유효원가가 수기 0 이면 장부 합으로 읽음: 자재→material·외주→outsource·그 밖→기타 경비). 끄면 영수증 파일만 현장에 두고 지출 project 는 ''. 수기 p.cost 는 건드리지 않는다 — 수기 자재비가 있으면 화면에 '이중 계산 방지' 안내. v439 입고 원가 반영 창의 중복 경고는 영수증 지출(같은 날짜·금액)을 본다.
- 📤 세무사 전달 자료 hjTaxPackView(월 ‹ ›, 💳 장부 #expTaxPack · 세금 캘린더 #txPack · 월말 마감 3단계): xlsx 시트 3개 — 매출(그 달 수금·세금계산서/현금영수증 발행 상태·간이영수증 번호·이 달 준공 현장) / 지출(분류·장부 분류·상호·금액·결제·현장·영수증 파일 이름 또는 '없음'·출처) / 요약 + 영수증 사진(getFileOf, 없으면 썸네일, 그래도 없으면 00_읽어주세요.txt 에 빠진 이름) → '만물_세무자료_YYYY-MM.zip'(다운로드 또는 hjEvidenceDrive). **지시서의 ③ 미수 시트는 넣지 않았다**(2026-08-13 대표 결정·receivable-removed 검사) — 대신 요약 시트. 만든 뒤 hjTaxPackRecord: 노트 '[세무 자료] YYYY-MM 만듦'(taxPack{ym,at,exp,photos,via,again}) + 그 반기 부가세 일정(1~6월→tax_YYYY-07-25_vat1, 7~12월→tax_(Y+1)-01-25_vat2)의 taxPacks[ym] — 세금 캘린더 줄에 '✅ 세무 자료 n월 만듦'(hjTaxPackDoneHtml). 같은 달 두 번째는 '(다시 만듦)'.
- 장부 줄에 상호·[🧾](data-rc-view → hjReceiptPreview, 기기 원본 보기 · ← 장부). v427 증빙 묶음 03_영수증 이 이 영수증을 담는다.
- 핀3곳 hyeonjang-v435-expenseocr(v444 위). 신규 tests/expenseocr-v435.e2e.js 4/4(합성 영수증 PNG·글자 읽기/zip/xlsx 스텁), 변이 dup-off·기준선(EXPENSEOCR_API_PRESENT) 실패 확인. 관련 14개(document-select·document-upload·evidence-v427·extras-settle·mobile-friendly-ui·mobile-more-tools·mobile-photo-upload·photo-first-screen·revenue-basis·material-v439·ledger-cost-apply·amount-sign·margin-v429·team2-v444)·정적 19개 — document-select/document-upload 의 '다운로드 파일 이름' 한 칸은 main(3c7db67)에서도 똑같이 실패하는 이 컨테이너 환경 문제(통과 수 20·12 로 main 과 같음).

## 2026-10-16 v444 👷 팀 앱 연동 2 — 내일 일정 한 번에 지시 · 공종별 체크리스트 · 사진 찍는 법 · 직원 모드

- 서버 없이 되는 부분만(서버 API·직원 로그인·푸시는 팀 앱 서버 설계 뒤). 팀 앱 코드는 안 건드림 — work-order.json(v432 hjWoBuild/hjWoValidate) 그대로에 **선택 필드 guideKey 하나**(HJ_PHOTO_GUIDE 의 leakDetect/tile/wallpaper/finish, 없으면 통과·모르는 값이면 orders[i].guideKey 오류)를 더했고 지시서/팀앱_연동_인터페이스.md 에도 한 줄 적었다. v432 단건 보내기도 guideKey 를 싣는다.
- [📤 내일 일정 팀에 보내기](일정 탭 #schTeamTomorrow → hjWoTomorrowView(day)): 그날 현장 일정(💰 수금·세금 자동 일정 제외)마다 지시 1개, 시간순 번호 wo_YYYYMMDD_nnn(hjWoNextId 다음부터), **이미 보낸 일정은 같은 번호로 다시 보냄**(items kind 'sched' ref 로 찾음 — 팀 앱에 같은 지시가 두 번 생기지 않게, 화면 data-wo-day-resend). 체크리스트는 공종 틀 HJ_WO_CHECKLIST_BY(철거·타일·도배·설비·누수 탐지·누수 수리 — hjWoTradeOf 가 일정 제목·메모·현장 이름으로 고름), 제목·메모는 hjRetScrub(고객 이름→'고객', 번호·메일·동호수 지움) + 돈 이야기 줄 통째로 뺌(hjWoMemoSafe). 그래도 hjWoPrivacyIssues 에 걸리면 ⛔ 표시하고 저장·복사·공유 모두 막는다. 기록은 hjWoRecordMany — 현장마다 p.workOrders(v432 와 같은 꼴 + guideKey) + '[팀 지시]' 노트, durableLocalMutation 한 번(스냅샷 '팀 지시(하루치) 기록 전' 1개).
- 📷 사진 찍는 법 hjPhotoGuideView(사진 탭 도구 #btnPhotoGuide · 빈 사진 탭 #btnPhotoGuideEmpty): 공정 4종 카드(data-guide) + 공통 4줄(data-guide-tips) + [🖨 A4 한 장](hjDocShell → hjDocDeliverView). 읽기 전용.
- 👷 직원 모드(설정 기타 #hjStaffOpen → hjStaffView, PIN 4자리 — localStorage hj_role='staff', hj_staff_pin=SHA-256(기기 소금 hj_staff_salt|PIN)): **기기 화면 제한이지 보안 권한이 아니다**(도움말 data-staff-help 에 그대로). 화면 글자만 가린다 — 텍스트 노드의 '…원' → (금액 숨김), 전화번호 → (번호 숨김), 숫자와 단위가 다른 조각(150<small>만원</small>)도 가림, 입력칸·글상자 값은 안 건드림(가린 글자가 저장되면 안 됨), MutationObserver 로 새로 그린 화면·모달도. 통화 단추(tel: 링크)는 그대로. CSS(#hjStaffCss)로 견적·정산·회계 탭, 삭제·대량 변경·복원·돈 화면 단추(data 속성 목록 + .kpis/.ratewrap/.amt), 글자로 고른 삭제·정리·되돌리기 단추(hjStaffHideNode → data-staff-hide)를 숨긴다. render 감싸기로 막힌 탭은 대시보드로(토스트), openGdriveSetup 감싸기로 설정 대신 직원 모드 창. 위쪽 띠 #hjStaffBar(z 65 — 머리줄 위·모달 아래, 모바일 머리줄 top 44px)·[끄기]는 PIN 맞아야.
- 직원 모드에서 생긴 기록: workPunch 작업시간·saveReport 작업 보고에 by:'staff'(레코드 안 — 통째 직렬화), 사진은 ingestFile 감싸기(원래 promise 그대로 돌려줌 — async 로 감싸면 사진 추가 흐름 타이밍이 바뀐다)로 모아 2초 묶음마다 '[직원 사진] 현장 n장' 노트(by:'staff', 사진 참조 hjFileRef, 앱 목록에 남은 사진만). 파일 직렬화 칸은 안 늘렸다. 대표 첫 화면 '👷 직원이 남긴 기록 n건'(data-staff-records, 직원 모드에서는 안 보임) → [확인] hjStaffReviewView → [✅ 모두 확인함](노트 done · workLog.seenAt · report.seenAt).
- 핀3곳 hyeonjang-v444-team2(v448 위). 신규 tests/team2-v444.e2e.js 5/5(① 하루치 지시·개인정보 막힘·원자 저장·같은 번호 다시 보냄 ② 작업 보고 가져오기 v432 길 ③ 직원 모드 ④ 사진 찍는 법·guideKey ⑤ 계약), 변이 mask-off(금액 가림 끔)는 STAFF_MONEY_MASKED·기준선은 TEAM2_API_PRESENT 에서 실패 확인. 관련 12개(teampacket-v432·photo-first-screen·mobile-photo-upload·settings-tabs·settings-safety·key-persist·dash-cards·dash-reports·reportfill-v408·mobile-more-tools·handoff-v374·mobilealert-v443)·정적 19개 통과. teampacket-v432 는 사진 결과창이 늦게 뜨는 경합(v448 판에서도 3번 중 1번 실패)이 있어 결과창(#photoIntakeResult)·__photoIntakeBusy 를 기다린 뒤 닫도록 검사만 고쳤다.

## 2026-10-16 v448 🌦 계절 캠페인 — 장마 전 방수 점검 · 겨울 동파 · 환절기 결로 · 명절·새학기 전 도배 (대상 추출 + 원고)

- 자동 발송 없음 — 명단(번호 줄바꿈)·문자 원고·인스타/당근 글을 복사해 대표가 문자 앱에서 보낸다. 기록은 연락처 안 c.mkt{consent,optOutAt,lastSentAt,sent[{c,at}]≤12}와 기존 state.adPosts(ch:'sms-season', campaign, count) 뿐 — 새 최상위 키 없음. 추출·원고는 읽기 전용(검사가 저장본 비교).
- 광고 문자 규칙 HJ_AD_SMS_RULE(화면에 그대로): (광고) 머리 · 끝 "수신거부: 이 번호로 '거부' 회신" · 밤 9시~아침 8시 경고(hjSeasonNight — 복사할 때도 토스트) · 받는 사람은 ① 동의(c.mkt.consent) ② 거래 중 또는 거래 끝난 지 183일 안(hjSeasonRecentDeal — 그 번호의 모든 현장의 준공일·입금일, 진행 중이면 거래 중; 변이 six-month 가 SEASON_SIX_MONTH_RULE 에서 잡는다). 그 밖은 '동의 필요'로 회색·선택 불가, 수신거부 영구 제외, 90일 안 발송 제외, 한 번호 한 줄, 번호 없는 현장은 개수만.
- 캠페인 4종 HJ_SEASON_CAMPAIGNS(시기 창·규칙·문자·SNS 문구) + 규칙 HJ_SEASON_RULES(leak13 누수 1~3년 전 · waterproof 방수/욕실/베란다/외벽 준공 · leakcomplex v445 반복 누수 단지의 관리사무소(state.aptOffices 번호) · outdoorpipe 보일러·동파·계량기·외부/베란다 수전 · leakpipe 누수 배관 원인 · condense 도배·단열·환풍기·결로·곰팡이(노트 포함) · old2y 준공 2년+ 인테리어 · partial 부분·실리콘·보수). 판정 텍스트는 현장 이름·공정·앱 견적 품목. 이름은 성+○○ 님, 관리사무소는 '단지 관리사무소'.
- 화면 hjSeasonView(📣 광고 탭 [🌦 계절 캠페인] data-season · 첫 화면 시기 줄 hjSeasonDueHtml data-season-open — 시기 창 안이고 60일 안 발송 없을 때): 규칙 안내·밤 경고·캠페인 고르기·명단(체크, 기본은 보낼 수 있는 사람 전부)·건당 단가(localStorage hj_sms_unit_cost)·예상 비용·원고(글자 수, 70자 넘으면 장문)·복사 3종·[✅ 보냈음](확인 → lastSentAt·sent·adPosts 1건)·행마다 [🚫 거부]. 원고 복사는 hjSeasonIssue 통과해야 — 과장 표현(HJ_AD_BANNED)·(광고)/수신거부 지움·SNS 전화번호면 막는다.
- 내 캠페인: [✏ 이 틀로 내 캠페인] → 이 기기 localStorage hj_season_custom(제목·기간·규칙·문구만, 과장 표현·개인정보 검사). 연락처 카드 [📣](data-conmkt → hjMktView): 동의 받음(오늘 — 수신거부 지움)·수신거부 처리, 카드에 상태 줄. 연락처가 없던 현장 고객·관리사무소는 보냈음/거부/동의 때 최소 연락처(이름·번호·꼬리표)를 만든다.
- 동의 문의 한 줄(기본 꺼짐): 간이영수증 입력 #prcMktAsk → 문서 끝 □ 줄(HJ_MKT_ASK_LINE), 문자 센터 '준공 인사' #mcMktAsk → 본문 끝 질문(HJ_MKT_ASK_SMS) 넣고 빼기만. 고객이 동의하면 대표가 연락처 📣 에서 기록.
- 성과 hjSeasonPerf(읽기): 보낸 날(adPosts) 뒤 30일 안에 그 캠페인을 받은 번호(c.mkt.sent)의 문의·수주 → v445 분석 화면 '🌦 계절 캠페인 성과' 표(엑셀 시트는 3개 그대로).
- 핀3곳 hyeonjang-v448-season(v437 위). 신규 tests/season-v448.e2e.js 4/4(합성 30명·관리사무소 1, 캠페인별 기대 명단은 검사 쪽 손 계산), 변이 six-month·기준선 실패 확인, 관련 14개(instanotel-v415/leadsrc-v379/pay-receipt/insight-v445/contactimport-v397/contactpick-v393/dash-cards/marketing-draft/marketing-safety/inqpending-v386/doccenter-v433/publicweb-v446/proposal-v437/mobile-more-tools)·정적 통과. instanotel-v415 의 CHANNEL_TOUCH_HEIGHT_44 는 모달 열림 애니메이션 중 boundingBox 를 재서 가끔 실패한다(v437 판에서도 3번 중 1번) — 이번 변경과 무관.

## 2026-10-16 v437 📊 견적 비교표 · 견적 비교 제안서 · 고객 폰으로 보내기

- 안 이름 q.tier('basic'|'standard'|'premium', 없으면 칸 없음) — 견적 편집기 [안 (비교표)] 칸(#qmTier), 견적 목록 카드에 '기본안' 배지(data-qtier). 새 최상위 키 없음.
- hjQuoteCompare(quotes): 품목 이름(공백 정리) 합집합 × 안 열, 칸 = 수량×단가(공급가, quoteCalc 계약)·같은 이름 합산·규격 표시, 차이(값 다름 또는 한쪽만) data-qc-diff(변이 no-diff 가 QC_DIFF_MARKED 에서 잡는다). 합계는 공급가·부가세 10%·부가세 포함 + '견적서 표기'(원래 포함/별도) — 표기가 섞이면 data-qc-mixed 안내.
- hjQuoteCompareView(현장[,ids]): 폰(<560px)은 안마다 카드 세로(data-qc-card), 넓으면 표(가로 스크롤 상자). 2~3개 고르기(3개 넘으면 거절), 기본 선택은 안 이름 붙은 견적 먼저. 진입: 📎 서류 만들기의 '견적 비교표 · 제안서'(예정 줄 todo:compare → 실제 compare — doccenter-v433 예정 줄 단언 ≥4→≥3·클릭 대상 todo:prep 으로 고침) · 견적서 탭 목록 [📊 비교표](#qmCompare, 활성 현장 또는 견적 2개+ 현장 고르기).
- [✅ 이 안으로 확정](hjQuoteTierConfirm): 비교한 안 중 고르지 않은 앱 견적의 가상 견적 파일(quote_<id>)에 exSum — 매출 Σ 에서만 빠지고(견적·정산 Σ 로 되돌림) 견적은 그대로 + 노트 '[견적 안 확정]'. 안 여러 개가 현장 매출에 다 더해져 마진·대시보드가 부풀던 문제를 막는다. 견적 저장 토스트에 '이 현장 견적 n개가 매출에 모두 더해집니다' 안내(hjQuoteTierNote).
- 제안서(hjProposalModel/Html → 기존 hjDocDeliverView): 제목·받는 분·현장 → 고객 요청(문의 노트 본문, hjRetScrub 로 이름·번호·메일·동호수 지움) → 비교표 → 사례 사진 4장(hjProposalCasePhotos: 다른 현장 사례 묶음 중 hjCaseBlock 통과 — 동의·개인정보·과장 표현 — 같은 공종(hjInsightTrade) 먼저·최근 순, 현장마다 전·후 1장씩, 공정 이름에 개인정보·과장 있으면 그 사진 제외, 설명은 동+공정만; 변이 case-filter 가 PROPOSAL_CASE_FILTER 에서 잡는다) → 공사 기간(contractPeriodProposal)·하자 보수(기본 보증 목록)·결제(HJ_PAY_RATIO) → 연락처. [이름 가리기]면 '고객님'·동 단위 제목·현장.
- 발행 기록 p.proposals[{id,at,quoteIds,pdfName,via}] + 노트 '[제안서] 견적 비교 n안 · 파일명' — 실제로 가져간 때(PDF·워드·HTML·이미지) 만들기 한 번에 한 줄(durableLocalMutation, 같은 id 는 dup). 검사 씨앗 사진은 _driveId 를 줘야 원자 저장 뒤에도 썸네일이 남는다(실제 사진은 핸들·드라이브 id 가 있다).
- 고객 폰: 서버 저장 없이 되는 범위 — 보증서와 같은 파일 공유(🔗 공유 · HTML 파일 = hjWarrantyShareHtml, Web Share 파일 → 카톡·문자 첨부)와 💬 문자 초안(HJ_PROPOSAL_SMS, msgCenterCompose 'doc433' — 자동 발송 없음). 열람 링크·읽음 확인은 서버가 필요해 다음 단계(지시서대로). v413 욕실 3안은 main 에 없어 연결하지 않았다.
- 핀3곳 hyeonjang-v437-proposal(v445 위). 신규 tests/proposal-v437.e2e.js 4/4, 변이 no-diff·case-filter·기준선 실패 확인, 관련 13개(quotewon-v390/caseweb-v385/warranty-link/doccenter-v433/quote-edit-safety/quote-flow/quote-vat/estimate-dedupe/consultquote-v384/stalequote-v392/leakquote-v421/mobile-more-tools)·정적 통과.

## 2026-10-16 v445 📈 분석 — 채널별 문의→수주 전환 · 공종×동 마진·수요 · 누수 반복 단지

- 진입: 💼 회계 탭 툴바 [📈 분석](data-insight 위임) · 📣 광고 탭 📞 문의 경로 상자 [📈 채널별 전환]. hjInsightView/hjInsightData — 읽기 전용(기간·공종 선택은 메모리 __hjInsight, 저장 자료 그대로 — 검사가 저장본 비교).
- 문의 1건 = 현장 1곳. 문의 날짜 hjInsightInqDate: p.inquiryAt → [문의 접수] 노트 → [홈페이지 상담 리드] 노트 날짜 → 가장 이른 활동(일정·앱 견적·견적 파일·입금·준공). 날짜 없는 현장은 기간 밖(개수만 표시). 보관 현장도 센다(지난 실적).
- 채널 hjInsightChannel: p.leadSrc → p.kakaoLead → '[문의 접수] 날짜 · 경로' 노트 글(HJ_LEAD_SRC 라벨) → 홈페이지 리드 → 모름. '기타'(직접 고른 etc)와 '모름'은 한 줄 '기타·모름', 그 비율 줄(hjInsightUnknownHtml, data-insight-unknown)은 늘 보인다 — 20% 이상이면 주황 + 문의 경로 채우기 안내(변이 hide-unknown 이 INSIGHT_UNKNOWN_SHOWN 에서 잡는다).
- 단계는 누적: 상담(일정 — 💰·세금 자동·AS 방문 제외 — 또는 실측 이상·견적·수주) ⊇ 견적(앱 견적·견적 파일·수주) ⊇ 수주(시공 이상·준공·입금). 매출 = 수주 현장의 v429 hjProjectMargin 공급가, 건당 매출은 매출 있는 수주만. 첫 답장 중앙값 = 문의 노트의 replyAt(v436 이 남길 칸) − 노트 시각(at, 없으면 ko-KR 날짜 글 hjKoDateTime), 기록 없으면 '—'.
- 공종 hjInsightTrade: 누수 현장은 탐지 원인 묶음(누수·배관/방수/외벽/기타), 인테리어는 현장 이름·공정·앱 견적 품목 낱말(HJ_INSIGHT_TRADES 순서 첫 일치, 없으면 '인테리어 기타'). 동 hjDongOf(HJ_DONG_RE): 주소 → 현장 이름의 '한글1~5자(+숫자1)동' 낱말, 숫자 동(101동)·단지 낱말·출동/이동 같은 일반 낱말(HJ_DONG_STOP) 제외. 공종×동 표: 문의·수주·수주율·평균 공사비·평균 마진율(원가 있는 수주만, Σ마진/Σ매출)·재문의율(경로 '다시 맡긴 고객' 또는 같은 고객 번호의 더 이른 문의). 규칙 요약: 마진율 상위 3 / 그 나머지 하위 3 / 문의 2+ 이고 수주율이 전체보다 낮은 동 3.
- 누수 반복 hjInsightLeak(전체 기간): 단지명은 hjAptUnitOf 결과 중 단지 낱말(HJ_APT_COMPLEX_RE)이 든 한 낱말만(현장 이름 앞의 사람 이름이 나오지 않게), 없으면 동 단위. 2건 이상만, 원인 4묶음·같은 세대 재발 수·마지막(접수일)·[🗺](네이버 지도 검색 링크 열기만)·원인 2번 이상이면 "관리사무소에 협력 제안" → 기존 📇 사업자·명함 보내기('관리사무소 업체 등록' 문구).
- 내보내기: 엑셀 시트 3(채널 전환·공종·동·누수 반복 단지, 기존 ensureXLSX) · 이미지(hjDocShell 문서 → 기존 hjDocHtmlToPng). 화면·엑셀·이미지 모두 고객 이름·전화·호수·현장 이름 없음(검사가 세 군데를 다 훑는다). 표는 가로 스크롤 상자 안에서만 넘친다.
- 핀3곳 hyeonjang-v445-insight(v446 위 — 번호는 지시서 번호, 배포 순서는 패치 순서). 신규 tests/insight-v445.e2e.js 4/4(합성 40곳: 채널 5·공종 2·동 6·반복 단지 2, 기대값은 검사 쪽 계산), 변이 hide-unknown·기준선 실패 확인, 관련 10개(margin-v429/inqpending-v386/leakdetect-v420/leadsrc-v379/leakwarranty-v423/ledger-cost-apply/ledger-roundtrip/margin/mobile-more-tools/publicweb-v446)·정적 통과.

## 2026-10-16 v446 공개 웹 — 리뷰 QR(앱 안 인코더) · ⭐ 리뷰 QR 카드 · 보고서·영수증 끝 QR · 사례 ZIP case.json

- QR 인코더(hjQrMatrix/hjQrDraw/hjQrPngDataUrl/hjQrSvg): 외부 라이브러리 없음, 바이트 모드(UTF-8)·오류정정 M·버전 1~10(213바이트까지, 넘으면 null). 공개 참조 구현(Nayuki QR Code generator)과 표·배치·벌점(N1~N4)이 같아 같은 그림이 나온다 — 2026-10-16 버전 1~10×마스크 8×한글 275가지를 한 칸씩 대조, zxing 으로 전부 읽힘(OpenCV 고전 검출기는 일부 마스크에서 위치를 못 찾지만 Aruco 검출기·zxing 은 다 읽는다 — 인코딩 문제 아님). 문서에는 PNG(<img data-qr>, 칸 8px) — 워드(.doc)가 SVG 를 못 그려서다.
- 리뷰 링크: 설정 ⭐ 기타의 기존 __reviewUrl(이 기기 IndexedDB review_url)만 쓴다. hjReviewLink 는 http(s) 로 시작하는 것만(앞이 빠진 'naver.me/…' 는 폰 카메라가 글자로만 읽는다). 비었거나 아니거나 너무 길면 카드 대신 "설정에서 리뷰 링크를 넣으세요" + [⚙️ 설정 열기](hjOpenSettingsTab('etc','rvUrl') — openModal 의 setTimeout 포커스 뒤에 칸으로).
- ⭐ 리뷰 QR 카드(hjReviewQrCardView/hjReviewQrCardHtml): A6(105×148mm) 두 장이 한 쪽(@page 210×148mm, 가운데 점선), 회사명·"시공 만족하셨다면 리뷰 한 줄 부탁드립니다"·QR·대표 번호. 기존 hjDocDeliverView(PDF·워드·HTML·이미지). 진입: 설정 리뷰 링크 옆 [⭐ 리뷰 QR 카드](칸에 적고 저장 안 했으면 먼저 저장), 📎 서류 만들기 AS·보증 그룹 reviewqr. 저장 자료 변화 없음.
- 끝 QR 토글(hjQrToggleHtml/Read, localStorage hj_qr_on {report,rcpt}, 기본 켬, 링크 없으면 칸 자체가 없다): 완료보고서(aptReportView #rpQr → buildAptReportPDF 마지막 장 확인란 아래 왼쪽 330px, window.__rptQr 에 자리 기록 — 검사가 그 JPEG 을 다시 읽는다)·간이영수증(payRcptDialog #prcQr → payRcptHTML o.qr, 맨 끝 상자 data-review-qr). 보고서는 관리사무소에도 가니 대표가 끄면 그 기기에서 계속 꺼진다.
- 사례 ZIP: 재료 글 줄 이름을 manmool scripts/new-case-post.mjs parseMaterial 정규식 그대로(HJ_CASE_SITE_LABEL '2. 증상'·'3. 탐지 방법'·'4. 원인+전유/공용')로 — 예전 화면 이름 줄 3개를 그쪽이 못 읽어 초안이 '필수 항목 누락'으로 멈췄다(case-pack.e2e 의 옛 단언도 고침). ZIP 에 case.json(format 'manmool-case/1': title·area(동 단위, 장소 낱말 → 없으면 고객 주소의 동·읍·면)·kind 누수|인테리어·tags·summary 6·photos[{file,phase before|mid|after,caption}]·date(준공일)·consent·app). 사진 설명은 공정 이름 — 동·호수·과장 표현이 섞이거나 분류명뿐이면 '시공 전·작업 중·완료'(재료 글 사진 줄도 같은 hjCaseCaption). 긴 변은 기존 1800 그대로(사이트 assets/cases 규격 — 지시서의 1600 대신).
- 과장 표현 HJ_AD_BANNED(최저가·무조건·100%·평생 보증·업계 1위·지어낸 만족 후기 — manmool 사례 검사 정규식과 같은 축): 6항목에 있으면 ZIP·재료 복사를 막고(hjCaseBlock) 칸 아래 경고.
- 홈페이지 쪽은 별도 패치(manmool 저장소): scripts/import-case-zip.mjs + Import-CaseZip.ps1 — ZIP 을 풀어 case.json 을 검사(동의·개인정보·과장·JPEG/EXIF)하고 .private/case-drafts 에 비공개 초안+사진을 만든다. 게시(site.json·posts·assets/cases)는 지금처럼 사람이 확인한 뒤. 지시서 F1 의 cases/ 갤러리·F2 랜딩 통합은 사이트에 이미 사례 체계(blog·case-finder·leak.html·검사 다수)가 있어 겹치므로 미룸.
- 핀3곳 hyeonjang-v446-publicweb(v443 위). 신규 tests/publicweb-v446.e2e.js 5/5(참조 구현 지문 6·검사 쪽 디코더 왕복 — 형식 BCH·RS 신드롬·바이트 모드), 변이 qr-format·case-labels·기준선 실패 확인, 관련 16개(case-pack/marketing-safety/photo-refs/mobile-more-tools/pay-receipt/reportfill-v408/doccenter-v433/contract-terms/settings-tabs/warranty-review/mobile-modal-tap/key-persist/settings-safety/evidence-v427/aptdocs-v441/retention-v447)·정적 통과. offlinequeue-v425 e2e·cache unit 은 main 에 캐시 이름 'hyeonjang-v425-offlinequeue' 가 박혀 있어 핀을 올린 모든 판에서 실패한다 — PR #189(v428)이 현재 빌드를 읽게 고쳤고, 그 판으로 이 브랜치에서 13/13·8/8 통과. **#189 를 먼저 병합할 것.**

## 2026-10-16 v443 모바일 — 일정·출동 N분 전 알림 · 폰 캘린더 알람 · 음성 메모

- 알림 ①(앱이 떠 있을 때): hjAlertDue(now) — 오늘 시각 있는 일정 중 N분(hj_alert_cfg min 10/30/60, 기본 30) 안, 출동만 옵션(s.urgent). 1분 타이머(hjAlertRun)가 hjAlertTick → 상단 빨간 띠(#hjAlertBar, [열기]로 그 현장) + 진동 + 권한 허용 시 알림(서비스워커 showNotification → 안 되면 new Notification). 한 번 울린 일정은 이 기기 localStorage hj_alerted('id|날짜 시각', 최근 200개)로 다시 안 울린다 — 지시서의 s.alerted(일정 레코드) 대신 기기 기록으로 바꿨다(알림은 기기마다 따로, 저장 자료·클라우드 저장을 매번 건드리지 않게; 변이 alert-dup 이 ALERT_ONCE 에서 잡는다). 시각을 바꾸면 다시 울린다. 자동화 브라우저(navigator.webdriver)에서는 1분 타이머를 켜지 않는다 — 검사는 hjAlertTick(시각)을 직접 부른다.
- 알림 ②(확실한 알림): buildICS(items,{alarmMin}) 에 VALARM(TRIGGER:-PTNM, 시각 있는 일정만)·LOCATION(s.location). 옵션 없이 부르는 기존 내보내기는 그대로(알람 없음). hjAlertIcsItems(날짜): 제목 "[현장] 일정 — 주소", 설명 "준비물: …"(hjPrepFor) + 메모에서 고객 이름·전화 지움. 첫 화면 [📅 오늘 일정 n건 폰 캘린더에 넣기](data-ics-today 위임), 일정 카드 개별 .ics(exportScheduleICS)도 알람·같은 제목.
- 설정: ⚙️ 설정 › ⭐ 기타 [🔔 일정·출동 알림] — 켜기, 분, 소리·진동, 출동만, 권한 버튼(누를 때만 Notification.requestPermission), 첫 사용 도움말 1장("앱이 꺼져 있으면 폰 캘린더 알림이 확실합니다", hj_alert_help_seen).
- 음성: hjMicAttach(root, 칸) — 일일 작업 보고(#rDone)·내 업무 완료 보고(#mwDoneText)·누수 탐지 메모(#hjLeakNote) 옆 [🎤 누르고 말하기](pointerdown~up 동안 SpeechRecognition ko-KR, 글은 칸에만 — 저장은 원래 저장 버튼). 미지원이면 [🎙 녹음] → MediaRecorder 최대 60초·2MB → 기존 파일(기타, '음성_YYYYMMDD_HHMM.webm', 그 현장)로 넣고 칸에 [음성 MM/DD HH:MM]. 지시서의 kind 'voice' 대신 기타(서류 목록에 보이게). 탐지 메모 [🧩 말한 내용으로 칸 채우기]: hjVoiceFields 가 "방법/원인/위치" 다음 칸 이름까지를 값으로 나눠 방법 버튼·원인·위치를 제안(압력은 급수/온수/난방 말한 것만, 안 하면 급수).
- sw.js SHELL_PATHS 그대로(테스트가 main 과 비교). 핀3곳 hyeonjang-v443-mobilealert(v441 위). 신규 tests/mobilealert-v443.e2e.js 5/5, 변이·기준선 실패 확인, 관련 12개(ics-save/leakdetect-v420/crew-v357/dash-cards/reportfill-v408/leakintake-v419/my-work/mobile-operations/dayclose-v359/handoff-v374/delay-v347/asclose-v366)·sw-cache·정적 21개 통과. 실기기(갤럭시) 알림 1건·받아쓰기 1건 손검사는 아직 — 대표님 폰 또는 에뮬레이터 확인 필요.

## 2026-10-16 v441 아파트 서류 4종 (공사 신청서 · 입주민 안내문 · 현관 게시문 · 이웃 동의서)

- hjAptUnitOf: 단지·동·호수는 현장 이름(aptNameParse) → 고객 주소의 "○동 ○호"(단지는 그 앞 낱말 중 아파트·파크·자이 … 가 든 것) 순, 못 찾으면 빈칸. 관리사무소는 state.aptOffices(aptComplexKey 같음), 공사 기간은 그 현장 일정(hjSchSpan 여러 날 포함) 처음~끝, 소음 작업일은 일정 제목·메모의 철거·타공·코어·할석 …, 공종은 최근 견적 품목 위 5개. 화면(hjAptDocsView)에서 모두 고칠 수 있다. 작업 시간 기본 09:00~18:00, 소음 작업 10:00~17:00.
- 4종 HTML(hjAptApplyHtml/NoticeHtml/PostHtml/ConsentHtml, hjDocShell)은 고객 이름·전화를 싣지 않고 연락처는 회사 번호. 동의서는 세대·서명·날짜 6칸 모두 빈칸(이름 자필), 게시문은 1쪽에 2개. 발행 기록은 v433 자리 p.docs(type aptapply/aptnotice/aptpost/aptconsent, AA/AN/AP/AC-날짜-순번) — 문서 하나는 실제로 가져갈 때, [📦 4종 ZIP]은 ZIP을 만든 뒤 4건을 원자 저장(durableLocalMutation) + 노트 "[아파트 서류] MM/DD 4종 발행". 같은 날 같은 종류는 두 번 남기지 않는다. ZIP 에는 보관한 관리사무소 양식도 들어간다.
- 관리사무소 자체 양식은 [📎 관리사무소 양식 넣기] → 기존 파일(기타, 그 현장)로 넣고 현장 안 p.aptForm{fileRef,name,at} 로만 가리킨다(p.docs 에 섞지 않음, 자동 채움 없음). [💬 관리사무소 문자]는 등록된 관리사무소 번호로 초안만.
- 첫 화면 "오늘 현장 업무"에 아파트 현장(동·호수 앎) 시공 시작 오늘~3일 뒤 + 신청서 미발행이면 "🏢 관리사무소 서류 4종 만들기 — 현장 (시공 D-n)"(data-aptdocs-open 위임). 🏢 아파트 관리 단지 카드 현장 줄에 [📄 서류 4종]. 📎 서류 만들기의 예정 줄(todo:apt)을 실제 항목 aptdocs 로 바꿨다(doccenter-v433 예정 줄 단언 5→4).
- 데모(loadDemo)에 '은행동 한빛아파트 101동 702호'(시공 D-2·D-3 일정) 추가 — settings-safety 의 데모 현장 수 단언 3→4.
- 핀3곳 hyeonjang-v441-aptdocs(v438 위). 신규 tests/aptdocs-v441.e2e.js 3/3, 변이 no-unit·기준선 실패 확인, 관련 10개(doccenter-v433/apartment-manage/apartment-units/action-search/amount-sign/mobile-tap-table/settings-safety/trip-expense-overlap/evidence-v427/insurance-v442)·정적 21개 통과. apartment-projects 는 이 컨테이너에서만 실패하는 환경 문제(PC·CI 확인).

## 2026-10-16 v438 보증 만료 전 안부 · AS 무상/유상 판정 도움

- 보증 만료 안부(hjWarrantyCareRows): 현장 보증 항목(hjWarranty items — 기본 방수 3년·설비 2년·마감·전기 1년, 사용자 보증은 저장된 expiresAt)마다 오늘 이후 가장 이른 만료가 60일 안이면 대상, 30일 안이면 30 단계. 첫 화면 "오늘 현장 업무"(dashboardTodoHTML)에 "🛡 보증 만료 앞둔 현장 n곳"(data-wcare, [안부 문자] data-wcare-open 클릭 위임). 문자는 초안만(msgCenterCompose kind warrantycare) — "준공 후 N년이 되어 갑니다 … 보증이 MM/DD까지예요 … 점검 방문 가능 시간 ① ② "(이틀 뒤부터 평일 둘, 오전 10시·오후 2시). [✅ 보냈음] → 현장 노트 [보증 안부] + 현장 안 p.warrantyCare{at,item,stage}, 30일 숨김(29일째 숨김·30일째 다시).
- AS 판정 도움(hjAsJudge·hjAsJudgeView, 🔧 AS 관리 기록 펼침의 [⚖ 무상·유상 판정 도움]): 5질문(보증 기간·같은 부위·과실/외부 요인·소모품·시공 범위, 예/아니요/모름) → 과실·외부 요인 → 유상, 범위 밖 → 유상, 기간 지남 → 유상, 소모품 → 현장 확인, 다른 부위 → 현장 확인, 모름 남음 → 현장 확인, 모두 맞으면 무상. 보증 기간 답은 AS 기록의 공종(hjAsWarrantyVerdict)에서 먼저 채운다. 최종 판정은 사람이 바꿀 수 있고(suggested 와 함께 저장), 저장은 AS 레코드 안 a.verdict{result,reasons,answers,suggested,at} + 노트 [AS 판정]. 고객 안내 문자 초안은 금액 없음, 기존 [💬 고객 안내 문자](hjAsCustomerMsg)도 판정이 있으면 판정 문구를 쓴다. 변이 ignore-misuse 가 AS_MISUSE_PAID 에서 잡는다.
- 핀3곳 hyeonjang-v438-warrantycare(v447 위). 신규 tests/warrantycare-v438.e2e.js 3/3, 변이·기준선 실패 확인, 관련 10개(as-record/asclose-v366/asview-v367/asvisit-v365/inqpending-v386/stalequote-v392/warranty-v313/leakwarranty-v423/dates-warranty-office/warranty-review)·정적 21개 통과.

## 2026-10-16 v447 데이터 안전 (개인정보 보존 3년·정리 · 삭제 요청 · 백업 점검·복원 리허설 · 변경 기록)

- HJ_RETENTION{years 3(대표 결정), inquiryYears 1, ledgerYears 5, backupWarnDays 3, backupAlertDays 7, auditDays 90}. 기준일 = 마지막 활동일(준공 doneAt·수금 payLog.d·AS asLog date/visitAt/doneAt·노트 date — ko-KR 날짜 문자열도 hjRetYmd 가 읽는다). 정확히 3년 전 날도 대상(±1일 테스트). 기준일 없는 현장은 목록에 넣지 않고 개수만.
- 예외(정리 안 함): 보증 남음(hjWarranty end ≥ 오늘 — 기본 보증이 36개월이라 준공 기준이면 사실상 3년 하루 뒤부터 대상), 대금 정리 전(projStats.due>0 — 숫자는 보여 주지 않는다, 2026-08-13 미수 표시 없앰 결정과 receivable-removed.check 를 지킨다; 변이 ignore-due 가 RET_EXCEPTION_DUE 에서 잡는다), 진행 중 AS, 분쟁 메모. 연락처는 tag 고객 + 같은 번호 현장에 거래(stage≥2·수금·견적)가 없을 때만 1년 규칙, 관리사무소·팀원·거래처는 제외.
- 정리(hjRetApply)는 자동 실행 없음 — 🔒 목록에서 고르고 "정리" 를 직접 쳐야 하고, 바꾸기 전에 hjSnapshot('개인정보 정리 전',강제)을 찍고 못 찍으면 아무것도 안 바꾼다(변이 skip-snapshot 이 RET_SNAPSHOT_FIRST 에서 잡는다). 지우는 것: 고객 이름→'고객'·전화·메일·카카오, 주소는 행정동까지(hjRetAddrDong), 하자보증 서명·보관본 html·피해 확인서 서명/링크 이름, 그 현장 노트·일정·견적 제목/메모/주소·AS 글·파일(가상 견적서 이름·OCR 글자·est.customer·명함 인식)의 이름·번호·동호수, 같은 번호 연락처, 현장 이름에 든 고객 이름(hjRenameProjectRefs 로 모든 참조 함께). 남기는 것: 견적 금액·품목, 수금·지출, 발행 문서 기록, 파일. 기록 p.anon{at,by,reason retention|request}·c.anon.
- 삭제 요청(현장 상세 [🔒 개인정보], data-retreq 위임): 그 현장만 같은 익명화(reason request) + 고객 안내 문자 초안(세법 5년 보관 설명, 금액 없음, hjSendSms 초안만). 현장 통째 삭제는 기존 deleteProject(안전판 이미 있음)에 변경 기록만 더했다.
- 백업 점검: backupMarkDone 을 드라이브 백업 성공에도 붙였다(이전엔 파일 내보내기만). 첫 화면 hjSafetyDashHtml — 3~6일 노랑 한 줄(data-backup-nudge), 7일+ 는 기존 백업 카드를 빨강으로(data-backup-card=alert), 보존 정리 대상 월 1회 알림(hj_ret_seen 달 기준), 복원 리허설 30일 알림. 복원 리허설(hjRestoreRehearsal)은 최근 안전판을 읽어 레코드 수·최상위 키를 지금과 비교만 한다(복원 안 함).
- 변경 기록: IndexedDB 'hyeonjang-audit'(직렬화 자료 밖) {at,kind,target,count,by,device} — 대상은 종류 이름만(' — ' 뒤 현장 이름은 잘라냄, 번호·메일 제거). 강제 안전판(hjSnapshot force=true — durableLocalMutation 포함)·현장 삭제·정리·안전판/드라이브 복원·거래처 명단 가져오기·리허설을 남긴다. 직원 모드(v444)·설정 변경 훅은 아직 없음. 🧾 변경 기록 화면: 종류·날짜 필터, 200건, CSV(BOM), 열 때 90일 지난 것 정리.
- 진입: ⚙️ 설정 › ⭐ 기타 [🔒 데이터 안전] → 백업 상태·리허설·보존 정리·변경 기록. 더보기 126 유지. 핀3곳 hyeonjang-v447-retention(v442 위). 신규 tests/retention-v447.e2e.js 4/4, 변이 2종·기준선 실패 확인, 관련 12개(snapshot-guard/snapshot-policy/snapshot-restore-guard/snapshot-revert/delete-guard/restore-safety/settings-tabs/settings-safety/key-persist/project-rename/storage-durability/dash-reports)·정적 21개 통과. 운영 자료로 실행하지 않았다(합성 자료만).

## 2026-10-16 v442 누수 보험 청구 도우미 (피해 확인서 · 보험 서류 체크리스트 · 제출 이력)

- 데이터는 현장 레코드 안 p.leak.claim 한 덩어리(insurer·claimNo·dueAt·checklist{key:{done,at,skip,fileRef,fileName}}·extra[]·submitted[{at,via,keys,memo}]·memo·closedAt·tplSeen·damage{…}). 고객 쪽 서류(청구서·등본·신분증·통장 …)는 체크만 — [첨부]는 우리가 만든 6가지에만 있고, 보험증권 번호·주민번호·계좌 칸은 없다. 메모·접수번호·보완 메모·추가 서류 이름에 주민번호 꼴(6자리-7자리)이 들어오면 저장하지 않는다.
- HJ_INS_CHECKLIST 12항목(저희 6: 소견서→v422 보고서, 견적→v421, 영수증→v433 간이영수증, 사진→v427 증빙 묶음 보험용, 경위서→v433, 피해 확인서→F1 / 고객 6)은 2026-10 인터넷 자료(비즈워치 2021-07 일배책 누수 기사·뱅크샐러드 2026-09 누수 보험 정리·보험 정리 블로그) 기준이고 화면에 "보험사마다 다름"을 적는다. 앱 기록(보고서 보험용 발행·저장된 누수 견적·간이영수증·증빙 묶음·경위서·피해 확인서 발행)이 있으면 자동으로 준비됨. [해당 없음]은 분모에서 뺀다(진행 n/12 → n/11).
- 보험사별로 고친 목록(해당 없음·추가 서류)은 이 기기 localStorage hj_ins_tpl(보험사 이름·항목 키·서류 이름만)에 남고, 같은 보험사를 고른 다음 현장에서 배너로 "제안"만 한다 — [적용]을 눌러야 들어간다(테스트 ③). 보험사 칸을 바꾸면 배너 칸만 다시 그린다(전체를 다시 그리면 다음 칸으로 옮겨 누른 입력이 사라졌다).
- 피해 확인서(hjInsDamageView, 📎 서류 만들기·체크리스트에서): 동·호수는 고객 주소의 ○동 ○호에서 아랫집 = 한 층 아래(접수 '윗집이 원인 추정'이면 거꾸로) 자동, 이름은 서명란 자필(빈칸), 피해 부위 체크·내용, 사진은 조치 전·"아랫집" 사진을 먼저 골라 두고 6장까지, 탐지 결과는 v420 기록 자동. 서명은 현장 서명판(claim.damage.sigs — p.warrantySigs 와 섞지 않음) 또는 링크(전자계약 서버 quickSend docKind 'leak-damage' → contract.signature, 피해 세대 휴대폰은 서버로만). 문서에 고객 이름·전화·현장 이름·금액을 싣지 않는다. 발행은 v433 엔진 p.docs type damage(DC-번호)·노트. ※ 전자계약 서버가 아직 'leak-damage' 를 모르면 BAD_REQUEST → 현장 서명으로 안내한다(서버 쪽 템플릿 추가가 남은 일).
- 고객 안내문(문자 초안·PDF 1장): 저희 준비/고객님 준비/알아둘 것, 금액 없음 — 상태 글(견적 금액 포함)·추가 서류 이름은 hjInsNoAmount 로 금액을 지운다(변이 amount-unmask 가 INS_GUIDE_NO_AMOUNT 에서 잡는다). 대표용 자기부담금 참고(2020-04 이후 누수 50만 원이 많음)는 앱 화면에만.
- [📤 제출했음] 날짜·방법(보험사 앱/팩스/이메일/방문/우편)·보낸 서류 → claim.submitted + 노트 [보험 제출], 행마다 보완 요청 메모. 대시보드 누수 줄(hjLeakTodayHtml)에 "🧾 보험 서류 진행 중 n곳 (미완 m)", 🌙 오늘 마감에 "오늘 보험 서류 제출 예정"(dueAt=오늘이고 오늘 제출 기록 없음). [청구 끝남]이면 집계에서 빠진다. 누수 카드에 [🧾 보험 서류](data-insclaim, 클릭 위임 등록).
- doccenter-v433 의 예정 줄 수 단언을 6→5 로 고쳤다(피해 확인서가 실제 항목이 됨). 핀3곳 hyeonjang-v442-insurance(v440 위에 쌓은 브랜치). 신규 tests/insurance-v442.e2e.js 4/4, 변이·기준선 실패 확인, 관련 10개(leakreport-v422/doccenter-v433/warranty-link/evidence-v427/leakintake-v419/dayclose-v359/leakquote-v421/leakdetect-v420/leakwarranty-v423/leaksms-v424)·정적 21개 통과.

## 2026-10-16 v440 외주팀·작업자 명단 · 일당·공수 정산표 · 외주 견적 요청서 · 지급 명세

- 명단은 앱에서 직접 추가(대표 결정 10/16, 초기 파일 없음): 작업자는 👷 팀원 연락처(c.team) 안 c.trade/dayRate/halfDay(팀원 체크를 풀면 같이 지운다), 외주팀은 📇 거래처 category 외주 안 s.trade/lead/rate{type day|pyeong|job,amount}/taxInvoice. [➕ 외주팀 추가]·[📥 외주팀 명단](CSV·엑셀 이름·전화·공종·단가 4열, v439 와 같은 경로·같은 이름은 빈 칸만 보완). 삭제는 기록(발주·단가·지출·외주 견적 요청·지급)이 있으면 숨김. 👷 팀원 주간 현황에 공종·일당(data-crew-info).
- 사람별 공수는 일정 s.labor.by={이름:{days 1|0.5,rate}} — 👷 인건비 장부 일정 줄의 이름별 [1][½][-] 토글(.llDay)과 일당 칸(.llRate, 기본은 명단 일당). 합계는 기존 s.labor.amount 에 같이 써서 laborLedgerData·laborProjectTotal·[지출 반영]이 손대지 않고 같은 값을 본다(테스트가 정산표 현장별 합계 = laborProjectTotal 을 확인). 장부 핸들러는 다시 그리기 전에 적던 칸을 먼저 저장하고 한 번만 그린다 — iOS 처럼 입력 포커스가 남은 채 버튼을 누르면 늦게 오는 change 로 겹쳐 그려 NotFoundError 가 났다(LEDGER_NO_NESTED_REDRAW).
- 👤 사람별 정산표(hjCrewSettleView, 장부 [👤 사람별 정산표]): 사람×날짜 격자·공수·일당 합·선지급 차감(지출 장부 src crewpay 같은 달)·지급할 금액, 📥 엑셀(요약+사람별 시트)·📄 PDF 1장. 💸 지급 명세(hjCrewPayslipView): 날짜·현장·공수·금액·차감·지급액 + "입금 후 문자로 알려 드립니다. 계좌: 전화로 확인"(계좌번호는 저장하지 않는다), 문자 초안·PDF, [💸 지급했음] → state.expenses 1건(category 인건비|외주, src crewpay, who, ym, final, sourceKey crewpay|이름|월 로 두 번 안 넣음 — 변이 pay-dup 이 CREW_PAY_ONCE 에서 잡는다). 현장 배분은 기존 [지출 반영]이 맡는다(자동으로 p.cost 를 건드리지 않는다). 🌙 오늘 마감은 25일부터 "이번 달 지급 명세 안 만든 사람 n명"(data-dc-crewpay).
- 🔧 외주 견적 요청(현장 카드 [data-subquote], 클릭 위임 등록): 외주팀·공종·견적 품목 체크·주소(동·호수까지)·희망 일정·사진 4장 → 문자 초안(hjSendSms)·요청서 PDF. 고객 이름·전화가 문구에 있으면 보내지도 기록하지도 않는다(hjSubQuotePrivacyOk — 변이 phone-unmask 가 SUBQUOTE_NO_CUSTOMER_PHONE 에서 잡는다). 기록 p.subQuotes[]{id,sup,trade,at,items,when,status asked|got|picked,amount}, 받은 금액 → 선택, hjSubQuotePicked 가 외주 원가 참고(v437 비교표가 읽을 자리). 모르는 외주팀 이름은 📇 거래처(외주)에 추가.
- 핀3곳 hyeonjang-v440-crew(v439 위에 쌓은 브랜치). 신규 tests/crew-v440.e2e.js 4/4, 변이 2종·기준선(3c7db67 CREW_API_PRESENT)·겹쳐 그리기 탐침 실패 확인, 관련 10개(crew-v357/crewweek-v375/contactpick-v393/dayclose-v359/material-v439/schedule-safety/field-issue-more/percrew-v360/ui-feedback/settle-docs)·정적 21개 통과. 새 최상위 키 없음, 더보기 126 유지.

## 2026-10-16 v439 자재상 명단 · 발주→입고→원가 · 자재 단가표 · 남은 자재

- 📇 거래처: 자재 분류에 주소·영업시간·결제(현금/월말 외상/카드)·배송 칸(같은 레코드 s.addr/hours/pay/delivery), [➕ 자재상 추가]·[📥 명단 불러오기](CSV·엑셀 4열 이름·전화·주소·품목, 같은 이름은 빈 칸만 보완)·📇 주소록 번호 채우기. 삭제는 거래 기록(단가·발주·지출)이 있으면 s.hidden 숨김 → [숨긴 거래처]에서 되살림. 대표 결정대로 초기 명단 파일은 없고 데모에만 3곳.
- 발주 품목 줄 끝 `@12,000` 이 단가(공급가, 빈 값은 0 으로 치지 않음) → o.items[].price·o.total. 발주 문자 화면에서 납품 확인에 올릴 때 견적 판매단가는 쓰지 않고 단가표 제안만. [✅ 입고 확인] 뒤 hjMatCostAsk 가 "자재비 ○○원을 원가(자재)에 더할까요"를 묻고(금액 고치기 가능) 한 번만 더한다(o.costApplied 가드 — 변이 cost-guard 가 잡는다) + 노트 `[자재비] …` + 단가표 기록(src recv). [↩ 입고 취소]는 뺀다(음수 방지). 미룬 건은 [💰 원가 반영] 버튼과 🌙 오늘 마감 줄(data-dc-matcost).
- 단가표는 거래처 레코드 안 s.prices[]{name,spec,unit,price,at,src} 품목당 최근 5개, 더보기 항목을 늘리지 않고 📇 거래처 [📋 자재 단가표]에서 연다(최저가 표시·직접 기록). 견적 편집기 품목 위에 "자재 원가 참고" 한 줄만(견적 단가 불변). 남은 자재는 입고 건 [📦 남음] → o.items[].left → [재고로 옮기기]로 기존 state.inventory 에 수량 합산(movedToInv 로 두 번 안 옮김). state.supplierMap/state.materials 는 건드리지 않았다.
- 핀3곳 hyeonjang-v439-material(v432 위에 쌓은 브랜치). 신규 tests/material-v439.e2e.js 4/4, 변이·기준선 실패 확인, 관련 9개(matdue-v368/matsched-v369/matissue-v372/matplan-v373/materials/order-materials/quote-materials/margin/margin-v429/demo-banner)·정적 19개 통과.

## 2026-10-16 v432 팀 패킷 연동 1차 (📤 팀에 업무 보내기 / 📥 팀 작업 가져오기)

- 규격은 지시서/팀앱_연동_인터페이스.md 의 work-order.json(type hj-work-order, version 1)·work-report.json(hj-work-report) 그대로(hjWoValidate 가 필드 추가·개명을 막는다). 패킷에 고객 이름·전체 전화·금액을 넣지 않는다 — hjWoPrivacyIssues 가 걸리면 저장·복사·공유 자체를 하지 않는다(변이 privacy-off 가 잡는다). 주소는 호수를 뺀 값, 동·호수는 인터페이스의 unit 칸, 연락처는 대표 번호 마스킹만.
- 보내기(hjTeamPacketSendView — 현장 카드 [📤 팀에 업무 보내기]): 후보는 현장의 할 일(개인 todo·팀 업무)·준비물·앞으로의 일정(💰·세금 자동 제외), 담당은 팀원 연락처/팀 업무 담당 이름. id 는 `wo_YYYYMMDD_nnn`(전체 현장의 기록으로 다음 번호, 같은 화면에서 다시 보내면 같은 id·같은 기록에 sentAt·resent 만 갱신). 기록은 p.workOrders[] 기존 자리에 {packetId,sentAt,via,assignee,due,priority,checklist,items,reports} + 노트 `[팀 지시] …` 원자 저장. QR 은 인코더가 없어 뺐다(v446). "미완료 업무 JSON 초안 내보내기(v328)" 는 저장소에 없어 맞출 대상이 없었다.
- 가져오기(hjTeamReportImportView — 팀 업무·인수인계 [📥 팀 작업 가져오기]): JSON 붙여넣기/파일 + 사진 zip(JSZip). 매칭은 orderId → 현장 이름 유일 일치 → 사람이 고름. 반영은 보고마다 durableLocalMutation(묶음 전 hjSnapshot 1회): done → 지시에 묶인 할 일·팀 업무·준비물 완료 + 작업시간(state.workLogs) 1건(09:00 + 보고 시간 기준, memo 에 보고자·내용·이슈), review/blocked → 대시보드 줄(hjTeamReportPendingHtml), 보고는 wo.reports[] 또는 지시 없는 현장은 p.teamReports[]. 같은 reportId(없으면 orderId|workDate)는 두 번 반영하지 않는다. 사진은 기존 openPhotoIntake(사진 추가 확인)로, phase 는 패킷 값 우선(누수 현장 _leaktag before/cause/after, 그 밖에 _phase).
- 핀3곳 hyeonjang-v432-teampacket(v431 위에 쌓은 브랜치). 신규 tests/teampacket-v432.e2e.js 4/4, 변이·기준선 실패 확인, 관련(team-packet.unit/photo-intake-safety/team-connect)·정적 19개 통과. team-workboard.e2e 는 이 컨테이너에서 main 에서도 같은 자리(다운로드 파일명)에서 실패한다 — CI 가 판정.

## 2026-10-16 v431 공개 누수 접수 페이지 + 앱 문의함 연결

- `leak.html/leak.css/leak.js` 는 서버 없는 공개 페이지(stage-pages 등록, sw.js 셸 목록에는 넣지 않음). 증상 6항목은 앱 v419 `HJ_LEAK_INTAKE_CHOICES` 와 같은 항목·같은 값이어야 하며 검사가 두 상수를 대조한다. 페이지는 저장·업로드·외부 요청이 없고(사진은 문자 답장), 가격·과장 문구 없음, 회사 번호 010-2397-8629 표시. [📨 문자로 보내기]는 `sms:01023978629?body=[누수접수] 어디서=…;언제=…;물양=…;이웃=…;관리사무소=…;보험=…;동=…;시간=…;이름=…` 한 줄 + 사진 2장 안내. 카카오 채널 버튼은 주소가 비어 있으면 숨긴다(가짜 링크 금지, 대표가 주소를 주면 leak.js KAKAO_URL).
- 앱: 📞 새 문의 받기 › [📋 접수 문자 붙여넣기](hjLeakWebIntakeView) → hjLeakWebParse 가 같은 값만 받아들이고 모르는 값은 메모(확인 필요)로만. 문의는 기존 hjInquiryCreate(leadSrc web, 현장명 '동네 누수 이름')로 만들고, 접수 체크리스트는 기존 누수 접수 화면을 채운 채 연다(저장·🚨 출동은 그 화면이 — 두 번 저장하지 않음). 표식이 없거나 읽지 못하면 메모만 가진 문의로 등록. 사진과 함께 공유 받은 문자(v416 수신함)에 표식이 있으면 같은 파서로 가는 버튼을 보여 준다(문자만 공유하는 것은 공유 대상이 사진을 요구해 받지 못함 — 붙여넣기로).
- 📣 광고 탭 [🔗 누수 접수 링크]: URL·소개글(번호 없음) 복사. QR 은 v446 에서.
- 핀3곳 hyeonjang-v431-leakintakeweb(v427 위에 쌓은 브랜치). 신규 tests/leakintakeweb-v431.e2e.js 6/6, 변이 keymap·기준선 3c7db67 실패 확인, 관련(leakintake-v419/inqpending-v386/shareinbox-v416/sharetarget-v416/bathroom-v410)·정적 19개 통과.

## 2026-10-16 v427 건별 증빙 묶음 · 월말 묶음

- 📎 서류 만들기 › [🗂 증빙 묶음](hjEvidenceView): 견적(파일+앱 견적 txt)·사진 전→중→후(`01_전_욕실.jpg`, 태그/공정 순·시각순)·영수증(kind 'receipt')·수리확인서/경위서 HTML(발행된 것)·거래명세서/청구서 HTML·하자보증서 HTML(준공 후)·수금·발행 기록 xlsx(세금계산서/현금영수증 상태 + 간이영수증 번호, p.docs ref 로 입금 기록과 연결)·00_목록.txt 를 기존 JSZip 으로 한 ZIP. 계획(hjEvidencePlan)은 읽기 전용이고 빠진 것은 '빠진 것' 으로 적는다.
- 용도 3종은 v422 규칙: 세무사용 이름 가림·연락처 제외·금액 전부·내부 원가 포함 / 보험·관리사무소용 이름 가림(해제 가능)·금액 숨김 선택(명세서·청구서·xlsx 제외) / 고객용 이름 전체·내부 원가·견적 메모 제외(변이 customer-internal 이 잡는다). 누수 보고서 PDF 는 기기에 없으므로 [지금 생성]을 켠 경우에만 v422 발행 경로(모델→캔버스→PDF→발행 기록)로 만들어 담는다.
- 묶음이 실제로 만들어진 뒤에만 p.docs 에 type 'evidence'(EV-날짜-nn) + 노트. Drive 는 기존 중계/Drive 업로드 경로(폴더 '증빙'). 월말 묶음(📆 월말 마감 1단계 [🗂 이번 달 증빙 전부])은 그 달 완료·수금 현장을 세무사용으로 현장별 폴더 + 00_요약 xlsx(현장·매출·수금·발행 — 미수 칸 없음, 2026-08-13 규칙 유지)이며 기록은 남기지 않는다.
- 핀3곳 hyeonjang-v427-evidence(v429 위에 쌓은 브랜치). 신규 tests/evidence-v427.e2e.js 5/5, 변이·기준선 실패 확인, 관련 6개(doccenter-v433/leakreport-v422/extras-settle/case-pack/site-zip/settle-docs)·정적 19개 통과.

## 2026-10-16 v429 건별 마진 · 월 마진 보드 · 누수 원가 템플릿

- 건별 마진(hjProjectMargin)은 projStats 를 읽기만 한다 — 매출은 수주 견적 합계(기본 공급가, 토글로 부가세 포함), 원가는 유효원가(수기>0 우선, 아니면 장부). 원가가 비면 margin/rate 가 null 이고 '원가 미입력' 으로만 보인다 — 0 으로 계산하지 않는다(변이 zero-cost 가 이를 잡는다). 색 밴드 HJ_MARGIN_BANDS(30↑/15~30/15 미만/적자).
- 현장 카드 💰 칸 아래 📈 건별 마진 줄 + [✏ 원가 입력](hjCostInputView — 정산 탭의 p.cost 와 같은 칸, 저장은 setCost 와 같은 뜻). 누수 현장은 탐지 원인별 HJ_LEAK_COST_TPL 로 빈 칸에만 제안 금액(일당은 일정 인건비 중앙값, 없으면 25만 상수)을 넣고 기존 값은 덮지 않는다.
- 💼 회계 › [📊 마진 보드](hjMarginBoardView): 월 배정은 준공월 → 집계 견적의 견적일 → 마지막 수금일(없으면 '월 미정' 수만), 인테리어/누수 2그룹 합계·마진율 순 CSS 막대·원가 미입력 경고·지난 3개월 추이·규칙 요약 한 줄·엑셀(ensureXLSX, 내부용). 보드·토글·월 이동·엑셀은 저장본을 바꾸지 않는다. v428 토글 함수는 이 기준선에 없어 자체 토글을 썼다.
- 핀3곳 hyeonjang-v429-margin(v433 위에 쌓은 브랜치). 신규 tests/margin-v429.e2e.js 4/4, 변이 zero-cost·기준선 3c7db67 실패 확인, 관련 6개(ledger-cost-apply/ledger-roundtrip/dcsales-v391/extras-settle/settle-docs/mobile-modal-tap)·정적 19개 통과. 결과는 비커밋 보고/v429.md.

## 2026-10-16 v433 문서 센터 (수리·작업 확인서 · 누수 사고 경위서 · 간이영수증 바로 보내기)

- 📎 서류 만들기(docHubView)를 영업·계약/시공 중/준공·돈/AS·보증/누수·보험/아파트·행정/보관 7그룹으로 재배열하고 항목마다 "자동으로 채워지는 것/비어 있는 자료" 한 줄을 붙였다. 기존 8개 진입점은 같은 함수로 그대로 열고, 예정 항목(v427·v432·v437·v438·v441·v442)은 회색 안내만 한다. 더보기 메뉴는 126 그대로.
- 새 문서는 기존 hjDocShell/hjDocPrint/hjDocWordMhtml/hjDocDownload 세 갈래 위에 이미지(PNG, 견적서 PDF 와 같은 html2canvas 로더)와 문자 초안만 더했다. 수리·작업 확인서(WC-)는 금액 숨김·의뢰인 이름 가림이 기본이고 고객 서명은 warrantySigCapture 를 재사용한다. 누수 사고 경위서(LN-)는 접수·탐지·조치를 사실 순서로 적고 없는 기록은 '기록 없음'으로 남기며 금액을 싣지 않는다. 간이영수증(MM-)은 번호 자동, 받은 돈 저장 직후 hjPayRcptOffer 로 바로 연다.
- 발행 기록은 현장 레코드 안 `p.docs[{type,no,at,purpose,name}]` + 현장 노트 `[문서] …` 한 줄을 durableLocalMutation 으로 원자 저장한다(번호 기준 한 번, 새 최상위 직렬화 키 없음). 모델·미리보기는 읽기 전용이며 실제로 PDF·워드·HTML·이미지를 가져간 시점에만 기록한다. 간이영수증 발행 수는 대시보드에서 세금계산서·현금영수증 미발행과 별개로 구분 표시한다.
- 핀3곳 hyeonjang-v433-doccenter. 신규 tests/doccenter-v433.e2e.js 5/5, 변이 amount-default·unmask-default 와 기준선 3c7db67 이 의도한 단언에서 실패, 관련 12개(settle/warranty/pay-receipt/leak v421~v424/action-search/mobile-modal-tap)·정적 19개 통과. 로컬 전체 회귀 금지, 결과는 비커밋 보고/v433.md.

## 2026-10-16 v425 기기 안 오프라인 대기함

- 사진 원본과 현장 기록을 기기에 보존하고 서버 동기화만 hyeonjang-share/outbox에서 순서 처리한다. 기존 공유 inbox·릴레이 대기열을 보존하며 대기 목록 제거로 사진을 지우지 않는다. 새 최상위 직렬화 키와 셸 경로를 추가하지 않는다.
- 핀3곳 hyeonjang-v425-offlinequeue. 구현·새 검사·관련 검사·정적 검사 결과는 비커밋 보고/v425.md에 기록한다. 로컬 전체 검사 금지, 동시1/15분.
- 신규13시나리오와 캐시 설치 단위8시나리오 통과. 온라인 자동 저장 경합은 실제 기기 저장 성공 뒤 이어 보내며, 사진 원본만 먼저 복원된 경우도 보고서에 포함한다. 첫 설치는 공개 셸 응답 본문을 순서대로 읽어 검증한 뒤 캐시에 쓰고 실패 시 기존 워커를 유지한다.

## 2026-10-16 · v423 누수 보증·재발 추적

- 누수 신규 보증은 기존 앱 기준을 줄이지 않는 배관24/방수36/실리콘·줄눈12개월을 원인별로 제안한다. 제조사 기간은 확인 전 미선택·빈칸이며 기존 custom 약정과 만료일은 자동으로 바꾸지 않는다. 보증서 원인·수리 범위와 v422 보고서는 실제 등록값만 읽고 미등록은 확인 안내한다.
- 재발은 aptComplexKey와 명시 동·호수로 판정하며 보관 이력을 포함한다. 다세대·상충 주소·모호한 참조는 추정하지 않고, 같은 세대 고유 개수와 관련 공종/접수일 기준의 보증만 표시한다. 새 사건명 별칭은 유일 prevId와 양쪽 명시 주소·단일 동호 일치 근거가 있어야 한다. 읽기 함수는 저장본을 바꾸지 않는다.
- AS는 두 기존 입구에서 같은 원인 질문을 거친다. 같은 원인은 기존 asLog에 원자 저장하고 다른 원인은 명시 확인 뒤 기존 새 현장·아파트 경로에서 prevId만 연결한다. 접수 초안·선택 사진은 모달 왕복에서 보존하며 실패·저장 대기 중 변경을 재검증한다.
- 핀3곳 hyeonjang-v423-leakwarranty, 직렬화 최상위키/더보기126 유지. 새 검사·변이·관련3~8개·정적 검사를 격리 복사본에서 수행하며 로컬 전체 회귀는 금지한다. 실제 검사·CI·P1 결과와 기본값 결정은 비커밋 보고/v423.md에 기록한다.

## 2026-10-16 v424 누수 문자 세트

- 명시적 누수 현장의 접수·출동·탐지·견적·완료·입금·제3자 안내 초안을 기존 문자 센터/현장 카드/오늘 마감에서 연다. 초안 조회는 저장본을 바꾸지 않으며 복사·문자 앱 열기를 발송 성공으로 기록하지 않는다.
- 보냈음 체크만 현장 내부 leak.sms와 문자 노트를 원자 저장한다. 제3자 안내는 별도 동의·수신자 입력을 요구하고 고객·원인 세대 정보는 자동 포함하지 않는다. 미확인 금액·시간·계좌·보증을 추정하지 않는다.
- 핀3곳 hyeonjang-v424-leaksms. 신규9/9·관련7개·정적19개 최종 통과(로컬 약6.2분/동시1). 이전e62c43e API 부재와 제3자 가림 제거 변이가 의도한 단언에서 실패했다. 390px/44px·실발송0·읽기 불변·저장 실패 보존·재출동 체크를 검증했으며 전체회귀는 PR/배포CI에 맡긴다. 상세 결과와 기본값은 비커밋 보고/v424.md에 기록한다.

## 2026-10-16 · v422 누수 보고서 PDF

- 보험사/관리사무소/아랫집 용도별 공개 범위를 모델 단계에서 적용한다. 이름은 가림 기본, 관리사무소 금액 숨김, 아랫집은 조치/재발 방지 위주로 연락처/금액/고객식별 제외. 원본 입력·사진은 바꾸지 않는다.
- 기존 __docExport의 A4/pageBreaks 렌더를 그대로 쓰며 사진 행을 자르지 않는다. 생성 성공 후 reports/노트만 원자 저장하며 미리보기는 기록하지 않는다. 동일 발행본의 PDF/이미지/Drive 재출력은 번호를 중복 생성하지 않는다. 문자 초안은 기존 문자 센터 경로이며 발송하지 않는다.
- 핀3곳 hyeonjang-v422-leakreport, 직렬화 최상위키/더보기126 유지. 새 검사/변이/관련/정적 및 실제 합성PDF3종 검증 결과는 비커밋 보고/v422.md. 로컬 전체 검사 금지, 동시1·15분 예산.

## 2026-10-16 · v421 누수 견적·받은 돈 기록

- 원인별 고정9품목과 기존 priceBook만 사용한다. 미등록 단가는 빈칸이며 확정0원과 구별한다. 간이 견적은 기존 quoteCommitEditing·단가 학습·이력·팔로업을 사용하고 다른 미저장 견적을 보호한다. 고객 보기와 문자 초안은 저장·발송하지 않는다.
- q.paid.payLogId로 수금1건을 재사용하고 수정 차액만 p.received에 반영한다. 안전판 후 현장/견적/기존 수금/탭 상태를 재확인하고 원자 저장 뒤 표시한다. 읽기 함수·더보기126·기존 직렬화 최상위 키 유지.
- 핀3곳 hyeonjang-v421-leakquote. 새 검사·변이·관련 검사·정적 검사는 격리 복사본8499에서 동시1로 수행하며 로컬 전체 검사는 금지한다. 결과는 비커밋 보고/v421.md에 기록한다.

## 2026-10-16 v420 누수 탐지 기록과 사진 태그

- 명시적인 kind:leak 현장에만 탐지 방법·원인·책임 구역·위치·측정값·재방문 기록을 p.leak.detect에 저장하고 현장 노트와 출동→수리 확인으로 잇는다. 기존 유형이 없는 현장을 누수로 추정하거나 일괄 변경하지 않는다.
- hjLeakSummary는 접수·탐지 자료를 읽기만 하며 미확정 원인을 단정하지 않는다. 현장 카드와 완료보고서 초안에 연결한다. 사진의 _leaktag/저장 leaktag는 원인·조치 전·후·장비를 구분하고 작업명·공정 및 원본 연결을 유지한다.
- 같은 이름 현장·저장 상태 변화·잘못된 수치 보호, 사진 태그의 저장/복원/중복 메타데이터 보존을 검증한다. 새 최상위 직렬화 키와 더보기 메뉴는 추가하지 않는다. 핀3곳 hyeonjang-v420-leakdetect. 새 검사10/10·관련8개·정적19개 통과(누적 약1.5분/동시1), 이전3d6bf16의 API 부재와 leaktag 읽기 제거 변이가 의도한 단언에서 실패함을 확인했다. 공유 저장 재시도·탐지 저장실패·오래된 탭 단계변경을 검증했고 로컬 전체 미실행, 최종 CI 결과는 비커밋 보고/v420.md에 기록한다.

## 2026-10-16 · v419 누수 접수·출동

- v411 P1 배포·운영 확인 뒤 main `62696fa`에서 시작한다. 현장 안 `kind`/`leak.intake`와 일정 안 `urgent`만 추가한다. 유형 없는 현장은 읽을 때만 인테리어로 취급하며 STAGES 숫자·색·직렬화 최상위 키·더보기126을 유지한다.
- 신규 현장·문의 유형 선택과 leak-pipe 자동 분류, 아파트 미리보기/확인 경로의 유형 보존, 원자 접수/노트 저장과 성공 뒤 저장·동기화 표시를 연결한다. 최대2장 사진은 기존 확인/추가 경로를 사용하며 원본을 바꾸지 않는다.
- 출동은 기존 일정 편집기에서 확인 후 저장한다. 18:00 허용·초과 시 다음 작업일09:00, 작업일은 일요일만 제외한다. 긴급 일정 목록/달력, 오늘 출동·길찾기, 완료 보고는 있으나 단계3 미만인 누수 현장의 마감 집계는 읽기 전용이다.
- 빌드 3곳 `hyeonjang-v419-leakintake`. 신규7시나리오(사진 공유/누수 콜백 결합 포함)·보호 제거2변이·이전버전 실패·관련8파일·정적19파일을 단일 worker의 격리 복사본으로 검증한다. 로컬 전체 검사는 하지 않는다. CI·P1 배포·운영 결과 및 기본값은 비커밋 `보고/v419.md`에 기록한다.

## 2026-10-16 v416 설치 앱으로 사진 공유받기

- 실제 manifest.webmanifest에 기존 설치 정보·PNG 아이콘·세 단축키를 보존하고 사진 촬영 단축키·이미지/동영상 공유 대상을 추가한다. 같은 origin·scope의 정확한 POST만 별도 IndexedDB에 원본을 먼저 저장하고 저장 완료 뒤 303으로 이동한다. 30개·300MiB 제한과 제외 개수 안내, 다른 POST/GET 캐시 규칙을 유지한다.
- 수신함에서 현장 선택 후 기존 사진 넣기·작업명·날짜 추정 경로를 쓴다. 나중에·취소·부분 실패는 원본을 보관하며, 저장한 사진도 이 기기에서 다시 열 수 있게 Blob과 사진 내부의 무작위 수신 식별자를 보존한다. 앱 데이터 최상위 키는 늘리지 않는다.
- capture 진입은 기존 현장 선택 안전 동선과 44px 촬영 버튼을 쓰고 처리한 query만 지운다. 더보기 설치 안내만 추가해 기능 메뉴126개를 유지한다. 새 검사·관련8개·정적 검사는 격리8599/8698에서 동시1로 실행하고 전체 회귀는 CI가 맡는다. SW14/14·변이4/4, 새 화면10/10·관련8개·정적19개 통과. 이전1531627에서 새 SW/화면 단언의 의도한 실패를 확인했다. 실제 갤럭시 공유 메뉴는 미검증이며 상세 결과는 비커밋 보고/v416.md에 기록한다. 핀3곳 hyeonjang-v416-sharetarget.

## 2026-10-16 · v411 + v418 main 통합

- v418 main `d44a95c`를 merge로 포함한다. 추정 단가 출처·공개 익명 집계·VAT 재환산과 v411 고객/현장/기간 전달을 함께 유지한다. prefill은 한 번만 소비하고 기존 값·0원 → 앱 저장 단가 → 추정 단가 순서를 지킨다.
- 선택 품목에 추정값이 남은 상담은 앱 전달을 보류한다. 추정 단가가 앱의 확정 단가장에 학습되지 않도록 하는 기본값이며 원본 입력과 기존 전달 키를 보존한다. 가격 확인 후 사용자가 직접 입력한 값으로 전송한다.

## 2026-10-16 · v411 욕실 상담 ↔ 앱 견적 연결

- #174 병합 뒤 main `a1c026a`에서 시작한다. `hj_bath_prefill`은 10분 이내 빈 입력만 채우고, `hj_bath_handoff`는 24시간 이내 확인을 거쳐 새 견적 초안으로 옮긴다. 기존 모달·작성 중 견적·다중 탭 보호를 유지하고 성공 전 전달 키를 소비하지 않는다. 직렬화 최상위 키는 추가하지 않는다.
- 표준 품목명 46개로 기존 단가장을 재사용한다. 미정 가격은 0원+명시 표시로 옮기며 실제 0원과 구별한다. 정수 공급가/소수 두 자리 수량으로 환산한 합계 차이가 1원을 넘으면 이관을 보류하여 입력을 보존한다. 별도 금액 보정 품목을 만들지 않는다.
- v1 상담 초안의 선택·단가를 보존하며 v2의 공사 방식·기간·추가 7항목을 보탠다. 방식 전환 시에만 철거/폐기물 선택을 바꾼다. 화면·CSV·고객 HTML·인쇄·앱 메모에 같은 조건을 표시한다.
- 빌드 3곳 `hyeonjang-v411-bathlink`. 새 단위/브라우저 검사와 이전 버전 실패 검증, 관련 8파일 및 `*.check.js`를 격리 복사본에서 실행한다. 로컬 전체 검사는 하지 않으며 전체 회귀는 PR CI와 P1 배포 게이트로 확인한다. 결과·기본값은 비커밋 `보고/v411.md`에 기록한다.

## 2026-10-16 v415 인스타그램 전화번호 미기재

- adDraftText의 인스타그램 분기를 분리해 DM·프로필 링크로 안내한다. 다른 채널·사례 내보내기는 유지한다. HJ_INSTA_NO_TEL·hjAdTextHasTel은 회사 번호 형식 차이를 정규화한다.
- adDraftOpen에 채널별 안내를 표시하고, 사람이 전화번호를 넣어 게시 기록을 저장해도 막지 않고 최종 토스트 한 번으로 알린다. 채널 버튼 높이 44px을 확보한다. 자동 발송·외부 게시 없음.
- 새 검사 8/8·이전 d44a95c의 의도한 실패·관련 6개와 정적19개 포함26/26 통과(0.6분), 390px 안내·경고 확인. 로컬 전체 미실행이며 CI·배포 결과는 비커밋 보고/v415.md에 남긴다. 핀 3곳은 hyeonjang-v415-instanotel.

## 2026-10-16 v418 과거 견적 단가를 추정으로 구별

- 욕실 상담의 빈 단가를 공개 익명 집계 bathroom-defaults.json으로만 보충한다. scripts/bathroom-defaults-from-quotes.mjs는 로컬 복사본의 품목 허용 필드만 읽고 표준 품목별 문서 단가 중앙값·표본 수를 만든다. 실제 고객·현장·주소·전화·원본 파일명은 공개 결과/보고에 넣지 않는다. 애매한 규격·역할은 제외하고 같은 엑셀 bytes는 중복 계산하지 않는다.
- HJBath.priceTargets/priceSources와 hjBathLoadDefaults는 유효한 hj_bath_prefill prices, 기존 값·0원, 사용자 입력·삭제·규격 변경·초안 복원을 추정보다 우선한다. 자동 단가의 공급가 출처를 보존해 부가세를 바꿀 때 다시 환산하며, 수정한 칸의 추정 배지를 제거한다. 고객 HTML·인쇄·CSV·복사·합계에도 추정 표시를 남긴다.
- v411은 선행되지 않았으므로 현장·고객 연결/앱 보내기는 추가하지 않는다. 익명 단가표만 Pages/SW 허용목록에 추가하고 빌드 3곳은 hyeonjang-v418-bathprices로 맞춘다.
- 합성 추출/개인정보/변이 검사와 브라우저 우선순위·비동기·고객출력 검사를 추가한다. 로컬 전체는 실행하지 않고 지정·정적 검사만 15분 예산으로 수행한다. 수치·실패 이력·CI·배포 결과는 비커밋 보고/v418.md에서 확인한다. 실제 자료 수정·고객 발송·PC 종료 없음.

## 2026-10-16 · v417 갤럭시 연결앱 1.1.0

- 앱 versionCode 2 / versionName 1.1.0. 첫 실행은 항상 안내를 보이고 앱 전용 SharedPreferences의 자동 열기는 기본 꺼짐이다. 사용자가 체크한 뒤 다음 신규 실행에서만 기존 TWA/Custom Tab 경로를 호출하며 회전·복귀는 재호출하지 않는다. 브라우저별 자료 분리·고정 URL·외부 Intent 무시를 유지한다.
- JVM 16/16·lint·release·기존 키 서명/정렬 검증 통과. 새 검사 1건은 이전 a57e09a에서 컴파일 성공 후 의도한 단언 실패를 확인했다. 정적 18파일·관련 6파일·Android 안전 변이 8건 통과, 로컬 전체 회귀 미실행. 새 머리의 전체 회귀 결과는 PR #174 CI와 비커밋 보고/v417.md에서 확인한다.
- 루트 사이트 PR #1은 P2 위임으로 병합했고 Pages 38792549054 성공 후 2026-10-16 04:18 KST 공개 assetlinks 200·릴리스 인증서 일치를 확인했다. APK는 저장소 밖에 보관한다. 실기기 미검증·에뮬레이터 없음, 실제 자료와 고객 발송은 건드리지 않았다.

## 2026-10-16 · P1 욕실 main 재동기화

- PR #177을 `fe7c734`로 병합·배포한 뒤 PR #174의 충돌을 해소하기 위해 P1 위임 절차로 main을 다시 merge한다. AGENTS.md의 양쪽 기록과 견적 작성 화면의 욕실 진입 링크를 보존하고 빌드 3곳만 `hyeonjang-v414-bathroom`으로 맞춘다.
- 정적 18파일·관련 6파일·Android 안전 변이 8건 통과. 로컬 전체 회귀는 실행하지 않았으며 최종 전체 검증은 새 머리 커밋의 PR CI가 담당한다. 이 동기화 커밋과 Android v417 기능 커밋을 분리한다.

## 2026-10-16 · v414 운영 main 동기화 (PR #174 병합 후보)

- PR 브랜치 v409 `3680ae2`에 운영 main `003703f`를 merge로 합친다. 공개 이력은 유지하며 main에 push하거나 운영 배포하지 않는다.
- 중복 정리의 다음 묶음·Drive 빈 기록·현장 간 비교와 복구 보관 없는 삭제를 함께 유지한다. 사진 위치 분리와 main의 계획/응답 재검증 경로로 v409 GPS 없는 사진 주소 보존을 유지한다.
- APP_BUILD/SW/TARGET_BUILD는 `hyeonjang-v414-mainsync`. 격리 검사 복사본만 8599/8698 포트를 사용한다. Windows Node v24.19.0에서 지정·정적 47/47, 최종 전체 296/296(46.3분·동시 2·exit 0), 390px 밝은/다크·사진 동작 확인을 통과했다. 전체의 media-safety/mobile-back/mobile-field-flow는 기존 단독 재시도로 통과했다. 첫 검사 복사본의 포트 전체 치환이 합성 해시를 바꾼 오류는 원본 테스트를 유지한 채 독립 포트 토큰만 치환하도록 교정했다. 초기 실패·교정·CI 결과는 미커밋 보고/v414.md에 남긴다.

## 2026-10-16 v410 선택 견적 설명·단가 입력 동선 개선

- 고객이 선택 비용을 이해하도록 hjBathScopeBreakdown이 수량 × 자재 단가와 수량 × 시공 단가를 나눠 표시한다. 기존 모델 검증으로 빈 단가·무료·잘못된 수량을 구분하고 VAT 기준·제품명·포함 범위도 카드에서 읽는다. 타일·부자재에도 계산 근거를 표시하며 치수 오류 때 이전 부자재 금액을 지운다.
- hjBathPriceTarget·hjBathPriceChecklist는 선택한 항목의 빈 단가만 안내한다. 버튼은 접힌 설정을 열고 실제 입력칸으로 초점을 옮기며 선택 해제·오류·복원에 갱신한다. 단가 입력 완료를 견적 확정으로 표현하지 않는다.
- 모바일 견적은 같은 표를 항목별 카드로 표시하고 긴 제품명을 줄바꿈한다. 고객 HTML에도 반영하되 인쇄는 기존 표이며 계산 모델·저장 구조는 유지한다.
- 신규 브라우저 7/7·변이 5/5, 이전 9f7ac89의 의도한 존재 단언 실패, 욕실 관련 13개 파일·정적 17개 통과. 320/390/1280px와 고객 HTML·인쇄 확인. 최종 전체 회귀·CI는 비커밋 보고서 v410-선택견적개선.md에 기록한다.
- 첫 전체 회귀는 242/243으로 업무 전환 검사가 병렬·단독 모두 시간 초과했다. office-ops-conversion에서 로컬 앱과 명시한 Office/commercial mock을 제외한 외부 HTTP(S) 요청을 검사 환경에서 격리하고 실제 새로고침·단언·180초 기한은 유지했다. 보완 후 단독 통과했으며 첫 실패와 최종 전체 결과를 보고서에 구분한다.
- 두 번째 전체는 243/243이지만 기존 검사 2개가 재시도로만 통과했다. legacy-commercial-gate는 부팅 예약 저장과 buffer CAS fixture의 경합을 제어 재현하여 BOOT_QUIET에서 예약을 취소한 뒤 실제 writer 완료를 기다린다. 수정본은 재현·전체 파일 통과, 취소줄 제거는 의도한 CAS 단언 실패다. OfficeOps는 계측에서 실제 앱 50회 열기·22회 새로고침 누적이 확인되어 동일 43개 브라우저 시나리오를 conversion 16개·recovery 27개로 분할했다. VM 2종은 첫 entry에서 한 번 실행하며 완료 목록·개수·중복 검사와 pages-artifact 필수 목록으로 누락을 막는다. runner·제품·단언·기한·재시도 정책은 유지하고 최종 전체 집계는 244개다.
- hyeonjang-v410-bathroom 고정값과 main 미병합을 유지한다. 운영 배포·고객 발송·PC 종료는 하지 않는다.

## 2026-10-15 v410 미선택 입력·손상 초안 검증 개선

- 대표가 v410-출력보강.md의 질문 2건 개선을 요청했다. 미선택 공사·부자재의 빈값과 범위 밖 숫자는 원값으로 보관하되 계산·미정 단가 수에서 제외한다. 다시 선택하면 기존 필수값·범위·정수 검증을 적용한다. 기존 exclusions 검사도 이 승인된 정책으로 갱신했다.
- hjBathNumericInput은 모든 숫자 필드에서 Boolean·배열·객체·비유한 수와 숫자로 바꿀 수 없는 문자열을 선택 여부와 관계없이 거부한다. 정상 숫자 문자열·빈 단가·0원의 의미는 유지한다. 검증 실패한 초안은 확인창 전에 거부하여 현재 입력·사진·저장 원문을 보존한다.
- hjBathScopeAmount는 카드 예상 금액에도 동일한 검증을 적용한다. 잘못된 수량을 0원으로 보이지 않게 하고, hjBathInputValue는 복원한 정상 숫자 문자열을 실제 계산값으로 표시한다. 저장 키·필드 구조·계산식은 유지한다.
- 신규 단위 5/5(미선택 364건, 손상 값 1,836건, 강제변환 미호출 108건), 브라우저 6/6(손상 초안 29건), 변이 12/12 확인. 기준 efa902c에서는 새 검사 2개가 의도한 단언에서 실패한다. 전체 회귀·CI 결과는 비커밋 보고서 v410-입력검증개선.md에 기록한다.
- hyeonjang-v410-bathroom 고정값 유지. main 병합·운영 배포·PC 종료는 하지 않는다.

## 2026-10-15 v410 고객 전달 내용·사진 준비 순서 보강

- 상담 내용 복사에서 선택 품목의 수량·단위·제품명·포함 범위를 보존한다. 접착제·줄눈재 미선택도 공통 excluded 목록에 포함하고, 모두 선택하면 HTML·CSV·복사에 미포함 `없음`을 표시한다. 저장 필드 구조·계산은 유지하며, 미선택 입력 검증은 위의 후속 개선을 따른다.
- 사진을 준비하는 동안 hjBathPhotoControls가 고객 HTML·인쇄를 잠그고 준비 상태와 사진 빼기 버튼을 표시한다. 새 선택·복원·취소 뒤 늦은 사진 성공/실패는 이전 화면이나 알림을 덮지 않는다. 기존 HTML 생성이 끝나도 현재 사진의 준비 잠금은 유지한다.
- bathroom-exclusions-v410.unit.js, bathroom-output-v410.e2e.js, bathroom-photo-v410.e2e.js로 제품 세부 내용·제외 목록·비동기 순서를 검증한다. e25e00a에서는 새 검사 3개가 각각 의도한 단언에서 실패한다. 독립 20,000개 소수 계산 조합에서도 기존 계산과 일치함을 확인했다.
- 빌드 고정값 hyeonjang-v410-bathroom 유지. 최종 검사·변이·CI와 정책 질문은 비커밋 보고서 v410-출력보강.md에 기록한다. main 병합·운영 배포·PC 종료는 하지 않는다.

## 2026-10-15 v410 욕실 견적 정확도·전체 검사 안정성 보강

- 일부 소수 치수에서 시공비가 1원 적게 반올림되거나 올림 경계 직후의 타일 한 장이 빠졌다. bathroom-model.js는 계산 중에만 정수 분수를 사용하고 기존 저장·출력 자료형은 유지한다. 독립 정수 계산식으로 벽·바닥·부자재·선택 항목·VAT 2,500조합을 대조한다.
- 타일 규격·박스 입수를 직접 바꾸면 이전 제품 단가를 비우고 규격 선택 표시를 맞춘다. 같은 규격, 여유율과 고객 메모 변경은 단가를 보존한다. 고객 HTML 생성 중 입력을 수정해도 중복 생성을 막고 생성 시작 시점 내용과 파일 이름을 유지한다.
- photo-location은 긴 첫 묶음 뒤의 실제 지연 표시를 기다린다. legacy-commercial-gate는 빈 DB 시험 전에 남은 저장 시각도 비운다. office-ops-conversion은 시험용 페이지의 AI 부팅/정리 작업을 분리하고 기존 저장 보호 기대값과 실제 새로고침 검사는 유지한다. 세 문제는 원인을 되돌린 검사에서 실패하도록 고정 재현한다.
- APP_BUILD/SW/TARGET_BUILD는 hyeonjang-v410-bathroom 유지. 전체 회귀·변이 검증·CI 결과는 PR #177과 비커밋 보고서 v410-품질보강.md에 기록한다. main 병합·운영 배포·PC 종료는 하지 않는다.

## 2026-10-15 v410 욕실 고객 상담·선택 견적 (운영 main 기반 후보)

- PR #177 리뷰 수정: 일괄 공사 단위를 `1식(일괄) 가격`으로 화면·HTML·CSV·인쇄에 공통 표기하며 기존 단위/수량/금액은 보존한다. 참고 이미지는 1200×800 WebP 3장, 합계 173,418바이트로 교체하고 hero 외에는 지연 로딩한다. 원본 PNG는 사용자 지정 `hyeonjang_deploy/_원본이미지/v410/`에 해시 대조 후 보관했다. 견적서 안의 전화/문자 버튼과 인쇄 바닥글은 사용자 지정 영업번호 010-2397-8629를 쓴다. 빌드 고정값은 그대로이며 이번 지시는 main 병합·운영 배포·PC 종료를 금지한다.
- 욕실 공사 범위와 자재비·시공비를 고객이 함께 고르도록 bathroom.html 독립 상담 페이지와 견적 작성 화면의 새 탭 링크를 추가했다. PR #174 미병합 기능은 포함하지 않고 운영 main 003703f를 기준으로 한다.
- bathroom-model.js는 입력 치수로 타일 필요 장수·구매 박스·실구매 장수와 부자재 포장을 계산한다. 선택한 항목의 자재 판매단가·시공비만 합산하며 빈 단가(null)와 무료(0원)를 구분한다. 실제 단가가 제공되지 않아 기본 가격은 미입력이다.
- 부가세 포함/별도 기준을 화면·고객용 HTML·CSV·인쇄에 표시한다. 면적은 계산 전에 반올림하지 않고 단가는 원 단위 정수로 검증한다. 기기 초안은 명시적 저장이며 기존 앱 데이터·원가·백업에 접근하지 않는다. 사진은 메모리에서 재인코딩하며 초안 복원 시 이전 사진을 제거한다.
- 리뷰 수정 후 단위10/10, 기존 브라우저9/9, 리뷰 브라우저3/3, 보호 제거 변이12/12 탐지, 관련6/6 파일 통과. 320/390px 연락 버튼·선택 증감·입력 오류·HTML/CSV 보호·인쇄·기존 견적 초안 보존 검사와 읽기 전용 리뷰 완료. 전체 회귀 결과는 PR CI와 비커밋 보고서에서 확인한다. 이미지3장은 AI 참고 이미지로 실제 사례와 구분한다.
- 공개 산출물 허용목록에 새 상담 셸·참고 이미지만 추가했다. SW 캐시와 기존 직렬화 키는 확장하지 않는다. main 병합·고객 발송·운영 배포는 별도 승인 대상이다.

## 2026-10-14 v343-duplicatediscard 복구 보관 없는 중복 정리 (배포 전 후보)

- 사용자가 복구함 128MB 제한 해결을 위해 보관 없는 삭제 선택 기능을 요청했다. 운영 main v342에서 분기했으며 다른 개발 브랜치는 포함하지 않는다.
- 기존 복구 보관 삭제를 유지하고 별도 버튼과 최종 확인창을 추가한다. 명시적 recovery:false일 때만 새 복구 원본/기록과 용량 검사를 생략한다. 기존 복구함, PC/Drive 원본, removed_ids는 그대로 둔다.
- SHA-256 재검증, 작업 정보 일치, ID 보호, 목록 안전판, appState 원자 저장/CAS는 양쪽 경로에서 유지한다. 실패 후 보관 없는 삭제로 자동 전환하지 않는다. 재스캔으로 다시 나타날 수 있으며 복구함에서 이번 삭제를 되돌릴 수 없음을 알린다.
- photo-no-recovery.e2e.js와 5종 변이 검사가 용량/횟수, 기존 복구함, 원본 변경, 저장 실패/충돌, 확인/취소, 새로고침을 검증한다. 실제 사용자 사진 삭제와 운영 배포는 이 기능 구현에 포함하지 않는다.

## 2026-10-13 · v409 GPS 주소를 GPS 사진에만 저장

- `geocodeCluster`·`geocodeAllClusters`·`geocodeUpgradeClusters`는 주소를 사진 시간 묶음 전체에 쓰지 않고, 유효한 GPS 좌표가 있는 사진 레코드에만 저장한다. GPS 없는 사진의 기존 주소·빈 값은 보존한다.
- 버전 핀 `hyeonjang-v409-geoscope`. `geocode-label` 회귀 검사와 정적 검사 18개 통과(19/19).

## 2026-10-13 v342-photolocation 사진 위치 혼합 방지 (배포 승인)

- 사용자가 검증 결과 안내 후 "반영해줘"로 이 수정본의 브랜치 업로드·PR 검사·main 병합·GitHub Pages 배포를 승인했다. 실제 배포 완료는 해당 커밋의 PR/Pages 성공 및 공개 파일·화면 확인으로 별도 검증한다.

- 운영 main `ce3b80e`(v341) 기반의 독립 브랜치다. 기존 v342~v408 개발 브랜치를 포함하거나 병합하지 않았다.
- GPS 유무가 다르거나 알려진 현장 배정이 다르면 방문 묶음을 분리한다. GPS 없는 사진은 시간 기준 묶음으로 표시하고 확실한 위치·나머지 현장 추천에서 제외한다.
- 자동 주소 조회 3경로는 개별 GPS·거리·수동 건물명과 응답 시점의 현재 객체/좌표/주소/배정을 확인한다. 과거 주소는 삭제하지 않으며 사진 상세에 위치 미확인 저장 주소로 표시한다.
- 원본 파일·현장 배정·촬영일·공정·작업명·Drive ID·직렬화 구조는 변경하지 않는다. 파일명으로 실제 현장이나 촬영일을 자동 확정하지 않는다.
- 검증과 초기 검사 실패 이력은 `docs/photo-location-v342.md` 참조. 운영 데이터 수정·main 병합·배포는 수행하지 않았다.
## 2026-10-12 · v408 완료보고서 자동 채움

- 기간·작업 내용이 비고 사진 설명에 자동 파일명 숫자가 나오던 완료보고서를 hjReportDraft/hjReportPhotoGroups/rptPhotoCap으로 보완한다. 작업 사진의 한국 날짜·작업명별 장수·기존 공정과 기간을 읽기만 하며 폼의 수동 수정값을 유지한다.
- 사용자 결정에 따라 예시 기간 끝은 작업 사진의 08-25다. 정리 사진은 작업 내용과 대장에 남긴다. 작업명 정규화로 띄어쓰기 변형의 장수·날짜를 합치며 _worklabel이 빈 사진은 _phase 유무와 무관하게 채우기 안내에 포함한다.
- 신규8/8, v407변이1/8(기존 수동 폼 보존만 통과), 관련·정적25/25, pageerrors0, 읽기 전용 리뷰 통과. 실제 PDF는 만들지 않고 창·함수·전달 인수를 검사했다. 표지·확인란·파일명·6장 페이지 계산 유지. CI는 PR에서 확인.

## 2026-10-12 · v407 검토 고침 4

- 일괄 완료가 안전판 대기 중 바뀐 현장을 완료하던 문제를 hjStaleDonePlan과 hjProjectActionValid 재검증으로 차단한다. 객체·단계·유일 이름·준공일 근거·닫힌 창·연타를 확인한다.
- hjPhotoWorkPhases로 실제 공정 라벨만 추천과 파일 팔로업 제외의 증거로 사용한다. hjQuoteFollowDay는 실제 날짜를 검사하고 quoteFollowup은 무날짜 견적을 먼저 보여 편집기로 연결한다.
- hjNormName은 중간 아파트/apt도 지우고 단지 번호는 보존한다. 사진 기록의 날짜·현장 변경은 saveScheduleEdit에서 원래 출처를 메모에 남긴다. 아파트 등록 절차는 유지한다.
- 신규8/8, v406변이0/8, 관련·정적28/28 통과, 읽기 전용 리뷰 완료. 기존 검사 시드는 명확한 배관 작업으로, 무날짜 안내 기대는 새 문구로 갱신했다. CI는 PR에서 확인.

## 2026-10-12 v406 사진에서 공정 제안

- HJ_PHASE_MAP/hjPhasesFromPhotos는 작업 사진 수를 세고 탐사·정리·보양 및 기존 공정을 제외한다. hjPhaseHintHtml/행동 위임은 선택한 공정만 hjPhaseHintAdd→기존 addPhase로 추가한다. 모두 추가는 안전판·연타 차단·객체 재검증 후 순차 실행한다.
- 신규3/3, v405변이0/3, 관련·정적25/25 통과. 읽기 전용 최종·누적 리뷰 통과. 기존 객체형 phases 정규화·사진당 중복 집계 방지·기존 공정 유지도 검증. CI는 PR에서 확인.

## 2026-10-12 v405 사진 작업명 제안·빈 라벨 채우기

- hjWorkLabelOptions는 현장 최근→전체 빈도→HJ_WORK_DICT 순으로 제안한다. 사진 묶음 공유 datalist는 초점 이동 때 현장별 갱신, 아파트 작업명도 재사용한다. hjLabelGaps는 한국 날짜로 빈 사진 후보를 읽고 hjLabelGapView는 강제 안전판 뒤 여전히 빈 사진만 setWorkLabel로 채운다. 20장부터 오늘 챙길 일에 안내한다.
- 신규5/5, v404변이0/5, 관련·정적 최종28/28 파일 통과. 기존 apt-unit-assign의 현장만 제안 기대는 새 지시서의 전체 빈도·사전 확장에 맞춰 갱신했고 나머지 보호는 유지(7/7). 읽기 리뷰 통과. CI는 PR에서 확인.

## 2026-10-12 v404 현장 이름 자동완성·유사 경고

- hjProjNameList/hjNormName/hjSimilarProjects로 세 입력칸 후보와 유사 현장 선택을 추가했다. hjSimilarView에서 기존 열기·명시적 새로 생성, hjInquirySubmit/Create로 기존 현장 빈 고객 칸·문의 기록만 채운다. 더보기 prompt는 datalist가 있는 창으로 바꾸었다.
- 신규6/6, v403변이0/6, 관련·정적25/25(아파트 검사 포함) 통과, 읽기 리뷰 완료. 중간 아파트 단어 정규화 예시 충돌과 아파트 즉시 생성은 보고서 질문으로 보류하고 기존 동호수 안전 절차를 유지한다. CI는 PR에서 확인.

## 2026-10-12 v403 오늘 사진 작업 기록

- hjPhotoDayGroups/hjPhotoLogDraft로 사진을 현장별 일정·완료 보고 초안으로 읽는다. 오늘 마감 개별 편집과 hjPhotoLogAll 확인·안전판 저장을 연결했다. saveScheduleEdit는 명시적인 새 초안 report를 markDirty 전에 보존한다. AS 방문·수금·세금은 기존 작업 일정으로 치지 않는다.
- 신규4/4, v402변이0/4, 관련·정적27/27 파일 통과. 검토에서 제목형 AS 일정 제외를 추가하고 새 검사·문법을 재확인했다. 사진·workLogs 불변, 취소·안전판 실패·대기 중 중복 보호 검증. CI는 PR에서 확인.

## 2026-10-12 v402 검토 고침 3

- importData 권고 재진입을 hjImportDataPick으로 분리하고 적용 직전 안전판을 유지했다. hjCustFillView는 객체별 행과 저장 대기 후 값 비교로 중복 이름·동시 변경을 보호한다. hjEstFileLatest는 rows/future를 분리하고 매입·집계 제외, 종결 범위, 같은 날 대표 순위를 적용한다. 실제 노출 견적만 중복 제외하고 파일 뒤 작업 사진은 방치 추천을 막지 않는다.
- 미래 활동은 연락처 조회에서만 제외하며 U7/U8 배치·대비를 보완했다. custfill-v394 부팅·시더·저장 큐 대기를 적용. 신규13/13, v401변이0/13, 관련·정적32/32, 동시3×10회30/30, 읽기 리뷰 통과. F19 안전판 순서와 F15의 낡은 366일 조건은 보고서 질문으로 남긴다. CI는 PR에서 확인.

## 2026-10-12 v401 사진 작업명 메모리 필드 고침

- 저장 필드 이름을 읽던 hjAdPhotoUsable·staleProjectData doneHint·hjStaleWorkPhotos를 hjPhotoLabel로 통일했다. 추천 집계는 정리·청소 사진도 제외한다. 저장/복원 변환은 유지하고 실제 메모리 시드 5개를 교정했다.
- 신규 labelfield-v401 3/3, v400 변이 0/3(정리 제외·완료 힌트·작업 장수 모두 실패), 관련·정적 30/30 파일 통과. 읽기 전용 리뷰·diff 검사 완료. CI는 PR에서 확인.

## 2026-10-12 v400 불안정 검사 대기 조건 보완

- followup-v343·snapshot-restore-guard는 부팅 promise와 저장 큐 뒤 시더를 중립화한다. multi-tab-guard ③은 탭2 IDB 저장 전진·스탬프 일치 후 탭1 stale을 기다린다. 기존 가드/단언은 유지하고 실패 진단만 추가했다. 앱은 버전핀만 변경.
- Windows 동시3개 ×10회 총30/30, 정적18/18 통과. 복구 보호 변이5개·방송 제거 변이1개 모두 탐지. 검사만 변경하여 v399 앱에도 새 검사3개는 통과하며 기능 회귀 변이 대신 기존 보호 탐지력을 확인했다. 읽기 전용 리뷰와 diff 검사 통과. CI는 PR에서 확인.

## 2026-10-12 v399 다크모드 안내 대비 고침

- U1~U6의 고정 경고·정보·완료색과 카드 배경·테두리를 테마 변수로 바꾸었다. 기본 링크는 대시보드/광고만 어두운 모드 색을 보완하고 textarea도 기존 입력칸 배경과 맞췄다. 밝은 색은 유지한다.
- darkfix-v399 밝은/어두운 모드 12/12, v398 변이 밝은 6통과·어두운6실패. 실제 부모 배경 합성·요소 존재·opacity/gradient 검증, 모든 대상 대비4.5 이상. 관련·정적28/28와 읽기 전용 리뷰 통과. CI는 PR에서 확인.

## 2026-10-12 v398 검토 F1~F9·N1 고침

- quoteEditDirty 기본값 비교, hjQuoteFollowDay 한국 날짜 공유, hjQuoteHasContent 빈 견적 제외, 기간 상한 제거, quoteStatus 종결 우선, hjProjectActionValid 현장 객체 재검증을 추가했다. 수주율 분모·문의 문구·홍보 전체 집계·주소록 빈 이름 보존도 고쳤다.
- 신규 reviewfix-v398 10/10, v397 변이 0/10. 관련 20개·정적 18개 통과. F3의 365일 상한 제거에 맞춰 quote-flow·estfollow-v395의 건수/목록/버튼 기대를, F9에 맞춰 inqpending-v386 문구 기대를 변경했다. 날짜 기준 변경에 맞춰 행 표기도 작성·보냄으로 수정. 리뷰와 diff 검사 통과. CI는 PR에서 확인.

## 2026-10-12 v397 주소록 불러오기 중복 선언 정리

- 뒤 선언에 가려진 importPhoneContacts 앞 정의를 제거하고 contactsPickerSupported로 지원 판정을 공유한다. 실제 뒤 정의의 토스트·중복·취소 동작은 유지했다.
- 삭제 전후 contactimport-v397 3/3 동일 통과, dup-functions 정적 검사는 v396에서 importPhoneContacts 중복으로 실패하고 정리 후 통과. 관련·정적 23/23 파일과 읽기 전용 리뷰 통과. CI는 PR에서 확인.

## 2026-10-12 v396 방치 현장 추천 고르기

- 작업 사진이 있는 오래된 상담·실측 현장을 사람이 쉽게 고르도록 hjStaleWorkPhotos와 추천 체크 버튼을 추가했다. 사진 날짜가 견적일 이상이면 hjEstFileFollowData에서 제외한다. 완료 확인·안전판·준공일 흐름은 유지한다.
- 신규 stalepick-v396 4/4, v395 변이 0/4, 관련·정적 총 25/25 파일 통과. 읽기 전용 리뷰와 diff 검사 통과. CI는 PR에서 확인.

## 2026-10-12 v395 견적서 파일도 견적 팔로업에

- hjEstFileDay/hjEstFileLatest/hjEstFileFollowData로 현장별 최신 실제 파일 견적을 조회한다. hjEstFileFollowHtml/Wire와 quoteFollowup에 파일 묶음·문자·수주 단계·현장 estClosed 종결을 연결하고 hjProjOpenQuoteDay·hjDayCloseSales에 파일 기준을 반영했다. 견적 이력·수주 분석·회계 집계는 유지한다.
- 신규 estfollow-v395 5/5, v394 변이 0/5, 관련 10개·정적 17개 통과. 실제 f.when Date 객체 누락을 검토에서 찾아 수정하고 저장·복원 왕복 검사도 통과. 최종 리뷰·diff 검사 통과, CI는 PR에서 확인.

## 2026-10-12 v394 연락처 빈 최근 현장 모아 채우기

- hjCustMissing은 최근 활동/준공일로 연락처가 빈 현장 이름을 읽고, hjCustFillView는 번호 전체 검증 및 강제 안전판 성공 뒤 변경된 이름·연락처만 setCustomer로 저장한다. 빈칸은 유지한다. 대시보드 견적 대기 위와 데이터 검진에 진입 버튼을 추가했다.
- 신규 custfill-v394 6/6, v393 변이 0/6, 관련 7개·정적 17개 통과. 검토에서 발견한 오늘 시각 제외 문제는 현지 날짜 단위 비교로 수정하고 오늘/미래/90일 경계 검사를 통과했다. CI는 PR에서 확인.

## 2026-10-12 v393 주소록에서 고객 한 사람 고르기

- 현장 고객 번호를 손으로 옮기던 불편을 줄이기 위해 hjPickOneContact와 hjContactPickWire를 추가. 새 문의·고객 정보 창에 지원 기기 전용 버튼을 표시하고 선택 결과는 입력칸에만 채운다. 닫힌 창의 늦은 응답은 무시한다.
- 신규 contactpick-v393 4/4, v392 변이 1/4(새 동작 3개 실패), 관련 8개·정적 17개 통과. 복사본 Git 이력 미연결로 실패한 격리 검사는 읽기 전용 GIT_DIR/GIT_WORK_TREE 설정 후 통과. CI는 PR에서 확인.

## 2026-10-12 v392 답 기다리는 견적이 있는 현장은 '💤 방치'가 아니다 (Claude Cowork, v391 위 — PR 대기)

- v388 로 상담·실측 현장 견적이 팔로업 대상이 됐는데, 그 현장이 사진·일정이 14일 없으면 💤 방치 목록·대시보드 브리핑·AI '방치 현장 안부' 문자 제안·위험 리포트에도 같이 걸려 [✅ 완료로]·안부 문자를 권했다. 버전 핀 `hyeonjang-v392-stalequote`.
- `hjProjOpenQuoteDay(name)` — 이 현장에 붙은 진행 중 견적(`hjQuoteOpenForFollow` — 수주·종결 아님)의 작성일·보낸 날 중 가장 늦은 날. `staleProjectData` 가 그 날이 30일 안이면 그 현장을 뺀다(⏰ 견적 팔로업이 맡음), 넘었으면 행에 `openQuote`.
- 💤 방치 현장 창 줄에 `.stpQf` [⏰ 답 없는 견적 MM-DD](44px) → `quoteFollowup()`(30일 지난 견적은 거기서 종결). `projLastActivity` 는 그대로(준공일 제안에 쓰이므로 견적 날짜를 섞지 않음).
- 새 `tests/stalequote-v392.e2e.js` 2/2(v391 에서는 0/2). 관련 donemany-v381·donedate-v380·health-board·board-v351·brief-actions·quotelink-v388·reviewfix-v387·operations-review·mobile-more-tools·정적 검사 통과.

## 2026-10-12 v391 🌙 오늘 마감의 📞 영업 (Claude Cowork, v390 위 — PR 대기)

- 문의(v383·v386) → 견적(v389) → 팔로업(v388) 을 하루 끝에 한 번 더 보게. 버전 핀 `hyeonjang-v391-dcsales`.
- `hjDayCloseData().sales = hjDayCloseSales(today)` 순수 읽기 — inqToday(보관 아님·`inquiryAt === today`)·noSched(`hjInquiryPending`)·wait(`hjQuoteWaiting`)·follow(`quoteFollowupData().length`).
- `hjDayCloseView` 홍보 칸 뒤 `#dcSales` — h4 '📞 영업 — 오늘 받은 문의 N곳', 오늘 문의 이름, 📥 줄 + `[data-dc-inqsched]`, 🧾 줄 + `[data-dc-qwait]`(closeModal 뒤 `hjQuoteStartFor`), ⏰ 줄 + `[data-dc-qfollow]`(`quoteFollowup`). 넷 다 없으면 칸 없음. 앞 3곳 + '외 N곳'.
- `hjInquirySchedOpen(pj)` — v386 대시보드 `[data-inqsched]` 와 같이 씀(다음 작업일 10:00 '상담·실측: 현장').
- 새 `tests/dcsales-v391.e2e.js` 3/3(v390 에서는 1/3 — ③ '없으면 칸 없음'만 통과). 관련 dayclose-v359·inqpending-v386·quotewait-v389·quotelink-v388·adcase-v378·reviewfix-v387·matdue-v368·matplan-v373·crewclash-v362·정적 검사 통과.

## 2026-10-12 v390 🎉 수주 → 현장 단계 (Claude Cowork, v389 위 — PR 대기)

- 견적을 수주로 표시해도 붙은 현장이 상담·실측에 남아 📥 문의·💤 방치 목록에 계속 걸렸고 착공 전 체크도 안 열렸다. 버전 핀 `hyeonjang-v390-quotewon`.
- ⏰ 견적 팔로업 줄마다 `.qfWon` [🎉 수주](44px) → `hjQuoteWin(id,back)` — result 'won'·lost 지움·markDirty. `hjQuoteStageOffer(q,back)`: 붙은 현장이 보관 아님·stage ≤ 1 이면 '🎉 수주 — 현장' 창 [그대로 두기](back = 팔로업 창) / [🔨 시공으로 올리기](보통 `setStage(name,2)` — 착공 전 체크가 안 끝났으면 체크리스트 창). 현장 없는·시공 이상 현장 견적은 묻지 않고 back.
- 📄 견적 이력 `quoteMark(id,'won')` 도 수주로 켤 때만 같은 물음(back = 견적 이력). 풀 때는 안 묻는다.
- 새 `tests/quotewon-v390.e2e.js` 3/3(v389 에서는 0/3). 관련 quotelink-v388·quotewait-v389·quote-flow·quote-edit-safety·consultquote-v384·brief-actions·정적 검사 통과.

## 2026-10-12 v389 대시보드 '🧾 실측 끝, 견적 안 쓴 현장' + [🧾 견적 쓰기] (Claude Cowork, v388 위 — PR 대기)

- v384 '📐 상담·실측 끝' 창에서 [나중에]를 누르면 견적을 다시 떠올릴 곳이 없었다. 문의(v386 📥) → 견적(v389 🧾) → 팔로업(v388 ⏰) 으로 이어지게. 버전 핀 `hyeonjang-v389-quotewait`.
- `hjQuoteWaiting()` 순수 읽기 — 보관 아님·stage ≤ 1·이 현장 견적(state.quotes)·견적 파일(kind 'estimate') 없음, 그리고 (상담·실측 일정 `HJ_CONSULT_RE` 를 '완료'로 보고 또는 stage 1). 💰(`HJ_INQ_MONEY_RE`)·세금 자동·AS 방문 일정은 안 셈. 오늘 이후로 잡힌 안 끝난 상담·실측 일정이 있으면 아직 견적 차례가 아니다.
- 대시보드 '✅ 오늘 현장 업무' `#dashboardQuoteWaiting` — '🧾 실측 끝, 견적 안 쓴 현장 N곳 — 앞 3곳 (외)' + `[data-qwait]` [🧾 ○○ 견적 쓰기](44px). v386 문의 줄보다 위(문의 줄 바로 뒤가 버튼 줄 — inqpending-v386 의 '+ div button' 계약).
- `hjQuoteStartFor(name)` 로 v384 창 [🧾 견적서 쓰기] 를 뽑아 둘이 같이 씀 — 상담이면 실측으로, 현장·주소 채운 새 견적, v387 미저장 견적 보호 창 그대로. 클릭 위임 `closest(...)` 에 `[data-qwait]` 등록.
- 새 `tests/quotewait-v389.e2e.js` 3/3(v388 에서는 0/3). 관련 consultquote-v384·reviewfix-v387·inqpending-v386·inquiry-v383·quotelink-v388·quote-flow·quote-edit-safety·mobile-operations·dash-reports·health-board·board-v351·schcopy-v361·정적 검사 통과.

## 2026-10-12 v388 상담·실측 현장에 붙은 견적은 아직 '수주'가 아니다 (Claude Cowork, v387 위 — PR 대기)

- `quoteStatus` 는 '현장 연결 = 수주'였다. v383 새 문의·v384 상담 끝 → 견적 은 현장(상담·실측)을 먼저 만들고 견적을 붙이므로, 붙이자마자 수주로 세어 ⏰ 견적 팔로업에서 빠지고 수주 분석·퍼널 수주율이 부풀었다. 버전 핀 `hyeonjang-v388-quotelink`.
- `hjQuoteProjectEarly(q)` — 붙은 현장이 있고 보관이 아니며 stage ≤ 1(상담·실측)이면 true → `quoteStatus` 는 보냄/작성(진행 중). 현장을 못 찾거나(지운·옛 이름) 보관 현장이면 예전대로 수주. 현장이 시공(2) 이상이 되면 수주.
- 같은 판정 한 곳으로: `funnelData().quoteWon`(전엔 `q.project` 직접)·`similarQuotes` 가산(+5)도 `quoteStatus(q)==='won'`.
- ⏰ 견적 팔로업: 줄에 `.qfProj` '📂 현장 (단계)', `quoteFollowupData`/`quoteStaleData` 행에 `project`(이름만 — 번호는 싣지 않음). [📩 팔로업 문자 보내기]는 `hjQuoteFollowPhone(q)`(붙은 현장 고객 번호)로 받는 분을 채워 문자 앱을 연다(보내기는 휴대폰에서 직접). 버튼 높이 44px. 안내 문구 '시공 단계로 넘어가면(수주)'.
- 매출 집계(`hjSalesEntries`·현장 견적 = 매출 예정)는 그대로 — 회계 판정은 바꾸지 않았다.
- `tests/quote-flow.e2e.js` 시드에 '시공현장'(stage 2)을 더하고 q3 '수주 견적'을 거기 붙임(실측 현장 연결은 이제 진행 중). 새 `tests/quotelink-v388.e2e.js` 3/3(v387 에서는 0/3). 관련 brief-actions·quote-edit-safety·ui-feedback·dash-reports·consultquote-v384·reviewfix-v387·inquiry-v383·inqpending-v386·mobile-more-tools·정적 검사 통과.

## 2026-10-12 v387 GPT 코드 검토(v377~v386) 고침 — R1~R11 (Claude Cowork, v386 위 — PR 대기)

- Codex 가 `hyeonjang_deploy\review-v377-v386.md` 로 v377~v386 을 검토(Windows 전체 271/271·CI 271/271)하고 R1~R11 을 재현했다. 버전 핀 `hyeonjang-v387-reviewfix`.
- R1(P1) `hjConsultNextOffer` [🧾 견적서 쓰기] — `quoteEditDirty()` 면 '저장하지 않은 견적' 창(계속 편집 = 그 견적·단계 그대로 / 저장 안 하고 새 견적 / 저장하고 새 견적). 전에는 미저장 견적을 그대로 덮었다.
- R2 `hjDayCloseData().promo` = `hjAdCaseRows(14,999)` 에서 남은 곳을 먼저 거르고, 화면에서 4곳 + '외 N곳'. 전에는 4곳을 먼저 잘라 다섯 번째 남은 곳이 빠졌다.
- R3 새 문의 중복 알림을 번호(`dupFor` = 숫자만)에 묶음, `#inqPhone` input 이면 옛 알림을 지움.
- R4 문의 접수일 `p.inquiryAt`(새 문의·홈페이지 리드·카카오 문의) + 메모 첫 줄 '[문의 접수] YYYY-MM-DD'(`HJ_INQ_DATE_RE`)를 `projLastActivity` 에 — 방금 받은 문의가 바로 방치 현장에 들지 않음. toLocaleString 날짜는 파싱하지 않음.
- R5 일괄 완료 확인 창 '아래 준공일로' + 날짜마다 (이전 준공일/마지막 활동일/오늘), 토스트 '확인 창의 날짜'. R6 정리 사진만 있으면 '모두 정리·청소 사진이라 뺐어요' + [📂 사진 보기]. R7 홍보 도움말에 만물 웹(사례 내보내기·웹 게시 표시) 따로. R8 '문의 경로 입력 N곳 · 미입력 M곳'. R9 카카오맵 원고의 보양·정리 단정 → 대괄호 자리.
- R10 `hjInquiryPending` — 💰(`HJ_INQ_MONEY_RE`)·세금 자동·AS 방문 일정은 상담 일정으로 안 침. R11 `setStage` 가 현장을 못 찾으면 `__clPass` 를 지우고, `hjDoneDateView` 는 저장 때 현장을 다시 확인(없으면 멈춤).
- leadsrc-v379(문구)·donemany-v381(확인 창 문구) 검사 갱신. 새 `tests/reviewfix-v387.e2e.js` 7/7(v386 에서는 0/7). v377~v386 새 검사 10개·관련 16개·정적 검사 통과.
- 참고: Windows 전체 실행에서 multi-tab-guard·snapshot-restore-guard 가 동시 3 부하에서 한 번 실패 후 단독 재실행 통과(이번 변경과 무관한 파일, 대기 시간 경합 추정 — 아직 고치지 않음).

## 2026-10-12 v386 대시보드 [📞 새 문의 받기] · 상담 일정 안 잡힌 문의 (Claude Cowork, v385 위 — PR 대기)

- v383 새 문의 창은 더보기 안에만 있어 통화 중에 찾기 어려웠고, 문의를 받아 놓고 상담 일정을 안 잡은 곳이 보이지 않았다. 버전 핀 `hyeonjang-v386-inqpending`.
- 대시보드 '✅ 오늘 현장 업무' 버튼 줄 맨 앞 `#dashboardInquiryOpen` [📞 새 문의 받기]. 그 위 `hjInquiryPendingHtml()` — `hjInquiryPending()`: 상담 단계·보관 아님·고객 번호 있음·[문의 접수]/[홈페이지 상담 리드] 메모 또는 kakaoLead, 오늘 이후 일정 없음 → '📥 상담 일정 안 잡힌 문의 N곳' + 첫 곳 `[data-inqsched]` [🗓 일정 잡기](#view 클릭 위임 → 다음 작업일 10:00 상담·실측).
- `openScheduleEdit(id,draft,link)` 의 `link.title` — 미리 채운 새 일정이 '📄 일정 복사'로 보이지 않게(v383 문의 다음·v386 일정 잡기는 '🗓 상담·실측 일정'). inquiry-v383 검사에 제목 확인 추가.
- 새 `tests/inqpending-v386.e2e.js` 2/2(v385 에서는 0/2). 관련 mobile-operations·schcopy-v361·asvisit-v365·case-pack·dash-reports·consultquote-v384·inquiry-v383·정적 검사 통과.

## 2026-10-12 v385 '만물 웹' 홍보 칩 → 📰 사례 내보내기 · 웹 게시 표시 (Claude Cowork, v384 위 — PR 대기)

- v377 의 만물 웹 칩은 '사례 재료' 원고 창을 열었지만, 홈페이지 사례의 실제 길은 v321 📰 사례 내보내기(사진 선택·6항목·EXIF 제거 ZIP)다. 웹에 올린 뒤 ✓ 를 남길 곳도 없었다. 버전 핀 `hyeonjang-v385-casewebmark`.
- 클릭 위임 `data-adcase==='web'` → `casePackView(현장)`(광고 탭 🏁·현장 준공 관리 둘 다). 다른 채널은 그대로 원고 창.
- 사례 내보내기 바닥 버튼 `[🏠 웹 게시 표시]` → adPosts 에 {ch:'web', project, title:'사례: 동네+단지', memo:'사례 내보내기'} 한 번(`hjCaseWebPosted` — 이미 있으면 '🏠 웹 게시됨 ✓', 더 안 적음) → 🏁 홍보 현황 ✓.
- `tests/adcase-v378.e2e.js` ① 원고 칩을 web → naverplace 로(동작 바뀜). 새 `tests/caseweb-v385.e2e.js` 2/2(v384 에서는 0/2). 관련 case-pack·marketing-safety·photo-refs·adlocal-v377·mobile-more-tools·정적 검사 통과.

## 2026-10-12 v384 상담·실측 끝 → 견적 (Claude Cowork, v383 위 — PR 대기)

- 상담·실측을 다녀와 보고해도 견적은 견적 작성 탭에서 새로 시작해 현장을 다시 골라야 했고, 현장 단계는 '상담'에 그대로 남았다. 버전 핀 `hyeonjang-v384-consultquote`.
- `hjConsultNextOffer(s,back)` — 제목에 상담·실측(`HJ_CONSULT_RE`)이 든 일정을 진행률 '완료'로 보고(일정표 saveReport · 📋 내 업무 myWorkReport — v366 AS 마무리·v374 다음 공정 창 다음 순서)하고 현장이 상담·실측 단계면 '📐 상담·실측 끝' 창. [🧾 견적서 쓰기] = 상담이면 setStage(1)(`__clPass`), `state.editingQuote` 에 이 현장·제목·주소(place)를 채운 newQuote, 견적 작성 탭. [📐 실측 노트] = measureNote(현장). [나중에]는 아무것도 안 바꿈. 💰·AS 방문 제외.
- 새 `tests/consultquote-v384.e2e.js` 3/3(v383 에서는 0/3). 관련 handoff-v374·asclose-v366·asvisit-v365·delay-v347·quote-edit-safety·quote-flow·measure-note·calc-safety·dayclose-v359·mwmat-v370·정적 검사 통과.

## 2026-10-12 v383 📞 새 문의 받기 · 카카오 챗봇 문의 경로 (Claude Cowork, v382 위 — PR 대기)

- 전화·방문 문의는 현장 추가(이름만) → 고객 칸 → 메모 → 일정을 따로 해야 해서 통화 중 받아 적은 내용이 종이에 남았다. 버전 핀 `hyeonjang-v383-inquiry`.
- 더보기 '고객·영업' 맨 앞 `['inquiry','📞','새 문의 받기']` → `hjInquiryView()` — 고객 이름·연락처·지역(단지 = 현장 이름)·문의 내용·문의 경로. `hjInquiryCreate(d)` 가 현장(상담, 같은 이름이면 ' 2')·📇 연락처(같은 번호 없을 때, tag 고객)·메모 '[문의 접수] 날짜 · 경로'를 만들고, `hjInquiryNext` 에서 [🗓 상담·실측 일정](다음 작업일 10:00)·[📂 현장 열기]. 같은 번호 현장이 있으면 `#inqDup` 로 한 번 알리고 다시 누르면 등록. 이름·연락처 둘 다 없거나 번호가 짧으면 막음.
- `HJ_LEAD_SRC` 에 `kakaoch`(💬 카카오톡 채널), `kakaoLeadApply` 가 만드는 현장에 `leadSrc:'kakaoch'`.
- 더보기 메뉴 계약 125 → **126** — mobile-more-tools(TARGETS `inquiry:['hjInquiryView']`)·mobile-more-sweep·mobile-office-connect·board-v351 갱신. leadsrc-v379 보기 목록에 kakaoch.
- 새 `tests/inquiry-v383.e2e.js` 4/4(v382 에서는 0/4). 관련 메뉴 계약 4개·leadsrc-v379·leadweb-v382·dates-warranty-office·정적 검사 통과.

## 2026-10-12 v382 홈페이지 상담 리드 → 문의 경로 '만물 웹' (Claude Cowork, v381 위 — PR 대기)

- 홈페이지 상담(#lead=)으로 만든 현장은 문의 경로가 분명한데 v379 [문의 경로]가 비어 '모름'으로 셌다. 버전 핀 `hyeonjang-v382-leadweb`.
- `hjLeadCreate` 가 만드는 현장에 `leadSrc:'web'` — 광고 탭 📞 문의 경로·현장 화면 [문의 경로]에 바로 '🏠 만물 웹'. 리드 메모·고객 정보는 그대로.
- 새 `tests/leadweb-v382.e2e.js` 1/1(v381 에서는 0/1). 관련 privacy·leadsrc-v379·정적 검사 통과.

## 2026-10-12 v381 💤 방치 현장 여러 곳 한꺼번에 완료 (Claude Cowork, v380 위 — PR 대기)

- 끝났는데 '상담'에 멈춘 현장이 수십 곳이라 한 곳씩 [✅ 완료로]→날짜 창을 거치기 번거롭다. 버전 핀 `hyeonjang-v381-donemany`.
- 기록 있는 줄마다 `.stpChk` [한꺼번에 완료](빈 현장엔 없음), 사진 분류에 완료·완성·준공(`HJ_STALE_DONE_RE`)이 있으면 `.stpHint` "📷 '완료' 사진 있음". `#stpDoneMany` [✅ 고른 현장 완료 N곳] → confirm(현장 — 날짜 목록) → hjSnapshot → 각 현장 완료·준공일 = 내렸던 준공일 → 마지막 활동일 → 오늘(v380 과 같은 순서), 준공 체크 창은 건너뜀 → 방치 현장 창 다시 그림.
- 새 `tests/donemany-v381.e2e.js` 2/2(v380 에서는 0/2). 관련 donedate-v380·board-v351·health-board·정적 검사 통과.

## 2026-10-12 v380 💤 방치 현장 '✅ 완료로' → 준공일 고르기 (Claude Cowork, v379 위 — PR 대기)

- 2026-10-08 자료: 사진·작업이 끝난 현장 대부분이 '상담' 단계에 멈춰 있다. 방치 현장 창의 [✅ 완료로]는 setStage 를 바로 불러 누른 날(오늘)이 준공일이 되어, 한 달 전 끝난 현장의 보증·AS·홍보 기간이 오늘부터 셌다. 버전 핀 `hyeonjang-v380-donedate`.
- `hjDoneDateView(name,suggest,back)` — 준공일 칸(기본값: 내렸던 준공일 doneAtPrev → 마지막 활동일(사진·일정) → 오늘, 오늘 뒤 막음). [✅ 이 날짜로 완료] = `__clPass` 로 준공 체크 창을 건너뛰고 setStage(완료) 뒤 doneAt 을 고른 날로, doneAtPrev 지움 → 방치 현장 창으로 돌아감. [취소]는 아무것도 안 바꿈.
- 새 `tests/donedate-v380.e2e.js` 2/2(v379 에서는 0/2). 관련 board-v351·health-board·warranty-review·adcase-v378·watchdog·정적 검사 통과.

## 2026-10-12 v379 📞 문의 경로 → 광고 탭 채널별 문의 수 (Claude Cowork, v378 위 — PR 대기)

- 홍보 채널을 늘렸지만 '어느 채널이 실제 손님을 데려오나'는 게시 기록마다 📈 문의 수를 손으로 적어야만 보였다(기록 0건). 버전 핀 `hyeonjang-v379-leadsrc`.
- 현장(고객) 하나에 문의 경로 하나 — `p.leadSrc`(`HJ_LEAD_SRC`: 당근·네이버 지도·카카오맵·인스타·만물 웹·블로그·스레드·소개·다시 맡긴 고객·관리사무소·기타, 모르면 칸 없음). 현장 화면 👤 고객 정보 `select[data-leadsrc]`(view 'change' 위임 → `hjSetLeadSrc`)와 👤 빠른 입력 창 `#cqSrc`(경로만 골라도 저장).
- 광고 탭 `hjLeadSrcHtml()` — 보관 아닌 현장의 경로별 수(많은 순)·앎/모름(`hjLeadSrcStats`). 읽기 전용. 이름 바꾸기·지우기는 현장 안 칸이라 따라간다.
- 새 `tests/leadsrc-v379.e2e.js` 3/3(v378 에서는 0/3). 관련 quickinput-v344·adlocal-v377·adcase-v378·marketing-draft·uiux·mobile-friendly-ui·정적 검사 통과.

## 2026-10-12 v378 📣 사례 홍보를 현장 상세·오늘 마감·이름 바꾸기에 잇기 (Claude Cowork, v377 위 — PR 대기)

- v377 의 홍보 현황은 광고 탭에서만 보였고, 현장 이름을 바꾸거나 지우면 홍보 기록(adPosts.project)이 옛 이름에 남아 ✓ 가 사라졌다. 버전 핀 `hyeonjang-v378-adcase`.
- `hjProjectRefWalk`·`HJ_PROJECT_REF_LABELS`('홍보 기록')·`hjProjectTombstonesOf`·`hjTombBackupEvidence` 에 `adPosts` — 이름 바꾸기는 새 이름으로, 지우기는 '(삭제됨) 이름 · 날짜' 로 남기고 선택 복원이 다시 잇는다.
- 현장 상세 🎉 준공 관리 카드 안 `hjAdCaseLine(p)` — '📣 사례 홍보 ✓ 인스타·당근' + 남은 채널 `[data-adcase][data-adproj]` 버튼(그 현장·채널 원고). 준공 전 현장엔 없음. `hjAdCaseStatus(name)` 한 곳이 광고 탭 현황과 같이 쓴다.
- 🌙 오늘 마감 `d.promo` = 2주 안 완공 현장 중 남은 채널이 있는 곳 → '📣 완공 현장 홍보 — 안 올린 채널 N개'·남은 곳, `[data-dc-ads]` → 광고 탭. 읽기 전용.
- 새 `tests/adcase-v378.e2e.js` 4/4(v377 에서는 0/4). 관련 14개(adlocal-v377·dayclose-v359·delete-due·project-rename·v328-integration·warranty-review·photo-refs 등)·정적 검사 통과.

## 2026-10-12 v377 📣 지역 채널 원고 · 🏁 완공 현장 홍보 현황 (Claude Cowork, v376 위 — PR 대기)

- 대표가 최근 사례를 인스타·당근·네이버 지도·카카오맵·만물 웹에 올리려 할 때, 광고 탭에는 스레드·인스타·메타·블로그만 있어 지역 채널 원고를 매번 손으로 썼고, 어느 현장을 어디까지 올렸는지 볼 곳이 없었다. 버전 핀 `hyeonjang-v377-adlocal`.
- `AD_CH` 에 당근(`daangn`)·네이버 지도(`naverplace`)·카카오맵(`kakaomap`) — `local:true` — 와 만물 웹(`web`)을 더함(칩 8개). `adDraftText` 지역 갈래: 짧은 '소식'(작업 전·한 일·마무리 + 상담 안내, 회사 전화, 가격·보증 기간·고객 정보 없음). 만물 웹은 사례 담당(GPT·Claude)에게 넘길 '사례 재료' 6줄.
- 광고 탭 맨 위 `hjAdCaseHtml()` — 60일 안 완공(doneAt, 보관 제외) 최근 4곳마다 다섯 채널(`HJ_AD_CASE_CH` 인스타·당근·네이버 지도·카카오맵·만물 웹) 중 올린 곳 ✓·남은 칩. 남은 칩 `[data-adcase][data-adproj]` → `adDraftOpen(ch, 현장)`. 원고 창 [게시 기록에 추가]·[＋ 게시 기록](현장 선택 `#adProj`)이 기록 안에 `project` 를 남김(최상위 키 변화 없음, 현장 안 고르면 칸 없음).
- 원고 창 사진 수는 '정리·청소' 분류 사진(`HJ_AD_SKIP_PHOTO_RE`)을 뺀다 — 대표 지시(2026-10-11, 홍보 사진에서 정리 사진 제외).
- 새 `tests/adlocal-v377.e2e.js` 4/4(v376 에서는 0/4). 관련 marketing-draft·marketing-safety·health-board·mobile-more-tools·mobile-more-sweep·office-ops-conversion·정적 검사 통과.

## 2026-10-10 v376 현장 AS 카드 줄 배치 (Claude Cowork, v375 위 — PR 대기)

- v367 패치가 PC 에 두 번 고쳐 올라가는 사이 Codex 가 앞선 판을 적용해, 현장 화면 AS 카드 줄 배치 고침이 PR 에 빠졌다(390px 폰에서 📅·✏️·상태·🗑 버튼 4개가 글 칸을 한 글자 폭으로 밀어 '욕/실/실/리…'로 꺾였다). 버전 핀 `hyeonjang-v376-ascard`.
- 카드 줄 `.asCardRow` flex-wrap, 글 칸 `flex:1 1 160px`, 버튼들을 `.asCardCtl` 한 묶음(margin-left:auto, flex-wrap) — 좁으면 버튼 묶음이 글 아래 줄로 내려간다. `tests/asview-v367.e2e.js` ② 에 글 칸 150px 이상·줄 4개 검사를 되살림. 저장 칸 변화 없음.

## 2026-10-10 v375 👷 팀원 주간 현황 (Claude Cowork, v374 위 — PR 대기)

- 일정표·달력은 날짜별이라 '이번 주 김타일은 며칠·어디, 비는 날은'을 사람 기준으로 보려면 하루씩 넘겨 봐야 했다. 버전 핀 `hyeonjang-v375-crewweek`. 저장 없음(읽기 전용).
- `hjCrewWeekData(kind)` — `hjSchShareRange('week'|'nextweek')` 월~일, 사람 = 👷 팀원 연락처(`hjTeamContacts`) + 그 주 일정 담당 이름. 사람마다 `hjSchShareDays(from,to,'',null,name)`(그날 시작하는 것 먼저, 여러 날 공정의 이어지는 날 포함, 💰·세금 자동 제외 — v356 규칙) → byDate·work(일한 날 수)·sites·empty(월~토 빈 날)·clashDates(`scheduleConflicts().crewClashes`). noCrew = 담당 없는 일정 수.
- `hjCrewWeekView(kind,back)` '👷 팀원 주간 현황' `#crewWeek`: [이번 주]/[다음 주] `.cwRange`, 사람 카드 `.cwPerson`(요약 `.cwSum`, 겹침 `.cwClash`, 7칸 `.cwCell`/`.cwJob`, 팀원 연락처 없음 표시), 일한 날이 있으면 `.cwShare` [📤 이름 일정 보내기] → `hjSchShareView({kind,crew,back})`.
- 더보기 '현장·시공' `['crewweek','👷','팀원 주간 현황']` → **메뉴 계약 124 → 125**(mobile-more-tools·mobile-more-sweep·mobile-office-connect·board-v351 갱신).
- 새 `tests/crewweek-v375.e2e.js` 3/3(v374 에서는 0/3). 메뉴 계약 4개 + 관련 6개(schshare-v356·percrew-v360·crewclash-v362·crew-v357·uiux·mobile-friendly-ui)·정적 검사 통과(별도 포트 사본).

## 2026-10-10 v374 공정 완료 → 다음 공정 담당에게 알리기 (Claude Cowork, v373 위 — PR 대기)

- 한 공정이 끝나면 다음 공정 팀에게 '끝났으니 예정대로'·전달 사항을 따로 전화·문자로 알렸다. 버전 핀 `hyeonjang-v374-handoff`. 새 최상위 키 없음 — 끝난 일정에 `handoffAt`(보낸 날)만.
- `hjHandoffNext(s)` — 같은 현장, 완료 보고 전, 세금 자동·AS 방문·`HJ_PLAN_SKIP_RE`(💰·AS 방문·상담·실측) 제외, s 뒤(날짜가 뒤거나 같은 날 더 늦은 시간) 중 가장 이른 일정. s 가 상담·실측·💰·AS 면 null. `hjHandoffText(s,n)` — 끝난 공정·다음 날짜/시간/이름·주소(`hjSchShareAddr`)·전달 사항(보고 `issue`). 고객 이름·전화 없음.
- `hjHandoffOffer(s,back)` — 보고 진행률 '완료'이고 다음 공정이 있으면 '🔨 다음 공정에 알리기' 창 `#handoff`/`#hoText`: 다음 공정 담당의 👷 팀원 번호(`hjCrewPhone`)가 있으면 [✉️ 담당에게 문자](`hjSmsGo(hjSmsUrl(phones,text))`)·[💬 카톡], 없으면 [💬 카톡]·[📋 복사](`coworkCopy`)·[나중에]. 보내면 `s.handoffAt = 오늘`. 자동 발송 없음.
- 입구: `saveReport`(→ `if(!hjAsCloseOffer(s))hjHandoffOffer(s)`) · `myWorkReport`(AS 마무리 → 다음 공정 → 내 업무 순). AS 방문 일정은 AS 마무리 창(v366)이 먼저.
- 새 `tests/handoff-v374.e2e.js` 4/4(v373 에서는 0/4). 관련 13개(asclose-v366·asvisit-v365·my-work·dayclose-v359·delay-v347·mobile-operations·watch-card·multiday-v354·matissue-v372·mwmat-v370·schedule-safety·crew-v357·v331-follow)·정적 검사 통과(별도 포트 사본).

## 2026-10-10 v373 발주 점검 (Claude Cowork, v372 위 — PR 대기)

- 자재를 쓰는 공정이 다가오는데 발주를 했는지는 기억에 맡겼다. 버전 핀 `hyeonjang-v373-matplan`. 새 최상위 키 없음 — 일정 레코드 안 `matNone`(자재 없음 표시)만.
- `HJ_MAT_TRADE_RE`(타일·도배·벽지·마루·장판·바닥재·목공·몰딩·도장·페인트·설비·욕실·주방·싱크·조명·창호·샷시·섀시·필름·방수·중문·가구·도어) · `hjMatPlanRows(project,days=7)` = 오늘~+7일에 시작하는 그런 일정 중 이은 납품(`o.schId`) 없음 — `hjMatSchOk` 밖(💰·AS·세금)·완료 보고·`matNone` 제외.
- 🚚 납품 확인 창: '📋 발주 점검' 칩(있을 때만)·칸 `.mpRow` — `.mpAdd` [🚚 납품 예정](`hjMatEdit(null,{project,schId,back})`)·`.mpNone` [자재 없음](그 일정 `matNone = true`). 🌙 오늘 마감 `d.matPlan` → `[data-dc-matplan]` 줄(납품 칸은 미입고나 발주 점검이 있을 때).
- 새 `tests/matplan-v373.e2e.js` 3/3(v372 에서는 0/3). 관련 12개(dayclose-v359·matdue-v368·matsched-v369·mwmat-v370·matask-v371·matissue-v372·my-work·schcopy-v361·uiux·mobile-friendly-ui·crewclash-v362·mobile-more-sweep)·정적 검사 통과(별도 포트 사본).

## 2026-10-10 v372 입고 문제 → 교환·추가 납품 (Claude Cowork, v371 위 — PR 대기)

- 받은 자재가 파손·부족·다른 물건이어도 '입고 ✅'로 끝나 기록이 없었고 교환 요청은 기억에 맡겼다. 버전 핀 `hyeonjang-v372-matissue`. 새 최상위 키 없음 — 납품 기록에 `issue`(문제 글)·`issueAt`·`issueDone`.
- `hjMatState` — `recvAt` 있고 `issue` 있고 `issueDone` 없으면 `{k:'issue', t:'⚠ 입고 문제 — …'}`. `HJ_MAT_RANK` late 0 · **issue 1** · today 2 · soon 3 · nodate 4 · recv 5. `hjMatAskText` issue 문안 '받은 자재에 문제가 있습니다: … / 교환·추가 납품 일정을 알려 주세요'.
- `hjMatIssueSave(id,text)`(입고 안 됐으면 오늘로 입고 + 문제, issueDone 지움) · `hjMatIssueDone(id)` · `hjMatIssueView(id,back)` '⚠ 자재 문제' 창(`#miText` — 빈 글 막음, [📷 입고 사진] = `hjMyWorkPhoto(현장,'자재 입고 거래처')`).
- 입구·표시: 📋 내 업무 받을 자재 카드 `[data-mw-matissue]` [⚠ 문제 있음] · 🚚 납품 확인 창 '⚠ 문제' 칩(있을 때만), 문제 줄 `.mdFix` [✅ 해결]·`.mdAsk`·`.mdIssue`, 해결된 입고 줄 '입고 문제 해결 날짜' · 고치기 창 `#meIssue`(받은 기록만, 글이 바뀌면 issueAt 새로·issueDone 지움, 비우면 셋 다 삭제) · 🔔 `briefExtraItems` '자재 입고 문제 N건'(action matdue) · 현장 칸 머리 '· 문제 N건', 문제 줄 `[data-matask]`·`[data-matfix]` [✅ 해결](위임 등록).
- 새 `tests/matissue-v372.e2e.js` 5/5(v371 에서는 0/5). 관련 12개(matdue-v368·matsched-v369·mwmat-v370·matask-v371·my-work·dayclose-v359·brief-actions·pjsched-v364·uiux·mobile-friendly-ui·mobile-operations·order-materials)·정적 검사 통과(별도 포트 사본).

## 2026-10-10 v371 늦은 납품 → 거래처 확인 문자·전화 (Claude Cowork, v370 위 — PR 대기)

- 납품일이 지났거나 오늘인데 안 들어오면 거래처 번호를 따로 찾아 전화·문자를 했다. 버전 핀 `hyeonjang-v371-matask`. 새 최상위 키 없음 — 납품 기록에 `askedAt`(마지막 문의일), 📇 `state.suppliers` 에 번호 기억(기존 칸).
- `hjMatAskText(p,o)` 상황별 문안(late·today·soon·nodate — 거래처·현장·주소·품목, 고객 이름·전화 없음). `hjMatAsk(id,back)` '📞 거래처 확인' 창: `#maPhone`(`hjMatSupPhone` — 📇 거래처 번호), `#maText` → [✉️ 확인 문자](`hjSendSms`)·[📞 전화](`hjTelGo` — 번호 없으면 막음)·[← 뒤로]. 누르면 그 기록 `askedAt = 오늘`, 번호가 바뀌었으면 거래처 갱신, 없던 거래처는 추가(`matSupplierUrl` 쇼핑몰 제외). 자동 발송 없음.
- 입구: 🚚 납품 확인 창 줄 `.mdAsk` 📞(입고 전만, 줄에 `.mdAsked` '📨 11/5(목) 문의') · 현장 '🚚 자재 납품' 칸 `[data-matask]`(지남·오늘 줄만, 위임 등록).
- 새 `tests/matask-v371.e2e.js` 4/4(v370 에서는 0/4). 관련 15개(matdue-v368·matsched-v369·mwmat-v370·order-materials·recv-entry·uiux·mobile-friendly-ui·pjsched-v364·dayclose-v359·brief-actions·calc-flow·calc-safety·ledger-roundtrip·materials·privacy)·정적 검사 통과(별도 포트 사본).

## 2026-10-10 v370 현장에서 자재 받기 (Claude Cowork, v369 위 — PR 대기)

- 자재는 현장에 있는 팀원이 받는데 입고 확인은 대표가 사무실 화면에서만 눌렀고, 팀 공유 글에는 그날 자재가 들어온다는 말이 없었다. 버전 핀 `hyeonjang-v370-mwmat`. 새 저장 칸 없음.
- `hjMatDueOn(projects,ymd,withLate)` — 그 현장들의 미입고 중 납품일 = ymd(withLate 면 ≤ ymd). 📋 내 업무(`myWorkView`)에 오늘 일정 현장(`hjMyWorkSchedules(today)`)의 오늘·지난 미입고를 '🚚 오늘 받을 자재 N' 카드 `[data-mw-mat]` + `[data-mw-matrecv]` [✅ 받았어요](→ `hjMatReceive(id,true)` 그 기록 recvAt 만, `myWorkView({refresh:false})`). 받을 게 없거나 오늘 일정이 없으면 칸 없음.
- 📤 팀 일정 공유 글(`hjSchShareText`) — 날마다 일정 줄 뒤에 `hjMatShareLines(day,today)` '  🚚 자재 도착 예정 — 현장: 거래처 · 품목'(그날 일정 현장의 그날 납품, 그날이 오늘이면 지난 미입고도 '(지난 납품, 아직 입고 확인 안 됨)'). 담당별·현장별 좁히기를 그대로 따른다. 고객용 글(`hjCustSchedText`)·캘린더 파일에는 넣지 않는다.
- 새 `tests/mwmat-v370.e2e.js` 4/4(v369 에서는 2/4 — 칸 없음·저장본 불변은 원래도 참). 관련 16개(my-work·schshare-v356·percrew-v360·custsched-v363·mobile-operations·dayclose-v359·matdue-v368·matsched-v369·crew-v357·multiday-v354·uiux·mobile-friendly-ui·watch-card·schcopy-v361·crewclash-v362·brief-actions)·정적 검사 통과(별도 포트 사본).

## 2026-10-10 v369 공정 일정 ↔ 자재 납품 (Claude Cowork, v368 위 — PR 대기)

- 공정 날 아침에야 '자재가 안 왔다'를 알았다. 그 일정에 쓸 자재가 아직 입고 확인 안 됐으면 일정 줄에 '🚚 미입고 N'. 버전 핀 `hyeonjang-v369-matsched`. 새 최상위 키 없음 — 납품 기록에 선택 칸 `o.schId`(공정 잇기)만 더한다.
- `hjMatForSched(s,ymd)` = 같은 현장 미입고 중 (`o.schId === s.id`) 또는 (안 이었거나 이은 일정이 지워졌고 `due ≤ max(s.date, ymd)`). 다른 일정에 이은 것·날짜 미정 제외. `hjMatSchOk` — 💰 수금·AS 방문(`hjIsAsVisitSched`)·세금 자동·현장 없는 일정은 보지 않는다. `hjMatBadge(s,ymd)` → `[data-matwarn]` '🚚 미입고 N'(title 에 거래처·품목).
- 표시: 📋 내 업무 카드 `.mwMeta`(완료 보고 전만) · 대시보드 오늘/다가오는 일정 칩(루틴 제외) · 🌙 오늘 마감 내일 일정 줄 · 현장 '🗓 이 현장 일정' 줄. 모두 읽기 전용.
- 잇기: 일정 ⋯ `schMoreView` 에 `data-act="mat"` [🚚 이 공정 자재 납품 예정](현장 일정만, 설명에 '이은 납품 N건 · 미입고 M건') → `hjMatEdit(null,{project,schId})` — 예정일 기본 = `hjMatDueFor`(공정 전 작업일, 오늘보다 앞이면 오늘). `hjMatEdit` 에 `#meSch` '어느 공정용 (선택)'(`hjMatSchOptions` — 그 현장의 보고 전·끝나는 날 오늘 이후 일정), 고르면 손대지 않은 예정일만 그 공정 전 작업일로. 비우면 `schId` 삭제. 🚚 납품 확인 창 줄에 `.mdSch` '🔨 도배 11/10(화)용'.
- 일정 ⋯ 메뉴 계약이 바뀌어 schcopy-v361·schshare-v356 의 메뉴 목록 검사에 'mat' 추가.
- 새 `tests/matsched-v369.e2e.js` 5/5(v368 에서는 1/5 — ⑤ 저장본 불변은 원래도 참). 관련 20개(dayclose-v359·my-work·matdue-v368·pjsched-v364·dash-reports·brief-actions·schcopy-v361·schshare-v356·crew-v357·crewclash-v362·schedule-safety·mobile-operations·watch-card·uiux·mobile-friendly-ui·multiday-v354·custsched-v363·asvisit-v365·mobile-more-sweep)·정적 검사 통과(별도 포트 사본).

## 2026-10-10 v368 🚚 자재 발주 → 납품 확인 (Claude Cowork, v367 위 — PR 대기)

- 발주 문자는 만들었지만 보낸 발주가 언제 들어오는지·들어왔는지 기록이 없어, 공정 날 아침에 '타일 왔나?'를 전화로 확인했다. 버전 핀 `hyeonjang-v368-matdue`. 새 최상위 키 없음 — 현장 레코드 안 `p.matOrders`(workOrders 와 같은 방식, `projectBackupSafe` 로 그대로 저장, `portalBuild` 는 고른 칸만이라 고객 페이지에 안 실림).
- 기록: `{id, sup, items:[{name,spec,qty,unit}], due 납품 예정일, at 발주일, recvAt 입고 확인일('' = 미입고), memo}`. `hjMatRecord(project,{sup,items,due,memo})` — 같은 거래처·날짜·품목의 미입고 기록이 있으면 새로 만들지 않고 `{dup:true}`. `hjMatReceive(id,on)` 입고 확인/취소(오늘 날짜). `hjMatState` → late/today/soon(D-n)/nodate/recv, `hjMatAll(project)` 그 순서로 정렬, `hjMatPending(limit)` 미입고·납품일 ≤ limit. 품목 줄 `HJ_MAT_LINE_RE`('이름 × 수량단위').
- 입구: 📦 발주 문자 화면 카드 `.moRec` [🚚 납품 확인에 올리기](현장 있는 묶음만 — 작업실 재고 발주는 버튼 없음) · 현장 화면 `[data-pjmat]` 칸(기록이 있거나 시공 단계, 기다림 4줄 + `[data-matrecv]` ✅ 입고·`[data-matadd]`·`[data-matview]`, 위임 등록) · `hjMatView(project?,back?)` 창(칩 지남/오늘/예정/미정, `.mdRecv`·`.mdUndo`·`.mdEdit`, + 추가) · `hjMatEdit(id|null,{project,back})`(고치기·🗑 삭제·추가, 거래처나 품목 없으면 저장 안 함) · 🔔 `briefExtraItems` '🚚 납품 확인 N건 · 지남 M건'(action `matdue`) · 🌙 오늘 마감 `d.mat`(내일까지 미입고) + `[data-dc-mat]` · 더보기 '현장·시공' `['matdue','🚚','납품 확인']` → **메뉴 계약 123 → 124**(mobile-more-tools·mobile-more-sweep·mobile-office-connect·board-v351 갱신). 자동 발송 없음.
- 새 `tests/matdue-v368.e2e.js` 6/6(v367 에서는 0/6). 메뉴 계약 4개 + 관련 20개(action-search·asview-v367·brief-actions·calc-safety·crewclash-v362·dayclose-v359·order-materials·recv-entry·site-bom·pjsched-v364·as-record·project-rename·apartment-units·apartment-manage·uiux·mobile-friendly-ui·completion-links·health-board·dash-reports·v219-operations)·정적 검사 통과(별도 포트 사본).
- 검사 방식 변경(대표와 합의 2026-10-10): Codex 는 버전마다 새 검사 + 관련 검사 + 정적 검사만 돌리고 push. 전체 검사는 GitHub CI(push 마다 자동)와 Claude 컨테이너가 맡고, Windows 전체 검사는 병합 직전에 한 번.

## 2026-10-09 v367 AS 방문 일정 한눈에 (Claude Cowork, v366 위 — PR 대기)

- AS 기록에는 '방문 2026-11-06' 날짜만 보여 시간·담당·보고 여부는 일정표에서 찾아야 했고, 방문을 아직 안 잡은 AS 가 묻혔다. 버전 핀 `hyeonjang-v367-asview`. 저장 없음(읽기 전용).
- `hjAsVisitSched(a)`(visitSchedId 가 지금 일정에 있을 때만)·`hjAsVisitLine(a)` → 있으면 `{kind:'set'}` '📅 11/6(금) 10:00 · 👤 김타일'(담당 없으면 '· 담당 미정', 보고 글/진행률 있으면 '· 📋 보고됨'), 없으면 완료 전 AS 만 `{kind:'none'}` '📅 방문 일정 미정'(방문일만 있으면 '11/12(목) — 시간·담당 미정'), 완료 AS 는 null. 지워진 일정을 가리키면 미정. `hjAsUnscheduled(list)`.
- 🔧 AS 관리: 줄마다 `.asmVisitLine`, 머리 칸 '방문 미정 N건'. 현장 화면 AS 카드: `.asCardVisit` + 완료 전 AS 에 `[data-asvisit]` 📅(→ `hjAsVisitPlan`, 위임 셀렉터·핸들러 등록). 카드 줄 `.asCardRow` 는 flex-wrap, 버튼들은 `.asCardCtl` 한 묶음으로 — 390px 폰에서 버튼 4개가 글 칸을 한 글자 폭으로 밀던 것을 막는다(글 칸 150px 이상 검사). 대시보드 `briefExtraItems` '미처리 AS N건 · 방문 미정 M건'. 방문 줄이 보이는 기록은 `hjAsSummary` 에서 '방문 날짜'를 빼서 두 번 쓰지 않는다(방문 줄 없는 완료 AS 는 그대로).
- 새 `tests/asview-v367.e2e.js` 4/4(v366 에서는 1/4 — ④ 저장본 불변은 원래도 참). 관련 17개(as-record·health-board·dates-warranty-office·project-rename·completion-links·warranty-link·brief-actions·dash-reports·asvisit-v365·asclose-v366·uiux·mobile-friendly-ui·pjsched-v364·custsched-v363·v331-follow·delete-guard·watch-card)·정적 검사 통과(별도 포트 사본).

## 2026-10-09 v366 AS 방문 보고 → AS 기록 마무리 (Claude Cowork, v365 위 — PR 대기)

- AS 방문 일정에 작업 보고를 저장해도 AS 기록은 '접수' 그대로라, 처리 내용·사진·완료를 🔧 AS 관리에서 다시 적고 고객 완료 안내도 따로 썼다. 버전 핀 `hyeonjang-v366-asclose`. 새 최상위 키 없음(AS 기록의 `status`·`fix`·`photos` 는 v329 칸).
- `hjAsForSched(s)` = `s.asId` 의 AS, 없으면 `visitSchedId === s.id` 인 AS(v331 옛 방문 일정). `hjAsCloseOffer(s,back)`: 그 AS 가 완료 전이고 보고에 글/진행률이 있으면 '🔧 AS 기록 마무리' 창 — `#acFix`(이미 적힌 `fix`, 없으면 보고 글)·`#acPhotos`(그날 `reportPhotos(s)` 중 아직 연결 안 된 사진을 `hjFileRef` 로, 기본 체크) → [✅ AS 완료로 저장](status done)·[처리중으로 저장](doing)·[나중에](아무것도 안 바꿈). 누르는 순간 AS 가 바뀌었으면(다른 곳에서 완료 등) 저장하지 않는다.
- 완료로 저장하면 `hjAsDoneAfter` '✅ AS 완료 — 고객 안내': `#adText`(`hjAsDoneText` — 방문 날짜·처리 내용, 고쳐서 보냄) → [✉️ 고객에게 완료 안내](`hjSendSms`, 연락처 없으면 [📋 완료 안내 글 복사])·[🔧 AS 관리]·[닫기]. 자동 발송 없음.
- 입구 두 곳: `saveReport`(일정표 📋 일일 작업 보고, 이미지/PDF 로 저장할 때는 묻지 않음)·`myWorkReport`(내 업무 ✅ 완료 보고 — 끝나면 `myWorkView` 로 돌아감).
- 새 `tests/asclose-v366.e2e.js` 5/5(v365 에서는 0/5). 관련 13개(as-record·asvisit-v365·v331-follow·dayclose-v359·delay-v347·mobile-operations·multiday-v354·my-work·watch-card·health-board·ui-feedback·delete-guard·schedule-safety)·정적 검사 통과(별도 포트 사본). ui-feedback 은 병렬 실행에서 토스트 시간 한 번 흔들림 → 단독 통과.

## 2026-10-09 v365 AS 접수 → 방문 일정·담당 한 번에 (Claude Cowork, v364 위 — PR 대기)

- AS 를 접수하고 방문일을 넣으면 '일정에도 올릴까요?'로 시간·담당 없는 일정만 생겼고, 시간·담당·고객 안내·작업지시는 각각 다른 화면에서 했다. 버전 핀 `hyeonjang-v365-asvisit`. 새 최상위 키 없음(일정 `asId`·AS `visitSchedId`·`visitAt` 은 v331 부터 있던 필드).
- AS 기록 펼침에 `.asmVisit` [📅 방문 일정 잡기/고치기 (날짜·시간·담당)] → `hjAsVisitPlan(asId)`: 이어진 일정이 있으면 `openScheduleEdit(id,null,{asId})`, 없으면 초안(방문일 또는 다음 작업일 `hjShiftWorkDays`·10:00·2시간·'🔧 AS 방문: …'·현장·'AS 접수 날짜 — 증상' 메모)으로 연다. 창 제목 '🔧 AS 방문 일정' — 담당 칩·그날 겹침(v355/v362)이 그대로 붙는다.
- `openScheduleEdit(id,draft,link)`·`saveScheduleEdit(id,isNew,link)`: link.asId 면 새 일정에 `asId`, AS 에 `visitSchedId`, 저장 뒤 `visitAt = 일정 날짜`(v331 날짜 따라가기 다음에 맞춘다). 저장 뒤 `hjAsVisitAfter` 창 '🔧 AS 방문 — 다음 할 일': `#avText`(고객 방문 안내 글 `hjAsVisitText` — 주소·담당 없음, 고쳐서 보냄) → [✉️ 고객에게 방문 안내](`hjSendSms`, 연락처 없으면 [📋 방문 안내 글 복사])·[📋 담당에게 작업지시](`openWorkOrder({schId})` — v357 담당 번호 자동)·[🔧 AS 관리]·[닫기]. 자동 발송 없음.
- `hjCascadeCands` 는 `s.asId` 인 일정을 옮겨도 뒤 공정을 밀자고 묻지 않는다(제목을 'AS 방문' 아닌 것으로 고쳐도). AS 접수 `#asmAdd` 뒤 `asManage(새 id)`로 새 기록을 펼친다.
- 새 `tests/asvisit-v365.e2e.js` 6/6(v364 에서는 0/6). 관련 26개(as-record·v331-follow·ui-feedback·contract-terms·delete-guard·delete-due·restore-delete-safety·health-board·cascade-v353·multiday-v354·dayinfo-v355·schshare-v356·crew-v357·dayclose-v359·percrew-v360·schcopy-v361·crewclash-v362·custsched-v363·pjsched-v364·schedule-safety·schedule-add-prefill·field-issue-more·mobile-more-tools·dates-warranty-office·v219-operations·v328-integration)·정적 검사 통과.

## 2026-10-09 v364 현장 화면 '🗓 이 현장 일정' 칸 (Claude Cowork, v363 위 — PR 대기)

- 현장 화면(`viewProject`)에 일정 칸이 없어, 이 현장이 언제 무엇을 하는지 보려면 일정표로 가서 찾아야 했다. 고객 카드 다음, AS 기록 앞에 `[data-pjsched]` 칸. 버전 핀 `hyeonjang-v364-pjsched`. 저장 없음(목록은 읽기만).
- 남은 일정 = 이 현장·`_taxAuto` 아님·완료 보고 없음·끝나는 날(`hjSchSpan`) 오늘 이후(💰 수금 일정은 대표용이라 포함), 날짜·시간순 8줄 `[data-pjschrow]` — '11/4(수)~11/6(금) 타일 · 2/3일째 · 👤 김타일', 줄마다 `[data-schedit]`(기존)·`[data-schcopy]`(v361 복사). 넘치면 '외 N건 — 일정표에서 보기'(`data-gosch`). 칸은 일정이 있거나 실측·시공 단계일 때만(상담·완료 단계에 일정이 없으면 숨김), 비면 안내 한 줄.
- 아래 `[data-pjschadd]`(activeProject = 이 현장 → '+ 일정 추가' 미리 채움)·`[data-custsched]`(v363)·`[data-pjshare]`(`hjSchShareView({kind:'week',project})`). 위임 셀렉터·핸들러에 `schcopy·pjschadd·pjshare` 등록.
- 새 `tests/pjsched-v364.e2e.js` 4/4(v363 에서는 1/4 — ④ 저장본 불변은 원래도 참). 관련 12개(custsched-v363·schcopy-v361·apartment-units·apartment-manage·project-rename·as-record·brief-actions·completion-links·warranty-link·mobile-friendly-ui·uiux)·정적 검사 17개 통과(별도 포트 사본).

## 2026-10-09 v363 🗓 고객 공사 일정 안내 (Claude Cowork, v362 위 — PR 대기)

- 고객이 가장 자주 묻는 "다음엔 뭐 해요, 언제 와요?" — 📤 일정 공유(v356)는 팀원용(고객 이름 빼고 담당·주소·내부 메모)이라 고객에게 그대로 보낼 수 없었다. 버전 핀 `hyeonjang-v363-custsched`. 저장 없음.
- `hjCustSchedRows(현장)` 읽기 전용: 그 현장 일정 중 `hjPrepOtherOk`(💰·세금 자동 제외)·완료 보고 없음·끝나는 날(`hjSchSpan(s).to`)이 오늘 이후, 날짜·시간순. `hjCustSchedText(p,rows)` — '○○ 공사 일정 안내', 고객 이름, '· 11/4(수)~11/6(금) 타일'(여러 날은 시작~끝, 하루짜리는 시간 포함), 15건까지, '일정이 바뀌면 바로 다시 알려드리겠습니다.' **담당 팀원·주소·메모·💰·다른 현장·'(N일차 시작)' 꼬리표는 넣지 않는다.** 남은 일정이 없으면 그렇게 말한다.
- `hjCustSchedView(현장, back)` — 글상자(고칠 수 있음) + [✉️ 고객에게 문자](`hjSendSms`, 고객 번호 있을 때만; 없으면 안내 한 줄)·[💬 카톡으로 공유]·[📋 복사]. 자동 발송 없음.
- 입구: 현장 화면 고객 카드 `[data-custsched]`(위임 셀렉터·핸들러 등록) · 📤 공유 창에서 현장을 골랐을 때 `#shCust`(‹ 뒤로 = 같은 공유 창).
- 새 `tests/custsched-v363.e2e.js` 3/3(v362 에서는 0/3). 관련 schshare-v356·percrew-v360·crew-v357·brief-actions·as-record·mobile-friendly-ui·uiux·apartment-units·project-rename·dash-cards·정적 검사 17개 통과(별도 포트 사본).

## 2026-10-09 v362 👷 담당 겹침 — 같은 팀원이 같은 시간 두 곳 (Claude Cowork, v361 위 — PR 대기)

- v357 로 담당을 적게 되자 '김타일을 타일 현장(9~17시)과 조명 현장(13시)에 동시에' 같은 이중 배정이 생길 수 있는데, 🔍 일정 점검은 사람을 모르고 시간만 봤다(다른 팀원 두 명이 같은 시간에 다른 현장에 가는 정상 배치도 '시간 겹침'). 버전 핀 `hyeonjang-v362-crewclash`. 저장 없음.
- `hjCrewClash(a,b)` — 두 일정 담당(`hjCrewList`)에 같은 사람이 있고 `schedTimeRange` 가 겹치거나 어느 한쪽에 시간이 없으면(하루짜리) 겹친 이름 배열.
- `scheduleConflicts()` 에 `crewClashes:[{date,a,b,names}]`(v355 이어지는 날 포함, `hasIssue` 에 포함). **두 일정 모두 담당이 있으면 사람 기준** — 같은 사람이면 담당 겹침, 다른 사람이면 시간이 겹쳐도 충돌 아님. 한쪽이라도 담당이 없으면 예전 '시간 겹침' 그대로(담당을 전혀 안 쓰면 결과 동일 — 검사 ④). `scheduleCheck` 에 '👷 담당 겹침 N건' 묶음(`[data-crewclash]`, 시간 없으면 '종일'), 반환값에 `담당겹침`.
- 일정 창 '그날 다른 일정'(v355 `hjSchDayInfoHTML(날,자기id,form)`) — 지금 폼의 시간·작업 시간·담당 기준으로 겹치는 줄에 '⚠ 이름 겹침'(`li[data-crewclash]`, 위로 올림), 머리에 '👷 담당 겹침 N'. 날짜·시간·작업 시간·담당 입력과 팀원 칩 클릭에서 다시 그린다.
- 🌙 오늘 마감(v359) `hjDayCloseData().clashes` = 내일 담당 겹침 → 요약 칩 '담당 겹침 N'·내일 일정 아래 `[data-dc-clash]` 줄 + `[data-dc-check]`(🔍 일정 점검).
- 새 `tests/crewclash-v362.e2e.js` 4/4(v361 에서는 0/4). 관련 8개(dayinfo-v355·dayclose-v359·crew-v357·schcopy-v361·schedule-safety·field-issue-more·my-work·multiday-v354)·정적 검사 17개 통과.

## 2026-10-09 v361 📄 일정 복사 (Claude Cowork, v360 위 — PR 대기)

- 같은 작업을 다른 날에 또 잡을 때(같은 현장·시간·인원·담당·메모) 처음부터 다시 적었다. 일정 ⋯(`schMoreView`)에 [📄 일정 복사](`data-act="copy"`, 팀에 공유 다음) → `hjScheduleCopy(id)` → `openScheduleEdit(null, hjScheduleCopyDraft(원본))` — **새 일정 창을 채워 열 뿐, 저장 전엔 아무것도 생기지 않는다**(제목 '📄 일정 복사'). 버전 핀 `hyeonjang-v361-schcopy`.
- `openScheduleEdit(id, draft)` — 둘째 인자가 있으면 그 값으로 새 일정을 채우고 '+ 일정 추가' 의 달력 날짜·보고 있던 현장 미리 채움은 건너뛴다(둘째 인자 없는 기존 호출 6곳은 예전 그대로). 복사본: 날짜 = 다음 작업일(`hjShiftWorkDays(+1)`, 일요일 건너뜀), 제목의 '(N일차 시작)' 꼬리표·공정표 기간 메모(`HJ_RANGE_MEMO_RE`+`HJ_RANGE_TAIL_RE`) 제거, 작업 보고·시작 기록·준비물·일당·캘린더/세금/분할납/AS 표시는 옮기지 않는다(저장은 기존 `saveScheduleEdit` 새 일정 경로).
- 새 `tests/schcopy-v361.e2e.js` 3/3(v360 에서는 1/3 — ③ '+ 일정 추가' 예전 그대로는 원래도 참). `schshare-v356` ④의 ⋯ 메뉴 목록 단정에 'copy' 추가. 관련 10개(schshare-v356·crew-v357·cascade-v353·dayinfo-v355·schedule-safety·schedule-add-prefill·field-issue-more·v331-follow·percrew-v360·dayclose-v359)·정적 검사 17개 통과.

## 2026-10-09 v360 📤 일정 공유 '👥 팀원별로 보내기' (Claude Cowork, v359 위 — PR 대기)

- v357 로 담당을 고를 수 있게 됐지만, 팀원 셋에게 각자 일정을 보내려면 담당을 하나씩 바꿔 가며 세 번 보내야 했다. 공유 창(담당을 고르지 않았고 일정 하나 공유가 아닐 때)에 `#shPerCrew` — 범위·현장 안 담당 이름마다 한 줄: '👤 이름 · N건', `[.shPcSms]`(팀원 연락처 번호가 있을 때, `hjSmsUrl([번호],글)`→`hjSmsGo`)·`[.shPcKakao]`(`kakaoShareText`). 글은 그 사람 담당 일정으로 새로 만든다(`hjSchShareDays(…,crew)`+`hjSchShareText`, 머리 '이번 주 · 이름') — 위 글상자에서 고친 내용은 들어가지 않는다. 담당 없는 일정 수를 한 줄로 알린다. 버전 핀 `hyeonjang-v360-percrew`. 저장 없음.
- 새 `tests/percrew-v360.e2e.js` 3/3(v359 에서는 1/3 — ③ '칸 없음·저장본 불변'은 원래도 참). 관련 schshare-v356·crew-v357·dayclose-v359·mobile-more-sweep·정적 검사 17개 통과.

## 2026-10-09 v359 🌙 오늘 마감 — 하루를 닫을 때 한 화면 (Claude Cowork, v358 위 — PR 대기)

- 같은 요청(운영 편의 계속). 하루 끝에 확인하던 것이 📋 내 업무(완료 보고)·현장 사진(미배정)·일정표(내일·담당)·🔔 알림 문자 네 화면에 흩어져 있었다. 버전 핀 `hyeonjang-v359-dayclose`. 새 저장 키 없음, 메뉴 수 123 그대로(입구는 대시보드·내 업무).
- `hjDayCloseData(오늘)` 읽기 전용: 보고할 일정 = `hjMyWorkSchedules(오늘)`(💰·세금 자동 제외, v354 이어지는 공정 포함) 중 **오늘 끝나는 것**(`hjSchSpan(s).to<=오늘`)이고 `hjSchReported` 가 아닌 것, 여러 날 공정 중간 날은 `ongoing`('내일도 계속'), 오늘 찍은 사진(`f.when` 의 로컬 날짜)·그중 현장 없음, 내일 일정(시작+이어짐), `noCrew`(팀원 연락처가 하나라도 있을 때만, 이어지는 날 제외, 담당 빈 일정), 오늘 접수된 끝나지 않은 AS(`status!=='done'`).
- `hjDayCloseView()` — 요약 칩 줄 `#dcSummary`, 버튼은 기존 화면만 연다: `[data-dc-report]`→`myWorkReport`, `[data-dc-crew]`→`openScheduleEdit`, `[data-dc-prep]`→`prepCheck`, `[data-dc-share]`→`hjSchShareView({kind:'tomorrow',back:hjDayCloseView})`, `[data-dc-notify]`→`scheduleNotify(내일)`, `[data-dc-photos]`→현장 사진 탭, `[data-dc-as]`→`asManage`. 창 자체는 아무것도 바꾸지 않는다(모달 안 버튼은 창을 연 뒤 직접 묶음).
- 입구: 대시보드 '📅 오늘 일정' 머리 `[data-dayclose]`(위임 셀렉터·핸들러 등록) · 📋 내 업무 목록 링크 `#mwClose`.
- 새 `tests/dayclose-v359.e2e.js` 5/5(v358 에서는 0/5). 관련 14개(my-work·mobile-nav-badges·mobile-todo-nav·uiux·multiday-v354·crew-v357·schshare-v356·brief-actions·mobile-operations·mobile-friendly-ui·health-board·dash-reports·dash-cards·mobile-more-sweep)·정적 검사 17개 통과.

## 2026-10-09 v358 더보기 메뉴에 📤 일정 공유 (Claude Cowork, v357 위 — PR 대기)

- v356 일정 공유가 일정 탭·일정 ⋯·알림 문자 창에서만 열려, 대시보드나 다른 탭에서 '팀에 이번 주 일정 보내기'를 찾기 어려웠다. 더보기 현장·시공에 `['schshare','📤','일정 공유']`(🕒 공정 지연 점검 다음) → `moreActionHandler` `hjSchShareView()`(오늘 범위로 열림), `MORE_HELP.schshare` 검색어. 버전 핀 `hyeonjang-v358-moreshare`.
- **행동 계약 122 → 123**: `mobile-more-tools`(TARGETS `schshare:['hjSchShareView']`)·`mobile-more-sweep`·`mobile-office-connect`·`board-v351`(메뉴 수 단정) 갱신. 네 검사 + schshare-v356·crew-v357 통과.

## 2026-10-09 v357 👷 일정 담당 팀원 + 연락처 '팀원' (Claude Cowork, v356 위 — PR 대기)

- 대표 "PC 종료하지 말고 개발 진행"(운영 편의 계속). 일정에는 인원 '수'만 있어 누가 어느 현장에 가는지 일정표에 없었고, v356 공유도 '그 사람 일정'을 골라 줄 수 없었다. 버전 핀 `hyeonjang-v357-crew`. **최상위 저장 키 41개 그대로** — 일정 항목 안 `crew`(쉼표로 나눈 이름 글자), 연락처 항목 안 `team`(true, 해제하면 키를 지움).
- 도우미 `hjCrewList`(`HJ_CREW_SPLIT_RE` 쉼표·전각 쉼표·가운뎃점·빗금, 앞뒤 공백·중복 제거, 이름 20자·10명까지)·`hjCrewText`·`hjTeamContacts`·`hjCrewPhone(이름)`(팀원 연락처에서 같은 이름의 번호).
- 연락처 수정 창 [👷 팀원] 체크박스, 목록에 '👷 팀원' 배지(`[data-conteam]`). **`saveContactEdit` 이 기존 항목에 폼 칸만 덮도록 고쳤다** — 예전엔 새 객체로 갈아 끼워 폼에 없는 칸(카카오 문의의 `tag:'고객'`·`email`)이 지워졌다(일정 수정에서 고쳤던 것과 같은 결함).
- 일정 창 '담당 팀원' `#schCrew` + 팀원 칩 `.schCrewChip`(누르면 넣고/빼고, `aria-pressed`, 44px; 팀원이 없으면 안내 한 줄). `saveScheduleEdit` 의 덮는 칸에 `crew`. 보이는 곳: 일정표 `[data-schcrew]`·대시보드 오늘 일정 `[data-dashcrew]`·📋 내 업무 카드 머리·🔔 알림 문자 작업자 글 '담당:'·`buildICS` 설명 '담당 …'·📤 공유 글 '👤 …'.
- 📤 공유 창: 범위 안 담당 이름으로 `#shCrew`(전체 팀원/👤 이름) — 고르면 그 사람 일정만(`hjSchShareDays` 다섯째 인자), 머리 '오늘 · 김타일', 범위를 바꿔도 유지, 팀원 연락처 번호가 있으면 `#shPhone` 을 채운다. 일정 하나 공유도 담당이 한 명이면 번호. 📋 작업지시 창(`openWorkOrder`)도 담당이 팀원 한 명이면 `#woPhone` 을 채운다(여럿·팀원 아님은 비움). 보내기는 언제나 사람이.
- 새 `tests/crew-v357.e2e.js` 6/6(v356 에서는 1/6 — ⑥ 저장본 불변만 원래도 참). 관련 26개(schshare-v356·dayinfo-v355·multiday-v354·cascade-v353·field-issue-more·schedule-safety·schedule-add-prefill·v331-follow·my-work·ics-save·ics-import·menu-schedule·uiux·mobile-friendly-ui·office-ops-isolation·pages-artifact·brief-actions·completion-links·file-identity·health-board·ledger-roundtrip·marketing-draft·mobile-more-tools·mobile-operations·privacy·restore-delete-safety)·정적 검사 17개 통과.

## 2026-10-09 v356 📤 일정 공유 — 팀원에게 카톡·문자·캘린더 파일로 (Claude Cowork, v355 위 — PR 대기)

- 대표 "팀원들이 일정을 확인하도록 공유 기능으로 일정을 카톡·캘린더·문자로 공유". 지금까지는 일정 하나씩 작업지시(문자)·폰 캘린더(.ics)만 됐고, 이번 주 일정을 팀 단톡방에 올리려면 손으로 옮겨 적었다. 버전 핀 `hyeonjang-v356-schshare`. 새 저장 키 없음(받는 번호도 저장 안 함), 더보기 메뉴 수 122 그대로.
- `hjSchShareView(opts)` — `{kind:'today'|'tomorrow'|'week'|'nextweek'|'day', date, project, back}` 또는 `{ids:[일정 id]}`(일정 하나: 시작일 + 이어지는 날). 범위 `hjSchShareRange`(주 = 월~일), 목록 `hjSchShareDays`(💰·세금 자동 = `hjPrepOtherOk` 제외, 현장 좁히기, v354 이어지는 공정 'N/M일째'). 글 `hjSchShareText` — 날짜별 시간·작업(여러 날이면 '타일 (3일 · ~11/6(금))')·현장, 둘째 줄 주소·👷 인원·메모(공정표 기간 메모는 뺌, 60자). **고객 이름·전화번호는 넣지 않는다.** 글은 textarea 라 보내기 전에 고칠 수 있다.
- 보내는 길(모두 사람이 마지막에 누름): [💬 카톡으로 공유] `kakaoShareText`(공유 시트, 안 되면 복사) · [📅 캘린더 파일(.ics)] `hjSchShareIcsItems` → 기존 `saveICSToPhone`(여러 날 공정은 날마다 VEVENT 하나, UID `id-dN`; 설명에 주소·메모만 — 고객·작업 보고 없음) · [📋 복사] · [✉️ 문자] 받는 번호(쉼표로 여러 명, 연락처 datalist) → `hjSmsUrl`(한 명은 기존 `hjSendSms` 꼴, 여러 명은 안드로이드 `sms:a,b?body=`·아이폰 `sms:/open?addresses=a,b&body=`) → `hjSmsGo`(검사가 가로챔). 범위에 일정이 없으면 네 길 모두 막고 알린다.
- 입구: 일정 탭 툴바 `#schShare`(위임 셀렉터·핸들러 등록; 달력에서 날을 골랐으면 그날) · 일정 ⋯ `schMoreView` 에 [📤 팀에 공유](`data-act="share"`) · 🔔 알림 문자 창 아래 [📤 팀 공유](그날, ‹ 뒤로 = 알림 문자 창).
- 새 `tests/schshare-v356.e2e.js` 6/6(v355 에서는 0/6): 범위·글 규칙(넣지 말 것 포함), 툴바 → 칩·현장 → 고친 글이 공유 시트로·44px·390px, 문자 링크 넷(빈 번호·한 명·여러 명·아이폰), ⋯ 메뉴 → 일정 하나 → .ics UID 셋·내용·고객 정보 없음, 알림 문자 창 왕복·빈 범위 차단, 저장본 불변. 관련 11개(ics-save·ics-import·menu-schedule·uiux·multiday-v354·dayinfo-v355·cascade-v353·mobile-friendly-ui·mobile-more-sweep·schedule-safety·my-work)·정적 검사 17개 통과. v355 기준 컨테이너 전체 242개 중 238(실패 4 = 늘 같은 한글 다운로드 이름 apartment-projects·document-select·document-upload·team-workboard).
- 다음 후보였던 '팀원 연락처 묶기'는 v357(연락처 [👷 팀원]·일정 담당)으로, 더보기 입구는 v358 로 했다.

## 2026-10-09 v355 일정 창 '그날 다른 일정' + 일정 점검에 이어지는 날 (Claude Cowork, v354 위 — PR 대기)

- 같은 요청(운영 편의). 1인·소규모 시공은 하루 한 팀이라, AS 방문을 넣으려다 그날 타일 2일째인 걸 모르고 겹치게 잡는 일이 잦다. 버전 핀 `hyeonjang-v355-dayinfo`. 새 저장 키 없음, 읽기 전용, 막지 않음.
- `openScheduleEdit` 날짜 줄 아래 `#schDayInfo`(aria-live) — 날짜를 바꾸면(`input`·`change`) `hjSchDayInfoHTML(날, 자기 id)`: 그날 일정(자기·💰·세금 자동 제외 = `hjPrepOtherOk`) + v354 이어지는 공정('타일 (2/3일째)'), 시간순 4개까지, 일요일이면 '일요일'. 후보 계산 `hjSchDayOthers`.
- `hjSchContDates(s)` — 이어지는 날 목록(시작일·일요일 제외, 완료 보고면 없음). 달력 막대(v354 의 반복문을 이 함수로)와 `scheduleConflicts` 가 같이 쓴다 — 🔍 일정 점검의 시간 겹침·과부하에 이어지는 날의 공정도 들어간다(예전엔 시작일만 셈).
- 새 `tests/dayinfo-v355.e2e.js` 3/3(v354 에서는 1/3 — ③ 저장본 불변만 원래도 참). 관련 11개(cascade-v353·multiday-v354·field-issue-more·schedule-add-prefill·schedule-safety·v331-follow·delay-v347·my-work·uiux·menu-schedule·mobile-more-tools)·정적 검사 17개 통과(별도 포트 사본으로 실행).

## 2026-10-09 v354 🗓 여러 날 공정 이어 보이기 (Claude Cowork, v353 위 — PR 대기)

- 같은 요청(운영 편의). 🗓 공정표는 3일짜리 타일을 '타일 (3일차 시작)' **일정 하나**(시작일)와 메모 `시작~끝 (3일)` 로 만든다 — 그래서 둘째·셋째 날에는 대시보드 '📅 오늘 일정'·📋 내 업무·달력·🔔 알림 문자 어디에도 안 보였고("오늘은 할 일이 없습니다"), 공정 진행률은 둘째 날부터 '예정', 🕒 지연 점검은 **아직 하는 중인 공정**을 시작 이틀 뒤부터 지연이라 불렀다. 버전 핀 `hyeonjang-v354-multiday`. 새 저장 키·새 일정 없음(읽기 전용).
- 기간 `hjSchSpan(s)`: 메모 첫머리 `HJ_RANGE_MEMO_RE`(v353 에서 만든 것을 이번에 `HJ_PLAN_SKIP_RE` 옆으로 옮김 — 렌더 경로가 쓰므로 앞쪽에)가 **그 일정 날짜~더 늦은 날**(60일 이하)일 때만, 아니면 하루짜리. `hjSchContOn(s,날)` — 시작 다음 날~끝, 일요일 제외, 완료 보고(`hjSchReported`)면 끝난 것 → `{day,days,from,to}`. `hjSchContinuing(날,filter)`·`hjSchContLabel` ('↳ 이어서 2/3일째 · 11/4(수)~11/6(금)').
- 붙인 곳: `dashboardTodayHTML`(운영 루틴 제외, `[data-schcont]` 줄) · `hjMyWorkSchedules`(→ 📋 내 업무; 이어지는 날 카드는 [▶ 작업 시작] 없음 — 시작 기록은 첫날 것이라 '진행 중 · 몇 시부터' 가 틀린다) · `calendarHTML`(이어지는 날 옅은 막대 `.cal-cont`, 읽기 글 '이어지는 공정 N건') · `viewSchedule`(고른 날, 안 골랐으면 오늘 묶음 끝에 붙임; 일요일 고르면 빈 상태) · `notifyDrafts`(작업자 글 '작업: 타일 (2/3일째)', 고객 글 '…작업이 이어집니다'; AI 도구 `schedule_notify` 도 같은 목록) · `hjPhaseProgress`(이어지는 날 '진행 중') · `hjPhaseDelays`(끝나는 날부터 셈, 결과에 `to`; `hjDelayView` 에 '시작~끝 예정').
- 새 `tests/multiday-v354.e2e.js` 6/6(v353 에서는 1/6 — ⑥ 저장본 불변만 원래도 참): 기간 규칙(일요일 낀 도배·완료·사람 메모), 대시보드·내 업무, 달력 막대·고른 날·일요일·390px, 알림 문안, 진행률·지연, 읽기 경로 불변. 오늘은 `localDate` 를 가로채 2026-11-05(목)로 고정. 관련 15개(board-v351·delay-v347·extraprogress-v346·uiux·vatproof-v349·ics-import·ics-save·menu-schedule·mobile-nav-badges·mobile-todo-nav·my-work·prep-check·shared-todo·cascade-v353·schedule-safety)·정적 검사 17개 통과.
- 다음 후보였던 🔍 일정 점검의 이어지는 날 셈은 v355 에서 했다.

## 2026-10-09 v353 📅 뒤 일정 같이 옮기기 (Claude Cowork, v352 위 — PR 대기)

- 대표 "회계보다 회사가 운영되는 일을 하는 부분을 발전". 비·자재·앞 공정 때문에 공정 하나가 밀리면 뒤 공정(도배·바닥·청소…)을 **일정 하나하나 열어** 날짜를 바꿔야 했다(공정 5개면 다섯 번). 버전 핀 `hyeonjang-v353-cascade`. 새 저장 키 없음(41개), 메뉴 수 122 그대로.
- `saveScheduleEdit` 끝: 기존 일정의 **날짜만** 바뀌고(현장은 그대로) 현장이 있으면 `hjCascadeCands(s,옛날짜)` 후보를 `hjCascadeOffer` 창으로 묻는다 — 같은 현장 · 옛 날짜보다 뒤 · 완료 보고 없음 · `HJ_PLAN_SKIP_RE`(💰·AS 방문·상담·실측) 아님 · `payPlan`·`_taxAuto`·`asId`·AS `visitSchedId` 연결 아님. 옮긴 일정 자체가 💰/AS 면 묻지 않는다. 후보는 체크박스(기본 체크), [📅 체크한 일정 같이 미루기/당기기]·[이 일정만].
- 작업일 셈 `hjWorkDaysBetween`·`hjShiftWorkDays` 는 🗓 공정표 `planAssignDates` 와 같다(일요일만 건너뜀, 토요일은 작업일; 10년 넘는 거리는 0 — 잘못 친 연도로 수천 번 돌지 않게). 공정표 메모 `시작~끝 (N일)`(`HJ_RANGE_MEMO_RE`)은 날짜를 따라간다 — 옮긴 일정은 사람이 메모 칸을 안 고친 저장일 때만.
- 옮긴 뒤 `hjCascadeDone` 창: 바뀐 날짜 목록, [✉️ 고객 일정 안내](`hjScheduleChangeText` — 바뀐 날짜만, 사유를 짓지 않음; 연락처 있으면 `hjSendSms` 로 문자 앱, 없으면 복사 — 자동 발송 없음), [↩ 되돌리기](같이 옮긴 것만 원래 날짜·메모로). 적용 직전 그 일정이 다른 곳에서 바뀌었으면(`o.date!==계획 시작일`) 건너뛴다.
- 새 `tests/cascade-v353.e2e.js` 4/4(v352 에서는 0/4): 후보 규칙·작업일(토→화, 월→수)·메모 따라감·고객 글, 체크 빼기·되돌리기, 이 일정만·당기기·묻지 않는 저장 다섯 경우·사람이 고친 메모 보존, 작업일 셈 = `planAssignDates`·후보 고르기 저장본 불변. 관련 6개(delay-v347·field-issue-more·schedule-add-prefill·schedule-safety·v331-follow·mobile-more-tools)와 정적 검사 17개 통과.

## 2026-10-09 v352 통장 가져오기 저장 뒤 다음 할 일 (Claude Cowork, v351 위 — PR 대기)

- v350 으로 여러 입금을 한 번에 적으면 💰 입금 기록 창이 저장마다 제안하던 '입금 확인 문자'(v205)와 v348 증빙 기록으로 가는 길이 끊겼다. 저장 뒤 `hjBankAfterSave(saved)` 창 — 줄마다 [✉️ 입금 확인 문자](연락처 없으면 '📋 입금 확인 글' — 기존 `sendPaymentReceipt(현장,{d,amt})` 그대로: 문자 앱·공유·복사, 자동 발송 없음)·[🧾 증빙 기록](`hjProofView(현장, 뒤로=이 창)`), 아래 [💰 수금 이력]. 버전 핀 `hyeonjang-v352-importfollow`. 저장 구조·메뉴 수(122) 그대로.
- `tests/bankimport-v350.e2e.js` ③에 이어 붙였다(확인 문자 → `sendPaymentReceipt` 인자, 증빙 창 왕복, 수금 이력 복귀).

## 2026-10-09 v351 현장 보드에 지연·추가공사·증빙·보수 축 + 더보기 🕒 공정 지연 점검 (Claude Cowork, v350 위 — PR 대기)

- 대표 "개발을 더 진행해줘". v345~v348 신호(보수 필요·추가공사 확인 전·공정 지연·증빙 미기록)가 대시보드 '오늘의 체크' 줄에만 있어 **맨 위 🏥 현장 보드 순위에 안 잡혔다**(v347 때 화이트리스트 계약 때문에 미뤘던 것). 버전 핀 `hyeonjang-v351-boardsignals`. 새 저장 키 없음(41개).
- `projHealthBoard` 에 축 넷 — `idx.delay/extra/proof/punch` 를 현장마다 한 번씩 **원 함수 결과로만** 만든다(`hjPhaseDelays`·`hjExtrasBill(p).pending`(stage≥2)·`hjProofPending(today,name)`·`hjPunchOpen`(stage≥2), 임계값 재계산 없음 — 검사 ①이 축 집합 = 원 함수 집합을 대조). 라벨 '공정 지연 N개 · D일'·'추가공사 확인 전 N건'·'증빙 미기록 N건 · D일'·'보수 필요 N곳'. 긴급은 `BOARD_URGENT.delayDays`(7)·`proofDays`(5, 현금영수증 발행 기한)만, 나머지 둘은 주의. 보관 현장은 루프가 건너뛴다.
- 배지가 **그 현장 화면**을 연다: reason 에 `arg`(현장 이름) → `data-boardarg` → 위임이 `fn(arg)`. `BOARD_ACTIONS` 에 `hjDelayPick·extraWork·hjProofView·punchListView` — 모두 더보기에서도 부르는 함수(health-board ⑦ `inMah` 계약 유지, `KNOWN_ACTIONS` 넷 추가). 위임 셀렉터에 `[data-boardarg]` 등록(click-delegation 검사가 잡았다).
- **더보기 현장·시공 [🕒 공정 지연 점검]**(`delaycheck` → `hjDelayPick()`): 지연 있는 시공 현장이 하나면 바로 `hjDelayView`, 여럿이면 고르기(최장 지연 순), 없으면 빈 상태 창(더보기 전수 검사는 화면이 열려야 한다). `hjDelayPick(현장)` 은 그 현장 창 — 보드 배지가 이걸 쓴다. 행동 계약 **121 → 122**(`mobile-more-tools` TARGETS `delaycheck:['hjDelayPick']`, `mobile-more-sweep`·`mobile-office-connect`). `MORE_HELP.delaycheck` 검색어.
- 검사 안정화(같은 커밋): `extraprogress-v346` ②·`delay-v347` ②·`bankimport-v350` ③의 '요청 0' 단정이 **모든 fetch** 를 세어 병렬 실행에서 부팅이 늦게 쏘는 글꼴·GIS 미리읽기에 거짓 실패했다(Codex Windows 지정 검사에서 extraprogress-v346 1회, 단독 재시도 통과). 이제 앱이 보낼 수 있는 요청(고객 페이지 `/portal/save`·릴레이·전자계약·xlsx CDN)만 센다 — 단정의 뜻은 그대로.
- 새 `tests/board-v351.e2e.js` 4/4(v350 에서는 0/4): 축 드리프트·라벨·긴급·보관/상담 제외, 배지 → 함수(현장)·화이트리스트 밖 무시, 더보기 셋 경로·메뉴 122·390px, 읽기 경로 저장본 불변. 검사 시드는 기존 여섯 축 함수를 `()=>[]` 로 비운다(방치 축이 빈 시드 현장을 전부 긴급으로 만들어 등급 단정이 안 됐다). 관련 11개(health-board 11/11·delay-v347·brief-actions·punchlist-v345·extraprogress-v346·payproof-v348·extra-work·completion-links·mobile-more-tools·mobile-office-connect·mobile-more-sweep) 통과(별도 포트 사본으로 실행).

## 2026-10-09 v350 🏦 통장 입금 내역 가져오기 (Claude Cowork, v349 위 — PR 대기)

- 대표 "개발을 더 진행해줘". 실데이터(2026-10-08) 견적 72곳에 **입금 기록 0건** — 미수·독촉·분할납·부가세·증빙(v348)이 전부 입금 기록 위에 서 있는데 그 바닥이 비어 있었다. 통장에 들어온 돈을 한 건씩 손으로 옮기는 일이 안 되고 있었으니, 은행 거래내역 파일에서 **입금 줄만 뽑아 현장을 제안하고 사람이 체크한 것만 저장**한다. 버전 핀 `hyeonjang-v350-bankimport`. 새 저장 키 없음(41개), 더보기 메뉴 수 121 그대로(💰 수금 이력 창의 [🏦 통장에서 가져오기] 버튼).
- 읽기: `hjBankReadFile(file)` — csv·txt 는 `hjBankDecode`(utf-8 실패 → euc-kr; 은행 csv 는 보통 EUC-KR) + `hjBankCsvGrid`, xlsx 는 `ensureXLSX` 뒤 시트마다. `hjBankRowsFromGrid(grid)` 가 앞 30행에서 머리글을 찾는다 — 날짜 열(`HJ_BANK_DATE_RE`) + 입금 열(`HJ_BANK_IN_RE`, 농협 '입금금액') 또는 거래금액+구분 열(카카오 '구분'·'거래금액'); 못 찾으면 `reason` 으로 어느 열이 없는지 말한다. 입금자명은 '보낸분·입금자·의뢰인·거래기록사항·적요·내용…' 순. 합계·소계 줄 제외, 출금·0원 제외. 날짜 `hjBankDate` — 2026/10/02 14:22·2026.10.03·20261004·엑셀 일련번호(UTC 날짜만, `toISOString().slice` 안 씀). 정규식은 전부 상수(토크나이저 규칙).
- 제안 `hjBankMatch(row,projects,statsOf,payLog)`: **이름이 맞을 때만 고른다** — 입금자=고객명(3)·전에 같은 입금자로 기록(3, payLog 의 `payer`)·입금자≈현장명(2). 금액(잔금과 같음·`HJ_PAY_RATIO` 비율)은 +1 이라 **금액만 맞으면 힌트로만** 보이고 고르지 않는다(같은 금액 잔금이 둘이면 틀린다). 동점이면 비우고 후보를 적는다. 보관 현장은 후보 아님. `hjBankDup` — 같은 날·같은 금액(·같은 현장)이 payLog 에 있으면 '이미 기록됨'(체크 해제, 저장 때도 다시 걸러 두 번 안 적힌다).
- 저장은 **`hjPayRecordAdd(p,rec)` 한 곳** — 💰 입금 기록 창(`recvQuickView`)의 받은 돈 누계·payLog push·5000건 캡·옛 독촉/입금확인 작업 닫기를 떼어 내 둘이 같이 쓴다(동작 동일, 검사 ④). 가져온 기록은 `{d,project,amt,payer}` — `payer`(30자)는 다음 가져오기의 '전에 같은 입금자' 근거. 증빙은 저장 뒤 v348 창에서. 확인창(confirm)에 건수·합계, 미래 날짜 줄은 막는다. 파일은 저장하지 않고 잔액·다른 사람 거래는 화면에서만 보고 버린다. 저장 뒤 `portalAutoSync`(설정 없으면 요청 0).
- 대시보드 💰 '수금 기록 없는 현장' 알림 글 끝에 가는 길을 적었다(통장 거래내역 파일이 있으면 💰 수금 이력 → 🏦 통장에서 가져오기).
- 새 `tests/bankimport-v350.e2e.js` 4/4(v349 에서는 0/4): 격자 읽기(두 은행 꼴·날짜 네 꼴·합계/출금 제외·못 읽는 이유·csv 따옴표), 제안 규칙 10가지, 화면 끝까지(EUC-KR csv 바이트 → 제안 → 현장 바꾸기 → 저장 → 같은 파일 다시 넣으면 중복 차단 → 390px·요청 0·키 41), 💰 입금 기록 창 동작 유지·읽기 경로 저장본 불변. 관련 16개(recv-entry·due-settle-all·brief-actions·quickinput-v344·payproof-v348·vatproof-v349·ledger-roundtrip·dates-warranty-office·project-rename·restore-parity·apt-orders·apt-amount·mobile-more-tools·sweep·office-connect) 16/16. 전체 결과는 아래 v349 방식으로 적는다.
- 한계(다음 후보): 입금자명이 고객명과 다르고 처음이면 제안이 비어 손으로 골라야 한다(한 번 고르면 다음부터 '전에 같은 입금자'). 분할납 💰 일정의 회차 금액과는 아직 안 맞춰 본다(계약 비율만). 한 파일에 같은 날·같은 금액 입금이 둘이면 둘째 줄은 첫째를 저장한 뒤 '이미 기록됨'으로 보인다 — 실제로 두 건이면 💰 입금 기록 창에서 손으로.

## 2026-10-08 v349 부가세 준비 ↔ 입금 증빙 연결 (Claude Cowork, v348 위 — PR 대기)

- 대표 "개발을 더 진행해줘" — v348 에서 적기 시작한 증빙을 **부가세 준비 창에서 한눈에**. 신고 기간 입금(payLog, 입금일 기준)을 현금영수증·세금계산서·카드·기타·미기록으로 센다 — 홈택스 현금영수증 발행 내역·전자세금계산서 합계와 맞춰 보는 참고 줄. **입금일 기준이라 매출(견적 기준)과 다를 수 있다**고 화면에 적는다. 버전 핀 `hyeonjang-v349-vatproof`.
- `hjProofSummary(from,to)` → `{cash,tax,card,etc,none,total:{n,sum}}`(읽기 전용) · `hjProofSummaryLine`. `vatReport` 매입 아래 '🧾 입금 증빙' 칩 줄(미기록은 붉게) + [🧾 입금 증빙 기록 열기] → `hjProofView('', 뒤로=vatReport)` · 요약 복사 글에 '입금 증빙(입금일 기준): …' 한 줄 · `vatExportXlsx` 에 **4번째 시트 '입금증빙'**(입금일·현장·금액·증빙·기록일, 기간 밖 제외; 반환 `시트:4`). 저장 구조·더보기 수(121)·매출·매입 계산은 그대로.
- 주의: `vatReport` 안의 `won` 은 `hjNum`(원 없음) 지역 변수다 — 칩 숫자는 다른 숫자처럼 '원' 없이, 복사 글은 전역 `won` 으로 '원' 붙음(기존 줄도 `won(x)+'원'`).
- **실데이터(대표 `_현장.json` 2026-10-08, 읽기 전용 dry run) 확인 후속**: 상담·완료 현장에도 옛 사진 공정으로 브리핑 칩 '2/3' 이 떴다 → 브리핑 칩·진행 보고 문안의 진행률은 **시공(stage 2) 현장만**(고객 페이지는 원래 시공 단계만). 공정 이름이 '지하실 배관 교체 및 1동 807호 806호 계량기 밸브 교체' 처럼 길어 `hjPhaseProgressLine` 은 공정 하나를 24자에서 자른다. 실데이터에서 v347 지연 알림 1건(금성백조 8/13 일정·56일)·추가공사 미청구 0·입금 증빙 0(입금 기록 0건이라 v348 은 기록을 시작해야 보인다).
- v348 기준 컨테이너 필터 없는 전체 `tests/run-all.js`: **236개 중 232 통과** — 실패 4개는 알려진 컨테이너 한글 다운로드 이름 문제(apartment-projects·document-select·document-upload·team-workboard, 단독 재시도 1건 통과). Windows(Codex) 전체는 v346 시점 234/234.
- 새 `tests/vatproof-v349.e2e.js` 4/4(v348 에서는 0/4): 집계·칩·안내·복사 글·증빙 창 왕복·390px, 엑셀 시트(XLSX 스텁), 읽기 경로 저장본 불변. 관련 6개(dash-reports·revenue-basis·sales-basis·quote-vat·quickinput-v344·payproof-v348) 통과(별도 포트 사본으로 실행).

## 2026-10-08 v348 입금 증빙(현금영수증·세금계산서) 기록 (Claude Cowork, v347 위 — PR 대기)

- 대표 "개발을 더 진행해줘" — 돈 흐름의 빈 고리: 입금은 적는데 **현금영수증·세금계산서를 발행했는지는 어디에도 못 적었다**. 실내건축 공사업은 현금영수증 의무발행 업종(건당 10만원 이상 현금·계좌이체 거래 → 입금일부터 5일 안, 미발행은 가산세 대상 — 기준은 홈택스 안내 확인, 앱은 금액을 단정하지 않는다). 버전 핀 `hyeonjang-v348-payproof`.
- 저장은 **입금 기록(`state.payLog` 항목) 안에 `proof`('cash'|'tax'|'card'|'etc')·`proofAt`** 만 더한다 — payLog 항목은 통째로 직렬화되므로 유상 왕복(paidStableJson)에 그대로 실린다. 최상위 키 41개 그대로. 옛 기록은 빈 값(=아직). 읽기 `hjProofPending(today,현장)`(10만원 이상·`HJ_PROOF_WARN_DAYS` 2일 지난 빈 기록, 배열을 만들지 않음), 쓰기 `hjProofSet(rec,kind)` 한 곳(같은 종류를 다시 누르면 지움).
- 보이는 자리: 💰 입금 기록 창(`recvQuickView`)에 '증빙' 선택(기본 '아직'), 대시보드 '오늘의 체크' 🧾 줄 + 현장 버튼 `data-proofquick` → `hjProofView(현장)`(최근 40건, 종류 버튼 44px, [📇 세금계산서 정보]=기존 `taxInvoiceInfo`), 더보기 경영·돈 **[🧾 입금 증빙 기록]**(`payproof`, 행동 계약 **120 → 121** — `mobile-more-tools` TARGETS `payproof:['hjProofView']`, `mobile-more-sweep`·`mobile-office-connect` 의 120). 발행 자체는 홈택스에서 — 앱이 대신하거나 발행했다고 짓지 않는다.
- 새 `tests/payproof-v348.e2e.js` 3/3(알림 경계·기록/지움·저장·입금 창·더보기·읽기 경로 저장본 불변). 관련 10개(mobile-more-tools·sweep·office-connect·recv-entry·brief-actions·quickinput-v344·delay-v347·extraprogress-v346·restore-parity·ledger-roundtrip) 10/10. 검사 작성 중 교훈: `serializeData().payLog` 는 **같은 객체 참조**라 '저장본' 값을 보려면 JSON 왕복으로 베껴야 한다.

## 2026-10-08 v347 공정 지연 점검 (Claude Cowork, v346 위 — PR 대기)

- 대표 "개발을 더 진행해줘" — v346 공정 진행률의 자연스러운 다음: **일정은 지났는데 사진도 완료 보고도 없는 공정**을 찾아 알린다(1인 시공은 비·자재·앞 공정으로 밀리는데, 밀린 줄 모르면 고객에게 "오늘 온다더니" 가 된다). 버전 핀 `hyeonjang-v347-delaycheck`. 새 저장 키·새 더보기 메뉴 없음(120 그대로).
- `hjPhaseDelays(p,today)` (읽기 전용) — 시공(stage 2)·보관 아닌 현장의 🗓 일정 가운데 `HJ_DELAY_MIN_DAYS`(2)일 이상 지났고, 완료 보고(`report.progress==='완료'`/`report.done`)가 없고, `hjPhaseProgress` 가 완료·진행 중으로 보지 않으며(그 공정 사진 없음), 같은 제목의 더 늦은 일정(이미 옮긴 것)이 없는 것. 제목은 v346 과 같은 `HJ_PLAN_SUFFIX_RE`/`HJ_PLAN_SKIP_RE`(💰·AS 방문·상담·실측 제외). **어제 것은 지연이 아니다**(하루 밀림은 흔하다). 상담·완료 현장은 대상이 아니다.
- 대시보드 '오늘의 체크' 🕒 줄 + 현장 버튼 `data-delayquick` → `hjDelayView(name)`: 공정마다 [✅ 완료 보고]=기존 `myWorkReport(일정 id)`, [📅 일정 옮기기]=기존 `openScheduleEdit(id)`, 아래 [✉️ 일정 안내 문자]=`hjDelayText`(공정 이름만 적고 **조정된 날짜는 '(여기에 적어 주세요)' 빈칸** — 날짜·사유를 지어내지 않는다, 연락처 있으면 `hjSendSms`, 없으면 복사, 자동 발송 없음). 현장 보드(projHealthBoard) 축은 늘리지 않았다 — `health-board` 의 openAction 화이트리스트(더보기 함수만) 계약 때문.
- 새 `tests/delay-v347.e2e.js` 3/3(v346 에서는 0/3): 판정 경계(완료 보고·사진·옮긴 일정·어제·💰/AS·시공 아닌 현장), 대시보드→창→기존 함수 연결·문자 초안에 날짜 없음·서버 요청 0·390px, 읽기 경로 저장본 불변(v345 규칙). 관련 9개(brief-actions·health-board·extraprogress-v346·punchlist-v345·quickinput-v344·schedule-safety·completion-links·my-work·mobile-operations) 9/9.

## 2026-10-08 v346 공정 진행률·추가공사 미청구 경고 (Claude Cowork, v345 위 — PR 대기)

- 대표 "더 진행" — v345 비교표의 다음 후보 둘(Houzz Pro 단계별 진행률 · 추가공사 미청구 경고). 새 입력·새 저장 키 없음(최상위 41개 그대로). 버전 핀 `hyeonjang-v346-extraprogress`.
- **공정 진행률 `hjPhaseProgress(p)` → {total,done,doing,todo,pct}** (읽기 전용). 공정 목록은 `hjPhaseNames(p)` = `p.phases`(문자열·옛 객체 둘 다), 비어 있으면 이 현장 🗓 공정표 일정 제목(`HJ_PLAN_SUFFIX_RE` 로 ' (N일차 시작)' 제거, `HJ_PLAN_SKIP_RE` 💰·AS 방문·상담·실측 제외). 판정은 두 신호만: 사진 공정 표시(`_phase`, 뒤 공정에도 사진이 있으면 앞 공정은 완료)와 일정 완료 보고(`report.progress==='완료'` 또는 `report.done`, 제목이 공정 이름이거나 '공정 이름 ' 으로 시작). **날짜가 지난 것은 완료가 아니다**(비로 밀린 공정을 고객 화면이 완료라 하면 안 된다). 오늘 일정이 잡힌 공정은 진행 중.
- 한 줄 `hjPhaseProgressLine` 을 세 곳이 같이 쓴다: `portalBuild` 시공 단계 메모(예전 '최근: '+last.title 은 공정이 문자열이라 늘 빈 글이었다 — 고친 결함), `customerProgressText`(없으면 예전 '(철거·타일 진행)' 그대로), 브리핑 진행 현장 칩 '공정 2/4'. `portalSig` 에 시공 메모를 넣어 진행률이 바뀌면 고객 페이지가 '갱신 필요'. `setPhase`·`applyBulkPhase`·`myWorkReport` 저장 뒤 `portalAutoSync`(서버 설정 없으면 요청 0 — 검사로 고정).
- **추가공사 미청구**: 대시보드 '오늘의 체크'에 시공·완료(stage≥2) 현장의 `hjExtrasBill(p).pending`(확인 전·금액 협의·금액 확인 필요) 합계 + 현장 버튼 `data-extraquick` → `extraWork(name)`(클릭 위임 목록에 등록). 준공 전 체크 `STAGE_CHECK[3]` 둘째 줄 '추가공사 확인받음·금액 적기(청구서에 반영)' `extra` — `stageChecklistItems` 가 확인받음 N건 금액·견적에 담김·`hjExtrasPendingLine` 을 셋째 칸에, `STAGE_CHECK_GO.extra` 🖊 추가공사. 실측 단계 현장은 대상 아님.
- **v345 결함 수정(이 커밋에 포함)**: `hjPunchList` 가 읽기만 하는 자리(대시보드 `hjPunchOpen`·준공 체크 줄·문안)에서도 `p.punch=[]` 를 만들어, 유상 저장 뒤 `assertPaidLiveStateExact`(저장본 == 지금 상태) 가 어긋나 **'paid exact live state conflict'** 로 저장이 실패 처리됐다(Windows 전체 검사 `apartment-projects` 에서 발견 — 컨테이너는 그 앞 다운로드 이름에서 떨어져 못 봤다). 읽기는 `hjPunchItems(p)`(배열을 만들지 않음), 쓰기(점검표 화면·기본 항목 넣기)만 `hjPunchList`. **화면을 그리는 함수는 현장 객체에 빈 배열을 붙이면 안 된다**(hjExtrasBill 주석과 같은 규칙) — 새 검사 ④가 대시보드·준공 체크·문안·고객 페이지를 전부 그린 뒤 저장본이 같은지 본다.
- 검사 계약: `completion-links` ① GO 목록 `['punch','extra','balance','warranty','zip','review']`(여섯 개). 더보기 메뉴 수 120 그대로. 새 `tests/extraprogress-v346.e2e.js` 4/4(v345 에서는 0/4). 관련 17개(brief-actions·completion-links·extra-work·extras-settle·photo-refs·punchlist·quickinput·ledger-roundtrip·mobile-more-tools·restore-parity·revenue-basis·site-rules·v328-integration·portal-key·followup-v343·estimate-photo-dup-v342·mobile-more-sweep) 17/17. 필터 없는 전체 결과는 아래 v345 와 같은 방식으로 적는다(컨테이너 알려진 실패 4개 외 0).

## 2026-10-08 v345 준공 하자점검표(punch list) (Claude Cowork, v344 위 — PR 대기)

- 대표 요청: 다른 회사 앱(Buildertrend·Houzz Pro·CoConstruct·JobNimbus·Procore·도배르만)과 비교해 없는 것을 찾아 30분 개발. 비교 결과 이 앱에 이미 있는 것: 견적·계약서 초안·추가공사(확인받음→청구)·분할납 계획·공정표 자동 생성·고객 페이지·진행 보고 문안·보증서·AS·전후 비교·사례 글. **없던 것: 인도 전 하자점검표(punch list)**. 버전 핀 `hyeonjang-v345-punchlist`.
- `punchListView(현장)` (더보기 현장·시공 [🧾 준공 하자점검표], 준공 전 체크 줄 [🧾 점검표], 대시보드 버튼). 저장은 `p.punch[]` `{id,area,text,status:''|ok|fix|done|na,photo(hjFileRef),note,at}` — 추가공사(p.extras)와 같은 자리, **최상위 저장 키 41개 그대로**. 공간별 기본 항목(`PUNCH_DEFAULT_ITEMS`, 11개 공간)은 고른 공간만, 이미 넣은 공간은 다시 안 넣는다. 사진 연결은 extraWork 와 같은 안정 참조·치유(hjFilesByRefs·hjRefHealOk).
- 준공 전 체크(STAGE_CHECK[3])에 '준공 하자점검표 작성·고객 확인' 줄 추가 — `stageChecklistItems` 가 현재 상태(점검 N곳·양호·보수 필요 남음)를 셋째 칸에 넣고, `STAGE_CHECK_GO.punch` 가 점검표를 연다. 보수 필요가 남아도 완료로 올리는 것은 막지 않는다(알려만 준다).
- 대시보드 '오늘의 체크'(v344 `acts` 버튼 틀 확장: punch·progress): 보수 필요가 남은 현장 → 점검표, **오늘 사진을 찍은 시공(stage 2) 현장 → 기존 `customerProgress`(고객 진행 보고)** — Houzz/Buildertrend 의 '일일 고객 업데이트'를 기존 문안 기능으로 잇는다.
- 고객 확인 글 `hjPunchText` (보수 예정/완료 나눠 적음, 자동 발송 없음, 연락처 있으면 `hjSendSms`). 인도 뒤 접수는 그대로 AS 관리.
- 검사 계약을 셋 올렸다: 더보기 메뉴 수 **119 → 120**(`mobile-more-tools` TARGETS 에 `punchlist:['punchListView']`, `mobile-more-sweep`·`mobile-office-connect` 의 119), `completion-links` ① 준공 전 체크 GO 버튼 목록 맨 앞에 `punch`. tap-inline(인라인 버튼 44)·sweep(체크 label 44) 규칙 때문에 상태 버튼·기본 항목 버튼·공간 칩을 44px 로 맞췄다.
- 새 `tests/punchlist-v345.e2e.js` 3/3(390px·저장 키·대시보드·문안). 필터 없는 `tests/run-all.js` 233개 중 225 통과 → 위 계약·44px 수정 뒤 관련 17개 재실행 17/17; 남은 4개(apartment-projects·document-select·document-upload·team-workboard)는 v341 때와 같은 컨테이너 한글 다운로드 이름 문제.

## 2026-10-08 v344 고객·수금 빠른 입력 (Claude Cowork, v343 위 — PR 대기)

- 기준은 v343 브랜치 `claude/v343-followups`. 대표 "더 개발 진행" — v342 목록에서 남은 '고객·수금 입력 바로가기'. 버전 핀 `hyeonjang-v344-quickinput`.
- 대시보드 '오늘의 체크'의 v342 알림(수금 기록 없음·고객 연락처 없음)에 현장 이름 버튼(`acts`)을 붙였다 — `data-recvquick`(기존 `recvQuickView` 입금 기록)·`data-custquick`(새 `hjCustQuickView`). 텍스트 브리핑(L.push)은 그대로 문장만.
- `hjCustQuickView(현장, {lead})`: 이름·연락처·주소, 명함에서 불러오기(`loadCustomerFromCard`), 빈 입력·숫자 9자리 미만 번호는 `hjFieldIssue` 로 막는다. 저장은 현장 화면 고객 칸과 같은 `setCustomer` 3번.
- 견적 '날짜 · 프로젝트' 창에서 현장을 저장한 직후 `hjCustOfferAfterAssign` — 그 현장 고객 이름·연락처가 모두 비었으면 한 번만 묻는다(`__custOffered`, 이 화면 동안 같은 현장은 다시 안 물음). 견적 파일에는 연락처가 없어 자동 채우기는 하지 않는다.
- 부가세 준비(`vatReportData`) 매입에 지출장부(`state.expenses`)의 자재·외주를 넣었다 — projStats 와 같은 택일 규칙(현장에 수기 자재/외주비가 있으면 그 항목은 수기만, 없으면 장부만), 현장 없음·보관 현장의 장부 지출은 날짜 기준. v343 외주(매입) 견적 → 외주 지출이 이제 매입세액 공제 쪽에 잡힌다. 장비·유류·식대·기타는 예전처럼 제외.
- `durableLocalMutation` 저장 왕복 뒤 파일 id 가 바뀔 수 있어 새 검사는 이름으로 다시 찾는다. 새 `tests/quickinput-v344.e2e.js` 4/4(v343 에서는 0/4·마지막 한 건은 장부 반영 전이라 실패). 필터 없는 `tests/run-all.js` 232개 중 228 통과(실패 4개는 v341 때와 같은 컨테이너 한글 다운로드 이름 문제), 부가세 반영 뒤 세무·장부·대시보드 관련 21개 재실행 21/21.

## 2026-10-08 v343 드라이브 빈 기록 예방·외주(매입) 견적·옛 호수 현장 합치기 (Claude Cowork, v342 위 — PR 대기)

- 기준은 v342 브랜치 `claude/v342-estimate-dup-fixes`(main `ce3b80e` 위 1커밋). 대표가 v342 다음 단계로 세 가지를 골랐다. 버전 핀 `hyeonjang-v343-followup`.
- 드라이브 빈 기록 예방: `applyData` 병합에서 `hjSavedDriveGhost(s)` 가 참이면 그 저장 기록을 새로 만들지 않는다(`window.__driveGhostSkipped` 로 셈). 조건은 v342 `hjDriveGhostRecords` 와 같다 — PC 원본 기록(handle·_file)이 같은 Drive ID·같은 이름을 쓰고, 저장 기록이 더 가진 정보(현장·공정·작업명·동호수·연락처·메모·장부·견적·집계 제외·원본 증빙)가 없을 때. 되돌리기(revert)와 PC 원본이 없는 기기(폰)는 예전 동작 그대로. v323 `equalSizeScanPhotoPair` 통과 규칙은 건드리지 않았다.
- 외주(매입) 견적: 견적 탭 [상세 입력 → 🏢 외주(매입)] → `hjEstTogglePurchase`. 같은 견적의 사본(엑셀·PDF)까지 `est.purchase`·`est.purchaseKey` 를 켜고 `estimateGroups` 가 건너뛴다(매출·청구·부가세 매출에서 빠짐). 현장·금액이 있으면 `expenseAdd({category:'외주', sourceKey:'estpurchase:…'})` 로 한 번만 지출 기록 → projStats 외주 원가(수기 외주비 없을 때). 되돌리면 금액·현장이 그대로인 그 지출만 지운다. 목록 배지·견적 합계 줄·정산 엑셀 '집계' 열·대시보드 '오늘의 체크'(다른 업체 이름 견적이 매출에 잡힘)에 표시. 부가세 매입(vatReportData)은 기존대로 수기 원가만 본다.
- 옛 호수 현장 합치기: 아파트 관리 탭 [🏢 옛 호수 현장 합치기] / 방치 현장 화면 → `hjAptLegacyMergeView`. 후보는 `aptNameParse` 로 읽히고 같은 `aptComplexKey` 단지 현장이 정확히 하나일 때만, 판정은 v331 `aptProjectPreview`(→ `aptProjectSourceCheck`) 그대로. 적용 `hjAptLegacyMergeApply` 는 `aptProjectApply` 와 같은 변경(사진 동·호수 이동·공정 합집합·원본 보관 aptPhotoArchive)을 한 `aptUnitMutation` 안에서 여러 곳 처리 — 안전판 1회(12곳을 하나씩 하면 안전판이 모두 밀려난다). 동 없는 이름·'704-1102'·약칭은 추정하지 않고 '직접 확인'으로만 보인다.
- 정규식은 상수(`HJ_UNITNAME_RE`·`HJ_VENDOR_RE`). 새 `tests/followup-v343.e2e.js` 3/3(v342 에서는 0/3). 필터 없는 `tests/run-all.js` 231개 중 227 통과 — 실패 4개는 v341 때와 같은 컨테이너 한글 다운로드 이름 문제이며, 다운로드 이름만 너그럽게 한 로컬 사본으로 네 검사 모두 끝까지 통과(실측 2026-10-08).

## 2026-10-08 v342 견적 이중 계상·사진 중복 도구·운영 정리 (Claude Cowork, 로컬 검증 — PR 대기)

- 기준 main `ce3b80e`(v341 #173). 대표 자료(브라우저 실데이터, 읽기만)에서 확인한 문제를 고친다: 미배정 PDF가 현장 엑셀과 따로 매출에 더해짐, `파일.xlsx - 견적서.pdf`(구글 시트 출력)·`- 복사본` 정규화 실패, 10억 오인식 금액, 견적 탭 합계만 전 현장을 한 번에 묶어 다른 숫자, 중복 사진 검사가 같은 크기 묶음 앞 50장에서 매번 멈춰 늘 0장, 같은 Drive ID 빈 기록 242개, 두 현장에 들어간 같은 사진 14장, 세금 기한 휴일 미보정, 목록 미리보기 800px.
- 견적: `hjEstNormName`(밖으로 뺀 정규화), `hjEstSkipIds`(10억 이상 미수정 금액·`hjLooseEstShadows` 미배정 사본을 `estimateGroups` 가 exSum 처럼 건너뜀 — 모든 집계가 한 곳에서 따라온다), `hjEstIssues` 목록 배지(10억·1만 미만·파일명 금액 불일치·다른 업체명·미배정 사본), 견적 탭 합계는 현장별 묶음(hjSalesEntries 와 같은 값)·배정/미지정 분리, 대시보드 '진행 현장 견적'+미지정 별도, 정산 엑셀 '집계' 열, `hjFuzzyProjectFor`(오타 1글자·단지 토큰, 기본 체크 해제, 동점이면 제안 안 함, 스캔 뒤 자동 창은 정확 일치만).
- 사진: `verifyDuplicatePhotos` 는 같은 크기 + 같은 `duplicateMetadata` 후보만 읽고 확인한 후보는 `__dupCleanSigs` 로 건너뜀([다음 묶음 검사]). `hjDriveGhostRecords`/`hjRemoveDriveGhosts`(PC 원본 기록과 Drive ID·이름이 같고 더 가진 정보 없는 빈 기록, removedIds 넘기지 않음), `hjCrossDupFind`/`hjCrossDupMerge`(크기·촬영시각 같은 두 현장 사진을 바이트로 확인 → 현장 쌍마다 남길 현장 선택, 공정·메모 이전 후 `saveVerifiedDuplicates`). `deletePhotoRecordsSafely` 는 남은 기록이 쓰는 Drive ID 를 삭제 목록에 올리지 않는다. 자동 병합(applyData·equalSizeScanPhotoPair)은 건드리지 않았다.
- 운영: 방치 현장 화면에 [완료로]·[보관]·빈 현장/60일+ 일괄 보관(안전판 뒤), 오늘의 체크에 수금 기록·고객 연락처 빈칸 알림(견적 파일에 연락처가 없어 자동 채우기는 하지 않음). `hjTaxDueDate`(토·일·고정 공휴일·2026~2029 설·추석) — 일정 id 는 법정 날짜 그대로, `_taxAuto` 이고 법정 날짜인 예전 자동 일정만 실제 기한으로 옮긴다. 목록 미리보기 `HJ_GRID_THUMB_W=320`, `relayCall` 3초 넘으면 오른쪽 아래 대기 표시(요청 자체는 그대로).
- 정규식은 상수(`HJ_HANGUL_ONLY_RE`·`HJ_YMD_RE`·`HJ_COPYISH_RE`) — office-ops-isolation 토크나이저 규칙. APP_BUILD/SW/TARGET_BUILD = `hyeonjang-v342-dupfix`.
- 목록 미리보기를 320px 로 줄였으므로 `tests/apartment-projects.e2e.js` 의 허용 썸네일 주소(가짜 Drive 썸네일 GET)도 `=w320`·`sz=w320` 으로 맞췄다. 컨테이너에서는 이 검사가 앞쪽 다운로드 이름에서 먼저 떨어져 이 단정까지 못 가므로, 다운로드 이름만 너그럽게 한 로컬 사본으로 끝까지 돌려 확인했다(apartment-projects·document-select·document-upload·team-workboard 모두 끝까지 통과).
- 새 `tests/estimate-photo-dup-v342.e2e.js` 11/11(v341 에서는 1/11 — 회귀를 실제로 잡는다). 필터 없는 `tests/run-all.js` 229개 중 224 통과 — 실패 5개 중 `photo-safety-ui` 는 이 변경의 버그였다(중복 검사 '확인 끝' 서명에 원본 출처가 없어 같은 id·크기·정보로 바이트만 바뀐 시드를 건너뜀 → 서명에 Blob/핸들 객체 id·원본 증빙 추가, 이후 통과). 나머지 4개(`apartment-projects`·`document-select`·`document-upload`·`team-workboard`)는 v341 기준에서도 같은 자리에서 떨어지는 컨테이너 한글 다운로드 이름('download') 알려진 실패. 수정 후 관련 46개 재실행 46/46. 실데이터 읽기 전용 대조: 견적 합계 72,401,700 → 69,431,700(태산그린 `xlsx - 견적서.pdf` 2,970,000 한 건). 이 세션은 GitHub 쓰기 권한이 없어 브랜치·PR 은 대표 또는 권한 있는 세션이 올린다.


## 2026-10-07 v340 불러온 사진의 개별 삭제 (배포 승인, PR 검증 대기)

- 기준 main은 `073f0e2`(v339, PR #171). 사용자 요청은 드라이브·백업 사진도 삭제 가능하게 수정하는 것이다. PC hover 추가와 최종 검증 결과를 안내한 뒤 2026-10-07 사용자가 "배포"로 수정본 업로드·PR 검증·main 병합·GitHub Pages 반영을 승인했다. 실제 사진 삭제·원본 변경·서버 배포는 포함하지 않는다.
- `photoActionTools()`를 전체 사진·현장별 보기에 공통 적용한다. 사용자 후속 요청에 따라 PC는 `_virtual` 사진도 이미지 hover 또는 키보드 focus 시 휴지통으로 바로 삭제 확인창을 연다. 모바일은 `⋯` 메뉴를 유지한다. 가상 사진의 이동·이름 변경 제한 및 실제 파일의 PC 도구는 유지한다.
- 기존 `deletePhoto()`와 강제 안전판·CAS 저장·원본 보존 경로는 변경하지 않는다. 실제 사진·Drive 자료·서버 설정을 변경하거나 삭제하지 않았다.
- APP_BUILD/SW/TARGET_BUILD는 미배포 후보 `hyeonjang-v340-photodelete`를 유지한다. 새 `photo-delete-access.e2e.js`는 8가지 UI 경로의 실제 hover·계산된 opacity·키보드 focus·확인·취소·안전판·목록/재유입 방지 저장을, 변이 검사는 전체/현장별·PC/모바일 도구 누락·hover 누락·가상 사진의 불가 동작 노출 6종을 확인한다.
- 읽기 전용 사전/수정 후 검토 완료. hover 추가 전 Windows 격리 합성 검사: 관련 6/6, 변이 4/4 탐지, 전체 228/228(실패·재시도 0, 16.2분, 종료 0). hover 추가 후 최종 결과: 관련 6/6, 변이 6/6 탐지, 필터 없는 `tests/run-all.js` 228/228(실패·재시도 0, 13.6분, 종료 0). PC hover·모바일 메뉴 스크린샷도 확인했다. 운영 사진 삭제·실계정·실기기·배포 검증을 뜻하지 않는다.

## 2026-10-05 v339 기기·서버 선택 서류 업로드 (배포 승인, PR 검증 대기)

- 최신 기준 main `f236d39`는 PR #170의 v338이다. PR 전체 226/226(실패·재시도 없음), Pages 실행 `37253994462` 성공 및 공개 18파일 해시 대조를 확인했다. 아래 v338의 PR 검증 대기 표기는 당시 기록이다.
- 사용자 확인: 서류·견적서·정산서는 스캔이 아니라 직접 업로드하며, 현재 기기에 원본을 보관·항목/프로젝트로 정리하고 회사 서버에도 저장한다. `codex/document-upload-flow-20261005`의 코드·합성 검사만 변경한다. 최종 로컬 검증 결과와 9개 파일 범위를 안내한 뒤 2026-10-05 사용자가 "배포 진행"으로 해당 브랜치 업로드·PR 검증·main 병합·GitHub Pages 공개 배포를 승인했다. 실제 업무 파일·PC/Drive 이동·Apps Script 배포·설정·계정·발송·PC 종료는 범위 밖이다.
- 파일 선택을 먼저 표시하고, 서버 원본 저장은 기본 체크 해제 상태에서 사용자가 선택한다. 최초 기기 등록은 v338의 strict 원본 보관·안전판·CAS를 유지한다. 서류 종류·프로젝트 이동은 앱 메타데이터만 바꾸며 원본 이름/폴더/금액은 보존한다. 견적 읽기는 별도 선택 동작이다.
- 기존 doc API에 맞춰 서버 원본은 PDF/XLSX/XLS/JPG/PNG와 파일당 9MiB까지다. 다른 형식·큰 파일은 기기만 보관한다(기기 25MiB/파일, 50개/100MiB). 서버명은 짧은 `hjdoc_<UUID>.<ext>`이고 공통 doc 폴더에 저장하며 원본 이름은 앱 메타데이터로 보존한다. 폴더별 실제 이동/RBAC를 제공한다고 설명하지 않는다.
- 기존 서버는 멱등 createFile 계약이 없으므로 legacy relayQueue/자동 재시도를 쓰지 않는다. origin Web Lock + IDB atomic attempted 예약을 요청 전에 보관하고, 고정된 URL/token/device 연결로만 전송한다. 응답 ID는 CAS보다 먼저 기기에 보관한다. 응답 유실은 완전 목록의 유일한 UUID명·MIME·크기·ID 후보를 전체 원본 SHA-256으로 검증하며 누락/중복/잘린 목록은 자동 재전송하지 않는다. 다른 연결로 자동 복제하지 않는다.
- 서버 응답·다운로드·기기 캐시의 원본 해시를 검사한다. 선택 복원은 현재 Blob/검증 증빙을 유지하고, 전체 안전판 복원은 실제 Drive ID를 유지한 채 IDB 전송 증빙으로 같은 ID를 수동 재검증한다. 다른 기기는 검증 다운로드 후 원본 캐시만 저장하고 명시 서버 확인에서 앱 증빙을 복구한다. 읽기 중 앱 CAS로 내려받기/견적 읽기의 신원을 바꾸지 않는다.
- 원본 bytes는 선택 파일만 전송하지만 기존 서버 `save`는 앱 전체 프로젝트·고객·견적·정산·수금·파일 분류 정보를 저장한다. 두 동의 화면에서 이 범위를 명시하고, 같은 회사 서버 인증을 가진 사용자가 원본을 볼 수 있음을 알린다. revision 충돌/네트워크/연결 전환이면 공유 완료로 표시하지 않으며 이전 성공 안내를 남기지 않는다.
- 읽기 전용 사전·수정 후 검토에서 전체 복원/공유 범위/이전 성공 안내/읽기 자기 무효화 발견을 보완했다. `tests/document-upload.e2e.js`와 보호 제거 6종·부팅 측정 변이 1종, 기존 서류 검사, 필터 없는 전체 검사 및 모바일 화면 결과는 `docs/document-upload-v339-20261005.md`에 실제 실행 후 기록한다. 기존 서류 새로고침 검사는 async IDB 뒤의 실제 GIS preload requestfailed 종료 신호를 기다린 뒤 기능 요청을 측정한다. 제어된 preload 지연과 대기 제거 변이로 경계를 입증하며 외부 요청 금지 단언·타임아웃·재시도 기준은 완화하지 않는다. 파일/공유 체크 행은 22px 체크박스와 44px 이상 label 터치 영역, 13px 이상 안내로 정돈한다. APP_BUILD/SW/TARGET_BUILD는 `hyeonjang-v339-documentupload`로 일치시키고 공개 18파일·read-only PR 권한·기존 180초/재시도 정책을 유지한다.
- 2026-10-05 최종 로컬 전체 검사: 227/227, 실패·재시도 0, 종료 코드 0(18.8분·동시 3). 새 업로드 6종·부팅 경계 1종·기존 서류 5종의 보호 제거 총 12/12 탐지, 320/390/1280 화면 및 공개 18파일 바이트 대조를 확인했다. 중단된 실행의 회수 불가 결과는 통과 증거로 사용하지 않고 동일 코드로 재실행했으며, 저장소 밖 `_artifacts/v339-final-validation-20261005-resume/`에 로그/JSON/코드 시작·종료 SHA-256을 보관했다. 이후 변경은 완료·승인 문서뿐이다. 승인 시점의 원격 main은 `f236d39`/v338로 재확인했다. PR 전체 검증 → 병합 → Pages 성공 → 공개 18파일/빌드/격리 화면 대조 전에는 공개 완료로 보고하지 않는다. 실제 배포 증거는 PR 및 저장소 밖 릴리스 기록을 따른다.

## 2026-10-05 v338 선택 서류함 (배포 승인, PR 검증 대기)

- 사용자 요청: 필요 서류 항목을 만들고 파일만 선택 등록하며 견적·정산도 선택 방식으로 사용하고 서류를 이동하여 전체 읽기를 줄인다. 새 브랜치 `codex/document-select-import-20261005`는 최신 main `6c174cf`에서 시작했다. 2026-10-05 사용자가 검증한 수정본에 "배포 진행"으로 브랜치 업로드·PR·main 병합·공개 배포를 승인했다. 실데이터·PC/Drive 원본 이동·Apps Script·계정·발송·PC 종료는 하지 않는다.
- 회사 공통 항목은 `brand.documentItems`, 개별 분류/기기 보관 원본 UUID는 `files[].documentMeta`에 보관한다. 기존 41개 최상위 계약은 유지하며 color/logo/알 수 없는 설정은 보존한다. 정산서는 kind=other이고 매출·견적 집계에 추가하지 않는다. 견적/비견적 종류 전환과 파생 견적 이동은 차단하며 작성 견적은 기존 날짜·프로젝트 기능을 쓴다.
- 새 append-only 선택 등록은 폴더 스캔·자동 OCR·섬네일/EXIF 읽기 없이 고른 원본만 IDB에 보관 후 strict readback·안전판·CAS 커밋한다. 이름·크기 충돌은 등록을 막아 확인하게 한다. 실패/커밋 후 UI 오류에도 새 원본 캐시는 삭제하지 않는다. JSON 백업/서버는 원본 Blob을 포함하지 않으므로 이 기기 보관/원본 업로드 별도를 화면에 표시한다.
- 앱 내 이동은 metadata-only이며 이름·prefix·Drive ID·금액·수금은 보존한다. 항목만 바꿀 때 각 프로젝트는 유지 가능하다. 수동 서류는 동일 Blob/Drive/SHA 또는 정확 fileKey+수정일로만 복원하며 이름 폴백 연결을 금지한다. 최종 role와 kind를 일치시키고 6개 복원/직렬화 경로를 대칭 지원한다.
- 기존 전체 OCR은 수동 항목을 건너뛴다. 새 선택 견적 읽기는 PDF/엑셀만 분석하고 수정 금액을 보존하며 외부 AI OCR·Drive 이동을 호출하지 않는다. 정산/서류 미리보기는 금액을 쓰지 않는다. Word/HWP 등은 기기 원본 내려받기로 열 수 있다.
- `tests/document-select.e2e.js`는 격리 브라우저/합성 파일로 등록·취소·오류·CAS·커밋후 실패·재스캔·복원·금액·모바일 및 Excel 연결을 검사한다(Excel 라이브러리 디코더만 합성). `document-select.mutations.js` 5종은 메모리 HTML에서 보호를 제거해 실제 회귀가 실패하는지 본다. PR 권한은 read-only 그대로이며 배포하지 않는다. 읽기 전용 사전/수정 후 검토에서 발견한 원본 이름 폴백/keepSource 분류 불일치는 보완했다.
- 최종 로컬 결과: 필터 없는 `node tests/run-all.js` 226/226, 실패 0, 재시도 없음(13.2분, 동시 3). 이후 선택 서류함 재검사 1/1(재시도 없음), 보호 제거 5/5 의도한 실패 탐지(변이 자식 종료 1, 러너 종료 0), 공개 허용목록 18파일 staging·diff check 통과. 320/390/1280px 모의 화면과 스크린샷을 확인했다. 실제 고객 파일·실기기·실계정·클라우드 원본 업로드를 검증했다는 뜻은 아니다. 승인한 7파일은 index/SW, version-sync, 선택 서류 E2E/변이 검사, read-only PR 검증 workflow, 이 문서이며 실제 CI·병합·Pages·공개 파일 대조 결과는 해당 PR 검증 기록을 따른다.

## 2026-10-03 v336 인수인계 정정·v337 테스트 안정화 (제품 변경 없음)

- 대표가 세 첨부 검토 뒤 "수정해여 배포"로 수정·브랜치 업로드·PR·main 병합·Pages 배포를 승인했다. 기준 main은 PR #167의 `df5d8e3`, 제품 빌드는 `hyeonjang-v337-customermessages`다. 테스트·문서·PR 검증만 수정하며 APP_BUILD/SW/TARGET_BUILD 3곳, 공개 18파일, 실제 계정·사진·Drive·Apps Script·발송·PC 종료는 바꾸지 않는다. 아래 과거 '미배포'는 당시 기록이다.
- 첨부 패치는 main `bea9902`/v335 기준으로, 테스트 2개는 같지만 AGENTS 절은 충돌한다. 원본 PDF/메일 패치를 덮지 않고 최신 main에 최소 변경을 재작성했다. 병합 뒤 v335로 되돌리지 않는다. 수정 안내·검증 경계는 `docs/test-stability-v337-20261003.md`.
- portal-key ⑪: 이번 applyData의 `toast()` 호출을 직접 기록하면서 원함수도 호출한다. warranty ⑤(⑦): 직전 토스트를 비우고 새 알림과 e1/e3의 정확한 공정값을 기다린다. 대기 실패를 catch로 삼키지 않는다. 최종 보안·사진 공정 단언은 유지한다.
- auto-sync의 설정 완료 신호 뒤에도 relayBoot는 IDB 대기열을 읽는다. 실제 boot/배지/online listener와 지연 합성 IDB를 사용해 기존 측정 2회(online+relayBoot), BootDone 대기 후 1회(online만)를 결정적으로 재현했다. 첨부의 '부팅 경합 가설 기각'은 일반 기각 근거가 아니므로 정정한다. eventTrigger 측정에만 실제 `__hjRelayBootDone` 대기를 넣었고 기대 `calls:2, afterOnline:1, queueFlushes:1`은 유지한다. 실패 시 합성 호출 스택을 진단으로 남긴다.
- `test-stability.unit.js`는 실제 boot/listener와 E2E 공용 probe를 검사한다. inbox coordinator·IDB만 합성이다. `test-stability.mutations.js`는 앱 파일을 고치지 않고 HTML을 메모리에서만 바꿔 보호 제거 5종을 검사한다. PR 검증은 기존 전체 회귀 뒤 이 변이를 추가한다. 180초 제한·기본 동시 수·기존 단독 재시도 1회는 변경하지 않는다. 최종 전체 종료코드 0 및 CI/Pages·공개 파일 일치 전에는 완료라고 보고하지 않는다.
- 로컬 Windows: 정적 5종·OfficeOps 서버 격리·결정적 VM 통과(종료 0). 포털 11/11·보증서 19/19·auto-sync·VM baseline 4파일 통과, 보호 제거 5/5 의도한 실패 탐지(각 종료 1, 변이 러너 종료 0). 관련 읽기 전용 사전/수정후 검토 완료. 필터 없는 전체 225파일은 PR CI에서 실행하고 실제 결과·재시도·Pages/공개 완료는 해당 PR 검증 기록을 따른다. 실계정·실기기 검증을 뜻하지 않는다.

## 2026-10-03 v337 배포 승인 및 병합 전 게이트

- 사용자가 v336 선택 첨부와 v337 고객용 문구의 배포를 승인했다. 브랜치 `codex/biz-select-send-20261002`에서 업로드·PR·전체 검증·main 병합·Pages 반영을 진행한다. 아래 '미배포/보류'는 개발 당시 기록이다. 실제 공개 완료는 PR/Pages 실행과 라이브 파일·화면 확인으로 별도 증명한다.
- main 기준은 `bea9902`로 재확인했다. 최종 제품 변경 후 선택/문구 79/79, 보호 제거 17/17, 모든 정적·단위 파일 38/38, Pages 허용목록 검사 통과(종료 0). 필터 없는 전체 `node tests/run-all.js` 224개는 병합 전 CI에서 실행하며 결과가 나오기 전 완료로 보지 않는다.
- 별도 `.github/workflows/verify-release.yml`은 main 대상 PR만 검사한다. `contents: read`, checkout 자격증명 미보존/전체 이력, Node 22·기존 Playwright 설정, 인자 없는 전체 회귀·선택 공유 변이·공개 18개 허용목록 staging만 수행한다. Pages 권한·환경·artifact 업로드·배포·비밀값 참조가 없고 기존 main Pages 게이트는 그대로다. 관련 읽기 전용 사전 보안 검토에서 차단 사유가 없음을 확인했다.
- 실제 사업자 원본·고객 발송·계정·Drive·Apps Script·사진/현장 자료는 변경하지 않는다. PC 종료도 이번 승인에 포함하지 않는다.

## 2026-10-02 고객용 문구 20종 v337 (로컬 개발, 미배포)

- 같은 `codex/biz-select-send-20261002`에서 v336 선택 첨부 기능 뒤에 고객용 초안 20종을 추가했다. `bizCustomerPresets`를 기존 추천 11종 뒤에 전개하여 종전 인덱스는 유지한다. 기본 문구는 총 36종이다. 기존 저장·수정·삭제 문구를 자동 이관/덮어쓰기하지 않고 직접 추천 선택/추가 때만 저장한다.
- 변경 작업·일정·정산은 부드럽게/명확하게 두 표현이다. 실제 금액·일시·계좌·점검 원인·책임·보상·미납/입금 완료를 단정하지 않는다. 고객용 초안 안내 한 줄을 보강했고 실제 발송·서버·Drive·자료·PC 종료는 변경하지 않는다. 기존 share/send/storage 동작은 이번 문구 추가에서 그대로다.
- 최신 빌드 3곳은 `hyeonjang-v337-customermessages`. 문구/선택 합성 검사 79/79, 보호 제거 변이 17/17, 모든 정적·단위 파일 38/38 통과(종료 0). 읽기 전용 문안 검토 완료. CUA 로컬 PC/360px에서 추천 선택·기존 첨부 유지·초안 표시, 넘침 0·버튼 44px·입력 16px 확인. 전체 브라우저 CI·실제 카톡 수신·공개 배포는 미진행이다. 문구 목록/예시/검증 경계는 `docs/customer-messages-v337-20261002.md`.

## 2026-10-02 사업자 자료 선택 공유 v336 (로컬 개발, 미배포)

- 기준 main은 `bea9902`, 공개 v335다. 사용자 요청은 상황별 문구 확대와 매번 체크한 사업자등록증·통장사본·명함·추가사진만 공유하는 기능이다. 실제 서류·Drive·서버·계정·고객 발송·공개 배포·PC 종료는 변경하지 않는다.
- `bizSelectedEntries` 한 곳이 공유와 다운로드 대상을 결정한다. 첨부 선택은 화면 세션에만 유지하며 새 열기/닫기에 해제한다. 내부 문구 변경/사진 등록에는 유지한다. 빠른 선택 버튼은 체크만 바꾸고 발송하지 않는다. 문자앱은 글만, 파일 공유 미지원/취소/실패는 자동 글 공유·다운로드·복사를 하지 않는다.
- `loadBiz`는 strict 읽기 전용이다. 기존 수정/삭제/빈 문구를 보존한다. 추천 문구 11종을 추가했고 추천 선택/명시 추가 버튼으로만 저장한다. 원본 EXIF 대신 기존 canvas JPEG 등록 경로를 유지하고, 저장된 이미지 URL은 raster data URL만 허용한다.
- `__bizEpoch`는 지연 작업의 새 창 변경을 차단하고 `bizWithEdit`는 겹치는 수정/삭제를 막는다. 선택된 추가사진 앞 항목 제거 시 같은 사진의 인덱스를 보정한다. 새 문구는 빈 `biz_text`까지 저장한다. 공유창 전달·다운로드 요청을 실제 수신/저장 완료라고 기록하지 않는다.
- 빌드 3곳은 `hyeonjang-v336-bizselect`. 신규 합성 DOM/IDB 검사 `biz-select.unit.js` 54/54, 보호 제거 `biz-select.mutations.js` 13/13 탐지, 전체 정적·단위 파일 38/38 통과. CUA 로컬 PC/360px 화면에서 넘침 0, 버튼 44px, 입력 16px를 확인했다. 실제 휴대폰/카톡 수신과 필터 없는 전체 브라우저 회귀는 미검증이며 배포 전 게이트로 남긴다. 상세 `docs/biz-select-v336-20261002.md`.

## 2026-10-02 운영 연결·동호수 업무·배정 수락 v335 (배포 후보)

- 사용자 승인 범위는 조사 후 1→2→3 구현과 브랜치 업로드·PR·main 병합·GitHub Pages 배포다. 실제 Apps Script 설치·속성·계정·Drive 자료·사진 배정 변경·문자/푸시·PC 종료는 포함하지 않는다.
- 기준 공개 main은 `6710e52`, PR #165의 v334다. v333~v334 전체 220/220 및 Pages 실행 `36964190482` 성공과 공개 18개 파일 대조를 확인했다. 아래 옛 '미배포' 표기는 당시 개발 단계의 기록이며 현재 상태는 이 절을 따른다.
- 현장 앱 대시보드/웹 접수에 「운영 연결 점검」 추가: 초기 열기는 읽기 전용이고 직원 서버 `health`는 직접 눌러야 요청한다. 설정·응답·실계정 인증·원본 존재는 구분한다. 비밀번호·토큰·폴더 ID는 표시하지 않는다. 늦은 응답은 화면/서버가 바뀌면 폐기한다.
- 「연결 JSON 만들기」는 안전판·CAS·내구 저장 경로로 프로젝트 내부 `companyProjectKey` UUID를 최초 1회 저장한다. 41개 최상위 직렬화 키는 그대로다. 아파트명·등록 동호수/공용부만 명시 내보내며 고객·메모·사진·금액은 넣지 않는다. JSON은 회사 대표에게만 전달한다.
- 직원 서버의 `project-units-v1` / `task-ack-v1` capability를 보고 새 기능을 연다. service는 `company-team-v3`, schema는 1로 유지한다. 구서버의 기존 업무 수정은 가능하고 새 기능은 업데이트 필요로 안내한다. 백엔드 소스만 변경했으며 Pages 병합으로 실제 Apps Script는 바뀌지 않는다.
- 대표만 동일 서버의 연결 JSON을 미리보고 아파트 대상을 재확인해 저장한다. UUID는 유일/불변, 사용 중인 위치는 제거·변경 금지. 사진 연결 업무의 프로젝트/위치 재귀속 금지. 서버·화면 양쪽에서 직원/외주·팀장의 위치 목록을 볼 수 있는 업무 범위로 제한한다. 이름으로 자동 병합/사진 이동하지 않는다.
- 현재 담당자만 `taskAcknowledge`로 명시 수락한다. 서버 시각·배정 버전으로 기록하며 클라이언트 위조·대리 서명을 거절한다. 담당자/현장/위치/일정/지시 변경 시 재수락, 진행 보고는 기존 수락 유지. 응답 유실은 같은 UUID, 충돌은 최신 내용을 다시 읽고 확인을 다시 체크한다. 최대 100건 이력은 지우지 않고 한도에서 멈춘다.
- 테스트: `company-links-ack.unit.js`, `company-links-ack-ui.e2e.js`, `operations-connections.e2e.js`; 보호 제거는 `node tests/company-links-ack.mutations.js`. APP_BUILD/SW/version-sync는 `hyeonjang-v335-operationslink`.
- 마지막 코드 변경 후 인자 없는 `node tests/run-all.js`는 223/223 통과, 최종 실패 0, 종료 코드 0(17.5분·동시 3)이었다. `office-ops-conversion`의 병렬 형제 탭 저장 예상값 실패는 같은 코드 단독 재시도 106.3초로 통과했고 총 재시도 1회다. 단언·180초 제한·재시도 정책은 유지했다. 보호 제거 48/48 탐지도 통과했다. 로컬 결과는 `docs/operations-links-v335-20261002.md`, 병합 후 CI·Pages·공개 파일/화면 최종 확인은 해당 PR 검증 기록을 따른다. 실서버/실계정 검증과 혼동하지 않는다.

## 2026-10-02 직원 원본 대기열 개선 v334 (PR #165로 웹 배포 완료)

- 직원 원본 대기열은 직원 ID 하나가 아닌 팀 서버 URL·인증 서버 URL·회사 ID·인증 사용자 ID·직원 ID의 결합으로 분리한다. 검증된 연결 정보가 없으면 등록/전송하지 않는다. 서버를 바꿔도 원래 회사의 기기 원본은 보존한다.
- IndexedDB `hj-team-upload` 버전 1을 유지한다. 직원 ID만 든 이전 레코드는 자동 이관·전송·삭제하지 않는다. 현재 직원 ID에 해당하는 보류 건수만 안내하고, 파일명이나 다른 직원의 자료는 화면에 노출하지 않는다.
- 대기열 불러오기·저장공간 확인·원본 읽기·동영상 조각 읽기·충돌 재조회 뒤에 연결/로그인 세대와 권한 초기화 세대를 재검사한다. 취소 후 아직 보내지 않은 사진/조각은 전송하지 않는다. 이미 접수된 서버 원본은 취소로 삭제하지 않는다.
- 직원 작업실 → 프로젝트 사진에 현장·업무명·기기 등록 시각, 현장/상태 필터, 개수 요약, 현재 필터의 일시 오류 원본만 수동 일괄 재시도를 추가했다. 일시 오류 재시도는 원본·evidence ID·requestId를 유지한다(확인된 revision 충돌의 새 요청 발급은 기존 규칙 유지). 권한/형식 오류는 일괄 재시도에서 제외하며, 동료의 기기 대기열을 공유하지 않는다. 사진 올리기 버튼은 대기열보다 위에 두고 빈 대기열의 필터는 숨긴다.
- `team-upload-scope.e2e.js`, `team-upload-queue-ui.e2e.js`와 보호 제거 변이 검사를 추가한다. APP_BUILD / SW / version-sync는 `hyeonjang-v334-staffqueue`다. 기존 41개 직렬화 키, 원본 사진, Drive, Apps Script 백엔드와 실제 직원 계정/접수 자료는 변경하지 않는다.
- 당시 개발 요청에는 원격 배포가 포함되지 않았으나 이후 사용자가 전체 묶음을 명시 승인하여 PR #165로 웹 배포했다. v333 내용도 함께 포함됐다. 실제 Apps Script·실계정 전송·PC 종료는 수행하지 않았다.
- 전체 검사에서 실제 모바일 데모 종료 버튼이 탭 변경 경고에 가리는 결함을 확인했다. 경고의 저장 차단 상태를 해제하지 않고 데모 띠를 경고 아래로 배치하며, 경고 생성/닫기/창 크기 변경 때 갱신한다. `demo-banner.e2e.js`와 보호 제거 2개 변이가 실제 클릭·리로드와 경고/차단 상태 유지를 검증한다.
- `office-ops-isolation`의 중복 계산은 불변 토큰의 구조 캐시·정확한 소스 접두사/개행 경계의 추가 토큰화·동일 후보 함수 본문 캐시로 줄였다. 다른 원본/본문/스크립트 경계는 전체 분석한다. 차가운 전체 토큰화와 캐시 결과(위치·줄바꿈 포함)를 직접 비교하며, 모든 기존 격리·결함 주입 단언과 180초 제한을 유지한다.
- 최종 코드 변경 후 인자 없는 `node tests/run-all.js`는 220/220 통과, 실패 0, 재시도 없음, 종료 코드 0(19.8분·동시 3)이었다. 보호 제거 변이 27개(기존 업로드 10·연결/비동기 보호 11·대기열 UI 4·데모 경고 2)도 모두 탐지했다. 합성 자료·모의 서버 검사이며 실계정 인증/실제 Drive 전송/실기기 검증을 대신하지 않는다.

## 2026-10-02 Claude v332 후속 안전 검토 v333 (로컬 개발, 미배포)

- 기준은 `origin/claude/recent-web-project-a1foj1`의 `3fed1d7`이다. 공개 main/Pages는 v331이며 이 후속 작업은 실계정·프로젝트·사진·Drive 자료를 변경하지 않는다.
- 전체/선택 복원은 `hjSavedFileMatches`의 일대일 매칭을 공유한다. Drive 원본 ID·확인된 SHA-256·서버 원본 ID가 다르면 같은 경로/이름/크기라도 배정을 옮기지 않는다. 애매한 후보는 추정하지 않고 저장 기록을 남긴다.
- 저장 충돌 비교는 구성된 서버의 `load`만 읽고 건수/변경 여부를 표시한다. 비교 중 기기 자료·서버 연결·revision·창이 바뀌면 결과를 폐기한다. 비교 버튼은 적용·백업·저장·자동 병합을 하지 않으며 기존 3가지 선택과 안전판 가드를 유지한다.
- `file-identity.e2e.js`, `sync-conflict-preview.e2e.js`와 보호 제거 변이 검사를 추가한다. APP_BUILD / SW / version-sync를 `hyeonjang-v333-restoreguard`로 맞췄다. 마지막 코드 변경 뒤 필터 없는 전체 회귀가 필요하다.
- 전체 검사에서 발견한 기존 테스트 실행 문제도 수정했다. `operations-review`는 Windows에서 Playwright 기본 브라우저를 쓰며, `settings-safety`는 초기 문서의 load 이벤트와 데모 종료 reload를 혼동하지 않도록 실제 navigation·부팅 완료를 기다린다. 기대값·파일당 시간 제한·재시도 횟수는 바꾸지 않는다.
- 직원 서버의 실제 설치·Google 승인·직원 인증·실기기 점검과 웹 병합/배포는 별도 승인 및 검증 대상이다. 소스 검사를 실제 운영 활성화로 보고하지 않는다.

## 2026-09-26 현장 안전 v330 (PR 후보, v329 위 — 같은 PR #162)

3차 묶음(범위 밖 결함 5건) + **발굴 검토**: 8영역(견적·일정·사진 유입·정산·보증·관리사무소·복원·v329 통합)에 발견자, 발견마다
코드 근거·운영 규칙 두 반박자 — 둘 다 인정한 39건 중 38건(1건은 3차에서 이미 고침)을 여섯 작업 트리에서 고쳤다. 반박된 12건은 결함 아님.
- **매출·청구 한 벌**: 매출은 `hjSalesEntries()` 한 곳(부가세 신고 `vatReportData`·세무 엑셀·월말 결산 `collectQuotesByMonth`), 청구는
  `hjEstBill(name,groups)` 한 곳(집계된 견적 묶음마다 최신 앱 견적 품목, 묶음이 다르면 합친다 — v328 `hjCountedEstIds` 규칙의 확장).
  `projStats` 에 `bill`(청구서 공사대금 합계)·`billVat` — **잔금 due = bill + 추가공사 − 받은 돈**(부가세 별도 견적도 청구서와 같은 값).
  미연결 앱 견적은 **수주 표시(result 'won')일 때만** 매출. 받은 돈 음수 정정은 모든 보고에 들어간다. **매출·청구를 새로 셀 때 이 두 함수를 써라.**
- **견적 편집**: ✍ 편집은 앱 견적이면 원래 견적을 `editQuote`(깊은 복사), 엑셀·PDF 견적이면 부가세 포함/별도를 사람이 고른다(`quoteSupplyForTotal` —
  나눠떨어지지 않으면 '포함'을 내놓지 않는다). 저장하면 원본 사본 묶음 전체에 exSum. AI·사진 견적 초안은 **[저장] 전에는 목록에 없다**
  (`quoteCommitEditing` 한 곳, [목록으로]는 `quoteEditDirty` 면 묻는다). [📤 보냄]은 보낸 날짜만(종결·수주 유지). 목록의 앱 견적 금액칸은 읽기 전용.
  applyData 는 원본 견적이 없는 `quote_<id>` 파생 파일을 지운다.
- **일정**: `saveScheduleEdit` 는 레코드를 **바꾸지 않고 칸만 덮는다**(report·labor·prep·asId·icsUid·payPlan 보존, 0시간 허용). 세금 일정은 안정 id
  `tax_<날짜>_<종류>` + `state.calendarImports` 의 'tax:' 표식 — 지우거나 고쳐도 되살아나지 않는다. 분할납 💰 일정은 `payPlan:'down|mid|bal'` —
  다시 저장하면 앞으로 올 옛 회차를 갈아 끼운다(지난 날짜 회차는 받은 것으로 보고 둔다), 비율 합 100% 아니면 저장·문자 막음. 인건비 장부
  [지출 반영]은 현장 전체 기간 합계.
- **사진 유입**: 이름만 같은 기록끼리 합치지 않는다(iPhone 은 늘 image.jpg) — 서버 목록 병합(`relayLoadDriveFiles`)은 빈 미배정 복구 기록만
  합치고, 연결은 크기가 하나로 맞을 때만(둘 이상이면 고르지 않고 미배정). applyData 이름 폴백은 크기·현장이 달라도 안 합친다. 전송 대기열 항목은
  `ref`('k:'+fileKey)·project 를 기억해 성공 때 그 기록에 Drive ID 를 붙인다(`relayQueueLinkUpload`). 촬영 버튼 동영상은 앱 목록에만(서버 백업은
  사진 전용, 원본은 [🎬 원본 관리]). 같은 경로를 미배정으로 저장해 둔 정리 폴더 사진은 PC 스캔이 현장을 되살리지 않는다(`_orgNullKnown`, 세션 전용).
- **날짜**: 사용자 날짜는 `localDate()`·`localStamp()`. `toISOString().slice(0,10)` 류는 `tests/local-date.check.js` 가 막는다(허용 8곳 = 파일 이름·UTC 검증,
  줄마다 이유). **보증 만료는 `hjWarranty(p).end` 한 곳**(알림·점검 문자·보증서 같은 값, 보증 시작 안 누른 현장도 36개월). 완료를 내리면 준공일은
  `doneAtPrev` 로 옮겼다가 다시 올리면 되살린다 — 준공일을 바꾸는 길은 🛡 보증 수정의 준공일 칸(doneAt 도 맞춘다). [✍️ 서명 확인] 뒤
  `warrantyLinkSignedOpen` 이 서명 든 보증서를 연다. 보증 조항 `hjWarrantyClauses(termLabel,fromLabel)`.
- **관리사무소**: 오더 사진(`aptPhotoList`)은 그 단지 안에서만·동/호 경계 일치, 📸 탭도 같은 묶음(`__aptPhotoOrderId`). 정산서 부가세 표기는 오더의
  실제 조건(모르면 표기 없음). 미입금 청구는 6개월 창 밖이어도 보인다.
- **복원·삭제**: JSON 불러오기·엑셀 이사 전 안전판(`hjSnapshot(…,true,true)` — 실패하면 멈춤, 빈 새 기기도 되게 allowEmpty). 이사 마법사 JSON 버튼 =
  파일 고르기. AS 삭제는 `hjAsDelete` 한 곳(확인·안전판·연결 방문 일정 따로 묻기). 보증 링크 같은 contractId 는 한 줄.
- **3차(범위 밖)**: 보증 링크 idem 에 내용 지문, 카톡 카드·공사 스토리에 계약 부가세·공사기간(기록 값만), 지운 현장의 수금 일정 정리,
  전체장부 엑셀에 AS 새 칸·현장 부대사항(출입번호 걸러짐), 접는 머리 44·검증 오류 칸 표시 17곳 더, 계약 특약 검토 문서
  `docs/계약-특약-검토-20260926.md`(대표가 문안을 고른다 — 법률 자문 아님).
- 대표 확인 대기(v330): ① **부가세 별도 견적의 잔금·입금 문자·고객 페이지·영수증에 부가세가 붙는다**(청구서와 같게) ② AI·사진 견적 초안은 [저장]
  전 새로고침하면 사라진다 ③ 엑셀·PDF 견적 ✍ 편집 때 부가세 포함/별도를 매번 묻는다 ④ 보증 만료 알림·무상점검 제안이 약 1년 → 가장 늦은
  항목 끝(약 3년)으로 — 마감 1년 전 점검 알림을 따로 원하는지 ⑤ 정산서에 부가세 조건 모르는 손 입력 오더는 표기 없음 ⑥ 카톡 공사 스토리
  계약 줄 '(부가세 포함) — 서명 완료 · 공사기간 …' ⑦ 계약 특약 문서의 6문항 ⑧ 분할납 수금 여부를 날짜로 판정(미리 받은 앞날짜 회차는 다시
  저장하면 새 금액으로) ⑨ 이름이 같은 옛 사진은 확신이 없으면 미배정으로 남는다(미배정이 조금 늘 수 있다).
- 남은 것: 전송 대기열 연결 실패 때도 항목을 지워 fileId 를 잃는다(low) · AS 에서 방문 일정 날짜를 바꿔도 visitAt 안 따라감 · AI set_labor 가
  '이달현장합계' 라고 보고 · 선택 복원이 같은 이름 현장이 있으면 수금 일정·'(삭제됨)' 기록을 다시 잇지 않는다.

## 2026-09-26 폰 규칙 한 벌·실무 빈 고리 v329 (PR 후보, v328 위)

v328 과 같은 PR(#162)에 얹었다. 작업 트리 6개에서 구현 → 적대적 검토 → 고침.
- **폰 전역 규칙(body.mobile-mode 와 `@media(max-width:640px)` 양쪽)**: 입력 16px(`!important` — 인라인 113곳을 이긴다, 큰 글씨 모드는 `max(16px,…)`), 체크박스·라디오 22px + 감싼 label 44, `tel:`·`sms:`·버튼형 링크 44, 버튼 44. **새 화면에 16px·44px 을 또 덧대지 마라** — 패널별 덧댐은 죽은 줄이라 지웠다. 인라인 `min-height` 44 미만 버튼은 `tap-inline.check.js` 가 막는다. `--muted` #587391(흰 바탕 4.9:1), `.footnote` = var(--muted) — 대표 승인 2026-09-26.
- **`tests/mobile-more-sweep.e2e.js`**: 더보기 119화면을 대상 함수 스텁 없이 실제로 연다 — 360 폰 모드·360 PC 모드(@media 만)·768 폰 모드(body 규칙만) 세 번. 넘침·44·16·체크박스 22·Esc 초점 복귀·대비. 허용목록 3(addproject 브라우저 prompt·opendrive 새 창·restore PC 전용). 새 더보기 기능은 여기서 자동으로 검사된다.
- **AI 비서 시트**: role=dialog·폰 뒤로가기 = 닫기(`mobileSheetHistoryOpen`)·스크롤 잠금(`body.ai-sheet-open` — `modal-open` 을 쓰면 위에서 모달이 닫힐 때 풀린다)·연 버튼으로 초점(`aiSheetOpenA11y`/`aiHide(fromHistory)`).
- **검증 오류는 칸에 `hjFieldIssue(el,msg)`**(aria-invalid·칸 아래 role=alert·입력하면 풀림, 토스트는 그대로). AS·아파트 오더·거래처·자재·수금·노하우 7화면만 붙였다 — 나머지 검증 토스트 약 50곳은 아직. `#toast` role=status, 표시 시간 2.4초+글자당 40ms(상한 6초). 자료 없는 통계(funnelView·cashFlow)는 숫자 대신 .empty — '안정적' 단정 금지.
- **대시보드 표 카드화**: `dash-cards` 클래스 + `hjDashCardLabels`(헤더 → `data-label`), 폰이면 `wrapWideTables` 가 `.tbl-scroll` 로 감싸지 않는다(`hjDashCardsPhone` = CSS 와 같은 두 조건). 아파트 오더 줄 `.apo-head/.apo-tools` 는 폰에서 줄바꿈.
- **AS 기록(asLog 레코드 안)**: visitAt(넣으면 일정 등록을 묻고 `visitSchedId` 로 기억 — 다시 바꾸면 옮긴다)·fix·fee(비우면 무상, **옛 완료 기록에 '무상'을 지어내지 않는다**)·warrantyItem(**접수일 기준** 보증 안/밖)·photos(안정 참조). 'AS 방문' 일정은 공사 기간 계산에서 뺀다. 접수·보증 목록에 보관 현장 포함(`warrantyList(withArchived)`, 알림 `warrantyDue` 는 여전히 뺌). 고객 안내 문자는 기존 `msgTemplate('as')` 복사·공유뿐.
- **준공 체크 → 기능**: `STAGE_CHECK_GO`·`stageChecklistItems(p,idx)`. 예치금(siteRules.deposit)이 있으면 '관리실 예치금 환급 확인' 행. 작업지시 주의사항은 `hjSiteText`(출입번호 걸러짐)로 미리 채운다. 계약 초안 7항에 작업시간·엘리베이터·폐기물 칸 값(새 문구 없음). 도어락 안내는 문안이 없어 버튼 없음(문안 신설은 대표 승인).
- **견적 흐름**: 「📐 실측에서 가져오기」(`#qmMeasure`, 단가 0 — 금액을 짓지 않는다, `measureRef` 로 중복 방지). 미수주 **종결 = 옛 '실패'(result:'lost') 한 개념** + `lost:{at,reason}`(`HJ_QUOTE_LOST_REASONS` 5개), 수주 분석은 `quoteStatus` 한 곳으로 센다(수주 = 현장 연결 또는 수주 표시 — 결산 수주율이 오를 수 있다). 30일 지난 진행 견적은 `quoteStaleData`(365일까지). `customerTimeline` = `hjStoryData`(고객 화면에 계약·AS·보증·추가공사도 보인다).
- **v328 통합 후속(같은 PR)**: 청구서·명세서 품목과 `hjExtrasBill` 이 같은 '집계된 견적'(`hjCountedEstIds`)을 본다. 견적에 담는 추가공사는 부가세 포함/별도 둘 다 청구 합계가 확인 금액만큼만 오르게 단가를 역산한다. 이름 변경은 `due_` 수금 일정 id·제목까지. 전체장부 엑셀 **11시트**(추가공사 시트 — '견적에 담김' 행은 들이지 않는다). 선택 복원은 같은 `officeIntakeProjectId` 쌍둥이를 만들지 않고, '(삭제됨)' 기록이 하나뿐이면 다시 잇는다(`hjProjectTombstonesOf`). 지운 portal_key 는 IDB `portal_key_dropped` 로 되살아나지 않는다. 검사 `v328-integration.e2e.js`.
- 대표 확인 대기(v329): ① 폰 폭에서 입력·버튼이 커져 긴 화면이 조금 더 길어짐, 보조 글자 색 ② 준공 체크의 보증서·리뷰 버튼은 완료일이 생긴 뒤에야 동작 ③ 견적 '실패' → '종결' 표기(엑셀 상태 열 포함) ④ 공사 스토리(고객 카톡)에 'AS 처리 — 처리 내용 30자' 줄 ⑤ 통계 빈 화면 문구·토스트 최대 6초 ⑥ 부가세 모를 때 종이 계약 초안 문구 ⑦ '견적에 담김' 추가공사는 엑셀 이사 때 기록이 안 옮겨짐.
- 남은 것(다음 묶음): 지운 현장의 `due_` 수금 일정이 제목째 남는다(hjDeleteProjectCore) · 전체장부 엑셀에 AS 새 열 없음 · 사례 zip summary 32px.

## 2026-09-26 계약·정산 정확성·데이터 안전·개인정보 v328 (PR 후보)

대표 "위 내용 진행"(2026-09-26). 작업 트리 10개에서 구현 → 적대적 검토 → 고침을 거쳐 합쳤다. 기준 main `b519e35`(v327).
- **전자계약 body(`contractSend(p,amount,terms)`)**: `vatIncluded` 는 **true/false 로 명시**, 모르면(표기 없는 엑셀·PDF·손으로 고친 금액·견적마다 다름) 확인 화면에서 사람이 고르기 전엔 서버를 부르지 않는다. 서버 `ctStandardBody_` 는 값이 없으면 '(부가세 별도)'로 찍는다. `period` 는 이 현장 일정에서(💰·상담·실측 제외), 없으면 보내지 않는다. `scope` 는 **늘 배열**(빈 문자열이면 서버가 제목을 범위 자리에 넣는다), 견적 품목 이름, 사진 전/후 공정명은 거른다. `idem` 에 내용 지문(FNV-1a) — 같은 분 안에 고쳐 보내면 옛 링크가 돌아오던 결함. 검사 `contract-body.e2e.js`(변이 27).
- **계약 조건 정본 `HJ_PAY_RATIO={down:.5,mid:.4,bal:.1}`**(manmool Pure.gs `PAYMENT_RATIO` 와 같은 값, 대표 확정). 보증 기간 문구는 `hjWarrantyPeriodText` 한 곳 — 초안·완료 문자·완료보고서·간이 계약서가 여기서 나온다. **숫자를 새로 적지 마라.** 잔금 = 총액 − 계약금 − 중도금(서버 paymentPlan 과 같은 셈). 간이 계약서의 '보증 개월' 입력칸은 없어졌다(현장 🛡 보증 항목을 따른다). 검사 `contract-terms.e2e.js` 가 '하자보수…1년' 단독 약속 재등장을 정적으로 막는다.
- **엑셀 이사 `__iwFullImport`**: v193 에서 ① 현장 시트 열 하나가 빠진 뒤 원가·완료일이 한 칸씩 밀려 읽혔다. 이제 **헤더 이름으로 열을 찾는다**(`HJ_IW_FULL_COLS`·`__iwCols`), 헤더를 일부만 찾으면 못 찾은 열은 읽지 않는다(옆 칸 값으로 채우는 것보다 빈칸이 낫다). '(보관)' → archived. v193~v327 사이에 내보낸 파일로 이사한 기기는 원가·완료일이 틀려 있을 수 있다. 검사 `ledger-roundtrip.e2e.js`.
- **추가공사 정산 `hjExtrasBill(p)` → {agreed, pending, quoted, total}**: 청구 대상은 확인받음+금액 있음+저장된 견적에 안 담긴 것. `projStats` 가 이 합계를 잔금에 더한다(est 에 섞지 않는다). [➕ 견적에 담기]는 품목에 `extraId` 를 남기고, 옛 품목은 같은 이름·같은 금액이면 담긴 것으로 본다 — **애매하면 청구서에서 뺀다**(이미 나간 문서를 두 번 청구하지 않게). 청구서·명세서·정산 요약·보증서 프리필·공사 스토리·고객 페이지 잔금이 같은 값. 확인 글(`hjExtraText`) 고객 문구는 그대로. 검사 `extras-settle.e2e.js`.
- **현장 이름 키 저장소 목록의 정본 `hjProjectRefWalk(name,visit,identity)`**: files(+_aptUnit)·schedule·notes·payLog·asLog·quotes·expenses·workLogs·trips·satisfaction·aptOrders·aiOps.queue + 이 폰 `hj_calc_log/cart`. 이름 변경은 전부 따라가고, **삭제는 기록을 지우지 않고 '(삭제됨) 이름 · 날짜' 로 옮겨** 같은 이름 재생성 때 옛 수금·AS·견적이 붙지 않게 한다. UI·AI 삭제가 같은 함수. `renameProject`·삭제는 안전판을 먼저 찍느라 async — 누르고 바로 state 를 읽는 검사는 기다려야 한다. 새 이름 키 저장소를 만들면 `hjProjectRefWalk` 에 넣어라. 검사 `project-rename.e2e.js`.
- **사진 안정 참조 `hjFileRef(f)`('d:'+Drive ID 또는 'k:'+fileKey) · `hjFilesByRefs`**: 파일 id(uid)는 부팅·복원·스캔마다 바뀐다. `casePack.photos`·`extras[].photo`·`warrantyDoc.photoIds` 는 안정 참조를 저장하고 옛 id 도 읽어 조용히 옮긴다(뒤처진 탭은 쓰지 않음). 이름·크기 짐작은 **그 현장 사진 안에서만**. 정말 없어진 사진은 '사진을 찾을 수 없음 N장' — 자동으로 목록에서 지우지 않는다. 검사 `photo-refs.e2e.js`.
- **파일 필드 복원 정본 `hjApplySavedFileFields(f,s,revert)`**: applyData 병합·되돌리기와 「선택 복원」(`restoreSelectFiles`, fileKey 매칭)이 같이 쓴다. `backupUserEdits` 는 저장 레코드 전 필드를 담는다. 원본/정리본 병합 때 원본 증빙은 옮기지 않고 합치지 않는다. Drive 형식·크기는 Drive ID 가 같거나 빌 때만 덮는다(백업 뒤 붙은 Drive 연결이 크기 0 이 되던 결함). `restore-parity` ⑤ 가 현장 레코드 전체를 merge·revert 로 왕복 비교한다 — applyData 의 `{...clean}` 전개를 명시 목록으로 바꾸면 빨간불. 검사 `restore-select.e2e.js`.
- **📤 사진 묶음**: `hjCaseJpeg` 로 다시 구워(EXIF 없음, 긴 변 1800) `사진_01.jpg` 번호 이름. 굽기 실패는 원본으로 채우지 않고 뺀다. 동영상은 기본 제외, `#pbVideo` 를 골라야 원본 그대로(이름만 번호) 들어간다. 검사 `photo-bundle-privacy.e2e.js`. 대표 확인 대기: 공유 제목·본문에 현장명(동·호수 포함 가능)이 실린다.
- **AI 출구 마스킹 `hjAiMaskOut`**: 도구 결과가 모델로 돌아가는 한 곳(aiAgentSend 의 functionResponse)에서 전화·9자리 이상 숫자열을 '···1234' 로. 날짜·쉼표 금액·'원'이 붙은 숫자·회사 번호는 그대로. 동선 조언 프롬프트 주소는 `hjAddrArea` 로 시·구·동까지. 외부 링크 `target=_blank` 는 전부 `rel="noopener noreferrer"`(`blank-rel.check.js`), `<meta name="referrer" content="strict-origin-when-cross-origin">`.
- **고객 페이지 비밀키 → IDB `portal_key`**(메모리 `__portalKey`, 부팅 읽기 `window.__hjPortalKeyDone`). `serializeData` 의 portalCfg 는 `portalCfgSafe` 로 key 를 뺀다. applyData 는 들어온 key 를 상태에 두지 않고, 이 기기에 키가 없을 때만 한 번 IDB 로 옮긴다. 입력칸은 password, 빈 값 저장 = 안 바꿈, [지우기]+확인. 검사 `portal-key.e2e.js`.
- 작업 트리 병렬 검사 도구: `/tmp/claude-0/hjtest.sh <트리> <포트> <검사…>` — 8299/8398 을 트리별 포트로 바꾼 임시 복사본을 돌린다. `dead-endpoint.check.js` 는 그 임시 복사본 자신을 잡으니 node 로 직접 돌린다.
- 대표 확인 대기: ① 서명 계약서 제4조가 '공사기간은 2026-10-05 ~ 2026-10-09.' 로 끝난다(다듬으려면 manmool 서버 수정·수동 배포) ② 부가세 표기 없는 엑셀·PDF 견적은 보낼 때마다 포함/별도를 고른다 ③ 사진 묶음 제목의 현장명 ④ 묶음 사진 화질(긴 변 1800)이 외주팀에 충분한지.

## 2026-09-25 관리사무소 작업 안내 v327 (배포됨 #161 · Pages #177)
## 2026-09-28 아파트 프로젝트·동호수 사진 정리 v331

- `aptProject*`: 아파트명을 프로젝트로, 동·호수/공용부를 `aptUnits`로 등록한다. PC/사진/아파트 관리 진입점과 미리보기·백업 다운로드 제공. 상세 `APARTMENT-PROJECTS-v331.md`.
- 기존 사진 전용 프로젝트만 명시 확인 후 연결을 옮기고 원래 프로젝트는 보관한다. 금융/고객/업무 참조·완료일·보증 기준·중복·손상 데이터는 자동 통합 금지. 원본 경로/파일/Drive/해시 유지.
- 전체 상태 비교 + `aptUnitMutation`/`durableLocalMutation` 안전판·CAS 경로 필수. 서버 전송/완료보고/보험 제출은 하지 않는다. `apartment-projects.e2e.js` 및 metadata/financial/stale 변이를 검증한다.
- v330 웹은 PR #163, main `f1d86bf`, Pages 실행 `36328490599`로 배포 확인됨. 별도 직원 서버는 소스 준비만 됐고 Google 승인·대표 계정 연결·웹앱 배포는 미완료다. 이 작업이 해당 계정을 임의로 활성화하지 않는다.

## 2026-09-27 프로젝트 사진·보험 제출 준비 v330 (웹 배포, 별도 서버 승인 대기)

- 사용자 목적: 10명 기술자의 업무 배정/진행 → 프로젝트 사진 수집 → 보험 제출 준비. `team.html`의 기술자 일정 / 프로젝트 사진 / 보험 제출 준비를 추가했다. 웹 배포와 비공개 저장소 준비는 확인됐지만 실제 직원 계정 연결·서버 활성화·보험사 제출은 미진행이다. 상세 `TEAM-PROJECT-CLAIMS-v330.md`.
- 서버 health `company-team-v3`, 신규 `TeamProjects.gs`, `TeamEvidence.gs`. 원본 JPG/PNG/WebP 12MiB, 대표 문서 PDF. 회사 JSON 및 첨부 폴더/파일의 비공개·부모 검증을 유지한다. 원본 UUID별 영속 의도+원본 재사용, revision 변경 때도 evidence UUID를 버리지 않는다.
- 10건 배정은 한 snapshot에 원자 저장, 기술자 교차팀 시간 중복 차단. 새 projectId 명시 연결, 사진이 있는 업무 재귀속 차단. 기존 자유문자 프로젝트 이름으로 자동 이관하지 않는다.
- 보험은 owner만 관리. 자료 검토 및 수동 제출 기록은 서버 fingerprint/snapshot + 클라이언트 expectedFingerprint에 묶인다. 다운로드가 제출을 기록해서는 안 된다. 과거 제출 기록은 현재/이전 자료 기준을 표시한다. 실제 보험사 API는 없다.
- 신규 `team-projects.js`, `team-packet.js`는 Pages 허용목록에만 추가하고 SW 캐시에서는 제외한다. 세션/사진/금융 데이터 localStorage 금지. 신규 unit/e2e 및 변이 뒤 최종 필터 없는 `node tests/run-all.js`가 필수다.

## 2026-09-27 직원 작업실 v329 (로컬 구현·미배포)

- 사용자 정정: 조직도 자체가 아니라 소속·역할에 따라 각자 일하는 페이지가 핵심. `team.html`의 내 업무 / 팀별 작업실 / 검수·승인 / 운영 관리가 주 동선, 직원·팀 설정과 변경 이력은 대표 보조 메뉴다. 상세 `TEAM-WORKSPACES-v329.md`.
- 경로는 `#mine`, `#teams`, `#team/<opaque ID>`, `#review`, `#operations`, `#settings`, `#audit`만. 현장명·검색어·보고는 URL이나 localStorage에 저장하지 않는다. 접근 권한 재검증, 작성 중 이동 차단, 필터 초기화·포커스 복귀를 유지한다.
- `task.history`는 서버 생성 append-only, 동일값 저장/동일 requestId 재시도에는 누적하지 않는다. legacy 최초 변경은 마지막 보고 baseline만 보존(과거 전체 복원 아님). 100건이면 새 변경 중단, 기존 이력 삭제 금지. 서버 전체 4M 문자 제한 유지. 재배정받은 직원도 해당 업무 과거 보고를 읽는 계약이다.
- 팀장은 소속 팀만, 직원·외주는 본인 배정만. 직원의 완료업무는 조회 전용. 보완 요청(review→doing)은 새 사유가 필수. 금액/사진/기존 공용 접근 권한은 이 작업실에 자동 연동하지 않는다. 실제 직원 연결과 배포는 여전히 미진행이다.

## 2026-09-27 팀별 운영 v328 (로컬 구현·미배포)

- `team.html` + `team-ui.js` + 빈 `team-config.js`: 별도 직원 업무 화면. `apps-script-team-ops/`는 별도 서버이며 기존 릴레이/관리사무소 포털에 합치지 않는다. 실제 설치·회사 신원·구성원 연결은 미진행. `TEAM-OPERATIONS-v328.md`와 서버 README를 읽고 운영 경계를 유지한다.
- 기본 팀은 대표·관리 / 누수·배관팀 / 인테리어팀 / 관리사무소 대응팀(사용자 확인). 회사 owner/lead/member/external 권한은 포털 역할과 분리. 고객 아파트 포털을 회사 신원 단지로 사용하지 않는다. 과거 APP_TOKEN 접근은 별도 승인된 전환 없이는 차단됐다고 주장하지 않는다.
- 기존 업무는 JSON 초안으로 개별 검토 이관. 자동 삭제/양방향 동기화/실계정 생성 없음. 회사 서버의 immutable snapshots + revision + requestId를 보존하며 public stage에 서버 소스/데이터를 넣지 않는다. 직원 페이지는 SW 캐시에서 제외한다.
- `operations-review.js`: 세대 `lifecycle`, 프로젝트 `costReview`만 중첩 저장. 날짜/원가 CAS·스냅샷 실패 중단. 보증서 HTML·서명 링크·직접 서명·발급 기록은 같은 날짜/기간 snapshot을 따른다. 기존 서명에 snapshot이 없으면 종전 방식이다.
- `media-safety.js` 현장별 100건 원본 일괄 점검 + 완료 영수증 IDB 원자 보관. 서버 `MediaRelay.gs` archive는 기본 OFF, 회사 전용 폴더로 명시 설정한 경우만 사용. 영수증과 과거 snapshot을 지워 중복 전송 방어를 약화하지 않는다.
- 신규 검사: `company-team.unit`, `company-team-ui.e2e`, `operations-review.e2e`, `media-batch-audit.e2e`, `media-journal-archive.unit`. 관련 환경 변수의 변이는 각 파일에서 확인한다. 배포 게이트는 여전히 필터 없는 `node tests/run-all.js` 전체 재실행이다.

## 2026-09-25 관리사무소 작업 안내 v327 (PR 후보)

대표 요청 "관리사무소에 작업 가능한 작업 리스트를 보여 줄 수 있는 창". 더보기(고객·영업) 「📋 관리사무소 작업 안내」
(`officeWorkListView`, 행동 계약 **118→119**). 담당자에게 폰으로 보여 주거나(📺 크게 보기 = 새 창 30px 글씨) 카톡으로
넘기거나(📤 글로 공유 → `hjSiteCopy` 폴백) PDF·워드로 만든다(📄 문서 → `hjDocDeliverView`, ← 뒤로가 이 창으로 돌아온다).
- **네 묶음(`HJ_OFFICE_WORKS`)의 제목·설명은 홈페이지 manmool `office.html` 「관리사무소에서 자주 필요한 보수 업무」와 글자까지
  같다.** 검사 ②가 이웃 저장소(`/home/user/manmool/office.html`)가 있으면 실제로 대조한다 — 한쪽만 고치면 앱과 홈페이지가 다른
  말을 하고 담당자가 헷갈린다. 세부 항목은 공개 사례 26건에서 뽑은 실제 작업이다. **지어낸 공정을 넣지 마라.**
- 안내 문구(`HJ_OFFICE_NOTE_DEFAULT`) 셋: 표준 패키지 상한(대표결정 2026-08-10, 지울 수 있음) · 법정 하자보증(방수 3·설비 2·마감 1) ·
  진행 순서. '무료' 는 쓰지 않는다(cost-honesty). 전화·주소·사업자번호는 `COMPANY` 에서 온다.
- **이 폰 localStorage `hj_office_works` 에만 저장**(v277 계산기 기본값과 같은 방식). 발표 자료라 백업·동기화에 싣지 않는다 —
  serializeData 최상위 키 41개 그대로, `markDirty` 안 부른다. **기본값과 다른 칸만 저장하고 전부 같으면 키를 지운다** — 안 고친
  묶음까지 저장해 두면 다음 버전에서 기본 항목을 고쳐도 그 폰에는 옛 항목이 남는다(검사 ③이 처음 잡았다). ↺ 기본값은 confirm 뒤.
- 옛 더보기 시트(`data-moreaction`)에는 officeops 항목이 없다 — webbridge 항목 뒤에 넣었고 핸들러는 이웃과 같이 중괄호 없는
  `else if(a==='officework')return officeWorkListView();` 꼴이다(검사 ①이 정규식으로 고정).
- `tests/office-worklist.e2e.js` ①~⑥ — 변이 10종 전부 검출. 360px 넘침 0·버튼 44px.

## 2026-09-25 사례 내보내기 안에서 전/후 붙이기 v326 (배포됨 #176)

「전/후 표시 필요」로 센 현장을 그 화면에서 후보로 올린다. 공정이 빈 사진 칸에 [전][후] 버튼이 뜨고, 모아 두었다가
[📌 공정 저장] 한 번에 쓴다(`hjCaseTagSave` — 장마다 안전판을 찍으면 12칸이 금방 찬다).
- **규칙은 보증서 `hjWarrantyTagPicked` 와 같다**: 공정이 빈 사진만, 정리 폴더(`organizedPrefixInfo`) 사진은 건너뛰고,
  `photoIntakePending`·`__tabStale` 이면 안 쓰고, `hjSnapshot(…,true,true)` 가 실패하면 아무것도 안 쓴다. 순수 대입 + `markDirty`.
  `p.phases` 에 올리지 않는다(계약서·카톡 카드·다음 보증서 공사 내용에 '시공 전, 완료' 가 샌다).
- **공정 이름은 `hjPhaseSideName(p,side)` 한 곳** — 현장에 '시공전' 표기가 있으면 그것을 쓴다. 보증서 코드에서 끌어내
  공용으로 만들었다. 두 곳에서 지으면 사진 탭 칩·PDF 묶음이 다른 공정으로 본다.
- 검사 `case-pack.e2e.js` ⑨ — 변이 6종 중 5 검출. 못 잡은 하나: 라벨 안 버튼의 `preventDefault` 를 빼도 체크가 안 바뀐다 —
  HTML 규격이 라벨 안 버튼 클릭을 라벨 활성화에서 제외하기 때문(v319 썸네일 버튼과 같은 자리). 그 줄은 v319 관습대로 남겼다.

## 2026-09-25 첫 화면 사례 후보 v325 (배포됨 #175)

기준 main `3a882ab` = `hyeonjang-v324-photosafety`(Pages #174). `viewDashboard` 의 「✅ 오늘 현장 업무」 카드에
`dashboardCaseSummary()` 한 줄(「📰 홈페이지 사례 후보 N곳 — 현장1 · 현장2 외 · 전/후 표시 필요 M곳」)과
[📰 사례 내보내기] 버튼(`casePackView()`, 인라인 onclick — 대시보드 버튼 관습)을 붙였다. 더보기 안에만 두면
"어느 현장을 아직 안 보냈나"를 폰에서 다시 못 본다(v254 폰 첫 화면 규칙). `dashboardOperationsRefresh` 가 줄만
갱신한다(버튼 DOM 교체 없음 — 모달 닫힌 뒤 초점 복귀). 검사 `case-pack.e2e.js` ⑧, 변이 3/4 검출 —
버튼 인라인 `min-height:44px` 를 30 으로 바꿔도 44 가 나온다(전역 버튼 규칙이 이미 44 를 보장). 인라인은 옆
버튼들과 같은 관습이라 남겼지만 그 줄이 지키는 건 없다 — 44 의 정본은 전역 CSS 다.

## 2026-09-25 프로젝트 표시·사진 우선 스캔 v323 (main 병합됨 #156 · 후속 v324 #157)

- 기준 main은 `86898e0` / v322. 별도 `codex/project-photo-sort-20260925` 브랜치에서 작업한다. 운영 배포 여부는 PR/Pages 결과로 따로 확인한다.
- PC 목록·휴대폰 현장 선택·촬영 현장 선택은 **사진 0개 먼저, 그룹 안에서는 가나다/숫자순**. `projectPhotoCounts`는 `kind=photo`만 세며 영상도 포함한다. 전체 자료 개수는 종전대로 표시한다. `state.projects` 배열·배정·현재 선택·보관 상태는 정렬로 수정하지 않는다.
- 진행/보관 구분은 유지한다. 휴대폰의 현재 현장은 배지로 표시하고, 보관함이 접혀 있어도 현재 보관 현장에는 접근할 수 있지만 사진 0개 진행 현장 앞에 고정하지 않는다.
- `photoFirstDirectoryEntries`는 각 폴더의 **현장사진 디렉터리만 안정 우선 분할**한다. 다른 폴더 상대 순서·백업 제외·접근 실패 기록은 유지한다. 스캔만으로 실제 파일을 이동/삭제하거나 Drive로 업로드하지 않는다.
- 사진 우선 읽기로 raw→정리본 순서가 달라지는 경계: 같은 이름/크기 raw와 정리본은 `loadProject` 및 경로별 수기값 복원까지 양쪽을 보존한다. 그 뒤 두 실제 파일의 SHA-256, 현장/세대/Drive/원본증빙/수동분류 충돌을 확인한 경우만 정리본 경로·핸들을 대표로 쓴다. 파일 읽기 실패·100MiB 초과·세 장 이상·충돌은 그대로 보존한다. 실제 원본 파일은 건드리지 않는다.
- `equalSizeScanPhotoPair`는 저장본 재불러오기 때 모호한 같은 크기 raw/정리본을 이름이나 같은 Drive ID만으로 다시 지우지 못하게 한다. 세션 Set만으로 보호하면 새 기기에서 무너지므로 JSON 왕복 검사를 유지한다.
- 새 검사: `node tests/run-all.js project-scan-order mobile-friendly-ui phase-folder-matching apartment-units`, 정적 서버 8299 실행 후 `node tests/project-scan-order.mutations.js`(11개 변이). 전체 게이트는 반드시 인자 없는 `node tests/run-all.js`로 실행한다.
- Windows 검사 보완: MediaRelay 변이 입력의 CRLF만 LF로 정규화했다. OfficeOps 격리 검사는 마지막 **정확히 동일한 소스** 토큰만 읽기 전용으로 재사용한다. 모든 바인딩 판정/기존 변이는 유지하며 시간 제한이나 기대값을 완화하지 않는다.
- 기존 `apt-side-badge`·`field-search-recovery`의 표시 순서 기대값은 새 사진 0개 우선/사진 개수 문구에 맞췄다. `video-files`는 GPU 녹화 대신 자체 생성한 16×16 VP8 모의 파일을 사용하며, 재생기의 실제 디코딩(`readyState`, 영상 크기)도 확인한다.

## 2026-09-24 📰 사례 내보내기 v321(배포됨 #170) · 사례 후보 v322

운영 기준선은 main `ca7b9e2` = `hyeonjang-v321-casepack`(Pages #170). 전체 회귀 **166개**(check 14 · unit 15 · e2e 137).

**왜 생겼나**: 홈페이지(manmool) 사례 글은 「사진 + 6항목」이 있어야 쓰는데, 현장 사진은 폰과 대표 Drive 에만
있고 그걸 꺼내 넘길 길이 앱에 없었다(2026-09-24 에 실제로 막혔다 — 이 세션의 Drive 연결은 다른 계정이었다).
더보기 「📰 사례 내보내기」(`casePackView`, 행동 계약 **117→118**)가 현장 하나를 zip 으로 만든다.

- **사진은 canvas 로 다시 굽는다(`hjCaseJpeg`)** — 원본 JPEG 의 EXIF(촬영 GPS·기기)가 공개 사진에 실리면 고객 집
  좌표가 새어 나간다. 긴 변 1800·JPEG 0.86(홈페이지 `assets/cases` 규격). 검사는 시드 원본에 실제 `Exif`·`GPSLatitude`
  조각을 박아 넣고 산출물에 없는 것을 본다 — 시드에 없으면 그 검사는 통과하고도 아무것도 안 지킨다.
- **파일 이름은 `01-전.jpg` 처럼 번호+전/중/후만**. 원본 파일명('김철수 1302호 완료.jpg')이 새지 않게.
- **`hjCasePii` 는 셋만 본다** — 동·호수(`\d동\d호`)·전화번호·출입 번호(`hjLooksLikeAccessCode`). 넓히지 마라, '보양비
  30000원'·'107동 앞' 이 막힌다(v284·v286). 걸리면 **적은 글은 지우지 않고** 칸 아래 경고 + 복사·ZIP 거부.
- 동네+단지 칸은 `hjCasePlaceOf(현장명)` 으로 미리 채운다(`aptNameParse` → complex, 아니면 끝의 동·호 제거).
- **6항목 텍스트 형식은 manmool `scripts/new-case-post.mjs` `parseMaterial` 이 읽는 `1. 동네+단지:` 줄** — 바꾸면 저쪽도.
- 값은 `p.casePack`({place…duration, photos:[id], consent, sentAt}) — 최상위 키 41개 그대로. 동의(consent) 없이는 안 만든다.
- 보관 현장도 목록에 넣는다(끝난 현장이 곧 사례 후보). 현장 객체는 입력마다 다시 찾는다(`live()`).
- `tests/case-pack.e2e.js` ①~⑥ — 변이 13종 전부 검출. JSZip 은 스텁(site-zip 과 같은 방식), 다운로드 앵커는 가로챈다.
- **v322 사례 후보(`hjCaseCandidates`)**: 화면 맨 위 「📋 아직 안 보낸 사례 후보 N곳」. 조건은 **전·후 사진이 둘 다 있고
  `sentAt` 이 없는 현장**(보관 현장 포함, 최근 사진 순). 전·후 중 하나라도 없으면 후보가 아니라 「전/후 표시 필요」로 따로
  센다 — 공정(`_phase`)만 붙이면 후보가 된다. 판정은 `hjPhaseHit` 한 곳(전후 갤러리·보증서와 같은 쪽으로 본다).
  ⑦ 변이 6종 — 처음엔 '전만 있어도 후보' 변이가 살아남았다: 시드에 전 사진만 있는 현장이 없었다. 시드를 보강해 잡았다.

## 2026-09-16~19 서류 내보내기·보증서 서명·동·호수 표시·간이영수증 v306~v318 (운영 배포됨)

운영 기준선은 main `8eedf70` = `hyeonjang-v319-phonetap` (2026-09-19 Pages run #168 성공). 전체 회귀는 **165개**
(check 14 · unit 15 · e2e 136 — v320 app-icons 포함). v316 #165 · v317 #166 · v318 #167 이 각각 전체 회귀를 통과하고 나갔다.
아래는 이 구간에서 생긴 **불변식과 교훈**이다. 서사가 아니라 다음 사람이 걸려 넘어질 자리를 적는다.

**전자계약 서버(manmool) 계약 — 하자보증서 링크 서명(v317 · manmool PR #199)**
- `quickSend { docKind:'warranty', title, customer:{name,phone}, body:{clauses,…} }` 로 보증서를 만든다. 보증서는 **금액 0 허용·대금 회차 없음·조항 없으면 BAD_REQUEST**.
  서버는 보증 문구를 지어내지 않는다 — 앱이 보낸 조항이 곧 고객이 읽는 것이다.
- `contract.signature { id }` (관리자 전용)가 서명 PNG 를 되돌려준다. 서명 전은 BAD_STATE. 완성본은 사진 때문에 **앱이** 만든다.
- **보증 조항의 정본은 `hjWarrantyClauses(termLabel)` 한 곳**이다. 종이(`warrantyHTML`)와 링크 본문(`hjWarrantyLinkBody`)이 여기서 나온다. 두 곳에서 지으면 '받은 보증서'와 '서명한 보증서'가 갈라진다.
- 확인자 전화번호는 서버로만 가고 `p.warrantyLinks[]` 에는 **저장하지 않는다**(검사로 고정). 서명은 `p.warrantySigs[]` 에 480×135 PNG 로 영구 보관(`via:'link'|없음`).
- 🅱 **Apps Script 배포는 대표가 손으로** 한다. 병합만으로는 서버가 바뀌지 않는다. 배포 뒤 편집기에서 `ensureSheets_()` 한 번 — `Contracts` 시트 **끝**에 `docKind` 열이 붙는다(2026-09-19 현재 미배포·대표 대기).

**현장 객체 안에 붙은 것(직렬화 최상위 키 41개 그대로)**: `p.warrantyDoc`(완료보증서 보관본, 사진은 id 만) · `p.warrantyLog[]`(실제로 PDF·워드·HTML 을 가져간 시점에만) · `p.warrantySigs[]` · `p.warrantyLinks[]`. 새 키를 최상위에 만들지 마라 — 여섯 곳을 고쳐야 하고 `serialized-keys.check.js` 가 막는다.

**문서 내보내기(v310 `hjDocDeliverView`)**: PDF 는 숨은 iframe 인쇄(`hjDocPrint`, 사진 로드 대기 3초 상한), 워드는 **MHTML**(`hjDocWordMhtml` — `data:` 이미지는 워드가 빨간 X 로 그린다; 조각 주소는 `http://hyeonjang.local/…` — `file:///` 는 Chromium 이 막는다), HTML 은 공유. `opts.onDeliver(via)` 는 실제로 가져간 때만 부른다(인쇄 취소는 '발급'이 아니다). **워드에서 사진이 실제로 보이는지는 진짜 워드로 확인된 적이 없다**(Chromium 구조 검사만) — 대표 확인 대기.

**모달 버튼은 직접 배선**: `#modalRoot` 는 `#view` 의 형제라 `#view` 클릭 위임이 닿지 않는다. `openModal` 뒤 `root.querySelector(...).onclick=` 으로 건다. `tests/modal-binding.check.js`(v309) 가 위임에만 기댄 죽은 모달 버튼을 잡는다. 반대로 `#view` 안의 새 `data-*` 버튼은 위임 셀렉터 목록(`e.target.closest('…')`)에 넣어야 한다 — v317 `[data-wlpull]`, `click-delegation.check.js`.

**현장 목록 동·호수 배지(v318 `aptUnitBadge(p,dupeNames)`)**: PC 사이드바(`render/addProjItem`)와 폰 시트(`openProjectSheet`)가 같은 함수를 쓴다. 규칙 — 등록해 둔 `aptUnits` 만 센다(`aptNameParse` 는 제안값이라 쓰지 않는다) · 공용부는 세대가 아니다 · `aptUnits` 길이 ≠ `aptUnitList` 길이면 '확인 필요'(손상을 '0곳'으로 감추지 않는다) · 이름 중복은 '이름 중복'(그 현장은 `aptUnitProject` 가 null 이라 관리 화면이 안 열린다) · `aptUnitManaged(p)` **단독으로 '있다'고 말하지 마라**(`[]`도 true). 배지는 `.proj-item` 밖 `.stage-row` 에 둔다(활성 줄 파란 배경을 안 탄다). 렌더 루프 안에서 `aptDupeNames()`·`aptUnitPhotoGroups()` 를 부르지 마라(현장²·현장×파일).

**간이영수증(v318 `payRcptHTML/payRcptDialog`, `HJ_SETTLE_DOCS.payrcpt {needsInput, openFn}`)**: 대표가 '간이세금계산서'라 불렀지만 양식은 영수증이다 — 문서에 '세금계산서'라 적지 않는다. **금액을 누계(`d.recv`)로 자동 채우지 마라**(기존 `receiptHTML` 이 그렇게 떨어진다) — 입금 기록(`state.payLog`)에서 한 건을 고르게 한다. **받은 돈을 1.1 로 나눠 부가세를 만들지 마라**. 결제방법·입금자명은 비워 손으로 쓰게 한다. `settleDocs`·`settleDocShare` 는 `needsInput` 문서를 바로 만들지 않고 `openFn` 을 연다. `[📎 서류 만들기](docHubView)` 에 '돈·정산' 묶음이 있다(예전엔 정산 문서로 가는 길이 없었다).

**유상 경로 정확일치는 `paidStableJson`**(v312): `durableLocalMutation` 의 왕복 검증은 키 순서에 무관하게 비교한다. 초안에 키를 뒤에 덧붙이면 재직렬화 순서와 달라져 'paid exact round-trip conflict' 가 났다(카톡 사진의 `sourceModifiedAt` 이 전부 걸렸다).

**견적 상세 열림 기록(v316)**: `viewEstimates()` 가 새 HTML 을 만들기 전에 **살아 있는 DOM** 에서 `__estimateOpenDetails` 를 맞춘다. toggle 이벤트로만 쌓으면 이벤트 전에 다시 그려질 때 조용히 잃는다 — 같은 단정이 v308·v315 배포를 막았고, v308 때 시더를 재운 것은 확률만 낮춘 것이었다.

**검사 도구 함정 — 세 번 겪었다, 규칙으로 못박는다**
- `office-ops-isolation.e2e.js` 의 토크나이저는 **`&&` 뒤 정규식 리터럴을 못 읽고 조용히 눈이 먼다**. 제품 코드에서 `&& /…/.test(` 꼴이 필요하면 정규식을 상수로 뺀다(`WR_DOC_THUMB_RE`·`WR_SIG_PNG_RE`). 그 검사 맨 앞에 원인을 이름으로 말하는 자가진단이 있다.
- 부팅 시더(`taxCalendarEnsure`·`coworkSchedEnsure`·`backupBootCheck`·`kakaoCheckNew`)는 시나리오 한복판에 자료를 심는다. 조회 전용 스냅샷을 단정하는 검사는 부팅 뒤 이것들을 `()=>0` 등으로 재운다.
- 릴레이 부팅의 진짜 끝은 `window.__hjRelayBootDone`(Promise). `__hjRelayConfigDone` 뒤에도 health 확인이 이어져 검사가 넣은 키를 덮었다(shared-todo 흔들림의 원인).
- **'뭔가 틀렸다'만 말하는 단정은 고칠 수 없다.** 스냅샷 비교는 어느 키가 어떻게 바뀌었는지 이름을 말하게 하라(`sameSnap()`·`changed: data.schedule` 로 원인이 즉시 나왔다). `savedAt` 은 내려받는 순간의 시각이라 비교에서 뺀다.
- 넘침은 `scrollWidth - clientWidth` 로 잰다. 블록 요소의 `getBoundingClientRect().width` 는 내용이 삐져나가도 부모 폭 그대로다. `#projList` 는 `overflow-y:auto` 라 문서·aside 만 보면 넘침을 삼킨다.
- 변이가 안 잡히는 줄은 검사의 눈이 먼 것이거나 **죽은 줄**이다. 둘 중 무엇인지 확인하고, 죽은 줄이면 지운다(v318 `min-width:0`). 시드가 사고 조건을 만들지 않으면 그 검사는 통과하고도 아무것도 지키지 않는다(v318 영수증 시드 `received:0`).

**컨테이너 환경의 알려진 실패**: 클라우드 세션의 Chromium 은 한글 blob 파일이름 다운로드에 `'download'` 를 준다 → `tests/team-workboard.e2e.js` 가 그 자리에서 떨어진다. **GitHub Actions 에서는 통과한다**(#165~#167). 검사를 완화하지 마라 — 컨테이너 문제다. 변경 전후 같은 실패인지 stash 로 대조해 보고에 적는다.

**버전 핀은 세 곳**: `sw.js` 캐시 이름 · `index.html` `APP_BUILD` · `tests/version-sync.check.js` `TARGET_BUILD`. 셋 중 하나만 올리면 정적 검사에서 멈춘다.

**스쿼시 병합 뒤 브랜치**: `claude/recent-web-project-a1foj1` 는 병합될 때마다 `origin/main` 에서 다시 시작하고(`git checkout -B … origin/main`) 트리 해시가 같은 것을 확인한 뒤 `--force-with-lease` 로 원격을 맞춘다. 스쿼시 전 옛 커밋 위에 쌓지 마라.

이 구간의 이전 릴리스(제목만 — 상세는 PR): v298~v302 #137 안 눌리던 버튼 2개·🏢 아파트 관리 탭·보증서 새 양식 / v303 #139 배포 막던 회귀·[＋ 동·호수 추가] / v304 #140 하자보증서 한 벌(서류 만들기도 관리사무소 양식) / v305 #141 못 돌던 검사 5건 복구·다운로드 앵커 7곳 / v306 #142·v307 #143 보증서 전/후 사진 장수·직접 고르기 / v308 #144 전후 갤러리 '시공 전' 버그·인쇄 버튼·관리사무소 바로 등록 / v310 #145 PDF·워드 내보내기·모달 버튼 검사 / v312 #146 paidStableJson·미배정 전체 선택·워드 MHTML / v313 #147 전/후 선택→사진 공정·발급 이력·완료보증서 사진·세대별 보증서 / v315 #148 작업명 일괄 입력·[전체 선택] 문구 버그·확인자 서명판 / v316 #149 견적 상세 열림.

**v319 폰 기능강화(2026-09-19, PR #152)** — 추측 대신 갤럭시 크기(360×740)로 v308~v318 화면을 전부 열어 잰 결과로 고쳤다.
- **모달 아래 버튼·× 는 미디어쿼리 전역에서 44px**(`.modal .mfoot button{min-height:44px;min-width:44px}`, `.modal-close` 44). 그 전에는 전역 42 + 특정 모달 4곳만 44 였다 — 새 모달마다 잊는 구조였다. 특정 모달에 44 를 또 붙일 필요 없다.
- **동·호수 관리 사진 줄에 썸네일 = [크게 보기] 버튼**(`button.apt-unit-thumb-btn[data-unit-photo]` 안에 `img.apt-unit-thumb` — `photoSrc(f,56)` · `loading=lazy decoding=async` · `alt=""` · 버튼 `aria-label="<파일명> 크게 보기"`). 글자 [보기] 버튼은 없앴다(대표 "더 강화" 승인). 줄=선택(라벨), 그림=크게 보기(버튼) — 라벨 안 버튼은 눌러도 체크가 안 바뀐다(HTML 규격 + 핸들러 preventDefault). 사진 그리드와 같은 소스 함수라 Drive 전용·HEIC 폴백을 공짜로 얻는다. `.apt-unit-row span{flex:1}` 이 모든 후손 span 에 걸리므로 자리표시는 클래스로 덮는다.
- **배정 위치 select 와 오류 줄(`#aptUnitIssue`)은 sticky 버튼줄(`.mfoot`) 안**(`.apt-unit-target-bar`, `flex:1 1 100%`) — `openModal` 뒤 DOM 을 직접 넣는다(`openModal` 은 btns 로만 footer 를 만든다). 본문 끝에 두면 사진이 많을 때 3화면 아래였다. `<label for>` 를 같이 옮겨야 `apartment-units controls()` 접근 이름 검사를 지난다. 버튼줄이 두 줄이라 `#aptUnitWork` 는 focus 때 `hjKeepAboveFooter`.
- **저장 뒤 그 호수 화면으로 튀지 않고 보던 목록에 머문다**(`aptUnitView(projectName,unitId)`), 토스트가 대상을 말한다("12장 → 107동 1302호 배정 저장"). 30장을 다섯 호수로 나눌 때 저장마다 미지정으로 되돌아오던 왕복을 없앴다. `tests/apt-unit-assign.e2e.js` 의 옛 착지 단정을 이 계약으로 바꿨다.
- **같은 위치 재배정은 쓰기 전에 막는다**(미지정 화면에서 [전체 선택] → 위치 안 고르고 [저장]하면 30장 유상 커밋이 돌고 "30장 배정 저장" 토스트가 뜨던 가짜 성공). 오류 줄이 버튼줄 안이라 늘 보이고, 편집 모달(오류 줄 없음)까지 덮으려 토스트도 띄운다.
- 검사 함정 둘 추가: **모바일 모드는 화면 폭이 아니라 설정값**(`pref_mobile`, 부팅 때 IDB 복원)이라 부팅 직후 단정하면 경쟁한다 — `__mobileMode=true;applyMobileMode()` 로 명시적으로 켜라. **변이 결과는 FAIL 줄 수가 아니라 종료코드+마지막 줄**로 판정하라 — 검사가 시작도 못 한 것이 '0건 실패'로 읽힌다.
- 전체 회귀 164개 중 163(team-workboard 는 컨테이너 알려진 실패).

**v320 앱 아이콘(2026-09-19)** — 저장소에 이미지가 **한 장도 없었다.** 아이콘은 전부 index.html 안의
`data:image/svg+xml` 이었고, 그 탓에 셋이 틀려 있었다(전부 실측으로 확인).
- **아이폰에서 '홈 화면에 추가' 하면 아이콘 대신 그 페이지 스크린샷이 박혔다** — `apple-touch-icon` 에
  실제 파일이 없으면 iOS 가 그렇게 한다. 구글 검색결과 파비콘도 `data:` 는 가져갈 주소가 없어 기본 아이콘이 뜬다.
- **maskable 안전원을 넘었다** — 글리프가 중심에서 241px(512 기준), 안드로이드 보장 영역은 171px(108dp 중 72dp).
  홈 화면에서 잘렸다.
- **`text-anchor="middle"` 은 글자의 '진행폭'을 맞추지 잉크를 맞추지 않는다** — 실제 그림이 13px 어긋나 있었다.
  잉크 경계상자로 다시 맞췄다.

그림은 그대로 두고(파란 #0b4ea2 + '현장') 자리만 바로잡았다. 글꼴에 안 기대게 글리프를 1024px 로 굽고
윤곽을 따 path 로 박았다(원본 대비 IoU 0.9973) — `<text>` 로 두면 한글 글꼴이 없는 기기에서 네모가 된다.

**루트에 `icon-192.png`·`icon-512.png`·`icon-maskable-512.png`·`apple-touch-icon.png` 네 장.**
공개 파일을 하나 더하면 **다섯 곳**을 같이 고쳐야 한다. 세 곳은 목록을 정확히 고정하는 검사라
빠뜨리면 그 자리에서 빨간불이 난다(실제로 둘 다 한 번씩 걸렸다).

| 고칠 곳 | 안 고치면 |
|---|---|
| `index.html` head·동적 manifest | 아이콘이 안 걸린다 |
| `sw.js` `SHELL_PATHS` | 비행기모드에서 아이콘이 깨진다 |
| `scripts/stage-pages.mjs` `publicFiles` | 저장소에는 있는데 Pages 에 안 올라간다 — **폰에서 설치할 때만 드러난다** |
| `tests/sw-cache.check.js` `EXPECTED_SHELL_PATHS` | 서비스워커가 캐시에 담아도 되는 것의 순서까지 고정하는 보안 경계 |
| `tests/pages-artifact.e2e.js` `expected` | Pages 에 올라가도 되는 것의 정확한 목록(`tests/`·`apps-script/`·`backup/` 유출 방지) |

뒤 두 줄은 **늘린 이유를 그 줄에 적어라** — 그게 그 검사의 쓸모다.

**동적 manifest 안의 주소는 절대주소여야 한다.** 이 manifest 는 `blob:` URL 로 붙는데 blob 에는 경로가 없어
상대주소를 풀 수 없다 — 브라우저에서 `new URL('icon-192.png', blobHref)` 가 `Invalid URL` 로 던지는 것을
직접 확인했다. `abs(p)=>new URL(p,location.href).href` 로 미리 풀어 넣는다. `start_url`·shortcuts 도 같다.
크롬은 manifest 의 SVG 를 설치 아이콘으로 쓰지 않으므로 PNG 여야 한다.

**maskable 은 안전원보다 조금 더 작게 구워라.** 정확히 171 로 맞추면 가장자리 안티앨리어싱이 172px 까지
번져 검사에 걸린다(실제로 걸렸다). 166 으로 굽는다.

**갤럭시 앱(android-galaxy)** 아이콘도 같은 그림으로 맞췄다. 예전에는 초록 바탕에 집 모양이라 웹앱과
다른 앱처럼 보였다. `drawable-anydpi-v26/ic_launcher.xml`(적응형) + `drawable/ic_launcher.xml`(API 24~25)
구조라 **AndroidManifest 는 손대지 않는다** — 안드로이드가 알아서 고른다. 다만 **APK 빌드·서명·실기기 확인은
대표 PowerShell 작업**이라 여기서는 XML 이 맞는지와 그림이 어떻게 보이는지(벡터를 SVG 로 되돌려 렌더)까지만 봤다.

검사 `tests/app-icons.check.js` 신규 — 파일 존재·선언 크기·maskable 안전원(PNG 를 직접 풀어 잰다)·head·
manifest 절대주소·오프라인 캐시·배포 허용목록. 변이 11건 전부 검출.

🅱 대표 대기(2026-09-19): ① Apps Script 보증서 배포 + `ensureSheets_()` ② 워드 보증서 사진 실제 확인 ③ 세대별로 완료일이 다른 현장이 있는지(있으면 세대별 완료일 작업) ④ v319 에서 보류한 세 가지(위) 중 원하는 것.

## 2026-09-13 원본·영상·백업 안전 v297 개발 후보

사용자가 첫 개발 범위 1~3(삭제/백업 안전, 원본 재연결, 사진·동영상 전송/재시도)을 승인했다.
`codex/media-safety-20260913`, 기준 main `b8e0690`, 후보 `hyeonjang-v297-mediasafety`.
2026-09-14 사용자가 "배포 후 4-6번도 진행"으로 v297의 브랜치 업로드·PR·main 병합·Pages 및 필요한 중계 서버 배포를 승인했다.
실제 사진 시험 업로드·계정/비밀번호·공용키 변경·PC 종료는 포함하지 않는다. 새 OAuth 동의가 필요하면 승인 화면에서 사용자에게 요청한다.
후속 요청에서 사용자가 "배포 후 pc 종료"를 승인했다. v297 배포 및 실제 반영 확인을 완료한 경우에만 일반 종료하며, 앱 강제 종료는 하지 않는다. 4~6은 설계만 정리한 후속 범위이며 이번 v297 배포에는 포함하지 않는다.
`index.html`은 root 단일 작성자, 추가 공개 셸은 `media-safety.js`, `shared-todo-backup.js`다.
보호된 서버 범위는 기존 SharedTodo 모듈의 전용 백업/복원, 새 `MediaRelay.gs`와 `README_MEDIA_RELAY.md`,
Code 인증 뒤 정확한 guarded media dispatch 한 줄, manifest external_request scope 한 줄만 추가한다.
기존 relay actions, OfficeIntake/OfficeOps/상업 서버는 변경하지 않는다. 보호 검사 BASE는 그대로 두고 정확한 추가만 검사한다.
미디어 원본은 최대100MB, Drive resumable 1MiB 청크, 서버 전송번호/사전할당 ID·해시로 멱등 확인한다.
기기에는 원본 Blob이 아니라 대기 전송 식별정보만 저장한다. 새로고침 뒤 원본 재선택이 필요할 수 있다.
개별·일괄 사진 삭제는 PC/Drive 원본을 보존하고, 스냅샷 실패·동시변경·영구저장 실패 시 중단한다.
공유 할일 복원은 이전 ID를 부활시키지 않고 새 ID로 복원하여 오래된 요청을 차단한다. 서버 인증은 기존 회사 토큰이며 개인별 권한 기능은 아니다.
실제 운영 Watchdog가 로컬과 다르므로 전체 clasp push 금지. 별도 승인 후 운영 원본 보존·최소 변경 배포와 2기기 검증이 필요하다.
최종 검사 결과·제한·배포 경계는 `docs/media-safety-v297-20260913.md`에 기록한다.
최종 전체 자동검사153/153(11.2분·동시3·실패0·재시도없음) 통과. 제품 코드9개 해시 불변 및 diff 공백 검사도 확인했다.
이 결과는 9월13일 개발 후보 기준이다. 9월14일 offset43/세션 보완 후 전체153/153(13.2분)이 통과했으나 media-intake/mobile-back이 1회 재시도되어 원인을 분리·보완했다. 선택기 참조 수명 보완 뒤20/20 및 전체8/8·변이2종, 표시 전/후 구분 보완 뒤6회10/10·변이1종 검출. 제품 수정 없이 테스트를 보완했다.
9월14일 최종 전체 재검사153/153(12.0분·동시3·종료0), 제품9파일 SHA-256 전후 동일. media-intake/mobile-back은 첫 실행 통과. shared-todo는 불필요한 legacy/AI 등 호출 금지 assertion에서 초도1회 실패 후 기존 단독 재시도로 통과했고 추가 단독2회도 통과했다. 초도 배열 실제내용과 원인은 미확정이며 재시도 이력을 숨기지 않는다. Pages CI에서도 전체 검사를 다시 수행한다.
v297 첫 후보 ba3af58 업로드와 PR136 생성 후 OAuth 승인 대기 동안 HEAD를 이전6파일로 복귀했다. 이후 사용자가 "승인완료"라고 알렸다. 9월14일09:25(한국시간) 후보7파일 재업로드와 doGet 정상 완료,09:28 Apps Script version8 생성을 확인했다.
현재 운영 서버는 version8이며,7파일 원문 일치·기존URL/접근 설정 유지가 API와 배포 관리 화면에서 확인됐다. PUT 직후 GET에 옛 버전이 잠시 보였지만 다시 배포하지 않고 읽기 확인만으로 version8 반영을 확인했다. Pages는 최종 검사 후 PR136 병합/배포한다. 최신 공개 상태는 PR136·워크플로 실행·라이브 버전으로 판단한다.
비공개 원본/후보/복귀/배포 증거는 `C:/Users/1dncj/.cache/hyeonjang-media-v297-deploy-20260914/`에 있다. 실제 자료/계정/사진 원본은 변경하지 않았다. 새 직원별 인증이나 실제 업로드 시험은 이 릴리스 완료 조건에 포함하지 않는다.
실제 계정/Drive/휴대폰 검증은 아니다. 전송 영수증 포함 서버 journal256건 상한이 있으므로 장기 운영 전 확장 검토가 필요하다.

## 2026-09-13 현장별 팀 공유 할일 v296

사용자가 같은 회사 서버·Drive 사용을 확인하고 전용 할일 API와 웹 구현·배포 계획에 “배포 진행”으로 승인했다.
기준 main `9460da4`는 v295 공개 완료 상태다. 이전 후보 기록은 당시 검증 이력이다.
이번 `codex/project-shared-todo-20260913`은 `hyeonjang-v296-sharedtodo`다.
승인 서버 변경은 `apps-script/SharedTodo.gs` 새 모듈과 Code 인증 뒤 guarded dispatch 한 줄뿐이다.
기존 relay actions·OfficeIntake·상업/관리사무소 서버·계정/권한·원본 자료는 바꾸지 않는다.
서버 task 전용 파일, revision/멱등 영수증/삭제표식, 클라이언트 연결별 IDB pending CAS를 사용한다.
기존 개인 notes는 자동 공유·삭제하지 않고 별도 목록과 선택 공유 초안 경로로 보존한다.
실제 운영 Watchdog는 로컬과 다르므로 기존 운영 원본을 보존해 최소 변경 배포한다. 폴더 전체 clasp push 금지.
증거와 승인·배포 경계는 `docs/project-shared-todo-plan-20260913.md` 및 `apps-script/README_SHARED_TODO.md`.
신규 서버 22/22·변이6, UI15/15·변이2, 최종 전체148/148(25.5분·동시2·기존3개 단독 재시도) 통과.
Apps Script 기존 배포 version7·URL/권한 보존을 배포관리 화면에서 확인. Pages/실제 기기 검증은 증거 문서에서 구분한다.
이번 요청에 PC 종료는 포함하지 않는다.

## 2026-09-13 하단 오늘 할일 v295 후보

대표 요청으로 하단 견적 자리(5번째)를 `오늘 할일`로 바꾼 로컬 `hyeonjang-v295-todonav`다.
`__todo`는 일반 탭이 아니라 기존 `todoView()`를 여는 동작이다. 배경 탭과 기존 할일 저장 구조는 유지한다.
견적 작성은 신·구 더보기 바로가기 및 검색으로 이동했다. 바로가기 5개, MORE_CATS 업무 기능 117개 계약은 그대로다.
모달의 기존 닫기·Esc·뒤로가기 및 초점 복귀를 이용하며, 실제 자료·계정·서버·Android 제품/APK는 변경하지 않는다.
신규 모바일4종 4/4 및 오류 주입2종 검출, 최종 전체146/146(11.6분, 동시2, 재시도없음) 통과.
검사 및 증거는 `docs/mobile-todo-nav-v295-20260913.md`. 공개 업로드·PR/main 병합·배포·PC 종료는 미진행.

## 2026-09-13 사용 편의 UI v294 후보

같은 `codex/galaxy-android-20260913`에서 v293 뒤의 로컬 후보 `hyeonjang-v294-friendlyui`다.
현장 선택은 긴 아파트명·동호수 줄바꿈, 현재 현장 우선/배지, 단계·자료 수 문구, 검색/닫기 고정과 목록 스크롤을 적용했다.
표시용 복사 배열만 정렬한다. 현재 보관 현장을 보여도 보관 상태·실제 자료는 바꾸지 않는다.
사진 주요 버튼은 모바일 2×2로 정돈하고 도구 열림·선택 상태 및 Enter 후 초점을 유지한다. PC 확장 도구는 유지한다.
신규 `tests/mobile-friendly-ui.e2e.js` 5가지 화면 조건, 오류 주입 3종 검출 및 최종 전체 145/145(13.0분, 동시 2, 재시도 없음) 통과.
진행 결과와 최초 실패 이력은
`docs/mobile-friendly-ui-v294-20260913.md`에 기록한다. 실제 계정/자료·Apps Script·Android 제품/APK는 변경하지 않았다.
별도 v292는 합치지 않으며, 이번 요청의 공개 업로드·PR/main 병합·배포·PC 종료는 미진행이다.

## 2026-09-13 모바일 화면 모의검사 v293 후보

같은 `codex/galaxy-android-20260913` 브랜치의 후속 로컬 작업이다. 별도 v292 후보는 합치지 않는다.
아래 APK 준비 단계의 HTML/SW 무변경 기록과 달리, 이번에는 웹 후보를 `hyeonjang-v293-mobilescreen`으로 올렸다.
모바일 작업시간 카드·삭제 확인, 토스트의 하단 메뉴 가림, 작업시간/사진 추가 확인 두 창의 본문 스크롤을 개선했다.
PC 모달·금액 계산·자료/계정·Apps Script는 변경하지 않는다. Android 제품 코드와 APK 1.0.0은 그대로다.
신규 `tests/mobile-screen-layout.e2e.js`는 가상 자료로 5개 viewport와 오류 주입 4종을 검사한다.
Android JVM 화면 측정은 기존 5개에 새 5개를 더해 10/10 통과. 실제 갤럭시/키보드/Drive 검증은 아니다.
최종 전체 회귀 144/144(13.3분, 동시 2, 재시도 없음), 오류 주입 4종 검출. 증거·초기 실패 이력은
`docs/mobile-screen-v293-20260913.md`에 기록했다. 공개 웹은 v291로 재확인. 공개 배포·PR/main 병합은 미진행.

## 2026-09-13 갤럭시 전용 연결 앱 후보

`codex/galaxy-android-20260913`은 공개 main `0f79708`(v291)에서 분리했다.
별도 로컬 v292 팀 일정 후보는 이번 APK에 묶어 배포하지 않는다.
`android-galaxy/`는 Android 7 이상 TWA/Custom Tabs 연결 앱이다. 기존 웹 HTML·SW,
자료·계정·Apps Script 설정은 변경하지 않는다. 앱 버전 1.0.0과 웹 버전은 별개다.
아이폰은 사용자 요청으로 제외. 기본 URL은 운영 HTTPS로 고정하고 외부 Intent URL을 받지 않는다.
도메인 확인 전에는 주소줄이 보이는 정상 폴백을 사용하며 WebView·검증 우회·알림 위임은 없다.
서명키·암호는 저장소 밖 Windows 사용자 전용 경로에만 보관한다.
빌드: `android-galaxy/Build-Galaxy.ps1`, 설치·검증: `docs/galaxy-android-20260913.md`.
APK 빌드 성공과 실제 갤럭시 로그인/사진 업로드 검증, 공개 배포는 각각 구분해서 보고한다.
로컬 최종 APK 1.0.0 생성·v2/v3 서명·권한/구성 요소 검사 완료. Android 5/5, 안전 변이 8종,
웹 전체 143/143(Playwright 번들 Chromium, 13.1분, 재시도 없음) 통과. 실제 갤럭시 미검증,
루트 assetlinks·공개 APK·PR/병합/스토어 미진행. 시스템 Chrome 실행 실패 이력은 검증 문서에 보존했다.

## 2026-09-13 모바일 운영 개선 v290 후보

사용자의 모바일 추가 개발·필요 시 배포 요청으로 `codex/mobile-operations-20260913`에서 진행한다.
main `159fe11` + 로컬 v289 `7115b7d` 위에 오늘 할 일 요약, 첫 화면 준비물/작업일지 연결,
통합 검색 현장 이동 수정, 30개 초과 현장 할 일 및 반복 선택 유지, 오래된 준비물 객체 쓰기 가드를 더했다.
`dashboardOperationsRefresh`는 버튼 DOM을 교체하지 않는다(모달 종료 초점 복귀). `hjTodoAdd`의 대화→할일 경로도 갱신한다.
저장 키·더보기 117개·계정·Drive/Apps Script 설정과 실제 자료는 그대로다. 영상 업로드/실패분 재시도는 별도 후속 범위.
신규 검사 `tests/mobile-operations.e2e.js`, 기능 목록과 최종 증거는 `docs/mobile-operations-20260913.md`.
최종 로컬 전체 141/141 통과(12.9분, 동시 2, 재시도 없음), 신규 12개 UI 시나리오와 변이 3종 검출.
사용자 배포 승인 범위로 PR 병합·공개 배포를 진행한다. 공개 확인 전이며 아래 v289 기록은 이전 로컬 검증 이력이다.

## 2026-09-13 사진·동영상 작업일지 로컬 후보

`codex/photo-report-media-20260913`, 최종 후보 버전 `hyeonjang-v289-reportmedia`.
처음 main `39923b2`(v284) 기준으로 개발했으며, 최종 검사 전에 Claude PR #131의
v285~v288 main `159fe11`을 로컬 병합했다. 양쪽 기능은 자동 병합됐고 버전 3곳의 충돌만
v289로 맞췄다. 원래 체크아웃의 미커밋 변경은 덮지 않는다. 배포 전에는 최신 main을 다시 확인한다.

사진 작업일지는 사진/동영상/전체 필터와 종류별 집계·영상 재생을 지원하고 동영상은 이미지 합성에서
제외한다. 영상 창은 작업일지 위에서 열려도 Tab 초점·Esc·닫기·뒤로가기로 원래 조회와 선택을 유지한다.
`mobileSheetHistoryOpen`의 `nested`는 모달 위 라이트박스에만 적용하며 기존 시트의 교체 동작은 유지한다.
일일 작업보고서는 `loadPhotoForExport`의 `{img,url}` 반환을 사용하고 본문·사진 행수에 따라 높이를 늘린다.
PDF에는 `__docExport`의 선택적 `pageBreaks`만 전달해 줄·사진 행 경계에서 비율을 유지하며 분할한다.
다른 문서의 기존 3인자 PDF 출력 경로는 그대로다. 영상 기본 컨트롤 뒤의 `lbDone`을 유지해야 native Tab이 막히지 않는다.
실제 원본·계정·서버·저장 스키마·자동 발송은 변경하지 않는다. 테스트는 격리 브라우저의 가상 자료만 사용한다.
최종 전체 회귀 140/140 통과(12.2분, 동시 2, 종료 코드 0, 재시도 없음), 신규 17/17 및 보호 변이 2종 검출.
실제 가상 PDF 2페이지를 렌더 검토했다. 검증 및 후속 통합 주의사항은
`docs/photo-report-media-20260913.md`에 기록한다. 이 후보는 공개 배포 전이다.

## 2026-09-09 레벨 3 준비도 점검과 데이터 안전 보완

대표가 현장 웹 개발 가능성과 레벨 3 도달을 요청했다. 공식적인 레벨 3 기준은
정의되어 있지 않아 범위를 확인 중이며, 기존 루프 성숙도 점수를 올려 달성으로
표시하지 않는다. 운영 기준선은 main `7971987`의 `hyeonjang-v273-officeconnect`다.
이번 로컬 후보 `hyeonjang-v274-recoveryguard`는 복구 전 안전 스냅샷 성공 강제와
동기화 대기열 읽기/쓰기 실패 시 기존 기록 보존 및 실패 안내를 보완한다.
(2026-09-09) 그 위의 로컬 후보 `hyeonjang-v275-video`: 대표 요청으로 현장 동영상(mp4·mov 등)을 사진 묶음으로
인식한다 — 첫 장면 썸네일·▶ 배지·재생기, 서버 중계(사진 전용)에는 보내지 않는다. 저장 스키마 변경 없음.
집계는 러너 마지막 줄을 믿어라(v274 129개 + video-files 1개).
(2026-09-09) `hyeonjang-v276-videotile`: 대표가 폰에서 동영상 그림이 안 보인다고 해 동영상 칸은 첫 장면 대신
🎬 + 파일 형식(MOV·MP4…)만 보이고 누르면 재생기. 동영상 썸네일은 만들지 않는다.
(2026-09-11) `hyeonjang-v277-calc`: 대표 요청으로 더보기(현장·시공)에 「🧮 자재 계산기」 — 헤베·평 환산, 타일, 도배,
페인트, 바닥 마감재, 석고보드, 필름, 목재, 레미탈, 벽돌, 콘크리트, 지붕, 칼라강판, 전기(참고) 14종. 순수 계산 `hjCalcRun`
(결과 `{rows, note, main}`)과 화면 `materialCalc` 분리. 같은 날 2차 요청("선택지가 필요하면 설정 가능하게, 더 쓰기 좋게")으로
⭐ 종류별 기본값(처음값과 다른 규격·로스만)·⚙ 기본값 화면·면적 3가지 입력(㎡·평·가로×세로)·규격/로스 칩·맨 위에 붙는 결과 상자·
🕘 작업기록 20건·📝 현장 메모로·➕ 견적에 담기·💰 예상 자재비(자재 단가가 같은 단위일 때만, 공급가 ÷1.1)를 더했다.
앱 저장 구조(serializeData)는 그대로 — 기본값·작업기록은 이 폰 localStorage `hj_calc_prefs`·`hj_calc_log`, 입력값은 세션 기억.
더보기 행동 계약은 113개(mobile-more-tools·mobile-office-connect). tests/material-calc.e2e.js ①~⑬ — 변이 71종 전부 검출.
같은 날 4관점(도메인·UX/접근성·데이터 무결성·코드) 검토에서 나온 것을 고쳤다: 견적에 담을 때 단가는 그 단가가 붙은 단위의 수량과 같이 넣고
(박스 단가를 장 수량에 곱하면 몇 배로 부푼다), 예상 자재비는 이름이 겹치면 가장 싼 것·매입가임을 밝히고, 지우는 동작(작업기록 끄기·모두 지우기·
전부 처음으로·기본값 ✕·↺)은 먼저 물어보고, 작업기록은 모았다 쓰되 화면을 떠날 때 남은 예약을 버린다(안 그러면 지운 기록이 되살아난다).
석고 피스는 보드 크기에 비례, 목재는 간격으로 뽑으면 대표 수량이 각재, 지붕 90° 이상은 계산 대신 안내, 도배는 코너 여유(벽 면수)와
'창·문 뺀 실면적' 표기, 전기는 역률 1일 때 모터 부하 안내와 75A·100A 전선 굵기 상향(25·35㎟ — 옛 16·25㎟는 허용전류에 못 미쳤다). 입력 16px·누르는 것 44px·칸마다 이름(aria)·면적 라벨이 모드를 따라간다.
장판·필름은 면적만 알면 폭 자투리가 빠진다고 알리고, 가로×세로를 넣으면 폭 수로 센다(필름은 세로를 통으로 뽑아 이음매를 만들지 않는다).
폭 수로 셀 때도 로스를 면적법과 똑같이 반영하고, 면적 모드를 오가도 넣어 둔 면적이 살아 있다(㎡→평→㎡ 왕복 반올림도 막는다).
도배 벽 면수를 넣으면 코너 여유가 맨 위 벽지·견적 수량까지 반영되고, 예상 자재비는 이름이 스쳐 맞는 남의 자재(20kg 몰탈·욕실 타일·
데코타일)를 규격·제외어로 걸러 낸다. 입력은 1e9 에서 자르고 수량이 ∞·0 이면 견적에 담지 않는다. 복사 글·작업기록에는 실제로 쓰인 값을 적는다.
(2026-09-12) `hyeonjang-v278-calcflow`: 대표가 "이렇게 개발 가능한 기능"을 물어 목록을 내고 "위 내용 진행" 지시를 받아
계산기 주변을 이었다 — 견적 화면 툴바에 「🧮 계산기」(클릭 위임 선택자 `#qmCalc` 등록 필요), 계산 종류에 「🗑 폐기물」
(철거 면적·대상·부풀림 → 부피·마대·트럭, ㎥당 단가를 넣으면 처리비 어림), 계산 결과를 「🧺 발주 담기」로 이 폰
장바구니(`hj_calc_cart`)에 모아 「🧺 발주 목록」에서 수량·거래처를 고쳐 기존 발주 문자 화면(materialOrderResult, 뒤로 갈 곳을
넘길 수 있게 4번째 인자 추가)으로 넘긴다(자동 발송 없음), 작업기록에 「실제 쓴 양」을 넣으면 내 로스율이 나오고 세 건이 쌓이면
⭐ 기본값을 제안한다(hjCalcLossOf·hjCalcLossAvg). 저장 구조·더보기 113개 계약은 그대로.
tests/calc-flow.e2e.js ①~⑥ — 변이 18종 전부 검출. 전체 회귀 132/132.
(2026-09-12) `hyeonjang-v279-measure`: 「📐 실측 노트」 — 방마다 가로·세로·천장고·창문 면적을 넣으면 바닥·벽·둘레와
합계가 나오고, 각 방의 🧮 를 누르면 계산기가 그 값을 받는다(도배는 둘레·천장고·개구부, 면적 칸이 있는 종류는 가로×세로).
값은 현장 객체(state.projects[].measure)에 붙어 저장된다 — serializeData 최상위 키는 늘지 않는다(projects 는 이미 저장 대상).
더보기 행동 계약 113→114(mobile-more-tools TARGETS·mobile-office-connect). tests/measure-note.e2e.js ①~⑥ — 변이 13종 전부 검출.
(2026-09-12) `hyeonjang-v280-receipt`: 기능 후보 조사에서 1순위로 나온 빈틈 — 영수증으로 넣은 지출에 현장이 안 붙어
현장 예산이 0원 그대로였다. 확인 화면에 현장(최근 3개 칩 + 목록·지금 보고 있는 현장 기본)과 결제 수단(카드 기본)을 넣고,
읽어만 놓고 버리던 거래처(vendor)를 지출 레코드에 저장한다 — 경비 분류(guessExpenseCategory)가 이미 e.vendor 를 읽고 있어
그동안 죽은 값이었다. 자재비를 수기로 넣어 둔 현장은 projStats 가 장부 대신 수기값을 쓰므로(이중 계산 방지) 그 사실을 화면에 알린다.
state.expenses 레코드 안의 필드만 늘고 serializeData 최상위 키는 그대로. tests/receipt-project.e2e.js ①~⑤ — 변이 7종 전부 검출.
(2026-09-12) `hyeonjang-v281-todo`: 「✅ 오늘 할일」 — 현장에서 떠오른 한 줄을 적고 체크한다. 메모(state.notes)에
`todo:true` 로 얹어 저장 키를 늘리지 않고 백업·동기화를 그대로 탄다({id,date,day,text,project,todo,done,doneAt}).
어제까지 안 끝난 것은 '밀린 할일'로 맨 위. 날짜 약속(오늘/내일)은 일부러 넣지 않았다 — 일정과 두 집 살림이 된다.
🎙 음성 회의록 목록에서는 할일을 걸러 보여 주고, 대화→할일의 막다른 길(메모 글로만 저장)에 「✅ 할일로 담기」를 뚫었다.
끝낸 일 지우기는 할일만 지운다(다른 메모가 done 을 달고 있어도 건드리지 않는다 — 검사로 고정).
더보기 행동 계약 114→115. tests/todo-list.e2e.js ①~⑦ — 변이 9종 전부 검출.
(2026-09-12) `hyeonjang-v282-prep`: 「🧰 출발 전 챙김」 — 일정 카드의 🧰 를 누르면 그 작업에 맞는 준비물이 체크박스로 뜬다.
작업 종류별 기본 목록(HJ_PREP_SETS 9종)은 그동안 일정 브리핑 안에 정규식으로 박혀 고칠 수 없던 힌트를 꺼내 한 곳에 모은 것이고,
브리핑도 같은 목록(hjPrepFor)을 쓴다. 내가 고친 목록은 이 폰(localStorage `hj_prep_sets`), 오늘 무엇을 실었는지는
그 일정(state.schedule 항목의 `prep`)에 남는다 — serializeData 최상위 키는 그대로. 재고 차감은 하지 않는다(싣는 때와 쓰는 때가 다르다).
일정 카드 버튼은 클릭 위임 선택자에 `[data-schprep]` 을 등록해야 동작한다(빠뜨리면 조용히 먹통 — 검사로 고정).
tests/prep-check.e2e.js ①~⑥ — 변이 10종 전부 검출.
(2026-09-12) `hyeonjang-v283-extrawork`: 「🖊 추가공사 확인」 — 공사 중 늘어난 작업을 그 자리에서 남긴다.
현장 객체에 `extras` 배열({id,date,text,amount,days,photo,agreed})로 붙어 serializeData 최상위 키는 그대로.
금액·공기 합계와 '확인받음' 건수를 위에 보여 주고, 사진을 연결할 수 있다. 「📋 확인 글」은 고객에게 보낼 글을 만들 뿐
자동 발송은 하지 않는다(금액을 비우면 '금액 협의'). 견적 작성 중이면 「➕ 견적에 담기」로 [추가] 품목이 된다.
더보기 행동 계약 115→116. tests/extra-work.e2e.js ①~⑦ — 변이 11종 전부 검출.
v284 「🏢 현장 부대사항」(2026-09-12): 실측 때 관리소에서 들은 규칙을 현장마다 적어 두고 시공 당일·AS·외주팀 공유에
쓴다. 칸 8개(출입·작업 시간/주차/자재 반입 동선/엘리베이터·보양/폐기물 배출-누가 치우나/공사 신고·예치금/관리실
위치·연락/그 밖). 현장 객체에 `siteRules` 로 붙어 serializeData 최상위 키는 그대로 — 이름을 `access` 로 쓰면 안 된다
(projectBackupSafe 가 출입정보로 보고 복원 때 지운다). `siteRules.at` 에 마지막으로 적은 날짜가 남고 복사 글 끝에
'※ <날짜> 현장에서 관리실에 들은 내용입니다. 그 뒤 바뀌었을 수 있으니 작업 전에 다시 확인해 주세요.' 로 기준 시점을
밝힌다(자동 발송 없음). at 은 규칙 칸이 아니라 개수에 세지 않는다.

출입 번호: 도어락 칸을 만들지 않을 뿐 아니라 다른 칸에 적어도 저장하지 않는다. `hjLooksLikeAccessCode` 는 (가) 칸 전체가
번호일 때(`#1234`, `5678*` — '-' 가 든 전화번호는 제외) (나) 출입 낱말(비번·도어락·번호키·공동현관·현관·출입…) **바로 뒤
4글자 안**의 4~8자리(뒤에 mm·원·년·대 같은 단위가 붙으면 제외)만 잡는다. 넓게 잡으면 '톤백 25000*2대', '공동현관 폭
1100mm', '보양비 30000원', '예치금 300000원' 같은 현장 메모까지 막혀 더 큰 손해가 난다. 걸려도 **이미 저장된 값을 지우지
않고** 그 입력만 저장하지 않으며, 그 칸 아래 경고를 켠다(경고 span 에 인라인 display 를 주면 [hidden] 이 져서 늘 보이므로
주지 않는다). 이미 섞여 들어온 값은 `projectBackupSafe`→`hjSiteRulesSafe` 가 백업·동기화에서 뺀다.

보이는 자리: 더보기 메뉴(행동 계약 116→117, MORE_HELP 로 '주차·엘리베이터·폐기물·관리실' 검색됨)뿐 아니라 정작 필요한
순간인 「📋 착공 전 체크」(stage 2)와 「🧰 출발 전 챙김」에 `hjSiteBrief` 한 줄로 붙는다 — 더보기 안에만 두면 '당일 아침에
기억이 안 난다'는 원래 문제를 못 푼다. 보관(archived) 현장도 목록에 「보관」으로 넣는다(AS 때가 바로 그 상황). 찾는 현장이
없으면 조용히 딴 현장을 열지 않고 알린다. 입력할 때마다 state.projects 에서 현장을 다시 찾는다(서버 자료를 불러오면 현장
객체가 통째로 교체된다). `hjSiteRules` 는 읽기만 하고 `hjSiteRulesEdit` 만 객체를 만든다. 복사·공유는 클립보드가 없으면
`coworkCopyFallback`, 공유가 거부되면 복사로 이어지고 사용자 취소(AbortError)만 조용히 넘긴다. 키보드가 올라오면
`hjKeepAboveFooter` 가 입력칸을 버튼 바 위로 올리고, `hjModalTapTargets` 가 모달 버튼·×를 44px 로 맞춘다.

곁들여 고친 것: 「선택 복원」이 현장 필드를 다섯 개만 되살려 고객·부대사항·추가공사·실측이 사라지던 것을
`projectBackupSafe(bp)` 전개로 고치고(보관 여부는 지금 운영 상태라 되돌리지 않는다), 안내문을 실제 덮어쓰는 범위로 고쳤다.
tests/materials.e2e.js ⑦ 은 openModal 이 여는 순간 거는 포커스와 경쟁해 ~30% 흔들리던 것을 대기로 고정했다(검사 내용은 그대로).
tests/site-rules.e2e.js ①~⑯ — 변이 59종 전부 검출.
남은 한계: 전체장부 엑셀 내보내기/데이터 이사 경로에는 부대사항 열이 없어 그 경로로 옮기면 규칙이 따라가지 않는다
(드라이브·JSON·백업 경로는 정상).
v285 「📦 현장별 자재 물량」(2026-09-12): 한 현장에서 타일·레미탈·도배를 따로 계산해 놓고 자재상에 전화할 때 처음부터
다시 세던 것을 없앴다. **새 화면을 만들지 않는다 — 더보기 계약 117 그대로.** v277 🕘 작업기록과 v278 🧺 발주 목록
사이의 끊긴 길을 잇는 일이다(후보 목록의 '현장 물량표'는 v278 이전 기준이라 절반이 이미 있었다).
· 작업기록·발주 목록을 `hjCalcGroupBy` 로 현장별로 묶는다(가나다, 현장 없는 것은 맨 뒤 '현장 미지정').
· 묶음 머리의 「🧺 이 현장 담기」가 그 현장 계산을 `hjCalcRun`→`hjCalcLogToItem` 으로 다시 돌려 발주 목록에 한 번에
  넣는다. 같은 현장·같은 이름·같은 단위는 `hjCartMergeAdd` 가 더한다(물량표는 '다 해서 몇 장'이라야 쓸모가 있다).
  수량이 안 나오는 계산(헤베 환산·전기 굵기)은 건너뛰고 몇 건 건너뛰었는지 말해 준다.
· 발주 목록에 현장별 예상 매입가와 전체 합계. `hjCartUnitPrice` 는 「자재 구매처·단가」에 **이름과 단위가 모두 같은**
  자재가 있을 때만 값을 붙이고(÷1.1 공급가), 단가 없는 줄이 몇 줄 빠졌는지 화면에 밝힌다 — 견적가가 아니라고 적는다.
· 작업기록 상한 20→50(`HJ_CALC_LOG_MAX`). 20이면 한 현장 몇 번 계산에 다른 현장 줄이 조용히 밀려 나갔다.
· 곁들여: 발주 목록의 수량·거래처를 고쳐도 저장되지 않아(문자 만들 때만 읽었다) 다시 열면 되돌아가고 합계도
  어긋나던 것을 고쳤다. 0·빈 수량은 받지 않고 되돌린다. **고칠 때 목록을 다시 그리면 안 된다** — change 는 blur
  처리 중에 오므로 옆 칸에 치던 값이 날아가고(기존 tests/calc-flow.e2e.js ④ 가 이 회귀를 잡았다) 손가락 밑에서
  칸이 사라진다. 저장한 뒤 `refreshSums()` 로 합계 글자(.ccSum[data-pkey]·.ccSumAll)만 제자리에서 바꾼다.
tests/site-bom.e2e.js ①~⑧ — 변이 23종 전부 검출. 저장 키는 그대로(hj_calc_log·hj_calc_cart 는 이 폰 전용).
v286 「출입번호 앞자리·확인일」(2026-09-12): v284 를 배포한 뒤 적대적 검토(45건 중 8건 생존)에서 확인된 실제 결함 둘을
고쳤다.
· **한 글자씩 치면 번호 앞자리가 남았다.** `page.fill` 은 input 을 한 번만 쏘지만 실제 키보드는 글자마다 쏜다.
  '도어락 9876' 을 폰에서 치면 '도어락 987' 까지 저장돼 백업·복원·📋 복사 글에 남았다 — 네 자리 코드의 경우의 수가
  열 가지로 줄어 앱 자신의 약속이 깨진다. `HJ_ACCESS_CODE` 의 `\d{4,8}` 를 `\d{1,8}` 로 바꿔 자릿수와 무관하게 막고,
  `HJ_ONLY_CODE` 도 네 자리 이상 제한을 뺐다. 대신 단위 목록(`HJ_ACCESS_UNIT`)을 넓혀 '현관 1층'·'출입 2명'·
  '현관 앞 3m'·'보양비 30000원' 은 그대로 저장한다. 막힌 입력은 이제 `hjSiteRulesEdit`·`markDirty` 도 부르지 않아
  빈 `siteRules:{}` 나 저장 대기 상태를 만들지 않는다. 나가는 글(`hjSiteText`)도 `hjSiteRulesSafe` 를 지난다 —
  옛 버전에서 이미 저장된 값이 외주팀 카톡으로 새면 안 된다(화면 자료를 지우지는 않는다).
· **확인일이 아무 칸이나 고칠 때마다 오늘로 덮였다.** 3월에 들은 주차·폐기물이 9월에 다른 칸 한 글자 고쳤다고
  '2026-09-12 현장에서 들은 내용' 으로 서명돼 나갔다 — hjSiteText 주석이 막겠다던 바로 그 상황이다. `siteRules.atMap`
  에 칸마다 날짜를 남기고, 복사 글은 줄마다 '(YYYY-MM-DD 확인)' 을 붙이며 머리말은 가장 옛 날짜~가장 최근 날짜의
  기간으로 적는다. atMap 은 규칙 칸이 아니라 개수에 세지 않는다.
tests/site-rules.e2e.js ⑰~⑳ 추가(실제 키보드 입력·낱말/단위 개별·칸별 확인일·자료 교체와 유출) — 변이 16종 전부 검출.
교훈: 입력 차단은 반드시 `page.keyboard.type` 으로도 검사한다. `page.fill` 만 쓰면 한 글자씩 들어오는 경로를 지나지 않는다.
v287 「현장별 발주 문자·규격·상한」(2026-09-12): v285 를 올리기 전 적대적 검토에서 네 관점이 독립적으로 같은 결함을
지목했다. v285 가 여러 현장을 한 장바구니에 담는 것을 기본으로 만들면서 터지는 것들이다.
· **발주 문자가 체크한 줄과 무관한 현장·주소로 나갔다.** `#ccMake` 가 `pj=(cart.find(x=>x.project)||{}).project`
  로 장바구니의 첫 현장을 머리에 붙였다 — 자재가 엉뚱한 주소로 간다. 이제 줄마다 `project` 를 실어 보내고
  `materialOrderResult` 가 **거래처+현장**으로 나눠 문자를 만든다(현장이 섞이면 카드 제목에 현장도 적는다).
  견적 기반 발주서는 줄에 project 가 없어 예전 그대로 동작한다.
· **규격이 다른 같은 이름 자재가 한 줄로 합쳐졌다** — 600×600 타일이 300×600 으로 둔갑했다. `hjCartMergeAdd` 의
  동일 판정에 규격(spec)을 넣었다.
· **장바구니 상한 40 에 조용히 잘렸다** — 「이 현장 담기」가 다른 현장 줄을 밀어내는데 토스트는 성공이라고 했다.
  상한 `HJ_CALC_CART_MAX` 80 으로 올리고, 넘쳐서 빠진 줄 수를 토스트에 적는다.
· **금액을 늘 전 구매처 최저가로 셌다** — 거래처 칸에 고른 곳과 값이 매겨진 곳이 달랐다. `hjCartUnitPrice` 가 줄의
  `sup` 이 있으면 그 거래처 값으로 센다(없거나 모르는 곳이면 예전처럼 최저가).
· **옛 기록을 다시 열어 고치면 그 계산이 '지금 보는 현장' 으로 끌려갔다** — 저장 때 `old.project` 를 이어받는다.
· 곁들여: 작업기록·발주 목록 묶음에서 **지금 보는 현장을 맨 위**로(오늘 쓸 것이 화면 밖이면 소용이 없다),
  줄 고르기 체크박스를 44px 로 키우고 aria-label 에 현장을 넣었다(현장이 섞이면 같은 자재가 구분되지 않았다),
  ⚙ 기본값·도움말에 남아 있던 '최근 20건' 문구를 50건으로 맞췄다.
tests/site-bom.e2e.js ⑨~⑬ 추가 — 변이 14종 전부 검출.
v288 「담기는 쌓기가 아니라 다시 만들기」(2026-09-12): v285 검토 2차(현장 실무·테스트 관점)에서 나온 것들.
· **「🧺 이 현장 담기」를 두 번 누르면 그 현장 물량이 두 배가 됐다.** 내가 v285 테스트에 '다시 담으면 더한다' 로
  고정해 둔 동작 자체가 결함이었다 — 눌렀는지 몰라 한 번 더 누르면 그대로 두 배 발주다. 이 버튼으로 만든 줄에는
  `auto:1` 표를 달고, 다시 누르면 **물어본 뒤 그 현장의 auto 줄만 지우고 지금 계산대로 다시 만든다**(손으로 담은
  줄은 건드리지 않는다). 덤으로 '공사 중간에 단가를 등록하면 이름이 바뀌어 두 줄이 되던 것' 도 같이 풀린다.
· **로스만 다른 같은 타일이 두 줄로 갈렸다** — 로스는 자재의 규격이 아니라 내 계산 가정이다. `hjCartSpecKey` 가
  규격에서 '(로스 N%)' 를 떼고 비교한다.
· **발주 문자에 단위가 없었다** — '타일 × 42' 가 42장인지 42박스인지 자재상이 알 수 없다. 줄마다 단위를 싣는다.
· **거래처 칸을 비울 수 없었다** — 지워도 다시 열면 `hjSupplierOf` 가 예전 거래처를 되살렸다. 저장된 값이 있으면
  (빈 문자열이라도) 그것을 쓴다.
· **줄 하나를 ✕ 로 빼면 꺼 둔 체크가 전부 되살아났다** — 빼 놓은 다른 현장 자재가 함께 발주된다. `hjCartOff()`
  (이 화면 동안만 사는 Set)로 꺼 둔 줄을 기억한다.
· 금액 표시에 '부가세 별도' 를 적었다 — 공급가라 실제 결제액은 10% 더 나온다.
tests/site-bom.e2e.js ③ 재작성·⑭⑮ 추가 — 변이 10종 전부 검출.
교훈: 내가 테스트로 고정한 동작이 곧 옳은 동작은 아니다. '두 번 누르면 두 배' 는 검사에 박혀 있어도 결함이다.
사진 원본·실제 자료·계정·서버·저장 스키마·SAFE_AUTO를 변경하지 않는다.
v201 원본 동기화 및 OfficeOps 활성화의 운영 검증 게이트는 계속 유지한다.
최종 전체 회귀 129/129 통과(12.9분, 동시 2, 종료 코드 0, 재시도 없음).
신규 실패 시나리오 30개 및 변이 8종을 검증했다. 초기 시험 환경 오류와
중단·실패 이력도 `docs/recoveryguard-test-report-20260909.md`에 보존한다.
운영 레벨 3 달성은 미선언이며 업로드·병합·운영 배포는 별도 승인 대상이다.

## 2026-09-08 마스터 비밀번호 확장 후보

`codex/portal-master-password-20260908`은 독립 `apps-script-office-portal/`의
마스터 비밀번호 입력 형식만 확장한다. system_admin은 기존 숫자 6자리 또는
공백 없는 8~64자 ASCII 비밀번호, 일반 직원은 숫자 6자리를 사용한다.
비밀번호를 trim하거나 원문을 로그·문서·픽스처에 넣지 않는다.
역할·단지 권한·스키마·사진 중계·PWA는 바꾸지 않는다. 실제 계정 생성과
Apps Script/Pages 배포는 로컬 코드 검증과 별개이며 별도 승인·소유자 인증이 필요하다.
공개 PWA 최신은 v273, PR #117/main `b54ac0c`, Pages `34187227939` 성공으로
확인했다. 아래 v272 운영 기준선과 v273 로컬 후보 설명은 당시의 과거 기록이다.
비밀번호 API 규약은 `apps-script-office-portal/README.md`를 먼저 읽는다.
최종 전체 회귀 127/127 통과(12.8분, 동시 2, 재시도 없음). 서버 단위검사 2파일,
보호 변이 4종과 프런트 교차 입력 828건을 확인했다. 비밀번호-only 저장 중 실패의
재시도 성공 오보고도 수정했다. 상세 근거는 `docs/portal-master-password-20260908.md`.

## 이 저장소가 무엇인가

만물인테리어(대전, 1인 시공업체, 대표 전병덕)의 **현장 운영 앱**.
`index.html` 단일 파일 PWA(약 28,000줄) + `sw.js`. **main 에 병합되는 순간
GitHub Pages 로 실제 운영 배포된다** — 사장님 폰에 바로 나간다.
실제 운영 기준선은 `hyeonjang-v319-phonetap`(main `8eedf70`, 2026-09-19 Pages #168)이다 — 맨 위 v306~v318 항목 참조.
아래 v272 기록은 당시 기준선이다: PR #116 main `46793bc`, Pages 실행 `34185653553` 성공(126/126, 5.0분, 동시 3),
공개 파일 5개 내용/버전 일치 및 비공개 파일 3개 404를 확인했다.
v271(PR #115)의 모바일 문서 폭 실패는 v272에서 보완되었으며 실패 이력을 보존한다.
이번 v273 로컬 후보는 신규 모바일 연결 검사를
포함한 127개이며 최종 집계는 러너 마지막 줄을 확인한다. 사진 동기화 로컬 후보
`hyeonjang-v201-photosyncp0`는 서버 선행 게이트 전에는 계속 병합·배포하지 않는다.
`sw.js`의 캐시 이름이 곧 버전이다.

후속 로컬 후보 `hyeonjang-v273-officeconnect`: 웹 업무 연결 센터 상단의 모바일
관리사무소 요약. 성공 조회 시각·미조회·오류·오프라인·오래된 조회를 구분하고
검토 대기/24시간 미확인/전송 대기/차단을 읽기 전용으로 표시한다. 기존 접수 검토·
아파트 오더·연결 설정과 직원 포털 로그인으로 이동한다. 기존 타이머는 요약만 갱신한다.
새 타이머·자동 재전송·접수 생성·저장 스키마·서버 변경은 없다. 신규 14개 및 변이3종
검증 뒤 v272와 통합했으며 최종 전체 127/127 통과(15.7분, 동시 2, 재시도 없음).
2026-09-08 대표가
최종 검사 통과 후 두 저장소 업로드·PR·main 병합·Pages 배포를 승인했다.
근거: `docs/웹앱_테스트결과_리포트_v273.md`.

2026-09-07 현장 검색 개선 배포: `hyeonjang-v262-searchrecovery`는 보관 현장 검색과
사진 검색 결과 없음에서의 복귀를 개선한다. 검색·화면 상태만 변경하며 사진·프로젝트
저장 구조와 서버는 바꾸지 않는다. PR #109 병합, Pages 검사 및 공개 HTML/SW 버전 일치 확인.

모바일 사진 배포본 `hyeonjang-v263-photointake`는 갤러리·촬영 뒤 현장/작업명 확인,
파일별 레코드 연결, 동명 파일의 과거 편집 승계 차단, 실제 백업/대기/실패 결과 구분을 추가한다.
`ingestFile`의 선택 옵션 `restoreEdits:false`는 새 사진 추가에만 사용하고 기존 재스캔은 편집 복구를 유지한다.
큐 저장 실패를 호출자에게 전달하지만 큐 구조·서버 계약·원본 바이트 영구 저장은 변경하지 않는다.
실제 휴대폰 카메라/갤러리와 운영 서버 업로드는 대표 실기기 확인 대상.
v263은 PR #110(main `1bd82d6`) 병합, Pages 실행 34043179701 성공(전체 118/118) 및 공개 HTML/SW 일치 확인 완료.

배포본 `hyeonjang-v264-photoguard`는 사진 추가와 앱 업데이트의 상호 보호,
기존 작업명/공정명 검색과 통합 검색 사진 결과 이동을 보완한다. 저장 구조·서버는 변경하지 않으며,
아파트 오더의 사진 연결은 작업명 검색 확장과 분리해 기존 기준을 유지한다.
PR #111(main `41edd975`) 병합, Pages 실행 34045375577 성공(전체 119/119), 공개 HTML/SW와 구현 커밋 `55fa28e` 내용 일치 확인 완료.

배포본 `hyeonjang-v265-photosource`는 사진 도구의 읽기 전용 보관 상태 화면을 추가한다.
서버 연결 기록, 현재 화면 파일, PC 파일 연결, 미리보기 기록을 구분하며 원본 백업 성공으로 단정하지 않는다.
서버/저장 구조/사진 배정은 변경하지 않는다. PR #112(main `08633ced`) 병합,
Pages 실행 34047546079 성공(전체 120/120), 공개 HTML/SW 일치 확인 완료.
로컬 최종 전체 회귀 120/120 통과(7.6분, 재시도 없음), 신규 7개 시나리오 및
분류/검색 변이 2종 검증 완료. 근거는 `docs/웹앱_테스트결과_리포트_v265.md`.

배포본 `hyeonjang-v266-aptunits`: 대표 요청의 아파트 프로젝트 내 동·호수/공용부 관리.
project.aptUnits와 파일의 선택적 aptUnit만 확장하며 기존 프로젝트/사진을 자동 병합·배정하지 않는다.
세대 등록·사진 배정은 안전 스냅샷과 원자 저장을 거친다. PR #113(main `9522283`) 병합,
Pages 실행 34060136689 성공(전체 121/121, 재시도 없음), 공개 HTML/SW 내용 일치 확인 완료.
로컬 최종 전체 회귀 121/121 통과(7.2분). `office-ops-conversion`의 병렬 저장 시각 관찰 차이는
정책대로 단독 재시도 1회 통과했다. 반복되면 해당 검사의 원자 스냅샷 읽기 조건을 점검한다.
신규 통합 10건, 재다운로드 확장 11건 및 변이 4종 검증. 상세는 `docs/웹앱_테스트결과_리포트_v266.md`.

배포본 `hyeonjang-v267-estimateinfo`: 견적서 목록의 날짜 출처 및 프로젝트 지정 화면.
견적일·앱 생성일·파일 수정일을 구분하고, 기존 자료 생성일을 추정하지 않는다.
새 앱 견적의 선택적 createdAt과 File 입력의 선택적 sourceModifiedAt만 추가한다.
작성 견적 프로젝트 지정은 quote 원본과 파생파일을 함께 원자 저장한다. 금액·수금·파일명 변경 없음.
실제 운영 데이터 수정/서버 변경은 하지 않았다. 신규 통합 9/9·변이 3종 검증,
최종 전체 회귀 122/122 통과(11.3분, 동시 3). 기존 OfficeOps 검사 2개는 정책대로
단독 재시도하여 통과했다. 재시도 원인은 미확정이며 상세 이력은 `docs/웹앱_테스트결과_리포트_v267.md`.
PR #114(main `3b337ab`) 병합, Pages 실행 34062313415 성공(122/122, 재시도 없음), 공개 HTML/SW 내용 일치 확인 완료.

후속 로컬 후보 `hyeonjang-v268-doclistui`: 서류 가로 목록 및 견적·정산 조회 UI 개선.
목록 검색·필터·정렬·상세 열림은 기기 세션의 화면 상태이며 백업에 저장하지 않는다.
금액 계산·중복 집계·수금·프로젝트 저장·서버 계약은 유지한다. 이번 UI의 배포는 별도 승인 대상.
신규 UI 통합 11/11 및 변이 2종 검증, 최종 전체 회귀 123/123 통과(7.5분, 재시도 없음).
PC/폰 6종 화면 확인, 상세 근거는 `docs/웹앱_테스트결과_리포트_v268.md`.

후속 로컬 후보 `hyeonjang-v269-mobilemore`: 폰 더보기 112개 기능의 연결 전수 점검,
바로가기 포함 검색·기기별 즐겨찾기·설명·큰 글씨·오류/포커스 처리 개선.
직접 실행 5종은 더보기에서 실행 전 확인하며, 날씨 실패 시 닫기를 보존한다.
최근 사용/즐겨찾기만 localStorage에 저장하고 업무 자료·저장 구조·서버는 변경하지 않는다.
배포는 v268과 함께 별도 승인 대상. 신규 통합 16/16 및 변이 2종 검증 완료.
최종 전체 회귀 124/124 통과(7.3분, 재시도 없음). 첫 실행의 정적 경로 검사 2개는
새 반환 형식을 정확히 검사하도록 수정 후 전체 재실행했다. 상세는 `docs/웹앱_테스트결과_리포트_v269.md`.

후속 로컬 후보 `hyeonjang-v270-photoreport`: 사진 작업일지의 기간·공정·작업명 조회,
날짜 미확인 표시, 조회 기록 글 복사 및 최대 4장 선택 이미지 미리보기 개선.
필터·선택은 화면 상태뿐이며 원본 사진·배정·업무 저장·금액·서버를 변경하지 않는다.
AI는 전송 내용 확인 후 실행하며 화면 전환/필터 변경 뒤 늦은 응답을 무시한다.
기존 진행 리포트의 사진 로더 반환 계약도 수정했다. 신규 18/18·변이 3종 검증 완료,
최종 전체 125/125 통과(9.1분, 동시 3, 재시도 없음). 첫 124/125 실패는 검사기의
논리연산자 뒤 정규식 파싱 한계로, 동일 패턴을 상수로 분리한 뒤 검사 완화 없이 전체 재검증했다.
상세는 `docs/웹앱_테스트결과_리포트_v270.md`. v268+v269와 함께 배포는 별도 승인 대상.

후속 로컬 후보 `hyeonjang-v271-reportoutput`: 사진 작업일지의 동·호수/공용부 필터,
작업명 미입력 조회 및 명시적 TXT 다운로드. 동·호수 화면에서 해당 위치 작업일지로 바로 이동한다.
기존 aptUnits 연결만 읽으며 자동 추정·배정·저장 스키마·서버·금액은 변경하지 않는다.
글에 위치가 포함됨을 알리고 고객 연락처·금액·세대 메모는 자동 첨부하지 않는다.
다운로드/사진 로딩/AI 결과에 조회 기록 변경 검사를 추가한다. 신규 14/14와 변이 3종,
최종 전체 126/126 통과(8.0분, 동시 3, 재시도 없음). 근거는
`docs/웹앱_테스트결과_리포트_v271.md`. v268~v270과 함께 로컬 후보이며 배포·업로드는 별도 승인 대상.

배포 수정 후보 `hyeonjang-v272-docwrap`: 서류 행의 `.meta`에만
`overflow-wrap:anywhere`를 적용해 긴 고객명/부가 설명이 좁은 화면에서 넘치지 않도록 한다.
기본 Windows 폰트에서 드러나지 않던 문제를 넓은 폰트·연속 영문으로 재현해 검증한다.
문자 잘라내기·스크롤 숨기기·기존 테스트 완화는 하지 않으며 사진 카드와 데이터는 변경하지 않는다.
대표의 2026-09-07 배포 진행 승인 범위에 포함된 오류 보완이다. 최종 로컬 전체 회귀는
126/126 통과(14.2분, 동시 2, 0 실패, 재시도 없음). 앞선 실행의 OfficeOps 시간 초과는
실패 이력으로 보존했다. 제품 코드·검사·180초 제한은 같고 동시 실행만 조정했다.
PR #116 병합 및 공개 배포 확인 완료. 근거는 `docs/웹앱_테스트결과_리포트_v272.md`.

자매 저장소 `01023978629/manmool`: 공개 홈페이지 + 전자계약 Apps Script 서버 소스.

## 🔴 절대 금지 — 어기면 실제 사고가 난다

1. **`apps-script/` 폴더는 검토된 `OfficeIntake` 모듈과 후속 `Code.gs` dispatch split만 수정할 수 있다.** 기존 사진 중계 서버의 모든 relay action과 동작은 보존한다. 배포는 수동으로만 한다.
   전자계약 서버는 저기가 아니라 manmool 저장소 `apps-script-contract/` 다.
2. **비밀값(토큰·API 키·전화번호 원문)을 코드·커밋·로그에 넣지 마라.**
   키는 기기 IndexedDB 에만 산다. 테스트 픽스처는 자기서술형 가짜값만
   (`AKfyTEST`, `SUPER-SECRET-ADMIN-TOKEN` 류).
3. **고객 발송을 켜지 마라.** 문자·알림톡은 이중으로 꺼져 있고, 그게 정상이다.
   `notify.sent === true` 가 아니면 "보냈다"로 기록하지 않는다.
4. **종료된 Fly 주소(`manmool-contract.fly.dev`)를 되살리지 마라.**
   `tests/dead-endpoint.check.js` 가 지킨다.
5. **main 에 직접 push 하지 마라.** 브랜치 → PR → 검증 → 병합.
   병합·배포·발송·삭제·과금은 대표 승인이 필요하다.
6. **검증하지 않은 것을 완료라고 보고하지 마라.**

## ✅ 모든 변경의 필수 절차

```bash
# 1) 테스트 서버 (한 번만)
node tests/static-server.js &          # 8299
node tests/mock-relay.js &             # 8398 (relay.e2e.js 가 요구)

# 2) 정적 검사
node tests/syntax.check.js             # 문법
node tests/dead-endpoint.check.js      # 죽은 주소·옛 규약
node tests/cost-honesty.check.js       # 요금 단정 문구 금지
node tests/version-sync.check.js       # 화면 버전 == sw.js 캐시 버전
node tests/serialized-keys.check.js    # 직렬화 최상위 키 목록 네 곳 일치(키를 더했으면 반드시)
node tests/mutation-anchors.check.js   # 변이 표의 기준 글이 앱 코드에 정확히 한 번(앱 줄을 고쳤으면 그 변이도 다시 돌려라)

# 3) 전체 회귀 — 권위 있는 집계는 tests/run-all.js 가 찍는 'N개 중 N 통과' (2026-09-19 기준 165개)
#    종료코드로 판정한다(출력 마지막 줄만 보고 성공으로 판정하지 마라).
#    러너의 파일당 180초 제한을 제거하지 마라 — 한 파일이 멈춰도 실패로 끝나야 한다.
node tests/run-all.js
#    (2026-09-04) 브라우저 검사는 min(3, CPU-1)개씩 동시에 돈다(약 9분 → 4분). HJ_TEST_JOBS=1 이면 예전처럼 순서대로.
#    병렬에서 떨어진 파일은 끝에 단독으로 한 번 더 돌고 로그에 '재시도'로 남는다 — 재시도로만 통과한 파일이
#    반복되면 그 검사의 대기 조건을 고쳐라(러너의 재시도 횟수를 늘리지 마라).

# 4) 이번 OfficeOps source-only 인수인계 브랜치에서만 실행 (일반 PWA 변경은 제외)
node tests/commercial-approval-isolation.check.js
node tests/office-ops-server-isolation.check.js
node scripts/verify-office-ops-branch-scope.mjs
```

- **새 기능 = 새 테스트.** 그리고 반드시 **변이 검증**: 보호하는 동작을 일부러
  되돌려 테스트가 실패하는 것까지 확인하라. 안 잡히면 그 테스트는 장식이다.
- **`index.html` 을 고쳤으면 `sw.js` 캐시 버전을 올려라** (`hyeonjang-v{N+1}-{짧은이름}`).
  안 올리면 사장님 폰이 옛 버전을 계속 쓴다.
  **그리고 `index.html` 의 `APP_BUILD` 도 같은 값으로 맞춰라** — 그게 설정 화면과
  푸터에 찍혀 "지금 몇 번이세요?" 의 답이 된다. 예전에는 이 상수가 규칙 밖이라
  아무도 안 고쳤고, v183 폰이 화면에 '2026-07-30' 을 띄웠다. 틀린 번호는 없는
  번호보다 나쁘다 — 그 답을 믿고 엉뚱한 데를 판다. `version-sync.check.js` 가 막는다.
- 커밋 메시지는 "무엇을" 이 아니라 **"왜"** 를 적는 것이 이 저장소의 관례다.
- **브라우저 검사의 대기는 '끝 신호'로.** 고정 `waitForTimeout` 은 느린 러너에서 경쟁 조건이 된다(2026-09-05, manmool 배포가
  이걸로 한 번 떨어졌다). 부팅 IDB 읽기 뒤에 모의값을 넣을 때는 `__hjRestoreDone`·`__hjRelayConfigDone`·`__hjOfficeOpsBootDone` 을
  기다리고, IDB 왕복 뒤에 바뀌는 상태는 값이 바뀔 때까지 폴링하고, 시트를 닫은 뒤 다음 시트를 열 때는 `__mobileSheetHistoryRetire`
  가 비기를 기다려라. **`page.waitForFunction` 에 async 함수를 주지 마라** — Promise 자체가 참으로 잡혀 기다리지 않고 바로
  통과한다(실험으로 확인). IDB 를 읽어야 하면 `page.evaluate(async () => { for (...) { ... await idbGet(...) } throw ... })` 로
  페이지 안에서 폴링하라(relay·storage-durability 가 그 예).

## 지켜야 할 불변식 (각각 테스트가 못박고 있다)

| 불변식 | 지키는 테스트 |
|---|---|
| 직렬화 최상위 키는 허용목록에만 추가 — 키 하나에 **여섯 곳**(serializeData·applyData·PAID_SERIALIZED_STATE_KEYS·유상 배열 목록·검사 허용목록 2곳) | `serialized-keys.check`(정적 대조), `health-board`, `marketing-draft`, `restore-parity`, `office-ops-conversion` |
| 키 입력칸: 빈 값 저장 = "안 바꿈", 삭제는 [지우기]+확인만 | `key-persist` |
| 요금은 조건형으로만 ("결제계정이 없을 때만 무료") | `cost-honesty.check` |
| 전자계약 버튼은 서버 자가진단 통과 전까지 잠김, 잠긴 동안 요청 0 | `contract` |
| AI 도구 추가는 5곳(AI_TOOLS·aiToolRun·aiActionLabel·aiResultBrief·AI_WRITE), 맨 앞 주석 수는 실제 배열 길이와 일치 | `apt-ai`, `ai-tools-count.check` + ai-automation-auditor 감사 |
| 쓰기 도구는 AI_WRITE(승인 게이트), SAFE_AUTO 확대는 대표 승인 | `apt-ai` |
| 아파트 오더: 통계·정산은 완료월(doneAt) 기준, 입금완료 금액 수정 금지, 입금은 정산서에서만(payLog 1회) | `apt-orders`, `apt-stats`, `apt-amount` |
| 수금 입력은 미수 알림에서 한 번에 닿는다(얼마·언제), 미래 입금일 금지, 일부 입금은 독촉을 닫지 않는다 | `recv-entry` |
| 설정 화면은 탭 구조, 키는 아코디언 1겹까지 | `settings-tabs`, `key-persist` |
| AI 중계: 서버 키 없으면 기기 키 폴백, 한도 초과는 우회 금지 | `ai-relay` |
| 서버 날짜별 백업은 성패를 기록하고 화면에 띄운다 — 실패를 삼키지 않는다 | `backup-visible` |
| 아파트 오더 전/후 카드는 그 동/호 사진만 대상(파일명 매칭), 2장 이상일 때만 | `apt-ba` |
| 클로드 요청은 승인해야 적용, 같은 id 두 번 적용 금지, 모르는 도구 실행 금지 | `claude-inbox` |
| 링크는 `#hjreq=`(쿼리 금지 — 로그·SW캐시 누수), 승인 전 안전판, 삭제·발송·반출 도구 차단 | `claude-link` |
| 수금은 **누적**이지 덮어쓰기가 아니다 — 일괄 완납도 현장마다 payLog 1건 | `due-settle-all` |
| 하자보증 기본값은 법정기간(방수 36·설비 24·마감 12) 이상 | `warranty-review` |

## 구조 지도 (함수명으로 찾아라 — 줄번호는 금방 낡는다)

- 데이터: `state` + `serializeData()/applyData()` (드라이브 백업 왕복)
- 설정 화면: `openGdriveSetup()` — 5탭(저장·백업/전자계약/OfficeOps/AI·지도 키/기타)
- 전자계약 연결: `contractCall()`, `contractSelfTest()`, `contractFeatureAvailable()`
- AI: `geminiCall()`(서버 중계 우선), `hjAiGenerate()`+`HJ_AI_ROLES`(v616 모델 역할·한도 넘어가기), `aiFC()`(도구 호출), `AI_TOOLS`/`aiToolRun()`
- 아파트 오더: `aptOrderManage()`, `aptSettle()`, `aptStats()`, `aptPhotoCount()`
- 주간·운영 보고: `weekBriefData/Text()`, `opsReportData/Text()`
- 전체 장부 엑셀: `exportFullXlsx()` (11시트 — v328 추가공사)
- `apps-script-commercial/`: separate Apps Script project인 source-only 프로젝트.
  자체 Script Properties와 수동 deployment가 필요하고 `APP_TOKEN`을 공유하지 않으며,
  Pages merge로 배포되지 않는다.
- `apps-script-office-ops/`: separate Apps Script project인 source-only 프로젝트.
  자체 Script Properties와 수동 deployment가 필요하고 `APP_TOKEN`을 공유하지 않으며,
  Pages merge로 배포되지 않는다.
- `apps-script-office-intake/`: separate Apps Script project인 source-only 프로젝트.
  자체 Script Properties와 수동 deployment가 필요하고 `APP_TOKEN`을 공유하지 않으며,
  Pages merge로 배포되지 않는다. (v613 관리사무소 접수 분리 — 중계 속성 스위치를 켜기 전까지 쓰이지 않는다)
- `apps-script-office-portal/`: 옛 판(고치지 마라). 지금 정본은 대표 PC 외부 작업본 — 만물웹 저장소로 옮기기는 보안 검토 뒤로 미룸(2026-11-19).

## 서브에이전트

`.codex/agents/` 에 10종 정의됨(`.claude/agents/` 와 동일). 원칙:
같은 파일은 쓰기 에이전트 1명만(single-writer), 쓰기 전에 관련 리뷰어 근거 확보,
PII 원문 금지(전화 뒷 4자리만), 검증 없는 완료 보고 금지.

## 작업 분류 — 누가 할 수 있는 일인가 (2026-08-05)

에이전트(Claude·Codex)가 "못 하는 일"은 **전부 코덱스로 넘길 수 있는 게 아니다.**
대부분은 사람 손이 필요하고, 코덱스에 맡겨 두면 영영 안 끝난다. 세 칸으로 나눈다.

### 🅰 에이전트가 한다 (Claude·Codex 아무나 — 저장소 안에서 끝나는 일)

코드·테스트·문서. 위 절차(테스트 → 변이 검증 → sw 버전)만 지키면 된다.
실환경 체크리스트는 `apps-script/README_APPS_SCRIPT.md`의 배포 전 9개 gate로
정리됐다. 저장소 밖 Google 계정·실기기 확인은 아래 🅱 경계로 남는다.

*(해결됨 — 백업 0건)* `relayDailyBackup` 의 코드 경로도 서버 `makeBackup_` 도
멀쩡했다. 원인은 **모든 실패를 `catch(e){}` 로 삼켜** 매일 조용히 실패해도
알려 줄 화면이 없었던 것. v179 에서 성패를 기록해 백업 센터에 띄운다
(`backup-visible.e2e.js`). 이제 대표가 화면 색만 보고 알려 주면 된다.

### 🅱 사장님만 할 수 있다 (브라우저·본인 계정·결제 — 에이전트는 대신 못 누른다)

코덱스로 분류하면 **안 된다.** 코덱스도 똑같이 못 한다.

| 일 | 어디서 | 지금 상태 |
|---|---|---|
| Gemini API 키 발급 | `aistudio.google.com/api-keys`, 프로젝트 `Manmool Gemini No Billing` | **막힘** — "The request is suspicious" 재시도 필요 |
| 전자계약 Apps Script 배포 | 본인 구글 계정 | 배포 URL·스크립트 속성 설정됨 — 앱 자가진단과 실기기 계약 흐름 확인 필요 |
| 앱 ⚙️설정 자가진단·실기기 서명 확인 | 앱 | 대표 폰에서 최종 확인 필요 |
| 네이버·구글 소유확인 코드 | 서치어드바이저·서치콘솔 | manmool `index.html` 11~14행이 주석 처리된 자리표시자 |
| Threads 토큰 재발급 | Meta | 2026-06-19 만료 |
| 실제 문자·알림톡 발송 승인 | — | 계속 OFF 가 정상 |

### 🅲 사장님이 자료를 줘야 에이전트가 한다

실제 고객 후기(지어내기 금지), 현장 사진, 아파트 단지·관리사무소 정보.

## 지금 상태와 남은 일 (2026-09-01)

- (2026-09-04) 운영 기준선은 main 최신 `hyeonjang-v254-suggestbar`. v249~v254: 접수함 접수번호 읽기(v249)·접수함 링크(v250)·📍 사진 배정 점검(v251)·부팅 설정 읽기 완료 신호 `__hjOfficeOpsBootDone`(v252, 검사가 `__commercialApproval` 모의값을 넣기 전에 기다려야 한다)·👉 추천 배정(v253)·추천 버튼을 상단 요약 줄로(v254, 폰 첫 화면 규칙). 아래는 2026-09-01 기록: 소스 브랜치 기준선은 `hyeonjang-v243-photofirst`였다. 232~236 이력에서 v232는 관리사무소 접수의 공개 보고 수정·철회, 명시 프로젝트 사진 소유권, revision·충돌 복구를 포함했고, v233은 관리사무소 포털 선언 사진 슬롯, 승인 전 사진 attach gate, pre-accept revision 승계, semantic outbox 차단과 admin fail-closed를 추가했다. v234는 신규 접수의 사진 슬롯 선언을 필수화하고, 오프라인 승인 뒤 `photos-pending` 복구와 완료 사진 오류의 strict FIFO·상위 revision 교체 계약을 추가했다. v235는 완료 보고 수정의 합법적인 상태 전이 체인과 승인 payload 입력 오류 차단을 추가했다. 해당 범위의 마지막 버전은 승인 오더·outbox 선저장과 단일 FIFO 발송, request 단위 projection revision 재기준화, 익명 로그인 선행 캐시 제한, canonical slug·PNG 8-byte·slash 전화 마스킹 계약을 추가했다.
- OfficeOps·paid gate 작업은 이 소스 브랜치에만 있다. Task 6 최종 버전 마커·검토와 이후 대표의 명시적 병합·배포 승인이 모두 끝나기 전에는 운영 배포 상태로 보지 않는다. `apps-script-office-ops/conversion-promotion.json`의 `enabled`는 현재 `false`라 운영 OfficeOps 전환 승격도 꺼져 있다.
- 로컬 v201 사진 동기화 후보는 운영 서버 v1 멱등 계약과 대표 iPhone 실기기 확인 전까지 병합하지 않는다. v219에도 포함하지 않았다.
- 현재 전체 회귀 기준은 `tests/run-all.js`가 집계하는 파일 전부(2026-09-19 현재 163개)다. 과거의 브라우저·정적 60개 집계는
  OfficeIntake 서버·회귀 검사를 추가하기 전 기록이므로 완료 기준으로 쓰지 않는다.
- `AI_TOOLS` 실제 배열은 170종. 맨 앞 개발자 주석도 170종으로 맞췄고,
  `tests/ai-tools-count.check.js` 가 숫자가 어긋나면 실패한다.
- 전자계약 Apps Script는 배포 URL과 속성이 설정돼 있다. 완료로 확정하려면 대표 폰에서
  앱 자가진단, 계약 생성→서명→완료 PDF 실기기 확인이 필요하다. 실제 문자·알림톡은 계속 OFF.
- 고객 사례 글 재료는 `aptReviewMaterialText()` 6항목 형식으로 복사한다. 동·호수와
  고객 연락처를 공개 글에 넣지 않는다; manmool `scripts/new-case-post.mjs` 로 넘긴다.
- 네이버·구글 소유확인 코드, Threads 토큰 갱신, Gemini 키 상태 확인은 대표 계정 작업이다.
## 2026-10-03 v337 Pages 실패 후 UI 검사 측정 경계 보완

- PR #168은 전체 225/225와 안정화 변이 5/5 통과 후 `ae69c6b`로 병합됐다. main Pages `37130082023`은 전체 223/225로 실패하여 stage·upload·deploy를 건너뛰었다. 이를 배포 완료라고 기록하지 않는다. 대표의 "수정해여 배포" 범위에서 `codex/ui-test-settle-20261003`에 테스트만 추가 보완한다.
- 거래처·재고 검사는 실제 초기 모달 초점, 단가표는 마지막 50ms `matName` 초점 완료를 제출 전에 기다린다. 오류 후 `fieldCheck`의 즉시 초점·aria·안내·입력 해제 단언은 그대로이며 오류 칸에 수동 초점을 주지 않는다.
- 실제 앱 CSS의 80ms translate 전환을 합성 DOM에서 붙잡으면 CSS/offsetHeight 44인데 DOMRect 43.999969가 재현된다. 기존 CI 로그에는 정확한 실패 버튼 실측이 없었으므로 그 버튼 자체를 확정한 증거는 아니다. 검사에서는 모달 종료의 원래 버튼 초점 복귀, 예약 렌더와 대상/상위 요소 애니메이션 완료를 기다린 뒤 원래 `>=44`를 엄격히 측정한다. 허용 오차·반올림·크기 대기·실패 catch는 넣지 않는다.
- 카메라 프로젝트 검사는 실제 lexical `__mobileSheetHistoryRetire`와 첫 목록 버튼 표시를 기다린 뒤 종전 exact 순서를 비교한다. `window.__mobileSheetHistoryRetire`로 부팅/종료 상태를 확인했다고 간주하지 않는다.
- 실제 스타일을 쓰는 정지 전환 회귀와 오류 초점 제거/43px 축소 변이를 추가한다. 변이 총 7종이며 timeout/실행 오류는 탐지로 세지 않는다. 모든 원본 단언·시간 제한·재시도 정책·공개 18파일·v337 빌드 3곳·실자료/서버/계정은 유지한다. 최종 전체와 Pages/공개 결과는 후속 PR의 실제 실행 기록을 따른다.
