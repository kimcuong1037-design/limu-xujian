(function(){
'use strict';
const M=window.LimuModel,{esc,icon,av}=window.LimuUI;
const main=document.querySelector('#main'),side=document.querySelector('#sidebar'),bar=document.querySelector('#topbar'),dialog=document.querySelector('#dialog'),body=document.querySelector('#modal-body'),scrim=document.querySelector('#scrim');
const pages={home:'产品首页',space:'空间日报',tour:'90秒交互演练',solo:'从频道建项走一遍',channel:'频道',personal:'我的工作台',items:'事项中心',brief:'事项动态'};
const entryPage=document.body.dataset.entry==='tour'?'tour':'home';
let channel='delivery',page=entryPage,filter='all',focusBack=null,toastTimer=null,homeView=null,workspaceVisit=false;
const NPC_KEY='xujian.workspace.npcAuto.v2';
let npcAuto=true;
try{const saved=localStorage.getItem(NPC_KEY);if(saved==='false')npcAuto=false;}catch(_){}
const npcTimers=[];
function setNpcAuto(next){
  npcAuto=!!next;
  try{localStorage.setItem(NPC_KEY,String(npcAuto));}catch(_){}
  if(!npcAuto){while(npcTimers.length)clearTimeout(npcTimers.pop());}
  refresh();
  toast(npcAuto?'演示模拟同事已开启：单人体验时将自动模拟其他同事配合回应':'演示模拟同事已关闭：可手动切换 6 位同事视角逐一操作');
}
const ch=(s,id=channel)=>s.channels.find(c=>c.id===id), personal=s=>s.identity===s.suggestion.owner, showCue=s=>personal(s)&&s.suggestion.status==='new';
const leads=s=>(s.discovery?.leads||[]).filter(l=>l.owner===s.identity&&l.status==='new');
const closed=i=>i.stage==='done'||i.stage==='cancelled';
const nextActor=i=>({draft:i.declined?i.follower:i.nominated,proposed:i.follower,active:i.owner,review:i.reviewer})[i.stage];
const taskActor=i=>i.blocker?.nextActor||nextActor(i);
function actionBadgeCount(s){
  const inbox=M.workspaceInbox?.()||{drafts:[],readyCount:0};
  const readyIds=new Set((inbox.drafts||[]).filter(d=>d.status==='ready').map(d=>d.itemId));
  const me=s.identity;
  const direct=s.items.filter(i=>!closed(i)&&!readyIds.has(i.id)&&(taskActor(i)===me||(i.stage==='active'&&!i.blocker&&i.scopeOpen&&(i.owner===me||(i.coOwners||[]).includes(me))))).length;
  return (inbox.readyCount||0)+(showCue(s)?1:0)+leads(s).length+direct;
}
const cueCount=s=>leads(s).length+(showCue(s)?1:0);
const watching=s=>s.discovery?.enabled?.[s.identity]?.[channel]!==false;
const channelEnglish={delivery:'DELIVERY & QA CHANNEL',engineering:'PROTOTYPE & ENGINEERING',finance:'REVENUE RECONCILIATION',hradmin:'HR & ADMIN OPERATIONS'};
function toast(msg){const t=document.querySelector('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('on'),2800)}
function openModal(title,html){body.onclick=null;body.oninput=null;body.onsubmit=null;if(!dialog.open){focusBack=document.activeElement;dialog.showModal();document.body.style.overflow='hidden'}document.querySelector('#dialog-title').textContent=title;body.innerHTML=html;dialog.scrollTop=0;requestAnimationFrame(()=>{const el=body.querySelector('[autofocus]');if(el)el.focus()});return body}
function closeModal(){if(dialog.open)dialog.close()}
dialog.addEventListener('close',()=>{if(dialog.open)return;if(location.hash.startsWith('#items/')){try{history.replaceState(null,'','#items')}catch(_){}}document.body.style.overflow='';if(focusBack?.isConnected)focusBack.focus({preventScroll:true});focusBack=null});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}});
document.querySelector('#modal-close').innerHTML=icon('close');document.querySelector('#modal-close').onclick=closeModal;
function setMenu(on){side.classList.toggle('shown',on);scrim.hidden=!on;bar.querySelector('.mobile-menu')?.setAttribute('aria-expanded',String(on))};scrim.onclick=()=>setMenu(false);
function hash(){return page==='channel'?'channel/'+channel:page}
function readHash(){const a=location.hash.slice(1).replace(/^\//,'').split('/');if(a[0]==='channel'&&ch(M.get(),a[1])){page='channel';channel=a[1]}else if(['home','space','tour','solo','personal','items','brief'].includes(a[0]))page=a[0]}
function openLinkedItem(){if(page!=='items')return;const id=location.hash.slice(1).split('/')[1];if(id&&M.get().items.some(i=>i.id===id))openItem(id)}
function navigate(next,id){const viaHome=page==='home'||next==='home';if(!pages[next]){if(ch(M.get(),next)){id=next;next='channel'}else return}if(next==='channel'&&id&&ch(M.get(),id))channel=id;page=next;filter='all';setMenu(false);closeModal();try{history.pushState(null,'','#'+hash())}catch(_){}refresh();window.scrollTo({top:0,behavior:'instant'});if(viaHome){const h=main.querySelector('h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}}}
window.addEventListener('popstate',()=>{page=entryPage;channel='delivery';readHash();closeModal();filter='all';refresh();openLinkedItem()});
function guided(){return page==='tour'||page==='solo'}
function members(){if(guided())return;window.LimuDialogs.members(ctx)}
function useIdentity(id){if(guided())return;clearObsTimers();const r=M.setIdentity(id);if(!r.ok)return toast(r.error);closeModal();refresh();toast('当前演示身份为 '+M.get().members[id].name+'（'+M.get().members[id].role+'）')}
function switchIdentity(id){if(typeof id==='string'&&M.get().members[id])useIdentity(id);else members()}
function openSuggest(){window.LimuDialogs.suggest(ctx)}
function createFromSuggestion(){return window.LimuDialogs.create(ctx)}
function openThread(mid){window.LimuDialogs.thread(ctx,channel,mid)}
function openItem(id,options){setMenu(false);window.LimuViews.item(id,ctx,options)}
function openSource(cid,mid){navigate('channel',cid);requestAnimationFrame(()=>{const el=[...main.querySelectorAll('[data-mid]')].find(e=>e.dataset.mid===mid);if(el){el.scrollIntoView({block:'nearest'});el.classList.add('source-flash');el.setAttribute('tabindex','-1');el.focus({preventScroll:true})}else toast('未找到对应原话')})}
const obsTimers=[];
let observingChannel=null;
function clearObsTimers(){while(obsTimers.length)clearTimeout(obsTimers.pop());observingChannel=null;}
function scrollFeedBottom(){const f=document.getElementById('feed');if(f)f.scrollTop=f.scrollHeight;}
function restoreDemo(){while(npcTimers.length)clearTimeout(npcTimers.pop());clearObsTimers();M.reset();window.LimuSpace.reset();window.LimuComposer.reset();navigate('space');toast('已恢复示例工作区初始状态，独立演练进度保留')}

function inferFreeformReplies(s,cid,value){
  const me=s.identity;
  const chPeer={delivery:['zhou','tan','shen'],engineering:['zhou','tan','shen'],finance:['huang','shen'],hradmin:['yang','zhang','shen']}[cid]||['zhou','shen'];
  const pickPeer=(exclude=[])=>chPeer.find(id=>id!==me&&!exclude.includes(id)&&s.members[id])||Object.keys(s.members).find(id=>id!==me&&!exclude.includes(id));
  const mentioned=Object.keys(s.members).find(id=>id!==me&&value.includes(s.members[id].name));
  const peer=mentioned||pickPeer();
  if(!peer)return [];
  const casual=/辛苦|面馆|吃饭|午饭|晚饭|聚餐|咖啡|奶茶|空调|茶水间|豆子|下班|早点休息|周末|天气|加油|哈哈|一起去吃/.test(value);
  const work=/交付|跟进|提交|验收|交检|排期|整理|准备|修复|排查|抓包|复核|补|报告|清单|方案|核对|核实|确认|评审|测试|汇总|开票|签收|门禁|工位|扫描|发货|装箱/.test(value);
  if(casual&&!work)return [{actor:peer,delay:900,text:'哈哈好的，一会儿见～'}];
  if(work)return [{actor:peer,delay:950,text:'收到，我这边把排期和材料梳理一下，按约定时间同步给你复核。'}];
  return [];
}

function sendChannelMessage(value,cfg={},preset=null){
  const targetChan=channel,s=M.get(),me=s.identity,canWatch=watching(s);
  clearObsTimers();
  const r=M.send(targetChan,value,Object.assign({},cfg,{deferObserve:canWatch}));
  if(!r.ok){toast(r.error);return false;}
  filter='all';
  if(r.itemId){
    ctx.afterSend(r);
    toast(r.existing?'这条工作已建项，已定位原频道回执':(r.mode==='fast'?'轻量直达事项已建立，已直接进入推进':'里程碑事项已建立，@Agent 回执已发到频道'));
    if(!r.existing)onWorkspaceAction('create',r.itemId,r);
    return true;
  }
  const plannedReplies=[];
  if(npcAuto&&!guided()&&M.asWorkspaceNpc){
    const rawReplies=preset?.replies?preset.replies:inferFreeformReplies(s,targetChan,value);
    const chFallback={delivery:['zhou','tan','huang','shen'],engineering:['zhou','tan','shen'],finance:['huang','shen'],hradmin:['yang','zhang','shen']}[targetChan]||Object.keys(s.members);
    const used=[me];
    for(const rep of rawReplies){
      let actor=rep.actor;
      if(!actor||actor===me||!s.members[actor]){
        actor=chFallback.find(id=>!used.includes(id)&&s.members[id]);
      }
      if(actor&&s.members[actor]){used.push(actor);plannedReplies.push({actor,delay:rep.delay||950,text:rep.text});}
    }
  }
  if(canWatch)observingChannel=targetChan;
  refresh();scrollFeedBottom();
  document.getElementById('msg')?.focus({preventScroll:true});
  let maxDelay=0;
  for(const rep of plannedReplies){
    maxDelay=Math.max(maxDelay,rep.delay);
    const t=setTimeout(()=>{
      if(!npcAuto||M.get().identity!==me)return;
      const npc=M.asWorkspaceNpc(rep.actor);
      if(!npc)return;
      const res=npc.send(targetChan,rep.text,{deferObserve:true});
      if(res?.ok){refresh();if(page==='channel'&&channel===targetChan)scrollFeedBottom();}
    },rep.delay);
    obsTimers.push(t);
  }
  if(canWatch){
    const doneDelay=plannedReplies.length?maxDelay+480:620;
    const t=setTimeout(()=>{
      observingChannel=null;
      if(M.get().identity!==me)return;
      M.observeChannel(targetChan);
      refresh();
      if(page==='channel'&&channel===targetChan)scrollFeedBottom();
    },doneDelay);
    obsTimers.push(t);
  }
  return true;
}

function onWorkspaceAction(act,itemId){
  if(!npcAuto||guided()||!M.asWorkspaceNpc)return;
  const s=M.get(),i=s.items.find(x=>x.id===itemId);if(!i||closed(i))return;
  const me=s.identity;
  const schedule=(actorId,delay,fn,tip)=>{
    if(!actorId||actorId===me||!s.members[actorId])return;
    const t=setTimeout(()=>{
      if(!npcAuto)return;
      const npc=M.asWorkspaceNpc(actorId);if(!npc)return;
      const res=fn(npc,M.get().items.find(x=>x.id===itemId));
      if(res?.ok){
        refresh();
        if(dialog.open&&body.querySelector('.sv-detail'))window.LimuViews.item(itemId,ctx,{tab:'overview'});
        if(tip)toast('演示模拟 · '+tip);
      }
    },delay);
    npcTimers.push(t);
  };
  if((act==='create-main'||act==='create')&&i.stage==='draft'&&i.nominated&&i.nominated!==me){
    const nom=i.nominated,nomName=s.members[nom].name;
    schedule(nom,1350,(npc,cur)=>{
      if(!cur||cur.stage!=='draft')return null;
      return npc.propose(itemId,cur.kind==='release'
        ? {betaDue:'2026-12-04',finalDue:'2026-12-09',slot:'下午',note:'M1 周五先发工程验证批次供客户测功能；M2 完成 5 天温筛与 J 检后下周三正式放行。'}
        : {name:cur.title,due:'2026-12-04',slot:'下午',note:'按讨论约定整理交付物，完成后提交复核验收。'});
    },nomName+'已提出交付方案，等你确认');
  } else if((act==='create-main'||act==='create')&&i.stage==='active'&&i.mode==='fast'&&i.owner&&i.owner!==me){
    const own=i.owner,ownName=s.members[own].name;
    schedule(own,1250,(npc,cur)=>{
      if(!cur||cur.stage!=='active')return null;
      return npc.commentItem(itemId,'收到轻量直达事项，我已按约定开始准备，完成后直接提请验收。');
    },ownName+'已收到轻量事项并开工');
  } else if(act==='handoff'&&i.blocker?.phase==='verify'&&i.blocker.verifier&&i.blocker.verifier!==me){
    const ver=i.blocker.verifier,verName=s.members[ver].name;
    schedule(ver,1450,(npc,cur)=>{
      if(!cur?.blocker||cur.blocker.phase!=='verify')return null;
      return npc.verifyBlocker(itemId,true,'已拉取并实测验证最新条件（V2.3 兼容固件握手与数据回传正常），确认阻塞解除，可继续推进。',{requestId:cur.blocker.requestId,blockerId:cur.blocker.id});
    },verName+'已完成实测核验，阻塞解除！');
  } else if(act==='deliver'&&i.stage==='review'&&i.reviewer&&i.reviewer!==me){
    const rev=i.reviewer,revName=s.members[rev].name;
    schedule(rev,1450,(npc,cur)=>{
      if(!cur||cur.stage!=='review')return null;
      return npc.review(itemId,true,'已按约定核对交付物与必检项，验收通过。');
    },revName+'已完成验收并通过');
  } else if(act==='scope'&&!i.scopeOpen&&i.follower&&i.follower!==me){
    const fol=i.follower,folName=s.members[fol].name;
    schedule(fol,1250,(npc)=>npc.commentItem(itemId,'收到核实结论，经营台账差异已按此口径核平并归档。'),folName+'已确认核实结论');
  } else if(act==='accept'&&i.stage==='active'&&i.owner&&i.owner!==me){
    const own=i.owner,ownName=s.members[own].name;
    schedule(own,1250,(npc)=>npc.commentItem(itemId,'收到确认，按约定节点推进交付并同步交检资料。'),ownName+'已确认开工');
  } else if(act==='answer'&&i.follower&&i.follower!==me){
    const fol=i.follower,folName=s.members[fol].name;
    schedule(fol,1300,(npc)=>npc.commentItem(itemId,'已收到补充回复与客观依据，已记录归档。'),folName+'已确认收到回复');
  }
}

const ctx={main,model:M,icon,esc,av,toast,refresh,navigate,openItem,openSource,openModal,closeModal,switchIdentity,useIdentity,createFromSuggestion,openSuggest,openThread,openMembers:members,restoreDemo,tourPromo,onWorkspaceAction,sendChannelMessage,isNpcAuto:()=>npcAuto,afterSend:r=>{filter='all';refresh();const f=document.getElementById('feed');if(f){f.scrollTop=f.scrollHeight;if(r?.existing&&r.receiptId){const prior=[...f.querySelectorAll('[data-mid]')].find(el=>el.dataset.mid===r.receiptId);prior?.scrollIntoView({block:'nearest'});prior?.classList.add('source-flash')}}document.getElementById('msg')?.focus({preventScroll:true})},getState:()=>({channel,page})};
function tourPromo(){return '<div class="tour-promo tour-promo-bar"><span class="tour-promo-mark">'+icon('spark',22)+'</span><span class="tour-promo-copy"><b>两种核心体验：自然聊天静默建项 + 自动脱敏拍板</b><small>去 #项目交付与交检 体验「不用 @Agent，聊着聊着被兜住（闲聊不打扰）」，或在「我的工作台」体验仅你可见的脱敏草稿与阻塞核验。</small></span><span class="tour-promo-btns"><button type="button" class="tour-promo-cta is-alt" data-page="channel" data-chan="delivery">'+icon('eye',14)+' 体验静默建项</button><button type="button" class="tour-promo-cta" data-page="personal">'+icon('arrow',14)+' 我的工作台</button></span></div>'}
function tourSide(){return '<button class="brand" data-page="space" aria-label="离开演练，进入跨部门工作台"><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MCA0MCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSLluo/pl7QiPgogPHJlY3QgeD0iMSIgeT0iMSIgd2lkdGg9IjM4IiBoZWlnaHQ9IjM4IiByeD0iOCIgZmlsbD0iIzc5NDlmNSIvPgogPGcgZmlsbD0iI2ZmZiI+PHBhdGggZD0ibTcuMyAxMy43IDEyLjctNyAxMi43IDdMMjAgMjAuOHoiLz48cGF0aCBkPSJtNy4zIDE5LjkgMy41LTIgOS4yIDUuMSA5LjItNS4xIDMuNSAyTDIwIDI3eiIvPjxwYXRoIGQ9Im03LjMgMjYgMy41LTIgOS4yIDUuMSA5LjItNS4xIDMuNSAyTDIwIDMzLjF6Ii8+PC9nPgo8L3N2Zz4K" alt=""><span class="brand-lockup"><strong>序间</strong><small><b>LIMU</b> 旗下产品</small></span></button>'+
'<div class="workspace-selector"><span class="team-icon">'+icon('compass',20)+'</span><span><b>90 秒交互演练</b><small>独立沙盒空间</small></span></div>'+
'<nav aria-label="演练导航"><div class="nav-group"><div class="navcaption">Step 2 · 亲手试一遍</div><button class="navlink '+(page==='tour'?'active':'')+'" '+(page==='tour'?'aria-current="page"':'')+' data-page="tour">'+icon('panel',17)+'双视角脱敏演练</button><button class="navlink '+(page==='solo'?'active':'')+'" '+(page==='solo'?'aria-current="page"':'')+' data-page="solo">'+icon('message',17)+'从频道建项走一遍</button><button class="navlink" data-act="tour-help">'+icon('help',17)+'演练说明</button></div><div class="nav-group"><div class="navcaption">Step 3 · 进工作台</div><button class="navlink" data-page="channel" data-chan="delivery">'+icon('eye',17)+'自然聊天静默建项</button><button class="navlink" data-page="space">'+icon('home',17)+'进入跨部门工作台</button></div></nav>'+
'<div class="sidebar-bottom"><div class="demo-flag"><i class="status-led"></i> 演练进度独立保存</div><div class="who" data-tour-identity="shen">'+av('shen',35)+'<span><b>沈悦</b><small>对接人 · 演练身份</small></span></div></div>'}
function tourTop(){return '<div class="crumbs"><button class="icon-btn mobile-menu" aria-label="打开导航" aria-controls="sidebar" aria-expanded="false" data-act="menu">'+icon('menu')+'</button>'+icon('compass',16)+'<span class="limu-crumb">LIMU<span class="mobile-product"> 序间</span></span><i>/</i><b>90 秒交互演练</b></div><div class="top-tools"><span class="shortcut" data-tour-identity="shen">'+av('shen',22)+' 沈悦 · 对接人</span><button class="help-trigger quick-tour" data-page="space" aria-label="进入跨部门工作台">'+icon('home',14)+'<span>进入工作台</span></button></div>'}
function sideHtml(s){if(guided())return tourSide();const me=s.members[s.identity],badgeN=actionBadgeCount(s);return '<button class="brand" data-page="home" aria-label="返回序间产品首页"><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MCA0MCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSLluo/pl7QiPgogPHJlY3QgeD0iMSIgeT0iMSIgd2lkdGg9IjM4IiBoZWlnaHQ9IjM4IiByeD0iOCIgZmlsbD0iIzc5NDlmNSIvPgogPGcgZmlsbD0iI2ZmZiI+PHBhdGggZD0ibTcuMyAxMy43IDEyLjctNyAxMi43IDdMMjAgMjAuOHoiLz48cGF0aCBkPSJtNy4zIDE5LjkgMy41LTIgOS4yIDUuMSA5LjItNS4xIDMuNSAyTDIwIDI3eiIvPjxwYXRoIGQ9Im03LjMgMjYgMy41LTIgOS4yIDUuMSA5LjItNS4xIDMuNSAyTDIwIDMzLjF6Ii8+PC9nPgo8L3N2Zz4K" alt=""><span class="brand-lockup"><strong>序间</strong><small><b>LIMU</b> 旗下产品</small></span></button>'+
'<button class="workspace-selector" data-act="workspace"><span class="team-icon">'+icon('cube',20)+'</span><span><b>'+esc(s.workspace||'跨部门交付示例空间')+'</b><small>'+Object.keys(s.members).length+' 位成员 · 跨部门协同</small></span>'+icon('chevs',15)+'</button>'+
'<nav aria-label="主导航"><div class="nav-group"><div class="navcaption">工作台</div>'+[['space','layers','空间日报'],['personal','spark','我的工作台'],['items','items','事项中心'],['brief','brief','事项动态']].map(([p,i,name])=>'<button data-page="'+p+'" class="navlink '+(page===p?'active':'')+'" '+(page===p?'aria-current="page"':'')+'>'+icon(i,18)+name+(p==='personal'&&badgeN?'<span class="count">'+badgeN+'</span>':'')+'</button>').join('')+'</div>'+
'<div class="nav-group"><div class="navcaption">业务频道</div>'+s.channels.map(c=>'<button data-page="channel" data-chan="'+c.id+'" class="navlink '+(page==='channel'&&channel===c.id?'active':'')+'" '+(page==='channel'&&channel===c.id?'aria-current="page"':'')+'>'+icon('hash',17)+esc(c.name)+'</button>').join('')+'</div></nav>'+
'<div class="sidebar-bottom"><button class="npc-switch '+(npcAuto?'is-on':'')+'" data-act="toggle-npc" aria-pressed="'+npcAuto+'" title="单人演示开关：开启后由系统模拟其他 5 位人类同事配合回应；关闭后可手动切换不同同事身份亲自操作"><i class="status-led '+(npcAuto?'':'off')+'"></i><span>演示模拟同事：'+(npcAuto?'开启':'关闭')+'</span></button><button class="navlink tour-nav" data-page="tour">'+icon('play',17)+'90 秒交互演练</button><button class="demo-flag demo-tools" data-act="guide" title="查看使用说明或重置工作区"><i class="status-led"></i> 使用说明 · 重置</button><button class="who" data-act="members" title="切换 6 位跨部门成员身份">'+av(me.id,35)+'<span><b>'+esc(me.name)+'</b><small>'+esc(me.role)+' · 切换视角</small></span>'+icon('chevs',16)+'</button></div>'}
function topHtml(s){if(guided())return tourTop();return '<div class="crumbs"><button class="icon-btn mobile-menu" aria-label="打开导航" aria-controls="sidebar" aria-expanded="false" data-act="menu">'+icon('menu')+'</button>'+icon('panel',16)+'<span class="limu-crumb">LIMU<span class="mobile-product"> 序间</span></span><i>/</i><button data-page="space" class="crumb-home">跨部门示例空间</button><i>/</i>'+(page==='channel'?'<span>业务频道</span><i>/</i>':'')+'<b>'+esc(page==='channel'?ch(s).name:pages[page])+'</b></div><div class="top-tools"><button class="search-trigger" data-act="search" aria-label="搜索工作空间">'+icon('search',15)+'<span>搜索</span><kbd class="key">⌘K</kbd></button><button class="help-trigger quick-tour" data-page="tour" aria-label="90 秒交互演练">'+icon('play',14)+'<span>90秒演练</span></button></div>'}
function hero(s){const c=ch(s),memberCount=Object.keys(s.members).length;return '<section class="channel-hero"><img class="hero-art" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAzMTAgMTQ4IiBmaWxsPSJub25lIj4KIDx0aXRsZT7popHpgZPph4znmoTkuqTmjqXotYTmlpk8L3RpdGxlPgogPGRlZnM+CiAgPHBhdHRlcm4gaWQ9ImxpbmVzIiB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJtLTEgMSAyLTJtLTIgNiA2LTZtLTIgNiAyLTIiIHN0cm9rZT0iI2NiYzNkYSIgc3Ryb2tlLXdpZHRoPSIuNzUiLz48L3BhdHRlcm4+CiA8L2RlZnM+CiA8IS0tIFR3byBtZXNzYWdlcyBtZWV0IGF0IHRoZSBzYW1lIHNoZWFmIG9mIHBhcGVyLiAtLT4KIDxnIHN0cm9rZT0iIzIzMjMyMSIgc3Ryb2tlLXdpZHRoPSIyLjEiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+CiAgPHBhdGggZD0ibTcxIDEwMCA4OC0yMyA5OSAyNy05NCAzMnoiIGZpbGw9InVybCgjbGluZXMpIiBzdHJva2U9Im5vbmUiLz4KICA8cGF0aCBkPSJtODAgOTIgMTE0LTMxIDQzIDM3LTExMCAzMy01Mi0zNHoiIGZpbGw9IiNlZGU0ZmYiLz4KICA8cGF0aCBkPSJtNzUgOTMgMTA4LTMyIDUxIDMyLTEwOSAzM3oiIGZpbGw9IiNmZmYiLz4KICA8cGF0aCBkPSJtNzUgOTIgNTIgMzIgMTA4LTMyIiBzdHJva2Utd2lkdGg9IjEiLz4KICA8cGF0aCBkPSJtNzQgODUgMTA4LTMxIDUyIDMyLTEwOCAzM3oiIGZpbGw9IiNmZmYiLz4KICA8cGF0aCBkPSJtNzggODAgMTAyLTI5IDUyIDI5LTEwNCAzM3oiIGZpbGw9IiNmZmYiLz4KICA8cGF0aCBkPSJtODYgNzYgNTQtNTYgODEgMjkgMTEgMzMtMTA1IDI4eiIgZmlsbD0iI2JhOTZmZiIvPgogIDxwYXRoIGQ9Ik0xMDUgNzZjMTUtNiAyMC0xOSAzMC0zNWwxMC0xNyA3MCAyM2MyIDE0IDExIDI1IDE3IDMybC05OCAyOGMtOC0xMy0xNi0yNC0yOS0zMVoiIGZpbGw9IiNmZmYiLz4KICA8cGF0aCBkPSJtMTQyIDM4IDM1IDExbS00MS00IDQ1IDE0bS01MC02IDIzIDciIHN0cm9rZS13aWR0aD0iMiIvPgogIDxwYXRoIGQ9Im0xMzcgNzIgOC0zIDggOS04IDJ6IiBzdHJva2Utd2lkdGg9IjEuMyIgZmlsbD0iI2FjZmZkMCIvPgogIDxwYXRoIGQ9Im0xNDAgNzEgNCAyIDItNyIgc3Ryb2tlPSIjMDg3MDQ5IiBzdHJva2Utd2lkdGg9IjIuNSIvPgogIDxwYXRoIGQ9Im0xNTQgNzMgMjktOW0tMjYgMTMgMTctNSIgc3Ryb2tlLXdpZHRoPSIxLjQiLz4KICA8cGF0aCBkPSJtMTU5IDIzIDUtN2MzLTUgMTEgMCA4IDVsLTkgMTRjLTIgNC04IDItNi0ybDYtOSIgc3Ryb2tlLXdpZHRoPSIyLjYiLz4KICA8cGF0aCBkPSJNMzkgNDhjMC02IDQtMTAgMTEtMTBoMjRjNiAwIDEwIDQgOSAxMGwtMSAxMWMwIDUtNCA4LTkgOEg1OWwtMTEgOSAxLTEwYy03IDAtMTEtMy0xMS05WiIgZmlsbD0iI2ZmZiIvPgogIDxnIGZpbGw9IiMyNjI2MjQiIHN0cm9rZT0ibm9uZSI+PGNpcmNsZSBjeD0iNTEiIGN5PSI1MyIgcj0iMi4xIi8+PGNpcmNsZSBjeD0iNjEiIGN5PSI1MyIgcj0iMi4xIi8+PGNpcmNsZSBjeD0iNzEiIGN5PSI1MyIgcj0iMi4xIi8+PC9nPgogIDxwYXRoIGQ9Ik0yNDcgNDRjMTEtOCAxOS02IDIyIDEgMyA3LTIgMTUtOSAxN20tMi03LTIgOCA4IDEiIHN0cm9rZS13aWR0aD0iMS43Ii8+CiAgPHBhdGggZD0ibTIzMSAyNSAzLTggMiA4IDcgMi03IDItMiA3LTItNy03LTJ6IiBmaWxsPSIjZDVmZmU3IiBzdHJva2U9IiMyMTgzNTUiIHN0cm9rZS13aWR0aD0iMS40Ii8+CiA8L2c+Cjwvc3ZnPgo=" alt=""><div class="hero-copy"><div class="eyebrow">'+(channelEnglish[channel]||'TEAM CHANNEL')+'</div><h1><span>#</span>'+esc(c.name)+'</h1><p>'+esc(c.description)+'</p><div class="hero-meta"><button data-act="members"><span class="avatar-stack">'+Object.keys(s.members).map(id=>av(id,19)).join('')+'</span>'+memberCount+' 位成员</button><span class="sep"></span><button class="agent-on" data-act="discovery" title="设置 @Agent 对本频道的静默旁听（仅你可见）"><i class="status-led '+(watching(s)?'':'off')+'"></i>静默观察 '+(watching(s)?'已开启':'已暂停')+'</button><button class="mobile-hint" data-act="'+(leads(s).length?'latest':showCue(s)?'suggest':'personal')+'">'+icon('spark',12)+(cueCount(s)?'查看建项线索':'我的工作台')+'</button></div></div></section>'}
let channelPanel=null;
function railScanStatus(s){
  const on=watching(s);
  const scan=s.discovery?.lastScan?.[s.identity]?.[channel];
  if(!on)return '<div class="obs-rail-status is-paused"><i class="obs-dot"></i><span>本频道静默观察已暂停</span><button type="button" data-act="discovery">开启</button></div>';
  if(observingChannel===channel)return '<div class="obs-rail-status is-scanning"><i class="obs-dot"></i><span>正在静默观察这段多轮讨论…</span></div>';
  if(scan?.status==='quiet')return '<div class="obs-rail-status is-quiet">'+icon('circlecheck',13)+'<span><b>保持安静</b> · '+esc(scan.reason)+'</span></div>';
  if(scan?.status==='ignored-skip')return '<div class="obs-rail-status is-ignored">'+icon('shield',13)+'<span><b>已记住免打扰</b> · '+esc(scan.reason)+'</span></div>';
  if(scan?.status==='lead')return '<div class="obs-rail-status is-lead">'+icon('spark',13)+'<span>已串联上下文并私下提醒你（不刷公屏）</span></div>';
  return '<div class="obs-rail-status is-watching"><i class="obs-dot"></i><span>静默观察中 · 普通闲聊不打扰，捕捉到约定才私下问你</span></div>';
}
function rail(s){let a;const g=s.suggestion;
const chanLeads=leads(s).filter(l=>l.channel===channel);
const recent=chanLeads[0]||leads(s)[0];
const statusBar=railScanStatus(s);
if(recent){
  const c=ch(s,recent.channel),turns=(recent.sourceIds&&recent.sourceIds.length)||1;
  const modeTag=recent.mode==='milestone'?'🏁 里程碑':'⚡ 轻量直达';
  const nomName=recent.nominated&&s.members[recent.nominated]?s.members[recent.nominated].name:'待确认';
  a='<div class="cue-label">'+icon('spark',13)+' 静默观察捕获 · '+turns+' 句原话</div><h3>'+esc(recent.title)+'</h3><p>'+esc(recent.reason||'在 # '+c.name+' 捕捉到隐含约定。')+'</p><div class="cue-source"><b>'+modeTag+'</b> · 拟由 '+esc(nomName)+' 推进</div><div class="obs-rail-actions"><button class="button primary full" data-obs-accept="'+esc(recent.id)+'">'+icon('check',14)+' 一键建项</button><button class="button full" data-lead="'+esc(recent.id)+'">调整或关联</button></div>'+(showCue(s)?'<button type="button" class="obs-rail-secondary" data-act="suggest">'+icon('spark',12)+'<span>初始线索：'+esc(g.title)+'</span>'+icon('chev',12)+'</button>':'');
}
else if(showCue(s))a='<div class="cue-label">'+icon('spark',13)+' 新的建项线索</div><h3>'+esc(g.title)+'？</h3><p>客户加测 5 天温筛与 J 检，研发提出了 M1/M2 分批方案。你可以先接下跟进。</p><div class="cue-source">“客户临时要求 J317 补做 5 天成品温度筛选和 J 检……”</div><button class="button primary full" data-act="suggest">'+icon('spark',15)+' 查看建项建议</button>';
else if(personal(s)&&g.itemId){const it=s.items.find(i=>i.id===g.itemId);a='<div class="cue-label">'+icon('link',13)+' 已关联事项</div><h3>'+esc(it?.title||'J317 分批交付')+'</h3><p>原话和事项已关联。可在事项中查看最新约定与交检把关。</p><button class="button primary full" data-item="'+esc(g.itemId)+'">'+icon('items',15)+' 查看事项</button>'}
else{const n=actionBadgeCount(s);a='<div class="cue-label">'+icon('eye',13)+' 我的私密视图</div><h3>'+(n?'你有 '+n+' 项待拍板':'当前没有待你拍板的事项')+'</h3><p>@Agent 会把指向你的脱敏草稿与待决定事项汇集在工作台，仅你本人可见。</p><button class="button full" data-page="personal">'+icon('spark',15)+' 打开我的工作台</button>'}
const v=window.LimuSpace.channelReport(channel),name=ch(s).name,names=Object.fromEntries(s.channels.map(c=>[c.id,c.name])),ui=window.LimuChannelProgress;
channelPanel={v,name,names};
return '<aside class="rail" aria-label="协作上下文">'+ui.card(v,name)+'<section class="panel agent-panel"><div class="rail-heading"><span class="agent-emblem">'+icon('bot',21)+'</span>@Agent · 私下提醒<span class="private-tag">'+icon('lock',12)+' 仅你可见</span></div><div class="rail-rule"></div>'+statusBar+a+'</section>'+ui.mini(v,names)+'<div class="footnote">'+icon('lock',11)+' 可见边界隔离：私聊与草稿仅你可见，不串入群聊</div></aside>'}
function receipt(s,m){const it=s.items.find(i=>i.id===m.itemId),a=s.agents?.[m.agentId],by=s.members[m.requestedBy]?.name||'频道成员';const who=(a?.participants||[]).map(id=>s.members[id]?.name).filter(Boolean);
 return '<article class="message receipt-msg" data-mid="'+esc(m.id)+'"><span class="receipt-av">'+icon('bot',19)+'</span><div class="receipt-inner"><div class="row-head"><strong>'+esc(m.agentLabel||a?.label||'@Agent · 事项跟进')+'</strong><span class="role-pill">@Agent 回执</span><time class="msg-time">'+esc(m.time)+'</time></div><p>'+esc(m.text)+'</p><div class="receipt-card"><div class="receipt-heading">'+icon('items',16)+'<b>'+esc(it?.title||'已关联事项')+'</b><span>'+esc(it?.code||'')+'</span></div><small>'+esc(by)+' 通过 @Agent 发起'+(who.length?' · 仅 '+esc(who.join('、'))+' 可见':'')+'</small>'+(it?'<button class="button" data-item="'+esc(it.id)+'">'+icon('bot',14)+' '+(a?'打开事项讨论':'查看共享事项')+'</button>':'')+'</div></div></article>'}
function observeCard(s,l){
 const srcIds=l.sourceIds&&l.sourceIds.length?l.sourceIds:[l.mid];
 const msgs=srcIds.map(id=>(s.messages[l.channel]||[]).find(m=>m.id===id)).filter(Boolean);
 const modePill=l.mode==='milestone'
  ? '<span class="sv-mode-pill is-mile">🏁 里程碑契约</span>'
  : '<span class="sv-mode-pill is-fast">⚡ 轻量直达</span>';
 const nomName=l.nominated&&s.members[l.nominated]?s.members[l.nominated].name:'待确认';
 const revName=l.reviewer&&s.members[l.reviewer]?s.members[l.reviewer].name:'待确认';
 const authors=[...new Set(msgs.map(m=>m.author===s.identity?'你':(s.members[m.author]?.name||'同事')))];
 const quotes=msgs.map(m=>{
  const who=m.author===s.identity?'你':(s.members[m.author]?.name||'同事');
  const snippet=m.text.length>56?m.text.slice(0,55)+'…':m.text;
  return '<button type="button" class="obs-quote" data-obs-jump="'+esc(m.id)+'"><b>'+esc(who)+'</b><span>“'+esc(snippet)+'”</span></button>';
 }).join('');
 const evidenceBody=(l.reason?'<p class="obs-reason">'+esc(l.reason)+'</p>':'')+(quotes?'<div class="obs-quotes">'+quotes+'</div>':'')+(l.summary?'<p class="obs-summary">'+esc(l.summary)+'</p>':'');
 const evidenceLabel=msgs.length>1?'查看串联的 '+msgs.length+' 条原话':'查看关联原话';
 const evidenceToggle=evidenceBody
  ? '<details class="obs-evidence"><summary>'+icon('chev',12)+'<span>'+evidenceLabel+(authors.length?'（'+esc(authors.join('、'))+'）':'')+'</span></summary><div class="obs-evidence-body">'+evidenceBody+'</div></details>'
  : '';
 return '<aside class="obs-card" data-obs-card="'+esc(l.id)+'" aria-label="@Agent 静默观察询问卡（仅你可见）">'+
  '<header class="obs-head"><span class="obs-private-pill">'+icon('lock',12)+' 仅你可见 · @Agent 私下提醒</span><span class="obs-turn-tag">'+(msgs.length>1?'串联 '+msgs.length+' 句原话':'捕捉到隐含约定')+'</span></header>'+
  '<h3 class="obs-title">要把「'+esc(l.title)+'」建项跟进吗？</h3>'+
  '<div class="obs-plan">'+modePill+'<span>负责：<b>'+esc(nomName)+'</b></span><span>验收：<b>'+esc(revName)+'</b></span></div>'+
  evidenceToggle+
  '<div class="obs-actions">'+
   '<button type="button" class="button primary obs-btn-main" data-obs-accept="'+esc(l.id)+'">'+icon('check',14)+' 一键建项</button>'+
   '<button type="button" class="button obs-btn-edit" data-lead="'+esc(l.id)+'">调整后建项</button>'+
   '<button type="button" class="button obs-btn-link" data-obs-link="'+esc(l.id)+'">'+icon('link',13)+' 关联已有事项</button>'+
   '<button type="button" class="button subtle obs-btn-ignore" data-obs-ignore="'+esc(l.id)+'">只是闲聊，忽略</button>'+
  '</div>'+
  '<footer class="obs-foot">'+icon('shield',12)+' 仅你本人可见，不会发到频道公屏；点「忽略」后同类话题不再打扰。</footer>'+
 '</aside>';
}
function row(s,m){if(m.kind==='item-created'||m.kind==='item-linked')return receipt(s,m);const person=s.members[m.author]||{name:m.agentLabel||'@Agent · 事项跟进',role:'@Agent · 事项跟进'},ext=m.external,item=s.items.find(i=>i.sources.some(o=>o.messageId===m.id&&o.channel===channel));return '<article class="message" data-mid="'+esc(m.id)+'">'+(ext?'<span class="external-av">'+icon('document',20)+'</span>':av(m.author,34))+'<div class="msg-content"><div class="row-head"><strong>'+esc(ext?ext.author:person.name)+'</strong><span class="role-pill">'+esc(ext?ext.platform:person.role)+'</span>'+(ext?'<span class="msg-time">'+esc(person.name)+' 转入</span>':'')+' <time class="msg-time">'+esc(m.time)+'</time></div><p class="message-text">'+esc(m.text)+'</p><div class="row-foot">'+(m.kind==='agent-command'?'<span class="cmd-tag">'+icon('at',12)+' @Agent 指令</span>':'<button class="small-link summon-row" data-summon="'+esc(m.id)+'" aria-label="引用'+esc(ext?ext.author:person.name)+' '+esc(m.time)+' 的原话提及 @Agent">'+icon('at',12)+' @Agent 建项</button>')+(m.replies.length?'<button class="small-link" data-thread="'+esc(m.id)+'">'+icon('thread',13)+' '+m.replies.length+' 条回复</button>':'')+(item?'<button class="small-link" data-item="'+esc(item.id)+'">'+icon('link',12)+' '+esc(item.title)+'</button>':'')+'</div></div><button class="msg-action" data-thread="'+esc(m.id)+'" aria-label="查看'+esc(ext?ext.author:person.name)+' '+esc(m.time)+' 的讨论串">'+icon('thread',16)+'</button></article>'}
function dateLabel(d){const [y,m,day]=d.split('-');return (d==='2026-12-03'?'案例日 · ':'')+Number(m)+'月'+Number(day)+'日'+(d==='2026-12-03'?'，星期四':d==='2026-12-02'?'，星期三':'')}
function feed(s){
 let prev='';
 const msgs=[...s.messages[channel]].sort((a,b)=>a.date.localeCompare(b.date)||a.time.localeCompare(b.time)).filter(m=>filter==='all'||(filter==='replies'?m.replies.length:s.items.some(i=>i.sources.some(o=>o.channel===channel&&o.messageId===m.id))));
 const chanLeads=filter==='all'?leads(s).filter(l=>l.channel===channel):[];
 const byAnchor=new Map(),placed=new Set();
 for(const l of chanLeads){
  const anchor=l.mid||l.sourceIds?.at(-1);
  if(anchor){if(!byAnchor.has(anchor))byAnchor.set(anchor,[]);byAnchor.get(anchor).push(l);}
 }
 let html=msgs.map(m=>{
  const newDay=prev!==m.date;prev=m.date;
  const attached=(byAnchor.get(m.id)||[]).map(l=>{placed.add(l.id);return observeCard(s,l);}).join('');
  return (newDay?'<div class="date-rule">'+esc(dateLabel(m.date))+'</div>':'')+row(s,m)+attached;
 }).join('');
 const leftovers=chanLeads.filter(l=>!placed.has(l.id)).map(l=>observeCard(s,l)).join('');
 const scanning=observingChannel===channel?'<div class="obs-scanning" role="status" aria-live="polite"><span class="obs-pulse-dot" aria-hidden="true"></span><span><b>🔒 仅你可见</b> · @Agent 正在静默旁听这段对话…</span></div>':'';
 return (html+leftovers+scanning)||'<div class="empty-small">这个频道暂时没有符合筛选条件的消息。</div>';
}
const pins={delivery:'交检门禁与分批交付日期，必须由研发与质量部亲自确认。',engineering:'样机联调阻塞须实测核验后方可解除；立项指标评审需提前附规范。',finance:'仅将 20% 存在口径差异或回执未归档的例外单建项核实，避免搬运全量账单。',hradmin:'日常交付与一次交检留痕可直接作为月度绩效客观举证。'};
const filterNames={all:'全部消息',replies:'已有回复',linked:'已关联事项'};
function channelHtml(s){const c=ch(s);return hero(s)+'<div class="channel-layout"><section class="panel chat-panel"><div class="section-head"><h2 class="panel-title">'+icon('message',20)+' 频道讨论</h2><button class="subtle" data-act="filter">'+icon('filter',14)+filterNames[filter]+icon('down',12)+'</button></div><button class="pinned" data-act="pin">'+icon('pin',14)+'<b>频道约定</b><span>'+(pins[channel]||'通过 @Agent 从原话建立事项，明确责任与验收条件。')+'</span>'+icon('chev',12)+'</button><div class="feed" id="feed">'+feed(s)+'</div>'+window.LimuComposer.markup(c)+'</section>'+rail(s)+'</div>'}
function refresh(){
 window.LimuComposer.release();
 const isHome=page==='home';
 document.body.classList.toggle('hm-route',isHome);
 if(isHome){workspaceVisit=false;if(!homeView){side.innerHTML='';bar.innerHTML='';document.title='序间 · Agentic 企业协同空间 · LIMU';homeView=window.LimuHome.mount(main);}return;}
 if(homeView){homeView.destroy();homeView=null;}
 if(!guided()&&!workspaceVisit){window.LimuSpace.activate();workspaceVisit=true;}
 const s=M.get(),pos=main.querySelector('.feed')?.scrollTop||0;side.innerHTML=sideHtml(s);bar.innerHTML=topHtml(s);document.title='LIMU 序间 · '+(page==='channel'?ch(s).name:pages[page]);
 if(page==='channel'){main.innerHTML=channelHtml(s);main.querySelector('.feed').scrollTop=pos;window.LimuComposer.mount(ctx)}
 else if(page==='space'){window.LimuSpace.render(ctx)}
 else if(page==='tour'){window.LimuSplitTour.render(ctx)}
 else if(page==='solo'){window.LimuTour.render(ctx)}
 else{window.LimuViews.render(page,ctx);if(page==='personal')mountWorkspaceInbox();}
}
function mountWorkspaceInbox(){
 const F=M.workspaceResponses,slot=main.querySelector('#ws-inbox-slot');if(!F||!slot)return;
 const s=F.get(),markup=window.LimuSplitInbox.html(s,{workspace:true,compact:true});
 if(!markup){slot.innerHTML='';return;}
 slot.innerHTML='<section class="split-tour workspace-inbox" aria-label="待拍板的定向请求">'+markup+'</section>';
 const el=slot.querySelector('.workspace-inbox');
 window.LimuSplitInbox.bind(el,F,{refresh,notify:toast,onAction:onWorkspaceAction,follow:id=>{
   const q=F.get().requests.find(q=>q.id===id);if(!q)return;
   window.LimuViews.item(q.itemId,ctx,{tab:'talk',requestId:id});
 }});
}
function discovery(){
 const s=M.get(),on=watching(s);
 const ignored=(s.discovery?.ignored?.[s.identity]||[]).filter(x=>x.channel===channel);
 const ignoredNote=ignored.length?'<div class="privacy-box">'+icon('shield',15)+'<span>本频道已记住 '+ignored.length+' 条“只是闲聊”话题（'+esc(ignored.slice(0,2).map(x=>x.topic).join('、'))+'），同类讨论不会再重复打扰。</span></div>':'';
 const b=openModal('@Agent 静默旁听设置','<div class="modal-kicker">'+icon('lock',15)+' '+esc(s.members[s.identity].name)+'的个人设置 · 仅你可见</div><h3 class="modal-h"># '+esc(ch(s).name)+' 的静默旁听</h3><p class="lead">开启后，@Agent 会静默旁听本频道的多轮自然讨论。普通闲聊保持安静不打扰；只有串联出明确工作目标与时间节点时，才以「🔒 仅你可见」虚线卡私下询问你。</p><div class="privacy-box">'+icon('eye',16)+'<span>可以点击输入框上方的「试试自然聊」快捷话术，对比「客户加测」与「闲聊约饭」的触发差异。</span></div>'+ignoredNote+'<p class="empty-note">当前'+(on?'已开启':'已暂停')+'。更改仅影响之后的新消息。</p><div class="modal-actions"><button class="button" data-exit>关闭</button><button class="button primary" data-toggle>'+(on?'暂停本频道观察':'开启本频道观察')+'</button></div>');
 b.querySelector('[data-exit]').onclick=closeModal;b.querySelector('[data-toggle]').onclick=()=>{const r=M.setDiscovery(channel,!on);if(!r.ok)return toast(r.error);closeModal();refresh();toast(on?'已暂停本频道的静默观察':'已开启本频道的静默观察')};
}
function workspaceInfo(){const s=M.get();const b=openModal(s.workspace||'跨部门交付示例空间','<div class="modal-kicker">'+icon('cube',15)+' 跨部门协同空间</div><h3 class="modal-h">'+esc(s.workspace||'跨部门交付示例空间')+'</h3><p class="lead">市场、研发、质量、计划管理与人力行政 6 位同事在这里通过统一 @Agent 完成交检把关、联调解阻、例外对账与绩效举证。</p><h3 class="result-section">空间内的频道</h3>'+s.channels.map(c=>'<button class="result-row" data-c="'+c.id+'">'+icon('hash',19)+'<span><b>'+esc(c.name)+'</b><small>'+esc(c.description)+'</small></span>'+icon('chev',15)+'</button>').join('')+'<div class="modal-actions"><button class="button" data-people>切换 6 位成员视角</button></div>');b.onclick=e=>{const a=e.target.closest('[data-c],[data-people]');if(a?.dataset.c)navigate('channel',a.dataset.c);else if(a)members()}}
function pickFilter(){const b=openModal('筛选频道消息',Object.keys(filterNames).map(v=>'<button class="result-row" data-filter="'+v+'">'+icon(v==='all'?'message':v==='linked'?'link':'thread',17)+'<b>'+filterNames[v]+'</b>'+(filter===v?icon('check',16):'')+'</button>').join(''));b.onclick=e=>{const x=e.target.closest('[data-filter]');if(x){filter=x.dataset.filter;closeModal();refresh()}}}
function pinInfo(){const b=openModal('频道约定','<div class="modal-kicker">'+icon('pin',15)+' # '+esc(ch(M.get()).name)+'</div><h3 class="modal-h">'+(pins[channel]||'')+'</h3><p class="lead">讨论中可以自由沟通。@Agent 会私下帮你兜住隐含约定，也可以随时通过 @Agent 显式建项，由相关成员确认负责人、协同模式与验收条件。</p><div class="modal-actions"><button class="button primary" id="p-ok">回到讨论</button></div>');b.querySelector('#p-ok').onclick=closeModal}
function handleClick(e){const a=e.target.closest('button');if(!a||dialog.contains(a)||!(side.contains(a)||bar.contains(a)||main.contains(a)))return;if(page==='channel'&&a.dataset.chGroup&&channelPanel){const {v,name,names}=channelPanel;window.LimuChannelProgress.list(ctx,v,a.dataset.chGroup,name,names);return}
if(page==='channel'&&a.hasAttribute('data-ch-refresh')){window.LimuSpace.refreshToday();refresh();toast('@Agent 已更新今日空间快照');return}
if(a.hasAttribute('data-ch-global')){window.LimuSpace.selectToday();navigate('space');return}
if(a.dataset.obsAccept){
  const r=M.createFromLead(a.dataset.obsAccept);
  if(!r.ok)return toast(r.error);
  refresh();
  toast(r.mode==='fast'?'已一键建立轻量直达事项，直接进入推进':'已一键建立里程碑事项，等待负责人确认方案');
  openItem(r.id,{tab:'overview'});
  onWorkspaceAction('create',r.id,r);
  return;
}
if(a.dataset.obsLink){
  const l=leads(M.get()).find(x=>x.id===a.dataset.obsLink);
  if(l)window.LimuDialogs.link(ctx,l.channel,l.mid,false,l.id);
  return;
}
if(a.dataset.obsIgnore){
  const r=M.ignoreLead(a.dataset.obsIgnore);
  if(!r.ok)return toast(r.error);
  refresh();
  toast('已记为普通讨论，同类话题不再打扰');
  return;
}
if(a.dataset.obsJump){
  const el=[...main.querySelectorAll('[data-mid]')].find(n=>n.dataset.mid===a.dataset.obsJump);
  if(el){el.scrollIntoView({block:'nearest'});el.classList.remove('source-flash');void el.offsetWidth;el.classList.add('source-flash');}
  return;
}
if(a.dataset.lead){window.LimuDialogs.lead(ctx,a.dataset.lead);return}if(a.dataset.summon){window.LimuComposer.quote(a.dataset.summon);return}if(a.dataset.page){navigate(a.dataset.page,a.dataset.chan);return}if(a.dataset.item){openItem(a.dataset.item);return}if(a.dataset.thread){openThread(a.dataset.thread);return}switch(a.dataset.act){case'toggle-npc':setNpcAuto(!npcAuto);break;case'discovery':discovery();break;case'latest':{const l=leads(M.get())[0];if(l)window.LimuDialogs.lead(ctx,l.id);else navigate('personal');break}case'import':window.LimuDialogs.importSource(ctx,channel);break;case'menu':setMenu(true);break;case'tour-help':setMenu(false);window.LimuDialogs.tourHelp(ctx);break;case'members':members();break;case'workspace':workspaceInfo();break;case'search':window.LimuDialogs.search(ctx);break;case'guide':window.LimuDialogs.guide(ctx);break;case'suggest':openSuggest();break;case'personal':navigate('personal');break;case'filter':pickFilter();break;case'pin':pinInfo();break;}}
document.addEventListener('click',handleClick);
document.addEventListener('keydown',e=>{if(page==='home')return;if(e.key==='Escape'&&!dialog.open)setMenu(false);if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!guided())window.LimuDialogs.search(ctx)}});
window.addEventListener('limu-space-daychange',()=>{if(!dialog.open&&['space','channel'].includes(page))refresh()});
window.LimuComposer.setup(ctx);readHash();refresh();openLinkedItem();
})();
