# The Mix — site

Site du restaurant The Mix, rue Saint-Hélier à Rennes. Une page, en français (`/`) et en anglais (`/en/`), sans framework.

```
npm start        # construit dist/ et l'affiche sur http://localhost:4321
npm run build    # construit dist/ seulement
```

- `build.mjs` génère les pages à partir de `data/` (restaurant, carte, traductions) et copie `public/` (images, vidéos, polices, logo) et `src/` (styles, scripts).
- À chaque push sur `main`, GitHub Actions construit le site et le publie sur GitHub Pages (`.github/workflows/pages.yml`).

## Brancher le domaine officiel

1. Dans le dépôt sur GitHub : Settings → Pages → Custom domain, saisir le domaine.
2. Chez le registrar : un enregistrement CNAME `www` vers `themixrennes.github.io` (et les A records de GitHub Pages pour le domaine nu).
3. Settings → Secrets and variables → Actions → Variables : `SITE_URL` = `https://ledomaine.fr`, puis relancer le workflow. Les liens canoniques, le sitemap et les balises de partage prennent la nouvelle adresse.

## Images

Les photos des plats viennent du restaurant. Les vidéos et quelques photos sont des images libres (Pexels, Unsplash), à remplacer par des prises de vue chez The Mix.
