// Portfolio de Juste Fourier ACKO. Sans script, toute la page reste lisible.
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Suivi du défilement : parcours, menu ---------- */
const articles = $$('.ville article');
const liens = $$('.entete nav a');
const cibles = liens.map(a => $(a.getAttribute('href')));
const curseur = document.createElement('span');
curseur.className = 'curseur'; curseur.setAttribute('aria-hidden', 'true');
$('.entete nav').append(curseur);
function suivre() {
  const repere = innerHeight * .6;
  for (const a of articles) {
    const r = a.getBoundingClientRect();
    const t = calme.matches ? 1 : Math.min(1, Math.max(0, (repere - r.top) / r.height));
    a.style.setProperty('--trait', t);
    a.classList.toggle('vu', t > 0);
  }
  let actif = null;
  const fond = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 4; // en bas de page, c'est la dernière section
  liens.forEach((a, k) => {
    const r = cibles[k].getBoundingClientRect();
    if (fond ? k === liens.length - 1 : r.top <= innerHeight * .4 && r.bottom > innerHeight * .4) { a.setAttribute('aria-current', 'true'); if (a.offsetParent) actif = a; }
    else a.removeAttribute('aria-current');
  });
  // Le soulignement glisse vers la section active
  curseur.classList.toggle('on', !!actif);
  if (actif) curseur.style.transform = `translate(${actif.offsetLeft + 6}px, ${actif.offsetTop + actif.offsetHeight - 5}px) scaleX(${(actif.offsetWidth - 12) / 100})`;
}
let image = 0;
addEventListener('scroll', () => { image ||= requestAnimationFrame(() => { image = 0; suivre(); }); }, { passive: true });
addEventListener('resize', suivre);
document.fonts?.ready.then(suivre);
suivre();

/* ---------- Animations jouées une seule fois ----------
   Rien n'est masqué dans la page elle-même : sans script, ou en mouvement réduit, tout est affiché. */
