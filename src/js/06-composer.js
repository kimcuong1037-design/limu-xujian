/* Channel composer. All drafts and reply targets are local to the selected member/channel. */
(function(){
'use strict';
const {icon,esc}=window.LimuUI;
let cueObserver=null,cueSeen=false;
const drafts=new Map();let activeKey='',mode='',cursor=0,tokenStart=null,ctx;
function key(){const s=ctx.model.get();return s.identity+'|'+ctx.getState().channel}
function draft(){const k=key();if(!drafts.has(k))drafts.set(k,{text:'',source:null,roles:null});return drafts.get(k)}
function txt(){return document.getElementById('msg')}
function options(){
 const members=Object.values(ctx.model.get().members);
 return mode==='emoji'?['👍','✅','🙌','📎','👀'].map(x=>({val:x,name:x,caption:'',icon:null})):
 [{val:'@Agent',name:'@Agent（统一入口）',caption:'Router 自动识别建项与数据域隔离',icon:'spark'},...members.map(p=>({val:'@'+p.name,name:p.name,caption:p.role,icon:'users'}))];
}
function getSource(){const d=draft(),s=ctx.model.get();return d.source?s.messages[ctx.getState().channel]?.find(m=>m.id===d.source):null}
function isAgent(t){return /[@＠]\s*(?:(?:我[的]?|个人|空间)\s*)?(?:agent|序间|助手|智能体)/i.test(t)}
function commandOnly(t){return /^[\s，,。:：]*$/.test(t)}
function roleButton(){const d=draft(),m=getSource();const modeLabel=d.roles?.mode==='fast'?'轻量直达':d.roles?.mode==='milestone'?'里程碑':'Router 自动判定';return (m?'<div class="cx-quote">'+icon('link',14)+'<div><b>引用'+esc(m.external?.author||ctx.model.get().members[m.author]?.name||'成员')+'的原话</b><span>'+esc(m.text)+'</span></div><button type="button" data-cx="unquote" aria-label="取消引用">'+icon('close',14)+'</button></div>':'')+(isAgent(d.text)?'<div class="cx-hint">'+icon('users',13)+'<span>模式：'+esc(modeLabel)+' · 仅事项域参与人可见</span><button type="button" data-cx="roles">'+(d.roles?'编辑模式与参与人':'设置模式 / 参与人')+'</button></div>':'')}
function drawQuote(){const el=document.getElementById('cx-context');if(el)el.innerHTML=roleButton()}
function drawMenu(){const box=document.querySelector('#pick'),input=txt();if(!box||!input)return;
 if(!mode){box.innerHTML='';input.removeAttribute('aria-activedescendant');input.setAttribute('aria-expanded','false');return}
 const opts=options();cursor=Math.min(Math.max(cursor,0),opts.length-1);
 input.setAttribute('aria-expanded','true');input.setAttribute('aria-activedescendant','cx-opt-'+cursor);
 box.innerHTML='<div class="cx-menu '+(mode==='emoji'?'cx-emojis':'')+'" aria-label="'+(mode==='emoji'?'选择表情':'选择提及对象')+'" role="listbox"><div class="cx-cap">'+(mode==='emoji'?'表情':'提及 @Agent 或同事')+'</div>'+opts.map((o,i)=>'<button type="button" id="cx-opt-'+i+'" role="option" aria-selected="'+(i===cursor)+'" data-cx-pick="'+i+'" tabindex="-1" class="'+(i===cursor?'is-on':'')+'">'+(o.icon?'<i>'+icon(o.icon,16)+'</i>':'')+'<b>'+esc(o.name)+'</b>'+(o.caption?'<small>'+esc(o.caption)+'</small>':'')+'</button>').join('')+'</div>';
}
function hide(){mode='';cursor=0;tokenStart=null;drawMenu()}
function openPicker(kind,fromTyping=false){const input=txt();if(!input)return;if(mode===kind&&!fromTyping){hide();input.focus();return}mode=kind;cursor=0;tokenStart=fromTyping?input.selectionStart-1:null;drawMenu();input.focus({preventScroll:true})}
function pick(index){const t=txt(),op=options()[index];if(!t||!op)return;
 const d=draft(),typed=t.value,start=tokenStart===null?t.selectionStart:tokenStart,end=t.selectionEnd;
 let add=op.val+(mode==='mention'?' ':'');const quoted=!!d.source,agent=isAgent(op.val);
 if(quoted&&agent&&commandOnly(typed.slice(0,start)+typed.slice(end)))add=op.val+' 请根据这条原话建项';
 t.setRangeText(add,start,end,'end');d.text=t.value;hide();drawQuote();t.focus({preventScroll:true});
}
function quote(mid){const s=ctx.model.get(),m=s.messages[ctx.getState().channel]?.find(x=>x.id===mid);if(!m)return;
 const d=draft();d.source=mid;const t=txt();if(!t)return;drawQuote();t.focus();t.setSelectionRange(t.value.length,t.value.length);mode='mention';cursor=0;tokenStart=null;drawMenu();t.scrollIntoView({block:'nearest'});
}
function roles(){const s=ctx.model.get(),d=draft(),m=getSource();const nomin=d.roles?.nominated||((m&&s.members[m.author])?m.author:s.identity);
 const reviewer=d.roles?.reviewer||s.identity;const coSet=new Set(d.roles?.coOwners||[]);const curMode=d.roles?.mode||'auto';const opts=(id)=>Object.values(s.members).map(x=>'<option value="'+esc(x.id)+'" '+(x.id===id?'selected':'')+'>'+esc(x.name)+' · '+esc(x.role)+'</option>').join('');
 const body=ctx.openModal('建项设置（模式与参与人）','<div class="modal-kicker">'+icon('users',15)+' @Agent 频道建项</div><h3 class="modal-h">选择协同模式与参与人</h3><p class="lead">Router 会根据内容推荐轻量直达或里程碑契约；你也可以在这里手动指定负责人、验收人与协办人。</p><form id="cx-roles"><label class="form-label">协同模式<select name="mode" class="field"><option value="auto"'+(curMode==='auto'?' selected':'')+'>Router 自动推荐</option><option value="fast"'+(curMode==='fast'?' selected':'')+'>⚡ 轻量直达（建项即进入推进 → 验收）</option><option value="milestone"'+(curMode==='milestone'?' selected':'')+'>🏁 里程碑契约（待协商 → 分阶段推进 → 验收）</option></select></label><label class="form-label">交付负责人 / 邀请谁提出方案<select name="nominated" class="field">'+opts(nomin)+'</select></label><label class="form-label">拟邀请谁验收<select name="reviewer" class="field">'+opts(reviewer)+'</select></label><fieldset class="cx-people"><legend>协办人（选填）</legend>'+Object.values(s.members).map(x=>'<label><input name="coOwner" type="checkbox" value="'+esc(x.id)+'" '+(coSet.has(x.id)?'checked':'')+' '+(x.id===s.identity?'disabled':'')+'>'+esc(x.name)+'</label>').join('')+'</fieldset><div class="modal-actions"><button type="button" data-back class="button">取消</button><button class="button primary" type="submit">保存设置</button></div></form>');
 body.querySelector('[data-back]').onclick=ctx.closeModal;body.querySelector('form').onsubmit=ev=>{ev.preventDefault();const data=new FormData(ev.target);const n=data.get('nominated'),r=data.get('reviewer'),co=data.getAll('coOwner'),md=data.get('mode');d.roles={nominated:n,reviewer:r,coOwners:co,participants:[...new Set([s.identity,n,r,...co])],...(md!=='auto'?{mode:md}:{})};ctx.closeModal();drawQuote();ctx.toast('建项设置会随 @Agent 指令一起提交')};
}
const quickScenarios={
 delivery:[
  {id:'del-drop',kind:'mile',label:'💬 试发：客户加测防震包装',text:'刚和华东客户通完电话，J317 首批发货前他们希望补一份防震包装跌落测试报告，最好周五中午前能先给个初稿。',replies:[
   {actor:'zhou',delay:950,text:'跌落测试台架明天上午能排出来，我这边周四下午先出测试数据，质量部谭靖复核后周五中午前能给初稿。'},
   {actor:'tan',delay:1700,text:'周四下午数据出来我直接排进复核窗口，确认合格就签发防震测试初稿。'}
  ]},
  {id:'del-pack',kind:'fast',label:'⚡ 试发：补英文装箱清单',text:'对了，客户报关同事顺口提了一句，下批 J323 出货需要补一份英文版装箱清单，明天下午三点前发过去就行。',replies:[
   {actor:'huang',delay:950,text:'英文装箱单模板我这边有现成的，明天上午我按批次号填好，发你核对一眼就行。'}
  ]},
  {id:'del-chat',kind:'casual',label:'☕ 闲聊反例：约午饭（看Agent安静）',text:'大家这两天盯交付都辛苦啦，中午楼下新开了家面馆，一会儿要不要一起去吃？',replies:[
   {actor:'zhou',delay:900,text:'可以啊，我把手头这组数据跑完，十二点楼下集合！'}
  ]}
 ],
 engineering:[
  {id:'eng-drift',kind:'mile',label:'💬 试发：排查电源接口温漂',text:'刚才老化箱同事反馈，J325 样机高温下电源接口有轻微温漂，麻烦周五评审前排查定位并补份测试验证记录。',replies:[
   {actor:'zhou',delay:950,text:'我下午先上示波器抓一下高温波形，周四下午出定位结论和测试验证记录。'},
   {actor:'tan',delay:1650,text:'记录补齐后我周五评审前一起复核，确认门禁风险清零。'}
  ]},
  {id:'eng-log',kind:'fast',label:'⚡ 试发：整理联调抓包日志',text:'客户那边想看一眼上次 J311 握手失败的抓包日志，明天中午前能整理打包发我吗？',replies:[
   {actor:'zhou',delay:950,text:'日志都在测试机里，我明天上午脱敏导出打包发你。'}
  ]},
  {id:'eng-chat',kind:'casual',label:'☕ 闲聊反例：拼咖啡（看Agent安静）',text:'实验室今天空调开得好足，下午有人一起拼咖啡提提神吗？',replies:[
   {actor:'zhou',delay:900,text:'算我一杯热美式，谢谢！'}
  ]}
 ],
 finance:[
  {id:'fin-inv',kind:'fast',label:'💬 试发：核对华南开票差异',text:'刚财务对数发现华南批次发票税额和台账差了 1.2 万，麻烦明天下午前一起核实一下口径差异。',replies:[
   {actor:'huang',delay:950,text:'我明天上午把 ERP 发票明细拉出来，核对完差异原因发你确认。'}
  ]},
  {id:'fin-scan',kind:'fast',label:'⚡ 试发：补传签收单扫描件',text:'J323 首批的纸质签收单客户已经盖章寄回来了，周四下班前我扫描归档补进台账。',replies:[
   {actor:'huang',delay:950,text:'太好了，扫描件补进台账后我来复核回执编号。'}
  ]},
  {id:'fin-chat',kind:'casual',label:'☕ 闲聊反例：道辛苦（看Agent安静）',text:'月底对账这两天大家眼睛都看花了，今晚记得早点下班休息呀～',replies:[
   {actor:'huang',delay:900,text:'同辛苦，今晚一定准点撤！'}
  ]}
 ],
 hradmin:[
  {id:'hr-seat',kind:'fast',label:'💬 试发：补办新同事工位门禁',text:'下周一新入职两位嵌入式研发，麻烦明天下午前提前把工位和实验室门禁卡办好。',replies:[
   {actor:'yang',delay:950,text:'收到，工位我明天上午排好，门禁权限单我一并提给张茂复核。'}
  ]},
  {id:'hr-perf',kind:'fast',label:'⚡ 试发：汇总外部免责案例',text:'下周绩效打分前，需要把本季度外部依赖阻塞免责的案例清单整理出来给张茂复核。',replies:[
   {actor:'zhang',delay:950,text:'整理完发我复核即可，刚好可以作为这次客观成效举证的附件。'}
  ]},
  {id:'hr-chat',kind:'casual',label:'☕ 闲聊反例：聊咖啡豆（看Agent安静）',text:'这周茶水间换的新咖啡豆挺香的，大家今天尝了吗？',replies:[
   {actor:'yang',delay:900,text:'尝了！比上次那批顺口多了。'}
  ]}
 ]
};
const triedPresets=new Set();
function scenariosFor(cid){return quickScenarios[cid]||quickScenarios.delivery}
function presetsMarkup(s,cid){
 const list=scenariosFor(cid);
 const watching=s.discovery?.enabled?.[s.identity]?.[cid]!==false;
 return '<div class="cx-presets" aria-label="快捷自然聊演示话术"><span class="cx-presets-label">'+icon('eye',12)+' 试试自然聊（不用 @Agent）</span><div class="cx-presets-list">'+list.map(p=>'<button type="button" class="cx-preset is-'+p.kind+(triedPresets.has(p.id)?' is-tried':'')+'" data-cx-preset="'+esc(p.id)+'" title="'+esc(p.text)+'">'+esc(p.label)+(triedPresets.has(p.id)?' <i>✓</i>':'')+'</button>').join('')+'</div>'+(!watching?'<span class="cx-presets-paused">线索发现已暂停</span>':'')+'</div>';
}
function markup(){const d=draft(),s=ctx.model.get(),cid=ctx.getState().channel;return '<form id="compose" class="composer cx"><div class="cx-heading"><label for="msg"><i class="cx-beacon" aria-hidden="true"></i>频道发言</label><span id="cx-audience">'+esc(s.members[s.identity].name)+' · 频道内可见</span></div>'+presetsMarkup(s,cid)+'<div id="cx-context">'+roleButton()+'</div><textarea id="msg" aria-describedby="cx-audience" maxlength="1800" rows="1" aria-controls="pick" aria-expanded="false" placeholder="像平时一样自然聊天（无需 @Agent），或输入 @Agent 建项：…">'+esc(d.text)+'</textarea><div id="pick"></div><div class="compose-actions"><div class="compose-tools"><button type="button" class="icon-btn" data-act="import" title="转入外部讨论" aria-label="转入外部讨论">'+icon('plus',16)+'</button><button type="button" class="cx-at" data-cx="mention" aria-label="提及 @Agent 或同事">'+icon('at',15)+'<span>提及 @Agent</span></button><button type="button" class="icon-btn" data-cx="emoji" aria-label="插入表情">'+icon('smile',17)+'</button></div><button class="send-btn" type="submit">'+icon('send',14)+' 发送</button></div></form>'}
function dispatchMessage(value,cfg,preset){
 if(!isAgent(value)&&typeof ctx.sendChannelMessage==='function'){
  const ok=ctx.sendChannelMessage(value,cfg,preset);
  if(ok!==false){drafts.delete(key());mode='';tokenStart=null;}
  return;
 }
 const r=ctx.model.send(ctx.getState().channel,value,cfg);
 if(!r.ok){ctx.toast(r.error);return}
 drafts.delete(key());mode='';tokenStart=null;ctx.afterSend(r);
 if(r.itemId){ctx.toast(r.existing?'这条工作已建项，已定位原频道回执':(r.mode==='fast'?'轻量直达事项已建立，已直接进入推进':'里程碑事项已建立，@Agent 回执已发到频道'));if(!r.existing)ctx.onWorkspaceAction?.('create',r.itemId,r);}
 else if(r.leadId)ctx.toast('个人私域 Worker 捕获一条私人跟进线索');
 else if(isAgent(value))ctx.toast('已发送 @Agent 提及。需要建项时，可明确写“建项：…”。');
}
function submit(){const t=txt(),d=draft();if(!t)return;const value=t.value.trim();if(!value){ctx.toast('请先输入消息');t.focus();return}
 const cfg={...(d.roles||{})};if(d.source)cfg.sourceIds=[d.source];
 dispatchMessage(value,cfg,null);
}
function sendPreset(presetId){
 const p=scenariosFor(ctx.getState().channel).find(x=>x.id===presetId);
 if(!p)return;
 triedPresets.add(p.id);
 dispatchMessage(p.text,{},p);
}
function release(){cueObserver?.disconnect();cueObserver=null}
function introduce(form,t){
 release();
 const settle=()=>{cueSeen=true;release();form.removeAttribute('data-entry-cue')};
 form.addEventListener('focusin',settle,{once:true});
 if(cueSeen||t.value||draft().source||window.matchMedia('(prefers-reduced-motion: reduce)').matches||!window.IntersectionObserver)return;
 cueObserver=new IntersectionObserver(entries=>{
   if(!form.isConnected){release();return}
   if(entries.some(e=>e.isIntersecting)&&!cueSeen){cueSeen=true;release();form.dataset.entryCue='on';}
 },{threshold:.55});
 cueObserver.observe(form);
}
function mount(context){ctx=context;const k=key();if(k!==activeKey){mode='';tokenStart=null;activeKey=k}const t=txt();if(!t)return;drawMenu();const form=t.closest('form');introduce(form,t);
 form.addEventListener('submit',e=>{e.preventDefault();submit()});form.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-cx-pick')){pick(Number(b.dataset.cxPick));return}if(b.dataset.cxPreset){sendPreset(b.dataset.cxPreset);return}switch(b.dataset.cx){case'mention':case'emoji':openPicker(b.dataset.cx);break;case'unquote':draft().source=null;drawQuote();t.focus();break;case'roles':hide();roles();break}});
 form.addEventListener('focusout',e=>{if(e.relatedTarget&&!form.contains(e.relatedTarget))hide()});
 t.addEventListener('input',()=>{draft().text=t.value;drawQuote();const pre=t.value.slice(0,t.selectionStart);if(/[@＠]$/.test(pre)){openPicker('mention',true)}else if(mode==='mention')hide()});
 t.addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229)return;if(mode){if(['ArrowDown','ArrowUp','Tab','Escape','Enter'].includes(e.key)){if(e.key==='Tab'&&e.shiftKey){hide();return}e.preventDefault();if(e.key==='ArrowDown'||e.key==='ArrowUp'){const n=options().length;cursor=(cursor+(e.key==='ArrowDown'?1:-1)+n)%n;drawMenu()}else if(e.key==='Escape')hide();else pick(cursor);return}}
 if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();submit()}});
}
function setup(context){ctx=context}
window.LimuComposer={setup,mount,markup,quote,release,getScenarios:scenariosFor,reset(){drafts.clear();triedPresets.clear();mode='';tokenStart=null;activeKey=''}};
})();
