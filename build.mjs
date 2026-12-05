// Version 3 du site The Mix : direction « le badge », tirée des formes du logo
// (cercle cerclé de noir, arc jaune, vague verte), fond clair, titres en Lilita One, cartes façon autocollant.
// Génère dist/ : accueil FR (/) et EN (/en/), carte complète FR (/carte/) et EN (/en/menu/).
// Données : data/restaurant.json, data/menu.json, data/menu-en.json, data/images.json.
// Le contenu reste lisible sans JavaScript ; src/main.js ajoute l'interactivité et les animations.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';

const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const R = read('data/restaurant.json');
const MENU = read('data/menu.json');
const EN = read('data/menu-en.json');
const TR = { en: EN };
const CAT = read('data/traiteur.json');
const LANGS = ['fr', 'en'];
const IMG = read('data/images.json');
const ver = (f) => createHash('sha1').update(readFileSync(f)).digest('hex').slice(0, 8);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Adresse publique du site. Domaine officiel : SITE_URL=https://ledomaine.fr npm run build (ou changer ici).
const SITE = (process.env.SITE_URL || 'https://themixrennes.fr').replace(/\/$/, '');
// Auteur du site (crédit en pied de page, balise author, données structurées).
const AUTHOR = { name: 'Adébayo Moutalabi', url: 'https://adebayo-moutalabi.github.io', github: 'https://github.com/adebayo-moutalabi' };
const OG = { src: '/og-the-mix-2026.jpg', w: 1200, h: 630 };

const items = MENU.categories.flatMap((c) => c.items.map((i) => ({ ...i, cat: c.id })));
const byId = Object.fromEntries(items.map((i) => [i.id, i]));
const P = (id) => byId[id].price;
const TOTAL = items.length;

// ---------- Textes ----------
const T = {
  fr: {
    lang: 'fr', dir: 'ltr', locale: 'fr_FR', short: 'FR', langName: 'Français', inLang: 'fr-FR', home: '/', menuPath: '/carte/',
    ogAlt: 'Shawarma poulet de The Mix, rue Saint-Hélier à Rennes', facadeAlt: 'La façade bleue de The Mix, rue Saint-Hélier', soon: 'Photo à venir',
    closedNow: 'Fermé en ce moment', today: 'aujourd’hui', open: 'Ouvert · ferme à {h}', opens: 'Ouvre {d} à {h}', dec: ',',
    title: 'The Mix Rennes · Shawarma, falafel, poulet rôti · Saint-Hélier',
    desc: 'Restaurant méditerranéen et fast food halal à Rennes, rue Saint-Hélier : shawarma poulet, falafels maison, poulet rôti, brochettes grillées, crousty. Sur place, à emporter ou livré. 4,7 sur Google.',
    rotiAlt: 'Poulet rôti doré, riz et frites, chez The Mix à Rennes',
    faqAside: ['Une autre question ?', 'Appelez-nous, on vous répond avec plaisir. Et pour le poulet rôti, pensez à le réserver : il tourne tous les jours dans la rôtissoire.'],
    menuTitle: 'La carte de The Mix · Shawarma, falafels, grillades, burgers à Rennes',
    menuDesc: `Toute la carte de The Mix à Rennes : ${TOTAL} plats, sandwichs shawarma et falafel, assiettes grillées, poulet rôti, boxes, burgers, crousty et desserts, avec les prix.`,
    vidShawarma: 'La broche de poulet shawarma tranchée chez The Mix', vidRoti: 'Les poulets dorent à la rôtissoire chez The Mix', home_: 'accueil',
    skip: 'Aller au contenu', loader: 'On roule votre shawarma',
    nav: [['#signatures', 'Signatures'], ['#carte', 'La carte'], ['#infos', 'Venir']],
    order: 'Commander', orderLong: 'Commander maintenant', seeMenu: 'Voir la carte', call: 'Appeler', back: 'Retour à l’accueil',
    menuOpen: 'Ouvrir le menu', menuClose: 'Fermer le menu',
    announce: ['Nouveau', 'Le poulet rôti est arrivé. Tous les jours, sur commande.'],
    heroChips: ['Halal', 'Fait maison', '28 rue Saint-Hélier'],
    heroH1: ['Le shawarma', 'que Rennes', 'adore.'],
    heroLead: 'Poulet mariné tranché à la broche, pita fin et croustillant, sauce aïoli. Et des falafels maison, verts à cœur.',
    rating: (v, n) => `<b>${String(v).replace('.', ',')}</b>/5 sur Google · ${n} avis`,
    stickers: [['Shawarma', 'shawarma-poulet'], ['Falafel', 'sandwich-falafel']],
    sigH2: ['Nos', 'signatures'],
    sigLead: 'Quatre recettes qui ont fait notre nom. Vous ne pouvez pas vous tromper.',
    sigs: [
      { id: 'shawarma-poulet', tone: 'yellow', name: 'Shawarma poulet', hook: 'Le classique qui ne déçoit jamais.', text: 'Pain pita, poulet tranché à la broche, cornichons, sauce aïoli.' },
      { id: 'sandwich-falafel', tone: 'green', name: 'Sandwich falafel', hook: 'Croustillant dehors, vert dedans.', text: 'Falafels maison, houmous, salade, navet mariné, sumac, tahini.', veg: true },
      { id: 'crousty-mix', tone: 'red', name: 'Crousty mix', hook: 'Le meilleur des deux mondes.', text: 'Riz parfumé, shawarma, tenders, oignons crispy et sauce au choix. En M, L ou XL.' },
      { id: 'plat-grand-grill-bbq', tone: 'navy', name: 'Grand grill BBQ', hook: 'Trois brochettes, une assiette.', text: 'Chich taouk, chich kebab et agneau grillés, salade, pain toasté du chef, frites, riz ou boulgour.' },
    ],
    prKicker: 'Nouveau',
    prH2: ['Le poulet rôti', 'est arrivé'],
    prLead: 'Doré à la broche, la peau qui craque. Tous les jours, sur commande : appelez, il vous attend.',
    prOffers: [['Entier à emporter', 'poulet-roti-emporter', 0], ['Entier + accompagnement', 'poulet-roti-emporter', 1], ['Demi-poulet en assiette', 'demi-poulet-roti'], ['En sandwich', 'sandwich-poulet-roti']],
    prRing: 'Tous les jours · Sur commande · Sur place ou à emporter · ',
    prCall: 'Le réserver',
    houseH2: ['Ce qui fait', 'la différence'],
    houseLead: 'Quatre choses qu’on ne lâche pas, et que vous sentez à la première bouchée.',
    ribbon: ['Nouveau', 'Poulet rôti', 'Tous les jours', 'Sur commande'],
    hoursNote: 'Horaires relevés en novembre 2026',
    house: [
      { media: 'broche-mix', h: 'La broche tranchée minute', p: 'Le poulet tourne sur la broche et il est tranché au moment où vous commandez, puis roulé dans un pita.' },
      { media: 'falafels', h: 'Des falafels faits main', p: 'Pois chiches, herbes fraîches, épices. Façonnés ici et frits à la minute : verts à cœur.' },
      { media: 'grill', h: 'Des brochettes grillées', p: 'Chich taouk, chich kebab, agneau : les brochettes passent sur le grill à la commande et arrivent avec le pain toasté du chef.' },
      { media: 'img:feature/houmous', h: 'Des sauces maison', p: 'Aïoli, tzatziki, cocktail et sauce The Mix, préparées maison. Aussi en grand pot à emporter.' },
    ],
    menuH2: ['La', 'carte'],
    menuLead: 'Un aperçu par catégorie, avec les prix du click & collect.',
    menuAll: (n) => `Toute la carte · ${n} plats`,
    menuCats: ['sandwichs', 'burgers', 'crousty', 'plats', 'boxes', 'entrees', 'desserts'],
    prev: 'Plats précédents', next: 'Plats suivants',
    unavailable: 'Indisponible', veg: 'Végétarien', isNew: 'Nouveau', best: 'Le plus vendu', from: 'dès',
    revH2: ['Ils en parlent', 'mieux que nous'],
    revSub: (n) => `${n} avis sur Google`,
    revAll: 'Lire tous les avis',
    infoH2: ['On vous attend', 'rue Saint-Hélier'],
    infoLead: 'À deux pas de la gare de Rennes. Salle accessible, service à table dans de vraies assiettes, ou à emporter.',
    addrLabel: 'Adresse', hoursLabel: 'Horaires', phoneLabel: 'Téléphone', itinerary: 'Itinéraire',
    days: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
    services: ['Halal', 'Sur place', 'À emporter', 'Livraison', 'Titres-restaurant', 'Accès fauteuil roulant'],
    endH2: ['Une petite faim ?', 'On s’occupe du reste.'],
    follow: 'Suivez-nous',
    sheetH: 'Comment voulez-vous commander ?',
    sheet: [
      ['cc', 'Click & collect', 'À retirer rue Saint-Hélier. Prix de la carte.'],
      ['ue', 'Uber Eats', 'Livré chez vous.'],
      ['dr', 'Deliveroo', 'Livré chez vous.'],
    ],
    sheetPhone: 'Ou par téléphone', close: 'Fermer',
    menuPageH1: 'La carte',
    menuPageLead: `${TOTAL} plats à Rennes, rue Saint-Hélier. Halal. Sur place, à emporter, en click & collect ou livrés.`,
    footLegal: 'Horaires et prix relevés en novembre 2026, sous réserve de modification.',
    credits: 'Vidéos de la broche et photo du shawarma pané : Yass Vidéo. Photos des plats : The Mix. Autres vidéos et photos d’illustration : Pexels, Unsplash.',
    legal: 'Mentions légales et confidentialité', legalPath: '/mentions-legales/',
    by: 'Site réalisé par',
    langSwitch: 'Read in English',
  },
  en: {
    lang: 'en', dir: 'ltr', locale: 'en_GB', short: 'EN', langName: 'English', inLang: 'en', home: '/en/', menuPath: '/en/menu/',
    ogAlt: 'Chicken shawarma from The Mix, rue Saint-Hélier, Rennes', facadeAlt: 'The blue front of The Mix on rue Saint-Hélier', soon: 'Photo coming soon',
    closedNow: 'Closed right now', today: 'today', open: 'Open · closes at {h}', opens: 'Opens {d} at {h}', dec: '.',
    title: 'The Mix Rennes · Shawarma, falafel & roast chicken · Saint-Hélier',
    desc: 'Halal Mediterranean restaurant and fast food in Rennes, rue Saint-Hélier: chicken shawarma, homemade falafel, roast chicken, grilled skewers, crousty. Eat in, take away or delivered. 4.7 on Google.',
    rotiAlt: 'Golden roast chicken with rice and fries at The Mix, Rennes',
    faqAside: ['Another question?', 'Give us a call, we are happy to help. And for roast chicken, order ahead: it turns in the rotisserie every day.'],
    menuTitle: 'The Mix menu · Shawarma, falafel, grills and burgers in Rennes',
    menuDesc: `The full menu of The Mix in Rennes: ${TOTAL} dishes, shawarma and falafel wraps, grilled plates, roast chicken, boxes, burgers, crousty and desserts, with prices.`,
    vidShawarma: 'The chicken shawarma spit being carved at The Mix', vidRoti: 'Chickens turning golden in the rotisserie at The Mix', home_: 'home',
    skip: 'Skip to content', loader: 'Rolling your shawarma',
    nav: [['#signatures', 'Signatures'], ['#carte', 'Menu'], ['#infos', 'Visit']],
    order: 'Order', orderLong: 'Order now', seeMenu: 'See the menu', call: 'Call', back: 'Back to home',
    menuOpen: 'Open the menu', menuClose: 'Close the menu',
    announce: ['New', 'Roast chicken has landed. Every day, order ahead.'],
    heroChips: ['Halal', 'Homemade', '28 rue Saint-Hélier'],
    heroH1: ['The shawarma', 'Rennes', 'loves.'],
    heroLead: 'Marinated chicken sliced off the spit, thin crispy pita, garlic aïoli. And homemade falafel, green inside.',
    rating: (v, n) => `<b>${v}</b>/5 on Google · ${n} reviews`,
    stickers: [['Shawarma', 'shawarma-poulet'], ['Falafel', 'sandwich-falafel']],
    sigH2: ['Our', 'signatures'],
    sigLead: 'Four recipes that made our name. You can’t go wrong.',
    sigs: [
      { id: 'shawarma-poulet', tone: 'yellow', name: 'Chicken shawarma', hook: 'The classic that never lets you down.', text: 'Pita bread, chicken sliced off the spit, pickles, garlic aïoli.' },
      { id: 'sandwich-falafel', tone: 'green', name: 'Falafel wrap', hook: 'Crispy outside, green inside.', text: 'Homemade falafel, hummus, salad, pickled turnip, sumac, tahini.', veg: true },
      { id: 'crousty-mix', tone: 'red', name: 'Crousty mix', hook: 'The best of both worlds.', text: 'Fragrant rice, shawarma, tenders, crispy onions and a sauce of your choice. In M, L or XL.' },
      { id: 'plat-grand-grill-bbq', tone: 'navy', name: 'Grand BBQ grill', hook: 'Three skewers, one plate.', text: 'Grilled shish taouk, shish kebab and lamb, salad, the chef’s toasted bread, fries, rice or bulgur.' },
    ],
    prKicker: 'New',
    prH2: ['Roast chicken', 'is here'],
    prLead: 'Golden from the spit, crackling skin. Every day, order ahead: call us and it’ll be waiting.',
    prOffers: [['Whole, take away', 'poulet-roti-emporter', 0], ['Whole + sides', 'poulet-roti-emporter', 1], ['Half chicken plate', 'demi-poulet-roti'], ['In a wrap', 'sandwich-poulet-roti']],
    prRing: 'Every day · Order ahead · Eat in or take away · ',
    prCall: 'Order one',
    houseH2: ['What makes', 'the difference'],
    houseLead: 'Four things we never let go of, and you taste them from the first bite.',
    ribbon: ['New', 'Roast chicken', 'Every day', 'Order ahead'],
    hoursNote: 'Hours noted in November 2026',
    house: [
      { media: 'broche-mix', h: 'Sliced to order', p: 'The chicken turns on the spit and is sliced the moment you order, then rolled in a pita.' },
      { media: 'falafels', h: 'Hand-made falafel', p: 'Chickpeas, fresh herbs, spices. Shaped here and fried to order: green inside.' },
      { media: 'grill', h: 'Grilled skewers', p: 'Shish taouk, shish kebab, lamb: the skewers go on the grill when you order and come with the chef’s toasted bread.' },
      { media: 'img:feature/houmous', h: 'House sauces', p: 'Aïoli, tzatziki, cocktail and The Mix sauce, made in-house. Also in large pots to take home.' },
    ],
    menuH2: ['The', 'menu'],
    menuLead: 'A taste of each category, at click & collect prices.',
    menuAll: (n) => `Full menu · ${n} dishes`,
    menuCats: ['sandwichs', 'burgers', 'crousty', 'plats', 'boxes', 'entrees', 'desserts'],
    prev: 'Previous dishes', next: 'Next dishes',
    unavailable: 'Unavailable', veg: 'Vegetarian', isNew: 'New', best: 'Best seller', from: 'from',
    revH2: ['They say it', 'better than us'],
    revSub: (n) => `${n} reviews on Google`,
    revAll: 'Read all the reviews',
    infoH2: ['Find us on', 'rue Saint-Hélier'],
    infoLead: 'A short walk from Rennes station. Accessible dining room, table service on real plates, or take away.',
    addrLabel: 'Address', hoursLabel: 'Opening hours', phoneLabel: 'Phone', itinerary: 'Directions',
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    services: ['Halal', 'Eat in', 'Take away', 'Delivery', 'Meal vouchers', 'Wheelchair access'],
    endH2: ['Feeling peckish?', 'We’ll handle the rest.'],
    follow: 'Follow us',
    sheetH: 'How would you like to order?',
    sheet: [
      ['cc', 'Click & collect', 'Pick up on rue Saint-Hélier. Menu prices.'],
      ['ue', 'Uber Eats', 'Delivered to your door.'],
      ['dr', 'Deliveroo', 'Delivered to your door.'],
    ],
    sheetPhone: 'Or by phone', close: 'Close',
    menuPageH1: 'The menu',
    menuPageLead: `${TOTAL} dishes in Rennes, rue Saint-Hélier. Halal. Eat in, take away, click & collect or delivered.`,
    footLegal: 'Hours and prices noted in November 2026, subject to change.',
    credits: 'Spit videos and breaded shawarma photo: Yass Vidéo. Dish photos: The Mix. Other videos and illustration photos: Pexels, Unsplash.',
    legal: 'Legal notice and privacy', legalPath: '/en/legal/',
    by: 'Website by',
    langSwitch: 'Lire en français',
  },
};

