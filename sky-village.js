// A terraced port, seen both from the sea and over the roofs on the crane
// shot. Local materials tie the different rooflines together.
window.Bay && (window.Bay.village=(ctx,hill,shore)=>{
  const {scene,Batch,group,move,polar,random:R,pick,tau,tint}=ctx;
  const {cos,sin,atan2,hypot,abs,max,min,PI}=Math;
  const stone=0xd4b697,brick=0x9c5550,cedar=0x623e43,slate=0x2e3c5c,
    glass=0x244760,brass=0xd89a57,patina=0x397978,amber=0xffbe68;
  const tiles=[0x345c74,0x344362,0x31716f,0x77506a,0x88454a,0x526c79];
  const plaster=[0xba795e,0xa0808c,0xab8d82,0xd8b588,0xc2b5ac,0x985f68];
  const lamps=[0xffb76b,0xffd997,0xf6974b,0xffb362,0xa1cdea];
  const walls=new Batch(),windows=new Batch(),trim=new Batch();
  const plots=[];

  // Reserve the whole footprint, including the eaves. Lay out all the
  // streets before picking paint, lights or small-screen ornament.
  ctx.reseed(302709);
  for(let row=0;row<6;row++){
    const r=13+7.25*row,count=Math.floor(tau*r/6.65);
    for(let i=0;i<count;i++){
      const a=tau*(i+R()*.13+.42*(row%2))/count;
      if(R()<.16 || r>ctx.radius(a)-6.7 || r>shore(a)-4)continue;
      const w=3.88+R()*1.58,d=3.65+R()*1.47;
      const [x,,z]=polar(a,r);
      const y=hill(a,r);
      let low=y,high=y;
      for(const dx of [-w*.5,w*.5])for(const dz of [-d*.5,d*.5]){
        const floor=hill(a+atan2(dx,r+dz),hypot(dx,r+dz));
        low=min(low,floor);high=max(high,floor);
      }
      // A low retaining wall can step down with the street. Leave ravines
      // to the trees instead of suspending a whole house over the cliff.
      if(high-low>6.8||low<.25)continue;
      const h=max(high-y+1.23,3.56+R()*3.69);
      const kind=(i+2*row+Math.floor(3*R()))%6;
      plots.push({x,z,y,a,w,d,h,low,kind,cs:cos(a),sn:sin(a)});
    }
  }
  function house({x,z,y,a,w,d,h,low,kind,cs,sn}){
    const at=(u,v,q)=>[x+u*cs+q*sn,y+v,z-u*sn+q*cs];
    const W=w*.5,D=d*.5;
    const wall=kind===0?pick([0xdaba91,0xcba68b]):kind===1?pick([brick,0xbb7960,0x955c5b]):pick(plaster);
    const tile=kind===2?pick([slate,0x2f6570]):pick(tiles);
    const cill=kind===0?cedar:stone;
    // Run the masonry a storey below the lowest corner. A crease in the
    // terrain can dip beneath the centre of an otherwise supported wall.
    const bottom=low-y-2.62;
    const line=(path,width,col=cill,lit=0)=>trim.line(path.map(p=>at(...p)),width,col,4,lit);
    const panel=(b,l,r,lo,hi,q,col,light=0,top=col)=>{
      b.quad(at(l,lo,q),at(r,lo,q),at(r,hi,q),at(l,hi,q),col,light,col,top,top);
    };
    // Deeper masonry at the retaining wall, a thin shadow below the eaves.
    const deep=tint(wall,slate,.48);
    for(const s of [-1,1]){
      panel(walls,-W,W,bottom,h,s*D,deep,0,wall);
      walls.quad(at(s*W,bottom,-D),at(s*W,bottom,D),at(s*W,h,D),at(s*W,h,-D),deep,0,deep,wall,wall);
      panel(trim,-W,W,h-.19,h,s*(D+.029),cill,.07);
      trim.quad(at(s*(W+.026),h-.19,-D),at(s*(W+.026),h-.19,D),
        at(s*(W+.026),h,D),at(s*(W+.026),h,-D),cill,.07);
    }
    // A tiled hip or a broken slope. The upper run can close to a ridge.
    function course(y1,u,v,y2,U,V,col){
      for(const s of [-1,1]){
        const A=at(-u,y1,s*v),B=at(u,y1,s*v),C=at(U,y2,s*V),E=at(-U,y2,s*V);
        const P=at(s*u,y1,-v),Q=at(s*u,y1,v),S=at(s*U,y2,V),T=at(s*U,y2,-V);
        if(U)walls.quad(A,B,C,E,col);else walls.tri(A,B,C,col);
        if(V)walls.quad(P,Q,S,T,col);else walls.tri(P,Q,S,col);
      }
    }
    const rise=1.49+.87*R();
    if(kind===0||kind===1){
      // Timbered gable and the stepped brick parapets of the old quay.
      const peak=h+rise+(kind===1?.48:0),u=W+.28,v=D+.21;
      for(const s of [-1,1]){
        walls.quad(at(s*u,h,v),at(s*u,h,-v),at(0,peak,-v),at(0,peak,v),tile);
        walls.tri(at(-W,h,s*D),at(W,h,s*D),at(0,peak,s*D),wall);
      }
      if(!kind){
        const q=D+.24;
        line([[-u,h,q],[0,peak,q],[u,h,q]],.12,cedar);
        line([[-W,h,D+.068],[W,h,D+.068]],.108,cedar);
        for(const s of [-1,1]){
          line([[s*(W-.1),.1,D+.062],[s*(W-.1),h,D+.062],[0,peak-.12,D+.062]],.095,cedar);
          line([[s*W*.52,h,D+.07],[s*W*.52,h+rise*.44,D+.07]],.073,cedar);
        }
        windows.quad(at(-.4,h+.6,D+.11),at(0,h+.98,D+.11),at(.4,h+.6,D+.11),at(0,h+.23,D+.11),amber,.72);
      }else{
        const q=D+.29;
        for(let i=0;i<4;i++){
          const u=W*(1-i*.235),lo=h+i*.25*(peak-h),hi=lo+.25*(peak-h);
          panel(walls,-u,u,lo,hi+.08,q,wall);
          panel(trim,-u-.09,u+.09,hi,hi+.13,q+.047,stone,.12);
        }
        panel(windows,-.28,.28,h+.39,h+1.34,q+.07,0xffac54,.69);
        panel(trim,-W,W,h-2.21,h-2.04,D+.06,stone,.12);
      }
    }else if(kind===2){
      // A slate mansard with a pair of projecting dormers.
      course(h,W+.24,D+.25,h+1.64,W-.29,D-.33,tile);
      course(h+1.64,W-.29,D-.33,h+2.28,W-.78,0,tile);
      for(const s of [-1,1]){
        const u=W*.44*s;
        walls.box(...at(u,h+.62,D-.16),.91,1.2,.86,slate,a);
        walls.tri(at(u-.62,h+1.17,D+.29),at(u+.62,h+1.17,D+.29),at(u,h+1.61,D+.29),stone);
        panel(windows,u-.269,u+.269,h+.24,h+1.04,D+.301,s>0?0xffcb76:glass,s>0?.76:0);
      }
      line([[-W+.29,h+1.64,D-.32],[W-.29,h+1.64,D-.32]],.076,brass,.22);
    }else if(kind===5){
      // A glazed roof lantern above the workshops on the hillside.
      const u=W*.73,v=D*.53;
      course(h,W+.23,D+.23,h+.71,u,v,tile);
      for(const s of [-1,1]){
        walls.tri(at(s*u,h+.71,-v),at(s*u,h+.71,v),at(s*u,h+1.75,0),patina);
        walls.quad(at(-u,h+.71,s*v),at(u,h+.71,s*v),at(u,h+1.75,0),at(-u,h+1.75,0),
          0x529fa7,.27,0x529fa7,0xffd79d,0xffd79d);
        for(let i=-2;i<=2;i++)line([[i*u*.5,h+.72,s*(v+.053)],[i*u*.5,h+1.77,0]],.063,slate);
      }
      line([[-u,h+1.8,0],[u,h+1.8,0]],.099,brass,.27);
    }else{
      course(h,W+.27,D+.27,h+rise,W*.51,0,tile);
      line([[-W*.54,h+rise,0],[W*.54,h+rise,0]],.102,brass,.18);
    }
    if(kind===4){
      // An octagonal corner bay crowned with a conical cap.
      const u=W-.47,v=D-.42,H=h+.45+R()*.91;
      const ring=(k,r,t)=>at(u+r*sin(k*PI/4),t,v+r*cos(k*PI/4));
      walls.post(...at(u,bottom,v),1.014,H-bottom,wall,8);
      walls.post(...at(u,H,v),1.22,1.57+rise*.44,tile,8,.042);
      for(let i=-1;i<=2;i++){
        windows.quad(ring(i+.18,1.058,H-1.42),ring(i+.82,1.058,H-1.42),
          ring(i+.82,1.058,H-.32),ring(i+.18,1.058,H-.32),0xffb05b,.76);
      }
      trim.hoop(at(u,H,v),1.066,.105,brass,1,8,.28);
      trim.post(...at(u,H+1.53+rise*.44,v),.086,.69,brass,4,.044,.61);
    }
    if(R()<.52&&kind!==5){
      const u=-W*.51,v=-D*.46,H=h+rise+.57;
      walls.box(...at(u,(h+H)/2,v),.55,H-h,.56,brick,a);
      trim.box(...at(u,H,v),.71,.21,.74,stone,a);
    }

    const count=w<4.4?2:3;
    const fanlight=kind===1||kind===3;
    const floors=Math.floor((h+.17)/2.05);
    const street=hill(a,hypot(x,z)+D)-y;
    const spare=h-1.59-(floors-1)*2.05-street;
    // On the steeper streets the downhill face has space for a shop
    // entrance below the first row of windows.
    if(spare>1.94){
      const k=kind===4?-.62:0;
      panel(trim,-W,W,street+1.68,street+1.832,D+.035,stone,.14);
      panel(walls,k-.464,k+.464,street-.28,street+1.68,D+.062,cedar);
      panel(windows,k-.342,k+.342,street+.92,street+1.49,D+.096,amber,.65);
      for(const s of [-1,1]){
        if(kind===4&&s>0)continue;
        const u=s*W*.609;
        panel(windows,u-.328,u+.328,street+.49,street+1.43,D+.06,glass,.21,0x9fbcc6);
      }
    }
    for(let i=0;i<floors;i++){
      const v=h-1.59-i*2.05;
      for(let j=0;j<count;j++){
        if(kind===4&&j===count-1)continue;
        const u=w*.84*((j+.5)/count-.5);
        const q=D+.057,half=min(.44,.231*w/count);
        const lit=R()<.58,light=lit?pick(lamps):glass;
        const top=lit?tint(light,0xffe8be,.31):0x688aa5;
        const power=lit?.58+R()*.26:.025;
        panel(trim,u-half-.088,u+half+.088,v-.085,v+1.094,q-.033,kind===0?cedar:stone,.047);
        panel(windows,u-half,u+half,v,v+1,q,light,power,top);
        if(fanlight){
          windows.tri(at(u-half,v+1,q),at(u+half,v+1,q),at(u,v+1.26,q),top,power);
        }else if((j+kind)%2===0){
          panel(trim,u-half,u+half,v+.64,v+.715,q+.027,cedar);
        }
        if(lit&&R()<.21)windows.glow(at(u,v+.44,q+.14),2.62,light,.36);
      }
      // Even from a grazing angle the houses show a rhythm of openings.
      for(const s of [-1,1]){
        for(const k of [-1,1]){
          const q=.41*D*k;
          const face=s*(W+.048),lit=R()<.37;
          if(kind===4&&s===1&&k===1)continue;
          windows.quad(at(face,v,q-.34),at(face,v,q+.34),at(face,v+.93,q+.34),at(face,v+.93,q-.34),
            lit?pick(lamps):glass,lit?.61:.05);
        }
      }
      if(i===0)for(const k of [-1,1])panel(windows,k*W*.42-.32,k*W*.42+.32,v,v+.95,-D-.057,glass,.08);
    }
    if(kind===0||kind===2){
      const u=W-.21,v=h-1.79;
      walls.box(...at(0,v,D+.28),u*2,.16,.75,cedar,a);
      for(const i of [-1,-.5,0,.5,1])line([[i*u,v,D+.57],[i*u,v+.63,D+.57]],.061,cedar);
      line([[-u,v+.63,D],[-u,v+.63,D+.61],[u,v+.63,D+.61],[u,v+.63,D]],.076,stone);
    }else if(kind===3||kind===5){
      const v=h-2.05*(floors-1)-.25,u=W-.24;
      for(let i=0;i<7;i++){
        const l=u*(2*i/7-1),r=l+2*u/7;
        const dye=i%2?stone:kind===3?brick:patina;
        trim.quad(at(l,v,D),at(r,v,D),at(r,v-.32,D+.82),at(l,v-.32,D+.82),dye,.13);
        panel(trim,l,r,v-.5,v-.32,D+.82,dye,.1);
      }
    }
  }
  for(const plot of plots)house(plot);

  // The steps switch back between the houses on the slope above the pier.
  // Store the landings as well, so young trees leave the path open.
  const walk=[[5.94,-15],[9.18,-15],[12,-44],[14.4,-35],[17,-48],[19.4,-52],[22.7,-43.5],
    [25,-45.5],[29,-48.6],[28,-41.5],[29.6,-36.7],[31.6,-33.2],[35,-26.8],[41,-29],[44,-30]]
    .map(([r,a])=>polar(a*ctx.rad,r,hill(a*ctx.rad,r)+.49));
  for(let i=1;i<walk.length;i++){
    const [x,y,z]=walk[i-1],[u,v,q]=walk[i];
    const a=atan2(u-x,q-z),length=hypot(u-x,q-z);
    plots.push({x:(u+x)*.5,z:(q+z)*.5,cs:cos(a),sn:sin(a),w:1.57,d:length});
    const n=Math.ceil(max(abs(y-v)/.28,length/.48));
    for(let k=0;k<n;k++){
      const [X,Y,Z]=ctx.lerp(walk[i-1],walk[i],k/n);
      trim.box(X,Y-.58,Z,1.52,1.16,length/n+.24,k%3?0x9a8387:0xb59988,a);
    }
    if(i%2===1||i===8){
      const P=[x+.73*cos(a),y,z-.73*sin(a)];
      trim.post(...P,.088,1.68,slate);
      windows.post(P[0],y+1.67,P[2],.197,.42,amber,5,.24,.91);
      windows.glow([P[0],y+1.92,P[2]],3.46,0xff9f46,.83);
    }
  }
  ctx.stationary(walls.finish(scene),windows.finish(scene,true),trim.finish(scene,true));

  // The reading room stays fixed while a slotted copper dome and the
  // refractor inside it follow the same slow sweep above the roofs.
  function observatory(){
    const library=new Batch(),dome=new Batch(),rotor=group(scene,0,34.14,0);
    const ring=(y,r,h,colour,end=r,lit=0)=>library.post(0,y,0,r,h,colour,24,end,lit);
    ring(24.8,6.58,3.58,slate,6.09);
    ring(28.36,6.23,.43,stone);
    ring(28.73,5.64,4.07,brick);
    ring(29.12,5.72,.18,stone);
    ring(32.35,5.73,.5,slate,6.14);
    ring(32.84,6.16,.24,brass,6.16,.21);
    ring(33.05,5.09,1.05,patina);
    const glassGold=0xffcb7a;
    for(let i=0;i<16;i++){
      const a=i*tau/16;
      const p=(x,y,d=5.72)=>[sin(a)*d+cos(a)*x,y,cos(a)*d-sin(a)*x];
      const accent=i%4===0;
      const glow=accent?.84:.58;
      const half=.619;
      library.quad(p(-half,29.53),p(half,29.53),p(half,31.48),p(-half,31.48),
        0xe97939,glow,0xff9b4a,glassGold,glassGold);
      for(let k=0;k<5;k++){
        const edge=j=>p(half*cos(PI*j/5),31.48+half*sin(PI*j/5));
        library.tri(p(0,31.48),edge(k),edge(k+1),glassGold,glow);
      }
      library.rod(p(0,29.48,5.79),p(0,32.04,5.79),.064,slate);
      library.rod(p(-half,31.45,5.79),p(half,31.45,5.79),.059,slate);
      if(accent)library.glow(p(0,31,5.91),3.28,amber,.48);
      library.rod(p(-1.09,29.19,5.56),p(-1.09,32.51,5.56),.143,stone);
      library.post(...polar(a,6.04,33),.079,.88,brass,4);
    }
    library.hoop([0,33.83,0],6.04,.079,brass,1,32,.28);
    ctx.stationary(library.finish(scene));
    const r=4.98,cut=.209,ribs=16;
    const shell=(a,f,radius=r)=>polar(a,radius*cos(f*PI*.5),radius*sin(f*PI*.5));
    const azimuth=i=>cut+(tau-2*cut)*i/ribs;
    for(let i=0;i<ribs;i++){
      const a=azimuth(i),b=azimuth(i+1);
      for(let j=0;j<7;j++){
        const f=j/7,t=(j+1)/7;
        const col=i%3?patina:0x448185;
        if(j===6)dome.tri(shell(a,f),shell(b,f),[0,r,0],col);
        else dome.quad(shell(a,f),shell(b,f),shell(b,t),shell(a,t),col);
        dome.rod(shell(a,f),shell(a,t),i?.074:.129,brass,4,undefined,i?.17:.47);
        if(i)continue;
        dome.rod(shell(-a,f),shell(-a,t),.129,brass,4,undefined,.47);
        dome.quad(shell(a,f,r-.38),shell(-a,f,r-.38),shell(-a,t,r-.38),shell(a,t,r-.38),0x121837);
        for(const side of [-a,a]){
          dome.quad(shell(side,f),shell(side,f,r-.4),shell(side,t,r-.4),shell(side,t),slate);
        }
      }
    }
    dome.post(0,-.24,0,5.23,.37,brass,32,5.22,.32);
    dome.post(0,r-.12,0,.63,.31,brass,12,.33,.37);
    const angle=.536,axis=d=>[0,d*sin(angle),d*cos(angle)];
    for(const [d,end,r0,r1,col,power] of [
      [4.19,7.8,.44,.65,slate,0],[4.7,5.26,.58,.58,brass,.4],[6.4,6.61,.7,.7,brass,.48],
      [7.5,8.17,.79,.91,brass,.54],[8.17,8.23,.72,.71,0x4eb2c4,.54]
    ])dome.rod(axis(d),axis(end),r0,col,12,r1,power);
    dome.finish(rotor);
    move(t=>{rotor.rotation.y=-1.04+.71*sin(.072*t);});
  }
  observatory();

  // Shift a tree to the nearest open patch, rather than placing a trunk
  // inside a roof or letting the canopy emerge through a dormer.
  return (a,r,margin)=>{
    let best=-Infinity,point;
    for(let i=0;i<16;i++){
      const angle=a+2.4*i,offset=1.81*Math.sqrt(i);
      const x=r*sin(a)+offset*sin(angle),z=r*cos(a)+offset*cos(angle);
      const b=atan2(x,z),d=hypot(x,z);
      let clearance=min(d-6.52,shore(b)-d-1,ctx.radius(b)-d-2.64);
      for(const p of plots){
        const u=x-p.x,v=z-p.z;
        if(abs(u)>7||abs(v)>7)continue;
        clearance=min(clearance,max(abs(u*p.cs-v*p.sn)-p.w*.5,abs(u*p.sn+v*p.cs)-p.d*.5));
      }
      if(clearance>best){point=[x,hill(b,d),z];best=clearance;}
      if(best>margin)break;
    }
    // Keep the ring of windows open above the ornamental trees.
    point.push(.46+.54*ctx.clamp((hypot(point[0],point[2])-8)/7));
    return point;
  };
});
