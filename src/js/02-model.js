/* LIMU · 本地演示数据与 Router-Worker 状态机。经典脚本也可直接从文件系统打开。 */
(function (host) {
  'use strict';
  function createModel(storageKey, practice = false) {
  const DAY = '2026-12-03', FRIDAY = '2026-12-04', TUESDAY = '2026-12-08', WEDNESDAY = '2026-12-09';
  const STORAGE = storageKey, VERSION = practice ? 1 : 2;
  const MAIN = practice ? 'client-release' : 'j317-delivery';
  const clone = v => JSON.parse(JSON.stringify(v));
  const clean = (v, limit) => typeof v === 'string' ? v.trim().slice(0, limit || 1800) : '';
  const event = (actor, time, text, date = DAY) => ({actor, time, text, date});
  const msg = (id, author, time, text, replies = [], date = DAY) => ({id, author, time, text, replies, date});
  const member = (id, name, role, color) => ({id, name, role, color, initial:name.slice(-1)});
  const members = practice ? {
    shen: member('shen', '沈悦', '销售', '#f4dace'),
    zhou: member('zhou', '周衡', '研发', '#cedff3'),
    lin: member('lin', '林可', '测试', '#d5e8d7'),
    gu: member('gu', '顾宁', '设计', '#e2daf4')
  } : {
    shen: member('shen', '沈悦', '市场部', '#d9f7e7'),
    zhou: member('zhou', '周衡', '事业部研发', '#e5defc'),
    tan: member('tan', '谭靖', '质量部', '#fde9d2'),
    huang: member('huang', '黄峻', '计划管理部', '#d8ebfd'),
    zhang: member('zhang', '张茂', '人力行政部', '#daf4e6'),
    yang: member('yang', '杨舒', '人力行政部', '#f8dfec')
  };
  const channels = practice ? [
    {id:'delivery',name:'版本交付',description:'对齐版本计划、交付进展与验收安排。'},
    {id:'design',name:'设计协作',description:'讨论设计方案、交接细节与资料范围。'},
    {id:'general',name:'团队大厅',description:'团队公告、日常交流与跨事项协调。'}
  ] : [
    {id:'delivery',name:'项目交付与交检',description:'对齐客户交付期望、温筛交检门禁与分批发货排期。'},
    {id:'engineering',name:'样机与工程协作',description:'样机协议联调、立项指标评审、阻塞核验与工程交付。'},
    {id:'finance',name:'经营数据核对',description:'核实月度确收口径差异、客户回执归档与例外对账。'},
    {id:'hradmin',name:'人力与行政协同',description:'研发绩效客观成效举证与资产异动交接闭环。'}
  ];
  function discovery(raw){
    const enabled=Object.fromEntries(Object.keys(members).map(id=>[id,Object.fromEntries(channels.map(c=>[c.id,raw?.enabled?.[id]?.[c.id]!==false]))]));
    const ignored=Object.fromEntries(Object.keys(members).map(id=>[id,Array.isArray(raw?.ignored?.[id])?raw.ignored[id]:[]]));
    const lastScan=Object.fromEntries(Object.keys(members).map(id=>[id,raw?.lastScan?.[id]&&typeof raw.lastScan[id]==='object'?raw.lastScan[id]:{}]));
    const leads=(Array.isArray(raw?.leads)?raw.leads:[]).map(l=>Object.assign({},l,{
      sourceIds:Array.isArray(l.sourceIds)&&l.sourceIds.length?l.sourceIds:(l.mid?[l.mid]:[])
    }));
    return {enabled,leads,ignored,lastScan};
  }
  const source = (channel, messageId) => ({channel, messageId});
  const milestone = (key, name, due, status = 'active', slot = '', deliverable = null) => ({key, name, due, status, slot, deliverable});
  const baseItem = (data) => Object.assign({
    owner:null, nominated:null, reviewer:null, follower:null, coOwners:[], stage:'draft', detail:'',
    mode:'milestone', due:null, nextMilestone:null, deliverable:null, proposal:null, description:'', remarks:'',
    milestones:[], history:[], comments:[], sources:[], sourceIds:[], scopeOpen:false, scopeNote:'', scopePrompt:null,
    kind:'single', declined:false, decision:'', reviewSlot:'', blocker:null
  }, data);
  const labels = {draft:'待协商',proposed:'待确认',active:'进行中',review:'待验收',done:'已完成',cancelled:'已取消'};
  function inferMode(text, title=''){
    const s = (text||'') + ' ' + (title||'');
    return /分批|阶段|里程碑|温筛|交检|联调|立项|评审|正式版|测试版|发货|跌落|防震|排查|测试验证/.test(s) ? 'milestone' : 'fast';
  }
  function sync(item) {
    const m = item.milestones.find(p => p.status !== 'done');
    item.status = labels[item.stage];
    item.due = m ? m.due : (item.milestones.at(-1)?.due || null);
    item.reviewSlot = m?.slot || '';
    item.nextMilestone = m?.name || null;
    item.deliverable = m ? m.deliverable : (item.milestones.at(-1)?.deliverable || null);
    item.sourceIds = item.sources.map(s => s.messageId);
    if(!Array.isArray(item.coOwners)) item.coOwners = [];
    if(!['fast','milestone'].includes(item.mode)) item.mode = 'milestone';
    return item;
  }
  function seedPractice() {
    const messages = {
      delivery:[
        msg('d1','lin','09:12','这周的验收清单已经更新了，我周五下午会集中看一轮。需要进验收的内容可以发在这里。'),
        msg('d2','shen','09:24','客户希望周五拿到新版，最好能赶上他们下午的内部评审。我们这边能排得开吗？',[
          msg('d2r1','lin','09:38','如果这次先给测试版，麻烦把验收范围一起写清楚，我好准备。')]),
        msg('d3','zhou','09:31','周五可以给测试版，正式版下周二。先和客户确认一下，这样分两次交付可以吗？'),
        msg('d4','gu','09:46','验收清单的设计部分我来收尾，周五下午交给林可一起过。')
      ],
      design:[
        msg('s1','gu','09:08','原型和标注已经整理完了，相关链接都放回了设计交接清单。'),
        msg('s2','zhou','09:22','我这边还在整理验收资料，晚些会补全。'),
        msg('s3','shen','09:36','这两条说的是同一份资料吗？顾宁和周衡看一下各自说的范围。')
      ],
      general:[
        msg('g1','zhou','16:10','构建环境的缓存有问题，测试包暂时打不出来。',[],'2026-12-02'),
        msg('g2','zhou','09:05','缓存已清理，新的测试包构建成功，日志也补上了。'),
        msg('g3','lin','09:20','已验证测试包能够安装并启动，构建问题可以关了。')
      ]
    };
    const proof = {name:'测试包构建记录',note:'已验证可以安装并正常启动。',url:'',by:'zhou',time:'09:05',date:DAY};
    const guideProof={name:'客户试用说明 v1.2',note:'已校对登录步骤及权限说明，请林可试读。',url:'',by:'gu',time:'09:35',date:DAY};
    messages.general.unshift(msg('env1','zhou','10:15','客户测试环境缺少依赖包，联调无法开始。请沈悦联系客户补齐。',[],'2026-12-01'));
    messages.general.push(msg('env2','shen','09:40','今天和客户对过，测试环境依赖包仍未收到。我继续联系客户确认提供时间。'));
    messages.design.push(msg('guide1','gu','09:35','客户试用说明 v1.2 已校对登录和权限步骤，交给林可试读验收。'));
    const items = [
      baseItem({id:'acceptance-kit',code:'SJ-012',title:'验收清单定稿',description:'汇总新版的验收步骤及预期结果，由林可复核。',channel:'delivery',sources:[source('delivery','d1'),source('delivery','d4')],follower:'shen',owner:'gu',nominated:'gu',reviewer:'lin',stage:'active',milestones:[milestone('work','验收清单',FRIDAY,'active','下午')],history:[
        event('gu','16:35','接受清单定稿工作，与林可约定周五下午验收。','2026-12-02'),event('gu','09:46','设计部分正在收尾，验收安排保持不变。')]}),
      baseItem({id:'packaging',code:'SJ-011',title:'修复测试包构建',description:'排除缓存引起的构建故障，并验证测试包可以安装启动。',channel:'general',sources:[source('general','g1'),source('general','g2'),source('general','g3')],follower:'zhou',owner:'zhou',nominated:'zhou',reviewer:'lin',stage:'done',milestones:[milestone('work','测试包构建记录',DAY,'done','',proof)],history:[
        event('zhou','16:10','报告构建阻塞，暂时无法生成测试包。','2026-12-02'),event('zhou','09:05','清理缓存后构建恢复，提交新包和日志。'),event('lin','09:20','验证安装与启动，通过验收，停止催办。')]}),
      baseItem({id:'scope-check',code:'SJ-010',title:'核对验收资料范围',description:'澄清设计交接资料和研发验收资料的覆盖范围，汇总待补内容。',channel:'design',sources:[source('design','s1'),source('design','s2'),source('design','s3')],follower:'shen',owner:'gu',nominated:'gu',reviewer:'shen',stage:'active',scopeOpen:true,milestones:[milestone('work','资料范围说明',null)],history:[
        event('gu','09:08','已完成原型和标注资料。'),event('zhou','09:22','研发仍在整理验收资料。'),event('shen','09:36','两组表述所指范围尚未核实，暂未认定为冲突。')]}),
      baseItem({id:'blocked-env',code:'SJ-009',title:'客户测试环境联调',description:'在客户测试环境完成联调，记录测试结果。',channel:'general',sources:[source('general','env1'),source('general','env2')],follower:'shen',owner:'zhou',nominated:'zhou',reviewer:'lin',stage:'active',milestones:[milestone('work','联调记录',FRIDAY)],blocker:{note:'等待客户测试环境依赖包，周衡无法开展联调。',by:'zhou',date:'2026-12-01',time:'10:15',lastDate:DAY,lastTime:'09:40',nextActor:'shen'},history:[event('zhou','10:15','测试环境缺少依赖包，联调无法开始，请沈悦向客户跟进。','2026-12-01'),event('shen','09:40','再次向客户核实，依赖包仍未收到，继续跟进。')]}),
      baseItem({id:'trial-guide',code:'SJ-008',title:'客户试用说明校对',description:'校对试用手册的登录与权限步骤，由林可试读验收。',channel:'design',sources:[source('design','guide1')],follower:'shen',owner:'gu',nominated:'gu',reviewer:'lin',stage:'review',milestones:[milestone('work','客户试用说明',DAY,'review','',guideProof)],history:[event('gu','16:50','接下试用说明的校对工作。','2026-12-02'),event('gu','09:35','已提交客户试用说明 v1.2，请林可试读验收。')]})
    ].map(sync);
    return {version:VERSION,date:DAY,space:'LIMU',workspace:'产品交付组',identity:'shen',members:clone(members),channels:clone(channels),messages,items,suggestion:{id:'release-lead',status:'new',itemId:null,owner:'shen',channel:'delivery',sourceIds:['d2','d3'],title:'客户新版交付',description:'客户希望周五拿到新版。周衡提出分两次交付，具体安排还需双方确认。'},sequence:0,minute:600};
  }
  function seedWorkspace() {
    const messages = {
      delivery:[
        msg('d1','tan','09:05','本周 J 系列交检窗口在周五上午与下午，需进交检的整机请提前把温筛与必检项写进事项。'),
        msg('d2','shen','09:18','客户临时要求 J317 补做 5 天成品温度筛选和 J 检，但仍希望周五能先发首批。我们这边能排得开吗？',[
          msg('d2r1','tan','09:26','5 天温筛周期不可压缩。如果周五先发工程验证批次，须单独明确验收口径和 M1/M2 分批交付节点。')]),
        msg('d3','zhou','09:24','周五只能先交付 M1 工程验证批次，带完整温筛与 J 检报告的 M2 正式批次下周三交付。沈悦先和客户确认能否分两批。'),
        msg('d4','zhou','16:15','J323 FH 批次整机已完成出厂自检并提交交检记录。',[],'2026-12-02'),
        msg('d5','tan','09:32','J323 FH 批次已完成全部例行交检项，签发合格证并放行，本事项可以归档。')
      ],
      engineering:[
        msg('e1','zhou','10:15','J311 样机接入客户老平台时协议不兼容，联调无法推进。请沈悦联系客户技术负责人提供兼容固件。',[],'2026-12-01'),
        msg('e2','shen','09:12','昨天和客户对过，还在等客户侧打包 V2.3 兼容固件，我今天继续催办。'),
        msg('e3','tan','09:30','J325 立项指标与必检清单评审排在周五上午，请研发提前把接口规范放进事项里。')
      ],
      finance:[
        msg('f1','huang','09:10','月度经营台账核对到 J323 FH 批次，ERP 发货金额与市场回款口径差 260 万，客户签收单尚未归档。'),
        msg('f2','shen','09:25','J323 FH 首批货已到现场，客户正在走内部验收签章，260 万属于本批待确收尾款，我今天核对回执号。')
      ],
      hradmin:[
        msg('h1','zhang','09:15','9 月研发奖励绩效评审需要客观成效举证，避免只写“工作努力”，请把关键交付与一次交检通过的事项记录补齐。'),
        msg('h2','yang','09:38','盘点出 2 台研发测试笔记本存在异动未登记，已由信息专员核实编号并重贴资产码，提交行政复核归档。')
      ]
    };
    const qaProof = {name:'J323 FH 交检合格报告与放行单',note:'例行交检项全部一次通过，质量部签发合格证并放行。',url:'',by:'zhou',time:'09:10',date:DAY};
    const assetProof = {name:'异动笔记本盘点核销表与重贴码照片',note:'2 台测试机（资产号 IT-J3-041 / 042）已完成信息专员台账核对与新条码粘贴，请张茂复核。',url:'',by:'yang',time:'09:38',date:DAY};
    const items = [
      baseItem({id:'j311-proto',code:'SJ-014',title:'J311 样机协议联调与交检预审',mode:'milestone',description:'解决 J311 样机接入客户老平台的协议兼容问题，由研发完成联调实测，质量部参与交检预审。',channel:'engineering',sources:[source('engineering','e1'),source('engineering','e2')],follower:'shen',owner:'zhou',nominated:'zhou',coOwners:['tan'],reviewer:'tan',stage:'active',milestones:[milestone('proto','样机联调与预审记录',FRIDAY,'active','上午')],blocker:{id:'j311-proto.firmware.v2',phase:'coordinate',coordinator:'shen',verifier:'zhou',nextActor:'shen',note:'等待客户上传 V2.3 兼容固件并放通联调白名单，周衡暂时无法开展样机实测。',by:'zhou',date:'2026-12-01',time:'10:15',lastDate:DAY,lastTime:'09:12'},history:[
        event('zhou','10:15','记录阻塞：J311 样机协议不兼容，等待客户侧提供 V2.3 兼容固件，请沈悦协调。','2026-12-01'),
        event('shen','09:12','昨天与客户核实固件仍在打包中，继续跟进最新上传状态。')]}),
      baseItem({id:'j325-review',code:'SJ-016',title:'J325 立项指标与必检清单评审',mode:'milestone',description:'对齐 J325 立项技术指标、接口规范与质量部必检清单，确认后续交检门禁。',channel:'engineering',sources:[source('engineering','e3')],follower:'tan',owner:'zhou',nominated:'zhou',coOwners:[],reviewer:'tan',stage:'active',milestones:[milestone('review','立项指标与必检清单',FRIDAY,'active','上午')],history:[
        event('zhou','17:10','接受立项指标评审准备工作，与谭靖约定周五上午评审。','2026-12-02'),
        event('tan','09:30','已确认周五上午的立项评审窗口，待研发提交接口规范。')]}),
      baseItem({id:'j323-rev',code:'SJ-012',title:'J323 FH 批次 260万确收口径核实',mode:'fast',description:'核实 J323 FH 批次 ERP 发货金额与市场回款口径 260 万差异，补齐客户签收单回执号。',channel:'finance',sources:[source('finance','f1'),source('finance','f2')],follower:'huang',owner:'shen',nominated:'shen',coOwners:[],reviewer:'huang',stage:'active',scopeOpen:true,scopePrompt:{title:'J323 FH 批次 260 万确收口径待核实',text:'计划管理部台账与市场回款口径差 260 万，客户签收单尚未归档。请沈悦核实回执编号与确收归属期。'},milestones:[milestone('rev','签收单回执与确收说明',FRIDAY,'active','')],history:[
        event('huang','09:10','发起轻量核实：J323 FH 批次存在 260 万确收口径差异，客户签收单未归档。'),
        event('shen','09:25','现场已收货，客户正在走内部验收签章，今日核实回执号。')]}),
      baseItem({id:'sep-perf',code:'SJ-013',title:'9月研发奖励绩效客观成效举证',mode:'fast',description:'汇总 9 月核心研发交付记录、一次交检放行结果与外部阻塞免责证明，供绩效评审客观打分。',channel:'hradmin',sources:[source('hradmin','h1')],follower:'zhang',owner:'zhou',nominated:'zhou',coOwners:['shen'],reviewer:'zhang',stage:'active',milestones:[milestone('perf','9月客观成效举证清单',FRIDAY,'active','')],history:[
        event('zhang','09:15','发起轻量举证：请补充 9 月研发关键交付与一次交检通过的客观事项记录。')]}),
      baseItem({id:'j323-qa',code:'SJ-011',title:'J323 FH 成品交检与合格放行',mode:'milestone',description:'完成 J323 FH 批次成品例行交检、温筛复核与合格证签发。',channel:'delivery',sources:[source('delivery','d4'),source('delivery','d5')],follower:'shen',owner:'zhou',nominated:'zhou',coOwners:[],reviewer:'tan',stage:'done',milestones:[milestone('qa','J323 FH 交检合格报告',DAY,'done','',qaProof)],history:[
        event('zhou','16:15','已完成 J323 FH 出厂自检，提交全套交检记录。','2026-12-02'),
        event('tan','09:32','例行交检全部一次通过，签发合格证并放行，停止日常催办。')]}),
      baseItem({id:'asset-laptop',code:'SJ-010',title:'2台异动笔记本台账更新与重贴码',mode:'fast',description:'核对 2 台异动研发测试笔记本的归属人、资产编号并重贴条码，完成行政台账闭环。',channel:'hradmin',sources:[source('hradmin','h2')],follower:'yang',owner:'yang',nominated:'yang',coOwners:['zhou'],reviewer:'zhang',stage:'review',milestones:[milestone('asset','异动笔记本盘点核销表',DAY,'review','',assetProof)],history:[
        event('yang','16:40','收到盘点差异，联动信息专员与周衡核对 2 台测试机去向。','2026-12-02'),
        event('yang','09:38','已完成台账更新与重贴资产码，提交张茂复核归档。')]})
    ].map(sync);
    return {version:VERSION,date:DAY,space:'LIMU',workspace:'跨部门交付示例空间',identity:'shen',members:clone(members),channels:clone(channels),messages,items,suggestion:{id:'j317-lead',status:'new',itemId:null,owner:'shen',channel:'delivery',sourceIds:['d2','d3'],title:'J317 温筛加测与分批发货排期',description:'客户临时要求 J317 补做 5 天温筛与 J 检，又希望周五先发首批。周衡提出 M1 工程验证批次（周五）与 M2 完整温筛正式批次（下周三）分批方案，需确认范围与交检把关。'},sequence:16,minute:600};
  }
  const seed = () => practice ? seedPractice() : seedWorkspace();
  const participantIds=(i,extras=[])=>[...new Set([i.follower,i.owner,i.nominated,i.reviewer,...(i.coOwners||[]),...(i.participants||[]),...extras].filter(x=>Object.hasOwn(members,x)))];
  function agentsFor(s){
    s.agents ||= {};
    for(const i of s.items){
      i.agentId='agent-'+i.id;
      const a=s.agents[i.agentId] || {};
      const sourceAuthors=(i.sources||[]).map(ref=>s.messages[ref.channel]?.find(m=>m.id===ref.messageId)?.author);
      i.participants=participantIds(i,[...(a.participants || []),...sourceAuthors]);
      if(!Object.hasOwn(i,'blocker'))i.blocker=null;
      s.agents[i.agentId]={id:i.agentId,label:i.title+' · @Agent 跟进',itemId:i.id,participants:[...i.participants],scope:'item'};
    }
    return s;
  }
  function upgrade(d){
    d.space='LIMU';
    if(practice){
      const defaults=seed();
      for(const id of ['blocked-env','trial-guide']){
        const i=defaults.items.find(x=>x.id===id);
        if(!d.items.some(x=>x.id===id))d.items.push(i);
        for(const ref of i.sources){
          const list=d.messages[ref.channel];
          if(!list.some(m=>m.id===ref.messageId))list.push(defaults.messages[ref.channel].find(m=>m.id===ref.messageId));
        }
      }
    } else if(!d.workspace || d.workspace==='J3 系列交付与运营空间'){
      d.workspace='跨部门交付示例空间';
    }
    return agentsFor(Object.assign(d,{members:clone(members),channels:clone(channels),discovery:discovery(d.discovery)}));
  }
  function restore(){
    try {
      const raw = host.localStorage.getItem(STORAGE), d = raw ? JSON.parse(raw) : null;
      if (d && d.version === VERSION && members[d.identity] && Array.isArray(d.items) && d.suggestion && channels.every(c => Array.isArray(d.messages[c.id]))) {
        return upgrade(d);
      }
    } catch(_) { /* file:// 或隐私模式可继续使用内存。 */ }
    return agentsFor(Object.assign(seed(),{discovery:discovery()}));
  }
  let state = restore(), actionScope = null;
  const actionActor = () => actionScope?.actorId || state.identity;
  if (practice && state.identity !== 'shen') {
    state.identity='shen';
    try { host.localStorage.setItem(STORAGE,JSON.stringify(state)); } catch(_) {}
  }
  const listeners = new Set();
  const fail = error => ({ok:false,error});
  function view(){
    const s=clone(state);
    if(!practice)s.date=localMoment().date;
    delete s.practiceEvents;delete s.workspaceReplyNotes;
    if(!practice){
      for(const i of s.items){
        if(!participantIds(i).includes(s.identity)){
          i.comments=i.comments.filter(c=>c.kind!=='agent-request');
          if(i.blocker){delete i.blocker.fact;delete i.blocker.returnReason;}
        }
      }
    }
    s.discovery={
      enabled:{[s.identity]:s.discovery.enabled[s.identity]},
      leads:s.discovery.leads.filter(l=>l.owner===s.identity),
      ignored:{[s.identity]:s.discovery.ignored?.[s.identity]||[]},
      lastScan:{[s.identity]:s.discovery.lastScan?.[s.identity]||{}}
    };
    if(s.suggestion.owner!==s.identity)s.suggestion={owner:null,status:'private',itemId:null,sourceIds:[]};
    s.agents=Object.fromEntries(Object.entries(s.agents).filter(([,a])=>a.participants.includes(s.identity)));
    return s;
  }
  function save(id,opts={}) {
    const result=id ? {ok:true,id} : {ok:true};
    if(actionScope){actionScope.dirty=true;return result;}
    agentsFor(state);if(!practice){state.date=localMoment().date;workspaceSeed(state);}
    try { host.localStorage.setItem(STORAGE, JSON.stringify(state)); } catch(_) {}
    if(!opts.silent)listeners.forEach(f => { try { f(view()); } catch(err) { if(host.console) host.console.error(err); } });
    return result;
  }
  const pad = n => String(n).padStart(2,'0');
  function localMoment(){const d=new Date();return {date:d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),time:pad(d.getHours())+':'+pad(d.getMinutes())};}
  function moment(){if(!practice)return localMoment();const n=++state.minute;return {date:DAY,time:pad(Math.floor(n/60)%24)+':'+pad(n%60)};}
  function newMsg(id,by,text){const t=moment();return msg(id,by,t.time,text,[],t.date);}
  const uid = (prefix) => prefix + '-' + (++state.sequence);
  const itemOf = id => state.items.find(i => i.id === id);
  const messageOf = (channel,id) => state.messages[channel]?.find(m => m.id === id);
  const mentionRe=/[@＠]\s*(?:(?:我的|个人|私人|空间层?|团队)\s*)?(?:agent(?![a-z0-9_])|limu(?![a-z0-9_])|助手|智能体)/i;
  function parseMention(input){
    const text=clean(input),hit=mentionRe.exec(text);
    if(!hit)return null;
    const kind='router';
    const words=text.slice(hit.index+hit[0].length).replace(/^[\s，,。:：、]+/,'');
    let head=words.split(/[。！？!?\n]/,1)[0];
    head=head.replace(/(?:新建|创建|建立|帮我建|请建)(?:一[个项条件份]|[个条项件])([^，。！？?：:\n]{1,60}?)(?:的)?事项/,(_,title)=>'建项：'+title);
    const keyword=/(?:建项|立项|(?:建立为|新建|创建|建立|建成|建为|转为|转成|设为|记为|列为|记录为|跟进为|建)(?:一[个项条件份]|[个条项件])?(?:独立|新的|跟进)?(?:工作)?事项)/;
    const verb=keyword.exec(head);
    if(!verb || /怎么|如何|要不要|要[不否]|是否(?:需要|应该|要)|需不需要|可以不可以不|能不能不|别|禁止|不要|请勿|不用|无需|不必|不[打需]算|不需要|不想|不(?:要|能|方便)?(?:帮我)?(?:建|创|立|转)|取消|不再|不是让|之前|上次|为什么|讨论一下|请问|学习|教程|示例[是为]|举例|所谓|介绍一下|咨询|查询|想问|会不会/.test(head.slice(0,verb.index+1)))return {kind,create:false};
    if(/[“「『"‘]/.test(head.slice(0,verb.index)) && !/把|将|为|给/.test(head.slice(0,verb.index)))return {kind,create:false};
    if(/^(?:的(?:意思|方法|流程|方式|时候|权限)|吗[？?]?$|功能|太(?:难|麻烦)|是不是|是否|好不好|有必要吗)/.test(head.slice(verb.index+verb[0].length)) && !/请|帮/.test(head))return {kind,create:false};
    const before=head.slice(0,verb.index), after=head.slice(verb.index+verb[0].length);
    const from=before.match(/(?:把|将|为|给)\s*([\s\S]+?)\s*(?:单独|单列|独立|另行)?$/)?.[1];
    let title=(after.replace(/^[\s，,:：、]+/,'').replace(/^(?:叫做|命名为|名称为|标题为|跟进一下|跟进|用于)\s*/,'') || from || '').replace(/^[\s「『“"']+|[\s」』”"'吗吧]+$/g,'').trim();
    const nameGroup=Object.values(members).map(p=>p.name).join('|');
    title=title.split(new RegExp('[，,；;](?=\\s*(?:由|请|让|邀请|跟进人|验收人|负责人|参与人|@|'+nameGroup+'))`'.slice(0,-1)))[0].trim();
    if(/^(?:我|我们|我负责跟进|这|上|前|刚才|刚刚|上述|以上|本次|那)(?:件事|条|段|个|面的?|才|刚|一条|述|次)?(?:的?(?:消息|讨论|内容|工作|事|需求|信息|原话))?(?:来|单独)?$/.test(title))title='';
    return {kind,create:true,title:clean(title,90),refer:/这段|这条|上一条|上条|前面|刚才|刚刚|上述|以上|上面|这件事/.test(words)};
  }
  function handleCommand(c,t,cmd,opts){
    const list=state.messages[c],me=actionActor();
    const selected=opts.sourceIds==null?[]:opts.sourceIds;
    if(!Array.isArray(selected) || selected.some(x=>typeof x!=='string' || !list.some(m=>m.id===x)))return fail('请引用当前频道中存在的原话。');
    let original=[...new Set(selected)].map(mid=>messageOf(c,mid)).filter(m=>!m.kind);
    if(selected.length && original.length!==new Set(selected).size)return fail('请引用成员的原话。');
    if(!original.length && (cmd.refer || (!cmd.title && !clean(opts.title)))){
      const recent=list.filter(m=>!m.kind);original=recent.slice(/段|讨论/.test(t)?-2:-1);
    }
    const ids=original.map(m=>m.id), sg=state.suggestion,mainSource=c===sg.channel && ids.some(id=>sg.sourceIds.includes(id));
    const inferred=original.at(-1)?.text?.split(/[。！？!?\n]/)[0];
    const name=clean(opts.title,90)||clean(cmd.title,90)||(mainSource?sg.title:clean(inferred,32))||'频道事项';
    const norm=x=>x.replace(/[\s，,。；;：:「」“”"'、]/g,'').toLowerCase();
    const mentions=Object.keys(members).filter(id=>(t+' '+name).includes(members[id].name));
    const fromText=(re)=>Object.keys(members).find(id=>re(members[id].name).test(t));
    const nomination=Object.hasOwn(members,opts.nominated)?opts.nominated:fromText(n=>new RegExp(n+'(?:来|负责|可以)?(?:提供|准备|负责|整理|提交|交付|跟进|协助|收集)'));
    const check=Object.hasOwn(members,opts.reviewer)?opts.reviewer:fromText(n=>new RegExp(n+'(?:来|负责)?(?:验收|复核|审核|交检)'));
    const coOwners=Array.isArray(opts.coOwners)?opts.coOwners.filter(id=>Object.hasOwn(members,id)):[];
    const extra=[...new Set([me,...mentions,...coOwners,...original.map(m=>m.author),...(Array.isArray(opts.participants)?opts.participants:[])].filter(id=>Object.hasOwn(members,id)))];
    const key=JSON.stringify([c,ids.length?[...ids].sort():me,norm(name)]);
    let i=state.items.find(x=>(x.commandKeys||[]).includes(key) || (ids.length && ids.every(id=>x.sources.some(s=>s.channel===c&&s.messageId===id)) && (norm(x.title)===norm(name) || (!clean(opts.title)&&!cmd.title))));
    if(!i && mainSource && norm(name)===norm(sg.title) && sg.itemId)i=itemOf(sg.itemId);
    const existing=!!i,m=newMsg(uid('msg'),me,t);
    Object.assign(m,{kind:'agent-command',invokedAgent:'router',sourceIds:ids.slice()});list.push(m);
    const isRelease=mainSource && norm(name)===norm(sg.title) && !sg.itemId && !itemOf(MAIN);
    if(!i){
      const freshId=isRelease?MAIN:uid('item');
      const nominated=nomination || (isRelease?'zhou':original.findLast(x=>x.author!==me && Object.hasOwn(members,x.author))?.author) || me;
      const defaultRev = practice ? 'lin' : 'tan';
      const reviewer = check || (isRelease ? defaultRev : me);
      const origin=isRelease?[...new Set([...ids,...sg.sourceIds])]:ids;
      const mode = practice ? 'milestone' : (['fast','milestone'].includes(opts.mode) ? opts.mode : (isRelease ? 'milestone' : inferMode(t+' '+original.map(x=>x.text).join(' '), name)));
      const fast = !practice && mode === 'fast';
      const codeNum = Math.max(17, 13 + state.sequence);
      const cleanCo = coOwners.filter(id=>id!==nominated);
      i=baseItem({
        id:freshId,
        code:isRelease?(practice?'SJ-013':'SJ-017'):'SJ-'+String(codeNum).padStart(3,'0'),
        title:name,
        mode,
        description:clean(original.map(x=>x.text).join('\n')) || (cmd.title?name:t),
        channel:c,
        sources:origin.map(id=>source(c,id)),
        follower:me,
        owner:fast?nominated:null,
        nominated,
        coOwners:cleanCo,
        reviewer,
        stage:fast?'active':'draft',
        milestones:fast?[milestone('work',name,opts.due||FRIDAY,'active','')]:[],
        kind:isRelease?'release':'single',
        participants:extra
      });
      state.items.unshift(i);
      if(isRelease){sg.status='created';sg.itemId=i.id;}
      history(i,fast
        ? '通过 @Agent（自动识别为轻量直达模式）建立事项。已直接进入推进阶段，由'+members[nominated].name+'执行，'+members[reviewer].name+'验收。'
        : '通过 @Agent 建立里程碑事项，仅本事项参与人可见。'+members[me].name+'接下跟进，交付责任与日期仍待协商。');
    }
    i.participants=participantIds(i,extra);i.commandKeys=[...new Set([...(i.commandKeys||[]),key])];
    for(const id of [...ids,m.id])if(!i.sources.some(s=>s.channel===c && s.messageId===id))i.sources.push(source(c,id));
    sync(i);agentsFor(state);
    m.itemId=i.id;m.agentId=i.agentId;
    for(const mid of ids)settleLead(c,mid,existing?'linked':'created',i.id);
    let receipt=list.find(r=>r.kind==='item-created' && r.itemId===i.id);
    if(!receipt){
      const modeTag = i.mode==='fast' ? '轻量直达' : '里程碑契约';
      receipt=newMsg(uid('receipt'),i.agentId,existing
        ? '已找到「'+i.title+'」，继续由 @Agent 专事跟进。'
        : '已建立「'+i.title+'」（'+modeTag+'），由 @Agent 专事跟进且仅参与人可见。'+members[me].name+'负责跟进'+(i.mode==='fast'?'，已直接进入推进。':'，交付约定待参与人确认。'));
      Object.assign(receipt,{kind:'item-created',itemId:i.id,agentId:i.agentId,requestedBy:me,commandId:m.id,sourceIds:i.sourceIds.slice(),invokedAgent:'router',via:'@Agent',agentLabel:state.agents[i.agentId].label,existing});list.push(receipt);
    }
    save();return {ok:true,id:m.id,itemId:i.id,agentId:i.agentId,receiptId:receipt.id,existing,mode:i.mode};
  }
  const obsActionRe=/交付|跟进|提交|验收|交检|排期|上线|交接|整理|准备|修复|排查|抓包|复核|签发|补(?:一份|一版|发|全|齐|充|办|传)|出(?:一份|一版|个)?(?:报告|清单|方案|设计稿|测试包|初稿|数据)|完成|提供|更新|核对|核实|确认|评审|测试|修订|汇总|开票|签收|门禁|工位|扫描|归档|发(?:送|给|出|货)|给(?:客户|团队|对方|我|大家)|交(?:初稿|终稿|方案|新版|清单|测试包|设计稿)|装箱/;
  const obsTimeOrAskRe=/今[天晚早]|明[天晚早]|后天|本周|下周|周末|月底|下月|(?:周|星期|礼拜)[一二三四五六日天]|\d{1,2}\s*[月号日]|\d{1,2}[-/]\d{1,2}|\d{1,2}\s*[点时]|中午前|下班前|发货前|评审前|打分前|工作日|本月底|本月内|尽快|截止|初稿|我这边|我来|我负责|我(?:可以|明天|周[一二三四五六日天])|请|麻烦|需要|希望|想要|能否|能不能|可以.{0,16}[吗么？?]|帮(?:我|忙)|由.{1,6}负责|排(?:出来|进)/;
  const obsNegateRe=/(?:不用|无需|不必|暂不|不需要|不要)(?:再|来|继续)?(?:交付|跟进|提交|验收|整理|准备|提供|更新|核对|确认|建项|管)/;
  const obsCasualRe=/辛苦[啦了]?|面馆|吃饭|午饭|晚饭|聚餐|咖啡|美式|拿铁|奶茶|空调|茶水间|豆子|早点休息|准点撤|周末|天气|加油|哈哈|谢谢|尝了|顺口|楼下集合|一起去吃|尝了吗|挺香|提提神|眼睛都看花了|好的[！!~～]?$|收到[！!~～]?$|明白[！!~～]?$|赞[！!~～]?$/;
  const obsDeliverableRe=/报告|清单|方案|测试|日志|签收单|扫描|发票|开票|税额|台账|门禁|工位|固件|温筛|交检|评审|核实|核对|补(?:一份|一版|发|全|齐|充|办|传)|排查|联调|装箱|原型|标注|合同|免责|绩效|初稿|终稿|资料|附件|排期/;
  const isCasualMsg=text=>obsCasualRe.test(text)&&!obsDeliverableRe.test(text);
  const obsTopicTokensRe=/J3\d{2}|V\d+\.\d+|Q[1-4]|M[12]|防震|包装|跌落|测试报告|温筛|交检|装箱清单|装箱单|英文版|电源接口|温漂|漂移|抓包日志|抓包|握手|开票|税额|差异|签收单|扫描件|工位|门禁卡|门禁|免责|绩效|固件|联调|清单|方案|合同|台账|对账|发票|报关|报告|审批|评审|资料|样机|手册|附件|验收|发货|排期|交期|原型|标注|测试包/g;
  function topicTokens(text){
    const raw=String(text||'');
    const hits=[...new Set((raw.match(obsTopicTokensRe)||[]).map(x=>x.toUpperCase()))];
    return hits;
  }
  function topicFingerprint(text){
    const hits=topicTokens(text);
    if(hits.length)return hits.sort().join('|');
    return String(text||'').replace(/[\s，,。！？!?：:；;“”"'（）()、~～]/g,'').slice(0,22);
  }
  function fingerprintsOverlap(a,b){
    if(!a||!b)return false;
    if(a===b)return true;
    const sa=a.split('|').filter(Boolean),sb=new Set(b.split('|').filter(Boolean));
    if(sa.length&&sb.size){
      const inter=sa.filter(x=>sb.has(x));
      if(inter.length>=2)return true;
      if(inter.length===1&&Math.min(sa.length,sb.size)===1)return true;
      if(inter.length>=1&&inter.length/Math.min(sa.length,sb.size)>=0.5)return true;
    }
    return a.length>=8&&b.length>=8&&(a.includes(b)||b.includes(a));
  }
  function extractObsTitle(msgs){
    const combined=msgs.map(m=>m.text).join(' ');
    const known=[
      [/J317.*(?:防震|跌落)/i,'J317 防震包装跌落测试报告'],
      [/J323.*(?:英文.*装箱|装箱.*英文)/i,'补发 J323 英文版装箱清单'],
      [/J325.*(?:电源|温漂|漂移)/i,'J325 样机电源接口温漂排查'],
      [/J311.*(?:抓包|握手).*日志/i,'整理 J311 握手抓包日志'],
      [/华南.*(?:开票|发票|税额)/i,'核对华南批次开票税额差异'],
      [/J323.*签收单.*扫描/i,'J323 首批客户签收单扫描归档'],
      [/(?:新入职|工位).*门禁/i,'新入职研发工位与实验室门禁办理'],
      [/外部依赖.*免责|免责.*案例/i,'汇总季度外部阻塞免责案例清单']
    ];
    for(const [re,label] of known)if(re.test(combined))return label;
    const first=msgs[0]?.text||'';
    let seg=first.split(/[。！？!?\n]/)[0]||first;
    seg=seg.replace(/^(?:对了|顺便问一下|顺便说一下|顺口提一句|刚才|刚和[^，,]{1,12}通完电话|大家|各位|麻烦|请|帮我|请问)[，,：:\s]*/g,'');
    seg=seg.replace(/^(?:客户(?:那边|报关同事|技术负责人)?(?:希望|顺口提了一句|想看一眼|临时要求)?)[，,：:\s]*/g,'');
    const parts=seg.split(/[，,]/).map(s=>s.trim()).filter(Boolean);
    const pick=parts.find(p=>obsActionRe.test(p))||parts[0]||seg;
    const trimmed=pick.replace(/^(?:最好|麻烦|请|需要|希望|想要|下批|本周|明天|周五前|下周前)\s*/,'').replace(/[吗么呢吧？?]+$/,'').trim();
    return clean(trimmed||seg,30)||'频道跟进事项';
  }
  function inferObsPlan(msgs,viewerId,channel,title){
    const combined=msgs.map(m=>m.text).join('\n');
    const mode=inferMode(combined,title);
    const chDefaults={delivery:{nom:'zhou',rev:'tan'},engineering:{nom:'zhou',rev:'tan'},finance:{nom:'huang',rev:'shen'},hradmin:{nom:'yang',rev:'zhang'}}[channel]||{nom:viewerId,rev:viewerId};
    let nominated=null,reviewer=null;
    const others=msgs.filter(m=>m.author!==viewerId&&Object.hasOwn(members,m.author));
    for(const m of others){
      const isExecReply=/我.{0,12}(?:排好|排出来|出(?:测试|定位)|整理|填好|排查|办好|扫描|准备|导出|拉出来|抓一下|补)/.test(m.text);
      const isRevReply=!isExecReply&&/(?:我|这边).{0,10}(?:复核|签发|验收|审批|审核)|(?:复核|签发|验收)(?:即可|窗口|通过)/.test(m.text);
      if(isRevReply&&!reviewer)reviewer=m.author;
      else if(!nominated)nominated=m.author;
    }
    if(!nominated){
      const mentioned=Object.keys(members).find(id=>id!==viewerId&&id!==reviewer&&new RegExp(members[id].name).test(combined));
      const selfCommit=/我(?:明天|周[一二三四五六日天]|今天|来|负责|扫描|整理|补)/.test(msgs[0].text);
      nominated=selfCommit?viewerId:(mentioned||(reviewer&&reviewer!==viewerId?viewerId:chDefaults.nom));
    }
    if(!Object.hasOwn(members,nominated))nominated=viewerId;
    if(!reviewer){
      const revMention=Object.keys(members).find(id=>new RegExp(members[id].name+'(?:复核|验收|交检|审批|审核)|给'+members[id].name+'(?:复核|验收|看)').test(combined));
      reviewer=revMention||(nominated!==viewerId&&mode==='fast'?viewerId:chDefaults.rev);
    }
    if(!Object.hasOwn(members,reviewer))reviewer=viewerId;
    if(reviewer===nominated&&nominated!==viewerId)reviewer=viewerId;
    const coOwners=[...new Set(others.map(m=>m.author).filter(id=>id!==nominated&&id!==reviewer&&id!==viewerId))];
    const names=[...new Set(msgs.map(m=>m.author===viewerId?'你':(members[m.author]?.name||'同事')))];
    const chName=channels.find(x=>x.id===channel)?.name||channel;
    const reason=msgs.length>1
      ? '串联了 '+msgs.length+' 轮自然讨论（'+names.join(' + ')+'），捕捉到隐含的交付目标与时间节点'
      : '捕捉到 # '+chName+' 中提到的待推进交付动作与时间要求';
    const summary='拟由 '+members[nominated].name+' 负责推进，'+members[reviewer].name+' 复核/验收；'+(mode==='milestone'?'涉及跨角色协作或分阶段把关，@Agent 推荐走里程碑契约（建项后先由负责人确认排期）。':'交付目标单一清晰，@Agent 推荐走轻量直达（建项即进入推进）。');
    return {mode,nominated,reviewer,coOwners,reason,summary};
  }
  function isSeedOrSettled(c,m,viewerId){
    if(!m||m.kind||mentionRe.test(m.text))return true;
    if(state.items.some(i=>i.sources.some(s=>s.channel===c&&s.messageId===m.id)))return true;
    if(state.suggestion.channel===c&&state.suggestion.sourceIds.includes(m.id))return true;
    if(state.discovery.leads.some(l=>l.owner===viewerId&&l.channel===c&&l.status!=='new'&&(l.mid===m.id||(l.sourceIds||[]).includes(m.id))))return true;
    return false;
  }
  function setScan(viewerId,c,payload){
    state.discovery.lastScan ||= {};
    state.discovery.lastScan[viewerId] ||= {};
    state.discovery.lastScan[viewerId][c]=payload;
  }
  function observeChannel(c,viewerId){
    if(!Object.hasOwn(members,viewerId)||!channels.some(ch=>ch.id===c))return {status:'skip'};
    if(!state.discovery.enabled[viewerId]?.[c]){
      setScan(viewerId,c,{status:'paused',reason:'本频道静默观察已暂停',time:moment().time});
      return {status:'paused'};
    }
    const list=state.messages[c]||[];
    const tail=[];
    for(let idx=list.length-1;idx>=0&&tail.length<3;idx--){
      const m=list[idx];
      if(isSeedOrSettled(c,m,viewerId))break;
      if(tail.length&&m.date!==tail[0].date)break;
      tail.unshift(m);
    }
    if(!tail.length)return {status:'idle'};
    const latest=tail.at(-1);
    const viewerName=members[viewerId].name;
    const touchesViewer=tail.some(m=>m.author===viewerId||m.text.includes(viewerName));
    if(!touchesViewer)return {status:'idle'};
    // Keep only contiguous messages belonging to the latest conversation topic
    let cluster=[latest];
    const prodCodes=text=>[...new Set((String(text||'').match(/J3\d{2}/gi)||[]).map(x=>x.toUpperCase()))];
    const lastScannedId=state.discovery.lastScan?.[viewerId]?.[c]?.status!=='lead'?state.discovery.lastScan?.[viewerId]?.[c]?.messageId:null;
    const latestCasual=isCasualMsg(latest.text);
    for(let idx=tail.length-2;idx>=0;idx--){
      const prev=tail[idx];
      if(lastScannedId&&prev.id===lastScannedId)break;
      const prevCasual=isCasualMsg(prev.text);
      if(latestCasual){
        if(prevCasual){cluster.unshift(prev);continue;}
        break;
      }
      if(prevCasual)break;
      const curCodes=prodCodes(cluster.map(x=>x.text).join(' '));
      const prevCodes=prodCodes(prev.text);
      if(curCodes.length&&prevCodes.length&&!curCodes.some(code=>prevCodes.includes(code)))break;
      cluster.unshift(prev);
    }
    if(!cluster.some(m=>m.author===viewerId||m.text.includes(viewerName)))return {status:'idle'};
    const combined=cluster.map(m=>m.text).join('\n');
    const hasAction=obsActionRe.test(combined);
    const hasTimeOrAsk=obsTimeOrAskRe.test(combined);
    const negated=obsNegateRe.test(combined);
    const pureCasual=cluster.every(m=>isCasualMsg(m.text))||(latestCasual&&!obsDeliverableRe.test(combined));
    if(pureCasual){
      setScan(viewerId,c,{status:'quiet',messageId:latest.id,count:cluster.length,reason:'已观察最新 '+cluster.length+' 条讨论，判定为普通闲聊，保持安静不打扰',time:latest.time});
      return {status:'quiet',count:cluster.length};
    }
    if(negated){
      setScan(viewerId,c,{status:'quiet',messageId:latest.id,count:cluster.length,reason:'识别到明确暂不跟进的表达，已保持安静',time:latest.time});
      return {status:'quiet',count:cluster.length};
    }
    if(!hasAction||!hasTimeOrAsk){
      setScan(viewerId,c,{status:'quiet',messageId:latest.id,count:cluster.length,reason:'已观察最新讨论，暂未发现明确的待跟进约定，保持安静',time:latest.time});
      return {status:'quiet',count:cluster.length};
    }
    const title=extractObsTitle(cluster);
    const fp=topicFingerprint(title+' '+combined);
    const ignoredList=state.discovery.ignored?.[viewerId]||[];
    const ignoredHit=ignoredList.find(x=>x.channel===c&&fingerprintsOverlap(x.fingerprint,fp));
    if(ignoredHit){
      setScan(viewerId,c,{status:'ignored-skip',messageId:latest.id,topic:ignoredHit.topic,reason:'同类话题「'+ignoredHit.topic+'」你已标记为“只是闲聊”，已保持安静不再重复打扰',time:latest.time});
      return {status:'ignored-skip',topic:ignoredHit.topic};
    }
    const plan=inferObsPlan(cluster,viewerId,c,title);
    const sourceIds=cluster.map(m=>m.id);
    let lead=state.discovery.leads.find(l=>l.owner===viewerId&&l.channel===c&&l.status==='new'&&(sourceIds.some(id=>(l.sourceIds||[l.mid]).includes(id))||fingerprintsOverlap(l.fingerprint,fp)));
    if(lead){
      lead.mid=latest.id;
      lead.sourceIds=[...new Set([...(lead.sourceIds||[]),...sourceIds])];
      lead.title=title;
      lead.fingerprint=fp;
      lead.mode=plan.mode;
      lead.nominated=plan.nominated;
      lead.reviewer=plan.reviewer;
      lead.coOwners=plan.coOwners;
      lead.reason=plan.reason;
      lead.summary=plan.summary;
      lead.time=latest.time;
    } else {
      lead={
        id:uid('lead'),owner:viewerId,channel:c,mid:latest.id,sourceIds,title,fingerprint:fp,
        mode:plan.mode,nominated:plan.nominated,reviewer:plan.reviewer,coOwners:plan.coOwners,
        reason:plan.reason,summary:plan.summary,status:'new',itemId:null,time:latest.time
      };
      state.discovery.leads.unshift(lead);
    }
    setScan(viewerId,c,{status:'lead',messageId:latest.id,leadId:lead.id,reason:lead.reason,time:latest.time});
    return {status:'lead',leadId:lead.id};
  }
  function discover(c,m){
    const res=observeChannel(c,m.author);
    return res.status==='lead'?res.leadId:null;
  }
  function settleLead(c,mid,status,itemId){
    for(const l of state.discovery.leads){
      if(l.channel===c&&(l.mid===mid||(l.sourceIds||[]).includes(mid))&&!l.itemId){
        l.status=status;l.itemId=itemId;
      }
    }
  }
  const activeMilestone = i => i.milestones.find(m => m.status !== 'done');
  const closed = i => ['done','cancelled'].includes(i.stage);
  const canDeliver = (i, actor) => i.owner === actor || (Array.isArray(i.coOwners) && i.coOwners.includes(actor));
  function history(i,text,actor = actionActor(),meta={}) {
    const t=moment(),h=event(actor,t.time,text,t.date);
    if(!practice)Object.assign(h,{id:uid('event')},meta);i.history.push(h);sync(i);return h;
  }
  function notifyExisting(i) { return {ok:true,id:i.id,existing:true}; }
  function dateValid(d) {
    if(typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
    const t = new Date(d + 'T00:00:00Z').valueOf();
    return Number.isFinite(t) && new Date(t).toISOString().slice(0,10) === d;
  }
  function createMain(title,description,options={}){
    if(actionActor() !== 'shen') return fail('这条建项建议仅由沈悦处理。');
    const old = state.suggestion.itemId && itemOf(state.suggestion.itemId);
    if(old) return notifyExisting(old);
    const rev = practice ? 'lin' : 'tan';
    const mode = options.mode === 'fast' ? 'fast' : 'milestone';
    const fast = !practice && mode === 'fast';
    const i = baseItem({
      id:MAIN,
      code:practice?'SJ-013':'SJ-017',
      title:clean(title,90) || state.suggestion.title,
      description:clean(description) || state.suggestion.description,
      mode,
      channel:'delivery',
      sources:[source('delivery','d2'),source('delivery','d3')],
      follower:'shen',
      owner:fast?'zhou':null,
      nominated:'zhou',
      coOwners:practice?[]:['tan'],
      reviewer:rev,
      stage:fast?'active':'draft',
      milestones:fast?[milestone('work',clean(title,90)||state.suggestion.title,FRIDAY,'active','下午')]:[],
      kind:'release'
    });
    history(i,fast
      ? '从频道讨论以轻量直达模式建立事项，由周衡推进，谭靖验收。'
      : '从频道讨论建立里程碑事项。沈悦接受跟进，交付负责人和分批日期仍待研发确认。');
    state.items.unshift(i); Object.assign(state.suggestion,{status:'created',itemId:i.id});
    return save(i.id);
  }
  function proposalFor(i,p) {
    if(i.kind === 'release') {
      const betaDue = p.betaDue || FRIDAY, finalDue = p.finalDue || (practice ? TUESDAY : WEDNESDAY);
      if(!dateValid(betaDue) || !dateValid(finalDue) || betaDue < DAY || finalDue <= betaDue) return fail('请输入有效日期，正式批次日期须晚于首批验证日期。');
      return {betaDue,finalDue,note:clean(p.note),slot:clean(p.slot,15) || '下午',reviewer:i.reviewer};
    }
    const due = p.due || p.betaDue || FRIDAY;
    if(!dateValid(due) || due < DAY) return fail('请输入有效交付日期。');
    return {due,betaDue:due,finalDue:null,note:clean(p.note),name:clean(p.name,90) || i.title,slot:clean(p.slot,15),reviewer:i.reviewer};
  }
  function safeUrl(url) {
    if(!url) return '';
    try { const parsed = new URL(url); return ['https:','http:'].includes(parsed.protocol) ? parsed.href : null; } catch(_) {return null;}
  }
  const api = {
    get:view, subscribe(fn){ if(typeof fn === 'function') listeners.add(fn); return () => listeners.delete(fn); },
    createSandbox(key){if(typeof key!=='string'||!key.trim()||key==='limu.workspace.demo.v2')throw new Error('请为演练指定独立的存储标识。');return createModel('limu.sandbox.'+key.trim(),true);},
    parseMention, inferMode,
    canSeeItemAgent(id,memberId=state.identity){const i=itemOf(id);return !!i&&participantIds(i).includes(memberId);},
    getItemAgent(id){const i=itemOf(id);return i&&api.canSeeItemAgent(id)?clone(state.agents[i.agentId]):null;},
    reset(){ state = agentsFor(Object.assign(seed(),{discovery:discovery()})); return save(); },
    setIdentity(id){ if(!Object.hasOwn(members,id)) return fail('找不到该成员。'); if(practice && id!=='shen')return fail('此练习固定由沈悦操作。'); state.identity=id;return save(); },
    send(channel,text,options={}){ const t = clean(text); if(!channels.some(c=>c.id===channel) || !t) return fail('请选择频道并填写内容。');
      const p=parseMention(t);if(p?.create)return handleCommand(channel,t,p,options||{});
      const m = newMsg(uid('msg'),actionActor(),t); state.messages[channel].push(m);
      const leadId=options?.deferObserve?null:discover(channel,m),r=save(m.id);
      return leadId?Object.assign(r,{leadId}):r; },
    observeChannel(channel){
      if(!channels.some(c=>c.id===channel))return fail('找不到该频道。');
      const out=observeChannel(channel,actionActor());
      save();
      return Object.assign({ok:true},out);
    },
    setDiscovery(channel,enabled){
      if(!channels.some(c=>c.id===channel) || typeof enabled!=='boolean')return fail('请选择频道并指定是否开启发现。');
      const actor=actionActor();
      state.discovery.enabled[actor][channel]=enabled;
      setScan(actor,channel,enabled?{status:'idle',reason:'静默观察已开启，普通闲聊不打扰',time:moment().time}:{status:'paused',reason:'本频道静默观察已暂停',time:moment().time});
      return save();
    },
    ignoreLead(id){
      const actor=actionActor();
      const l=state.discovery.leads.find(l=>l.id===id&&l.owner===actor&&l.status==='new');
      if(!l)return fail('当前没有这条待处理的个人线索。');
      l.status='ignored';
      const fp=l.fingerprint||topicFingerprint(l.title);
      state.discovery.ignored ||= {};
      state.discovery.ignored[actor] ||= [];
      if(fp&&!state.discovery.ignored[actor].some(x=>x.channel===l.channel&&fingerprintsOverlap(x.fingerprint,fp))){
        state.discovery.ignored[actor].unshift({channel:l.channel,fingerprint:fp,topic:l.title,time:moment().time});
      }
      setScan(actor,l.channel,{status:'ignored-skip',topic:l.title,reason:'已记为普通讨论，同类话题「'+l.title+'」不再打扰',time:moment().time});
      return Object.assign(save(id),{topic:l.title});
    },
    createFromLead(leadId,overrides={}){
      const actor=actionActor();
      const l=state.discovery.leads.find(x=>x.id===leadId&&x.owner===actor);
      if(!l)return fail('没有找到这条个人线索。');
      if(l.itemId&&itemOf(l.itemId))return notifyExisting(itemOf(l.itemId));
      const c=l.channel;
      const srcIds=[...new Set((l.sourceIds&&l.sourceIds.length?l.sourceIds:[l.mid]).filter(id=>messageOf(c,id)))];
      if(!srcIds.length)return fail('没有找到线索对应的原话。');
      const msgs=srcIds.map(id=>messageOf(c,id));
      const existing=state.items.find(i=>srcIds.some(id=>i.sources.some(s=>s.channel===c&&s.messageId===id)));
      if(existing){l.status='linked';l.itemId=existing.id;save(existing.id);return notifyExisting(existing);}
      const name=clean(overrides.title,90)||l.title;
      if(!name)return fail('请填写事项名称。');
      const mode=practice?'milestone':(['fast','milestone'].includes(overrides.mode)?overrides.mode:(l.mode||inferMode(msgs.map(m=>m.text).join(' '),name)));
      const fast=!practice&&mode==='fast';
      const nominee=members[overrides.nominated]?overrides.nominated:(members[l.nominated]?l.nominated:msgs[0].author);
      const reviewer=members[overrides.reviewer]?overrides.reviewer:(members[l.reviewer]?l.reviewer:actor);
      const coOwners=(Array.isArray(overrides.coOwners)?overrides.coOwners:(l.coOwners||[])).filter(x=>Object.hasOwn(members,x)&&x!==nominee);
      const quoteBlock=msgs.map(m=>(members[m.author]?.name||'成员')+'：'+m.text).join('\n');
      const desc=clean(overrides.description)||((l.summary?l.summary+'\n':'')+quoteBlock);
      const codeNum=Math.max(17,13+state.sequence);
      const participants=[...new Set([actor,nominee,reviewer,...coOwners,...msgs.map(m=>m.author)].filter(x=>Object.hasOwn(members,x)))];
      const i=baseItem({
        id:uid('item'),code:'SJ-'+String(codeNum).padStart(3,'0'),title:name,mode,
        description:desc,channel:c,sources:srcIds.map(id=>source(c,id)),
        follower:actor,owner:fast?nominee:null,nominated:nominee,coOwners,reviewer,
        stage:fast?'active':'draft',
        milestones:fast?[milestone('work',name,overrides.due||FRIDAY,'active','')]:[],
        participants
      });
      const turnNote=srcIds.length>1?'（串联 '+srcIds.length+' 轮自然讨论原话）':'';
      history(i,fast
        ? '经 @Agent 静默旁听提醒并确认，以轻量直达模式建立事项'+turnNote+'，由'+members[nominee].name+'直接推进，'+members[reviewer].name+'验收。'
        : '经 @Agent 静默旁听提醒并确认，建立里程碑事项'+turnNote+'，待'+members[nominee].name+'确认交付方案。');
      state.items.unshift(i);
      for(const mid of srcIds)settleLead(c,mid,'created',i.id);
      l.status='created';l.itemId=i.id;
      setScan(actor,c,{status:'created',itemId:i.id,topic:i.title,reason:'已采纳建议并建立事项「'+i.title+'」',time:moment().time});
      return Object.assign(save(i.id),{mode:i.mode});
    },
    linkLead(leadId,itemId){
      const actor=actionActor();
      const l=state.discovery.leads.find(x=>x.id===leadId&&x.owner===actor);
      const i=itemOf(itemId);
      if(!l||!i||closed(i))return fail('无法关联这条线索到所选事项。');
      const c=l.channel;
      const srcIds=[...new Set((l.sourceIds&&l.sourceIds.length?l.sourceIds:[l.mid]).filter(id=>messageOf(c,id)))];
      for(const mid of srcIds){
        if(!i.sources.some(s=>s.channel===c&&s.messageId===mid))i.sources.push(source(c,mid));
        settleLead(c,mid,'linked',itemId);
      }
      i.participants=participantIds(i,srcIds.map(id=>messageOf(c,id)?.author));
      l.status='linked';l.itemId=itemId;
      history(i,'将「'+(channels.find(x=>x.id===c)?.name||'频道')+'」的 '+srcIds.length+' 条相关讨论原话关联至本事项。');
      setScan(actor,c,{status:'linked',itemId,topic:i.title,reason:'已将原话关联至「'+i.title+'」',time:moment().time});
      return save(itemId);
    },
    importSource(channel,data={}){
      const platform=clean(data.platform,20),author=clean(data.author,60),text=clean(data.text);
      if(!channels.some(c=>c.id===channel) || !['飞书','企业微信'].includes(platform) || !author || !text) return fail('请选择来源平台，并填写原发言人和原话。');
      const m=newMsg(uid('external'),actionActor(),text);
      m.external={platform,author,importedBy:actionActor()};
      state.messages[channel].push(m);return save(m.id);
    },
    reply(channel,id,text){ const m = messageOf(channel,id), t = clean(text); if(!m || !t) return fail('请填写回复。');
      const r = newMsg(uid('reply'),actionActor(),t); m.replies.push(r); return save(r.id); },
    createItem:createMain,
    createFromMessage(channel,id,title,description,options = {}){
      const m = messageOf(channel,id); if(!m) return fail('没有找到来源消息。');
      const existing = state.items.find(i => i.sources.some(s=>s.channel===channel && s.messageId===id));
      if(existing) return notifyExisting(existing);
      if(channel === 'delivery' && ['d2','d3'].includes(id)) return createMain(title,description,options);
      const name = clean(title,90); if(!name) return fail('请填写事项名称。');
      const srcIds = Array.isArray(options.sourceIds) && options.sourceIds.length ? [...new Set(options.sourceIds.filter(x=>messageOf(channel,x)))] : [id];
      const nominee = members[options.nominated] ? options.nominated : m.author;
      const reviewer = members[options.reviewer] ? options.reviewer : actionActor();
      const mode = practice ? 'milestone' : (['fast','milestone'].includes(options.mode) ? options.mode : inferMode(m.text, name));
      const fast = !practice && mode === 'fast';
      const coOwners = Array.isArray(options.coOwners) ? options.coOwners.filter(x=>Object.hasOwn(members,x)&&x!==nominee) : [];
      const codeNum = Math.max(17, 13 + state.sequence);
      const i = baseItem({
        id:uid('item'),code:'SJ-'+String(codeNum).padStart(3,'0'),title:name,mode,
        description:clean(description) || m.text,channel,sources:srcIds.map(x=>source(channel,x)),
        follower:actionActor(),owner:fast?nominee:null,nominated:nominee,coOwners,reviewer,
        stage:fast?'active':'draft',
        milestones:fast?[milestone('work',name,options.due||FRIDAY,'active','')]:[]
      });
      history(i,fast
        ? '从讨论以轻量直达模式建立事项，由'+members[nominee].name+'直接推进，'+members[reviewer].name+'验收。'
        : '从讨论建立里程碑事项，负责人提名与交期仍待确认。');
      state.items.unshift(i);for(const x of srcIds)settleLead(channel,x,'created',i.id); return Object.assign(save(i.id),{mode:i.mode});
    },
    upgradeToMilestone(id,note=''){
      const i=itemOf(id);if(!i||closed(i)||i.mode==='milestone')return fail('此事项已是里程碑模式或已结束。');
      if(!participantIds(i).includes(actionActor()))return fail('仅事项参与人可升级协同模式。');
      i.mode='milestone';
      if(!i.milestones.length)i.milestones=[milestone('m1',i.title,FRIDAY,'active','')];
      history(i,'将事项从轻量直达升级为里程碑契约模式。'+(clean(note)?' 说明：'+clean(note):' 后续可按分阶段把关跟踪交付与验收。'));
      return save(id);
    },
    reassign(id,targetMemberId,roleScope='owner',reason=''){
      const i=itemOf(id),who=targetMemberId,note=clean(reason);
      if(!i||closed(i))return fail('事项已结束，无法转派。');
      if(!Object.hasOwn(members,who))return fail('请选择有效的目标成员。');
      if(!participantIds(i).includes(actionActor()))return fail('仅事项参与人可以发起转派。');
      if(!note)return fail('请填写公开的转派原因，便于团队回溯。');
      const targetName=members[who].name;
      if(roleScope==='owner'){
        if(i.stage==='draft'||i.stage==='proposed'){
          i.nominated=who;i.declined=false;i.decision='';i.proposal=null;i.stage='draft';
          history(i,'将受邀交付负责人转派给'+targetName+'。原因：'+note);
        } else {
          i.owner=who;i.nominated=who;
          i.coOwners=(i.coOwners||[]).filter(x=>x!==who);
          if(i.blocker&&i.blocker.phase==='verify'&&i.blocker.verifier!==who){
            i.blocker.verifier=who;i.blocker.nextActor=who;
            const prevQ=i.comments.find(c=>c.kind==='agent-request'&&c.requestId===i.blocker.requestId);
            if(prevQ&&prevQ.status==='open')prevQ.status='withdrawn';
            if(!practice)makeBlockRequest(i,'事项负责人已转派给你。请继续核验阻塞「'+String(i.blocker.note||'').slice(0,800)+'」。');
          }
          history(i,'将交付负责人转派给'+targetName+'。原因：'+note);
        }
      } else if(roleScope==='reviewer'){
        i.reviewer=who;
        history(i,'将验收人转派给'+targetName+'。原因：'+note);
      } else if(roleScope==='coordinator'||roleScope==='verifier'){
        if(!i.blocker)return fail('当前事项没有活跃阻塞。');
        const b=i.blocker;
        i.participants=participantIds(i,[who]);
        if(roleScope==='coordinator'){
          b.coordinator=who;
          if(b.phase==='coordinate'){
            b.nextActor=who;
            const prevQ=i.comments.find(c=>c.kind==='agent-request'&&c.requestId===b.requestId);
            if(prevQ&&prevQ.status==='open')prevQ.status='withdrawn';
            if(!practice)makeBlockRequest(i,'阻塞协调人已转派给你。当前阻塞为「'+String(b.note||'').slice(0,850)+'」。请核实最新进展。');
          }
          history(i,'将阻塞协调人转派给'+targetName+'。原因：'+note);
        } else {
          b.verifier=who;
          if(b.phase==='verify'){
            b.nextActor=who;
            const prevQ=i.comments.find(c=>c.kind==='agent-request'&&c.requestId===b.requestId);
            if(prevQ&&prevQ.status==='open')prevQ.status='withdrawn';
            if(!practice)makeBlockRequest(i,'阻塞核验人已转派给你。请实测核验能否恢复推进。');
          }
          history(i,'将阻塞核验人转派给'+targetName+'。原因：'+note);
        }
      } else return fail('不支持的转派角色。');
      i.participants=participantIds(i,[who]);
      return save(id);
    },
    setCoOwners(id,coOwnerIds=[]){
      const i=itemOf(id);if(!i||closed(i))return fail('事项已结束，无法调整协办人。');
      if(!participantIds(i).includes(actionActor()))return fail('仅事项参与人可调整协办人。');
      const next=[...new Set((coOwnerIds||[]).filter(x=>Object.hasOwn(members,x)&&x!==i.owner))];
      i.coOwners=next;
      i.participants=participantIds(i,next);
      history(i,next.length?'更新协办人为：'+next.map(x=>members[x].name).join('、')+'（主责仍归属'+(i.owner?members[i.owner].name:'交付负责人')+'）。':'已清空协办人名单。');
      return save(id);
    },
    linkItem(id){ if(actionActor() !== 'shen') return fail('这条建议仅由沈悦处理。');
      const i = itemOf(id); if(!i || closed(i)) return fail('请选择一个仍在跟进的事项。');
      if(['created','linked'].includes(state.suggestion.status)) return fail('这条讨论已有对应事项。');
      for(const mid of state.suggestion.sourceIds) if(!i.sources.some(s=>s.messageId===mid && s.channel==='delivery')) i.sources.push(source('delivery',mid));
      Object.assign(state.suggestion,{status:'linked',itemId:id}); history(i,'关联「'+(channels.find(c=>c.id==='delivery')?.name||'交付频道')+'」的讨论原话，原有交付约定保持不变。'); return save(id);
    },
    attachSource(id,channel,mid){ const i = itemOf(id); if(!i || closed(i) || !messageOf(channel,mid)) return fail('无法关联此来源。');
      if(channel==='delivery' && ['d2','d3'].includes(mid) && actionActor()==='shen' && ['new','ignored'].includes(state.suggestion.status)) return api.linkItem(id);
      if(!i.sources.some(s=>s.channel===channel && s.messageId===mid)) { i.sources.push(source(channel,mid));history(i,'关联了一条频道原话。'); }
      settleLead(channel,mid,'linked',id);
      return save(id);
    },
    ignoreSuggestion(){ if(actionActor() !== 'shen' || state.suggestion.status !== 'new') return fail('当前没有可忽略的建项建议。');
      state.suggestion.status='ignored'; return save(); },
    restoreSuggestion(){ if(actionActor() !== 'shen' || state.suggestion.status !== 'ignored') return fail('没有可恢复的建议。');state.suggestion.status='new';return save(); },
    propose(id,options = {}){ const i = itemOf(id);
      if(!i || !['draft','proposed'].includes(i.stage) || i.nominated!==actionActor()) return fail('请由受邀负责人提出交付方案。');
      const p = proposalFor(i,options || {}); if(p.ok === false) return p;
      Object.assign(i,{proposal:p,stage:'proposed',declined:false});
      const m1Name = practice ? '测试版' : 'M1 工程验证批次', m2Name = practice ? '正式版' : 'M2 温筛与 J 检正式批次';
      history(i,(i.kind==='release' ? '提出分批交付方案：'+p.betaDue+' '+m1Name+'，'+p.finalDue+' '+m2Name+'。' : '提出交付方案：'+p.due+' 交付'+p.name+'。')+(p.note || '等待跟进人确认。')); return save(id);
    },
    accept(id){ const i = itemOf(id); if(!i || i.stage!=='proposed' || i.follower!==actionActor() || !i.proposal) return fail('请由跟进人确认已提出的方案。');
      const p=i.proposal; i.owner=i.nominated;
      const m1Name = practice ? '测试版' : 'M1 工程验证批次', m2Name = practice ? '正式版' : 'M2 温筛与 J 检正式批次';
      i.milestones=i.kind==='release' ? [milestone('beta',m1Name,p.betaDue,'active',p.slot),milestone('final',m2Name,p.finalDue,'pending')] : [milestone('work',p.name,p.due,'active',p.slot)];
      i.stage='active'; history(i,'接受'+members[i.owner].name+'提出的交付方案，记录双方确认的负责人、范围与日期。');return save(id);
    },
    negotiate(id,note){ const i=itemOf(id), t=clean(note);
      if(!i || i.follower!==actionActor() || i.stage!=='proposed' || !t) return fail('请由跟进人填写希望调整的内容。');
      i.stage='draft';i.decision=t;i.proposal=null; history(i,'请重新协商：'+t);return save(id);
    },
    decline(id,note){ const i=itemOf(id), t=clean(note);
      if(!i || i.nominated!==actionActor() || !['draft','proposed'].includes(i.stage) || !t) return fail('请由受邀负责人说明原因。');
      i.stage='draft';i.proposal=null;i.declined=true;i.decision=t;history(i,'暂不接受这项安排：'+t+'。跟进人可补充讨论、转派给其他成员或取消事项。');return save(id);
    },
    deliver(id,data = {}){ const i=itemOf(id);if(!i || i.stage!=='active' || !canDeliver(i, actionActor())) return fail('请由交付负责人或协办人提交交付物。');
      if(i.blocker)return fail('当前仍有已记录的阻塞，请先确认问题已解除，再提交交付物。');
      if(i.scopeOpen) return fail('请先核实待澄清口径，再提交交付物。');
      const m=activeMilestone(i), name=clean(data.name,150), note=clean(data.note), url=safeUrl(clean(data.url,1500));if(!m || !name || url===null) return fail('请填写交付物名称；链接应以 http 或 https 开头。');
      m.deliverable={name,note,url,by:actionActor(),...moment()}; m.status='review';i.stage='review';
      const coTag = actionActor() !== i.owner ? '（协办人提交）' : '';
      history(i,'已提交「'+name+'」'+coTag+'，请'+members[i.reviewer].name+'验收'+m.name+'。发送记录已保留。');return save(id);
    },
    review(id,approved,note=''){ const i=itemOf(id),t=clean(note); if(!i || i.stage!=='review' || i.reviewer!==actionActor() || typeof approved !== 'boolean') return fail('请由约定的验收人确认结果。');
      if(!practice&&approved&&i.blocker)return fail('事项仍有未核验解除的阻塞，请先完成核验。');
      const m=activeMilestone(i); if(!m || !m.deliverable) return fail('尚无可验收的交付物。');if(!approved && !t) return fail('请注明需修改的内容。');
      if(!approved){ m.status='active';i.stage='active';history(i,'退回'+m.name+'，请修改：'+t,actionActor(),{kind:'milestone-returned'});return save(id); }
      m.status='done';const next=activeMilestone(i); if(next) next.status='active';i.stage=next?'active':'done';
      history(i,'通过'+m.name+'验收。'+(next ? '本次催办停止，继续跟进'+next.name+'。':'事项已完成，停止日常催办。')+(t ? ' 验收意见：'+t:''),actionActor(),{kind:'milestone-approved'});return save(id);
    },
    cancel(id,note){ const i=itemOf(id),t=clean(note);if(!i || closed(i) || i.follower!==actionActor() || !t) return fail('请由跟进人说明取消原因。');i.stage='cancelled';history(i,'结束并取消事项：'+t+'。停止日常催办。');return save(id); },
    rescheduleReview(id,slot,reason){
      const i=itemOf(id), note=clean(reason), m=i&&activeMilestone(i);
      if(!i || !['active','review'].includes(i.stage) || !m || !['active','review'].includes(m.status) || !m.due || !m.slot) return fail('当前没有可调整的验收时段。');
      if(i.reviewer!==actionActor()) return fail('只有此事项的验收人可以调整自己的验收时段。');
      if(!['上午','下午'].includes(slot) || slot===m.slot || !note) return fail('请选择不同的时段，并填写公开的调整原因。');
      const prev=m.slot;m.slot=slot;history(i,'将「'+m.name+'」在'+m.due+'的验收由'+prev+'调整为'+slot+'。原因：'+note+'。交付日期和负责人保持不变。');return save(id);
    },
    resolveScope(id,note){ const i=itemOf(id), t=clean(note);if(!i || closed(i) || !canDeliver(i,actionActor()) || !i.scopeOpen || !t) return fail('请由负责人填写核实结论。');i.scopeOpen=false;i.scopeNote=t;history(i,'已核实口径并补充依据：'+t);return save(id); },
    commentItem(id,text){ const i=itemOf(id),t=clean(text);if(!i || !t) return fail('请输入讨论内容。');
      const c=newMsg(uid('comment'),actionActor(),t);i.comments.push(c);return save(c.id); },
    reportBlocker(id,note,nextActor,dependencyId){
      const i=itemOf(id),text=clean(note);if(!i || closed(i) || !api.canSeeItemAgent(id,actionActor()) || !text)return fail('请由参与人说明仍在阻碍推进的问题。');
      const who=Object.hasOwn(members,nextActor)?nextActor:i.follower;
      if(!practice){
        const upstream=dependencyId===undefined?i.blocker?.dependencyId||'':dependencyId;
        if(upstream&&(!itemOf(upstream)||upstream===id||closed(itemOf(upstream))))return fail('请选择其他仍在跟进的依赖事项。');
        return recordWorkspaceBlocker(i,text,who,upstream);
      }
      const t=moment();i.participants=participantIds(i,[who]);
      i.blocker={note:text,by:i.blocker?.by||actionActor(),date:i.blocker?.date||t.date,time:i.blocker?.time||t.time,lastDate:t.date,lastTime:t.time,nextActor:who};
      history(i,'记录阻塞：'+text+'。下一步请'+members[who].name+'协调。');return save(id);
    },
    clearBlocker(id,note,opts={}){
      if(!practice)return api.verifyBlocker(id,true,note,opts);
      const i=itemOf(id),text=clean(note);if(!i || !i.blocker || closed(i) || !api.canSeeItemAgent(id,actionActor()) || !text)return fail('请由参与人填写解除阻塞的依据。');
      i.blocker=null;history(i,'解除阻塞：'+text);return save(id);
    },
    insights(){
      const questions = state.items.filter(i=>i.scopeOpen && !closed(i)).map(i=>({
        id:'scope-'+i.id,itemId:i.id,
        title:i.scopePrompt?.title || (practice?'两份验收资料的范围需要核实':i.title+'口径待核实'),
        text:i.scopePrompt?.text || (practice?'设计说原型和标注已完成，研发仍在整理验收资料。请资料负责人确认两者所指的范围。':'请负责人核实差异并补充客观依据。')
      }));
      const grouped = {};
      state.items.filter(i=>!closed(i) && i.owner && i.reviewer).forEach(i=>i.milestones.filter(m=>m.status!=='done' && m.due && m.slot).forEach(m=>{
        const key=[i.reviewer,m.due,m.slot].join('|'); (grouped[key] ||= []).push({i,m});
      }));
      const risks = Object.entries(grouped).filter(([,rows])=>new Set(rows.map(r=>r.i.id)).size>1).map(([key,rows])=>{
        const {i,m}=rows[0],who=members[i.reviewer].name;
        return {id:'risk-'+key,itemIds:[...new Set(rows.map(r=>r.i.id))],reviewer:i.reviewer,date:m.due,slot:m.slot,title:who+'的交检验收安排重叠',text:m.due+' '+m.slot+'，'+who+'同时需要评审/验收'+rows.map(r=>'「'+r.m.name+'」').join('和')+'。请提前确认先后顺序或调整时段。'};
      });
      const facts = state.items.filter(i=>i.history.length && !i.scopeOpen).map(i=>{
        const e=i.history.at(-1);
        const text=practice && i.id==='packaging' && i.stage==='done'
          ? '12 月 2 日打包受阻，12 月 3 日已修复。林可验证了安装和启动，事项已通过验收。'
          : (!practice && i.id==='j323-qa' && i.stage==='done'
            ? 'J323 FH 批次 12 月 2 日提交出厂自检，12 月 3 日质量部谭靖完成例行交检并签发合格放行单。'
            : e.text);
        return {id:'fact-'+i.id,itemId:i.id,title:i.title,text,time:e.time,date:e.date};
      }).sort((a,b)=>(b.date+' '+b.time).localeCompare(a.date+' '+a.time));
      const counts={open:state.items.filter(i=>!closed(i)).length,closed:state.items.filter(closed).length,pending:questions.length+risks.length};
      const blockers=state.items.filter(i=>!closed(i)&&i.blocker).map(i=>({id:'blocker-'+i.id,itemId:i.id,title:i.title,text:i.blocker.note,date:i.blocker.date,time:i.blocker.time,lastDate:i.blocker.lastDate,nextActor:i.blocker.nextActor,...(!practice?{phase:i.blocker.phase,coordinator:i.blocker.coordinator,verifier:i.blocker.verifier,...(participantIds(i).includes(state.identity)?{fact:clone(i.blocker.fact),returnReason:i.blocker.returnReason}:{}),requestId:i.blocker.requestId}:{})}));
      return {facts,questions,risks,blockers,counts};
    }
  };
  function askThread(itemId,requestId,to,question,requestedBy=null,defer=false){
    const item=itemOf(itemId),text=clean(question,1201);
    if(!item || !text || text.length>1200 || typeof requestId!=='string' || !requestId.trim() || requestId.length>150 || !participantIds(item).includes(to))return fail('请求需要有效的事项、原问题和受邀成员。');
    const old=state.items.flatMap(x=>x.comments||[]).find(x=>x.kind==='agent-request'&&x.requestId===requestId);
    if(old)return old.author===item.agentId && old.to===to?{ok:true,id:old.id,requestId,existing:true}:fail('请求标识已用于其他事项。');
    if(closed(item))return fail('事项已结束。');
    const entry=Object.assign(newMsg(uid('thread'),item.agentId,text),{kind:'agent-request',requestId,to,status:'open',itemId,agentLabel:state.agents[item.agentId].label,requestedBy});
    item.comments.push(entry);if(!defer)save();return {ok:true,id:entry.id,requestId};
  }
  function replyThread(itemId,requestId,textValue,via='member',defer=false){
    const i=itemOf(itemId),q=i?.comments.find(x=>x.kind==='agent-request'&&x.requestId===requestId), author=actionActor();
    if(!i || !q || !participantIds(i).includes(author) || author!==q.to || !['member','personal-agent'].includes(via))return fail('请由受邀成员在原请求中确认回复。');
    if(q.status!=='open')return {ok:true,id:q.replies[0]?.id,threadId:q.id,requestId,skipped:true};
    const text=clean(textValue,1201);if(!text || text.length>1200 || closed(i))return fail('请填写 1 至 1200 字的公开回复，并确认事项尚未结束。');
    const r=Object.assign(newMsg(uid('answer'),author,text),{threadId:q.id,requestId,via});
    q.replies.push(r);q.status='answered';if(!defer)save();return {ok:true,id:r.id,threadId:q.id,requestId,skipped:false};
  }
  if(practice){
    api.asItemAgent=function(id){if(!itemOf(id))throw new Error('未找到练习事项。');return Object.freeze({ask:(key,to,text)=>askThread(id,key,to,text)});};
    api.replyToRequest=(id,key,text,via)=>replyThread(id,key,text,via);
    const methods=new Set(['send','importSource','reply','replyToRequest','commentItem','propose','accept','negotiate','decline','deliver','review','reportBlocker','clearBlocker','attachSource','resolveScope','rescheduleReview']);
    api.asParticipant=function(actorId){
      if(!Object.hasOwn(members,actorId))throw new TypeError('找不到这个演练角色。');
      function invoke(method,args,eventId=null){
        if(!methods.has(method) || actionScope)return fail('无法以该练习角色执行这项操作。');
        if(eventId!==null && (typeof eventId!=='string' || !eventId.trim() || eventId.length>180))return fail('请提供有效的演练事件标识。');
        const previous=eventId!==null && state.practiceEvents?.find(v=>v.eventId===eventId);
        if(previous){
          if(previous.actorId!==actorId || previous.method!==method)return fail('该事件已由不同角色或操作使用。');
          return Object.assign(clone(previous.result),{replayed:true});
        }
        const scope={actorId,dirty:false};
        let result;
        actionScope=scope;
        try {
          result=api[method](...args);
          if(actorId!==state.identity && result?.leadId){result={...result};delete result.leadId;}
        } finally {
          actionScope=null;
        }
        if(result?.ok){
          if(eventId!==null){(state.practiceEvents ||= []).push({eventId,actorId,method,result:clone(result)});scope.dirty=true;}
          if(scope.dirty)save();
        }
        return result;
      }
      const agent=Object.fromEntries([...methods].map(method=>[method,(...args)=>invoke(method,args)]));
      agent.once=(eventId,method,...args)=>typeof eventId==='string'?invoke(method,args,eventId):fail('请提供有效的演练事件标识。');
      return Object.freeze(agent);
    };
  }
  const j311Request='ws-request-j311-firmware', j311Block='j311-proto.firmware.v2';
  const perfRequest='ws-request-sep-perf';
  function makeBlockRequest(i,question,requestedBy=actionActor()){
    const b=i.blocker,to=b.nextActor,key=uid('ws-block-request');
    const out=askThread(i.id,key,to,question,requestedBy,true);
    if(!out.ok)throw Error(out.error);
    const q=i.comments.find(c=>c.id===out.id);
    Object.assign(q,{blockerId:b.id,blockerAction:b.phase,coordinator:b.coordinator,verifier:b.verifier||null});
    b.requestId=key;return q;
  }
  function recordWorkspaceBlocker(i,text,who,dependencyId){
    if(!participantIds(i).includes(who))return fail('请从当前事项参与人中选择协调人。');
    const old=i.blocker;
    if(old?.phase==='verify')return fail('当前正在核验，请由指定核验人记录结论。');
    const prev=i.comments.find(c=>c.kind==='agent-request'&&c.requestId===old?.requestId);
    if(prev&&prev.status!=='withdrawn'&&prev.to===who&&old.note===text&&(old.dependencyId||'')===dependencyId)return {ok:true,id:i.id,requestId:prev.requestId,threadId:prev.id,reusedRequest:true,skipped:true};
    const t=localMoment(),b=i.blocker={...old,dependencyId,id:old?.id||uid('blocker'),phase:'coordinate',coordinator:who,verifier:old?.verifier||i.owner||null,nextActor:who,note:text,by:old?.by||actionActor(),date:old?.date||t.date,time:old?.time||t.time,lastDate:t.date,lastTime:t.time,fact:old?.fact||null,returnReason:old?.returnReason||''};
    const reuse=prev?.status==='open'&&prev.to===who;
    const q=reuse?prev:makeBlockRequest(i,'这项工作需要你协调。当前阻塞为「'+text.slice(0,1050)+'」。请提供已核实的最新情况。');
    if(reuse)b.requestId=q.requestId;else if(prev?.status==='open')prev.status='withdrawn';
    history(i,'记录阻塞：'+text+'。下一步请'+members[who].name+'协调。',actionActor(),{kind:'blocker-reported',blockerId:b.id});
    save(i.id);return {ok:true,id:i.id,requestId:q.requestId,threadId:q.id,reusedRequest:!!reuse};
  }
  function publicBlockStep(kind,by,next){
    const actor=members[by]?.name||'事项参与人',recipient=members[next]?.name||'指定参与人';
    if(kind==='blocker-handoff')return actor+'已将阻塞转交'+recipient+'核验。阻塞仍保留。';
    if(kind==='blocker-returned')return actor+'核验未通过，已退回'+recipient+'补充。阻塞仍保留。';
    if(kind==='blocker-cleared')return actor+'核验通过，确认可恢复推进。';
    return null;
  }
  function workspaceSeed(s){
    s.workspaceReplyNotes ||= {};
    for(const i of s.items){
      for(const h of i.history||[]){const summary=publicBlockStep(h.kind,h.actor,h.nextActor);if(summary)h.text=summary;}
      const b=i.blocker;
      if(b){
        b.id ||= i.id==='j311-proto'?j311Block:'legacy-block-'+i.id+'-'+b.date+'-'+b.time;
        b.phase ||= 'coordinate';b.coordinator ||= b.nextActor||i.follower;
        if(!b.verifier&&i.owner)b.verifier=i.owner;
        b.verifier ||= null;b.fact ||= null;b.returnReason ||= '';
        b.nextActor=b.phase==='verify'?b.verifier:b.coordinator;
        if(i.id==='j311-proto'&&b.id===j311Block){
          let sample=i.comments.find(q=>q.requestId===j311Request);
          if(!sample&&b.phase==='coordinate'&&b.nextActor==='shen'&&(!b.requestId||b.requestId===j311Request)&&!closed(i)){
            sample=Object.assign(msg('ws-thread-j311-firmware',i.agentId,'10:09','客户侧 V2.3 兼容固件是否已上传？请确认最新联调条件，方便周衡重新实测。'),{kind:'agent-request',requestId:j311Request,to:'shen',status:'open',itemId:i.id,agentLabel:s.agents[i.agentId].label,requestedBy:null,blockerId:b.id,blockerAction:'coordinate',coordinator:'shen',verifier:'zhou'});
            i.comments.push(sample);
            b.requestId=j311Request;
          }
          if(sample&&!sample.blockerId)sample.blockerId=b.id;
        }
        let q=i.comments.find(c=>c.kind==='agent-request'&&c.requestId===b.requestId&&c.blockerId===b.id);
        if(!q){q=i.comments.slice().reverse().find(c=>c.kind==='agent-request'&&c.blockerId===b.id&&c.to===b.nextActor&&c.status!=='withdrawn');if(q)b.requestId=q.requestId;}
        if(q){q.blockerAction ||= b.phase;q.coordinator ||= b.coordinator;q.verifier ||= b.verifier;}
        if(!q&&!closed(i)&&participantIds(i).includes(b.nextActor))makeBlockRequest(i,'请确认此事项的最新情况。已记录的阻塞为「'+String(b.note||'').slice(0,1050)+'」。',null);
      }
      if(i.id==='sep-perf'&&!closed(i)&&!i.comments.some(q=>q.requestId===perfRequest)){
        i.comments.push(Object.assign(msg('ws-thread-sep-perf',i.agentId,'09:20','请补充 9 月研发关键交付与交检通过的客观事项记录，便于人力行政部完成绩效评审。'),{kind:'agent-request',requestId:perfRequest,to:'zhou',status:'open',itemId:i.id,agentLabel:s.agents[i.agentId].label,requestedBy:'zhang'}));
      }
      for(const q of i.comments.filter(c=>c.kind==='agent-request'&&c.status==='open')){
        if(closed(i)||(q.blockerId&&(b?.id!==q.blockerId||b?.requestId!==q.requestId||b.nextActor!==q.to)))q.status='withdrawn';
      }
    }
  }
  if(!practice){
    workspaceSeed(state);
    const noteFor=(rid)=>state.workspaceReplyNotes?.[state.identity]?.[rid]||{};
    const setNote=(rid,patch)=>{const notes=(state.workspaceReplyNotes ||= {}),mine=(notes[state.identity] ||= {});mine[rid]=Object.assign({},mine[rid]||{},patch);};
    const allowedItem=i=>participantIds(i).includes(actionActor());
    const destOf=rid=>{for(const i of state.items.filter(allowedItem)){const q=i.comments.find(q=>q.kind==='agent-request'&&q.requestId===rid&&q.to===actionActor());if(q)return [i,q];}return []};
    const validText=t=>typeof t==='string'&&!!t.trim()&&t.trim().length<=1200;
    const norm=t=>typeof t==='string'?t.replace(/[\s，。！？、,.!?；;]/g,''):'';
    function checkStep(id,phase,text,opts={}){
      const i=itemOf(id),b=i?.blocker,actor=actionActor();
      if(!i||!b||closed(i)||!allowedItem(i))return fail('这个阻塞已结束，或当前身份不能处理。');
      if((opts.blockerId!=null&&opts.blockerId!==b.id)||(opts.requestId!=null&&opts.requestId!==b.requestId))return fail('这条请求已过期，请查看最新请求。');
      if(b.phase!==phase||b.nextActor!==actor)return fail(phase==='coordinate'?'请由当前协调人转交核验。':'请等待转交，并由指定核验人确认结果。');
      const q=i.comments.find(c=>c.kind==='agent-request'&&c.requestId===b.requestId&&c.blockerId===b.id&&c.to===actor&&c.status!=='withdrawn');
      if(!q)return fail('原请求已过期，请返回事项查看最新安排。');
      if(!validText(text))return fail(phase==='coordinate'?'请填写 1 至 1200 字已经核实的新事实。':'请填写实际核验的条件、结果或缺少的材料（1 至 1200 字）。');
      let verifier=b.verifier||i.owner||opts.verifier||null;
      if(phase==='coordinate'){
        if(!participantIds(i).includes(verifier)||(opts.verifier&&opts.verifier!==verifier))return fail('请选择当前事项参与人作为核验人；如需更换核验人请先使用「转派」。');
        const old=[b.note,b.returnReason,b.fact?.text];
        if(old.filter(Boolean).some(v=>norm(v)===norm(text)))return fail('这段内容是已有记录。请填写本次新核实的交接事实，再转交核验。');
      }
      return {ok:true,i,b,q,verifier,t:text.trim()};
    }
    function publishStep(i,q,text,via,kind){
      const actor=actionActor();
      const r=Object.assign(newMsg(uid('answer'),actor,text),{threadId:q.id,requestId:q.requestId,via,kind,blockerId:q.blockerId});
      q.replies.push(r);q.status='answered';if(actor===state.identity)setNote(q.requestId,{selected:false});return r;
    }
    function moveBlock(id,text,opts={},via='member',defer=false){
      const v=checkStep(id,'coordinate',text,opts);if(!v.ok)return v;
      const {i,b,q,verifier,t}=v,actor=actionActor();
      const r=publishStep(i,q,t,via,'blocker-handoff');b.fact={by:actor,text:t,date:r.date,time:r.time};b.verifier=verifier;b.phase='verify';b.nextActor=verifier;
      Object.assign(b,{lastDate:r.date,lastTime:r.time,returnReason:''});
      const next=makeBlockRequest(i,members[b.coordinator].name+'已报告「'+t.slice(0,980)+'」。请实际核验能否恢复，并说明通过的依据或仍缺少的条件。');
      history(i,publicBlockStep('blocker-handoff',actor,verifier),actor,{kind:'blocker-handoff',blockerId:b.id,nextActor:verifier,requestId:q.requestId,nextRequestId:next.requestId});
      if(!defer)save(i.id);return {ok:true,id:r.id,itemId:i.id,requestId:q.requestId,threadId:q.id,nextRequestId:next.requestId,skipped:false};
    }
    api.handoffBlocker=(id,text,opts={})=>moveBlock(id,text,opts);
    api.verifyBlocker=function(id,passed,evidence,opts={}){
      if(typeof passed!=='boolean')return fail('请明确选择核验通过或仍缺条件。');
      const v=checkStep(id,'verify',evidence,opts);if(!v.ok)return v;
      const {i,b,q,t}=v,actor=actionActor(),kind=passed?'blocker-cleared':'blocker-returned';
      const r=publishStep(i,q,t,'member',kind);let next=null;
      if(passed)i.blocker=null;
      else{
        Object.assign(b,{phase:'coordinate',nextActor:b.coordinator,lastDate:r.date,lastTime:r.time,returnReason:t});
        next=makeBlockRequest(i,members[actor].name+'核验后发现仍缺条件：「'+t.slice(0,990)+'」。请补充所需材料，有新事实后再转交核验。');
      }
      history(i,publicBlockStep(kind,actor,passed?null:b.coordinator),actor,{kind,blockerId:b.id,requestId:q.requestId,nextRequestId:next?.requestId||null,nextActor:next?.to||null});
      save(id);return {ok:true,id:r.id,itemId:id,requestId:q.requestId,threadId:q.id,nextRequestId:next?.requestId||null,skipped:false};
    };
    api.asWorkspaceNpc=function(actorId){
      if(!Object.hasOwn(members,actorId))return null;
      const allowed=new Set(['propose','accept','deliver','review','verifyBlocker','commentItem','send','reply']);
      return Object.freeze(Object.fromEntries([...allowed].map(fn=>[fn,(...args)=>{
        if(actionScope)return fail('当前有进行中的角色动作。');
        const scope={actorId,dirty:false};actionScope=scope;let res;
        try{res=api[fn](...args);}finally{actionScope=null;}
        if(res?.ok&&scope.dirty)save();
        return res;
      }])));
    };
    function workspaceInbox(){
      const s=view(),requests=[],drafts=[];
      for(const i of state.items.filter(x=>participantIds(x).includes(state.identity)))for(const q of i.comments.filter(q=>q.kind==='agent-request'&&q.to===state.identity && q.status!=='withdrawn')){
        const reply=q.replies[0],direct=reply?.via==='member',status=q.status==='open'?'ready':direct?'obsolete':'sent',note=noteFor(q.requestId);
        const request={id:q.requestId,requestId:q.requestId,threadId:q.id,itemId:i.id,itemTitle:i.title,agentId:q.author,issuer:q.author,agentLabel:q.agentLabel,owner:i.owner,to:q.to,recipient:members[q.to].name,question:q.text,text:q.text,title:i.title,status:q.status,answerRoute:reply?(direct?'direct':'draft'):null,publicReplies:clone(q.replies),time:q.time,date:q.date};
        let privateSource=null,originalText='';
        if(q.requestId===j311Request&&state.identity==='shen'){
          privateSource={
            id:'private-j311-wecom',
            author:'客户技术负责人 · 陈工',
            platform:'企业微信 · 已授权单聊（仅你可见）',
            date:s.date,time:'10:08',visibility:'private',
            text:'V2.3 兼容固件包已上传到客户共享目录，联调白名单也已放通，请周衡重新拉取固件实测。另外提醒下，我们下季度 J325 采购预算准备压降 20%，这个还在内部讨论，千万别发到项目群里。',
            redacted:'另外提醒下，我们下季度 J325 采购预算准备压降 20%，这个还在内部讨论，千万别发到项目群里。'
          };
          originalText='客户技术负责人已确认将 V2.3 兼容固件包上传至共享目录并放通联调白名单，请周衡重新拉取固件实测联调是否恢复。';
        } else if(q.requestId===perfRequest&&state.identity==='zhou'){
          privateSource={
            id:'private-perf-chain',
            author:'@Agent · 跨事项留痕检索',
            platform:'仅你可见 · 基于已授权事项记录',
            date:s.date,time:'09:21',visibility:'private',
            text:'检索到周衡 9 月客观交付证据：① SJ-011《J323 FH 成品交检与合格放行》出厂自检后一次通过质量部谭靖交检并放行；② SJ-014《J311 样机协议联调》已于 12 月 1 日及时上报客户侧固件兼容阻塞（属外部依赖免责）。个人备注：本季度加班工时与内部调薪诉求不写入共享评审单。',
            redacted:'个人备注：本季度加班工时与内部调薪诉求不写入共享评审单。'
          };
          originalText='9 月客观成效举证已整理：① SJ-011《J323 FH 成品交检与合格放行》一次通过质量部交检并签发合格证；② SJ-014《J311 样机协议联调》因客户老平台固件不兼容已按流程留痕上报阻塞并转市场协调，属外部依赖免责项。';
        }
        const current=i.blocker?.requestId===q.requestId?i.blocker:null;
        const workflow={blockerId:q.blockerId||null,blockerAction:q.blockerAction||null,verifier:current?.verifier||q.verifier||note.verifier||null,coordinator:current?.coordinator||q.coordinator||null};
        Object.assign(request,workflow);
        requests.push(request);drafts.push({...workflow,intent:note.intent==='handoff'?'handoff':'reply',id:'draft-'+q.requestId,requestId:q.requestId,threadId:q.id,itemId:i.id,itemTitle:i.title,target:i.title,to:q.author,recipient:q.agentLabel,agentLabel:q.agentLabel,recipients:i.participants.map(id=>members[id].name),title:i.title,question:q.text,selected:status==='ready'&&note.selected===true,status,originalText,text:Object.hasOwn(note,'text')?note.text:originalText,privateSource});
      }
      return {identity:s.identity,model:s,requests,drafts,readyCount:drafts.filter(x=>x.status==='ready').length,selectedCount:drafts.filter(x=>x.selected).length};
    }
    api.askForUpdate=function(id,to,text){
      const i=itemOf(id),t=clean(text,1201);
      if(!i||closed(i)||!allowedItem(i)||!participantIds(i).includes(to)||!t||t.length>1200)return fail('请由事项参与人向相关成员提出 1 至 1200 字的请求。');
      const old=i.comments.find(q=>q.kind==='agent-request'&&q.to===to&&q.status==='open'&&q.text===t);
      if(old)return {ok:true,id:old.requestId,requestId:old.requestId,threadId:old.id,itemId:id,existing:true};
      const k=uid('ws-request'),r=askThread(id,k,to,t,state.identity);
      return r.ok?{ok:true,id:k,requestId:k,threadId:r.id,itemId:id,existing:false}:r;
    };
    api.workspaceInbox=workspaceInbox;
    const getDraft=id=>workspaceInbox().drafts.find(d=>d.id===id);
    function checkSend(rid,text,opts={}){
      const [i,q]=destOf(rid);if(!i)return fail('当前身份没有这条请求。');
      if(q.status!=='open')return {ok:true,skipped:true,id:q.replies[0]?.id,threadId:q.id,requestId:rid};
      if(!validText(text)||closed(i))return fail('请填写 1 至 1200 字的公开回复，确认事项尚未结束。');
      if(opts.intent==='handoff'){
        if(!q.blockerId||q.blockerAction!=='coordinate')return fail('这条请求不能转交核验。');
        return checkStep(i.id,'coordinate',text,{...opts,blockerId:q.blockerId,requestId:rid});
      }
      if(opts.intent!=null&&opts.intent!=='reply')return fail('请选择只回复或转交核验。');
      return {ok:true,i,q};
    }
    function sendAnswer(rid,text,via,opts={}){
      const checked=checkSend(rid,text,opts);if(!checked.ok||checked.skipped)return checked;
      const {i,q}=checked;
      const r=opts.intent==='handoff'?moveBlock(i.id,text,{...opts,requestId:rid,blockerId:q.blockerId},via,true):replyThread(i.id,rid,text,via,true);
      if(!r.ok||r.skipped)return r;
      setNote(rid,{selected:false,...(via==='personal-agent'?{text:text.trim()}: {})});if(!opts.defer)save();return r;
    }
    api.workspaceResponses={
      get:workspaceInbox,subscribe(fn){return api.subscribe(()=>fn(workspaceInbox(),{type:'change'}));},
      verifyBlocker:api.verifyBlocker,
      setDraft(id,text,opts={}){const d=getDraft(id);if(!d||d.status!=='ready')return fail('当前草稿不可编辑。');if(typeof text!=='string'||text.length>1200)return fail('草稿不能超过 1200 字。');setNote(d.requestId,{text});return save(id,opts);},
      setIntent(id,intent,opts={}){
        const d=getDraft(id);if(!d||d.status!=='ready'||!['handoff','reply'].includes(intent))return fail('当前草稿不可设置交接。');
        const i=itemOf(d.itemId);
        if(intent==='handoff'&&(d.blockerAction!=='coordinate'||d.requestId!==i.blocker?.requestId||i.blocker.nextActor!==state.identity))return fail('只有当前协调请求可以选择转交。');
        const designated=i.blocker?.verifier||i.owner;
        if(opts.verifier&&(!participantIds(i).includes(opts.verifier)||(designated&&designated!==opts.verifier)))return fail('请使用当前事项约定的核验人。');
        setNote(d.requestId,{intent,verifier:intent==='handoff'?(opts.verifier||d.verifier||null):null});return save(id,opts);
      },
      selectDraft(id,flag,opts={}){const d=getDraft(id);if(!d||d.status!=='ready'||typeof flag!=='boolean')return fail('请选择待处理草稿。');setNote(d.requestId,{selected:flag});return save(id,opts);},
      sendDraft(id,text,opts={}){const d=getDraft(id);if(!d){const k=typeof id==='string'&&id.startsWith('draft-')?id.slice(6):'',q=destOf(k)[1];if(q?.status==='withdrawn')return {ok:true,requestId:k,threadId:q.id,skipped:true};return fail('当前身份没有这条草稿。');}return sendAnswer(d.requestId,text===undefined?d.text:text,'personal-agent',{intent:opts.intent??d.intent,verifier:opts.verifier??d.verifier});},
      sendSelected(){const ds=workspaceInbox().drafts.filter(d=>d.selected);
        if(!ds.length)return fail('请先勾选要发送的回复。');
        for(const d of ds){const r=checkSend(d.requestId,d.text,d);if(!r.ok)return r;}
        const sentIds=[],skippedIds=[];for(const d of ds){const r=sendAnswer(d.requestId,d.text,'personal-agent',{intent:d.intent,verifier:d.verifier,defer:true});if(!r.ok)return r;(r.skipped?skippedIds:sentIds).push(d.id);}
        save();return {ok:true,sent:sentIds.length,skipped:skippedIds.length,sentIds,skippedIds};
      },
      answer(rid,text,opts={}){return sendAnswer(rid,text,'member',{intent:opts.intent||'reply',verifier:opts.verifier});}
    };
  }
  return api;
  }
  host.LimuModel=createModel('limu.workspace.demo.v2');
  host.LimuMentions={parse:host.LimuModel.parseMention};
})(typeof window !== 'undefined' ? window : globalThis);