// ---------- Aides ----------
const name = (it, L) => TR[L]?.items?.[it.id]?.[0] || it.name;
const descr = (it, L) => (L === 'fr' ? it.description : TR[L]?.items?.[it.id]?.[1]) || '';
const catName = (c, L) => TR[L]?.categories?.[c.id] || c.name;
const price = (n, L) => (n == null ? '' : L === 'en' ? '€' + n.toFixed(2) : n.toFixed(2).replace('.', ',') + ' €');
const vlabel = (lab, L) => TR[L]?.variants?.[lab] || lab;
const priceHtml = (it, L, t) => {
  if (it.price == null) return `<span class="pr pr--na">${t.unavailable}</span>`;
  if (it.variants) return `<span class="pr pr--multi">${it.variants.map(([lab, p]) => `<span class="pv"><small>${esc(vlabel(lab, L))}</small> ${price(p, L)}</span>`).join('')}</span>`;
  return `<span class="pr">${it.plus ? '+' : ''}${price(it.price, L)}</span>`;
};
const flags = (it, t) => `${it.isNew ? ` <span class="flag">${t.isNew}</span>` : ''}${it.best ? ` <span class="flag flag--best">${t.best}</span>` : ''}`;
const img = (key, alt, { cls = '', sizes = '', eager = false } = {}) => {
  const s = IMG[key];
  if (!s) return '';
  return `<img${cls ? ` class="${cls}"` : ''} src="/img/${key}.webp" alt="${esc(alt)}" width="${s[0]}" height="${s[1]}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${sizes ? ` sizes="${sizes}"` : ''}>`;
};
const VEG = new Set(['fatouche', 'houmous', 'baba-ghanouj', 'salade-mediterraneenne', 'halloumi-sticks', 'salade-tzatziki', 'falafels', 'legumes-marines', 'feuilles-de-vigne', 'sandwich-falafel', 'sandwich-halloumi-grec', 'box-falafel', 'halloumi-vege', 'plat-falafel', 'mezze-vegetalien', 'frites']);
// numéro et adresse toujours écrits de gauche à droite (version arabe)
const PH = `<span class="tel" dir="ltr">${R.phone.display}</span>`;
const ADDR = `<span dir="ltr">${esc(R.address.street)}<br>${R.address.postalCode} ${R.address.city}</span>`;
const addr = `${R.address.street}, ${R.address.postalCode} ${R.address.city}`;
const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('The Mix, ' + addr)}`;
const reviewsUrl = 'https://www.google.com/maps/place/The+Mix/@48.1071901,-1.6715869,17z/data=!4m8!3m7!1s0x480edfb4d9740001:0x4ac54449427bde7b!8m2!3d48.1071901!4d-1.6715869!9m1!1b1';
const homeUrl = (L) => `${SITE}${T[L].home}`;
// liens vers les autres langues pour une page donnée (kind : home, menu, legal)
const pathOf = (L, kind) => ({ home: T[L].home, menu: T[L].menuPath, legal: T[L].legalPath, cat: CAT[L].path })[kind];
const catUrl = (L) => `${SITE}${CAT[L].path}`;
const langsFor = (kind) => (kind === 'legal' ? ['fr', 'en'] : LANGS);
const menuUrl = (L) => `${SITE}${T[L].menuPath}`;

const icon = {
  arrow: '<svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  left: '<svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6m5 6-6-6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5 9 3l1.6 4-2 1.4a11 11 0 0 0 7 7l1.4-2 4 1.6-.5 2.4a2 2 0 0 1-2 1.6A16 16 0 0 1 3 5.5a2 2 0 0 1 1.6-2z" fill="currentColor"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.4 7-12a7 7 0 1 0-14 0c0 5.6 7 12 7 12z" fill="currentColor"/><circle cx="12" cy="10" r="2.6" fill="#FFF6E6"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" fill="currentColor"/></svg>',
  bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.3" fill="currentColor"/></svg>',
  tt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3h3a4.5 4.5 0 0 0 4 4v3a7.5 7.5 0 0 1-4-1.2V15a6 6 0 1 1-6-6v3.2A2.8 2.8 0 1 0 14 15z" fill="currentColor"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4C9 4 4 9.5 4 16c0 1.4.3 2.6.7 3.6C6 12 11 9 15 8c-4 2-7.5 5.6-8.8 11.2 1 .5 2.3.8 3.8.8C16.5 20 20 14 20 4z" fill="currentColor"/></svg>',
};
const video = (n, label, cls = '') => `<video class="vid ${cls}" data-src="/video/${n}.mp4" poster="/video/${n}.jpg" muted loop playsinline preload="none" aria-label="${esc(label)}"></video>`;
// Titre en deux lignes, la seconde en accent ; chaque mot révélé à l'entrée
const words = (s) => esc(s).split(' ').map((w) => `<span class="w"><span class="w__i">${w}</span></span>`).join(' ');
// Vague du logo entre deux sections : dessin à la couleur de la section suivante, fond à celle de la précédente
const wave = (next, prev) => `<svg class="wave" style="color:var(--${next});background:var(--${prev})" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 52 C 240 6 520 8 760 40 S 1220 86 1440 30 V90 H0Z"/></svg>`;
const h2 = (id, [a, b], cls = '') => `<h2 id="${id}" class="h2 ${cls}"><span class="h2__a">${words(a)}</span> <span class="h2__b">${words(b)}</span></h2>`;