if (!calme.matches && 'IntersectionObserver' in window) {
  // Compteurs du premier écran : 900 ms, puis la valeur écrite dans la page
  $$('.chiffres strong').forEach(n => {
    const fin = n.textContent, but = parseInt(fin, 10), suffixe = fin.replace(/^\d+/, '');
    let debut = 0;
    const pas = t => {
      debut ||= t;
      const v = Math.min(1, (t - debut) / 900);
      n.textContent = v === 1 ? fin : Math.round(but * (1 - (1 - v) ** 3)) + suffixe;
      if (v < 1) requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  });
  // Apparition des blocs situés sous l'écran
  const blocs = $$('.etude-cas > .large, .piliers article, .paire article, .fiche, .aussi, .puces, .mur, .suite').filter(b => b.getBoundingClientRect().top > innerHeight);
  const arrivee = new IntersectionObserver(l => {
    let rang = 0;
    for (const { target, isIntersecting, boundingClientRect: r } of l) {
      if (!isIntersecting && r.top > 0) continue;
      arrivee.unobserve(target); target.classList.remove('attend');
      if (isIntersecting) target.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 450, delay: 70 * rang++, easing: 'cubic-bezier(.2, .7, .3, 1)', fill: 'backwards' });
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  blocs.forEach(b => { b.classList.add('attend'); arrivee.observe(b); });
}

/* ---------- Menu en verre liquide ----------
   Le verre dépoli vient de la feuille de style ; ce script ajoute la courbure du bord. */
// Adapté de « Liquid Glass Button » d'Aakash Mehra (21st.dev), sans dépendance.
// Chromium courbe l'image derrière le bord ; Safari et Firefox affichent un verre dépoli.
{
const entete = $('.entete'), barre = $('.large', entete), bord = $('.verre-bord', entete);

const courbe = CSS.supports('backdrop-filter', 'url(#x)') && !(/Safari/.test(navigator.userAgent) && !/Chrome|Chromium|Edg|OPR/.test(navigator.userAgent)) && !/Firefox/.test(navigator.userAgent);
const opaque = matchMedia('(prefers-reduced-transparency: reduce)').matches;

// Carte de déplacement : rouge = horizontal, vert = vertical, 128 = rien ne bouge
function carte(l, h, r, biseau) {
  const dist = (x, y) => { const a = Math.abs(x) - l / 2 + r, b = Math.abs(y) - h / 2 + r; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - r; };
  const plier = x => { const u = 1 - x, d = (1 - u ** 4) ** .75; if (d < 1e-6) return 0; const t = Math.atan(Math.min(u ** 3 / d, 8)); return Math.sin(t - Math.asin(Math.sin(t) / 1.5)); };
  const phi = [0]; for (let d = 1; d <= biseau; d++) phi[d] = phi[d - 1] + plier(d / biseau);
  const lire = p => { if (p <= 0) return 0; if (p >= biseau) return phi[biseau]; const i = Math.floor(p), f = p - i; return phi[i] * (1 - f) + phi[i + 1] * f; };
  const champ = new Float32Array(l * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) champ[y * l + x] = lire(-dist(x - l / 2 + .5, y - h / 2 + .5));
  const img = new ImageData(l, h), d = img.data, n = v => 128 + Math.max(-1, Math.min(1, v * 1.35)) * 127;
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
    const i = (y * l + x) * 4, x0 = Math.max(0, x - 1), x1 = Math.min(l - 1, x + 1), y0 = Math.max(0, y - 1), y1 = Math.min(h - 1, y + 1);
    d[i] = n((champ[y * l + x1] - champ[y * l + x0]) / (x1 - x0)); d[i + 1] = n((champ[y1 * l + x] - champ[y0 * l + x]) / (y1 - y0)); d[i + 2] = 128; d[i + 3] = 255;
  }
  const c = document.createElement('canvas'); c.width = l; c.height = h; c.getContext('2d').putImageData(img, 0, 0);
  return c.toDataURL();
}
let cle = '', rang = 0, defs;
async function poser() {
  const l = barre.offsetWidth, h = barre.offsetHeight, k = l + 'x' + h;
  if (!courbe || opaque || k === cle) return;
  cle = k;
  const url = carte(l, h, parseFloat(getComputedStyle(barre).borderRadius), Math.min(22, h >> 1)), id = 'verre-' + ++rang, m = 60;
  const im = new Image(); im.src = url; await im.decode().catch(() => {});
  if (k !== cle) return;
  const canal = (s, v, n) => `<feDisplacementMap in="SourceGraphic" in2="c" scale="${s}" xChannelSelector="R" yChannelSelector="G" result="d${n}"/><feColorMatrix in="d${n}" values="${v}" result="${n}"/>`;
  const boite = document.createElement('div');
  boite.innerHTML = `<svg class="verre-filtre" width="0" height="0" aria-hidden="true"><filter id="${id}" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" x="${-m}" y="${-m}" width="${l + 2 * m}" height="${h + 2 * m}"><feImage href="${url}" x="0" y="0" width="${l}" height="${h}" preserveAspectRatio="none" result="c"/>${canal(48, '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0', 'r')}${canal(46, '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0', 'v')}${canal(44, '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0', 'b')}<feBlend in="r" in2="v" mode="screen" result="rv"/><feBlend in="rv" in2="b" mode="screen"/></filter></svg>`;
  const neuf = boite.firstElementChild;
  entete.append(neuf); bord.style.backdropFilter = `url(#${id}) saturate(1.5)`; defs?.remove(); defs = neuf;
}
new ResizeObserver(poser).observe(barre);
}

/* ---------- Pied de page : l'année en cours, à l'heure de Paris ---------- */
$('#annee').textContent = new Date().toLocaleDateString('en-US', { timeZone: 'Europe/Paris', year: 'numeric' });

/* ---------- Ce que j'apporte : les quatre cartes s'empilent pendant le défilement ---------- */
{
const pile = $('.piliers'), cartes = $$('article', pile);
let base = 84, empile = false;
const haut = k => base + k * 12;
pile.classList.add('pile');
cartes.forEach((c, k) => c.style.setProperty('--k', k));
function mesurer() { // une carte plus haute que l'écran ne doit jamais rester coincée
  pile.classList.remove('colle');
  base = $('.entete').offsetHeight + 26; pile.style.setProperty('--base', base + 'px');
  empile = !calme.matches && Math.max(...cartes.map(c => c.offsetHeight)) + haut(cartes.length - 1) + 12 <= innerHeight;
  pile.classList.toggle('colle', empile);
  empiler();
}
function empiler() {
  const tops = cartes.map(c => c.getBoundingClientRect().top), h = cartes[0].offsetHeight;
  cartes.forEach((c, k) => { c.style.scale = empile && k < cartes.length - 1 ? 1 - .035 * (1 - Math.min(1, Math.max(0, (tops[k + 1] - haut(k + 1)) / h))) : ''; });
}
// Au clavier, la carte qui contient le lien actif repasse devant
pile.addEventListener('focusin', ev => {
  const k = cartes.indexOf(ev.target.closest('article')), s = cartes[k + 1];
  if (empile && s && ev.target.matches(':focus-visible') && s.getBoundingClientRect().top < ev.target.getBoundingClientRect().bottom)
    scrollTo({ top: pile.getBoundingClientRect().top + scrollY + k * (cartes[0].offsetHeight + 16) - haut(k), behavior: 'instant' });
});
let attente = 0;
addEventListener('scroll', () => { attente ||= requestAnimationFrame(() => { attente = 0; empiler(); }); }, { passive: true });
addEventListener('resize', mesurer);
calme.addEventListener('change', mesurer);
document.fonts?.ready.then(mesurer);
mesurer();
}

/* ---------- Projets secondaires : dépliage en hauteur ---------- */
{
const d = $('.aussi'), titre = $('summary', d);
let anim = null, ouvrir = false;
titre.addEventListener('click', ev => {
  if (calme.matches || !d.animate) return;
  ev.preventDefault();
  const depart = d.offsetHeight;
  ouvrir = anim ? !ouvrir : !d.open;
  anim?.cancel();
  d.open = true;
  const s = getComputedStyle(d), ferme = titre.offsetHeight + parseFloat(s.paddingTop) + parseFloat(s.paddingBottom), but = ouvrir ? d.offsetHeight : ferme;
  d.style.overflow = 'clip';
  anim = d.animate([{ height: depart + 'px' }, { height: but + 'px' }], { duration: 250, easing: 'ease-out' });
  anim.onfinish = () => { d.open = ouvrir; d.style.overflow = ''; anim = null; };
});
}

/* ---------- Schémas des projets ----------
   boites : [id, texte, x, y, largeur, genre]   (centre de la boîte, sur 400 x 320)
   liens  : [de, vers, genre]                    genre : '' passe, 'non' bloqué, 'obs' observation, 'mal' attaque
   zones  : [texte, x, y, largeur, hauteur]                                                       */
const SCHEMAS = {
  ids: { titre: 'Kali Linux attaque DVWA dans un réseau Docker, Suricata observe le trafic',
    zones: [['Réseau Docker isolé', 14, 130, 372, 176]],
    boites: [['s', 'Suricata', 200, 60, 110, 'cle'], ['k', 'Kali Linux', 82, 226, 104, 'mal'], ['r', 'docker0', 200, 226, 84], ['d', 'DVWA', 320, 226, 88]],
    liens: [['k', 'r', 'mal'], ['r', 'd', 'mal'], ['r', 's', 'obs']] },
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
    else if (!calme.matches) o += `<circle class="paquet ${g}" r="5"><animateMotion path="${d}" dur="1.6s" begin="indefinite"/></circle>`;
  });
  for (const [, t, x, y, l, g = ''] of s.boites) o += `<rect class="boite ${g}" x="${x - l / 2}" y="${y - 18}" width="${l}" height="36" rx="7"/><text class="txt ${g}" x="${x}" y="${y + 5}">${t}</text>`;
  return o + '</svg>';
}
const schemas = $$('.schema').filter(el => SCHEMAS[el.dataset.schema]);
schemas.forEach(el => { el.innerHTML = dessiner(el.dataset.schema); });
// Le trafic circule une seule fois, quand le schéma arrive à l'écran
const vue = new IntersectionObserver(l => l.forEach(({ target, isIntersecting }) => {
  if (!isIntersecting) return;
  vue.unobserve(target);
  $$('.paquet', target).forEach((c, k) => setTimeout(() => { const m = c.firstElementChild; c.classList.add('va'); m.onend = () => c.remove(); m.beginElement(); }, k * 350));
}), { threshold: .5 });
if (!calme.matches) schemas.forEach(el => vue.observe(el));

