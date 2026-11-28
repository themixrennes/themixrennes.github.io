// The Mix — version 2 : intro, révélations GSAP, sélecteur de produits, défilement horizontal,
// carte avec aperçu photo, commande, ouvert/fermé. Sans GSAP ou en mouvement réduit, tout reste visible et utilisable.
(() => {
  const d = document;
  const root = d.documentElement;
  const M = window.MIX || {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const saveData = navigator.connection?.saveData;
  const G = window.gsap;
  const ST = window.ScrollTrigger;
  const motion = !!(G && ST && !reduce);

  // ---------- Intro (première visite) ----------
  const endIntro = () => { root.classList.remove('intro'); try { sessionStorage.setItem('mix-intro', '1'); } catch (e) {} };
  const loader = d.querySelector('.loader');
  const introOn = root.classList.contains('intro');
  if (introOn && motion) {
    G.to(loader, { yPercent: -100, duration: .8, ease: 'power4.inOut', delay: 1.1, onComplete: endIntro });
  } else endIntro();

  // ---------- Défilement doux ----------
  let lenis = null;
  if (motion && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ST.update);
    G.ticker.add((t) => lenis.raf(t * 1000));
    G.ticker.lagSmoothing(0);
    d.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const el = d.querySelector(a.getAttribute('href'));
      if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -70 }); }
    }));
  }

  // ---------- Fenêtre de commande ----------
  const sheet = d.getElementById('order');
  d.addEventListener('click', (e) => {
    const t = e.target.closest('[data-order]');
    if (t && sheet?.showModal) { e.preventDefault(); sheet.showModal(); lenis?.stop(); }
    if (e.target.closest('[data-sheet-close]') || e.target === sheet) sheet.close();
  });
  sheet?.addEventListener('close', () => lenis?.start());

  // ---------- Menu mobile ----------
  const burger = d.querySelector('[data-burger]');
  const drawer = d.getElementById('drawer');
  const setDrawer = (open) => { burger.setAttribute('aria-expanded', String(open)); burger.querySelector('.sr').textContent = open ? M.menuClose : M.menuOpen; drawer.hidden = !open; };
  burger?.addEventListener('click', () => setDrawer(drawer.hidden));
  drawer?.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) setDrawer(false); });
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer && !drawer.hidden) setDrawer(false); });

  // ---------- Navigation : se cache en descendant, revient en remontant ----------
  const nav = d.querySelector('[data-nav]');
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    nav.classList.toggle('is-hidden', y > 600 && y > lastY && drawer.hidden);
    lastY = y;
  }, { passive: true });

  // ---------- Vidéos : chargées et lues seulement à l'écran ----------
  if (innerWidth >= 900) d.querySelectorAll('video[data-wide]').forEach((v) => { v.dataset.src = v.dataset.wide; v.poster = v.dataset.widePoster; });
  if (!reduce && !saveData && 'IntersectionObserver' in window) {
    const vo = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else if (v.src) v.pause();
    }), { rootMargin: '300px 0px' });
    d.querySelectorAll('video[data-src]').forEach((v) => vo.observe(v));
  }

  // ---------- Sélecteur « Choisissez votre camp » ----------
  const pick = d.querySelector('.pick');
  const tabs = [...d.querySelectorAll('[data-pick]')];
  const panels = [...d.querySelectorAll('.pick__panel')];
  let cur = 0;
  const show = (i, focus) => {
    if (i === cur) return;
    const from = panels[cur], to = panels[i];
    tabs.forEach((t, k) => { const on = k === i; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    pick.dataset.theme = to.dataset.theme;
    const dir = i > cur ? 1 : -1;
    cur = i;
    if (focus) tabs[i].focus();
    if (!motion) { from.hidden = true; to.hidden = false; return; }
    G.killTweensOf([from, to, '.pick__plate', '.pick__copy > *', '.pick__tags li', '.pick__price']);
    G.to(from, { autoAlpha: 0, duration: .25, onComplete: () => { from.hidden = true; G.set(from, { clearProps: 'all' }); } });
    to.hidden = false;
    const tl = G.timeline({ delay: .2 });
    tl.from(to.querySelector('.pick__plate'), { rotate: dir * 90, scale: .6, autoAlpha: 0, duration: .9, ease: 'back.out(1.4)' })
      .from(to.querySelector('.pick__price'), { scale: 0, rotate: -60, duration: .6, ease: 'back.out(2)' }, '-=.45')
      .from(to.querySelectorAll('.pick__copy > *'), { y: 30, autoAlpha: 0, stagger: .06, duration: .6, ease: 'power3.out' }, .1)
      .from(to.querySelectorAll('.pick__tags li'), { scale: .6, autoAlpha: 0, stagger: .05, duration: .4, ease: 'back.out(2)' }, .35);
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(i));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); show((cur + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length, true); }
    });
  });

  // ---------- Filtre de la carte ----------
  const bar = d.querySelector('[data-filters]');
  if (bar) {
    bar.hidden = false;
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('[data-filter]');
      if (!b) return;
      const f = b.dataset.filter;
      bar.querySelectorAll('[data-filter]').forEach((x) => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
      const blocks = [...d.querySelectorAll('[data-cat-block]')];
      blocks.forEach((c) => { c.hidden = f !== 'all' && c.dataset.catBlock !== f; });
      if (motion) G.from(blocks.filter((c) => !c.hidden).flatMap((c) => [...c.querySelectorAll('.row')]).slice(0, 14), { y: 16, autoAlpha: 0, stagger: .025, duration: .4, ease: 'power2.out' });
      ST?.refresh();
      const top = d.getElementById('carte').getBoundingClientRect().top + scrollY - 70;
      if (scrollY > top + 300) lenis ? lenis.scrollTo(top) : scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  // ---------- Aperçu photo qui suit le curseur (ordinateur) ----------
  const peek = d.querySelector('.peek');
  if (peek && fine && !reduce) {
    const pimg = peek.querySelector('img');
    let x = 0, y = 0, px = 0, py = 0, raf = 0;
    const loop = () => { px += (x - px) * .18; py += (y - py) * .18; peek.style.transform = `translate(${px + 48}px, ${py - 130}px)`; raf = requestAnimationFrame(loop); };
    d.querySelector('[data-menu]').addEventListener('pointermove', (e) => {
      x = e.clientX; y = e.clientY;
      const r = e.target.closest('.row[data-img]');
      if (r) { if (pimg.dataset.src !== r.dataset.img) { pimg.src = r.dataset.img; pimg.dataset.src = r.dataset.img; } peek.classList.add('is-on'); if (!raf) { px = x; py = y; loop(); } }
      else peek.classList.remove('is-on');
    });
    d.querySelector('[data-menu]').addEventListener('pointerleave', () => { peek.classList.remove('is-on'); cancelAnimationFrame(raf); raf = 0; });
  }

  // ---------- Avis : pause du défilement ----------
  const belt = d.querySelector('[data-belt]');
  const bt = d.querySelector('[data-belt-toggle]');
  bt?.addEventListener('click', () => {
    const p = bt.getAttribute('aria-pressed') !== 'true';
    bt.setAttribute('aria-pressed', String(p));
    belt.classList.toggle('is-paused', p);
    bt.querySelector('.sr').textContent = p ? bt.dataset.play : bt.dataset.pause;
  });

  // ---------- Barre d'action mobile ----------
  const mbar = d.querySelector('[data-bar]');
  const hero = d.querySelector('.hero');
  if (mbar && hero && 'IntersectionObserver' in window) new IntersectionObserver(([en]) => mbar.classList.toggle('is-on', !en.isIntersecting)).observe(hero);

  // ---------- Ouvert / fermé (heure de Paris) ----------
  const openEl = d.querySelector('[data-open]');
  if (openEl && M.hours) {
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
    const day = now.getDay(), mins = now.getHours() * 60 + now.getMinutes();
    const toMin = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
    const fmt = (s) => (M.lang === 'fr' ? s.replace(':', 'h') : s);
    d.querySelector(`.hours tr[data-day="${day}"]`)?.classList.add('is-today');
    const slot = M.hours.find((h) => h.day === day)?.slots.find(([a, b]) => mins >= toMin(a) && mins < toMin(b));
    if (slot) openEl.textContent = M.open.replace('{h}', fmt(slot[1]));
    else {
      let txt = M.closedNow;
      for (let i = 0; i < 7; i++) {
        const dd = (day + i) % 7;
        const s = M.hours.find((x) => x.day === dd)?.slots.find(([a]) => i > 0 || toMin(a) > mins);
        if (s) { txt = M.opens.replace('{d}', i === 0 ? M.today : M.days[dd].toLowerCase()).replace('{h}', fmt(s[0])); break; }
      }
      openEl.textContent = txt; openEl.classList.add('is-closed');
    }
    openEl.hidden = false;
  }

  if (!motion) return;
  G.registerPlugin(ST);

  // ---------- Hero : lignes qui montent, puis le reste ----------
  const heroTl = G.timeline({ delay: introOn ? 1.55 : .1 });
  heroTl.from('.hero .line__i', { yPercent: 110, duration: 1.1, stagger: .1, ease: 'power4.out' })
    .from('[data-hero]', { y: 24, autoAlpha: 0, duration: .8, stagger: .08, ease: 'power3.out' }, '-=.7')
    .from('.stamp', { scale: 0, rotate: -120, duration: .9, ease: 'back.out(1.8)' }, '-=.6')
    .from('.marquee--hero', { yPercent: 100, duration: .7, ease: 'power3.out' }, '-=.8');
  G.to('.hero__bg video', { scale: 1.15, yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  G.to('.stamp', { rotate: 200, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // ---------- Titres : mots qui montent à l'entrée de leur section ----------
  d.querySelectorAll('.h2').forEach((h) => {
    const ws = h.querySelectorAll('.w__i');
    if (ws.length) G.from(ws, { yPercent: 110, duration: .9, stagger: .06, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
  });

  // ---------- Sélecteur : entrée de l'assiette ----------
  G.from('.pick__panel.is-on .pick__plate', { rotate: -60, scale: .7, autoAlpha: 0, duration: 1.1, ease: 'back.out(1.3)', scrollTrigger: { trigger: '.pick__stage', start: 'top 75%' } });

  // ---------- La maison : défilement horizontal épinglé (≥ 1000 px) ----------
  const mm = G.matchMedia();
  mm.add('(min-width: 1000px)', () => {
    root.classList.add('is-hpin');
    const track = d.querySelector('.house__track');
    const dist = () => track.scrollWidth - innerWidth;
    const tw = G.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.house', pin: '.house__pin', start: 'top top', end: () => '+=' + dist(), scrub: .8, invalidateOnRefresh: true } });
    G.to('.house__bar span', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.house', start: 'top top', end: () => '+=' + dist(), scrub: true } });
    d.querySelectorAll('.house__card').forEach((c) => {
      G.from(c.querySelector('.house__n'), { yPercent: 60, autoAlpha: 0, duration: .6, ease: 'power3.out', scrollTrigger: { trigger: c, containerAnimation: tw, start: 'left 75%' } });
    });
    return () => root.classList.remove('is-hpin');
  });

  // ---------- Poulet rôti : l'image grossit en entrant ----------
  G.from('.roti__img', { scale: .7, rotate: -20, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.roti', start: 'top 70%' } });

  // ---------- Note : compteur ----------
  const sn = d.querySelector('[data-count]');
  if (sn) {
    const target = +sn.dataset.count, o = { v: 0 };
    G.to(o, { v: target, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: sn, start: 'top 85%' }, onUpdate: () => { sn.textContent = o.v.toFixed(1).replace('.', sn.dataset.dec); } });
  }

  // ---------- Dernier appel : le titre glisse ----------
  G.from('.end__h span', { xPercent: (i) => (i ? 12 : -12), autoAlpha: 0, duration: 1, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.end', start: 'top 70%' } });

  // ---------- Boutons aimantés (ordinateur) ----------
  if (fine) d.querySelectorAll('.magnet').forEach((b) => {
    const xTo = G.quickTo(b, 'x', { duration: .4, ease: 'power3' }), yTo = G.quickTo(b, 'y', { duration: .4, ease: 'power3' });
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * .25); yTo((e.clientY - r.top - r.height / 2) * .35); });
    b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });

  addEventListener('load', () => ST.refresh());
})();
