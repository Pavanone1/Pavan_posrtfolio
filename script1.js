
(() => {
  const D = PORTFOLIO_DATA;

  /* ---------- Loader ---------- */
  window.addEventListener('load', () => {
    const fill = document.getElementById('loaderFill');
    const loader = document.getElementById('loader');
    gsap.to(fill, { width: '100%', duration: 1.1, ease: 'power2.inOut' });
    setTimeout(() => {
      loader.classList.add('done');
      document.body.style.overflow = '';
      revealVisible();
    }, 1200);
  });

  /* ---------- Custom cursor: color-cycling "snake" trail ---------- */
  // The snake is just a chain of small divs. Each one eases toward the
  // position of the one before it, which is what creates the trailing look.
  const SNAKE_LENGTH = 10;
  const snakeContainer = document.getElementById('cursorSnake');
  const snakeSegments = [];
  for (let i = 0; i < SNAKE_LENGTH; i++) {
    const seg = document.createElement('div');
    seg.className = 'cursor-seg';
    const size = 14 - i * 1; // head is biggest, tail tapers off
    seg.style.width = size + 'px';
    seg.style.height = size + 'px';
    snakeContainer.appendChild(seg);
    snakeSegments.push({ el: seg, x: 0, y: 0 });
  }
  let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
  window.addEventListener('mousemove', e => { mouseX = e.clientX; mouseY = e.clientY; });

  let hue = 200; // starting hue (blue); cycles through blue -> purple -> cyan
  function animateSnake(){
    hue += 0.6;
    if (hue > 320) hue = 190; // loop the hue range back to blue-ish
    let targetX = mouseX, targetY = mouseY;
    snakeSegments.forEach((seg, i) => {
      // Each segment eases toward the previous one's position (or the mouse for the head).
      seg.x += (targetX - seg.x) * 0.35;
      seg.y += (targetY - seg.y) * 0.35;
      seg.el.style.left = seg.x + 'px';
      seg.el.style.top = seg.y + 'px';
      const segHue = (hue + i * 12) % 360;
      seg.el.style.background = `hsl(${segHue}, 90%, 65%)`;
      seg.el.style.boxShadow = `0 0 ${10 - i * 0.6}px hsl(${segHue}, 90%, 60%)`;
      seg.el.style.opacity = 1 - i / SNAKE_LENGTH * 0.7;
      targetX = seg.x; targetY = seg.y;
    });
    requestAnimationFrame(animateSnake);
  }
  animateSnake();

  // Snake head grows a little when hovering anything clickable.
  document.addEventListener('mouseover', e => {
    if (e.target.closest('a, button, .project-card, .skill-card, .float-card, input, textarea')) {
      snakeSegments[0].el.style.width = '26px';
      snakeSegments[0].el.style.height = '26px';
    }
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest('a, button, .project-card, .skill-card, .float-card, input, textarea')) {
      snakeSegments[0].el.style.width = '14px';
      snakeSegments[0].el.style.height = '14px';
    }
  });

  /* ---------- Nav scroll state + progress bar ---------- */
  const nav = document.getElementById('nav');
  const progress = document.getElementById('scrollProgress');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 30);
    const h = document.documentElement;
    const pct = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
    progress.style.width = pct + '%';
    document.getElementById('backToTop').style.opacity = window.scrollY > 500 ? 1 : 0;
  });

  /* ---------- Mobile nav ---------- */
  const burger = document.getElementById('navBurger');
  const navLinks = document.getElementById('navLinks');
  burger?.addEventListener('click', () => {
    navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
    navLinks.style.cssText += 'position:fixed;top:64px;left:0;right:0;flex-direction:column;background:rgba(5,5,5,0.95);padding:24px;gap:20px;backdrop-filter:blur(16px);';
  });
  navLinks?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { if(window.innerWidth <= 720) navLinks.style.display = 'none'; }));

  /* ---------- Theme toggle ---------- */
  const themeToggle = document.getElementById('themeToggle');
  themeToggle.addEventListener('click', () => {
    const html = document.documentElement;
    const isLight = html.getAttribute('data-theme') === 'light';
    html.setAttribute('data-theme', isLight ? 'dark' : 'light');
    themeToggle.querySelector('i').className = isLight ? 'fa-solid fa-circle-half-stroke' : 'fa-solid fa-sun';
  });

  /* ---------- Sound effects: a tiny WebAudio "blip" on every click & hover ---------- */
  // No external audio files needed — these are generated on the fly.
  let audioCtx = null;
  let soundOn = true;

  function getAudioCtx(){
    // Browsers block audio until the user interacts with the page at least once.
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playBlip(freq, duration, volume){
    if (!soundOn) return;
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  const playHoverSound = () => playBlip(720, 0.08, 0.03);
  const playClickSound = () => playBlip(340, 0.12, 0.07);

  // Delegated listeners: one pair of listeners handles every current AND future
  // interactive element, instead of attaching a listener to each one by hand.
  const SOUND_TARGETS = 'a, button, .filter-chip, .cert-nav, .project-card, .float-card, .form-field input, .form-field textarea';
  document.addEventListener('mouseover', e => { if (e.target.closest(SOUND_TARGETS)) playHoverSound(); }, { passive: true });
  document.addEventListener('click', e => { if (e.target.closest(SOUND_TARGETS)) playClickSound(); });
  document.addEventListener('touchstart', e => { if (e.target.closest(SOUND_TARGETS)) playClickSound(); }, { passive: true });

  const soundToggle = document.getElementById('soundToggle');
  soundToggle.addEventListener('click', () => {
    soundOn = !soundOn;
    soundToggle.querySelector('i').className = soundOn ? 'fa-solid fa-volume-high' : 'fa-solid fa-volume-xmark';
  });

  /* ---------- Back to top ---------- */
  document.getElementById('backToTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Typing animation ---------- */
  const typedEl = document.getElementById('typedRole');
  let roleIndex = 0, charIndex = 0, deleting = false;
  function typeLoop(){
    const word = D.roles[roleIndex];
    if (!deleting) {
      charIndex++;
      typedEl.textContent = word.slice(0, charIndex);
      if (charIndex === word.length) { deleting = true; setTimeout(typeLoop, 1400); return; }
    } else {
      charIndex--;
      typedEl.textContent = word.slice(0, charIndex);
      if (charIndex === 0) { deleting = false; roleIndex = (roleIndex + 1) % D.roles.length; }
    }
    setTimeout(typeLoop, deleting ? 40 : 85);
  }
  typeLoop();

  /* ---------- Floating hero cards ---------- */
  const heroCards = [
    { icon: 'fa-brands fa-java', title: 'Spring Boot API', tag: 'REST · JWT', top: '4%', left: '10%', r: -6 },
    { icon: 'fa-brands fa-react', title: 'React Dashboard', tag: 'Next.js · UI', top: '22%', left: '55%', r: 5 },
    { icon: 'fa-solid fa-database', title: 'Schema Design', tag: 'MySQL · JPA', top: '48%', left: '4%', r: 4 },
    { icon: 'fa-solid fa-code-branch', title: 'CI Pipeline', tag: 'Git · Docker', top: '58%', left: '58%', r: -4 },
    { icon: 'fa-solid fa-shield-halved', title: 'Auth Guard', tag: 'Security · JWT', top: '80%', left: '18%', r: 3 },
  ];
  const heroCardsEl = document.getElementById('heroCards');
  heroCards.forEach((c, i) => {
    const el = document.createElement('div');
    el.className = 'float-card';
    el.style.top = c.top; el.style.left = c.left;
    el.style.setProperty('--r', c.r + 'deg');
    el.style.animationDelay = (i * 0.6) + 's';
    el.innerHTML = `<div class="fc-icon"><i class="${c.icon}"></i></div><div class="fc-title">${c.title}</div><div class="fc-tag">${c.tag}</div>`;
    heroCardsEl.appendChild(el);
  });

  /* Parallax on mouse move for hero cards */
  document.querySelector('.hero')?.addEventListener('mousemove', e => {
    const { innerWidth: w, innerHeight: h } = window;
    const dx = (e.clientX - w / 2) / w, dy = (e.clientY - h / 2) / h;
    gsap.to('.hero-cards', { x: dx * 30, y: dy * 20, duration: 0.6, ease: 'power2.out' });
    gsap.to('.hero-content', { x: dx * -10, duration: 0.6, ease: 'power2.out' });
  });

  /* ---------- Education timeline ---------- */
  document.getElementById('eduTimeline').innerHTML = D.education.map(e => `
    <div class="tl-item ${e.highlight ? 'highlight' : ''}">
      <div class="tl-year">${e.year}</div>
      <div class="tl-title">${e.title}</div>
      <div class="tl-desc">${e.desc}</div>
    </div>`).join('');

  /* ---------- Skills ---------- */
  document.getElementById('skillsGrid').innerHTML = D.skills.map(cat => `
    <div class="skill-card">
      <div class="skill-card-head"><i class="${cat.icon}"></i><h3>${cat.category}</h3></div>
      ${cat.items.map(s => `
        <div class="skill-item">
          <div class="skill-item-top"><span>${s.name}</span><span>${s.level}%</span></div>
          <div class="skill-bar"><div class="skill-bar-fill" data-level="${s.level}"></div></div>
        </div>`).join('')}
    </div>`).join('');

  /* ---------- Projects ---------- */
  const projectsGrid = document.getElementById('projectsGrid');
  const categories = ['All', ...new Set(D.projects.map(p => p.category))];
  document.getElementById('projectFilters').innerHTML = categories.map((c, i) =>
    `<button class="filter-chip ${i === 0 ? 'active' : ''}" data-filter="${c}">${c}</button>`).join('');

  function renderProjects(filter){
    const list = filter === 'All' ? D.projects : D.projects.filter(p => p.category === filter);
    projectsGrid.innerHTML = list.map(p => `
      <div class="project-card tilt-card">
        <div class="project-card-media"><img src="${p.image}" alt="${p.title}" loading="lazy"></div>
        <div class="project-card-body">
          <h3>${p.title}</h3>
          <p>${p.desc}</p>
          <div class="project-tags">${p.tags.map(t => `<span>${t}</span>`).join('')}</div>
          <div class="project-links">
            <a href="${p.github}" target="_blank" rel="noopener"><i class="fa-brands fa-github"></i> Code</a>
            <a href="${p.demo}" target="_blank" rel="noopener"><i class="fa-solid fa-arrow-up-right-from-square"></i> Live</a>
          </div>
        </div>
      </div>`).join('');
    bindTilt();
  }
  renderProjects('All');
  document.getElementById('projectFilters').addEventListener('click', e => {
    const btn = e.target.closest('.filter-chip');
    if (!btn) return;
    document.querySelectorAll('.filter-chip').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderProjects(btn.dataset.filter);
  });

  function bindTilt(){
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover) return; // touch devices: skip mouse-based tilt, keep the card as-is
    document.querySelectorAll('.tilt-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(800px) rotateY(${px * 10}deg) rotateX(${-py * 10}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = 'perspective(800px) rotateY(0) rotateX(0)'; });
    });
  }

  /* ---------- Achievements ---------- */
  document.getElementById('achievementsRow').innerHTML = D.achievements.map(a => `
    <div class="ach-card"><i class="${a.icon}"></i><h4>${a.title}</h4><p>${a.desc}</p></div>`).join('');

  /* ---------- Experience roadmap ---------- */
  document.getElementById('roadmap').innerHTML = D.experience.map(e => `
    <div class="road-item">
      <div class="road-year">${e.year}</div>
      <div class="road-title">${e.title}</div>
      <span class="road-org">${e.org}</span>
      <div class="road-desc">${e.desc}</div>
    </div>`).join('');

  /* ---------- Gaming ---------- */
  document.getElementById('gameTags').innerHTML = D.games.map(g => `<span>${g}</span>`).join('');
  document.getElementById('gamingTraits').innerHTML = D.gamingTraits.map(t => `
    <div class="trait-chip"><i class="${t.icon}"></i> ${t.label}</div>`).join('');

  /* ---------- Certificates slider ---------- */
  const certSlider = document.getElementById('certSlider');
  certSlider.innerHTML = D.certificates.map(c => `
    <div class="cert-card"><i class="${c.icon}"></i><h4>${c.name}</h4><p>${c.issuer}</p></div>`).join('');
  document.getElementById('certPrev').addEventListener('click', () => certSlider.scrollBy({ left: -280, behavior: 'smooth' }));
  document.getElementById('certNext').addEventListener('click', () => certSlider.scrollBy({ left: 280, behavior: 'smooth' }));

  /* ---------- GitHub ---------- */
  document.getElementById('githubStats').innerHTML = D.github.stats.map(s => `
    <div class="gh-stat"><div class="num" data-count="${s.value}">0</div><div class="label">${s.label}</div></div>`).join('');
  document.getElementById('repoGrid').innerHTML = D.github.repos.map(r => `
    <div class="repo-card">
      <h4><i class="fa-solid fa-code-fork"></i> ${r.name}</h4>
      <p>${r.desc}</p>
      <div class="repo-meta"><span><i class="fa-solid fa-circle" style="color:var(--cyan);font-size:.5rem;"></i> ${r.lang}</span><span><i class="fa-solid fa-star"></i> ${r.stars}</span></div>
    </div>`).join('');
  document.getElementById('ghChartImg').src = `https://ghchart.rshah.org/4da8ff/${D.github.username}`;

  /* ---------- Contact form validation ---------- */
  // Each rule returns an error message, or an empty string when the field is valid.
  const formRules = {
    fName:    val => val.trim().length < 2 ? 'Please enter your name (min 2 characters).' : '',
    fEmail:   val => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ? 'Please enter a valid email address.' : '',
    fSubject: val => val.trim().length < 3 ? 'Subject should be at least 3 characters.' : '',
    fMessage: val => val.trim().length < 10 ? 'Message should be at least 10 characters.' : ''
  };
  const errorIds = { fName: 'errName', fEmail: 'errEmail', fSubject: 'errSubject', fMessage: 'errMessage' };

  function validateField(id){
    const input = document.getElementById(id);
    const errorEl = document.getElementById(errorIds[id]);
    const message = formRules[id](input.value);
    const wrapper = input.closest('.form-field');
    wrapper.classList.toggle('invalid', !!message);
    wrapper.classList.toggle('valid', !message && input.value.trim() !== '');
    errorEl.textContent = message;
    return !message;
  }

  // Validate as the user types/leaves a field, so mistakes are caught early.
  Object.keys(formRules).forEach(id => {
    const input = document.getElementById(id);
    input.addEventListener('blur', () => validateField(id));
    input.addEventListener('input', () => { if (input.closest('.form-field').classList.contains('invalid')) validateField(id); });
  });

  document.getElementById('contactForm').addEventListener('submit', e => {
    e.preventDefault();
    const allValid = Object.keys(formRules).map(validateField).every(Boolean);
    const note = document.getElementById('formNote');

    if (!allValid) {
      note.style.color = 'var(--danger)';
      note.textContent = 'Please fix the highlighted fields before sending.';
      return;
    }

    note.style.color = 'var(--cyan)';
    note.textContent = 'Sending…';
    setTimeout(() => {
      note.textContent = "Thanks! I'll get back to you soon. (Connect this form to a backend or a service like Formspree to make it live.)";
      e.target.reset();
      Object.values(errorIds).forEach(id => document.getElementById(id).textContent = '');
      document.querySelectorAll('.form-field').forEach(f => f.classList.remove('valid', 'invalid'));
    }, 900);
  });

  /* ---------- Scroll reveal ---------- */
  const revealTargets = document.querySelectorAll('.reveal-up');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        if (entry.target.closest('#skills') || entry.target.id === 'skillsGrid') animateSkillBars();
        if (entry.target.closest('#github')) animateCounters();
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealTargets.forEach(t => io.observe(t));
  function revealVisible(){
    revealTargets.forEach(t => {
      const r = t.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.9) t.classList.add('in-view');
    });
  }

  function animateSkillBars(){
    document.querySelectorAll('.skill-bar-fill').forEach(bar => {
      bar.style.width = bar.dataset.level + '%';
    });
  }

  function animateCounters(){
    document.querySelectorAll('[data-count]').forEach(el => {
      const target = +el.dataset.count;
      let cur = 0;
      const step = Math.max(1, Math.round(target / 60));
      const t = setInterval(() => {
        cur += step;
        if (cur >= target) { cur = target; clearInterval(t); }
        el.textContent = cur;
      }, 20);
    });
  }

  /* ---------- Magnetic buttons ---------- */
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      gsap.to(btn, { x: x * 0.25, y: y * 0.5, duration: 0.3, ease: 'power2.out' });
    });
    btn.addEventListener('mouseleave', () => gsap.to(btn, { x: 0, y: 0, duration: 0.4, ease: 'elastic.out(1,0.4)' }));
  });

  /* =========================================================
     BACKGROUND PARTICLE FIELD (canvas 2D, lightweight & fast)
     ========================================================= */
  const canvas = document.getElementById('bgCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let W, H;

  function resize(){
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  const PARTICLE_COUNT = Math.min(90, Math.floor((window.innerWidth * window.innerHeight) / 16000));
  const colors = ['77,168,255', '155,92,255', '51,230,204'];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push({
      x: Math.random() * W,
      y: Math.random() * H,
      z: Math.random() * 1 + 0.3,
      r: Math.random() * 1.6 + 0.6,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.15,
      c: colors[Math.floor(Math.random() * colors.length)]
    });
  }

  let particleMouseX = W / 2, particleMouseY = H / 2;
  window.addEventListener('mousemove', e => { particleMouseX = e.clientX; particleMouseY = e.clientY; });

  function drawParticles(){
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;

      const dx = (particleMouseX - p.x) * 0.0006 * p.z;
      const dy = (particleMouseY - p.y) * 0.0006 * p.z;
      p.x += dx; p.y += dy;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * p.z, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.c},${0.5 * p.z})`;
      ctx.fill();
    });

    // connecting lines for nearby particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 120) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(77,168,255,${0.08 * (1 - d / 120)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(drawParticles);
  }
  drawParticles();

  /* ---------- GSAP ScrollTrigger for section headers (extra polish) ---------- */
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    document.querySelectorAll('.section-title').forEach(title => {
      gsap.fromTo(title, { opacity: 0, y: 30 }, {
        opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: title, start: 'top 85%' }
      });
    });
  }

})();