const hoursRows = (t) => [1, 2, 3, 4, 5, 6, 0].map((d) => {
  const h = R.hours.find((x) => x.day === d);
  const txt = h?.slots.length ? h.slots.map(([a, b]) => `${a.replace(':', 'h')} – ${b.replace(':', 'h')}`).map((x) => `<span>${x}</span>`).join('') : '—';
  return `<div class="hours__row" data-day="${d}"><dt>${t.days[d]}</dt><dd>${txt}</dd></div>`;
}).join('');

const vegMark = (t, big) => ` <span class="veg${big ? ' veg--big' : ''}" title="${t.veg}">${icon.leaf}<span class="sr">${t.veg}</span></span>`;

// Carte de plat (rail de la carte sur l'accueil)
const dish = (it, L, t) => `
          <li class="dish">
            <div class="dish__img">${IMG['menu/' + it.id] ? img('menu/' + it.id, name(it, L), { sizes: '(min-width: 1100px) 190px, 45vw' }) : '<img class="dish__logo" src="/logo-mix.webp" alt="" width="600" height="600" loading="lazy">'}${it.isNew ? `<span class="flag flag--on">${t.isNew}</span>` : ''}</div>
            <div class="dish__body">
              <h4 class="dish__name">${esc(name(it, L))}${VEG.has(it.id) ? vegMark(t) : ''}</h4>
              <div class="dish__foot">
                <span class="dish__price">${priceHtml(it, L, t)}</span>
                ${it.price == null ? '' : `<button class="dish__add" type="button" data-order aria-label="${t.order} : ${esc(name(it, L))}">${icon.plus}</button>`}
              </div>
            </div>
          </li>`;

// Ligne de la carte complète
const row = (it, L, t) => {
  const has = IMG['menu/' + it.id];
  // libellés de prix longs (« + accompagnement ») : sur mobile, les prix passent sous le nom
  const wide = !!it.variants;
  return `
        <li class="row${wide ? ' row--wide' : ''}">
          <div class="row__thumb">${has ? img('menu/' + it.id, name(it, L), { sizes: '88px' }) : `<img src="/logo-mix.webp" alt="" width="600" height="600" loading="lazy">`}</div>
          <div class="row__main">
            <h3 class="row__name">${esc(name(it, L))}${VEG.has(it.id) ? vegMark(t) : ''}${flags(it, t)}</h3>
            ${descr(it, L) ? `<p class="row__desc">${esc(descr(it, L))}</p>` : ''}
          </div>
          <span class="row__price">${priceHtml(it, L, t)}</span>
          ${it.price == null ? '' : `<button class="row__add" type="button" data-order aria-label="${t.order} : ${esc(name(it, L))}">${icon.plus}</button>`}
        </li>`;
};

// ---------- Loader : un shawarma qui se garnit, se roule, s'emballe et reçoit le tampon du logo ----------
const loaderSvg = `<svg class="roll" viewBox="0 0 240 240" aria-hidden="true">
  <g class="roll__flat">
    <circle class="roll__pita" cx="120" cy="120" r="80"/>
    <g class="roll__spots"><ellipse cx="86" cy="92" rx="7" ry="4"/><ellipse cx="150" cy="80" rx="5" ry="3"/><ellipse cx="160" cy="146" rx="7" ry="4"/><ellipse cx="96" cy="160" rx="5" ry="3"/><ellipse cx="128" cy="178" rx="4" ry="2.5"/></g>
    <g class="roll__fill">
      <g transform="rotate(-8 120 106)"><rect class="f f--meat" style="--i:0" x="82" y="100" width="76" height="12" rx="6"/></g>
      <g transform="rotate(5 120 122)"><rect class="f f--meat2" style="--i:1" x="78" y="116" width="84" height="12" rx="6"/></g>
      <g transform="rotate(-4 120 138)"><rect class="f f--meat" style="--i:2" x="84" y="132" width="72" height="12" rx="6"/></g>
      <g transform="rotate(-20 100 112)"><ellipse class="f f--pickle" style="--i:3" cx="100" cy="112" rx="14" ry="5"/></g>
      <g transform="rotate(15 142 132)"><ellipse class="f f--pickle" style="--i:4" cx="142" cy="132" rx="14" ry="5"/></g>
      <circle class="f f--toum" style="--i:5" cx="122" cy="110" r="6"/>
      <circle class="f f--toum" style="--i:6" cx="108" cy="134" r="5"/>
      <circle class="f f--toum" style="--i:7" cx="136" cy="118" r="4.5"/>
    </g>
  </g>
  <g class="roll__wrap">
    <g class="roll__top"><ellipse cx="120" cy="44" rx="24" ry="9" fill="#9A5420"/><ellipse cx="108" cy="41" rx="9" ry="4" fill="#C87A2E"/><ellipse cx="133" cy="40" rx="8" ry="3.5" fill="#7DA63B"/><circle cx="121" cy="38" r="4" fill="#FFF"/></g>
    <rect class="roll__body" x="94" y="40" width="52" height="170" rx="26"/>
    <path class="roll__lines" d="M98 78 Q120 92 142 72 M98 118 Q120 132 142 112 M98 158 Q120 172 142 152"/>
    <path class="roll__paper" d="M86 140 L154 116 L154 204 Q154 218 140 218 L100 218 Q86 218 86 204 Z"/>
    <path class="roll__fold" d="M86 140 L154 116"/>
    <image class="roll__stamp" href="/logo-mix-small.webp" x="98" y="150" width="44" height="44"/>
  </g>
</svg>`;

// ---------- En-tête de page commun ----------
function head(L, { title, desc, url, alt, ld, extra = '', robots = 'index, follow, max-image-preview:large' }) {
  const t = T[L];
  return `<!doctype html>
<html lang="${t.lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#FFF6E6">
<link rel="canonical" href="${url}">
${Object.entries(alt).map(([l, u]) => `<link rel="alternate" hreflang="${l}" href="${u}">`).join('')}<link rel="alternate" hreflang="x-default" href="${alt.fr}">
<meta name="author" content="${AUTHOR.name}">
<link rel="author" href="${AUTHOR.url}">
<meta name="robots" content="${robots}">
<meta name="geo.region" content="FR-35"><meta name="geo.placename" content="Rennes"><meta name="geo.position" content="${R.geo.lat};${R.geo.lng}"><meta name="ICBM" content="${R.geo.lat}, ${R.geo.lng}">
<meta property="og:type" content="restaurant.restaurant"><meta property="og:site_name" content="The Mix Rennes"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}${OG.src}"><meta property="og:image:width" content="${OG.w}"><meta property="og:image:height" content="${OG.h}"><meta property="og:image:alt" content="${esc(t.ogAlt)}">
<meta property="og:locale" content="${t.locale}">${Object.keys(alt).filter((l) => l !== L).map((l) => `<meta property="og:locale:alternate" content="${T[l].locale}">`).join('')}
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${SITE}${OG.src}">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/fonts/lilita-one.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="/fonts/bricolage-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css?v=${ver('src/styles.css')}">
<script>document.documentElement.classList.add('js');${extra}</script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld })}</script>
</head>`;
}

function nav(L, { onHome, kind = onHome ? 'home' : 'menu' }) {
  const t = T[L];
  const base = onHome ? '' : t.home;
  return `<a class="skip" href="#main">${t.skip}</a>
<a class="announce" href="${base}#poulet-roti"><span class="announce__tag">${t.announce[0]}</span><span class="announce__txt">${t.announce[1]}</span>${icon.arrow}</a>
<header class="nav" data-nav>
  <div class="wrap nav__in">
    <a class="nav__logo" href="${t.home}" aria-label="The Mix, ${t.home_}"><img src="/logo-mix-small.webp" alt="" width="200" height="200"></a>
    <nav class="nav__links" aria-label="Sections">${t.nav.map(([h, l]) => `<a href="${base}${h}">${l}</a>`).join('')}<a class="nav__cat${kind === 'cat' ? ' is-on' : ''}" href="${CAT[L].path}">${CAT[L].nav}</a></nav>
    <div class="nav__actions">
      <span class="langs">${langsFor(kind).filter((l) => l !== L).map((l) => `<a class="lang" href="${pathOf(l, kind)}" hreflang="${l}" lang="${l}" aria-label="${T[l].langName}">${T[l].short}</a>`).join('')}</span>
      <a class="btn btn--line nav__tel" href="tel:${R.phone.tel}" aria-label="${t.call} ${R.phone.display}">${icon.phone}<span>${PH}</span></a>
      <a class="btn btn--red nav__order" href="${R.order.clickCollect}" data-order>${t.order}</a>
      <button class="nav__burger" type="button" aria-expanded="false" aria-controls="drawer" data-burger><span class="sr">${t.menuOpen}</span>${icon.menu}</button>
    </div>
  </div>
  <div class="drawer" id="drawer" hidden>
    <nav class="wrap" aria-label="Menu">${t.nav.map(([h, l]) => `<a href="${base}${h}" data-close>${l}</a>`).join('')}<a href="${t.menuPath}">${t.menuAll(TOTAL)}</a><a href="${CAT[L].path}">${CAT[L].kicker}</a>${langsFor(kind).filter((l) => l !== L).map((l) => `<a href="${pathOf(l, kind)}" hreflang="${l}" lang="${l}">${T[l].langName}</a>`).join('')}</nav>
  </div>
</header>`;
}

