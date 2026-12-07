/* Personal Worker Action Inbox. Draft edits are private; only explicit send controls write public replies. */
(function(host){
'use strict';
const LIMIT=1200;
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(k,size=16)=>host.LimuUI.icon(k,size),avatar=(id,size)=>host.LimuUI.av(id,size);
const list=a=>Array.isArray(a)?a:[];
let activeKey='',writing=new Map(),ownBuffers=new Map(),batchReview=null,focusMark=null;
function entryScope(key){
 if(activeKey===key)return;activeKey=key;writing=new Map();ownBuffers=new Map();batchReview=null;focusMark=null;
 try{const x=JSON.parse(host.sessionStorage.getItem(key)||'{}');if(Array.isArray(x.active)&&Array.isArray(x.buffers)){writing=new Map(x.active);ownBuffers=new Map(x.buffers);}}catch(_){}
}
function saveOwn(){try{host.sessionStorage.setItem(activeKey,JSON.stringify({active:[...writing],buffers:[...ownBuffers]}));}catch(_){}}
function lookup(s){const drafts=list(s.drafts||s.right?.drafts),reqs=list(s.requests||s.right?.requests),byReq=new Map(reqs.map(q=>[q.id,q]));return {drafts,reqs,byReq,ready:drafts.filter(d=>d.status==='ready'&&byReq.get(d.requestId)?.status==='open')};}
const title=(d,q)=>q?.itemTitle||d?.target||'关联事项';
function target(d,q){return q?.agentLabel||d?.recipient||title(d,q)+' · 事项域 Worker';}
function btn(act,text,opts={}){const {id='',cls='sp-secondary',ic='',disabled=false,aria=''}=opts;return '<button type="button" class="sp-btn '+e(cls)+'" data-inbox="'+e(act)+'"'+(id?' data-id="'+e(id)+'"':'')+(disabled?' disabled':'')+(aria?' aria-label="'+e(aria)+'"':'')+'>'+(ic?icon(ic,14):'')+e(text)+'</button>';}
function renderEvidenceText(a){
 const full=String(a.text||''), red=String(a.redacted||'');
 if(!red || !full.includes(red)) return e(full);
 const idx=full.indexOf(red);
 return e(full.slice(0,idx))+'<del class="sp-redacted" title="个人私域 Worker 已脱敏屏蔽，不会写入共享事项">'+e(red)+'</del><span class="sp-redacted-tag">已脱敏屏蔽</span>'+e(full.slice(idx+red.length));
}
function personalSource(d,workspace,who,index=0){
 const a=d.privateSource;if(!a)return '';
 const isPrivate=a.visibility!=='shared';
 const openAttr=(index===0 || !!a.redacted)?' open':'';
 return '<details class="sp-basis"'+openAttr+'><summary>'+icon(isPrivate?'lock':'link',13)+'<span>'+(isPrivate?'个人私域依据（已自动脱敏）':'草稿关联依据')+'</span><small>'+e(isPrivate?'仅 '+who+' 可见':'事项关联来源')+'</small>'+icon('down',13)+'</summary><div class="sp-basis-content"><b>'+e(a.author||'事项记录')+'</b><small> · '+e(a.platform||'已授权来源')+'</small><blockquote>'+renderEvidenceText(a)+'</blockquote><p>'+e(a.redacted?'划掉的敏感信息仅保留在你的个人私域中，点击发送时绝不会进入共享事项或空间日报。':'这段依据用于拟稿，发送时只公开你确认的正文。')+'</p></div></details>';
}
function verifyPanel(q){
 return '<section class="sp-block-choice" aria-label="核验结果"><strong>'+icon('check',14)+'请实测后记录核验结论</strong><p>实测通过后解除阻塞；若仍无法推进，则退回协调人补充条件。</p><div class="sp-block-buttons">'+btn('verify-pass','核验通过，解除阻塞',{id:q.id,cls:'sp-primary',ic:'check'})+btn('verify-return','仍受阻，退回协调',{id:q.id,cls:'sp-secondary',ic:'flag'})+'</div><div data-inbox-verify-box hidden><label>实测核验依据<textarea rows="2" maxlength="1200" data-inbox-verify-evidence placeholder="写明实际测试的内容、结果或仍缺的条件。"></textarea></label><div class="sp-block-buttons">'+btn('confirm-verify','确认记录核验结果',{id:q.id,cls:'sp-primary',disabled:true})+btn('cancel-verify','取消',{id:q.id,cls:'sp-link'})+'</div></div></section>';
}
function draftCard(d,q,index,workspace,who,s){
 const unsupported=workspace&&!d.privateSource&&!d.originalText,manual=writing.has(q.id),value=String(manual?writing.get(q.id):d.text??''), dest=target(d,q),subject=title(d,q);
 const members=s.model?.members||{},item=s.model?.items?.find(i=>i.id===q.itemId);
 const isCoord=workspace&&q.blockerAction==='coordinate';
 const verifierId=item?.blocker?.verifier||item?.owner||d.verifier||'';
 const verifierName=members[verifierId]?.name||'核验人';
 const verifierPicker=isCoord&&!verifierId?'<div class="sp-block-choice"><label>指定核验人<select data-inbox-verifier><option value="">请选择核验人</option>'+list(item?.participants).map(id=>'<option value="'+e(id)+'">'+e(members[id]?.name||id)+'</option>').join('')+'</select></label></div>':'';
 const actionButtons=isCoord
   ? '<div class="sp-dual-btns">'+
     btn(manual?'send-own-reply':'send-one-reply','仅同步最新进展',{id:manual?q.id:d.id,cls:'sp-secondary',ic:'message',disabled:!value.trim()})+
     btn(manual?'send-own-handoff':'send-one-handoff','已解决，转交'+verifierName+'核验',{id:manual?q.id:d.id,cls:'sp-primary',ic:'send',disabled:!value.trim()})+
     '</div>'
   : btn(manual?'send-own':'send-one',manual?'确认发送我的回复':'确认发送脱敏草稿',{id:manual?q.id:d.id,cls:'sp-primary',ic:'send',disabled:!value.trim()});
 return '<article class="sp-draft-card'+(d.selected&&!manual?' selected':'')+'" data-draft="'+e(d.id)+'" data-request="'+e(q.id)+'"><div class="sp-draft-top"><label class="sp-draft-check"><input type="checkbox" data-select-draft="'+e(d.id)+'" aria-label="选中'+e(subject)+'的草稿" '+(d.selected&&!manual?'checked ':'')+(manual?'disabled':'')+'><span class="sp-draft-tag">待我拍板</span></label><span class="scope-badge scope-private">🔒 个人私域 · 仅'+e(who)+'可见</span></div>'+
 '<h3 class="sp-destination">'+e(subject)+'</h3><div class="sp-question"><div>'+icon('message',14)+'<b>'+e(dest)+'</b><small>定向提问</small></div><p>'+e(q.question||d.question)+'</p>'+btn('follow','定位公开请求',{id:q.id,cls:'sp-link',ic:'link'})+'</div>'+
 personalSource(d,workspace,who,index)+'<div class="sp-draft-label"><label for="sp-write-'+e(d.id)+'">'+e(manual?'我自己写的公开回复':unsupported?'暂无私域依据，请补充你核实的信息':'个人私域 Worker 拟好的脱敏草稿')+'</label>'+btn(manual?'use-draft':'use-own',manual?'改用草稿':'自己写回复',{id:d.id,cls:'sp-link',ic:'switch'})+'</div>'+
 '<div class="'+(manual?'sp-own':'sp-writebox')+'"><textarea class="sp-textarea" id="sp-write-'+e(d.id)+'" rows="3" maxlength="'+LIMIT+'" data-'+(manual?'own':'draft')+'-input="'+e(manual?q.id:d.id)+'" aria-label="'+e((manual?'我的公开回复':'可编辑草稿')+' · '+subject)+'" '+(manual||unsupported?'placeholder="写下你确认可以公开的答复。"':'')+'>'+e(value)+'</textarea></div>'+
 verifierPicker+
 '<div class="sp-draft-actions"><small class="sp-send-to">'+icon('thread',13)+'<span>写回 <b>'+e(subject)+'</b>'+(list(d.recipients).length?' · '+e(d.recipients.join('、'))+'可见':'')+'</span></small>'+actionButtons+'</div>'+(workspace&&q.blockerAction==='verify'?verifyPanel(q):'')+'<p class="sp-inbox-error" data-error="'+e(d.id)+'" role="status" hidden></p></article>';
}
const stamp=(ds,workspace)=>JSON.stringify(ds.map(d=>workspace?[d.id,d.text,d.intent||'reply',d.verifier||null]:[d.id,d.text]));
function batch(state,workspace=false){
 const {ready,byReq}=lookup(state),sel=ready.filter(d=>d.selected&&!writing.has(d.requestId)),n=sel.length,blank=sel.some(d=>!String(d.text||'').trim());if(ready.length<2)return '';
 const pending=batchReview&&batchReview===stamp(sel,workspace)&&n>0&&!blank;
 return '<div class="sp-batch" aria-label="批量授权"><div class="sp-batch-head"><div><strong>批量发送</strong><small data-selected-count="'+n+'">已选 '+n+' / '+ready.length+' 条</small></div>'+
 (pending?'':btn('review-batch','核对并发送'+(n?' '+n+' 条':''),{disabled:n===0||blank,cls:'sp-secondary',ic:'check'}))+'</div>'+
 (pending?'<div class="sp-batch-confirm" role="group" aria-label="核对所选公开答复"><p>请核对每条答复的去向和正文。</p><ul>'+sel.map(d=>'<li><b>'+e(title(d,byReq.get(d.requestId)))+'</b><p>'+e(d.text)+'</p></li>').join('')+'</ul><div class="sp-draft-actions">'+btn('back-batch','返回修改',{cls:'sp-secondary'})+btn('send-batch','确认发送 '+n+' 条',{cls:'sp-primary',ic:'send'})+'</div></div>':'')+
 (blank?'<p>选中的草稿有空白回复，请先补全或取消勾选。</p>':'')+'</div>';
}
function monitor(){return '<section class="sp-watch"><div>'+icon('eye',16)+'<strong>个人私域 Worker 在留意什么</strong></div><p>仅读取你已授权的私聊与指向你的事项请求。敏感信息会自动脱敏剥离，未获你点击发送绝不公开。</p></section>';}
function history(s,workspace=false){const {drafts,reqs}=lookup(s),answered=reqs.filter(q=>q.status==='answered');if(!answered.length)return '';
 return '<section class="sp-inbox-history"><div class="sp-inbox-meta"><b>本次已处理</b><small>'+answered.length+' 条</small></div>'+answered.map(q=>{
   const d=drafts.find(d=>d.requestId===q.id),reply=list(q.publicReplies).at(-1);
   let label=d?.status==='obsolete'?'已自行回复，原草稿已失效':'答复已写回事项请求';
   if(workspace){const b=s.model?.items?.find(i=>i.id===q.itemId)?.blocker;
     label=({'blocker-cleared':'已记录核验通过，阻塞已解除','blocker-returned':'已记录仍然受阻，并退回协调人','blocker-handoff':'已转交核验人实测核验'})[reply?.kind]||label;
     if(b?.requestId===q.id&&b.nextActor===s.identity)label+=b.phase==='verify'?' · 仍待你核验':' · 仍待你协调';
   }
   return '<div class="sp-done-note" data-inbox-done="'+e(q.id)+'"><div>'+icon('circlecheck',15)+'<strong>'+e(title(d,q))+'</strong></div><small>'+e(label)+'</small>'+(reply?'<p>'+e(reply.text)+'</p>':'')+btn('follow','查看公开线程',{id:q.id,cls:'sp-link',ic:'link'})+'</div>';}).join('')+'</section>';
}
function html(s,options={}){
 const workspace=options.workspace===true,me=s.identity||'shen',who=s.model?.members?.[me]?.name||'沈悦',role=s.model?.members?.[me]?.role||'成员';
 entryScope(workspace?'xujian.workspace.private-editor.v2.'+me:'xujian.split.solo.private-editor.v2');
 const {ready,byReq,reqs}=lookup(s);
 if(!reqs.length&&s.phase==='opening'){writing.clear();ownBuffers.clear();batchReview=null;saveOwn();}
 const f=host.document?.activeElement;focusMark=f?.matches?.('#split-private textarea')?{id:f.id,start:f.selectionStart,end:f.selectionEnd,top:f.scrollTop}:null;
 if(workspace&&options.compact&&!ready.length&&!reqs.filter(q=>q.status==='answered').length)return '';
 const noNew=ready.length?'':(workspace?'':'<div class="sp-empty">'+icon(reqs.length?'circlecheck':'bot',23)+'<strong>'+e(reqs.length?'当前没有待发送的答复':'目前没有需要你回答的请求')+'</strong><p>'+e(reqs.length?'已确认的回复可从事项原线程回看。':'事项域 Worker 发来问题后，个人私域 Worker 会为你准备脱敏草稿。')+'</p></div>');
 if(workspace&&options.compact){
   return '<div class="sp-pane sp-right sp-compact-inbox" id="split-private" data-workspace-inbox aria-label="'+e(who)+'的待拍板请求"><div class="sp-right-body">'+
     ready.map((d,i)=>draftCard(d,byReq.get(d.requestId),i,true,who,s)).join('')+'<div class="sp-batch-host">'+batch(s,true)+'</div>'+history(s,true)+'</div></div>';
 }
 return '<article class="sp-pane sp-right" id="split-private"'+(workspace?' data-workspace-inbox':'')+' aria-label="'+e(who)+'的个人私域工作台"><header class="sp-pane-head"><div class="sp-who">'+avatar(me,34)+'<div><small>'+e(workspace?who+' · '+role:'你的视角 · 客户对接人沈悦')+'</small><h2>'+e(workspace?'待拍板的定向请求':who+'的个人私域 Worker')+'</h2></div></div><span class="sp-badge">'+icon('lock',12)+'个人私域 · 仅你可见</span></header><div class="sp-right-body"><div class="sp-inbox-meta"><b>待授权的回复</b><small>'+ready.length+' 条</small></div>'+noNew+
 ready.map((d,i)=>draftCard(d,byReq.get(d.requestId),i,workspace,who,s)).join('')+'<div class="sp-batch-host">'+batch(s,workspace)+'</div>'+history(s,workspace)+(workspace?'':monitor(s))+'</div></article>';
}
function bind(root,flow,cb={}){
 const pane=root.matches?.('#split-private')?root:root.querySelector('#split-private'); if(!pane)return;
 const workspace=pane.hasAttribute('data-workspace-inbox');
 const redraw=()=>{if(cb.refresh)cb.refresh();else{const wrap=pane.parentElement;pane.outerHTML=html(flow.get());bind(wrap,flow,cb);}};
 if(focusMark){const f=host.document?.getElementById(focusMark.id);if(f&&pane.contains(f)){f.focus({preventScroll:true});f.setSelectionRange(focusMark.start,focusMark.end);f.scrollTop=focusMark.top;}focusMark=null;}
 const notice=t=>{if(cb.notify)cb.notify(t);};
 const cardOf=d=>[...pane.querySelectorAll('[data-draft]')].find(el=>el.dataset.draft===d);
 function fail(res,id){if(res?.ok)return false;const msg=res?.error||'暂时未发送，请检查答复后再试。',err=cardOf(id)?.querySelector('.sp-inbox-error');if(err){err.hidden=false;err.textContent=msg;}notice(msg);return true;}
 function updateBatch(){const h=pane.querySelector('.sp-batch-host');if(h)h.innerHTML=batch(flow.get(),workspace);}
 function updateCard(card){
   const field=card?.querySelector('textarea');
   const btns=card?.querySelectorAll('[data-inbox^="send-one"],[data-inbox^="send-own"]')||[];
   btns.forEach(b=>{if(field)b.disabled=!field.value.trim();});
   const err=card?.querySelector('.sp-inbox-error');if(err){err.hidden=true;err.textContent='';}
 }
 pane.oninput=ev=>{
   const f=ev.target;if(f.tagName!=='TEXTAREA')return;
   if(workspace&&f.hasAttribute('data-inbox-verify-evidence')){const submit=f.closest('[data-inbox-verify-box]').querySelector('[data-inbox="confirm-verify"]');submit.disabled=!f.value.trim();return;}
   if(f.hasAttribute('data-draft-input')){const id=f.dataset.draftInput;if(fail(flow.setDraft(id,f.value,{silent:true}),id))return;}
   else if(f.hasAttribute('data-own-input')){writing.set(f.dataset.ownInput,f.value);ownBuffers.set(f.dataset.ownInput,f.value);saveOwn();}else return;
   batchReview=null;updateCard(f.closest('[data-draft]'));updateBatch();
 };
 pane.onchange=ev=>{const b=ev.target;
   if(!b.matches('[data-select-draft]'))return;const id=b.dataset.selectDraft,res=flow.selectDraft(id,!!b.checked,{silent:true});
   if(fail(res,id)){b.checked=!b.checked;return;}b.closest('[data-draft]')?.classList.toggle('selected',b.checked);batchReview=null;updateBatch();
 };
 pane.onclick=ev=>{
   const b=ev.target.closest('[data-inbox]');if(!b||!pane.contains(b)||b.disabled)return;
   const k=b.dataset.inbox,id=b.dataset.id,{ready,byReq}=lookup(flow.get()),d=ready.find(x=>x.id===id),q=byReq.get(id);
   if(k==='follow'){if(cb.follow)cb.follow(id);return;}
   if(workspace&&['verify-pass','verify-return','confirm-verify','cancel-verify'].includes(k)){
     if(q?.blockerAction!=='verify'||q.status!=='open')return;
     const card=b.closest('[data-draft]'),box=card.querySelector('[data-inbox-verify-box]'),evidence=box.querySelector('[data-inbox-verify-evidence]'),submit=box.querySelector('[data-inbox="confirm-verify"]');
     if(k==='cancel-verify'){box.hidden=true;card.querySelector('[data-inbox="'+box.dataset.result+'"]')?.focus({preventScroll:true});return;}
     if(k!=='confirm-verify'){box.hidden=false;box.dataset.result=k;submit.textContent=k==='verify-pass'?'确认核验通过，解除阻塞':'保留阻塞并退回协调';submit.disabled=!evidence.value.trim();evidence.focus({preventScroll:true});return;}
     if(box.hidden||!evidence.value.trim()||!['verify-pass','verify-return'].includes(box.dataset.result))return;
     const pass=box.dataset.result==='verify-pass',r=flow.verifyBlocker(q.itemId,pass,evidence.value.trim(),{requestId:q.id,blockerId:q.blockerId});if(fail(r,card.dataset.draft))return;
     batchReview=null;redraw();notice(pass?'核验依据已记录，阻塞已解除。':'阻塞已保留，已请协调人继续处理。');cb.onAction?.(pass?'verify-pass':'verify-return',q.itemId,r);return;
   }
   if(k==='review-batch'){const chosen=ready.filter(d=>d.selected&&!writing.has(d.requestId));if(!chosen.length)return;batchReview=stamp(chosen,workspace);updateBatch();pane.querySelector('[data-inbox="send-batch"]')?.focus({preventScroll:true});return;}
   if(k==='back-batch'){batchReview=null;updateBatch();pane.querySelector('[data-inbox="review-batch"]')?.focus({preventScroll:true});return;}
   if(k==='send-batch'){
     const chosen=ready.filter(d=>d.selected&&!writing.has(d.requestId));if(!chosen.length||batchReview!==stamp(chosen,workspace)){batchReview=null;updateBatch();notice('草稿已有变化，请重新核对。');return;}
     const n=chosen.length,res=flow.sendSelected();if(fail(res))return;batchReview=null;redraw();notice('已将 '+(res.sent??n)+' 条答复写回对应事项'+(res.skipped?'，已跳过 '+res.skipped+' 条已处理请求':''));return;
   }
   if(k==='use-own'||k==='use-draft'){
     if(!d)return;batchReview=null;
     if(k==='use-own'){if(d.selected&&fail(flow.selectDraft(d.id,false,{silent:true}),d.id))return;writing.set(d.requestId,ownBuffers.get(d.requestId)||'');}
     else writing.delete(d.requestId);saveOwn();
     redraw();const active=host.document?.getElementById('sp-write-'+d.id);if(active)active.focus({preventScroll:true});return;
   }
   if(k==='send-one'||k==='send-one-reply'||k==='send-one-handoff'){
     if(!d)return;const card=cardOf(id),field=card?.querySelector('[data-draft-input]'),intent=k==='send-one-handoff'?'handoff':'reply',opts={intent,verifier:card?.querySelector('[data-inbox-verifier]')?.value||undefined},res=workspace?flow.sendDraft(id,field?field.value:d.text,opts):flow.sendDraft(id,field?field.value:d.text);if(fail(res,id))return;
     batchReview=null;writing.delete(d.requestId);ownBuffers.delete(d.requestId);saveOwn();redraw();
     notice(res.skipped?'该请求已有人确认回复，未重复发送。':workspace&&intent==='handoff'?'已公开脱敏进展，并转交核验人实测核验。':'已将你的答复发回「'+title(d,byReq.get(d.requestId))+'」');
     if(!res.skipped)cb.onAction?.(intent==='handoff'?'handoff':'answer',d.itemId,res);
     return;
   }
   if(k==='send-own'||k==='send-own-reply'||k==='send-own-handoff'){
     if(!q||q.status!=='open')return;const dr=ready.find(x=>x.requestId===q.id),card=dr&&cardOf(dr.id),field=card?.querySelector('[data-own-input]'),value=field?field.value:writing.get(q.id),intent=k==='send-own-handoff'?'handoff':'reply',opts={intent,verifier:card?.querySelector('[data-inbox-verifier]')?.value||undefined},res=workspace?flow.answer(q.id,value||'',opts):flow.answer(q.id,value||'');
     if(fail(res,dr?.id))return;writing.delete(q.id);ownBuffers.delete(q.id);saveOwn();batchReview=null;redraw();
     notice(res.skipped?'该请求已处理，未重复发送。':workspace&&intent==='handoff'?'已公开进展，并转交核验人实测核验。':'已在「'+title(dr,q)+'」的公开请求下回复');
     if(!res.skipped)cb.onAction?.(intent==='handoff'?'handoff':'answer',q.itemId,res);
     return;
   }
 };
}
host.LimuSplitInbox={html,bind};
})(typeof window!=='undefined'?window:globalThis);
