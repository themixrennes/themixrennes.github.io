// Version 2 du site The Mix : génère dist/ (FR) et dist/en/ (EN).
// Données : data/restaurant.json, data/menu.json, data/menu-en.json, data/images.json.
// Le contenu reste lisible sans JavaScript ; src/main.js ajoute les animations (GSAP, Lenis) et l'interactivité.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from 'node:fs';

const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const R = read('data/restaurant.json');
const MENU = read('data/menu.json');
const EN = read('data/menu-en.json');
const IMG = read('data/images.json');
const ver = (f) => createHash('sha1').update(readFileSync(f)).digest('hex').slice(0, 8);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Adresse publique du site. Quand le domaine officiel sera branché : SITE_URL=https://ledomaine.fr npm run build (ou changer ici).
const SITE = (process.env.SITE_URL || 'https://themixrennes.github.io').replace(/\/$/, '');
// Auteur du site (crédit en pied de page, balise author, données structurées).
const AUTHOR = { name: 'Adébayo Moutalabi', url: 'https://adebayo-moutalabi.github.io', github: 'https://github.com/adebayo-moutalabi' };
const OG = { src: '/og-the-mix.jpg', w: 1200, h: 630 };

const items = MENU.categories.flatMap((c) => c.items.map((i) => ({ ...i, cat: c.id })));
const byId = Object.fromEntries(items.map((i) => [i.id, i]));
const P = (id) => byId[id].price;

