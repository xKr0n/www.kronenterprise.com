/* ==========================================================================
   KRONENTERPRISE — behaviour
   Every effect degrades to a static, readable page if JS, motion or the
   video are unavailable.
   ========================================================================== */
(() => {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(pointer: fine)').matches;

  /* ── background video ─────────────────────────────────────────────── */
  const video = $('#bg');
  if (video) {
    const light = window.innerWidth <= 820 || navigator.connection?.saveData;
    if (light && !video.src.includes('mobile')) {
      video.src = 'assets/logo-mobile.mp4';
      video.load();
    }

    const play = () => video.play().catch(() => {});
    play();
    // iOS low-power mode and some Android browsers block until a gesture
    ['pointerdown', 'touchstart', 'keydown'].forEach(e =>
      window.addEventListener(e, play, { once: true, passive: true })
    );
    document.addEventListener('visibilitychange', () => {
      document.hidden ? video.pause() : play();
    });
  }

  /* ── split text into spans ────────────────────────────────────────── */
  const split = (el, unit) => {
    const parts = unit === 'char' ? [...el.textContent] : el.textContent.trim().split(/\s+/);
    el.textContent = '';
    parts.forEach((p, i) => {
      const s = document.createElement('span');
      s.textContent = p === ' ' ? '\u00A0' : p;
      s.style.setProperty('--d', `${i * (unit === 'char' ? 42 : 90)}ms`);
      el.append(s);
      if (unit === 'word') el.append(document.createTextNode(' '));
    });
  };

  $$('[data-split]').forEach(el => {
    const unit = el.dataset.split;
    split(el, unit);
    if (unit === 'char') {
      $$('span', el).forEach((s, i) => (s.style.transitionDelay = `${900 + i * 42}ms`));
    }
  });

  /* ── preloader ────────────────────────────────────────────────────── */
  const loader   = $('#loader');
  const fill     = $('#loaderFill');
  const num      = $('#loaderNum');
  const word     = $('#loaderWord');

  if (word) {
    const txt = word.textContent;
    word.textContent = '';
    [...txt].forEach((ch, i) => {
      const s = document.createElement('span');
      s.textContent = ch;
      s.style.animationDelay = `${200 + i * 55}ms`;
      word.append(s);
    });
  }

  const reveal = () => {
    document.documentElement.classList.add('is-ready');
    document.body.classList.remove('is-locked');
    loader?.classList.add('is-done');
    setTimeout(() => loader?.remove(), 1100);
  };

  if (calm) {
    reveal();
  } else {
    document.body.classList.add('is-locked');
    let pct = 0, done = false;
    const finish = () => {
      if (done) return;
      done = true;
      pct = 100;
      if (fill) fill.style.width = '100%';
      if (num) num.textContent = '100';
      setTimeout(reveal, 420);
    };
    const tick = setInterval(() => {
      if (done) return clearInterval(tick);
      pct = Math.min(96, pct + Math.random() * 11);
      if (fill) fill.style.width = pct + '%';
      if (num) num.textContent = String(Math.floor(pct)).padStart(3, '0');
    }, 110);

    window.addEventListener('load', () => setTimeout(finish, 500));
    setTimeout(finish, 3400);                 // never hold the visitor hostage
  }

  /* ── scroll-linked: progress, grade, header, parallax ─────────────── */
  const grade    = $('#grade');
  const bar      = $('#progressFill');
  const head     = $('.head');
  const heroIn   = $('.hero__inner');
  const ghost    = $('.doctrine__ghost');
  let lastY = 0;

  const onScroll = () => {
    const y   = window.scrollY;
    const vh  = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;

    if (bar) bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';

    if (grade) {
      const t = Math.min(1, y / (vh * 1.5));
      grade.style.opacity = 1 - Math.pow(1 - t, 2.2) * 0.28 + Math.pow(t, 1.4) * 0.34;
    }

    if (heroIn && y <= vh) {
      const p = y / vh;
      heroIn.style.opacity   = Math.max(0, 1 - p * 1.45);
      heroIn.style.transform = `translate3d(0,${p * 60}px,0)`;
    }

    if (ghost) {
      const r = ghost.parentElement.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) {
        ghost.style.transform = `translate(-50%,-50%) translateY(${(vh / 2 - (r.top + r.height / 2)) * 0.09}px)`;
      }
    }

    if (head) head.classList.toggle('is-hidden', y > vh * 0.75 && y > lastY);
    lastY = y;
  };

  if (!calm) {
    let queued = false;
    addEventListener('scroll', () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { onScroll(); queued = false; });
    }, { passive: true });
    addEventListener('resize', onScroll, { passive: true });
    onScroll();
  }

  /* ── reveals ──────────────────────────────────────────────────────── */
  const targets = $$('[data-reveal], .creed__line');
  if (calm || !('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        obs.unobserve(e.target);
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });

    targets.forEach(el => io.observe(el));

    // stagger siblings inside a group
    $$('.tenets, .about__grid').forEach(group =>
      $$('[data-reveal]', group).forEach((el, i) => el.style.setProperty('--d', `${i * 110}ms`))
    );
  }

  /* ── marquee: duplicate the set so the loop is seamless ───────────── */
  const track = $('#bandTrack');
  if (track && !calm) {
    const set = track.firstElementChild;
    const w = set.getBoundingClientRect().width || 600;
    let n = Math.max(2, Math.ceil((window.innerWidth * 2) / w));
    if (n % 2) n += 1;                       // even, so -50% lands on a seam
    for (let i = 1; i < n; i++) track.append(set.cloneNode(true));
  }

  /* ── cursor ───────────────────────────────────────────────────────── */
  const cursor = $('#cursor');
  if (cursor && fine && !calm) {
    const ring = $('.cursor__ring', cursor);
    const dot  = $('.cursor__dot', cursor);
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;

    addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      cursor.classList.add('is-on');
      dot.style.transform = `translate3d(${mx}px,${my}px,0) translate(-50%,-50%)`;
    }, { passive: true });

    addEventListener('mouseout', e => { if (!e.relatedTarget) cursor.classList.remove('is-on'); });

    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    })();

    const hot = 'a, button, .tenet, .band';
    document.addEventListener('mouseover', e =>
      cursor.classList.toggle('is-hot', !!e.target.closest(hot))
    );
  }

  /* ── magnetic buttons ─────────────────────────────────────────────── */
  if (fine && !calm) {
    $$('.btn').forEach(btn => {
      btn.addEventListener('mousemove', e => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.16;
        const y = (e.clientY - r.top - r.height / 2) * 0.28;
        btn.style.transform = `translate(${x}px,${y}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  }

  /* ── copy address ─────────────────────────────────────────────────── */
  const ADDRESS = 'kronenterprise@outlook.com';
  const copyBtn = $('#copyBtn');
  const toast   = $('#toast');

  const say = msg => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-up');
    clearTimeout(say._t);
    say._t = setTimeout(() => toast.classList.remove('is-up'), 2600);
  };

  copyBtn?.addEventListener('click', async () => {
    const label = $('.btn__label', copyBtn);
    try {
      await navigator.clipboard.writeText(ADDRESS);
    } catch {
      const t = document.createElement('textarea');
      t.value = ADDRESS;
      t.setAttribute('readonly', '');
      t.style.cssText = 'position:fixed;opacity:0';
      document.body.append(t);
      t.select();
      try { document.execCommand('copy'); } catch { say('Copy failed — select the address'); t.remove(); return; }
      t.remove();
    }
    copyBtn.classList.add('is-copied');
    label.textContent = 'Address copied';
    say('Address copied');
    setTimeout(() => {
      copyBtn.classList.remove('is-copied');
      label.textContent = copyBtn.dataset.label;
    }, 2600);
  });

  /* ── anchor scrolling with header offset ──────────────────────────── */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id === '#' || id.length < 2) return;
      const t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      const top = t.getBoundingClientRect().top + window.scrollY - 64;
      window.scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
      history.replaceState(null, '', id);
    });
  });
})();
