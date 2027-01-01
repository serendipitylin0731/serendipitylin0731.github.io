// The renderer is mounted exactly once. Reading a page just parks the
// camera at a point on the coastal route. Water, the tram and all other
// motion keep the same clock, also on a direct jump or a return journey.
(() => {
  const root=document.documentElement;
  const sky=document.querySelector('.firmament');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const names=[...sky.querySelectorAll('[data-shot]')].map(el=>el.dataset.shot);
  const clips=[...document.querySelectorAll('video[data-scene]')];
  const projects=document.getElementById('projects');
  const canvas=document.createElement('canvas');
  canvas.className='live-sky';
  const pointer=[0,0],target=[0,0];
  const view=()=>root.dataset.view||'top';
  const resting=()=>Math.max(0,names.indexOf(view()));
  const distance=()=>trip?trip.start+trip.span*trip.progress():resting();
  const day=()=>Number(root.dataset.theme==='light');
  let trip,inspection,renderer,world,blocked=false,frame,last=0,time=0;
  let framing={};
  let flight,desired=0,w=0,h=0,crop=0;
  const anchors=[.714,.731,.65,.714,.527,.267];
  const portraitAnchors=[.511,.737,.627,.699,.715,.302];
  const small=(navigator.deviceMemory||8)<=4||Math.min(screen.width,screen.height)<480;
  const fixed=new URLSearchParams(location.search).get('quality')==='high';
  // Keep the output surface at display density. Only a camera travelling
  // between stops may use a smaller viewport inside the render target.
  let quality=0,movingPixels=Infinity,previous=0,scale=1;
  let adjust=false,warmup=2,headroom=0,retryAt=0;
  const timings=[];

  function measure(ms,now){
    // Every display refresh is eligible, including 90/120 Hz panels.
    // Exclude shader warm-up and isolated stalls such as switching tabs.
    if(!world||fixed||trip||inspection||ms<1)return;
    if(warmup){warmup--;return;}
    timings.push(ms);
    const overloaded=!quality&&timings.length===3&&timings.every(t=>t>45);
    if(!overloaded&&timings.length<12)return;
    timings.sort((a,b)=>a-b);
    const cost=overloaded?timings[1]:(timings[5]+timings[6])*.5;
    timings.length=0;
    if(!quality&&cost>20){
      quality=1;
      warmup=4;
      adjust=true;
    }
    if(!quality)return;
    // Reserve the full crop for reading, even after a long series of slow
    // frames. A single busy tab cannot ratchet down the next page forever.
    movingPixels=cost<=20?Infinity:Math.max(small?575000:786432,
      canvas.width*canvas.height*18/cost);
    if(cost>17.5)headroom=0;
    else if(!headroom)headroom=now;
    else if(now-headroom>5000&&now>=retryAt){
      quality=0;movingPixels=Infinity;headroom=0;warmup=6;
      retryAt=now+30000;
      adjust=true;
    }
  }

  function redraw(dt){
    time+=dt;
    const damp=1-Math.exp(-dt*2.76);
    for(let i=0;i<2;i++){
      const delta=target[i]-pointer[i];
      pointer[i]=Math.abs(delta)<.003?target[i]:pointer[i]+delta*damp;
    }
    if(world){
      const at=distance();
      const moving=trip&&dt>0?Math.min(1,Math.abs(at-previous)/dt*2.7):0;
      const targetScale=Math.min(1,Math.sqrt(movingPixels/(canvas.width*canvas.height)));
      // Ease the sampling density with camera speed. The page is sharp when
      // parked, including a finger held halfway along the mobile timeline.
      if(!trip)scale=1;
      else scale+=(1+moving*(targetScale-1)-scale)*(1-Math.exp(-dt*13));
      framing.rasterScale=scale>.995?1:scale;
      framing.parked=!trip&&!inspection&&pointer[0]===target[0]&&pointer[1]===target[1];
      framing.workshop=inspection?inspection():Number(projects.dataset.depth)||0;
      framing.visit=window.island?.advance(dt,at,!!trip||!!inspection);
      world.draw(time,at,day(),pointer,framing);
      window.island?.place(world.locate,at,w,h,!!trip,framing.workshop,world.plan);
      previous=at;
    }
    else if(flight)seek(distance());
  }

  function tick(now){
    frame=requestAnimationFrame(tick);
    const delay=now-last;
    if(delay<=0)return;
    measure(delay,now);
    last=now;
    if(adjust)prepare();
    redraw(Math.min(.11,delay*.001));
  }

  function prepare(){
    adjust=false;
    if(blocked||!window.Bay)return false;
    if(!renderer) {
      // Ask the browser for the discrete adapter on hybrid laptops. The
      // operating system still chooses the device, so keep adapting to it.
      const opts={alpha:false,antialias:false,powerPreference:'high-performance'};
      const gl=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts);
      if(!gl||(!gl.texStorage2D&&!gl.getExtension('OES_standard_derivatives'))){
        blocked=true;return false;
      }
      renderer=new THREE.WebGLRenderer({canvas,context:gl});
      sky.prepend(canvas);
      canvas.addEventListener('webglcontextlost',event=>{
        event.preventDefault();
        world?.dispose();world=null;
        refresh();
      });
      canvas.addEventListener('webglcontextrestored',refresh);
    }
    if(renderer.getContext().isContextLost())return false;
    // The light tier still covers a 1080p monitor and a 2× phone. Keep
    // high-density canvases within a finite multisampling memory budget.
    const pixels=fixed?(small?2700000:5760000):
      quality?(small?1450000:2304000):(small?2100000:4194304);
    const limit=Math.min(3840,renderer.capabilities.maxTextureSize);
    const density=Math.min(Math.max(1,devicePixelRatio),3,limit/Math.max(w,h),Math.sqrt(pixels/(w*h)));
    const x=Math.max(1,Math.round(w*density)),y=Math.max(1,Math.round(h*density));
    if(canvas.width!==x||canvas.height!==y)renderer.setSize(x,y,false);
    if(!world)world=Bay.make(renderer,small,()=>{
      const now=new Date();
      return now.getHours()*3600+now.getMinutes()*60+now.getSeconds()+now.getMilliseconds()*.001;
    },window.island?.count);
    world.quality(quality);
    return true;
  }

  // Browsers without a working graphics context scrub through a single
  // recording of this same orbit. The reel is never fetched in WebGL mode.
  function seek(at) {
    if(!flight)return;
    const phase=(at%names.length+names.length)%names.length;
    const a=Math.floor(phase),b=(a+1)%names.length,f=phase-a;
    const aim=i=>{
      const destination=i===5&&h<=715?.76:portraitAnchors[i];
      if(!crop&&i===0&&w/h<=4/3)return .70;
      return Math.min(1,Math.max(0,crop>0?
        (anchors[i]-crop*destination)/(1-crop):anchors[i]));
    };
    flight.style.objectPosition=(100*(aim(a)+(aim(b)-aim(a))*f*f*(3-2*f)))+'% 50%';
    if(!Number.isFinite(flight.duration))return;
    const count=names.length*48;
    desired=flight.duration*(Math.round(phase*48)%count)/count;
    if(!flight.seeking&&Math.abs(flight.currentTime-desired)>.012)flight.currentTime=desired;
  }
  function movie(active) {
    const src=skyAsset(day()?'coast-day':'coast','mp4');
    if(flight&&(!active||flight.dataset.reel!==src)){
      if(flight.src.startsWith('blob:'))URL.revokeObjectURL(flight.src);
      flight.removeAttribute('src');
      flight.load();
      flight.remove();
      flight=null;
      sky.classList.remove('has-reel');
    }
    if(!active||flight)return;
    const el=flight=document.createElement('video');
    el.dataset.reel=src;
    el.muted=el.playsInline=true;
    el.preload='auto';
    el.className='live-sky';
    el.addEventListener('loadedmetadata',()=>{
      if(flight===el)seek(distance());
    });
    const sync=()=>{
      if(flight!==el||el.seeking)return;
      if(Math.abs(el.currentTime-desired)>.012){el.currentTime=desired;return;}
      el.classList.add('ready');
      sky.classList.add('has-reel');
    };
    el.addEventListener('loadeddata',sync);
    el.addEventListener('seeked',sync);
    el.addEventListener('error',()=>{
      if(flight===el)sky.classList.remove('has-reel');
      el.classList.remove('ready');
    });
    sky.prepend(el);
    // Simple static servers can send 200 for a byte range. The video then
    // reports the full duration but its only seekable position is zero.
    // A local Blob gives the decoder random access in both directions.
    if(location.protocol==='file:')el.src=src;
    else fetch(src).then(response=>{
      if(!response.ok)throw Error('Missing orbit');
      return response.blob();
    }).then(blob=>{
      if(flight===el)el.src=URL.createObjectURL(blob);
    }).catch(()=>{ /* Keep the poster when offline. */ });
  }
  function cards() {
    const active=!reduced.matches&&!document.hidden&&view()==='top'&&!trip;
    for(const el of clips){
      if(active&&el.parentElement?.matches(':hover,:focus-visible')&&getComputedStyle(el).display!=='none'){
        if(!el.src)el.src=skyAsset(el.dataset.scene,'mp4');
        if(el.paused)el.play().catch(()=>{});
      }else el.pause();
    }
  }

  function refresh() {
    cancelAnimationFrame(frame);
    timings.length=0;
    headroom=0;
    cards();
    if(document.hidden)return;
    w=sky.clientWidth;h=sky.clientHeight;
    if(!w||!h)return;
    const stacked=getComputedStyle(sky).getPropertyValue('--stack-cover').trim()==='1';
    framing={...trip,viewportHeight:h,stacked};
    const animated=!reduced.matches;
    const live=animated&&prepare();
    if(!live){
      sky.style.setProperty('--plate','url('+poster(view(),day())+')');
      sky.style.setProperty('--aim',100*(portrait.matches?portraitAnchors:anchors)[resting()]+'%');
    }
    if(!live&&world){world.dispose();world=null;}
    movie(animated&&!live);
    if(flight)crop=stacked?Math.min(.98,w/(flight.clientHeight*5/3)):0;
    canvas.dataset.world=trip?trip.source+' '+trip.destination:view();
    if(animated)redraw(0);
    sky.classList.toggle('has-world',live);
    window.island?.live(live);
    if(live||trip&&animated){
      last=performance.now();
      frame=requestAnimationFrame(tick);
    }
  }
  window.skyStage={
    inspect(progress){
      inspection=progress;
      timings.length=0;
      headroom=0;
    },
    travel(move){trip=move;refresh();},
    settle(){trip=null;refresh();},
    offset(index,position,anchor=index){
      if(!world)return null;
      const a=world.project(index,anchor,w/h,{viewportHeight:h,stacked:framing.stacked,workshop:framing.workshop,visit:framing.visit});
      const b=world.project(index,position,w/h,framing);
      return [(b.x-a.x)*w,(b.y-a.y)*h,a.depth/b.depth];
    }
  };
  document.addEventListener('pointermove',event=>{
    if(event.pointerType==='touch')return;
    target[0]=event.clientX*2/innerWidth-1;
    target[1]=1-event.clientY*2/innerHeight;
  },{passive:true});
  document.addEventListener('pointerout',event=>{
    if(!event.relatedTarget)target[0]=target[1]=0;
  });
  new MutationObserver(records=>{
    if(!trip||records.some(r=>r.attributeName==='data-theme'))refresh();
  }).observe(root,{attributes:true,attributeFilter:['data-view','data-theme']});
  document.addEventListener('visibilitychange',refresh);
  reduced.addEventListener('change',refresh);
  let resize;
  window.addEventListener('resize',()=>{
    clearTimeout(resize);
    resize=setTimeout(refresh,110);
  });
  const links=document.querySelector('.recommendation-links');
  if(links){
    new MutationObserver(cards).observe(links,{childList:true});
    for(const event of ['pointerover','pointerout','focusin','focusout']){
      links.addEventListener(event,cards);
    }
  }
  refresh();
})();
