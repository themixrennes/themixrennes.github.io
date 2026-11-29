# The Mix — site

Site du restaurant The Mix, rue Saint-Hélier à Rennes. Version 3, direction « le badge » (formes du logo, titres en Lilita One, cartes façon autocollant). Accueil et carte complète en français (`/`, `/carte/`), en anglais (`/en/`, `/en/menu/`) et en arabe, de droite à gauche (`/ar/`, `/ar/menu/`), sans framework. Textes arabes : `i18n/ar.mjs` et `data/menu-ar.json`. Fiche pour les IA : `/llms.txt` (générée).

La version 2 est gardée en réserve sur la branche `v2` de ce dépôt.

```
npm start        # construit dist/ et l'affiche sur http://localhost:4323
npm run build    # construit dist/ seulement
```

- `build.mjs` génère les pages à partir de `data/` (restaurant, carte, traductions) et copie `public/` (images, vidéos, polices, logo) et `src/` (styles, scripts).
- À chaque push sur `main`, GitHub Actions construit le site et le publie sur GitHub Pages (`.github/workflows/pages.yml`).

## Remettre la version 2 en ligne

```
git push --force origin v2:main
```

## Google Search Console

Propriété `https://themixrennes.github.io/` validée le 28 novembre 2026 par fichier HTML : **ne jamais supprimer `public/google2f457726f419ac07.html`**. Sitemap envoyé (`/sitemap.xml`), indexation demandée pour `/` et `/carte/`.

## Domaine officiel : themixrennes.fr (branché le 29 novembre 2026)

- Hostinger (zone DNS) : 4 A @ → 185.199.108.153 / 109 / 110 / 111, CNAME www → themixrennes.github.io.
- GitHub Pages : custom domain themixrennes.fr, Enforce HTTPS activé ; fichier public/CNAME.
- Code : SITE = https://themixrennes.fr dans build.mjs (canonical, sitemap, robots, Open Graph, llms.txt).
- github.io redirige automatiquement (301) vers themixrennes.fr.
- Échéance du domaine : 28 novembre 2027. Procédure de secours : voir DOMAINE.md à la racine du projet.


## À fournir par le restaurant

- Photo du shawarma pané (la carte affiche le logo en attendant).
- Vidéos tournées chez The Mix (broche, falafels, grill) pour remplacer les vidéos libres (Pexels).
- Confirmation des horaires et accord pour citer les avis Google.
