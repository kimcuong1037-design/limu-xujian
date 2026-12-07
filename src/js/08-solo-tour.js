/* A single-viewpoint practice room. The viewer stays 沈悦 throughout.
   Every scoped action has a durable id, including those performed by an NPC. */
(function(w){
'use strict';
const STORE='xujian.practice.handoff.solo.v1', MODEL='practice-handoff-solo-v1', C='delivery', ME='shen', TITLE='客户验收资料交接';
const requestText='顾宁需要在共享资料夹里补写本次交付的范围说明，麻烦为她开通编辑权限。';
const customerName='客户项目联系人', replyText='顾宁的编辑权限已经开通，请她重新打开资料夹试一下。';
const people={shen:['沈悦','你 · 客户对接人'],gu:['顾宁','资料负责人'],lin:['林可','验收人'],customer:[customerName,'模拟客户'],agent:['事项 Agent','频道回执']};
const path=['从原话建项','确认交付约定','跟进清单发送','读日报、协调阻塞','同步客户回复','查看交付与验收'];
const phase={start:0,'await-offer':1,offer:1,'await-revision':1,revised:1,'await-send':2,partial:2,'await-block':3,blocked:3,'await-customer':4,customer:4,'await-files':5,'await-review':5,done:6};
const stepHead={start:'两份材料，林可要的是哪两份？','await-offer':'事项已建立',offer:'顾宁给出了交付约定','await-revision':'已向顾宁询问验收标准',revised:'顾宁补充了验收标准','await-send':'双方已确认交付约定',partial:'清单发出了，范围说明还没齐','await-block':'正在跟进范围说明',blocked:'顾宁需要你协调资料夹权限','await-customer':'权限请求已发给客户',customer:'客户已回复你的请求','await-files':'团队已看到客户的答复','await-review':'两份材料已提交',done:'林可已验收，交接完成'};
const waiting={'await-offer':'顾宁正在查看事项，准备回复交付方案','await-revision':'顾宁正在补充验收条件','await-send':'顾宁正在发送已有的验收清单','await-block':'顾宁正在整理第二份材料','await-customer':'等待模拟客户回复你的权限请求','await-files':'顾宁正在验证权限并补充范围说明','await-review':'林可正在核对清单与范围说明'};
let M,s,timer=null,error='',askReset=false,detailsOpen=false,lastHost=null;
const esc=v=>w.LimuUI.esc(v),icon=(k,n=16)=>w.LimuUI.icon(k,n),av=(id,n=30)=>w.LimuUI.av(id,n);
const must=r=>{if(!r?.ok)throw Error(r?.error||'练习未能记录这次操作，请重试。');return r;};
const get=()=>M.get(), item=()=>s.itemId?get().items.find(i=>i.id===s.itemId):null;
const once=(actor,id,method,...args)=>must(M.asParticipant(actor).once(id,method,...args));
const post=(actor,id,text)=>once(actor,id,'send',C,text).id;
const add=(...ids)=>{for(const id of ids)if(id&&!s.log.includes(id))s.log.push(id)};
const source=(id,mid)=>once(ME,id,'attachSource',s.itemId,C,mid);
const save=()=>{try{w.localStorage.setItem(STORE,JSON.stringify(s))}catch(_){}};
function reset(){
 clearTimeout(timer);timer=null;M.reset();
 const ids=[post(ME,'intro-me','昨晚我以为已经通知过了。客户这周要验收，林可那边两份材料都齐了吗？'),post('gu','intro-gu','客户已经有一份验收清单。另一份是范围说明，我还在整理。'),post('lin','intro-lin','验收清单也给我一份吧。等范围说明齐了，我再一起验收。')];
 s={v:1,state:'start',original:ids,log:[...ids],agent:'个人',itemId:null,amended:false,approach:null,beforeDone:get().items.filter(x=>x.stage==='done').length};
 error='';askReset=detailsOpen=false;save();
}
function init(ctx){
 if(s&&M)return;
 M=ctx.model.createSandbox(MODEL);
 try{s=JSON.parse(w.localStorage.getItem(STORE)||'null')}catch(_){s=null}
 if(!s||s.v!==1||!Object.hasOwn(phase,s.state)||!Array.isArray(s.log)||!Array.isArray(s.original)||!s.original.every(id=>get().messages[C].some(m=>m.id===id))||(s.itemId&&!item()))reset();
}
const REPORT_SCOPE='验收清单和交付范围说明两份齐备后，由林可核对。';
const DETAIL_SCOPE='验收时，清单每一项都要能在范围说明中找到对应条目；两份齐备后由林可确认。';
function advanceAutomatic(){
 const id=s.itemId, st=s.state;
 if(st==='await-offer'||st==='await-revision'){
   const rev=st==='await-revision', k=rev?'rev':'offer',note=rev?DETAIL_SCOPE:REPORT_SCOPE;
   once('gu',k+'-proposal','propose',id,{name:'验收清单与范围说明',due:'2026-12-04',note});
   const mid=post('gu',k+'-message',rev?'可以，我把标准写进去了：两份材料逐项对应，由林可核对后确认。':'这两份我负责整理，周五交齐，林可一起验收。你看这样约可以吗？');add(mid);source(k+'-source',mid);return rev?'revised':'offer';
 }
 if(st==='await-send'){
   const mid=post('gu','gu-first-file','验收清单发给您了，范围说明还差几项，补齐后我再提验收。');s.sent=mid;add(mid);source('source-first-file',mid);return 'partial';
 }
 if(st==='await-block'){
   const mid=post('gu','gu-block-note',s.approach==='ask'?'刚看过了，卡在客户共享资料夹。我现在只有查看权限，没法写范围说明。沈悦，能帮我找客户开一下编辑权限吗？':'沈悦，我打开客户共享资料夹时发现只有查看权限，范围说明没法写。麻烦你帮我找客户开一下编辑权限。');
   add(mid);source('source-block-note',mid);
   once('gu','gu-report-blocker','reportBlocker',id,'顾宁只有查看权限，无法在客户资料夹中补写范围说明。','shen');
   return 'blocked';
 }
 if(st==='await-customer'){return 'customer'}
 if(st==='await-files'){
   const mid=post('gu','gu-access-ok','我重新打开后可以编辑了。范围说明已补齐，和清单一起提交给林可。');
   add(mid);source('source-access-ok',mid);
   once('gu','gu-clear','clearBlocker',id,'顾宁重新打开资料夹并成功写入范围说明。');
   once('gu','gu-deliver','deliver',id,{name:'客户验收资料包',note:'包含客户验收清单、交付范围说明。每个清单条目均可在范围说明中找到。'});
   return 'await-review';
 }
 if(st==='await-review'){
   once('lin','lin-review','review',id,true,'已核对清单和范围说明，两份齐全，条目一致。');
   const mid=post('lin','lin-reviewed','两份我都核过了，清单和范围说明对得上，验收通过。');add(mid);
   return 'done';
 }
 throw Error('没有待处理的自动回应。');
}
const button=(k,t,alt=false)=>'<button type="button" class="tr-button'+(alt?' tr-alt':'')+'" data-ta="'+k+'">'+esc(t)+'</button>';
const actions=(...b)=>'<div class="tr-actions">'+b.join('')+'</div>';
const ask=(label,body)=>'<div class="tr-decision"><div class="tr-actionlabel">'+icon('message',14)+' '+esc(label)+'</div>'+body+'</div>';
const stampDate=t=>t?' · '+esc(t):'';
function messageRow(m){
 if(!m)return '';
 const id=m.kind==='item-created'?'agent':m.external?'customer':m.author,[name,role]=people[id]||['团队成员','成员'];const kind=id===ME?'mine':id==='agent'?'agent':'npc';
 const avatar=id==='customer'?'<span class="fallback-av" style="width:30px;height:30px">'+icon('users',16)+'</span>':av(id,30);
 return '<div class="tr-post '+kind+'" data-author="'+esc(id)+'">'+avatar+'<div class="tr-post-content"><div class="tr-by"><strong>'+esc(name)+'</strong><small>'+esc(m.external?'客户原话 · 沈悦转入':role)+'</small><time>'+esc(m.time)+'</time></div><p>'+esc(m.text)+'</p>'+(m.id===s.sent?'<div class="tr-attachment">'+icon('document',15)+' 客户验收清单 <small>发送方记录</small></div>':'')+'</div></div>';
}
function feed(){const map=new Map(get().messages[C].map(x=>[x.id,x]));return '<div class="tr-chatcap">'+icon('hash',14)+' 资料交接频道</div><div class="tr-feed" role="log" aria-label="练习频道消息" aria-live="polite" tabindex="0">'+s.log.map(id=>messageRow(map.get(id))).join('')+'</div>'}
function daily(){
 const r=w.LimuSpace.fromModel(M), sel=(kind,key)=>r.issues.find(q=>q.category===kind&&q.itemIds.includes(key));
 const rows=[['blocked','需要你协调',sel('blocked',s.itemId)],['verify','范围待核实',sel('verify','scope-check')],['progress','已确认进展',r.progress.find(q=>q.itemId==='packaging')]];
 return '<details class="tr-daily" open><summary>'+icon('brief',15)+' 空间 Agent 日报 · 与本次协调有关的记录</summary><div class="tr-report">'+rows.filter(x=>x[2]).map(([cls,l,v])=>'<div class="tr-reportrow '+cls+'"><b>'+l+'</b><div><strong>'+esc(v.title)+'</strong><p>'+esc(v.reason||v.text)+'</p></div></div>').join('')+'</div></details>';
}
function offer(i){return '<div class="tr-offer"><small>顾宁的交付方案</small><strong>验收清单 ＋ 交付范围说明</strong><p>'+esc(i?.proposal?.note||REPORT_SCOPE)+'</p><b>交付日 12 月 4 日　·　验收人 林可</b></div>'}
function customerThread(answered){
 const a='<div class="tr-post mine" data-author="shen">'+av(ME,28)+'<div class="tr-post-content"><div class="tr-by"><strong>沈悦</strong><small>你</small></div><p>'+esc(requestText)+'</p></div></div>';
 const b='<div class="tr-post npc" data-author="customer"><span class="fallback-av" style="width:28px;height:28px">'+icon('users',16)+'</span><div class="tr-post-content"><div class="tr-by"><strong>'+esc(customerName)+'</strong><small>模拟客户</small></div><p>'+esc(replyText)+'</p></div></div>';
 return '<div class="tr-chatcap">'+icon('message',14)+' 客户私聊 · 模拟企业微信</div><div class="tr-feed tr-ext" aria-label="与客户的对话">'+a+(answered?b:'')+'</div>';
}
function panel(){
 const t=s.state,i=item();
 if(waiting[t]){
   let proof=t==='await-customer'?customerThread(false):'';
   if(t==='await-review')proof='<div class="tr-attachment">'+icon('document',16)+' '+esc(i?.deliverable?.name||'客户验收资料包')+' · 已交林可验收</div>';
   return proof+'<div class="tr-wait" role="status">'+esc(waiting[t])+'…</div>';
 }
 if(t==='start')return ask('你的下一步','<p>使用统一入口 <code>@Agent</code> 把这段对话建成事项，Router 会自动分配独立事项域 Worker 跟进两份材料。</p><div class="tr-command">@Agent 建项：客户验收资料交接</div>'+actions(button('start','发送 @Agent 建项指令')));
 if(t==='offer'||t==='revised')return ask('等你确认',offer(i)+actions(button('accept','接受顾宁的方案'),...(t==='offer'?[button('amend','请补充验收标准',true)]:[])));
 if(t==='partial')return ask('你的跟进','<p>林可约定两份齐备后验收。这条“发给您了”只说明顾宁发出了清单。</p>'+actions(button('wait-pack','等材料齐备，不催回执'),button('ask-progress','问顾宁范围说明的进度',true)));
 if(t==='blocked')return daily()+ask('需要你出面','<p>客户能修改资料夹权限。你可以替顾宁说明需要编辑的内容，让她继续补齐范围说明。</p>'+actions(button('contact','向客户申请编辑权限')));
 if(t==='customer')return ask('你的客户消息',customerThread(true)+'<p>把这条原话同步给团队，顾宁就能重新试一下。</p>'+actions(button('relay','把客户回复同步到事项')));
 if(t==='done'){const r=w.LimuSpace.fromModel(M),h=i?.history||[],ok=h.filter(v=>v.actor==='lin').at(-1);return '<div class="tr-decision"><div class="tr-actionlabel">'+icon('circlecheck',16)+' 已归档</div><h3>客户验收资料交接已完成</h3><p>顾宁提交了两份材料，林可完成验收。现在可以进入真实的 J3 跨部门工作台继续体验。</p><div class="tr-stats"><div><b>'+s.beforeDone+' → '+r.counts.done+'</b><small>练习空间已完成事项</small></div><div><b>林可</b><small>验收人'+stampDate(ok?.time)+'</small></div></div><div class="tr-actions"><button type="button" class="tr-button" data-page="space">进入 J3 跨部门工作台 →</button><button type="button" class="tr-button tr-alt" data-page="tour">再看双视角脱敏演练</button></div></div>'}
 return '';
}
function evidence(){
 const i=item(),list=i?.history||[];return '<details class="tr-details" '+(detailsOpen?'open':'')+'><summary>'+icon('link',15)+' 查看事项记录 <span>'+icon('down',14)+'</span></summary><div class="tr-evidence">'+(list.length?list.map(x=>'<div class="tr-log"><b>'+esc(people[x.actor]?.[0]||'事项 Agent')+'</b><small>'+esc(x.time)+'</small><p>'+esc(x.text)+'</p></div>').join(''):'<p>建项后，这里会保留每位参与人亲自作出的约定。</p>')+'</div></details>';
}
function rightSide(){
 const ix=phase[s.state],i=item();return '<aside class="tr-side"><section class="tr-route"><h3>交接进度</h3><ol>'+path.map((x,n)=>'<li class="'+(n<ix?'passed':n===ix?'at':'')+'"><i>'+(n<ix?icon('check',12):n+1)+'</i><span>'+esc(x)+'</span>'+(n===ix?'<em>进行中</em>':'')+'</li>').join('')+'</ol></section>'+
 '<section class="tr-agent"><div class="tr-agenthead"><i>'+icon('bot',18)+'</i><span><small>事项专属 Agent</small><strong>'+esc(i?.title||'等待在频道建项')+'</strong></span></div>'+(i?'<div class="tr-key"><span>事项状态</span><b>'+esc(i.status)+'</b></div><div class="tr-key"><span>交付负责人</span><b>'+esc(i.owner?people[i.owner][0]:'尚未约定')+'</b></div><p>沈悦、顾宁、林可可见事项和专属 Agent。</p>':'<p>发出建项指令后，相关人会看到同一条事项回执。</p>')+'</section>'+
 '<section class="tr-save"><div class="tr-note">'+icon('lock',14)+'<span>独立练习，离开后可以继续。不会改动主工作区。</span></div>'+(askReset?'<p>要清除这次练习并从频道原话开始吗？</p>'+button('reset-confirm','确认重新开始',true)+button('reset-back','继续本次练习',true):button('reset','重新练习',true))+'</section></aside>';
}
function frame(ctx,options={}){
 clearTimeout(timer);timer=null;lastHost=ctx;
 const old=ctx.main.querySelector('.tr-feed'),readFrom=old&&old.scrollHeight-old.scrollTop-old.clientHeight>45&&!options.follow?old.scrollTop:null;
 const st=s.state,ix=phase[st],root=ctx.main;
 ctx.main.innerHTML='<div class="tour-page" data-state="'+esc(st)+'"><header class="tr-hero"><div class="tr-eyebrow"><i></i>GUIDED WORKSPACE</div><div class="tr-title"><div><h1>客户验收资料交接</h1><p>你是客户对接人沈悦。顾宁负责交付，林可负责验收，他们会自动回应。</p></div><span class="tr-isolated">'+icon('lock',13)+' 独立练习空间</span></div><div class="tr-meter" aria-label="已完成 '+ix+' 个环节">'+path.map((_,k)=>'<i class="'+(k<ix?'passed':k===ix?'at':'')+'"></i>').join('')+'</div></header>'+
 '<div class="tr-grid"><section class="tr-stage"><div class="tr-stagetop"><span class="tr-stepno">'+(st==='done'?'交接完成':'环节 '+(ix+1)+' / 6')+'</span><span class="tr-current">'+av(ME,24)+' 你 · 沈悦</span></div><div class="tr-body"><h2>'+esc(stepHead[st])+'</h2>'+feed()+panel()+'<div class="tr-alert" role="status">'+esc(error)+'</div>'+(error&&waiting[st]?button('retry','重试自动回应',true):'')+'</div>'+evidence()+'</section>'+rightSide()+'</div></div>';
 const feedBox=root.querySelector('.tr-feed');feedBox.scrollTop=readFrom??feedBox.scrollHeight;
 const target=root.querySelector('[name="target"]');if(target)target.onchange=()=>{s.agent=target.value==='空间'?'空间':'个人';save();frame(ctx);root.querySelector('[name="target"]')?.focus({preventScroll:true})};
 const details=root.querySelector('.tr-details');details.ontoggle=()=>{if(details.isConnected)detailsOpen=details.open};
 root.querySelectorAll('[data-ta]').forEach(b=>{b.onclick=()=>action(ctx,b.dataset.ta)});
 if(waiting[st]&&!error&&!askReset)schedule(ctx,st);
}
function schedule(ctx,expected){
 const node=ctx.main.querySelector('.tour-page');timer=setTimeout(()=>{
   if(!node.isConnected||document.hidden||s.state!==expected||askReset)return;
   try{s.state=advanceAutomatic();save()}catch(e){error=e.message}
   frame(ctx);
 },expected==='await-review'?1150:780);
}
function action(ctx,k){
 try{
   if(k==='reset'){askReset=true;error='';frame(ctx);return}
   if(k==='reset-back'){askReset=false;frame(ctx);return}
   if(k==='reset-confirm'){reset();frame(ctx,{follow:true});return}
   if(k==='retry'){error='';frame(ctx);return}
   if(askReset)return;
   const st=s.state,id=s.itemId;
   if(k==='start'&&st==='start'){
     const r=once(ME,'create','send',C,'@Agent 建项：'+TITLE,{sourceIds:s.original,title:TITLE,nominated:'gu',reviewer:'lin',participants:[ME,'gu','lin']});s.itemId=r.itemId;add(r.id,r.receiptId);s.state='await-offer';
   }else if(k==='amend'&&st==='offer'){
     const note='请把验收标准写清楚，清单要和范围说明逐项对应。';
     once(ME,'ask-revision','negotiate',id,note);const mid=post(ME,'revision-message',note);add(mid);source('revision-source',mid);s.amended=true;s.state='await-revision';
   }else if(k==='accept'&&(st==='offer'||st==='revised')){
     once(ME,'accept-offer','accept',id);add(post(ME,'accept-message','我确认这个约定。两份都齐了，再请林可验收。'));s.state='await-send';
   }else if((k==='wait-pack'||k==='ask-progress')&&st==='partial'){
     s.approach=k==='wait-pack'?'wait':'ask';
     if(k==='ask-progress'){const mid=post(ME,'ask-progress','顾宁，范围说明还差哪些？有需要我找客户协调的地方吗？');add(mid);source('source-progress',mid)}
     else once(ME,'wait-for-package','commentItem',id,'记下清单已发送。按约定等材料齐备后再申请验收，无需林可单独回执。');
     s.state='await-block';
   }else if(k==='contact'&&st==='blocked'){
     once(ME,'contact-customer','commentItem',id,'已联系客户申请顾宁的资料夹编辑权限，等待答复。');
     add(post(ME,'contact-message','我来联系客户开通编辑权限，有消息在这里同步。'));s.state='await-customer';
   }else if(k==='relay'&&st==='customer'){
     const mid=once(ME,'relay-customer-message','importSource',C,{platform:'企业微信',author:customerName,text:replyText}).id;add(mid);source('source-customer-reply',mid);s.state='await-files';
   }else return;
   error='';save();frame(ctx,{follow:true});
 }catch(e){error=e.message;frame(ctx)}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&lastHost?.main?.querySelector('.tour-page')&&waiting[s?.state])frame(lastHost)});
w.LimuTour={render(ctx){init(ctx);frame(ctx)},getProgress(){return s?{phase:phase[s.state],state:s.state,itemId:s.itemId,identity:ME}:null}};
})(window);

