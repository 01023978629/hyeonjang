/* 브라우저 없이 v638의 저장 경합, 자동 ZIP, 사진 요청을 합성 자료로 검사한다. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const MUT = {
  'explicit-save-blocked': ['if(shouldPersist&&!shouldPersist())return null;', 'if(shouldPersist&&!shouldPersist())return null;if(window.__hjScanBusy)return false;'],
  'hide-lock-race': ['guardedPersistCurrentState(null,()=>!window.__hjScanBusy).catch', 'guardedPersistCurrentState().catch'],
  'timer-saves-expired-scan': ['      if(!window.__hjScanBusy)return false;\n      window.__hjScanDirtyDeferred=true;', '      if(!hjScanBusy())return false;\n      window.__hjScanDirtyDeferred=true;'],
  'deferred-save-no-warning': ['if(saved===null)return;', 'if(saved===null){__hjLocalSavePending=false;return;}'],
  'forget-newer-health': ['relayRememberNewer(revision);', ''],
  'forget-conflict-revision': ['relayRememberNewer(res?.serverRevision);', ''],
  'auto-zip-on-newer': ["if(auto&&relayHasNewerState())return 'server-newer';", ''],
  'manual-zip-blocked-by-server': ["if(auto&&relayHasNewerState())return 'server-newer';", "if(relayHasNewerState())return 'server-newer';"],
  'auto-zip-before-health': ["if(auto&&(__hjRelayFreshResolve||__hjPhotoRelayLoading))return 'syncing';", ''],
  'auto-zip-misses-permission-race': ["window.__hjPzBusy?'busy':hjPhotoZipBlock(auto);", "window.__hjPzBusy?'busy':hjPhotoZipBlock();"],
  'auto-zip-misses-snapshot-race': ["else if(auto&&relayHasNewerState())res.why='interrupted';", ''],
  'auto-zip-continues-on-newer': ['||hjScanBusy()||(auto&&relayHasNewerState())){res.why=', '||hjScanBusy()){res.why='],
  'new-photos-on-newer': ['&&hjAutoFolderAllowed()&&!relayHasNewerState()&&!__hjPhotoRelayLoading', '&&hjAutoFolderAllowed()&&!__hjPhotoRelayLoading'],
  'late-photo-save-on-newer': ['||state._demo||__tabStale||relayHasNewerState())return;', '||state._demo||__tabStale)return;'],
  'same-missing-count': ['const lostPhoto=q=>hjKakaoMissingPhotoNames(q).some(name=>!missing.get(q).has(name));', 'const lostPhoto=q=>hjKakaoPhotosMissing(q)>missing.get(q).size;'],
  'no-photo-check-after-tool': ['||lostPhoto(q)))continue;   // 도구', '))continue;   // 도구'],
  'picker-prompts': ["'#btnGdPick','#btnGdPick2','#gdPickFolder','#btnZipPhotos','#bizAddPic'", "'#btnGdPick','#gdPickFolder'"],
  'manual-denial-stops-listening': ["      try{\n        if(await handle.requestPermission({mode:'readwrite'})", "      stopAsking();\n      try{\n        if(await handle.requestPermission({mode:'readwrite'})"],
  'forget-scan-resume': ['__hjPhotoScanResume=performance.now()>=deadline&&last?{dir,key:last}:null;', '__hjPhotoScanResume=null;'],
  'ignore-replaced-files': ['&&state.files===files&&epoch===__hjPhotoRelayEpoch', '&&epoch===__hjPhotoRelayEpoch'],
  'combined-batch-over-max': ['.slice(0,HJ_KAKAO_AUTO_MAX-selected);', '.slice(0,HJ_KAKAO_AUTO_MAX);']
};
let html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const mutation = process.env.HJ_V638_MUTATION;
if (mutation) {
  assert(MUT[mutation], 'unknown mutation ' + mutation);
  const [from,to] = MUT[mutation];
  assert.equal(html.split(from).length, 2, 'mutation anchor ' + mutation);
  html = html.replace(from, () => to);
}
const section = (start, end) => {
  const from = html.indexOf(start), to = html.indexOf(end, from + start.length);
  assert(from >= 0 && to > from, start);
  return html.slice(from, to);
};
const fn = name => {
  const re = new RegExp('^(?:async )?function '+name+'\\([^\n]*\\{[\\s\\S]*?^}', 'm');
  const match = html.match(re);
  assert(match, name);
  return match[0];
};
function fixture(code, globals={}) {
  const ctx = vm.createContext({setTimeout,clearTimeout,performance,structuredClone,console, ...globals});
  ctx.window = ctx;
  vm.runInContext(code, ctx);
  return async body => JSON.parse(JSON.stringify(await vm.runInContext('(async()=>{'+body+'})()', ctx)));
}
function gate() {
  let enter, release;
  const entered = new Promise(r => { enter=r; }), wait = new Promise(r => { release=r; });
  return {enter,release,entered,wait};
}
const saveCode = [
  fn('persistLocal'), fn('persistOnHide'), fn('guardedPersistCurrentState'), fn('withAppStateWriteLock'),
  html.match(/^window.addEventListener\('beforeunload'.*$/m)[0]
].join('\n');
const aheadCode = [section('let __relayNewer=', 'const HJ_RELAY_UNSYNCED_KEY'), fn('relayServerNewer'), fn('relayConflictModal')].join('\n');
const zipCode = [aheadCode, fn('hjPhotoZipBlock'), fn('hjPhotoZipRun'), fn('hjPzRunLocked')].join('\n');
const scanCode = section('const HJ_PHOTO_SCAN_MS=', '/* ---------- 프로젝트 저장/복원 ---------- */');
const kakaoCode = [section('function hjKakaoMissingPhotoNames','const HJ_KAKAO_TICK_MS'), section('let __hjKakaoApplying=', '/* ═══ v633 📲')].join('\n');
let passed=0;
async function test(names,title,work) {
  if(mutation&&!names.includes(mutation))return;
  await work();
  passed++;
  console.log('PASS autoscan-v638 '+title);
}

