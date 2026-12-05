/* 실제 앱·IndexedDB·Web Locks에 합성 파일 핸들과 중계 응답을 연결한다. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
let chromium;
try { ({chromium}=require('/opt/node22/lib/node_modules/playwright')); } catch (_) { ({chromium}=require('playwright')); }

const APP=process.env.HJ_TEST_APP||'http://127.0.0.1:8299/index.html';
const SITE='가상송림아파트', UNIT='303동 1903호', RAW='현장사진/', MIN=60_000;
const MUT={
  'before-local':['const restored=await Promise.resolve(window.__hjRestoreDone).catch(()=>null);','const restored={ok:true};'],
  'before-relay':['Promise.all([window.__hjRelayConfigDone,window.__hjRelayBootDone])','Promise.all([window.__hjRelayConfigDone])'],
  'auto-full-scan':['__hjPhotoDir=handle;','setMountedDirectory(handle);return scanDir();'],
  'no-granted-read':["if(perm==='granted')await beginReading();","if(perm==='granted')return;"],
  'organized-root-auto':['&&!directOrganizedRoot(handle)&&hjAutoFolderAllowed()','&&hjAutoFolderAllowed()'],
  'failed-restore-auto':['tryRestoreDir(!!(restored&&restored.ok))','tryRestoreDir(true)'],
  'failed-restore-no-bar':['    if(!auto||!allowed())return;','    if(!auto){bar.style.display="none";return;}if(!allowed())return;'],
  'no-boot-cap':['await hjPhotoBefore(tryRestoreDir(!!(restored&&restored.ok)),HJ_PHOTO_SCAN_LIMIT_MS)','await tryRestoreDir(!!(restored&&restored.ok))'],
  'manual-gated':['if(hjDemoFolderBlocked()||state.dirHandle)return;','if(hjDemoFolderBlocked()||!allowed())return;'],
  'no-gesture':["    else listen();",""],
  'repeated-prompt':['asking=true;stopAsking();','asking=true;'],
  'dismiss-keeps-reading':["__hjPhotoDismissed=true;__hjPhotoDir=null;__hjPhotoFirst=false;stopAsking();bar.style.display='none';","stopAsking();bar.style.display='none';"],
  'mount-prompts':["  '#btnMount','#rbOpen','#rbDismiss'","  '#rbOpen','#rbDismiss'"],
  'no-permission':["await hjPhotoBefore(dir.queryPermission({mode:'read'}),HJ_PHOTO_FILE_LIMIT_MS)!=='granted'||!current()","!current()"],
  'no-app-safety':['FS_OK&&!state._demo&&!hjStaffOn()&&!__tabStale&&!__appVersionUpdating&&!window.__hjScanBusy&&!window.__hjPzBusy','FS_OK'],
  'no-path-filter':['!knownPaths.has(key)&&!isAppOwnFile(name,prefix)','!isAppOwnFile(name,prefix)'],
  'empty-is-photo':['file.size&&isMediaExt(bestExt(file.name,file.type))','isMediaExt(bestExt(file.name,file.type))'],
  'no-photo-save':['if(changed){markDirty();scheduleRender();}','if(changed){scheduleRender();}'],
  'unchanged-saves':['if(changed){markDirty();scheduleRender();}','{markDirty();scheduleRender();}'],
  'no-scan-save':['&&!previousPaths.has(fileEditKey(f.prefix,f.name))))markDirty();','&&!previousPaths.has(fileEditKey(f.prefix,f.name))));'],
  'tomb-path-only':['if(paths.has(key)||tombs.has(id))continue;','if(paths.has(key))continue;'],
  'same-name-duplicates':['if(same.length){\n      const old=moveOf(f,same);','if(false){\n      const old=moveOf(f,same);'],
  'virtual-move':["||(old._virtual&&!old.handle&&old._driveId)",""],
  'mtime-ignored':['return old.sourceModifiedAt&&old.sourceModifiedAt===fresh.sourceModifiedAt?old:null;','return old;'],
  'unread-move':['!parents.has(prefix.toLowerCase())||disk.has(fileEditKey(prefix,old.name))','disk.has(fileEditKey(prefix,old.name))'],
  'copy-moves':['diskNames.get(fresh.name.toLowerCase())!==1','false'],
  'queue-key-lost':["||holds.refs.has('k:'+fileKey(old))",""],
  'stale-thumb':['revokeThumbUrl(old);\n  for(const key', 'fresh.thumb=old.thumb;\n  for(const key'],
  'late-meta-unsaved':['markDirty();\n        }),until);','\n        }),until);'],
  'relay-active-ignored':['&&!__hjPhotoRelayLoading&&!__relayFilesInflight',''],
  'relay-epoch-ignored':['&&epoch===__hjPhotoRelayEpoch',''],
  'folder-switch-ignored':['hjPhotoScanDir()===dir&&hjAutoFolderAllowed()','hjAutoFolderAllowed()'],
  'version-ignores-read':['||__hjPhotoScanBusy||window.__hjPzBusy||__relayFlushing','||window.__hjPzBusy||__relayFlushing'],
  'zip-recheck-skipped':['let why=blocked();if(why)return {ok:false,why};','let why;'],
  'no-cross-tab-clock':['at=Math.max(at,Number(localStorage.getItem(HJ_PHOTO_SCAN_AT_KEY))||0);',''],
  'too-frequent':['const HJ_PHOTO_SCAN_MS=5*60*1000,','const HJ_PHOTO_SCAN_MS=60*1000,'],
  'no-tick-read':['const readPhotos=hjScanNewPhotos();','const readPhotos=null;'],
  'no-file-timeout':['const result=await hjPhotoBefore(fn(),remaining);','const result=await fn();'],
  'no-round-timeout':['const deadline=performance.now()+HJ_PHOTO_SCAN_LIMIT_MS;','const deadline=Infinity;'],
  'photos-block-others':['await apply(cand.filter(q=>!HJ_KAKAO_PHOTO_TOOLS.has(q.tool)),false);',''],
  'no-request-read':['checked=(await hjPhotoBefore(hjScanNewPhotos(true),HJ_PHOTO_FILE_LIMIT_MS))!==null;','checked=false;'],
  'timeout-finishes-request':['photos.filter(q=>checked||!hjKakaoPhotosMissing(q))','photos'],
  'no-execution-recheck':['if(photo&&(hjKakaoPhotoBusyWhy()||window.__hjScanBusyAt!==scanAt||lostPhoto(q)))continue;',''],
  'lost-response':['if(__hjKakaoApplying){__hjKakaoPending=r;return 0;}','if(__hjKakaoApplying)return 0;'],
  'zero-missing-reason':["why:busy||'사진 '+hjKakaoPhotosMissing(q)","why:'사진 '+hjKakaoPhotosMissing(q)"],
  'hidden-saves-partial':["  if(!state._demo&&!__tabStale&&!window.__hjScanBusy)guardedPersistCurrentState(null,()=>!window.__hjScanBusy).catch(()=>{});","  if(!state._demo&&!__tabStale)guardedPersistCurrentState().catch(()=>{});"],
  'queue-sends-partial':["if(typeof window!=='undefined'&&window.__hjScanBusy)break;",""]
};
let html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').replace(/\r\n/g,'\n');
const mutation=process.env.HJ_V638_MUTATION;
function substitute(from,to){
  assert.equal(html.split(from).length,2,'anchor '+from);
  html=html.replace(from,()=>to);
}
if(mutation){assert(MUT[mutation],mutation);substitute(...MUT[mutation]);}
substitute('async function resolvePaidCommitState(){', `
async function resolvePaidCommitState(){
  await __fx.localReady;
  if(__fx.failRestore)throw new Error('fixture restore failure');
  if(!await idbGet('appState'))await idbSet('appState',{...serializeData(),projects:[__fx.project],files:__fx.saved});
`);
substitute('function relayBootComplete() {', "function relayBootComplete() {\n  if(__fx.holdRelay){__fx.relayReady.then(relayBootComplete);return;}");
substitute('function idbGet(key){return new Promise', "function idbGet(key){if(key==='lastDir'&&__fx.remembered)return Promise.resolve(__fx.root);return new Promise");
substitute('try{window.__hjFolderBootDone=(async()=>{',`
if(__fx.readyBeforeLocal){
  window.__hjRelayConfigDone=Promise.resolve({ready:false});
  window.__hjRelayBootDone=Promise.resolve();
}
try{window.__hjFolderBootDone=(async()=>{`);
substitute("async function rememberDir(handle){try{await idbSet('lastDir',handle);}catch(e){}}", `
async function rememberDir(){}
const __fxFullScan=scanDir;
scanDir=async()=>{__fx.scans++;return __fxFullScan();};
const __fxMarkDirty=markDirty;
markDirty=()=>{
  const stack=new Error().stack;
  if(stack.includes('hjScanNewPhotoPaths'))__fx.photoSaves++;
  if(stack.includes('hjScanDirRun'))__fx.fullSaves++;
  return __fxMarkDirty();
};
aiAutoOrgOffer=()=>{};quoteAutoAssignOffer=()=>{};hjEstimateAutoRead=()=>{};
`);

let browser,passed=0;
const browserErrors=[],failed=[];
async function open(options={}){
  const context=await browser.newContext({viewport:{width:1280,height:900},serviceWorkers:'block'});
  await context.route('**/*',route=>{
    if(route.request().url()===APP)return route.fulfill({contentType:'text/html; charset=utf-8',body:html});
    return route.fulfill({status:200,body:''});
  });
  await context.addInitScript(({site,unit,options})=>{
    if(options.phone)delete window.showDirectoryPicker;
    else window.showDirectoryPicker=async()=>{__fx.pickers++;throw new DOMException('fixture cancelled','AbortError');};
    localStorage.setItem('hj_onboard_done','1');
    localStorage.setItem('hj_ver_checked_at',String(Date.now()));
    const fx=window.__fx={...options,perm:options.perm||'granted',answer:'denied',pickers:0,
      project:{name:site,stage:0,phases:[],aptUnits:[{id:'unit_test',type:'unit',dong:'303',ho:'1903',name:'',note:''}]},
      reads:[],queries:[],prompts:[],scans:0,folderJsonReads:0,photoSaves:0,fullSaves:0};
    if(options.fastFile||options.fastBoot){
      const st=window.setTimeout;
      window.setTimeout=(fn,ms,...args)=>st(fn,options.fastFile&&ms>=9900&&ms<=10000?120:options.fastBoot&&ms===60000?150:ms,...args);
    }
    fx.localReady=new Promise(resolve=>{fx.releaseLocal=resolve;});
    fx.relayReady=new Promise(resolve=>{fx.releaseRelay=()=>{fx.holdRelay=false;resolve();};});
    if(!options.holdRelay)fx.releaseLocal();
    fx.gate=()=>{
      let enter,release;
      const entered=new Promise(r=>{enter=r;}),wait=new Promise(r=>{release=r;});
      return {enter,release,entered,wait};
    };
    fx.dir=(name,list=[])=>({name,kind:'directory',list,
      async *entries(){if(this.gate){this.gate.enter();await this.gate.wait;}if(this.fail)throw new Error('unreadable');for(const entry of this.list)yield [entry.name,entry];},
      async getDirectoryHandle(name){const d=this.list.find(x=>x.name===name&&x.kind==='directory');if(d)return d;throw new DOMException('missing','NotFoundError');},
      async getFileHandle(name){if(name==='_현장.json')fx.folderJsonReads++;if(fx.badJson)return {getFile:async()=>new File(['{invalid'],name)};throw new DOMException('missing','NotFoundError');},
      async queryPermission({mode}){fx.queries.push(mode);return fx.perm;},
      async requestPermission({mode}){
        fx.prompts.push([mode,navigator.userActivation.isActive]);
        if(fx.answer==='throw')throw new DOMException('cancelled','AbortError');
        if(fx.answer==='granted')fx.perm='granted';
        return fx.answer;
      }});
    fx.file=(name,size=4,modified=1700000000000)=>({name,kind:'file',size,modified,async getFile(){
      fx.reads.push(name);if(this.gate){this.gate.enter();await this.gate.wait;}if(this.fail)throw new Error('file unavailable');
      return new File([new Uint8Array(this.size)],name,{type:/\.heic$/i.test(name)?'image/heic':'image/jpeg',lastModified:this.modified});
    }});
    fx.saved=options.saved?[{key:'현장사진/확인필요/preserved.jpg|4',name:'preserved.jpg',prefix:'현장사진/확인필요/',kind:'photo',size:4,project:site,worklabel:'기존 작업'}]:[];
    fx.unit=fx.dir(unit,options.fresh?[fx.file('fresh.jpg')]:[]);
    fx.unknown=fx.dir('확인필요');
    fx.raw=fx.dir('현장사진',[fx.dir(site,[fx.unit]),fx.unknown,fx.dir('_사진보관_fixture',[fx.file('skip.jpg')])]);
    fx.root=fx.dir(options.organized?'_정리완료':'합성 만물',[fx.raw,fx.dir('견적서',[fx.file('outside.jpg')])]);
    if(options.fastBoot)fx.raw.gate=fx.gate();
    fx.q=(id,tool,args,days=0)=>({id:'kb-v638-'+id,tool,args,approved:{via:'kakao',at:new Date(Date.now()-days*86400000).toISOString()}});
  },{site:SITE,unit:UNIT,options});
  async function addPage(){
    const page=await context.newPage();
    page.on('pageerror',e=>browserErrors.push(e.message));
    await page.goto(APP,{waitUntil:'domcontentloaded'});
    if(!options.holdRelay)await page.evaluate(()=>window.__hjFolderBootDone);
    await page.evaluate(()=>{
      const input=document.createElement('input');input.id='fixture-input';
      input.style.cssText='position:fixed;z-index:99999;bottom:2px;right:2px;width:120px';
      document.body.appendChild(input);
    });
    return page;
  }
  return {context,page:await addPage(),addPage};
}
const inspect=page=>page.evaluate(()=>({scans:__fx.scans,json:__fx.folderJsonReads,prompts:__fx.prompts,
  bar:document.querySelector('#restoreBar').style.display,folder:!!state.dirHandle,readOnly:!!__hjPhotoDir,
  photos:serializeData().files.filter(f=>f.kind==='photo').map(f=>[f.name,f.prefix,f.project,f.aptUnit?.unitId||null])}));