// ---------- Textes ----------
const T = {
  fr: {
    lang: 'fr', other: 'en', otherLabel: 'English', otherShort: 'EN', home: '/',
    title: 'The Mix · Le shawarma et les falafels faits maison de Rennes',
    desc: 'Shawarma poulet, falafels maison, grillades au feu de bois et poulet rôti, rue Saint-Hélier à Rennes. Halal. Sur place, à emporter ou livré. 4,7 sur Google.',
    skip: 'Aller au contenu', loader: 'On chauffe le pita…',
    nav: [['#incontournables', 'Nos incontournables'], ['#maison', 'La maison'], ['#carte', 'La carte'], ['#poulet-roti', 'Poulet rôti'], ['#infos', 'Venir']],
    order: 'Commander', orderLong: 'Commander maintenant', seeMenu: 'Voir la carte', call: 'Appeler',
    menuOpen: 'Ouvrir le menu', menuClose: 'Fermer le menu',
    announce: ['Nouveau', 'Le poulet rôti débarque. Tous les jours, sur commande.', 'J’en veux un'],
    heroKicker: 'Rue Saint-Hélier · Rennes',
    heroH1: ['Le shawarma', 'que Rennes', 'adore.'],
    heroLead: 'Poulet mariné tranché minute à la broche, pita fin et croustillant, toum à l’ail fait maison. Et des falafels verts à cœur. Prêt en 15 minutes.',
    heroTags: ['Halal', 'Fait maison', 'Sur place · à emporter · livré'],
    rating: (v, n) => `<b>${String(v).replace('.', ',')}/5</b> sur Google · ${n} avis`,
    marquee: ['Shawarma', 'Falafel', 'Halal', 'Fait maison', 'Feu de bois', 'Poulet rôti', 'Rue Saint-Hélier'],
    pickH2: 'Choisissez votre camp',
    pickLead: 'Quatre recettes qui font notre réputation. Choisissez-en une, elle est à vous dans 15 minutes.',
    picks: [
      { id: 'shawarma-poulet', img: 'menu/shawarma-poulet', theme: 'navy', label: 'Shawarma', name: 'Shawarma poulet', hook: 'Le classique qui ne déçoit jamais.', text: 'Pita fin passé sur la plaque jusqu’à ce qu’il croustille, poulet mariné tranché à la broche, cornichons, toum maison. Quatre ingrédients, zéro compromis.', tags: ['Pita fin', 'Poulet mariné', 'Cornichons', 'Toum maison'], btn: 'Je prends un shawarma' },
      { id: 'sandwich-falafel', img: 'menu/sandwich-falafel', theme: 'green', label: 'Falafel', name: 'Sandwich falafel', hook: 'Croustillant dehors, vert vif dedans.', text: 'Nos falafels sont façonnés ici et frits à la commande, puis roulés avec houmous, navet mariné, cornichons, sumac et tahini. Végétarien, et pourtant on ne le partage pas.', tags: ['Falafels maison', 'Houmous', 'Navet mariné', 'Sumac', 'Tahini'], btn: 'Je prends un falafel', veg: true },
      { id: 'l-authentique', img: 'menu/l-authentique', theme: 'yellow', label: 'L’authentique', name: 'L’authentique', hook: 'Le shawarma, version généreuse.', text: 'Tout ce que vous aimez dans le shawarma, avec fromage fondant, poivrons et champignons sautés. Pour les grosses faims et les jours sans regret.', tags: ['Shawarma poulet', 'Fromage', 'Poivrons', 'Champignons', 'Toum'], btn: 'Je prends l’authentique' },
      { id: 'plat-grand-grill-bbq', img: 'menu/plat-grand-grill-bbq', theme: 'red', label: 'Grand grill', name: 'Plat grand grill BBQ', hook: 'Trois brochettes, une braise.', text: 'Chiche taouk, chiche kebab et agneau grillés au feu de bois, avec salade, riz, boulgour ou frites, le pain toasté du chef et la sauce maison. L’assiette qui rassasie la table.', tags: ['Chiche taouk', 'Chiche kebab', 'Agneau', 'Feu de bois'], btn: 'Je prends le grand grill' },
    ],
    from: 'Le prix',
    houseH2: 'Ce qui fait la différence',
    house: [
      { media: 'tranche', n: '01', h: 'Des viandes préparées ici', p: 'Viandes maison et produits frais : le poulet est mariné chez nous, monté sur la broche et tranché au moment où vous commandez.' },
      { media: 'falafels', n: '02', h: 'Des falafels faits main', p: 'Pois chiches, herbes fraîches, épices. Façonnés ici, frits à la minute. C’est pour ça qu’ils sont verts à cœur.' },
      { media: 'grill', n: '03', h: 'Le feu de bois, pour de vrai', p: 'Chiche taouk, kebab, agneau : les brochettes passent sur la braise. Ce petit goût fumé ne s’imite pas.' },
      { media: 'img:feature/houmous', n: '04', h: 'Des sauces qu’on ne trouve qu’ici', p: 'Toum à l’ail, houmous au tahini, sauce The Mix. Toutes préparées maison, et disponibles en grand pot à emporter.' },
    ],
    menuH2: 'La carte',
    menuLead: 'Sandwichs, assiettes, boxes, burgers, mezzés : tout est là, avec les prix du click & collect.',
    all: 'Tout', unavailable: 'Indisponible', veg: 'Végétarien',
    prKicker: 'Nouveau',
    prH2: 'Le poulet rôti est arrivé',
    prLead: 'Doré à la broche, la peau qui craque, servi avec riz, frites, sauce à l’ail et cornichons. Préparé tous les jours : appelez, il vous attend.',
    prRing: 'Nouveau · Tous les jours · Sur commande · ',
    prTags: ['Sur place', 'À emporter', 'Tous les jours'],
    revH2: ['Ce sont nos clients', 'qui en parlent le mieux'],
    revSub: (n) => `${n} avis sur Google`,
    revAll: 'Lire tous les avis',
    pause: 'Mettre en pause le défilement des avis', play: 'Relancer le défilement des avis',
    infoH2: 'On vous attend rue Saint-Hélier',
    infoLead: 'À deux pas de la gare de Rennes. Salle accessible, service à table dans de vraies assiettes, ou à emporter en 15 minutes.',
    addrLabel: 'Adresse', hoursLabel: 'Horaires', phoneLabel: 'Téléphone', itinerary: 'Itinéraire',
    days: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
    services: ['Halal', 'Sur place', 'À emporter', 'Livraison', 'Titres-restaurant', 'Accès fauteuil roulant'],
    endH2: ['Une petite faim ?', 'On s’occupe du reste.'],
    follow: 'Suivez-nous',
    sheetH: 'Comment voulez-vous commander ?',
    sheet: [
      ['cc', 'Click & collect', 'Prêt en 15 min, à retirer rue Saint-Hélier. Prix de la carte.'],
      ['ue', 'Uber Eats', 'Livré chez vous.'],
      ['dr', 'Deliveroo', 'Livré chez vous.'],
    ],
    sheetPhone: 'Ou par téléphone', close: 'Fermer',
    footLegal: 'Horaires et prix relevés en novembre 2026, sous réserve de modification.',
    credits: 'Vidéos et certaines photos d’illustration : Pexels, Unsplash. Photos des plats : The Mix.',
    langSwitch: 'Read in English',
  },
  en: {
    lang: 'en', other: 'fr', otherLabel: 'Français', otherShort: 'FR', home: '/en/',
    title: 'The Mix · Homemade shawarma and falafel in Rennes',
    desc: 'Chicken shawarma, homemade falafel, wood-fire grills and roast chicken on rue Saint-Hélier, Rennes. Halal. Eat in, take away or delivered. 4.7 on Google.',
    skip: 'Skip to content', loader: 'Warming up the pita…',
    nav: [['#incontournables', 'Signatures'], ['#maison', 'Our kitchen'], ['#carte', 'Menu'], ['#poulet-roti', 'Roast chicken'], ['#infos', 'Visit']],
    order: 'Order', orderLong: 'Order now', seeMenu: 'See the menu', call: 'Call',
    menuOpen: 'Open the menu', menuClose: 'Close the menu',
    announce: ['New', 'Roast chicken has landed. Every day, order ahead.', 'I want one'],
    heroKicker: 'Rue Saint-Hélier · Rennes',
    heroH1: ['The shawarma', 'Rennes', 'loves.'],
    heroLead: 'Marinated chicken sliced fresh off the spit, thin crispy pita, homemade garlic toum. And falafels that are green inside. Ready in 15 minutes.',
    heroTags: ['Halal', 'Homemade', 'Eat in · take away · delivered'],
    rating: (v, n) => `<b>${v}/5</b> on Google · ${n} reviews`,
    marquee: ['Shawarma', 'Falafel', 'Halal', 'Homemade', 'Wood fire', 'Roast chicken', 'Rue Saint-Hélier'],
    pickH2: 'Pick your side',
    pickLead: 'Four recipes that made our name. Pick one, it’s yours in 15 minutes.',
    picks: [
      { id: 'shawarma-poulet', img: 'menu/shawarma-poulet', theme: 'navy', label: 'Shawarma', name: 'Chicken shawarma', hook: 'The classic that never lets you down.', text: 'Thin pita pressed until it crisps, marinated chicken sliced off the spit, pickles, homemade toum. Four ingredients, no compromise.', tags: ['Thin pita', 'Marinated chicken', 'Pickles', 'Homemade toum'], btn: 'I’ll have a shawarma' },
      { id: 'sandwich-falafel', img: 'menu/sandwich-falafel', theme: 'green', label: 'Falafel', name: 'Falafel wrap', hook: 'Crispy outside, bright green inside.', text: 'Our falafels are shaped here and fried to order, then rolled with hummus, pickled turnip, pickles, sumac and tahini. Vegetarian, and still not for sharing.', tags: ['Homemade falafel', 'Hummus', 'Pickled turnip', 'Sumac', 'Tahini'], btn: 'I’ll have a falafel', veg: true },
      { id: 'l-authentique', img: 'menu/l-authentique', theme: 'yellow', label: 'L’authentique', name: 'L’authentique', hook: 'Shawarma, the generous edition.', text: 'Everything you love about our shawarma, plus melting cheese, sautéed peppers and mushrooms. For big appetites and no-regret days.', tags: ['Chicken shawarma', 'Cheese', 'Peppers', 'Mushrooms', 'Toum'], btn: 'I’ll have l’authentique' },
      { id: 'plat-grand-grill-bbq', img: 'menu/plat-grand-grill-bbq', theme: 'red', label: 'Grand grill', name: 'Grand BBQ grill plate', hook: 'Three skewers, one fire.', text: 'Shish taouk, shish kebab and lamb grilled over a wood fire, with salad, rice, bulgur or fries, the chef’s toasted bread and house sauce. The plate that feeds the table.', tags: ['Shish taouk', 'Shish kebab', 'Lamb', 'Wood fire'], btn: 'I’ll have the grand grill' },
    ],
    from: 'Price',
    houseH2: 'What makes the difference',
    house: [
      { media: 'tranche', n: '01', h: 'Meat prepared here', p: 'Homemade meat and fresh produce: the chicken is marinated in our kitchen, stacked on the spit and sliced the moment you order.' },
      { media: 'falafels', n: '02', h: 'Hand-made falafel', p: 'Chickpeas, fresh herbs, spices. Shaped here, fried to order. That’s why they’re green inside.' },
      { media: 'grill', n: '03', h: 'A real wood fire', p: 'Shish taouk, kebab, lamb: the skewers go over the embers. That smoky taste can’t be faked.' },
      { media: 'img:feature/houmous', n: '04', h: 'Sauces you only find here', p: 'Garlic toum, tahini hummus, The Mix sauce. All made in-house, and sold in large pots to take home.' },
    ],
    menuH2: 'The menu',
    menuLead: 'Sandwiches, plates, boxes, burgers, mezze: it’s all here, at click & collect prices.',
    all: 'All', unavailable: 'Unavailable', veg: 'Vegetarian',
    prKicker: 'New',
    prH2: 'Roast chicken is here',
    prLead: 'Golden from the spit, crackling skin, served with rice, fries, garlic sauce and pickles. Made every day: give us a call and it’ll be waiting.',
    prRing: 'New · Every day · Order ahead · ',
    prTags: ['Eat in', 'Take away', 'Every day'],
    revH2: ['Our customers', 'say it best'],
    revSub: (n) => `${n} reviews on Google`,
    revAll: 'Read all the reviews',
    pause: 'Pause the scrolling reviews', play: 'Play the scrolling reviews',
    infoH2: 'Find us on rue Saint-Hélier',
    infoLead: 'A short walk from Rennes station. Accessible dining room, table service on real plates, or take away in 15 minutes.',
    addrLabel: 'Address', hoursLabel: 'Opening hours', phoneLabel: 'Phone', itinerary: 'Directions',
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    services: ['Halal', 'Eat in', 'Take away', 'Delivery', 'Meal vouchers', 'Wheelchair access'],
    endH2: ['Feeling peckish?', 'We’ll handle the rest.'],
    follow: 'Follow us',
    sheetH: 'How would you like to order?',
    sheet: [
      ['cc', 'Click & collect', 'Ready in 15 min, pick up on rue Saint-Hélier. Menu prices.'],
      ['ue', 'Uber Eats', 'Delivered to your door.'],
      ['dr', 'Deliveroo', 'Delivered to your door.'],
    ],
    sheetPhone: 'Or by phone', close: 'Close',
    footLegal: 'Hours and prices noted in November 2026, subject to change.',
    credits: 'Videos and some illustration photos: Pexels, Unsplash. Dish photos: The Mix.',
    langSwitch: 'Lire en français',
  },
};

