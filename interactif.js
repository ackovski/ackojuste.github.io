// Parties interactives. Sans script : le réseau et la carte sont masqués, les compétences restent en liste.
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- L'intrus caché derrière le réseau animé ----------
   La souris ou le doigt éclaire le réseau. L'intrus est le point rouge. */
{
const toile = $('#toile'), x = toile.getContext('2d'), tuile = toile.parentElement, dit = $('#indice-texte'), bouton = $('#montrer');
let L, H, points = [], traits = [], intrus, trouve = false, seul = true, visible = false, demande = 0;
let lampe = { x: -999, y: -999 };
const tirage = () => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; }; // toujours le même réseau
function placer() {
  const d = Math.min(devicePixelRatio || 1, 2), h = tirage();
  L = tuile.clientWidth; H = tuile.clientHeight;
  toile.width = L * d; toile.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
  const pas = L < 700 ? 60 : 74;
  points = []; traits = [];
  for (let j = 0; j * pas < H + pas; j++) for (let i = 0; i * pas < L + pas; i++) points.push({ x: (i + (h() - .5) * .75) * pas, y: (j + (h() - .5) * .75) * pas });
  // L'intrus se place au point (345, 300) du schéma : un vide entre Serveurs, Messagerie et Pare-feu
  const t = tuile.getBoundingClientRect(), c = $('svg', tuile).getBoundingClientRect();
  const cx = c.left - t.left + c.width * 345 / 520, cy = c.top - t.top + c.height * 300 / 420, loin = p => Math.hypot(p.x - cx, p.y - cy);
  intrus = points.reduce((a, b) => loin(a) < loin(b) ? a : b); intrus.x = cx; intrus.y = cy;
  points.forEach((a, i) => { for (const b of points.slice(i + 1)) if (Math.hypot(a.x - b.x, a.y - b.y) < pas * 1.3) traits.push([a, b, h()]); });
}
function peindre(t) {
  const rayon = L < 700 ? 130 : 190, eclat = (a, b) => Math.max(0, 1 - Math.hypot(a - lampe.x, b - lampe.y) / rayon);
  x.clearRect(0, 0, L, H);
  for (const [a, b, k] of traits) {
    const v = eclat((a.x + b.x) / 2, (a.y + b.y) / 2);
    x.strokeStyle = `rgba(76,96,119,${.08 + v * .34})`; x.lineWidth = 1 + v * .5;
    x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke();
    if (v > .12 && !calme) { const q = (t / 1500 + k) % 1; x.fillStyle = `rgba(38,50,63,${v * .7})`; x.beginPath(); x.arc(a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q, 2, 0, 7); x.fill(); }
  }
  for (const p of points) {
    const v = eclat(p.x, p.y), rouge = p === intrus && (trouve || (!seul && v > .5));
    x.fillStyle = rouge ? '#b5484f' : `rgba(76,96,119,${.16 + v * .6})`;
    x.beginPath(); x.arc(p.x, p.y, rouge ? 8 : 2 + v * 3, 0, 7); x.fill();
    if (rouge) { x.strokeStyle = 'rgba(181,72,79,.55)'; x.lineWidth = 2; x.beginPath(); x.arc(p.x, p.y, 14 + (calme ? 3 : Math.sin(t / 260) * 4), 0, 7); x.stroke(); }
  }
}
function boucle(t) {
  demande = 0;
  if (!visible) return;
  if (seul && !calme) lampe = { x: L * (.5 + .34 * Math.cos(t / 2300)), y: H * (.42 + .3 * Math.sin(t / 1700)) };
  peindre(t);
  if (!calme) demande = requestAnimationFrame(boucle);
}
const relancer = () => { demande ||= requestAnimationFrame(boucle); };
function annoncer() {
  dit.textContent = trouve ? 'Trouvé. Repérer ce qui ne se comporte pas comme le reste, c\'est mon métier.' : 'Un intrus se cache dans ce réseau. Passez la souris ou le doigt pour le trouver.';
  bouton.textContent = trouve ? 'Recommencer' : 'Montrer l\'intrus';
}
function eclairer(e) {
  if (e.target.closest('a, button')) return;
  const r = tuile.getBoundingClientRect();
  seul = false; lampe = { x: e.clientX - r.left, y: e.clientY - r.top };
  if (!trouve && Math.hypot(intrus.x - lampe.x, intrus.y - lampe.y) < 34) { trouve = true; annoncer(); }
  relancer();
}
tuile.addEventListener('pointermove', eclairer);
tuile.addEventListener('pointerdown', eclairer);
bouton.addEventListener('click', () => { trouve = !trouve; seul = !trouve; lampe = trouve ? { x: intrus.x, y: intrus.y } : { x: -999, y: -999 }; annoncer(); relancer(); });
annoncer(); $('#indice').hidden = false;
new ResizeObserver(() => { placer(); if (trouve) lampe = { x: intrus.x, y: intrus.y }; relancer(); }).observe(tuile);
new IntersectionObserver(e => { visible = e.at(-1).isIntersecting; relancer(); }).observe(tuile);
}

