(() => {
  // Classify software by its main use. Secondary uses belong in search keywords.
  const groups = {
    games:        {name:['游戏与竞技','Games & Esports'], hint:['策略游戏 · 车队赛事','Strategy, racing, puzzles']},
    productivity: {name:['效率与规划','Productivity'], hint:['任务调度 · 出行规划 · 统计','Scheduling, travel, payroll']},
    documents:    {name:['文档与笔记','Docs & Notes'], hint:['资料摘录 · 文字识别 · 转写','Notes, OCR, transcription']},
    education:    {name:['教育与研究','Education & Research'], hint:['课程管理 · 编程评测 · 答疑','Courses, grading, tutoring']},
    creative:     {name:['创意与互动','Creative Media'], hint:['互动年报 · 桌宠制作','Year in review, desktop pets']}
  };
  const previousGroups = {
    racing:'games', development:'productivity', travel:'productivity', everyday:'productivity',
    campus:'education', learning:'education'
  };
  const sections = {extensions: ['VS Code 插件', 'VS Code extensions'], software: ['软件项目', 'Software']};
  const root = document.documentElement;
  const en = () => root.lang === 'en';
  const t = (zh, english) => en() ? english : zh;
  const esc = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const names = {
    'canvas-helper': ['交大 Canvas 助手', 'Canvas Helper for SJTU'],
    'canvas-yearly-report': ['Canvas 年度学习报告', 'Canvas Yearly Report'],
    'sunson-oj': ['星火 OJ', 'Sunson Online Judge'],
    'yunxi-gaming': ['云曦车队', 'YunXi Gaming'],
    'midnight-trace': ['零时暗线', 'Midnight Trace'],
    '3820': ['“3820”知识助手', '3820 Knowledge Assistant'],
    salary: ['教师出勤与工资统计', 'Teacher Payroll'],
    rail: ['轨迹', 'Trajectory'], zhiye: ['知页', 'Zhiye']
  };
  const paths = {
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
    all:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    education:'m2 9 10-5 10 5-10 5zM6 11v6q6 5 12 0v-6m4-2v7',
    documents:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6M9 16h4',
    productivity:'M12 3a9 9 0 1 1-9 9M12 7v5l3 2M2 6l2 2 5-5',
    creative:'M4 4l11 2 5 8-6 6-8-5zM4 4l6 6m-1 1.5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M12 22l10-10',
    games:'M8 6h8q4 0 5 6l1 5c.5 3-2.6 4-4.2 2l-2.6-3H8.8l-2.6 3c-1.6 2-4.7 1-4.2-2l1-5q1-6 5-6ZM6 11h4M8 9v4M15 12h.1M18 10h.1',
    sort:'M3 6h10M3 11h7M3 16h4M17 4v16m-4-4 4 4 4-4',
    arrow:'M4 12h16m-6-6 6 6-6 6', back:'M20 12H4m6-6-6 6 6 6',
    close:'M6 6l12 12M18 6 6 18', external:'M5 19 19 5M6 5h13v13'
  };
  const icon = key => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[key]}"/></svg>`;

  // Match bilingual text, condensed names, and aliases. Permit one typo in a
  // name or keyword, including adjacent transposition. Keep short tokens exact.
  const compact = value => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}+]+/gu, '');
  function similar(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    if (a.length !== b.length) return a.length > b.length
      ? a.slice(i+1) === b.slice(i) : b.slice(i+1) === a.slice(i);
    return a.slice(i+1) === b.slice(i+1) ||
      (a[i] === b[i+1] && a[i+1] === b[i] && a.slice(i+2) === b.slice(i+2));
  }
  function indexCard(card) {
    const id = card.querySelector('img').dataset.asset;
    const guide = window.projectGuides[id];
    const heading = card.querySelector('h4');
    const titles = ['zh','en'].map(lang => (heading.querySelector('[data-lang="'+lang+'"]') || heading).textContent.trim());
    const body = card.querySelector('.project-body');
    const description = ['zh','en'].map(lang => body.querySelector('p:not(.repository-status) [data-lang="'+lang+'"], p[data-lang="'+lang+'"]').textContent.trim());
    const website = body.querySelector('.project-site')?.cloneNode(true);
    if (website) website.classList.replace('project-link', 'project-repo');
    const links = [...new Set([...body.querySelectorAll('a:not(.project-site)')].map(link => link.href))];
    const intro = guide?.intro || description;
    const type = card.dataset.category;
    const group = Object.hasOwn(groups, guide?.group) ? guide.group : type;
    const context = type === 'extensions' ? ['vs', 'vscode', '插件'] : groups[group]?.name || [];
    const fields = [id, ...titles, ...context, ...links.map(url => url.split('/').pop()), ...(guide?.keywords.split(' ') || [])];
    const terms = [...fields, ...fields.flatMap(s => s.split(/[^\p{L}\p{N}+]+/u))].map(compact).filter(Boolean);
    const featureCopy = guide?.features.flatMap(row => row.slice(2)) || [];
    const caption = guide?.caption || intro;
    const date = card.dataset.created;
    const active = !!body.querySelector('.repository-status');
    const source = [...caption,...description,...intro,...featureCopy,date,active ? '正在开发 in development' : '已完成 completed'];
    const info = source.map(compact);
    // Match short abbreviations on their own, so "AI" doesn't also find "rail".
    const shortWords = new Set([...terms, ...source.flatMap(s => s.toLowerCase().match(/[a-z]+/g) || [])]);
    for (const term of terms) shortWords.add(term.slice(0,3));
    return {id, titles, intro, short: names[id] || titles, date, active, type, links, website,
      group, caption, guide,
      matchCost(word) {
        if (/^[a-z]{1,3}$/.test(word)) return shortWords.has(word) ? 0 : Infinity;
        if (terms.some(term => term.includes(word)) || info.some(term => term.includes(word))) return 0;
        if (word.length < 4) return Infinity;
        // Prefer a missing character ("codx" → "codex") over a substitution ("code").
        const near = terms.filter(term => similar(word,term));
        if (!near.length) return Infinity;
        return near.some(term => term.length > word.length) ? 1 : 2;
      }
    };
  }

  function mini(type, label) {
    const text = (v,x=120,y=48,size=14) => `<text x="${x}" y="${y}" font-size="${size}">${esc(v)}</text>`;
    const box = (x,y,w,h,rx=6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
    const circle = (x,y,r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
    const line = d => `<path d="${d}"/>`;
    const tile = (value,x) => box(x-26,26,52,38) + text(value,x,50);
    const dots = points => points.map(([x,y]) => circle(x,y,4)).join('');
    const drawing = {
      file: () => line('M94 12h37l16 16v50H94zM131 12v17h16M102 36h17M102 64h36')+text(label,120,54,12),
      pair: () => tile(label.split('|')[0],73)+line('M105 45h30m-5-5 5 5-5 5')+tile(label.split('|')[1],167),
      devices: () => box(84,16,99,57)+box(56,21,42,57)+line('M65 31h24M65 40h16M72 70h10M111 26h58M111 33h40M111 65h54')+text(label,140,55),
      inspect: () => box(55,14,97,62)+line('M66 26h58M66 36h34M66 48h37M66 59h42')+circle(149,39,24)+line('m166 56 18 18')+text(label,149,44,12),
      code: () => box(53,13,134,64)+line('M54 32h133M62 23h1m6 0h1m6 0h1M73 45l-9 9 9 9m15-18 9 9-9 9M84 43l-6 22')+text(label,141,59),
      gauge: () => line('M74 65a46 46 0 0 1 92 0')+'<path class="arc" d="M74 65a46 46 0 0 1 83-27"/>'+text(label,120,59,16),
      edit: () => box(68,18,104,54)+line('M110 33h47M110 44h32M110 55h22M145 62l2-10 31-31 8 8-31 31zM174 25l8 8')+text(label,90,50),
      rings: () => circle(120,45,34)+circle(120,45,24)+'<path class="arc" d="M120 11a34 34 0 1 1-31 47M120 21a24 24 0 0 1 22 33"/>'+text(label,120,50),
      clock: () => circle(78,45,26)+line('M78 26v19l14 7M69 12h18M78 12v6')+text(label,157,51,16),
      checks: () => label.split('|').map((v,i)=>tile(v,58+i*62)).join(''),
      network: () => line('M47 60l37-37 36 26 47-29 24 42M84 23h83M120 49l-36 23h83L120 49')+dots([[47,60],[84,23],[167,20],[191,62],[84,72],[167,72]])+tile(label,120),
      calendar: () => box(78,18,84,58)+line('M78 36h84M97 11v15M143 11v15')+text(label,120,61,16),
      stack: () => box(60,23,108,50)+box(66,18,108,50)+box(72,13,108,50)+line('M84 25h26M84 53h58')+text(label,126,45),
      chat: () => line('M53 17h87v40H78l-13 12V57H53zM66 30h43M66 41h54')+line('M119 34h68v32h-11v11l-13-11h-44z')+text(label,153,55,13),
      source: () => box(126,13,54,64)+line('M136 26h31M136 36h19M136 55h31M136 65h21M94 45h52m-7-7 7 7-7 7')+tile(label,67),
      route: () => line('M35 55h54l21 18h36l25-32h34')+dots([[35,55],[89,55],[146,73],[171,41],[205,41]])+text(label,112,32),
      branch: () => line('M42 45h33l24-24h44l22 24h33M75 45l24 24h44l22-24')+dots([[42,45],[75,45],[165,45],[198,45]])+text(label,120,50,12),
      chart: () => box(120,47,14,24,3)+box(145,32,14,39,3)+box(170,15,14,56,3)+line('M53 72h140')+text(label,79,54,16),
      crop: () => line('M75 35V14h22M143 14h22v21M165 55v21h-22M97 76H75V55M85 24h43M85 66h59')+text(label,120,50,17)+'<path class="scan" d="M65 31H175"/>',
      frames: () => box(57,15,39,50)+box(103,12,39,53)+box(149,15,39,50)+line('M54 74h137M118 70v8')+tile(label,122),
      photo: () => box(84,10,72,70)+circle(120,32,12)+line('M99 61a21 16 0 0 1 42 0Z')+text(label,120,74,10),
      audio: () => Array.from({length:23},(_,i)=>{const h=4+Math.abs(Math.sin(i*.71)*Math.cos(i*.47))*22;return line(`M${42+i*7} ${38-h}v${2*h}`)}).join('')+text(label,120,77,11),
      tiles: () => box(69,35,43,39)+box(128,35,43,39)+box(98,14,44,41)+text(label,120,40),
      radar: () => circle(120,45,35)+circle(120,45,22)+line('M120 45l25-25M83 45h74M120 8v74')+dots([[106,34],[141,56],[119,61]])
    };
    return `<svg class="guide-graphic" viewBox="24 0 192 90" aria-hidden="true">${drawing[type]()}</svg>`;
  }

  window.mountProjectCatalog = (section, overview, cards, assetPath) => {
    const projects = cards.map(indexCard);
    // Leave new projects visible while their metadata is being prepared.
    if (projects.some(p => p.type === 'software' && !groups[p.group])) {
      groups.software = {name:['其他软件','Other apps'], hint:['','']};
      paths.software = paths.all;
    }
    const heading = section.querySelector(':scope > .section-heading');
    const navigation = document.createElement('nav');
    navigation.className = 'catalog-nav wrap';
    navigation.hidden = true;
    section.prepend(navigation);
    const panel = document.createElement('div');
    panel.className = 'catalog-page';
    panel.hidden = true;
    section.append(panel);
    const positions = new Map();
    const filters = {};
    const homeTitle = () => t('林函锋 · 个人主页','Hanfeng Lin · Personal homepage');
    const scroller = () => section.closest('.story-page-scroll');
    const localized = pair => t(...pair);
    const typeName = type => localized(sections[type]);
    const dateTag = p => `<time datetime="${p.date}">${p.date.replaceAll('-', '.')}</time>`;
    const status = p => p.active ? `<span class="catalog-active">${t('正在开发','In development')}</span>` : '';
    const projectUrl = p => `#projects/${p.type}/${p.id}`;
    const picture = p => `<img data-asset="${p.id}" src="${assetPath(p.id)}" alt="" width="600" height="360">`;
    let route = '';
    let focusedCard = '';
    let updateExhibit;
    let scrollFrame=0;
    document.addEventListener('DOMContentLoaded',()=>{
      scroller()?.addEventListener('scroll',followExhibit,{passive:true});
    },{once:true});
    function followExhibit(){
      if(!updateExhibit||scrollFrame)return;
      scrollFrame=requestAnimationFrame(()=>{
        scrollFrame=0;
        updateExhibit?.();
      });
    }

    function inReader(tile, reader) {
      const view = reader.getBoundingClientRect();
      const row = tile.getBoundingClientRect();
      return row.top < view.bottom - 32 && row.bottom > view.top + 32;
    }

    function filterUrl(type) {
      const {group, query, ascending} = filters[type] || {};
      const params = new URLSearchParams();
      if (group) params.set('group',group);
      if (query) params.set('q',query);
      if (ascending) params.set('sort','asc');
      const suffix = params.toString();
      return '#projects/' + type + (suffix ? '?' + suffix : '');
    }
    function setParentLink(type, detail) {
      // The parent is determined by the catalog hierarchy, even on a shared detail URL.
      const href = detail ? filterUrl(type) : '#projects';
      const label = detail
        ? t(type === 'extensions' ? '返回 VS Code 插件' : '返回软件项目', 'Back to ' + typeName(type))
        : t('返回项目总览','Back to all projects');
      navigation.setAttribute('aria-label',t('项目导航','Project navigation'));
      navigation.innerHTML = `<a class="catalog-back" href="${esc(href)}">${icon('back')}${label}</a>`;
    }
    function cardLink(p) {
      return `<a class="catalog-tile" data-project="${p.id}" href="${projectUrl(p)}">
        <div class="tile-art">${picture(p)}</div>
        <div class="tile-copy">
          <div class="tile-meta">${dateTag(p)}${status(p)}</div>
          <h4>${esc(localized(p.short))}</h4>
          <p>${esc(localized(p.caption))}</p>
          <span class="tile-open">${icon('arrow')}</span>
        </div>
      </a>`;
    }
    function groupSection(key, items, showHeading) {
      const label = showHeading ? `<h3 class="catalog-group-title">${icon(key)}${localized(groups[key].name)}<span>${items.length}</span></h3>` : '';
      return `<section class="catalog-group${showHeading && items.length===1 ? ' single-project' : ''}">${label}<div class="tile-grid" data-count="${items.length}">${items.map(cardLink).join('')}</div></section>`;
    }
    // The index and the illustrated article use the same place on the
    // workbench. Use the actual result order, including filtered searches.
    function mountExhibit(results,screen){
      const title=screen.querySelector('strong');
      const glass=screen.querySelector('.glass-plate');
      const number=screen.querySelector('small');
      let slides=[],current;
      let reveal;
      function select(tile){
        if(tile===current)return;
        current?.classList.remove('on-display');
        current=tile;
        screen.hidden=!tile;
        if(!tile){
          screen.removeAttribute('href');
          delete screen.dataset.preview;
          section.dispatchEvent(new Event('catalog:project'));
          return;
        }
        const index=slides.indexOf(tile);
        tile.classList.add('on-display');
        screen.href=tile.getAttribute('href');
        screen.dataset.preview=tile.dataset.project;
        screen.dataset.position=slides.length>1?index/(slides.length-1):.5;
        title.textContent=tile.querySelector('h4').textContent;
        number.textContent=String(index+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
        const picture=tile.querySelector('img').cloneNode(true);
        const animate=glass.firstChild&&screen.offsetWidth&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
        reveal?.cancel();
        glass.replaceChildren(picture);
        if(animate&&picture.animate)reveal=picture.animate([
          {opacity:.16,transform:'scale(.97)'},{opacity:1,transform:'none'}
        ],{duration:320,easing:'cubic-bezier(.18,.68,.32,1)'});
        section.dispatchEvent(new Event('catalog:project'));
      }
      const choose=event=>{
        const tile=event.target.closest('.catalog-tile');
        if(tile&&event.pointerType!=='touch'&&tile!==current)select(tile);
      };
      results.addEventListener('pointermove',choose);
      results.addEventListener('focusin',choose);
      updateExhibit=()=>{
        if(!current||!screen.offsetWidth)return;
        const reader=scroller();
        if(inReader(current,reader))return;
        const area=reader.getBoundingClientRect();
        const centre=(area.top+area.bottom)/2;
        let closest,least=Infinity;
        for(const slide of slides){
          const r=slide.getBoundingClientRect();
          const distance=Math.abs((r.top+r.bottom)/2-centre);
          if(distance<least){closest=slide;least=distance;}
        }
        if(closest)select(closest);
      };
      return ()=>{
        slides=[...results.querySelectorAll('.catalog-tile')];
        select(slides[0]);
      };
    }
    function renderCatalog(type, params) {
      const software = type === 'software';
      const requested = params.get('group');
      const group = Object.hasOwn(previousGroups, requested) ? previousGroups[requested] : requested;
      const state = filters[type] = {
        group: software && Object.hasOwn(groups, group) ? group : '',
        ascending: params.get('sort') === 'asc',
        query: (params.get('q') || '').slice(0,80)
      };
      const entries = projects.filter(p => p.type === type);
      const total = Object.keys(groups).length;
      const labels = {all:{name:['全部项目','All apps'], hint:[`按用途分为 ${total} 类`,`${total} categories`]}, ...groups};
      const tabs = software ? `<div class="catalog-filters" role="group" aria-label="${t('按用途筛选软件','Filter software by purpose')}">
        ${Object.entries(labels).map(([key, group]) => `<button type="button" data-group="${key==='all' ? '' : key}">
          ${icon(key)}<span class="filter-label">${localized(group.name)}</span>
          <small>${localized(group.hint)}</small><span class="filter-count"></span>
        </button>`).join('')}
        </div>` : '';
      const placeholder = t('搜索名称、功能或关键词','Search projects');
      panel.innerHTML = `
        <div class="catalog-exhibit"><div class="catalog-index">
        <div class="catalog-heading">
          <div><p class="eyebrow">${software ? '02 / SOFTWARE' : '01 / EXTENSIONS'}</p>
          <h2 id="catalog-title" tabindex="-1">${typeName(type)}</h2></div>
          <div class="catalog-search" role="search">${icon('search')}
            <input type="search" maxlength="80" autocomplete="off" spellcheck="false" aria-label="${placeholder}" placeholder="${placeholder}" aria-controls="catalog-results">
            <button type="button" aria-label="${t('清除搜索','Clear search')}">${icon('close')}</button>
          </div>
        </div>
        ${tabs}
        <div class="catalog-tools">
          <span role="status" aria-live="polite"></span>
          <button type="button" class="catalog-sort"></button>
        </div>
        <div id="catalog-results"></div></div>
        <a class="catalog-projector" hidden tabindex="-1">
          <span class="glass-plate"></span>
          <span class="plate-caption"><small></small><strong></strong>${icon('arrow')}</span>
        </a></div>`;
      const search = panel.querySelector('input');
      const clear = panel.querySelector('.catalog-search button');
      const sort = panel.querySelector('.catalog-sort');
      const results = panel.querySelector('#catalog-results');
      const display=mountExhibit(results,panel.querySelector('.catalog-projector'));
      const buttons = panel.querySelectorAll('button[data-group]');
      search.value = state.query;
      function draw(updateUrl = true) {
        results.classList.toggle('filtered', updateUrl);
        const words = state.query.trim().split(/\s+/).map(compact).filter(Boolean);
        // Fall back to spelling corrections only when the query has no literal matches.
        const costs = entries.map(p => words.reduce((sum, word) => sum + p.matchCost(word), 0));
        const best = Math.min(...costs);
        const matched = Number.isFinite(best) ? entries.filter((_,i) => costs[i] === best) : [];
        const subset = key => key ? matched.filter(p => p.group === key) : matched;
        const visible = subset(state.group);
        const n = visible.length;
        clear.hidden = !state.query;
        for (const button of buttons) {
          button.setAttribute('aria-pressed', String(button.dataset.group === state.group));
          button.querySelector('.filter-count').textContent = subset(button.dataset.group).length;
        }
        const description = words.length ? t('匹配到','Found') : t('共','Showing');
        panel.querySelector('[role=status]').textContent = t(`${description} ${n} 个项目`, `${description} ${n} project${n===1?'':'s'}`);
        sort.innerHTML = icon('sort')+(state.ascending ? t('最早创建','Oldest first') : t('最近创建','Newest first'));
        sort.classList.toggle('ascending', state.ascending);
        sort.disabled = n < 2;
        const ordered = list => [...list].sort((a,b) => a.date.localeCompare(b.date) * (state.ascending ? 1 : -1));
        if (n === 0) {
          const elsewhere = matched.length && state.group;
          results.innerHTML = `<div class="catalog-empty">${icon('search')}
            <h3>${t('没有匹配的项目','No matching projects')}</h3>
            <button>${elsewhere ? t('查看其他类别中的匹配项','View matches in other categories') : t('重置筛选','Reset filters')}</button></div>`;
          results.querySelector('button').onclick = () => {
            state.group = '';
            if (!elsewhere) search.value = state.query = '';
            draw();
            search.focus({preventScroll:true});
          };
        } else if (software && !state.group) {
          results.innerHTML = Object.keys(groups).filter(k => subset(k).length)
            .map(k => groupSection(k, ordered(subset(k)), true)).join('');
        } else results.innerHTML = groupSection(state.group, ordered(visible), false);
        display();
        if (updateUrl) {
          const hash = filterUrl(type);
          route = hash.slice(1);
          history.replaceState(history.state, '', hash);
        }
      }
      const changeQuery = () => {
        if (state.query === search.value) return;
        state.query = search.value;
        draw();
      };
      search.oninput = e => { if (!e.isComposing) changeQuery(); };
      search.oncompositionend = changeQuery;
      search.onkeydown = e => {
        if (e.isComposing) return;
        if (e.key === 'Enter') results.querySelector('a')?.click();
        if (e.key === 'Escape') { e.preventDefault(); clear.click(); }
      };
      clear.onclick = () => {search.value=''; changeQuery(); search.focus({preventScroll:true});};
      sort.onclick = () => {state.ascending=!state.ascending; draw();};
      buttons.forEach(button => button.onclick = () => {state.group=button.dataset.group;draw();});
      draw(false);
    }
    function renderDetail(p) {
      // Let bilingual names wrap as a title and subtitle, without a dangling separator.
      const bilingual = !en() && p.short[0] !== p.titles[0] && p.titles[0].includes(p.titles[1]);
      const name = bilingual
        ? esc(p.short[0]) + ' <small>' + esc(p.titles[1]) + '</small>'
        : esc(localized(p.titles));
      const category = p.type === 'software' ? `<span class="story-category">${localized(groups[p.group].name)}</span>` : '';
      const links = p.links.map(url => {
        const platform = p.links.length > 1 ? ' · ' + url.split('_').pop() : '';
        return `<a class="project-repo" target="_blank" rel="noopener noreferrer" href="${esc(url)}"><svg class="icon" aria-hidden="true"><use href="#ic-github"/></svg>GitHub${platform}${icon('external')}</a>`;
      }).join('');
      const points = p.guide?.features.map(([kind, sample, zh, english, bodyZh, bodyEn], i) => {
        const standout = p.guide.highlight === i;
        return `<section class="guide-point${standout?' guide-highlight':''}">
          <div class="guide-art">${mini(kind,sample)}</div>
          <h4>${t(zh,english)}</h4>
          <p>${t(bodyZh,bodyEn)}</p>
        </section>`;
      }).join('');
      panel.innerHTML = `
        <article class="project-story">
          <div class="story-intro">
            <div class="story-copy">
              <div class="tile-meta">${dateTag(p)}${category}${status(p)}</div>
              <h2 id="catalog-title" tabindex="-1">${name}</h2>
              <p>${esc(localized(p.intro))}</p>
              <div class="story-actions">${links}</div>
            </div>
            <div class="story-art glass-plate">${picture(p)}</div>
          </div>
          ${points ? `<h3 class="guide-heading">${t('功能与设计亮点','Features & design')}</h3><div class="guide-grid">${points}</div>` : ''}
        </article>`;
      if (p.website) panel.querySelector('.story-actions').prepend(p.website);
    }
    function show(target, relabel = false) {
      const [path, query] = target.split('?');
      const [, type, id] = path.split('/');
      const active = path.startsWith('projects/') && Object.hasOwn(sections, type);
      const detail = active && projects.find(p => p.type === type && p.id === id);
      section.dataset.depth = detail ? '2' : active ? '1' : '0';
      const scroll = scroller();
      const last = route;
      if (!relabel && target === last) return;
      updateExhibit=null;
      if (scroll && !relabel && last.startsWith('projects/') && !last.split('?')[0].split('/')[2]) {
        positions.set(last, {top:scroll.scrollTop,focus:focusedCard});
      }
      route = target;
      if (!active && panel.hidden) return;
      navigation.hidden = panel.hidden = !active;
      heading.hidden = overview.hidden = active;
      section.setAttribute('aria-labelledby', active ? 'catalog-title' : 'projects-title');
      if (!active) {
        panel.replaceChildren();
        document.title = homeTitle();
        return;
      }
      if (detail) {
        if (!last.startsWith('projects/' + type)) delete filters[type];
        renderDetail(detail);
      } else renderCatalog(type, new URLSearchParams(query));
      setParentLink(type, detail);
      const title = panel.querySelector('h2');
      document.title = title.textContent + ' · Hanfeng Lin';
      if (scroll && !relabel) {
        const saved = !detail && positions.get(target);
        const previous = saved && [...panel.querySelectorAll('[data-project]')].find(e=>e.dataset.project === saved.focus);
        (previous || title).focus({preventScroll:true});
        scroll.scrollTop = saved?.top || 0;
        // A different zoom level can change the number of columns while
        // a detail is open. Restore the selected tile if its old offset
        // would put it outside the reader.
        if (previous && !inReader(previous, scroll)) {
          const anchor = previous.clientHeight > scroll.clientHeight ? previous.querySelector('h4') : previous;
          anchor.scrollIntoView({block:'center', inline:'nearest', behavior:'instant'});
        }
      }
    }
    panel.addEventListener('click', event => {
      const tile = event.target.closest('[data-project],[data-preview]');
      if (tile) focusedCard = tile.dataset.project||tile.dataset.preview;
    });
    document.addEventListener('deck:route', event => show(event.detail));
    new MutationObserver(() => {
      if (!panel.hidden) show(route,true);
    }).observe(root,{attributes:true,attributeFilter:['lang']});
    show(location.hash.slice(1));
  };
})();
