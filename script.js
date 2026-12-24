// Portfolio de Juste Fourier ACKO. Sans script, toute la page reste lisible.
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Ouverture : la migration, site par site ---------- */
const TAILLES = [48, 32, 24, 40, 32, 24, 32, 16, 48, 32, 32, 24, 40, 16, 32, 24, 32, 40, 24, 16]; // 20 sites, 608 postes
const sites = $('#sites');
sites.innerHTML = TAILLES.map(n => `<div class="site">${'<i></i>'.repeat(n)}</div>`).join('');
let minuteries = [];
function migrer() {
  minuteries.forEach(clearTimeout); minuteries = [];
  const groupes = $$('.site', sites);
  groupes.forEach(g => { g.classList.remove('encours'); $$('i', g).forEach(c => c.classList.toggle('fait', calme.matches)); });
  if (calme.matches) return;
  groupes.forEach((g, s) => {
    const debut = 700 + s * 230;
    minuteries.push(setTimeout(() => g.classList.add('encours'), debut - 260));
    $$('i', g).forEach((c, k) => minuteries.push(setTimeout(() => c.classList.add('fait'), debut + k * 16)));
  });
}
const rejouer = $('#rejouer');
rejouer.hidden = calme.matches;
rejouer.addEventListener('click', migrer);
migrer();

/* ---------- L'alerte suivie au défilement ---------- */
const ETATS = ['Alerte', 'Incident confirmé', 'Poste isolé', 'Nettoyage', 'Sous contrôle'];
const alerte = $('#alerte'), piste = $('#piste'), ecran = $('#console'), etapes = $$('#etapes li');
let etape = -1;
function montrer(e) {
  if (e === etape) return;
  etape = e;
  ecran.dataset.etape = e;
  $('#etat').textContent = ETATS[e];
  etapes.forEach((li, k) => { li.classList.toggle('ici', k === e); });
  $$('.journal p').forEach(p => { p.classList.toggle('futur', +p.dataset.des > e); p.classList.toggle('courant', +p.dataset.des === e); });
}
function regler() {
  const anime = !calme.matches && innerHeight >= 600;
  alerte.classList.toggle('anime', anime);
  if (!anime) montrer(4);
  suivre();
}

/* ---------- Suivi du défilement : alerte, parcours, menu ---------- */
const articles = $$('.ville article');
const liens = $$('.entete nav a');
const cibles = liens.map(a => $(a.getAttribute('href')));
function suivre() {
  if (alerte.classList.contains('anime')) {
    const r = piste.getBoundingClientRect();
    const p = -r.top / (r.height - innerHeight);
    montrer(Math.min(4, Math.max(0, Math.floor(p * 5))));
  }
  const repere = innerHeight * .6;
  for (const a of articles) {
    const r = a.getBoundingClientRect();
    const t = calme.matches ? 1 : Math.min(1, Math.max(0, (repere - r.top) / r.height));
    a.style.setProperty('--trait', t);
    a.classList.toggle('vu', t > 0);
  }
  liens.forEach((a, k) => {
    const r = cibles[k].getBoundingClientRect();
    if (r.top <= innerHeight * .4 && r.bottom > innerHeight * .4) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });
}
let image = 0;
addEventListener('scroll', () => { image ||= requestAnimationFrame(() => { image = 0; suivre(); }); }, { passive: true });
addEventListener('resize', regler);
regler();