const stored=(page,name,after='',when='')=>page.evaluate(async({name,after,when})=>{
  const until=performance.now()+4500;
  do{
    const data=await idbGet('appState'),file=data?.files.find(f=>f.name===name);
    if(file&&data.savedAt>after&&(!when||file.when?.startsWith(when)))return data;
    await new Promise(r=>setTimeout(r,40));
  }while(performance.now()<until);
  throw new Error('IndexedDB에 기대한 사진이 저장되지 않음: '+name);
},{name,after,when});
async function test(names,title,options,fn){
  if(mutation&&!names.includes(mutation))return;
  if(process.env.HJ_V638_CASE&&!title.includes(process.env.HJ_V638_CASE))return;
  const fixture=await open(options);
  try{await fn(fixture);passed++;console.log('PASS autoscan-v638 '+title);}
  catch(e){failed.push(title);console.error('FAIL autoscan-v638 '+title+'\n'+e.stack);}
  finally{await fixture.context.close();}
}

(async()=>{
  browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_EXECUTABLE||process.env.PLAYWRIGHT_EXECUTABLE_PATH||(process.platform==='win32'?undefined:'/opt/pw-browsers/chromium')});
  await test(['before-local'],'중계가 먼저 끝나도 기기 저장본을 기다림',{remembered:true,holdRelay:true,readyBeforeLocal:true,fresh:true},async({page})=>{
    await page.waitForTimeout(150);
    assert.deepEqual(await page.evaluate(()=>__fx.queries),[]);
    await page.evaluate(async()=>{__fx.releaseLocal();await __hjFolderBootDone;});
    await stored(page,'fresh.jpg');
  });
  await test(['before-relay','auto-full-scan','no-granted-read','no-photo-save'],'부팅·읽기 전용·기기 저장·전송 대기열',{remembered:true,holdRelay:true,saved:true,fresh:true,badJson:true},async({page})=>{
    assert.deepEqual(await page.evaluate(()=>__fx.queries),[]);
    await page.evaluate(async()=>{__fx.releaseLocal();await __hjRestoreDone;await __hjRelayConfigDone;});
    await page.waitForTimeout(120);
    assert.deepEqual(await page.evaluate(()=>__fx.queries),[]);
    await page.evaluate(async()=>{__fx.releaseRelay();await __hjFolderBootDone;});
    assert.deepEqual(await inspect(page),{scans:0,json:0,prompts:[],bar:'flex',folder:false,readOnly:true,photos:[
      ['preserved.jpg',RAW+'확인필요/',SITE,null],['fresh.jpg',RAW+SITE+'/'+UNIT+'/',null,null]
    ]});
    assert.equal(await page.evaluate(()=>__fx.photoSaves),1);
    await stored(page,'fresh.jpg');
    const queued=await page.evaluate(async()=>{
      relayReady=()=>true;let files;
      await relayQueuePush('save',null);
      relayCall=async(action,args)=>{files=args.data.files;return {ok:true,revision:7};};
      relayDailyBackup=()=>{};officeIntakeFlush=async()=>{};
      await cloudFlushQueue(true);
      return [files,(await idbGet('appState')).files,await relayQueueReadStrict()];
    });
    assert.deepEqual(queued[0],queued[1]);assert.deepEqual(queued[2],[]);
  });
  for(const answer of ['denied','throw','granted']){
    await test(['no-gesture','repeated-prompt','mount-prompts'],'첫 손짓에서 선택창 제외 · '+answer,{remembered:true,perm:'prompt',fresh:true},async({page})=>{
      await page.evaluate(answer=>{__fx.answer=answer;},answer);
      await page.locator('#btnMount').click();
      assert.deepEqual(await page.evaluate(()=>[__fx.pickers,__fx.prompts]),[1,[]]);
      await page.locator('#fixture-input').click();await page.keyboard.type('ab');
      await page.waitForFunction(()=>__fx.prompts.length>0);
      const state=await inspect(page);
      assert.deepEqual(state.prompts,[['read',true]]);assert.equal(state.readOnly,answer==='granted');
      assert.equal(state.scans,0);assert.equal(state.bar,'flex');
      if(answer==='granted')await stored(page,'fresh.jpg');
    });
  }
  await test(['dismiss-keeps-reading'],'✕ 이후 권한 응답·주기 읽기 무효',{remembered:true,perm:'prompt'},async({page})=>{
    await page.evaluate(()=>{
      __fx.permission=__fx.gate();
      __fx.root.requestPermission=async()=>{__fx.permission.enter();await __fx.permission.wait;return 'granted';};
    });
    await page.locator('#fixture-input').click();await page.evaluate(()=>__fx.permission.entered);
    await page.locator('#rbDismiss').click();
    assert.deepEqual(await page.evaluate(async()=>{__fx.permission.release();await Promise.resolve();__fx.unit.list.push(__fx.file('late.jpg'));return [await hjScanNewPhotos(true),__fx.reads,__hjPhotoDir];}),[null,[],null]);
  });
  await test(['failed-restore-auto','failed-restore-no-bar'],'기기 복원 실패는 안내 줄만',{remembered:true,failRestore:true,fresh:true},async({page})=>{
    const s=await inspect(page);
    assert.deepEqual([s.bar,s.folder,s.readOnly,s.scans,s.photos],['flex',false,false,0,[]]);
  });
  await test(['organized-root-auto'],'직접 고른 정리완료 폴더는 수동 다시 열기에서 연결',{remembered:true,organized:true,fresh:true},async({page})=>{
    const s=await inspect(page);
    assert.deepEqual([s.bar,s.folder,s.readOnly,s.scans,s.photos],['flex',false,false,0,[]]);
    await page.evaluate(()=>{__fx.answer='granted';});
    await page.locator('#rbOpen').click();
    await page.waitForFunction(()=>directOrganizedRoot()&&__fx.scans===1&&!window.__hjScanBusy);
  });
  await test(['no-boot-cap'],'첫 사진 읽기 상한 뒤 요청함·1분 깨우기',{remembered:true,fastBoot:true,holdRelay:true},async({page})=>{
    const r=await page.evaluate(async()=>{
      // 부팅 시 설정 판정만 모의하고 실제 꼬리의 await·타이머를 검사한다.
      window.__hjRelayConfigDone=Promise.resolve({ready:true});relayReady=()=>true;
      __fx.releaseLocal();await __hjRestoreDone;
      __fx.releaseRelay();
      const result=await Promise.race([__hjFolderBootDone.then(()=>['done',__hjCinboxArmed]),new Promise(r=>setTimeout(()=>r(['stuck']),800))]);
      __fx.raw.gate.release();return result;
    });
    assert.deepEqual(r,['done',true]);
  });
  await test(['manual-gated','no-scan-save'],'[다시 열기]의 직원·ZIP 동작과 실제 저장',{remembered:true,perm:'prompt',fresh:true},async({page})=>{
    await page.evaluate(()=>{__fx.answer='granted';window.__hjPzBusy=true;localStorage.setItem(HJ_STAFF_KEY,'staff');});
    await page.locator('#rbOpen').click();
    await page.waitForFunction(()=>state.dirHandle&&__fx.scans===1);
    assert.deepEqual(await page.evaluate(()=>[__fx.reads,__fx.prompts]),[[],[['readwrite',true]]]);
    await page.evaluate(async()=>{window.__hjPzBusy=false;await scanDir();});
    assert.equal(await page.evaluate(()=>__fx.fullSaves),1);
    await stored(page,'fresh.jpg');
    assert.equal((await inspect(page)).scans,2);
  });
  await test(['no-path-filter','empty-is-photo','no-permission','no-app-safety','no-photo-save','unchanged-saves'],'증분 저장의 범위·권한·무변경·재시도',{},async({page})=>{
    const r=await page.evaluate(async()=>{
      state.dirHandle=__fx.root;
      const empty=__fx.file('empty.jpg',0),error=__fx.file('error.jpg');error.fail=true;
      __fx.unknown.list.push(empty,error,__fx.file('new.jpg'));
      __fx.perm='prompt';await hjScanNewPhotos(true);
      __fx.perm='granted';state._demo=true;await hjScanNewPhotos(true);state._demo=false;
      const skipped=__fx.reads.slice();await hjScanNewPhotos(true);
      await Promise.resolve();
      empty.size=4;error.fail=false;
      const fixed=await hjScanNewPhotos(true),last=__fx.reads.length;
      const unchanged=await hjScanNewPhotos(true);
      return [skipped,fixed,unchanged,__fx.reads.slice(last),serializeData().files.map(f=>f.name),__fx.photoSaves];
    });
    assert.deepEqual(r,[[],2,0,[],['new.jpg','empty.jpg','error.jpg'],2]);
    await stored(page,'error.jpg');
    const stamp=await page.evaluate(async()=>{const a=(await idbGet('appState')).savedAt;await hjScanNewPhotos(true);return a;});
    await page.waitForTimeout(820);
    assert.equal(await page.evaluate(async()=> (await idbGet('appState')).savedAt),stamp);
  });
  await test(['no-scan-save','no-photo-save'],'같은 파일의 증분·수동 저장 행 일치',{fresh:true},async({page})=>{
    await page.evaluate(()=>{state.dirHandle=__fx.root;return hjScanNewPhotos(true);});
    const incremental=await stored(page,'fresh.jpg');
    await page.evaluate(async()=>{state.files.length=0;await scanDir();});
    assert.deepEqual(await page.evaluate(()=>[__fx.photoSaves,__fx.fullSaves]),[1,1]);
    const manual=await stored(page,'fresh.jpg',incremental.savedAt);
    assert.deepEqual(incremental.files.find(f=>f.name==='fresh.jpg'),manual.files.find(f=>f.name==='fresh.jpg'));
  });
  await test(['same-name-duplicates','virtual-move','mtime-ignored','unread-move','copy-moves','queue-key-lost','stale-thumb','tomb-path-only'],'사진 신원과 이동·썸네일·옛 대기열 참조',{},async({page})=>{
    const r=await page.evaluate(async()=>{
      state.dirHandle=__fx.root;
      const prefix='현장사진/확인필요/',time=new Date(1700000000000).toISOString();
      const row=(name,extra={})=>({name,id:name,kind:'photo',prefix,size:4,ext:'jpg',handle:__fx.file(name),sourceModifiedAt:time,project:__fx.project.name,thumb:'old-thumb',...extra});
      const archive=row('archive.jpg',{...hjPzGoogleBacked(row('archive.jpg',{_driveId:'drive-archive'}))});
      const queue=row('queued.jpg'),moved=row('moved.jpg'),changed=row('mtime.jpg'),copy=row('copy.jpg');
      const unread=row('blocked.jpg',{prefix:'현장사진/unread/'});
      const doubled=row('double.jpg');
      const server=row('server.jpg',{handle:null,_virtual:true,_driveId:'drive-server'});
      const exact=row('exact.jpg',{handle:null,_virtual:true,_driveId:'drive-exact'});
      const organized=row('organized.jpg',{prefix:'_정리완료/'});
      state.files.push(archive,queue,moved,changed,copy,unread,server,exact,organized,doubled);
      state.photoTombs=hjTombUpdate([],[row('TOMB.jpg')],[],[],Date.now());
      __fx.unknown.list.push(__fx.file(copy.name),__fx.file(exact.name));
      const other=__fx.dir('다른곳',[__fx.file(doubled.name)]);__fx.raw.list.push(other);
      const movedHandle=__fx.file('MOVED.jpg');
      __fx.unit.list.push(movedHandle,__fx.file('mtime.jpg',4,1700000000400),...['ARCHIVE.jpg','queued.jpg','copy.jpg','blocked.jpg','server.jpg','organized.jpg','tomb.jpg','double.jpg'].map(n=>__fx.file(n)));
      await relayQueuePush('upload',{name:queue.name},{ref:'k:'+fileKey(queue)});
      await hjScanNewPhotos(true);
      const before=[...state.files.map(f=>[f.name,f.prefix]),moved.thumb,moved.handle===movedHandle];
      await relayQueueSet([]);
      await hjScanNewPhotos(true);
      return [before,queue.prefix,archive._driveId,server.handle,exact.handle];
    });
    const p=RAW+'확인필요/',to=RAW+SITE+'/'+UNIT+'/';
    assert.deepEqual(r,[[['archive.jpg',p],['queued.jpg',p],['MOVED.jpg',to],['mtime.jpg',p],['copy.jpg',p],['blocked.jpg',RAW+'unread/'],['server.jpg',p],['exact.jpg',p],['organized.jpg','_정리완료/'],['double.jpg',p],null,true],to,'drive-archive',null,null]);
    await stored(page,'MOVED.jpg');
  });
  await test(['late-meta-unsaved'],'HEIC 촬영일이 늦어도 IndexedDB를 다시 저장',{},async({page})=>{
    await page.evaluate(async()=>{
      state.dirHandle=__fx.root;__fx.unit.list.push(__fx.file('later.heic'));__fx.meta=__fx.gate();
      readHeicMeta=async()=>{await __fx.meta.wait;return {when:new Date('2023-01-01T00:00:00Z')};};
      const readRecord=hjReadFileRecord;
      hjReadFileRecord=(file,handle,prefix,notify)=>readRecord(file,handle,prefix,rec=>{
        const before=__hjLocalSaveSeq;
        notify(rec);
        __fx.metadataSave=__hjLocalSaveSeq-before;
      });
      await hjScanNewPhotos(true);
    });
    await stored(page,'later.heic');
    const first=await page.evaluate(()=>idbGet('appState'));
    await page.evaluate(()=>__fx.meta.release());
    await page.waitForFunction(()=>__fx.metadataSave!==undefined);
    assert.equal(await page.evaluate(()=>__fx.metadataSave),1);
    await stored(page,'later.heic',first.savedAt,'2023-01-01');
    assert.notEqual(first.files[0].when,'2023-01-01T00:00:00.000Z');
  });
  for(const race of ['load','drive','folder','version']){
    await test(['relay-active-ignored','relay-epoch-ignored','folder-switch-ignored','version-ignores-read'],'읽기 중 '+race+' 진입 시 후보 폐기',{},async({page})=>{
      const r=await page.evaluate(async mode=>{
        state.dirHandle=__fx.root;
        const file=__fx.file('raced.jpg');file.gate=__fx.gate();__fx.unknown.list.push(file);
        const run=hjScanNewPhotos(true);await file.gate.entered;
        const busy=hjVerAutoBlocked();
        if(mode==='load'){
          cloudApiLoad=async()=>({ok:true,exists:true,revision:2,data:{...serializeData(),notes:[{id:'remote',text:'server'}]}});
          cloudApiListFiles=async()=>({ok:true,files:[]});relayGuardSnapshot=async()=>true;
          await relayLoadApply(true);
        }else if(mode==='drive'){
          cloudApiListFiles=async()=>({ok:true,files:[{name:'raced.jpg',id:'server',size:3,mimeType:'image/jpeg'}]});
          await relayLoadDriveFiles(true);
        }else if(mode==='folder'){setMountedDirectory(__fx.dir('다른 폴더'));}
        else __appVersionUpdating=true;
        file.gate.release();
        return [await run,busy,state.files.map(f=>[f.name,f.size]),state.notes.map(n=>n.id)];
      },race);
      assert.deepEqual(r,[null,'작업 중',race==='drive'?[['raced.jpg',3]]:[],race==='load'?['remote']:[]]);
    });
  }
  await test(['relay-active-ignored'],'서버 응답을 기다리는 동안 사진 읽기 보류',{},async({page})=>{
    const r=await page.evaluate(async()=>{
      state.dirHandle=__fx.root;__fx.unit.list.push(__fx.file('wait.jpg'));
      const gate=__fx.gate();cloudApiLoad=async()=>{gate.enter();await gate.wait;return {ok:true,exists:false};};
      const load=relayLoadApply(true);await gate.entered;
      const result=[await hjScanNewPhotos(true),__fx.reads.slice()];gate.release();await load;return result;
    });
    assert.deepEqual(r,[null,[]]);
  });
  await test(['zip-recheck-skipped'],'ZIP 권한 확인 사이 스캔·판 바꾸기가 시작되면 대기',{},async({page})=>{
    assert.deepEqual(await page.evaluate(async()=>{
      state.dirHandle=__fx.root;relayReady=()=>true;hjPhotoZipPlan=()=>({n:1});
      const gate=__fx.gate();__fx.root.queryPermission=async()=>{gate.enter();await gate.wait;return 'prompt';};
      hjPzRunLocked=async()=>({ok:true});
      const run=hjPhotoZipRun();await gate.entered;
      window.__hjScanBusy=true;__appVersionUpdating=true;__fx.perm='prompt';
      gate.release();return [await run,__fx.prompts];
    }),[{ok:false,why:'scan'},[]]);
  });
  await test(['no-cross-tab-clock','too-frequent','no-tick-read'],'같은 브라우저 문맥의 두 탭에서 5분 공용 시각',{},async({page,addPage})=>{
    const now=Date.now();
    await page.evaluate(async now=>{
      Date.now=()=>now;state.dirHandle=__fx.root;await hjKakaoAutoTick();
      await guardedPersistCurrentState();
      // 첫 탭을 읽기 전용으로 둔다. 숨김 저장 경합은 별도 검사에서 확인한다.
      __tabStale=true;
    },now);
    const other=await addPage();
    const timing=await other.evaluate(async({now,min})=>{
      state.dirHandle=__fx.root;
      Date.now=()=>now+2*min;await hjKakaoAutoTick();
      const early=Number(localStorage.getItem(HJ_PHOTO_SCAN_AT_KEY));
      Date.now=()=>now+5*min;__fx.unit.list.push(__fx.file('second-tab.jpg'));await hjKakaoAutoTick();
      return [early,Number(localStorage.getItem(HJ_PHOTO_SCAN_AT_KEY)),__fx.reads,serializeData().files.map(f=>f.name)];
    },{now,min:MIN});
    assert.deepEqual(timing,[now,now+5*MIN,['second-tab.jpg'],['second-tab.jpg']]);
    await stored(other,'second-tab.jpg');
  });
  await test(['no-file-timeout'],'멈춘 파일을 건너뛰고 다음 파일 저장',{fastFile:true},async({page})=>{
    const r=await page.evaluate(async()=>{
      state.dirHandle=__fx.root;
      const slow=__fx.file('a-slow.jpg');slow.gate=__fx.gate();__fx.unit.list.push(slow,__fx.file('b-next.jpg'));
      const run=hjScanNewPhotos(true);
      const result=await Promise.race([run.then(v=>[v,state.files.map(f=>f.name)]),new Promise(r=>setTimeout(()=>r('stuck'),800))]);
      slow.gate.release();return result;
    });
    assert.deepEqual(r,[null,['b-next.jpg']]);await stored(page,'b-next.jpg');
  });
  await test(['no-round-timeout'],'한 차례 한도 뒤 남은 파일 이어서 읽기',{},async({page})=>{
    const r=await page.evaluate(async()=>{
      state.dirHandle=__fx.root;
      const clock=performance.now.bind(performance);
      let offset=0;Object.defineProperty(performance,'now',{value:()=>clock()+offset});
      const last=__fx.file('b-next.jpg'),get=last.getFile.bind(last);
      last.getFile=async()=>{offset=61000;return get();};
      __fx.unit.list.push(__fx.file('a-first.jpg'),last,__fx.file('c-rest.jpg'));
      const first=await hjScanNewPhotos(true),after=state.files.map(f=>f.name);
      offset=0;last.getFile=get;
      const second=await hjScanNewPhotos(true);
      return [first,after,second,state.files.map(f=>f.name)];
    });
    assert.deepEqual(r,[null,['a-first.jpg'],2,['a-first.jpg','c-rest.jpg','b-next.jpg']]);
    await stored(page,'b-next.jpg');
  });
  await test(['photos-block-others','no-request-read','lost-response'],'멈춘 사진과 무관한 요청·새 응답·이틀 지난 사진 재대기',{fastFile:true},async({page})=>{
    const r=await page.evaluate(async()=>{
      state.dirHandle=__fx.root;
      const file=__fx.file('slow.jpg');file.gate=__fx.gate();__fx.unit.list.push(file);
      const photo=__fx.q('photo','assign_photo_files',{project:__fx.project.name,files:[file.name]},3);
      const note=__fx.q('first','add_note',{text:'첫 메모'}),next=__fx.q('next','add_note',{text:'최신 메모'});
      const q=requests=>hjKakaoAutoApply({ok:true,requests});
      const old=q([photo,note]);
      const reading=await Promise.race([file.gate.entered.then(()=>true),new Promise(r=>setTimeout(()=>r(false),700))]);
      const doneBefore=state.claudeDone.slice();
      await q([photo,next]);await old;
      const doneAfter=state.claudeDone.slice();
      file.gate.release();
      await __hjPhotoScanRun;
      await q([photo]);
      return [reading,doneBefore,doneAfter,state.claudeDone,state.notes.map(n=>n.text)];
    });
    assert.deepEqual(r,[true,['kb-v638-first'],['kb-v638-first','kb-v638-next'],['kb-v638-first','kb-v638-next','kb-v638-photo'],['첫 메모','최신 메모']]);
    await stored(page,'slow.jpg');
  });
  await test(['timeout-finishes-request'],'불완전한 사진 읽기는 이틀이 지났어도 승인 대기 유지',{},async({page})=>{
    assert.deepEqual(await page.evaluate(async()=>{
      state.dirHandle=__fx.root;
      const file=__fx.file('not-ready.jpg');file.fail=true;__fx.unit.list.push(file);
      const request=__fx.q('not-ready','assign_photo_files',{project:__fx.project.name,files:[file.name]},3);
      return [await hjKakaoAutoApply({ok:true,requests:[request]}),state.claudeDone];
    }),[0,[]]);
  });
  await test(['no-execution-recheck','zero-missing-reason'],'안전판 대기 중 스캔 시작·ZIP 별도 까닭',{},async({page})=>{
    const r=await page.evaluate(async()=>{
      state.files.push({name:'visible.jpg',kind:'photo',size:4});
      const q=__fx.q('visible','assign_photo_files',{project:__fx.project.name,files:['visible.jpg']},3);
      const gate=__fx.gate();hjSnapshot=async()=>{gate.enter();await gate.wait;return true;};
      const run=hjKakaoAutoApply({ok:true,requests:[q]});await gate.entered;
      window.__hjScanBusy=true;window.__hjScanBusyAt=Date.now();
      gate.release();const done=await run;
      window.__hjScanBusy=false;window.__hjPzBusy=true;state.files.push({name:'visible.jpg',kind:'photo',size:4});
      return [done,state.claudeDone,hjKakaoHeldWhy(q,Date.now(),{dev:'folder'}).why];
    });
    assert.deepEqual(r,[0,[],'사진을 ZIP으로 보관하는 중이에요']);
  });
  await test(['hidden-saves-partial','queue-sends-partial'],'전체 스캔 중 숨김·저장 대기열은 이전 목록 유지',{},async({page})=>{
    const r=await page.evaluate(async()=>{
      const p='현장사진/확인필요/';
      state.files=[{name:'one.jpg',kind:'photo',prefix:p,size:4},{name:'two.jpg',kind:'photo',prefix:p,size:4}];
      await guardedPersistCurrentState();
      state.dirHandle=__fx.root;
      const slow=__fx.file('two.jpg');slow.gate=__fx.gate();__fx.unknown.list.push(__fx.file('one.jpg'),slow);
      const run=scanDir();await slow.gate.entered;
      Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
      window.dispatchEvent(new Event('pagehide'));
      await withAppStateWriteLock(()=>{});
      const previous=(await idbGet('appState')).files.map(f=>f.name);
      relayReady=()=>true;const sent=[];
      relayCall=async(action,args)=>{sent.push(args.data.files.map(f=>f.name));return {ok:true};};relayDailyBackup=()=>{};officeIntakeFlush=async()=>{};
      await relayQueuePush('save',null);await cloudFlushQueue(true);
      const pending=(await relayQueueReadStrict()).length;
      state.notes.push({id:'explicit-v638',text:'스캔 중 직접 저장'});
      const explicit=await guardedPersistCurrentState();
      const note=(await idbGet('appState')).notes.some(n=>n.id==='explicit-v638');
      slow.gate.release();await run;
      return [previous,sent,pending,explicit,note];
    });
    assert.deepEqual(r,[['one.jpg','two.jpg'],[],1,true,true]);
  });
  assert(passed+failed.length>0,'mutation must select a scenario');assert.deepEqual(browserErrors,[]);
  console.log('autoscan-v638: '+passed+'/'+(passed+failed.length)+' PASS');
  if(failed.length)process.exitCode=1;
})().catch(e=>{console.error('FAIL autoscan-v638',e.stack||e);process.exitCode=1;})
  .finally(async()=>{if(browser)await browser.close();});