/* ---------- La migration : 20 sites rejoignent le nouvel EDR ---------- */
{
const SITES = [48, 32, 24, 40, 32, 24, 32, 16, 48, 32, 32, 24, 40, 16, 32, 24, 32, 40, 24, 16]; // postes par site, répartition illustrative
const DUREE = 13000, X = 320, Y = 230, borne = v => Math.min(1, Math.max(0, v)), doux = v => v * v * (3 - 2 * v);
const zone = $('#migration'), rejouer = $('#rejouer');
// Par groupe de cinq : deux sites sur l'ellipse intérieure (8 places), trois sur l'extérieure (12 places)
const sites = SITES.map((n, i) => {
  const g = Math.floor(i / 5), k = i % 5, dedans = k < 2;
  const angle = dedans ? (g * 2 + k + .5) / 8 * 2 * Math.PI : (g * 3 + k - 2) / 12 * 2 * Math.PI;
  return { n, x: X + (dedans ? 158 : 286) * Math.cos(angle), y: Y + (dedans ? 112 : 200) * Math.sin(angle), r: 14 + n * .22 };
});
zone.innerHTML = '<svg viewBox="0 0 640 460">' + sites.map(o => `<line class="m-fil" x1="${X}" y1="${Y}" x2="${o.x}" y2="${o.y}"/>`).join('')
  + sites.map(o => `<g class="m-site"><circle class="m-fond" cx="${o.x}" cy="${o.y}" r="${o.r}"/><circle class="m-anneau" pathLength="1" cx="${o.x}" cy="${o.y}" r="${o.r}"/><text x="${o.x}" y="${o.y}">${o.n}</text></g>`).join('')
  + `<circle class="m-paquet" r="6"/><rect class="m-coeur" x="${X - 66}" y="${Y - 34}" width="132" height="68" rx="14"/><text class="m-clair" x="${X}" y="${Y - 11}">Nouvel EDR</text><text class="m-clair" id="m-total" x="${X}" y="${Y + 13}"></text></svg>`;
const fils = $$('.m-fil', zone), ronds = $$('.m-site', zone), anneaux = $$('.m-anneau', zone), paquet = $('.m-paquet', zone), total = $('#m-total');
// p : avancement de la migration, de 0 à 1
function peindre(p) {
  let faits = 0;
  paquet.style.display = 'none';
  sites.forEach((o, i) => {
    const v = borne(p * SITES.length - i), aller = borne(v / .35), plein = borne((v - .35) / .6);
    faits += plein === 1;
    fils[i].classList.toggle('ok', aller === 1);
    ronds[i].classList.toggle('ok', plein === 1);
    anneaux[i].style.strokeDashoffset = 1 - plein;
    anneaux[i].style.visibility = plein ? '' : 'hidden';
    if (aller > 0 && aller < 1) {
      paquet.style.display = '';
      paquet.setAttribute('cx', X + (o.x - X) * doux(aller));
      paquet.setAttribute('cy', Y + (o.y - Y) * doux(aller));
    }
  });
  total.textContent = `${faits} site${faits > 1 ? 's' : ''} sur ${SITES.length}`;
}
let p = calme ? 1 : 0, avant = 0, demande = 0, visible = false;
function pas(t) {
  demande = 0;
  if (!visible || p >= 1) return;
  p = Math.min(1, p + Math.min(60, t - (avant || t)) / DUREE);
  avant = t;
  peindre(p);
  demande = requestAnimationFrame(pas);
}
const lancer = () => { avant = 0; demande ||= requestAnimationFrame(pas); };
rejouer.hidden = calme;
rejouer.addEventListener('click', () => { p = 0; lancer(); });
new IntersectionObserver(e => { visible = e.at(-1).isIntersecting; if (visible) lancer(); }, { threshold: .3 }).observe(zone);
peindre(p);
}