/* ---------- Tri d'alertes ---------- */
const CAS = [
  { t: 'Connexion réussie à 3 h 40, après onze refus', faits: ['Compte d\'une comptable, depuis un pays où l\'entreprise n\'a personne', 'Onze demandes de double authentification refusées, la douzième acceptée'], vrai: true,
    r: 'On a insisté jusqu\'à ce que la personne accepte par lassitude. Je ferme ses sessions, je change le mot de passe et je l\'appelle.' },
  { t: 'Un outil de prise en main à distance s\'installe sur douze postes', faits: ['Mardi, 10 h, depuis l\'outil de déploiement de l\'entreprise', 'Logiciel signé, demande de changement validée la veille'], vrai: false,
    r: 'Le déploiement était prévu. Je le vérifie dans la demande, puis j\'ajoute une exception limitée à cet outil.' },
  { t: 'Une boîte mail transfère ses factures vers l\'extérieur', faits: ['Règle créée ce matin : tout message contenant « facture » part vers une adresse inconnue', 'La personne dit n\'avoir rien configuré'], vrai: true,
    r: 'C\'est souvent la préparation d\'une fraude au virement. Je supprime la règle, je sécurise le compte et je cherche ce qui est déjà parti.' },
  { t: 'Une machine interne sonde tous les ports du réseau', faits: ['Chaque dimanche à 22 h, toujours depuis le même serveur', 'Ce serveur est celui du scanner de vulnérabilités'], vrai: false,
    r: 'C\'est notre propre scan. Je le documente et j\'ajuste la règle, sans la désactiver pour les autres machines.' },
];
const zone = $('#cas'), score = $('#score');
let n = 0, justes = 0;
function poser(donnerFocus) {
  score.textContent = `Cas ${n + 1} sur ${CAS.length}`;
  const c = CAS[n];
  zone.innerHTML = `<h3 tabindex="-1">${c.t}</h3><ul>${c.faits.map(f => `<li>${f}</li>`).join('')}</ul><div class="choix"><button type="button" data-v="1">Vraie attaque</button><button type="button" data-v="0">Fausse alerte</button></div>`;
  if (donnerFocus) $('h3', zone).focus({ preventScroll: true });
}
zone.addEventListener('click', ev => {
  const b = ev.target.closest('button');
  if (!b) return;
  if (b.dataset.v) {
    const c = CAS[n], bon = (b.dataset.v === '1') === c.vrai;
    justes += bon;
    const dernier = n === CAS.length - 1;
    $('.choix', zone).outerHTML = `<div class="verdict${bon ? '' : ' rate'}"><strong>${bon ? 'Bien vu' : 'Raté'}, c'est une ${c.vrai ? 'vraie attaque' : 'fausse alerte'}.</strong><p>${c.r}</p><button type="button" class="bouton">${dernier ? 'Voir le résultat' : 'Cas suivant'}</button></div>`;
    $('.verdict button', zone).focus({ preventScroll: true });
  } else if (b.dataset.refaire) { n = 0; justes = 0; poser(true); }
  else if (++n < CAS.length) poser(true);
  else {
    score.textContent = '';
    zone.innerHTML = `<h3 tabindex="-1">${justes} sur ${CAS.length}</h3><p>${justes === CAS.length ? 'Rien ne vous a échappé.' : 'Le doute fait partie du métier : dans ce cas, on vérifie avant de fermer.'} En vrai, les alertes arrivent toute la journée, et chaque décision doit pouvoir s'expliquer.</p><div class="verdict"><button type="button" class="bouton" data-refaire="1">Recommencer</button></div>`;
    $('h3', zone).focus({ preventScroll: true });
  }
});
$('#tri').hidden = false;
poser();

/* ---------- Schémas des projets ----------
   boites : [id, texte, x, y, largeur, genre]   (centre de la boîte, sur 400 x 320)
   liens  : [de, vers, genre]                    genre : '' passe, 'non' bloqué, 'obs' observation, 'mal' attaque
   zones  : [texte, x, y, largeur, hauteur]                                                       */