function footer(L) {
  const t = T[L];
  return `<footer class="foot">
  ${wave('night', 'green')}
  <div class="foot__body">
    <div class="wrap foot__in">
      <div class="foot__brand"><img src="/logo-mix.webp" alt="The Mix" width="600" height="600" loading="lazy"><p class="foot__big">${t.heroH1.join(' ')}</p></div>
      <div class="foot__cols">
        <div><p class="foot__h">${t.addrLabel}</p><p>${ADDR}</p><p><a href="tel:${R.phone.tel}">${PH}</a></p></div>
        <div><p class="foot__h">${t.order}</p><p><a href="${R.order.clickCollect}" target="_blank" rel="noopener">Click &amp; collect</a><br><a href="${R.order.uberEats}" target="_blank" rel="noopener">Uber Eats</a><br><a href="${R.order.deliveroo}" target="_blank" rel="noopener">Deliveroo</a><br><a href="${t.menuPath}">${t.menuAll(TOTAL)}</a><br><a href="${CAT[L].path}">${CAT[L].kicker}</a></p></div>
        <div><p class="foot__h">${t.follow}</p><p class="social"><a href="${R.social.instagram}" target="_blank" rel="noopener" aria-label="Instagram @themixrennes">${icon.ig}</a><a href="${R.social.tiktok}" target="_blank" rel="noopener" aria-label="TikTok @themix2rennes">${icon.tt}</a></p></div>
      </div>
    </div>
    <div class="wrap foot__legal"><p>© The Mix, Rennes · ${t.footLegal}</p><p><a href="${t.legalPath}">${t.legal}</a></p><p class="foot__by">${t.by} <a href="${AUTHOR.url}" rel="author">${AUTHOR.name}</a></p></div>
  </div>
</footer>

<div class="bar" data-bar>
  <a class="btn btn--line" href="tel:${R.phone.tel}">${icon.phone} ${t.call}</a>
  <a class="btn btn--red" href="${R.order.clickCollect}" data-order>${t.order} ${icon.arrow}</a>
</div>

<dialog class="sheet" id="order" aria-labelledby="order-t">
  <div class="sheet__in">
    <button class="sheet__x" type="button" data-sheet-close aria-label="${t.close}">${icon.close}</button>
    <h2 id="order-t" class="sheet__h">${t.sheetH}</h2>
    <ul class="sheet__list">
      ${t.sheet.map(([k, h, p]) => `<li><a class="opt opt--${k}" href="${{ cc: R.order.clickCollect, ue: R.order.uberEats, dr: R.order.deliveroo }[k]}" target="_blank" rel="noopener"><span class="opt__mark" aria-hidden="true">${k === 'cc' ? icon.bag : ''}</span><span class="opt__txt"><b>${h}</b><span>${p}</span></span>${icon.arrow}</a></li>`).join('')}
    </ul>
    <p class="sheet__phone">${t.sheetPhone} : <a href="tel:${R.phone.tel}">${PH}</a></p>
  </div>
</dialog>

<script>window.MIX=${JSON.stringify({ hours: R.hours, days: t.days, lang: L, closedNow: t.closedNow, today: t.today, open: t.open, opens: t.opens, menuOpen: t.menuOpen, menuClose: t.menuClose })}</script>
<script src="/vendor/gsap.min.js" defer></script>
<script src="/vendor/ScrollTrigger.min.js" defer></script>
<script src="/vendor/lenis.min.js" defer></script>
<script src="/main.js?v=${ver('src/main.js')}" defer></script>
</body>
</html>`;
}

// ---------- FAQ (SEO local et GEO : réponses courtes et factuelles) ----------
const FAQ = {
 "fr": {
  "h": [
   "Vos questions",
   "nos réponses"
  ],
  "q": [
   [
    "Où manger un bon shawarma à Rennes ?",
    "Chez The Mix, 28 rue Saint-Hélier, dans le quartier Saint-Hélier à deux pas de la gare de Rennes. Le shawarma poulet coûte 7,90 € : poulet mariné tranché à la broche, pain pita, cornichons et sauce aïoli. Le restaurant est noté 4,7/5 sur Google (807 avis)."
   ],
   [
    "Les falafels sont-ils faits maison ?",
    "Oui, les falafels de The Mix sont faits maison. On les trouve en sandwich (7,90 €), en entrée avec sauce tahini (4 pièces, 5,90 €, l’entrée la plus vendue) et en assiette (15,90 €)."
   ],
   [
    "Où trouver du poulet rôti à Rennes ?",
    "The Mix fait du poulet rôti tous les jours, sur commande au 02 99 59 48 51 : entier à emporter 11,90 € (15,00 € avec accompagnement), demi-poulet en assiette 12,90 €, entier en assiette 20,00 €, et en sandwich 8,90 €."
   ],
   [
    "The Mix est-il halal ?",
    "Oui, la cuisine de The Mix est halal."
   ],
   [
    "Quel type de cuisine sert The Mix ?",
    "De la street food méditerranéenne et libanaise : shawarma, falafels, brochettes grillées (chich taouk, chich kebab, agneau), poulet rôti, mezzés, mais aussi burgers, crousty et tenders."
   ],
   [
    "Y a-t-il des plats végétariens ?",
    "Oui : sandwich falafel, halloumi grec, burger halloumi végé, assiette falafel, mezzé végétalien gourmand, houmous, baba ghanouj et fatouche."
   ],
   [
    "Peut-on commander à emporter ou se faire livrer ?",
    "Oui : sur place, à emporter, en click & collect sur la commande en ligne, ou en livraison avec Uber Eats et Deliveroo. On peut aussi commander par téléphone au 02 99 59 48 51."
   ],
   [
    "The Mix fait-il traiteur pour les fêtes et événements ?",
    "Oui. The Mix prépare des plateaux à partager (poulet rôti, plateau oriental, plateau de viandes, mezzés) et des formules pour anniversaires, mariages, baptêmes et repas d’entreprise, sur commande 48 h à l’avance, à retirer au restaurant ou en livraison. Devis par téléphone au 02 99 59 48 51."
   ],
   [
    "Quels sont les horaires de The Mix ?",
    "Du mardi au dimanche de 11h30 à 23h45, et le lundi de 11h30 à 15h45 puis de 18h00 à 23h45."
   ]
  ]
 },
 "en": {
  "h": [
   "Your questions",
   "our answers"
  ],
  "q": [
   [
    "Where can I get a good shawarma in Rennes?",
    "At The Mix, 28 rue Saint-Hélier, in the Saint-Hélier district a short walk from Rennes station. The chicken shawarma is €7.90: marinated chicken sliced off the spit, pita bread, pickles and garlic aïoli. The restaurant is rated 4.7/5 on Google (807 reviews)."
   ],
   [
    "Is the falafel homemade?",
    "Yes, The Mix makes its own falafel. Have it in a wrap (€7.90), as a starter with tahini (4 pieces, €5.90, the best-selling starter) or as a plate (€15.90)."
   ],
   [
    "Where can I find roast chicken in Rennes?",
    "The Mix roasts chicken every day, order ahead on 02 99 59 48 51: whole to take away €11.90 (€15.00 with sides), half chicken plate €12.90, whole chicken plate €20.00, or in a wrap €8.90."
   ],
   [
    "Is The Mix halal?",
    "Yes, the food at The Mix is halal."
   ],
   [
    "What kind of food does The Mix serve?",
    "Mediterranean and Lebanese street food: shawarma, falafel, grilled skewers (shish taouk, shish kebab, lamb), roast chicken and mezze, plus burgers, crousty and tenders."
   ],
   [
    "Are there vegetarian options?",
    "Yes: falafel wrap, Greek halloumi, halloumi veggie burger, falafel plate, vegan mezze, hummus, baba ghanoush and fattoush."
   ],
   [
    "Can I take away or get delivery?",
    "Yes: eat in, take away, click & collect through the online ordering page, or delivery with Uber Eats and Deliveroo. You can also order by phone on 02 99 59 48 51."
   ],
   [
    "Does The Mix do catering for parties and events?",
    "Yes. The Mix prepares sharing platters (roast chicken, oriental platter, meat platter, mezze) and packages for birthdays, weddings, christenings and company lunches, ordered 48 h ahead, for pickup or delivery. Quotes by phone on 02 99 59 48 51."
   ],
   [
    "What are the opening hours?",
    "Tuesday to Sunday 11:30 am to 11:45 pm; Monday 11:30 am to 3:45 pm and 6:00 pm to 11:45 pm."
   ]
  ]
 }
};
const faqLd = (L) => ({ '@type': 'FAQPage', '@id': `${homeUrl(L)}#faq`, inLanguage: T[L].inLang, mainEntity: FAQ[L].q.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

// ---------- Données structurées ----------
const person = { '@type': 'Person', '@id': `${AUTHOR.url}/#me`, name: AUTHOR.name, url: AUTHOR.url, sameAs: [AUTHOR.github] };
const website = { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'The Mix Rennes', alternateName: ['The Mix', 'themixrennes.fr'], inLanguage: ['fr-FR', 'en'], creator: { '@id': person['@id'] }, publisher: { '@id': `${SITE}/#restaurant` } };
const restaurant = (L) => ({
  '@type': ['Restaurant', 'FastFoodRestaurant'], '@id': `${SITE}/#restaurant`, name: 'The Mix', url: `${SITE}/`,
  image: [`${SITE}${OG.src}`], logo: `${SITE}/icon-512.png`,
  description: T[L].desc, acceptsReservations: false, menu: menuUrl(L), hasMenu: { '@id': `${menuUrl(L)}#menu` },
  servesCuisine: ['Méditerranéenne', 'Libanaise', 'Moyen-Orient', 'Shawarma', 'Falafel', 'Poulet rôti', 'Grillades', 'Fast-food', 'Halal'], priceRange: '€',
  areaServed: { '@type': 'City', name: 'Rennes' }, hasMap: mapsUrl,
  amenityFeature: [{ '@type': 'LocationFeatureSpecification', name: 'Accès fauteuil roulant', value: true }, { '@type': 'LocationFeatureSpecification', name: 'Halal', value: true }],
  potentialAction: { '@type': 'OrderAction', target: R.order.clickCollect, deliveryMethod: ['http://purl.org/goodrelations/v1#DeliveryModePickUp'] },
  keywords: 'shawarma Rennes, falafel Rennes, poulet rôti Rennes, restaurant méditerranéen Rennes, restaurant libanais Rennes, fast food Saint-Hélier, halal Rennes',
  telephone: R.phone.tel, address: { '@type': 'PostalAddress', streetAddress: R.address.street, postalCode: R.address.postalCode, addressLocality: R.address.city, addressRegion: 'Bretagne', addressCountry: 'FR' },
  geo: { '@type': 'GeoCoordinates', latitude: R.geo.lat, longitude: R.geo.lng },
  sameAs: Object.values(R.social),
  aggregateRating: { '@type': 'AggregateRating', ratingValue: R.rating.value, reviewCount: R.rating.count },
  openingHoursSpecification: R.hours.flatMap((h) => h.slots.map(([o, c]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][h.day], opens: o, closes: c }))),
});
const webpage = (L, url, title, desc, extra = {}) => ({ '@type': 'WebPage', '@id': `${url}#webpage`, url, name: title, description: desc, inLanguage: T[L].inLang, isPartOf: { '@id': website['@id'] }, about: { '@id': `${SITE}/#restaurant` }, author: { '@id': person['@id'] }, primaryImageOfPage: `${SITE}${OG.src}`, ...extra });
const menuLd = (L) => ({
  '@type': 'Menu', '@id': `${menuUrl(L)}#menu`, name: T[L].menuPageH1, url: menuUrl(L), inLanguage: T[L].inLang,
  hasMenuSection: MENU.categories.filter((c) => c.items.length).map((c) => ({
    '@type': 'MenuSection', name: catName(c, L),
    hasMenuItem: c.items.map((it) => ({ '@type': 'MenuItem', name: name(it, L), ...(descr(it, L) ? { description: descr(it, L) } : {}), ...(IMG['menu/' + it.id] ? { image: `${SITE}/img/menu/${it.id}.webp` } : {}), ...(it.price != null && !it.plus ? { offers: it.variants ? it.variants.map(([lab, p]) => ({ '@type': 'Offer', name: vlabel(lab, L), price: p.toFixed(2), priceCurrency: 'EUR' })) : { '@type': 'Offer', price: it.price.toFixed(2), priceCurrency: 'EUR' } } : {}), ...(VEG.has(it.id) ? { suitableForDiet: 'https://schema.org/VegetarianDiet' } : {}) })),
  })),
});

