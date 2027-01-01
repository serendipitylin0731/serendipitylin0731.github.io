// Exercise the real deck, including browser history and the shared scroller.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const site=process.argv[2]||pathToFileURL(path.join(__dirname,'..','index.html')).href;

async function check(browser,mobile,reduced){
  const page=await browser.newPage({
    viewport:mobile?{width:390,height:844}:{width:1280,height:800},
    isMobile:mobile,hasTouch:mobile,reducedMotion:reduced?'reduce':'no-preference'
  });
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(site+'?lang='+(mobile?'en':'zh')+'#projects');
  await page.evaluate(()=>document.fonts.ready);
  const scroller=page.locator('.story-page.is-active .story-page-scroll');
  const top=()=>scroller.evaluate(el=>el.scrollTop);
  async function activate(target){
    if(!mobile)return target.click();
    // Use real touch input at the visible target. A simulated mouse may
    // scroll again while waiting for a hover effect to finish.
    const box=await target.boundingBox();
    await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
  }
  async function settle(depth){
    await page.waitForFunction(level=>
      Number(document.getElementById('projects').dataset.depth)===level&&
      !document.querySelector('.is-browsing,.is-leaving,.deck-travelling'),depth);
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    assert.equal(await scroller.evaluate(el=>el.closest('.story-page').dataset.page),'projects');
    assert.equal(await page.locator('.project-overview').isVisible(),depth===0);
  }
  async function restored(y,focus){
    const actual=await top();
    assert.ok(Math.abs(actual-y)<3,`Lost reading position for ${focus} on ${page.url()} (expected ${y}, got ${actual})`);
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.project||document.activeElement.id),focus);
  }
  await settle(0);
  for(const type of ['extensions','software']){
    const id='project-tab-'+type;
    const link=page.locator('#'+id),back=page.locator('.catalog-back');
    await link.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    const overview=await top();
    await activate(link);
    await settle(1);
    if(type==='software'){
      await page.locator('.catalog-filters [data-group=education]').click();
      await page.locator('.catalog-search input').fill('canavs');
    }else await page.locator('.catalog-sort').click();
    const tile=page.locator('.catalog-tile').last();
    await tile.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    const name=await tile.getAttribute('data-project'),list=await top(),url=page.url();
    const projector=page.locator('.catalog-projector');
    assert.equal(await projector.isVisible(),!mobile);
    if(!mobile){
      await tile.evaluate(el=>el.focus({preventScroll:true}));
      assert.equal(await projector.getAttribute('data-preview'),name);
      assert.equal(await projector.locator('img').getAttribute('data-asset'),name);
    }
    await activate(!mobile&&type==='extensions'?projector:tile);
    await settle(2);
    assert.equal(await top(),0);
    assert.equal(await page.locator('.story-art img').getAttribute('data-asset'),name);
    await activate(back);
    await settle(1);
    assert.equal(page.url(),url);
    await restored(list,name);
    if(!mobile)assert.equal(await projector.getAttribute('data-preview'),name);
    await scroller.evaluate(el=>el.scrollTop=el.scrollHeight);
    const animated=await back.evaluate(el=>{
      el.click();
      return !!el.closest('.is-browsing');
    });
    assert.equal(animated,!reduced);
    await settle(0);
    await restored(overview,id);
    await activate(link);
    await settle(1);
    await page.goBack();
    await settle(0);
    await restored(overview,id);
    await page.goForward();
    await settle(1);
    await activate(back);
    await settle(0);
  }
  if(!mobile && reduced){
    await page.locator('#project-tab-software').click();
    await settle(1);
    // Leave a multi-column list for a detail, then come back at high zoom.
    const last=page.locator('.catalog-tile').last();
    await last.click();
    await settle(2);
    await page.setViewportSize({width:320,height:180});
    await page.locator('.catalog-back').click();
    await settle(1);
    assert.ok(await last.evaluate(tile=>{
      const row=tile.getBoundingClientRect(),view=tile.closest('.story-page-scroll').getBoundingClientRect();
      return row.bottom>view.top+32 && row.top<view.bottom-32;
    }),'Selected tile disappeared after zoom');
  }
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(mobile?'Mobile':'Desktop',reduced?'reduced motion':'motion','PASS');
}
(async()=>{
  const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
  try{
    for(const mobile of [false,true])for(const reduced of [false,true])await check(browser,mobile,reduced);
  }finally{await browser.close();}
})().catch(e=>{console.error(e.stack.slice(0,650));process.exitCode=1;});
