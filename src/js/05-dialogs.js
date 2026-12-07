/* 序间 · 操作弹窗。主壳负责导航及 dialog 焦点管理。 */
(function () {
  'use strict';
  const {esc:e,icon} = window.LimuUI;
  const by = (el,sel)=>el.querySelector(sel);
  const on = (el,sel,fn)=>el.querySelectorAll(sel).forEach(n=>n.addEventListener('click',()=>fn(n)));
  const member = (s,id)=>s.members[id]||(s.agents?.[id]?{name:s.agents[id].label,role:'事项域 Worker'}:{name:'未指定',role:''});
  const sourceAuthor=(s,m)=>m.external?.author || m.agentLabel || member(s,m.author).name;
  const sourceInfo=(s,m)=>m.external ? m.external.platform+' · '+member(s,m.external.importedBy).name+'手动转入' : m.kind==='item-created'?'@Agent 频道回执':member(s,m.author).role;
  const channel = (s,id)=>s.channels.find(c=>c.id===id)||{name:'频道'};
  const message = (s,c,id)=>(s.messages[c]||[]).find(m=>m.id===id);
  const linked = (s,c,id)=>s.items.filter(i=>i.sources.some(a=>a.channel===c && a.messageId===id));
  const action = (key,label,style='',ic='')=>'<button type="button" data-dact="'+e(key)+'" class="button '+e(style)+'">'+(ic?icon(ic,15):'')+e(label)+'</button>';
  const submit = (label,ic)=>'<button type="submit" class="button primary">'+(ic?icon(ic,15):'')+e(label)+'</button>';
  const footer = x=>'<div class="modal-actions">'+x+'</div>';
  const privacy = t=>'<div class="privacy-box">'+icon('lock',15)+'<span>'+e(t)+'</span></div>';
  const box = (tag,title,desc)=>'<div class="modal-kicker">'+icon('spark',15)+e(tag)+'</div><h3 class="modal-h">'+e(title)+'</h3><p class="lead">'+e(desc)+'</p>';
  const showErr=(ctx,r)=>{if(r && r.ok)return false;ctx.toast(r?.error||'操作未完成，请重试。');return true;};
  function resultAction(ctx,r,tip,after){
    if(showErr(ctx,r))return;
    ctx.closeModal();ctx.refresh();if(tip)ctx.toast(tip);if(after)after(r);
  }
  function quote(s,c,m,interactive=true){
    if(!m)return '';
    const tag=interactive?'button':'div';
    return '<'+tag+(interactive?' type="button" data-source="'+e(m.id)+'" data-channel="'+e(c)+'"':'')+' class="source-quote"><small>'+e(sourceAuthor(s,m))+(m.external?' · '+e(sourceInfo(s,m)):'')+' · # '+e(channel(s,c).name)+' · '+e(m.time)+(interactive?'　↗':'')+'</small>'+e(m.text)+'</'+tag+'>';
  }
  const bindSources=(ctx,el)=>on(el,'[data-source]',b=>{ctx.closeModal();ctx.openSource(b.dataset.channel,b.dataset.source);});
  const bind=(el,key,fn)=>on(el,'[data-dact="'+key+'"]',fn);
  function suggest(ctx){
    const s=ctx.model.get(),sg=s.suggestion;
    if(s.identity!=='shen'){let n=ctx.openModal('个人私域建议',privacy('每位成员的建项建议仅本人可见。切换为沈悦（市场部），可体验 J317 温筛加测的建项与分批协商流程。')+footer(action('members','切换演示身份','primary','switch')));bind(n,'members',()=>members(ctx));return;}
    if(sg.itemId){ctx.openItem(sg.itemId);return;}
    const hidden=sg.status==='ignored';
    const el=ctx.openModal('跟进建议',box('🔒 个人私域 Worker · 仅你可见',hidden?'这条建议已忽略':'把 J317 温筛加测与分批排期建项跟进？',sg.description)
      +sg.sourceIds.map(id=>quote(s,sg.channel,message(s,sg.channel,id))).join('')
      +privacy('建项只表示这件事值得跟进。周衡的分批交付方案与谭靖的温筛交检门禁，仍需当事人亲自确认。')
      +footer((hidden?'':action('ignore','这次忽略','subtle'))+action('link','关联已有事项','','link')+action('create','建立事项','primary','plus')));
    bindSources(ctx,el);bind(el,'ignore',()=>resultAction(ctx,ctx.model.ignoreSuggestion(),'已忽略本次建议。'));bind(el,'link',()=>link(ctx,sg.channel,sg.sourceIds[0],true));bind(el,'create',()=>create(ctx));
  }
  function create(ctx){
    const s=ctx.model.get(),sg=s.suggestion;
    if(s.identity!=='shen'){suggest(ctx);return;}if(sg.itemId){ctx.openItem(sg.itemId);return;}
    const el=ctx.openModal('从讨论建立事项',box('建项草稿 · Router 推荐里程碑模式','确认要跟进的工作','涉及 5 天温筛与 M1/M2 分批交检，推荐采用里程碑契约模式，由研发亲自提出排期方案。')+
      '<form data-form="new"><label class="form-label">事项名称<input class="field" name="title" maxlength="90" required value="'+e(sg.title)+'"></label>'+
      '<label class="form-label">协同模式<select class="field" name="mode"><option value="milestone" selected>里程碑契约（待协商 → 分批交付 → 交检验收）</option><option value="fast">轻量直达（建项即进入推进 → 验收）</option></select></label>'+
      '<label class="form-label">目标与已知情况<textarea class="field" name="description" maxlength="1600">'+e(sg.description)+'</textarea></label>'+
      '<div class="privacy-box">'+icon('link',15)+'<span>已关联「项目交付与交检」的两条原话。周衡可提出分批方案、要求调整或拒绝；谭靖作为拟议质量交检人。</span></div>'+
      footer(action('back','返回建议')+submit('我来跟进，建立事项','check'))+'</form>');
    bind(el,'back',()=>suggest(ctx));by(el,'form').addEventListener('submit',ev=>{
      ev.preventDefault();const b=new FormData(ev.currentTarget);if(!b.get('title').trim()){ctx.toast('请填写事项名称。');return;}
      const mode=b.get('mode')||'milestone';
      resultAction(ctx,ctx.model.createItem(b.get('title'),b.get('description'),{mode}),mode==='fast'?'轻量事项已建立，已直接进入推进。':'里程碑事项已建立，等待研发提出分批交付方案。',r=>{ctx.openItem(r.id,{tab:'overview'});ctx.onWorkspaceAction?.('create-main',r.id,r);});
    });
  }
  function peopleOptions(s,chosen){
    return Object.values(s.members).map(p=>'<option value="'+e(p.id)+'"'+(p.id===chosen?' selected':'')+'>'+e(p.name)+' · '+e(p.role)+'</option>').join('');
  }
  function newFromThread(ctx,c,mid,fromLead){
    const s=ctx.model.get(),m=message(s,c,mid);if(!m)return;
    if(c==='delivery' && ['d2','d3'].includes(mid) && !s.suggestion.itemId && s.identity==='shen'){create(ctx);return;}
    if(c==='delivery' && ['d2','d3'].includes(mid) && !s.suggestion.itemId && s.identity!=='shen'){
      const el=ctx.openModal('跟进 J317 分批交付',quote(s,c,m,false)+privacy('演示场景由市场部沈悦接下对客跟进。你可以在讨论串补充意见，或切换为沈悦继续建项。')+footer(action('thread','补充讨论')+action('switch','以沈悦身份继续','primary','switch')));
      bind(el,'thread',()=>thread(ctx,c,mid));bind(el,'switch',()=>{ctx.useIdentity('shen');create(ctx);});return;
    }
    const leadIds=fromLead?(fromLead.sourceIds&&fromLead.sourceIds.length?fromLead.sourceIds:[fromLead.mid]):[mid];
    const leadMsgs=leadIds.map(id=>message(s,c,id)).filter(Boolean);
    const quotesHtml=leadMsgs.map(x=>quote(s,c,x,false)).join('');
    const recMode=fromLead?.mode||ctx.model.inferMode?.(m.text,fromLead?.title||'')||'fast';
    const defNom=fromLead?.nominated||m.author;
    const defRev=fromLead?.reviewer||s.identity;
    const defDesc=fromLead?((fromLead.summary?fromLead.summary+'\n':'')+leadMsgs.map(x=>sourceAuthor(s,x)+'：'+x.text).join('\n')):m.text;
    const el=ctx.openModal('从讨论建立事项',quotesHtml+'<form data-form="new"><label class="form-label">事项名称<input class="field" name="title" required maxlength="90" placeholder="写清楚要跟进什么"></label><label class="form-label">协同模式（Router 推荐）<select class="field" name="mode"><option value="fast"'+(recMode==='fast'?' selected':'')+'>⚡ 轻量直达（建项即进行中 → 验收）</option><option value="milestone"'+(recMode==='milestone'?' selected':'')+'>🏁 里程碑契约（待协商 → 分阶段交付 → 验收）</option></select></label><label class="form-label">目标与已知情况<textarea class="field" name="description" maxlength="1600">'+e(defDesc)+'</textarea></label><label class="form-label">交付负责人 / 邀请谁提出方案<select class="field" name="nominated">'+peopleOptions(s,defNom)+'</select></label><label class="form-label">拟邀请谁验收<select class="field" name="reviewer">'+peopleOptions(s,defRev)+'</select></label>'+privacy('你将担任跟进人。里程碑模式下受邀同事可协商或拒绝；轻量直达模式建项即进入推进，中途可随时升级。')+footer(action('back','返回讨论')+submit('我来跟进，建立事项','check'))+'</form>');
    if(fromLead){by(el,'[name="title"]').value=fromLead.title;by(el,'[data-dact="back"]').textContent='返回建议';}
    bind(el,'back',()=>fromLead?lead(ctx,fromLead.id):thread(ctx,c,mid));by(el,'form').addEventListener('submit',ev=>{
      ev.preventDefault();const v=Object.fromEntries(new FormData(ev.currentTarget));
      const res=fromLead
        ? ctx.model.createFromLead(fromLead.id,{title:v.title,description:v.description,nominated:v.nominated,reviewer:v.reviewer,mode:v.mode})
        : ctx.model.createFromMessage(c,mid,v.title,v.description,{nominated:v.nominated,reviewer:v.reviewer,mode:v.mode});
      resultAction(ctx,res,v.mode==='fast'?'轻量事项已建立，已直接进入推进。':'里程碑事项已建立，等待负责人确认方案。',r=>{ctx.openItem(r.id,{tab:'overview'});ctx.onWorkspaceAction?.('create',r.id,r);});
    });
    by(el,'[name="title"]').focus();
  }
  function thread(ctx,c,mid){
    const s=ctx.model.get(),m=message(s,c,mid);if(!m){ctx.toast('未找到原话');return;}
    const related=s.items.filter(i=>i.id===m.itemId || i.sources.some(a=>a.channel===c&&a.messageId===mid)),replies=m.replies||[];
    const row=r=>'<div class="thread-line">'+(r.external?'<span class="icon-btn" aria-hidden="true">'+icon('link',18)+'</span>':ctx.av(r.author,30))+'<div><b>'+e(sourceAuthor(s,r))+'</b><small>'+e(sourceInfo(s,r))+' · '+e(r.time)+'</small><p>'+e(r.text)+'</p></div></div>';
    const el=ctx.openModal('讨论串', '<div class="modal-kicker">'+icon('hash',14)+e(channel(s,c).name)+'</div>'+row(m)+
      (related.length?'<div class="result-section">关联事项</div>'+related.map(i=>'<button class="result-row" data-item="'+e(i.id)+'">'+icon('items',17)+'<span><b>'+e(i.title)+'</b><small>'+e(i.code)+' · '+e(i.status)+'</small></span>'+icon('chev',14)+'</button>').join(''):'')+
      (!m.kind?'<div class="inline-picks" style="margin:12px 0">'+action('summon','@Agent 建项','','at')+action('link','关联已有事项','','link')+'</div>':'')+
      '<div class="result-section">'+replies.length+' 条回复</div><div class="thread-log">'+(replies.length?replies.map(row).join(''):'<p class="empty-note">还没有回复，可以在这里补充。</p>')+'</div>'+
      '<form data-form="reply"><label class="form-label">以'+e(member(s,s.identity).name)+'的身份回复<textarea class="field" name="reply" maxlength="1800" required placeholder="在讨论串中补充…"></textarea></label>'+footer(submit('发送回复','send'))+'</form>');
    on(el,'[data-item]',b=>ctx.openItem(b.dataset.item));bind(el,'summon',()=>summon(ctx,c,mid));bind(el,'link',()=>link(ctx,c,mid,false));by(el,'form').addEventListener('submit',ev=>{ev.preventDefault();const r=ctx.model.reply(c,mid,new FormData(ev.currentTarget).get('reply'));if(showErr(ctx,r))return;ctx.refresh();thread(ctx,c,mid);ctx.toast('回复已发送。');});
  }
  function summon(ctx,c,mid){
    const s=ctx.model.get(),m=mid?message(s,c,mid):null;
    if(!s.channels.some(ch=>ch.id===c) || (mid&&(!m||m.kind))){ctx.toast('请选择频道成员的原话。');return;}
    const sg=s.suggestion,isMain=m&&sg.channel===c&&sg.sourceIds.includes(mid);
    const existing=m&&linked(s,c,mid)[0];
    const title=isMain?sg.title:existing?.title||(m?m.text.split(/[。！？\n]/)[0].slice(0,36):'');
    const me=member(s,s.identity),nom=isMain?'zhou':(m&&m.author!==s.identity?m.author:s.identity),rev=isMain?(s.members.tan?'tan':'lin'):s.identity;
    const recMode=isMain?'milestone':(ctx.model.inferMode?.(m?.text||'',title)||'fast');
    const el=ctx.openModal('@Agent 建项',box('# '+channel(s,c).name,'统一入口 @Agent · Router 自动路由','不再需要区分个人或空间助手。建项后频道留下公开回执，底层自动分配独立事项域 Worker 保障权限隔离。')+
      (m?quote(s,c,m,false):'')+'<form data-form="summon">'+
      '<label class="form-label">事项名称<input class="field" name="title" value="'+e(title)+'" required maxlength="90" placeholder="例如：核对客户回执编号"></label>'+
      '<label class="form-label">协同模式（Router 推荐）<select name="mode" class="field"><option value="fast"'+(recMode==='fast'?' selected':'')+'>⚡ 轻量直达（建项即进入推进 → 验收）</option><option value="milestone"'+(recMode==='milestone'?' selected':'')+'>🏁 里程碑契约（待协商 → 分阶段推进 → 验收）</option></select></label>'+
      '<label class="form-label">交付负责人 / 请谁提出方案<select class="field" name="nominated">'+peopleOptions(s,nom)+'</select></label><label class="form-label">拟邀请谁验收<select class="field" name="reviewer">'+peopleOptions(s,rev)+'</select></label>'+
      '<div class="form-label">协办人（选填，可协助提交材料但主责唯一）<div class="inline-picks">'+Object.values(s.members).filter(p=>p.id!==s.identity).map(p=>'<label><input type="checkbox" name="coOwner" value="'+e(p.id)+'"> '+e(p.name)+'</label>').join('')+'</div></div>'+privacy('此操作以'+me.name+'的身份公开发起 @Agent 指令。定向请求与私域草稿严格按权限域隔离。')+
      footer(action('cancel','取消')+submit('发送 @Agent 建项指令','send'))+'</form>');
    bind(el,'cancel',()=>ctx.closeModal());by(el,'form').addEventListener('submit',ev=>{
      ev.preventDefault();const f=new FormData(ev.currentTarget),titleVal=String(f.get('title')||'').trim();if(!titleVal){ctx.toast('请填写事项名称。');return;}
      const coOwners=f.getAll('coOwner');
      const r=ctx.model.send(c,'@Agent 建项：'+titleVal,{title:titleVal,mode:f.get('mode'),sourceIds:m?[m.id]:[],nominated:f.get('nominated'),reviewer:f.get('reviewer'),coOwners,participants:coOwners});
      resultAction(ctx,r,r.existing?'相同来源已有关联事项，沿用原事项域 Worker。':'事项已建立，@Agent 回执已发到频道。',x=>{ctx.openSource(c,x.receiptId);ctx.onWorkspaceAction?.('create',x.itemId,x);});
    });
  }
  function link(ctx,c,mid,isSuggestion,fromLeadId){
    const s=ctx.model.get(),leadObj=fromLeadId?s.discovery.leads.find(x=>x.id===fromLeadId&&x.owner===s.identity):null;
    const srcIds=leadObj&&leadObj.sourceIds?.length?leadObj.sourceIds:[mid];
    const msgs=srcIds.map(x=>message(s,c,x)).filter(Boolean);
    const available=s.items.filter(i=>!['done','cancelled'].includes(i.stage) && !srcIds.every(x=>(i.sources||[]).some(a=>a.channel===c&&a.messageId===x)));
    const el=ctx.openModal('关联已有事项',box('来源关联','选择要补充的事项','这 '+(msgs.length>1?msgs.length+' 条':'条')+'原话会出现在事项的来源记录中，原有负责人和期限保持不变。')+msgs.map(x=>quote(s,c,x,false)).join('')+
      (available.length?available.map(i=>'<button type="button" class="result-row" data-target="'+e(i.id)+'">'+icon('items',18)+'<span><b>'+e(i.title)+'</b><small>'+e(i.code)+' · '+e(i.status)+'</small></span>'+icon('chev',15)+'</button>').join(''):'<p class="empty-note">没有其他可关联的进行中事项。</p>')+footer(action('back','返回')));
    bind(el,'back',()=>isSuggestion?suggest(ctx):fromLeadId?lead(ctx,fromLeadId):thread(ctx,c,mid));
    on(el,'[data-target]',b=>{
      const id=b.dataset.target;
      const res=isSuggestion?ctx.model.linkItem(id):fromLeadId?ctx.model.linkLead(fromLeadId,id):ctx.model.attachSource(id,c,mid);
      resultAction(ctx,res,'原话已关联。',()=>ctx.openItem(id));
    });
  }
  function members(ctx){
    if(['tour','solo'].includes(ctx.getState?.().page))return;
    const s=ctx.model.get(),list=Object.values(s.members);
    const el=ctx.openModal('工作区成员与视角切换',box((s.workspace||'J3 系列交付与运营空间')+' · '+list.length+' 位跨部门成员','切换演示身份','以不同部门同事的视角检验个人私域隔离、脱敏草稿与跨部门交检流转。如需手动扮演每个角色，可关闭「队友自动响应」开关。')+list.map(p=>'<button type="button" data-person="'+e(p.id)+'" class="result-row">'+ctx.av(p.id,36)+'<span><b>'+e(p.name)+'</b><small>'+e(p.role)+'</small></span>'+(p.id===s.identity?'<span class="mini-status">当前身份</span>':icon('switch',16))+'</button>').join(''));
    on(el,'[data-person]',b=>{ctx.closeModal();ctx.useIdentity(b.dataset.person);});
  }
  function tourHelp(ctx){
    if(ctx.getState?.().page==='tour'){
      const el=ctx.openModal('演练说明',box('90 秒双视角交互演练','你始终是对接人沈悦','左侧看顾宁负责的事项域讨论，右侧是你自己的个人私域 Worker。顾宁和林可的操作由本地演示自动模拟。')+
        '<div class="step-line"><i>1</i><div><b>看事项何时发问</b><p>顾宁发出清单时无需回执。资料夹权限影响后续交付时，事项域 Worker 才向沈悦求助。</p></div></div>'+
        '<div class="step-line"><i>2</i><div><b>体验私域脱敏与拍板</b><p>右侧默认展开私人依据，已用删除线标出被剥离的敏感信息。核对后点击发送，或批量发送。</p></div></div>'+
        '<div class="step-line"><i>3</i><div><b>演练完进入 J3 跨部门工作台</b><p>亲手跑通一次闭环后，点击底部按钮进入包含 6 位跨部门成员的真实 J3 工作空间继续探索。</p></div></div>'+
        '<p class="demo-readout">这是本地模拟。只有你确认发送的正文会进入事项讨论。</p>'+footer(action('resume','继续演练','primary','play')));
      bind(el,'resume',ctx.closeModal);return;
    }
    const el=ctx.openModal('练习说明',box('资料交接 · 从频道建项走一遍','你的身份是对接人沈悦','你代表客户跟进这次交接。顾宁会提出方案和交付资料，林可负责验收，客户会在你联系后回复。')+
      '<div class="step-line"><i>1</i><div><b>从频道 @Agent 建项</b><p>发起事项并阅读顾宁提出的方案，可以直接接受，也可以要求调整一次。</p></div></div>'+
      '<div class="step-line"><i>2</i><div><b>判断是否需要回执</b><p>看到“发给您了”时，先核对双方有没有约定回执，再决定要不要提醒林可。</p></div></div>'+
      '<div class="step-line"><i>3</i><div><b>协调真正的阻塞</b><p>从日报找到影响交接的权限问题，联系客户并同步答复，看顾宁实测解锁并完成交付验收。</p></div></div>'+
      '<p class="demo-readout">其他成员的动作由本地脚本模拟。离开后可以继续练习，主工作区数据独立保留。</p>'+footer(action('resume','继续练习','primary','play')));
    bind(el,'resume',ctx.closeModal);
  }
  function guide(ctx){
    if(['tour','solo'].includes(ctx.getState?.().page))return tourHelp(ctx);
    const el=ctx.openModal('使用说明',box('LIMU 旗下产品 · 序间 v2','Router-Worker 跨部门协同空间','J3 系列交付与运营空间收录了市场、研发、质量、计划、人力行政 6 位同事与 4 个真实业务频道。')+
      '<div class="step-line"><i>1</i><div><b>自然聊着就被兜住 · 也可随时 @Agent 建项</b><p>在业务频道里无需刻意 @Agent，个人私域 Worker 会静默观察多轮讨论，闲聊保持安静，捕捉到隐含约定才在私域浮现询问卡；也可直接发「@Agent 建项：…」。</p></div></div>'+
      '<div class="step-line"><i>2</i><div><b>「我的工作台」私域脱敏拍板</b><p>在我的工作台查看已去重的「待我拍板」队列，核对个人私域 Worker 剥离敏感信息后的草稿，并用双按钮决定仅同步进展还是转交实测核验。</p></div></div>'+
      '<div class="step-line"><i>3</i><div><b>队友自动响应 vs. 切换 6 位成员</b><p>默认开启「🤖 队友自动响应」，你作为沈悦单人即可走通自然聊天建项、固件解阻核验与交付验收；关闭开关后可切换 6 位同事检验权限隔离。</p></div></div>'+
      '<p class="demo-readout">所有数据保存在当前浏览器 localStorage，未连接外部服务器。</p>'+
      footer(action('reset','重置工作区','subtle','reload')+action('observe','体验静默观察建项','','eye')+action('start','进入 90 秒演练','primary','play')));
    bind(el,'start',()=>ctx.navigate('tour'));
    bind(el,'observe',()=>ctx.navigate('channel','delivery'));
    bind(el,'reset',()=>{const n=ctx.openModal('重置工作区',box('重新开始','清除本工作区的演示操作？','J3 空间的消息、事项和日报会恢复为初始状态。独立演练的进度会保留。')+footer(action('back','保留当前进度')+action('confirm','确认重置','primary','reload')));bind(n,'back',()=>guide(ctx));bind(n,'confirm',()=>{ctx.closeModal();ctx.restoreDemo();});});
  }
  function search(ctx){
    if(['tour','solo'].includes(ctx.getState?.().page))return;
    const s=ctx.model.get();const el=ctx.openModal('搜索工作区','<label class="search-wrap">'+icon('search',18)+'<input class="search-input" type="search" aria-label="搜索频道、事项和讨论" placeholder="搜索频道、事项、编码或讨论…" maxlength="120"></label><div data-results aria-live="polite"></div>');
    const out=by(el,'[data-results]'),field=by(el,'input');
    const draw=()=>{const q=field.value.trim().replace(/^#/,'').toLowerCase();const match=t=>String(t).toLowerCase().includes(q);
      const cs=s.channels.filter(c=>match(c.name+' '+c.description));
      const facts=ctx.model.insights().facts;const items=s.items.filter(i=>match([i.code,i.title,i.description,i.status,member(s,i.owner).name,...i.history.map(h=>h.text),...facts.filter(f=>f.itemId===i.id).map(f=>f.text)].join(' ')));
      const notes=[];Object.entries(s.messages).forEach(([c,list])=>list.forEach(m=>{[m,...(m.replies||[])].forEach(r=>{if(match([r.text,sourceAuthor(s,r),sourceInfo(s,r)].join(' ')))notes.push({c,m,r});});}));
      const section=(title,content)=>content?'<h3 class="result-section">'+e(title)+'</h3>'+content:'';
      const row=(attrs,ic,title,sub)=>'<button class="result-row" type="button" '+attrs+'>'+icon(ic,17)+'<span><b>'+e(title)+'</b><small>'+e(sub)+'</small></span>'+icon('chev',13)+'</button>';
      out.innerHTML=section('频道',cs.map(c=>row('data-jump="'+e(c.id)+'"','hash',c.name,c.description)).join(''))+
        section('事项',items.map(i=>row('data-item="'+e(i.id)+'"','items',i.title,i.code+' · '+i.status)).join(''))+
        section(q?'讨论与回复':'近期讨论',(q?notes:notes.slice(0,4)).map(({c,m,r})=>row('data-mid="'+e(m.id)+'" data-c="'+e(c)+'"','chat',r.text,'# '+channel(s,c).name+' · '+sourceAuthor(s,r)+(r.external?' · '+sourceInfo(s,r):'')+' · '+r.time)).join(''));
      if(!out.innerHTML)out.innerHTML='<p class="empty-note">没有匹配的内容，可以换个关键词。</p>';
      on(out,'[data-jump]',b=>{ctx.closeModal();if(ctx.openChannel)ctx.openChannel(b.dataset.jump);else ctx.navigate('channel',b.dataset.jump);});on(out,'[data-item]',b=>ctx.openItem(b.dataset.item));on(out,'[data-mid]',b=>thread(ctx,b.dataset.c,b.dataset.mid));
    };
    field.addEventListener('input',draw);draw();field.focus();
  }
  function importSource(ctx,c){
    const s=ctx.model.get();
    if(!s.channels.some(ch=>ch.id===c)){ctx.toast('请先选择目标频道。');return;}
    const el=ctx.openModal('转入外部原话',box('手动转入 · # '+channel(s,c).name,'保留外部讨论的出处','把有权分享的一段原话带进频道，团队后续可以从这条消息建项或关联已有事项。')+
      '<form data-form="import"><label class="form-label">来源平台<select class="field" name="platform" required><option value="" selected disabled>选择来源平台</option><option value="飞书">飞书</option><option value="企业微信">企业微信</option></select></label><label class="form-label">原发言人<input class="field" name="author" maxlength="60" required placeholder="填写对方的姓名或群昵称"></label><label class="form-label">原话<textarea class="field" name="text" maxlength="1800" required placeholder="在这里粘贴与事项有关的内容…"></textarea></label>'+
      privacy('由'+member(s,s.identity).name+'手动转入，原发言人和来源平台将一同保留。不会登录、同步或通知外部群聊。')+footer(action('cancel','取消')+submit('转入并查看讨论','link'))+'</form>');
    bind(el,'cancel',()=>ctx.closeModal());by(el,'form').addEventListener('submit',ev=>{ev.preventDefault();const data=Object.fromEntries(new FormData(ev.currentTarget));resultAction(ctx,ctx.model.importSource(c,data),'原话已转入，可继续关联或建项。',r=>thread(ctx,c,r.id));});
  }
  function lead(ctx,id){
    const s=ctx.model.get(),l=s.discovery.leads.find(x=>x.id===id&&x.owner===s.identity);
    if(!l){ctx.toast('当前身份没有这条个人线索。');return;}
    if(l.itemId){ctx.openItem(l.itemId);return;}
    const srcIds=l.sourceIds&&l.sourceIds.length?l.sourceIds:[l.mid];
    const msgs=srcIds.map(x=>message(s,l.channel,x)).filter(Boolean);
    if(!msgs.length){ctx.toast('没有找到线索对应的消息。');return;}
    const modeLabel=l.mode==='milestone'?'🏁 里程碑契约':'⚡ 轻量直达';
    const nomName=l.nominated&&s.members[l.nominated]?s.members[l.nominated].name:'待确认';
    const revName=l.reviewer&&s.members[l.reviewer]?s.members[l.reviewer].name:'待确认';
    const planHtml='<div class="obs-modal-plan"><span class="sv-mode-pill '+(l.mode==='milestone'?'is-mile':'is-fast')+'">'+modeLabel+'</span><span>拟议负责人：<b>'+e(nomName)+'</b></span><span>拟议验收人：<b>'+e(revName)+'</b></span></div>'+(l.summary?'<p class="lead" style="margin-top:6px">'+e(l.summary)+'</p>':'');
    const el=ctx.openModal('私人跟进建议',box('🔒 个人私域 Worker · 仅你可见',l.status==='ignored'?'这条建议已忽略':'要把「'+l.title+'」建项跟进吗？',l.reason||'你在已授权频道提到了要推进的工作。可以先关联已有事项，也可以建立一个新事项。')+msgs.map(x=>quote(s,l.channel,x)).join('')+planHtml+privacy('只有你能看到这条建议，不会污染公屏。点「忽略」后同类话题不再打扰；建项后才会带入共享事项。')+
      footer((l.status==='new'?action('ignore','只是闲聊，忽略','subtle'):'')+action('link','关联已有事项','','link')+action('edit','调整后建项','','plus')+action('quick','一键建项','primary','check')));
    bindSources(ctx,el);
    bind(el,'ignore',()=>resultAction(ctx,ctx.model.ignoreLead(id),'已记为普通讨论，同类话题不再打扰。'));
    bind(el,'link',()=>link(ctx,l.channel,l.mid,false,l.id));
    bind(el,'edit',()=>newFromThread(ctx,l.channel,l.mid,l));
    bind(el,'quick',()=>{
      const r=ctx.model.createFromLead(id);
      resultAction(ctx,r,r.mode==='fast'?'轻量事项已建立，已直接进入推进。':'里程碑事项已建立，等待负责人确认方案。',x=>{ctx.openItem(x.id,{tab:'overview'});ctx.onWorkspaceAction?.('create',x.id,x);});
    });
  }
  window.LimuDialogs={tourHelp,suggest,create,thread,link,members,guide,search,importSource,lead,summon};
})();