/* ---------- pfSense : zones, flux autorisés, flux bloqués (règles du rapport) ---------- */
{
const VUES = {
  zones: ['Zones', ['Internet : tout ce qui est extérieur', 'Réseau interne : les postes de travail', 'DMZ : les serveurs exposés, à part']],
  oui: ['Flux autorisés', ['Postes vers serveurs : HTTPS seulement', 'Postes vers Internet : web et DNS', 'Serveurs vers Internet : web et heure (NTP)']],
  non: ['Flux bloqués', ['Serveurs vers postes : tout', 'Internet vers l\'intérieur : tout, par défaut', 'Postes vers serveurs : tout sauf HTTPS']],
};
const el = $('.flux'), T = [
  ['oui', 'M80 236C80 190 120 152 166 148'], ['oui fin', 'M184 112V70'], ['oui', 'M116 236C124 206 152 176 188 148'], ['oui fin', 'M212 148C248 176 274 204 282 231'],
  ['oui', 'M322 236C322 190 280 152 234 148'], ['oui fin', 'M216 112V70'],
  ['non', 'M284 236C276 206 244 182 214 166'], ['non', 'M200 64V96'], ['non', 'M116 236C124 206 156 182 186 166'],
];
const boite = (t, x, y, l, g = '') => `<rect class="boite ${g}" x="${x - l / 2}" y="${y - 18}" width="${l}" height="36" rx="7"/><text class="txt ${g}" x="${x}" y="${y + 5}">${t}</text>`;
el.innerHTML = `<svg viewBox="0 0 400 320" aria-hidden="true"><defs><marker id="pointe" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z"/></marker></defs>
<g data-v="zones"><rect class="zone" x="100" y="14" width="200" height="64" rx="10"/><rect class="zone" x="14" y="196" width="170" height="110" rx="10"/><rect class="zone" x="216" y="196" width="170" height="110" rx="10"/></g><text class="zone-nom" x="28" y="294">Réseau interne</text><text class="zone-nom" x="230" y="294">DMZ</text>
${T.map(([g, d]) => `<path class="f-${g.split(' ')[0]}" data-v="${g.split(' ')[0]}" pathLength="1" d="${d}"${g.includes('fin') ? ' marker-end="url(#pointe)"' : ''}/>`).join('')}
${[[208, 160], [200, 98], [190, 164]].map(([x, y]) => `<path class="stop f-non" data-v="non" d="M${x - 6} ${y - 6}l12 12m0-12l-12 12"/>`).join('')}
${boite('Internet', 200, 46, 92)}${boite('pfSense', 200, 130, 104, 'cle')}${boite('Postes', 99, 254, 92)}${boite('Serveurs', 301, 254, 98)}</svg>
<div class="flux-choix" role="group" aria-label="Ce que montre le schéma">${Object.entries(VUES).map(([k, [t]]) => `<button type="button" data-k="${k}">${t}</button>`).join('')}</div><ul class="flux-dit" aria-live="polite"></ul>`;
const montrer = k => {
  el.dataset.vue = k;
  $$('button', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
  $('.flux-dit', el).innerHTML = VUES[k][1].map(t => `<li>${t}</li>`).join('');
};
el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) montrer(b.dataset.k); });
montrer('zones');
}

/* ---------- Un lien vers un projet replié l'ouvre ---------- */
function deplier() {
  const c = location.hash.length > 1 && document.getElementById(location.hash.slice(1)), d = c && c.closest('details');
  if (d && !d.open) { d.open = true; c.scrollIntoView(); }
}
addEventListener('hashchange', deplier); deplier();
}