(async()=>{
  await test(['explicit-save-blocked','hide-lock-race','timer-saves-expired-scan','deferred-save-no-warning'],'예약 저장은 잠금 안에서 검사하고 명시적 저장은 유지',async()=>{
    const lock=gate(), events={}, calls=[], saved=[];
    const run=fixture(saveCode,{
      __tabStale:false,__tabStamp:null,__tabBC:null,__hjLocalSavePending:false,__hjLocalSaveSeq:0,__idbSaveTimer:null,
      __paidCommitPointerKey:'pointer',__paidCommitRecoverySnapshot:null,__paidCommitRecoveryMalformedPointer:false,
      __appStateWriteQueue:Promise.resolve(),PAID_APPSTATE_LOCK_NAME:'appState',navigator:{},state:{dirty:false,files:['완전한 목록']},
      addEventListener:(event,fn)=>{events[event]=fn;},photoIntakePending:()=>false,hjScanBusy:()=>false,
      setTimeout:fn=>calls.push(fn),clearTimeout:()=>{},multiTabStaleWarn:()=>assert.fail('스캔은 탭 충돌이 아님'),
      validatePaidSerializedState:()=>{},guardedAppStateWriteAtomic:async data=>{saved.push(Array.from(data.files));return true;},
      __nativeAppStateIdbSet:null,lock
    });
    await run(`
      window.serializeData=()=>({savedAt:new Date().toISOString(),files:state.files});
      withAppStateWriteLock(async()=>{lock.enter();await lock.wait;});await lock.entered;
      persistOnHide();window.__hjScanBusy=true;
      state.files=['반쪽 목록'];persistLocal();
      return true;`);
    const next=calls.shift()();lock.release();await next;
    assert.deepEqual(saved,[]);
    assert.equal(await run('return __hjScanDirtyDeferred&&__hjLocalSavePending;'),true);
    let warned=false;
    events.beforeunload({preventDefault(){warned=true;}});
    assert.equal(warned,true);
    assert.equal(await run('state.files=["명시적으로 저장한 목록"];return guardedPersistCurrentState();'),true);
    assert.deepEqual(saved,[['명시적으로 저장한 목록']]);
  });

  function zipFixture(extra={}) {
    const dir={queryPermission:async()=> 'granted'};
    return fixture(zipCode,{
      state:{dirHandle:dir},__relay:{rev:604,url:'fixture',token:'fixture'},__relayState:'saved',__relayEditSeq:0,
      __tabStale:false,__hjRelayFreshResolve:null,__hjPhotoRelayLoading:0,__hjPhotoScanBusy:false,__appVersionUpdating:false,
      document:{getElementById:id=>id==='ryConflictBox'?{}:null},navigator:{},
      relayReady:()=>true,hjStaffOn:()=>false,photoIntakePending:()=>false,directOrganizedRoot:()=>false,
      relayFastForwardBlock:async()=> 'unsynced',cloudApiLoad:async()=>({ok:false}),
      hjPhotoZipPlan:()=>({n:1,groups:new Map([['합성 현장',[]]])}),hjPzLegacyProjects:()=>[],
      HJ_PZ_DIR:'_사진보관',HJ_PZ_WHY:{},hjPzStamp:()=>'',hjPzBar:()=>{},hjPzLastSet:()=>{},hjSnapshot:async()=>true,
      hjPzDriveIndex:async()=>({}),toast:()=>{}, ...extra
    });
  }
  await test(['forget-newer-health','forget-conflict-revision','auto-zip-on-newer','manual-zip-blocked-by-server','auto-zip-before-health'],'리비전 604/608, 충돌, 오래된 탭과 수동 ZIP',async()=>{
    const run=zipFixture();
    assert.deepEqual(await run(`
      hjPzRunLocked=async()=>({ok:true});__hjRelayFreshResolve=()=>{};
      const before=await hjPhotoZipRun({auto:true});__hjRelayFreshResolve=null;
      await relayServerNewer('boot',608);
      const behind=await hjPhotoZipRun({auto:true}),manual=await hjPhotoZipRun();
      __relay.rev=608;const caughtUp=await hjPhotoZipRun({auto:true});
      __relayState='conflict';const conflict=await hjPhotoZipRun({auto:true});
      relayConflictModal({serverRevision:610});__relayState='saved';
      const closed=await hjPhotoZipRun({auto:true});__tabStale=true;
      return [before,behind,manual,caughtUp,conflict,closed,await hjPhotoZipRun({auto:true})];`),
    ['syncing','server-newer','ok','ok','server-newer','server-newer','stale'].map(why=>why==='ok'?{ok:true}:{ok:false,why}));
  });
  await test(['auto-zip-misses-permission-race','auto-zip-misses-snapshot-race'],'ZIP 권한과 안전판을 기다리는 사이 최신 리비전 발견',async()=>{
    const perm=gate(), snap=gate();
    const run=zipFixture({perm,snap});
    assert.deepEqual(await run(`
      state.dirHandle.queryPermission=async()=>{perm.enter();await perm.wait;return 'granted';};
      const first=hjPhotoZipRun({auto:true});await perm.entered;
      relayRememberNewer(608);perm.release();const permission=await first;__relay.rev=608;
      hjSnapshot=async()=>{snap.enter();await snap.wait;return true;};
      let writes=0;state.dirHandle.getDirectoryHandle=async()=>{writes++;throw Error('시험에서 ZIP 생성 금지');};
      const second=hjPhotoZipRun({auto:true});await snap.entered;
      relayRememberNewer(609);snap.release();
      return [permission.why,(await second).why,writes];`),['server-newer','interrupted',0]);
  });
  await test(['auto-zip-continues-on-newer'],'자동 ZIP 도중 더 최신 서버가 확인되면 다음 현장은 대기',async()=>{
    const run=zipFixture({hjScanBusy:()=>false,fmtSize:n=>String(n)});
    assert.deepEqual(await run(`
      state.dirHandle.getDirectoryHandle=async()=>({});
      hjPhotoZipPlan=()=>({n:2,groups:new Map([['합성 A',[]],['합성 B',[]]])});
      const seen=[];
      window.hjPzProject=async(root,project)=>{seen.push(project);relayRememberNewer(608);};
      const result=await hjPhotoZipRun({auto:true});
      return [seen,result.why];`),[['합성 A'],'interrupted']);
  });

  function scanFixture(extra={}) {
    let clock=0, dirty=0;
    const reads=[],files=[], dir={queryPermission:async()=> 'granted'};
    const file=(name,spend=0)=>[name,{kind:'file',getFile:async()=>{reads.push(name);clock+=spend;return {name,type:'image/jpeg',size:4};}}];
    dir.getDirectoryHandle=async()=>({async *entries(){yield* files;}});
    const run=fixture(aheadCode+'\n'+scanCode,{
      state:{dirHandle:dir,files:[]},FS_OK:true,__tabStale:false,__appVersionUpdating:false,__relayFilesInflight:null,
      __relay:{rev:604,url:'fixture',token:'fixture'},__relayState:'saved',__relayFlushing:false,__pcup:null,__hjOutboxFlushing:false,
      navigator:{},relayReady:()=>true,hjStaffOn:()=>false,directOrganizedRoot:()=>false,performance:{now:()=>clock},
      fileEditKey:(p,n)=>(p+n).toLowerCase(),fileKey:f=>f.prefix+f.name+'|'+f.size,
      isAppOwnFile:()=>false,isMediaExt:()=>true,bestExt:()=> 'jpg',hjTombActivePathKeys:()=>[],
      relayQueueReadStrict:async()=>[],hjOutboxPhotoHolds:async()=>({pendingRefs:[],holdAll:false}),
      revokeThumbUrl:()=>{},hjReadFileRecord:async(f,handle,prefix)=>({...f,handle,prefix,kind:'photo',sourceModifiedAt:'same'}),
      markDirty:()=>dirty++,scheduleRender:()=>{},files,reads,file,setClock:n=>{clock=n;},dirty:()=>dirty, ...extra
    });
    return run;
  }
  await test(['new-photos-on-newer','late-photo-save-on-newer'],'서버 충돌은 새 사진과 늦은 촬영일의 저장을 미룸',async()=>{
    const run=scanFixture();
    assert.deepEqual(await run(`
      let metadata;
      const read=hjReadFileRecord;
      hjReadFileRecord=async(f,h,p,cb)=>{const row=await read(f,h,p);metadata=()=>{row.when='late';cb(row);};return row;};
      files.push(file('one.jpg'));relayRememberNewer(608);
      const blocked=await hjScanNewPhotos(true),before=dirty();__relay.rev=608;
      const loaded=await hjScanNewPhotos(true);__relayState='conflict';metadata();
      return [blocked,before,loaded,dirty(),reads];`),[null,0,1,1,['one.jpg']]);
  });
  await test(['forget-scan-resume','ignore-replaced-files'],'수백 사진의 이어 읽기, 이동과 추가 혼합, 목록 교체',async()=>{
    const wait=gate(), run=scanFixture({wait});
    assert.deepEqual(await run(`
      state.files=[{name:'moved.jpg',prefix:'현장사진/old/',size:4,kind:'photo',sourceModifiedAt:'same',project:'기존 현장'}];
      files.push(['old',{kind:'directory',async *entries(){}}],file('moved.jpg'),file('added.jpg'));
      const mixed=await hjScanNewPhotos(true),rows=state.files.map(f=>[f.name,f.prefix,f.project||null]);
      for(let i=0;i<300;i++)files.push(file('old-'+String(i).padStart(3,'0')+'.jpg',100));
      // 앞쪽의 일시 실패 파일은 다음 차례에 나머지 경로를 읽고 나서 재시도한다.
      const broken=['abroken.jpg',{kind:'file',getFile:async()=>{reads.push('abroken.jpg');setClock(3000);throw Error('일시 실패');}}];
      files.push(broken);
      // 파일 300건보다 큰 가상 소요 시간. 파일당 10초는 넘지 않는다.
      for(const entry of files.filter(e=>e[0].startsWith('old-'))) {
        const get=entry[1].getFile;entry[1].getFile=async()=>{const f=await get();setClock(performance.now()+200);return f;};
      }
      const first=await hjScanNewPhotos(true);
      const count=state.files.length,cut=reads.length;
      broken[1]=file('abroken.jpg')[1];setClock(0);
      const second=await hjScanNewPhotos(true),resumed=reads[cut];
      files.push(['new.jpg',{kind:'file',getFile:async()=>{wait.enter();await wait.wait;return {name:'new.jpg',type:'image/jpeg',size:4};}}]);
      setClock(0);const race=hjScanNewPhotos(true);await wait.entered;state.files=[];wait.release();
      return [mixed,rows,first,count>100&&count<302,second!==null,resumed.startsWith('old-'),await race,dirty(),state.files.length];`),
    [2,[['moved.jpg','현장사진/','기존 현장'],['added.jpg','현장사진/',null]],null,true,true,true,null,3,0]);
  });
  await test(['same-missing-count','no-photo-check-after-tool','combined-batch-over-max'],'사진 이름 경합, 비사진 우선, 공용 10건과 안전판 횟수',async()=>{
    const snaps=[], order=[], toasts=[];
    const run=fixture(kakaoCode,{
      state:{files:[],claudeDone:[]},__tabStale:false,__appVersionUpdating:false,__hjPhotoScanBusy:false,__hjPhotoScanRun:null,
      HJ_KAKAO_PHOTO_TOOLS:new Set(['assign_photo_files']),HJ_KAKAO_AUTO_MAX:10,HJ_KAKAO_UNIT_WAIT_MS:172800000,
      hjStaffOn:()=>false,hjPhotoScanDir:()=>null,claudeDoneSet:()=>new Set(),
      hjKakaoAutoOk:()=>true,hjKakaoAutoCanWrite:()=>true,hjStmtApplyPrepAll:async()=>{},
      hjKakaoNoteHas:()=>false,hjKakaoSchHas:()=>false,hjKakaoHeldPlan:async()=>null,markDirty:()=>{},
      toast:t=>toasts.push(t),snaps,order
    });
    assert.deepEqual(await run(`
      const picture=name=>({name,kind:'photo'});
      const photo=(id,files)=>({id,tool:'assign_photo_files',args:{id,files},approved:{at:new Date(Date.now()-3*86400000).toISOString()}});
      const note=id=>({id,tool:'add_note',args:{id}});
      const apply=requests=>hjKakaoAutoApply({ok:true,requests});
      hjSnapshot=async label=>{snaps.push(label);state.files=[picture('b.jpg')];};
      aiToolRun=async(tool,args)=>{order.push(args.id);return {못찾음:1};};
      state.files=[picture('a.jpg')];const before=await apply([photo('swap',['a.jpg','b.jpg'])]);
      hjSnapshot=async label=>{snaps.push(label);};
      aiToolRun=async(tool,args)=>{order.push(args.id);state.files=[picture('b.jpg')];return {못찾음:1};};
      state.files=[picture('a.jpg')];const after=await apply([photo('during',['a.jpg','b.jpg'])]);
      snaps.length=0;order.length=0;state.claudeDone=[];
      aiToolRun=async(tool,args)=>{order.push(args.id);return {};};
      const mixed=await apply([photo('p1',['b.jpg']),photo('p2',['b.jpg']),...Array.from({length:9},(_,i)=>note('n'+i))]);
      return [before,after,mixed,order,snaps.map(s=>s.match(/(\\d+)건$/)[1]),state.claudeDone];`),
    [0,0,10,['n0','n1','n2','n3','n4','n5','n6','n7','n8','p1'],['9','1'],['n0','n1','n2','n3','n4','n5','n6','n7','n8','p1']]);
    assert.deepEqual(toasts,['📲 카톡에서 승인한 요청 10건을 현장웹에 넣었어요']);
  });
  await test(['picker-prompts'],'직접 여는 ZIP·명함 사진·드라이브 선택기는 자동 권한에서 제외',async()=>{
    const run=fixture(section('const HJ_FOLDER_GESTURE_EXCLUDE=', 'async function tryRestoreDir'));
    const selectors=await run("return HJ_FOLDER_GESTURE_EXCLUDE.split(',');");
    for(const id of ['#btnZipPhotos','#bizAddPic','#btnGdPick2'])assert(selectors.includes(id),id);
  });
  await test(['manual-denial-stops-listening'],'수동 다시 열기 권한을 거절한 뒤 일반 손짓은 읽기 권한을 한 번 요청',async()=>{
    const controls={'.rb-name':{},'#rbOpen':{},'#rbDismiss':{}},events=new Map(),modes=[];
    const bar={style:{},querySelector:id=>controls[id]};
    const handle={name:'합성 만물',queryPermission:async()=> 'prompt',requestPermission:async({mode})=>{modes.push(mode);return 'denied';}};
    const run=fixture(section('const HJ_FOLDER_GESTURE_EXCLUDE=', 'try{hjBrandApplyUI();}'),{
      FS_OK:true,state:{},__hjPhotoDismissed:false,HJ_PHOTO_FILE_LIMIT_MS:10000,
      $:()=>bar,idbGet:async()=>handle,hjPhotoBefore:p=>p,hjDemoFolderBlocked:()=>false,
      directOrganizedRoot:()=>false,hjAutoFolderAllowed:()=>true,navigator:{userActivation:{isActive:true}},
      document:{addEventListener:(type,fn)=>events.set(type,fn),removeEventListener:type=>events.delete(type)},
      toast:()=>{},controls
    });
    await run('await tryRestoreDir();await controls["#rbOpen"].onclick();return true;');
    await events.get('pointerup')?.({isTrusted:true,target:{closest:()=>null}});
    assert.deepEqual(modes,['readwrite','read']);
    assert.equal(events.size,0);
  });
  assert(passed,'mutation must select a scenario');
  console.log('autoscan-v638 unit: '+passed+' PASS');
})().catch(e=>{console.error('FAIL autoscan-v638 unit',e.stack||e);process.exitCode=1;});
