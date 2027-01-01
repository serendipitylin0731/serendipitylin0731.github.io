// Generate the stills, recommendation films and non-WebGL fallback from
// the production models. No external images, fonts or network are required.
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const site=path.resolve(__dirname,'..');
const out=process.env.OUT||path.join(site,'assets','sky','frames');
const args=process.argv.slice(2);
const html=fs.readFileSync(path.join(site,'index.html'),'utf8');
const scripts=Array.from(html.matchAll(/src="(assets\/sky\/three\.min|sky-[\w-]+)\.js/g),m=>m[1]+'.js')
  .filter(file=>file!=='sky-stage.js');
const names=Array.from(html.matchAll(/data-shot="(\w+)"/g),m=>m[1]);
const enabled=which=>!args.length||args.includes('--'+which);

// H.264 is decoded natively. The ring needs short random-access intervals
// for reverse playback. Small loops can use normal inter-frame compression.
async function movie(target,fps,frames,sample,loop=false) {
  // Give each landing frame extra bits. The wide opening shot also has
  // the most fine detail. Two passes keep this allocation within budget.
  const stops=names.map((_,i)=>[i*48,i*48,i?'b=3':'b=3.65'].join(',')).join('/');
  const overlap=loop?Math.round(fps*.625):0;
  const filter='[0:v]split[a][b];[a]trim=start_frame='+overlap+',setpts=PTS-STARTPTS[body];'+
    '[b]trim=end_frame='+overlap+',setpts=PTS-STARTPTS[head];'+
    '[body][head]xfade=transition=fade:duration='+overlap/fps+':offset='+(frames-overlap)/fps;
  const file=path.join(out,target+'.mp4');
  const scratch=fs.mkdtempSync(path.join(out,'.sky-'));
  const source=path.join(scratch,'frames.mjpg'),temporary=path.join(scratch,'result.mp4');
  async function encode(pass) {
    const ff=spawn('ffmpeg',['-y','-nostdin','-loglevel','error','-f','image2pipe',
      '-framerate',String(fps),'-c:v','mjpeg','-i',source,
      ...(loop?['-filter_complex_threads','2','-filter_complex',filter]:[]),
      '-frames:v',String(frames),'-an','-c:v','libx264','-threads','3','-pix_fmt','yuv420p',
      ...(loop?['-preset','slow','-crf','24','-maxrate','296k','-bufsize','355k']:
        ['-preset','veryslow','-refs','4','-g','8','-bf','0','-b:v','2010k','-tune','ssim',
          '-x264-params','scenecut=0:ipratio=1.35:zones='+stops,
          '-pass',String(pass),'-passlogfile',path.join(scratch,'stats')]),
      ...(pass===1?['-f','null','-']:['-movflags','+faststart',temporary])],
      {stdio:['ignore','ignore','inherit']});
    const [code]=await once(ff,'close');
    if(code!==0)throw Error('ffmpeg exited with code '+code);
  }
  try {
    // Render only once. Reuse the same samples for both encoder passes
    // without keeping the entire sequence in memory.
    for(let i=0;i<frames+overlap;i++){
      if(!loop&&i%48===0)console.log(target,names[i/48],i,'/',frames);
      fs.appendFileSync(source,await sample(i));
    }
    if(!loop)await encode(1);
    await encode(loop?0:2);
    fs.renameSync(temporary,file);
  }finally{fs.rmSync(scratch,{recursive:true,force:true});}
  console.log(target,fs.statSync(file).size);
}

async function render(page) {
  await page.evaluate(()=>{
    const renderer=new THREE.WebGLRenderer({preserveDrawingBuffer:true});
    const island=Bay.make(renderer);
    // Wider optics for small horizontal cards. Keep the landmark on the
    // right third so it remains visible in the mobile crop as well.
    const closeups=[
      [-12,189,54,1.86, 2,109,53],
      [36,128,19,1.54, 52,63,21],
      [87,121,13,2.18, 101,74,11],
      [148,151,19,1.87, 162,68,19],
      [206,158,14,1.93, 221,74,17],
      [238,143,9,1.63, 238,91,10],
      [275,179,14,1.85, 256,94,19]
    ];
    window.sample=({size,at,t,day,card,jpg})=>{
      const [w,h]=size;
      if(renderer.domElement.width!==w||renderer.domElement.height!==h)renderer.setSize(w,h,false);
      const frame=card?(camera,aspect,time)=>{
        const [a,r,y,f,b,d,l]=closeups[at];
        const rad=Math.PI/180;
        const angle=(a+1.85*Math.sin(Math.PI*time/3))*rad;
        camera.position.set(r*Math.sin(angle),y,r*Math.cos(angle));
        camera.lookAt(d*Math.sin(b*rad),l,d*Math.cos(b*rad));
        camera.fov=2*Math.atan(.5/f)/rad;
        camera.updateProjectionMatrix();
        camera.projectionMatrix.elements[8]=1-2*.732;
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
        camera.updateMatrixWorld();
      }:null;
      island.draw(t,at,day,[0,0],{frame});
      return renderer.domElement.toDataURL(jpg?'image/jpeg':'image/webp',jpg?.98:.78).split(',')[1];
    };
  });
  const draw=async (size,at,t,day,card,jpg)=>Buffer.from(await page.evaluate(
    args=>window.sample(args),{size,at,t,day,card,jpg}),'base64');
  const save=async (filename,...values)=>{
    const pixels=await draw(...values);
    fs.writeFileSync(path.join(out,filename+'.webp'),pixels);
    console.log(filename+'.webp',pixels.length);
  };
  for(const [i,name] of names.entries()){
    if(enabled('stills')){
      for(const day of [0,1]){
        const key=day?(i?'day-'+name:'day'):name;
        await save(key,[1600,960],i,0,day);
        await save(key+'-tall',[720,1536],i,0,day);
      }
    }
    const t=[0,2.1,11.9,4.7,2,1,1.3][i];
    const card=[600,200];
    if(enabled('stills')||enabled('cards'))await save(name+'-small',card,i,t+.625,0,true);
    if(enabled('cards'))await movie(name,16,96,j=>draw(card,i,t+j/16,0,true,true),true);
  }
  // Keep the simulation at the instant used for the posters. Moving the
  // camera alone makes the seam and both directions exactly reversible.
  for(const day of [0,1]){
    if(!enabled('orbit')&&!enabled(day?'orbit-day':'orbit-night'))continue;
    await movie(day?'coast-day':'coast',24,names.length*48,i=>draw([1600,960],i/48,0,day,false,true));
  }
}
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage();
    page.on('pageerror',e=>{throw e;});
    page.on('console',msg=>{if(msg.type()==='error')throw Error(msg.text().slice(0,300));});
    for(const file of scripts)await page.addScriptTag({path:path.join(site,file)});
    await render(page);
  }finally{await browser.close();}
})().catch(e=>{console.error(e.stack.slice(0,520));process.exitCode=1;});
