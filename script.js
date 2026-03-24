/* ============================================================
   PORTFOLIO SCRIPT — Eng/Abdo Ezzat
   Handles: particles · navbar · scroll-reveal · age counter
   ============================================================ */

/* ============================================================
   1. PARTICLE SYSTEM
   ============================================================ */
(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  const ctx    = canvas.getContext('2d');

  let W, H, particles = [], mouse = { x: -9999, y: -9999 };

  /* Particle factory */
  function Particle() {
    this.reset();
  }
  Particle.prototype.reset = function () {
    this.x   = Math.random() * W;
    this.y   = Math.random() * H;
    this.vx  = (Math.random() - 0.5) * 0.4;
    this.vy  = (Math.random() - 0.5) * 0.4;
    this.r   = Math.random() * 1.6 + 0.4;
    this.a   = Math.random() * 0.5 + 0.1;
    this.col = Math.random() > 0.7 ? '#7c6dfa' : '#00d4ff';
  };
  Particle.prototype.update = function () {
    /* Subtle mouse repulsion */
    const dx = this.x - mouse.x;
    const dy = this.y - mouse.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 100) {
      const force = (100 - dist) / 100 * 0.6;
      this.vx += (dx / dist) * force;
      this.vy += (dy / dist) * force;
    }
    /* Dampen velocity */
    this.vx *= 0.98;
    this.vy *= 0.98;
    this.x += this.vx;
    this.y += this.vy;
    /* Wrap edges */
    if (this.x < 0)  this.x = W;
    if (this.x > W)  this.x = 0;
    if (this.y < 0)  this.y = H;
    if (this.y > H)  this.y = 0;
  };

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function buildParticles(n) {
    particles = [];
    for (let i = 0; i < n; i++) particles.push(new Particle());
  }

  function drawConnections() {
    const MAX_DIST = 120;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < MAX_DIST) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(0,212,255,${(1 - d / MAX_DIST) * 0.12})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    drawConnections();
    particles.forEach(p => {
      p.update();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.col;
      ctx.globalAlpha = p.a;
      ctx.fill();
      ctx.globalAlpha = 1;
    });
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', () => {
    resize();
    buildParticles(Math.min(100, Math.floor((W * H) / 8000)));
  });

  canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  canvas.addEventListener('mouseleave', () => { mouse.x = -9999; mouse.y = -9999; });

  resize();
  buildParticles(Math.min(100, Math.floor((W * H) / 8000)));
  loop();
})();


/* ============================================================
   2. NAVIGATION — scroll class + mobile toggle + active link
   ============================================================ */
(function initNav() {
  const navbar = document.getElementById('navbar');
  const links  = document.querySelectorAll('.nav-links a');
  const sections = document.querySelectorAll('section[id]');

  /* Add hamburger button dynamically */
  const ham = document.createElement('div');
  ham.className = 'nav-hamburger';
  ham.setAttribute('aria-label', 'Toggle navigation');
  ham.innerHTML = '<span></span><span></span><span></span>';
  navbar.appendChild(ham);

  const navLinksEl = document.querySelector('.nav-links');

  ham.addEventListener('click', () => {
    ham.classList.toggle('open');
    navLinksEl.classList.toggle('open');
  });

  /* Close on link click (mobile) */
  links.forEach(a => {
    a.addEventListener('click', () => {
      ham.classList.remove('open');
      navLinksEl.classList.remove('open');
    });
  });

  /* Scrolled class + active link */
  function onScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > 50);

    /* Highlight current section link */
    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 100;
      if (window.scrollY >= top) current = sec.getAttribute('id');
    });
    links.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();


/* ============================================================
   3. SCROLL-REVEAL — IntersectionObserver
   ============================================================ */
(function initScrollReveal() {
  /* Wrap elements we want to reveal */
  const targets = [
    '.section-header',
    '.about-grid',
    '.contact-card',
    '.age-showcase',
    '#footer .footer-inner'
  ];

  targets.forEach(sel => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add('reveal');
      /* Stagger siblings */
      if (el.dataset.index) {
        el.style.transitionDelay = el.dataset.index * 0.1 + 's';
      }
    });
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
})();


/* ============================================================
   4. AGE COUNTER ANIMATION
   ============================================================ */
(function initAgeCounter() {
  const el  = document.getElementById('ageCounter');
  const TARGET = 19;
  let started = false;

  function countUp() {
    let current = 0;
    const step = TARGET / 40; // 40 frames
    const interval = setInterval(() => {
      current = Math.min(current + step, TARGET);
      el.textContent = Math.floor(current);
      if (current >= TARGET) {
        el.textContent = TARGET;
        clearInterval(interval);
      }
    }, 40);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !started) {
        started = true;
        countUp();
        observer.disconnect();
      }
    });
  }, { threshold: 0.4 });

  const ageSection = document.getElementById('age');
  if (ageSection) observer.observe(ageSection);
})();


/* ============================================================
   5. ABOUT TEXT — fade-in on scroll
   ============================================================ */
(function initAboutFade() {
  const p = document.getElementById('aboutTyping');
  if (!p) return;
  p.style.opacity = '0';
  p.style.transform = 'translateY(16px)';
  p.style.transition = 'opacity 1.2s ease, transform 1s ease';

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          p.style.opacity = '1';
          p.style.transform = 'translateY(0)';
        }, 200);
        obs.disconnect();
      }
    });
  }, { threshold: 0.4 });

  obs.observe(p);
})();