const SCHEMAS = {
  ids: { titre: 'Kali Linux attaque DVWA dans un réseau Docker, Suricata observe le trafic',
    zones: [['Réseau Docker isolé', 14, 130, 372, 176]],
    boites: [['s', 'Suricata', 200, 60, 110, 'cle'], ['k', 'Kali Linux', 82, 226, 104, 'mal'], ['r', 'docker0', 200, 226, 84], ['d', 'DVWA', 320, 226, 88]],
    liens: [['k', 'r', 'mal'], ['r', 'd', 'mal'], ['r', 's', 'obs']] },
  pfsense: { titre: 'pfSense sépare Internet, le réseau interne et la DMZ. Le passage de la DMZ vers le réseau interne est bloqué',
    zones: [['Réseau interne', 14, 178, 170, 128], ['DMZ', 216, 178, 170, 128]],
    boites: [['w', 'Internet', 82, 60, 92], ['v', 'VPN', 318, 60, 72], ['p', 'pfSense', 200, 122, 104, 'cle'], ['l', 'Postes', 99, 254, 92], ['z', 'Serveurs', 301, 254, 98]],
    liens: [['w', 'p', ''], ['v', 'p', ''], ['p', 'l', ''], ['p', 'z', ''], ['z', 'l', 'non']] },
  iam: { titre: 'Le poste présente un certificat au commutateur, FreeDiameter vérifie auprès de LDAP, puis place la personne dans son VLAN',
    zones: [['VLAN selon le rôle', 214, 176, 172, 130]],
    boites: [['c', 'Certificat', 76, 60, 104], ['s', 'Commutateur', 76, 160, 118], ['f', 'FreeDiameter', 240, 60, 124, 'cle'], ['l', 'LDAP', 354, 124, 64], ['i', 'Interne', 300, 204, 92], ['e', 'Extérieur', 300, 254, 98]],
    liens: [['c', 's', ''], ['s', 'f', ''], ['f', 'l', ''], ['s', 'i', ''], ['s', 'e', '']] },
  glpi: { titre: 'Zabbix surveille les équipements et ouvre un ticket dans GLPI, traité par le technicien',
    zones: [['Équipements surveillés', 14, 176, 236, 130]],
    boites: [['a', 'Serveur', 72, 236, 88], ['b', 'Réseau', 186, 236, 84, 'mal'], ['z', 'Zabbix', 128, 92, 88, 'cle'], ['g', 'GLPI', 316, 92, 80, 'cle'], ['t', 'Technicien', 322, 236, 108]],
    liens: [['a', 'z', ''], ['b', 'z', 'mal'], ['z', 'g', ''], ['g', 't', '']] },
  rssi: { titre: 'Le RSSI ne passe plus par la DSI : il est rattaché à la Présidente et pilote le centre cyber de Lyon, avec deux relais à Barcelone et Rotterdam',
    zones: [['Centre cyber et relais', 14, 188, 372, 118]],
    boites: [['p', 'Présidente', 130, 46, 104], ['d', 'DSI', 316, 128, 64], ['r', 'RSSI', 130, 128, 78, 'cle'], ['l', 'Lyon', 200, 234, 72, 'cle'], ['b', 'Barcelone', 74, 234, 92], ['o', 'Rotterdam', 324, 234, 96]],
    liens: [['r', 'p', ''], ['r', 'd', 'non'], ['r', 'l', ''], ['l', 'b', ''], ['l', 'o', '']] },
};
function dessiner(cle) {
  const s = SCHEMAS[cle], pos = Object.fromEntries(s.boites.map(b => [b[0], b]));
  let o = `<svg viewBox="0 0 400 320" role="img" aria-label="${s.titre}">`;
  for (const [t, x, y, l, h] of s.zones) o += `<rect class="zone" x="${x}" y="${y}" width="${l}" height="${h}" rx="10"/><text class="zone-nom" x="${x + 14}" y="${y + h - 12}">${t}</text>`;
  s.liens.forEach(([a, b, g], k) => {
    const [, , x1, y1] = pos[a], [, , x2, y2] = pos[b], d = `M${x1} ${y1}L${x2} ${y2}`;
    o += `<path class="lien ${g}" d="${d}"/>`;
    if (g === 'non') { const x = (x1 + x2) / 2, y = (y1 + y2) / 2; o += `<path class="stop" d="M${x - 7} ${y - 7}l14 14m0-14l-14 14"/>`; }
    else if (!calme.matches) o += `<circle class="paquet ${g}" r="5"><animateMotion path="${d}" dur="${1.8 + k * .15}s" begin="${-k * .5}s" repeatCount="indefinite"/></circle>`;
  });
  for (const [, t, x, y, l, g = ''] of s.boites) o += `<rect class="boite ${g}" x="${x - l / 2}" y="${y - 18}" width="${l}" height="36" rx="7"/><text class="txt ${g}" x="${x}" y="${y + 5}">${t}</text>`;
  return o + '</svg>';
}
$$('.schema').forEach(el => { el.innerHTML = dessiner(el.dataset.schema); });

/* ---------- Onglets des projets ---------- */
const fiches = $$('.fiche'), barre = $('#onglets');
barre.setAttribute('role', 'tablist');
barre.setAttribute('aria-label', 'Projets');
barre.innerHTML = fiches.map(f => `<button type="button" role="tab" id="o-${f.id}" aria-controls="${f.id}">${f.dataset.onglet}</button>`).join('');
const onglets = $$('button', barre);
function ouvrir(k) {
  onglets.forEach((b, i) => { b.setAttribute('aria-selected', i === k); b.tabIndex = i === k ? 0 : -1; });
  fiches.forEach((f, i) => { f.hidden = i !== k; });
}
fiches.forEach(f => { f.setAttribute('role', 'tabpanel'); f.setAttribute('aria-labelledby', 'o-' + f.id); });
onglets.forEach((b, k) => b.addEventListener('click', () => ouvrir(k)));
barre.addEventListener('keydown', ev => {
  const pas = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
  if (!pas) return;
  const k = (onglets.indexOf(document.activeElement) + pas + onglets.length) % onglets.length;
  ouvrir(k); onglets[k].focus();
});
ouvrir(0);
}
