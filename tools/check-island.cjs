// Hit-test the models and check reflow across desktop and mobile views.
// Run from the repo with Playwright Chromium, or pass a served URL.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const site=process.argv[2]||pathToFileURL(path.join(__dirname,'..','index.html')).href;

async function tour(browser,phone){
  const page=await browser.newPage({
    viewport:phone?{width:390,height:844}:{width:1366,height:768},
    isMobile:phone,hasTouch:phone,colorScheme:phone?'light':'dark',
    timezoneId:phone?'Pacific/Auckland':'America/Los_Angeles'
  });
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',entry=>{if(entry.type()==='error')errors.push(entry.text().slice(0,190));});
  const visible=async id=>{
    await page.waitForFunction(stop=>document.documentElement.dataset.view===stop&&
      !document.querySelector('.deck-travelling,.is-browsing,.in-transit,.is-leaving'),id);
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  };
  const nav=async id=>{
    await page.locator('.main-nav a[href="#'+id+'"]').click();
    await visible(id);
  };
  // A hovering ship has no completely stationary bounding rectangle.
  // Hit its projected coordinates, without letting Playwright scroll it.
  async function hit(key){
    const el=page.locator('[data-landmark="'+key+'"]');
    await el.waitFor({state:'visible',timeout:6000});
    const [x,y,ok]=await el.evaluate(button=>{
      const b=button.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
      return [x,y,document.elementFromPoint(x,y)===button];
    });
    assert.ok(ok,'Blocked landmark '+key);
    if(phone)await page.touchscreen.tap(x,y);
    else await page.mouse.click(x,y);
  }
  await page.goto(site+'?lang='+(phone?'en':'zh')+'#top',{timeout:50000});
  await page.evaluate(()=>document.fonts.ready);
  await visible('top');
  const inspect=()=>page.locator('.recommendation-card').evaluateAll(cards=>cards.map(card=>({
    group:card.dataset.group,label:card.querySelector('.recommendation-name').innerText,
    scene:card.querySelector('video').dataset.scene,
    positioned:!!card.style.getPropertyValue('--x')
  })));
  const original=await inspect();
  await page.locator('.recommendation-shuffle').click();
  await page.waitForFunction(()=>!document.querySelector('.recommendation-links[aria-busy]'));
  const cards=await inspect();
  assert.deepEqual(cards.map(c=>c.group),['work','work','life']);
  assert.equal(new Set(cards.map(c=>c.scene)).size,3);
  assert.ok(cards.every(c=>c.positioned&&original.every(a=>c.label!==a.label)));
  await hit('airship');
  await visible('about');
  const clock=await page.evaluate(()=>{
    const dial=document.querySelector('.departure time');
    const now=Date.now();
    return {iso:dial.dateTime,time:dial.textContent,now,seconds:window.island.clock()};
  });
  assert.ok(clock.iso.endsWith('+08:00')&&Math.abs(Date.parse(clock.iso)-clock.now)<1600);
  assert.equal(clock.time,clock.iso.slice(11,19));
  assert.ok(Math.abs(clock.seconds-(clock.now/1000+8*3600)%86400)<.1);
  const rows=page.locator('#about .aside-row');
  assert.deepEqual(await rows.locator('span').allInnerTexts(),['Location','University','Focus']);
  assert.deepEqual(await rows.locator('strong').allInnerTexts(),[
    'Minhang, Shanghai, China','Shanghai Jiao Tong University','CS · Tools · Education'
  ]);
  await hit('clock');
  await visible('journey');
  const path=page.locator('.rail-strip:visible');
  assert.equal(await path.locator('.school-stop a').count(),5);
  assert.equal(await path.locator('.rail-stop:not(.practice-stop)').count(),6);
  assert.equal(await path.locator('.practice-stop').count(),3);
  await path.locator('.map-engine[transform]').waitFor({state:'attached'});
  const line=page.locator('.timeline-frame');
  const left=await line.evaluate(el=>el.scrollLeft);
  let beforeInput=left;
  if(phone){
    await line.focus();
    await page.keyboard.press('ArrowRight');
  }else{
    await page.mouse.move(5,40);
    await page.waitForFunction(x=>document.querySelector('.timeline-frame').scrollLeft>x+4,left,{timeout:6000});
    beforeInput=await line.evaluate(el=>el.scrollLeft);
    const box=await line.boundingBox();
    const x=box.x+box.width*.69,y=box.y+box.height*.55;
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x-270,y,{steps:7});
    await page.mouse.up();
  }
  await page.waitForFunction(x=>document.querySelector('.timeline-frame').scrollLeft>x+60,beforeInput);
  await nav('projects');
  const total=await page.locator('.carousel-dot').count();
  assert.equal(await page.locator('.key-orbit:visible').count(),total);
  const title=page.locator('.featured-carousel .project-card:not([hidden]) h4');
  const first=await title.innerText();
  const fixedY=()=>page.locator('.project-gateways').evaluate(el=>el.getBoundingClientRect().y);
  const old=await fixedY();
  await hit('orbit3');
  await page.waitForFunction(()=>document.querySelector('[data-landmark=orbit3]').classList.contains('lit'));
  await page.waitForTimeout(960);
  assert.notEqual(await title.innerText(),first);
  assert.ok(Math.abs(old-await fixedY())<2,'Carousel changed the height of the shelf');
  await hit('workshop');
  await page.waitForFunction(()=>document.querySelector('[data-landmark=orbit4]').classList.contains('lit'));
  await page.locator('.story-page.is-active .story-page-scroll').evaluate(el=>el.scrollTop=el.scrollHeight);
  await page.waitForFunction(()=>!document.querySelector('.model-key:not([hidden])'));
  await nav('beyond');
  await hit('wheel');
  const tracks=page.locator('#beyond .track');
  assert.equal(await tracks.count(),12);
  assert.equal(await page.locator('.after-hours [role=tab]').count(),0);
  assert.equal(await page.locator('#beyond .game-list li:visible').count(),3);
  assert.ok(await tracks.evaluateAll(nodes=>nodes.every(el=>el.querySelector('img').naturalWidth>0&&
    el.hostname==='speedm.qq.com'&&el.target==='_blank')));
  const fits=()=>page.locator('.story-page.is-active .story-page-scroll')
    .evaluate(el=>el.scrollWidth<=el.clientWidth+1 && el.scrollHeight<=el.clientHeight+1);
  if(phone){
    await page.locator('.next-pastime').click();
  }else{
    assert.ok(await fits(),'Games should fit on one screen');
    await tracks.first().hover();
    await page.locator('.track-preview.shown img').waitFor();
    await page.mouse.wheel(0,110);
  }
  await visible('pastimes');
  await hit('drum');
  assert.equal(await page.locator('#arts .beyond-list li:visible').count(),3);
  assert.equal(await page.locator('#sports .beyond-list li:visible').count(),4);
  assert.equal(await page.locator('.main-nav [aria-current=page]').getAttribute('href'),'#pastimes');
  assert.equal(await page.locator('.deck-link[aria-current=page]').getAttribute('href'),'#pastimes');
  if(!phone){
    assert.ok(await fits(),'Arts and sports should fit on one screen');
    await page.mouse.wheel(0,-110);
    await visible('beyond');
    await page.keyboard.press('PageDown');
    await visible('pastimes');
  }
  await nav('contact');
  await hit('lantern');
  assert.equal(await page.locator('.contact-methods li').nth(1).getAttribute('class'),'receiving');
  await page.locator('.copy-signal').last().click();
  await page.waitForFunction(()=>document.querySelector('.receiving .copy-message')?.textContent);
  await page.locator('#lang-toggle').click();
  await page.waitForFunction(en=>document.documentElement.lang.startsWith(en?'zh':'en'),phone);
  await nav('top');
  if(phone){
    // The previous projection must fit even before the renderer handles
    // the resize. Catch the very first visible layout, not just the last.
    await page.evaluate(()=>{
      window.firstResize=new Promise(resolve=>window.addEventListener('resize',()=>{
        const top=document.querySelector('.hero-copy h1').getBoundingClientRect().top;
        const labels=[...document.querySelectorAll('.recommendation-name')];
        resolve(labels.every(label=>{
          const r=label.getBoundingClientRect();
          return r.width>0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=top;
        }));
      },{once:true}));
    });
    await page.setViewportSize({width:320,height:568});
    assert.ok(await page.evaluate(()=>window.firstResize),'Labels detached from the pier on resize');
  }
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(phone?'Mobile':'Desktop','island tour PASS');
}

