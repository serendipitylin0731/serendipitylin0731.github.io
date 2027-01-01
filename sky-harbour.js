// The end of the promenade curves towards a smaller rock, home to the
// signal light. The line of sight above it leads back to the anchorage.
window.Bay && (window.Bay.harbour = ctx=>{
  const {T,scene,group,Batch,rad,tau,polar,add,lerp,tint,pick,move,random:R,pine,rock,uniforms}=ctx;
  const {sin,cos,PI,abs}=Math;
  const cream=0xffd799,gold=0xf8ad51,brass=0xba7046,red=0xc64043,claret=0x9e3545;
  const iron=0x23344c,teal=0x157079,navy=0x1d3c5a;
  function festoon(g,a,b,sag,n){
    const at=t=>add(lerp(a,b,t),[0,-4*sag*t*(1-t),0]);
    for(let i=0;i<n;i++){
      const p=at(i/n),q=at((i+1)/n);
      const colour=pick([0xffba5d,0xffcd74,0xff7953,0xffd986,0x8bdcff]);
      g.rod(p,q,.033,iron,3,.033,0,false);
      g.post(p[0],p[1]-.27,p[2],.124,.22,colour,5,.097,.98);
      g.glow(add(p,[0,-.26,.12]),1.21,colour,.58);
    }
  }
  function pavilion(g,x,y,z,r,h,colour){
    for(let j=0;j<16;j++){
      const a=j*tau/16,b=(j+1)*tau/16;
      const p=(t,w,v)=>[x+w*r*sin(t),y+v*h,z+w*r*cos(t)];
      const c=j%2===0?cream:colour;
      g.quad(p(a,1,.62),p(b,1,.62),p(b,.35,.83),p(a,.35,.83),c,.42);
      g.tri(p(a,.35,.83),p(b,.35,.83),p(0,0,1.07),c,.5);
      g.quad(p(a,1,.62),p(b,1,.62),p(b,1,.56),p(a,1,.56),c,.51);
      g.rod(p(a,1,.6),p(b,1,.6),.053,gold,4,.053,.88);
      if(!(j%2)){
        g.rod(p(a,.83,0),p(a,.83,.64),.092,brass,5);
        g.glow(p(a,.95,.53),1.35,gold,.86);
      }
    }
    g.post(x,y,z,r*.94,.43,red,16);
    g.post(x,y+h,z,.061,1.75,gold,4);
    g.tri([x,y+h+1.7,z],[x+1.48,y+h+1.26,z],[x,y+h+.78,z],red,.49);
  }
  function funfair(){
    const place=group(scene,...polar(221*rad,73,2.1),221*rad);
    const staticParts=new Batch(),wheel=new Batch(),fair=new Batch();
    const rotor=group(place,0,15.64,0),cabs=[];
    ctx.mark('wheel',rotor,0,0,2.86);
    const radius=13.03,count=16;
    const at=(a,r,z)=>[r*cos(a),r*sin(a),z];
    const palette=[0xee6857,0x55bbcb,0xffaf57,0xcd749f];
    for(const sign of [-1,1]){
      const z=sign*1.08;
      // The twin trusses are laced and tied together along their outer rims.
      for(const r of [radius-.97,radius,3.08])
        wheel.hoop([0,0,z],r,.118,r===radius?cream:brass,2,64,r===radius?.9:.52);
      for(let i=0;i<count;i++){
        const a=i*tau/count,b=(i+1)*tau/count;
        wheel.rod(at(a,1,z),at(a,radius,z),.071,gold,4,.09,.65);
        wheel.rod(at(a,.59,z),at((a+b)/2,radius-.97,z),.042,cream,3,.043,.72);
        for(const k of [a,b])wheel.rod(at(k,radius,z),at((a+b)/2,radius-.94,z),.048,red,4,.048,.75);
        if(sign>0){
          const c=palette[i%4];
          for(let j=0;j<5;j++){
            const p=at(a+(b-a)*j/5,radius-.42,z+.11);
            wheel.rod(p,add(p,[0,0,.23]),.108,c,5,.102,1);
            wheel.glow(add(p,[0,0,.27]),1.63,c,.53);
          }
        }
      }
      for(const x of [-6.9,6.9]){
        staticParts.rod([x,.19,sign*3.69],[0,15.64,sign*2.21],.68,red,6,.33,.28);
        staticParts.rod([x,.19,sign*4.15],[0,15.64,sign*2.53],.124,gold,5,.079,.93);
        staticParts.box(x,.48,sign*3.71,2.23,.96,2.51,0xa47772);
      }
      staticParts.rod([-5.37,4.19,sign*3.27],[5.37,4.19,sign*3.27],.22,brass,6);
    }
    wheel.rod([0,0,-2.64],[0,0,2.64],1.21,brass,24);
    wheel.rod([0,0,2.64],[0,0,2.76],1.49,0xffcf73,24,1.49,.91);
    wheel.glow([0,0,2.96],5.36,0xff8135,.81);
    for(let i=0;i<count;i++){
      const a=i*tau/count;
      const p=at(a,radius,0);
      wheel.rod(at(a,radius,-1.18),at(a,radius,1.18),.111,iron);
      const mount=group(rotor,...p);
      const car=new Batch();
      const c=palette[i%4];
      for(const s of [-1,1])car.rod([0,.05,s*.25],[0,-1.06,s*.669],.077,iron,5);
      car.post(0,-2.38,0,.84,.64,c,8,1.029,.54);
      car.post(0,-1.74,0,.934,.961,cream,8,.878,.94);
      car.post(0,-.78,0,1.14,.41,c,8,.237,.6);
      for(const x of [-.58,0,.58])car.box(x,-1.24,.827,.074,1.13,.094,iron);
      car.glow([0,-1.29,1.02],2.21,c,.54);
      car.finish(mount);
      cabs.push(mount);
    }
    // The hub rotates but the cabins stay level under gravity.
    wheel.finish(rotor,true);ctx.stationary(staticParts.finish(place));
    const stage=group(place,-14,0,-.89);
    pavilion(fair,-14,0,-.89,5.61,7.59,claret);
    fair.post(-14,0,-.89,1.31,5,brass,10);
    pavilion(fair,13.8,0,1.14,4.44,6.3,teal);
    pavilion(fair,19.7,0,-5.16,3.23,5.76,red);
    for(const x of [-20,-10,0,10,20]){
      fair.post(x,0,5.36,.087,4.76,iron,6);
      if(x<20)festoon(fair,[x,4.71,5.36],[x+10,4.71,5.36],1.085,10);
    }
    for(let i=0;i<10;i++)pine(fair,(i<5?-1:1)*(14.5+6.18*R()),-.24,-10.1-4*R(),5+R()*8.12);
    ctx.stationary(fair.finish(place));
    const carousel=new Batch();
    for(let i=0;i<8;i++){
      const a=i*tau/8;
      carousel.post(...polar(a,3.81,.4),.073,4.14,gold,4,.073,.64);
      carousel.ball(...polar(a,3.81,1.65),.685,.55,.671,i%2?cream:teal,5,4,.61);
      carousel.ball(...polar(a+.137,3.81,2.18),.306,.521,.371,cream,5,3,.58);
    }
    carousel.finish(stage);
    // A passing wave of lights follows the rim without changing the
    // rotation of the cars or moving their click target.
    const sweep=group(place,0,15.64,1.56),bulbs=new Batch();
    for(let j=0;j<3;j++)for(let k=0;k<18;k++){
      const a=j*tau/3-k*.051;
      const c=[0xffda86,0x7cfff2,0xff8f65][j];
      const size=.14-k*.005;
      const p=at(a,radius-.44,0);
      bulbs.ball(...p,size,size,size,c,4,3,.98);
      bulbs.glow(p,3.45-.156*k,c,.89-.048*k);
    }
    bulbs.finish(sweep);
    let lit=0,start=-8;
    move(t=>{
      const phi=t*.098;
      const turn=ctx.visit?.fair||0;
      if(lit!==turn){lit=turn;start=t;}
      const phase=ctx.clamp((t-start)/3.7);
      sweep.rotation.z=phi+t*.19+tau*(phase-sin(tau*phase)/tau);
      sweep.visible=phase<1;
      rotor.rotation.z=phi;
      cabs.forEach((cab,k)=>cab.rotation.z=-phi+.043*sin(1.11*t+k*2.17));
      stage.rotation.y=t*.268;
    });
  }
  funfair();

  function lighthouse(){
    const base=group(scene,...polar(256*rad,94,0),256*rad);
    const cliffs=new Batch(),b=new Batch(),g=new Batch();
    cliffs.post(0,-1,0,13.02,7.33,0x403956,15,9.22);
    cliffs.post(0,6.18,0,9.33,.56,0x52705c,15,9.43);
    for(let j=0;j<69;j++){
      const a=tau*j/69,r=9.41+5.73*R();
      const [x,,z]=polar(a,r);
      rock(cliffs,x,-1,z,1.02+2.97*R(),.88+(.46*R()+.59)*(15.47-r),pick([0x3d3750,0x35405a,0x535672,0x5d5174]));
    }
    for(let j=0;j<18;j++){
      const a=tau*j/18;
      if(sin(a)>.24&&cos(a)>.06)continue;
      pine(cliffs,...polar(a,7.92,6.2),1.47+R()*3.83);
    }
    ctx.stationary(cliffs.finish(base));
    const porcelain=0xf5dec1;
    const band=(y,r,h,c,r1=r,lit=.16)=>b.post(0,y,0,r,h,c,28,r1,lit);
    band(6.67,4.06,.68,iron);band(7.31,3.83,.49,cream);
    for(let i=0;i<5;i++){
      const y=7.74+i*4.08;
      const r=3.43-i*.237;
      band(y,r,4.09,i%2===0?porcelain:red,r-.237,.269);
      for(let k=0;k<4;k++){
        const a=k*tau/4-.17;
        const d=polar(a,r-.075,y+2.2);
        b.box(...d,.96,1.86,.217,navy,a);
        b.box(...polar(a,r+.034,y+2.2),.537,1.46,.11,0xffc36b,a,.92);
        b.glow(polar(a,r+.226,y+2.2),2.26,0xffbb59,.67);
      }
    }
    band(28.1,2.39,.42,red,2.78);band(28.52,2.78,.76,iron,3.56);
    band(29.28,3.68,.33,cream);band(29.61,2.29,.48,iron);
    band(30.09,1.873,3.07,0xffde8d,1.873,.94);
    band(33.15,2.46,.41,gold);band(33.56,2.57,1.81,red,.752,.36);
    band(35.31,.73,.51,brass);band(35.74,.114,2.61,iron);
    b.ball(0,36.17,0,.426,.424,.426,cream,9,5,.8);
    for(let i=0;i<16;i++){
      const a=i*tau/16;
      g.post(...polar(a,3.46,29.4),.067,1.44,iron,5);
      if(i%2===0)g.post(...polar(a,1.957,30.05),.157,3.11,red,6);
      g.rod(polar(a,2.54,33.62),polar(a,.646,35.37),.061,gold,4);
    }
    for(const h of [30.24,30.76])g.hoop([0,h,0],3.46,.069,brass,1,28,.46);
    for(const x of [-1,1])b.glow([x*1.34,31.93,1.97],8.12,0xffb35b,.46);
    // Keeper's cottage and landing steps.
    b.box(4.76,8.38,.86,6.73,3.52,6.11,0xc2a088);
    for(const s of [-1,1]){
      b.quad([1.12,10.18,.86+3.54*s],[8.51,10.18,.86+3.54*s],[8.51,12.28,.86],[1.12,12.28,.86],red,.21);
      const x=4.76+3.36*s;
      b.tri([x,10.11,-2.25],[x,10.11,3.97],[x,12.28,.86],cream);
      b.box(4.94+s*1.47,8.63,3.954,1.43,1.52,.13,0xffc262,0,.96);
      b.box(4.94+s*1.47,8.63,4.035,.079,1.61,.072,iron);
      b.glow([4.94+s*1.47,8.73,4.14],3.5,0xffab4b,.69);
    }
    for(let k=0;k<22;k++)b.box(4.88,6.57-k*.255,4.47+.54*k,2.46,.42,.62,0xc29979);
    for(let k=0;k<4;k++) {
      b.post(4.06,4.36-k*1.54,6.71+k*2.13,.108,3.57,brass,5);
      b.glow([4.06,7.87-k*1.54,6.71+k*2.13],1.74,0xff9938,.64);
    }
    ctx.stationary(b.finish(base),g.finish(base,true));
    // Sweeping Fresnel light. A very gradual falloff keeps the return
    // shot legible when the lamp turns past the lens.
    const optics=group(base,0,31.64,0);
    ctx.mark('lantern',optics);
    const source=new Batch();
    source.glow([0,0,2.49],16.78,0xffdb86,.49);
    source.glow([0,0,3.08],7.2,0xfff3ae,.34);
    source.finish(optics);
    const cone=new T.CylinderGeometry(.96,9.48,56,32,1,true);
    cone.rotateX(-PI/2);cone.translate(0,0,28);
    const aimed={value:0};
    const beam=new T.Mesh(cone,new T.ShaderMaterial({uniforms:{...uniforms,aimed},extensions:{derivatives:true},side:T.DoubleSide,depthWrite:false,
      transparent:true,blending:T.AdditiveBlending,
      vertexShader:`varying float w;varying vec3 ray;
        void main(){w=uv.y;ray=(modelViewMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*vec4(ray,1.);}`,
      fragmentShader:`uniform float day,aimed;varying float w;varying vec3 ray;
        void main(){
          vec3 n=normalize(cross(dFdx(ray),dFdy(ray)));
          float facing=abs(dot(n,normalize(ray)));
          float hot=pow(w,1.74)*smoothstep(0.,.67,facing)*(.155-.131*day);
          hot+=aimed*(.15+.1*w)*smoothstep(.0,.27,w)*smoothstep(.1,.88,facing);
          gl_FragColor=vec4(1.,.745,.366,hot);
        }`}));
    optics.add(beam);
    // A narrower band travels along the optical axis. Its plane faces the
    // eye so the centre of the ray stays on the selected address even when
    // the light is pointing almost straight at the camera on a phone.
    const ribbon=new T.PlaneGeometry(1,1);
    const strip=ribbon.attributes.position;
    const trail=new T.Mesh(ribbon,new T.ShaderMaterial({
      uniforms:{...uniforms,aimed},side:T.DoubleSide,depthWrite:false,
      transparent:true,blending:T.AdditiveBlending,
      vertexShader:`varying vec2 st;
        void main(){st=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform float aimed,day,time;varying vec2 st;
        void main(){
          float x=st.x,y=abs(2.*st.y-1.);
          float pulse=fract(x-time*.68)-.5;
          float glint=exp(-115.*pulse*pulse);
          float glow=.11*pow(1.-y,2.)+.11*exp(-y*21.);
          float streak=(.59+.39*glint)*exp(-y*114.);
          float amount=(glow+streak)*aimed*aimed*(1.-.22*day);
          gl_FragColor=vec4(1.,.79,.405,amount);
        }`
    }));
    trail.frustumCulled=false;
    scene.add(trail);
    // Back-project the selected address to a plane in front of the pier.
    // This keeps the beam inside the world and the light on its receiver,
    // even when the text wraps or the user tilts the camera.
    const target=new T.Vector3(),lamp=new T.Vector3(),roam=new T.Quaternion();
    const spread=new T.Vector3(),eye=new T.Vector3();
    move((t,at)=>{
      optics.rotation.set(0,1.07-.321*t,0);
      const signal=ctx.visit?.signal;
      const q=signal?Math.max(0,1-Math.abs(((at+7)%7)-6)*2):0;
      const k=aimed.value=q*q*(3-2*q);
      trail.visible=k>.001;
      optics.scale.set(1,1,1);
      if(!k)return;
      const camera=ctx.camera;
      optics.getWorldPosition(lamp);
      const depth=-target.copy(lamp).applyMatrix4(camera.matrixWorldInverse).z*.57;
      target.set(signal.x*2-1,1-2*signal.y,0).applyMatrix4(camera.projectionMatrixInverse);
      target.multiplyScalar(-depth/target.z).applyMatrix4(camera.matrixWorld);
      roam.copy(optics.quaternion);
      optics.lookAt(target);
      optics.quaternion.slerp(roam,1-k);
      optics.scale.z=1+(target.distanceTo(lamp)/56-1)*k;
      optics.updateWorldMatrix(true,false);
      target.set(0,0,56).applyMatrix4(optics.matrixWorld);
      spread.subVectors(target,lamp).cross(eye.subVectors(camera.position,lamp)).normalize();
      for(let i=0;i<4;i++){
        const p=i%2?target:lamp,s=(i<2?1:-1)*(i%2?2.82:.67);
        strip.setXYZ(i,p.x+spread.x*s,p.y+spread.y*s,p.z+spread.z*s);
      }
      strip.needsUpdate=true;
    });
  }
  lighthouse();
});
