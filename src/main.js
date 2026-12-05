// The Mix — version 3 : loader « shawarma qui se roule » (CSS), défilement doux, commande,
// carte par catégorie, badges « ce qui fait la différence », ouvert/fermé, révélations GSAP.
// Sans JavaScript, sans GSAP ou en mouvement réduit, tout reste visible et utilisable.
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
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];

  // ---------- Loader (une fois par session) : l'animation est en CSS, on la retire à la fin ----------
  const introOn = root.classList.contains('intro');
  const endIntro = () => { root.classList.remove('intro'); try { sessionStorage.setItem('mix-roll', '1'); } catch (e) {} };
  if (introOn) {
    const loader = $('.loader');
    loader?.addEventListener('animationend', (e) => { if (e.animationName === 'loaderOut') endIntro(); });
    setTimeout(endIntro, 3600);
    loader?.addEventListener('click', endIntro);
  }
  const heroDelay = introOn ? 2.75 : .1;

  // ---------- Défilement doux ----------
  let lenis = null;
  if (motion && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ST.update);
    G.ticker.add((t) => lenis.raf(t * 1000));
    G.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const el = id.length > 1 && d.querySelector(id);
      if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -(parseInt(getComputedStyle(root).scrollPaddingTop) || 90) }); }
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
  const burger = $('[data-burger]');
  const drawer = d.getElementById('drawer');
  const setDrawer = (open) => { burger.setAttribute('aria-expanded', String(open)); $('.sr', burger).textContent = open ? M.menuClose : M.menuOpen; drawer.hidden = !open; };
  burger?.addEventListener('click', () => setDrawer(drawer.hidden));
  drawer?.addEventListener('click', (e) => { if (e.target.closest('a')) setDrawer(false); });
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer && !drawer.hidden) { setDrawer(false); burger.focus(); } });

  // ---------- Navigation : contour quand elle colle, se cache en descendant ----------
  const nav = $('[data-nav]');
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle('is-stuck', y > 50);
    // seuil de 12 px : les petits rebonds du doigt ne font plus clignoter la barre
    if (Math.abs(y - lastY) < 12 && y > 50) return;
    nav.classList.toggle('is-hidden', y > 700 && y > lastY && drawer.hidden);
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Vidéos : chargées et lues seulement quand elles sont à l'écran ----------
  const playable = !reduce && !saveData && 'IntersectionObserver' in window;
  const vo = playable && new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting) { if (!v.src) v.src = v.dataset.src; if (!v.closest('[data-swap]') || v.classList.contains('is-on')) v.play().catch(() => {}); } else if (v.src) v.pause();
  }), { rootMargin: '200px 0px' });
  if (vo) $$('video[data-src]').forEach((v) => vo.observe(v));

  // ---------- Haut de page : la broche shawarma et les poulets rôtis en alternance ----------
  const swap = $('[data-swap]');
  if (swap && playable) {
    const vids = $$('video', swap);
    let k = 0;
    vids.forEach((v) => { if (!v.src) v.src = v.dataset.src; });
    vids[0].play().catch(() => {});
    setInterval(() => {
      if (document.hidden) return;
      const next = vids[(k + 1) % vids.length];
      next.currentTime = 0; next.play().catch(() => {});
      vids[k].classList.remove('is-on'); next.classList.add('is-on');
      const prev = vids[k]; setTimeout(() => prev.pause(), 1100);
      k = (k + 1) % vids.length;
    }, 6000);
  }

  // ---------- Onglets accessibles (flèches gauche/droite) ----------
  const tabs = (list, onShow) => {
    const btns = $$('[role="tab"]', list);
    const select = (i, focus) => {
      btns.forEach((b, k) => {
        const on = k === i;
        b.classList.toggle('is-on', on); b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
        d.getElementById(b.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) btns[i].focus();
      onShow?.(d.getElementById(btns[i].getAttribute('aria-controls')));
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => select(i));
      b.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const cur = btns.findIndex((x) => x.getAttribute('aria-selected') === 'true');
        select((cur + (e.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length, true);
      });
    });
  };

  // ---------- La carte : rails par catégorie, flèches et compteur (la barre de défilement est masquée) ----------
  const railNav = $('[data-rail-nav]');
  const count = $('[data-rail-count]');
  let curRail = $('.rail:not([hidden]) .rail__track');
  const updNav = () => {
    if (!railNav || !curRail) return;
    const max = curRail.scrollWidth - curRail.clientWidth - 2;
    railNav.hidden = max <= 0;
    const pos = Math.abs(curRail.scrollLeft);
    $('[data-rail-prev]', railNav).disabled = pos <= 2;
    $('[data-rail-next]', railNav).disabled = pos >= max;
    const cards = $$('.dish', curRail), w = cards[0]?.getBoundingClientRect().width || 1;
    const gap = parseFloat(getComputedStyle(curRail).columnGap) || 0;
    const first = Math.round(Math.abs(curRail.scrollLeft) / (w + gap)) + 1;
    const shown = Math.max(1, Math.round((curRail.clientWidth + gap) / (w + gap)));
    if (count) count.textContent = `${first}–${Math.min(cards.length, first + shown - 1)} / ${cards.length}`;
  };
  const tabList = $('[data-tabs]');
  if (tabList) {
    tabs(tabList, (panel) => {
      curRail = $('.rail__track', panel);
      curRail.scrollLeft = 0;
      updNav();
      if (!reduce) { panel.classList.toggle('is-in', false); void panel.offsetWidth; panel.classList.toggle('is-in', true); }
    });
    $$('.rail__track').forEach((r) => r.addEventListener('scroll', () => { if (r === curRail) updNav(); }, { passive: true }));
    railNav?.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn || !curRail) return;
      const rtl = getComputedStyle(curRail).direction === 'rtl';
      curRail.scrollBy({ left: curRail.clientWidth * (btn.hasAttribute('data-rail-prev') ? -1 : 1) * (rtl ? -1 : 1), behavior: reduce ? 'auto' : 'smooth' });
    });
    addEventListener('resize', updNav);
    updNav();
  }

  // ---------- Page carte : catégorie active dans la barre de saut ----------
  const jump = $('.jump');
  if (jump && 'IntersectionObserver' in window) {
    const links = $$('a', jump);
    const inner = $('.jump__in', jump);
    // la barre se colle exactement sous l'en-tête, quelle que soit sa hauteur réelle
    const navH = () => d.documentElement.style.setProperty('--navreal', nav.offsetHeight + 'px');
    addEventListener('resize', navH); navH();
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => {
        const on = a.getAttribute('href') === '#' + en.target.id;
        a.classList.toggle('is-on', on);
        // défilement horizontal de la barre seulement : scrollIntoView coupait le défilement de la page sur mobile
        if (on) inner.scrollTo({ left: a.offsetLeft - (inner.clientWidth - a.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
      });
    }), { rootMargin: '-35% 0px -60% 0px' });
    $$('.mcat').forEach((s) => io.observe(s));
  }

  // ---------- Visionneuse : un clic sur une photo l'agrandit (page traiteur) ----------
  const lb = d.getElementById('lb');
  if (lb?.showModal) {
    const lbImg = $('.lb__img', lb), lbCap = $('.lb__cap', lb), lbDl = $('.lb__dl', lb);
    let opener = null;
    d.addEventListener('click', (e) => {
      const z = e.target.closest('[data-zoom]');
      if (!z) return;
      opener = z;
      lbImg.src = z.dataset.src; lbImg.alt = z.dataset.caption || '';
      lbCap.textContent = z.dataset.caption || '';
      lbDl.hidden = !z.dataset.dl;
      if (z.dataset.dl) { lbDl.href = z.dataset.dl; $('span', lbDl).textContent = z.dataset.dlLabel || 'PDF'; }
      lb.classList.toggle('lb--tall', !!z.dataset.dl);
      lb.showModal(); lenis?.stop();
    });
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.closest('[data-lb-close]')) lb.close(); });
    lb.addEventListener('close', () => { lenis?.start(); lbImg.removeAttribute('src'); opener?.focus(); });
  }

  // ---------- Barre d'action mobile (après le haut de page) ----------
  const mbar = $('[data-bar]');
  const top = $('.hero') || $('.mhero');
  if (mbar && top && 'IntersectionObserver' in window) new IntersectionObserver(([en]) => mbar.classList.toggle('is-on', !en.isIntersecting)).observe(top);

  // ---------- Ouvert / fermé (heure de Paris) ----------
  const openEl = $('[data-open]');
  if (openEl && M.hours) {
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
    const day = now.getDay(), mins = now.getHours() * 60 + now.getMinutes();
    const toMin = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
    const fmt = (s) => (M.lang === 'fr' ? s.replace(':', 'h') : s);
    $(`.hours__row[data-day="${day}"]`)?.classList.add('is-today');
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

  // ---------- Haut de page : lignes du titre, badge qui tamponne, autocollants ----------
  const heroTl = G.timeline({ delay: heroDelay });
  heroTl.from('.line__i', { yPercent: 110, duration: 1, stagger: .09, ease: 'power4.out' })
    .from('[data-hero]', { y: 22, autoAlpha: 0, duration: .7, stagger: .07, ease: 'power3.out' }, '-=.65');
  if ($('[data-badge]')) {
    heroTl.from('[data-badge]', { scale: .55, rotate: -50, autoAlpha: 0, duration: 1.1, ease: 'back.out(1.5)' }, 0)
      .from('.badge-big__arc', { yPercent: -60, duration: .9, ease: 'power3.out' }, .25)
      .from('.badge-big__wave', { yPercent: 60, duration: .9, ease: 'power3.out' }, .3)
      .from('.sticker', { scale: 0, rotate: -90, duration: .7, stagger: .12, ease: 'back.out(2)' }, .7);
    G.to('[data-badge]', { rotate: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    G.to('.sticker--red', { y: -60, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    G.to('.sticker--green', { y: 40, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  // ---------- Titres : mots qui montent ----------
  $$('.h2').forEach((h) => {
    const ws = $$('.w__i', h);
    if (ws.length) G.from(ws, { yPercent: 110, duration: .85, stagger: .05, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 86%' } });
  });

  // ---------- Signatures, avis, plats : entrée en « autocollant » ----------
  const stick = (sel, trig) => { const els = $$(sel); if (els.length) G.from(els, { y: 50, rotate: (i) => (i % 2 ? 4 : -4), autoAlpha: 0, duration: .8, stagger: .1, ease: 'back.out(1.4)', scrollTrigger: { trigger: trig || els[0], start: 'top 85%' } }); };
  stick('.sig', '.sigs__grid');
  stick('.quote', '.quotes');

  // ---------- Poulet rôti ----------
  G.from('.roti__img', { scale: .6, rotate: -30, duration: 1.2, ease: 'back.out(1.3)', scrollTrigger: { trigger: '.roti', start: 'top 70%' } });
  G.from('.roti .tag', { scale: 0, rotate: -30, duration: .6, ease: 'back.out(2.5)', scrollTrigger: { trigger: '.roti', start: 'top 60%' } });

  // ---------- Ce qui fait la différence : les badges tamponnent ----------
  G.from('.diff__badge', { scale: .5, rotate: -40, autoAlpha: 0, duration: .9, stagger: .12, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.diff__grid', start: 'top 80%' } });
  G.from('.diff__n', { scale: 0, duration: .5, stagger: .12, delay: .4, ease: 'back.out(2.5)', scrollTrigger: { trigger: '.diff__grid', start: 'top 80%' } });

  // ---------- Note : compteur ----------
  const sn = $('[data-count]');
  if (sn) {
    const target = +sn.dataset.count, o = { v: 0 };
    G.to(o, { v: target, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: sn, start: 'top 85%' }, onUpdate: () => { sn.textContent = o.v.toFixed(1).replace('.', sn.dataset.dec); } });
  }

  // ---------- Dernier appel ----------
  G.from('.end__logo', { scale: 0, rotate: -180, duration: 1, ease: 'back.out(1.8)', scrollTrigger: { trigger: '.end', start: 'top 75%' } });
  G.from('.end__h span', { y: 40, autoAlpha: 0, duration: .8, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.end', start: 'top 70%' } });

  // ---------- Page carte : titre ----------
  if ($('.mhero')) G.from('.mhero .lead, .mhero .hero__cta, .back', { y: 20, autoAlpha: 0, stagger: .08, duration: .6, ease: 'power3.out', delay: .3 });

  addEventListener('load', () => ST.refresh());
})();