// ---------- Accueil ----------
function home(L) {
  const t = T[L];
  const url = homeUrl(L);
  const cats = t.menuCats.map((id) => MENU.categories.find((c) => c.id === id)).filter(Boolean);
  return `${head(L, {
    title: t.title, desc: t.desc, url, alt: Object.fromEntries(LANGS.map((l) => [l, homeUrl(l)])),
    ld: [restaurant(L), website, webpage(L, url, t.title, t.desc), faqLd(L), person],
    extra: "try{if(!sessionStorage.getItem('mix-roll')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('intro')}catch(e){}",
  })}
<body class="is-home">
<div class="loader" aria-hidden="true">
  <div class="loader__in">${loaderSvg}<p class="loader__txt">${t.loader}<span class="dots"><i>.</i><i>.</i><i>.</i></span></p></div>
</div>
${nav(L, { onHome: true })}

<main id="main">

<!-- HERO : le badge du logo, avec la broche à l'intérieur -->
<section class="hero" aria-labelledby="hero-t">
  <div class="wrap hero__in">
    <div class="hero__copy">
      <ul class="chips" data-hero>${t.heroChips.map((c, i) => `<li${i === 0 ? ' class="chip--green"' : ''}>${c}</li>`).join('')}</ul>
      <h1 id="hero-t" class="h1">${t.heroH1.map((l, i) => `<span class="line${i === t.heroH1.length - 1 ? ' line--accent' : ''}"><span class="line__i">${esc(l)}</span></span>`).join(' ')}</h1>
      <p class="hero__lead" data-hero>${t.heroLead}</p>
      <div class="hero__cta" data-hero>
        <a class="btn btn--red btn--lg" href="${R.order.clickCollect}" data-order>${t.orderLong} ${icon.arrow}</a>
        <a class="btn btn--line btn--lg" href="#carte">${t.seeMenu}</a>
      </div>
      <a class="rating" href="${reviewsUrl}" target="_blank" rel="noopener" data-hero><span class="stars" aria-hidden="true">${icon.star.repeat(5)}</span><span>${t.rating(R.rating.value, R.rating.count)}</span></a>
    </div>
    <div class="hero__visual">
      <div class="badge-big" data-badge>
        <div class="badge-big__media" data-swap>${video('broche-tranche', t.vidShawarma, 'is-on')}${video('roti-hero', t.vidRoti)}</div>
        <svg class="badge-big__arc" viewBox="0 0 200 200" aria-hidden="true"><path d="M0 74 Q 60 36 200 58 L200 0 L0 0Z"/></svg>
        <svg class="badge-big__wave" viewBox="0 0 200 200" aria-hidden="true"><path d="M0 160 Q 70 136 120 156 Q 165 172 200 150 L200 200 L0 200Z"/></svg>
      </div>
      ${t.stickers.map(([label, id], i) => `<a class="sticker sticker--${i ? 'green' : 'red'}" href="#signatures"><span>${label}</span><b>${price(P(id), L)}</b></a>`).join('')}
    </div>
  </div>
</section>

<!-- SIGNATURES -->
<section class="sigs" id="signatures" aria-labelledby="sig-t">
  ${wave('navy', 'cream')}
  <div class="sigs__body">
    <div class="wrap">
      <div class="head">
        ${h2('sig-t', t.sigH2)}
        <p class="lead">${t.sigLead}</p>
      </div>
      <ul class="sigs__grid">
        ${t.sigs.map((s) => `
        <li class="sig sig--${s.tone}">
          <div class="sig__plate">${IMG['menu/' + s.id] ? img('menu/' + s.id, s.name, { sizes: '(min-width: 1100px) 240px, (min-width: 640px) 34vw, 64vw' }) : `<!-- Photo du ${esc(s.name)} à fournir par le restaurant --><span class="sig__soon"><img src="/logo-mix.webp" alt="" width="600" height="600" loading="lazy"><b>${t.soon}</b></span>`}</div>
          <p class="sig__price">${byId[s.id].variants ? `<small>${t.from}</small> ` : ''}${price(P(s.id), L)}</p>
          <div class="sig__body">
            <p class="sig__hook">${s.hook}</p>
            <h3 class="sig__name">${esc(s.name)}${s.veg ? vegMark(t, true) : ''}</h3>
            <p class="sig__text">${s.text}</p>
            <a class="btn btn--red sig__btn" href="${R.order.clickCollect}" data-order>${t.order} ${icon.arrow}</a>
          </div>
        </li>`).join('')}
      </ul>
    </div>
  </div>
</section>

<!-- NOUVEAU : POULET RÔTI (visuel tiré de l'affiche du restaurant) -->
<!-- Ruban de transition vers le poulet rôti -->
<div class="ribbon-wrap" aria-hidden="true"><div class="ribbon"><div class="ribbon__track">${[0, 1].map(() => `<span class="ribbon__set">${t.ribbon.concat(t.ribbon).map((r) => `<span>${r}</span><i>✦</i>`).join('')}</span>`).join('')}</div></div></div>

<section class="roti" id="poulet-roti" aria-labelledby="pr-t">
  <div class="roti__body">
    <div class="wrap roti__in">
      <div class="roti__visual">
        <div class="roti__img">${img('feature/poulet-roti', t.rotiAlt, { sizes: '(min-width: 900px) 36vw, 80vw' })}</div>
        <svg class="roti__ring" viewBox="0 0 200 200" aria-hidden="true"><defs><path id="ring-${L}" d="M100 100 m-86 0 a86 86 0 1 1 172 0 a86 86 0 1 1 -172 0"/></defs><text><textPath href="#ring-${L}">${esc(t.prRing.repeat(2))}</textPath></text></svg>
      </div>
      <div class="roti__text">
        <p class="tag">${t.prKicker}</p>
        ${h2('pr-t', t.prH2)}
        <p class="lead">${t.prLead}</p>
        <ul class="offers">${t.prOffers.map(([lab, id, k]) => { const x = byId[id]; const p = k == null ? x.price : x.variants[k][1]; return `<li><span>${lab}</span><b>${price(p, L)}</b></li>`; }).join('')}</ul>
        <a class="btn btn--navy btn--lg" href="tel:${R.phone.tel}">${icon.phone} ${t.prCall} · ${PH}</a>
      </div>
    </div>
  </div>
</section>

<!-- LA CARTE : une catégorie à la fois, ses plats en défilement (cartes entières, flèches, sans barre) -->
<section class="carte" id="carte" aria-labelledby="ca-t">
  ${wave('navy', 'yellow')}
  <div class="carte__body">
    <div class="wrap">
      <div class="head">
        ${h2('ca-t', t.menuH2)}
        <p class="lead">${t.menuLead}</p>
      </div>
      <div class="tabs" role="tablist" aria-label="${t.menuH2.join(' ')}" data-tabs>
        ${cats.map((c, i) => `<button class="tab${i === 0 ? ' is-on' : ''}" role="tab" id="tab-${c.id}" aria-controls="panel-${c.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${catName(c, L)} <span class="tab__n">${c.items.length}</span></button>`).join('')}
      </div>
      ${cats.map((c, i) => `
      <div class="rail" role="tabpanel" id="panel-${c.id}" aria-labelledby="tab-${c.id}"${i === 0 ? '' : ' hidden'}>
        <ul class="rail__track" aria-label="${catName(c, L)}">${c.items.map((it) => dish({ ...it, cat: c.id }, L, t)).join('')}
        </ul>
      </div>`).join('')}
      <div class="carte__foot">
        <div class="rail__nav" data-rail-nav>
          <button class="round" type="button" data-rail-prev aria-label="${t.prev}">${icon.left}</button>
          <span class="rail__count" data-rail-count aria-live="polite"></span>
          <button class="round" type="button" data-rail-next aria-label="${t.next}">${icon.arrow}</button>
        </div>
        <a class="btn btn--yellow btn--lg" href="${t.menuPath}">${t.menuAll(TOTAL)} ${icon.arrow}</a>
      </div>
    </div>
  </div>
</section>

<!-- CE QUI FAIT LA DIFFÉRENCE : quatre badges ronds, comme le logo, la vidéo à l'intérieur -->
<section class="diff" id="maison" aria-labelledby="house-t">
  ${wave('cream', 'navy')}
  <div class="wrap diff__in">
    <div class="head">
      ${h2('house-t', t.houseH2)}
      <p class="lead">${t.houseLead}</p>
    </div>
    <ol class="diff__grid">
      ${t.house.map((h, i) => `
      <li class="diff__item">
        <div class="diff__badge">
          <div class="diff__media">${h.media.startsWith('img:') ? img(h.media.slice(4), '', { sizes: '(min-width: 1100px) 260px, 40vw' }) : video(h.media, h.h)}</div>
          <span class="diff__n" aria-hidden="true">0${i + 1}</span>
        </div>
        <h3 class="diff__h">${h.h}</h3>
        <p class="diff__p">${h.p}</p>
      </li>`).join('')}
    </ol>
  </div>
</section>

<!-- AVIS -->
<section class="reviews" aria-labelledby="rv-t">
  <div class="wrap">
    <div class="head reviews__head">
      ${h2('rv-t', t.revH2)}
      <p class="score"><span class="score__n" data-count="${R.rating.value}" data-dec="${t.dec}">${String(R.rating.value).replace('.', t.dec)}</span><span class="score__of">/5</span><span class="stars" aria-hidden="true">${icon.star.repeat(5)}</span><a class="score__sub" href="${reviewsUrl}" target="_blank" rel="noopener">${t.revSub(R.rating.count)} ${icon.arrow}</a></p>
    </div>
    <ul class="quotes">
      ${R.reviews.slice(0, 3).map((r, i) => `<li class="quote quote--${i}"><span class="stars" aria-hidden="true">${icon.star.repeat(5)}</span><blockquote lang="${r[L] ? L : r.lang}"><p>« ${esc(r[L] || r.fr)} »</p></blockquote><p class="quote__src">${r.source} · ${r.date.slice(0, 4)}</p></li>`).join('')}
    </ul>
  </div>
</section>

<!-- TRAITEUR : appel vers la page dédiée -->
<section class="teaser" id="traiteur" aria-labelledby="tz-t">
  ${wave('navy', 'cream')}
  <div class="teaser__body">
    <div class="wrap teaser__in">
      <div class="teaser__copy">
        <p class="tag">${CAT[L].kicker}</p>
        ${h2('tz-t', CAT[L].teaserH)}
        <p class="lead">${CAT[L].teaserLead}</p>
        <ul class="evts">${CAT[L].events.slice(0, 5).map((e) => `<li>${e}</li>`).join('')}</ul>
        <div class="teaser__cta"><a class="btn btn--red btn--lg" href="${CAT[L].path}">${CAT[L].teaserBtn} ${icon.arrow}</a></div>
        <div class="teaser__pdf">
          <a class="btn btn--line btn--lg" href="${CAT[L].pdf}" download>${icoDl} ${CAT[L].pdfBtn}</a>
          <svg class="teaser__arrow" viewBox="0 0 96 60" aria-hidden="true"><path d="M90 50 C 70 56, 40 52, 26 30 S 18 10, 10 8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="1 7"/><path d="M4 14 L10 6 L19 10" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <a class="teaser__poster" href="${CAT[L].pdf}" download aria-label="${CAT[L].pdfBtn}">${img('traiteur/affiche', CAT[L].posterAlt, { sizes: '120px' })}</a>
        </div>
      </div>
      <div class="teaser__plates">${['traiteur/royal', 'traiteur/oriental', 'traiteur/viandes'].map((k, i) => `<div class="tplate tplate--${i}">${img(k, CAT[L].plates[i].name, { sizes: '(min-width: 900px) 24vw, 45vw' })}</div>`).join('')}</div>
    </div>
  </div>
</section>

<!-- FAQ : questions fréquentes (aussi en données structurées FAQPage) -->
<section class="faq" id="faq" aria-labelledby="faq-t">
  ${wave('cream', 'navy')}
  <div class="wrap faq__in">
    <div class="faq__side">
      ${h2('faq-t', FAQ[L].h)}
      <aside class="faq__card">
        <div class="faq__media">${video('roti-rotissoire', t.vidRoti)}<span class="faq__badge"><b>${String(R.rating.value).replace('.', t.dec)}</b><span class="stars" aria-hidden="true">${icon.star.repeat(5)}</span></span></div>
        <p class="faq__big">${t.faqAside[0]}</p>
        <p class="faq__txt">${t.faqAside[1]}</p>
        <div class="faq__cta"><a class="btn btn--navy" href="tel:${R.phone.tel}">${icon.phone} ${PH}</a><a class="btn btn--red" href="${R.order.clickCollect}" data-order>${t.order} ${icon.arrow}</a></div>
      </aside>
    </div>
    <div class="faq__list">
      ${FAQ[L].q.map(([q, a], i) => `<details class="qa"${i === 0 ? ' open' : ''}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}
    </div>
  </div>
</section>

<!-- INFOS -->
<section class="infos" id="infos" aria-labelledby="in-t">
  ${wave('green', 'cream')}
  <div class="infos__body">
    <div class="wrap infos__in">
      <div class="infos__head">
        ${h2('in-t', t.infoH2)}
        <p class="lead">${t.infoLead}</p>
        <p class="open" data-open hidden></p>
        <div class="infos__facade">${img('place/facade', t.facadeAlt, { sizes: '(min-width: 900px) 40vw, 90vw' })}</div>
      </div>
      <div class="infos__cards">
        <div class="icard">
          <p class="icard__h">${t.addrLabel}</p>
          <p class="icard__big">${ADDR}</p>
          <a class="btn btn--yellow" href="${mapsUrl}" target="_blank" rel="noopener">${icon.pin} ${t.itinerary}</a>
        </div>
        <div class="icard">
          <p class="icard__h">${t.phoneLabel}</p>
          <p class="icard__big"><a href="tel:${R.phone.tel}">${PH}</a></p>
          <a class="btn btn--line" href="tel:${R.phone.tel}">${icon.phone} ${t.call}</a>
        </div>
        <div class="icard icard--wide">
          <p class="icard__h">${t.hoursLabel}</p>
          <dl class="hours">${hoursRows(t)}</dl>
          <p class="icard__note">${t.hoursNote}</p>
        </div>
        <ul class="services">${t.services.map((x) => `<li>${x}</li>`).join('')}</ul>
      </div>
    </div>
  </div>
</section>

<!-- DERNIER APPEL -->
<section class="end" aria-labelledby="end-t">
  <div class="wrap end__in">
    <img class="end__logo" src="/logo-mix.webp" alt="" width="600" height="600" loading="lazy">
    <h2 id="end-t" class="end__h"><span>${t.endH2[0]}</span> <span class="end__accent">${t.endH2[1]}</span></h2>
    <div class="end__cta">
      <a class="btn btn--red btn--lg" href="${R.order.clickCollect}" data-order>${t.orderLong} ${icon.arrow}</a>
      <a class="btn btn--line btn--lg" href="tel:${R.phone.tel}">${icon.phone} ${PH}</a>
    </div>
  </div>
</section>

</main>
${footer(L)}`;
}

// ---------- Carte complète ----------
function menuPage(L) {
  const t = T[L];
  const url = menuUrl(L);
  const cats = MENU.categories.filter((c) => c.items.length);
  const crumbs = { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'The Mix', item: homeUrl(L) }, { '@type': 'ListItem', position: 2, name: t.menuPageH1, item: url }] };
  return `${head(L, {
    title: t.menuTitle, desc: t.menuDesc, url, alt: Object.fromEntries(LANGS.map((l) => [l, menuUrl(l)])),
    ld: [restaurant(L), website, webpage(L, url, t.menuTitle, t.menuDesc, { mainEntity: { '@id': `${url}#menu` }, breadcrumb: crumbs }), menuLd(L), person],
  })}
