(() => {
  const D = PORTFOLIO_DATA;

  // Loader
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

  // Custom cursor snake
  const SNAKE_LENGTH = 10;
  const snakeContainer = document.getElementById('cursorSnake');
  const snakeSegments = [];
  for (let i = 0; i < SNAKE_LENGTH; i++) {
    const seg = document.createElement('div');
    seg.className = 'cursor-seg';
    const size = 14 - i * 1;
    seg.style.width = size + 'px';
    seg.style.height = size + 'px';
    snakeContainer.appendChild(seg);
    snakeSegments.push({ el: seg, x: 0, y: 0 });
  }
  let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
  window.addEventListener('mousemove', e => { mouseX = e.clientX; mouseY = e.clientY; });

  let hue = 200;
  function animateSnake(){
    hue += 0.6;
    if (hue > 320) hue = 190;
    let targetX = mouseX, targetY = mouseY;
    snakeSegments.forEach((seg, i) => {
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

  // Audio Context & Sound Effects
  let audioCtx = null;
  
  function getAudioCtx() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playHoverSound() {
    const ctx = getAudioCtx();
    const now = ctx.currentTime;
    
    // Create oscillator for melodic sound
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
    
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  function playClickSound() {
    const ctx = getAudioCtx();
    const now = ctx.currentTime;
    
    // Create a richer click sound with multiple frequencies
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const gainOsc2 = ctx.createGain();
    
    // First oscillator - main tone
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(540, now);
    osc1.frequency.exponentialRampToValueAtTime(200, now + 0.25);
    
    // Second oscillator - harmonic
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(900, now);
    osc2.frequency.exponentialRampToValueAtTime(300, now + 0.25);
    
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    
    gainOsc2.gain.setValueAtTime(0.06, now);
    gainOsc2.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    
    osc1.connect(gain).connect(ctx.destination);
    osc2.connect(gainOsc2).connect(ctx.destination);
    
    osc1.start(now);
    osc1.stop(now + 0.25);
    osc2.start(now);
    osc2.stop(now + 0.25);
  }

  // Attach sound effects to all buttons and interactive elements
  const interactiveElements = 'a, button, .btn, input, textarea';
  
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(interactiveElements)) {
      playHoverSound();
    }
  }, { passive: true });

  document.addEventListener('click', (e) => {
    if (e.target.closest(interactiveElements)) {
      playClickSound();
    }
  });

  document.addEventListener('touchstart', (e) => {
    if (e.target.closest(interactiveElements)) {
      playClickSound();
    }
  }, { passive: true });

  // Nav scroll state
  const nav = document.getElementById('nav');
  const progress = document.getElementById('scrollProgress');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 30);
    const h = document.documentElement;
    const pct = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
    progress.style.width = pct + '%';
    document.getElementById('backToTop').style.opacity = window.scrollY > 500 ? 1 : 0;
  });

  // Mobile nav
  const burger = document.getElementById('navBurger');
  const navLinks = document.getElementById('navLinks');
  burger?.addEventListener('click', () => {
    navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
    navLinks.style.cssText += 'position:fixed;top:64px;left:0;right:0;flex-direction:column;background:rgba(5,5,5,0.95);padding:24px;gap:20px;backdrop-filter:blur(16px);';
  });

  // Theme toggle
  const themeToggle = document.getElementById('themeToggle');
  themeToggle.addEventListener('click', () => {
    const html = document.documentElement;
    const isLight = html.getAttribute('data-theme') === 'light';
    html.setAttribute('data-theme', isLight ? 'dark' : 'light');
    themeToggle.querySelector('i').className = isLight ? 'fa-solid fa-circle-half-stroke' : 'fa-solid fa-sun';
  });

  // Back to top
  document.getElementById('backToTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  document.getElementById('year').textContent = new Date().getFullYear();

  // Typing animation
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

  // Skills
  document.getElementById('skillsGrid').innerHTML = D.skills.map(cat => `
    <div class="skill-card">
      <div class="skill-card-head"><i class="${cat.icon}"></i><h3>${cat.category}</h3></div>
      ${cat.items.map(s => `
        <div class="skill-item">
          <div class="skill-item-top"><span>${s.name}</span><span>${s.level}%</span></div>
          <div class="skill-bar"><div class="skill-bar-fill" data-level="${s.level}"></div></div>
        </div>`).join('')}
    </div>`).join('');

  // Projects
  const projectsGrid = document.getElementById('projectsGrid');
  projectsGrid.innerHTML = D.projects.map(p => `
    <div class="project-card">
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

  // Contact form validation
  const formRules = {
    fName:    val => val.trim().length < 2 ? 'Please enter your name (min 2 characters).' : '',
    fEmail:   val => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ? 'Please enter a valid email address.' : '',
    fMessage: val => val.trim().length < 10 ? 'Message should be at least 10 characters.' : ''
  };
  const errorIds = { fName: 'errName', fEmail: 'errEmail', fMessage: 'errMessage' };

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

  Object.keys(formRules).forEach(id => {
    const input = document.getElementById(id);
    input.addEventListener('blur', () => validateField(id));
    input.addEventListener('input', () => { if (input.closest('.form-field').classList.contains('invalid')) validateField(id); });
  });
//CHANGES!!!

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
  
  const form = document.getElementById('contactForm');
  const formData = new FormData(form);
  
  fetch(form.action, {
    method: 'POST',
    body: formData,
    headers: { 'Accept': 'application/json' }
  }).then(response => {
    if (response.ok) {
      note.style.color = 'var(--cyan)';
      note.textContent = "✓ Thanks! Email sent. I'll reply soon!";
      form.reset();
      Object.values(errorIds).forEach(id => document.getElementById(id).textContent = '');
      document.querySelectorAll('.form-field').forEach(f => f.classList.remove('valid', 'invalid'));
      setTimeout(() => { note.textContent = ''; }, 5000);
    } else {
      throw new Error('Failed');
    }
  }).catch(error => {
    note.style.color = 'var(--danger)';
    note.textContent = '❌ Error sending. Try again.';
  });
});



  // Scroll reveal
  const revealTargets = document.querySelectorAll('.reveal-up');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        if (entry.target.closest('#skills')) animateSkillBars();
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

  // Magnetic buttons
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      gsap.to(btn, { x: x * 0.25, y: y * 0.5, duration: 0.3, ease: 'power2.out' });
    });
    btn.addEventListener('mouseleave', () => gsap.to(btn, { x: 0, y: 0, duration: 0.4, ease: 'elastic.out(1,0.4)' }));
  });

  // Background particles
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
})();