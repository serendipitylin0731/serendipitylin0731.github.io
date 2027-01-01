// One reversible playhead drives the coastal dolly, projections of the
// nearby landmarks, and legibility of the article above the water.
(() => {
  const sky=document.querySelector('.firmament');
  const shots=[...sky.querySelectorAll('[data-shot]')];
  const order=shots.map(shot=>shot.dataset.shot);
  const lengths=[2820,2860,2560,2670,2170,2380,3010];
  const beats={
    top:['.hero-copy','.hero-recommendations','.scroll-cue'],
    about:['.section-heading','.intro-copy','.about-aside'],
    journey:['.section-heading','.timeline-frame','.figure-hint, .timeline-details'],
    projects:['.section-heading','.project-overview, .catalog-page'],
    beyond:['.section-heading','.beyond-games','.strongest','.favorites'],
    pastimes:['.section-heading','.arts','.sports'],
    contact:['.contact-copy','.contact-methods','.contact-repos']
  };
  const clamp=(t,a=0,b=1)=>Math.min(b,Math.max(a,t));
  function smooth(lo,hi,x) {
    const t=clamp((x-lo)/(hi-lo));
    return t*t*(3-2*t);
  }
  // Spend most of the shot coasting. At either end both acceleration and
  // velocity go to zero. Do not stop at intermediate stations on a jump.
  function dolly(t) {
    const e=.267;
    const ramp=x=>(x-e*Math.sin(Math.PI*x/e)/Math.PI)*.5/(1-e);
    return t<e?ramp(t):t>1-e?1-ramp(1-t):(t-e*.5)/(1-e);
  }

  // A cold browser can pause while rasterising the next article. Shift
  // all of its compositor timelines together on the next delivered frame
  // so neither the camera nor the lettering jumps ahead. Never slow normal
  // refresh rates or keep extending a shot on a persistently slow device.
  function frameClock(leader,players,duration){
    let previous=0;
    let allowance=Math.min(540,duration*.25);
    return ()=>{
      let elapsed=leader.currentTime??0;
      const gap=elapsed-previous;
      if(gap>50&&allowance>0&&elapsed<duration&&leader.startTime!==null){
        const shift=Math.min(allowance,gap-34);
        for(const animation of players){
          if(animation.startTime!==null&&animation.playState==='running')animation.startTime+=shift;
        }
        elapsed=leader.currentTime;
        allowance-=shift;
      }
      previous=elapsed;
      return elapsed;
    };
  }

  let trip;
  function finish() {
    if(!trip)return;
    const {players,layers,done,install}=trip;
    trip=null;
    for(const player of players){
      player.onfinish=null;
      player.cancel();
    }
    for(const layer of layers)layer.classList.remove('in-transit');
    if(install){
      install();
      window.skyStage?.inspect(null);
    }else window.skyStage?.settle();
    done?.();
  }

  // Move in and out of the workshop along the same optical axis. Replace
  // the contents only at the transparent frame, with the island still live.
  function browse({panel,from,to,commit,done}){
    finish();
    const outMs=170,inMs=310;
    const direction=Math.sign(to-from);
    const players=[];
    const still={opacity:1,transform:'translate3d(0,0,0) scale(1)'};
    const edge=side=>({opacity:0,transform:'translate3d(0,'+(-side*14)+'px,0) scale('+(1+side*.032)+')'});
    const exit=panel.animate([still,edge(direction)],{
      duration:outMs,easing:'cubic-bezier(.42,0,.82,.66)',fill:'both'
    });
    players.push(exit);
    let entry,entryTime,installed=false;
    function install(){
      if(installed)return;
      installed=true;
      commit();
    }
    const progress=()=>{
      const elapsed=entry?outMs+entryTime():exit.currentTime;
      return from+(to-from)*smooth(0,outMs+inMs,elapsed);
    };
    trip={players,layers:[],install,done};
    window.skyStage?.inspect(progress);
    exit.onfinish=()=>{
      if(trip?.players!==players)return;
      install();
      entry=panel.animate([edge(-direction),still],{
        duration:inMs,easing:'cubic-bezier(.16,.72,.23,1)',fill:'both'
      });
      entryTime=frameClock(entry,[entry],inMs);
      players.push(entry);
      exit.cancel();
      entry.onfinish=()=>{if(trip?.players===players)finish();};
    };
  }

  // If a link interrupts the native mobile scroll, begin the next shot at
  // the exact fractional position the reader is seeing.
  function release() {
    const at=trip?.manual?trip.position():undefined;
    finish();
    return at;
  }

  function travel({from,to,leaving,entering,offset=null,manual=false,done,origin}) {
    finish();
    const source=order.indexOf(from),end=order.indexOf(to);
    const start=origin??source;
    if(source<0||end<0||source===end||!Element.prototype.animate){done?.();return;}
    const layers=[shots[source],shots[end]];
    for(const layer of layers)layer.classList.add('in-transit');
    let span=end-start;
    if(Math.abs(span)>order.length/2)span-=Math.sign(span)*order.length;
    const stops=Math.round(Math.abs(span));
    const duration=stops<=1?Math.max(1,lengths[span>0?source:end]*Math.sqrt(Math.abs(span))):stops===2?3420:3940;
    const players=[];
    const route=t=>manual?t:dolly(t);
    function play(el,sample) {
      if(!el)return;
      const keys=Array.from({length:61},(_,i)=>sample(i/60));
      const player=el.animate(keys,{duration,fill:'both'});
      if(manual)player.pause();
      players.push(player);
    }
    const endFade=stops===1?.278:.195;
    const fade=t=>1-smooth(.018,endFade,t);
    play(document.querySelector('.ambient-background'),t=>({
      opacity:(from==='top'?1:.68)*fade(t)+(to==='top'?1:.68)*fade(1-t)
    }));
    const clock=players[0];
    const elapsed=frameClock(clock,players,duration);
    const progress=manual?()=>clock.effect.getComputedTiming().progress??0:
      ()=>route(clamp(elapsed()/duration));
    window.skyStage?.travel({source:from,destination:to,start,span,progress,manual});
    if(!manual)for(const selector of ['.site-header','.deck-rail']){
      play(document.querySelector(selector),t=>({opacity:Math.max(fade(t),fade(1-t))}));
    }

    layers.forEach((layer,i)=>{
      const name=layer.dataset.shot;
      const panel=i?entering:leaving;
      const index=i?end:source;
      const shade=layer.querySelector('.shot-shade');
      play(shade,t=>({opacity:manual?(i?t:1-t):1-smooth(.054,endFade+.092,i?1-t:t)}));
      if(manual)return;
      const base=offset&&!i?offset:{x:0,y:0};
      const section=document.getElementById(name);
      // The three landing lights are projected into the viewport every
      // frame. Move only the byline here or they would travel twice.
      const pinned=name==='top'&&sky.classList.contains('has-world');
      if(pinned)play(panel,t=>({opacity:fade(i?1-t:t)}));
      // Move the article in the same direction and perspective as its
      // landmark. Let faster foreground cards leave a little earlier.
      play(pinned?section.querySelector('.hero-copy'):panel,t=>{
        const f=i?1-t:t;
        const u=f>endFade?route(i?1-endFade:endFade):route(t);
        const place=start+span*u;
        const [dx,dy,z]=window.skyStage?.offset(index,place,i?end:start)||
          [((i?1:0)-u)*span*innerWidth*.44,0,1];
        const x=base.x+clamp(dx*.81,-innerWidth*.22,innerWidth*.22);
        const y=base.y+clamp(dy*.59,-innerHeight*.093,innerHeight*.093);
        const scale=clamp(1+(z-1)*.51,.94,1.076);
        return {opacity:pinned?1:fade(f),transform:'translate3d('+x+'px,'+y+'px,0) scale('+scale+')'};
      });
      beats[name].forEach((selector,n)=>{
        if(pinned&&selector!=='.scroll-cue')return;
        for(const el of section.querySelectorAll(selector)){
          play(el,t=>{
            const q=(i?1-t:t)/endFade;
            const k=1-smooth(.03,.99-.098*n,q);
            return {opacity:k,translate:((1-k)*n*9*(i?1:-1)*Math.sign(span))+'px '+(1-k)*n*6+'px'};
          });
        }
      });
    });
    trip={players,layers,done,manual,duration,position:()=>start+span*progress()};
    if(!manual)clock.onfinish=()=>{if(trip?.players===players)finish();};
  }

  function scrub(p) {
    if(trip&&!trip.manual)return;
    if(p<=0||p>=1){finish();return;}
    if(!trip)travel({from:'about',to:'journey',manual:true});
    if(trip)for(const player of trip.players)player.currentTime=p*trip.duration;
  }
  window.sceneTravel={travel,browse,finish,release,scrub};
})();