<body class="is-menu">
${nav(L, { onHome: false })}

<main id="main">
<section class="mhero" aria-labelledby="mh-t">
  <div class="wrap">
    <a class="back" href="${t.home}">${icon.left} ${t.back}</a>
    <h1 id="mh-t" class="h1 h1--menu"><span class="line"><span class="line__i">${t.menuPageH1}</span></span></h1>
    <p class="lead">${t.menuPageLead}</p>
    <div class="hero__cta">
      <a class="btn btn--red btn--lg" href="${R.order.clickCollect}" data-order>${t.orderLong} ${icon.arrow}</a>
      <a class="btn btn--line btn--lg" href="tel:${R.phone.tel}">${icon.phone} ${PH}</a>
    </div>
  </div>
</section>

<nav class="jump" aria-label="${t.menuPageH1}">
  <div class="wrap jump__in">${cats.map((c) => `<a class="tab" href="#${c.id}">${catName(c, L)} <span class="tab__n">${c.items.length}</span></a>`).join('')}</div>
</nav>

<div class="mlist">
  ${wave('navy', 'cream')}
  <div class="mlist__body">
    <div class="wrap mlist__in">
      ${cats.map((c) => `
      <section class="mcat" id="${c.id}" aria-labelledby="h-${c.id}">
        <h2 class="mcat__h" id="h-${c.id}">${catName(c, L)}</h2>
        ${c.note ? `<p class="mcat__note">${esc(TR[L]?.notes?.[c.id] || c.note)}</p>` : ''}<ul class="rows">${c.items.map((it, k) => `${it.group && it.group !== c.items[k - 1]?.group ? `<li class="rows__group">${esc(TR[L]?.groups?.[it.group] || it.group)}</li>` : ''}${row({ ...it, cat: c.id }, L, t)}`).join('')}
        </ul>
      </section>`).join('')}
    </div>
  </div>