async function checkReflow(browser) {
  const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:1366,height:768}});
  await page.goto(site+'?lang=en#about');
  await page.evaluate(()=>document.fonts.ready);
  const sizes=[[3840,2160],[1536,2048],[1366,768],[960,540],[768,1024],[550,310],[320,180],[390,844],[1920,1080]];
  const toggle=page.locator('.nav-toggle');
  for(const name of ['about','journey','top','projects','beyond','pastimes','contact']){
    if(await toggle.isVisible())await toggle.click();
    await page.locator('.main-nav [href="#'+name+'"]').click();
    await page.waitForFunction(id=>document.documentElement.dataset.view===id,name);
    for(const [width,height] of sizes){
      await page.setViewportSize({width,height});
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
      const {view,over,portion,center,crowded}=await page.evaluate(id=>{
        const article=document.getElementById(id);
        const rect=article.getBoundingClientRect();
        // The timeline moves inside its own frame. Its parents must never
        // scroll sideways, even when Milestones and About share a reader.
        const check=[document.body,document.querySelector('.site-header'),document.querySelector('#main'),
          article.closest('.story-page-scroll'),article.parentElement,article];
        const nav=document.querySelector('.main-nav').getBoundingClientRect();
        const crowded=['.brand','.header-actions'].some(selector=>{
          const r=document.querySelector(selector).getBoundingClientRect();
          return nav.width>0 && r.bottom>nav.top+1 && r.top<nav.bottom-1 && r.right>nav.left && r.left<nav.right;
        });
        return {
          view:document.documentElement.dataset.view,crowded,
          over:check.filter(el=>el.scrollWidth>el.clientWidth+1||el.scrollLeft).map(el=>el.id||el.className),
          portion:rect.width/innerWidth,center:Math.abs(rect.left+rect.right-innerWidth)
        };
      },name);
      const label=name+' '+width+'x'+height;
      assert.equal(view,name,'Chapter changed at '+label);
      assert.ok(!crowded,'Navigation collision at '+label);
      assert.deepEqual(over,[],'Unexpected horizontal scroll on '+label);
      assert.ok(portion>.8&&center<2,'Misaligned content on '+label);
    }
  }
  await page.setViewportSize({width:320,height:180});
  await toggle.click();
  await page.keyboard.press('Escape');
  assert.equal(await toggle.getAttribute('aria-expanded'),'false');
  await toggle.click();
  await page.locator('.main-nav [href="#about"]').click();
  await page.waitForFunction(()=>document.documentElement.dataset.view==='about');
  assert.equal(await toggle.getAttribute('aria-expanded'),'false');
  await page.close();
  console.log('Chapter reflow PASS');
}

(async()=>{
  const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
  try{
    for(const phone of [false,true])await tour(browser,phone);
    await checkReflow(browser);
  }
  finally{await browser.close();}
})().catch(e=>{console.error(e.stack.slice(0,800));process.exitCode=1;});
