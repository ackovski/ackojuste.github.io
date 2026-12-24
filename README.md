# Portfolio de Juste Fourier ACKO

Site statique publié par GitHub Pages, sans étape de construction ni ressource externe.

- `index.html` : tout le contenu (textes, dates, liens). C'est le fichier à modifier pour une mise à jour courante. Après une modification d'un fichier `.css` ou `.js`, augmenter le numéro `?v=` de ses liens en haut de la page, pour que les navigateurs chargent la nouvelle version.
- `theme.css` : couleurs et tuiles. Les couleurs principales sont sur la première ligne `:root`.
- `style.css` : mise en page de base.
- `interactif.js` et `interactif.css` : migration, alerte, intrus à trouver, réseau à protéger, carte du parcours, compétences prouvées. Une nouvelle expérience ou compétence s'ajoute aussi dans `PREUVES` et `COMPETENCES`.
- `carte.js` : fond de carte (Natural Earth, domaine public).
- `theme.js` : réseau animé.
- `script.js` : animations, tri d'alertes et schémas des projets. Sans JavaScript, la page reste lisible.
- `photo.jpg` : le portrait à côté du nom.
- `documents/` : rapports de projets en PDF. `CV_ACKO.pdf` : le CV ouvert par le bouton « Voir le CV ».
- `fonts/` : police Lexend, licence OFL.

Aperçu local : `python3 -m http.server` puis http://localhost:8000.