</div>
</main>
${footer(L)}`;
}


// ---------- Traiteur & événements ----------
// Page tirée uniquement de l'affiche « Menu Traiteur » : l'affiche, les plateaux, les mezzés,
// les événements, la commande 48 h à l'avance, le téléphone et le PDF.
const evIcon = [
  '<path d="M4 20h16M6 20v-7h12v7M6 13c2 1.5 4 1.5 6 0s4-1.5 6 0M12 13V9m0-4.5c.8.9.8 1.8 0 2.5-.8-.7-.8-1.6 0-2.5z"/>',
  '<circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/><path d="M10 5l2-2 2 2-2 2z"/>',
  '<path d="M4 10h11a5 5 0 0 1-5 5H8a4 4 0 0 1-4-4zm11 0V5a6 6 0 0 1 5 6M7 18.5a1.5 1.5 0 1 0 0 .01M14 18.5a1.5 1.5 0 1 0 0 .01"/>',
  '<circle cx="8" cy="7" r="2.5"/><circle cx="16" cy="7" r="2.5"/><circle cx="12" cy="12" r="2"/><path d="M3.5 19a4.5 4.5 0 0 1 9 0M11.5 19a4.5 4.5 0 0 1 9 0"/>',
  '<path d="M3 11l4-4 4 2 3-2 7 5-4 4-3-2-2 2-2-1-3 1z"/><path d="M11 9l3 3"/>',
  '<rect x="3" y="4" width="18" height="11" rx="1.5"/><path d="M8 20l4-5 4 5M7 9h4M7 12h7"/>',
];
const ico = (p) => `<svg class="evt__i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const icoDl = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const icoZoom = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
const zoom = (L, key, name, inner, extra = '') => `<button class="zoom" type="button" data-zoom data-src="/img/${key}.webp" data-caption="${esc(name)}"${extra} aria-label="${L === 'fr' ? 'Agrandir' : 'Enlarge'} : ${esc(name)}">${inner}<span class="zoom__i">${icoZoom}</span></button>`;
function cateringPage(L) {
  const t = T[L], C = CAT[L];
  const url = catUrl(L);
  const service = { '@type': 'Service', '@id': `${url}#service`, name: C.kicker, serviceType: L === 'fr' ? 'Traiteur' : 'Catering', description: C.desc, url, provider: { '@id': `${SITE}/#restaurant` }, areaServed: { '@type': 'City', name: 'Rennes' },
    hasOfferCatalog: { '@type': 'OfferCatalog', name: C.kicker, itemListElement: [...C.plates, ...C.mezze].map((p) => ({ '@type': 'Offer', itemOffered: { '@type': 'Product', name: p.name } })) } };
  const dl = (cls = 'btn--line') => `<a class="btn ${cls} btn--lg" href="${C.pdf}" download>${icoDl} ${C.pdfBtn}</a>`;
  return `${head(L, {
    title: C.title, desc: C.desc, url, alt: Object.fromEntries(LANGS.map((l) => [l, catUrl(l)])),
    ld: [restaurant(L), website, webpage(L, url, C.title, C.desc, { mainEntity: { '@id': `${url}#service` } }), service, person],
  })}
<body class="is-cat">
${nav(L, { onHome: false, kind: 'cat' })}

<main id="main">
<!-- 1. L'affiche et l'essentiel -->
<section class="cz-hero" aria-labelledby="ch-t">
  <div class="wrap cz-hero__in">
    <div class="cz-hero__copy">
      <p class="tag">${C.kicker}</p>
      <h1 id="ch-t" class="h1">${C.h1.map((l, i) => `<span class="line${i ? ' line--accent' : ''}"><span class="line__i">${esc(l)}</span></span>`).join(' ')}</h1>
      <p class="cz-hero__lead">${C.lead}</p>
      <p class="cz-notice"><span>48 h</span>${C.notice}</p>
      <div class="cx-cta"><a class="btn btn--red btn--lg" href="tel:${R.phone.tel}">${icon.phone} ${PH}</a>${dl()}</div>
      <p class="cz-addr">${icon.pin} ${ADDR.replace('<br>', ', ')}</p>
    </div>
    <div class="cz-poster">${zoom(L, 'traiteur/affiche', C.posterAlt, img('traiteur/affiche', C.posterAlt, { sizes: '(min-width: 900px) 34vw, 80vw', eager: true }), ` data-dl="${C.pdf}" data-dl-label="${esc(C.pdfBtn)}"`)}<a class="cz-poster__dl" href="${C.pdf}" download>${icoDl} PDF</a></div>
  </div>
</section>

<!-- 2. Les plateaux -->
<section class="cz-plates" id="plateaux" aria-labelledby="pl-t">
  ${wave('cream', 'navy')}
  <div class="wrap cz-plates__in">
    <div class="cx-intro cx-intro--center">${h2('pl-t', C.platesH)}<p class="lead">${C.platesLead}</p></div>
    <ul class="cz-gallery">${C.plates.map((p) => `<li class="cz-dish"><div class="cz-dish__img">${zoom(L, p.img, p.name, img(p.img, p.name, { sizes: '(min-width: 900px) 30vw, 90vw' }))}</div><h3>${esc(p.name)}</h3></li>`).join('')}</ul>
  </div>
</section>

<!-- 3. Les mezzés -->
<section class="cz-mezze" aria-labelledby="mz-t">
  <div class="wrap">
    <h2 id="mz-t" class="cx-kicker">${C.mezzeH.join(' ')}</h2>
    <ul class="cz-mezze__list">${C.mezze.map((m) => `<li><div class="cz-bowl">${zoom(L, m.img, m.name, img(m.img, m.name, { sizes: '160px' }))}</div><span>${esc(m.name)}</span></li>`).join('')}</ul>
  </div>
</section>

<!-- 4. Les événements -->
<section class="cz-events" aria-labelledby="ev-t">
  ${wave('navy', 'cream')}
  <div class="cz-events__body">
    <div class="wrap">
      <h2 id="ev-t" class="cx-kicker">${C.eventsH}</h2>
      <ul class="cz-events__list">${C.events.map((e, i) => `<li class="evt">${ico(evIcon[i])}<span>${e}</span></li>`).join('')}</ul>
    </div>
  </div>
</section>

<!-- 5. Appel final -->
<section class="end" aria-labelledby="ce-t">
  ${wave('green', 'navy')}
  <div class="wrap end__in">
    <img class="end__logo" src="/logo-mix.webp" alt="" width="600" height="600" loading="lazy">
    <h2 id="ce-t" class="end__h"><span>${C.endH[0]}</span> <span class="end__accent">${C.endH[1]}</span></h2>
    <p class="end__lead">${C.endLead} <b>${C.notice}.</b></p>
    <div class="end__cta"><a class="btn btn--navy btn--lg" href="tel:${R.phone.tel}">${icon.phone} ${PH}</a>${dl()}</div>
  </div>
</section>
</main>

<dialog class="lb" id="lb" aria-label="${L === 'fr' ? 'Photo agrandie' : 'Enlarged photo'}">
  <button class="lb__x" type="button" data-lb-close aria-label="${t.close}">${icon.close}</button>
  <figure class="lb__fig"><img class="lb__img" alt=""><figcaption class="lb__cap"></figcaption></figure>
  <a class="btn btn--red lb__dl" href="#" download hidden>${icoDl} <span></span></a>
