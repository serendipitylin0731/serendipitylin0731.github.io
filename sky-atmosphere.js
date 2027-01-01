// Wind, stars and reflections all use world bearings. The horizon does not
// slide with the page. Bake the costly cloud density once on the graphics card.
(() => {
 if(!window.Bay)return;
 const noise=`
   float hash(vec2 p){
     vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
     a+=dot(a,a.yzx+33.33);
     return fract((a.x+a.y)*a.z);
   }
   float n(vec2 p) {
     vec2 i=floor(p),f=fract(p);
     f=f*f*(3.-2.*f);
     return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
       mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
   }
   float clouds(vec2 p) {
     float a=.5;float f=0.;
     for(int i=0;i<7;i++){f+=n(p)*a;a*=.52;p=mat2(1.58,1.27,-1.27,1.58)*p+12.456;}
     return f;
   }`;
 Bay.weather=({T,renderer,scene,uniforms,pass,small,keep,random,tau,polar,move,rad})=>{
   const modern=renderer.capabilities.isWebGL2;
   // The atlas wraps the entire horizon. Only about a fifth is visible at
   // once. Give that crop enough texels for high-density laptop displays.
   const width=modern?Math.min(renderer.capabilities.maxTextureSize,small?3072:5120):2048;
   const texture=new T.WebGLRenderTarget(width,modern?Math.round(width*.18):512,{depthBuffer:false});
   keep(texture);
   texture.texture.wrapS=T.RepeatWrapping;
   const clouds=pass(uniforms,`
    varying vec2 uv0;
    uniform float day;
    ${noise}
    vec3 atmosphere(vec2 p) {
      float y=p.y;
      float sunset=.5+.5*cos(p.x-1.37);
      float band=exp(-13.*abs(y-.028));
      vec3 horizon=mix(vec3(.75,.65,.88),vec3(1.,.69,.48),sunset);
      vec3 twilight=mix(vec3(.175,.365,.687),vec3(.419,.314,.682),sunset);
      vec3 indigo=mix(vec3(.011,.051,.18),vec3(.059,.12,.34),sunset);
      vec3 night=mix(twilight,indigo,smoothstep(.01,.293,y));
      night=mix(night,horizon,band);
      vec3 noon=mix(vec3(.51,.754,.962),vec3(.121,.465,.899),smoothstep(.06,.62,y));
      vec3 c=mix(night,mix(noon,vec3(1.,.926,.808),band),day);
      // A broken galactic arc, warm at its lower edge.
      float air=clouds(p*vec2(4.,8.)+8.2);
      float gap=p.y-.33+.18*sin(2.*p.x+1.)+.126*(air-.5);
      float dust=clouds(p*18.+.9*air);
      float filaments=clouds(p*vec2(22.,96.)+1.4*dust);
      float arc=exp(-abs(gap)*16.)*smoothstep(.04,.18,y);
      c+=arc*mix(vec3(.15,.29,.635),vec3(.72,.41,.56),air)*
        (1.-day)*max(0.,dust-.18)*(.13+1.38*filaments);
      // Billows, rim light and high cirrus. Warp with several frequencies
      // to break up the outline without adding moving noise to the image.
      float base=clouds(p*vec2(4.,12.)+1.5*air+vec2(18.,6.));
      float curl=clouds(p*vec2(13.,27.)+1.3*base+.47*air);
      float amount=.68*base+.32*curl-.51-.26*y+.024*sin(p.x*13.);
      amount+=.086*(filaments-.55);
      float cutoff=smoothstep(-.023,.044,amount);
      float lining=exp(-32.*abs(amount+.005))*(.27+.73*band);
      vec3 shade=mix(vec3(.245,.213,.487),vec3(.088,.126,.354),smoothstep(.028,.25,y));
      vec3 hot=mix(vec3(.93,.655,.652),vec3(1.,.56,.31),sunset);
      vec3 cloud=mix(shade,hot,clamp(.61*lining+(.18+.6*curl)*band+.21*(filaments-.53),0.,1.));
      cloud=mix(cloud,mix(vec3(.792,.86,1.),vec3(1.,.995,.965),.45+lining-.72*amount),day);
      c=mix(c,cloud,cutoff*(1.-smoothstep(.22,.72,y))*.9);
      c+=arc*vec3(.17,.25,.46)*(1.-day)*max(.0,filaments-.18)*(.9+.4*dust)*(1.-.75*cutoff);
      c+=max(.0,filaments-.626)*vec3(.49,.32,.35)*exp(-4.*abs(y-.118));
      return c;
    }
    void main(){
      vec2 p=vec2(uv0.x*6.2831853,uv0.y*1.12-.20);
      vec3 c=atmosphere(p);
      if(uv0.x>.912)c=mix(c,atmosphere(p-vec2(6.2831853,0.)),smoothstep(.912,1.,uv0.x));
      gl_FragColor=vec4(c,1.);
    }`);
   keep(clouds.geometry);keep(clouds.material);
   const view={value:new T.Matrix4()};
   const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
     depthTest:true,depthWrite:false,
     uniforms:{...uniforms,rays:view,clouds:{value:texture.texture}},
     vertexShader:`varying vec3 ray;
       uniform mat4 rays;
       void main(){
         ray=(rays*vec4(position.xy,1.,1.)).xyz;
         gl_Position=vec4(position.xy,1.,1.);
       }`,
     fragmentShader:`
       varying vec3 ray;
       uniform sampler2D clouds;
       uniform float time,day;
       void main(){
         vec3 d=normalize(ray);
         float a=atan(-d.x,-d.z);
         float high=asin(clamp(d.y,-.999,.999));
         float breeze=.000095*time;
         vec2 uv=vec2(a*.15915494+breeze,(high+.20)/1.12);
         vec3 c=texture2D(clouds,uv).rgb;
         vec3 moon=normalize(vec3(.141,.166,-1.));
         float r=length(d-moon);
         float shade=length(d-normalize(moon+vec3(-.019,.013,-.012)));
         float aura=.50*exp(-r*16.)+.12*exp(-r*4.);
         float disk=(1.-smoothstep(.034,.0351,r))*smoothstep(.036,.0371,shade);
         c+=mix(vec3(.56,.72,1.),vec3(.6,.48,.23),day)*aura;
         c=mix(c,vec3(1.,.992,.864),disk*(1.-day));
         float amber=length(d-normalize(vec3(-.965,.10,-.26)));
         c+=vec3(1.,.535,.18)*(.52*exp(-amber*5.7)+.54*exp(-amber*45.));
         gl_FragColor=vec4(c,1.);
       }`
   }));
   // Reject sky pixels hidden by the mountains, water and foreground.
   sky.frustumCulled=false;sky.renderOrder=100;
   sky.onBeforeRender=(_,s,cam)=>view.value.extractRotation(cam.matrixWorld).multiply(cam.projectionMatrixInverse);
   scene.add(sky);
   // Individual points at infinity can twinkle without rotating the sky.
   const starPos=[], starData=[];
   for(let i=0;i<(small?2200:4400);i++){
     const a=random()*tau;
     const h=i%3===0?.33-.18*Math.sin(a*2+1)+(random()+random()-1)*.15:random()*.79;
     starPos.push(...polar(a+Math.PI,Math.cos(h),Math.sin(h)));
     starData.push(random()**4,random(),random());
   }
   const starsGeo=new T.BufferGeometry();
   starsGeo.setAttribute('position',new T.Float32BufferAttribute(starPos,3));
   starsGeo.setAttribute('seed',new T.Float32BufferAttribute(starData,3));
   const stars=new T.Points(starsGeo,new T.ShaderMaterial({uniforms,
     blending:T.AdditiveBlending,depthWrite:false,transparent:true,
     vertexShader:`
       attribute vec3 seed;
       uniform float height,time,day;
       varying vec3 light;
       void main(){
         vec3 v=mat3(viewMatrix)*position*1020.;
         gl_Position=projectionMatrix*vec4(v,1.);
         float breath=.69+.28*sin(time*1.45+seed.z*375.);
         light=vec3(.72+seed.y*.28,.85,1.-.18*seed.y)*(.14+.92*seed.x)*breath*
           smoothstep(.062,.315,position.y)*(1.-day);
         gl_PointSize=clamp((1.6+seed.x*5.6)*height*.0014,1.,14.);
       }`,
     fragmentShader:`
       varying vec3 light;
       void main(){
         vec2 d=gl_PointCoord-.5;
         float r=dot(d,d);
         gl_FragColor=vec4(light*(exp(-r*70.)+.16*exp(-r*12.)),1.);
       }`
   }));
   stars.frustumCulled=false;stars.renderOrder=-4;scene.add(stars);
   // A shower follows fixed paths in celestial space. Each trail moves
   // behind the peaks and carries a short, gradually dispersing wake.
   const tracks=[];
   for(let j=0;j<2;j++){
     const g=new T.BufferGeometry(),pos=new Float32Array(6*29);
     const color=[];
     for(let i=0;i<=28;i++){
       for(let s=0;s<2;s++)color.push((1-i/28)**2,s);
     }
     g.setAttribute('position',new T.BufferAttribute(pos,3));
     g.setAttribute('fade',new T.Float32BufferAttribute(color,2));
     const indices=[];
     for(let k=0;k<56;k+=2)indices.push(k,k+1,k+2,k+1,k+3,k+2);
     g.setIndex(indices);
     const streak=new T.Mesh(g,new T.ShaderMaterial({uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,
       blending:T.AdditiveBlending,vertexShader:`
         attribute vec2 fade;
         varying float intensity;
         uniform float day;
         void main(){
           gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position*900.,1.);
           intensity=fade.x*(1.-day);
         }`,
       fragmentShader:`varying float intensity;
         void main(){gl_FragColor=vec4(.81,.895,1.,intensity);}`}));
     streak.frustumCulled=false;scene.add(streak);tracks.push(streak);
   }
   move(t=>{
     for(let i=0;i<2;i++){
       const streak=tracks[i],phase=t*.112+.57*i+.22;
       const u=phase%1;
       const a=Math.floor(phase)*2.37+i*2.93;
       const position=streak.geometry.attributes.position;
       for(let j=0;j<=28;j++){
         const v=u-.004*j,b=a+v*2.75-.65;
         const h=.61-.68*v;
         for(let k=0;k<2;k++)position.setXYZ(2*j+k,Math.sin(b),h+(2*k-1)*.001,Math.cos(b));
       }
       position.needsUpdate=true;
     }
   });
   let previous;
   const flat=new T.Camera();
   return {update(day) {
     if(previous===day)return;
     previous=day;
     renderer.setRenderTarget(texture);
     renderer.render(clouds,flat);
     renderer.setRenderTarget(null);
   }};
 };

 Bay.water=({T,scene,renderer,uniforms,small,keep})=>{
   const reflection=new T.WebGLRenderTarget(1,1);
   keep(reflection);
   const mirror=new T.PerspectiveCamera();
   const reflectedView=new T.Matrix4();
   const water=new T.Mesh(new T.PlaneGeometry(1380,1380),new T.ShaderMaterial({
     uniforms:{...uniforms,reflection:{value:reflection.texture},reflectedView:{value:reflectedView}},
     vertexShader:`uniform mat4 reflectedView;varying vec3 p;varying vec4 projected;
       void main(){p=(modelMatrix*vec4(position,1.)).xyz;
         projected=reflectedView*vec4(p,1.);
         gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
       }`,
     fragmentShader:`
       varying vec3 p;varying vec4 projected;
       uniform sampler2D reflection;
       uniform float time,day;
       ${noise}
       void main(){
         vec2 uv=projected.xy/projected.w*.5+.5;
         float d=length(p-cameraPosition);
         vec2 v=p.xz;
         vec2 wind=vec2(1.44,-.17);
         // Tangent and longitudinal waves are independent of camera position.
         float swell=n(v*vec2(.32,.453)+.42*time*wind);
         float drift=n(v*.161+wind*time*.12);
         float shore=.89*length(v)+dot(v,vec2(.107,.136))+1.17*drift;
         float a=n(vec2(shore*1.42+1.2*time+swell,3.*drift+.13*v.x));
         float b=n(vec2(shore*2.8-1.15*time+.81*a+drift,5.4*swell+v.y*.22));
         float ripple=.69*a+.31*b-.5;
         float near=1.-smoothstep(18.,156.,d);
         vec2 offset=vec2((swell-.5)*.015,ripple*(.073+.114*near));
         vec2 q=uv+offset;
         vec3 light=texture2D(reflection,q).rgb;
         vec3 sheen=texture2D(reflection,q+vec2(.002,.017)*(b-.5)).rgb;
         light=mix(light,sheen,.29);
         float grazing=1.-clamp(cameraPosition.y/d,0.,1.);
         vec3 bed=mix(vec3(.009,.087,.217),vec3(.019,.276,.486),1.-near);
         bed=mix(bed,vec3(.093,.493,.727),day);
         float spec=pow(smoothstep(.57,.96,b),3.)*(.41+swell*.94);
         vec3 c=mix(bed,light,.54+.28*grazing*grazing);
         c+=vec3(.045,.095,.15)*ripple+vec3(.162,.206,.251)*spec;
         c+=max(light-.53,vec3(.0))*(.37+a*.67);
         float fog=smoothstep(115.,463.,d);
         c=mix(c,mix(vec3(.42,.48,.733),vec3(.79,.88,.956),day),fog);
         gl_FragColor=vec4(c,1.);
       }`
   }));
   water.rotation.x=-Math.PI/2;
   scene.add(water);
   let budget=0,reflectedAt=-Infinity,lighting;
   return {
     quality(level){budget=level;},
     resize(w,h){
       const k=Math.min(budget?.52:.68,(budget?466:small?584:936)/Math.max(w,h));
       reflectedAt=-Infinity;
       reflection.setSize(Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k)));
     },
     reflect(camera){
       // Waves still move at display refresh. Reuse the projected view
       // only while the reflected scenery has barely moved, regardless of
       // refresh rate. Resizes, jumps and lighting changes redraw at once.
       const step=Math.hypot(camera.position.x-mirror.position.x,
         camera.position.y+mirror.position.y,camera.position.z-mirror.position.z);
       const age=uniforms.time.value-reflectedAt;
       if(age>0&&lighting===uniforms.day.value&&
          (step<.08&&age<(budget?1/18:1/36)||budget&&step<3&&age<1/30))return;
       lighting=uniforms.day.value;
       reflectedAt=uniforms.time.value;
       mirror.copy(camera);
       mirror.layers.disable(1);
       if(budget)mirror.layers.disable(2);
       mirror.position.y*=-1;
       mirror.rotation.x*=-1;
       mirror.projectionMatrix.elements[9]*=-1;
       mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
       mirror.updateMatrixWorld();
       reflectedView.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
       water.visible=false;
       uniforms.height.value=reflection.height;
       renderer.setRenderTarget(reflection);
       renderer.render(scene,mirror);
       water.visible=true;
     }
   };
 };
})();
