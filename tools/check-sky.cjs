// Exercise the same camera, geometry and drawing buffer as index.html.
// Run this with Node and Playwright Chromium after changing a lens or stop.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const homepage=pathToFileURL(path.join(__dirname,'..','index.html')).href;

function checkOrbit() {
  const stage=window.skyStage;
  const gl=document.querySelector('.has-world>canvas.live-sky')?.getContext('webgl2');
  if(!stage||!gl||gl.isContextLost())throw Error('WebGL 2 is unavailable');
  const names=[...document.querySelectorAll('.sky-shot')].map(el=>el.dataset.shot);
  const root=document.documentElement;
  const failures=[];
  const n=names.length;
  function image() {
    if(document.querySelectorAll('.live-sky').length!==1||gl.canvas!==document.querySelector('.live-sky'))
      throw Error('The surface was replaced');
    const {width,height}=gl.canvas;
    const data=new Uint8Array(width*height*4);
    gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,data);
    if(gl.getError()!==gl.NO_ERROR||!data.some((x,i)=>i%4!==3&&x>30))throw Error('Empty frame');
    return data;
  }
  function compare(a,b,shot,phase,equal=true){
    if(a.length!==b.length)throw Error('Render size changed during '+phase);
    let change=0;
    for(let i=0;i<a.length;i++)change+=Math.abs(a[i]-b[i]);
    const mean=4*change/(3*a.length);
    if(equal?mean>.018:mean<1)failures.push({shot,phase,mean});
  }
  function rest(i){
    root.dataset.view=names[i];
    stage.settle();
    return image();
  }
  // No intervals between draws. This pins the animated models to one instant.
  function move(i,j,f){
    let span=j-i;
    if(Math.abs(span)>n/2)span-=Math.sign(span)*n;
    root.dataset.view=names[j];
    stage.travel({source:names[i],destination:names[j],start:i,span,progress:()=>f});
    return image();
  }
  for(let i=0;i<n;i++){
    const j=(i+1)%n;
    const from=rest(i);
    compare(from,move(i,j,0),names[i],'departure');
    const half=move(i,j,.5);
    compare(from,half,names[i],'moving',false);
    compare(half,move(j,i,.5),names[i],'reverse');
    compare(move(i,j,1),rest(j),names[i],'arrival');
  }
  // Flyovers: one two-stop cut, one antipodal cut and one through the seam.
  for(const [i,j] of [[1,3],[0,3],[4,0]]) {
    const leg=names[i]+' → '+names[j];
    compare(rest(i),move(i,j,0),leg,'flyover departure');
    compare(move(i,j,.375),move(j,i,.625),leg,'flyover reverse');
    compare(move(i,j,1),rest(j),leg,'flyover arrival');
  }
  // A native scroll can leave the camera between the station and viaduct.
  compare(move(1,2,.375),(()=>{
    stage.travel({source:names[1],destination:names[3],start:1.375,span:1.625,progress:()=>0});
    return image();
  })(),'mobile','mid-scroll departure');
  rest(0);
  return failures;
}

