/* Detail pages for the local LIMU demo. No external services or dependencies. */
(function () {
  'use strict';
  const glyphs = {
    stars:'<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2z"/><path d="m20 2 .6 2.2L23 5l-2.4.8L20 8l-.7-2.2L17 5l2.3-.8z" fill="currentColor" stroke="none"/>',
    box:'<path d="M4 7.2 12 3l8 4.2v9.7L12 21l-8-4.1Z"/><path d="m4.2 7.3 7.8 4.2 7.8-4.2M12 11.5v9"/>',
    arrow:'<path d="M5 12h14m-5-5 5 5-5 5"/>', link:'<path d="M10 13.7a4 4 0 0 0 6 .1l2.6-2.7a4 4 0 0 0-5.7-5.7l-1.6 1.7m2.7 3.2a4 4 0 0 0-6-.1l-2.6 2.7a4 4 0 0 0 5.7 5.7l1.6-1.7"/>',
    lock:'<rect x="5" y="10" width="14" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v2"/>',
    file:'<path d="M13 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9z"/><path d="M13 3v6h6m-11 4h8m-8 4h6"/>',
    chart:'<path d="M4 4v16h16M8 16v-5m5 5V7m5 9v-6"/>', search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4.5 4.5"/>',
    check:'<path d="m5 12 4.5 4.5L20 6.5"/>', clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 6.8v5.5l3.5 2"/>',
    pin:'<path d="m6 17-3 4m2-8 6.6-6.5.2-3 1.2-1 7.8 7.8-1 1.2-3 .3-6.5 6.4z"/>',
    layers:'<path d="m3 8 9-5 9 5-9 5-9-5Zm1 5 8 4 8-4M4 17l8 4 8-4"/>',
    msg:'<path d="M21 11.5a8.4 8.4 0 0 1-9 8.5 10 10 0 0 1-4-.9L3 21l1.4-4.8a8.5 8.5 0 1 1 16.6-4.7Z"/>',
    calendar:'<rect x="3.5" y="5.5" width="17" height="15" rx="3"/><path d="M7.5 3v5m9-5v5m-13 3h17"/>',
    pulse:'<path d="M3 12h4l3.4-8 3.2 16 3-8H21"/>', flag:'<path d="M5 21V4.5c4-3 8 3 14 0v9c-6 3-10-3-14 0"/>',
    scope:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
    alert:'<path d="m12 3 9 17H3Z"/><path d="M12 9v4m0 3v.3"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
    swap:'<path d="M3 8h16l-3.7-3.6M21 16H5l3.7 3.6"/>',
    chevron:'<path d="m9 5 7 7-7 7"/>', send:'<path d="m3 4 18 8-18 8 3.3-7.9zM6.3 12H21"/>',
    list:'<path d="M8 6h12M8 12h12M8 18h12"/><path d="M4 6h.2M4 12h.2M4 18h.2" stroke-width="2.5"/>',
    bolt:'<path d="M13 2 4.5 13.5H12L11 22l8.5-11.5H12L13 2Z"/>',
    userplus:'<circle cx="9.5" cy="8" r="3.5"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M19 8v6M16 11h6"/>'
  };
  const g=(k,s=17)=>'<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+(glyphs[k]||glyphs.box)+'</svg>';
  const e=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const stages={draft:'待协商',proposed:'待确认',active:'进行中',review:'待验收',done:'已完成',cancelled:'已取消'};
  const state={filter:'all',query:''};
  const closed=i=>i.stage==='done'||i.stage==='cancelled';
  const member=(s,id)=>s.members[id]||(s.agents?.[id]?{name:s.agents[id].label,role:'@Agent · 事项跟进',initial:'A'}:{name:'待约定',role:'',initial:'·'});
  const name=(s,id)=>member(s,id).name;
  const av=(s,id)=>window.LimuUI&&s.members[id]?window.LimuUI.av(id,22):'<span class="sv-av sv-av-'+e(id||'none')+'" aria-hidden="true">'+(id?e((name(s,id)||'·').slice(-1)):'·')+'</span>';
  const badge=i=>'<span class="sv-badge sv-badge-'+e(i.stage)+'"><i></i>'+e(stages[i.stage]||i.status)+'</span>';
  const modePill=i=>i.mode==='fast'?'<span class="sv-mode-pill is-fast">'+g('bolt',11)+'轻量直达</span>':'<span class="sv-mode-pill is-mile">'+g('flag',11)+'里程碑</span>';
  const shortDate=d=>d?String(d).slice(5).replace('-','/'): '待约定';
  const dateCN=d=>{let a=(d||'').split('-');return a.length===3?Number(a[1])+'月'+Number(a[2])+'日':'待约定'};
  const channelName=(s,id)=>(s.channels.find(c=>c.id===id)||{}).name||id||'频道';
  const result=(ctx,r,success)=>{ if (!r||!r.ok){ctx.toast((r&&r.error)||'保存未完成，请重试');return false;} if(success)ctx.toast(success);return true; };
  const click=(n,s,f)=>n.querySelectorAll(s).forEach(el=>el.addEventListener('click',ev=>f(el,ev)));
  const linked=(el,ctx)=>click(el,'[data-sv-item]',a=>{
    const id=a.dataset.svItem;
    if(!a.hasAttribute('data-my-action')){ctx.openItem(id);return;}
    const s=ctx.model.get(),i=s.items.find(x=>x.id===id);
    if(!i||closed(i)||taskActor(i)!==s.identity){ctx.openItem(id);return;}
    if(i.blocker?.phase!=='verify'&&i.blocker?.requestId){
      const q=(i.comments||[]).find(c=>c.requestId===i.blocker.requestId&&c.status==='open'&&c.to===s.identity);
      if(q){ctx.openItem(id,{tab:'talk',requestId:q.requestId});return;}
    }
    ctx.openItem(id,{tab:'overview',target:!i.blocker&&i.stage==='review'?'review':'action'});
  });
  const section=(k,title,note)=>'<div class="sv-section-h"><h3>'+g(k,16)+e(title)+'</h3>'+(note?'<span>'+e(note)+'</span>':'')+'</div>';
  const pageHead=(title,desc,addon='')=>'<header class="sv-heading"><div><h1>'+e(title)+'</h1><p>'+e(desc)+'</p></div>'+addon+'</header>';
  const blank=(k,title,desc)=>'<div class="sv-empty">'+g(k,23)+'<strong>'+e(title)+'</strong><small>'+e(desc)+'</small></div>';
  const nextActor=i=>({draft:i.declined?i.follower:i.nominated,proposed:i.follower,active:i.owner,review:i.reviewer})[i.stage];
  const taskActor=i=>i.blocker?.nextActor||nextActor(i);
  const canDeliver=(i,me)=>i.owner===me||(Array.isArray(i.coOwners)&&i.coOwners.includes(me));
  const nextAction=i=>i.blocker?(i.blocker.phase==='verify'?'实测核验能否解除阻塞':'协调阻塞并转交核验'):(i.scopeOpen?'核实待澄清口径':({draft:i.declined?'协调已拒绝请求（可转派）':'提出交付方案',proposed:'确认交付方案',active:'推进'+(i.nextMilestone||'交付'),review:'验收'+(i.nextMilestone||'交付物')})[i.stage]||'查看记录');
  const button=(act,label,kind='alt',ico='')=>'<button type="button" class="sv-b sv-'+kind+'" data-sv-action="'+e(act)+'">'+(ico?g(ico,15):'')+e(label)+'</button>';
  function mount(ctx,sectionName,html){
    ctx.main.innerHTML='<div class="subview sv-page sv-'+sectionName+'">'+html+'</div>';
    return ctx.main.querySelector('.subview');
  }
  function roleTags(i,me){
    const tags=[];
    if(i.owner===me)tags.push('负责人');
    else if((i.coOwners||[]).includes(me))tags.push('协办人');
    if(i.reviewer===me)tags.push('验收人');
    if(i.follower===me&&!tags.length)tags.push('跟进人');
    return tags.length?'<span class="sv-roletag">'+e(tags.join(' · '))+'</span>':'';
  }
  function itemRows(s,items,me=''){
    return items.map(i=>'<button type="button" class="sv-itemrow" data-sv-item="'+e(i.id)+'"><span class="sv-rowicon t-'+e(i.stage)+'">'+g(i.stage==='done'?'check':i.stage==='review'?'scope':i.mode==='fast'?'bolt':'box',20)+'</span><span class="sv-rowname"><strong>'+e(i.title)+'</strong><small>'+e(i.code||'事项')+'<b>·</b># '+e(channelName(s,i.channel))+'<b>·</b>'+e(i.mode==='fast'?'轻量直达':'里程碑')+(me?roleTags(i,me):'')+'</small></span>'+badge(i)+'<span class="sv-owner">'+av(s,i.owner)+'<span>'+e(name(s,i.owner))+'</span></span><span class="sv-due">'+g('calendar',14)+e(i.due?shortDate(i.due):'待约定')+'</span>'+g('chevron',15)+'</button>').join('');
  }
  function renderItems(ctx){
    const s=ctx.model.get(),items=s.items,options=[['all','全部事项',items.length],['open','跟进中',items.filter(i=>!closed(i)).length],['closed','已结束',items.filter(closed).length]];
    const html=pageHead('事项中心','沿着一件事，查看原话、双速契约、责任人与客观留痕。','<span class="scope-badge scope-item">👥 仅事项参与人可见</span>')+
      '<div class="sv-toolbar"><div class="sv-seg" role="group" aria-label="事项筛选">'+options.map(([key,label,n])=>'<button type="button" data-filter="'+key+'" aria-pressed="'+(state.filter===key)+'" class="'+(state.filter===key?'selected':'')+'">'+label+'<b>'+n+'</b></button>').join('')+'</div><label class="sv-search">'+g('search',16)+'<input aria-label="搜索事项" placeholder="搜索事项、编码或负责人" maxlength="80" value="'+e(state.query)+'"></label></div>'+
      '<div class="sv-list-head"><span>事项名称</span><span>状态</span><span>负责人</span><span>当前期限</span></div><div class="sv-results"></div>';
    const el=mount(ctx,'items',html);
    const draw=()=>{const q=state.query.trim().toLowerCase();const shown=items.filter(i=>(state.filter==='all'||(state.filter==='closed')===closed(i))&&[i.title,i.code,name(s,i.owner),i.description].join(' ').toLowerCase().includes(q));const rows=el.querySelector('.sv-results');rows.innerHTML=shown.length?itemRows(s,shown):blank('search','没有匹配的事项','可以换个关键词，或切换事项筛选。');linked(rows,ctx);};
    draw();click(el,'[data-filter]',a=>{state.filter=a.dataset.filter;renderItems(ctx)});el.querySelector('input').addEventListener('input',ev=>{state.query=ev.target.value;draw()});
  }
  function renderPersonal(ctx){
    const s=ctx.model.get(),me=s.identity,who=member(s,me);
    const inbox=ctx.model.workspaceInbox?.()||{drafts:[],readyCount:0};
    const readyItemIds=new Set((inbox.drafts||[]).filter(d=>d.status==='ready').map(d=>d.itemId));
    // Deduplicate: items already shown as open Action Inbox draft cards are not repeated in "等我处理"
    const directMine=s.items.filter(i=>!closed(i)&&!readyItemIds.has(i.id)&&(taskActor(i)===me||(i.stage==='active'&&!i.blocker&&i.scopeOpen&&canDeliver(i,me))));
    const following=s.items.filter(i=>(i.participants||[i.follower,i.owner,i.reviewer,i.nominated,...(i.coOwners||[])]).includes(me)&&!closed(i));
    const suggest=s.suggestion, hasClue=me==='shen'&&suggest.status==='new';
    const dynLeads=(s.discovery?.leads||[]).filter(l=>l.owner===me&&l.status==='new');
    const actionTotal=inbox.readyCount+(hasClue?1:0)+dynLeads.length+directMine.length;

    const leadCard=hasClue?'<article class="sv-lead"><div class="sv-leadtop"><span class="sv-glyph">'+g('stars',22)+'</span><span class="sv-label">新发现建项线索 · # 项目交付与交检</span><span class="scope-badge scope-private">🔒 仅你可见</span></div><h2>'+e(suggest.title)+'，要建项跟进吗？</h2><p>'+e(suggest.description)+'</p><div class="sv-quote">“客户临时要求 J317 补做 5 天成品温度筛选和 J 检，但仍希望周五能先发首批。”<small>沈悦 · # 项目交付与交检</small></div><div class="sv-actions">'+button('suggest','查看建项建议','primary','stars')+'</div></article>':'';
    const restoreClue=(me==='shen'&&suggest.status==='ignored')?'<div class="sv-restore">'+button('restore','重新查看被忽略的 J317 建项建议','text')+'</div>':'';
    const dynCards=dynLeads.map(l=>{
      const turns=(l.sourceIds&&l.sourceIds.length)||1;
      const modeTag=l.mode==='milestone'?'里程碑':'轻量直达';
      return '<button type="button" class="sv-followrow" data-lead="'+e(l.id)+'"><span class="sv-rowicon t-draft">'+g('stars',17)+'</span><span><strong>静默观察线索：'+e(l.title)+'</strong><small># '+e(channelName(s,l.channel))+' · '+(turns>1?'串联 '+turns+' 句原话':'隐含约定')+' · 推荐'+modeTag+'</small></span><span class="sv-badge sv-badge-draft"><i></i>仅你可见</span>'+g('chevron',15)+'</button>';
    }).join('');
    const directCards=directMine.map(i=>'<button type="button" class="sv-followrow" data-my-action data-sv-item="'+e(i.id)+'"><span class="sv-rowicon t-'+e(i.stage)+'">'+g(i.stage==='review'?'scope':i.scopeOpen?'alert':'flag')+'</span><span><strong>'+e(nextAction(i))+'</strong><small>'+e(i.code)+' · '+e(i.title)+' · '+e(i.mode==='fast'?'轻量直达':'里程碑')+'</small></span>'+badge(i)+g('chevron',15)+'</button>').join('');

    const noAction=!actionTotal?blank('check','太棒了，当前没有待你拍板的事项','其他成员接受责任或完成前置步骤前，系统不会无故打扰你。'):'';
    const npcState=ctx.isNpcAuto?.()?'开启（操作后队友自动回应）':'关闭（可切换 6 位成员体验可见边界隔离）';
    const html=pageHead('我的工作台','聚焦「待我拍板」与我参与的全部工作，所有私人依据与脱敏草稿仅你本人可见。','<span class="scope-badge scope-private">🔒 仅你可见 · @Agent 私下提醒</span>')+
      '<div class="sv-identityline">'+av(s,me)+'<span>当前身份 <b>'+e(who.name)+'</b><em>·</em>'+e(who.role)+'<em>·</em>队友自动响应：'+e(npcState)+'</span>'+button('switch','切换演示身份','text','swap')+'</div>'+
      '<section class="sv-layer" aria-label="第一层：待我拍板">'+
        section('stars','一、待我拍板（Action Inbox）',actionTotal?actionTotal+' 项已去重':'已清空')+
        '<div id="ws-inbox-slot"></div>'+
        leadCard+restoreClue+
        (dynCards||directCards?'<div class="sv-followlist">'+dynCards+directCards+'</div>':'')+
        noAction+
      '</section>'+
      '<details class="sv-global-wrap" open><summary>'+g('layers',16)+'<strong>二、我跟进与参与的全局视图</strong><span>'+following.length+' 项进行中</span>'+g('chevron',14)+'</summary>'+
        (following.length?'<div class="sv-followlist">'+itemRows(s,following,me)+'</div>':blank('layers','还没有参与的事项','在频道里 @Agent 建项或关联事项后，会集中呈现在这里。'))+
      '</details>'+
      '<div class="sv-footnote">'+g('lock',14)+'@Agent 在这里仅使用你已授权的私人上下文；划掉的敏感信息绝不进入事项讨论或空间日报。</div>';
    const el=mount(ctx,'personal',html);
    linked(el,ctx);
    click(el,'[data-sv-action="suggest"]',()=>ctx.openSuggest());
    click(el,'[data-sv-action="switch"]',()=>ctx.switchIdentity());
    click(el,'[data-sv-action="restore"]',()=>{if(result(ctx,ctx.model.restoreSuggestion(),'已恢复 J317 建项建议'))ctx.refresh();});
  }
  function renderBrief(ctx){
    const s=ctx.model.get(),d=ctx.model.insights(), facts=d.facts||[],q=d.questions||[],risks=d.risks||[];
    const record=(r,css,icon,tag)=>'<article class="sv-record '+css+'"><span class="sv-recicon">'+g(icon,18)+'</span><div><span class="sv-kicker">'+e(tag)+'</span><h4>'+e(r.title)+'</h4><p>'+e(r.text)+'</p><div class="sv-sourcelinks">'+[...new Set(r.itemIds||(r.itemId?[r.itemId]:[]))].map(id=>{const i=s.items.find(x=>x.id===id);return i?'<button type="button" data-sv-item="'+e(id)+'">'+g('link',13)+e(i.title)+g('chevron',11)+'</button>':''}).join('')+'</div></div></article>';
    const html=pageHead('事项动态','随事项操作实时更新的共享事实、待核实口径与排期冲突。每日归档保存在空间日报。','<span class="scope-badge scope-space">📊 仅看公开进度 · 不含私聊</span>')+
      '<div class="sv-summary">'+[[facts.length,'已确认变化','check','green'],[q.length,'待核实口径','scope','gold'],[risks.length,'待协调排期','layers','purple']].map(([n,label,ic,t])=>'<div class="sv-stat '+t+'"><span>'+g(ic,16)+e(label)+'</span><strong>'+n.toString().padStart(2,'0')+'</strong></div>').join('')+'</div>'+
      section('layers','待协调排期','@Agent 空间汇总提示')+(risks.length?risks.map(r=>record(r,'sv-risk','layers','跨事项交检提醒')).join(''):blank('check','当前未发现交检验收重叠','同一位验收人的已确认安排发生重叠时，会在这里提示。'))+
      section('scope','待核实口径','需当事人澄清')+(q.length?q.map(r=>record(r,'sv-question','scope','等待核实')).join(''):blank('check','暂无待核实口径','已澄清的疑点不会重复提醒。'))+
      section('pulse','已确认变化','来自事项记录')+(facts.length?facts.map(r=>record(r,'sv-fact','check',r.time||'事项更新')).join(''):blank('pulse','暂无事项变化','团队确认的交付和验收会在这里呈现。'))+
      '<div class="sv-footnote">'+g('lock',14)+'汇总范围仅限已公开的事项状态、约定和期限，绝不触达任何个人私聊与未发草稿。</div>';
    const el=mount(ctx,'brief',html);linked(el,ctx);
  }
  const svTabs=[['talk','讨论','msg'],['overview','概览','list'],['record','记录','pulse']];
  function safeUrl(input){
    try{const u=new URL(input);if(['https:','http:'].includes(u.protocol))return u.href;}catch(_){}
    return '';
  }
  function verifierChoice(s,i,b,attr=''){
    if(b?.verifier)return '';
    return '<label class="sv-field">指定核验人<select name="verifier" '+attr+'><option value="">请选择核验人</option>'+(i.participants||[]).map(id=>'<option value="'+e(id)+'">'+e(name(s,id))+'</option>').join('')+'</select></label>';
  }
  function workDiscussion(s,i,agent,inbox){
    const participants=agent?.participants||[],memberCanSee=!!agent&&participants.includes(s.identity);
    const records=(i.comments||[]).filter(c=>c.kind!=='agent-request'||memberCanSee);
    const openItem=!closed(i),me=name(s,s.identity);
    const ready=new Set(inbox?.identity===s.identity?(inbox.drafts||[]).filter(d=>d.itemId===i.id&&d.status==='ready').map(d=>d.requestId):[]);
    const waitingForMe=c=>memberCanSee&&openItem&&c.kind==='agent-request'&&c.to===s.identity&&c.status!=='withdrawn'&&c.status!=='answered'&&!c.replies?.length;
    const priority=records.filter(waitingForMe),other=records.filter(c=>!waitingForMe(c));
    const when=c=>e([c.date&&c.date!==s.date?shortDate(c.date):'',c.time].filter(Boolean).join(' '));
    const body=t=>'<p class="sv-talk-text">'+e(t)+'</p>';
    function ordinary(c){
      return '<article class="sv-talk-row"><div class="sv-talk-by">'+av(s,c.author)+'<strong>'+e(name(s,c.author))+'</strong><time>'+when(c)+'</time></div>'+body(c.text)+'</article>';
    }
    function request(c){
      const replies=Array.isArray(c.replies)?c.replies:[],answered=c.status==='answered'||!!replies.length,mine=waitingForMe(c);
      const status=answered?'已答复':c.status==='withdrawn'?'请求已结束':!openItem?'事项已结束':mine?'':'等'+name(s,c.to)+'答复';
      const flag=status?'<small class="sv-talk-state'+(answered?' is-answered':'')+'">'+e(status)+'</small>':'';
      const nested=replies.map(r=>{
        const resLabel={'blocker-handoff':'已转交核验人实测','blocker-cleared':'核验通过，阻塞已解除','blocker-returned':'仍受阻，已退回协调'}[r.kind];
        return '<blockquote class="sv-talk-reply" data-work-reply="'+e(r.id)+'"><div class="sv-talk-by">'+av(s,r.author)+'<strong>'+e(name(s,r.author))+'</strong><small>'+e(r.via==='personal-agent'?'已授权脱敏公开回复':'本人回复')+'</small><time>'+when(r)+'</time></div>'+body(r.text)+(resLabel?'<small class="sv-block-outcome">'+e(resLabel)+'</small>':'')+'</blockquote>';
      }).join('');
      const b=i.blocker,active=memberCanSee&&openItem&&c.status!=='withdrawn'&&c.to===s.identity&&b?.id&&c.blockerId===b.id&&c.requestId===b.requestId&&b.nextActor===s.identity;
      const handoff=active&&b.phase==='coordinate',verify=active&&b.phase==='verify'&&b.verifier===s.identity;
      const next=b?.verifier?name(s,b.verifier):'核验人';
      const submitBar=handoff
        ? '<div class="sv-talk-submit sv-dual-submit"><button type="button" class="sv-b sv-alt" data-work-submit="reply">'+g('msg',14)+'仅同步最新进展</button><button type="button" class="sv-b sv-primary" data-work-submit="handoff">'+g('send',14)+'已解决，转交'+e(next)+'核验</button></div>'
        : '<div class="sv-talk-submit"><small>发送后，本事项参与人可见。</small><button type="submit" class="sv-b sv-primary">'+g('send',14)+'确认发回此请求</button></div>';
      const replyForm=mine?'<details class="sv-talk-write" data-work-compose="'+e(c.requestId)+'"><summary>'+g('msg',13)+' 自己写回复</summary><form data-work-answer="'+e(c.requestId)+'"><label class="sv-field">以'+e(me)+'的身份答复<textarea name="text" rows="2" maxlength="1200" required placeholder="写下你确认可以公开的新事实或进展…"></textarea></label>'+(handoff?verifierChoice(s,i,b):'')+submitBar+'<p class="sv-form-error" role="status"></p></form></details>':'';
      const draft=mine&&ready.has(c.requestId)?'<button type="button" class="sv-talk-draft" data-work-draft="'+e(c.requestId)+'">'+g('lock',13)+'去「我的工作台」查看脱敏草稿'+g('chevron',11)+'</button>':'';
      const verifyButtons=verify?'<div class="sv-verify-actions" aria-label="记录核验结果">'+button('verify-pass','核验通过，解除阻塞','primary','check')+button('verify-return','仍受阻，退回协调','alt','flag')+'</div>':'';
      const continuation=!mine&&handoff?'<div class="sv-verify-actions">'+button('handoff','已解决，转交'+next+'核验','primary','send')+'</div>':'';
      const actions=(mine?'<div class="sv-talk-response">'+replyForm+draft+'</div>':'')+verifyButtons+continuation;
      return '<article class="sv-talk-row sv-talk-request'+(mine?' is-mine':'')+'" data-work-request="'+e(c.requestId)+'" tabindex="-1"><div class="sv-talk-by"><span class="sv-talk-agent" aria-hidden="true">'+g('stars',14)+'</span><strong>'+e(agent?.label||c.agentLabel||'@Agent · 事项跟进')+'</strong><time>'+when(c)+'</time>'+flag+'</div><p class="sv-talk-text"><b>@'+e(name(s,c.to))+'</b> '+e(c.text)+'</p>'+nested+actions+'</article>';
    }
    const ask=memberCanSee&&openItem?'<details class="sv-talk-write sv-talk-ask" data-work-ask-open><summary>'+g('stars',13)+' 请 @Agent 提问</summary><form data-work-ask><label class="sv-field">向谁提问<select name="to" required><option value="" selected disabled>选择事项参与人</option>'+participants.map(id=>'<option value="'+e(id)+'">'+e(name(s,id))+' · '+e(member(s,id).role)+'</option>').join('')+'</select></label><label class="sv-field">需要对方确认什么？<textarea name="text" rows="2" maxlength="1200" required placeholder="写下一个具体问题…"></textarea></label><div class="sv-talk-submit"><small>由 @Agent 署名发送，仅本事项参与人可见。</small><button type="submit" class="sv-b sv-primary">'+g('send',14)+'确认发送事项请求</button></div><p class="sv-form-error" role="status"></p></form></details>':'';
    const addComment=openItem?'<details class="sv-talk-write sv-talk-note" data-talk-compose><summary>'+g('msg',14)+' 写一条发言</summary><form data-sv-form="comment"><label class="sv-field">以'+e(me)+'的身份发言<textarea rows="2" name="note" maxlength="1200" required placeholder="补充这件事的进展或问题…"></textarea></label><div class="sv-talk-submit"><small>发送到本事项的讨论中。</small><button type="submit" class="sv-b sv-primary">'+g('send',14)+'发送讨论</button></div><p class="sv-form-error" aria-live="polite"></p></form></details>':'';
    const pending=priority.length?'<div class="sv-talk-priority"><strong><i></i>等你答复</strong><span>'+priority.length+' 条</span></div>'+priority.map(request).join(''):'';
    const rest=other.length?((priority.length?'<div class="sv-talk-divider">其他发言</div>':'')+other.map(c=>c.kind==='agent-request'?request(c):ordinary(c)).join('')):'';
    return '<section class="sv-talk" aria-label="讨论内容">'+pending+rest+(!records.length?'<p class="sv-talk-empty">'+(openItem?'还没有发言，可以在这里补充进展。':'没有留下讨论记录。')+'</p>':'')+(openItem?'<div class="sv-talk-tools">'+addComment+ask+'</div>':'')+'</section>';
  }
  function bindWorkDiscussion(el,id,ctx,opts,update){
    const scrollTo=q=>{const node=[...el.querySelectorAll('[data-work-request]')].find(n=>n.dataset.workRequest===q);if(node){node.scrollIntoView({block:'nearest'});node.focus({preventScroll:true});}};
    if(opts.requestId)scrollTo(opts.requestId);
    el.querySelectorAll('[data-work-draft]').forEach(button=>button.addEventListener('click',()=>{
      const rid=button.dataset.workDraft,inbox=ctx.model.workspaceInbox?.();
      if(!inbox?.drafts.some(d=>d.itemId===id&&d.requestId===rid&&d.status==='ready')){ctx.toast('这条草稿已不在你的待处理列表中。');update({tab:'talk'});return;}
      ctx.navigate('personal');
      requestAnimationFrame(()=>{
        const card=[...ctx.main.querySelectorAll('#split-private [data-request]')].find(node=>node.dataset.request===rid);
        if(card){card.setAttribute('tabindex','-1');card.scrollIntoView({block:'start'});card.focus({preventScroll:true});}
      });
    }));
    const editors=[...el.querySelectorAll('.sv-talk-write')];
    editors.forEach(d=>d.addEventListener('toggle',()=>{
      if(!d.open)return;
      editors.forEach(other=>{if(other!==d)other.open=false;});
      d.querySelector('select,textarea')?.focus({preventScroll:true});
    }));
    function submitAnswerForm(form,intent){
      const M=ctx.model,fd=new FormData(form),txt=String(fd.get('text')||'').trim(),q=form.dataset.workAnswer;
      const error=form.querySelector('.sv-form-error');
      if(!txt){error.textContent='请先填写内容。';return;}
      const hand=intent==='handoff';
      const out=q?M.workspaceResponses.answer(q,txt,{intent:hand?'handoff':'reply',verifier:fd.get('verifier')||undefined}):M.askForUpdate(id,fd.get('to'),txt);
      if(!out?.ok){error.textContent=out?.error||'暂时无法发送，请检查当前事项和身份。';return;}
      ctx.toast(q?(out.skipped?'这条请求已有回复，无需重复发送。':hand?'已公开新事实，并转交核验人实测核验。':'你的进展回复已写回原请求。'):'@Agent 已发出定向提问。');
      ctx.refresh();update({tab:'talk',requestId:out.nextRequestId||q||out.requestId||out.id});
      if(q&&!out.skipped)ctx.onWorkspaceAction?.(hand?'handoff':'answer',id,out);
    }
    el.querySelectorAll('[data-work-submit]').forEach(btn=>btn.addEventListener('click',()=>{
      submitAnswerForm(btn.closest('form'),btn.dataset.workSubmit);
    }));
    el.querySelectorAll('[data-work-ask],[data-work-answer]').forEach(form=>form.addEventListener('submit',ev=>{
      ev.preventDefault();submitAnswerForm(form,'reply');
    }));
  }
  function item(id,ctx,opts={}){
    const s=ctx.model.get(),i=s.items.find(x=>x.id===id);
    if(!i){ctx.toast('未找到这个事项');return;}
    const legacyTabs={source:'record',history:'record',agent:'overview'};
    const requested=legacyTabs[opts.tab]||opts.tab||(opts.form?'overview':'talk');
    const tab=svTabs.some(([k])=>k===requested)?requested:'talk',form=opts.form||'';
    const recordKind=opts.kind||(opts.tab==='history'||opts.tab==='source'?opts.tab:'all');
    const me=s.identity,actor=nextActor(i),person=member(s,me),can=me===actor||(i.stage==='active'&&canDeliver(i,me));
    const agent=ctx.model.getItemAgent(i.id);
    const hasQuestion=(ctx.model.insights().questions||[]).some(q=>q.itemId===id);
    const current=(i.milestones||[]).find(m=>m.status==='review'||m.status==='active')||(i.milestones||[]).find(m=>m.status!=='done');
    const adjustable=current&&['active','review'].includes(i.stage)&&['active','review'].includes(current.status)&&current.due&&current.slot;
    const overlapping=(ctx.model.insights().risks||[]).some(r=>r.itemIds.includes(id));
    const msLabel=current&&current.name||i.nextMilestone||'交付物';
    const isRelease=i.kind==='release',isFast=i.mode==='fast';
    const step=isFast?({active:0,review:1,done:2,cancelled:2}[i.stage]||0):({draft:0,proposed:0,active:1,review:2,done:3,cancelled:3}[i.stage]||0);
    const mainBtn=(act,label,icon)=>button(act,label,'primary',icon);
    const noteEntry=(label,placeholder,req=true)=>'<label class="sv-field">'+e(label)+'<textarea rows="2" name="note" placeholder="'+e(placeholder)+'" maxlength="1200" '+(req?'required':'')+'></textarea></label>';
    let actions='',actionTitle='',actionNote='';
    if(i.stage==='draft'){
      actionTitle=i.declined?'受邀人暂未接受（可重议或转派）':('等待'+name(s,i.nominated)+'提出方案');
      actionNote=i.declined?('公开说明：'+i.decision+'。跟进人可直接转派给其他同事、补充讨论或取消事项。'):(i.decision?'需要调整：'+i.decision:'需求已记录。交付责任、分批日期和交检条件需由受邀人亲自确认。');
      if(me===i.nominated)actions=mainBtn('propose',i.declined?'重新提出方案':'提出交付方案','flag')+(i.declined?'':button('decline','拒绝此请求','text'));
      else if(i.declined&&me===i.follower)actions=mainBtn('reassign','转派给其他成员','swap')+button('discuss','补充讨论','alt','msg');
    }
    if(i.stage==='proposed'){actionTitle='交付方案待确认';actionNote=(i.proposal&&i.proposal.note)||'确认后，负责人和约定日期会写入事项。';if(me===i.follower)actions=mainBtn('accept','接受交付方案','check')+button('negotiate','请求调整','alt');}
    if(i.stage==='active'){
      actionTitle=hasQuestion?'先核实待澄清口径':'准备提交'+msLabel;
      actionNote=hasQuestion?(i.scopePrompt?.text||'请负责人核实差异口径并补充客观依据。'):'由'+name(s,i.owner)+((i.coOwners||[]).length?'（协办：'+i.coOwners.map(x=>name(s,x)).join('、')+'）':'')+'提交成果，再请'+name(s,i.reviewer)+'验收。';
      if(canDeliver(i,me))actions=hasQuestion?mainBtn('scope','核实并澄清口径','scope'):mainBtn('deliver','提交'+msLabel,'file');
    }
    if(i.stage==='review'){actionTitle=msLabel+'待验收';actionNote='已记录交付。请'+name(s,i.reviewer)+'根据约定决定是否通过。';if(me===i.reviewer)actions=mainBtn('approve','验收通过','check')+button('changes','要求修改','alt');}
    if(closed(i)){actionTitle=i.stage==='done'?'事项已完成':'事项已取消';actionNote='@Agent 已停止日常跟进催办，所有交付记录与客观证据链永久可查。';}
    if(!closed(i)&&!can&&actor&&!actions)actions=button('switch-next','切换为'+name(s,actor)+'亲自操作','alt','swap');
    const dateField=(key,label,value)=>'<label class="sv-field">'+e(label)+'<input type="date" required name="'+e(key)+'" value="'+e(value)+'"></label>';
    const proposeDefault=i.proposal||{};
    const propFields=isRelease?'<div class="sv-twofields">'+dateField('betaDue','M1 首批交付日',proposeDefault.betaDue||'2026-12-04')+dateField('finalDue','M2 正式批次交付日',proposeDefault.finalDue||'2026-12-09')+'</div><label class="sv-field">首批交检验收时段<select name="slot"><option>下午</option><option>上午</option></select><small>'+e(name(s,i.reviewer))+'在交付当天验收。M2 温筛与 J 检批次另行确认时段。</small></label>':'<label class="sv-field">交付物名称<input name="name" maxlength="90" required value="'+e(proposeDefault.name||i.title)+'"></label>'+dateField('due','交付日期',proposeDefault.due||'2026-12-04');
    const slotField='<label class="sv-field">新的验收时段<select name="slot" required>'+['上午','下午'].filter(v=>!current||v!==current.slot).map(v=>'<option value="'+v+'">'+v+'</option>').join('')+'</select></label>';
    const blocker=agent&&!closed(i)&&i.blocker;
    const coord=!!blocker&&blocker.phase==='coordinate'&&blocker.nextActor===me,verifying=!!blocker&&blocker.phase==='verify'&&blocker.verifier===me&&blocker.nextActor===me;
    const originName=x=>s.channels.find(c=>c.id===x.channel)?.name||x.channel;
    const dependencies=s.items.filter(x=>x.id!==i.id&&x.channel!==i.channel&&!closed(x));
    const pickDependency=dependencies.length?'<label class="sv-field">依赖其他频道的事项（选填）<select name="dependency"><option value="">无关联依赖</option>'+dependencies.map(x=>'<option value="'+e(x.id)+'"># '+e(originName(x))+' · '+e(x.title)+'</option>').join('')+'</select></label>':'';
    const upstream=blocker?.dependencyId&&s.items.find(x=>x.id===blocker.dependencyId);
    const verifierName=blocker?.verifier?name(s,blocker.verifier):'核验人';
    const memberOpts=Object.values(s.members).map(p=>'<option value="'+e(p.id)+'">'+e(p.name)+' · '+e(p.role)+'</option>').join('');
    const coOwnerChecks=Object.values(s.members).filter(p=>p.id!==i.owner).map(p=>'<label class="sv-check-pill"><input type="checkbox" name="coOwner" value="'+e(p.id)+'" '+((i.coOwners||[]).includes(p.id)?'checked':'')+'>'+e(p.name)+' · '+e(p.role)+'</label>').join('');
    const fs={
      block:['记录阻塞',noteEntry('什么情况使工作无法继续？','写下具体缺什么，以及判断的依据。')+'<label class="sv-field">下一步由谁协调<select name="who">'+(agent?.participants||[]).map(id=>'<option value="'+e(id)+'">'+e(name(s,id))+'</option>').join('')+'</select></label>'+pickDependency+'<p class="sv-proofline">@Agent 会在本事项讨论里向这位参与人发出定向请求。</p>','记录阻塞并通知协调人'],
      ...(coord?{handoff:['已解决，转交'+verifierName+'核验',noteEntry('新核实的解决事实','写明提供方、内容，以及你核实到的新进展。')+verifierChoice(s,i,blocker,'required')+'<p class="sv-proofline">提交后会公开这条进展，并请核验人实测确认。核验通过前阻塞仍保留。</p>','公开进展并转交核验']}:{}),
      ...(verifying?{'verify-pass':['核验通过，解除阻塞',noteEntry('实际核验的依据','你检查/实测了什么？写明可以恢复推进的结果。'),'确认核验通过，解除阻塞'],'verify-return':['仍受阻，退回协调',noteEntry('核验依据与仍缺的内容','写明实测结果，以及协调人还需要补充什么。'),'保留阻塞并退回协调']}:{}),
      reassign:['转派职责（Reassign）','<label class="sv-field">转派哪项职责<select name="roleScope"><option value="owner">交付负责人</option><option value="reviewer">验收人</option>'+(blocker?'<option value="coordinator">阻塞协调人</option><option value="verifier">阻塞核验人</option>':'')+'</select></label><label class="sv-field">转派给谁<select name="target" required>'+memberOpts+'</select></label>'+noteEntry('公开转派原因','例如：原负责人休假 / 交检窗口冲突，改由其他同事接手。')+'<p class="sv-proofline">转派记录会公开写入事项历史，并自动更新本事项可见成员名单。</p>','确认转派'],
      coowners:['设置协办人（Co-owner）','<p class="sv-proofline">协办人可查看本事项讨论并协助提交材料，但主交付负责人（'+e(name(s,i.owner||i.nominated))+'）职责保持唯一。</p><div class="sv-check-grid">'+coOwnerChecks+'</div>','保存协办人'],
      reschedule:['调整验收时段',slotField+noteEntry('公开的调整原因','例如：周五上午已有立项评审，将此项交检移至下午。'),'保存验收安排'],
      propose:['提出交付方案', propFields+'<label class="sv-field">验收约定<textarea name="note" rows="2" maxlength="1200" required>'+e(proposeDefault.note||(isRelease?'M1 供客户开展功能验证；M2 完成 5 天温筛与 J 检后正式放行。':''))+'</textarea></label>','提交方案'],
      negotiate:['请求调整方案',noteEntry('要调整什么？','写下需要重新协商的日期、范围或交检条件。'),'退回协商'],
      decline:['拒绝此请求',noteEntry('公开说明','留下一句可供项目组查看的说明，跟进人可据此转派或调整。'),'拒绝请求'],
      deliver:['提交'+msLabel,'<label class="sv-field">交付物名称<input name="name" maxlength="140" placeholder="'+e(msLabel+'及交付说明')+'" required></label><label class="sv-field">交付物链接 <small>选填</small><input type="url" name="url" maxlength="1600" placeholder="https://"></label>'+noteEntry('交付说明','说明当前交付范围，以及验收时需要关注的内容。',false),'提交并请求验收'],
      approve:['确认验收'+msLabel,noteEntry('验收说明（选填）','记录本次验收或交检结论。',false),'确认通过'],
      changes:['要求修改',noteEntry('需要修改的地方','指出还没有满足哪一项验收条件。'),'退回修改'],
      scope:['核实并澄清口径',noteEntry('核实结论与依据','填写核对后的准确口径、回执编号或覆盖范围。'),'记录核实结论'],
      cancel:['取消事项',noteEntry('取消原因','记录原因后，此事项将停止跟进。'),'确认取消']
    };
    const inlineForm=fs[form]?'<form class="sv-form" data-sv-form="'+e(form)+'"><h4>'+e(fs[form][0])+'</h4>'+fs[form][1]+'<p class="sv-form-error" aria-live="polite"></p><div class="sv-actions"><button class="sv-b sv-primary" type="submit">'+e(fs[form][2])+'</button>'+button('back','返回','text')+'</div></form>':'';
    const request=blocker&&(i.comments||[]).find(q=>q.kind==='agent-request'&&q.requestId===blocker.requestId&&q.blockerId===blocker.id);
    const blockControls=blocker?(coord?button('handoff','已解决，转交'+verifierName+'核验','primary','send'):verifying?button('verify-pass','核验通过，解除阻塞','primary','check')+button('verify-return','仍受阻，退回协调','alt','flag'):'')+(request?'<button type="button" class="sv-b sv-alt" data-follow-request="'+e(request.requestId)+'">'+g('msg',14)+'查看讨论中的请求</button>':'')+button('reassign','转派处理人','text','swap'):'';
    const extraBtns=!closed(i)&&agent?(button('block','报告阻塞','alt','flag')+button('reassign','转派','text','swap')+(isFast?button('upgrade-mile','升级为里程碑','text','bolt'):'')):'';
    const controls=blocker?blockControls:actions+extraBtns;
    const followTitle=blocker?'等待'+name(s,blocker.nextActor||blocker.by)+(blocker.phase==='verify'?'实测核验能否恢复':'协调阻塞并转交核验'):actionTitle;
    const followNote=blocker?blocker.note:actionNote;
    const fact=blocker?.fact,reason=blocker?.returnReason,latest=fact?.text?'<p class="sv-block-update"><b>'+e(name(s,fact.by))+'报告</b> '+e(fact.text)+'</p>':'';
    const returned=reason?'<p class="sv-block-update"><b>核验退回</b> '+e(typeof reason==='string'?reason:reason.text||reason.note||'请查看核验回复。')+'</p>':'';
    const actionBlock='<section class="sv-next sv-agent-follow '+(closed(i)?'is-closed':blocker?'is-blocked':'')+'"><div class="sv-next-k">'+g(closed(i)?'check':agent?'stars':'flag',15)+(agent?'@Agent 跟进中':'当前进度')+'</div><strong>'+e(followTitle)+'</strong><p>'+e(followNote)+'</p>'+(upstream?'<p class="sv-proofline">跨频道依赖 · # '+e(originName(upstream))+' · '+e(upstream.title)+'</p>':'')+latest+returned+(!inlineForm&&controls?'<div class="sv-actions">'+controls+'</div>':'')+'</section>'+inlineForm;
    const artifact=m=>{const d=m.deliverable;if(!d)return '';const u=safeUrl(d.url);return '<div class="sv-artifact"><span class="sv-rowicon">'+g('file',18)+'</span><div><h4>'+e(d.name)+'</h4><p>'+e(m.name)+' · '+e(name(s,d.by))+'已提交'+(d.note?' · '+e(d.note):'')+'</p></div>'+(u?'<a class="sv-b sv-alt" target="_blank" rel="noopener noreferrer" href="'+e(u)+'">打开链接 '+g('arrow',14)+'</a>':'')+'</div>';};
    const reviewMilestone=!blocker&&i.stage==='review'&&current?.status==='review'?current:null;
    const artifactNodes=(i.milestones||[]).filter(m=>m!==reviewMilestone).map(artifact).join('');
    const miles=(i.milestones||[]).map(m=>'<div class="sv-mile"><span class="sv-mpoint '+(m.status==='done'?'ok':m===current?'now':'')+'">'+(m.status==='done'?g('check',12):'')+'</span><strong>'+e(m.name)+'</strong><time>'+e(dateCN(m.due))+'</time><small>'+e(i.stage==='cancelled'?'已停止':({pending:i.stage==='proposed'?'候选日期':'待推进',active:'进行中',review:'待验收',done:'已验收'}[m.status]||'待约定'))+'</small></div>').join('');
    const proposedDates=i.stage==='proposed'&&i.proposal?'<div class="sv-propdates">'+(isRelease?'<span>M1 首批 <b>'+e(dateCN(i.proposal.betaDue))+'</b></span><span>M2 正式批 <b>'+e(dateCN(i.proposal.finalDue))+'</b></span><span>首批验收 <b>'+e(name(s,i.reviewer))+' · '+e(i.proposal.slot)+'</b></span>':'<span>'+e(i.proposal.name)+' <b>'+e(dateCN(i.proposal.due))+'</b></span>')+'</div>':'';
    const coList=(i.coOwners||[]).length?(i.coOwners||[]).map(u=>av(s,u)+e(name(s,u))).join(' '):'<em class="sv-muted">无</em>';
    const itemMeta='<div class="sv-meta sv-meta-4">'+[['跟进人',av(s,i.follower)+e(name(s,i.follower))],['交付负责人（主责）',av(s,i.owner)+e(name(s,i.owner))],['协办人',coList+(!closed(i)&&agent?'<button type="button" class="sv-inline-edit" data-sv-action="coowners">编辑</button>':'')],['验收人',av(s,i.reviewer)+e(name(s,i.reviewer))]].map(([label,val])=>'<div><small>'+e(label)+'</small><span>'+val+'</span></div>').join('')+'</div>';
    const sched=adjustable?'<div class="sv-sched '+(overlapping?'overlap':'')+'"><div><span>'+g('calendar',15)+'交检验收安排</span><strong>'+e(name(s,i.reviewer))+' · '+e(dateCN(current.due))+e(current.slot)+'</strong><p>'+e(overlapping?'该时段另有一项评审/验收，建议调整其中一项的时段。':'验收人可调整本人的验收时段，交付日期保持不变。')+'</p></div>'+button(me===i.reviewer?'reschedule':'switch-reviewer',me===i.reviewer?'调整验收时段':'切换为'+name(s,i.reviewer)+'协调','alt',me===i.reviewer?'calendar':'swap')+'</div>':'';
    const scopeAgreement=i.proposal&&i.proposal.note&&i.stage!=='proposed'?'<p class="sv-agreement"><b>验收约定</b>'+e(i.proposal.note)+'</p>':'';
    let body='';
    const stepLabels=isFast?['推进','验收','结束']:['协商','推进','验收','结束'];
    const steps=i.stage==='cancelled'?'':'<div class="sv-steps" aria-label="事项阶段">'+stepLabels.map((x,k)=>'<span '+(k===step?'aria-current="step" ':'')+'class="'+(k<step?'past':k===step?'current':'')+'"><i>'+(k<step?g('check',10):'')+'</i>'+x+'</span>').join('')+'</div>';
    const visibility=agent?'<p class="sv-members-note">'+g('lock',14)+'可见边界：@Agent 在本事项里的定向请求仅对 '+e(agent.participants.map(p=>name(s,p)).join('、'))+'（'+agent.participants.length+' 人）可见，不会串到其他私聊或无关事项。</p>':'';
    const reviewActions=reviewMilestone?
      '<section class="sv-review-package" data-item-target="review" tabindex="-1" aria-label="本次待验收的交付物与验收操作">'+
      section('file','本次待验收','交付物')+(artifact(reviewMilestone)||'<p class="sv-proofline">这次提交没有附交付物。</p>')+scopeAgreement+actionBlock+'</section>':
      '<div data-item-target="action" tabindex="-1" aria-label="此事项的下一步">'+actionBlock+'</div>';
    if(tab==='overview')body=reviewActions+steps+itemMeta+proposedDates+(miles?section('flag',isFast?'交付目标':'交付里程碑','')+'<div class="sv-miles">'+miles+'</div>':'')+sched+(reviewMilestone?'':scopeAgreement)+(artifactNodes?section('file','已提交的交付物','')+artifactNodes:'')+visibility+(!closed(i)&&me===i.follower&&form!=='cancel'?'<div class="sv-cancelwrap">'+button('cancel','取消事项','text')+'</div>':'');
    if(tab==='record')body=window.LimuItemRecord.render(s,i,{kind:recordKind});
    if(tab==='talk')body=workDiscussion(s,i,agent,ctx.model.workspaceInbox?.());
    const scopeTag=agent?'<span class="scope-badge scope-item">👥 仅 '+agent.participants.length+' 位参与人可见</span>':'';
    const head='<div class="subview sv-detail"><header class="sv-detailhead"><div class="sv-crumb"><b>'+e(i.code||'事项')+'</b><i></i># '+e(channelName(s,i.channel))+' '+modePill(i)+' '+scopeTag+'</div><div class="sv-titleline"><h2>'+e(i.title)+'</h2>'+badge(i)+'</div><p>'+e(i.description||'持续跟进相关约定和交付。')+'</p></header>'+
      '<div class="sv-detailtabs" role="group" aria-label="事项详情分类">'+svTabs.map(([k,t,ic])=>'<button type="button" data-sv-tab="'+k+'" aria-pressed="'+(tab===k)+'" class="'+(tab===k?'selected':'')+'">'+g(ic,15)+t+'</button>').join('')+'</div>';
    const el=ctx.openModal('事项详情',head+'<div class="sv-detailbody">'+body+'</div><footer class="sv-detailfoot">'+g('user',14)+'当前演示身份为 '+e(person.name)+' · '+e(person.role)+'</footer></div>');
    const update=(patch={})=>item(id,ctx,{tab,...patch});
    if(tab==='talk')bindWorkDiscussion(el,id,ctx,opts,update);
    if(tab==='overview'&&(opts.target==='review'||opts.target==='action')){
      const target=el.querySelector('[data-item-target]');
      if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});}
    }
    click(el,'[data-sv-tab]',a=>{const next=a.dataset.svTab;update({tab:next});el.querySelector('[data-sv-tab][aria-pressed="true"]')?.focus({preventScroll:true});});
    click(el,'[data-record-kind]',a=>{update({tab:'record',kind:a.dataset.recordKind});el.querySelector('[data-record-kind][aria-pressed="true"]')?.focus({preventScroll:true});});
    click(el,'[data-follow-request]',a=>update({tab:'talk',requestId:a.dataset.followRequest}));
    click(el,'[data-src]',a=>{ctx.closeModal();ctx.openSource(a.dataset.ch,a.dataset.src);});
    click(el,'[data-sv-action]',a=>{
      const k=a.dataset.svAction;
      if(k==='back'){update();return;}
      if(k==='switch-reviewer'){if(result(ctx,ctx.model.setIdentity(i.reviewer),'已切换为'+name(s,i.reviewer))){ctx.refresh();update({form:'reschedule'});}return;}
      if(k==='discuss'){update({tab:'talk'});return;}
      if(k==='switch-next'||k==='resume-as-owner'){const next=k==='resume-as-owner'?i.nominated:actor;if(result(ctx,ctx.model.setIdentity(next),'已切换为'+name(s,next))){ctx.refresh();update();}return;}
      if(k==='accept'){const r=ctx.model.accept(id);if(result(ctx,r,'交付约定已确认')){ctx.refresh();update();ctx.onWorkspaceAction?.('accept',id,r);}return;}
      if(k==='upgrade-mile'){const r=ctx.model.upgradeToMilestone(id);if(result(ctx,r,'已升级为里程碑契约模式')){ctx.refresh();update();}return;}
      if(fs[k]){update({form:k,tab:'overview'});}
    });
    const fieldForm=el.querySelector('[data-sv-form]');
    if(fieldForm){
      if(form){const field=fieldForm.querySelector('input,textarea');if(field)field.focus();}
      fieldForm.addEventListener('submit',ev=>{
        ev.preventDefault();
        const fd=new FormData(fieldForm),data=Object.fromEntries(fd.entries()),act=fieldForm.dataset.svForm, M=ctx.model;
        let out;
        if(act==='propose')out=M.propose(id,data);
        if(act==='negotiate')out=M.negotiate(id,data.note);
        if(act==='decline')out=M.decline(id,data.note);
        if(act==='deliver')out=M.deliver(id,data);
        if(act==='reschedule')out=M.rescheduleReview(id,data.slot,data.note);
        if(act==='block')out=M.reportBlocker(id,data.note,data.who,data.dependency||'');
        if(act==='handoff')out=M.handoffBlocker(id,data.note,{requestId:blocker.requestId,blockerId:blocker.id,verifier:data.verifier||undefined});
        if(act==='verify-pass'||act==='verify-return')out=M.verifyBlocker(id,act==='verify-pass',data.note,{requestId:blocker.requestId,blockerId:blocker.id});
        if(act==='reassign')out=M.reassign(id,data.target,data.roleScope,data.note);
        if(act==='coowners')out=M.setCoOwners(id,fd.getAll('coOwner'));
        if(act==='scope')out=M.resolveScope(id,data.note);
        if(act==='cancel')out=M.cancel(id,data.note);
        if(act==='approve'||act==='changes')out=M.review(id,act==='approve',data.note);
        if(act==='comment')out=M.commentItem(id,data.note);
        if(!out||!out.ok){fieldForm.querySelector('.sv-form-error').textContent=out&&out.error||'暂时无法记录，请再试一次。';return;}
        ctx.toast(({block:'已公开记录阻塞并通知协调人',handoff:'已公开进展，并转交核验人实测核验。','verify-pass':'核验依据已记录，阻塞已解除。','verify-return':'阻塞已保留，已退回协调人补充。',reassign:'职责已转派，并写入公开记录。',coowners:'协办人已更新（主责保持唯一）。',propose:'已提交方案，等待跟进人确认',negotiate:'已退回协商',decline:'已记录拒绝，跟进人可转派或调整',deliver:'已提交交付物，等待验收',scope:'口径已核实并记录',reschedule:'验收安排已更新，空间日报已同步',cancel:'事项已取消',approve:'已记录本次验收通过',changes:'已将修改意见交给负责人',comment:'已发送讨论'})[act]);
        ctx.refresh();update({tab:act==='comment'?'talk':'overview'});
        ctx.onWorkspaceAction?.(act,id,out);
      });
    }
  }
  function render(page,ctx){if(page==='items')renderItems(ctx);else if(page==='personal')renderPersonal(ctx);else if(page==='brief')renderBrief(ctx);}
  window.LimuViews={render,item};
})();
