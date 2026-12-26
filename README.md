# Portfolio de Juste Fourier ACKO

Site statique publié par GitHub Pages, sans étape de construction ni ressource externe.

- `index.html` : tout le contenu (textes, dates, liens). C'est le fichier à modifier pour une mise à jour courante. Après une modification d'un fichier `.css` ou `.js`, augmenter le numéro `?v=` de ses liens en haut de la page, pour que les navigateurs chargent la nouvelle version.
- `theme.css` : couleurs et tuiles. Les couleurs principales sont sur la première ligne `:root`.
- `style.css` : mise en page de base.
- `interactif.js` et `interactif.css` : alerte pas à pas (textes des étapes dans `index.html`), carte du parcours, compétences prouvées. Une nouvelle expérience ou compétence s'ajoute aussi dans `PREUVES` et `COMPETENCES`.
- `carte.js` : fond de carte (Natural Earth, domaine public).
- `script.js` : suivi du défilement et schémas des projets, dont le schéma pfSense à explorer. Sans JavaScript, la page reste lisible.
- `portrait.jpg` : le portrait de l'accueil. `photo.jpg` : sa version carrée, à côté du nom sur téléphone.
- `documents/` : rapports de projets en PDF. `CV_ACKO.pdf` : le CV ouvert par le bouton « Voir le CV ».
- `fonts/` : police Lexend, licence OFL.

Aperçu local : `python3 -m http.server` puis http://localhost:8000.
