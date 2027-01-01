// The island is the navigation surface. Keep the real HTML links, controls
// and reading order intact when the GPU, input method or viewport changes.
(() => {
  const root=document.documentElement;
  const find=(selector,parent=document)=>parent.querySelector(selector);
  const all=(selector,parent=document)=>[...parent.querySelectorAll(selector)];
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
  const ease=t=>t*t*(3-2*t);
  const lang=(zh,en)=>root.lang==='en'?en:zh;
  const projects=find('#projects');
  const reader=projects.closest('.story-page-scroll');
  const recommendations=find('.recommendation-links');
  const timeline=find('.timeline-frame');
  // Build both versions from the same dated text and the original links.
  // No separate document, link map or rasterized type in the rail view.
  const line=find('.rail-line',timeline);
  const survey='<svg class="rail-survey" viewBox="-103 -55 206 110" aria-hidden="true">'+
    '<path class="survey-compass" d="M0-52V52M-94 0H94M-70-32L70 32M-70 32L70-32"/>'+
    '<ellipse rx="85" ry="45"/><ellipse rx="89" ry="47" stroke-dasharray=".5 3"/>'+
    '<path class="survey-track"/><path class="survey-inner" transform="scale(.88)"/>'+
    '<path class="survey-star" d="M0-11L2-2 12 0 2 2 0 11 -2 2 -12 0 -2-2Z"/>'+
    '<g class="map-engine"><circle r="6" opacity=".27"/><circle r="2.8"/></g></svg>';
  for(const source of all('.timeline-details > [data-lang]')){
    const english=source.dataset.lang==='en';
    const [enrolment,awards,practice]=all('p',source);
    const names=all('a',enrolment);
    const dates=enrolment.textContent.match(/\d{4}\.\d\d/g);
    const stations=Array.from({length:4},(_,i)=>{
      const links=names.slice(i,i===3?undefined:i+1).map(a=>a.outerHTML).join(' · ');
      return '<div class="school-stop"><strong>'+links+'</strong><time>'+dates[i*2]+' — '+
        (dates[i*2+1]||(english?'Present':'至今'))+'</time></div>';
    });
    const events=awards.textContent.split(/[;；]\s*(?=\d{4}\.)/);
    const items=events.map(text=>{
      const date=text.slice(0,7);
      const ranks=[/一等奖|first prize/i,/二等奖|second prize/i,/三等奖|third prize/i];
      const medals=ranks.map((rank,i)=>rank.test(text)?'<i aria-hidden="true" class="medal place-'+i+'">'+(i+1)+'</i>':'').join('');
      return '<div class="rail-stop"><time>'+date+'</time><p>'+text.slice(8).replace(/[。.]\s*$/,'')+
        '</p><span class="medals">'+medals+'</span></div>';
    });
    const work=all('li a',source).map((a,i)=>{
      const link=a.cloneNode(true);
      link.className='rail-stop practice-stop';
      link.innerHTML='<time>0'+(i+1)+' ↗</time><p>'+a.textContent+'</p>';
      return link.outerHTML;
    });
    const strip=document.createElement('div');
    strip.className='rail-strip';
    strip.dataset.lang=source.dataset.lang;
    strip.innerHTML='<div class="rail-schools">'+stations.join('')+
      '<div class="school-stop"><strong>'+practice.textContent+'</strong></div></div>'+
      '<div class="rail-events"><div class="survey">'+survey+
      '<span>'+(english?'Competition awards':'竞赛获奖')+'</span></div>'+items.join('')+work.join('')+'</div>';
    line.append(strip);
  }
  const tracks=all('.survey-track,.survey-inner',line);
  const trains=all('.map-engine',line);
  // The engraved, simplified alignment also works before WebGL starts.
  for(const track of tracks)track.setAttribute('d','M0 26Q34 26 51 18C85 1 79 -25 50 -24Q19 -24 0 -27C-64 -29 -71 26 0 26Z');
  let route;
  function surveyTrain(plan){
    if(!plan)return;
    if(route!==plan){
      route=plan;
      for(const track of tracks)track.setAttribute('d',plan.path);
    }
    const p=plan.train.position;
    const move='translate('+p.x.toFixed(2)+' '+(p.z*.51).toFixed(2)+')';
    trains[lang(0,1)].setAttribute('transform',move);
  }

  const dots=all('.featured-carousel .carousel-dot');
  const methods=all('.contact-methods li');
  const homeReader=find('#top').closest('.story-page-scroll');
  const aboutReader=find('#about').closest('.story-page-scroll');
  const fairReader=find('#beyond').closest('.story-page-scroll');
  const stageReader=find('#pastimes').closest('.story-page-scroll');
  const contactReader=find('#contact').closest('.story-page-scroll');
  const departure=document.createElement('a');
  departure.className='departure';
  departure.href='#journey';
  departure.innerHTML='<time></time><span data-lang="zh">成长足迹</span><span data-lang="en">Milestones</span><span aria-hidden="true">↗</span>';
  find('.about-aside').prepend(departure);
  const dial=find('time',departure);
  // The Minhang display and the hands on the tower use one clock. China
  // Standard Time is UTC+08:00, independent of the viewer's time zone.
  const chinaMillis=()=>Date.now()+8*3600000;
  const clock=()=>chinaMillis()%86400000/1000;
  const year=find('#year');
  function readClock(){
    const stamp=new Date(chinaMillis()).toISOString().slice(0,19);
    dial.dateTime=stamp+'+08:00';
    dial.textContent=stamp.slice(11);
    if(year.textContent!==stamp.slice(0,4))year.textContent=stamp.slice(0,4);
  }
  let clockTimer;
  function syncClock(){
    clearTimeout(clockTimer);
    const running=!document.hidden&&['about','contact'].includes(root.dataset.view);
    if(running||!dial.dateTime)readClock();
    if(!running)return;
    clockTimer=setTimeout(syncClock,1000-Date.now()%1000);
  }
  syncClock();
  document.addEventListener('visibilitychange',syncClock);
  const visit={feature:0,fair:0,encore:0,line:0,bearing:0,shelf:0,mooring:-1};
  let active=false,focus=0,drawLayout=true,scroll=reader.scrollTop,cover=false;
  const tween={};
  const ms=(key,to,length)=>{
    if(tween[key]?.to===to)return;
    tween[key]={from:visit[key],to,length,elapsed:0};
    if(!active)visit[key]=to;
  };

  // The controls are tiny, transparent hit areas on the models. Each has
  // a normal HTML equivalent for keyboard users and the static site.
  const chart=document.createElement('div');
  chart.className='island-chart';
  chart.hidden=true;
  document.body.append(chart);
  const groups=all('.sky-shot').map(()=>[]);
  const stops=groups.length;
  function hit(stop,name,r,label,choose){
    const el=document.createElement('button');
    el.type='button';
    el.className='model-key key-'+name.replace(/\d+$/,'');
    el.dataset.landmark=name;
    el.tabIndex=-1;
    el.hidden=true;
    const hint=document.createElement('span');
    hint.className='key-hint';
    hint.setAttribute('aria-hidden','true');
    el.append(hint);
    el.addEventListener('click',choose);
    chart.append(el);
    groups[stop].push({name,r,el,label,hint});
    return el;
  }
  hit(0,'airship',3.25,()=>lang('关于我','About me'),()=>find('.scroll-cue').click());
  hit(1,'clock',3.56,()=>lang('成长足迹','Milestones'),()=>find('.main-nav [href="#journey"]').click());
  hit(3,'workshop',3,()=>lang('下一个精选项目','Next featured project'),()=>find('.carousel-arrow-next').click());
  const sockets=dots.map((dot,i)=>hit(3,'orbit'+i,1.38,()=>dot.getAttribute('aria-label'),()=>dot.click()));
  hit(4,'wheel',2.55,()=>lang('点亮摩天轮','Light up the wheel'),()=>visit.fair++);
  hit(5,'drum',1.7,()=>lang('点亮舞台','Light up the stage'),()=>visit.encore++);
  hit(6,'lantern',3.4,()=>lang('切换联系方式','Next contact method'),()=>selectSignal((focus+1)%methods.length));
  const labels=()=>{
    for(const {el,label,hint} of groups.flat()){
      const text=label();
      if(hint.textContent===text)continue;
      el.setAttribute('aria-label',text);
      hint.textContent=text;
    }
  };
  function featured(){
    const index=Math.max(0,dots.findIndex(el=>el.hasAttribute('aria-current')));
    if(!Number(projects.dataset.depth))ms('feature',index,.78);
    sockets.forEach((el,i)=>el.classList.toggle('lit',i===index));
    find('.featured-carousel').style.setProperty('--feature-index',index);
    const count=find('.feature-count');
    if(count)count.textContent=String(index+1).padStart(2,'0')+' / '+String(dots.length).padStart(2,'0');
    labels();
  }
  const count=document.createElement('span');
  count.className='feature-count';
  count.setAttribute('aria-hidden','true');
  find('.carousel-bar').append(count);
  new MutationObserver(featured).observe(find('.carousel-dots'),{subtree:true,attributes:true,attributeFilter:['aria-current','aria-label']});
  featured();

  // The full photo opens over the wheel, away from the links. Reuse the
  // decoded thumbnail and let the projected hub carry it as the eye moves.
  const album=find('#tracks');
  const preview=document.createElement('figure');
  preview.className='track-preview';
  preview.setAttribute('aria-hidden','true');
  find('#beyond').append(preview);
  const dismiss=()=>preview.classList.remove('shown');
  function showTrack(event){
    if(event.pointerType==='touch')return;
    const item=event.target.closest('.track');
    if(!item)return;
    const caption=document.createElement('figcaption');
    for(const name of all('span',item))caption.append(name.cloneNode(true));
    preview.replaceChildren(find('img',item).cloneNode(),caption);
    preview.classList.add('shown');
  }
  album.addEventListener('pointerover',showTrack);
  album.addEventListener('focusin',showTrack);
  album.addEventListener('pointerleave',dismiss);
  album.addEventListener('focusout',dismiss);
  album.addEventListener('keydown',event=>{if(event.key==='Escape')dismiss();});
  fairReader.addEventListener('scroll',dismiss,{passive:true});

  let cards=[],turns=0,berths='';
  function setMooring(i){
    visit.mooring=i;
    ms('bearing',turns*Math.PI+(i<0?0:(1-i)*.98),.66);
  }
  function moorings(){
    cards=all('.recommendation-card',recommendations);
    berths='';
    setMooring(-1);
    cards.forEach((el,i)=>{
      const pin=document.createElement('span');
      pin.className='mooring';
      pin.setAttribute('aria-hidden','true');
      el.append(pin);
      el.addEventListener('pointerenter',()=>setMooring(i));
      el.addEventListener('pointerleave',()=>setMooring(-1));
      el.addEventListener('focus',()=>setMooring(i));
      el.addEventListener('blur',()=>setMooring(-1));
    });
  }
  moorings();
  new MutationObserver(()=>{turns++;moorings();}).observe(recommendations,{childList:true});

  const signalPoints=[];
  let hold=false,cycle=0;
  function selectSignal(index){
    focus=index;
    cycle=0;
    methods.forEach((el,i)=>el.classList.toggle('receiving',i===index));
  }
  methods.forEach((item,index)=>{
    item.addEventListener('pointerenter',()=>{hold=true;selectSignal(index);});
    item.addEventListener('pointerleave',()=>{hold=false;});
    item.addEventListener('focusin',()=>{hold=true;selectSignal(index);});
    item.addEventListener('focusout',()=>{hold=false;});
    const value=find('.contact-method-value',item);
    if(value.tagName==='A')return;
    const button=document.createElement('button');
    button.type='button';
    button.className='contact-method-value copy-signal';
    button.textContent=value.textContent;
    value.replaceWith(button);
    const feedback=document.createElement('span');
    feedback.className='copy-message';
    feedback.setAttribute('role','status');
    item.append(feedback);
    let clear;
    button.onclick=async()=>{
      selectSignal(index);
      try{
        await navigator.clipboard.writeText(button.textContent);
        feedback.textContent=lang('已复制','Copied');
      }catch{
        const selection=getSelection();
        selection.removeAllRanges();
        selection.selectAllChildren(button);
        feedback.textContent=lang('已选中','Selected');
      }
      clearTimeout(clear);
      clear=setTimeout(()=>{feedback.textContent='';},1900);
    };
  });
  selectSignal(0);
  function invalidate(){drawLayout=true;}
  const layout=new ResizeObserver(invalidate);
  for(const el of [projects,...methods,find('.hero'),timeline])layout.observe(el);
  new MutationObserver(invalidate).observe(find('#main'),{attributes:true,attributeFilter:['class']});
  find('.project-overview').addEventListener('animationend',invalidate);
  window.addEventListener('resize',invalidate);
  new MutationObserver(()=>{
    labels();
    invalidate();
    syncClock();
    dismiss();
  }).observe(root,{attributes:true,attributeFilter:['lang','data-view']});
  for(const scroller of [homeReader,contactReader,aboutReader,fairReader,stageReader])scroller.addEventListener('scroll',invalidate,{passive:true});
  function readShelf(){
    if(!Number(projects.dataset.depth)){
      scroll=reader.scrollTop;
      root.classList.toggle('shelf-open',scroll>innerHeight*.29);
    }
    invalidate();
  }
  function exhibit(){
    const depth=Number(projects.dataset.depth);
    if(depth===1){
      const screen=find('.catalog-projector',projects);
      if(screen&&!screen.hidden)ms('feature',Number(screen.dataset.position)*(dots.length-1),.55);
    }else if(!depth)featured();
    invalidate();
  }
  new MutationObserver(()=>{
    readShelf();
    exhibit();
  }).observe(projects,{attributes:true,attributeFilter:['data-depth']});
  projects.addEventListener('catalog:project',exhibit);
  exhibit();
  reader.addEventListener('scroll',readShelf,{passive:true});
  const track=()=>{
    visit.lineTarget=timeline.scrollLeft/Math.max(1,timeline.scrollWidth-timeline.clientWidth);
  };
  timeline.addEventListener('scroll',track,{passive:true});
  new ResizeObserver(track).observe(line);
  track();
  function aim(){
    for(const [i,item] of methods.entries()){
      const r=item.getBoundingClientRect();
      signalPoints[i]={x:r.left/innerWidth,y:(r.top+Math.min(32,r.height*.38))/innerHeight};
    }
  }
  const plates=all('.featured-carousel .project-art');
  function frameScreen(){
    // All frames share their glass. Sample a stationary one while the
    // displayed slide turns, so a scroll cannot skew the projector.
    const plate=Number(projects.dataset.depth)?find('.catalog-page .glass-plate',projects):
      plates.find(el=>!el.getAnimations().length)||plates[0];
    if(!plate){visit.plate=null;return;}
    const r=plate.getBoundingClientRect();
    visit.plate=r.width&&r.top>0?
      {x:r.left/innerWidth,right:r.right/innerWidth,y:r.top/innerHeight}:null;
  }
  const approach=(from,to,dt,speed)=>{
    const d=to-from;
    return Math.abs(d)<.0002?to:from+d*(1-Math.exp(-speed*dt));
  };
  function advance(dt,at,travelling){
    for(const key in tween){
      const t=tween[key];
      t.elapsed+=dt;
      visit[key]=t.from+(t.to-t.from)*ease(clamp(t.elapsed/t.length));
      if(t.elapsed>=t.length)delete tween[key];
    }
    visit.line=approach(visit.line,visit.lineTarget,dt,6);
    visit.shelf=approach(visit.shelf,clamp(scroll/innerHeight),dt,8);
    visit.pulse=tween.feature?Math.sin(Math.PI*tween.feature.elapsed/tween.feature.length):0;
    const stop=(at+stops)%stops;
    // Read the landing rectangles during the short visible part of a
    // camera move. Once parked there are no per-frame DOM measurements.
    if(drawLayout||travelling){
      if(Math.abs(stop-3)<.14)frameScreen();
      if(Math.abs(stop-6)<.48)aim();
      cover=(stop===0&&homeReader.scrollTop>10)||(stop===1&&aboutReader.scrollTop>40)||
        (stop===4&&fairReader.scrollTop>40)||(stop===5&&stageReader.scrollTop>40)||
        (stop===6&&contactReader.scrollTop>30);
      drawLayout=travelling;
    }
    if(Math.abs(stop-6)<.48){
      if(!hold&&!travelling&&(cycle+=dt)>5.7)selectSignal((focus+1)%methods.length);
      const goal=signalPoints[focus];
      if(goal){
        const v=visit.signal||(visit.signal={...goal});
        v.x=travelling?goal.x:approach(v.x,goal.x,dt,6.8);
        v.y=travelling?goal.y:approach(v.y,goal.y,dt,6.8);
      }
    }
    return visit;
  }

  let showing=-1;
  const used=new WeakMap();
  function pin(el,p,w,h,size){
    // The browser stretches the last rendered frame during a resize. Use
    // its coordinate system until the new camera projection is ready.
    const next=[Math.round(p.x*w*4)*25/w,Math.round(p.y*h*4)*25/h,Math.round(size)];
    const old=used.get(el);
    if(old&&old.every((v,i)=>v===next[i]))return;
    el.style.setProperty('--x',next[0].toFixed(4)+'vw');
    el.style.setProperty('--y',next[1].toFixed(4)+'dvh');
    el.style.setProperty('--d',next[2]+'px');
    used.set(el,next);
  }
  function place(locate,at,w,h,travelling,depth,plan){
    if(at===2&&visit.line<.35)surveyTrain(plan);
    const index=Math.round(at+stops)%stops;
    const next=travelling||cover||index===3&&(depth>0||scroll>h*.08)||!active?-1:index;
    if(next!==showing){
      for(const {el} of groups[showing]||[])el.hidden=true;
      showing=next;
    }
    if(index===0&&Math.abs(at-Math.round(at/stops)*stops)<.24){
      const lights=cards.map((_,i)=>locate('pier'+i));
      // Size each label against the two neighbouring lamps once per
      // composition. The idle camera sway must never reflow its lines.
      if(!travelling&&berths!==w+'x'+h&&lights.every(Boolean)){
        berths=w+'x'+h;
        lights.forEach(({x},i)=>{
          const room=Math.min(x-(lights[i-1]?.x??-x),(lights[i+1]?.x??2-x)-x);
          cards[i].style.setProperty('--berth',Math.max(68,Math.floor(w*room)-12)+'px');
        });
      }
      lights.forEach((p,i)=>{
        if(!p||p.x<-.25||p.x>1.25)return;
        pin(cards[i],p,w,h,6*p.unit*h);
      });
    }
    if(showing<0)return;
    for(const {el,r,name} of groups[showing]){
      const p=locate(name);
      const hidden=!p||p.x<.02||p.x>.98||p.y<.08||p.y>.94||
        (index===3&&visit.plate&&p.y+.028>=visit.plate.y);
      if(el.hidden!==hidden)el.hidden=hidden;
      if(hidden)continue;
      if(name==='wheel'&&preview.classList.contains('shown'))pin(preview,p,w,h,0);
      pin(el,p,w,h,2*r*p.unit*h);
    }
  }
  function live(value){
    if(active===value)return;
    active=value;
    invalidate();
    chart.hidden=!value;
    root.classList.toggle('island-live',value);
  }
  window.island={advance,place,live,clock,count:dots.length};
})();
