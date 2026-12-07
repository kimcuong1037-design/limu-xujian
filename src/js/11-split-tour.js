/* One playable identity. The public item panel is an observer, with its own display state only. */
(function (host) {
'use strict';
const {esc:e,icon:ic,av}=host.LimuUI;
const steps=['清单发出','协调阻塞','核验与交付','验收归档'];
let flow,ctx,selected,timer=null;
const visible=()=>ctx?.getState().page==='tour'&&!!ctx.main.querySelector('.split-tour');
function state(){return flow.get()}
function stage(s){
 if(s.phase==='done')return 3;
 if(s.phase==='delivered'||s.canVerify||s.phase==='answered')return 2;
 return s.phase==='opening'?0:1;
}
function head(s){const i=stage(s);return '<header class="sp-demohead"><div class="sp-title"><small class="sp-kicker">'+ic('compass',15)+' 手把手演示 · 双视角</small><h1>一份清单发出之后</h1><p>顾宁负责交付，沈悦对接客户。你始终是沈悦，两边可以对照着看。</p></div><img class="sp-handoff-ink" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNjYgNTYiIGZpbGw9Im5vbmUiPgogPHRpdGxlPuS6i+mhueivt+axguS4juS4quS6uuiNieeovzwvdGl0bGU+CiA8ZyBzdHJva2U9IiMzNTMyM2UiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+CiAgPGcgdHJhbnNmb3JtPSJyb3RhdGUoLTggMzMgMjcpIiBzdHJva2Utd2lkdGg9IjEuOSI+CiAgIDxwYXRoIGQ9Im0xNiAxMiAyOC0xIDcgOHYyNmwtMzUgMnoiIGZpbGw9IiNhZTg3ZmYiLz4KICAgPHBhdGggZD0iTTEzIDhoMjZsOCA4djI1SDEzeiIgZmlsbD0iI2ZmZiIvPjxwYXRoIGQ9Ik0zOSA4djloOCIgZmlsbD0iI2VjZTJmZiIvPgogICA8cGF0aCBkPSJNMTkgMTdoMTJtLTEyIDVoMTgiIHN0cm9rZS13aWR0aD0iMS43Ii8+PHBhdGggZD0iTTE5IDI4aDV2NWgtNXoiIHN0cm9rZT0iIzc5NDlmNSIgZmlsbD0iI2U0ZDVmZiIvPjxwYXRoIGQ9Ik0yOSAzMGgxMCIgc3Ryb2tlLXdpZHRoPSIxLjUiLz4KICA8L2c+CiAgPHBhdGggZD0iTTU0IDMxYzE1IDcgMjEgNCAyNC00IDMtOC00LTEyLTgtOC01IDYgMTIgMTYgMzIgNiIgc3Ryb2tlLXdpZHRoPSIxLjUiIHN0cm9rZS1kYXNoYXJyYXk9IjIuNSAzLjgiLz4KICA8cGF0aCBkPSJtMTAwIDIwIDUgNC00IDYiIHN0cm9rZS13aWR0aD0iMS43Ii8+CiAgPGcgdHJhbnNmb3JtPSJyb3RhdGUoNiAxMzEgMzApIiBzdHJva2Utd2lkdGg9IjEuOSI+CiAgIDxwYXRoIGQ9Ik0xMTcgMTFoMjVsNyAzdjIycTAgNS01IDVoLTE3bC04IDZ2LTdoLTRxLTUgMC01LTVWMTdxMC02IDctNloiIGZpbGw9IiM1NGViOWIiLz4KICAgPHBhdGggZD0iTTExNSA4aDI0cTcgMCA3IDZ2MThxMCA1LTYgNWgtMTZsLTggNnYtN2gtNHEtNCAwLTQtNFYxNXEwLTcgNy03WiIgZmlsbD0iI2ZmZiIvPgogICA8cGF0aCBkPSJtMTE2IDE4IDIgMiA0LTUiIHN0cm9rZT0iIzA2ODA1MiIgc3Ryb2tlLXdpZHRoPSIyLjMiLz48cGF0aCBkPSJNMTI2IDE4aDExbS0yMSA4aDE3IiBzdHJva2Utd2lkdGg9IjEuNyIvPgogIDwvZz4KICA8cGF0aCBkPSJtMTUxIDggMi0zbTIgNyA0LTEiIHN0cm9rZS13aWR0aD0iMS4zIi8+CiA8L2c+Cjwvc3ZnPgo=" width="154" height="52" alt=""><ol class="sp-steps" aria-label="资料交接进度">'+steps.map((label,k)=>'<li class="sp-step '+(k<i?'passed':k===i?'at':'')+'"'+(k===i?' aria-current="step"':'')+'><i>'+(k<i?ic('check',12):k+1)+'</i><span>'+label+'</span></li>').join('')+'</ol></header>';}
function guidance(s){
 const open=s.requests.filter(q=>q.status==='open').length;
 let label,detail,button='';
 if(s.phase==='opening'){label='清单已发出，还差一份范围说明';detail='双方约定两份齐备后一起验收，沈悦无需回复“收到”。点击右侧按钮触发权限阻塞，亲手体验私域脱敏拍板。';button='<button class="sp-btn sp-primary" type="button" data-sp-action="advance">'+ic('play',14)+'触发权限阻塞 · 开始 90 秒演练</button>'}
 else if(s.phase==='done'){label='演练完成！林可已验收归档';detail=open?'另一个事项还有一条脱敏草稿可顺手发送，也可以直接进入真实的 J3 跨部门工作台。':'你已走完「私域脱敏 → 拍板发送 → 实测解锁 → 验收」全流程，下一步进入 J3 跨部门工作台！';button='<button class="sp-btn sp-primary" type="button" data-page="space">'+ic('arrow',14)+'进入 J3 跨部门工作台</button>'}
 else if(s.phase==='delivered'){label='顾宁已实测权限，提交了两份材料';detail='林可正在按约定验收。你可以在左侧查看顾宁的核验记录。'}
 else if(s.canVerify||s.phase==='answered'){label='脱敏答复已公开，顾宁正在实测权限';detail='只有顾宁实际打开资料夹并保存文件后，事项域 Worker 才会解除阻塞。'}
 else {label='事项域 Worker 发来了协调请求';detail=open>1?'右侧已默认展开私人依据并用删除线标出被屏蔽的敏感句。核对后点击确认发送（或勾选批量发送）。':'还有一条请求等你拍板，发送后可在左侧原问题下查看公开结果。'}
 return '<section class="sp-toolbar" aria-label="本环节指引"><span class="sp-stage-icon">'+ic(s.phase==='done'?'circlecheck':s.phase==='opening'?'flag':'compass',19)+'</span><div role="status" aria-live="polite"><strong>'+e(label)+'</strong><p>'+e(detail)+'</p></div>'+button+'</section>';
}
function reqMarkup(q){
 const answered=q.status==='answered';
 return '<section class="sp-request" data-split-req="'+e(q.id)+'" tabindex="-1" aria-label="事项域 Worker 的公开请求"><div class="sp-msg-meta"><span class="sp-agent-icon">'+ic('bot',17)+'</span><b>事项域 Worker</b><small>向沈悦提问</small><span class="sp-status '+(answered?'good':'warn')+'">'+(answered?'已答复':'待答复')+'</span></div><p><b class="sp-mention">@沈悦</b> '+e(q.question)+'</p>'+q.publicReplies.map(r=>'<div class="sp-reply"><div class="sp-msg-meta">'+av('shen',22)+'<b>沈悦</b><small>已授权脱敏公开回复</small><time>'+e(r.time)+'</time></div><p>'+e(r.text)+'</p></div>').join('')+'</section>';
}
function origin(s,it){
 const refs=it.sources||[],src=refs.map(r=>s.model.messages[r.channel]?.find(m=>m.id===r.messageId)).find(m=>m&&!m.kind);
 const agreement=it.proposal?.note;if(!src||!agreement)return '';
 const accepted=it.history.find(h=>h.actor==='shen'&&h.text.includes('接受'));
 return '<details class="sp-origin"><summary>'+ic('link',13)+'回看建项与交付约定</summary><p><b>'+e(s.model.members[src.author]?.name||'成员')+' · 频道原话</b>'+e(src.text)+'</p><p><b>顾宁 · 交付方案</b>'+e(agreement)+'</p>'+(accepted?'<p><b>沈悦 · 已确认</b>'+e(accepted.text)+'</p>':'')+'</details>';
}
function left(s){
 const isMain=selected!==s.secondaryItem?.id,it=isMain?s.item:s.secondaryItem;
 const reqs=s.requests.filter(q=>q.itemId===it.id),first=reqs[0],verified=s.verification?.status==='passed'||['delivered','done'].includes(s.phase);
 const status=isMain?(s.phase==='done'?'已验收':verified?'待验收':s.phase==='opening'?'进行中':'权限阻塞'):(it.status||'待验收');
 const goal=isMain?'交齐验收清单和范围说明，由林可验收。':(it.description||'校对试用说明，由林可试读验收。');
 const gu=(text,meta)=>'<div class="sp-msg"><div class="sp-msg-meta">'+av('gu',24)+'<b>顾宁</b><small>'+e(meta)+'</small></div><p>'+e(text)+'</p></div>';
 const available=s.phase!=='opening'&&s.secondaryItem?[s.item,s.secondaryItem]:[s.item];
 const tabs=available.length>1?'<div class="sp-itemtabs" aria-label="选择查看的事项">'+available.map(item=>'<button type="button" data-split-item="'+e(item.id)+'" aria-pressed="'+(it.id===item.id)+'">'+ic('items',13)+e(item.id===s.item.id?'验收资料':'试用说明')+'</button>').join('')+'</div>':'';
 let history='';
 if(isMain){
   history=gu('验收清单已发给您了，范围说明还没齐。','发送方记录');
   if(first) history+='<div class="sp-event">'+ic('lock',14)+' 顾宁打开客户资料夹时，发现只有查看权限。</div>';
 } else {const source=s.model.messages.design.find(m=>m.id==='guide1');if(source)history=gu(source.text,'关联的频道原话');}
 if(isMain&&verified)history+='<div class="sp-reply sp-verification"><div class="sp-msg-meta">'+av('gu',22)+'<b>顾宁</b><small>实测记录</small></div><p>'+e(s.verification?.evidence||'已重新打开资料夹，成功创建并保存测试文件。')+'</p></div><div class="sp-event">'+ic('document',14)+' 验收清单、范围说明已一并提交给林可。</div>';
 if(isMain&&s.phase==='done')history+='<div class="sp-msg sp-completed"><div class="sp-msg-meta">'+av('lin',24)+'<b>林可</b><small>验收人</small></div><p>两份资料齐全，验收通过。</p></div>';
 const feed=first&&isMain?'<div class="sp-recent">'+reqs.map(reqMarkup).join('')+'</div>'+history:history+reqs.map(reqMarkup).join('');
 return '<article class="sp-pane sp-left" id="split-public" aria-label="顾宁的事项域视角"><header class="sp-panehead sp-pane-head"><div class="sp-person sp-who">'+av('gu',36)+'<div><small>观察视角 · 交付负责人顾宁</small><h2>顾宁看到的事项域</h2></div></div><span class="sp-badge">'+ic('eye',13)+'👥 事项域 · 仅 3 人可见</span></header><div class="sp-content">'+tabs+'<section class="sp-item-card"><div class="sp-itemline"><small>'+ic('items',13)+' 当前事项</small><span class="sp-status '+(s.phase==='done'&&isMain?'good':isMain&&first&&!verified?'warn':'')+'">'+e(status)+'</span></div><h3>'+e(it.title)+'</h3><p>'+e(goal)+'</p><div class="sp-people">'+ic('users',14)+' 沈悦、顾宁、林可</div></section><section class="sp-thread"><div class="sp-sectionhead"><b>'+ic('thread',16)+' 事项讨论</b><small>敏感私聊绝不出现在这里</small></div>'+feed+'</section>'+(isMain?origin(s,it):'')+'</div></article>';
}
function foot(){return '<footer class="sp-notes"><span>'+ic('lock',14)+' Step 2 独立演练 · 进度自动保存</span><button type="button" class="sp-link" data-page="solo">'+ic('play',13)+'从频道建项走一遍</button><button type="button" class="sp-link" data-sp-action="reset">'+ic('reload',13)+'重新演练</button><button type="button" class="sp-btn sp-primary" data-page="space">Step 3：进入 J3 跨部门工作台 →</button></footer>';}
function scrollPanel(el){if(!el)return;el.scrollIntoView({block:'nearest',behavior:'instant'});el.focus({preventScroll:true});}
function follow(id){if(!visible())return;const s=state(),req=s.requests.find(q=>q.id===id);if(!req)return;selected=req.itemId;redrawPublic(s);
 const el=Array.from(ctx.main.querySelectorAll('[data-split-req]')).find(n=>n.dataset.splitReq===id);if(el){el.classList.add('sp-match');scrollPanel(el);}}
function redrawPublic(s){const n=ctx.main.querySelector('#split-public');if(n)n.outerHTML=left(s);}
function paint(localOnly=false){
 if(!visible())return;
 const s=state(),root=ctx.main.querySelector('.split-tour');
 root.dataset.phase=s.phase;
 root.querySelector('.sp-top-slot').innerHTML=head(s)+guidance(s);
 redrawPublic(s);
 if(!localOnly){
   root.querySelector('#split-private').outerHTML=host.LimuSplitInbox.html(s);
   host.LimuSplitInbox.bind(root,flow,{refresh:()=>paint(false),notify:ctx.toast,follow});
 }
 schedule();
}
function schedule(){
 clearTimeout(timer);timer=null;if(!visible()||document.hidden)return;
 const s=state(),op=s.canVerify?'verifyAndDeliver':s.canReview?'review':null;
 if(!op)return;
 timer=setTimeout(()=>{if(visible()&&!document.hidden){const r=flow[op]();if(r.ok)paint(true);else ctx.toast(r.error||'无法继续演示。')}},op==='review'?3100:2900);
}
function resetDialog(){
 const mount=ctx.openModal('重新开始双视角演示','<h3 class="modal-h">从“清单已发出”重新开始？</h3><p class="lead">将清除本次双视角演示的草稿和答复。主工作区及从频道建项的练习会保留。</p><div class="modal-actions"><button class="button" data-sp-reset-back>保留进度</button><button class="button primary" data-sp-reset-ok>重新开始</button></div>');
 mount.querySelector('[data-sp-reset-back]').onclick=ctx.closeModal;
 mount.querySelector('[data-sp-reset-ok]').onclick=()=>{clearTimeout(timer);flow.reset();selected=null;ctx.closeModal();render(ctx);window.scrollTo({top:0,behavior:'instant'});ctx.toast('双视角演示已重新开始');};
}
function render(context){
 ctx=context;if(!flow)flow=host.LimuSplitFlow.open(ctx.model);const s=state();
 if(!selected||s.phase==='opening')selected=s.item.id;
 ctx.main.innerHTML='<section class="split-tour" data-phase="'+e(s.phase)+'"><div class="sp-top-slot">'+head(s)+guidance(s)+'</div><nav class="sp-jump" aria-label="页内定位"><button type="button" data-sp-jump="split-public">'+ic('items',14)+'事项管理</button><button type="button" data-sp-jump="split-private">'+ic('lock',14)+'我的个人 Agent</button></nav><div class="sp-layout">'+left(s)+host.LimuSplitInbox.html(s)+'</div>'+foot()+'</section>';
 const root=ctx.main.querySelector('.split-tour');
 host.LimuSplitInbox.bind(root,flow,{refresh:()=>paint(false),notify:ctx.toast,follow});
 root.onclick=evt=>{const b=evt.target.closest('button');if(!b)return;
 if(b.dataset.splitItem){selected=b.dataset.splitItem;redrawPublic(state());Array.from(root.querySelectorAll('[data-split-item]')).find(el=>el.dataset.splitItem===selected)?.focus({preventScroll:true});}
 else if(b.dataset.spAction==='advance'){const r=flow.advance();if(!r.ok)return ctx.toast(r.error);paint();ctx.toast('事项域 Worker 已提问，个人私域为你准备了两条脱敏草稿');}
 else if(b.dataset.spAction==='reset')resetDialog();
 else if(b.dataset.spJump){const target=document.getElementById(b.dataset.spJump);target?.setAttribute('tabindex','-1');scrollPanel(target);}
 };
 schedule();
}
document.addEventListener('visibilitychange',()=>{if(visible())schedule()});
host.LimuSplitTour={render,get:()=>flow?state():undefined};
})(window);

