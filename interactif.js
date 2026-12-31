// Parties interactives. Sans script : la carte est masquée, l'alerte se lit en entier, les compétences restent en liste.
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Une alerte parmi des centaines d'événements ----------
   Console de surveillance fictive : journal en direct, enquête, isolement, nettoyage, règle. */
{
const zone = $('#alerte'), soc = $('#soc'), etapes = $$('#etapes > li'), pause = $('#pause'), precedent = $('#avant'), suivant = $('#apres');
const GESTE = 5000, ETAPE = 9500, RANG = 34, PIEGE = 30, borne = v => Math.min(1, Math.max(0, v)), doux = v => v * v * (3 - 2 * v);
const JOURNAL = [['POSTE-017', 'msedge.exe', 'Page web ouverte'], ['SRV-FIC-01', 'système', 'Fichier lu'], ['POSTE-203', 'outlook.exe', 'Courriel reçu'], ['SRV-AD-01', 'système', 'Session ouverte'], ['POSTE-088', 'excel.exe', 'Document enregistré'], ['POSTE-131', 'explorer.exe', 'Dossier ouvert'], ['SRV-WEB-02', 'système', 'Connexion web'], ['POSTE-076', 'spoolsv.exe', 'Impression lancée'], ['POSTE-054', 'explorer.exe', 'Clé USB retirée'], ['SRV-AD-01', 'système', 'Session fermée'], ['POSTE-162', 'msedge.exe', 'Fichier téléchargé']];
// Techniques du référentiel MITRE ATT&CK
const ARBRE = [['outlook.exe', 'Pièce jointe ouverte', 'T1566.001'], ['winword.exe', 'facture_mars.docm', 'T1204.002'], ['powershell.exe', '-w hidden -enc SQBFAFgA…', 'T1059.001'], ['Connexion sortante', '203.0.113.24, port 443', 'T1071.001']];
const ACTIONS = ['Fermer les sessions du compte', 'Supprimer facture_mars.docm', 'Changer le mot de passe', 'Vérifier les autres postes'];
const ligne = i => {
  const piege = i === PIEGE, [poste, prog, fait] = piege ? ['POSTE-042', 'powershell.exe', 'Commande masquée'] : i === PIEGE - 3 ? ['POSTE-042', 'winword.exe', 'Document ouvert'] : JOURNAL[i * 7 % JOURNAL.length];
  const s = 4 + (i - PIEGE) * 2, h = new Date(Date.UTC(2026, 0, 1, 9, 12, s)).toISOString().slice(11, 19);
  return `<li${piege ? ' class="piege"' : ''}><span>${h}</span><b>${poste}</b><span class="prog">${prog}</span><span>${fait}</span><em>${piege ? 'Élevée' : 'Info'}</em></li>`;
};
soc.innerHTML = `<div class="soc-haut"><b>Événements en direct</b><span id="soc-total"></span></div><div class="soc-barres">${'<i></i>'.repeat(44)}</div>
<div class="soc-corps"><ol class="soc-flux">${Array.from({ length: PIEGE + 14 }, (_, k) => ligne(PIEGE + 13 - k)).join('')}</ol>
<div class="soc-fiche"><div class="soc-titre"><div><b>POSTE-042</b><span>Comptabilité, 09:12</span></div><em id="soc-etat"></em></div>
<div class="soc-vue"><ul class="soc-arbre">${ARBRE.map(([a, b, t]) => `<li><div><b>${a}</b><span>${b}</span></div><small>${t}</small></li>`).join('')}</ul><div class="soc-pied"><span id="soc-dit"></span><button type="button" tabindex="-1" id="soc-isoler">Isoler le poste</button></div></div>
<div class="soc-vue"><ul class="soc-actions">${ACTIONS.map(a => `<li><i></i><span>${a}</span><small></small></li>`).join('')}</ul></div>
<div class="soc-vue"><dl class="soc-regle"><dt>Quand</dt><dd><code>winword.exe</code> lance <code>powershell.exe</code></dd><dt>Alors</dt><dd><s>Signaler</s> <strong>Bloquer et signaler</strong></dd><dt>Essai sur 30 jours</dt><dd id="soc-essai"></dd></dl><div class="soc-pied"><span id="soc-note"></span><button type="button" tabindex="-1" id="soc-garder">Enregistrer la règle</button></div></div></div></div>
<svg class="soc-souris" viewBox="0 0 20 24"><path d="M2 1v18l5-4 3 7 3-1-3-7h7z"/></svg>`;
soc.querySelectorAll('button').forEach(b => { b.disabled = true; });
const flux = $('.soc-flux', soc), lignes = $$('li', flux), piege = $('.piege', flux), barres = $$('.soc-barres i', soc), fiche = $('.soc-fiche', soc), vues = $$('.soc-vue', soc), noeuds = $$('.soc-arbre li', soc), actions = $$('.soc-actions li', soc), souris = $('.soc-souris', soc), etat = $('#soc-etat'), total = $('#soc-total'), isoler = $('#soc-isoler'), garder = $('#soc-garder');
const texte = (n, t) => { if (n.textContent !== t) n.textContent = t; };
const avance = document.createElement('div'); avance.className = 'avance'; avance.setAttribute('aria-hidden', 'true');
avance.innerHTML = etapes.map(() => '<i><b></b></i>').join(''); $('#etapes').before(avance);
const jauges = $$('b', avance);
let e = 0, temps = calme ? ETAPE : 0, marche = !calme, decide = false, ici = -1, avant = 0, demande = 0, visible = false; // e : étape, temps : ms dans l'étape
// La souris va du point de départ au bouton, puis clique
function cliquer(bouton, v) {
  souris.style.opacity = v > 0 && v < 1 ? 1 : 0;
  bouton.classList.toggle('appui', v > .72 && v < .86);
  if (!(v > 0 && v < 1)) return;
  const a = soc.getBoundingClientRect(), b = bouton.getBoundingClientRect(), t = doux(borne(v / .65));
  const x = a.width * .45, y = a.height * .45;
  souris.style.transform = `translate(${x + (b.left - a.left + b.width * .6 - x) * t}px, ${y + (b.top - a.top + b.height * .5 - y) * t}px)`;
}
// Chaque étape joue son geste, puis laisse le temps de lire
function peindre() {
  const q = borne(temps / GESTE), p = (e + borne(temps / ETAPE)) / 5;
  jauges.forEach((j, i) => { j.style.transform = `scaleX(${i < e ? 1 : i > e ? 0 : borne(temps / ETAPE)})`; });
  if (e !== ici) {
    // Passage d'une étape à l'autre : 300 ms
    if (ici >= 0 && !calme) [...etapes[e].children].slice(1).forEach(n => n.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' }));
    ici = e; etapes.forEach((li, i) => { li.classList.toggle('ici', i === e); const b = $('h3 button', li); if (b) b.setAttribute('aria-current', i === e ? 'step' : 'false'); }); }
  // Le journal défile, ralentit, et l'alerte arrive
  const lu = e ? PIEGE + 1 : 12 + (PIEGE - 11) * (1 - (1 - borne(q / .62)) ** 1.6);
  flux.style.transform = `translateY(${(lu - lignes.length) * RANG}px)`;
  piege.classList.toggle('vu', e > 0 || q > .62);
  texte(total, `${(18412 + Math.floor(p * 2600)).toLocaleString('fr-FR')} ce matin`);
  barres.forEach((b, i) => { const k = i + Math.floor(p * 60); b.style.height = `${28 + 34 * Math.abs(Math.sin(k * 1.7) + Math.sin(k * .53)) / 2 + (k % 5) * 5}%`; b.classList.toggle('rouge', (e > 0 || q > .62) && k === 57); });
  fiche.classList.toggle('ouverte', e > 0);
  vues.forEach((v, i) => v.classList.toggle('vue', i === (e < 3 ? 0 : e - 2)));
  // L'enquête remonte de la commande au courriel, puis descend vers la connexion
  const ordre = [.5, .3, .08, .7];
  noeuds.forEach((n, i) => { n.classList.toggle('vu', e > 1 || (e === 1 && q > ordre[i])); });
  const isole = e > 2 || (e === 2 && q > .5);
  soc.classList.toggle('isole', isole);
  texte($('#soc-dit'), isole ? 'Coupé du réseau à 09:18' : e === 1 && q < .7 ? 'Recherche en cours' : 'Le document a lancé la commande');
  texte(isoler, isole ? 'Poste isolé' : 'Isoler le poste'); isoler.classList.toggle('fait', isole);
  texte(etat, e === 4 ? 'Clos' : e === 3 ? 'Nettoyage' : isole ? 'Isolé' : e === 1 && q < .7 ? 'Élevée' : 'Incident confirmé'); etat.className = isole ? 'calme' : '';
  actions.forEach((a, i) => {
    const v = e > 3 ? 1 : e < 3 ? 0 : borne((q - .06 - i * .17) / (i === 3 ? .3 : .15));
    a.classList.toggle('cours', v > 0 && v < 1); a.classList.toggle('fait', v === 1);
    texte($('small', a), i === 3 && v ? `${Math.round(v * 240)} sur 240` : v === 1 ? 'Fait' : '');
  });
  const garde = e === 4 && q > .72;
  soc.classList.toggle('regle', e === 4 && q > .16);
  texte($('#soc-essai'), e === 4 && q > .34 ? '1 cas retrouvé, aucune fausse alerte' : 'En cours');
  texte($('#soc-note'), garde ? 'Règle active à 11:05' : 'Modification non enregistrée');
  texte(garder, garde ? 'Enregistrée' : 'Enregistrer la règle'); garder.classList.toggle('fait', garde);
  cliquer(e === 4 ? garder : isoler, e === 2 ? q / .58 : e === 4 ? (q - .4) / .42 : 0);
}
const fini = () => e === 0 && !decide ? temps >= GESTE : e === 4 && temps >= ETAPE; // la démo attend la décision du visiteur
function commandes() {
  precedent.disabled = e === 0; suivant.disabled = e === 4;
  pause.textContent = e === 4 && temps >= ETAPE ? 'Rejouer' : marche ? 'Pause' : 'Reprendre';
  soc.classList.toggle('arret', !marche);
}
function pas(t) {
  demande = 0;
  if (!visible || !marche) return;
  temps += Math.min(60, t - (avant || t)); avant = t;
  if (fini()) { temps = e ? ETAPE : GESTE; peindre(); commandes(); return; }
  if (temps >= ETAPE) {
    e++; temps = 0; commandes();
  }
  peindre();
  demande = requestAnimationFrame(pas);
}
const lancer = () => { avant = 0; if (marche && !fini()) demande ||= requestAnimationFrame(pas); };
function aller(k) {
  if (k > 0) decider();
  e = k; temps = calme ? ETAPE : 0; peindre(); commandes(); lancer();
}
// Premier pas : le visiteur trie l'alerte. Passer à la suite donne aussi la réponse.
const tri = document.createElement('div'); tri.className = 'tri'; tri.setAttribute('aria-live', 'polite');
tri.innerHTML = '<p>À vous de trier : que feriez-vous de cette alerte ?</p><div><button type="button" data-v="1">Vraie attaque</button><button type="button" data-v="0">Fausse alerte</button></div>';
function decider(v) {
  if (decide) return;
  decide = true; etapes[0].classList.remove('attente');
  if (v === undefined) tri.remove(); else tri.innerHTML = `<p tabindex="-1"><strong>${v === '1' ? 'Bien vu.' : 'C\'était une vraie attaque.'}</strong> ${v === '1' ? 'Voici ma décision.' : 'Dans le doute, on vérifie avant de fermer.'}</p>`;
}
tri.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return;
  decider(b.dataset.v); $('p', tri).focus({ preventScroll: true });
  temps = calme ? ETAPE : Math.min(temps, GESTE); peindre(); commandes(); lancer();
});
etapes[0].classList.add('attente'); etapes[0].append(tri);
zone.classList.add('vivante');
etapes.forEach((li, i) => {
  const b = document.createElement('button'), h = $('h3', li);
  b.type = 'button'; b.textContent = h.textContent; h.replaceChildren(b);
  li.dataset.rang = `Étape ${i + 1} sur ${etapes.length}`;
  b.addEventListener('click', () => aller(i));
});
$('#commandes').hidden = false; pause.hidden = calme;
precedent.addEventListener('click', () => aller(e - 1));
suivant.addEventListener('click', () => aller(e + 1));
pause.addEventListener('click', () => {
  if (e === 4 && temps >= ETAPE) { marche = true; aller(0); return; }
  marche = !marche;
  commandes(); lancer();
});
// La démo s'arrête dès qu'elle sort de l'écran et reprend au même endroit
new IntersectionObserver(l => { visible = l.at(-1).isIntersecting; if (visible) lancer(); }, { threshold: .3 }).observe(zone);
commandes();
peindre();
}