</dialog>
${footer(L)}`;
}

// ---------- Mentions légales et confidentialité ----------
// Les informations sur la société exploitante (raison sociale, SIRET, directeur de la publication) sont à fournir par le restaurant.
const LEGAL = {
  fr: {
    title: 'Mentions légales et confidentialité · The Mix Rennes',
    desc: 'Mentions légales, hébergement, crédits et politique de confidentialité du site de The Mix, rue Saint-Hélier à Rennes.',
    h1: 'Mentions légales', h1b: 'et confidentialité',
    todo: 'à compléter par le restaurant',
    blocks: (todo) => [
      ['Éditeur du site', `<p>The Mix, restaurant<br>${esc(addr)}<br>Téléphone : <a href="tel:${R.phone.tel}">${PH}</a></p><p>Société exploitante (raison sociale, forme juridique, capital), numéro SIRET et RCS, numéro de TVA intracommunautaire : <em>${todo}</em>.</p>`],
      ['Directeur de la publication', `<p>Le gérant de The Mix : <em>nom ${todo}</em>.</p>`],
      ['Conception et réalisation', `<p><a href="${AUTHOR.url}" rel="author">${AUTHOR.name}</a></p>`],
      ['Hébergement', '<p>GitHub, Inc. (GitHub Pages)<br>88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis<br><a href="https://github.com" target="_blank" rel="noopener">github.com</a></p>'],
      ['Propriété intellectuelle et crédits', `<p>Le nom, le logo et les photos des plats appartiennent à The Mix. Les vidéos de la broche et la photo du shawarma pané sont extraites des vidéos de Yass Vidéo consacrées au restaurant. Les autres vidéos et certaines photos d’illustration proviennent de Pexels et d’Unsplash, sous leurs licences respectives. Toute reproduction sans autorisation est interdite.</p><p>Prix et horaires indicatifs, relevés en novembre 2026, sous réserve de modification. Les commandes passées en click &amp; collect, sur Uber Eats ou sur Deliveroo sont soumises aux conditions de ces services.</p>`],
      ['Données personnelles', '<p>Ce site ne collecte aucune donnée personnelle : il n’a ni formulaire, ni compte, ni newsletter, ni outil de mesure d’audience, ni publicité. Les polices, les images, les vidéos et les scripts sont hébergés sur le site lui-même : votre navigateur ne contacte aucun service tiers en consultant les pages.</p><p>Comme tout hébergeur, GitHub enregistre des journaux techniques (dont l’adresse IP) pour assurer la sécurité et le bon fonctionnement du service. Voir la <a href="https://docs.github.com/fr/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">déclaration de confidentialité de GitHub</a>.</p>'],
      ['Cookies', '<p>Le site ne dépose aucun cookie. Il garde seulement en mémoire de session une indication technique (« mix-roll ») pour ne pas rejouer l’animation d’ouverture à chaque page ; elle s’efface à la fermeture de l’onglet et ne sert à aucun suivi. Aucun consentement n’est donc nécessaire.</p>'],
      ['Liens vers d’autres services', '<p>Les boutons de commande et les liens mènent vers laddition (click &amp; collect), Uber Eats, Deliveroo, Google Maps, Instagram et TikTok. Une fois sur ces sites, leurs propres politiques de confidentialité et de cookies s’appliquent.</p>'],
      ['Vos droits', `<p>Conformément au RGPD et à la loi Informatique et Libertés, vous disposez d’un droit d’accès, de rectification et d’effacement des données vous concernant. Pour toute question, contactez The Mix au <a href="tel:${R.phone.tel}">${PH}</a> ou à l’adresse du restaurant. Vous pouvez aussi saisir la <a href="https://www.cnil.fr" target="_blank" rel="noopener">CNIL</a>.</p>`],
    ],
    updated: 'Dernière mise à jour : novembre 2026',
  },
  en: {
    title: 'Legal notice and privacy · The Mix Rennes',
    desc: 'Legal notice, hosting, credits and privacy policy of the website of The Mix, rue Saint-Hélier, Rennes.',
    h1: 'Legal notice', h1b: 'and privacy',
    todo: 'to be provided by the restaurant',
    blocks: (todo) => [
      ['Publisher', `<p>The Mix, restaurant<br>${esc(addr)}<br>Phone: <a href="tel:${R.phone.tel}">${PH}</a></p><p>Operating company (name, legal form, share capital), SIRET and RCS numbers, EU VAT number: <em>${todo}</em>.</p>`],
      ['Publication director', `<p>The manager of The Mix: <em>name ${todo}</em>.</p>`],
      ['Design and development', `<p><a href="${AUTHOR.url}" rel="author">${AUTHOR.name}</a></p>`],
      ['Hosting', '<p>GitHub, Inc. (GitHub Pages)<br>88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA<br><a href="https://github.com" target="_blank" rel="noopener">github.com</a></p>'],
      ['Intellectual property and credits', '<p>The name, logo and dish photos belong to The Mix. The spit videos and the breaded shawarma photo come from Yass Vidéo’s videos about the restaurant. Other videos and some illustration photos come from Pexels and Unsplash, under their respective licences. Any reproduction without permission is prohibited.</p><p>Prices and opening hours are indicative, noted in November 2026 and subject to change. Orders placed via click &amp; collect, Uber Eats or Deliveroo are subject to those services’ terms.</p>'],
      ['Personal data', '<p>This website collects no personal data: no forms, no accounts, no newsletter, no analytics, no advertising. Fonts, images, videos and scripts are hosted on the site itself: your browser contacts no third-party service while you browse.</p><p>Like any host, GitHub keeps technical logs (including IP addresses) for security and reliability. See the <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">GitHub privacy statement</a>.</p>'],
      ['Cookies', '<p>The site sets no cookies. It only keeps a technical flag in session storage (“mix-roll”) so the opening animation does not replay on every page; it is cleared when you close the tab and is never used for tracking. No consent is therefore required.</p>'],
      ['Links to other services', '<p>Order buttons and links lead to laddition (click &amp; collect), Uber Eats, Deliveroo, Google Maps, Instagram and TikTok. Once on those sites, their own privacy and cookie policies apply.</p>'],
      ['Your rights', `<p>Under the GDPR you have the right to access, correct and erase data about you. For any question, contact The Mix on <a href="tel:${R.phone.tel}">${PH}</a> or at the restaurant’s address. You may also contact the French data protection authority, the <a href="https://www.cnil.fr/en" target="_blank" rel="noopener">CNIL</a>.</p>`],
    ],
    updated: 'Last updated: November 2026',
  },
};
const legalUrl = (L) => `${SITE}${T[L].legalPath}`;
function legalPage(L) {
  const t = T[L], g = LEGAL[L];
  const url = legalUrl(L);
  return `${head(L, {
    title: g.title, desc: g.desc, url, alt: { fr: legalUrl('fr'), en: legalUrl('en') },
    ld: [webpage(L, url, g.title, g.desc), website, person], robots: 'noindex, follow',
  })}
<body class="is-legal">
${nav(L, { onHome: false, kind: 'legal' })}

<main id="main">
<section class="mhero" aria-labelledby="lg-t">
  <div class="wrap">
    <a class="back" href="${t.home}">${icon.left} ${t.back}</a>
    <h1 id="lg-t" class="h1 h1--legal"><span class="line"><span class="line__i">${g.h1}</span></span> <span class="line line--accent"><span class="line__i">${g.h1b}</span></span></h1>
  </div>
</section>
<div class="legal">
  ${wave('navy', 'cream')}
  <div class="legal__body">
    <div class="wrap legal__in">
      ${g.blocks(g.todo).map(([h, b]) => `<section class="legal__block"><h2>${h}</h2>${b}</section>`).join('')}
      <p class="legal__updated">${g.updated}</p>
    </div>
  </div>
</div>
</main>
${footer(L)}`;
}

// ---------- Écriture ----------
rmSync('dist', { recursive: true, force: true });
for (const p of ['dist/en/menu', 'dist/carte', 'dist/en/legal', 'dist/mentions-legales']) mkdirSync(p, { recursive: true });
cpSync('public', 'dist', { recursive: true });
cpSync('src/styles.css', 'dist/styles.css');
cpSync('src/main.js', 'dist/main.js');
writeFileSync('dist/index.html', home('fr'));
writeFileSync('dist/en/index.html', home('en'));
writeFileSync('dist/carte/index.html', menuPage('fr'));
writeFileSync('dist/en/menu/index.html', menuPage('en'));
writeFileSync('dist/mentions-legales/index.html', legalPage('fr'));
writeFileSync('dist/en/legal/index.html', legalPage('en'));
for (const l of LANGS) { mkdirSync(`dist${CAT[l].path}`, { recursive: true }); writeFileSync(`dist${CAT[l].path}index.html`, cateringPage(l)); }
writeFileSync('dist/robots.txt', `User-agent: *
Allow: /

# Les robots des IA (ChatGPT, Claude, Perplexity, Google) sont les bienvenus : fiche résumée dans /llms.txt
User-agent: GPTBot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Google-Extended
Allow: /

Sitemap: ${SITE}/sitemap.xml
`);
const today = new Date().toISOString().slice(0, 10);
const group = (urls) => urls.map((loc) => `<url><loc>${loc}</loc><lastmod>${today}</lastmod>${LANGS.map((l, i) => `<xhtml:link rel="alternate" hreflang="${l}" href="${urls[i]}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${urls[0]}"/></url>`).join('\n');
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${group(LANGS.map(homeUrl))}
${group(LANGS.map(menuUrl))}
${group(LANGS.map(catUrl))}
</urlset>
`);
writeFileSync('dist/.nojekyll', '');
const hoursTxt = [1, 2, 3, 4, 5, 6, 0].map((d) => { const h = R.hours.find((x) => x.day === d); return `- ${T.fr.days[d]} : ${h?.slots.map(([a, b]) => `${a}–${b}`).join(', ') || 'fermé'}`; }).join('\n');
writeFileSync('dist/llms.txt', `# The Mix — restaurant à Rennes (shawarma, falafel, poulet rôti)

> Restaurant méditerranéen et libanais, fast food halal, 28 rue Saint-Hélier, 35000 Rennes (quartier Saint-Hélier, près de la gare). Shawarma poulet, falafels maison, poulet rôti tous les jours, brochettes grillées, burgers, crousty. Noté ${R.rating.value}/5 sur Google (${R.rating.count} avis).

## Infos pratiques
- Adresse : ${addr}
- Téléphone : ${R.phone.display}
- Sur place, à emporter, click & collect (${R.order.clickCollect}), livraison Uber Eats (${R.order.uberEats}) et Deliveroo (${R.order.deliveroo})
- Halal. Salle accessible en fauteuil roulant. Titres-restaurant acceptés.
- Instagram : ${R.social.instagram} · TikTok : ${R.social.tiktok}

## Horaires
${hoursTxt}

## Plats phares
${T.fr.sigs.map((x) => `- ${x.name} : ${byId[x.id].variants ? 'dès ' : ''}${price(P(x.id), 'fr')}. ${x.text}`).join('\n')}
- Poulet rôti : entier à emporter 11,90 € (15,00 € avec accompagnement), demi-poulet en assiette 12,90 €, en sandwich 8,90 €. Tous les jours, sur commande.

## Traiteur et événements
${CAT.fr.lead} Sur commande 48 h à l’avance, par téléphone au ${R.phone.display}.
- Plateaux à partager : ${CAT.fr.plates.map((p) => p.name).join(', ')}
- Mezzés : ${CAT.fr.mezze.map((p) => p.name).join(', ')}
- Pour : ${CAT.fr.events.join(', ')}
- Menu traiteur (PDF) : ${SITE}${CAT.fr.pdf}

## Questions fréquentes
${FAQ.fr.q.map(([q, a]) => `### ${q}\n${a}`).join('\n\n')}

## Pages
- Accueil : ${homeUrl('fr')} (English : ${homeUrl('en')})
- Carte complète avec les prix : ${menuUrl('fr')}
- Traiteur et événements (plateaux à partager, mezzés, menu traiteur en PDF) : ${catUrl('fr')}
`);
writeFileSync('dist/site.webmanifest', JSON.stringify({ name: 'The Mix Rennes', short_name: 'The Mix', start_url: '/', display: 'browser', background_color: '#FFF6E6', theme_color: '#FFF6E6', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] }));
writeFileSync('dist/404.html', `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page introuvable · The Mix</title><meta name="robots" content="noindex"><link rel="icon" href="/icon-192.png" type="image/png"><link rel="stylesheet" href="/styles.css"></head><body class="nf"><main><img src="/logo-mix.webp" alt="The Mix" width="120" height="120"><h1 class="h2">Page introuvable</h1><p>Cette page n’existe pas. <a href="/">Retour à l’accueil</a> · <a href="/carte/">La carte</a> · <a href="/en/">English</a></p></main></body></html>`);
console.log('dist/ prêt : version 3 (accueil, carte, mentions ; FR, EN ; llms.txt)');
