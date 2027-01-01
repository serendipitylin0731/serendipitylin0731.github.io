// Hit-test the visible parts of the models, including the mobile view.
// Run from the repo with Playwright Chromium, or pass a served URL.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const site=process.argv[2]||pathToFileURL(path.join(__dirname,'..','index.html')).href;

async function tour(browser,phone){
  const page=await browser.newPage({
    viewport:phone?{width:390,height:844}:{width:1366,height:768},
    isMobile:phone,hasTouch:phone,colorScheme:phone?'light':'dark'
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
  assert.match(await page.locator('.departure time').textContent(),/^\d\d:\d\d:\d\d$/);
  await hit('clock');
  await visible('journey');
  const path=page.locator('.rail-strip:visible');
  assert.equal(await path.locator('.school-stop a').count(),5);
  assert.equal(await path.locator('.rail-stop:not(.practice-stop)').count(),6);
  assert.equal(await path.locator('.practice-stop').count(),3);
  await path.locator('.map-engine[transform]').waitFor({state:'attached'});
  const line=page.locator('.timeline-frame');
  const left=await line.evaluate(el=>el.scrollLeft);
  if(phone){
    await line.focus();
    await page.keyboard.press('ArrowRight');
  }else{
    const box=await line.boundingBox();
    const x=box.x+box.width*.69,y=box.y+box.height*.55;
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x-270,y,{steps:7});
    await page.mouse.up();
  }
  await page.waitForFunction(x=>document.querySelector('.timeline-frame').scrollLeft>x+60,left);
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
  await page.waitForFunction(()=>document.querySelector('#beyond-tab-1[aria-selected=true]'));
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

(async()=>{
  const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
  try{for(const phone of [false,true])await tour(browser,phone);}
  finally{await browser.close();}
})().catch(e=>{console.error(e.stack.slice(0,800));process.exitCode=1;});
