/* Daily reports snapshot only shared item data. The sandbox API never touches the main archive. */
(function(host){
'use strict';
const KEY='xujian.space.daily.v2', VERSION=2;
const S=['draft','proposed','active','review','done','cancelled'];
const labels={draft:'待协商',proposed:'待确认',active:'进行中',review:'待验收',done:'已完成',cancelled:'已取消'};
const palette={draft:'#bec0c8',proposed:'#a69bc1',active:'var(--ui-action,#7949f5)',review:'#b8a3ef',done:'var(--ui-mint,#54eb9b)',cancelled:'#c9cbd1'};
const clone=x=>x==null?x:JSON.parse(JSON.stringify(x)), pad=n=>String(n).padStart(2,'0'), iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const time=d=>pad(d.getHours())+':'+pad(d.getMinutes()), stamp=d=>iso(d)+'T'+time(d)+':'+pad(d.getSeconds());
const validDate=x=>{if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x))return false;const d=new Date(x+'T12:00:00');return !isNaN(+d)&&iso(d)===x;};
const done=i=>i.stage==='done'||i.stage==='cancelled', asArray=a=>Array.isArray(a)?a:[], labelDate=d=>validDate(d)?Number(d.slice(5,7))+'月'+Number(d.slice(8,10))+'日':d||'—';
const e=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const who=(s,id)=>s.members?.[id]?.name || '事项跟进人';
const src=(channel,mid,text,author,date,tm,origin='')=>({channel,mid,text,author,date,time:tm,origin});
const nr=(dataset,issues,progress,meta)=>{
  const stages=Object.fromEntries(S.map(k=>[k,0]));
  dataset.forEach(i=>{if(i.stage in stages)stages[i.stage]++;});
  const counts={total:dataset.length,open:dataset.length-stages.done-stages.cancelled,done:stages.done,review:stages.review,cancelled:stages.cancelled,exceptions:issues.length,exceptionItems:new Set(issues.flatMap(q=>q.itemIds)).size};
  return Object.assign({},meta,{counts,stages,items:dataset,issues,progress});
};
const mockWho={shen:'沈悦',zhou:'周衡',tan:'谭靖',huang:'黄峻',zhang:'张茂',yang:'杨舒'};
function fixture(date){
  const day3=date==='2026-12-03',qa='j323-qa',proto='j311-proto',j325='j325-review',rev='j323-rev',asset='asset-laptop';
  const chOf={[qa]:'delivery',[proto]:'engineering',[j325]:'engineering',[rev]:'finance',[asset]:'hradmin'};
  const item=(id,code,title,stage,owner,reviewer,follower,summary,lastDate,lastTime,sources=[],assignee='')=>({id,code,title,channel:chOf[id],stage,owner:mockWho[owner],reviewer:mockWho[reviewer],follower:mockWho[follower],summary,lastDate,lastTime,sources,assignee:mockWho[assignee]||'',trace:[]});
  const issues=[],progress=[],items=[];
  items.push(item(qa,'SJ-011','J323 FH 成品交检与合格放行',day3?'done':'review','zhou','tan','shen',day3?'质量部谭靖完成全部例行交检并签发合格放行单。':'周衡提交出厂自检记录，等待质量部交检。',date,day3?'09:32':'16:15',
    day3?[src('delivery','d5','J323 FH 批次已完成全部例行交检项，签发合格证并放行，本事项可以归档。','谭靖',date,'09:32')]:[src('delivery','d4','J323 FH 批次整机已完成出厂自检并提交交检记录。','周衡',date,'16:15')]));
  const e1=src('engineering','e1','J311 样机接入客户老平台时协议不兼容，联调无法推进。请沈悦联系客户技术负责人提供兼容固件。','周衡','2026-12-01','10:15');
  items.push(item(proto,'SJ-014','J311 样机协议联调与交检预审','active','zhou','tan','shen',day3?'等待客户上传 V2.3 兼容固件，沈悦跟进中。':'样机协议不兼容，等待客户侧提供兼容固件。',day3?date:'2026-12-01',day3?'09:12':'10:15',day3?[e1,src('engineering','e2','昨天和客户对过，还在等客户侧打包 V2.3 兼容固件，我今天继续催办。','沈悦',date,'09:12')]:[e1],'shen'));
  items.push(item(j325,'SJ-016','J325 立项指标与必检清单评审','active','zhou','tan','tan',day3?'已约定周五上午立项评审，与 J311 预审存在时段重叠。':'周衡接受立项指标评审准备工作。',date,day3?'09:30':'17:10',day3?[src('engineering','e3','J325 立项指标与必检清单评审排在周五上午，请研发提前把接口规范放进事项里。','谭靖',date,'09:30')]:[]));
  items.push(item(asset,'SJ-010','2台异动笔记本台账更新与重贴码',day3?'review':'active','yang','zhang','yang',day3?'已完成台账更新与重贴码，提交张茂复核。':'核对 2 台异动研发测试机去向。',date,day3?'09:38':'16:40',day3?[src('hradmin','h2','盘点出 2 台研发测试笔记本存在异动未登记，已由信息专员核实编号并重贴资产码，提交行政复核归档。','杨舒',date,'09:38')]:[]));
  issues.push({id:'block-'+proto,category:'blocked',label:'已报告阻塞',title:'J311 样机协议联调与交检预审',reason:'等待客户上传 V2.3 兼容固件并放通联调白名单，周衡暂时无法开展样机实测。',who:'沈悦',next:'协调客户确认固件上传情况，再请周衡实测核验。',itemIds:[proto],source:'周衡 · 12月1日阻塞记录',firstDate:'2026-12-01',lastDate:day3?date:'2026-12-01'});
  if(day3){
    items.push(item(rev,'SJ-012','J323 FH 批次 260万确收口径核实','active','shen','huang','huang','ERP 发货金额与市场回款口径差 260 万，客户签收单尚未归档。',date,'09:25',[src('finance','f1','月度经营台账核对到 J323 FH 批次，ERP 发货金额与市场回款口径差 260 万，客户签收单尚未归档。','黄峻',date,'09:10')]));
    issues.push({id:'scope-'+rev,category:'verify',label:'待核实',title:'J323 FH 批次 260万确收口径核实',reason:'计划管理部台账与市场回款口径差 260 万，客户签收单尚未归档。',who:'沈悦',next:'核实客户签收单回执编号与确收归属期。',itemIds:[rev],source:'经营数据核对 · 频道原话'});
    issues.push({id:'risk-tan-fri-am',category:'schedule',label:'排期推断',title:'谭靖的交检验收安排重叠',reason:'2026-12-04 上午，谭靖同时需要评审/验收「样机联调与预审记录」和「立项指标与必检清单」。请提前确认顺序。',who:'谭靖',next:'决定交检评审先后，必要时调整其中一个时段。',itemIds:[proto,j325],source:'@Agent 空间日报 · 对照已确认排期'});
    progress.push({itemId:qa,title:'J323 FH 成品交检与合格放行',text:'质量部谭靖完成全部例行交检项并签发合格证，本事项归档。',date,time:'09:32',source:'谭靖 · 交检记录'});
  }
  progress.push({itemId:asset,title:'2台异动笔记本台账更新与重贴码',text:day3?'杨舒已提交盘点核销表与重贴码照片，等待张茂复核。':'杨舒开始联动核对 2 台测试机去向。',date,time:day3?'09:38':'16:40',source:'杨舒 · 事项记录'});
  progress.push({itemId:j325,title:'J325 立项指标与必检清单评审',text:day3?'确认周五上午立项评审窗口。':'周衡接受立项指标评审准备工作。',date,time:day3?'09:30':'17:10',source:'谭靖 · 事项记录'});
  progress.sort((a,b)=>b.time.localeCompare(a.time));
  return nr(items,issues,progress,{date,generatedAt:date+'T18:00:00',time:'18:00',mode:'sample',revision:1,sample:true});
}
function movementKind(h){
  if(h?.kind)return h.kind;
  const t=String(h?.text||'');
  return /报告新事实[：:]/.test(t)?'blocker-handoff':/^核验未通过[：:]/.test(t)?'blocker-returned':/^核验通过[，,]解除阻塞[：:]/.test(t)?'blocker-cleared':'';
}
function movementText(kind,next=''){
  if(kind==='blocker-handoff')return '已转交'+(next||'核验人')+'核验，阻塞仍保留。';
  if(kind==='blocker-returned')return '核验未通过，已退回'+(next||'协调人')+'继续协调。';
  if(kind==='blocker-cleared')return '核验通过，阻塞已解除。';
  return '';
}
function statusText(h,next=''){return movementText(movementKind(h),next)||h?.text||'';}
function scrubStored(r){
  let changed=false;
  const set=(o,k,v)=>{if(o[k]!==v){o[k]=v;changed=true;}};
  const drop=(o,k)=>{if(Object.hasOwn(o,k)){delete o[k];changed=true;}};
  for(const i of r.items){
    drop(i,'followups');
    const observed=asArray(i.trace),last=observed.at(-1);
    for(const h of observed){const t=movementText(movementKind(h),h.nextName||'');if(t)set(h,'text',t);}
    const t=last?movementText(movementKind(last),last.nextName||''):'';
    if(t)set(i,'summary',t);
    else {const v=movementText(movementKind({text:i.summary}));if(v)set(i,'summary',v);}
  }
  for(const q of r.issues){
    drop(q,'basis');
    if(q.category==='blocked'&&q.phase==='verify')set(q,'reason','协调结果已转交，阻塞仍待核验。');
    else if(q.category==='blocked'&&q.label==='退回协调')set(q,'reason','上次核验未通过，仍需补充条件。');
  }
  for(const rows of [r.changes,r.progress])for(const h of asArray(rows)){
    const text=movementText(movementKind(h),h.nextName||'');if(text)set(h,'text',text);
  }
  return changed;
}
function fromModel(model,date=iso(new Date()),at=new Date()){
  if(!validDate(date))throw Error('无效的统计日期');
  const s=model.get(),d=model.insights(),byId=new Map(),items=[],issues=[],progress=[];
  for(const i of asArray(s.items)){
    if(!S.includes(i.stage))continue;
    const log=asArray(i.history),last=log[log.length-1]||{};
    const sources=asArray(i.sources).map(ref=>{
      const m=(s.messages?.[ref.channel]||[]).find(n=>n.id===ref.messageId);if(!m)return null;
      return src(ref.channel,m.id,String(m.text||''),m.external?.author||who(s,m.author),m.date||'',m.time||'',m.external?m.external.platform+' · '+who(s,m.external.importedBy)+'转入':'');
    }).filter(Boolean);
    const item={id:i.id,channel:i.channel||'',code:i.code||'',title:i.title,stage:i.stage,mode:i.mode||'milestone',owner:i.owner?who(s,i.owner):'',reviewer:i.reviewer?who(s,i.reviewer):'',follower:i.follower?who(s,i.follower):'',summary:statusText(last,s.members?.[last.nextActor]?.name)||i.description||'',lastDate:last.date||'',lastTime:last.time||'',sources,assignee:i.blocker?.nextActor?who(s,i.blocker.nextActor):'',trace:log.map(l=>({id:l.id||'',kind:movementKind(l),nextName:s.members?.[l.nextActor]?.name||'',author:s.members?.[l.actor]?.name||'@Agent · 事项跟进',text:statusText(l,s.members?.[l.nextActor]?.name),date:l.date||'',time:l.time||''})), milestone:i.nextMilestone||'',due:i.due||''};
    byId.set(i.id,i);items.push(item);
    if(done(i))continue;
    if(i.blocker){
      const b=i.blocker;
      const verify=b.phase==='verify',next=b.nextActor||(verify?b.verifier:b.coordinator)||i.follower||i.owner,reviewer=who(s,b.verifier||i.owner);
      const lastMove=log.filter(h=>b.id&&h.blockerId===b.id).at(-1),returned=!verify&&(b.returned===true||movementKind(lastMove)==='blocker-returned');
      const step=verify?'实测核验收到的依据，决定解除阻塞或退回协调。':returned?'按核验人退回的原因补充依据，再交回核验。':b.nextAction||'协调缺失条件，再把新事实转交'+reviewer+'实测核验。';
      const reason=verify?'协调结果已转交，阻塞仍待核验。':returned?'上次核验未通过，仍需补充条件。':b.note||'事项已报告阻塞。';
      issues.push({id:'block-'+i.id,category:'blocked',dependencyId:b.dependencyId||'',phase:verify?'verify':'coordinate',label:verify?'待核验':returned?'退回协调':'已报告阻塞',title:i.title,reason,who:who(s,next),next:step,itemIds:[i.id],source:verify?who(s,b.coordinator)+' · '+labelDate(b.lastDate)+' 转交核验':returned?reviewer+' · '+labelDate(b.lastDate)+' 核验退回':who(s,b.by)+' · '+labelDate(b.date)+' 阻塞记录',firstDate:b.date||'',lastDate:b.lastDate||b.date||''});
    }
    if(i.declined && i.stage==='draft')issues.push({id:'decline-'+i.id,category:'decision',label:'待协调',title:i.title,reason:i.decision||'受邀负责人暂未接受交付安排。',who:who(s,i.follower),next:'重新协商范围、转派给其他成员，或决定是否取消。',itemIds:[i.id],source:'事项动态 · 受邀人已回应'});
  }
  for(const q of asArray(d.questions)){
    const i=byId.get(q.itemId);if(!i||done(i))continue;
    issues.push({id:q.id||'scope-'+i.id,category:'verify',label:'待核实',title:i.title,reason:q.text,who:who(s,i.owner||i.follower),next:'核实差异口径并补充客观依据。',itemIds:[i.id],source:'已关联的频道原话'});
  }
  for(const r of asArray(d.risks)){
    const ids=asArray(r.itemIds).filter(id=>byId.has(id));if(!ids.length)continue;
    issues.push({id:r.id,category:'schedule',label:'排期推断',title:r.title,reason:r.text,who:who(s,r.reviewer),next:'决定交检验收先后，必要时调整其中一个时段。',itemIds:[...new Set(ids)],source:'@Agent 空间日报 · 对照已确认排期'});
  }
  const severity={blocked:0,verify:1,schedule:2,decision:3};
  issues.sort((a,b)=>severity[a.category]-severity[b.category]||a.title.localeCompare(b.title,'zh'));
  const seen=new Set();const qs=issues.filter(q=>!seen.has(q.id)&&seen.add(q.id));
  for(const f of asArray(d.facts)){
    const i=byId.get(f.itemId);if(!i)continue;
    if(qs.some(q=>q.itemIds.includes(i.id)&&['blocked','verify','decision'].includes(q.category)))continue;
    const hist=asArray(i.history),last=hist[hist.length-1]||{};
    progress.push({itemId:i.id,title:f.title,text:movementText(movementKind(last),s.members?.[last.nextActor]?.name)||f.text,date:f.date||last.date||'',time:f.time||last.time||'',source:(last.actor?who(s,last.actor)+' · ':'')+'事项记录'});
  }
  return nr(items,qs,progress,{date,generatedAt:date+stamp(at).slice(10),time:time(at),mode:'live',sample:false,revision:1,fullTrace:true});
}
function shape(v){return v&&validDate(v.date)&&Array.isArray(v.items)&&Array.isArray(v.issues)&&Array.isArray(v.progress)&&v.counts&&S.every(s=>Number.isFinite(v.stages?.[s]));}
const keyOf=h=>JSON.stringify([h.author||'',h.date||'',h.time||'',h.text||'']);
function rowsOf(report){
  const rows=[];
  for(const i of report.items)for(const [seq,h] of asArray(i.trace).entries()){
    if(h.text)rows.push({id:h.id||'',kind:h.kind||'',itemId:i.id,title:i.title,text:h.text,nextName:h.nextName||'',author:h.author||'',date:h.date||'',time:h.time||'',seq,source:(h.author?h.author+' · ':'')+'事项记录'});
  }
  return rows;
}
const refOf=r=>({date:r.date,time:r.time||'',generatedAt:r.generatedAt,revision:r.revision||1});
const dayNumber=d=>Date.parse(d+'T00:00:00Z')/86400000;
function compile(report,base,legacy=false){
  const r=Object.assign({},report);const baseRef=base?refOf(base):null,rows=[];const prior=new Map(asArray(base?.items).map(i=>[i.id,i]));
  r.comparison={base:baseRef,gapDays:base?Math.max(0,dayNumber(r.date)-dayNumber(base.date)-1):0,limited:!!(legacy||base&&!base.fullTrace&&!base.sample)};
  if(legacy&&r.revision>1&&!base){r.comparison.unavailable=true;}
  if(base&&r.sample){
    rows.push(...asArray(r.progress).filter(h=>h.date===r.date));
    for(const i of r.items){
      if(rows.some(h=>h.itemId===i.id)||!i.summary||i.lastDate<=base.date)continue;
      rows.push({itemId:i.id,title:i.title,text:i.summary,date:i.lastDate,time:i.lastTime,source:'预置历史样例 · 事项记录'});
    }
  }else if(base){
    const counts=new Map(),idSet=new Set(),seenChanges=new Set(),start=base.date+'T'+(base.time||'00:00');
    for(const h of rowsOf(base)){const k=h.itemId+keyOf(h);if(h.id)idSet.add(h.itemId+'/'+h.id);else counts.set(k,(counts.get(k)||0)+1);}
    for(const h of rowsOf(r)){
      const k=h.itemId+keyOf(h),n=counts.get(k)||0;
      if(n)counts.set(k,n-1);
      if(h.id&&idSet.has(h.itemId+'/'+h.id)||n)continue;
      const moment=h.date+'T'+(h.time||'00:00');
      if(!base.fullTrace&&(!h.date||moment<start||moment===start&&!h.id&&prior.has(h.itemId)))continue;
      rows.push(h);seenChanges.add(h.itemId);
    }
    for(const i of r.items){
      if(seenChanges.has(i.id))continue;
      const old=prior.get(i.id);
      if(!old||old.stage!==i.stage){
        rows.push({itemId:i.id,title:i.title,text:old?'事项由「'+labels[old.stage]+'」转为「'+labels[i.stage]+'」。':'本次快照新收录此事项，当前为「'+labels[i.stage]+'」。',source:'两版快照对照',date:r.date,time:r.time});
      }
    }
  }
  rows.sort((a,b)=>((b.date||'')+'T'+(b.time||'')).localeCompare((a.date||'')+'T'+(a.time||''))||(a.itemId===b.itemId?(b.seq||0)-(a.seq||0):String(a.itemId).localeCompare(String(b.itemId))));
  r.changes=rows;r.progress=rows;return r;
}
function delta(a,b){
  const left=new Map(a.items.map(i=>[i.id,i])),right=new Map(b.items.map(i=>[i.id,i]));
  const key=(i,r)=>JSON.stringify([
    originChannel(i),i.stage,i.title,i.owner,i.reviewer,i.follower,i.assignee,i.due,i.summary,i.lastDate,i.lastTime,
    asArray(i.sources).map(x=>[x.channel,x.mid,x.text]),
    (a.fullTrace?asArray(i.trace):asArray(i.trace).slice(-4)).map(h=>a.fullTrace?[h.id||'',keyOf(h)]:keyOf(h)),
    r.issues.filter(q=>q.itemIds.includes(i.id)).map(q=>[q.id,q.category,q.who,q.lastDate,q.phase||'coordinate',q.label,q.dependencyId||'',q.itemIds])
  ]);
  return [...new Set([...left.keys(),...right.keys()])].filter(id=>!left.has(id)||!right.has(id)||key(left.get(id),a)!==key(right.get(id),b));
}
const originChannel=i=>i.channel||asArray(i.sources)[0]?.channel||'';
const belongs=(i,c)=>!!c&&(i.channel===c||asArray(i.sources).some(s=>s.channel===c));
function channelView(report,channel){
  const all=new Map(report.items.map(i=>[i.id,i])),rows=[],groups={all:[],open:[],review:[],coordinate:[]};
  for(const item of all.values()){
    if(!belongs(item,channel))continue;
    const issues=done(item)?[]:report.issues.filter(q=>q.itemIds.includes(item.id)),external=new Map();
    for(const q of issues){
      const upstream=all.get(q.dependencyId);
      if(upstream&&originChannel(upstream)&&originChannel(upstream)!==channel)external.set('dep/'+upstream.id,{label:'跨频道依赖',channel:originChannel(upstream),title:upstream.title});
      if(q.category==='schedule')for(const other of q.itemIds){
        const target=all.get(other);
        if(target&&originChannel(target)&&!belongs(target,channel))external.set('time/'+other,{label:'跨频道验收排期',channel:originChannel(target),title:target.title});
      }
    }
    const row={item,issues,external:[...external.values()]};
    rows.push(row);groups.all.push(row);if(!done(item))groups.open.push(row);if(item.stage==='review')groups.review.push(row);if(issues.length)groups.coordinate.push(row);
  }
  return {channel,date:report.date,time:report.time,revision:report.revision,rows,groups};
}
function create(model,opt={}){
 const store=opt.store,clock=opt.clock||(()=>new Date());let cache={version:VERSION,reports:{},editions:{}},selection='',selectedEdition=0,filter='all',storageOk=!!store;
 const keep=()=>{if(store)try{store.setItem(KEY,JSON.stringify(cache));storageOk=true;}catch(_){storageOk=false;}};
 const read=()=>{if(!store)return;try{let redacted=false;const o=JSON.parse(store.getItem(KEY)||'null');if(o?.version!==VERSION||!o.reports)return;
   for(const [k,v] of Object.entries(o.reports))if(validDate(k)&&v?.date===k&&shape(v)){redacted=scrubStored(v)||redacted;cache.reports[k]=v;}
   for(const [k,vs] of Object.entries(o.editions||{}))if(cache.reports[k])cache.editions[k]=asArray(vs).filter(v=>v?.date===k&&shape(v)&&Number.isInteger(v.revision)&&v.revision<cache.reports[k].revision).map(v=>{redacted=scrubStored(v)||redacted;return v;});
   if(redacted)keep();
 }catch(_){}};
 let opened=false;
 const today=()=>iso(clock());
 const priorDay=(date,sample)=>{const key=Object.keys(cache.reports).filter(k=>k<date&&!!cache.reports[k].sample===sample).sort().pop();return key?cache.reports[key]:null;};
 const editions=date=>[...asArray(cache.editions[date]),...(cache.reports[date]?[cache.reports[date]]:[])].sort((a,b)=>a.revision-b.revision);
 function present(raw){
   if(!raw)return null;
   if(Array.isArray(raw.changes)&&raw.comparison)return raw;
   const before=(raw.revision||1)>1?editions(raw.date).find(v=>v.revision===raw.revision-1):priorDay(raw.date,!!raw.sample);
   return compile(raw,before,!raw.sample);
 }
 function ensure(){
   if(!opened){opened=true;read();}
   const now=clock(),day=iso(now);let change=false;
   for(const date of ['2026-12-02','2026-12-03'])if(date<day&&!cache.reports[date]){cache.reports[date]=compile(fixture(date),priorDay(date,true));change=true;}
   if(!cache.reports[day]){cache.reports[day]=compile(fromModel(model,day,now),priorDay(day,false));change=true;}
   if(change)keep();return cache.reports[day];
 }
 const snap=(date,rev)=>{ensure();const k=date||today();if(!validDate(k)||!Object.hasOwn(cache.reports,k))return null;
   return clone(present(rev==null?cache.reports[k]:editions(k).find(v=>v.revision===Number(rev))));};
 const api={
  activate(){ensure();},
  snapshot:snap, dates(){ensure();return Object.keys(cache.reports).filter(d=>d<=today()).sort().reverse();},
  revisions(date=today()){ensure();return validDate(date)?editions(date).map(refOf):[];},
  refreshToday(){const old=ensure(),now=clock(),raw=fromModel(model,old.date,now);raw.revision=(old.revision||1)+1;
    const report=compile(raw,old);(cache.editions[old.date]||=[]).push(clone(present(old)));cache.reports[report.date]=report;keep();return clone(report);},
  pending(){const a=ensure(),b=fromModel(model,a.date,clock());return delta(a,b);},
  reset(){opened=true;cache={version:VERSION,reports:{},editions:{}};selection='';selectedEdition=0;filter='all';return clone(ensure());},
  selectToday(){selection='';selectedEdition=0;filter='all';},
  channelReport(channel){
    const report=snap(),live=fromModel(model,report.date,clock()),view=channelView(report,channel);
    const local=new Set([...view.rows.map(r=>r.item.id),...live.items.filter(i=>belongs(i,channel)).map(i=>i.id)]);
    view.pending=delta(report,live).filter(id=>local.has(id)).length;return view;
  },
  summary(ctx,date){return compact(ctx,snap(date),date===undefined||date===today()?api.pending().length:0);},
  render(ctx,date){
    ensure();if(date&&cache.reports[date]){selection=date;selectedEdition=0;filter='all';}
    const day=selection||today(),report=snap(day,selectedEdition||undefined)||snap(),revs=api.revisions(report.date),latest=revs.at(-1).revision,
      isCurrent=report.date===today()&&report.revision===latest,dates=api.dates(),live=isCurrent?fromModel(model,report.date,clock()):null,pending=isCurrent?delta(report,live):[];
    draw(ctx,report,{dates,today:today(),isCurrent,revs,pending,live,filter,storageOk,isolated:!store&&!!opt.isolated,
      select(k,revision=0){selection=k===today()&&!revision?'':k;selectedEdition=Number(revision);filter='all';api.render(ctx);},
      apply(filterKey){filter=filterKey;api.render(ctx);ctx.main.querySelector('.spx-items')?.scrollIntoView({block:'nearest',behavior:'smooth'});},
      renew(){api.refreshToday();selectedEdition=0;api.render(ctx);if(ctx.toast)ctx.toast('今日快照已更新');}
    });
  }, today
 };
 if(opt.listen&&typeof host.addEventListener==='function'){
   let previous=today();
   const rollover=()=>{if(!opened||host.document?.body?.classList.contains('hm-route'))return;const n=today();if(n!==previous){previous=n;ensure();if(typeof host.CustomEvent==='function')host.dispatchEvent(new host.CustomEvent('limu-space-daychange'));}};
   host.addEventListener('focus',rollover);host.document?.addEventListener('visibilitychange',()=>{if(!host.document.hidden)rollover();});
   if(typeof host.setInterval==='function')host.setInterval(rollover,60000);
   model.subscribe?.(()=>{rollover();});
 }
 if(opt.eager)ensure();
 return api;
}
const paths={
 chart:'<path d="M4 4v16h16M8 16v-4m5 4V7m5 9v-6"/>',book:'<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zm0 0v14"/>',
 layers:'<path d="m3 8 9-5 9 5-9 5-9-5Zm1 5 8 4 8-4M4 17l8 4 8-4"/>',
 alert:'<path d="m12 3 9 17H3Z"/><path d="M12 9v4m0 3v.3"/>',calendar:'<rect x="3.5" y="5.5" width="17" height="15" rx="3"/><path d="M7.5 3v5m9-5v5m-13 3h17"/>',
 reload:'<path d="M3.8 8a8.8 8.8 0 1 1-.5 6m0-10v5.5h5.5"/>',next:'<path d="m9 5 7 7-7 7"/>',
 down:'<path d="m6 9 6 6 6-6"/>',check:'<path d="m5 12 4.5 4.5L20 6.5"/>',pulse:'<path d="M3 12h4l3.4-8 3.2 16 3-8H21"/>',
 hold:'<rect x="4" y="4" width="16" height="16" rx="5"/><path d="M10 8v8m4-8v8"/>',
 scope:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
 time:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',file:'<path d="M13 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9z"/><path d="M13 3v6h6m-11 4h8m-8 4h6"/>',
 circle:'<circle cx="12" cy="12" r="8.5"/><path d="m8 12 2.5 2.5 5-5"/>',archive:'<path d="M4 9h16v11H4zM3 4h18v5H3zM9 12h6"/>',
 arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',lock:'<rect x="5.5" y="10" width="13" height="10.5" rx="2.5"/><path d="M8.5 10V7a3.5 3.5 0 1 1 7 0v3.2M12 14v2"/>',
 agent:'<path d="m12 2.5 8.2 4.8v9.4l-8.2 4.8-8.2-4.8V7.3zM4 7.4l8 4.7 8-4.7m-8 4.7v9m-4-12 8.2-4.5"/>',
 tag:'<path d="M3 4h8l9 9-7 7-10-10Zm4 3v.1"/>',compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-3 5-5 3 3-5Z"/>'
};
const ic=(k,n=16)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+(paths[k]||paths.file)+'</svg>';
const on=(el,selector,callback)=>el.querySelectorAll(selector).forEach(a=>a.addEventListener('click',()=>callback(a)));
const head=(index,title,meta='')=>'<div class="spx-panelhead"><div><small aria-hidden="true">'+e(index.split(' ')[0])+'</small><h2>'+e(title)+'</h2></div>'+meta+'</div>';
const coverInk='<svg class="spx-cover-ink" viewBox="0 0 249 142" fill="none" aria-hidden="true" focusable="false"><g stroke="#272724" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M33 116c10 9 56 12 81 11m25 0 58 2" stroke="#dedee2" stroke-width="1.5"/><g transform="rotate(9 127 76)"><path d="m100 28 63 1 10 12-1 77-77 1 2-84z" fill="#fff"/><path d="m164 30-1 13 9-2M103 110l60 1M105 105l56 1" stroke-width="1.35"/></g><g transform="rotate(-10 101 74)"><path d="m57 25 83-1 5 6-1 89-85 1-4-5Z" fill="#292925"/><path d="m55 23 83 1 1 91-84 1z" fill="#fff"/><path d="M68 40h54m-53 4 28-.2" stroke-width="2.7"/><path d="m67 56 8-.2.3 8.3-8.6-.1zm.1 17.3 8 .2-.1 8.1-8.4-.1z" stroke="none" fill="var(--ui-mint,#54eb9b)"/><path d="m67 56 8-.2.3 8.3-8.6-.1zm.1 17.3 8 .2-.1 8.1-8.4-.1zm-.2 18 8-.2.2 8-8.2.1z" stroke-width="1.6"/><path d="m67.8 57.8 2.6 3.2 7-8.2m-9.3 22 2.7 3.1 6.7-8" stroke-width="2"/><path d="m83 58 38 1m-38 5 26 .4m-25.8 12 35.5.6m-36 5 25 .3m-24.6 12.6 31 .4m-31 5.2 17 .4" stroke-width="1.35"/><path d="M81 27v-7c0-7 11-8 11-.1V29c0 4-5 4-5 0v-8" stroke-width="2.2"/></g><g transform="rotate(32 189 77)"><path d="m185 30 8-.3.3 65-4.4 15-5.3-14.7z" fill="#fff"/><path d="m184 95 4.9 1 4.4-1.3-4.4 15z" fill="#f3effc"/><path d="m187.3 104 1.6 5.4 1.5-5.4z" fill="#272724"/><path d="M185 36h8m-4.5 3 0 54" stroke="var(--ui-purple,#6331c7)" stroke-width="1.45"/><path d="M184.8 30v-5.5c0-3 8.4-3.2 8.4 0l-.2 5.2z" fill="var(--ui-action,#7949f5)"/></g><path d="m32 52-9-2m12-5-5-7m139-17 4-6m2 11 8-2" stroke-width="1.5"/></g></svg>';
function compact(ctx,r,pending){
  if(!r)return '';
  return '<button type="button" class="spx-compact" data-page="space"><span class="spx-compact-top"><span>'+ic('chart',15)+'空间日报</span>'+ic('next',13)+'</span><span class="spx-mini-metrics"><span><b>'+r.counts.open+'</b>跟进中</span><span><b>'+r.counts.review+'</b>待验收</span><span><b>'+r.counts.exceptions+'</b>仍需协调</span></span><span class="spx-compact-date">'+e(labelDate(r.date))+' '+e(r.time)+' 快照'+(pending?' · '+pending+' 项有新变化':'')+'</span></button>';
}
function draw(ctx,r,o){
 const isToday=o.isCurrent, itemsBy=new Map(r.items.map(i=>[i.id,i]));
 const wsName=ctx.model?.get()?.workspace || 'J3 系列交付与运营空间';
 const evidence=(ids,key)=>ids.filter(id=>itemsBy.has(id)).map(id=>'<button type="button" class="spx-ref" data-spx-record="'+e(id)+'">'+ic(key||'file',12)+e(itemsBy.get(id).title)+ic('next',11)+'</button>').join('');
 const cards=[
 ['layers','事项总数',r.counts.total,'全部已收录事项','violet','all'],
 ['pulse','跟进中',r.counts.open,'含协商、推进和待验收','blue','open'],
 ['scope','待验收',r.counts.review,'已提交，等待验收人判断','gold','review'],
 ['circle','已完成',r.counts.done,'已通过最终验收','green','done']
 ];
 const metrics=cards.map(([icon,title,num,note,color,k])=>'<button type="button" class="spx-metric '+color+'" data-spx-filter="'+k+'" aria-label="查看'+e(title)+'事项"><span><i>'+ic(icon,16)+'</i>'+e(title)+'</span><strong>'+num+'</strong><small>'+e(note)+'</small></button>').join('');
 const chart='<div class="spx-distribution">'+head('03 / DISTRIBUTION','事项阶段','<small class="spx-subtle">共 '+r.counts.total+' 项</small>')+
   '<div class="spx-plot" role="group" aria-label="事项阶段分布">'+S.map(k=>{const n=r.stages[k],pct=r.counts.total?Math.round(n/r.counts.total*100):0;return '<button type="button" class="spx-bar '+(o.filter===k?'chosen':'')+'" data-spx-filter="'+k+'" aria-label="筛选'+e(labels[k])+'事项" aria-pressed="'+(o.filter===k)+'"><span>'+e(labels[k])+'</span><i aria-hidden="true"><em style="width:'+pct+'%;background:'+palette[k]+'"></em></i><b>'+n+'</b></button>';}).join('')+'</div><p class="spx-chart-note">'+ic('chart',13)+' 条形长度为该阶段占全部事项的比例。</p></div>';
 const status={blocked:['hold','red'],verify:['scope','gold'],schedule:['calendar','violet'],decision:['compass','gold']};
 const issue=(q,index)=>{const [k,t]=status[q.category]||status.verify;
  return '<article class="spx-issue '+t+'"><i class="spx-issue-mark">'+ic(k,17)+'</i><div><div class="spx-issue-h"><h3>'+e(q.title)+'</h3><span>'+e(q.label)+'</span></div><p>'+e(q.reason)+'</p>'+(validDate(q.firstDate)&&validDate(q.lastDate)&&q.lastDate>q.firstDate?'<small class="spx-span">'+e(labelDate(q.firstDate))+' 首次报告 · '+e(labelDate(q.lastDate))+' 仍未解除</small>':'')+'<div class="spx-next"><b>'+e(q.who)+'</b><span>'+e(q.next)+'</span></div><div class="spx-issue-links"><button type="button" data-spx-evidence="'+index+'">'+ic('book',12)+'查看依据</button>'+q.itemIds.filter(id=>itemsBy.has(id)).map(id=>'<button data-spx-item="'+e(id)+'" type="button">'+e(q.itemIds.length>1?itemsBy.get(id).title:isToday?'进入事项':'查看当时事项')+ic('next',11)+'</button>').join('')+'</div></div></article>';};
 const trouble='<section class="spx-card spx-trouble">'+head('02 / ATTENTION','截至快照仍需协调','<span class="spx-issuecount">'+r.counts.exceptions+' 个问题</span>')+
  (r.issues.length?r.issues.map(issue).join(''):'<div class="spx-quiet">'+ic('circle',25)+'<strong>暂无需要协调的异常</strong><p>已核实的疑点和已解除的阻塞不会继续提醒。</p></div>')+'</section>';
 const filt=o.filter, visible=r.items.filter(i=>filt==='all'||(filt==='open'?!done(i):i.stage===filt)), options=[['all','全部阶段'],['open','所有跟进中'],...S.map(k=>[k,labels[k]])];
 const table='<section class="spx-card spx-items">'+head('04 / WORK ITEMS','事项明细','<label class="spx-select sm"><select aria-label="按阶段筛选">'+options.map(([k,title])=>'<option value="'+k+'" '+(filt===k?'selected':'')+'>'+e(title)+'</option>').join('')+'</select>'+ic('down',13)+'</label>')+
  '<div class="spx-list-label"><span>工作事项</span><span>当前阶段</span><span>负责人</span></div>'+
  (visible.length?visible.map(i=>'<button type="button" class="spx-row" data-spx-record="'+e(i.id)+'"><div><small>'+e(i.code||'归档事项')+(i.mode==='fast'?' · 轻量':'')+'</small><strong>'+e(i.title)+'</strong></div><span><i style="background:'+palette[i.stage]+'"></i>'+e(labels[i.stage])+'</span><span>'+e(i.owner||'待约定')+'</span>'+ic('next',13)+'</button>').join(''):'<div class="spx-nodata">此快照内没有符合该阶段的事项。</div>')+'</section>';
 const cmp=r.comparison||{},prev=cmp.base,ns=asArray(r.changes);
 const since=prev?('对比 '+prev.date+' '+prev.time+' 生成的第 '+prev.revision+' 版。'+(cmp.gapDays?'中间有 '+cmp.gapDays+' 天未生成日报，变化按整个区间统计。':'')+(cmp.limited?' 旧版快照仅保留了部分历史。':'')):
   (cmp.unavailable?'这份旧版日报没有保存上一版，无法还原两版之间的变化。':r.sample?'第一份预置样例，没有可比较的上一份快照。':'这是本空间的首份实际日报，作为后续比较的起点。历史样例单独存放。');
 const change=p=>'<article class="spx-update" data-spx-change="'+e(p.itemId)+'"><i>'+ic('pulse',12)+'</i><div><span>'+e(labelDate(p.date))+' '+e(p.time)+'<em>·</em>'+e(p.source)+'</span><h3>'+e(p.title)+'</h3><p>'+e(p.text)+'</p>'+evidence([p.itemId])+'</div></article>';
 const changeList=ns.slice(0,4).map(change).join('')+(ns.length>4?'<details class="spx-more"><summary>展开其余 '+(ns.length-4)+' 条变化</summary>'+ns.slice(4).map(change).join('')+'</details>':'');
 const updates='<section class="spx-card spx-changes">'+head('01 / CHANGES','自上次日报以来的变化',prev?'<span class="spx-subtle">'+ns.length+' 条</span>':'')+'<p class="spx-context">'+e(since)+'</p>'+
  (ns.length?changeList:'<div class="spx-nodata">'+(prev?'与上次日报相比，没有新记录的事项变化。':cmp.unavailable?'可查看这版保存的事项和仍待协调的问题。':'已收录 '+r.counts.total+' 个事项。现有进展不计为本次新增。')+'</div>')+'</section>';
 const fullDate=r.date.replaceAll('-','.'), pending=o.pending.length;
 const intro=isToday?(pending?'<button type="button" class="spx-live pending" data-spx-pending><i></i>'+pending+' 个事项有未纳入的变化 '+ic('next',10)+'</button>':'<span class="spx-live"><i></i>已生成今日快照</span>'):'<span class="spx-live archived">'+ic('archive',12)+(r.sample?'预置历史样例':'已归档快照')+'</span>';
 const selector='<label class="spx-select">'+ic('calendar',15)+'<select aria-label="选择日报日期">'+o.dates.map(date=>'<option value="'+e(date)+'" '+(date===r.date?'selected':'')+'>'+e(date)+(date===o.today?'（今天）':'')+'</option>').join('')+'</select>'+ic('down',13)+'</label>';
 const revisionPicker=o.revs.length>1?'<label class="spx-select sm"><select aria-label="选择日报版本">'+o.revs.slice().reverse().map(v=>'<option value="'+v.revision+'" '+(v.revision===r.revision?'selected':'')+'>第 '+v.revision+' 版 · '+e(v.time)+'</option>').join('')+'</select>'+ic('down',13)+'</label>':'';
 const controls='<div class="spx-actions">'+selector+revisionPicker+(isToday?'<button class="spx-refresh" type="button" data-spx-refresh>'+ic('reload',15)+'更新今日日报</button>':'<button class="spx-historyback" type="button" data-spx-today>回到今天 '+ic('arrow',14)+'</button>')+'</div>';
 ctx.main.innerHTML='<div class="spx"><header class="spx-header"><div class="spx-cover-copy"><div class="spx-eyebrow">'+ic('book',15)+'<span>'+e(wsName)+'</span><i></i><span class="scope-badge scope-space">📊 仅看公开进度 · 不含私聊</span></div><h1>空间日报</h1><p>'+e(labelDate(r.date))+'的快照收录 '+r.counts.total+' 个跨部门事项，'+(r.counts.exceptions?'有 <b>'+r.counts.exceptions+' 个问题</b>需要协调。':'没有待协调的问题。')+'</p></div>'+coverInk+'</header>'+
  '<div class="spx-tour-slot">'+(typeof ctx.tourPromo==='function'?ctx.tourPromo():'')+'</div>'+
  '<section class="spx-stats"><div class="spx-stat-head"><div class="spx-report-head"><div>'+ic('agent',19)+'<h2>@Agent 空间日报</h2>'+intro+'</div><small><span>'+e(fullDate)+'</span> '+e(r.time)+' 生成 · 第 '+r.revision+' 版</small></div>'+controls+'</div><div class="spx-kpis">'+metrics+'</div></section>'+
  '<div class="spx-grid spx-report-pair">'+updates+trouble+'</div><div class="spx-grid spx-bottom"><section class="spx-card">'+chart+'</section>'+table+'</div>'+
  '<footer class="spx-foot">'+ic('lock',14)+'<span>'+(o.isolated?'演练空间独立生成快照，不影响主空间。':'@Agent 生成空间日报时仅读取已公开的事项状态、交期与记录，绝不触达任何个人私聊与未发送草稿。')+' 按浏览器本地日期留档。'+(!o.storageOk&&!o.isolated?' 当前浏览器无法使用本地存储，快照只在本次打开期间保留。':'')+'</span></footer></div>';
 const el=ctx.main.querySelector('.spx');
 el.querySelector('[aria-label="选择日报日期"]').onchange=ev=>o.select(ev.target.value);
 const versionSelect=el.querySelector('[aria-label="选择日报版本"]');if(versionSelect)versionSelect.onchange=ev=>o.select(r.date,ev.target.value);
 el.querySelector('[aria-label="按阶段筛选"]').onchange=ev=>o.apply(ev.target.value);
 on(el,'[data-spx-filter]',a=>o.apply(a.dataset.spxFilter));on(el,'[data-spx-refresh]',o.renew);on(el,'[data-spx-today]',()=>o.select(o.today));
 function itemsNow(){return asArray(ctx.model?.get()?.items);}
 const openLive=id=>{if(ctx.openItem&&itemsNow().some(i=>i.id===id))ctx.openItem(id);else if(ctx.toast)ctx.toast('当前工作区没有这个事项，可查看归档中的记录。');};
 const sources=i=>(i?.sources||[]).map(m=>'<blockquote><b>'+e(m.author)+'</b><small>'+e(m.origin||'频道原话')+' · '+e(labelDate(m.date))+' '+e(m.time)+'</small><p>'+e(m.text)+'</p></blockquote>').join('');
 function detail(id,q){
   const rows=q?q.itemIds.map(key=>itemsBy.get(key)).filter(Boolean):[itemsBy.get(id)].filter(Boolean);if(!rows.length||!ctx.openModal)return;
   const el=ctx.openModal(q?'异常判断依据':'事项快照','<div class="spx spx-modal"><div class="spx-eyebrow">'+ic('archive',14)+e(r.date)+' · '+e(r.time)+' 快照</div>'+(q?'<h2>'+e(q.title)+'</h2><p class="spx-evidence-lead"><b>'+e(q.label)+'</b>'+e(q.reason)+'</p><div class="spx-proofline">判断依据　'+e(q.source)+'</div>'+(q.category==='blocked'?'<p class="spx-proofline spx-thread-hint">事项参与人可进入讨论查看相关请求和回复。</p>':''):'')+
     rows.map(i=>'<section class="spx-entry"><h3>'+e(i.title)+'</h3><div class="spx-proofline">'+e(labels[i.stage])+' · 负责人'+e(i.owner||'待约定')+(i.lastDate?' · '+e(labelDate(i.lastDate))+' '+e(i.lastTime):'')+'</div><p>'+e(i.summary)+'</p>'+sources(i)+(itemsNow().some(x=>x.id===i.id)?'<button type="button" class="spx-open" data-live="'+e(i.id)+'">打开当前事项 '+ic('arrow',13)+'</button>':'')+'</section>').join('')+'</div>');
   on(el,'[data-live]',b=>openLive(b.dataset.live));
 }
 on(el,'[data-spx-pending]',()=>{
   if(!ctx.openModal||!o.live)return;
   const fresh=new Map(o.live.items.map(i=>[i.id,i]));
   const inner=ctx.openModal('快照生成后的新变化','<div class="spx spx-modal"><div class="spx-eyebrow">'+ic('pulse',14)+'尚未归入今日日报</div><p class="spx-evidence-lead">以下事项在 '+e(r.time)+' 的快照之后发生变化，更新日报后会纳入今日统计。</p>'+o.pending.map(id=>{const old=itemsBy.get(id),cur=fresh.get(id),item=cur||old;if(!item)return '';return '<section class="spx-entry"><h3>'+e(item.title)+'</h3><div class="spx-proofline">快照中 '+e(old?labels[old.stage]:'尚未收录')+' → 目前 '+e(cur?labels[cur.stage]:'当前无此事项')+'</div><p>'+e(cur?.summary||old?.summary||'')+'</p>'+(cur?'<button type="button" class="spx-open" data-current="'+e(id)+'">打开当前事项 '+ic('arrow',13)+'</button>':'')+'</section>';}).join('')+'</div>');
   on(inner,'[data-current]',a=>openLive(a.dataset.current));
 });
 on(el,'[data-spx-record]',a=>detail(a.dataset.spxRecord));
 on(el,'[data-spx-item]',a=>isToday&&itemsNow().some(i=>i.id===a.dataset.spxItem)?openLive(a.dataset.spxItem):detail(a.dataset.spxItem));
 on(el,'[data-spx-evidence]',a=>detail(null,r.issues[Number(a.dataset.spxEvidence)]));
}
const scoped=new WeakMap();
let storage=null;
try{storage=host.localStorage;}catch(_){}
const main=create(host.LimuModel,{store:storage,eager:!host.document,listen:!!host.document});
main.fromModel=fromModel;
main.forModel=m=>{if(!m||typeof m.get!=='function'||typeof m.insights!=='function')throw Error('需要共享事项模型');if(!scoped.has(m))scoped.set(m,create(m,{isolated:true}));return scoped.get(m);};
host.LimuSpace=main;
})(typeof window!=='undefined'?window:globalThis);