/* ---------- Une alerte parmi des centaines d'événements ----------
   Console de surveillance fictive : journal en direct, enquête, isolement, nettoyage, règle. */
{
const zone = $('#alerte'), soc = $('#soc'), etapes = $$('#etapes li'), rejouer = $('#rejouer-alerte');
const DUREE = 26000, RANG = 34, PIEGE = 30, borne = v => Math.min(1, Math.max(0, v)), doux = v => v * v * (3 - 2 * v);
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
let p = calme ? .56 : 0, ici = -1, avant = 0, demande = 0, visible = false; // mouvement réduit : image fixe, poste isolé
// La souris va du point de départ au bouton, puis clique
function cliquer(bouton, v) {
  souris.style.opacity = v > 0 && v < 1 ? 1 : 0;
  bouton.classList.toggle('appui', v > .72 && v < .86);
  if (!(v > 0 && v < 1)) return;
  const a = soc.getBoundingClientRect(), b = bouton.getBoundingClientRect(), t = doux(borne(v / .65));
  const x = a.width * .45, y = a.height * .45;
  souris.style.transform = `translate(${x + (b.left - a.left + b.width * .6 - x) * t}px, ${y + (b.top - a.top + b.height * .5 - y) * t}px)`;
}
// p : avancement de 0 à 1, une étape par cinquième
function peindre() {
  const e = Math.min(4, Math.floor(p * 5 + 1e-9)), q = borne(p * 5 - e);
  if (e !== ici) { ici = e; etapes.forEach((li, i) => li.classList.toggle('ici', i === e)); }
  // Le journal défile, ralentit, et l'alerte arrive
  const lu = e ? PIEGE + 1 : (PIEGE + 1) * (1 - (1 - borne(q / .62)) ** 1.6);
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
    texte($('small', a), i === 3 && v ? `${Math.round(v * 607)} sur 607` : v === 1 ? 'Fait' : '');
  });
  const garde = e === 4 && q > .72;
  soc.classList.toggle('regle', e === 4 && q > .16);
  texte($('#soc-essai'), e === 4 && q > .34 ? '1 cas retrouvé, aucune fausse alerte' : 'En cours');
  texte($('#soc-note'), garde ? 'Règle active à 11:05' : 'Modification non enregistrée');
  texte(garder, garde ? 'Enregistrée' : 'Enregistrer la règle'); garder.classList.toggle('fait', garde);
  cliquer(e === 4 ? garder : isoler, e === 2 ? q / .58 : e === 4 ? (q - .4) / .42 : 0);
}
function pas(t) {
  demande = 0;
  if (!visible || p >= 1) return;
  p = Math.min(1, p + Math.min(60, t - (avant || t)) / DUREE);
  avant = t;
  peindre();
  demande = requestAnimationFrame(pas);
}
const lancer = () => { avant = 0; if (!calme) demande ||= requestAnimationFrame(pas); };
const aller = v => { p = v; peindre(); lancer(); };
if (!calme) {
  zone.classList.add('vivante');
  etapes.forEach((li, i) => {
    const b = document.createElement('button'), t = $('h3', li);
    b.type = 'button'; b.textContent = t.textContent; t.replaceChildren(b);
    b.addEventListener('click', () => aller(i / 5));
  });
  rejouer.hidden = false;
  rejouer.addEventListener('click', () => aller(0));
}
new IntersectionObserver(e => { visible = e.at(-1).isIntersecting; if (visible) lancer(); }, { threshold: .3 }).observe(soc);
peindre();
}

