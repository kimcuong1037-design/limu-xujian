/* 双视角练习。所有客户对话、时间和外部权限检查都是本地情境数据。 */
(function(host) {
 'use strict';
 const SANDBOX='split-handoff.exercise.v1',META='xujian.exercise.split-handoff.v1',CHANNEL='design',CASE='客户验收资料交接',SECOND='trial-guide';
 const sessions=new WeakMap(),copy=x=>JSON.parse(JSON.stringify(x)),good=(extra={})=>({ok:true,...extra}),bad=error=>({ok:false,error});
 const Q=[
   {id:'access-confirm',draft:'access-draft',question:'顾宁目前只能查看客户资料夹。请确认编辑权限是否已开通，方便顾宁重新打开验证。',short:'核对资料夹编辑权限',
    original:'客户已为顾宁开启编辑权限，请顾宁重新打开资料夹验证。',
    evidence:{id:'private-client-access',author:'客户接口人 · 陈岚',platform:'企业微信 · 已授权单聊（个人私域 Worker）',time:'10:10',visibility:'private',authorized:true,text:'已为顾宁开启编辑权限，请重新打开验证。另外，我下周要休假，新的内部联系人还没公布，这部分别发到项目群。',redacted:'另外，我下周要休假，新的内部联系人还没公布，这部分别发到项目群。'}},
   {id:'review-time',draft:'review-draft',question:'客户希望什么时候收到试用说明用于评审？请确认交接时段。',short:'确认试用说明收件时间',
    original:'客户约定周五下午评审，请在周五中午前把试用说明发给客户。',
    evidence:{id:'private-client-time',author:'客户接口人 · 陈岚',platform:'企业微信 · 已授权单聊（个人私域 Worker）',time:'10:11',visibility:'private',authorized:true,text:'客户约定周五下午评审，试用说明请在周五中午前发给我。内部预算还在讨论，请把预算安排留在我们这次私聊里。',redacted:'内部预算还在讨论，请把预算安排留在我们这次私聊里。'}}
 ];
 const sentText='验收清单已发给您了，范围说明还没齐。';
 const verifyText='顾宁重新打开资料夹，创建并保存测试文件成功，已核实编辑权限。';
 const verifyMethod='在客户资料夹重新打开页面，创建、保存并回读一个测试文件。';
 const defaultMeta=()=>({version:1,intent:'',active:false,edits:{},picks:{},folder:{editorGranted:false}});
 function open(mainModel) {
   if(!mainModel?.createSandbox)throw Error('双视角练习需要独立的沙盘模型。');
   if(sessions.has(mainModel))return sessions.get(mainModel);
   const M=mainModel.createSandbox(SANDBOX), listeners=new Set();let m=defaultMeta(),itemId=null;
   try {const old=JSON.parse(host.localStorage.getItem(META)||'null');if(old?.version===1)m={...defaultMeta(),...old};}catch(_){}
   const store=()=>{try{host.localStorage.setItem(META,JSON.stringify(m))}catch(_){}};
   const must=r=>{if(!r?.ok)throw Error(r?.error||'演练动作未完成。');return r};
   const once=(who,event,method,...args)=>must(M.asParticipant(who).once('split-v1/'+event,method,...args));
   const state=()=>M.get(), find=(s,id)=>s.items.find(i=>i.id===id);
   function seed(){
     const source=once('shen','opening-source','send',CHANNEL,'客户验收资料需要一份清单和一份范围说明，由顾宁准备，林可核验。');
     const created=once('shen','opening-item','send',CHANNEL,'@Agent 建项：'+CASE,{sourceIds:[source.id],title:CASE,nominated:'gu',reviewer:'lin',participants:['shen','gu','lin']});
     itemId=created.itemId;
     once('gu','opening-proposal','propose',itemId,{name:'验收清单和范围说明',due:'2026-12-04',note:'交齐清单和范围说明，由林可逐项核验。'});
     once('shen','opening-accept','accept',itemId);
     once('gu','opening-sent','commentItem',itemId,sentText);
   }
   function topic(s,cfg){const item=find(s,cfg===Q[0]?itemId:SECOND),t=item?.comments.find(x=>x.kind==='agent-request'&&x.requestId===cfg.id);return {item,t};}
   function request(s,cfg){const {item,t}=topic(s,cfg);if(!t)return null;const reply=t.replies[0];return {
     id:t.requestId,threadId:t.id,itemId:item.id,itemTitle:item.title,agentId:t.author,issuer:t.author,agentLabel:t.agentLabel,
     owner:item.owner,to:t.to,recipient:s.members[t.to].name,title:cfg.short,question:t.text,text:t.text,status:reply?'answered':'open',
     answerRoute:reply?(reply.via==='personal-agent'?'draft':'direct'):null,publicReplies:copy(t.replies),time:t.time,date:t.date
   };}
   function draft(s,cfg,r){
     const item=find(s,r.itemId),status=r.status==='open'?'ready':r.answerRoute==='draft'?'sent':'obsolete';
     return {id:cfg.draft,requestId:r.id,threadId:r.threadId,itemId:r.itemId,itemTitle:item.title,target:item.title,to:r.agentId,recipient:r.agentLabel,agentLabel:r.agentLabel,
       recipients:item.participants.map(id=>s.members[id]?.name).filter(Boolean),title:cfg.short,question:r.question,
       originalText:cfg.original,text:Object.hasOwn(m.edits,cfg.draft)?m.edits[cfg.draft]:cfg.original,
       selected:status==='ready'&&m.picks[cfg.draft]===true,status,privateSource:copy(cfg.evidence)};
   }
   function snapshot(){
     const s=state(),item=find(s,itemId),secondaryItem=find(s,SECOND);
     const requests=Q.map(v=>request(s,v)).filter(Boolean),drafts=requests.map(r=>draft(s,Q.find(v=>v.id===r.id),r));
     const mainReq=requests.find(r=>r.id===Q[0].id);
     const phase=item.stage==='done'?'done':item.stage==='review'?'delivered':requests.length===2&&requests.every(x=>x.status==='answered')?'answered':requests.length?'requests':'opening';
     const verified=item.comments.some(x=>x.kind!=='agent-request'&&x.author==='gu'&&x.text===verifyText);
     const verification={status:verified?'passed':'untested',by:'gu',method:verifyMethod,evidence:verified?verifyText:null,simulated:true};
     const events=[];
     function add(kind,actor,text,objectId,ref,time,date){events.push({id:ref,kind,actor,actorLabel:s.members[actor]?.name || s.agents[actor]?.label || '事项 Agent',text,time,date,itemId:objectId});}
     for(const h of item.history)add('history',h.actor,h.text,item.id,item.id+'-'+h.date+'-'+h.time,h.time,h.date);
     for(const t of item.comments.filter(c=>c.kind!=='agent-request'))add(t.text===sentText?'sent':t.text===verifyText?'verification':'comment',t.author,t.text,item.id,t.id,t.time,t.date);
     for(const r of requests){add('request',r.agentId,'@沈悦 '+r.question,r.itemId,r.threadId,r.time,r.date);for(const reply of r.publicReplies)add('reply',reply.author,reply.text,r.itemId,reply.id,reply.time,reply.date);}
     events.sort((a,b)=>(a.date+' '+a.time).localeCompare(b.date+' '+b.time));
     const canVerify=!!mainReq&&mainReq.status==='answered'&&item.stage==='active',canReview=item.stage==='review';
     return {identity:'shen',phase,item,secondaryItem,requests,drafts,timeline:events,model:s,canVerify,canReview,verification,simulated:true,
       openingFacts:['顾宁已提出交付方案，沈悦已确认，林可是验收人。','顾宁已报告清单发出。范围说明尚未交付，也没有回执约定。'],
       left:{identity:'gu',item,items:[item,secondaryItem],threads:requests,timeline:events,verification},
       right:{identity:'shen',requests,drafts},selectedCount:drafts.filter(d=>d.selected).length,readyCount:drafts.filter(d=>d.status==='ready').length};
   }
   function notify(type,id,opts={}){if(!opts.silent){const v=snapshot();listeners.forEach(fn=>{try{fn(copy(v),{type,id})}catch(err){host.console?.error(err)}});}}
   function finishFlow(type,work){
     try {m.intent=type;store();const r=work();m.intent='';store();notify(type,null);return r;}
     catch(err){m.intent='';store();return bad(err.message);}
   }
   function generateRequests(){
     once('gu','observed-block','reportBlocker',itemId,'顾宁打开客户资料夹时只能查看，无法保存范围说明。','shen');
     for(const [i,q] of Q.entries())must(M.asItemAgent(i?SECOND:itemId).ask(q.id,'shen',q.question));
     // Simulated external system fact. A user's public reply cannot change this.
     m.active=true;m.folder={editorGranted:true};return good();
   }
   function doVerify(){
     // The permission result belongs to the simulated folder, independent of the wording of any answer.
     if(!m.folder.editorGranted)throw Error('顾宁复查时仍无法保存文件，阻塞继续保留。');
     once('gu','editor-write-probe','commentItem',itemId,verifyText);
     once('gu','clear-block','clearBlocker',itemId,'重新打开资料夹后已能创建、保存并回读测试文件。');
     once('gu','deliver-both','deliver',itemId,{name:'客户验收资料包 · 清单及范围说明',note:'顾宁已补齐范围说明，随验收清单一起提交，请林可核验。'});
     return good({verified:true,delivered:true});
   }
   const doReview=()=>{once('lin','review-both','review',itemId,true,'已逐项比对清单和范围说明，两份材料齐全且对应。');return good({reviewed:true});};
   function reply(r,text,route){
     if(r.status!=='open')return good({id:r.publicReplies[0]?.id,requestId:r.id,skipped:true});
     if(typeof text!=='string'||!text.trim()||text.length>1200)return bad('公开回复须为 1 至 1200 字。');
     const res=M.asParticipant('shen').once('split-v1/answer/'+r.id,'replyToRequest',r.itemId,r.id,text.trim(),route==='draft'?'personal-agent':'member');
     if(!res.ok)return res;const cfg=Q.find(q=>q.id===r.id);delete m.picks[cfg.draft];store();
     return good({id:res.id,threadId:r.threadId,requestId:r.id,skipped:!!(res.skipped||res.replayed)});
   }
   const byDraft=(id)=>snapshot().drafts.find(d=>d.id===id);
   const F={
     get:snapshot,subscribe(fn){if(typeof fn==='function')listeners.add(fn);return ()=>listeners.delete(fn);},
     advance(){if(snapshot().requests.length===2)return good({skipped:true});return finishFlow('advance',generateRequests);},
     setDraft(id,text,opts={}){const d=byDraft(id);if(!d||d.status!=='ready')return bad('这条草稿已失效。');
       if(typeof text!=='string'||text.length>1200)return bad('草稿不能超过 1200 字。');m.edits[id]=text;store();notify('draft',id,opts);return good({id});},
     selectDraft(id,selected,opts={}){const d=byDraft(id);if(!d||d.status!=='ready'||typeof selected!=='boolean')return bad('请选择待处理草稿。');m.picks[id]=selected;store();notify('selection',id,opts);return good({id});},
     sendDraft(id,text){const snap=snapshot(),d=snap.drafts.find(d=>d.id===id);if(!d)return bad('未找到草稿。');const r=snap.requests.find(r=>r.id===d.requestId);
       const result=reply(r,text===undefined?d.text:text,'draft');if(result.ok){if(!result.skipped&&text!==undefined)m.edits[id]=text;store();notify('send',id);}return result;},
     sendSelected(){const snap=snapshot(),ds=snap.drafts.filter(d=>m.picks[d.id]===true);
       if(!ds.length)return bad('请先勾选要公开发送的草稿。');
       if(ds.some(d=>d.status==='ready'&&(!d.text.trim()||d.text.length>1200)))return bad('所选草稿中有空白或过长的回复，请先修改。');
       const sentIds=[],skippedIds=[];for(const d of ds){const r=reply(snap.requests.find(r=>r.id===d.requestId),d.text,'draft');if(!r.ok)return r;(r.skipped?skippedIds:sentIds).push(d.id);delete m.picks[d.id];}
       store();notify('batch',null);return good({sent:sentIds.length,skipped:skippedIds.length,sentIds,skippedIds});},
     answer(id,text){const r=snapshot().requests.find(r=>r.id===id);if(!r)return bad('未找到公开请求。');const v=reply(r,text,'direct');if(v.ok)notify('answer',id);return v;},
     verifyAndDeliver(){const s=snapshot();if(s.phase==='delivered'||s.phase==='done')return good({skipped:true});if(!s.canVerify)return bad('沈悦尚未在权限请求中回复，顾宁仍待协调。');return finishFlow('verify',doVerify);},
     review(){const s=snapshot();if(s.phase==='done')return good({skipped:true});if(!s.canReview)return bad('请等待顾宁提交完整资料，再由林可核验。');return finishFlow('review',doReview);},
     reset(){M.reset();m=defaultMeta();store();seed();notify('reset',null);return good();}
   };
   seed();
   // Recover an interrupted NPC step from its persisted intention and idempotent public events.
   if(m.intent==='advance')finishFlow('advance',generateRequests);
   else if(m.intent==='verify')finishFlow('verify',doVerify);
   else if(m.intent==='review')finishFlow('review',doReview);
   // The model can outlive the UI's private metadata, e.g. following a local-storage restore.
   if(!m.active&&topic(state(),Q[0]).t)finishFlow('advance',generateRequests);
   sessions.set(mainModel,F);return F;
 }
 host.LimuSplitFlow={open};
})(typeof window==='undefined'?globalThis:window);

