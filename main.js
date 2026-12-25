/* Vyomesh Singh Bisht — portfolio motion */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeIO = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const pad = n => String(n).padStart(2, '0');

  /* ---------- text splitting ---------- */
  function splitWords(el, cls, mask) {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(' '); return; }
            const w = document.createElement('span');
            w.className = cls;
            if (mask) {
              const s = document.createElement('span');
              s.textContent = part;
              s.style.setProperty('--i', i++);
              w.append(s);
            } else {
              w.textContent = part;
            }
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
  }
  function splitChars(el) {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          [...n.textContent].forEach(ch => {
            if (/\s/.test(ch)) { frag.append(' '); return; }
            const s = document.createElement('span');
            s.className = 'ch';
            s.textContent = ch;
            s.style.setProperty('--i', i++);
            frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
  }

  const heroTitle = $('.hero-title');
  if (heroTitle) $$('.ln', heroTitle).forEach(splitChars);
  $$('.split').forEach(el => splitWords(el, 'w', true));
  const words = $('[data-words]');
  let wordEls = [], litCount = -1;
  if (words) { splitWords(words, 'sw', false); wordEls = $$('.sw', words); }

  /* ---------- hero video ---------- */
  const bg = $('#bg'), pauseBtn = $('#pause'), tc = $('#tc'), trackFill = $('.track b');
  const playBg = () => { if (bg) bg.play().catch(() => {}); };
  function syncPause() {
    if (!bg || !pauseBtn) return;
    const p = bg.paused;
    pauseBtn.textContent = p ? '▶' : 'Ⅱ';
    pauseBtn.setAttribute('aria-label', (p ? 'Play' : 'Pause') + ' background video');
  }
  if (bg) {
    bg.addEventListener('play', syncPause);
    bg.addEventListener('pause', syncPause);
    pauseBtn && pauseBtn.addEventListener('click', () => {
      delete bg.dataset.auto;
      bg.paused ? playBg() : bg.pause();
    });
    syncPause();
  }
  const timecode = t => {
    const s = Math.floor(t);
    return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(Math.floor((t % 1) * 24))}`;
  };

  /* ---------- intro: film leader countdown ---------- */
  function start() {
    root.classList.add('loaded');
    if (!reduce) playBg();
  }
  function intro() {
    let seen = false;
    try { seen = sessionStorage.getItem('vsb-intro') === '1'; sessionStorage.setItem('vsb-intro', '1'); } catch (e) { /* private mode */ }
    if (reduce || seen) { requestAnimationFrame(start); return; }
    const el = document.createElement('div');
    el.className = 'leader';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML =
      '<div class="lb lb-t"></div><div class="lb lb-b"></div>' +
      '<div class="leader-ring"><svg viewBox="0 0 200 200">' +
      '<circle class="sweep" cx="100" cy="100" r="40"/>' +
      '<circle class="ring" cx="100" cy="100" r="80"/><circle class="ring thin" cx="100" cy="100" r="93"/>' +
      '<line x1="-60" y1="100" x2="260" y2="100"/><line x1="100" y1="-60" x2="100" y2="260"/>' +
      '</svg><b>3</b></div>' +
      '<span class="lname">VSB<b>.</b> Director’s reel</span><span class="skip">Click to skip</span>';
    document.body.append(el);
    root.classList.add('is-intro');
    const num = $('.leader-ring b', el);
    let n = 3, done = false;
    const tick = setInterval(() => {
      n -= 1;
      if (n > 0) {
        num.textContent = n;
        num.animate([{ opacity: 0, transform: 'scale(1.35)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
      } else finish();
    }, 560);
    function finish() {
      if (done) return;
      done = true;
      clearInterval(tick);
      el.classList.add('out');
      root.classList.remove('is-intro');
      start();
      setTimeout(() => el.remove(), 1400);
    }
    el.addEventListener('click', finish);
    addEventListener('keydown', finish, { once: true });
  }
  intro();

  /* ---------- rotating word ---------- */
  const rot = $$('.rot span');
  if (rot.length) {
    let ri = 0;
    rot[0].classList.add('on');
    if (!reduce) setInterval(() => {
      const prev = rot[ri];
      prev.classList.remove('on');
      prev.classList.add('off');
      setTimeout(() => prev.classList.remove('off'), 900);
      ri = (ri + 1) % rot.length;
      rot[ri].classList.add('on');
    }, 2400);
  }

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  $$('.split, .reveal, .reveal-img').forEach(el => io.observe(el));

  /* ---------- marquees ---------- */
  const marquees = $$('.marquee-track').map(track => ({
    track, html: track.innerHTML, x: 0, unit: 1,
    dir: track.dataset.dir === 'right' ? 1 : -1,
    speed: parseFloat(track.dataset.speed) || .5
  }));
  function buildMarquee(m) {
    m.track.innerHTML = m.html;
    m.unit = m.track.scrollWidth || 1;
    const copies = Math.max(2, Math.ceil((innerWidth * 2) / m.unit) + 1);
    m.track.innerHTML = m.html.repeat(copies);
    m.x = m.x % m.unit;
  }
  marquees.forEach(buildMarquee);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => marquees.forEach(buildMarquee));

  /* ---------- parallax ---------- */
  const para = $$('[data-speed]').filter(el => !el.classList.contains('marquee-track')).map(el => ({
    el, ref: el.parentElement, s: parseFloat(el.dataset.speed) || 0, pan: el.classList.contains('pan')
  }));

  /* ---------- pinned worlds ---------- */
  const pin = $('.pin');
  const frames = $$('.frames img');
  const segs = $$('.segs i');
  const wIdx = $('.w-idx'), wTitle = $('.w-title');
  const prevBtn = $('#prev'), nextBtn = $('#next');
  let wActive = 0;
  function setWorld(a) {
    if (a === wActive) return;
    const dir = a > wActive ? 1 : -1;
    wActive = a;
    wIdx.textContent = pad(a + 1);
    wTitle.textContent = frames[a].dataset.title;
    if (!reduce) wTitle.animate(
      [{ transform: `translateY(${dir * 105}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 750, easing: 'cubic-bezier(.16,1,.3,1)' });
    prevBtn.disabled = a === 0;
    nextBtn.disabled = a === frames.length - 1;
  }
  function goWorld(a) {
    a = clamp(a, 0, frames.length - 1);
    const r = pin.getBoundingClientRect();
    const total = r.height - innerHeight;
    const top = scrollY + r.top + total * (a / (frames.length - 1)) + 2;
    scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  }
  if (pin && frames.length) {
    prevBtn.disabled = true;
    prevBtn.addEventListener('click', () => goWorld(wActive - 1));
    nextBtn.addEventListener('click', () => goWorld(wActive + 1));
  }

  /* ---------- header, progress, hero scroll ---------- */
  const head = $('.site-head'), prog = $('.progress b'), hero = $('.hero');
  let headY = scrollY, menuOpen = false;

  /* ---------- scroll-driven updates ---------- */
  let vh = innerHeight;
  function onScroll(y) {
    // progress
    const max = document.documentElement.scrollHeight - vh;
    if (prog) prog.style.transform = `scaleX(${max > 0 ? clamp(y / max) : 0})`;

    // header
    if (head) {
      head.classList.toggle('scrolled', y > 40);
      if (!menuOpen) {
        if (y > headY + 8 && y > vh * .6) { head.classList.add('hide'); headY = y; }
        else if (y < headY - 8) { head.classList.remove('hide'); headY = y; }
      }
    }

    // hero frame shrink
    if (hero && y < vh * 1.3) hero.style.setProperty('--hp', clamp(y / vh).toFixed(4));

    // parallax
    if (!reduce) {
      const k = innerWidth < 900 ? .5 : 1;
      para.forEach(p => {
        const r = p.ref.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        let off = (r.top + r.height / 2 - vh / 2) * p.s * k;
        if (p.pan) off = clamp(off, -r.height * .11, r.height * .11);
        p.el.style.transform = `translate3d(0,${off.toFixed(1)}px,0)`;
      });
    }

    // statement words light up
    if (words) {
      const r = words.getBoundingClientRect();
      const p = clamp((vh * .82 - r.top) / (r.height + vh * .25));
      const n = Math.round(p * wordEls.length);
      if (n !== litCount) {
        litCount = n;
        wordEls.forEach((w, i) => w.classList.toggle('lit', i < n));
      }
    }

    // worlds
    if (pin && frames.length) {
      const r = pin.getBoundingClientRect();
      const total = r.height - vh;
      if (total > 0 && r.bottom > 0 && r.top < vh) {
        const p = clamp(-r.top / total);
        const N = frames.length;
        const t = p * (N - 1);
        for (let k = 1; k < N; k++) {
          const v = clamp((t - (k - 1) - .18) / .64);
          frames[k].style.setProperty('--r', easeIO(v).toFixed(4));
        }
        segs.forEach((s, k) => s.style.setProperty('--f', clamp(p * N - k).toFixed(3)));
        setWorld(Math.min(N - 1, Math.round(t)));
      }
    }
  }

  /* ---------- cursor ---------- */
  const cursor = $('.cursor'), dot = cursor && $('span', cursor);
  let mx = -200, my = -200, cx = -200, cy = -200;
  const useCursor = fine && !reduce && cursor;
  if (useCursor) {
    root.classList.add('has-cursor');
    addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      if (cx < -100) { cx = mx; cy = my; }
      cursor.classList.add('on');
    }, { passive: true });
    document.addEventListener('pointerleave', () => cursor.classList.remove('on'));
    document.addEventListener('pointerover', e => {
      const t = e.target.closest('[data-cursor], a, button');
      const label = t && t.dataset.cursor;
      cursor.classList.toggle('label', !!label);
      cursor.classList.toggle('link', !!t && !label);
      if (label) dot.dataset.label = label;
    });
    addEventListener('pointerdown', () => cursor.classList.add('down'));
    addEventListener('pointerup', () => cursor.classList.remove('down'));
  }

  /* ---------- magnetic buttons + tilt cards ---------- */
  if (fine && !reduce) {
    $$('.magnetic').forEach(el => {
      const k = parseFloat(el.dataset.strength) || .35;
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * k).toFixed(1)}px,${((e.clientY - r.top - r.height / 2) * k).toFixed(1)}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    $$('.card').forEach(c => {
      c.addEventListener('pointerenter', () => c.classList.add('tilting'));
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        c.style.setProperty('--ry', ((px - .5) * 7).toFixed(2) + 'deg');
        c.style.setProperty('--rx', ((.5 - py) * 5).toFixed(2) + 'deg');
        c.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
        c.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      });
      c.addEventListener('pointerleave', () => {
        c.classList.remove('tilting');
        c.style.setProperty('--rx', '0deg');
        c.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------- main loop ---------- */
  let lastY = -1, vel = 0;
  function frame() {
    const y = scrollY;
    const dy = lastY < 0 ? 0 : y - lastY;
    if (y !== lastY) { onScroll(y); lastY = y; }
    vel += (dy - vel) * .12;

    if (!reduce) {
      const boost = Math.min(Math.abs(vel) * .35, 14);
      const flip = vel < -.5 ? -1 : 1;
      marquees.forEach(m => {
        m.x += m.dir * flip * (m.speed + boost);
        if (m.x <= -m.unit) m.x += m.unit;
        if (m.x > 0) m.x -= m.unit;
        m.track.style.transform = `translate3d(${m.x.toFixed(2)}px,0,0)`;
      });
    }

    if (useCursor) {
      cx += (mx - cx) * .22;
      cy += (my - cy) * .22;
      cursor.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
    }

    if (bg && !bg.paused && bg.duration) {
      if (tc) tc.textContent = timecode(bg.currentTime);
      if (trackFill) trackFill.style.width = (100 * bg.currentTime / bg.duration).toFixed(2) + '%';
    }
    requestAnimationFrame(frame);
  }
  addEventListener('resize', () => {
    vh = innerHeight;
    marquees.forEach(buildMarquee);
    lastY = -1;
  });
  requestAnimationFrame(frame);

  /* ---------- pause hero video off-screen ---------- */
  const dlg = $('#viewer');
  if (bg && hero) new IntersectionObserver(([e]) => {
    if (!e.isIntersecting && !bg.paused) { bg.pause(); bg.dataset.auto = '1'; }
    else if (e.isIntersecting && bg.dataset.auto) {
      delete bg.dataset.auto;
      if (!(dlg && dlg.open)) playBg();
    }
  }).observe(hero);

  /* ---------- viewer (stills + showreel) ---------- */
  if (dlg) {
    const vImg = $('.v-img', dlg), vVid = $('.v-vid', dlg), vCap = $('.v-cap', dlg);
    const vPrev = $('.v-prev', dlg), vNext = $('.v-next', dlg);
    const stillBtns = $$('.grid button');
    let cur = -1, resumeBg = false;

    const openDlg = () => {
      if (dlg.open) return;
      resumeBg = !!bg && !bg.paused;
      if (bg) bg.pause();
      root.classList.add('modal-open');
      dlg.showModal();
    };
    function flip(from, to) {
      const go = () => {
        const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
        if (!b.width || !b.height) return;
        to.animate([
          { transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`, borderRadius: '10px' },
          { transform: 'none', borderRadius: '10px' }
        ], { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)' });
      };
      if (to.complete && to.naturalWidth) go(); else to.addEventListener('load', go, { once: true });
    }
    function showStill(i, from) {
      cur = (i + stillBtns.length) % stillBtns.length;
      const img = $('img', stillBtns[cur]);
      vVid.pause(); vVid.hidden = true; vVid.removeAttribute('src');
      vImg.hidden = false; vPrev.hidden = false; vNext.hidden = false;
      vImg.src = img.currentSrc || img.src;
      vImg.alt = img.alt;
      vCap.textContent = `${pad(cur + 1)} / ${pad(stillBtns.length)} · ${img.alt}`;
      openDlg();
      if (reduce) return;
      if (from) flip(from, vImg);
      else vImg.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
    function showReel() {
      cur = -1;
      vImg.hidden = true; vPrev.hidden = true; vNext.hidden = true;
      vVid.hidden = false;
      vVid.src = 'media/reel.mp4';
      vVid.muted = false;
      vCap.textContent = 'Director’s reel · 00:19';
      openDlg();
      vVid.currentTime = 0;
      vVid.play().catch(() => {});
    }
    function closeDlg() {
      if (!dlg.open) return;
      if (reduce) { dlg.close(); return; }
      dlg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220 }).onfinish = () => dlg.close();
    }
    dlg.addEventListener('close', () => {
      vVid.pause();
      root.classList.remove('modal-open');
      if (resumeBg && bg && !bg.dataset.auto) playBg();
    });
    dlg.addEventListener('click', e => { if (e.target === dlg) closeDlg(); });
    $('.v-close', dlg).addEventListener('click', closeDlg);
    vPrev.addEventListener('click', () => showStill(cur - 1));
    vNext.addEventListener('click', () => showStill(cur + 1));
    dlg.addEventListener('keydown', e => {
      if (cur < 0) return;
      if (e.key === 'ArrowLeft') showStill(cur - 1);
      if (e.key === 'ArrowRight') showStill(cur + 1);
    });
    stillBtns.forEach((b, i) => b.addEventListener('click', () => showStill(i, $('img', b))));
    $$('[data-reel]').forEach(b => b.addEventListener('click', showReel));
  }

  /* ---------- mobile menu ---------- */
  const menuBtn = $('.menu-btn'), menu = $('#menu');
  function setMenu(open) {
    menuOpen = open;
    menu.classList.toggle('open', open);
    menu.inert = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    $('.sr', menuBtn).textContent = open ? 'Close menu' : 'Menu';
    root.classList.toggle('menu-open', open);
    head.classList.remove('hide');
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', () => setMenu(!menuOpen));
    $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen) setMenu(false); });
  }

  /* ---------- scroll spy ---------- */
  const navLinks = $$('.nav a');
  const spy = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));
  if (hero) new IntersectionObserver(([e]) => { if (e.isIntersecting) navLinks.forEach(a => a.classList.remove('active')); }, { rootMargin: '-45% 0px -50% 0px' }).observe(hero);

  /* ---------- footer: clock, year, copy ---------- */
  const clock = $('#clock');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
    const tickClock = () => { clock.textContent = fmt.format(new Date()) + ' IST'; };
    tickClock();
    setInterval(tickClock, 15000);
  }
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
  const copy = $('#copy');
  if (copy) copy.addEventListener('click', async () => {
    const label = $('span', copy);
    try {
      await navigator.clipboard.writeText(copy.dataset.copy);
      label.textContent = 'Copied ✓';
    } catch (e) {
      label.textContent = copy.dataset.copy;
    }
    setTimeout(() => { label.textContent = 'Copy email'; }, 2000);
  });
})();
