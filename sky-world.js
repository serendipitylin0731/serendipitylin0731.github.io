// A single island in metres. North is -Z. Angles around the waterfront
// increase towards +X from the south breakwater. All seven views share the
// same geometry, tide, lighting, star field, traffic and simulation time.
(() => {
  const T = window.THREE;
  if (!T) return;
  const {sin, cos, PI, sqrt, max, min, abs, hypot} = Math, tau=2*PI, rad=PI/180;
  const mix = (a,b,f)=>a+(b-a)*f;
  const clamp = (a,lo=0,hi=1)=>min(hi,max(lo,a));
  const polar = (a,r,y=0)=>[r*sin(a),y,r*cos(a)];
  const add = (a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]];
  const sub = (a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const norm = p=>{const d=hypot(...p)||1;return [p[0]/d,p[1]/d,p[2]/d];};
  const cross = (a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const lerp = (a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
  const rgb = c=>typeof c==='number' ? [c>>16,(c>>8)&255,c&255] : c;
  const tint = (a,b,k)=>lerp(rgb(a),rgb(b),k);
  function group(parent,x=0,y=0,z=0,heading=0) {
    const g=new T.Group();
    g.position.set(x,y,z);
    g.rotation.y=heading;
    parent.add(g);
    return g;
  }

  // Static parts of a building, street or vessel are collected in one
  // indexed draw. A wheel or a tram only needs its own local transform.
  class Batch {
    constructor() {
      this.position=[]; this.index=[]; this.colour=[]; this.ribbon=[];
      this.lights=[]; this.sizes=[]; this.colours=[];
    }
    vertex(p,c,lit) {
      const k=this.position.length/3;
      const a=this.colour;
      this.position.push(p[0],p[1],p[2]);
      if(typeof c==='number')a.push(c>>16,(c>>8)&255,c&255);
      else a.push(clamp(c[0],0,255),clamp(c[1],0,255),clamp(c[2],0,255));
      a.push(255*lit);
      return k;
    }
    tri(a,b,c,col,lit=0,B=col,C=col) {
      const i=this.vertex(a,col,lit);
      this.vertex(b,B,lit);this.vertex(c,C,lit);
      this.index.push(i,i+1,i+2);
    }
    quad(a,b,c,d,col,lit=0,B=col,C=col,D=col) {
      const i=this.vertex(a,col,lit);
      this.vertex(b,B,lit);this.vertex(c,C,lit);this.vertex(d,D,lit);
      this.index.push(i,i+1,i+2,i+2,i+3,i);
    }
    // The argument y is the centre. A yaw is in world radians.
    box(x,y,z,w,h,d,col,yaw=0,lit=0) {
      const cs=cos(yaw)*.5,sn=sin(yaw)*.5;
      const X=w*cs,Z=w*sn,U=d*sn,V=d*cs;
      const a=y-h*.5,b=y+h*.5;
      const i=this.vertex([x-X+U,a,z+Z+V],col,lit);
      for(const p of [[x+X+U,a,z-Z+V],[x+X+U,b,z-Z+V],[x-X+U,b,z+Z+V],
         [x-X-U,a,z+Z-V],[x+X-U,a,z-Z-V],[x+X-U,b,z-Z-V],[x-X-U,b,z+Z-V]])this.vertex(p,col,lit);
      this.index.push(i,i+1,i+2,i+2,i+3,i, i+5,i+4,i+7,i+7,i+6,i+5,
        i+1,i+5,i+6,i+6,i+2,i+1, i+4,i,i+3,i+3,i+7,i+4,
        i+3,i+2,i+6,i+6,i+7,i+3, i+4,i+5,i+1,i+1,i,i+4);
    }
    // Truncated cone. Start and end radii can be different.
    rod(a,b,r,col,n=6,end=r,lit=0,cap=true) {
      const dir=norm(sub(b,a));
      // A subpixel cable has the same circular silhouette as a strip
      // facing the eye. Use one quad and let both cameras orient it in
      // their own view. Finials and substantial columns retain their volume.
      if(r<=.17&&end<=.17) {
        const i=this.vertex(a,col,lit);
        this.vertex(b,col,lit);this.vertex(b,col,lit);this.vertex(a,col,lit);
        this.index.push(i,i+1,i+2,i,i+2,i+3);
        this.ribbon.push([i,dir,r,end]);
        return;
      }
      if(this.lite&&r<1.2)n=Math.min(6,n);
      const u=norm(cross(dir,abs(dir[1])>.94?[0,0,1]:[0,1,0]));
      const w=cross(dir,u);
      const base=this.position.length/3;
      for(let k=0;k<n;k++) {
        const angle=tau*k/n;
        const d=add([u[0]*cos(angle),u[1]*cos(angle),u[2]*cos(angle)],w,sin(angle));
        const i=this.vertex(add(a,d,r),col,lit);
        this.vertex(add(b,d,end),col,lit);
        const j=k===n-1?base:i+2;
        this.index.push(i,j,i+1);
        if(end)this.index.push(i+1,j,j+1);
        if(cap&&k>0&&k<n-1) {
          this.index.push(base,j,i);
          if(end)this.index.push(base+1,i+1,j+1);
        }
      }
    }
    post(x,y,z,r,h,col,n=12,r2=r,lit=0) {
      this.rod([x,y,z],[x,y+h,z],r,col,n,r2,lit);
    }
    line(points,r,col,n=4,lit=0) {
      for(let i=1;i<points.length;i++)this.rod(points[i-1],points[i],r,col,n,r,lit,false);
    }
    hoop(center,r,w,col,axis=2,n=48,lit=0) {
      const list=[];
      for(let i=0;i<=n;i++) {
        const a=tau*i/n,x=cos(a)*r,y=sin(a)*r;
        list.push(add(center,axis===2?[x,y,0]:axis===1?[x,0,y]:[0,x,y]));
      }
      this.line(list,w,col,5,lit);
    }
    ball(x,y,z,rx,ry,rz,col,n=9,m=5,lit=0) {
      if(rx<.144&&ry<.16&&rz<.16){ n=4;m=2; }
      const start=this.position.length/3;
      for(let j=0;j<=m;j++) {
        const a=PI*(j/m-.5);
        for(let k=0;k<n;k++){
          const b=tau*k/n;
          const i=this.vertex([x+rx*cos(a)*sin(b),y+ry*sin(a),z+rz*cos(a)*cos(b)],col,lit);
          if(j) {
            const s=start+n*j+(k+1)%n;
            this.index.push(i-n,s-n,i,i,s-n,s);
          }
        }
      }
    }
    glow(p,r,col=0xffac54,power=.6) {
      this.lights.push(...p);
      this.sizes.push(r,power);
      this.colours.push(...rgb(col));
    }
    finish(parent,detail=false) {
      let mesh;
      if(this.position.length) {
        const g=new T.BufferGeometry();
        g.setIndex(this.index);
        g.setAttribute('position',new T.Float32BufferAttribute(this.position,3));
        g.setAttribute('paint',new T.Uint8BufferAttribute(this.colour,4,true));
        if(this.ribbon.length){
          const axes=new Int8Array(this.position.length);
          for(const [index,axis,r0,r1] of this.ribbon) {
            for(let j=0;j<4;j++)for(let k=0;k<3;k++){
              const radius=j===0||j===3?r0:r1;
              axes[3*(index+j)+k]=Math.round(axis[k]*radius*(j<2?720:-720));
            }
          }
          g.setAttribute('filament',new T.Int8BufferAttribute(axes,3,true));
        }
        mesh=new T.Mesh(g,this.ribbon.length?this.wires:this.material);
        if(detail)mesh.layers.set(1);
        g.computeBoundingSphere();
        parent.add(mesh);
      }
      if(this.lights.length) {
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(this.lights,3));
        g.setAttribute('lamp',new T.Float32BufferAttribute(this.sizes,2));
        g.setAttribute('colour',new T.Uint8BufferAttribute(this.colours,3,true));
        parent.add(new T.Points(g,this.glowMaterial));
      }
      return mesh;
    }
  }

  // A limited palette in display space keeps the lanterns and hand-tinted
  // metalwork consistent across both the main and the reflection cameras.
  const buildingVert=`
    attribute vec4 paint;
    #ifdef WIRES
      attribute vec3 filament;
      uniform float height,wireFloor;
    #endif
    varying vec4 albedo;
    varying vec3 world;
    varying float distanceToEye;
    void main(){
      vec4 p=modelMatrix*vec4(position,1.);
      #ifdef WIRES
        if(dot(filament,filament)>.0001) {
          vec3 axis=mat3(modelMatrix)*filament;
          vec3 eye=cameraPosition-p.xyz;
          vec3 side=cross(axis,eye);
          // Without multisampling a subpixel stay breaks into dashes.
          // Keep a continuous edge, limiting the change on distant wires.
          float radius=length(axis)*.17639;
          float minimum=wireFloor*length(eye)/(height*projectionMatrix[1][1]);
          radius=clamp(minimum,radius,1.78*radius);
          p.xyz+=side*inversesqrt(max(dot(side,side),.000001))*radius;
        }
      #endif
      world=p.xyz;
      albedo=paint;
      vec4 v=viewMatrix*p;
      distanceToEye=-v.z;
      gl_Position=projectionMatrix*v;
    }`;
  const fog=`
    vec3 haze(vec3 c,float range,float h,float day){
      vec3 sky=mix(vec3(.29,.38,.65),vec3(.74,.835,.947),day);
      float k=max(.0,range-73.)*.0055;
      float mist=1.-exp(-k*(.69+.15*k));
      return mix(c,sky*(1.+.14*max(.0,1.-h*.04)),.83*mist);
    }`;
  const buildingFrag=`
    float grit(vec3 p){
      p=fract(p*.1031);
      p+=dot(p,p.yzx+31.32);
      return fract((p.x+p.y)*p.z);
    }
    varying vec4 albedo;
    varying vec3 world;
    varying float distanceToEye;
    uniform float day,time;
    ${fog}
    void main(){
      vec3 n=normalize(cross(dFdx(world),dFdy(world)));
      vec3 ray=normalize(cameraPosition-world);
      vec3 key=normalize(vec3(-.68,.48,-.55));
      float lit=max(0.,dot(n,key));
      float zenith=.5+.5*n.y;
      float rim=pow(max(0.,1.-abs(dot(n,ray))),2.7);
      float facing=max(0.,-dot(ray,key));
      vec3 evening=vec3(.165,.191,.303)+vec3(.25,.32,.446)*zenith*zenith+
          vec3(.295,.187,.086)*lit;
      vec3 noon=vec3(.44,.54,.66)+vec3(.34,.31,.34)*zenith+vec3(.25,.18,.128)*lit;
      vec3 c=albedo.rgb*mix(evening,noon,day);
      c+=mix(vec3(.008,.027,.084),vec3(.05,.074,.105),day)*(.51+zenith);
      c+=rim*(.02+.085*facing+.115*lit)*vec3(.62,.68,1.);
      c*=.67+.33*smoothstep(-.6,3.4,world.y);
      // Warm reflected light from the quay and a cool highlight along
      // upturned edges. The grain belongs to the material in world space.
      float low=1.-smoothstep(5.,24.,world.y);
      float copper=clamp((albedo.r-albedo.b)*2.,0.,1.);
      float highlight=pow(max(0.,dot(n,normalize(key+ray))),17.);
      float bounce=pow(.5+.5*cos(.764*world.y+.033*world.z),2.);
      float grain=grit(floor(world*5.7))-.5;
      c*=1.+grain*.086;
      c+=vec3(.116,.063,.017)*low*bounce*(.16+albedo.r)*(1.-day);
      c+=vec3(.24,.208,.215)*highlight*(.25+.77*copper);
      c+=pow(rim,2.)*vec3(.068,.08,.18)*(.5+.5*zenith);
      vec3 shine=albedo.rgb*mix(vec3(1.125,.996,.906),vec3(.95,.85,.78),day);
      c=mix(c,shine,albedo.a);
      c+=albedo.a*vec3(.068,.049,.023)*cos(1.48*world.y+.3*world.x);
      gl_FragColor=vec4(haze(c,distanceToEye,world.y,day),1.);
    }`;
  const lampVert=`
    attribute vec2 lamp;
    attribute vec3 colour;
    uniform float time,day,height;
    varying vec3 tint;
    void main(){
      vec4 pos=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*pos;
      float diameter=lamp.x*height*projectionMatrix[1][1]/max(.1,-pos.z);
      gl_PointSize=clamp(diameter,1.,255.);
      float glow=.967+.033*cos(dot(position,vec3(9.,2.,17.))+2.2*time);
      tint=colour*lamp.y*glow*(1.-.81*day)*(1.-smoothstep(80.,300.,-pos.z))*min(1.,diameter);
    }`;
  const lampFrag=`
    varying vec3 tint;
    void main(){
      vec2 d=gl_PointCoord-.5;
      float r=dot(d,d);
      float w=.64*exp(-r*205.)+.29*exp(-r*26.)+.109*exp(-r*12.)-.0058;
      gl_FragColor=vec4(tint*max(0.,w),1.);
    }`;
  const quadVert='varying vec2 uv0; void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}';
  function pass(uniforms,fragmentShader) {
    const mesh=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      uniforms,vertexShader:quadVert,fragmentShader,depthTest:false,depthWrite:false
    }));
    mesh.frustumCulled=false;
    return mesh;
  }

  function make(renderer,small=false,clock=t=>36960+t,featureCount=7) {
    const scene=new T.Scene(), camera=new T.PerspectiveCamera(42,1,.3,1150);
    // All moving parts are updated together, once for both views.
    scene.matrixWorldAutoUpdate=false;
    camera.layers.enable(1);
    camera.layers.enable(2);
    const uniforms={time:{value:0},day:{value:0},height:{value:680},wireFloor:{value:0}};
    const models=new T.ShaderMaterial({extensions:{derivatives:true},uniforms,vertexShader:buildingVert,fragmentShader:buildingFrag,side:T.DoubleSide});
    const wires=models.clone();
    wires.uniforms=uniforms;
    wires.defines={WIRES:1};
    const lights=new T.ShaderMaterial({uniforms,vertexShader:lampVert,fragmentShader:lampFrag,
      transparent:true,blending:T.AdditiveBlending,depthWrite:false});
    class Paint extends Batch {}
    Paint.prototype.material=models;
    Paint.prototype.wires=wires;
    Paint.prototype.lite=small;
    Paint.prototype.glowMaterial=lights;
    let seed=35443;
    function random(){return ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);}
    const pick=list=>list[Math.floor(random()*list.length)];
    const motions=[],resources=[],details=[],levels=[];
    // Layers 0..2 are used by the two cameras. Keep the opaque scenery
    // separate from the moving models and transparent lights at each stop.
    const scenery=3,actors=4;
    function stationary(...meshes){
      for(const mesh of meshes)mesh.layers.enable(scenery);
      return meshes[0];
    }
    const centre=new T.Vector3();
    // The luff is sewn to the mast. A travelling fold displaces the free
    // end of each pennant, including in the reflection camera.
    function pennant(parent,x,y,z,width,height) {
      const flag=new Paint(),count=12;
      const p=(u,s)=>[x+width*u,y+height*s*(1-u),z];
      for(let i=0;i<count;i++){
        const u=i/count,v=(i+1)/count;
        flag.quad(p(u,-.5),p(v,-.5),p(v,.5),p(u,.5),i===2?0xffbf69:0xc43c44,.54);
      }
      const positions=flag.finish(parent,true).geometry.attributes.position;
      positions.setUsage(T.DynamicDrawUsage);
      motions.push(t=>{
        const gust=sin(t*2.1+y),wave=t*6.1+gust*.43;
        for(let i=0;i<=count;i++){
          const u=i/count,phase=wave-u*7.4;
          const h=height*(1-u)*.5;
          const rise=y+u*height*(.13*sin(phase)+.09*gust);
          const side=z+u*width*(.139*cos(phase)+.04*sin(phase*2.16));
          const write=(a,b)=>{
            positions.setXYZ(a,x+u*width,rise-h,side);
            positions.setXYZ(b,x+u*width,rise+h,side);
          };
          if(i)write(i*4-3,i*4-2);
          if(i<count)write(i*4,i*4+3);
        }
        positions.needsUpdate=true;
      });
    }
    // The type and controls use the very same model transforms as the
    // renderer, including moving wheels, the airship and the signal light.
    const landmarks=new Map();
    function mark(name,parent,x=0,y=0,z=0){
      landmarks.set(name,{parent,point:new T.Vector3(x,y,z),projection:{}});
    }
    function locate(name){
      const marker=landmarks.get(name);
      if(!marker)return null;
      const {parent,point,projection}=marker;
      centre.copy(point).applyMatrix4(parent.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
      if(centre.z>=-.3)return null;
      projection.unit=-.5*camera.projectionMatrix.elements[5]/centre.z;
      centre.applyMatrix4(camera.projectionMatrix);
      projection.x=.5+.5*centre.x;
      projection.y=.5-.5*centre.y;
      return projection;
    }
    const ctx={scene,camera,uniforms,renderer,small,stationary,mark,featureCount,move:fn=>motions.push(fn),keep:rt=>resources.push(rt),
      detail:(object,range)=>details.push({object,range}),onQuality:fn=>levels.push(fn),
      random,pick,clock,pennant,reseed:value=>{seed=value;},Batch:Paint,group,T,mix,tint,rgb,clamp,polar,add,sub,lerp,rad,tau,norm,cross,pass,fog};
    const sky=window.Bay.weather(ctx);
    // Different star counts and ridge detail must never relocate the town.
    seed=4194753184;
    window.Bay.rail(ctx);
    window.Bay.coast(ctx);
    seed=1488750275;
    window.Bay.town(ctx);
    seed=462500833;
    window.Bay.harbour(ctx);
    window.Bay.bandstand(ctx);
    window.Bay.airship(ctx);
    seed=3001603711;
    window.Bay.waterfront(ctx);
    const sea=window.Bay.water(ctx);
    const rig=window.Bay.camera(ctx);
    const screen=new T.Camera();
    const output=new T.WebGLRenderTarget(1,1);
    let saved;
    if(renderer.capabilities.isWebGL2){
      scene.traverse(o=>{
        if(o.geometry&&!o.layers.isEnabled(scenery))o.layers.enable(actors);
      });
      // Reuse both colour and depth. A passing train can still disappear
      // behind the masonry, and a boat hides its reflection in the water.
      saved=new T.WebGLRenderTarget(1,1,{
        minFilter:T.NearestFilter,magFilter:T.NearestFilter,
        depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
      });
      resources.push(saved);
      const base=pass({land:{value:saved.texture},depth:{value:saved.depthTexture}},`
        varying vec2 uv0;
        uniform sampler2D land,depth;
        void main(){
          gl_FragDepth=texture2D(depth,uv0).r;
          gl_FragColor=texture2D(land,uv0);
        }`);
      base.material.depthTest=base.material.depthWrite=true;
      base.material.depthFunc=T.AlwaysDepth;
      base.renderOrder=-100;
      base.layers.set(actors);
      scene.add(base);
    }
    const savedCamera=new T.Matrix4(),savedLens=new T.Matrix4();
    let savedDay;
    // Tiny ironwork, stays and spokes are thinner than one pixel in most
    // views. Multisampling keeps them from sparkling during the turn.
    if(renderer.capabilities.isWebGL2)output.samples=Math.min(4,renderer.capabilities.maxSamples);
    const pixel={value:new T.Vector2()};
    // The backing store is fixed for a journey. The scene can occupy a
    // smaller rectangle inside it without resizing or stretching the canvas.
    const area={value:new T.Vector2(1,1)};
    const post=pass({source:{value:output.texture},pixel,area,day:uniforms.day},`
      varying vec2 uv0;
      uniform sampler2D source;
      uniform vec2 pixel;
      uniform vec2 area;
      uniform float day;
      void main(){
        vec2 p=clamp(uv0*area,.5*pixel,area-.5*pixel);
        vec3 base=texture2D(source,p).rgb;
        vec3 bloom=vec3(0.);
        #ifdef SIMPLE_LIGHT
          // The actual lamp sprites already cast halos. Grade their bright
          // cores in place and save eight full-screen reads on slower GPUs.
          bloom=1.95*base*base*max(base-.47,vec3(0.));
        #else
          vec2 ring=vec2(.63,.18);
          for(int i=0;i<8;i++) {
            vec3 a=texture2D(source,p+ring*pixel).rgb;
            bloom+=a*a*max(a-.47,vec3(0.));
            ring=mat2(-.959,.886,-.886,-.959)*ring;
          }
        #endif
        vec3 col=base+bloom*vec3(.085,.072,.064)*(1.-.59*day);
        col*=1.-dot(uv0-.5,uv0-.5)*mix(.38,.13,day);
        float l=dot(col,vec3(.24,.64,.12));
        col=mix(vec3(l),col,1.064);
        vec3 deep=col*(.794+.235*smoothstep(.074,.74,l));
        col=mix(deep+vec3(.003,.009,.035)*(1.-l),col,day);
        col=col-.38*max(col-.925,0.);
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        gl_FragColor=vec4(col+.012*(grain-.5),1.);
      }`);
    let w=0,h=0,budget=0,drift=0,lastTime=0;
    const multisampling=output.samples;
    uniforms.wireFloor.value=multisampling?0:1.08;
    function quality(level){
      if(level===budget)return;
      budget=level;
      savedDay=undefined;
      if(!budget&&saved)saved.setSize(1,1);
      if(level)post.material.defines.SIMPLE_LIGHT=1;
      else delete post.material.defines.SIMPLE_LIGHT;
      post.material.needsUpdate=true;
      for(const configure of levels)configure(level);
      if(!level)for(const {object} of details)object.visible=true;
      const samples=level?0:multisampling;
      uniforms.wireFloor.value=samples?0:1.08;
      if(output.samples!==samples){output.dispose();output.samples=samples;}
      w=0;
      sea.quality(level);
    }
    function draw(t,at,day,parallax=[0,0],options={}) {
      const {width,height}=renderer.domElement;
      if(w!==width||h!==height) {
        w=width;h=height;
        savedDay=undefined;
        pixel.value.set(1/w,1/h);
        output.setSize(w,h);
        sea.resize(w,h);
      }
      uniforms.time.value=t;
      uniforms.day.value=day;
      const factor=budget?options.rasterScale||1:1;
      const rw=Math.max(1,Math.round(w*factor)),rh=Math.max(1,Math.round(h*factor));
      area.value.set(rw/w,rh/h);
      output.viewport.set(0,0,rw,rh);
      output.scissor.set(0,0,rw,rh);
      output.scissorTest=rw<w||rh<h;
      // Pause only the tiny idle camera sway on the cached path. Continue
      // from this precise pose when full quality returns, without a cut.
      ctx.delta=Math.max(0,t-lastTime);
      if(!budget||!saved)drift+=t-lastTime;
      lastTime=t;
      rig(at,w/h,parallax,drift,options);
      ctx.visit=options.visit;
      for (const move of motions)move(t,at);
      scene.updateMatrixWorld();
      if(budget){
        // Only drop subpixel fittings. The silhouettes, windows and
        // physical track stay intact at every distance and resolution.
        const scale=clamp(camera.projectionMatrix.elements[5]*h/1180,.82,2.3);
        for(const {object,range} of details){
          const sphere=object.geometry.boundingSphere;
          centre.copy(sphere.center).applyMatrix4(object.matrixWorld);
          object.visible=centre.distanceToSquared(camera.position)<(scale*range+sphere.radius)**2;
        }
      }
      sky.update(day);
      sea.reflect(camera,h);
      uniforms.height.value=rh;
      const mask=camera.layers.mask;
      if(saved&&budget&&options.parked&&factor===1){
        if(savedDay!==day||!savedCamera.equals(camera.matrixWorld)||!savedLens.equals(camera.projectionMatrix)){
          saved.setSize(w,h);
          camera.layers.set(scenery);
          renderer.setRenderTarget(saved);
          renderer.render(scene,camera);
          savedDay=day;
          savedCamera.copy(camera.matrixWorld);
          savedLens.copy(camera.projectionMatrix);
        }
        camera.layers.set(actors);
      }
      renderer.setRenderTarget(output);
      renderer.render(scene,camera);
      camera.layers.mask=mask;
      renderer.setRenderTarget(null);
      renderer.render(post,screen);
    }
    function dispose() {
      const owned=new Set([...resources,output,models,wires,lights]);
      for(const obj of [post,scene])obj.traverse(o=>{
        if(o.isInstancedMesh)owned.add(o);
        if(o.geometry)owned.add(o.geometry);
        if(o.material)owned.add(o.material);
      });
      for(const item of owned)item.dispose();
    }
    return {draw,dispose,scene,camera,quality,locate,plan:ctx.plan,project:rig.project};
  }
  window.Bay={make};
})();
