// Four physical ridgelines behind an island of rock, pines and terraces.
// All the quays, buildings and rails are placed against this same coastline.
window.Bay && (window.Bay.coast = ctx=>{
  const {T,scene,uniforms,random:R,pick,tint,clamp,mix,tau,rad,polar,group,Batch,small}=ctx;
  const {sin,cos,pow,abs,max,min,PI}=Math;
  function ridges(){
    const mountains=new T.Group();
    const pos=[],index=[],sparse=[],colors=[];
    const peak=(angle,n)=>.42*sin(n*angle+.46)+.25*sin((n*2+1)*angle-1.28)+
      .16*sin((3*n+7)*angle+1.67)+.085*sin((9*n+2)*angle)+.025*cos(n*23*angle);
    // Broken, asymmetric crests in world space. More samples go along the
    // skyline than down the slope so the ridges hold up in a slow pan.
    const crags=(a,j)=>{
      const cut=q=>abs(sin(q));
      const u=a+.011*sin(a*22)+.006*sin(a*33);
      return .35-cut((8+j)*u+1.1*j)*.49-.21*cut(34*u)+
        .097*cut(71*a+.3*j)-.061*cut(132*a+2*j)+.036*cut(240*a);
    };
    for(let j=0;j<4;j++){
      const steps=(small?[282,354,538,714]:[465,628,969,1368])[j];
      const distance=315+j*133;
      const start=pos.length/3;
      const rows=j===3?5:3;
      for(let i=0;i<steps;i++) {
        const a=tau*i/steps;
        const belly=.61+.28*sin(5*a+1.63*j)+.20*sin(12*a-1.2*j);
        const rise=.54+peak(a+j,7+j)+.12*sin(18*a)+.25*belly;
        const spike=crags(a,j)*(.61+.097*j);
        const base=distance*(1+.092*sin(3*a+1.6*j)+.039*peak(a,5));
        for(let k=0;k<rows;k++){
          const f=1-k/(rows-1);
          const y0=distance*(.020+.017*j)*max(.08,rise+spike*f*f)+distance*(.009+.009*j);
          const h=f*y0+f*(R()-.5)*(2.+1.01*j)-(!f?8:0);
          const b=a+(.014*sin(a*9+j)+.004*sin(a*16-j))*k+(R()-.5)*.001;
          const d=base-27*k+8*sin(k*.4+a*22+j)+R()*2;
          pos.push(...polar(b,d,h));
          colors.push(f,j/3,R());
          const u=i*rows+k+start,v=((i+1)%steps)*rows+k+start;
          if(k>0)index.push(u-1,u,v-1,v-1,u,v);
          if(i%2===0&&k>0){
            const s=(i+2>=steps?0:i+2)*rows+k+start;
            sparse.push(u-1,u,s-1,s-1,u,s);
          }
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('heightData',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(index);
    const compact=new T.BufferGeometry();
    compact.setAttribute('position',geo.attributes.position);
    compact.setAttribute('heightData',geo.attributes.heightData);
    compact.setIndex(sparse);
    ctx.keep(geo);
    ctx.keep(compact);
    const material=new T.ShaderMaterial({uniforms,extensions:{derivatives:true},side:T.DoubleSide,
      vertexShader:`
        attribute vec3 heightData;
        varying vec3 data,world;
        void main(){
          data=heightData;world=position;
          gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec3 data,world;
        uniform float day;
        float stone(vec2 p) {
          p.x=mod(p.x,512.);
          vec3 s=fract(p.xyx*vec3(.11369,.13687,.11913));
          s+=dot(s,s.yzx+19.19);
          return fract((s.x+s.y)*s.z);
        }
        float vein(vec2 p) {
          vec2 a=floor(p),t=fract(p);
          t=t*t*(3.-2.*t);
          return mix(mix(stone(a),stone(a+vec2(1,0)),t.x),
                     mix(stone(a+vec2(0,1)),stone(a+1.),t.x),t.y);
        }
        void main(){
          vec3 n=normalize(cross(dFdx(world),dFdy(world)));
          float ridge=clamp(dot(n,vec3(-.61,.61,-.51)),0.,1.);
          float high=world.y/length(world.xz);
          float longitude=atan(world.x,world.z)*(512./6.2831853);
          vec2 p=vec2(longitude+.067*world.y,world.y);
          float folds=vein(p*vec2(1.,.049));
          float cut=vein(p*vec2(4.,.226)+1.44*folds);
          float sun=smoothstep(.26,1.,.65*ridge+.39*folds+.25*(cut-.5));
          vec3 cold=mix(vec3(.038,.098,.233),vec3(.236,.249,.549),data.y);
          cold+=vec3(.137,.136,.196)*(.75*sun+.23*folds+.18*cut);
          vec3 rock=mix(cold,cold*.76+vec3(.24,.331,.427),day);
          float line=high*4.2+.33*data.x+.29*folds+.17*cut+.181*sun+.13*data.z;
          float snow=smoothstep(.964,1.137,line)*smoothstep(.35,.99,data.y);
          vec3 ice=mix(vec3(.437,.476,.769),vec3(.979,.735,.729),sun);
          ice=mix(ice,vec3(.783,.859,.976)+sun*.21,day);
          vec3 light=mix(rock,ice,snow*(.69+.28*cut));
          float band=.73+sin(world.x*.031+world.z*.016+world.y*.06)*.139;
          float fog=band*(1.-smoothstep(.08,.86,data.x+.21*(folds-.5)));
          gl_FragColor=vec4(mix(light,mix(vec3(.468,.474,.781),vec3(.806,.86,.982),day),fog),1.);
        }`
    });
    const ridge=new T.Mesh(geo,material);
    ctx.onQuality(level=>{ridge.geometry=level?compact:geo;});
    mountains.add(ctx.stationary(ridge));scene.add(mountains);
  }
  ridges();
  ctx.reseed(1795034400);

  const angleDiff=(a,b)=>Math.atan2(sin(a-b),cos(a-b));
  const bump=(a,b,w)=>Math.exp(-((angleDiff(a,b*rad)/(w*rad))**2));
  const shore=a=>51+5*cos(a*5+.1)+3*sin(13*a)+1.83*sin(21*a)+12*bump(a,30,17)-11*bump(a,110,13)+10*bump(a,190,27);
  function hill(a,r) {
    const level=clamp(1-r/shore(a));
    const y=26*level+5*sin(a*3+1)*level+4*level*cos(a*7)+2.27*cos(r*.16+4*a)+.99*sin(a*16+r*.32);
    return max(1.4,2.8+y-11*bump(a,108,25)*level)*clamp(level*24);
  }
  const base=new Batch(),edge=new Batch();
  const grid=[];
  for(let i=0;i<163;i++){
    const a=tau*i/163,row=[];
    for(let j=0;j<=16;j++){
      const r=shore(a)*(j/16);
      const y=j===0?28:j===16?-1.6:hill(a,r);
      const colour=tint(0x0e2550,0x477874,R()*.77+.1);
      row.push([polar(a,r,y),colour]);
    }
    grid.push(row);
  }
  for(let i=0;i<grid.length;i++)for(let k=0;k<16;k++){
    const a=grid[i],b=grid[(i+1)%grid.length];
    base.quad(a[k][0],b[k][0],b[k+1][0],a[k+1][0],a[k][1],0,b[k][1],b[k+1][1],a[k+1][1]);
  }
  function rock(target,x,y,z,r,h,col) {
    const a=R()*tau,k=5;
    const p=(i,f)=>[x+cos(a+i*tau/k)*r*(1-f*.31)+.19*r*f,y+h*f,z+sin(a+i*tau/k)*r*(1.15-f*.67)];
    for(let i=0;i<k;i++) {
      const top=tint(col,0x8b83a4,.24*R());
      target.quad(p(i,0),p(i+1,0),p(i+1,1),p(i,1),col,0,col,top,top);
      target.tri(p(i,1),p(i+1,1),[x,y+h*1.31,z],top);
    }
  }
  for(let i=0;i<235;i++){
    const a=i*tau/235;
    const [x,,z]=polar(a,shore(a)-1.8+R()*4);
    rock(base,x,-1.5,z,1.86+R()*2.61,2+R()*3,pick([0x37436b,0x283455,0x5b5b79]));
  }
  // Gentle stone arcs leave a broad, open channel beneath the railway.
  function quay(begin,end,inside,outside,h) {
    const count=Math.ceil((end-begin)*.78);
    for(let k=0;k<count;k++) {
      const a=mix(begin,end,k/count)*rad,b=mix(begin,end,(k+1)/count)*rad;
      const r=outside;
      base.quad(polar(a,r,-1),polar(b,r,-1),polar(b,r,h),polar(a,r,h),0x374465,0,0x263557,0x8c7992,0x6f6e88);
      base.quad(polar(a,r,h),polar(b,r,h),polar(b,inside,h),polar(a,inside,h),0xab8c83);
      for (const q of [a,b])if(q===begin*rad||q===end*rad)base.quad(polar(q,inside,-1),polar(q,r,-1),polar(q,r,h),polar(q,inside,h),0x59688a);
      for(const k of [.51,h-.27,h-.046]){
        edge.quad(polar(a,r+.04,k-.113),polar(b,r+.04,k-.113),polar(b,r+.04,k),polar(a,r+.04,k),0xd1b597);
      }
      if(k%2===0) {
        const p=polar(a,r-.49,h);
        edge.post(...p,.088,2.24,0x463d48,5);
        edge.post(...polar(a,r-.49,h+2.24),.176,.45,0xffc175,5,.254,.98);
        edge.glow(polar(a,r-.49,h+2.57),3.3,0xff9d46,.83);
      }
    }
  }
  quay(25,75,26,72,5.8);quay(138,188,23,73,4.6);
  quay(193,242,28,81,2.1);quay(276,337,23,61,3.4);
  // Terraces made of gabled workers' cottages. Their irregular lit windows
  // also provide the fine points reflected between the larger landmarks.
  const bld=new Batch(),lights=new Batch();
  const tile=[0x336678,0x344063,0x284159,0x74506a,0x663947,0x425f72];
  const plaster=[0xad795c,0x917989,0xad8b87,0xd2b18c,0xafa6a6,0x92647a];
  function cottage(a,r,y,w,h,d){
    const base=polar(a,r,y);
    const cs=cos(a),sn=sin(a);
    const at=(x,z,j)=>[base[0]+x*cs+z*sn,y+j,base[2]-x*sn+z*cs];
    const wall=pick(plaster),roof=pick(tile);
    bld.box(base[0],y+(h-3)/2,base[2],w,h+3,d,wall,a);
    const rise=.65+R()*1.65;
    for(const dir of [-1,1]) {
      const v=dir*(w*.5+.19),u=d*.5+.22;
      bld.quad(at(v,u,h),at(v,-u,h),at(0,-u,h+rise),at(0,u,h+rise),roof);
      bld.tri(at(-w*.5,dir*d*.5,h),at(w*.5,dir*d*.5,h),at(0,dir*d*.5,h+rise),wall);
    }
    if(R()<.46) {
      const [x,,z]=at(w*.21,-d*.29,0);
      bld.box(x,y+h+.85,z,.62,2.12,.63,0x503f58,a);
    }
    for(let row=h-1.36;row>.04;row-=2.13){
      for(let s=-1;s<=1;s++){
        if(R()<.41)continue;
        const x=w*.291*s,z=d*.5+.057;
        const light=pick([0xffba62,0xffd381,0xe68c33,0xff9349,0xa3d5ff]);
        lights.quad(at(x-.31,z,row),at(x+.31,z,row),at(x+.31,z,row+.82),at(x-.31,z,row+.82),light,.6+R()*.38);
        if(R()<.23)lights.glow(at(x,z+.15,row+.44),2.83,light,.41);
      }
    }
  }
  for(let r=13;r<54;r+=7.25){
    const count=Math.floor(tau*r/6.3);
    for(let k=0;k<count;k++){
      const a=tau*(k+R()*.18)/count;
      if(R()<.19||r>ctx.radius(a)-6.7||r>shore(a)-4 || r>39&&bump(a,106,22)>.54)continue;
      const y=hill(a,r);
      cottage(a,r,y-.9,3.54+R()*2.38,3.3+R()*5.1,3.1+R()*2.24);
    }
  }
  // On the far shore only the silhouettes and a handful of lights remain.
  for(let i=0;i<180;i++){
    const a=tau*R(),r=232+32*R(),h=1.7+R()*4;
    const [x,,z]=polar(a,r);
    rock(base,x,-1.5,z,9+7*R(),h*1.03,pick(tile));
    base.glow([x,h,z],4,0xffab60,.57);
  }
  ctx.stationary(base.finish(scene),edge.finish(scene,true),bld.finish(scene),lights.finish(scene,true));
  // Hand-placed trees are also used around the clock and wheel.
  const trees=new Batch();
  function pine(target,x,y,z,h) {
    const a=R()*tau;
    const c=pick([0x173456,0x15354c,0x132a4c,0x26525e]);
    const light=tint(c,0x609183,.17+R()*.37);
    const w=h*(.134+R()*.081);
    target.post(x,y-.46,z,h*.028,h*.58,0x35243b,4,h*.012);
    for(let j=0;j<4;j++){
      const k=j*.18+.13;
      const b=w*(1-j*.19);
      for(let i=0;i<6;i++){
        const point=(q,f)=>[x+b*f*cos(q*PI/3+a+j),y+h*(k+.075*R()),z+b*f*sin(q*PI/3+a+j)];
        target.tri(point(i,1),point(i+.62,.88),[x,y+h*(k+.33),z],c,0,c,light);
        if(!small)target.tri(point(i+.46,.76),point(i+1,.96),[x,y+h*(k+.33),z],c,0,c,light);
      }
    }
  }
  let innerGrove;
  for(let i=0;i<(small?120:197);i++){
    if(i===(small?84:134))innerGrove=trees.index.length;
    const a=R()*tau,r=R()*39+6;
    const [x,,z]=polar(a,r);
    pine(trees,x,hill(a,r)-.16,z,3.6+6.3*R());
  }
  const forest=trees.finish(scene);
  forest.layers.set(2);
  ctx.stationary(forest);
  ctx.onQuality(level=>forest.geometry.setDrawRange(0,level?innerGrove:Infinity));
  Object.assign(ctx,{pine,rock,shore,hill});
});