/* ---------- La cellule de crise ----------
   CHOIX : [réponse du plan, autre réponse, ce que l'autre réponse provoque, place de la bonne réponse].
   ETATS : pour chaque moment, ce qui change avant puis après la décision. { service : [texte, genre] } */
{
const CHOIX = [
  ['Déclarer un incident majeur', 'Attendre un diagnostic complet', 'Pendant ce temps, l\'attaquant garde son accès et progresse.', 1],
  ['Passer aux dossiers papier', 'Demander aux soignants de patienter', 'Les soins s\'arrêtent, sans heure de retour connue.', 0],
  ['Couper le prestataire et isoler l\'annuaire', 'Éteindre tous les serveurs', 'Tout s\'arrête, même ce qui marchait, et une partie des traces disparaît.', 1],
  ['La copie de 23 h 00', 'La copie la plus récente', 'L\'attaquant revient avec les données restaurées.', 1],
  ['L\'annuaire et le stockage', 'Le dossier patient, le plus urgent', 'Il redémarre, mais personne ne peut s\'y connecter.', 0],
  ['Suspendre la reprise', 'Continuer, la fin est proche', 'Le travail déjà fait pousse à continuer. C\'est justement le piège.', 1],
];
const SERVICES = ['Accès du prestataire', 'Annuaire des comptes', 'Dossier patient', 'Imagerie médicale', 'Tiers payant', 'Sauvegardes'];
const ETATS = [
  [{ 0: ['Suspect', 'doute'], 1: ['Échecs de connexion', 'doute'], 2: ['Inaccessible', 'mal'], 3: ['Perturbée', 'doute'], 4: ['Perturbé', 'doute'], 5: ['À vérifier', 'doute'] }, {}],
  [{}, { 2: ['Dossiers papier', 'secours'], 3: ['Consultation locale', 'secours'], 4: ['Traitement différé', 'secours'] }],
  [{ 0: ['Utilisé par l\'attaquant', 'mal'], 1: ['Compromis', 'mal'] }, { 0: ['Coupé', 'isole'], 1: ['Isolé', 'isole'] }],
  [{ 5: ['Copies récentes piégées', 'mal'] }, { 5: ['Copie de 23 h 00 retenue', 'sain'] }],
  [{}, { 1: ['En restauration', 'secours'] }],
  [{ 1: ['Compte inconnu actif', 'mal'] }, { 1: ['Reprise suspendue', 'isole'] }],
];
const liste = $('#moments'), moments = $$('#moments > li'), etat = $('#etat');
let m = 0, justes = 0;
$('#cellule').classList.add('jeu'); etat.hidden = false;
etat.innerHTML = `<p class="etat-titre"><strong>État des services</strong><span></span></p><dl>${SERVICES.map(s => `<div><dt>${s}</dt><dd></dd></div>`).join('')}</dl>`;
const lignes = $$('dd', etat), heure = $('.etat-titre span', etat);
const rang = document.createElement('p'); rang.className = 'rang'; liste.before(rang);
const jeu = document.createElement('div'); jeu.className = 'jeu-suite'; jeu.setAttribute('aria-live', 'polite'); liste.after(jeu);
const bilan = document.createElement('div'); bilan.className = 'bilan'; bilan.hidden = true; liste.before(bilan);
const poser = o => Object.entries(o).forEach(([i, [t, g]]) => {
  lignes[i].textContent = t.replace(/(\d) h (\d)/, '$1\u00a0h\u00a0$2'); lignes[i].className = g;
  if (!calme) lignes[i].animate([{ opacity: .2 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
});
const vers = el => { el.tabIndex = -1; el.focus({ preventScroll: true }); if (el.getBoundingClientRect().top < 110) el.scrollIntoView({ block: 'center', behavior: calme ? 'auto' : 'smooth' }); };
function montrer(bouge) {
  moments.forEach((li, i) => { li.hidden = i !== m; li.classList.remove('decide'); $('.verdict', li)?.remove(); });
  rang.textContent = `Décision ${m + 1} sur ${moments.length}`; rang.hidden = false; bilan.hidden = true;
  poser(ETATS[m][0]); heure.textContent = $('.heure', moments[m]).textContent;
  const [bon, autre, , place] = CHOIX[m], l = [[bon, 1], [autre, 0]]; if (place) l.reverse();
  jeu.innerHTML = `<p class="question">Que décidez-vous ?</p><div class="reponses">${l.map(([t, v]) => `<button type="button" data-v="${v}">${t.replace(/(\d) h (\d)/, '$1&nbsp;h&nbsp;$2')}</button>`).join('')}</div>`;
  if (bouge) vers($('h3', moments[m]));
}
function finir() {
  moments.forEach(li => { li.hidden = true; }); rang.hidden = true; heure.textContent = 'Fin de l\'exercice';
  bilan.hidden = false;
  bilan.innerHTML = `<h3>${justes} décision${justes > 1 ? 's' : ''} sur ${moments.length} comme dans le plan</h3><p>Mon exercice complet compte dix événements et quatorze critères. Dix sont atteints. Il a surtout montré ce qu'il faut corriger :</p>
<dl class="faits"><div><dt>Réunir la cellule de crise</dt><dd>31&nbsp;min, cible 30</dd></div><div><dt>Écrire chaque décision</dt><dd>9 sur 10</dd></div><div><dt>Rétablir l'imagerie</dt><dd>3&nbsp;h&nbsp;51, cible 3&nbsp;h</dd></div></dl>`;
  jeu.innerHTML = '<div class="reponses fin"><button type="button" data-v="encore">Rejouer</button><a href="documents/Synthese_HELIADE.pdf" target="_blank" rel="noopener">Lire la synthèse (PDF)</a></div>';
  vers($('h3', bilan));
}
jeu.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return;
  const v = b.dataset.v;
  if (v === 'encore') { m = justes = 0; montrer(true); return; }
  if (v === 'suite') { if (++m < moments.length) montrer(true); else finir(); return; }
  const juste = v === '1'; justes += juste;
  moments[m].classList.add('decide'); poser(ETATS[m][1]);
  jeu.innerHTML = `<p class="verdict"><strong>${juste ? 'C\'est la décision du plan.' : 'Le plan prévoit autre chose.'}</strong>${juste ? '' : ` ${CHOIX[m][2]}`}</p><div class="reponses"><button type="button" class="plein" data-v="suite">${m < moments.length - 1 ? 'Continuer' : 'Voir le bilan'}</button></div>`;
  $('.situation', moments[m]).after($('.verdict', jeu)); // le verdict se lit avant l'explication
  vers($('.verdict', moments[m]));
});
montrer(false);
}

/* ---------- 2. La carte du parcours ---------- */
{
const VILLES = { bangui: ['Bangui', 359.5, 545.3], brest: ['Brest', 150.3, 82], paris: ['Paris', 212.4, 75.6] };
const VUES = { bangui: [1.5, 350, 480], brest: [1.12, 265, 305], paris: [4.2, 190, 95] }; // zoom, centre
const VOIES = ['M359.5 545.3C400 330 230 260 150.3 82', 'M150.3 82C168 58 194 56 212.4 75.6'];
const cadre = $('#globe'), carte = $('#carte'), blocs = $$('.ville[data-ville]');
carte.innerHTML = `<g class="g-monde"><path class="g-terre" d="${CARTE.terre}"/><path class="g-bord" d="${CARTE.frontieres}"/>${VOIES.map(d => `<path class="g-voie" d="${d}"/>`).join('')}${VOIES.map(d => `<path class="g-fait" pathLength="1" d="${d}"/>`).join('')}</g>`
  + Object.entries(VILLES).map(([k, [t]]) => `<g class="g-ville" data-v="${k}"><g><circle class="g-onde" r="8"/><circle class="g-point" r="8"/><text ${k === 'brest' ? 'x="-16" text-anchor="end"' : 'x="16"'} y="6">${t}</text></g></g>`).join('');
cadre.hidden = false;
const monde = $('.g-monde', carte), faits = $$('.g-fait', carte), points = $$('.g-ville', carte), cles = Object.keys(VILLES);
let ici = '', l = 600, trace = 0, montre = -1, avant = 0; // trace : longueur du voyage déjà dessinée, de 0 à 2. montre : position affichée
const H = 620, borne = v => Math.min(1, Math.max(0, v)), doux = v => v * v * (3 - 2 * v);
function cadrer([z, cx, cy]) {
  monde.style.transform = `translate(${l / 2 - cx * z}px, ${H / 2 - cy * z}px) scale(${z})`;
  monde.style.setProperty('--z', z);
  points.forEach(p => { const [, x, y] = VILLES[p.dataset.v]; p.style.transform = `translate(${l / 2 + (x - cx) * z}px, ${H / 2 + (y - cy) * z}px)`; });
}
// v : position dans le voyage. 0 Bangui, 1 Brest, 2 Paris. Le tracé suit le défilement et reste dessiné.
function viser() {
  const seuil = innerHeight * (innerWidth <= 900 ? .7 : .5), hauts = blocs.map(b => b.getBoundingClientRect().top);
  let v = 0;
  for (let i = 1; i < blocs.length; i++) v += borne(((seuil - hauts[i - 1]) / (hauts[i] - hauts[i - 1]) - .35) / .65);
  const rang = Math.min(blocs.length - 1, Math.floor(v + .02)), k = blocs[rang].dataset.ville;
  if (calme) v = rang;
  if (k !== ici) {
    const premier = !ici; ici = k;
    points.forEach(p => p.classList.toggle('ici', p.dataset.v === k)); blocs.forEach(b => b.classList.toggle('ici', b.dataset.ville === k));
    // Le point de la ville active pulse une seule fois
    if (!calme && !premier) $(`.g-ville[data-v="${k}"] .g-onde`, carte).animate([{ transform: 'scale(1)', opacity: .7 }, { transform: 'scale(4)', opacity: 0 }], { duration: 900, easing: 'ease-out' });
  }
  return v;
}
function dessiner(v) {
  trace = calme ? 2 : Math.max(trace, v);
  const actif = v > 1 ? 1 : 0;
  faits.forEach((f, i) => { const d = borne(trace - i); f.style.strokeDashoffset = 1 - d; f.style.opacity = d ? 1 : 0; f.classList.toggle('actif', i === actif); });
  const i = Math.min(1, Math.floor(v)), q = doux(v - i), a = VUES[cles[i]], b = VUES[cles[i + 1]];
  cadrer(a.map((n, j) => j ? n + (b[j] - n) * q : n * (b[0] / n) ** q));
}
// La carte rejoint la position du défilement en douceur, puis s'arrête
function suivre(t = 0) {
  image = 0;
  const v = viser(), ecart = v - montre;
  if (calme || montre < 0 || Math.abs(ecart) < .002) { montre = v; avant = 0; dessiner(v); return; }
  montre += ecart * (1 - Math.exp(-Math.min(50, avant ? t - avant : 16) / 130)); avant = t;
  dessiner(montre);
  image = requestAnimationFrame(suivre);
}
let image = 0;
new ResizeObserver(() => { // la hauteur de la carte reste fixe, les textes gardent leur taille
  const { width, height } = cadre.getBoundingClientRect(); if (!height) return;
  const u = H / height; l = width * u;
  carte.setAttribute('viewBox', `0 0 ${l} ${H}`);
  carte.style.setProperty('--u', u);
  points.forEach(p => p.firstElementChild.setAttribute('transform', `scale(${u})`));
  dessiner(montre < 0 ? montre = viser() : montre);
}).observe(cadre);
addEventListener('scroll', () => { image ||= requestAnimationFrame(suivre); }, { passive: true });
}

/* ---------- 3. Compétences et preuves ----------
   COMPETENCES : [nom, outils et méthodes]. PREUVES : [lieu, date, { numéro de compétence : ce qui a été fait }, lien] */
{
const COMPETENCES = [
  ['Analyse d\'alertes', 'MITRE ATT&CK, Wireshark, investigation sur Windows et Linux'],
  ['EDR', 'Déploiement, analyse et remédiation'],
  ['SIEM', 'Wazuh'],
  ['Détection d\'intrusion', 'Suricata'],
  ['Pare-feu', 'FortiGate, pfSense'],
  ['Cloisonnement', 'VLAN, 802.1X, IPsec, segmentation'],
  ['Identités et accès', 'Microsoft 365, Entra ID, Intune, Active Directory, double authentification, accès conditionnel, certificats'],
  ['Vulnérabilités', 'Nessus, Nmap, Burp Suite, méthode OWASP, audits de configuration, suivi des corrections'],
  ['Supervision', 'Zabbix, ntopng'],
  ['Automatisation', 'Python, Bash, Ansible, Docker'],
  ['Gouvernance et risques', 'ISO 27001, ISO 27005, EBIOS RM, politique de sécurité, plans de continuité et de reprise'],
  ['Données', 'SQL, Power BI, Tableau, Excel'],
];
const PREUVES = [
  ['Vertical Sea, apprentissage', 'Depuis septembre 2026', { 0: 'Investigation et suivi des incidents', 1: 'Analyse des alertes EDR', 2: 'Analyse des alertes SIEM', 4: 'Administration des pare-feux', 7: 'Scans et suivi des corrections', 10: 'Politique de sécurité, analyse de risques et plans de continuité' }],
  ['Vertical Sea, stage', 'Mars à septembre 2026', { 0: 'Investigation et remédiation des incidents', 1: 'Migration de l\'EDR de l\'entreprise', 6: 'Microsoft 365 : rôles, double authentification, accès conditionnel' }, 'etude-edr'],
  ['Alcatel-Lucent Enterprise', 'Juin à août 2025', { 0: 'Qualification des alertes sur Windows et Linux', 2: 'Surveillance avec des outils SIEM', 3: 'Surveillance avec des outils IDS', 8: 'Mise à jour des tableaux de bord' }],
  ['Laboratoire d\'attaque', 'Projet, 2025 à 2026', { 3: 'Suricata face à des attaques lancées depuis Kali Linux', 7: 'Scans, force brute et injection SQL sur un site vulnérable', 9: 'Laboratoire monté avec Docker' }, 'p-ids'],
  ['Réseau pfSense', 'Projet, décembre 2025', { 3: 'Suricata installé sur le pare-feu', 4: 'Règles entre Internet, postes et serveurs', 5: 'Serveurs exposés séparés du réseau interne', 8: 'Suivi du trafic avec ntopng' }, 'p-pfsense'],
  ['Contrôle des accès', 'Projet, 2024 à 2025', { 5: 'Une zone du réseau selon le rôle', 6: 'Certificats, FreeDiameter, LDAP et 802.1X' }, 'p-iam'],
  ['Parc et incidents', 'Projet, 2025 à 2026', { 8: 'Zabbix surveille les équipements', 9: 'Une panne ouvre un ticket GLPI toute seule' }, 'p-glpi'],
  ['Gouvernance du RSSI', 'Étude de cas, décembre 2026', { 10: 'Feuille de route pour une entreprise fictive, à quatre' }, 'p-rssi'],
  ['Groupe HÉLIADE', 'Étude de cas, décembre 2026', { 10: 'Audit, analyse de risques, plans de continuité et de reprise pour un groupe fictif' }, 'p-heliade'],
  ['SIEM Wazuh', 'Projet, fin 2024', { 0: 'Attaques simulées pour trouver les angles morts', 2: 'Collecte des journaux et règles sur mesure' }],
  ['Ansible et FortiGate', 'Projet, février 2025', { 4: 'Configuration du pare-feu par du code', 9: 'Scripts Python qui repèrent les écarts' }],
  ['Réseau programmable', 'Projet, 2025', { 5: 'Contrôle d\'accès avec Ryu et OpenFlow', 9: 'Contrôleur central qui pilote le réseau' }],
  ['Médecins Sans Frontières', '2021 à 2022', { 11: 'Contrôle des données et tableaux de bord' }],
];
$('#mur').innerHTML = PREUVES.map(([t, d, , id]) => `<li><strong>${t}</strong><span>${d}</span><p hidden></p>${id ? `<a href="#${id}" hidden>${id === 'etude-edr' || id === 'p-heliade' ? 'Lire l\'étude de cas' : 'Voir le projet'}</a>` : ''}</li>`).join('');
$('#puces').innerHTML = COMPETENCES.map(([t]) => `<button type="button">${t}</button>`).join('');
const puces = $$('#puces button'), cartes = $$('#mur li');
function choisir(k) {
  puces.forEach((b, i) => b.setAttribute('aria-pressed', i === k));
  let n = 0;
  cartes.forEach((li, i) => {
    const fait = PREUVES[i][2][k], p = $('p', li), a = $('a', li);
    li.classList.toggle('oui', !!fait); p.hidden = !fait; p.textContent = fait || ''; if (a) a.hidden = !fait; n += !!fait;
  });
  const [nom, outils] = COMPETENCES[k];
  $('#compte').innerHTML = `<strong></strong><span></span>`;
  $('#compte strong').textContent = `${nom} : ${n} expérience${n > 1 ? 's' : ''} ou projet${n > 1 ? 's' : ''} sur ${PREUVES.length}, en foncé ci-dessous`;
  $('#compte span').textContent = outils;
}
$('#puces').addEventListener('click', e => { const b = e.target.closest('button'); if (b) choisir(puces.indexOf(b)); });
choisir(1);
// La liste reste dans la page pour l'impression et sans script
$('#preuves').hidden = false; $('#langues').hidden = false; $('#liste').hidden = true;
}
}
