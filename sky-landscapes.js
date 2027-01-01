// Four physical ridgelines behind an island of rock, pines and terraces.
// All the quays, buildings and rails are placed against this same coastline.
window.Bay && (window.Bay.coast = ctx=>{
  const {T,scene,uniforms,random:R,pick,tint,clamp,mix,tau,rad,polar,Batch,small}=ctx;
  const {sin,cos,abs,max,min,PI}=Math;
  function ridges(){
    const mountains=new T.Group();
    const pos=[],index=[],sparse=[],colors=[],timberline=[];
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
      if(j<2)timberline.push({j,start,steps,rows});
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
          if(j===0&&k>0)sparse.push(u-1,u,v-1,v-1,u,v);
          if(j!==0&&i%2===0&&k>0){
            const s=(i+2>=steps?0:i+2)*rows+k+start;
            sparse.push(u-1,u,s-1,s-1,u,s);
          }
        }
      }
    }
    const reflectedCount=sparse.length;
    // The two low crests carry small stands of fir. Root their silhouettes
    // in interpolated survey points so they never slide when the camera
    // rounds a headland. Keep the nearest crest intact in the light tier.
    for(const {j,start,steps,rows} of timberline){
      for(let i=0;i<steps;i++){
        const a=i*tau/steps,u=3*(start+i*rows),v=3*(start+((i+1)%steps)*rows);
        const patch=.56+.26*sin(a*17+j)+.21*cos(a*31)+.17*sin(a*58);
        const count=Math.floor(patch*(j?3.6:5.3)+R());
        for(let k=0;k<count;k++){
          const t=(k+.14+.75*R())/count,h=(1.04+3.37*R())*(.39+.66*patch);
          const w=(.178+.15*R())*h;
          const x=mix(pos[u],pos[v],t),y=mix(pos[u+1],pos[v+1],t),z=mix(pos[u+2],pos[v+2],t);
          const q=pos.length/3,c=R();
          pos.push(x-w*cos(a),y-.86,z+w*sin(a),x+w*cos(a),y-.86,z-w*sin(a),
            x-.47*sin(a),y+h,z-.47*cos(a));
          colors.push(0,-1-j,c,0,-1-j,c,1,-1-j,c);
          index.push(q,q+1,q+2);
          if(!j)sparse.push(q,q+1,q+2);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('heightData',new T.Float32BufferAttribute(colors,3));
    const fullCount=index.length,compactCount=sparse.length;
    geo.setIndex(index.concat(sparse));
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
          if(data.y<0.){
            vec3 fir=mix(vec3(.094,.139,.274),vec3(.282,.433,.603),day);
            fir+=vec3(.055,.04,.119)*(-1.-data.y)+.048*(data.z-.5)+data.x*.028;
            gl_FragColor=vec4(fir,1.);
            return;
          }
          float ridge=clamp(dot(n,vec3(-.61,.61,-.51)),0.,1.);
          float high=world.y/length(world.xz);
          float longitude=atan(world.x,world.z)*(512./6.2831853);
          // All the noise periods close at the meridian. Warp the smaller
          // erosion channels around the larger folds of the rock.
          vec2 p=vec2(longitude,world.y*.058);
          float folds=vein(p);
          float cut=vein(p*vec2(3.,1.94)+vec2(.77*p.y,.36)+1.96*folds);
          bool reflected=cameraPosition.y<0.;
          float scree=reflected?.5:vein(p*vec2(9.,4.7)+vec2(-5.*p.y,1.2)+cut*2.88+folds*1.7);
          float sun=smoothstep(.23,.93,.57*ridge+.46*folds+.29*(cut-.49)+.17*(scree-.5));
          vec3 cold=mix(vec3(.042,.119,.245),vec3(.226,.237,.507),data.y);
          cold+=vec3(.139,.137,.194)*(.78*sun+.21*folds+.14*cut+.09*scree);
          vec3 rock=mix(cold,cold*.78+vec3(.22,.319,.403),day);
          // Snow collects on high shelves and falls in narrow gullies.
          // Peach light grazes only the tips of the lit faces at dusk.
          float altitude=smoothstep(.35,.99,data.y);
          float line=3.47*high+.42*data.x+.22*folds+.22*cut+.17*scree+.126*sun+.087*data.z;
          float cap=smoothstep(.945,1.074,line);
          float ledge=smoothstep(.84,1.,data.x)*(.29+.71*scree);
          float snow=max(cap,ledge)*altitude*(.85+.15*sun);
          vec3 ice=mix(vec3(.407,.476,.745),vec3(1.,.741,.697),sun);
          ice=mix(ice,vec3(.76,.84,.97)+sun*.236,day);
          vec3 light=mix(rock,ice,snow*(.65+.35*cut));
          // A second, flatter stratum of mist pools across the valleys.
          float banks=reflected?.5:vein(vec2(longitude,world.y*.233+folds));
          float haze=1.-smoothstep(.09,.86,data.x+.196*(folds-.5)+.076*(scree-.5));
          float fog=haze*(.59+.205*banks+.091*sin(world.x*.031+world.z*.016+world.y*.06));
          float ribbon=1.-smoothstep(.025,.205,abs(data.x-.326-.151*(banks-.5)));
          fog+=.093*ribbon*smoothstep(.19,.8,banks);
          vec3 air=mix(vec3(.485,.481,.79),vec3(.823,.876,.986),day);
          gl_FragColor=vec4(mix(light,air,fog),1.);
        }`
    });
    const ridge=new T.Mesh(geo,material);
    // Both cameras share the same vertices. The water pass needs the
    // larger folds, but individual firs are smaller than its wave ripples.
    let compact=false;
    ctx.onQuality(level=>{compact=!!level;});
    ridge.onBeforeRender=(_renderer,_scene,camera)=>{
      if(camera!==ctx.camera)geo.setDrawRange(fullCount,reflectedCount);
      else if(compact)geo.setDrawRange(fullCount,compactCount);
      else geo.setDrawRange(0,fullCount);
    };
    mountains.add(ctx.stationary(ridge));scene.add(mountains);
  }
  ridges();
  ctx.reseed(1795034400);

  const angleDiff=(a,b)=>Math.atan2(sin(a-b),cos(a-b));
  const bump=(a,b,w)=>Math.exp(-((angleDiff(a,b*rad)/(w*rad))**2));
  const shore=a=>51+5*cos(a*5+.1)+3*sin(13*a)+1.83*sin(21*a)+12*bump(a,30,17)-11*bump(a,110,13)+10*bump(a,190,27);
  function slope(a,r) {
    const level=clamp(1-r/shore(a));
    const y=26*level+5*sin(a*3+1)*level+4*level*cos(a*7)+2.27*cos(r*.16+4*a)+.99*sin(a*16+r*.32);
    // Ease the slopes into one summit. The circular gallery sits on this
    // shelf, clear of the steep folds of the inland rock.
    const t=clamp((r-5.8)/13);
    return mix(28,max(1.4,2.8+y-11*bump(a,108,25)*level)*clamp(level*24),t*t*(3-2*t));
  }
  const base=new Batch(),edge=new Batch();
  const grid=[];
  for(let i=0;i<163;i++){
    const a=tau*i/163,row=[];
    for(let j=0;j<=16;j++){
      const r=shore(a)*(j/16);
      const y=j===16?-1.6:slope(a,r);
      const colour=tint(0x0e2550,0x477874,R()*.77+.1);
      row.push([polar(a,r,y),colour]);
    }
    grid.push(row);
  }
  for(let i=0;i<grid.length;i++)for(let k=0;k<16;k++){
    const a=grid[i],b=grid[(i+1)%grid.length];
    base.quad(a[k][0],b[k][0],b[k+1][0],a[k+1][0],a[k][1],0,b[k][1],b[k+1][1],a[k+1][1]);
  }
  // Sample the two actual triangles of the terrace. An analytic height
  // alone leaves floating trunks where the slope changes abruptly.
  function hill(a,r) {
    const step=tau/grid.length;
    const i=Math.floor(a/step),t=a-i*step;
    const left=grid[(i%grid.length+grid.length)%grid.length];
    const right=grid[((i+1)%grid.length+grid.length)%grid.length];
    const u=16*r*sin(step-t)/(sin(step)*shore(i*step));
    const v=16*r*sin(t)/(sin(step)*shore((i+1)*step));
    const k=Math.floor(u+v),f=u+v-k;
    if(k>=16)return -1.6;
    const br=min(f,v/(k+1)),tl=k?min(1-f,u/k):1-f;
    return left[k][0][1]*tl+right[k][0][1]*(1-f-tl)+
           left[k+1][0][1]*(f-br)+right[k+1][0][1]*br;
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
  const plant=window.Bay.village(ctx,hill,shore);
  ctx.reseed(367434985);
  const shale=[0x336678,0x344063,0x284159,0x74506a,0x663947,0x425f72];
  // On the far shore only the silhouettes and a handful of lights remain.
  for(let i=0;i<180;i++){
    const a=tau*R(),r=232+32*R(),h=1.7+R()*4;
    const [x,,z]=polar(a,r);
    rock(base,x,-1.5,z,9+7*R(),h*1.03,pick(shale));
    // Small wooded outcrops break up the waterline beneath the taller
    // ridges. Leave the lower skerries bare and open to the swell.
    if(i%3===0&&h>3.5){
      for(let j=-3;j<=3;j++){
        const s=1.29*j+.29*sin(i+j),w=1.09+.28*cos(i*j);
        const tip=h+1.48+.77*cos(i+7*j)+1.61*(1-abs(j)/3);
        const p=(d,y)=>[x+d*cos(a),y,z-d*sin(a)];
        base.tri(p(s-w,1),p(s+w,1),p(s,tip),0x193152,0,0x193152,0x467777);
      }
    }
    base.glow([x,h,z],4,0xffab60,.57);
  }
  ctx.stationary(base.finish(scene),edge.finish(scene,true));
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
    const [x,y,z,scale]=plant(a,r,.75);
    pine(trees,x,y-.16,z,(3.6+6.3*R())*scale);
  }
  const forest=trees.finish(scene);
  forest.layers.set(2);
  ctx.stationary(forest);
  ctx.onQuality(level=>forest.geometry.setDrawRange(0,level?innerGrove:Infinity));
  Object.assign(ctx,{pine,rock,shore,hill,plant});
});