/* ---------- 1. Le réseau à protéger ----------
   Chemin d'une attaque : [de, vers, protection qui l'arrête] */
{
const PROTECTIONS = { mfa: 'Double authentification', edr: 'EDR sur les postes', cloison: 'Réseau cloisonné', correctifs: 'Failles corrigées' };
const ATTAQUES = [
  { t: 'Un courriel piégé est ouvert', c: [['net', 'poste'], ['poste', 'annuaire', 'edr'], ['annuaire', 'fichiers'], ['fichiers', 'copies', 'cloison']] },
  { t: 'Un mot de passe est volé', c: [['net', 'compte', 'mfa'], ['compte', 'fichiers'], ['fichiers', 'copies', 'cloison']] },
  { t: 'Une faille du site est exploitée', c: [['net', 'web', 'correctifs'], ['web', 'annuaire', 'cloison'], ['annuaire', 'fichiers'], ['fichiers', 'copies', 'cloison']] },
];
const EXPLIQUE = {
  edr: 'L\'EDR repère le comportement du poste et l\'isole. J\'ai participé à la migration d\'un EDR sur plus de 600 postes.',
  mfa: 'Le mot de passe seul ne suffit plus. J\'ai travaillé sur la double authentification et l\'accès conditionnel de Microsoft 365.',
  cloison: 'Le pare-feu refuse le passage d\'une zone à l\'autre. C\'est le sujet de mon projet pfSense.',
  correctifs: 'La faille a été trouvée et corrigée avant l\'attaque. Les scans et le suivi des corrections font partie de mon travail.',
};
const NOMS = { net: ['Internet', 112], poste: ['Poste', 96], compte: ['Compte 365', 124], web: ['Serveur web', 126], annuaire: ['Annuaire', 110], fichiers: ['Fichiers', 106], copies: ['Sauvegardes', 140] };
const LARGE = { vue: '0 0 640 430', net: [78, 215], poste: [240, 70], compte: [240, 215], web: [260, 360], annuaire: [440, 70], fichiers: [480, 215], copies: [560, 360] };
const ETROIT = { vue: '0 0 380 480', net: [190, 40], poste: [56, 150], compte: [180, 150], web: [314, 150], annuaire: [70, 275], fichiers: [270, 335], copies: [270, 445] };
const liens = [...new Set(ATTAQUES.flatMap(a => a.c.map(([x, y]) => x + '-' + y)))].map(l => l.split('-'));
const svg = $('#simu'), petit = matchMedia('(max-width: 720px)');
function dessiner() {
  const P = petit.matches ? ETROIT : LARGE;
  svg.setAttribute('viewBox', P.vue);
  let o = '';
  for (const [a, b] of liens) { const d = `x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}"`; o += `<line class="s-fil" ${d}/><line class="s-onde" id="s-${a}-${b}" pathLength="1" ${d}/>`; }
  for (const k in NOMS) { const [t, l] = NOMS[k], [x, y] = P[k]; o += `<g class="s-noeud${k === 'net' ? ' source' : ''}" id="s-${k}"><rect x="${x - l / 2}" y="${y - 24}" width="${l}" height="48" rx="10"/><text x="${x}" y="${y + 6}">${t}</text></g>`; }
  for (const [a, b] of liens) o += `<g class="s-mur" id="m-${a}-${b}" transform="translate(${(P[a][0] + P[b][0]) / 2} ${(P[a][1] + P[b][1]) / 2})"><circle r="17"/><path d="M-7 0l5 5 9-10"/></g>`;
  svg.innerHTML = o;
}
$('#attaques').insertAdjacentHTML('beforeend', ATTAQUES.map((a, i) => `<button type="button" aria-pressed="${!i}">${a.t}</button>`).join(''));
$('#protections').insertAdjacentHTML('beforeend', Object.entries(PROTECTIONS).map(([k, t]) => `<label class="inter">${t}<input type="checkbox" role="switch" value="${k}"></label>`).join(''));
const boutons = $$('#attaques button'), bilan = $('#bilan'), detail = $('#bilan-detail');
let cas = 0, tour = 0;
const pause = ms => new Promise(r => setTimeout(r, calme ? 0 : ms));
async function attaquer() {
  const moi = ++tour, actives = new Set($$('#protections input:checked').map(i => i.value));
  dessiner();
  bilan.textContent = 'L\'attaque commence…'; detail.textContent = '';
  let pris = 0;
  for (const [a, b, garde] of ATTAQUES[cas].c) {
    await pause(260); if (moi !== tour) return;
    const onde = $(`#s-${a}-${b}`), bloque = actives.has(garde);
    onde.classList.add('va'); onde.classList.toggle('stop', bloque);
    await pause(bloque ? 420 : 620); if (moi !== tour) return;
    if (bloque) {
      $(`#m-${a}-${b}`).classList.add('on');
      const s = pris > 1 ? 's' : '';
      bilan.textContent = pris ? `Attaque arrêtée : ${pris} élément${s} touché${s}, les sauvegardes sont intactes.` : 'Attaque arrêtée avant d\'entrer.';
      detail.textContent = EXPLIQUE[garde];
      return;
    }
    $(`#s-${b}`).classList.add('pris'); pris++;
  }
  bilan.textContent = 'L\'attaque va jusqu\'aux sauvegardes.';
  detail.textContent = actives.size ? 'Ces protections n\'arrêtent pas cette attaque. Essayez-en une autre.' : 'Activez une protection pour voir ce qui change.';
}
$('#attaques').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  cas = boutons.indexOf(b); boutons.forEach(x => x.setAttribute('aria-pressed', x === b)); attaquer();
});
$('#protections').addEventListener('change', attaquer);
$('#defi').hidden = false;
dessiner();
petit.addEventListener('change', attaquer);
new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); if (!tour) attaquer(); } }, { threshold: .35 }).observe(svg);
}