// ---------- Aides ----------
const name = (it, L) => (L === 'en' ? EN.items[it.id]?.[0] : null) || it.name;
const descr = (it, L) => (L === 'en' ? EN.items[it.id]?.[1] : it.description) || '';
const catName = (c, L) => (L === 'en' ? EN.categories[c.id] : null) || c.name;
const price = (n, L) => (n == null ? '' : L === 'en' ? '€' + n.toFixed(2) : n.toFixed(2).replace('.', ',') + ' €');
const img = (key, alt, { cls = '', sizes = '', eager = false } = {}) => {
  const s = IMG[key];
  if (!s) return '';
  return `<img${cls ? ` class="${cls}"` : ''} src="/img/${key}.webp" alt="${esc(alt)}" width="${s[0]}" height="${s[1]}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${sizes ? ` sizes="${sizes}"` : ''}>`;
};
const VEG = new Set(['houmous', 'baba-ghanouj', 'salade-mediterraneenne', 'halloumi-sticks', 'salade-tzatziki', 'falafels', 'legumes-marines', 'feuilles-de-vigne', 'sandwich-falafel', 'sandwich-halloumi-grec', 'box-falafel', 'halloumi-vege', 'plat-falafel', 'mezze-vegetalien', 'frites']);
const addr = `${R.address.street}, ${R.address.postalCode} ${R.address.city}`;
const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('The Mix, ' + addr)}`;
const reviewsUrl = 'https://www.google.com/maps/place/The+Mix/@48.1071901,-1.6715869,17z/data=!4m8!3m7!1s0x480edfb4d9740001:0x4ac54449427bde7b!8m2!3d48.1071901!4d-1.6715869!9m1!1b1';

const icon = {
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5 9 3l1.6 4-2 1.4a11 11 0 0 0 7 7l1.4-2 4 1.6-.5 2.4a2 2 0 0 1-2 1.6A16 16 0 0 1 3 5.5a2 2 0 0 1 1.6-2z" fill="currentColor"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.4 7-12a7 7 0 1 0-14 0c0 5.6 7 12 7 12z" fill="currentColor"/><circle cx="12" cy="10" r="2.6" fill="#14213D"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" fill="currentColor"/></svg>',
  bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.3" fill="currentColor"/></svg>',
  tt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3h3a4.5 4.5 0 0 0 4 4v3a7.5 7.5 0 0 1-4-1.2V15a6 6 0 1 1-6-6v3.2A2.8 2.8 0 1 0 14 15z" fill="currentColor"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4C9 4 4 9.5 4 16c0 1.4.3 2.6.7 3.6C6 12 11 9 15 8c-4 2-7.5 5.6-8.8 11.2 1 .5 2.3.8 3.8.8C16.5 20 20 14 20 4z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14l12-7z" fill="currentColor"/></svg>',
  spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="currentColor"/></svg>',
};
const video = (n, label, cls = '') => `<video class="vid ${cls}" data-src="/video/${n}.mp4" poster="/video/${n}.jpg" muted loop playsinline preload="none" aria-label="${esc(label)}"></video>`;
const split = (s) => esc(s).split(' ').map((w) => `<span class="w"><span class="w__i">${w}</span></span>`).join(' ');

const hoursRows = (t) => [1, 2, 3, 4, 5, 6, 0].map((d) => {
  const h = R.hours.find((x) => x.day === d);
  const txt = h?.slots.length ? h.slots.map(([a, b]) => `${a.replace(':', 'h')} – ${b.replace(':', 'h')}`).join(' · ') : '—';
  return `<tr data-day="${d}"><th scope="row">${t.days[d]}</th><td>${txt}</td></tr>`;
}).join('');

const row = (it, L, t) => {
  const has = IMG['menu/' + it.id];
  return `
        <li class="row" data-cat="${it.cat}"${has ? ` data-img="/img/menu/${it.id}.webp"` : ''}>
          <div class="row__thumb">${has ? img('menu/' + it.id, name(it, L), { sizes: '96px' }) : ''}</div>
          <div class="row__main">
            <h4 class="row__name">${esc(name(it, L))}${VEG.has(it.id) ? ` <span class="veg" title="${t.veg}">${icon.leaf}<span class="sr">${t.veg}</span></span>` : ''}</h4>
            ${descr(it, L) ? `<p class="row__desc">${esc(descr(it, L))}</p>` : ''}
          </div>
          <span class="row__dots" aria-hidden="true"></span>
          <span class="row__price${it.price == null ? ' row__price--na' : ''}">${it.price == null ? t.unavailable : price(it.price, L)}</span>
          ${it.price == null ? '<span class="row__add row__add--off" aria-hidden="true"></span>' : `<button class="row__add" type="button" data-order aria-label="${t.order} : ${esc(name(it, L))}">${icon.plus}</button>`}
        </li>`;
};

// ---------- Page ----------
function page(L) {
  const t = T[L];
  const pfx = L === 'fr' ? '' : '/en';
  const cats = MENU.categories.filter((c) => c.items.length);
  const url = `${SITE}${pfx}/`;
  const person = { '@type': 'Person', '@id': `${AUTHOR.url}/#me`, name: AUTHOR.name, url: AUTHOR.url, sameAs: [AUTHOR.github] };
  const website = { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'The Mix', inLanguage: ['fr-FR', 'en'], creator: { '@id': person['@id'] }, publisher: { '@id': `${SITE}/#restaurant` } };
  const webpage = { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: t.title, description: t.desc, inLanguage: L === 'fr' ? 'fr-FR' : 'en', isPartOf: { '@id': website['@id'] }, about: { '@id': `${SITE}/#restaurant` }, author: { '@id': person['@id'] }, primaryImageOfPage: `${SITE}${OG.src}` };
  const ld = {
    '@type': 'Restaurant', '@id': `${SITE}/#restaurant`, name: 'The Mix', url: `${SITE}/`,
    image: [`${SITE}${OG.src}`, `${SITE}/img/place/facade.webp`], logo: `${SITE}/logo-the-mix.svg`,
    description: t.desc, acceptsReservations: false, menu: `${url}#carte`,
    servesCuisine: ['Libanaise', 'Méditerranéenne', 'Shawarma', 'Falafel'], priceRange: '€',
    telephone: R.phone.tel, address: { '@type': 'PostalAddress', streetAddress: R.address.street, postalCode: R.address.postalCode, addressLocality: R.address.city, addressCountry: 'FR' },
    geo: { '@type': 'GeoCoordinates', latitude: R.geo.lat, longitude: R.geo.lng },
    sameAs: Object.values(R.social), hasMenu: `${SITE}${pfx}/#carte`,
    aggregateRating: { '@type': 'AggregateRating', ratingValue: R.rating.value, reviewCount: R.rating.count },
    openingHoursSpecification: R.hours.flatMap((h) => h.slots.map(([o, c]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][h.day], opens: o, closes: c }))),
  };
  const marquee = (cls) => `<div class="marquee ${cls}" aria-hidden="true"><div class="marquee__track">${[0, 1].map(() => `<span class="marquee__set">${t.marquee.map((m) => `<span>${m}</span>${icon.spark}`).join('')}</span>`).join('')}</div></div>`;

  return `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.desc)}">
<meta name="theme-color" content="#14213D">
<link rel="canonical" href="${SITE}${pfx}/">
<link rel="alternate" hreflang="fr" href="${SITE}/"><link rel="alternate" hreflang="en" href="${SITE}/en/"><link rel="alternate" hreflang="x-default" href="${SITE}/">
<meta name="author" content="${AUTHOR.name}">
<link rel="author" href="${AUTHOR.url}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="geo.region" content="FR-35"><meta name="geo.placename" content="Rennes"><meta name="geo.position" content="${R.geo.lat};${R.geo.lng}"><meta name="ICBM" content="${R.geo.lat}, ${R.geo.lng}">
<meta property="og:type" content="restaurant.restaurant"><meta property="og:site_name" content="The Mix"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(t.title)}"><meta property="og:description" content="${esc(t.desc)}">
<meta property="og:image" content="${SITE}${OG.src}"><meta property="og:image:width" content="${OG.w}"><meta property="og:image:height" content="${OG.h}"><meta property="og:image:alt" content="${L === 'fr' ? 'La façade de The Mix, rue Saint-Hélier à Rennes' : 'The front of The Mix on rue Saint-Hélier, Rennes'}">
<meta property="og:locale" content="${L === 'fr' ? 'fr_FR' : 'en_GB'}"><meta property="og:locale:alternate" content="${L === 'fr' ? 'en_GB' : 'fr_FR'}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(t.title)}"><meta name="twitter:description" content="${esc(t.desc)}"><meta name="twitter:image" content="${SITE}${OG.src}">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/logo-the-mix.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/fonts/bricolage-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css?v=${ver('src/styles.css')}">
<script>document.documentElement.classList.add('js');try{if(!sessionStorage.getItem('mix-intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('intro')}catch(e){}</script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [ld, website, webpage, person] })}</script>
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>

<div class="loader" aria-hidden="true"><img src="/logo-the-mix.svg" alt="" width="120" height="120"><p>${t.loader}</p></div>

<a class="announce" href="#poulet-roti"><span class="announce__tag">${t.announce[0]}</span><span class="announce__txt">${t.announce[1]}</span><span class="announce__go">${t.announce[2]} ${icon.arrow}</span></a>

<header class="nav" data-nav>
  <div class="wrap nav__in">
    <a class="nav__logo" href="${t.home}" aria-label="The Mix, ${L === 'fr' ? 'accueil' : 'home'}"><img src="/logo-the-mix.svg" alt="" width="54" height="54"></a>
    <nav class="nav__links" aria-label="Sections">${t.nav.map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}</nav>
    <div class="nav__actions">
      <a class="lang" href="${L === 'fr' ? '/en/' : '/'}" hreflang="${t.other}" lang="${t.other}" aria-label="${t.langSwitch}">${t.otherShort}</a>
      <a class="btn btn--ghost nav__tel" href="tel:${R.phone.tel}" aria-label="${t.call} ${R.phone.display}">${icon.phone}<span>${R.phone.display}</span></a>
      <a class="btn btn--red" href="${R.order.clickCollect}" data-order>${t.order}</a>
      <button class="nav__burger" type="button" aria-expanded="false" aria-controls="drawer" data-burger><span class="sr">${t.menuOpen}</span>${icon.menu}</button>
    </div>
  </div>
  <div class="drawer" id="drawer" hidden>
    <nav aria-label="Menu">${t.nav.map(([h, l]) => `<a href="${h}" data-close>${l}</a>`).join('')}<a href="${L === 'fr' ? '/en/' : '/'}" hreflang="${t.other}" lang="${t.other}">${t.otherLabel}</a></nav>
  </div>
</header>

<main id="main">

<!-- HERO : vidéo plein écran de la broche (Pexels, à remplacer par une vidéo tournée chez The Mix) -->
<section class="hero" aria-labelledby="hero-t">
  <div class="hero__bg">${video('broche', L === 'fr' ? 'Broche de poulet shawarma qui tourne' : 'Chicken shawarma turning on the spit', 'hero__vid').replace('<video ', '<video data-wide="/video/broche-wide.mp4" data-wide-poster="/video/broche-wide.jpg" ')}</div>
  <div class="wrap hero__in">
    <p class="hero__kicker" data-hero>${t.heroKicker}</p>
    <h1 id="hero-t" class="h1">${t.heroH1.map((l, i) => `<span class="line${i === t.heroH1.length - 1 ? ' line--accent' : ''}"><span class="line__i">${esc(l)}</span></span>`).join(' ')}</h1>
    <div class="hero__row" data-hero>
      <p class="hero__lead">${t.heroLead}</p>
      <div class="hero__cta">
        <a class="btn btn--red btn--lg magnet" href="${R.order.clickCollect}" data-order>${t.orderLong} ${icon.arrow}</a>
        <a class="btn btn--glass btn--lg" href="#carte">${t.seeMenu}</a>
      </div>
    </div>
    <div class="hero__foot" data-hero>
      <a class="rating" href="${reviewsUrl}" target="_blank" rel="noopener"><span class="stars" aria-hidden="true">${icon.star.repeat(5)}</span><span>${t.rating(R.rating.value, R.rating.count)}</span></a>
      <ul class="hero__tags">${t.heroTags.map((x) => `<li>${x}</li>`).join('')}</ul>
    </div>
  </div>
  <div class="stamp" aria-hidden="true"><span>Shawarma<br>poulet</span><b>${price(P('shawarma-poulet'), L)}</b></div>
  ${marquee('marquee--hero')}
</section>

<!-- INCONTOURNABLES : sélecteur interactif -->
<section class="pick" id="incontournables" aria-labelledby="pick-t" data-theme="navy">
  <div class="wrap">
    <div class="pick__head">
      <h2 id="pick-t" class="h2">${split(t.pickH2)}</h2>
      <p class="lead">${t.pickLead}</p>
    </div>
    <div class="pick__tabs" role="tablist" aria-label="${t.pickH2}">
      ${t.picks.map((p, i) => `<button class="pick__tab${i === 0 ? ' is-on' : ''}" role="tab" id="tab-${p.id}" aria-controls="panel-${p.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-pick="${i}"><span class="pick__thumb">${img(p.img, '', { sizes: '48px' })}</span>${p.label}</button>`).join('')}
    </div>
    <div class="pick__stage">
      ${t.picks.map((p, i) => `
      <div class="pick__panel${i === 0 ? ' is-on' : ''}" role="tabpanel" id="panel-${p.id}" aria-labelledby="tab-${p.id}" data-theme="${p.theme}"${i === 0 ? '' : ' hidden'}>
        <div class="pick__visual"><div class="pick__plate">${img(p.img, p.name, { sizes: '(min-width: 900px) 40vw, 80vw', eager: i === 0 })}</div><p class="pick__price"><span>${t.from}</span><b>${price(P(p.id), L)}</b></p></div>
        <div class="pick__copy">
          <p class="pick__hook">${p.hook}</p>
          <h3 class="pick__name">${esc(p.name)}${p.veg ? ` <span class="veg veg--big" title="${t.veg}">${icon.leaf}<span class="sr">${t.veg}</span></span>` : ''}</h3>
          <p class="pick__text">${p.text}</p>
          <ul class="pick__tags">${p.tags.map((g, k) => `<li style="--k:${k}">${g}</li>`).join('')}</ul>
          <a class="btn btn--red btn--lg magnet" href="${R.order.clickCollect}" data-order>${p.btn} ${icon.arrow}</a>
        </div>
      </div>`).join('')}
    </div>
  </div>
