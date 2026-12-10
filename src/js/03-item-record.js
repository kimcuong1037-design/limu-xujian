/* LIMU · 事项的公开进展与已关联的频道原话。 */
(function (host) {
  'use strict';
  const kinds = {all:'全部', history:'进展', source:'来源'};
  const list = value => Array.isArray(value) ? value : [];
  const str = value => typeof value === 'string' ? value : '';
  const esc = value => str(value).replace(/[&<>"']/g, c => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[c]);
  const own = (map, key) => map && Object.prototype.hasOwnProperty.call(map,key) ? map[key] : undefined;

  function author(s, id, label) {
    return str(own(s.members,id)?.name) || str(label) || str(own(s.agents,id)?.label) ||
      (id === 'agent' ? '事项 Agent' : str(id)) || '未记录署名';
  }

  function sources(s, i) {
    const channels = Object.entries(s.messages || {});
    const canonical = new Set(), emitted = new Set(), result = [];
    function add(ch,id) {
      const matches = list(own(s.messages,ch)).filter(m => m?.id === id);
      if (matches.length !== 1) return;
      const key = JSON.stringify([ch,id]);
      if (emitted.has(key)) return;
      emitted.add(key);
      result.push({type:'source', ch, value:matches[0]});
    }
    const refs = [...list(i.sources),...list(i.sourceIds)];
    for (const ref of refs) {
      const id = str(ref?.messageId) || str(ref?.id), ch = str(ref?.channel);
      if (!id || !ch) continue;
      // A broken explicit reference must never resolve to a different channel.
      canonical.add(id);
      add(ch,id);
    }
    for (const ref of refs) {
      const id = str(ref) || str(ref?.messageId) || str(ref?.id);
      if (!id || canonical.has(id)) continue;
      // Older entries with only a message id are safe when precisely one
      // channel contains it. The item's original channel is not evidence.
      const matches = channels.filter(([,messages]) => list(messages).some(m => m?.id === id));
      if (matches.length === 1) add(matches[0][0],id);
    }
    return result;
  }

  function dateKey(value) {
    const m = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(str(value));
    if (!m) return '';
    return [m[1],m[2].padStart(2,'0'),m[3].padStart(2,'0')].join('-');
  }
  function timeKey(value) {
    const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(str(value));
    return m ? m[1].padStart(2,'0')+':'+m[2]+':'+(m[3]||'00') : '';
  }
  function row(s,record) {
    const {type,ch,value:v}=record, source=type==='source', ext=source && v.external;
    const by=ext ? str(ext.author)||'未记录原发言人' : author(s,source?v.author:v.actor,v.agentLabel);
    const date=str(v.date), time=str(v.time), stamp=[date,time].filter(Boolean).join(' ');
    const datetime=dateKey(date)+(dateKey(date)&&timeKey(time)?'T'+timeKey(time):'');
    const chan=source ? str(list(s.channels).find(c=>c?.id===ch)?.name)||ch : '';
    const imported=ext ? [str(ext.platform), ext.importedBy ? author(s,ext.importedBy)+'转入' : '未记录转入人'].filter(Boolean).join(' · ') : '';
    return '<li class="ir-entry" data-record-type="'+type+'"><div class="ir-meta">'+
      '<span class="ir-type">'+kinds[type]+'</span><strong class="ir-by">'+esc(by)+'</strong>'+
      (source?'<span class="ir-channel"># '+esc(chan)+'</span>':'')+
      (imported?'<span class="ir-import">'+esc(imported)+'</span>':'')+
      '<time class="ir-time"'+(datetime?' datetime="'+esc(datetime)+'"':'')+'>'+esc(stamp||'时间未记录')+'</time></div>'+
      (source?'<blockquote class="ir-body">':'<p class="ir-body">')+esc(v.text).replace(/\r\n?|\n/g,'<br>')+(source?'</blockquote>':'</p>')+
      (source?'<button type="button" class="ir-source" data-src="'+esc(v.id)+'" data-ch="'+esc(ch)+'">回到频道原话 <span aria-hidden="true">↗</span></button>':'')+'</li>';
  }
  function render(s={},i={},options={}) {
    const kind=own(kinds,options?.kind)?options.kind:'all';
    const history=list(i.history).filter(h=>h && typeof h==='object').map(value=>({type:'history',value})).reverse();
    const refs=sources(s,i);
    const records=[...history,...refs].map((r,n)=>({...r,n,day:dateKey(r.value.date),clock:timeKey(r.value.time)}));
    records.sort((a,b)=>b.day.localeCompare(a.day)||b.clock.localeCompare(a.clock)||a.n-b.n);
    const visible=kind==='all'?records:records.filter(r=>r.type===kind);
    const counts={all:records.length,history:history.length,source:refs.length};
    const filters=Object.entries(kinds).map(([key,label])=>
      '<button type="button" class="ir-filter" data-record-kind="'+key+'" aria-pressed="'+(key===kind)+'">'+
      label+' <span class="ir-count">'+counts[key]+'</span></button>').join('');
    const empty=kind==='history'?'还没有事项进展。':kind==='source'?'还没有可查看的关联原话。':'这个事项还没有进展或关联原话。';
    return '<section class="ir-record" aria-label="事项记录"><div class="ir-filters" role="group" aria-label="筛选事项记录">'+
      filters+'</div>'+(visible.length?'<ol class="ir-list" aria-label="按时间倒序排列">'+visible.map(r=>row(s,r)).join('')+'</ol>':
      '<p class="ir-empty">'+empty+'</p>')+'</section>';
  }
  host.LimuItemRecord = {render};
})(typeof window !== 'undefined' ? window : globalThis);

