# The Mix — site

Site du restaurant The Mix, rue Saint-Hélier à Rennes. Version 3, direction « le badge » (formes du logo, titres en Lilita One, cartes façon autocollant). Accueil et carte complète, en français (`/`, `/carte/`) et en anglais (`/en/`, `/en/menu/`), sans framework.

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

## Brancher le domaine officiel

1. Dans le dépôt sur GitHub : Settings → Pages → Custom domain, saisir le domaine.
2. Chez le registrar : un enregistrement CNAME `www` vers `themixrennes.github.io` (et les A records de GitHub Pages pour le domaine nu).
3. Settings → Secrets and variables → Actions → Variables : `SITE_URL` = `https://ledomaine.fr`, puis relancer le workflow. Les liens canoniques, le sitemap et les balises de partage prennent la nouvelle adresse.

## À fournir par le restaurant

- Photo du shawarma pané (la carte affiche le logo en attendant).
- Vidéos tournées chez The Mix (broche, falafels, grill) pour remplacer les vidéos libres (Pexels).
- Confirmation des horaires et accord pour citer les avis Google.
