// Close-range harbour details, kept in the same coordinate system as the
// railway and its reflection. No foreground element is fixed to the lens.
window.Bay && (window.Bay.waterfront=ctx=>{
  const {T,scene,uniforms,small,group,Batch,rad,tau,polar,add,sub,lerp,tint,pick,move,random:R,rock}=ctx;
  const {sin,cos,PI,abs,sqrt}=Math;
  const wood=0x92563e,metal=0x34324e,brass=0xd49956,cream=0xffd787,stone=0x94858a;
  const detail=new Batch(),deck=new Batch();
  // Keep some foliage on every tree in the lighter rendering tier.
  const leaves=[],sprigs=[],extraLeaves=[],extraSprigs=[];
  function tree(p,h,c){
    const foot=p,root=add(foot,[0,h*.36,0]);
    deck.rod(foot,root,h*.046,0x4e2831,5,h*.035);
    const size=h*.291;
    for(let j=0;j<5;j++){
      const b=R()*tau;
      const height=(j===0?.52:.21+.24*R())*h;
      const tip=add(root,polar(b,j?(.38+.49*R())*size:0,height));
      detail.rod(root,tip,.111,0x493247,4,.026);
      for(let k=0;k<(small?9:16);k++) {
        const a=R()*tau,r=sqrt(R())*.75*size;
        const at=add(tip,polar(a,r,size*.71*(R()-.3)));
        const extra=k>=(small?5:9);
        (extra?extraLeaves:leaves).push(...at);
        (extra?extraSprigs:sprigs).push(size*(.53+.62*R()),R(),c,(at[1]-p[1])/h);
      }
    }
  }
  const trees=[
    // arcade, lower street and the cluster around the funfair
    [27,62,5.8],[31,66,5.8],[32,58,5.8],[60,69,5.8],[67,61,5.8],[71,62,5.8],[73,65,5.8],
    [141,69,4.6],[143,61,4.6],[147,69,4.6],[180,66,4.6],[184,63,4.6],[186,69,4.6],
    [196,73,2.1],[199,65,2.1],[202,69,2.1],[230,79,2.1],[239,68,2.1],[240,74,2.1],
    [282,59,3.4],[287,57,3.4],[305,57,3.4],[327,55,3.4],[333,57,3.4]
  ];
  for(const [a,r,h] of trees){
    const p=polar(a*rad,r,h);
    tree(p,4.54+R()*4.14,R());
    tree(add(p,polar(a*rad-1.37,1.73)),2.1+.51*R(),R());
    detail.glow(add(p,polar(a*rad,.42,1.27)),3.58,0xff873e,.66);
  }
  for(let i=0;i<123;i++){
    const a=i*tau/123,r=R()*35+8;
    const [x,y,z,scale]=ctx.plant(a,r,1.12);
    tree([x,y,z],(3.45+R()*3.8)*scale,R()*.76);
  }
  const grove=leaves.length/3;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(leaves.concat(extraLeaves),3));
  g.setAttribute('sprig',new T.Float32BufferAttribute(sprigs.concat(extraSprigs),4));
  // Each tuft is a separate crown in the tree. Vertex motion affects
  // both the sprigs and their image in the water.
  const branches=new T.Points(g,new T.ShaderMaterial({uniforms,
    vertexShader:`
      attribute vec4 sprig;
      uniform float day,time,height;
      varying vec3 paint;
      varying float phase;
      void main(){
        vec3 p=position;
        p.x+=.081*sin(time*1.8+.49*p.z+p.y)*sprig.w;
        vec4 eye=viewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(sprig.x*height*.65*projectionMatrix[1][1]/max(-eye.z,1.),1.,80.);
        vec3 green=mix(vec3(.054,.146,.175),vec3(.137,.277,.227),sprig.y);
        vec3 gold=mix(vec3(.41,.12,.133),vec3(.918,.51,.113),sprig.y);
        vec3 cherry=mix(vec3(.35,.083,.217),vec3(.923,.56,.565),sprig.y);
        vec3 pigment=sprig.z<.52?green:(sprig.z<.81?gold:cherry);
        paint=pigment*(.315+.53*(sprig.w-.26)+.39*day)+vec3(.02,.026,.09);
        float mist=1.-exp(-max(.0,-eye.z-73.)*.00455);
        paint=mix(paint,mix(vec3(.345,.416,.728),vec3(.83,.905,1.),day),mist);
        phase=sprig.y;
      }`,
    fragmentShader:`
      varying vec3 paint;varying float phase;
      void main(){
        vec2 q=gl_PointCoord-.5;
        vec2 a=fract(q*vec2(41.36,56.12)+phase*10.);
        float edge=fract(47.81*(a.x*a.y+a.x+a.y));
        float r=dot(q,q)+.09*edge;
        if(r>.236)discard;
        float glow=max(.0,-q.x*.45-q.y*.786);
        gl_FragColor=vec4(paint*(.76+glow*.79+.31*edge)+glow*glow*vec3(.17,.118,.052),1.);
      }`
  }));
  branches.layers.set(2);
  ctx.onQuality(level=>g.setDrawRange(0,level?grove:Infinity));
  scene.add(branches);

  // The footbridge gives the keeper a walk home. Vary the height of the
  // arches with the grade from the pier to the cliff-top path.
  const start=polar(240*rad,78,2.23),end=polar(251.69*rad,89.57,6.59);
  const path=(u,y=0,s=0)=>add(lerp(start,end,u),polar((247+6*u)*rad,s+2.21*sin(u*PI),y+.71*sin(u*PI)));
  for(let i=0;i<22;i++){
    const a=i/22,b=(i+1)/22;
    deck.quad(path(a,0,-1),path(b,0,-1),path(b,0,1),path(a,0,1),wood);
    for(const s of [-1,1]){
      deck.quad(path(a,0,s),path(b,0,s),path(b,-.36,s),path(a,-.36,s),brass);
      detail.rod(path(a,.87,s),path(b,.87,s),.08,brass,4);
      detail.rod(path(a,-.12,s),path(a,.9,s),.059,metal,4);
      if(i%5===0){
        const p=path(a,-.22,s);
        deck.post(p[0],-.39,p[2],.24,p[1]+.53,wood,5);
        detail.post(...path(a,.9,s),.126,.34,cream,5,.14,.95);
        detail.glow(path(a,1.09,s),1.84,cream,.67);
      }
    }
  }
  // Pontoon, lighter, fences, landing stage, mooring posts and small
  // lights give a sense of scale when the camera drops to water level.
  for(const [bearing,r,top] of [[19,61,2.6],[72,74,4.8],[184,76,3.4],[296,65,3.21],[332,68,3.1]]){
    const a=bearing*rad;
    const place=(x,y,z)=>add(polar(a,r+z,y),polar(a+PI/2,x));
    const [x,,z]=place(0,0,0);
    deck.box(x,1.06,z,3.7,.55,15,wood,a);
    deck.box(...place(0,1.063,5),13,.62,3.95,wood,a);
    for(const sign of [-1,1]){
      for(const l of [-7,-3,0,3,7])deck.post(...place(1.69*sign,-.72,l),.19,2.64,0x66404a,6);
      for(const l of [3.26,6.73]) {
        deck.post(...place(6.16*sign,-.7,l),.24,2.64,0x502c3c,6);
        deck.post(...place(6.16*sign,1.94,l),.265,.16,cream,6);
      }
      detail.post(...place(5.27*sign,1.18,3.61),.086,2.48,metal,5);
      detail.post(...place(5.27*sign,3.66,3.61),.24,.48,cream,6,.313,.95);
      detail.glow(place(5.27*sign,3.95,3.61),3.2,0xffb152,.69);
    }
    for(let i=0;i<10;i++){
      detail.box(...place(0,1.3+(top-1.29)*i/9,-1-.61*i),3,.37,.67,stone,a);
    }
  }
  // Rusticated seawalls. The string courses run around the curved quay.
  for(const [lo,hi,r,h] of [[25,75,72,5.8],[138,188,73,4.6],[193,242,81,2.1],[276,337,61,3.4]]){
    const N=Math.ceil((hi-lo)*.58);
    for(let j=0;j<N;j++){
      const a=(lo+(hi-lo)*j/N)*rad,b=(lo+(hi-lo)*(j+1)/N)*rad;
      const [x,,z]=polar(a,r+.25);
      detail.box(x,h/2,z,.445,h,.64,0x564857,a);
      detail.box(x,h-.16,z,.715,.32,.88,0xdeb995,a);
      detail.rod(polar(a,r-.56,h+.72),polar(b,r-.56,h+.72),.063,metal,4);
      for(let k=0;k<2;k++)detail.rod(polar(a,r+.055,h*(k+1)/3),polar(b,r+.055,h*(k+1)/3),.069,stone,4);
      if(j%3===0){
        const p=polar(a,r+.426,h*.43);
        detail.glow(p,2.69,0xff9a36,.46);
      }
    }
  }
  ctx.stationary(deck.finish(scene),detail.finish(scene,true));

  // One launch and two small yachts carry the eye along the seawall.
  // The wake shares their heading but stays level as the hulls roll.
  function vessel(k){
    const root=group(scene),ship=group(root);
    const launch=k===1;
    const b=new Batch(),fine=new Batch();
    const outline=[[-5.3,.06,1.58],[-4.1,1.03,1.17],[0,1.46,1.04],[3.6,1.38,1.08],[4.54,1.07,1.23],[4.93,.01,1.31]];
    for(const s of [-1,1]) {
      const p=(i,u)=>[outline[i][0]*(.81+.19*u),-.22+u*(outline[i][2]+.22),s*outline[i][1]*(.52+.48*u)];
      for(let i=0;i<outline.length-1;i++) {
        b.quad(p(i,0),p(i+1,0),p(i+1,1),p(i,1),k===1?0x224357:0xeae1c2,.13);
        b.quad(p(i,1),p(i+1,1),[p(i+1,1)[0],p(i+1,1)[1],0],[p(i,1)[0],p(i,1)[1],0],wood);
        fine.rod(p(i,1),p(i+1,1),.091,brass,5,undefined,.39);
        fine.rod(p(i,.5),p(i+1,.5),.066,launch?0xffc05f:0xb4413a,4,undefined,.42);
      }
    }
    let sail;
    if(launch){
      b.box(.68,1.76,0,5.83,1.57,2.11,cream,0,.87);
      b.box(.68,2.66,0,6.36,.32,2.53,0xaa4134);
      b.box(.68,1.31,0,6.12,.41,2.19,metal);
      for(let i=-2;i<=3;i++)fine.box(i+.2,2.01,0,.11,1.07,2.24,wood);
      b.post(1.97,2.76,0,.48,1.28,metal,8);
      b.post(1.97,3.5,0,.49,.37,0xca5233,8);
      b.post(1.97,4.04,0,.58,.157,brass,8);
      b.post(-1.76,2.77,0,.067,1.93,brass,5);
      b.glow([-1.76,4.73,0],2.54,cream,.84);
      b.glow([0,1.78,1.28],3.64,0xffad52,.74);
    }else{
      b.post(-.59,1,0,.096,10.58,0x543241,6,.057);
      for(const s of [-1,1])fine.line([[-4.34,1.31,0],[-.59,10.87,0],[3.41,1,.94*s]],.037,brass,3);
      const cloth=new Batch();
      for(const sign of [-1,1]){
        const at=(u,v)=>[-.59+sign*(.16+u*(sign>0?4.51:3.35))*(1-v),1.87+v*(sign>0?9:7)+.58*u*(1-v),sin(u*PI)*(.729-.52*v)];
        for(let i=0;i<12;i++)for(let j=0;j<8;j++) {
          const u=i/12,v=j/8;
          const c=j===1&&k===0?0xcb4b4d:tint(0xffd695,0xffefe2,.58*sin(PI*u)+.31);
          cloth.quad(at(u,v),at(u+1/12,v),at(u+1/12,v+1/8),at(u,v+1/8),c,.38+.18*sin(PI*u));
        }
      }
      sail=group(ship,-.59,0,0);
      cloth.finish(sail).position.x=.59;
      ctx.pennant(ship,-.59,11.16,0,2.11,.91);
      b.glow([-.59,11.56,.16],1.83,cream,.69);
    }
    b.glow([-4.86,1.58,.13],2.34,0xffb562,.84);
    b.finish(ship);ctx.detail(fine.finish(ship,true),105);
    const wake=new Batch(),foam=[];
    for(let i=0;i<98;i++){
      const f=R(),s=R()>.5?1:-1;
      const x=17*f-3.82,z=s*(.85+2.4*f+R()*.57);
      const w=.57+R();
      foam.push([f,s,abs(z)-2.4*f,w]);
      wake.tri([x,.047,z],[x+w,.05,z+s*.22],[x,.04,z+.082],0x87c1f3,.42);
    }
    const spray=wake.finish(root,true).geometry.attributes.position;
    spray.setUsage(T.DynamicDrawUsage);
    // The channel bends out to sea around the end of the concert pier.
    const at=a=>{
      const offset=(centre,width)=>Math.exp(-((Math.atan2(sin(a-centre),cos(a-centre))/width)**2));
      return polar(a,91+4.25*k+5*cos(4*a)+25*offset(4.49,.68)+13*offset(238*rad,.285));
    };
    move(t=>{
      const a=[1.57,.29,4.04][k]-[.017,.026,.012][k]*t;
      const point=at(a),v=sub(at(a+.003),point);
      root.position.set(...point);
      root.rotation.y=Math.atan2(-v[2],v[0]);
      ship.position.y=.078*sin(t*1.56+k*7.03);
      ship.rotation.x=.054*sin(t*1.314+k);
      ship.rotation.z=.019*cos(t*1.56+k);
      if(sail){
        sail.rotation.y=.11*sin(t*.7+k)+.18;
        sail.scale.z=1+.23*sin(t*1.831+k)+.11*cos(.64*t);
      }
      // Foam left behind in the water spreads, then breaks into flecks.
      for(let i=0;i<foam.length;i++){
        const [start,sign,offset,size]=foam[i];
        const f=(start+t*(launch?.15:.092))%1;
        const x=17*f-3.82,z=sign*(offset+2.83*f)-1.41*f*f;
        const r=size*(1-f)*Math.min(1,12*f);
        spray.setXYZ(i*3,x,.056,z);
        spray.setXYZ(i*3+1,x+r,.072,z+sign*r*.29);
        spray.setXYZ(i*3+2,x,.046,z+sign*r*.144);
      }
      spray.needsUpdate=true;
    });
  }
  vessel(0);vessel(1);vessel(2);

  // Gulls follow a wider curve than the boats. One dynamic draw contains
  // all five birds. Shoulders lead each downstroke and the tips follow.
  const flock=new Batch();
  const pearl=0xffecc5,grey=0xadbccc;
  for(let i=0;i<5;i++){
    for(const s of [-1,1]){
      const shoulder=[0,0,s*.093],tip=[-.24,.024,s*1.12];
      const wrist=[.12,.12,s*.68],back=[-.19,.11,s*.53];
      flock.tri([.42,.062,0],shoulder,[-.39,0,0],pearl,.38);
      flock.tri([.34,.03,0],shoulder,[.051,-.12,0],grey,.31);
      flock.quad([-.21,.016,0],[.14,.026,0],wrist,back,pearl,.4);
      flock.tri(back,wrist,tip,grey,.31,pearl,0x19294a);
      flock.tri([-.23,0,0],[-.47,.03,0],[-.52,.035,s*.13],pearl,.42);
    }
  }
  const birds=flock.finish(scene,true);
  birds.frustumCulled=false;
  const wings=birds.geometry.attributes.position;
  wings.setUsage(T.DynamicDrawUsage);
  const rest=wings.array.slice(),stride=wings.count/5;
  move(t=>{
    for(let k=0;k<5;k++){
      const a=.273+.086*t-.034*k+.017*sin(.34*t+k);
      const turn=sin(a),crossing=cos(a);
      const offshore=Math.exp(9*(cos(a-4.46)-1));
      const r=95+(k%2?1:-1)*k*1.47+3.4*sin(2*a)+25*offshore;
      const y=24+3.6*sin(4*a+.32*k)+1.16*cos(.71*t+k);
      const beat=13.4*t+2.53*k+.41*sin(.8*t);
      const flap=Math.max(0,sin(t*1.33+k*.79));
      const inner=.18+.53*sin(beat)*flap,outer=-.18+.89*sin(beat-.7)*flap;
      const bank=.13*sin(.58*t+.4*k);
      for(let i=k*stride;i<(k+1)*stride;i++){
        const x=rest[i*3],z=rest[i*3+2];
        const elbow=Math.min(.65,abs(z)),tip=abs(z)-elbow;
        const lateral=Math.sign(z)*(elbow*cos(inner)+tip*cos(outer));
        const h=rest[i*3+1]+elbow*sin(inner)+tip*sin(outer)+bank*z;
        wings.setXYZ(i,(r+lateral)*turn+x*crossing,y+h,(r+lateral)*crossing-x*turn);
      }
    }
    wings.needsUpdate=true;
  });
});
