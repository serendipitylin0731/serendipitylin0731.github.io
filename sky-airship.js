// The sky ferry hovers over the south anchorage. Its canvas envelope,
// suspension stays and keel share the same small roll and vertical heave.
window.Bay && (window.Bay.airship = ctx=>{
  const {scene,Batch,rad,polar,group,tau,move,small,tint,add,lerp}=ctx;
  const {sin,cos,pow,abs,PI}=Math;
  const brass=0xc4884b,fillet=0xffca73,gilt=0xe4a253,oak=0x5e3040;
  const plate=0x1f3651,navy=0x11233f,blue=0x266580,cream=0xffe8bb,light=0xffdc97;
  const ferry=group(scene,...polar(2*rad,109,55),.211);
  ctx.mark('airship',ferry,0,.08,9.02);
  const fabric=new Batch(),trim=new Batch(),fine=new Batch(),keel=new Batch();
  const slices=small?32:48,gores=24;
  // A section through the bowed silk panels. Nose on -X, tail on +X.
  function radius(t){
    const k=t*PI;
    return 8.47*pow(Math.max(0,sin(k)),.91)*(1+.22*cos(k));
  }
  function skin(t,a,r=0) {
    const d=radius(t)+r;
    return [-21.74*cos(PI*t),d*sin(a)+.617*(t-.5),d*cos(a)];
  }
  for(let j=0;j<gores;j++)for(let k=0;k<slices;k++){
    const u=k/slices,v=(k+1)/slices;
    const a=j*tau/gores,b=(j+1)*tau/gores;
    const middle=(a+b)/2;
    const top=sin(middle);
    const stripe=(j===0||j===11);
    const belly=top<-.42;
    const dark=top<.02;
    const paint=(t,edge)=>{
      const patch=t<.181||t>.806;
      const diffuse=.21+.66*Math.max(0,top);
      let c=dark?tint(navy,blue,belly?.21:.63):tint(0xffb764,cream,diffuse);
      if(patch)c=tint(plate,blue,diffuse*.85);
      if(stripe)c=patch?plate:0x24496a;
      return tint(c,0x622e40,edge*.19);
    };
    const col=paint(u+.001,1);
    const centre=paint(u+.001,0);
    const lamp=dark||stripe||u<.181||u>.806?.115:.36+.4*sin(u*PI)**2*(1-.5*top);
    const pu=skin(u,middle,.116*sin(PI*u)),pv=skin(v,middle,.116*sin(PI*v));
    fabric.quad(skin(u,a),skin(v,a),pv,pu,col,lamp,col,centre,centre);
    fabric.quad(pu,pv,skin(v,b),skin(u,b),centre,lamp,centre,col,col);
  }
  const range=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  for(let k=0;k<gores;k++){
    const angle=k*tau/gores;
    trim.line(range(27,t=>skin(t,angle,.08)),k%3?.037:.087,k%3?brass:gilt,4,k%3?.28:.57);
  }
  // Embossed support hoops, double rivet seams and leather piping.
  for(const u of [.115,.187,.266,.415,.583,.735,.812,.894]) {
    trim.line(range(36,t=>skin(u,t*tau,.115)),.142,brass,5,.31);
    for(const k of [-1,1])fine.line(range(36,t=>skin(u+k*.0037,t*tau,.159)),.048,fillet,3,.78);
    for(let j=0;j<24;j++) {
      const a=j*tau/24,p=skin(u,a,.22);
      if(sin(a)>-.64)fine.ball(...p,.091,.094,.11,fillet,5,3,.77);
    }
  }
  for(const s of [0,PI]) {
    for(const a of [0,.262,-.262,-.523]){
      const line=range(38,t=>skin(.08+.84*t,s+a,.13));
      trim.line(line,a===0?.16:.075,fillet,4,.72);
    }
  }
  // Portholes along both promenades.
  for(let k=0;k<35;k++)for(const side of [-1,1]){
    const u=.21+.575*k/34;
    const a=side===1?.125:PI-.125;
    const p=skin(u,a,.12),q=skin(u,a,.32);
    if(abs(p[0])<3.2)continue;
    trim.rod(p,q,.222,brass,7);
    trim.rod(q,skin(u,a,.36),.143,light,7,.143,.91);
    if(!(k%4))trim.glow(skin(u,a,.58),1.8,fillet,.61);
  }
  // The compass on her flanks echoes the mark on the masthead.
  function star(g,x,y,z,r,colour,lit=.77){
    for(let i=0;i<8;i++){
      const at=(k,d)=>[x+d*r*cos(k*PI*.25),y+d*r*sin(k*PI*.25),z];
      g.tri(at(i-.5,.19),at(i,i%2?.49:1),at(i+.5,.19),colour,lit);
      g.tri(at(i-.5,.19),at(i+.5,.19),[x,y,z],colour,lit);
    }
  }
  for(const s of [-1,1]){
    trim.rod([0,.08,s*8.23],[0,.08,s*8.89],2.98,navy,40);
    trim.hoop([0,.08,s*8.93],2.866,.105,fillet,2,48,.86);
    trim.hoop([0,.08,s*8.93],2.599,.042,fillet,2,48,.54);
    // The compass on the envelope turns to the chosen mooring.
    const compass=group(ferry,0,.08,s*9.01);
    const needle=new Batch();
    star(needle,0,0,0,2.21,cream,.92);
    needle.glow([0,2.12,s*.11],1.32,light,.76);
    needle.finish(compass);
    move(t=>{compass.rotation.z=s*((ctx.visit?.bearing||0)+sin(t*.71)*.09);});
    for(let k=0;k<24;k++){
      const a=k*tau/24;
      fine.rod([2.37*cos(a),.08+2.37*sin(a),s*9],[2.52*cos(a),.08+2.52*sin(a),s*9],.033,fillet,3,.033,.94);
    }
  }
  // Tail planes are individually cambered and edged in brass.
  const outline=[[12.2,4],[15.6,6.3],[23.6,9.94],[25.65,9.44],[24.2,6.19],[22.33,2.58],[19.55,.74]];
  for(let k=0;k<4;k++) {
    const angle=k*PI/2+PI/2;
    const at=([x,y],thickness)=>[x,.32+sin(angle)*y+thickness*cos(angle),cos(angle)*y-thickness*sin(angle)];
    for(let j=0;j<outline.length;j++){
      const a=outline[j],b=outline[(j+1)%outline.length];
      const ink=j===1?0xad4142:j===4?0x9d363d:blue;
      for(const s of [-1,1]) {
        trim.tri(at(a,0),at(b,0),at([20.61,5.63],s*.433),ink,.25);
        trim.rod(at(a,0),at([20.61,5.63],s*.45),.063,gilt,4,undefined,.42);
      }
      trim.rod(at(a,0),at(b,0),.125,gilt,5,undefined,.68);
    }
    const f=at(outline[2],0);
    trim.ball(...f,.172,.172,.172,0xff7246,6,3,1);
    trim.glow(f,2.21,0xff4724,.72);
  }
  trim.rod([-21.38,-.32,0],[-23.12,-.32,0],1.17,brass,12,.164,.52);
  trim.glow([-22.83,-.31,0],4.82,light,1.13);

  // Curved mahogany keel with a wraparound deck and pennant rail.
  const tiers=[[-7.69,10.68,2.44],[-8.17,11.24,2.77],[-8.52,10.38,2.22],
    [-10.83,10.33,2.26],[-11.09,11.06,2.66],[-11.47,10.69,2.44],
    [-12.65,8.81,2.05],[-13.38,6.79,1.37],[-13.71,4.54,.27]];
  const aft=(j,t)=>[-1.38+tiers[j][1]*cos(t),tiers[j][0],tiers[j][2]*sin(t)];
  for(let k=0;k<32;k++){
    const a=tau*k/32,b=tau*(k+1)/32;
    for(let j=0;j<tiers.length-1;j++){
      const c=[0x2a7782,gilt,0xffca72,brass,gilt,oak,plate,brass][j];
      keel.quad(aft(j,a),aft(j,b),aft(j+1,b),aft(j+1,a),c,j===2?.91:j===4?.72:.21);
    }
    keel.rod(aft(1,a),aft(4,a),.121,oak,5);
    keel.rod(aft(5,a),aft(7,a),.077,gilt,5,undefined,.49);
    keel.rod(aft(3,a),aft(3,b),.085,plate,4);
    if(k%4===0)keel.glow(add(aft(3,a),[0,.84,.41]),2.87,fillet,.66);
  }
  keel.box(-1.38,-13.65,0,8.77,.23,.49,oak);
  for(const sign of [-1,1]){
    for(const u of [.187,.266,.415,.583,.735,.812]){
      const a=sign>0?-.508:PI+.508,x=skin(u,a)[0];
      const end=[x*.54-1.19,-11.09,sign*2.46];
      keel.rod(skin(u,a,.072),end,.066,brass,4,.066,.54);
      keel.rod(skin(u,a,.066),[end[0]*.49,-9.73,sign*2.21],.039,oak,4);
    }
  }
  const rotors=[];
  for(const s of [-1,1]){
    const motor=group(ferry,7.57,-8.8,5.34*s);
    const strut=new Batch();
    strut.rod([-2.58,.57,-s*4.12],[0,0,0],.43,blue,8,.197);
    strut.rod([-2.04,0,0],[2.17,0,0],.93,plate,12,.69);
    strut.rod([2.17,0,0],[2.71,0,0],.598,brass,12,.23,.61);
    strut.finish(motor);
    rotors.push(group(motor,2.89,0,0));
  }
  rotors.push(group(ferry,22.72,0,0));
  for(const rotor of rotors){
    const blades=new Batch();
    for(let k=0;k<4;k++){
      const p=(r,a)=>[0,sin(k*PI/2+a)*r,cos(k*PI/2+a)*r];
      blades.quad(p(.235,-.122),p(2.81,-.016),p(3.03,.113),p(1.41,.22),gilt,.45);
      blades.rod(p(2.98,0),p(3.04,.115),.05,cream,5,.053,.69);
    }
    blades.rod([-.22,0,0],[.347,0,0],.58,brass,10,.227,.61);
    blades.finish(rotor);
  }
  // Suspended cabin lamps and lookout mast.
  for(const x of [-7.19,-2.43,2.27,5.95]){
    const y=-14.55-.81*cos(x);
    keel.post(x,y,0,.05,2.53,brass,4);
    keel.ball(x,y,0,.317,.59,.317,light,8,5,.96);
    keel.glow([x,y,.35],3.96,fillet,.99);
  }
  trim.post(-5.62,8.24,0,.099,3.32,gilt,5);
  ctx.pennant(ferry,-5.62,10.88,0,3.32,1.16);
  trim.line([[-11.75,7.799,0],[-5.62,11.24,0],[1.97,8.55,0]],.043,gilt);
  fabric.finish(ferry);trim.finish(ferry,true);keel.finish(ferry);
  ctx.detail(fine.finish(ferry,true),148);
  move(t=>{
    const a=(2+.56*sin(.117*t))*rad;
    ferry.position.set(...polar(a,109+1.34*sin(.137*t),55+.72*sin(.511*t)));
    ferry.rotation.set(.023*sin(t*.42),.224+.058*cos(.114*t),-.059+.018*cos(.514*t),'YXZ');
    for(let k=0;k<rotors.length;k++)rotors[k].rotation.x=t*(k===1?-4.11:4.66);
  });
});
