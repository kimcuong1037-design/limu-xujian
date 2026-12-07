/* The card, drill-down and mini list share one frozen edition of the space report. */
(function(host){
'use strict';
const {esc:e,icon}=host.LimuUI;
const groups={all:'本频道事项',open:'跟进中',review:'待验收',coordinate:'需协调'};
const stage={draft:'待协商',proposed:'待确认',active:'进行中',review:'待验收',done:'已完成',cancelled:'已取消'};
const caption={all:'在本频道建立，或显式关联了本频道原话的事项。',open:'含协商中、推进中和待验收的事项。',review:'交付物已提交，正在等待验收。',coordinate:'同一事项有多个待协调问题，也只计一项。'};
const tag=s=>'<span class="cpr-channel"># '+e(s)+'</span>';
const shortDate=v=>Number(v.date.slice(5,7))+'月'+Number(v.date.slice(8,10))+'日 '+v.time;
const dependencies=(row,names)=>row.external.map(d=>'<small class="cpr-dep">'+icon('link',12)+e(d.label)+' · # '+e(names[d.channel]||d.channel)+' · '+e(d.title)+'</small>').join('');
function rowHtml(row,names,detail=false){
  const i=row.item,phase=row.issues.some(q=>q.category==='verify')?'待核实':stage[i.stage],color=i.stage==='done'?'green':row.issues.length||i.stage==='review'?'amber':'purple';
  return '<button type="button" class="itemrow cpr-row" data-item="'+e(i.id)+'"><span class="itemrow-top"><span class="item-code">'+e(i.code)+'</span><span class="mini-status '+color+'">'+e(phase)+'</span></span><b>'+e(i.title)+'</b>'+dependencies(row,names)+(detail?row.issues.map(q=>'<small class="cpr-reason">'+e(q.label)+' · '+e(q.next||q.reason)+'</small>').join(''):'')+'</button>';
}
function card(v,name){
  return '<section class="panel cpr-card" aria-label="本频道进展"><header><h2>'+icon('chart',16)+'本频道进展</h2>'+tag(name)+'</header><div class="cpr-metrics">'+['open','review','coordinate'].map(k=>'<button type="button" data-ch-group="'+k+'" aria-label="'+groups[k]+' '+v.groups[k].length+' 项，查看清单"><b>'+v.groups[k].length+'</b><span>'+groups[k]+'</span></button>').join('')+'</div><div class="cpr-meta">空间汇总 Worker 更新 · '+e(shortDate(v))+' 快照</div>'+(v.pending?'<button type="button" class="cpr-update" data-ch-refresh>本频道 '+v.pending+' 项有变化 · 更新快照</button>':'')+'<footer><button data-ch-group="all">查看本频道事项</button><button data-ch-global>查看空间日报 '+icon('arrow',12)+'</button></footer></section>';
}
function mini(v,names){
  return '<section class="panel side-items cpr-mini"><div class="section-head"><h2 class="panel-title">'+icon('layers',17)+'本频道事项</h2><span class="tiny-count">'+v.rows.length+'</span><button class="subtle" data-ch-group="all">全部'+icon('chev',12)+'</button></div>'+ (v.rows.length?v.rows.slice(0,3).map(r=>rowHtml(r,names)).join(''):'<p class="empty-small">此快照尚无本频道关联事项。</p>')+'</section>';
}
function list(ctx,v,k,name,names){
  if(!Object.hasOwn(groups,k))return;
  const rows=v.groups[k];
  const html='<div class="cpr-detail"><div class="cpr-detail-head">'+tag(name)+'<span>'+e(shortDate(v))+' 快照</span></div><p>'+caption[k]+'</p><div class="cpr-filter" role="group" aria-label="筛选本频道事项">'+Object.keys(groups).map(g=>'<button aria-pressed="'+(g===k)+'" data-ch-filter="'+g+'">'+(g==='all'?'全部':groups[g])+' '+v.groups[g].length+'</button>').join('')+'</div><div class="cpr-list">'+(rows.length?rows.map(r=>rowHtml(r,names,k==='coordinate')).join(''):'<p class="empty-small">此快照没有符合条件的事项。</p>')+'</div></div>';
  const b=ctx.openModal('本频道事项',html);
  b.onclick=evt=>{const trigger=evt.target.closest('button');if(!trigger)return;if(trigger.dataset.chFilter){list(ctx,v,trigger.dataset.chFilter,name,names);b.querySelector('[aria-pressed="true"]')?.focus();}else if(trigger.dataset.item)ctx.openItem(trigger.dataset.item);};
}
host.LimuChannelProgress={card,mini,list};
})(window);
