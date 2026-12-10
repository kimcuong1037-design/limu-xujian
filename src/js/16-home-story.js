/* Read-only film transport. All visual state, including the stage, is rendered from t. */
(function (host) {
  'use strict';
  const owners=new WeakMap();
  const cuts=['cast','mention','blocked','verify'];
  const chapterNames=['团队登场','从讨论建项','帮同事解阻','验收与日报'];
  const fmt=seconds=>{const s=Math.max(0,Math.floor(seconds));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
  const icons={
    play:'<path d="m8 5 11 7-11 7z" fill="currentColor" stroke="none"/>',
    pause:'<path d="M8 6v12M16 6v12" stroke-width="3.3"/>',
    replay:'<path d="M4 10a8 8 0 1 1 1.5 7M4 4v6h6"/>',
    sound:'<path d="M4 9h4l5-4v14l-5-4H4zM16 9a4.5 4.5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/>',
    mute:'<path d="M4 9h4l5-4v14l-5-4H4zM17 9l5 6m0-6-5 6"/>',
    film:'<path d="M3 5h18v14H3zM7 5v14M17 5v14M3 9h4m-4 6h4m10-6h4m-4 6h4"/>'
  };
  const icon=(name,size=16)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
  function resolveSource(opts){
    const n=opts.audioSrc||host.LimuFilmNarration;
    return typeof n==='string'?n:typeof n?.src==='string'?n.src:typeof n?.url==='string'?n.url:'';
  }
  function forElement(el){
    if(!el)return null;
    return owners.get(el)||owners.get(el.closest?.('[data-home-story]'))||owners.get(el.querySelector?.('[data-home-story]'))||null;
  }
  function mount(container, options={}){
    if(!container?.ownerDocument)throw new TypeError('需要短片容器');
    const existing=owners.get(container);if(existing)existing.destroy();
    const opts=typeof options==='string'?{audioSrc:options}:options||{};
    const script=opts.script||host.LimuFilmScript;
    if(!script||!Array.isArray(script.shots)||!script.shots.length||!Number.isFinite(script.duration)||script.duration<=0)throw Error('短片时间表尚未加载。');
    if(typeof host.LimuFilmWorld?.mount!=='function')throw Error('短片画面尚未加载。');
    const shots=script.shots,msTotal=script.duration*1000,lastShot=shots.at(-1),title=script.title||'跟一次客户交付';
    const doc=container.ownerDocument,win=doc.defaultView,reduce=win.matchMedia('(prefers-reduced-motion: reduce)');
    const root=doc.createElement('section');root.className='hfp';root.dataset.homeStory='';root.setAttribute('aria-label',title+'，产品短片播放器');
    root.innerHTML='<div class="hfp-screen" data-film-screen role="group" aria-label="产品短片画面">'+
      '<div class="hfp-screen-head"><div class="hfp-titleline"><i class="hfp-film-mark" aria-hidden="true"></i><span>LIMU</span><i class="hfp-separator" aria-hidden="true"></i><strong data-fp-title></strong></div><div class="hfp-screen-meta"><span data-fp-shot-index></span><i aria-hidden="true"></i><time data-film-clock></time></div></div>'+
      '<div class="hfp-viewport" data-film-stage></div>'+
      '<div class="hfp-caption" data-film-captions><span class="hfp-caption-name" data-fp-shot-title></span><p data-fp-caption></p></div></div>'+
      '<div class="hfp-transport" role="group" aria-label="影片播放控制">'+
      '<div class="hfp-keys"><button type="button" class="hfp-btn hfp-toggle" data-film-action="pause"></button><button type="button" class="hfp-btn hfp-replay" data-film-action="replay" aria-label="从头重播" title="从头重播">'+icon('replay')+'<span>重播</span></button></div>'+
      '<div class="hfp-scrub"><input type="range" min="0" step="100" value="0" data-film-seek aria-label="影片进度"><span class="hfp-marks" aria-hidden="true"></span></div>'+
      '<span class="hfp-duration" data-fp-duration></span><button type="button" class="hfp-btn hfp-sound" data-film-action="sound" aria-pressed="false"></button></div>'+
      '<nav class="hfp-chapters" aria-label="影片章节"></nav><span class="hfp-sr" aria-live="polite" data-fp-announcement></span>';
    container.replaceChildren(root);
    const $=s=>root.querySelector(s), screen=$('[data-film-screen]'),stage=$('[data-film-stage]'),slider=$('[data-film-seek]'),
          clock=$('[data-film-clock]'),caption=$('[data-fp-caption]'),shotTitle=$('[data-fp-shot-title]'),index=$('[data-fp-shot-index]'),
          toggle=$('.hfp-toggle'),soundButton=$('.hfp-sound'),announce=$('[data-fp-announcement]');
    $('[data-fp-title]').textContent=title;
    const chapters=cuts.map((id,n)=>({s:shots.find(s=>s.id===id)||shots[Math.min(n,shots.length-1)],label:chapterNames[n]}));
    const nav=$('.hfp-chapters'),marks=$('.hfp-marks');
    for(const [n,ch] of chapters.entries()){
      const b=doc.createElement('button');b.type='button';b.dataset.filmStep=String(n+1);
      b.innerHTML='<span class="hfp-chapter-t">'+fmt(ch.s.start)+'</span><span>'+ch.label+'</span>';b.title='定位至'+ch.label;nav.append(b);
      if(ch.s.start>0){const mark=doc.createElement('i');mark.style.left=(100*ch.s.start/script.duration)+'%';marks.append(mark);}
    }
    slider.max=String(msTotal);$('[data-fp-duration]').textContent=fmt(script.duration);
    const world=host.LimuFilmWorld.mount(stage);
    const info={width:stage.clientWidth,height:stage.clientHeight,reduced:reduce.matches};
    // The visual clock is always authoritative, including when the optional audio file is loading.
    let time=0,base=0,baseNow=0,raf=0,playing=false,resumeOnShow=false,dead=false,ended=false;
    let audio=null,soundOn=false,audioRequest=0,audioFailure=false,lastAudioClock=0;
    let shotId='',oldChapter=-1,lastSecond=-1,displayedTick=-1,transportKey='';
    function position(){return playing?Math.max(0,Math.min(msTotal,base+win.performance.now()-baseNow)):time;}
    function refreshInfo(){
      const r=stage.getBoundingClientRect();
      info.width=r.width||stage.clientWidth;info.height=r.height||stage.clientHeight;info.reduced=reduce.matches;
    }
    function chapterAt(sec){let n=0;for(let i=1;i<chapters.length;i++)if(sec>=chapters[i].s.start)n=i;return n;}
    function paint(ms){
      time=Math.max(0,Math.min(msTotal,ms));const sec=time/1000;
      const shot=shots.find(s=>sec>=s.start&&sec<s.end)|| (sec>=lastShot.end?lastShot:shots[0]);
      if(shot.id!==shotId){
        shotId=shot.id;const chosen=shots.indexOf(shot);
        screen.dataset.filmShot=shot.id;root.dataset.filmShot=shot.id;
        shotTitle.textContent=shot.title||'';
        index.textContent=String(chosen+1).padStart(2,'0')+' / '+String(shots.length).padStart(2,'0');
      }
      // A subtitle stays readable for the whole spoken phrase. Typing belongs to the actors.
      const words=shot.cues?.findLast(c=>sec>=c[0])?.[1]||shot.caption||shot.voice||'';
      if(caption.textContent!==words)caption.textContent=words;
      const ch=chapterAt(sec);
      if(ch!==oldChapter){oldChapter=ch;root.dataset.filmChapter=String(ch+1);
        Array.from(nav.children).forEach((b,i)=>{if(i===ch)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});}
      const whole=Math.floor(sec);
      if(whole!==lastSecond){lastSecond=whole;clock.textContent=fmt(sec)+' / '+fmt(script.duration);slider.setAttribute('aria-valuetext',fmt(sec)+'，共 '+fmt(script.duration));}
      screen.dataset.filmTimeMs=String(Math.round(time));
      if(Math.floor(time/100)!==displayedTick||!playing){displayedTick=Math.floor(time/100);slider.value=String(Math.round(time));slider.style.setProperty('--fp-progress',(100*time/msTotal)+'%');}
      world.render(sec,info);
    }
    function controls(){
      root.dataset.playing=String(playing);screen.dataset.filmEnded=String(ended);root.dataset.filmReduced=String(reduce.matches);
      const src=resolveSource(opts),key=[playing,ended,soundOn,!!src,audioFailure].join('/');
      if(key===transportKey)return;transportKey=key;
      const label=playing?'暂停':ended?'从头播放':'播放';
      toggle.dataset.filmAction=playing?'pause':'play';toggle.setAttribute('aria-label',label);toggle.title=label;toggle.innerHTML=icon(playing?'pause':'play',15)+'<span>'+label+'</span>';
      const audioLabel=!src?'静音字幕演示（新版配音文案已同步）':audioFailure?'重新开启旁白':soundOn?'关闭旁白':'开启旁白';
      soundButton.disabled=!src;soundButton.setAttribute('aria-pressed',String(soundOn));soundButton.setAttribute('aria-label',audioLabel);soundButton.title=audioLabel;
      soundButton.innerHTML=icon(soundOn?'sound':'mute',16)+'<span>'+(!src?'静音字幕版':soundOn?'旁白开启':'旁白关闭')+'</span>';
    }
    function makeAudio(){
      if(audio)return audio;
      const src=resolveSource(opts);if(!src)return null;
      audio=doc.createElement('audio');audio.preload='none';audio.src=src;
      audio.addEventListener('loadedmetadata',metadata);
      audio.addEventListener('error',soundError);return audio;
    }
    function matchAudio(force=false){
      if(!audio||!soundOn)return;
      const sec=position()/1000,limit=Number.isFinite(audio.duration)?audio.duration:Infinity;
      if(force||Math.abs(audio.currentTime-sec)>.36){try{audio.currentTime=Math.max(0,Math.min(sec,limit));}catch(_){/* metadata may not be available yet */}}
    }
    function metadata(){if(!dead&&soundOn)matchAudio(true);}
    function soundError(){if(dead||!soundOn)return;audioFailure=true;soundOn=false;audioRequest++;audio?.pause();controls();announce.textContent='旁白暂时无法播放，影片和字幕将继续。';}
    function startAudio(){
      if(!soundOn||!playing||doc.hidden)return;
      const el=makeAudio();if(!el)return;
      const token=++audioRequest;matchAudio(true);
      try{const promise=el.play();if(promise?.catch)promise.catch(()=>{if(token===audioRequest&&!dead&&playing&&soundOn)soundError();});}catch(_){if(token===audioRequest)soundError();}
    }
    function stopAudio(){audioRequest++;audio?.pause();}
    function frame(){
      raf=0;if(!playing||dead)return;
      const ms=position();
      if(ms>=msTotal){playing=false;ended=true;resumeOnShow=false;time=msTotal;paint(msTotal);stopAudio();controls();return;}
      paint(ms);
      if(soundOn&&ms-lastAudioClock>1200){lastAudioClock=ms;matchAudio();}
      raf=win.requestAnimationFrame(frame);
    }
    function halt(manual){
      if(dead)return;
      const ms=position();if(raf)win.cancelAnimationFrame(raf);raf=0;playing=false;if(manual)resumeOnShow=false;
      stopAudio();paint(ms);controls();
    }
    function resume(restart=false){
      if(dead)return;
      if(restart||ended){time=0;ended=false;lastAudioClock=0;paint(0);}
      if(playing&&!restart)return;
      if(raf)win.cancelAnimationFrame(raf);raf=0;
      if(doc.hidden){playing=false;resumeOnShow=true;controls();return;}
      resumeOnShow=false;base=time;baseNow=win.performance.now();playing=true;
      startAudio();controls();raf=win.requestAnimationFrame(frame);
    }
    function seek(ms){
      if(dead||typeof ms!=='number'||!Number.isFinite(ms))return;
      if(raf)win.cancelAnimationFrame(raf);raf=0;playing=false;resumeOnShow=false;stopAudio();
      const clamped=Math.max(0,Math.min(msTotal,ms));ended=clamped===msTotal;lastAudioClock=clamped;refreshInfo();paint(clamped);matchAudio(true);controls();
    }
    function setSound(){
      if(!resolveSource(opts))return;
      if(soundOn){soundOn=false;stopAudio();}else{soundOn=true;audioFailure=false;const el=makeAudio();if(el){if(el.error)el.load();if(playing)startAudio();else matchAudio(true);}}
      controls();
    }
    function visibility(){
      if(dead)return;
      if(doc.hidden){if(playing){resumeOnShow=true;halt(false);}}
      else if(resumeOnShow){resumeOnShow=false;resume();}
    }
    function resize(){if(dead)return;refreshInfo();paint(position());controls();}
    const observer=typeof win.ResizeObserver==='function'?new win.ResizeObserver(resize):null;
    observer?.observe(stage);if(!observer)win.addEventListener('resize',resize);
    function click(ev){
      const b=ev.target.closest?.('button');if(!b||!root.contains(b))return;
      if(b.dataset.filmStep){const ch=chapters[Number(b.dataset.filmStep)-1];if(ch){const was=playing;seek(ch.s.start*1000);if(was)resume();}return;}
      const action=b.dataset.filmAction;
      if(action==='pause')halt(true);else if(action==='play')resume();else if(action==='replay')resume(true);else if(action==='sound')setSound();
    }
    let dragWas=false,scrubbing=false;
    function beginScrub(){if(scrubbing)return;scrubbing=true;dragWas=playing;if(playing)halt(true);}
    function scrub(){const target=Number(slider.value);if(!scrubbing)beginScrub();seek(target);}
    function finishScrub(){if(!scrubbing)return;scrubbing=false;const shouldPlay=dragWas;dragWas=false;if(shouldPlay&&!ended)resume();}
    function rangeKey(ev){
      if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(ev.key))beginScrub();
    }
    function destroy(){
      if(dead)return;dead=true;if(raf)win.cancelAnimationFrame(raf);raf=0;stopAudio();
      if(audio){audio.removeEventListener('loadedmetadata',metadata);audio.removeEventListener('error',soundError);audio.removeAttribute('src');audio.load();}
      observer?.disconnect();if(!observer)win.removeEventListener('resize',resize);
      reduce.removeEventListener?.('change',resize);doc.removeEventListener('visibilitychange',visibility);
      root.removeEventListener('click',click);slider.removeEventListener('pointerdown',beginScrub);slider.removeEventListener('input',scrub);
      slider.removeEventListener('change',finishScrub);win.removeEventListener('pointerup',finishScrub);win.removeEventListener('pointercancel',finishScrub);
      slider.removeEventListener('keydown',rangeKey);slider.removeEventListener('keyup',finishScrub);slider.removeEventListener('blur',finishScrub);
      world.destroy?.();owners.delete(container);owners.delete(root);owners.delete(screen);root.remove();
    }
    root.addEventListener('click',click);slider.addEventListener('pointerdown',beginScrub);slider.addEventListener('input',scrub);
    slider.addEventListener('change',finishScrub);win.addEventListener('pointerup',finishScrub);win.addEventListener('pointercancel',finishScrub);
    slider.addEventListener('keydown',rangeKey);slider.addEventListener('keyup',finishScrub);slider.addEventListener('blur',finishScrub);
    doc.addEventListener('visibilitychange',visibility);reduce.addEventListener?.('change',resize);
    const player={start:()=>resume(true),destroy,seek,pause:()=>halt(true),getTime:position};
    owners.set(container,player);owners.set(root,player);owners.set(screen,player);
    refreshInfo();paint(0);resume();return player;
  }
  host.LimuHomeStory={mount,forElement};
})(window);

