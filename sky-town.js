// Two related civic buildings. The college keeps time, the workshop makes
// the brass sky instruments found on the airship and in the harbour.
window.Bay && (window.Bay.town=ctx=>{
  const {T,scene,Batch,rad,polar,group,tau,move,pine,rock,random:R,pick,tint,add,clamp}=ctx;
  const {sin,cos,sqrt,PI,abs}=Math;
  const slate=0x253857,blue=0x295675,green=0x426e76,mortar=0xd3a587,ivory=0xf3cda4;
  const iron=0x302f4a,bronze=0xbd7443,gold=0xf5b564,brick=0xad5c4b,wine=0x733740;
  function arch(g,x,y,z,w,h,r,trim=ivory) {
    const light=pick([0xff9d44,0xffbc68,0xffd287,0xffbd67]);
    const dark=0x6d3741;
    const m=y+h-w;
    const p=(a,off,d)=>[x+cos(a)*(w+off),m+sin(a)*(w+off),z+d];
    g.quad([x-w,y,z],[x+w,y,z],[x+w,m,z],[x-w,m,z],0xec722b,.89,0xf89830,light,light);
    for(let j=0;j<10;j++){
      const a=PI*j/10,b=PI*(j+1)/10;
      g.tri([x,m,z],p(a,0,0),p(b,0,0),light,.92);
      g.quad(p(a,0,.043),p(b,0,.043),p(b,r,.043),p(a,r,.043),j===4||j===5?ivory:trim,.09);
    }
    g.box(x,y-.11,z,2*w+.51,.18,.36,trim);
    for(const sign of [-1,1])g.box(x+(w+.5*r)*sign,(m+y)/2,z,r,m-y,.25,trim);
    g.box(x,m,z+.064,w*2,.111,.104,dark);
    g.box(x,(m+y)*.5,z+.052,2*w,.096,.097,dark);
    for(let j=-1;j<2;j++){
      const h1=m-y+sqrt(1-(j*.5)**2)*w;
      g.box(x+w*j*.5,y+h1*.5,z+.054,.082,h1,.098,dark);
    }
    g.glow([x,y+h*.61,z+.25],w*3.31,light,.48);
  }
  function hip(g,x,y,z,w,d,h,mat) {
    const p=(i,j)=>[x+w*.5*i,y,z+d*.5*j];
    const t=i=>[x+i*w*.383,y+h,z];
    for(const s of [-1,1]){
      g.tri(p(s,-1),p(s,1),t(s),mat);
      g.quad(p(-1,s),p(1,s),t(1),t(-1),mat);
      g.line([p(s,1),t(s),p(s,-1)],.119,mortar);
    }
    g.box(x,y-.16,z,w,.42,d,slate);
    g.box(x,y-.41,z,w-.27,.14,d-.27,ivory);
    g.box(x,y+h,z,w*.827,.2,.22,bronze);
  }
  function clock() {
    const front=group(scene,...polar(52*rad,62.3,5.8),52*rad);
    ctx.mark('clock',front,0,16.36,4.86);
    const b=new Batch(),g=new Batch(),carving=new Batch();
    // Red brick arcade and lantern. The off-centre wings leave clearance
    // for the railway as it rounds the east end of the quay.
    for(const s of [-1,1]){
      const x=s*10.77,w=12.8,z=s===-1?-2.6:-1.85;
      b.box(x,6.12,z,w,12.7,8.71,brick);
      for(const k of [1.05,5.89,6.32,11.8])b.box(x,k,z,w+.62,.28,9.02,mortar);
      for(let j=0;j<5;j++){
        const u=x+(j-2)*2.44;
        arch(g,u,1.54,z+4.401,.76,3.68,.21);
        arch(g,u,7.28,z+4.401,.81,3.89,.19);
        b.box(u,12.23,z+4.59,.84,.28,.61,ivory);
        if(j%2===0) {
          b.box(u,14.01,z+2.68,1.48,2.51,1.16,slate);
          b.tri([u-.97,15,z+3.28],[u+.97,15,z+3.28],[u,15.82,z+3.28],mortar);
          b.box(u,14.49,z+3.28,.67,.91,.1,0xffca75,0,.85);
        }
      }
      for(const k of [-6.16,6.16]) {
        b.box(x+k,6.1,z+4.42,.56,12.28,.35,ivory);
        b.box(x+k,14.6,z-.94,1.21,5.42,1.11,brick);
        b.box(x+k,17.29,z-.94,1.45,.31,1.44,ivory);
      }
      hip(b,x,12.75,z,13.86,9.58,4.03,blue);
      for(let k=0;k<7;k++){
        const t=k/8;
        carving.box(x,12.85+4.03*t,z+4.79*(1-t),13.8-3.26*t,.064,.064,green);
      }
    }
    b.box(0,10,0,8.6,20.2,9.12,brick);
    for(const x of [-3.81,3.81])for(const z of [-4.37,4.37]){
      b.box(x,10.2,z,.79,20.5,.82,mortar);
      b.box(x,1.26,z,1.1,2.52,1.2,0xe8bc8c);
      b.post(x,20.14,z,.487,2.23,blue,4,.026);
      b.ball(x,22.42,z,.173,.261,.173,gold,6,4,.39);
    }
    for(const k of [.52,6.61,7,12.47,13.08,19.48,20.1])b.box(0,k,0,9.1,.237,9.72,ivory);
    for(const k of [-1,0,1]) {
      arch(g,k*2.15,7.59,4.613,.73,4.25,.2);
      arch(g,k*2.15,1.21,4.613,.74,4.8,.22);
    }
    for(let i=0;i<18;i++){
      const y=7.43+i*.678;
      for(const x of [-3.83,3.83])carving.box(x,y,4.77,.79,.038,.102,0x755771);
    }
    // Each clock face has independently driven hands. Sight lines from
    // the summit and the bridge see different faces of the same mechanism.
    const hands=[];
    for(let side=-1;side<=2;side++) {
      const a=side*PI/2;
      const holder=group(front,...polar(a,side%2===0?4.62:4.36,16.36),a);
      const dial=new Batch();
      for(const [r,z,c,v] of [[3.08,0.05,mortar,.09],[2.82,.12,slate,0],[2.56,.165,gold,.67],[2.43,.205,0xffdf99,.91]]) {
        dial.rod([0,0,z-.16],[0,0,z],r,c,40,r,v);
      }
      for(let k=0;k<60;k++) {
        const theta=k*tau/60;
        const tick=(r,z)=>[r*sin(theta),r*cos(theta),z];
        const big=k%5===0;
        dial.rod(tick(2.34,.239),tick(big?1.89:2.19,.239),big?.076:.035,iron,4);
      }
      dial.glow([0,0,.42],6.48,0xff9441,.27);
      ctx.stationary(dial.finish(holder));
      for(const [interval,l,w,z] of [[43200,1.34,.21,.31],[3600,1.98,.125,.43],[60,2.15,.065,.54]]){
        const hand=group(holder,0,0,z);
        const g=new Batch();
        g.box(0,l*.38,0,w,l*1.23,.063,interval===60?0xa72c32:iron);
        if(interval===60)g.ball(0,0,0,.175,.175,.124,iron,8,4);
        ctx.detail(g.finish(hand,true),interval===60?98:184);
        hands.push({hand,interval});
      }
    }
    move(t=>{
      const seconds=ctx.clock(t);
      for(const {hand,interval} of hands)hand.rotation.z=-tau*seconds/interval;
    });
    // Curved slate cap, copper flashing and a lit lookout below the finial.
    const cap=(y,r,r1,h,c,lit=0)=>b.post(0,y,0,r,h,c,8,r1,lit);
    cap(20.2,5.88,2.72,3.55,blue);
    cap(23.69,2.86,2.71,.38,bronze);
    cap(24,2.2,2.23,2.55,0xffb055,.86);
    cap(26.55,2.82,2.94,.42,green);
    cap(26.97,3.04,1.25,2.58,blue);
    cap(29.55,1.25,.14,2.78,green);
    cap(32.26,.111,.08,1.93,gold,.36);
    for(let i=0;i<8;i++){
      const a=tau*i/8;
      const line=[[5.92,20.26],[2.8,23.81],[2.49,24],[2.49,26.59],[3.08,27],[1.3,29.57],[.14,32.32]];
      g.line(line.map(([r,y])=>polar(a,r,y)),.109,bronze,5,.21);
      g.post(...polar(a,2.18,24),.29,2.62,slate,5);
    }
    b.ball(0,32.58,0,.44,.44,.44,gold,8,4,.77);
    ctx.pennant(front,0,33.58,0,2.65,1.08);
    g.glow([0,25.22,2.39],6.29,0xffab40,.84);
    for(const s of [-1,1]){
      for(let i=0;i<6;i++)pine(g,s*(18.31+R()*6.39),.05,-2.7-R()*10.3,6.35+R()*8.23);
    }
    ctx.stationary(b.finish(front),g.finish(front));ctx.detail(ctx.stationary(carving.finish(front,true)),122);
  }
  clock();

  function workshop(){
    const base=group(scene,...polar(162*rad,68,4.6),162*rad);
    const b=new Batch(),fine=new Batch();
    const copper=0xb2743f;
    function deck(r,y,h,c,e=r,l=0){b.post(0,y,0,r,h,c,20,e,l);}
    // The dynamo house sits on a rounded pier projecting over the canal.
    deck(9.35,-5,5.2,0x604657);
    deck(9.53,.16,.52,mortar);deck(9.14,.69,1.14,iron);
    deck(8.77,1.82,6.62,green);
    deck(9.15,8.44,.68,mortar);
    deck(9.23,9.08,1.72,slate,7.48);
    deck(7.65,10.76,.44,copper,7.59,.26);
    deck(5.44,11.11,.87,iron,4.31);
    deck(3.81,11.98,.63,gold,3.05,.46);
    for(let j=0;j<20;j++) {
      const a=j*tau/20,u=(a-.105),v=a+.105;
      for(let k=0;k<2;k++){
        const y=2.58+2.47*k;
        b.quad(polar(u,8.87,y),polar(v,8.87,y),polar(v,8.87,y+2.05),polar(u,8.87,y+2.05),
          0xf88a35,.92,0xff9f33,0xffd777,0xffca72);
      }
      const p=polar(a+.147,8.88,1.47);
      b.post(...p,.295,7.11,copper,5);
      fine.post(...polar(a,8.91,1.92),.074,6.1,iron,4);
      fine.line([polar(a,9.32,9.1),polar(a,7.62,10.87)],.104,gold,5,.33);
      b.glow(polar(a,9.3,4.61),3.28,0xff7639,.51);
    }
    for(let s=0;s<2;s++){
      const x=s?14.51:-14.51,z=s?-5:-3;
      b.box(x,4.12,z,12.27,9.05,6.38,0x8a5252);
      b.box(x,9.11,z,13.1,.53,7.2,bronze);
      // Repeated sawtooth skylights.
      for(let j=0;j<4;j++){
        const u=x-6.1+j*3.1;
        b.tri([u,9.35,z+3.14],[u+3.08,9.35,z+3.14],[u+2.65,11.81,z+3.14],0xffc375,.74);
        b.quad([u,9.35,z+3.17],[u,9.35,z-3.24],[u+2.67,11.9,z-3.24],[u+2.67,11.9,z+3.17],blue);
        b.quad([u+3.1,9.35,z+3.17],[u+3.1,9.35,z-3.24],[u+2.67,11.9,z-3.24],[u+2.67,11.9,z+3.17],0xffb942,.69);
        arch(fine,u+1.58,2.52,z+3.26,1.025,5.3,.254,mortar);
      }
      b.box(x,1.91,z,13,.46,6.71,mortar);
      const p=x+s*2;
      for(let i=0;i<2;i++){
        const h=13.16+4.3*i;
        b.post(p-3*i,4.15,z-2.14,1.03,h,brick,10,.741);
        for(let j=0;j<3;j++)b.post(p-3*i,3.72+h-.54*j,z-2.14,.92,.23,mortar,10);
      }
    }
    ctx.stationary(b.finish(base));ctx.detail(ctx.stationary(fine.finish(base,true)),158);
    // Driven, inclined brass gimbals. All bands turn about the same centre.
    const spindle=group(base,0,21.21,0);
    ctx.mark('workshop',spindle);
    const core=new Batch();
    core.ball(0,0,0,2.37,2.37,2.37,0xffd487,22,15,.96);
    core.glow([0,0,2.52],10.6,0xffb03b,.93);
    core.glow([0,0,-2.52],10.6,0xffa531,.91);
    core.finish(spindle);
    const rings=[];
    for(const [j,r] of [4.85,7.09,9.05].entries()){
      const bearing=group(spindle);
      const circle=new Batch();
      circle.hoop([0,0,0],r,j===2?.291:.162,copper,2,64,.38);
      circle.hoop([0,0,0],r-.245,.054,0xffdb89,2,64,.98);
      if(j===2){
        for(let k=0;k<72;k++){
          const a=k*tau/72,p=(r,z)=>[r*sin(a),r*cos(a),z];
          circle.rod(p(r,.25),p(r-(k%6?.34:.69),.265),k%6?.066:.128,gold,4,undefined,.83);
        }
      }
      circle.ball(r,0,0,1.02,1.02,1.02,j?0xc47d48:0x75dcff,12,7,.71);
      circle.glow([r,0,.87],3,0xffcb6e,.93);
      circle.finish(bearing,true);
      rings.push(bearing);
    }
    // Each socket on the outer brass arc corresponds to a featured
    // project. The moving lens and the smaller gimbals share its drive.
    const scale=new Batch(),last=Math.max(1,ctx.featureCount-1);
    const arc=(i,r=12.86,z=.42)=>{
      const a=(i/last-.5)*3.37;
      return [r*sin(a),21.21+r*cos(a),z];
    };
    for(let i=0;i<=last*12;i++){
      const u=i/12;
      if(i)scale.rod(arc(u-1/12),arc(u),.077,bronze,5,.077,.54);
      scale.rod(arc(u,12.96),arc(u,i%6===0?12.23:12.66),.046,gold,4,.046,.85);
      if(i%12===0){
        const [x,y,z]=arc(u);
        scale.ball(x,y,z,.66,.66,.66,bronze,12,6,.18);
        scale.hoop([x,y,z+.4],.54,.085,ivory,2,20,.85);
        scale.glow([x,y,z+.79],2.12,0xffd47f,.78);
        ctx.mark('orbit'+u,base,x,y,z+.82);
      }
    }
    scale.finish(base);
    const slider=group(base),lens=new Batch();
    lens.hoop([0,0,0],.92,.115,gold,2,24,.95);
    lens.ball(0,0,0,.44,.44,.44,0xfff4ce,12,6,1);
    lens.glow([0,0,.56],5.32,0xffbc51,.94);
    lens.finish(slider);
    // The projector starts at the brass spindle and fans out to the
    // actual corners of the glass. The light is in front of the roof,
    // but still clipped by the depth of the instrument itself.
    const shape=new T.BufferGeometry();
    const vertices=new T.BufferAttribute(new Float32Array(9),3);
    shape.setAttribute('position',vertices);
    shape.setAttribute('uv',new T.Float32BufferAttribute([.5,0,0,1,1,1],2));
    const strength={value:0};
    const fan=new T.Mesh(shape,new T.ShaderMaterial({
      uniforms:{...ctx.uniforms,strength},side:T.DoubleSide,depthWrite:false,
      transparent:true,blending:T.AdditiveBlending,
      vertexShader:`varying vec2 v;
        void main(){v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 v;uniform float time,strength;
        void main(){
          float q=(v.x-.5)/max(v.y,.0001);
          float glitter=.08*sin(q*79.-time*1.6)+.045*sin(q*253.+time*1.2);
          float glow=.24+glitter+.8*pow(2.*abs(q),94.)+.34*pow(1.-v.y,3.);
          gl_FragColor=vec4(1.,.74,.36,glow*strength);
        }`
    }));
    fan.frustumCulled=false;
    scene.add(fan);
    const pt=new T.Vector3();
    function project(at){
      const plate=ctx.visit?.plate,cam=ctx.camera;
      const k=Math.max(0,1-Math.abs(at-3)*8);
      fan.visible=!!(plate&&k);
      if(!fan.visible)return;
      spindle.getWorldPosition(pt);
      vertices.setXYZ(0,pt.x,pt.y,pt.z);
      const depth=-pt.applyMatrix4(cam.matrixWorldInverse).z*.64;
      const screen=pt.applyMatrix4(cam.projectionMatrix);
      const reach=clamp((plate.y-.5+.5*screen.y)*11);
      strength.value=k*reach*reach*(3.-2.*reach)*(.62+.72*ctx.visit.pulse)*(1.-.45*ctx.uniforms.day.value);
      for(let i=1;i<=2;i++){
        pt.set((i===1?plate.x:plate.right)*2-1,1-plate.y*2,0).applyMatrix4(cam.projectionMatrixInverse);
        pt.multiplyScalar(-depth/pt.z).applyMatrix4(cam.matrixWorld);
        vertices.setXYZ(i,pt.x,pt.y,pt.z);
      }
      vertices.needsUpdate=true;
    }
    move((t,at)=>{
      project(at);
      const feature=ctx.visit?.feature||0;
      slider.position.set(...arc(feature,12.86,1.25));
      spindle.rotation.y=.245*sin(t*.163);
      rings[0].rotation.set(1.29,.18,t*.34+feature*.81,'YXZ');
      rings[1].rotation.set(.656,1.13,-t*.22,'YXZ');
      rings[2].rotation.set(.262,-.288,t*.098-feature*.42,'ZXY');
    });
  }
  workshop();
});
