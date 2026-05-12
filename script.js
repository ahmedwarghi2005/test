(() => {
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  // Year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Mobile nav (simple)
  const hamburger = document.getElementById('hamburger');
  const nav = document.querySelector('.nav');
  if (hamburger && nav) {
    hamburger.addEventListener('click', () => {
      nav.style.display = nav.style.display === 'flex' ? 'none' : 'flex';
      nav.style.flexDirection = 'column';
      nav.style.position = 'absolute';
      nav.style.right = '18px';
      nav.style.top = '74px';
      nav.style.padding = '14px';
      nav.style.borderRadius = '16px';
      nav.style.border = '1px solid rgba(255,255,255,.12)';
      nav.style.background = 'rgba(8,10,20,.70)';
      nav.style.backdropFilter = 'blur(14px)';
      nav.style.zIndex = '60';
      nav.style.gap = '10px';
    });
  }

  // Modal
  const openModalBtn = document.getElementById('openModalBtn');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const modal = document.getElementById('modal');
  const loginForm = document.getElementById('loginForm');
  const loginNote = document.getElementById('loginNote');

  const openModal = () => {
    if (!modal) return;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    closeModalBtn?.focus();
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    openModalBtn?.focus();
  };

  openModalBtn?.addEventListener('click', openModal);
  closeModalBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!loginNote) return;
    loginNote.textContent = 'Connexion simulée ✅ (aucune donnée envoyée)';
    loginNote.style.color = 'rgba(34,197,94,.95)';
    setTimeout(() => {
      closeModal();
    }, 1000);
  });

  // Stat counter (simple animated)
  const statValues = $$('.stat-value[data-count]');
  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

  const animateNumber = (el, target, duration = 1100) => {
    const start = performance.now();
    const isFloat = String(target).includes('.');
    const decimals = isFloat ? (String(target).split('.')[1].length) : 0;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Number(target) * eased;
      const out = isFloat ? val.toFixed(decimals) : Math.round(val);
      el.textContent = String(out);
      if (t < 1) requestAnimationFrame(tick);
    };

    if (prefersReduced) {
      el.textContent = String(target);
      return;
    }
    requestAnimationFrame(tick);
  };

  const runCounters = () => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = el.getAttribute('data-count');
          observer.unobserve(el);
          animateNumber(el, target, 1100);
        });
      },
      { threshold: 0.4 }
    );

    statValues.forEach((el) => observer.observe(el));
  };

  runCounters();

  // Canvas particles
  const canvas = document.getElementById('particles');
  const ctx = canvas?.getContext?.('2d');

  const resizeCanvas = () => {
    if (!canvas || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const particles = [];
  const PALETTE = [
    'rgba(18,183,255,.9)',
    'rgba(124,58,237,.85)',
    'rgba(34,197,94,.75)'
  ];

  const spawn = () => {
    if (!canvas || !ctx) return;
    particles.length = 0;
    const area = canvas.clientWidth * canvas.clientHeight;
    const count = Math.max(40, Math.min(130, Math.floor(area / 10000)));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.clientWidth,
        y: Math.random() * canvas.clientHeight,
        r: 1 + Math.random() * 2.2,
        vx: (-0.35 + Math.random() * 0.7) * 0.8,
        vy: (-0.25 + Math.random() * 0.5) * 0.8,
        a: 0.25 + Math.random() * 0.55,
        c: PALETTE[Math.floor(Math.random() * PALETTE.length)]
      });
    }
  };

  const draw = () => {
    if (!canvas || !ctx) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);

    // lines
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 110) {
          const alpha = (1 - dist / 110) * 0.35;
          ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }
    }

    // points
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;
      if (p.y < -10) p.y = h + 10;
      if (p.y > h + 10) p.y = -10;

      ctx.fillStyle = p.c;
      ctx.globalAlpha = p.a;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    requestAnimationFrame(draw);
  };

  const startParticles = () => {
    if (!canvas || !ctx) return;
    if (prefersReduced) return;
    resizeCanvas();
    spawn();
    requestAnimationFrame(draw);
    window.addEventListener('resize', () => {
      resizeCanvas();
      spawn();
    });
  };

  startParticles();
})();

