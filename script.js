(() => {
  const root = document.documentElement;
  const langButton = document.getElementById('lang-toggle');
  const themeButton = document.getElementById('theme-toggle');
  const typed = document.getElementById('typed-text');
  const copy = [
    'Student @ SJTU Zhiyuan College',
    'Building plugins and useful software',
    'Explore → Build → Share'
  ];
  let typingTimer;
  let lineIndex = 0;
  let charIndex = 0;
  let deleting = false;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function currentLang() { return root.lang === 'en' ? 'en' : 'zh'; }
  function currentTheme() { return root.dataset.theme === 'light' ? 'light' : 'dark'; }
  function assetPath(key) {
    const english = currentLang() === 'en' ? '-en' : '';
    if (key === 'timeline') return `assets/timeline-medals-subtle${english}-${currentTheme()}.svg?v=milestones-1`;
    if (key === 'skills') return `assets/skills-${currentTheme()}.svg?v=sky-1`;
    const version = ['canvas-yearly-report', 'apk-preview', 'midnight-trace'].includes(key) ? 'milestones-1' : 'sky-1';
    return `assets/projects/${key}-visual-${currentTheme()}.svg?v=${version}`;
  }
  function updateAssets() {
    document.querySelectorAll('[data-asset]').forEach(el => {
      const path = assetPath(el.dataset.asset);
      const attribute = el.tagName === 'OBJECT' ? 'data' : 'src';
      if (el.getAttribute(attribute) !== path) el.setAttribute(attribute, path);
    });
    // Prepare images in hidden sections as well, so a page or card switch is ready to paint.
    document.querySelectorAll('img').forEach(image => {
      if (typeof image.decode === 'function') image.decode().catch(() => {});
    });
  }
  function updateMeta() {
    const en = currentLang() === 'en';
    document.title = en ? 'Hanfeng Lin · Personal homepage' : '林函锋 · 个人主页';
    document.querySelector('meta[name="description"]').content = en
      ? 'Hanfeng Lin · Computer Science student at SJTU Zhiyuan College. Software projects, teaching tools, education, and interests.'
      : '林函锋 Hanfeng Lin · 上海交通大学致远学院 JOHN 班学生。分享软件开发、铁路出行规划、教学工具与学习经历。';
    langButton.querySelector('span').textContent = en ? '中' : 'EN';
    langButton.setAttribute('aria-label', en ? '切换到简体中文' : 'Switch to English');
    themeButton.querySelector('use').setAttribute('href', currentTheme() === 'dark' ? '#ic-sun' : '#ic-moon');
    themeButton.setAttribute('aria-label', currentTheme() === 'dark' ? (en ? 'Switch to light theme' : '切换到浅色主题') : (en ? 'Switch to dark theme' : '切换到深色主题'));
    document.querySelectorAll('.project-carousel').forEach(carousel => {
      const category = en ? carousel.dataset.labelEn : carousel.dataset.labelZh;
      carousel.setAttribute('aria-label', category);
      carousel.querySelector('.project-viewport').setAttribute('aria-label', en ? `${category.replace(' carousel', '')} list` : `${category.replace('轮播', '')}列表`);

    });
    document.querySelector('meta[name="theme-color"]').content = currentTheme() === 'dark' ? '#06132c' : '#edf5ff';
    updateAssets();
    const alts = en ? {
      timeline: 'Education, awards, and development projects since 2013. School names and project cards are links.',
      rail: 'Trajectory: illustrated Web and Android railway route planner',
      'cp-tester': 'CP Tester: code editor and three passing test results',
      codex: 'Codex Quota Rings: five-hour and seven-day quota rings and status cards',
      markdown: 'Markdown Preview and Compiler: source editor, preview, and PDF export',
      'shit-code': 'Shit Code Detector: 0–9 code style score and traceable issues',
      '3820': '3820 strategic analysis: indicators and sourced answers',
      redoc: 'ReDoc: course materials and a notes workspace with source links',
      shizi: 'Shizi: image text recognition and document export',
      'canvas-helper': 'Canvas Helper: course timetable and task list',
      'sunson-oj': 'Sunson Online Judge: problem bank, submissions, and test-case judging',
      'canvas-yearly-report': 'Canvas Yearly Report: a campus route and a yearly keepsake card',
      'midnight-trace': 'Midnight Trace: two teams following intersecting metro lines above the city at night',
      yanglegeyang: 'Zhu Le Ge Zhu: an illustration of three matching tiles',
      'yunxi-gaming': 'YunXi Gaming: racing car, track and team scores',
      'desktop-pet': 'YingPet Studio with an imported portrait, action frames, and a waving desktop pet',
      evidenceflow: 'EvidenceFlow: meeting recordings, transcripts, and AI minutes',
      zhiye: 'Zhiye: course materials, search and source-linked answers',
      'apk-preview': 'APK Preview: local APK preview in VS Code with phone and tablet layouts',
      salary: 'Teacher attendance and salary tool: validated records and payroll export',
      'hello-codex': 'Hello! Codex: five-hour quota, daily active hours, and manual send controls',
      qqspeed: 'QQ Speed Garage: track library, race results and event management',
      'snap-solve': 'Snap Solve: screenshot selection transcribed into Markdown and an answer',
      guides: 'Beginner computing guides for Markdown, Git, WSL, and more',
      documents: 'Documents: illustrated archive of presentations, posters, and research notes',
      skills: 'Icons for the programming languages and development tools listed below'
    } : {
      timeline: '2013 年至今的学习经历、竞赛获奖与开发实践。校名和项目卡片均可点击。',
      rail: '轨迹：Web 与 Android 铁路出行规划路线示意',
      'cp-tester': 'CP Tester：代码编辑器与三个通过的测试结果',
      codex: 'Codex Quota Rings：5 小时与 7 天额度圆环和状态卡片',
      markdown: 'Markdown Preview & Compiler：源码编辑、预览与 PDF 导出界面',
      'shit-code': 'Shit Code Detector：0–9 分的代码风格评分与问题列表',
      '3820': '“3820”知识助手：战略指标图表与有来源的问答',
      redoc: 'ReDoc：课程资料与带来源的笔记工作台',
      shizi: '拾字：图片文字识别与文档导出',
      'canvas-helper': 'Canvas Helper：课程待办、周课表与教务成绩',
      'sunson-oj': '星火 OJ：题库、代码提交与测试点评测',
      'canvas-yearly-report': 'Canvas 年度学习报告：校园回顾路线与年度纪念卡',
      'midnight-trace': '零时暗线：两支队伍沿城市夜景上方的地铁线路追逐',
      yanglegeyang: '猪了个猪：三张同形砖块的示意图',
      'yunxi-gaming': '云曦车队的赛车、赛道与比分',
      'desktop-pet': '宠映工坊从人物照片生成动作帧，桌宠在桌面挥手',
      evidenceflow: 'EvidenceFlow：会议录音、转写和 AI 纪要',
      zhiye: '知页：课程资料、检索与带来源的问答',
      'apk-preview': 'APK Preview：在 VS Code 中预览 APK 的手机和平板布局',
      salary: '教师出勤与工资统计程序：考勤校验表与工资导出卡片',
      'hello-codex': 'Hello! Codex：五小时额度、每日启用时段与手动发送界面',
      qqspeed: '极速仓库：QQ 飞车地图图鉴、赛事计分与战绩管理',
      'snap-solve': 'Snap Solve：截图选区转写与 Markdown 答案',
      guides: '计算机入门讲义：Markdown、Git 和 WSL',
      documents: 'Documents：演示文档、海报和研究资料的档案界面',
      skills: '下方所列编程语言和开发工具的图标'
    };
    document.querySelectorAll('[data-asset]').forEach(el => {
      const label = alts[el.dataset.asset];
      if (!label) return;
      if (el.tagName === 'OBJECT') el.setAttribute('aria-label', label);
      else el.alt = label;
    });
  }
  function typeNext() {
    const lines = copy;
    const line = lines[lineIndex];
    if (reducedMotion) { typed.textContent = lines[0]; return; }
    if (!deleting) {
      charIndex++;
      typed.textContent = line.slice(0, charIndex);
      if (charIndex >= line.length) { deleting = true; typingTimer = setTimeout(typeNext, 1750); return; }
      typingTimer = setTimeout(typeNext, 65);
    } else {
      charIndex--;
      typed.textContent = line.slice(0, charIndex);
      if (charIndex <= 0) { deleting = false; lineIndex = (lineIndex + 1) % lines.length; typingTimer = setTimeout(typeNext, 320); return; }
      typingTimer = setTimeout(typeNext, 32);
    }
  }
  function restartTyping() {
    clearTimeout(typingTimer);
    lineIndex = 0; charIndex = copy[0].length; deleting = true; typed.textContent = copy[0];
    if (!reducedMotion) typingTimer = setTimeout(typeNext, 3200);
  }
  function setupAmbientBackground() {
    const canvas = document.getElementById('ambient-background');
    const context = canvas.getContext('2d');
    if (!context) return () => {};
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let dots = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastFrame = 0;
    let meteor = null;
    let nextMeteorAt = 0;
    const pointer = { active: false, x: 0, y: 0 };
    const influenceRadius = 260;

    function movePointer(x, y) {
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
    }
    function listenPointer(target, offset = () => ({ left: 0, top: 0 })) {
      target.addEventListener('pointermove', event => {
        if (event.pointerType === 'touch') return;
        const rect = offset();
        movePointer(event.clientX + rect.left, event.clientY + rect.top);
      }, { passive: true });
    }
    function releasePointer() {
      pointer.active = false;
    }
    listenPointer(document);
    document.addEventListener('pointerout', event => {
      if (!event.relatedTarget && (event.clientX <= 0 || event.clientY <= 0 || event.clientX >= width || event.clientY >= height)) releasePointer();
    });
    addEventListener('blur', releasePointer);
    document.querySelectorAll('object[data-asset]').forEach(object => {
      const bind = () => {
        try {
          if (object.contentDocument) listenPointer(object.contentDocument, () => object.getBoundingClientRect());
        } catch (error) { /* Cross-origin objects cannot forward pointer events. */ }
      };
      object.addEventListener('load', bind);
      bind();
    });

    function updateMeteor(now, elapsed) {
      if (!meteor) {
        if (!nextMeteorAt) nextMeteorAt = now + 900 + Math.random() * 1700;
        if (now < nextMeteorAt) return;
        const padding = 12;
        const fromLeft = Math.random() < .68;
        const x = fromLeft ? -padding : width + padding;
        const y = height * (.12 + Math.random() * .31);
        const dx = width + 2 * padding;
        const dy = height * (.56 + Math.random() * .29) - y;
        const distance = Math.hypot(dx, dy);
        const scale = Math.min(1.25, Math.max(.65, Math.min(width, height) / 700));
        meteor = {
          x, y, dx: (fromLeft ? dx : -dx) / distance, dy: dy / distance,
          speed: (.18 + Math.random() * .09) * scale,
          length: (72 + Math.random() * 78) * scale,
          radius: (1.1 + Math.random() * .65) * scale,
          opacity: .72 + Math.random() * .23
        };
      }
      const { dx, dy, speed, length, radius } = meteor;
      meteor.x += dx * speed * elapsed;
      meteor.y += dy * speed * elapsed;
      const tailX = meteor.x - dx * length;
      // Keep drawing after the head exits until the trail and its glow have cleared the edge.
      if (dx > 0 ? tailX > width + radius * 2 : tailX < -radius * 2) {
        meteor = null;
        nextMeteorAt = now + 1400 + Math.random() * 4200;
      }
    }

    function drawMeteor(light) {
      if (!meteor) return;
      const { x: headX, y: headY, dx, dy, length, radius, opacity } = meteor;
      const tailX = headX - dx * length;
      const tailY = headY - dy * length;
      const core = light ? '48,84,157' : '255,247,213';
      const tint = light ? '66,126,212' : '146,201,255';
      const trail = context.createLinearGradient(tailX, tailY, headX, headY);
      trail.addColorStop(0, `rgba(${tint},0)`);
      trail.addColorStop(.72, `rgba(${tint},.55)`);
      trail.addColorStop(1, `rgba(${core},.94)`);
      context.save();
      context.globalAlpha = opacity * .23;
      context.strokeStyle = trail;
      context.lineCap = 'round';
      context.lineWidth = radius * 4;
      context.beginPath();
      context.moveTo(tailX, tailY);
      context.lineTo(headX, headY);
      context.stroke();
      context.globalAlpha = opacity;
      context.lineWidth = radius;
      context.stroke();
      context.fillStyle = `rgb(${core})`;
      context.beginPath();
      context.arc(headX, headY, radius * .85, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }

    function draw() {
      context.clearRect(0, 0, width, height);
      const light = currentTheme() === 'light';
      const colors = light ? ['#295bbf', '#6557ac', '#a36422'] : ['#acd9ff', '#efedff', '#ffd89c'];
      context.save();
      // Connect only local neighbours. As the pointer passes, the constellation dissolves.
      if (pointer.active && !motion.matches) {
        context.strokeStyle = colors[0];
        context.lineWidth = .8;
        const nearby = dots.filter(dot => Math.hypot(dot.x - pointer.x, dot.y - pointer.y) < 160);
        for (let i = 0; i < nearby.length; i++) {
          const star = nearby[i];
          let closest;
          let radius = 96;
          for (let j = i + 1; j < nearby.length; j++) {
            const next = nearby[j];
            const distance = Math.hypot(star.x - next.x, star.y - next.y);
            if (distance < radius) { closest = next; radius = distance; }
          }
          if (!closest) continue;
          const distance = Math.hypot(star.x - pointer.x, star.y - pointer.y);
          context.globalAlpha = .45 * (1 - radius / 96) * (1 - distance / 160);
          context.beginPath();
          context.moveTo(star.x, star.y);
          context.lineTo(closest.x, closest.y);
          context.stroke();
        }
      }
      for (const dot of dots) {
        const { x, y, r, kind } = dot;
        const pulse = .69 + .31 * Math.sin(dot.phase);
        context.globalAlpha = (light ? .55 : .94) * pulse;
        context.fillStyle = colors[kind];
        context.beginPath();
        context.arc(x, y, r, 0, Math.PI * 2);
        context.fill();
        if (r < 1.45) continue;
        const ray = r * (2 + pulse * 2);
        context.beginPath();
        context.moveTo(x - ray, y);
        context.quadraticCurveTo(x, y, x, y - ray * 1.3);
        context.quadraticCurveTo(x, y, x + ray, y);
        context.quadraticCurveTo(x, y, x, y + ray * 1.3);
        context.quadraticCurveTo(x, y, x - ray, y);
        context.fill();
        context.globalAlpha *= .12;
        context.beginPath();
        context.arc(x, y, ray, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
      drawMeteor(light);
    }
    function resize() {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const oldWidth = width;
      const oldHeight = height;
      width = innerWidth;
      height = innerHeight;
      if (dots.length && oldWidth && oldHeight) {
        const scaleX = width / oldWidth;
        const scaleY = height / oldHeight;
        dots.forEach(dot => {
          dot.x *= scaleX; dot.homeX *= scaleX;
          dot.y *= scaleY; dot.homeY *= scaleY;
        });
        if (meteor) {
          meteor.x *= scaleX;
          meteor.y *= scaleY;
          const dx = meteor.dx * scaleX;
          const dy = meteor.dy * scaleY;
          const distance = Math.hypot(dx, dy);
          meteor.dx = dx / distance;
          meteor.dy = dy / distance;
        }
      }
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
      if (dots.length) { draw(); return; }
      const count = Math.min(175, Math.max(36, Math.round(width * height / 9000)));
      const columns = Math.ceil(Math.sqrt(count * width / height));
      const rows = Math.ceil(count / columns);
      dots = Array.from({ length: count }, (_, i) => {
        const homeX = ((i % columns) + .2 + Math.random() * .6) * width / columns;
        const homeY = (Math.floor(i / columns) + .2 + Math.random() * .6) * height / rows;
        const driftAngle = Math.random() * Math.PI * 2;
        const driftSpeed = .45 + Math.random() * .2;
        return {
          x: homeX, y: homeY, homeX, homeY,
          r: i % 13 === 0 ? 1.5 : .45 + Math.random() * .83,
          vx: Math.cos(driftAngle) * driftSpeed,
          vy: Math.sin(driftAngle) * driftSpeed,
          driftAngle, driftSpeed,
          driftTurn: (Math.random() < .5 ? -1 : 1) * (.001 + Math.random() * .0015),
          phase: Math.random() * Math.PI * 2,
          kind: i % 5 === 0 ? 2 : i % 2,
          orbit: 24 + Math.random() * 53,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() < .5 ? -1 : 1) * (.0015 + Math.random() * .002)
        };
      });
      draw();
    }
    function animate(now = performance.now()) {
      if (motion.matches || document.hidden) { frame = 0; lastFrame = 0; return; }
      const step = lastFrame ? Math.min((now - lastFrame) / 16.67, 2) : 1;
      lastFrame = now;
      for (const dot of dots) {
        dot.angle += dot.spin * step;
        const distance = pointer.active ? Math.hypot(dot.x - pointer.x, dot.y - pointer.y) : Infinity;
        const influence = Math.max(0, 1 - distance / influenceRadius);
        // Blend attraction with the return to each particle's original region.
        // No impulse is applied when the cursor moves or leaves the screen.
        if (influence > 0) {
          const targetX = pointer.x + Math.cos(dot.angle) * dot.orbit;
          const targetY = pointer.y + Math.sin(dot.angle) * dot.orbit;
          dot.vx += (targetX - dot.x) * .00042 * influence * step;
          dot.vy += (targetY - dot.y) * .00042 * influence * step;
        }
        const homeWeight = 1 - influence;
        dot.driftAngle += dot.driftTurn * step;
        // A gentle current keeps every particle moving even without a pointer.
        dot.vx += ((Math.cos(dot.driftAngle) * dot.driftSpeed - dot.vx) * .05 + (dot.homeX - dot.x) * .000035) * homeWeight * step;
        dot.vy += ((Math.sin(dot.driftAngle) * dot.driftSpeed - dot.vy) * .05 + (dot.homeY - dot.y) * .000035) * homeWeight * step;
        const drag = Math.pow(.976, step);
        dot.vx *= drag;
        dot.vy *= drag;
        const maxSpeed = .65 + influence * .12;
        const speed = Math.hypot(dot.vx, dot.vy);
        if (speed > maxSpeed) {
          dot.vx *= maxSpeed / speed;
          dot.vy *= maxSpeed / speed;
        }
        dot.x += dot.vx * step;
        dot.y += dot.vy * step;
        // Turn the current back into view before stars gather along the edges.
        if ((dot.x <= 0 && dot.vx < 0) || (dot.x >= width && dot.vx > 0)) {
          dot.driftAngle = Math.PI - dot.driftAngle;
          dot.vx *= -1;
        }
        if ((dot.y <= 0 && dot.vy < 0) || (dot.y >= height && dot.vy > 0)) {
          dot.driftAngle *= -1;
          dot.vy *= -1;
        }
        dot.phase += .012 * step;
      }
      updateMeteor(now, step * 16.67);
      draw();
      frame = requestAnimationFrame(animate);
    }
    function restart() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      lastFrame = 0;
      meteor = null;
      nextMeteorAt = 0;
      resize();
      animate();
    }
    addEventListener('resize', resize);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
        lastFrame = 0;
        meteor = null;
        nextMeteorAt = 0;
      }
      else if (!document.hidden && !frame) animate();
    });
    motion.addEventListener('change', restart);
    restart();
    return draw;
  }
  function setupProjectCarousel(carousel) {
    const viewport = carousel.querySelector('.project-viewport');
    const cards = [...carousel.querySelector('.project-track').children];

    if (cards.length < 2) return;
    carousel.classList.add('carousel-ready', 'carousel-single', 'carousel-cube');
    const stage = document.createElement('div');
    stage.className = 'project-stage';
    viewport.before(stage);
    stage.append(viewport);
    const makePreview = direction => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `project-preview project-preview-${direction}`;
      button.innerHTML = '<img alt="" aria-hidden="true"><span class="project-preview-title"></span>';
      stage.append(button);
      return button;
    };
    const left = makePreview('previous');
    const right = makePreview('next');
    const navigation = document.createElement('div');
    navigation.className = 'carousel-navigation';
    const previousButton = document.createElement('button');
    previousButton.type = 'button';
    previousButton.className = 'carousel-arrow carousel-arrow-previous';
    previousButton.textContent = '←';
    const nextButton = document.createElement('button');
    nextButton.type = 'button';
    nextButton.className = 'carousel-arrow carousel-arrow-next';
    nextButton.textContent = '→';
    const dots = document.createElement('div');
    dots.className = 'carousel-dots';
    dots.setAttribute('role', 'group');
    navigation.append(previousButton, dots, nextButton);
    carousel.append(navigation);
    const dotButtons = cards.map((card, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'carousel-dot';
      button.addEventListener('click', () => select(index));
      dots.append(button);
      return button;
    });
    let current = 0;
    let autoplayTimer = 0;
    let touchStart = null;
    let lastWheel = 0;
    function setPreview(button, index, direction) {
      const card = cards[index];
      const title = card.querySelector('h4');
      const visibleTitle = title.querySelector(`[data-lang="${currentLang()}"]`);
      const name = (visibleTitle || title).textContent.trim();
      button.querySelector('img').src = card.querySelector('img').src;
      button.querySelector('.project-preview-title').textContent = name;
      button.setAttribute('aria-label', currentLang() === 'en'
        ? `${direction === 'previous' ? 'Previous project' : 'Next project'}: ${name}`
        : `${direction === 'previous' ? '上一个项目' : '下一个项目'}：${name}`);
    }
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let turn = null;
    let queuedIndex = null;
    function animateTurn(outgoing, incoming, direction) {
      // The two inner edges travel together, while the outer edges tilt away.
      // Animate the real grid cells so resizing never leaves an offset snapshot.
      const timing = { duration: 680, easing: 'cubic-bezier(.42,0,.22,1)' };
      const face = (side, away) => ({
        visibility: 'visible',
        transformOrigin: side > 0 ? 'left center' : 'right center',
        transform: away
          ? `translateX(calc(${side * 100}% + ${side * 12}px)) perspective(1100px) rotateY(${side * 32}deg) scale(.84)`
          : 'translateX(0%) perspective(1100px) rotateY(0deg) scale(1)',
        opacity: away ? .25 : 1
      });
      const previewFrames = [{ opacity: 0 }, { opacity: 0, offset: .5 }, {}];
      turn = [
        outgoing.animate([face(-direction, false), face(-direction, true)], timing),
        incoming.animate([face(direction, true), face(direction, false)], timing),
        left.animate(previewFrames, timing),
        right.animate(previewFrames, timing)
      ];
      Promise.allSettled(turn.map(animation => animation.finished)).then(() => {
        turn = null;
        if (queuedIndex === null) return;
        const target = queuedIndex;
        queuedIndex = null;
        show(target);
      });
    }
    function show(index, notify = true) {
      if (notify && turn) {
        queuedIndex = index;
        return;
      }
      const nextIndex = ((index % cards.length) + cards.length) % cards.length;
      if (notify && current === nextIndex) return;
      const direction = index < current ? -1 : 1;
      const activeCard = cards[current];
      if (nextIndex !== current && activeCard.contains(document.activeElement)) {
        viewport.focus({ preventScroll: true });
      }
      current = nextIndex;
      cards.forEach((card, i) => {
        card.hidden = i !== current;
        card.inert = i !== current;
        card.setAttribute('aria-hidden', String(i !== current));
      });
      previousButton.setAttribute('aria-label', currentLang() === 'en' ? 'Previous project' : '上一个项目');
      nextButton.setAttribute('aria-label', currentLang() === 'en' ? 'Next project' : '下一个项目');
      dots.setAttribute('aria-label', currentLang() === 'en' ? 'Choose a project' : '选择项目');
      dotButtons.forEach((button, i) => {
        const title = cards[i].querySelector('h4');
        const name = (title.querySelector(`[data-lang="${currentLang()}"]`) || title).textContent.trim();
        button.setAttribute('aria-label', currentLang() === 'en' ? `Show project ${i + 1}: ${name}` : `查看第 ${i + 1} 个项目：${name}`);
        if (i === current) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');
      });
      setPreview(left, (current + cards.length - 1) % cards.length, 'previous');
      setPreview(right, (current + 1) % cards.length, 'next');
      if (notify && !motion.matches && viewport.animate) {
        animateTurn(activeCard, cards[current], direction);
      }
    }
    function restartAutoplay() {
      clearInterval(autoplayTimer);
      if (document.hidden || carousel.closest('[hidden], [inert]')) {
        queuedIndex = null;
        turn?.forEach(animation => animation.finish());
        return;
      }
      autoplayTimer = window.setInterval(() => show(current + 1), 5000);
    }
    function select(index) {
      show(index);
      restartAutoplay();
    }
    const change = direction => select((queuedIndex ?? current) + direction);
    previousButton.addEventListener('click', () => change(-1));
    nextButton.addEventListener('click', () => change(1));
    left.addEventListener('click', () => change(-1));
    right.addEventListener('click', () => change(1));
    viewport.addEventListener('keydown', event => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      change(event.key === 'ArrowRight' ? 1 : -1);
    });
    viewport.addEventListener('touchstart', event => { touchStart = event.changedTouches[0].clientX; }, { passive: true });
    viewport.addEventListener('touchend', event => {
      if (touchStart === null) return;
      const distance = touchStart - event.changedTouches[0].clientX;
      touchStart = null;
      if (Math.abs(distance) < 45) return;
      if (event.cancelable) event.preventDefault();
      change(distance > 0 ? 1 : -1);
    }, { passive: false });
    viewport.addEventListener('wheel', event => {
      if (Math.abs(event.deltaX) < 25 || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      if (Date.now() - lastWheel > 650) {
        lastWheel = Date.now();
        change(event.deltaX > 0 ? 1 : -1);
      }
    }, { passive: false });
    new MutationObserver(() => show(current, false)).observe(root, { attributes: true, attributeFilter: ['lang', 'data-theme'] });
    // The deck wraps the projects section in its page before DOMContentLoaded.
    document.addEventListener('DOMContentLoaded', () => {
      const observer = new MutationObserver(restartAutoplay);
      const page = carousel.closest('.story-page');
      const overview = carousel.closest('.project-overview');
      if (page) observer.observe(page, { attributeFilter: ['inert'] });
      if (overview) observer.observe(overview, { attributeFilter: ['hidden'] });
      document.addEventListener('visibilitychange', restartAutoplay);
      restartAutoplay();
    }, { once: true });
    show(0, false);
  }
  function setupProjectViews() {
    const section = document.getElementById('projects');
    section.classList.add('project-catalog');
    const categories = [...section.querySelectorAll(':scope > .project-category')];
    const current = section.querySelector(':scope > .current-projects');
    const resources = section.querySelector(':scope > .documents-section');
    const skills = section.querySelector(':scope > #skills');
    const currentCards = [...current.querySelectorAll('.current-item[data-category]')].map(item => {
      const card = document.createElement('article'); card.className = 'project-card';
      card.dataset.created = item.dataset.created; card.dataset.category = item.dataset.category;
      const asset = item.dataset.assetKey;
      card.innerHTML = `<div class="project-art"><img data-asset="${asset}" src="${assetPath(asset)}" alt="" width="600" height="360"></div><div class="project-body"><h4><span data-lang="zh">${item.dataset.nameZh}</span><span data-lang="en">${item.dataset.nameEn}</span></h4><p class="repository-status"><span data-lang="zh">正在开发</span><span data-lang="en">In development</span></p></div>`;
      [...item.querySelectorAll(':scope > p')].forEach(p => card.querySelector('.project-body').append(p.cloneNode(true)));
      return card;
    });
    const cards = [...categories.flatMap(category => [...category.querySelectorAll('.project-card')]), ...currentCards];
    const overview = document.createElement('div');
    overview.className = 'project-overview';
    const featured = document.createElement('div');
    featured.className = 'project-carousel featured-carousel';
    featured.dataset.labelZh = '代表项目轮播';
    featured.dataset.labelEn = 'Featured projects carousel';
    featured.innerHTML = '<div class="carousel-bar"><p><span data-lang="zh">精选 / FEATURED</span><span data-lang="en">SELECTED / FEATURED</span></p></div><div class="project-viewport" tabindex="0"><div class="project-track"></div></div>';
    ['yunxi-gaming', 'desktop-pet', 'sunson-oj', 'canvas-helper', 'markdown', 'rail', 'canvas-yearly-report'].forEach(asset => {
      const card = cards.find(card => card.querySelector(`[data-asset="${asset}"]`));
      if (card) { const clone = card.cloneNode(true); clone.querySelector('.project-number')?.remove(); featured.querySelector('.project-track').append(clone); }
    });
    const gateways = document.createElement('div');
    gateways.className = 'project-gateways';
    overview.append(featured, gateways, current, resources, skills);
    section.querySelector(':scope > .section-heading').after(overview);
    const back = document.createElement('button');
    back.type = 'button'; back.className = 'catalog-back';
    back.innerHTML = '<span data-lang="zh">← 项目总览</span><span data-lang="en">← All projects</span>';
    section.insertBefore(back, overview);
    function notify() { document.dispatchEvent(new CustomEvent('deck:layoutchange', { detail: { reset: true } })); }
    function open(index) {
      overview.hidden = index !== null;
      back.hidden = index === null;
      categories.forEach((category, i) => category.hidden = i !== index);
      notify();
    }
    back.addEventListener('click', () => { open(null); section.querySelector('.project-gateway').focus({ preventScroll: true }); });
    categories.forEach((category, index) => {
      category.classList.add('repository-list');
      category.id = `project-view-${index === 0 ? 'extensions' : 'software'}`;
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'project-gateway';
      button.id = `project-tab-${index === 0 ? 'extensions' : 'software'}`;
      button.innerHTML = `<img class="gateway-cover" data-asset="${index === 0 ? 'extensions-cover' : 'software-cover'}" src="assets/projects/${index === 0 ? 'extensions-cover' : 'software-cover'}-visual-${currentTheme()}.svg?v=sky-1" alt="" width="600" height="360"><span class="gateway-kicker">${index === 0 ? '01 / EXTENSIONS' : '02 / SOFTWARE'}</span><strong><span data-lang="zh">${index === 0 ? 'VS Code 插件' : '软件项目'}</span><span data-lang="en">${index === 0 ? 'VS Code extensions' : 'Software projects'}</span></strong><span class="gateway-note"><span data-lang="zh">查看完整列表</span><span data-lang="en">Browse all projects</span></span><span class="gateway-arrow" aria-hidden="true">↗</span>`;
      button.addEventListener('click', () => open(index)); gateways.append(button);
      const list = document.createElement('div'); list.className = 'repository-rows';
      // Keep the published order and append new work at the end of each catalog.
      const entries = [...category.querySelectorAll('.project-card')];
      const categoryKey = index === 0 ? 'extensions' : 'software';
      entries.push(...currentCards.filter(card => card.dataset.category === categoryKey));
      category.querySelector('.project-category-count').textContent = `${String(entries.length).padStart(2, '0')} PROJECTS`;
      entries.forEach(card => {
        card.className = 'repository-row';
        card.querySelector('.project-art')?.classList.replace('project-art', 'repository-art');
        card.querySelector('.project-number')?.remove();
        const body = card.querySelector('.project-body'); body.className = 'repository-body';
        const stamp = document.createElement('time'); stamp.dateTime = card.dataset.created; stamp.textContent = card.dataset.created;
        body.prepend(stamp); list.append(card);
      });
      category.querySelector('.project-carousel').remove(); category.append(list);
    });
    current.id = 'current-projects';
    function shortcut(id, target) {
      const button = document.createElement('button'); button.id = `project-tab-${id}`; button.type = 'button'; button.hidden = true;
      button.addEventListener('click', () => { open(null); requestAnimationFrame(() => requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }))); });
      section.append(button);
    }
    shortcut('current', current); shortcut('resources', resources); shortcut('skills', skills);
    resources.id = 'project-resources';
    open(null);
  }
  function setupBeyondViews() {
    const section = document.getElementById('beyond');
    const cards = [...section.querySelectorAll('.beyond-grid > div')];
    // Reuse the banner for a larger view without covering nearby track names.
    const preview = section.querySelector('.track-preview');
    const racing = section.querySelector('.racing');
    function previewTrack(event) {
      const track = event.target.closest('.track');
      if (!track || event.pointerType === 'touch') return;
      const src = track.querySelector('img').src;
      if (preview.src !== src) preview.src = src;
      preview.hidden = false;
    }
    racing.addEventListener('pointerover', previewTrack);
    racing.addEventListener('focusin', previewTrack);
    racing.addEventListener('pointerout', event => {
      if (!event.relatedTarget?.closest?.('.track-list')) preview.hidden = true;
    });
    racing.addEventListener('focusout', () => { preview.hidden = true; });
    const labels = [['游戏', 'Games'], ['文艺与运动', 'Arts & sports']];
    if (cards.length !== labels.length) return;
    const icons = [
      '<path d="M7 5h10c3 0 4 3 5 10 .5 4-2 5-4 3l-3-3H9l-3 3c-2 2-4.5 1-4-3C3 8 4 5 7 5Z"/><path d="M6 10h4M8 8v4m7-1h.1m2.8-2h.1"/>',
      '<path d="M9 17V5l12-2v12M9 9l12-2"/><ellipse cx="5.7" cy="17.8" rx="3.3" ry="2.7"/><ellipse cx="17.7" cy="15.8" rx="3.3" ry="2.7"/>'
    ];
    const tabs = document.createElement('div');
    tabs.className = 'beyond-tabs';
    tabs.setAttribute('role', 'tablist');
    section.querySelector('.beyond-grid').before(tabs);
    let selected = 0;
    const buttons = cards.map((card, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'beyond-tab';
      button.id = `beyond-tab-${index}`;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', `beyond-view-${index}`);
      button.innerHTML = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[index]}</svg><span data-lang="zh">${labels[index][0]}</span><span data-lang="en">${labels[index][1]}</span>`;
      card.id = `beyond-view-${index}`;
      card.setAttribute('role', 'tabpanel');
      card.setAttribute('aria-labelledby', button.id);
      card.tabIndex = 0;
      tabs.append(button);
      return button;
    });
    function activate(index, focus = false) {
      const changed = selected !== index;
      selected = index;
      cards.forEach((card, i) => {
        card.hidden = i !== selected;
        buttons[i].setAttribute('aria-selected', String(i === selected));
        buttons[i].tabIndex = i === selected ? 0 : -1;
      });
      if (changed) document.dispatchEvent(new CustomEvent('deck:layoutchange', { detail: { reset: true } }));
      if (focus) buttons[selected].focus({ preventScroll: true });
    }
    buttons.forEach((button, index) => button.addEventListener('click', () => activate(index)));
    tabs.addEventListener('keydown', event => {
      let index = selected;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') index = (selected + 1) % cards.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') index = (selected + cards.length - 1) % cards.length;
      else if (event.key === 'Home') index = 0;
      else if (event.key === 'End') index = cards.length - 1;
      else return;
      event.preventDefault();
      activate(index, true);
    });
    const labelTabs = () => tabs.setAttribute('aria-label', currentLang() === 'en' ? 'Interests' : '兴趣分类');
    new MutationObserver(labelTabs).observe(root, { attributes: true, attributeFilter: ['lang'] });
    labelTabs();
    activate(0);
  }
  function setupRecommendations() {
    const section = document.getElementById('hero-recommendations');
    const container = section.querySelector('.recommendation-links');
    const shuffleButton = section.querySelector('.recommendation-shuffle');
    const shuffleIcon = shuffleButton.querySelector('.recommendation-shuffle-icon');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const choices = [
      { zh: '关于我', en: 'About me', href: '#about' },
      { zh: '成长足迹', en: 'Milestones', href: '#journey' },
      { zh: '近期项目', en: 'Current projects', href: '#projects', tab: 'project-tab-current' },
      { zh: 'VS Code 插件', en: 'VS Code extensions', href: '#projects', tab: 'project-tab-extensions' },
      { zh: '软件项目', en: 'Software projects', href: '#projects', tab: 'project-tab-software' },
      { zh: '资料分享', en: 'Shared resources', href: '#projects', tab: 'project-tab-resources' },
      { zh: '技术与工具', en: 'Languages & tools', href: '#skills' },
      { zh: '游戏', en: 'Games', href: '#beyond', tab: 'beyond-tab-0' },
      { zh: '文艺与运动', en: 'Arts & sports', href: '#beyond', tab: 'beyond-tab-1' },
      { zh: '联系我', en: 'Get in touch', href: '#contact' }
    ];
    let previous = [];
    function render() {
      const projectChoices = choices.slice(2, 7);
      const personalChoices = [...choices.slice(0, 2), ...choices.slice(7)];
      function pick(group, count) {
        const pool = group.filter(choice => !previous.includes(choice));
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        return pool.slice(0, count);
      }
      previous = [...pick(projectChoices, 2), ...pick(personalChoices, 1)];
      container.replaceChildren(...previous.map(choice => {
        const link = document.createElement('a');
        link.href = choice.href;
        const isProject = projectChoices.includes(choice);
        link.className = 'recommendation-card';
        link.dataset.group = isProject ? 'work' : 'life';
        const caption = isProject ? (choice.tab === 'project-tab-resources' ? 'Resources' : choice.href === '#skills' ? 'Toolkit' : 'Projects') : (choice.href === '#beyond' ? 'Life' : 'Profile');
        link.innerHTML = `<span class="recommendation-kind" aria-hidden="true">${caption}</span><span class="recommendation-name"><span data-lang="zh">${choice.zh}</span><span data-lang="en">${choice.en}</span><svg class="icon" aria-hidden="true"><use href="#ic-link"/></svg></span>`;
        if (choice.tab) link.addEventListener('click', () => document.getElementById(choice.tab)?.click());
        return link;
      }));
    }
    let shuffling = false;
    async function shuffle() {
      if (shuffling) return;
      if (motion.matches || !container.animate) {
        render();
        document.dispatchEvent(new CustomEvent('deck:layoutchange'));
        return;
      }
      shuffling = true;
      shuffleButton.setAttribute('aria-disabled', 'true');
      container.setAttribute('aria-busy', 'true');
      shuffleIcon.animate([{ rotate: '0deg' }, { rotate: '360deg' }], {
        duration: 540, easing: 'cubic-bezier(.28,.65,.25,1)'
      });
      try {
        const outgoing = [...container.children].map((card, index) => card.animate([
          { opacity: 1, translate: '0 0', rotate: '0deg', scale: 1 },
          { opacity: 0, translate: '-6px -9px', rotate: 'x 10deg', scale: .97 }
        ], { duration: 145, delay: index * 32, fill: 'forwards', easing: 'cubic-bezier(.4,0,.8,.45)' }));
        await Promise.allSettled(outgoing.map(animation => animation.finished));
        render();
        document.dispatchEvent(new CustomEvent('deck:layoutchange'));
        const incoming = [...container.children].map((card, index) => card.animate([
          { opacity: 0, translate: '7px 13px', rotate: 'x -18deg', scale: .97 },
          { opacity: 1, translate: '0 0', rotate: '0deg', scale: 1 }
        ], { duration: 265, delay: index * 38, fill: 'backwards', easing: 'cubic-bezier(.18,.8,.28,1)' }));
        await Promise.allSettled(incoming.map(animation => animation.finished));
      } finally {
        shuffling = false;
        shuffleButton.removeAttribute('aria-disabled');
        container.removeAttribute('aria-busy');
      }
    }
    shuffleButton.addEventListener('click', shuffle);
    section.hidden = false;
    render();
  }
  langButton.addEventListener('click', () => {
    root.lang = currentLang() === 'en' ? 'zh-CN' : 'en';
    try { localStorage.setItem('lang', currentLang()); } catch (e) {}
    const url = new URL(location.href);
    if (currentLang() === 'en') url.searchParams.set('lang', 'en'); else url.searchParams.delete('lang');
    history.replaceState(null, '', url);
    updateMeta(); restartTyping();
  });
  function switchTheme() {
    root.dataset.theme = currentTheme() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', currentTheme()); } catch (e) {}
    updateMeta(); redrawAmbient();
  }
  themeButton.addEventListener('click', () => {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      switchTheme();
      return;
    }
    const box = themeButton.getBoundingClientRect();
    root.style.setProperty('--sun-x', `${box.left + box.width / 2}px`);
    root.style.setProperty('--sun-y', `${box.top + box.height / 2}px`);
    document.startViewTransition(switchTheme);
  });
  const mobileTheme = matchMedia('(max-width: 680px), (hover: none) and (pointer: coarse)');
  const systemLight = matchMedia('(prefers-color-scheme: light)');
  function syncAutomaticTheme() {
    let saved = null;
    if (!mobileTheme.matches) { try { saved = localStorage.getItem('theme'); } catch (e) {} }
    const theme = saved || (systemLight.matches ? 'light' : 'dark');
    if (root.dataset.theme !== theme) { root.dataset.theme = theme; updateMeta(); redrawAmbient(); }
  }
  mobileTheme.addEventListener('change', syncAutomaticTheme);
  systemLight.addEventListener('change', () => { if (mobileTheme.matches) syncAutomaticTheme(); });
  document.getElementById('year').textContent = new Date().getFullYear();
  const redrawAmbient = setupAmbientBackground();
  setupProjectViews(); updateMeta(); restartTyping(); document.querySelectorAll('.project-carousel').forEach(setupProjectCarousel); setupBeyondViews(); setupRecommendations();
})();