// A large output canvas can still contain a stretched, low-resolution scene.
// Observe the last offscreen viewport, after the water pass, as well as the
// canvas size. A slow clock makes the adaptive path deterministic on fast GPUs.
async function checkDensity(browser){
  for(const [width,height,dpr,minimum,locked] of [
    [1366,768,1,1,false],[390,844,3,2,false],[960,600,2,2,true]
  ]){
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr});
    const now=Date.now();
    await page.clock.install({time:new Date(now)});
    await page.clock.pauseAt(new Date(now+1000));
    await page.goto(homepage+(locked?'?quality=high':''));
    await page.evaluate(()=>{
      const canvas=document.querySelector('.has-world>canvas.live-sky');
      const gl=canvas.getContext('webgl2');
      const viewport=gl.viewport.bind(gl);
      let scene;
      gl.viewport=(x,y,w,h)=>{
        if(gl.getParameter(gl.FRAMEBUFFER_BINDING))scene=[w,h];
        viewport(x,y,w,h);
      };
      window.inspectFrame=()=>({display:[canvas.width,canvas.height],scene,error:gl.getError()});
    });
    for(let i=0;i<10;i++)await page.clock.fastForward(125);
    const start=await page.evaluate(()=>inspectFrame());
    assert.equal(start.error,0);
    assert.ok(start.display[0]>=width*minimum&&start.display[1]>=height*minimum);
    assert.deepEqual(start.scene,start.display);
    await page.evaluate(()=>{
      window.fraction=0;
      skyStage.travel({source:'top',destination:'about',start:0,span:1,progress:()=>fraction});
    });
    let contracted=false;
    for(let i=1;i<=5;i++){
      await page.evaluate(f=>{window.fraction=f;},i/5);
      await page.clock.fastForward(125);
      const step=await page.evaluate(()=>inspectFrame());
      assert.equal(step.error,0);
      assert.deepEqual(step.display,start.display);
      if(step.scene[0]<step.display[0])contracted=true;
    }
    assert.equal(contracted,!locked);
    await page.evaluate(()=>{document.documentElement.dataset.view='about';skyStage.settle();});
    await page.clock.fastForward(125);
    const end=await page.evaluate(()=>inspectFrame());
    assert.deepEqual(end,start);
    console.log(width+'x'+height+' @'+dpr+'x '+(locked?'high':'auto'),end.scene.join('x'),'PASS');
    await page.close();
  }
}

// Count actual presentations to the canvas, not just animation callbacks.
// A parked scene must still draw each tick. Then force the light tier and
// compare its cached foreground occlusion to a live departure at every stop.
async function checkRefresh(browser){
  const page=await browser.newPage({viewport:{width:800,height:480}});
  const now=Date.now();
  await page.clock.install({time:new Date(now)});
  await page.clock.pauseAt(new Date(now+1000));
  await page.goto(homepage);
  await page.evaluate(()=>{
    const gl=document.querySelector('canvas.live-sky').getContext('webgl2');
    const draw=gl.drawElements.bind(gl);
    window.samples={frames:0,ticks:0};
    gl.drawElements=(...args)=>{
      if(!gl.getParameter(gl.FRAMEBUFFER_BINDING))samples.frames++;
      draw(...args);
    };
    requestAnimationFrame(function count(){
      samples.ticks++;
      requestAnimationFrame(count);
    });
  });
  await page.clock.runFor(160);
  const {frames,ticks}=await page.evaluate(()=>samples);
  assert.ok(ticks>=9&&frames>=ticks-1,`Only ${frames} scene frames in ${ticks} refreshes`);
  for(let i=0;i<14;i++)await page.clock.fastForward(110);
  assert.deepEqual(await page.evaluate(checkOrbit),[]);
  await page.close();
  console.log('Refresh and parked scene PASS');
}
(async()=>{
  const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
  try{
    const args=process.argv.slice(2);
    const sizes=args.filter(arg=>arg!=='--density');
    if(!args.length)sizes.push('1366x768','390x844','1536x648');
    if(!args.length||args.includes('--density')){
      await checkRefresh(browser);
      await checkDensity(browser);
    }
    for(const size of sizes){
      const [width,height]=size.split('x').map(Number);
      const page=await browser.newPage({viewport:{width,height},colorScheme:width<height?'light':'dark'});
      page.on('pageerror',error=>{console.error(error);process.exitCode=1;});
      const now=Date.now();
      await page.clock.install({time:new Date(now)});
      await page.clock.pauseAt(new Date(now+1000));
      await page.goto(homepage);
      const failures=await page.evaluate(checkOrbit);
      console.log(size,failures.length?failures:'PASS');
      if(failures.length)process.exitCode=1;
      await page.close();
    }
  }finally{await browser.close();}
})().catch(error=>{console.error(error.stack.slice(0,560));process.exitCode=1;});
