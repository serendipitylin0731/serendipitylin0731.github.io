// The rack railway is one closed line. Every car and bogie samples the
// same arclength table, including when the reader reverses the camera.
window.Bay && (window.Bay.rail = ctx=>{
  const {T,group,scene,rad,tau,polar,add,lerp,norm,sub,Batch,tint,move,small,clamp,mix}=ctx;
  const {cos,sin,PI,atan2,hypot,floor}=Math;
  const steel=0x39455c,stone=0x937c82,trim=0xf0cf9c,gold=0xe69e54,dusk=0x444175;
  // Return to the hillside on both sides. The bay is crossed on the
  // longest part of the line. The west loop continues behind the funfair.
  function track(a) {
    const u=(a/rad%360+360)%360;
    const s=clamp((u-3)/38)*clamp((151-u)/35);
    const bend=s*s*(3-2*s);
    return polar(a,mix(51+1.69*sin(4*a),75+2.04*cos(a*6.4+.42),bend),10.6+2.4*(1-bend));
  }
  ctx.radius=a=>{const [x,,z]=track(a);return hypot(x,z);};
  const points=[],lengths=[0],steps=480;
  for(let i=0;i<=steps;i++) {
    const p=track(tau*i/steps);
    points.push(new T.Vector3(...p));
    if(i)lengths.push(lengths[i-1]+points[i].distanceTo(points[i-1]));
  }
  const L=lengths[steps];
  function along(s) {
    const d=(s%L+L)%L;
    let a=0,b=steps;
    while(b-a>1) {
      const k=(a+b)>>1;
      if(lengths[k]>d)b=k;
      else a=k;
    }
    return points[a].clone().lerp(points[b],(d-lengths[a])/(lengths[b]-lengths[a]));
  }
  function pos(a,side=0,height=0){
    const p=track(a);
    const t=norm(sub(track(a+.002),track(a-.002)));
    return add(p,[-t[2]*side,height,t[0]*side]);
  }
  const bed=new Batch(),details=new Batch();
  // Three lamps on the seaside parapet. Their real position, including
  // the curve of the line, determines where the landing links start.
  for(const [i,angle] of [-34,7,29].entries()){
    const f=angle*rad;
    const post=pos(f,2.35,0);
    const head=add(post,[0,3.18,0]);
    const finial=add(head,[0,1.36,0]);
    bed.rod(post,head,.15,steel,6,.086);
    bed.rod(head,finial,.44,trim,7,.25,.93);
    bed.rod(finial,add(finial,[0,.63,0]),.56,gold,7,.036,.69);
    const lamp=group(scene,...add(head,[0,.72,0]));
    ctx.mark('pier'+i,lamp);
    const halo=new Batch();
    halo.glow([0,0,.34],7.5,0xffc268,.95);
    halo.finish(lamp);
    const power=lamp.children[0].geometry.attributes.lamp;
    let lit=0;
    move(t=>{
      if(ctx.visit?.mooring!==i&&!lit)return;
      lit=clamp(lit+(ctx.visit?.mooring===i?1:-1)*ctx.delta*4);
      const a=lit*lit*(3-2*lit);
      power.setXY(0,7.5+a*(5+1.2*sin(5*t)),.95+a*.75);
      power.needsUpdate=true;
    });
  }
  const A=66,B=140,arches=7;
  // The keystones and soffits share a curved centre line with the rails.
  for(let j=0;j<arches;j++) {
    const a=mix(A,B,j/arches)*rad,b=mix(A,B,(j+1)/arches)*rad;
    const cut=.021;
    const c=a+cut,h=b-cut;
    const u0=pos(a);
    for(const [r,k,y,w,col] of [[2.73,-1.1,1.71,2.63,0x585976],[2.55,.61,.41,2.47,trim],[2.32,1.02,1.87,2.06,stone],[2.5,2.89,.36,2.55,trim]]) {
      bed.post(u0[0],k,u0[2],r,y,col,8,w);
    }
    for(let i=0;i<18;i++) {
      const f=PI*i/18,g=PI*(i+1)/18;
      const point=(t,side,k=0,top=false)=>{
        const theta=(h+c)*.5-cos(t)*((h-c)*.5+k/75);
        return pos(theta,side,top?-1.08:-7.48+(5.56+k)*sin(t));
      };
      for(const sign of [-1,1]) {
        const p=sign*1.95;
        bed.quad(point(f,p),point(g,p),point(g,p,0,true),point(f,p,0,true),0x555577,0,0x655d74,0xab8d86,0xaa908e);
        const q=p*1.018;
        const clave=trim;
        details.quad(point(f,q),point(g,q),point(g,q,.53),point(f,q,.53),i%2?0xba9a87:clave);
        if(sign>0) {
          details.quad(point(f,q+.03,.55),point(g,q+.03,.55),point(g,q+.03,.65),point(f,q+.03,.65),gold,.59);
        }
      }
      bed.quad(point(f,1.95),point(g,1.95),point(g,-1.95),point(f,-1.95),dusk);
    }
    for(const sign of [-1,1]) {
      const q=sign*1.96;
      bed.quad(pos(c,q,-7.48),pos(c,q,-1.06),pos(a-cut,q,-1.06),pos(a-cut,q,-7.48),0x88757a);
    }
    const light=pos(a,2.17,-3.52);
    details.post(...light,.23,.76,0xffc375,6,.32,.96);
    details.glow(add(light,[0,.4,0]),4.76,0xff9852,.86);
    details.glow(pos((a+b)/2,1.8,-2.5),5.38,0xff9e47,.49);
  }
  const n=180;
  for(let i=0;i<n;i++) {
    const a=tau*i/n,b=tau*(i+1)/n,deg=a/rad;
    const open=deg>20&&deg<180;
    for(const s of [-1,1]) {
      const side=2.06*s;
      bed.quad(pos(a,side,-1.26),pos(b,side,-1.26),pos(b,side,-.12),pos(a,side,-.12),steel,0,steel,stone,trim);
      if(open) {
        for(const h of [-1.09,-.38,.46,.85]){
          details.rod(pos(a,side,h),pos(b,side,h),h<0?.105:.047,h<0?trim:steel,4,h<0?.105:.047,h===-1.09?.33:0,false);
        }
        details.rod(pos(a,side,-.2),pos(a,side,.98),.071,steel,4);
        details.rod(pos(a,s*.815,.019),pos(b,s*.815,.019),.085,0x938e90,4,.085,0,false);
      }
    }
    bed.quad(pos(a,2.06,-.1),pos(b,2.06,-.1),pos(b,-2.06,-.1),pos(a,-2.06,-.1),steel);
    bed.quad(pos(a,2.06,-1.26),pos(b,2.06,-1.26),pos(b,-2.06,-1.26),pos(a,-2.06,-1.26),dusk);
    if((deg<A-1||deg>B-1)&&i%3===0) {
      const q=track(a);
      bed.post(q[0],0,q[2],1.9,q[1]-1.19,stone,7,1.32);
      bed.post(q[0],q[1]-2,q[2],1.32,.91,trim,7,2.09);
    }
    if(open && i%4===0) {
      const a1=a+tau*4/n;
      details.rod(pos(a,-1.87),pos(a,-1.87,5.3),.083,steel,5,.069);
      details.rod(pos(a,-1.87,4.91),pos(a,.56,4.91),.071,steel,4);
      details.rod(pos(a,-1.87,4.06),pos(a,-.79,4.91),.064,steel,4);
      details.rod(pos(a,0,4.81),pos(a1,0,4.81),.027,0x5e6170,3,.027,0,false);
      details.glow(pos(a,-1.78,4.52),1.4,0xffaa62,.64);
    }
  }
  ctx.stationary(bed.finish(scene),details.finish(scene,true));

  // Narrow cream enamel cars with a brass belt, a pantograph, glazed
  // clerestory, individual seats, step and two pairs of wheels.
  const red=0x963849,cream=0xffe6bc,navy=0x174254;
  function carriage(kind,body) {
    const g=new Batch(),fine=new Batch();
    const nose=kind===0,tail=kind===3;
    g.box(0,.44,0,7.95,.31,2.2,0x252a3a);
    g.box(0,1.06,0,8.35,1.12,2.42,body);
    g.box(0,2.143,0,8.26,1.65,2.31,cream,0,.15);
    g.box(0,2.972,0,8.51,.18,2.57,body);
    g.box(0,3.109,0,8.16,.22,2.22,0x38516d);
    g.box(0,3.278,0,6.74,.16,1.52,steel);
    for(const s of [-1,1]) {
      for(const y of [.73,1.43,2.81])g.box(0,y,s*1.225,8.38,.081,.079,gold,0,.53);
      for(let j=-3;j<=3;j++){
        const x=j*1.095;
        const z=s*1.192;
        const col=(j+kind)%3===0?0xffb85d:0xffdc92;
        g.quad([x-.451,1.66,z],[x+.451,1.66,z],[x+.451,2.644,z],[x-.451,2.644,z],col,.985);
        fine.box(x,2.465,z*1.014,.908,.055,.021,0x543543);
        if((j+kind)%2===0) {
          fine.post(x+.13,1.66,z*1.014,.123,.37,0x4d313d,5,.13);
          fine.post(x+.13,2.011,z*1.014,.127,.153,0x33233a,5);
        }
      }
      g.glow([0,2.11,s*1.45],3.4,0xff8d36,.42);
      for(const x of [-2.54,2.54]) {
        fine.rod([x,.378,s*.62],[x,.378,s*1.057],.383,0x272835,7);
        fine.rod([x,.378,s*1.06],[x,.378,s*1.12],.186,gold,8);
      }
    }
    if(nose||tail) {
      const sign=nose?1:-1;
      for(const z of [-.52,.52]) {
        g.box(4.153*sign,2.15,z,.082,1.14,.93,0xffda97,0,.87);
        g.rod([4.149*sign,1.074,z],[4.303*sign,1.074,z],.176,nose?0xfff4c9:0xff3520,9,.176,.94);
        g.glow([4.46*sign,1.074,z],nose?3.5:1.6,nose?0xffdb94:0xff3513,nose?.77:.91);
      }
      g.box(4.223*sign,.634,0,.43,.199,2.2,steel);
    }
    if(kind===1){
      for(const z of [-.32,.32]){
        fine.line([[-1,3.32,z],[.15,4.05,z],[-.95,4.776,z],[-1.99,4.06,z],[-1,3.32,z]],.071,steel);
      }
      fine.rod([-.95,4.779,-.77],[-.95,4.779,.77],.075,steel,4);
    }
    g.box(-4.29,1.55,0,.32,1.94,1.63,0x20243d);
    const node=group(scene);
    g.finish(node);ctx.detail(fine.finish(node,true),106);
    return node;
  }
  const cars=[];
  for(let k=0;k<5;k++)for(let j=0;j<4;j++) {
    const car=carriage(j,k%2?navy:red);
    if(!j)ctx.mark('train'+k,car,0,3,0);
    cars.push({car,offset:lengths[Math.floor(112*steps/360)]+L*k/5-j*8.65});
  }
  // Reuse the very same survey points and lead car on the small route
  // chart in the chronology, so reversing the reader reverses both.
  ctx.plan={
    path:points.filter((_,i)=>i%4===0).map((p,i)=>(i?'L':'M')+p.x.toFixed(2)+' '+(p.z*.51).toFixed(2)).join('')+'Z',
    train:cars[0].car
  };
  move(t=>{
    for(const {car,offset} of cars) {
      const distance=offset+5.21*t+(ctx.visit?.line||0)*46;
      const a=along(distance-2.54),b=along(distance+2.54);
      car.position.copy(a).lerp(b,.5);
      const v=b.sub(a);
      car.rotation.set(0,atan2(-v.z,v.x),atan2(v.y,hypot(v.x,v.z)),'YXZ');
    }
  });
});