</section>

<!-- LA MAISON : défilement horizontal épinglé (vertical sur mobile) -->
<section class="house" id="maison" aria-labelledby="house-t">
  <div class="house__pin">
    <div class="house__head wrap"><h2 id="house-t" class="h2">${split(t.houseH2)}</h2><div class="house__bar" aria-hidden="true"><span></span></div></div>
    <ol class="house__track">
      ${t.house.map((h) => `
      <li class="house__card">
        <div class="house__media">${h.media.startsWith('img:') ? img(h.media.slice(4), h.h, { sizes: '(min-width: 900px) 34vw, 90vw' }) : video(h.media, h.h)}</div>
        <div class="house__text"><span class="house__n">${h.n}</span><h3>${h.h}</h3><p>${h.p}</p></div>
      </li>`).join('')}
    </ol>
  </div>
</section>

<!-- CARTE : liste vivante, aperçu photo qui suit le curseur sur ordinateur -->
<section class="carte" id="carte" aria-labelledby="ca-t">
  <div class="wrap">
    <div class="carte__head">
      <h2 id="ca-t" class="h2">${split(t.menuH2)}</h2>
      <p class="lead">${t.menuLead}</p>
    </div>
    <div class="filters" role="toolbar" aria-label="${t.menuH2}" data-filters hidden>
      <button type="button" class="chip is-on" data-filter="all" aria-pressed="true">${t.all}</button>
      ${cats.filter((c) => !['formules', 'sauces'].includes(c.id)).map((c) => `<button type="button" class="chip" data-filter="${c.id}" aria-pressed="false">${catName(c, L)} <span class="chip__n">${c.items.length}</span></button>`).join('')}
    </div>
    <div class="menu" data-menu>
      ${cats.map((c) => `
      <div class="cat" data-cat-block="${c.id}">
        <h3 class="cat__h">${catName(c, L)}</h3>
        <ul class="rows">${c.items.map((it) => row({ ...it, cat: c.id }, L, t)).join('')}
        </ul>
      </div>`).join('')}
    </div>
  </div>
  <div class="peek" aria-hidden="true"><img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" width="320" height="320"></div>
