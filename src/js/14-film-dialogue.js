/* Timed Chinese input-method conversions. A line becomes public only at send. */
(function(host){
'use strict';
const writers={shen:['沈悦','09:02'],gu:['顾宁','09:03'],lin:['林可','09:04'],agent:['@Agent · 事项跟进','10:08']};
function take(actor,start,send,keys,clock,by){
  // A phrase marks the landing of an IME conversion. Spread glyphs around
  // that anchor, then enforce a minimum separation longer than one 24 fps frame.
  const events=[];let text='',prev=start;
  keys.forEach(([anchor,chunk],phrase)=>{
    const chars=Array.from(chunk),weight=[.102,.083,.117,.094][phrase%4],gap=Math.min(weight,(anchor-prev)/(chars.length+.65));
    chars.forEach((c,k)=>{text+=c;events.push({time:anchor-(chars.length-1-k)*gap,text,c});});prev=anchor;
  });
  let ceiling=events.at(-1).time;for(let k=events.length-1;k>=0;k--){const ev=events[k];ev.time=Number(Math.min(ev.time,ceiling).toFixed(4));ceiling=ev.time-.047;}
  return {actor,by:by||actor,start,ready:events.at(-1).time,send,events,text,clock:clock||writers[actor][1]};
}
const lines={
  shen:take('shen',7.18,9.80,[[7.43,'周五'],[7.62,'验'],[7.76,'收，'],[8.03,'清单'],[8.27,'和'],[8.48,'范围'],[8.65,'说明'],[9.04,'都'],[9.24,'要'],[9.56,'。']]),
  gu:take('gu',10.03,12.44,[[10.24,'两份'],[10.45,'我来'],[10.60,'准备'],[10.72,'，'],[11.10,'周五'],[11.37,'中午'],[11.54,'前'],[11.83,'交齐'],[12.15,'。']]),
  lin:take('lin',12.67,15.15,[[12.90,'两份'],[13.09,'齐了'],[13.29,'，'],[13.65,'我再'],[13.85,'逐项'],[14.24,'验'],[14.39,'收'],[14.80,'。']]),
  command:take('shen',16.38,22.70,[[16.90,'@'],[17.20,'Agent'],[17.53,' '],[17.79,'根据'],[17.97,'上面'],[18.13,'三条'],[18.31,'原话'],[18.46,'，'],[18.91,'建立'],[19.29,'「'],[19.52,'客户'],[19.74,'验收'],[20.13,'资料'],[20.63,'交接'],[20.89,'」'],[21.23,'。']],'09:05'),
  dispatch:take('gu',30.06,32.58,[[30.28,'验收'],[30.49,'清单'],[30.65,'发了'],[30.80,'，'],[31.16,'范围'],[31.38,'说明'],[31.62,'还在'],[31.91,'补'],[32.32,'。']],'09:32'),
  blocked:take('gu',37.02,39.48,[[37.22,'资料夹'],[37.48,'只读'],[37.65,'，'],[37.97,'范围'],[38.21,'说明'],[38.43,'保存'],[38.76,'不了'],[39.22,'。']],'10:07'),
  ask:take('agent',39.83,42.88,[[40.04,'@沈悦'],[40.31,' '],[40.62,'能请'],[40.81,'客户'],[41.10,'为顾宁'],[41.44,'开通'],[41.77,'编辑'],[42.03,'权限'],[42.58,'吗？']],'10:08'),
  draft:take('agent',45.82,56.70,[[46.45,'客户'],[46.71,'已为'],[46.90,'顾宁'],[47.14,'开通'],[47.39,'编辑'],[47.63,'权限'],[47.82,'。'],[48.30,'请'],[48.54,'重新'],[48.82,'打开'],[49.18,'资料夹'],[49.40,'，'],[49.82,'修改'],[50.05,'后'],[50.39,'试着'],[50.76,'保存'],[51.25,'。']],'10:14','shen')
};
function timing(id,t,reduced=false){
  const l=lines[id];if(!l)return null;
  const n=Number(t);const phase=n<l.start?'pending':n>=l.send?'sent':n>=l.ready?'ready':'typing';
  let text='';if(phase!=='pending'&&n>=l.events[0].time){
    if(phase!=='typing')text=l.text;
    else{for(const beat of l.events){if(n<beat.time)break;text=beat.text;}}
  }
  return {phase,text,publicText:phase==='sent'?l.text:'',caret:!reduced&&phase==='typing'&&Math.floor((n-l.start)*2.55)%2===0,
    pulse:!reduced&&n>=l.send&&n<l.send+.38?Math.sin(Math.PI*(n-l.send)/.38):0};
}
function soundCues(){
  const cues=[];for(const l of Object.values(lines)){
    let last=-1;l.events.forEach(e=>{if(e.c.trim()&&e.time-last>=.115){cues.push({time:e.time,kind:'key',actor:l.actor});last=e.time;}});
    cues.push({time:l.send,kind:'send',actor:l.by});
  }return cues.sort((a,b)=>a.time-b.time);
}
function markup(id){
  const l=lines[id],ui=host.LimuUI,name=writers[l.actor][0],portrait=l.actor==='agent'?'<span class="fd-bot">'+ui.icon('bot',18)+'</span>':ui.av(l.actor,31);
  return '<div class="fw-msg fd-line" data-dialogue-line="'+id+'" data-phase="pending">'+portrait+
    '<div class="fd-message"><header><b>'+name+'</b><time data-dialogue-clock hidden>'+l.clock+'</time><small data-dialogue-status></small></header>'+
    '<div class="fd-editor" data-dialogue-editor hidden><p><span data-dialogue-copy></span><i class="fd-caret" data-dialogue-caret></i></p></div>'+
    '<div class="fd-final" data-dialogue-sent hidden><p data-dialogue-public></p></div></div></div>';
}
function attach(root){
  const nodes=[...root.querySelectorAll('[data-dialogue-line]')].map(el=>{
    const q=s=>el.querySelector(s);return {el,id:el.dataset.dialogueLine,editor:q('[data-dialogue-editor]'),sent:q('[data-dialogue-sent]'),
      typed:q('[data-dialogue-copy]'),public:q('[data-dialogue-public]'),state:q('[data-dialogue-status]'),clock:q('[data-dialogue-clock]'),caret:q('[data-dialogue-caret]')};
  });
  const query=s=>root.querySelector(s);
  const cmd=query('[data-typed]'),cmdCaret=query('[data-caret]'),blank=query('[data-placeholder]'),label=query('[data-command-status]');
  const commandBox=query('[data-film-focus="command"]'),commandEditor=query('[data-command-editor]'),commandPost=query('[data-command-post]'),commandPublic=query('[data-command-public]'),submit=query('.fw-send-public');
  const draft=query('[data-draft-copy]'),draftLabel=query('[data-draft-state]'),posted=query('[data-film-focus="publish"] .fw-msg p');
  function txt(el,v){if(el&&el.textContent!==v)el.textContent=v;}
  function hidden(el,on){if(el&&el.hidden!==on)el.hidden=on;}
  function render(t,quiet){
    for(const node of nodes){
      const s=timing(node.id,t,quiet),editing=s.phase==='typing'||s.phase==='ready',sent=s.phase==='sent';
      if(node.el.dataset.phase!==s.phase)node.el.dataset.phase=s.phase;
      // The visible local draft and the committed channel post are separate nodes.
      hidden(node.editor,!editing);hidden(node.sent,!sent);hidden(node.clock,!sent);
      txt(node.typed,editing?s.text:'');txt(node.public,s.publicText);hidden(node.caret,!s.caret);
      txt(node.state,sent?(t-lines[node.id].send<.64?'已发送':''):s.phase==='ready'?'准备发送 · 尚未公开':node.id==='ask'?'Agent 拟稿中 · 尚未发送':'输入中 · 仅本人可见');
      const pulse=s.pulse.toFixed(3);if(node.el.style.getPropertyValue('--fd-pulse')!==pulse)node.el.style.setProperty('--fd-pulse',pulse);
    }
    const c=timing('command',t,quiet),commandSent=c.phase==='sent';
    if(commandBox&&commandBox.dataset.phase!==c.phase)commandBox.dataset.phase=c.phase;
    hidden(commandEditor,commandSent);hidden(commandPost,!commandSent);txt(commandPublic,c.publicText);
    txt(cmd,commandSent?'':c.text);hidden(cmdCaret,!c.caret);hidden(blank,c.text.length>0);
    txt(label,c.phase==='pending'?'引用频道中的 3 条原话':c.phase==='sent'?'沈悦已发送 · 关联 3 条原话':c.phase==='ready'?'沈悦 · 准备发送':'沈悦正在输入 · 已引用 3 条原话');
    const d=timing('draft',t,quiet);txt(draft,d.text);
    if(submit){const disabled=d.phase!=='ready';submit.classList.toggle('fd-disabled',disabled&&d.phase!=='sent');const flag=String(disabled);if(submit.getAttribute('aria-disabled')!==flag)submit.setAttribute('aria-disabled',flag);}
    if(draft){if(draft.dataset.phase!==d.phase)draft.dataset.phase=d.phase;const caret=d.caret?'1':'0';if(draft.style.getPropertyValue('--fd-caret')!==caret)draft.style.setProperty('--fd-caret',caret);}
    txt(draftLabel,d.phase==='sent'?'本人已确认 · 已写回事项':d.phase==='pending'?'正在查看已授权的客户来信':d.phase==='typing'?'个人 Agent 正在拟稿':'拟发回原帖 · 待沈悦确认');
    txt(posted,d.publicText);
  }
  return {render};
}
host.LimuFilmDialogue=Object.freeze({markup,attach,timing,soundCues,script:id=>lines[id]?.text||''});
})(typeof window==='undefined'?globalThis:window);

