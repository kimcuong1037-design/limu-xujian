/* Public product homepage. The film is a read-only presentation, independent of the workspace. */
(function(host){
 'use strict';
 const {icon}=host.LimuUI;
 const arrow=(diagonal=false)=>'<svg class="hm-arrow" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(diagonal?'<path d="M5 15 15 5M5.5 5H15v9.5"/>':'<path d="M3 10h13m-5-5 5 5-5 5"/>')+'</svg>';
 const boundaries=[
  ['items','跟进具体事项','盯住缺口、卡点与实测核验','通过统一 @Agent 建项后专事跟进。轻量事直达推进，复杂交付分阶段把关；遇阻时精准找对人，实测通过才解除。','item','👥 仅事项参与人可见'],
  ['spark','私下提醒与拟稿','静默旁听、自动划掉敏感话','在已授权频道静默观察多轮讨论，普通闲聊保持安静，聊出隐含约定才私下问你是否建项；遇阻时自动划掉预算或休假等敏感句拟好草稿，始终由你拍板。','personal','🔒 仅你可见'],
  ['layers','汇总空间日报','不翻私聊，提前暴露风险','绝不触达任何个人私聊与未发草稿，只汇总公开的状态与交期。每天梳理变化、滞留阻塞、例外对账与交检验收排期冲突，让团队一眼看清哪里需要介入。','space','📊 仅看公开进度']
 ];
 const handoffArt=`<svg class="hm-handoff-art" viewBox="0 0 216 112" fill="none" aria-hidden="true" focusable="false">
   <g stroke="#393740" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
    <g transform="rotate(-10 61 56)"><rect x="26" y="25" width="66" height="76" rx="4" fill="#fff"/><path d="M39 43h29m-29 8h20" stroke="#6f6b75"/>
     <path d="M39 65h7v7h-7zm0 15h7v7h-7z" fill="#d8f8e5"/><path d="M51 68h24m-24 15h16" stroke="#93909a"/></g>
    <g transform="rotate(7 101 54)"><path d="M76 11h43l13 13v61a3 3 0 0 1-3 3H76a3 3 0 0 1-3-3V14a3 3 0 0 1 3-3Z" fill="#fff"/><path d="M119 11v13h13" fill="#eee8fb"/>
     <rect x="84" y="33" width="22" height="5" rx="1.5" fill="#bea7f5" stroke="none"/><path d="M84 48h34m-34 9h29m-29 9h19" stroke="#817d89"/></g>
    <path d="M142 66h10q8 0 8-8v-4q0-8 7-8h5" stroke="#87799d" stroke-dasharray="2 4"/>
    <circle cx="189" cy="46" r="14" fill="#d5f9e3"/><path d="m182 46 5 5 9-10" stroke="#2e654b" stroke-width="2.2"/>
   </g></svg>`;
 function mount(main){
  main.innerHTML=`<div class="hm-page">
   <header class="hm-head"><div class="hm-wrap hm-nav">
    <div class="hm-brand"><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MCA0MCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSLluo/pl7QiPgogPHJlY3QgeD0iMSIgeT0iMSIgd2lkdGg9IjM4IiBoZWlnaHQ9IjM4IiByeD0iOCIgZmlsbD0iIzc5NDlmNSIvPgogPGcgZmlsbD0iI2ZmZiI+PHBhdGggZD0ibTcuMyAxMy43IDEyLjctNyAxMi43IDdMMjAgMjAuOHoiLz48cGF0aCBkPSJtNy4zIDE5LjkgMy41LTIgOS4yIDUuMSA5LjItNS4xIDMuNSAyTDIwIDI3eiIvPjxwYXRoIGQ9Im03LjMgMjYgMy41LTIgOS4yIDUuMSA5LjItNS4xIDMuNSAyTDIwIDMzLjF6Ii8+PC9nPgo8L3N2Zz4K" width="32" height="32" alt=""><b>序间</b><span><strong>LIMU</strong> 旗下产品</span></div>
    <nav aria-label="产品首页导航"><button type="button" class="hm-navlink" data-hm-jump="story">78秒短片</button><button type="button" class="hm-navlink" data-hm-jump="roles">隐私与边界</button><button type="button" class="hm-navlink" data-page="channel" data-chan="delivery">自然聊天静默建项</button><button type="button" class="hm-navlink" data-page="space">J3 跨部门工作台</button><button type="button" class="hm-top-enter" data-page="tour">亲手试一遍 ${arrow(false)}</button></nav>
   </div></header>
   <div class="hm-wrap">
    <section class="hm-hero" aria-labelledby="hm-title">
      <div class="hm-intro"><div class="hm-eyebrow"><span class="hm-eyemark" aria-hidden="true"></span>Agentic 企业协同空间 · 单入口 @Agent</div>
       <h1 id="hm-title" tabindex="-1"><span>和 Agent 一起，</span><span>把说好的事<span class="hm-title-mark">做完<svg aria-hidden="true" viewBox="0 0 112 12" preserveAspectRatio="none"><path d="M4 8Q44 2 107 5" fill="none" stroke="#54eb9b" stroke-width="6.5" stroke-linecap="round"/></svg></span>。</span></h1>
      </div><p class="hm-deck">不用刻意 <code>@Agent</code>，平时自然聊天也能被静默兜住；遇阻自动脱敏拟稿，私聊与群聊边界严格隔开。<br>看故事 → 90 秒亲手试 → 进频道体验自然聊天静默建项。</p>
    </section>
    <section class="hm-story" id="hm-story" aria-labelledby="hm-story-title">
     <h2 id="hm-story-title" class="hm-sr" tabindex="-1">演示短片《周五验收之前》</h2>
     <div data-home-story-host></div>
     <div class="hm-funnel-bar" aria-label="下一步体验路径">
       <div class="hm-funnel-steps">
         <span class="hm-fstep is-done"><b>1</b> 看懂 78 秒故事</span>
         <i>→</i>
         <span class="hm-fstep is-next"><b>2</b> 90 秒亲手试脱敏与拍板</span>
         <i>→</i>
         <span class="hm-fstep"><b>3</b> 进频道体验自然聊天静默建项</span>
       </div>
       <div class="hm-funnel-actions">
         <button type="button" class="hm-cta-primary" data-page="tour">亲手试一遍（90 秒交互演练） ${arrow(false)}</button>
         <button type="button" class="hm-cta-mint" data-page="channel" data-chan="delivery">${icon('eye',15)} 体验「自然聊天 → 静默建项」</button>
         <button type="button" class="hm-cta-secondary" data-page="space">进入 J3 工作台 ${arrow(true)}</button>
       </div>
     </div>
    </section>
    <section class="hm-roles" id="hm-roles" aria-labelledby="hm-roles-title">
     <div class="hm-role-intro"><div><div class="hm-label"><span></span>边界清晰 · 绝不串话</div>
      <h2 id="hm-roles-title" tabindex="-1">只有一个 @Agent，但在不同场合只看该看的话</h2>
      <p><strong>你不需要记“个人助手 / 空间助手 / 事项助手”。</strong>在序间里只有一个 <code>@Agent</code>，但在私聊、事项、空间三个场合里看到的资料严格隔开，并通过醒目的可见徽章随时告诉你：这段话谁能看见。</p>
     </div>${handoffArt}</div>
     <div class="hm-principle" role="note" aria-label="核心协作原则">
      <div class="hm-principle-head"><i aria-hidden="true">${icon('users',19)}</i><div><span class="hm-principle-badge">👥 决策底线 · 始终由人拍板</span><h3>人来拍板，AI 只打下手</h3></div></div>
      <p>在频道里自由讨论与协商。交付人确认能做到什么、什么时候交；所有公开发言与最终验收始终由人拍板，AI 绝不越权承诺。</p>
     </div>
     <ul class="hm-rolelist" role="list">${boundaries.map(([ic,title,action,text,k,scope])=>`<li class="hm-role hm-role-${k}"><h3><span class="hm-role-head"><i aria-hidden="true">${icon(ic,20)}</i><span class="hm-role-title">${title}</span></span><span class="hm-scope-tag">${scope}</span></h3><div class="hm-role-copy"><strong>${action}</strong><p>${text}</p></div></li>`).join('')}</ul>
     <details class="hm-tech-note">
      <summary>${icon('lock',14)}<span>为什么能做到绝不串话？查看底层隔离原理</span>${icon('chev',13)}</summary>
      <p>序间底层采用 <strong>Router-Worker 权限域隔离架构</strong>：前台统一使用 <code>@Agent</code> 入口，后端由 Router 按数据边界自动分流至完全独立的个人私密、事项内与空间汇总执行单元，上下文物理隔离、互不共享记忆，从机制上保证私聊与未发草稿绝不外泄。</p>
     </details>
    </section>
    <footer class="hm-foot"><div><b>序间</b><span>LIMU 旗下产品 · v2 修订版</span></div><div class="hm-foot-actions"><button type="button" data-page="channel" data-chan="delivery">体验自然聊天静默建项 ${arrow(false)}</button><button type="button" data-page="tour">90 秒交互演练 ${arrow(false)}</button><button type="button" data-page="space">进入 J3 跨部门工作台 ${arrow(true)}</button></div></footer>
   </div></div>`;
  // Old Base64 MP3 narration stripped (it referenced legacy 3-Agent naming); runs cleanly as silent subtitled film.
  const story=host.LimuHomeStory.mount(main.querySelector('[data-home-story-host]'),{audioSrc:''});
  const jump=key=>{
   const heading=main.querySelector('#hm-'+key+'-title');
   heading.focus({preventScroll:true});
   heading.closest('section').scrollIntoView({block:'start',behavior:host.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  };
  main.querySelectorAll('[data-hm-jump]').forEach(b=>b.addEventListener('click',()=>jump(b.dataset.hmJump)));
  return {destroy:()=>story.destroy()};
 }
 host.LimuHome={mount};
})(window);