</section>

<!-- NOUVEAU : POULET RÔTI (visuel tiré de l'affiche du restaurant) -->
<section class="roti" id="poulet-roti" aria-labelledby="pr-t">
  <div class="wrap roti__in">
    <div class="roti__visual">
      <div class="roti__img">${img('feature/poulet-roti', L === 'fr' ? 'Poulet rôti doré, riz et frites' : 'Golden roast chicken with rice and fries', { sizes: '(min-width: 900px) 40vw, 85vw' })}</div>
      <svg class="roti__ring" viewBox="0 0 200 200" aria-hidden="true"><defs><path id="ring-${L}" d="M100 100 m-84 0 a84 84 0 1 1 168 0 a84 84 0 1 1 -168 0"/></defs><text><textPath href="#ring-${L}">${esc(t.prRing.repeat(2))}</textPath></text></svg>
    </div>
    <div class="roti__text">
      <p class="badge">${t.prKicker}</p>
      <h2 id="pr-t" class="h2">${split(t.prH2)}</h2>
      <p class="lead">${t.prLead}</p>
      <ul class="roti__tags">${t.prTags.map((x) => `<li>${x}</li>`).join('')}</ul>
      <a class="btn btn--yellow btn--lg magnet" href="tel:${R.phone.tel}">${icon.phone} ${R.phone.display}</a>
    </div>
  </div>
</section>

<!-- AVIS -->
<section class="reviews" aria-labelledby="rv-t">
  <div class="wrap reviews__head">
    <h2 id="rv-t" class="h2"><span>${t.revH2[0]}</span> <span class="muted">${t.revH2[1]}</span></h2>
    <p class="score"><span class="score__n" data-count="${R.rating.value}" data-dec="${L === 'fr' ? ',' : '.'}">${String(R.rating.value).replace('.', L === 'fr' ? ',' : '.')}</span><span class="score__of">/5</span><span class="stars" aria-hidden="true">${icon.star.repeat(5)}</span><span class="score__sub">${t.revSub(R.rating.count)}</span></p>
  </div>
  <div class="belt" data-belt>
    <ul class="belt__track">
      ${[0, 1].map((k) => R.reviews.map((r) => `<li class="quote"${k ? ' aria-hidden="true"' : ''}><span class="stars" aria-hidden="true">${icon.star.repeat(5)}</span><blockquote lang="${L === 'en' ? 'en' : r.lang}">« ${esc(r[L])} »</blockquote><p class="quote__src">${r.source} · ${r.date.slice(0, 4)}</p></li>`).join('')).join('')}
    </ul>
  </div>
  <div class="wrap reviews__foot">
    <button class="belt__toggle" type="button" data-belt-toggle aria-pressed="false" data-pause="${esc(t.pause)}" data-play="${esc(t.play)}"><span class="i-pause">${icon.pause}</span><span class="i-play">${icon.play}</span><span class="sr">${t.pause}</span></button>
    <a class="link" href="${reviewsUrl}" target="_blank" rel="noopener">${t.revAll} ${icon.arrow}</a>
  </div>
</section>

<!-- INFOS -->
<section class="infos" id="infos" aria-labelledby="in-t">
  <div class="wrap infos__in">
    <div class="infos__text">
      <h2 id="in-t" class="h2">${split(t.infoH2)}</h2>
      <p class="lead">${t.infoLead}</p>
      <p class="open" data-open hidden></p>
      <dl class="facts">
        <div><dt>${t.addrLabel}</dt><dd>${esc(R.address.street)}<br>${R.address.postalCode} ${R.address.city}<br><a class="link" href="${mapsUrl}" target="_blank" rel="noopener">${icon.pin} ${t.itinerary}</a></dd></div>
        <div><dt>${t.phoneLabel}</dt><dd><a class="link link--big" href="tel:${R.phone.tel}">${R.phone.display}</a></dd></div>
      </dl>
      <table class="hours"><caption>${t.hoursLabel}</caption><tbody>${hoursRows(t)}</tbody></table>
      <ul class="services">${t.services.map((s) => `<li>${s}</li>`).join('')}</ul>
    </div>
    <div class="infos__media">
      <div class="infos__facade">${img('place/facade', L === 'fr' ? 'La façade bleue de The Mix, rue Saint-Hélier' : 'The blue front of The Mix on rue Saint-Hélier', { sizes: '(min-width: 900px) 42vw, 90vw' })}</div>
      <div class="infos__salle">${img('place/salle', L === 'fr' ? 'La salle du restaurant' : 'The dining room', { sizes: '(min-width: 900px) 42vw, 90vw' })}</div>
    </div>
  </div>
</section>

<!-- DERNIER APPEL -->
<section class="end" aria-labelledby="end-t">
  ${marquee('marquee--end')}
  <div class="wrap end__in">
    <h2 id="end-t" class="end__h"><span>${t.endH2[0]}</span> <span class="end__accent">${t.endH2[1]}</span></h2>
    <div class="end__cta">
      <a class="btn btn--yellow btn--lg magnet" href="${R.order.clickCollect}" data-order>${t.orderLong} ${icon.arrow}</a>
      <a class="btn btn--glass btn--lg" href="tel:${R.phone.tel}">${icon.phone} ${R.phone.display}</a>
    </div>
  </div>
</section>

</main>

<footer class="foot">
  <div class="wrap foot__in">
    <div class="foot__brand"><img src="/logo-the-mix.svg" alt="The Mix" width="80" height="80"><p class="foot__big">${t.heroH1.join(' ')}</p></div>
    <div class="foot__cols">
      <div><p class="foot__h">${t.addrLabel}</p><p>${esc(R.address.street)}<br>${R.address.postalCode} ${R.address.city}</p><p><a href="tel:${R.phone.tel}">${R.phone.display}</a></p></div>
      <div><p class="foot__h">${t.order}</p><p><a href="${R.order.clickCollect}" target="_blank" rel="noopener">Click &amp; collect</a><br><a href="${R.order.uberEats}" target="_blank" rel="noopener">Uber Eats</a><br><a href="${R.order.deliveroo}" target="_blank" rel="noopener">Deliveroo</a></p></div>
      <div><p class="foot__h">${t.follow}</p><p class="social"><a href="${R.social.instagram}" target="_blank" rel="noopener" aria-label="Instagram @themixrennes">${icon.ig}</a><a href="${R.social.tiktok}" target="_blank" rel="noopener" aria-label="TikTok @themix2rennes">${icon.tt}</a></p><p><a href="${L === 'fr' ? '/en/' : '/'}" hreflang="${t.other}" lang="${t.other}">${t.otherLabel}</a></p></div>
    </div>
  </div>
  <div class="wrap foot__legal"><p>© The Mix, Rennes · ${t.footLegal}</p><p>${t.credits}</p><p class="foot__by">${L === 'fr' ? 'Site réalisé par' : 'Website by'} <a href="${AUTHOR.url}" rel="author">${AUTHOR.name}</a></p></div>
</footer>

<div class="bar" data-bar>
  <a class="btn btn--ghost" href="tel:${R.phone.tel}">${icon.phone} ${t.call}</a>
  <a class="btn btn--red" href="${R.order.clickCollect}" data-order>${t.order} ${icon.arrow}</a>
</div>

<dialog class="sheet" id="order" aria-labelledby="order-t">
  <div class="sheet__in">
    <button class="sheet__x" type="button" data-sheet-close aria-label="${t.close}">${icon.close}</button>
    <h2 id="order-t" class="sheet__h">${t.sheetH}</h2>
    <ul class="sheet__list">
      ${t.sheet.map(([k, h, p]) => `<li><a class="opt opt--${k}" href="${{ cc: R.order.clickCollect, ue: R.order.uberEats, dr: R.order.deliveroo }[k]}" target="_blank" rel="noopener"><span class="opt__mark" aria-hidden="true">${k === 'cc' ? icon.bag : ''}</span><span class="opt__txt"><b>${h}</b><span>${p}</span></span>${icon.arrow}</a></li>`).join('')}
    </ul>
    <p class="sheet__phone">${t.sheetPhone} : <a href="tel:${R.phone.tel}">${R.phone.display}</a></p>
  </div>
</dialog>

<script>window.MIX=${JSON.stringify({ hours: R.hours, days: t.days, lang: L, closedNow: L === 'fr' ? 'Fermé en ce moment' : 'Closed right now', today: L === 'fr' ? 'aujourd’hui' : 'today', open: L === 'fr' ? 'Ouvert · ferme à {h}' : 'Open · closes at {h}', opens: L === 'fr' ? 'Ouvre {d} à {h}' : 'Opens {d} at {h}', menuOpen: t.menuOpen, menuClose: t.menuClose })}</script>
<script src="/vendor/gsap.min.js" defer></script>
<script src="/vendor/ScrollTrigger.min.js" defer></script>
<script src="/vendor/lenis.min.js" defer></script>
<script src="/main.js?v=${ver('src/main.js')}" defer></script>
</body>
</html>`;
}

// ---------- Écriture ----------
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/en', { recursive: true });
cpSync('public', 'dist', { recursive: true });
cpSync('src/styles.css', 'dist/styles.css');
cpSync('src/main.js', 'dist/main.js');
writeFileSync('dist/index.html', page('fr'));
writeFileSync('dist/en/index.html', page('en'));
writeFileSync('dist/robots.txt', `User-agent: *
Allow: /
Sitemap: ${SITE}/sitemap.xml
`);
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${['/', '/en/'].map((p) => `<url><loc>${SITE}${p}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod><xhtml:link rel="alternate" hreflang="fr" href="${SITE}/"/><xhtml:link rel="alternate" hreflang="en" href="${SITE}/en/"/><xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/"/></url>`).join('\n')}
</urlset>
`);
writeFileSync('dist/.nojekyll', '');
writeFileSync('dist/site.webmanifest', JSON.stringify({ name: 'The Mix Rennes', short_name: 'The Mix', start_url: '/', display: 'browser', background_color: '#FFF6E6', theme_color: '#14213D', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] }));
writeFileSync('dist/404.html', `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page introuvable · The Mix</title><meta name="robots" content="noindex"><link rel="icon" href="/logo-the-mix.svg" type="image/svg+xml"><link rel="stylesheet" href="/styles.css"></head><body style="min-height:100vh;display:grid;place-items:center;text-align:center;padding:24px;background:#FFF6E6;color:#14213D"><main><img src="/logo-the-mix.svg" alt="The Mix" width="120" height="120"><h1 style="margin:16px 0 8px">Page introuvable</h1><p>Cette page n’existe pas. <a href="/">Retour à l’accueil</a> · <a href="/en/">English</a></p></main></body></html>`);
console.log('dist/ prêt : version 2 (FR + EN)');