/* ---------- 2. La carte du parcours ---------- */
{
const VILLES = { bangui: ['Bangui', 359.5, 545.3], brest: ['Brest', 150.3, 82], paris: ['Paris', 212.4, 75.6] };
const VUES = { bangui: [1.5, 350, 480], brest: [1.12, 265, 305], paris: [4.2, 190, 95] }; // zoom, centre
const VOIES = ['M359.5 545.3C400 330 230 260 150.3 82', 'M150.3 82C168 58 194 56 212.4 75.6'];
const cadre = $('#globe'), carte = $('#carte'), blocs = $$('.ville[data-ville]');
carte.innerHTML = `<g class="g-monde"><path class="g-terre" d="${CARTE.terre}"/><path class="g-bord" d="${CARTE.frontieres}"/>${VOIES.map(d => `<path class="g-voie" d="${d}"/>`).join('')}${VOIES.map(d => `<path class="g-fait" pathLength="1" d="${d}"/>`).join('')}</g>`
  + Object.entries(VILLES).map(([k, [t]]) => `<g class="g-ville" data-v="${k}"><g><circle r="8"/><text ${k === 'brest' ? 'x="-16" text-anchor="end"' : 'x="16"'} y="6">${t}</text></g></g>`).join('');
cadre.hidden = false;
const monde = $('.g-monde', carte), faits = $$('.g-fait', carte), points = $$('.g-ville', carte), cles = Object.keys(VILLES);
let ici = '', l = 600;
const H = 620;
function aller(k) {
  if (k === ici) return;
  ici = k;
  const [z, cx, cy] = VUES[k], rang = cles.indexOf(k);
  monde.style.transform = `translate(${l / 2 - cx * z}px, ${H / 2 - cy * z}px) scale(${z})`;
  monde.style.setProperty('--z', z);
  points.forEach(p => { const [, x, y] = VILLES[p.dataset.v]; p.style.transform = `translate(${l / 2 + (x - cx) * z}px, ${H / 2 + (y - cy) * z}px)`; p.classList.toggle('ici', p.dataset.v === k); });
  faits.forEach((f, i) => f.classList.toggle('on', rang > i));
}
function suivre() {
  const seuil = innerHeight * (innerWidth <= 900 ? .7 : .5);
  let k = blocs[0];
  for (const b of blocs) if (b.getBoundingClientRect().top < seuil) k = b;
  aller(k.dataset.ville);
}
new ResizeObserver(() => { // la hauteur de la carte reste fixe, les textes gardent leur taille
  const { width, height } = cadre.getBoundingClientRect(); if (!height) return;
  const u = H / height; l = width * u;
  carte.setAttribute('viewBox', `0 0 ${l} ${H}`);
  carte.style.setProperty('--u', u);
  points.forEach(p => p.firstElementChild.setAttribute('transform', `scale(${u})`));
  ici = ''; suivre();
}).observe(cadre);
let image = 0;
addEventListener('scroll', () => { image ||= requestAnimationFrame(() => { image = 0; suivre(); }); }, { passive: true });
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
  ['Vertical Sea, stage', 'Mars à septembre 2026', { 0: 'Investigation et remédiation des incidents', 1: 'Migration sur plus de 600 postes et 20 sites', 6: 'Microsoft 365 : rôles, double authentification, accès conditionnel' }],
  ['Alcatel-Lucent Enterprise', 'Juin à août 2025', { 0: 'Qualification des alertes sur Windows et Linux', 2: 'Surveillance avec des outils SIEM', 3: 'Surveillance avec des outils IDS', 8: 'Mise à jour des tableaux de bord' }],
  ['Laboratoire d\'attaque', 'Projet, 2025 à 2026', { 3: 'Suricata face à des attaques lancées depuis Kali Linux', 7: 'Scans, force brute et injection SQL sur un site vulnérable', 9: 'Laboratoire monté avec Docker' }, 'p-ids'],
  ['Réseau pfSense', 'Projet, décembre 2025', { 3: 'Suricata installé sur le pare-feu', 4: 'Règles entre Internet, postes et serveurs', 5: 'Serveurs exposés séparés du réseau interne', 8: 'Suivi du trafic avec ntopng' }, 'p-pfsense'],
  ['Contrôle des accès', 'Projet, 2024 à 2025', { 5: 'Une zone du réseau selon le rôle', 6: 'Certificats, FreeDiameter, LDAP et 802.1X' }, 'p-iam'],
  ['Parc et incidents', 'Projet, 2025 à 2026', { 8: 'Zabbix surveille les équipements', 9: 'Une panne ouvre un ticket GLPI toute seule' }, 'p-glpi'],
  ['Gouvernance du RSSI', 'Étude de cas, décembre 2026', { 10: 'Feuille de route pour une entreprise fictive, à quatre' }, 'p-rssi'],
  ['SIEM Wazuh', 'Projet, fin 2024', { 0: 'Attaques simulées pour trouver les angles morts', 2: 'Collecte des journaux et règles sur mesure' }],
  ['Ansible et FortiGate', 'Projet, février 2025', { 4: 'Configuration du pare-feu par du code', 9: 'Scripts Python qui repèrent les écarts' }],
  ['Réseau programmable', 'Projet, 2025', { 5: 'Contrôle d\'accès avec Ryu et OpenFlow', 9: 'Contrôleur central qui pilote le réseau' }],
  ['Médecins Sans Frontières', '2021 à 2022', { 11: 'Contrôle des données et tableaux de bord' }],
];
$('#mur').innerHTML = PREUVES.map(([t, d, , id]) => `<li><strong>${t}</strong><span>${d}</span><p hidden></p>${id ? `<a href="#${id}" hidden>Voir le projet</a>` : ''}</li>`).join('');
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
