(() => {
  const root = document.documentElement;
  const main = document.getElementById('main');
  const footer = document.querySelector('.site-footer');
  const sections = [...main.querySelectorAll(':scope > section')];
  const labels = {
    top: ['首页', 'Home'], about: ['关于与足迹', 'About & milestones'],
    journey: ['成长足迹', 'Milestones'], projects: ['项目', 'Projects'],
    skills: ['技术与工具', 'Tools'], beyond: ['代码之外', 'Beyond code'], contact: ['联系我', 'Contact']
  };
  if (sections.length < 2 || sections.some(section => !labels[section.id])) return;
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const groups = sections.reduce((result, section) => {
    if (section.id === 'journey' && result.length && result[result.length - 1].id === 'about') result[result.length - 1].sections.push(section);
    else result.push({ id: section.id, sections: [section] });
    return result;
  }, []);
  const pages = groups.map(group => {
    const panel = document.createElement('div');
    const scroller = document.createElement('div');
    const content = document.createElement('div');
    panel.className = 'story-page';
    panel.dataset.page = group.id;
    scroller.className = 'story-page-scroll';
    scroller.tabIndex = -1;
    content.className = 'story-page-content';
    main.insertBefore(panel, group.sections[0]);
    panel.append(scroller);
    scroller.append(content);
    content.append(...group.sections);
    // Keep the parent link outside the scrolling content so it never covers a card.
    const catalogNav = content.querySelector('.catalog-nav');
    if (catalogNav) panel.prepend(catalogNav);
    if (group.id === 'contact' && footer) content.append(footer);
    return { id: group.id, sections: group.sections, panel, scroller, readIndex: 0, readCount: 1 };
  });

  const rail = document.createElement('nav');
  rail.className = 'deck-rail';
  rail.innerHTML = '<div class="deck-counter" aria-hidden="true"><span class="deck-counter-current">01</span><span class="deck-counter-divider">/</span><span class="deck-counter-total"></span></div><div class="deck-links"></div><div class="deck-controls"><button class="deck-previous" type="button">↑</button><button class="deck-next" type="button">↓</button></div>';
  const links = rail.querySelector('.deck-links');
  const previous = rail.querySelector('.deck-previous');
  const next = rail.querySelector('.deck-next');
  const counter = rail.querySelector('.deck-counter-current');
  rail.querySelector('.deck-counter-total').textContent = String(pages.length).padStart(2, '0');
  const pageLinks = pages.map(page => {
    const link = document.createElement('a');
    const label = document.createElement('span');
    link.href = `#${page.id}`;
    link.className = 'deck-link';
    label.className = 'deck-link-label';
    label.setAttribute('aria-hidden', 'true');
    link.append(label);
    links.append(link);
    return link;
  });
  const reader = document.createElement('div');
  reader.className = 'deck-reader';
  reader.hidden = true;
  reader.innerHTML = '<span class="deck-reader-label"></span><button class="reader-previous" type="button">←</button><span class="reader-position" aria-live="polite"></span><button class="reader-next" type="button">→</button>';
  const readerLabel = reader.querySelector('.deck-reader-label');
  const readerPosition = reader.querySelector('.reader-position');
  const readerPrevious = reader.querySelector('.reader-previous');
  const readerNext = reader.querySelector('.reader-next');
  const announcement = document.createElement('div');
  announcement.className = 'sr-only';
  announcement.setAttribute('aria-live', 'polite');
  announcement.setAttribute('aria-atomic', 'true');
  main.append(rail, reader, announcement);

  const english = () => root.lang === 'en';
  const mobileLayout = () => matchMedia('(max-width: 680px), (max-height: 500px)').matches;
  const nameOf = page => labels[page.id][english() ? 1 : 0];
  const isCatalog = target => target?.startsWith('projects/');
  const hashTarget = () => {
    let hash = location.hash.slice(1);
    if (isCatalog(hash)) return hash;
    try { hash = decodeURIComponent(hash); } catch (error) { /* Ignore malformed fragments. */ }
    return hash;
  };
  const indexForTarget = target => {
    const id = isCatalog(target) || target === 'skills' ? 'projects' : target;
    return pages.findIndex(page => page.sections.some(section => section.id === id));
  };
  const indexFromHash = () => {
    const index = indexForTarget(hashTarget());
    return index < 0 ? 0 : index;
  };
  let current = indexFromHash();
  let moving = false;
  let pendingPage = null;
  let refreshFrame = 0;
  let refreshReset = false;
  let refreshAnchor = null;
  let wheelLast = 0;
  let wheelDirection = 0;
  let wheelAmount = 0;
  let wheelConsumed = false;
  let touch = null;
  const initialAnchor = hashTarget();
  let initialAnchorPending = indexForTarget(initialAnchor) >= 0;

  function columnForSection(page, target) {
    return Math.max(0, page.sections.findIndex(item => item.id === target));
  }

  function updateLabels(announce = false, scrub = true) {
    const en = english();
    const page = pages[current];
    rail.setAttribute('aria-label', en ? 'Page navigation' : '页面导航');
    previous.textContent = mobileLayout() ? '←' : '↑';
    next.textContent = mobileLayout() ? '→' : '↓';
    previous.setAttribute('aria-label', en ? 'Previous section' : '上一部分');
    next.setAttribute('aria-label', en ? 'Next section' : '下一部分');
    previous.disabled = current === 0;
    next.disabled = current === pages.length - 1;
    counter.textContent = String(current + 1).padStart(2, '0');
    pageLinks.forEach((link, index) => {
      const label = nameOf(pages[index]);
      link.setAttribute('aria-label', en ? `Page ${index + 1}: ${label}` : `第 ${index + 1} 页：${label}`);
      link.title = label;
      link.querySelector('.deck-link-label').textContent = label;
      if (index === current) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    const journey = page.sections.find(section => section.id === 'journey');
    const journeyStart = journey ? columnForSection(page, 'journey') : 0;
    const viewport = page.scroller.getBoundingClientRect();
    const journeyTop = journey ? journey.getBoundingClientRect().top : Infinity;
    const atEnd = page.scroller.scrollTop + page.scroller.clientHeight >= page.scroller.scrollHeight - 2;
    const travel = Math.max(0,Math.min(1,(viewport.bottom-journeyTop)/Math.max(1,viewport.height)));
    const journeyActive = journey && (mobileLayout()
      ? moving ? page.activeSection==='journey' : travel>=.5 || (atEnd && journeyTop<viewport.bottom)
      : page.readIndex>=journeyStart);
    const activeId = journeyActive ? 'journey' : page.id;
    page.activeSection = activeId;
    if (root.dataset.view !== activeId) root.dataset.view = activeId;
    if(scrub && journey && mobileLayout() && !moving && !motionPreference.matches){
      const progress=page.scroller.scrollTop<1 ? 0 : atEnd && journeyActive ? 1 : (travel-.07)/.86;
      window.sceneTravel?.scrub(progress);
    }
    page.sectionOffset = activeId === 'journey' ? page.readIndex - journeyStart : page.readIndex;
    document.querySelectorAll('.main-nav a[href^="#"]').forEach(link => {
      if (link.getAttribute('href') === `#${activeId}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    reader.hidden = mobileLayout() || page.readCount <= 1;
    readerLabel.textContent = page.id === 'about'
      ? (journeyActive ? labels.journey[en ? 1 : 0] : (en ? 'About me' : '关于我'))
      : nameOf(page);
    readerPosition.textContent = `${String(page.readIndex + 1).padStart(2, '0')} / ${String(page.readCount).padStart(2, '0')}`;
    readerPrevious.setAttribute('aria-label', en ? 'Previous screen in this section' : '本部分上一屏');
    readerNext.setAttribute('aria-label', en ? 'Next screen in this section' : '本部分下一屏');
    readerPrevious.disabled = page.readIndex === 0;
    readerNext.disabled = page.readIndex >= page.readCount - 1;
    if (announce) announcement.textContent = en
      ? `${nameOf(page)}, screen ${page.readIndex + 1} of ${page.readCount}`
      : `${nameOf(page)}，第 ${page.readIndex + 1} 屏，共 ${page.readCount} 屏`;
  }

  function setAvailable(page, available) {
    page.panel.inert = !available;
    page.panel.setAttribute('aria-hidden', available ? 'false' : 'true');
  }

  function measurePage(page, reset = false) {
    page.panel.style.setProperty('--reading-height', `${page.scroller.clientHeight}px`);
    const width = page.scroller.clientWidth;
    if (!width) return;
    if (verticalReader(page)) {
      page.readCount = 1;
      page.readIndex = 0;
      if (reset) page.scroller.scrollTo({ left: 0, top: 0, behavior: 'auto' });
      return;
    }
    page.readCount = page.sections.length;
    page.readIndex = reset ? 0 : Math.min(page.readIndex, page.readCount - 1);
    page.scroller.scrollTo({ left: page.readIndex * width, top: 0, behavior: 'auto' });
  }

  function refreshPages(resetCurrent = false) {
    pages.forEach((page, index) => measurePage(page, resetCurrent && index === current));
    updateLabels();
  }

  function scheduleRefresh(resetCurrent = false, anchor = null) {
    refreshReset = refreshReset || resetCurrent;
    if (anchor) refreshAnchor = anchor;
    if (refreshFrame) return;
    refreshFrame = requestAnimationFrame(() => {
      const reset = refreshReset;
      const saved = refreshAnchor;
      refreshFrame = 0;
      refreshReset = false;
      refreshAnchor = null;
      refreshPages(reset);
      if (!mobileLayout() && !reset && saved && saved.page === pages[current]) {
        readPage(saved.page, columnForSection(saved.page, saved.section) + saved.offset, false, false);
      }
    });
  }

  function moveTogether(from, leaving, entering, complete, offset=null, origin) {
    const to = root.dataset.view;
    root.classList.add('has-travelled');
    if (from===to || motionPreference.matches || !window.sceneTravel || document.hidden) {
      complete?.();
      return;
    }
    moving=true;
    main.classList.add('deck-travelling');
    window.sceneTravel.travel({
      from, to, leaving, entering, offset, origin,
      done(){
        main.classList.remove('deck-travelling');
        moving=false;
        complete?.();
        const pending=pendingPage;
        pendingPage=null;
        if(pending)showPage(pending.index,pending.options);
        else if(mobileLayout() && pages[current].sections.length>1)updateLabels();
      }
    });
  }

  function readPage(page, index, smooth = true, announce = true) {
    if (mobileLayout()) {
      page.readIndex = 0;
      page.scroller.scrollTo({ left: 0, top: 0, behavior: smooth && !motionPreference.matches ? 'smooth' : 'auto' });
      if (page === pages[current]) updateLabels(announce);
      return;
    }
    const old=page.readIndex;
    page.readIndex = Math.max(0, Math.min(index, page.readCount - 1));
    // Use the same travel clock for both columns and the camera. Native
    // smooth scrolling would otherwise use a separate easing and end early.
    page.scroller.scrollTo({ left: page.readIndex * page.scroller.clientWidth, top: 0, behavior:'instant' });
    if (page === pages[current]) {
      updateLabels(announce);
      if(smooth && old!==page.readIndex && !moving){
        const article=page.sections[old];
        moveTogether(article.id,article,page.sections[page.readIndex],null,{
          x:(page.readIndex-old)*page.scroller.clientWidth,y:0
        });
      }
    }
  }

  function scrollToMobileSection(page, target, smooth = false) {
    if (!mobileLayout()) return false;
    const section = page.sections.find(item => item.id === target);
    const viewport = page.scroller.getBoundingClientRect();
    const scale = viewport.height / page.scroller.clientHeight || 1;
    const top = section && section.id !== page.id
      ? page.scroller.scrollTop + (section.getBoundingClientRect().top - viewport.top) / scale
      : 0;
    const source=page.sections.find(item=>item.id===page.activeSection);
    const shoot=smooth && source && section && section!==source && !motionPreference.matches;
    const before=page.scroller.scrollTop;
    const origin=shoot?window.sceneTravel?.release():undefined;
    page.scroller.scrollTo({ left:0, top:Math.max(0,top), behavior:smooth && !shoot && !motionPreference.matches ? 'smooth' : 'instant' });
    if(shoot){
      // A tap selects the whole shot. Native finger scrolling still scrubs
      // through this window and may stop anywhere between the two sections.
      updateLabels(false,false);
      moveTogether(source.id,source,section,null,{x:0,y:page.scroller.scrollTop-before},origin);
    }
    return true;
  }

  function writeHash(id, mode) {
    if (mode === 'none') return;
    const url = new URL(location.href);
    url.hash = id;
    if (mode === 'push' && location.hash !== `#${id}`) history.pushState(null, '', url);
    else history.replaceState(null, '', url);
  }

  function showPage(index, options = {}) {
    if (index < 0 || index >= pages.length) return;
    if (moving) {
      pendingPage={index,options};
      return;
    }
    const destination = pages[index];
    resetBoundaryProgress();
    // Resolve the nested project page before measuring the destination.
    if (destination.id === 'projects') {
      document.dispatchEvent(new CustomEvent('deck:route', { detail: options.target || destination.id }));
    }
    if (options.target === 'skills') document.getElementById('project-tab-skills')?.click();
    if (index === current) {
      measurePage(destination);
      if (options.target && !isCatalog(options.target)) {
        if (!scrollToMobileSection(destination, options.target, true)) readPage(destination, columnForSection(destination, options.target), true, false);
      } else if (options.reset && !isCatalog(options.target)) readPage(destination, 0, false, false);
      writeHash(options.target || destination.id, options.history || 'none');
      if (options.focus) destination.scroller.focus({ preventScroll: true });
      updateLabels();
      return;
    }
    const origin=window.sceneTravel?.release();
    const outgoing = pages[current];
    const from = root.dataset.view;
    const direction = index > current ? 1 : -1;
    const focusWasInside = outgoing.panel.contains(document.activeElement);
    measurePage(destination);
    setAvailable(outgoing, false);
    outgoing.panel.classList.remove('is-active');
    outgoing.panel.classList.add('is-leaving');
    destination.panel.classList.add('is-active');
    setAvailable(destination, true);
    current = index;
    const readingIndex = options.target ? columnForSection(destination, options.target)
      : options.fromEnd && direction < 0 ? destination.readCount - 1 : 0;
    readPage(destination, readingIndex, false, false);
    if (options.target) scrollToMobileSection(destination, options.target);
    else if (options.fromEnd && direction < 0 && verticalReader(destination)) destination.scroller.scrollTo({ left: 0, top: destination.scroller.scrollHeight, behavior: 'auto' });
    writeHash(options.target || destination.id, options.history || 'replace');
    updateLabels(true);
    if (focusWasInside || options.focus) destination.scroller.focus({ preventScroll: true });
    moveTogether(from,outgoing.panel,destination.panel,()=>{
      outgoing.panel.classList.remove('is-leaving');
      // Leave the open catalog and scroll position intact until the last frame.
      if (outgoing.id==='projects') {
        document.dispatchEvent(new CustomEvent('deck:route',{detail:destination.id}));
      }
    },null,origin);
  }

  function advance(direction) {
    if (moving) return;
    const page = pages[current];
    const nextReading = page.readIndex + direction;
    if (nextReading >= 0 && nextReading < page.readCount) readPage(page, nextReading);
    else showPage(current + direction, { fromEnd: direction < 0 });
  }

  const boundaryHint = document.createElement('div');
  boundaryHint.className = 'project-exit-hint';
  boundaryHint.hidden = true;
  boundaryHint.innerHTML = '<span></span><div class="project-exit-track"><i></i></div>';
  main.append(boundaryHint);
  // Native vertical readers switch sections only after an intentional extra scroll.
  let edgeAmount = 0;
  let edgeLast = 0;
  let edgeSince = 0;
  let edgeDirection = 0;
  const verticalReader = page => mobileLayout() || page.id === 'projects' ||
    (page.id === 'beyond' && page.scroller.scrollHeight > page.scroller.clientHeight + 3);
  const readingProjectList = page => page.id === 'projects' && page.panel.querySelector('.project-overview[hidden]');
  function atReadingEdge(direction) {
    const page = pages[current];
    if (!verticalReader(page) || readingProjectList(page) || current + direction < 0 || current + direction >= pages.length) return false;
    const scroller = page.scroller;
    return direction < 0 ? scroller.scrollTop <= 3
      : scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 3;
  }
  function resetBoundaryProgress() {
    edgeAmount = 0; edgeLast = 0; edgeSince = 0; edgeDirection = 0;
    boundaryHint.hidden = true;
  }
  function primeReadingEdge(direction) {
    if (edgeDirection === direction && edgeSince) return;
    resetBoundaryProgress(); edgeDirection = direction; edgeSince = performance.now();
  }
  function syncReadingEdge() {
    if (atReadingEdge(-1)) primeReadingEdge(-1);
    else if (atReadingEdge(1)) primeReadingEdge(1);
    else resetBoundaryProgress();
  }
  function pushReadingEdge(direction, amount) {
    const now = performance.now();
    if (!atReadingEdge(direction) || amount <= 0 || moving) { resetBoundaryProgress(); return; }
    primeReadingEdge(direction);
    if (now - edgeSince < 220) return;
    if (now - edgeLast > 1000) edgeAmount = 0;
    edgeLast = now; edgeAmount += Math.min(amount, 100);
    const destination = nameOf(pages[current + direction]);
    boundaryHint.querySelector('span').textContent = english()
      ? `Keep scrolling ${direction < 0 ? 'up' : 'down'} · ${destination}`
      : `继续向${direction < 0 ? '上' : '下'}，进入${destination}`;
    boundaryHint.querySelector('i').style.width = `${Math.min(100, edgeAmount / 2.6)}%`;
    boundaryHint.hidden = false;
    if (edgeAmount >= 260) {
      wheelLast = now; wheelDirection = direction; wheelConsumed = true; wheelAmount = 0;
      resetBoundaryProgress();
      showPage(current + direction, { history: 'replace', fromEnd: direction < 0 });
    }
  }
  // Extra-large text, expanded details and short windows can exceed a reading screen.
  // Finish that screen before advancing the deck.
  function canScroll(element, delta) {
    return delta < 0 ? element.scrollTop > 1
      : element.scrollTop + element.clientHeight < element.scrollHeight - 1;
  }
  function handleWheel(event) {
    if(moving && !event.ctrlKey && !event.metaKey){event.preventDefault();return;}
    const active = pages[current];
    if (!verticalReader(active)) {
      const screen = active.sections[active.readIndex];
      const reader = active.id === 'about' ? screen : active.scroller;
      if (canScroll(reader, event.deltaY) && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
        if (event.target.ownerDocument !== document || !reader.contains(event.target)) {
          event.preventDefault();
          reader.scrollBy({ top: event.deltaY });
        }
        return;
      }
    }
    if (verticalReader(pages[current])) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY) || !event.deltaY) return;
      initialAnchorPending = false;
      const direction = Math.sign(event.deltaY);
      if (atReadingEdge(direction)) {
        event.preventDefault();
        pushReadingEdge(direction, Math.abs(event.deltaY) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? pages[current].scroller.clientHeight : 1));
      } else resetBoundaryProgress();
      return;
    }
    if (event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY) || !event.deltaY) return;
    initialAnchorPending = false;
    event.preventDefault();
    const direction = Math.sign(event.deltaY);
    const now = performance.now();
    if (now - wheelLast > 200 || direction !== wheelDirection) {
      wheelDirection = direction;
      wheelAmount = 0;
      wheelConsumed = false;
    }
    wheelLast = now;
    wheelAmount += Math.abs(event.deltaY) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? pages[current].scroller.clientHeight : 1);
    if (!moving && !wheelConsumed && wheelAmount >= 35) {
      wheelConsumed = true;
      advance(direction);
    }
  }

  function startTouch(event, object = null) {
    if (event.touches.length !== 1) return;
    initialAnchorPending = false;
    if(moving)return;
    const point = event.touches[0];
    const timeline = object && object.closest('.timeline-frame');
    const source = object || event.target;
    const locked = Boolean(source && source.closest && source.closest('.project-carousel, .timeline-frame, .project-tabs, .beyond-tabs, .main-nav'));
    touch = { x: object ? point.screenX : point.clientX, y: object ? point.screenY : point.clientY, object, timeline, locked,
      readingStart: atReadingEdge(-1), readingEnd: atReadingEdge(1), pageTop: pages[current].scroller.scrollTop, left: timeline ? timeline.scrollLeft : 0 };
  }

  function moveEmbeddedTouch(event) {
    if (!touch || !touch.object || event.touches.length !== 1) return;
    const dx = event.touches[0].screenX - touch.x;
    const dy = event.touches[0].screenY - touch.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
    touch.axis ??= Math.abs(dy) > Math.abs(dx) ? 'y' : 'x';
    if (touch.axis === 'y') {
      event.preventDefault();
      if (mobileLayout()) pages[current].scroller.scrollTop = touch.pageTop - dy;
    } else if (touch.timeline) {
      event.preventDefault();
      touch.timeline.scrollLeft = touch.left - dx;
    }
  }

  function endTouch(event) {
    if (!touch || !event.changedTouches.length) return;
    const point = event.changedTouches[0];
    const dx = (touch.object ? point.screenX : point.clientX) - touch.x;
    const dy = (touch.object ? point.screenY : point.clientY) - touch.y;
    const timelineSwipe = touch.timeline && touch.axis === 'x';
    const locked = touch.locked;
    const startedAtTop = touch.readingStart;
    const startedAtBottom = touch.readingEnd;
    touch = null;
    if (timelineSwipe) return;
    if (verticalReader(pages[current]) && Math.abs(dy) > 45 && Math.abs(dy) > Math.abs(dx) * 1.35) {
      const direction = dy < 0 ? 1 : -1;
      if (direction < 0 ? startedAtTop : startedAtBottom) pushReadingEdge(direction, Math.abs(dy));
      else resetBoundaryProgress();
      return;
    }
    if (mobileLayout() || pages[current].id === 'projects') {
      if (!readingProjectList(pages[current]) && !locked && !moving && Math.abs(dx) > 75 && Math.abs(dx) > Math.abs(dy) * 1.35) {
        showPage(current + (dx < 0 ? 1 : -1), { history: 'replace' });
      }
    } else if (!moving && Math.abs(dy) > 75 && Math.abs(dy) > Math.abs(dx) * 1.35) advance(dy < 0 ? 1 : -1);
  }

  function scrollTimeline(timeline, event) {
    if (event.ctrlKey || event.metaKey) return false;
    const horizontal = event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY);
    const amount = event.deltaX || (event.shiftKey ? event.deltaY : 0);
    if (!horizontal || !amount) return false;
    event.preventDefault();
    timeline.scrollLeft += amount * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? timeline.clientWidth : 1);
    return true;
  }

  function setupTimelineMotion(timeline) {
    const panel = timeline.closest('.story-page');
    const mouseHover = matchMedia('(hover: hover)');
    let visible = false;
    let frame = 0;
    let lastTime = 0;
    let resumeAt = 0;
    let direction = 1;
    let remainder = 0;
    let lastLeft = timeline.scrollLeft;

    function step(now) {
      frame = requestAnimationFrame(step);
      const elapsed = Math.min(50, Math.max(0, now - lastTime));
      lastTime = now;
      const interacting = touch?.timeline === timeline || timeline.matches(':focus-within') ||
        (mouseHover.matches && timeline.matches(':hover'));
      if (interacting) {
        resumeAt = Math.max(resumeAt, now + 1000);
        return;
      }
      if (now < resumeAt) return;
      const limit = timeline.scrollWidth - timeline.clientWidth;
      if (limit <= 1) return;
      const left = timeline.scrollLeft;
      if (left <= 0) direction = 1;
      if (left >= limit) direction = -1;
      const remaining = direction > 0 ? limit - left : left;
      const ramp = Math.min(1, (now - resumeAt) / 550, Math.max(.35, remaining / 20));
      remainder += elapsed * .022 * ramp;
      const distance = Math.floor(remainder);
      if (!distance) return;
      remainder -= distance;
      timeline.scrollLeft = left + direction * distance;
      lastLeft = timeline.scrollLeft;
      if (distance >= remaining) {
        resumeAt = now + 2400;
        remainder = 0;
      }
    }

    function sync() {
      if (visible && !panel.inert && !document.hidden && !motionPreference.matches) {
        if (frame) return;
        lastTime = performance.now();
        resumeAt = Math.max(resumeAt, lastTime + 1600);
        frame = requestAnimationFrame(step);
      } else if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    }

    const threshold = .55;
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= threshold;
      sync();
    }, { root: timeline.closest('.story-page-scroll'), threshold }).observe(timeline);
    new MutationObserver(sync).observe(panel, { attributes: true, attributeFilter: ['inert'] });
    document.addEventListener('visibilitychange', sync);
    motionPreference.addEventListener('change', sync);
    timeline.addEventListener('scroll', () => {
      if (timeline.scrollLeft === lastLeft) return;
      lastLeft = timeline.scrollLeft;
      resumeAt = performance.now() + 5000;
      remainder = 0;
    }, { passive: true });
  }

  let pauseTour;
  function bindEmbeddedDocument(object) {
    let embedded;
    try { embedded = object.contentDocument; } catch (error) { return; }
    if (!embedded || !embedded.documentElement || embedded.documentElement.dataset.deckBound === 'true') return;
    embedded.documentElement.dataset.deckBound = 'true';
    // Events inside the interactive timeline belong to a separate document.
    for (const type of ['pointerdown','wheel','keydown']) {
      embedded.addEventListener(type,event=>pauseTour?.(event),{capture:true,passive:true});
    }
    const timeline = object.closest('.timeline-frame');
    if (timeline) {
      embedded.documentElement.style.touchAction = 'none';
      let drag;
      embedded.addEventListener('pointerdown', event => {
        if (event.pointerType !== 'mouse' || event.button !== 0 || timeline.scrollWidth <= timeline.clientWidth) return;
        drag = { x: event.screenX, left: timeline.scrollLeft, moved: false };
      });
      embedded.addEventListener('pointermove', event => {
        if (!drag || event.pointerType !== 'mouse') return;
        if (!event.buttons) { drag = null; return; }
        const delta = event.screenX - drag.x;
        if (!drag.moved && Math.abs(delta) < 6) return;
        if (!drag.moved) embedded.documentElement.setPointerCapture(event.pointerId);
        drag.moved = true;
        timeline.scrollLeft = drag.left - delta;
      });
      embedded.addEventListener('pointerup', () => { drag = null; });
      embedded.addEventListener('pointercancel', () => { drag = null; });
      embedded.addEventListener('dragstart', event => { if (drag) event.preventDefault(); });
    }
    embedded.addEventListener('wheel', event => {
      if (timeline && scrollTimeline(timeline, event)) return;
      if (verticalReader(pages[current]) && !event.ctrlKey && !event.metaKey && !event.shiftKey && Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
        if (atReadingEdge(Math.sign(event.deltaY))) handleWheel(event);
        else { event.preventDefault(); pages[current].scroller.scrollBy({ top: event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? pages[current].scroller.clientHeight : 1), behavior: 'auto' }); }
      } else handleWheel(event);
    }, { passive: false });
    embedded.addEventListener('touchstart', event => startTouch(event, object), { passive: true });
    embedded.addEventListener('touchmove', moveEmbeddedTouch, { passive: false });
    embedded.addEventListener('touchend', endTouch, { passive: true });
    embedded.addEventListener('touchcancel', () => { touch = null; }, { passive: true });
  }

  pages.forEach((page, index) => {
    page.panel.classList.toggle('is-active', index === current);
    setAvailable(page, index === current);
    page.scroller.addEventListener('scroll', () => {
      if (verticalReader(page)) {
        if (index === current) syncReadingEdge();
        if (index === current && page.sections.length > 1) updateLabels();
        return;
      }
      const width = page.scroller.clientWidth;
      if (!width || moving) return;
      page.readIndex = Math.max(0, Math.min(page.readCount - 1, Math.round(page.scroller.scrollLeft / width)));
      if (index === current) updateLabels();
    }, { passive: true });
    page.scroller.addEventListener('focusin', event => {
      if (verticalReader(page) || event.target === page.scroller) return;
      const target = event.target.closest('.timeline-frame') || event.target;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (index !== current || !page.scroller.contains(document.activeElement)) return;
        const rect = target.getClientRects()[0];
        const viewport = page.scroller.getBoundingClientRect();
        const width = page.scroller.clientWidth;
        if (!rect || !width) return;
        const scale = viewport.width / width || 1;
        const left = page.scroller.scrollLeft + (rect.left - viewport.left) / scale;
        const screen = Math.floor((left + 2) / width);
        if (Math.abs(page.scroller.scrollLeft - screen * width) > 1) readPage(page, screen, false, false);
      }));
    });
  });
  root.classList.add('deck-ready');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  const keepStageStill = () => {
    if (main.scrollTop || main.scrollLeft) {
      main.scrollTop = 0;
      main.scrollLeft = 0;
    }
  };
  main.addEventListener('scroll', keepStageStill, { passive: true });
  keepStageStill();
  refreshPages();
  const settleInitialAnchor = () => {
    if (!initialAnchorPending || indexForTarget(initialAnchor) !== current) return;
    const page = pages[current];
    measurePage(page);
    if (initialAnchor === 'skills') {
      document.getElementById('skills').scrollIntoView({ block: 'start', behavior: 'instant' });
      return;
    }
    if (!scrollToMobileSection(page, initialAnchor)) readPage(page, columnForSection(page, initialAnchor), false, false);
  };
  if (initialAnchorPending) {
    requestAnimationFrame(settleInitialAnchor);
    const afterLoad = () => requestAnimationFrame(() => requestAnimationFrame(() => {
      settleInitialAnchor();
      initialAnchorPending = false;
    }));
    if (document.readyState === 'complete') afterLoad();
    else window.addEventListener('load', afterLoad, { once: true });
  }
  document.querySelectorAll('object[data-asset]').forEach(object => {
    object.addEventListener('load', () => { bindEmbeddedDocument(object); scheduleRefresh(); });
    bindEmbeddedDocument(object);
  });
  document.querySelectorAll('.timeline-frame').forEach(timeline => {
    setupTimelineMotion(timeline);
    timeline.addEventListener('wheel', event => scrollTimeline(timeline, event), { passive: false });
    timeline.addEventListener('keydown', event => {
      if (event.target !== timeline || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      timeline.scrollBy({ left: timeline.clientWidth * (event.key === 'ArrowLeft' ? -.7 : .7), behavior: motionPreference.matches ? 'auto' : 'smooth' });
    });
  });
  document.addEventListener('deck:layoutchange', event => {
    if (event.detail?.reset || readingProjectList(pages[current])) resetBoundaryProgress();
    scheduleRefresh(Boolean(event.detail && event.detail.reset));
  });
  document.addEventListener('toggle', () => scheduleRefresh(), true);
  let wasMobile = mobileLayout();
  window.addEventListener('resize', () => {
    const page=pages[current], anchor=page.activeSection;
    if (wasMobile!==mobileLayout()) {
      window.sceneTravel?.finish();
      wasMobile=mobileLayout();
      if (page.sections.length>1 && anchor) {
        measurePage(page);
        if (!scrollToMobileSection(page,anchor)) readPage(page,columnForSection(page,anchor),false,false);
      }
    }
    scheduleRefresh();
  });
  motionPreference.addEventListener('change',()=>window.sceneTravel?.finish());
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)window.sceneTravel?.finish();
  });
  new MutationObserver(() => {
    const page = pages[current];
    const anchor = page.sections.length > 1
      ? { page, section: page.activeSection || page.id, offset: page.sectionOffset || 0 }
      : null;
    scheduleRefresh(false, anchor);
  }).observe(root, { attributes: true, attributeFilter: ['lang'] });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {
    scheduleRefresh();
    if (initialAnchorPending) requestAnimationFrame(settleInitialAnchor);
  });
  window.addEventListener('wheel', handleWheel, { passive: false });
  window.addEventListener('touchstart', event => startTouch(event), { passive: true });
  window.addEventListener('touchend', endTouch, { passive: true });
  window.addEventListener('touchcancel', () => { touch = null; }, { passive: true });
  window.addEventListener('pointerdown', () => { initialAnchorPending = false; }, { once: true, passive: true });

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const id = link.getAttribute('href').slice(1);
    const index = id === 'main' ? 0 : indexForTarget(id);
    if (index < 0) return;
    event.preventDefault();
    showPage(index, { history: 'push', reset: true, focus: id === 'main', target: id === 'main' ? undefined : id });
  });
  previous.addEventListener('click', () => showPage(current - 1, { history: 'push' }));
  next.addEventListener('click', () => showPage(current + 1, { history: 'push' }));
  readerPrevious.addEventListener('click', () => !moving && readPage(pages[current], pages[current].readIndex - 1));
  readerNext.addEventListener('click', () => !moving && readPage(pages[current], pages[current].readIndex + 1));
  const restoreHash = () => showPage(indexFromHash(), { history: 'none', reset: true, target: hashTarget() });
  window.addEventListener('popstate', restoreHash);
  window.addEventListener('hashchange', restoreHash);
  window.addEventListener('keydown', event => {
    if (readingProjectList(pages[current])) return;
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    initialAnchorPending = false;
    const target = event.target;
    if (target && target.closest && target.closest('input, textarea, select, [contenteditable="true"]')) return;
    const isControl = target && target.closest && target.closest('button, a, summary');
    if (verticalReader(pages[current]) && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(event.key)) return;
    let direction = 0;
    if (event.key === 'PageDown' || (event.key === ' ' && !event.shiftKey && !isControl)) direction = 1;
    else if (event.key === 'PageUp' || (event.key === ' ' && event.shiftKey && !isControl)) direction = -1;
    else if ((event.key === 'ArrowDown' || event.key === 'ArrowRight') && !isControl) direction = 1;
    else if ((event.key === 'ArrowUp' || event.key === 'ArrowLeft') && !isControl) direction = -1;
    if (!direction) return;
    event.preventDefault();
    advance(direction);
  });

  // The tour uses the real deck and replaces each stop in browser history.
  if (new URLSearchParams(location.search).get('demo') === '1') {
    const tour = document.createElement('button');
    tour.type = 'button';
    tour.className = 'utility-button tour-toggle';
    tour.innerHTML = `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 36 36" fill="currentColor">
      <circle cx="18" cy="18" r="14" stroke="currentColor" stroke-opacity=".25" fill="none"/>
      <circle cx="18" cy="18" r="14" stroke="var(--gold)" stroke-width="1.6" fill="none" pathLength="1"
        transform="rotate(-90 18 18)" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1"/>
      <path/></svg>`;
    document.querySelector('.header-actions').prepend(tour);
    const progress = tour.querySelector('circle:last-of-type');
    const stops = sections.map(section => section.id);
    let playing = !motionPreference.matches, clock;
    function label() {
      const text = playing ? ['暂停自动导览','Pause tour'] : ['播放自动导览','Play tour'];
      tour.title = text[english() ? 1 : 0];
      tour.setAttribute('aria-label',tour.title);
      tour.querySelector('path').setAttribute('d',playing
        ? 'M13.8 13h2.7v10h-2.7zM19.5 13h2.7v10h-2.7z' : 'M14 11.8 24 18 14 24.2Z');
    }
    function schedule() {
      label();
      clock?.cancel();
      if (!playing || document.hidden) return;
      const here = root.dataset.view;
      const duration = here === 'top' ? 3300 : here === 'projects' ? 6200 : 5300;
      clock = progress.animate([{strokeDashoffset:1},{strokeDashoffset:0}],duration);
      clock.onfinish = () => {
        if (!playing || document.hidden) return;
        const target = stops[(stops.indexOf(root.dataset.view)+1) % stops.length];
        showPage(indexForTarget(target),{target, history:'replace', reset:true});
        if (target === 'top') playing=false;
        schedule();
      };
    }
    pauseTour = event => {
      if (!playing) return;
      const toggleKey=event.type==='keydown' && ['Enter',' '].includes(event.key);
      if ((event.type==='pointerdown' || toggleKey) && tour.contains(event.target)) return;
      playing=false;
      schedule();
    };
    tour.addEventListener('click',()=>{playing=!playing;schedule();});
    for (const type of ['wheel','pointerdown','keydown'])
      document.addEventListener(type,pauseTour,{capture:true,passive:true});
    document.addEventListener('visibilitychange',schedule);
    motionPreference.addEventListener('change',pauseTour);
    new MutationObserver(label).observe(root,{attributes:true,attributeFilter:['lang']});
    schedule();
  }
})();
