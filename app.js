/* Best Express · maquette cliquable (données 100 % fictives)
   Aucun serveur : l'état est gardé dans le navigateur (localStorage).
   Les onglets ouverts dans le même navigateur se mettent à jour en direct
   (BroadcastChannel), ce qui simule le temps réel entre les trois espaces. */
(function () {
'use strict';

var KEY = 'bx-maquette-v1';
var EMBED = /embed=1/.test(location.search);
var bc = ('BroadcastChannel' in window) ? new BroadcastChannel('bx-maquette') : null;

/* ---------- Référentiels fictifs ---------- */
var CLIENTS = {
  ls: { nom: 'Logistique Seine', contact: 'Karim', mode: 'fin de mois', tel: '06 00 00 00 01' },
  np: { nom: 'Normandie Pharma', contact: 'Claire', mode: 'à la course', tel: '06 00 00 00 02' },
  av: { nom: 'Atelier Vexin', contact: 'Hugo', mode: 'fin de mois', tel: '06 00 00 00 03' },
  ch: { nom: 'Chimie Seine', contact: 'Nadia', mode: 'fin de mois', tel: '06 00 00 00 04' }
};
var DRIVERS = {
  pascal: { nom: 'Pascal', adr: true, note: 'gérant, seul certifié ADR' },
  mehdi: { nom: 'Mehdi', adr: false },
  julien: { nom: 'Julien', adr: false },
  sofiane: { nom: 'Sofiane', adr: false },
  yanis: { nom: 'Yanis', adr: false }
};
var VEH = {
  v1: { nom: 'Fourgon 12 m³', immat: 'AB-123-CD', type: 'T1', frigo: false },
  v2: { nom: 'Camion 20 m³ hayon', immat: 'EF-456-GH', type: 'T2', frigo: false },
  v3: { nom: 'Camion 20 m³ hayon', immat: 'IJ-789-KL', type: 'T2', frigo: false },
  v4: { nom: 'Frigorifique 20 m³', immat: 'MN-012-OP', type: 'FR', frigo: true },
  v5: { nom: 'Fourgon 12 m³', immat: 'QR-345-ST', type: 'T1', frigo: false }
};

function defaultParams() {
  return {
    gasoil: 1.75, vitesse: 60, manut: 1, chauffeur: 28, fixe: 9, structure: 12, marge: 20,
    adr: 30, urgence: 20, franchise: 30, attente: 5,
    km: { T1: 0.24, T2: 0.32, FR: 0.40 }, grille: { T1: 1.6, T2: 1.9, FR: 2.4 }, mini: 150
  };
}

/* ---------- État initial ---------- */
function initialState() {
  var c = [];
  function add(o) { c.push(Object.assign({ docs: {}, wait: 0, reserve: '', bill: null, log: [] }, o)); }
  // Journée du lundi 14/12 : tournée T1 de Mehdi, 2 clients regroupés dans le même camion
  add({ id: 'LS-4471', cli: 'ls', date: '14/12', from: 'Port de Rouen, terminal Nord', to: 'Évreux, ZI n°2, quai B', goods: '6 palettes', veh: 'v2', drv: 'mehdi', slot: '7h00 – 7h30', eta: '9h15', limit: 'avant 10h00', km: 123, price: 260, st: 'planifiee', tour: 'T1', ord: 1 });
  add({ id: 'NP-208', cli: 'np', date: '14/12', from: 'Port de Rouen, terminal Nord', to: 'Vernon, parc des Douers', goods: '4 palettes', veh: 'v2', drv: 'mehdi', slot: '7h00 – 7h30', eta: '11h00', limit: 'avant 11h30', km: 48, price: 190, st: 'planifiee', tour: 'T1', ord: 2 });
  add({ id: 'AV-090', cli: 'av', date: '14/12', from: 'Le Petit-Quevilly, entrepôt Vexin', to: 'Gisors, rue des Artisans', goods: '3 colis · 120 kg', veh: 'v1', drv: 'julien', slot: '6h30 – 7h00', eta: '8h10', limit: 'avant 9h00', km: 140, price: 245, st: 'livree', bill: 'a_controler', docs: { cmr: true, photo: true, sign: true }, wait: 0, delivered: '8h05' });
  // Courses passées à facturer
  add({ id: 'LS-4466', cli: 'ls', date: '11/12', from: 'Port de Rouen', to: 'Louviers, ZA du Bec', goods: '8 palettes', veh: 'v3', drv: 'mehdi', slot: '7h00', eta: '8h30', km: 72, price: 210, st: 'livree', bill: 'a_controler', docs: { cmr: true, photo: true, sign: true }, wait: 45, delivered: '8h41' });
  add({ id: 'NP-205', cli: 'np', date: '11/12', from: 'Grand-Quevilly, dépôt', to: 'Le Havre, port 2000', goods: '5 palettes +2/+8 °C', veh: 'v4', drv: 'sofiane', slot: '6h30', eta: '8h00', km: 180, price: 340, st: 'livree', bill: 'bloquee', docs: { cmr: false, photo: true, sign: false }, wait: 0, delivered: '7h56' });
  add({ id: 'AV-088', cli: 'av', date: '12/12', from: 'Gisors', to: 'Rouen, rive gauche', goods: '2 palettes', veh: 'v1', drv: 'julien', slot: '9h00', eta: '10h15', km: 130, price: 230, st: 'livree', bill: 'a_controler', docs: { cmr: true, photo: true, sign: true }, wait: 0, reserve: '1 carton enfoncé, accepté', delivered: '10h20' });
  add({ id: 'NP-201', cli: 'np', date: '09/12', from: 'Grand-Quevilly, dépôt', to: 'Dieppe, ZI Rouxmesnil', goods: '3 palettes +2/+8 °C', veh: 'v4', drv: 'sofiane', slot: '7h00', eta: '8h30', km: 130, price: 280, st: 'livree', bill: 'prete', docs: { cmr: true, photo: true, sign: true }, delivered: '8h22' });
  add({ id: 'LS-4459', cli: 'ls', date: '08/12', from: 'Port de Rouen', to: 'Évreux, ZI n°2', goods: '6 palettes', veh: 'v2', drv: 'mehdi', slot: '7h00', eta: '9h15', km: 123, price: 260, st: 'livree', bill: 'prete', docs: { cmr: true, photo: true, sign: true }, delivered: '9h09' });
  add({ id: 'LS-4462', cli: 'ls', date: '09/12', from: 'Port de Rouen', to: 'Bernay', goods: '5 palettes', veh: 'v3', drv: 'yanis', slot: '8h00', eta: '9h30', km: 110, price: 240, st: 'livree', bill: 'prete', docs: { cmr: true, photo: true, sign: true }, delivered: '9h26' });
  // Planning de demain (mardi 15/12) : confirmées, à affecter
  var P = [
    { id: 'LS-4472', cli: 'ls', from: 'Port de Rouen', to: 'Louviers, ZA du Bec', goods: '8 palettes', need: 'T2', start: 7, dur: 2.5, km: 72, price: 210, veh: 'v2', drv: 'mehdi', why: 'Hayon requis, Mehdi connaît le site' },
    { id: 'AV-092', cli: 'av', from: 'Louviers, ZA du Bec', to: 'Évreux, ZI n°2', goods: '2 palettes', need: 'T2', start: 9.75, dur: 1.75, km: 30, price: 150, veh: 'v2', drv: 'mehdi', why: 'Enchaîné : camion déjà à Louviers', regroup: true },
    { id: 'NP-209', cli: 'np', from: 'Grand-Quevilly, dépôt', to: 'Le Havre, port 2000', goods: '6 palettes +2/+8 °C', need: 'FR', start: 6.5, dur: 4, km: 180, price: 340, veh: 'v4', drv: 'sofiane', why: 'Seul véhicule frigorifique' },
    { id: 'AV-091', cli: 'av', from: 'Gisors', to: 'Rouen, rive gauche', goods: '3 colis · 120 kg', need: 'T1', start: 9, dur: 3, km: 130, price: 230, veh: 'v1', drv: 'julien', why: 'Petit volume : fourgon suffit' },
    { id: 'CH-310', cli: 'ch', from: 'Grand-Couronne, site Chimie Seine', to: 'Dieppe, port', goods: '4 fûts ADR', need: 'T2', adr: true, start: 8, dur: 3.5, km: 150, price: 390, veh: 'v3', drv: 'pascal', why: 'ADR : Pascal seul certifié' },
    { id: 'CH-311', cli: 'ch', from: 'Grand-Couronne, site Chimie Seine', to: 'Elbeuf, ZI', goods: '2 fûts ADR', need: 'T2', adr: true, start: 8.5, dur: 2, km: 40, price: 180, veh: 'v3', drv: 'pascal', why: 'ADR : Pascal seul certifié' }
  ];
  P.forEach(function (p) { add(Object.assign({ date: '15/12', st: 'confirmee', plan: true }, p)); });

  return {
    v: 1,
    clock: '06:00',
    params: defaultParams(),
    courses: c,
    tourStep: 0,
    planValidated: false,
    requests: [
      { id: 'DM-1', cli: 'av', canal: 'WhatsApp', at: '06:12', from: 'Gisors, rue des Artisans', to: 'Rouen, port, hangar 12', when: 'Mercredi 16/12, le matin', goods: '4 palettes', km: 140, veh: 'T2', adr: false, urg: false, st: 'nouvelle', text: 'Salut Pascal, mercredi matin 4 palettes de Gisors au port de Rouen, tu me fais un prix ?' }
    ],
    invoices: [
      { n: 'FA-2026-11-031', cli: 'ls', date: '30/11', ht: 1840, st: 'payee', courses: ['13 courses de novembre'] },
      { n: 'FA-2026-11-034', cli: 'np', date: '28/11', ht: 310, st: 'payee', courses: ['NP-196'] },
      { n: 'FA-2026-12-002', cli: 'av', date: '02/12', ht: 690, st: 'emise', courses: ['AV-081', 'AV-083', 'AV-084'], due: '01/01' }
    ],
    nextInv: 5,
    feed: [
      { t: '06:05', who: 'Système', txt: 'Missions de la journée envoyées aux 3 livreurs (validées hier à 20h15).' },
      { t: '08:05', who: 'Julien', txt: 'AV-090 livrée à Gisors. CMR signée et photos transmises à Zoé.' },
      { t: '06:12', who: 'WhatsApp', txt: 'Nouvelle demande d’Atelier Vexin (Hugo), lue et pré-chiffrée.' }
    ]
  };
}

var S;
function load() {
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (!S || S.v !== 1) { S = initialState(); persist(); }
}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function commit(toastMsg, feedItem) {
  if (feedItem) S.feed.unshift(Object.assign({ t: S.clock }, feedItem));
  persist();
  if (bc) bc.postMessage({ type: 'sync', toast: toastMsg || '' });
  render();
  if (toastMsg) toast(toastMsg);
}
function isDemo() { return route().space === 'demo'; }
if (bc) bc.onmessage = function (e) { if (e.data && e.data.type === 'sync') { load(); if (!isDemo()) { render(); if (e.data.toast && route().space !== 'client') toast(e.data.toast, true); } } };
window.addEventListener('storage', function (e) { if (e.key === KEY) { load(); if (!isDemo()) render(); } });

/* ---------- Utilitaires ---------- */
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); }
function eur(n, d) { return (Math.round(n * (d ? 100 : 1)) / (d ? 100 : 1)).toLocaleString('fr-FR', { minimumFractionDigits: d ? 2 : 0, maximumFractionDigits: d ? 2 : 0 }) + ' €'; }
function hh(h) { var H = Math.floor(h), M = Math.round((h - H) * 60); return H + 'h' + (M < 10 ? '0' : '') + M; }
function byId(id) { return S.courses.filter(function (c) { return c.id === id; })[0]; }
function toast(m, remote) {
  var t = document.getElementById('toast'); if (!t) return;
  var d = document.createElement('div'); d.textContent = (remote ? '🔄 ' : '') + m; t.appendChild(d);
  setTimeout(function () { d.remove(); }, 4200);
}
function costOf(km, vt, opts) {
  var p = S.params; opts = opts || {};
  var hours = km / p.vitesse + p.manut + (opts.wait || 0) / 60;
  var route = km * p.km[vt];
  var drv = hours * p.chauffeur, fixe = hours * p.fixe, adr = opts.adr ? p.adr : 0;
  var base = route + drv + fixe + adr;
  var total = base * (1 + p.structure / 100);
  var grille = Math.max(p.mini, km * p.grille[vt]) + (opts.urg ? p.urgence : 0) + (opts.adr ? p.adr : 0);
  return { hours: hours, route: route, drv: drv, fixe: fixe, adr: adr, struct: base * p.structure / 100, total: total, plancher: total, conseil: total / (1 - p.marge / 100), grille: grille };
}
function vtOf(c) { return VEH[c.veh] ? VEH[c.veh].type : (c.need || 'T2'); }
function courseCost(c) { return costOf(c.km, vtOf(c), { adr: c.adr, wait: c.wait }).total; }
function waitFee(c) { var p = S.params; return c.wait > p.franchise ? Math.ceil((c.wait - p.franchise) / 15) * p.attente : 0; }

var ST = {
  demande: ['Demande reçue', 'st-gris'], proposee: ['Proposition envoyée', 'st-or'], confirmee: ['Confirmée', 'st-ciel'],
  planifiee: ['Planifiée', 'st-ciel'], au_chargement: ['Au chargement', 'st-or'], chargee: ['Chargée', 'st-or'],
  en_route: ['En route vers la livraison', 'st-or'], sur_place: ['Sur le lieu de livraison', 'st-or'], livree: ['Livrée', 'st-vert']
};
var BILL = {
  a_controler: ['À contrôler', 'st-or'], bloquee: ['Document manquant', 'st-bord'], prete: ['Prête à facturer', 'st-ciel'],
  facturee: ['Facturée', 'st-vert'], payee: ['Payée', 'st-vert']
};
function pill(map, k) { var v = map[k] || [k, 'st-gris']; return '<span class="pill ' + v[1] + '">' + esc(v[0]) + '</span>'; }

function docSvg(kind, ok) {
  if (kind === 'cmr') return '<svg width="54" height="70" viewBox="0 0 54 70" aria-hidden="true"><rect x="5" y="5" width="44" height="60" fill="#fff" stroke="#9aa4ae"/><text x="9" y="15" font-size="8" font-weight="700" fill="#9D2015">CMR</text>' + [22, 28, 34, 40].map(function (y) { return '<line x1="9" y1="' + y + '" x2="45" y2="' + y + '" stroke="#cfd5db" stroke-width="2"/>'; }).join('') + (ok ? '<path d="M10 56 q6 -8 10 0 t10 -2 t10 2" stroke="#1E6FA3" stroke-width="1.6" fill="none"/><circle cx="40" cy="50" r="6" fill="none" stroke="#9D2015" stroke-width="1.4"/>' : '') + '</svg>';
  if (kind === 'photo') return '<svg width="70" height="54" viewBox="0 0 70 54" aria-hidden="true"><rect x="1" y="1" width="68" height="52" rx="4" fill="#eaf4fb"/><rect x="10" y="22" width="22" height="20" fill="#c9a26a"/><rect x="36" y="22" width="22" height="20" fill="#b88f55"/><rect x="8" y="42" width="52" height="5" fill="#8a6a3c"/><circle cx="56" cy="11" r="5" fill="#F2B81E"/></svg>';
  return '<svg width="70" height="54" viewBox="0 0 70 54" aria-hidden="true"><rect x="1" y="1" width="68" height="52" rx="4" fill="#fff" stroke="#9aa4ae"/><path d="M10 36 q8 -14 14 0 t14 -4 t14 4 t8 -6" stroke="#1E6FA3" stroke-width="2" fill="none"/><line x1="8" y1="44" x2="62" y2="44" stroke="#cfd5db"/></svg>';
}
function docsBlock(c) {
  var d = c.docs || {};
  return '<button class="doc ' + (d.cmr ? '' : 'miss') + '" data-a="viewdoc" data-id="' + c.id + '" data-k="cmr">' + docSvg('cmr', d.cmr) + (d.cmr ? 'CMR signée' : 'CMR manquante') + '</button>' +
    '<button class="doc ' + (d.photo ? '' : 'miss') + '" data-a="viewdoc" data-id="' + c.id + '" data-k="photo">' + docSvg('photo') + (d.photo ? 'Photo livraison' : 'Pas de photo') + '</button>' +
    '<button class="doc ' + (d.sign ? '' : 'miss') + '" data-a="viewdoc" data-id="' + c.id + '" data-k="sign">' + docSvg('sign') + (d.sign ? 'Signature' : 'Pas de signature') + '</button>';
}

/* ---------- Interface (non partagée) ---------- */
var ui = { modal: '', sel: null, clientTab: 'suivi', zoeSel: {}, chiffrage: null };

function route() {
  var h = (location.hash || '#/').slice(2).split('/');
  return { space: h[0] || '', a: h[1] || '', b: h[2] || '' };
}
function go(h) { location.hash = h; }

/* ---------- Rendu ---------- */
function render() {
  var r = route(), html = '';
  document.body.classList.toggle('embed', EMBED);
  if (r.space === 'demo') { document.getElementById('app').innerHTML = topBar('demo') + viewDemo(); return; }
  if (r.space === 'exploitation') html = viewExploit(r.a || 'jour');
  else if (r.space === 'client') html = viewClient(r.a, r.b || 'suivi');
  else if (r.space === 'livreur') html = viewDriver(r.a || 'mehdi');
  else html = viewHome();
  document.getElementById('app').innerHTML = topBar(r.space) + '<div class="wrap">' + html + '</div>' + (ui.modal ? '<div class="modal" data-a="closemodal"><div class="box" data-stop="1">' + ui.modal + '</div></div>' : '');
}

function topBar(sp) {
  var L = [['exploitation', '🧭 Exploitation'], ['client', '🏢 Espace client'], ['livreur', '🚚 Livreur'], ['demo', '🖥️ Démo 3 écrans']];
  return '<div class="fict">Maquette de démonstration · toutes les données sont fictives · ' +
    '<a href="#" data-a="reset">remettre la démo à zéro</a></div>' +
    '<header class="top"><div class="in"><a href="#/"><img src="logo.svg" alt="Best Express"></a>' +
    '<div class="ttl">Outil d’exploitation<small>Rapide &amp; sécurisé · maquette</small></div><nav>' +
    L.map(function (l) { return '<a href="#/' + l[0] + '" class="' + (sp === l[0] ? 'on' : '') + '">' + l[1] + '</a>'; }).join('') +
    '</nav></div></header>';
}

/* ----- Accueil ----- */
function viewHome() {
  return '<section class="hero"><div><h1>Une course, un seul dossier, trois espaces reliés en direct</h1>' +
    '<p>De la demande WhatsApp à la facture : Pascal chiffre et planifie, le livreur confirme et transmet ses documents depuis son téléphone, Zoé contrôle et facture, le client suit sa course sans appeler.</p>' +
    '<div class="row"><a class="btn p" href="#/demo">▶ Lancer la démo 3 écrans</a><a class="btn" href="#/exploitation/planning">Voir le planning du soir</a><a class="btn" href="#/exploitation/facturation">Voir la facturation</a></div></div>' +
    '<div class="card"><h3>Le parcours d’une course</h3><ol style="margin:0;padding-left:20px;line-height:1.9">' +
    '<li>📲 Demande reçue (WhatsApp, formulaire ou mail)</li><li>💶 Chiffrage : coût, marge, prix conseillé</li><li>✅ Le client confirme</li>' +
    '<li>🗓️ Planning du soir : livreur et camion proposés</li><li>🚚 Le livreur exécute, photographie la CMR</li><li>🔎 Zoé contrôle les documents</li><li>🧾 Facture émise, le client la retrouve dans son espace</li></ol></div></section>' +
    '<div class="grid g4">' +
    '<a class="space e" href="#/exploitation"><div class="ic">🧭</div><h3>Exploitation · Pascal et Zoé</h3><p class="muted">Journée en direct, demandes et chiffrage, planning du soir, facturation.</p></a>' +
    '<a class="space c" href="#/client"><div class="ic">🏢</div><h3>Client donneur d’ordre</h3><p class="muted">Il suit sa course, retrouve CMR, photos et factures. Il ne voit que sa course.</p></a>' +
    '<a class="space l" href="#/livreur/mehdi"><div class="ic">🚚</div><h3>Livreur</h3><p class="muted">Sa journée, une course à la fois, gros boutons, photo de la CMR.</p></a>' +
    '<a class="space d" href="#/demo"><div class="ic">🖥️</div><h3>Démo 3 écrans</h3><p class="muted">Les trois espaces côte à côte : chaque geste du livreur se voit partout.</p></a></div>' +
    '<p class="note">Astuce de présentation : ouvrez « Démo 3 écrans », puis touchez les gros boutons du livreur à droite. Pour recommencer, « remettre la démo à zéro » en haut.</p>';
}

/* ----- Exploitation ----- */
function viewExploit(tab) {
  var nReq = S.requests.filter(function (r) { return r.st === 'nouvelle'; }).length;
  var nBill = S.courses.filter(function (c) { return c.bill === 'a_controler' || c.bill === 'bloquee'; }).length;
  var T = [['jour', '📍 Aujourd’hui', 0], ['demandes', '📲 Demandes et chiffrage', nReq], ['planning', '🗓️ Planning du soir', 0], ['facturation', '🧾 Facturation · Zoé', nBill], ['parametres', '⚙️ Paramètres', 0]];
  var h = '<div class="row"><h1 style="margin:0">Exploitation</h1><span class="pill st-bord">Pascal + Zoé</span><span class="sp"></span><span class="muted">Lundi 14 décembre · ' + S.clock + '</span></div>';
  h += '<div class="tabs">' + T.map(function (t) { return '<button data-a="go" data-h="#/exploitation/' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '">' + t[1] + (t[2] ? '<span class="n">' + t[2] + '</span>' : '') + '</button>'; }).join('') + '</div>';
  if (tab === 'jour') h += exToday();
  else if (tab === 'demandes') h += exRequests();
  else if (tab === 'planning') h += exPlanning();
  else if (tab === 'facturation') h += exBilling();
  else if (tab === 'parametres') h += exParams();
  return h;
}

function exToday() {
  var today = S.courses.filter(function (c) { return c.date === '14/12'; });
  var done = today.filter(function (c) { return c.st === 'livree'; }).length;
  var run = today.filter(function (c) { return ['au_chargement', 'chargee', 'en_route', 'sur_place'].indexOf(c.st) >= 0; }).length;
  var marge = today.reduce(function (s, c) { return s + c.price + waitFee(c) - courseCost(c); }, 0);
  var h = '<div class="grid g4">' +
    '<div class="card kpi b"><div class="v">' + today.length + '</div><div class="l">courses aujourd’hui</div></div>' +
    '<div class="card kpi o"><div class="v">' + run + '</div><div class="l">en cours</div></div>' +
    '<div class="card kpi g"><div class="v">' + done + '</div><div class="l">livrées</div></div>' +
    '<div class="card kpi c"><div class="v">' + eur(marge) + '</div><div class="l">marge prévue du jour</div></div></div>';
  h += '<div class="grid g2" style="margin-top:14px;grid-template-columns:2fr 1fr"><div class="card"><h3>Courses du jour, en direct</h3><div class="tscroll"><table><tr><th>Course</th><th>Client</th><th class="hide-e">Trajet</th><th>Livreur · véhicule</th><th>Arrivée</th><th>Statut</th><th>Marge</th></tr>' +
    today.map(function (c) {
      var m = c.price + waitFee(c) - courseCost(c);
      return '<tr><td><b>' + c.id + '</b>' + (c.tour ? '<br><small>tournée ' + c.tour + ' · arrêt ' + c.ord + '</small>' : '') + '</td><td>' + CLIENTS[c.cli].nom + '</td><td class="hide-e">' + esc(c.from) + '<br>→ ' + esc(c.to) + '</td><td>' + DRIVERS[c.drv].nom + '<br><small>' + VEH[c.veh].immat + '</small></td><td>' + (c.delivered ? '✅ ' + c.delivered : c.eta) + '</td><td>' + pill(ST, c.st) + (c.wait ? '<br><small>attente ' + c.wait + ' min</small>' : '') + '</td><td>' + eur(m) + '</td></tr>';
    }).join('') + '</table></div>' +
    '<div class="lock" style="margin-top:10px">🔒 Tournée T1 : Logistique Seine et Normandie Pharma partagent le camion EF-456-GH. Visible ici seulement : chaque client voit sa course comme s’il était seul (pas de carte en direct, pas d’autres arrêts, heure calculée pour son seul arrêt).</div></div>' +
    '<div class="card"><h3>Fil de l’activité</h3><ul class="feed">' + S.feed.map(function (f) { return '<li><span class="t">' + f.t + '</span><span><b>' + esc(f.who) + '</b> · ' + esc(f.txt) + '</span></li>'; }).join('') + '</ul></div></div>';
  return h;
}

function exRequests() {
  var p = S.params;
  var list = S.requests.slice().reverse();
  var h = '<div class="grid g2" style="grid-template-columns:1fr 1.4fr"><div>';
  if (!list.length) h += '<div class="card muted">Aucune demande. Créez-en une depuis l’espace client (« Demander une course »).</div>';
  list.forEach(function (r) {
    var stp = { nouvelle: ['Nouvelle', 'st-bord'], proposee: ['Proposition envoyée', 'st-or'], acceptee: ['Acceptée par le client', 'st-vert'] }[r.st];
    h += '<div class="card" style="margin-bottom:10px;' + (ui.chiffrage === r.id ? 'border:2px solid var(--bord)' : '') + '"><div class="row"><b>' + CLIENTS[r.cli].nom + '</b><span class="pill st-gris">' + r.canal + ' · ' + r.at + '</span><span class="sp"></span><span class="pill ' + stp[1] + '">' + stp[0] + '</span></div>' +
      (r.text ? '<div class="msg" style="margin:8px 0">' + esc(r.text) + '</div>' : '') +
      '<div style="font-size:14px">📦 ' + esc(r.goods) + ' · 🕒 ' + esc(r.when) + '<br>⬆ ' + esc(r.from) + '<br>⬇ ' + esc(r.to) + '</div>' +
      '<div class="row" style="margin-top:8px"><button class="btn s p" data-a="chiffrer" data-id="' + r.id + '">Chiffrer</button>' + (r.st === 'proposee' ? '<small class="muted">en attente de la réponse du client</small>' : '') + '</div></div>';
  });
  h += '</div><div>';
  var r = S.requests.filter(function (x) { return x.id === ui.chiffrage; })[0] || list[0];
  if (r) {
    var k = costOf(r.km, r.veh, { adr: r.adr, urg: r.urg });
    if (r.price == null) r.price = Math.round(k.conseil / 5) * 5;
    var m = r.price - k.total, pct = m / r.price * 100;
    var verdict = m < 0 ? ['À perte', 'st-bord'] : pct < p.marge ? ['Marge faible', 'st-or'] : ['Rentable', 'st-vert'];
    h += '<div class="card"><div class="row"><h3 style="margin:0">Chiffrage · ' + CLIENTS[r.cli].nom + '</h3><span class="sp"></span><span class="pill ' + verdict[1] + '">' + verdict[0] + '</span></div>' +
      '<div class="grid g3" style="margin:12px 0;gap:10px">' +
      '<label>Véhicule<br><select data-f="req.veh" data-id="' + r.id + '"><option value="T1"' + (r.veh === 'T1' ? ' selected' : '') + '>T1 · fourgon 12 m³</option><option value="T2"' + (r.veh === 'T2' ? ' selected' : '') + '>T2 · camion 20 m³ hayon</option><option value="FR"' + (r.veh === 'FR' ? ' selected' : '') + '>Frigorifique 20 m³</option></select></label>' +
      '<label>Km facturés (dépôt → retour)<br><select data-f="req.km" data-id="' + r.id + '">' + [40, 72, 100, 123, 140, 180, 250].map(function (v) { return '<option' + (v === r.km ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select></label>' +
      '<label>Options<br><label><input type="checkbox" data-f="req.adr" data-id="' + r.id + '"' + (r.adr ? ' checked' : '') + '> ADR</label> <label><input type="checkbox" data-f="req.urg" data-id="' + r.id + '"' + (r.urg ? ' checked' : '') + '> Urgence</label></label></div>' +
      '<table><tr><td>⛽ Carburant + entretien (' + r.km + ' km)</td><td style="text-align:right">' + eur(k.route) + '</td></tr><tr><td>👤 Chauffeur (' + hh(k.hours) + ')</td><td style="text-align:right">' + eur(k.drv) + '</td></tr><tr><td>🚚 Véhicule (loyer, assurance)</td><td style="text-align:right">' + eur(k.fixe) + '</td></tr>' + (r.adr ? '<tr><td>☢️ Surcoût ADR</td><td style="text-align:right">' + eur(k.adr) + '</td></tr>' : '') + '<tr><td>🏢 Frais de structure (' + p.structure + ' %)</td><td style="text-align:right">' + eur(k.struct) + '</td></tr><tr><th>Coût de revient</th><th style="text-align:right">' + eur(k.total) + '</th></tr></table>' +
      '<div class="grid g3" style="margin-top:12px;gap:10px"><div class="card kpi" style="box-shadow:none"><div class="l">Prix plancher</div><div class="v" style="font-size:20px">' + eur(k.plancher) + '</div></div><div class="card kpi" style="box-shadow:none"><div class="l">Grille au km actuelle</div><div class="v" style="font-size:20px">' + eur(k.grille) + '</div></div><div class="card kpi o" style="box-shadow:none"><div class="l">Conseillé (marge ' + p.marge + ' %)</div><div class="v" style="font-size:20px">' + eur(k.conseil) + '</div></div></div>' +
      '<div class="row" style="margin-top:14px"><b style="font-size:22px">Prix proposé : ' + eur(r.price) + ' HT</b><button class="btn s" data-a="price" data-id="' + r.id + '" data-d="-5">−5 €</button><button class="btn s" data-a="price" data-id="' + r.id + '" data-d="5">+5 €</button><button class="btn s" data-a="price" data-id="' + r.id + '" data-d="conseil">Conseillé</button><button class="btn s" data-a="price" data-id="' + r.id + '" data-d="grille">Grille</button></div>' +
      '<p class="muted" style="margin:6px 0 12px">Marge ' + eur(m) + ' (' + Math.round(pct) + ' %)</p>' +
      '<div class="msg">Bonjour ' + CLIENTS[r.cli].contact + ', voici notre proposition pour ' + esc(r.when.toLowerCase()) + ' :\n🚚 ' + { T1: 'Fourgon 12 m³', T2: 'Camion 20 m³ avec hayon', FR: 'Frigorifique 20 m³' }[r.veh] + '\n📦 ' + esc(r.goods) + ' · ' + esc(r.from) + ' → ' + esc(r.to) + '\n💶 ' + eur(r.price) + ' HT, attente incluse 30 min\nPour accepter : votre espace Best Express ou répondez « OK ».\nPascal · Best Express</div>' +
      '<div class="row" style="margin-top:12px">' + (r.st === 'nouvelle' ? '<button class="btn p" data-a="propose" data-id="' + r.id + '">Envoyer la proposition (WhatsApp + espace client)</button>' : r.st === 'proposee' ? '<button class="btn" data-a="accept" data-id="' + r.id + '">Simuler : le client répond « OK »</button>' : '<span class="pill st-vert">Acceptée · ajoutée au planning de mercredi</span>') + '</div></div>';
  }
  h += '</div></div>';
  return h;
}

/* Planning du soir */
var H0 = 6, H1 = 19;
function planCourses() { return S.courses.filter(function (c) { return c.plan; }); }
function planIssues() {
  var P = planCourses(), out = [];
  P.forEach(function (c) {
    if (c.adr && !DRIVERS[c.drv].adr) out.push({ id: c.id, lvl: 'r', txt: c.id + ' : matières dangereuses, ' + DRIVERS[c.drv].nom + ' n’est pas certifié ADR.' });
    if (c.need === 'FR' && !VEH[c.veh].frigo) out.push({ id: c.id, lvl: 'r', txt: c.id + ' : marchandise sous température, il faut le frigorifique.' });
    if (c.need === 'T2' && VEH[c.veh].type === 'T1') out.push({ id: c.id, lvl: 'o', txt: c.id + ' : volume ou hayon insuffisant avec un fourgon.' });
  });
  for (var i = 0; i < P.length; i++) for (var j = i + 1; j < P.length; j++) {
    var a = P[i], b = P[j];
    var over = a.start < b.start + b.dur && b.start < a.start + a.dur;
    if (!over) continue;
    if (a.drv === b.drv) out.push({ id: b.id, lvl: 'r', txt: DRIVERS[a.drv].nom + ' a deux courses en même temps : ' + a.id + ' et ' + b.id + '.' + (a.adr && b.adr ? ' Pascal est le seul certifié ADR : décaler une course ou la refuser.' : ''), fix: (a.adr && b.adr) ? b.id : null });
    else if (a.veh === b.veh) out.push({ id: b.id, lvl: 'r', txt: 'Le véhicule ' + VEH[a.veh].immat + ' est pris deux fois : ' + a.id + ' et ' + b.id + '.' });
  }
  Object.keys(DRIVERS).forEach(function (d) {
    var mine = P.filter(function (c) { return c.drv === d; });
    if (!mine.length) return;
    var s = Math.min.apply(null, mine.map(function (c) { return c.start; })), e = Math.max.apply(null, mine.map(function (c) { return c.start + c.dur; }));
    if (e - s > 10) out.push({ lvl: 'o', txt: DRIVERS[d].nom + ' : amplitude de ' + hh(e - s) + ', au-delà de 10 h.' });
  });
  return out;
}
function exPlanning() {
  var P = planCourses().slice().sort(function (a, b) { return a.start - b.start; });
  var issues = planIssues(), blocking = issues.filter(function (i) { return i.lvl === 'r'; }).length;
  var colors = { ls: '#9D2015', np: '#1E6FA3', av: '#5a7d2a', ch: '#b5651d' };
  var h = '<div class="row"><div><h2 style="margin:0">Planning du soir · mardi 15 décembre</h2><span class="muted">' + P.length + ' courses confirmées · livreur et véhicule déjà proposés (★), Pascal ajuste et valide en 2 minutes</span></div><span class="sp"></span>' +
    (S.planValidated ? '<span class="pill st-vert">✅ Validé à 20h15 · missions envoyées</span> <button class="btn s" data-a="planmsgs">Revoir les messages</button>' : '<button class="btn p" data-a="planvalid"' + (blocking ? ' disabled title="Résoudre les alertes rouges d’abord"' : '') + '>Valider et envoyer les missions</button>') + '</div>';
  h += issues.length ? issues.map(function (i) { return '<div class="alert ' + i.lvl + '">' + (i.lvl === 'r' ? '⛔' : '⚠️') + ' <span class="sp">' + esc(i.txt) + '</span>' + (i.fix ? '<button class="btn s" data-a="shift" data-id="' + i.fix + '">Décaler ' + i.fix + ' à 13h00 et prévenir le client</button>' : '') + '</div>'; }).join('') : '<div class="alert g">✅ Aucun conflit : ADR, frigo, véhicules et horaires sont cohérents.</div>';
  // Gantt par livreur
  var scale = ''; for (var t = H0; t <= H1; t++) scale += '<span style="left:' + ((t - H0) / (H1 - H0) * 100) + '%">' + t + 'h</span>';
  var grid = ''; for (t = H0; t <= H1; t++) grid += '<div class="grid-l" style="left:' + ((t - H0) / (H1 - H0) * 100) + '%"></div>';
  h += '<div class="gantt" style="margin:12px 0"><div class="hrs"><div style="padding:4px 10px">Livreur</div><div class="scale">' + scale + '</div></div>' +
    Object.keys(DRIVERS).map(function (d) {
      var mine = P.filter(function (c) { return c.drv === d; });
      return '<div class="ln"><div class="who"><b>' + DRIVERS[d].nom + (DRIVERS[d].adr ? ' ☢️' : '') + '</b><small class="muted">' + (mine.length ? mine.length + ' course' + (mine.length > 1 ? 's' : '') : 'disponible') + '</small></div><div class="bar">' + grid +
        mine.map(function (c) { return '<div class="blk' + (ui.sel === c.id ? ' sel' : '') + '" data-a="selplan" data-id="' + c.id + '" style="left:' + ((c.start - H0) / (H1 - H0) * 100) + '%;width:' + (c.dur / (H1 - H0) * 100) + '%;background:' + colors[c.cli] + '" title="' + c.id + '">' + hh(c.start) + ' ' + c.id + '<br>' + esc(c.to.split(',')[0]) + '</div>'; }).join('') + '</div></div>';
    }).join('') + '</div>';
  h += '<div class="row" style="font-size:12px;gap:14px">' + Object.keys(colors).map(function (k) { return '<span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:' + colors[k] + '"></span> ' + CLIENTS[k].nom + '</span>'; }).join('') + '</div>';
  // Tableau d'affectation
  h += '<div class="card" style="margin-top:12px"><div class="tscroll"><table><tr><th>Créneau</th><th>Course</th><th>Besoin</th><th>Livreur</th><th>Véhicule</th><th>Pourquoi ce choix</th><th>Marge</th></tr>' +
    P.map(function (c) {
      var bad = issues.some(function (i) { return i.id === c.id && i.lvl === 'r'; });
      var m = c.price - courseCost(c);
      return '<tr style="' + (ui.sel === c.id ? 'background:var(--or-l)' : '') + '"><td><b>' + hh(c.start) + '</b><br><small>fin ~' + hh(c.start + c.dur) + '</small></td><td><b>' + c.id + '</b> · ' + CLIENTS[c.cli].nom + '<br><small>' + esc(c.from) + ' → ' + esc(c.to) + '</small></td><td>' + esc(c.goods) + (c.adr ? ' <span class="pill st-bord">ADR</span>' : '') + (c.need === 'FR' ? ' <span class="pill st-ciel">❄ frigo</span>' : '') + '</td>' +
        '<td><select data-f="plan.drv" data-id="' + c.id + '">' + Object.keys(DRIVERS).map(function (d) { return '<option value="' + d + '"' + (c.drv === d ? ' selected' : '') + '>' + (c.drv0 ? '' : '') + DRIVERS[d].nom + (DRIVERS[d].adr ? ' (ADR)' : '') + '</option>'; }).join('') + '</select></td>' +
        '<td><select data-f="plan.veh" data-id="' + c.id + '">' + Object.keys(VEH).map(function (v) { return '<option value="' + v + '"' + (c.veh === v ? ' selected' : '') + '>' + VEH[v].nom + ' · ' + VEH[v].immat + '</option>'; }).join('') + '</select></td>' +
        '<td>★ ' + esc(c.why) + (c.regroup ? '<br><span class="pill st-vert">Regroupement : −38 km à vide</span>' : '') + (bad ? '<br><span class="pill st-bord">à corriger</span>' : '') + '</td><td>' + eur(m) + '</td></tr>';
    }).join('') + '</table></div>' +
    '<p class="note">Valider envoie à chaque livreur sa mission (adresses, créneau, consignes, contact sur site) et à chaque client un rappel avec le nom du chauffeur, l’immatriculation et son créneau, rien d’autre. Les courses regroupées dans un même camion n’apparaissent jamais chez les autres clients.</p></div>';
  return h;
}
function planMessages() {
  var P = planCourses();
  var h = '<h2>Messages envoyés à 20h15</h2><div class="grid g2"><div><h3>🚚 Missions des livreurs</h3>';
  Object.keys(DRIVERS).forEach(function (d) {
    var mine = P.filter(function (c) { return c.drv === d; }).sort(function (a, b) { return a.start - b.start; });
    if (!mine.length) return;
    h += '<div class="msg" style="margin-bottom:8px"><b>' + DRIVERS[d].nom + '</b>, demain mardi 15/12 :\n' + mine.map(function (c, i) { return (i + 1) + '. ' + hh(c.start) + ' · ' + c.id + ' · ' + c.from + ' → ' + c.to + ' · ' + c.goods + ' · ' + VEH[c.veh].immat; }).join('\n') + '\nDépart du dépôt de Grand-Quevilly. Détails dans l’appli.</div>';
  });
  h += '</div><div><h3>🏢 Rappels aux clients</h3>';
  var byCli = {};
  P.forEach(function (c) { (byCli[c.cli] = byCli[c.cli] || []).push(c); });
  Object.keys(byCli).forEach(function (k) {
    h += '<div class="msg mail" style="margin-bottom:8px"><b>À ' + CLIENTS[k].nom + '</b>\nBonjour ' + CLIENTS[k].contact + ', demain :\n' + byCli[k].map(function (c) { return '• ' + c.id + ' · chargement ' + hh(c.start) + ' · chauffeur ' + DRIVERS[c.drv].nom + ' · véhicule ' + VEH[c.veh].immat; }).join('\n') + '\nSuivi en direct dans votre espace Best Express.</div>';
  });
  h += '<div class="lock">🔒 Logistique Seine ne voit pas AV-092, chargée juste après sa course dans le même camion, et Atelier Vexin ne voit pas LS-4472.</div></div></div><div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn" data-a="closemodal">Fermer</button></div>';
  return h;
}

/* Facturation · Zoé */
function exBilling() {
  var C = S.courses.filter(function (c) { return c.bill; });
  var cnt = function (k) { return C.filter(function (c) { return c.bill === k; }).length; };
  var ctrl = C.filter(function (c) { return c.bill === 'a_controler' || c.bill === 'bloquee'; });
  var ready = C.filter(function (c) { return c.bill === 'prete'; });
  var month = S.invoices.filter(function (i) { return i.date.slice(3) === '12'; }).reduce(function (s, i) { return s + i.ht; }, 0);
  var h = '<div class="grid g4">' +
    '<div class="card kpi o"><div class="v">' + cnt('a_controler') + '</div><div class="l">🔎 à contrôler (documents reçus)</div></div>' +
    '<div class="card kpi b"><div class="v">' + cnt('bloquee') + '</div><div class="l">⛔ bloquées, document manquant</div></div>' +
    '<div class="card kpi c"><div class="v">' + ready.length + '</div><div class="l">🧾 prêtes à facturer</div></div>' +
    '<div class="card kpi g"><div class="v">' + eur(month) + '</div><div class="l">facturé en décembre (HT)</div></div></div>';
  h += '<div class="alert b" style="margin-top:12px">ℹ️ Plus de saisie depuis la boîte mail de Pascal : chaque course livrée arrive ici avec la CMR signée, les photos, l’heure de livraison et l’attente relevées par le livreur. Zoé contrôle, puis facture en un clic.</div>';
  // 1. Contrôle
  h += '<h3 style="margin-top:18px">1 · Contrôler les documents</h3>';
  if (!ctrl.length) h += '<div class="card muted">Rien à contrôler. Les prochaines courses livrées arriveront ici automatiquement.</div>';
  h += '<div class="grid g2">' + ctrl.map(function (c) {
    var fee = waitFee(c), blocked = c.bill === 'bloquee';
    return '<div class="card" id="z-' + c.id + '"><div class="row"><b>' + c.id + '</b> · ' + CLIENTS[c.cli].nom + '<span class="sp"></span>' + pill(BILL, c.bill) + '</div>' +
      '<div class="muted" style="font-size:13px;margin:4px 0 8px">' + c.date + ' · ' + esc(c.from) + ' → ' + esc(c.to) + ' · ' + DRIVERS[c.drv].nom + ' · livrée à ' + (c.delivered || '—') + '</div>' +
      docsBlock(c) +
      '<table style="margin-top:8px"><tr><td>' + (c.docs.cmr ? '✅' : '⛔') + ' CMR signée et tamponnée</td><td></td></tr>' +
      '<tr><td>' + (c.reserve ? '⚠️ Réserve : ' + esc(c.reserve) : '✅ Aucune réserve') + '</td><td></td></tr>' +
      '<tr><td>💶 Prix confirmé (devis = ordre du client)</td><td style="text-align:right">' + eur(c.price) + '</td></tr>' +
      '<tr><td>⏱️ Attente sur site : ' + (c.wait || 0) + ' min (30 min incluses)</td><td style="text-align:right">' + (fee ? '+ ' + eur(fee) : '—') + '</td></tr>' +
      '<tr><th>Montant à facturer HT</th><th style="text-align:right">' + eur(c.price + fee) + '</th></tr></table>' +
      '<div class="row" style="margin-top:10px">' + (blocked ? '<button class="btn" data-a="relance" data-id="' + c.id + '">📲 Demander la CMR au livreur</button><small class="muted">' + DRIVERS[c.drv].nom + ' reçoit une notification</small>' : '<button class="btn g" data-a="valider" data-id="' + c.id + '">✓ Contrôlée, prête à facturer</button><button class="btn s" data-a="viewdoc" data-id="' + c.id + '" data-k="cmr">Agrandir la CMR</button>') + '</div></div>';
  }).join('') + '</div>';
  // 2. Facturer
  h += '<h3 style="margin-top:22px">2 · Facturer</h3>';
  var byCli = {};
  ready.forEach(function (c) { (byCli[c.cli] = byCli[c.cli] || []).push(c); });
  if (!ready.length) h += '<div class="card muted">Aucune course prête. Validez des courses à l’étape 1.</div>';
  h += '<div class="grid g2">' + Object.keys(byCli).map(function (k) {
    var L = byCli[k], tot = L.reduce(function (s, c) { return s + c.price + waitFee(c); }, 0);
    return '<div class="card"><div class="row"><b>' + CLIENTS[k].nom + '</b><span class="pill st-gris">facturation ' + CLIENTS[k].mode + '</span><span class="sp"></span><b>' + eur(tot) + ' HT</b></div><table style="margin-top:6px">' +
      L.map(function (c) { return '<tr><td>' + c.id + ' · ' + c.date + '</td><td>' + esc(c.to.split(',')[0]) + '</td><td style="text-align:right">' + eur(c.price + waitFee(c)) + '</td></tr>'; }).join('') +
      '</table><div class="row" style="margin-top:10px"><button class="btn p" data-a="invprev" data-cli="' + k + '">🧾 Préparer la facture (' + L.length + ' course' + (L.length > 1 ? 's' : '') + ')</button></div></div>';
  }).join('') + '</div>';
  // 3. Suivi
  h += '<h3 style="margin-top:22px">3 · Suivre les règlements</h3><div class="card tscroll"><table><tr><th>Facture</th><th>Client</th><th>Date</th><th>Courses</th><th>Montant HT</th><th>Statut</th><th></th></tr>' +
    S.invoices.slice().reverse().map(function (i) {
      return '<tr><td><b>' + i.n + '</b></td><td>' + CLIENTS[i.cli].nom + '</td><td>' + i.date + '</td><td><small>' + i.courses.join(', ') + '</small></td><td>' + eur(i.ht) + '</td><td>' + (i.st === 'payee' ? '<span class="pill st-vert">Payée</span>' : '<span class="pill st-or">Émise · échéance ' + (i.due || '30 j') + '</span>') + '</td><td>' + (i.st === 'emise' ? '<button class="btn s" data-a="paid" data-n="' + i.n + '">Marquer payée</button>' : '') + '</td></tr>';
    }).join('') + '</table></div>' +
    '<p class="note">Au démarrage, la facture part par Dashdoc (pont automatique, sans ressaisie). Ensuite, par une plateforme agréée pour la facture électronique. Le comptable récupère factures, CMR et justificatifs déjà classés.</p>';
  return h;
}
function invoiceHtml(cli, L, n) {
  var lines = [];
  L.forEach(function (c) {
    lines.push([c.id + ' · ' + c.date + ' · ' + c.from + ' → ' + c.to + ' (' + c.goods + ')', c.price]);
    if (waitFee(c)) lines.push(['Attente sur site ' + c.id + ' (' + c.wait + ' min, 30 min incluses)', waitFee(c)]);
  });
  var ht = lines.reduce(function (s, l) { return s + l[1]; }, 0);
  return '<div class="inv"><div class="hd"><img src="logo.svg" alt="Best Express"><div style="text-align:right"><b style="font-size:18px;color:var(--bord)">FACTURE ' + n + '</b><br>Date : 14/12/2026<br>Échéance : 30 jours</div></div>' +
    '<div class="row" style="align-items:flex-start;margin-bottom:12px"><div><b>Best Express</b><br>191 route des Docks<br>76120 Le Grand-Quevilly<br><small>SIRET [à compléter]</small></div><span class="sp"></span><div><b>' + CLIENTS[cli].nom + '</b><br>À l’attention de ' + CLIENTS[cli].contact + '<br><small>adresse fictive</small></div></div>' +
    '<table><tr><th>Désignation</th><th style="text-align:right">Montant HT</th></tr>' + lines.map(function (l) { return '<tr><td>' + esc(l[0]) + '</td><td style="text-align:right">' + eur(l[1], 1) + '</td></tr>'; }).join('') + '</table>' +
    '<div class="tot" style="margin-top:10px"><div><span>Total HT</span><span>' + eur(ht, 1) + '</span></div><div><span>TVA 20 %</span><span>' + eur(ht * 0.2, 1) + '</span></div><div class="big"><span>Total TTC</span><span>' + eur(ht * 1.2, 1) + '</span></div></div>' +
    '<p style="font-size:12px;color:var(--gris);margin-top:14px">📎 Joints : ' + L.length + ' CMR signée' + (L.length > 1 ? 's' : '') + ' et photos de livraison · Rapide &amp; sécurisé · votre destination, notre mission</p></div>';
}

function exParams() {
  var p = S.params;
  function f(k, lab, unit, step) { return '<label class="card" style="box-shadow:none;padding:10px">' + lab + '<br><input type="number" step="' + (step || 1) + '" value="' + p[k] + '" data-f="param.' + k + '" style="width:110px;font:inherit;padding:6px;border:1px solid var(--ligne);border-radius:8px"> ' + unit + '</label>'; }
  return '<div class="card"><h3>Paramètres de calcul (fictifs, modifiables)</h3><p class="muted">Changer une valeur recalcule tous les chiffrages, le planning et les marges. Dans l’outil réel, chaque changement est daté et signé, et les propositions déjà envoyées gardent leur calcul.</p><div class="grid g4">' +
    f('gasoil', '⛽ Gasoil', '€/L', 0.01) + f('chauffeur', '👤 Chauffeur chargé', '€/h') + f('fixe', '🚚 Loyer + assurance', '€/h', 0.5) + f('structure', '🏢 Frais de structure', '%') +
    f('marge', '🎯 Marge cible', '%') + f('vitesse', '🛣️ Vitesse moyenne', 'km/h') + f('manut', '📦 Chargement + livraison', 'h', 0.25) + f('adr', '☢️ Supplément ADR', '€') +
    f('urgence', '⚡ Supplément urgence', '€') + f('franchise', '⏱️ Attente incluse', 'min') + f('attente', '⏱️ Attente facturée', '€ / 15 min') + f('mini', '🔻 Minimum de facturation', '€') +
    '</div><p class="note">Formule : coût = (km × coût au km + durée × (chauffeur + véhicule) + ADR) × (1 + structure). Prix conseillé = coût ÷ (1 − marge cible).</p></div>';
}

/* ----- Espace client ----- */
function viewClient(cli, tab) {
  if (!CLIENTS[cli]) {
    return '<h1>Espace client</h1><p class="muted">Chaque client entre par son lien personnel (ou le QR code), sans mot de passe. Choisissez un client fictif :</p><div class="grid g3">' +
      ['ls', 'np', 'av'].map(function (k) { return '<a class="space c" href="#/client/' + k + '"><div class="ic">🏢</div><h3>' + CLIENTS[k].nom + '</h3><p class="muted">' + CLIENTS[k].contact + ' · facturation ' + CLIENTS[k].mode + '</p></a>'; }).join('') +
      '</div><div class="lock" style="margin-top:14px">🔒 Ouvrez Logistique Seine puis Normandie Pharma : ce matin leurs palettes sont dans le même camion, mais aucun des deux ne le voit.</div>';
  }
  var C = S.courses.filter(function (c) { return c.cli === cli && !c.plan || (c.cli === cli && c.plan && S.planValidated); });
  var props = S.requests.filter(function (r) { return r.cli === cli && r.st === 'proposee'; });
  var inv = S.invoices.filter(function (i) { return i.cli === cli; });
  var T = [['suivi', '📍 Course en cours'], ['courses', '📄 Courses et documents'], ['factures', '💶 Factures'], ['demande', '➕ Demander une course']];
  var h = '<div class="row"><div><h1 style="margin:0">Bonjour ' + CLIENTS[cli].contact + '</h1><span class="muted">' + CLIENTS[cli].nom + ' · espace client Best Express</span></div><span class="sp"></span>' + (EMBED ? '<select data-f="switchcli">' + ['ls', 'np', 'av'].map(function (k) { return '<option value="' + k + '"' + (k === cli ? ' selected' : '') + '>' + CLIENTS[k].nom + '</option>'; }).join('') + '</select>' : '<a class="btn s" href="#/client">Changer de client</a>') + '</div>';
  h += '<div class="tabs">' + T.map(function (t) { return '<button data-a="go" data-h="#/client/' + cli + '/' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '">' + t[1] + (t[0] === 'suivi' && props.length ? '<span class="n">' + props.length + '</span>' : '') + '</button>'; }).join('') + '</div>';
  if (tab === 'suivi') {
    props.forEach(function (r) {
      h += '<div class="card" style="border:2px solid var(--or);margin-bottom:12px"><div class="row"><b>📩 Proposition de Best Express</b><span class="sp"></span><span class="pill st-or">à accepter</span></div><p style="margin:6px 0">' + esc(r.when) + ' · ' + esc(r.from) + ' → ' + esc(r.to) + ' · ' + esc(r.goods) + '</p><div class="row"><b style="font-size:20px">' + eur(r.price) + ' HT</b><span class="sp"></span><button class="btn g" data-a="accept" data-id="' + r.id + '">✓ J’accepte</button></div></div>';
    });
    var live = C.filter(function (c) { return c.date === '14/12'; });
    if (!live.length) h += '<div class="card muted">Pas de course aujourd’hui.</div>';
    live.forEach(function (c) { h += clientCourseCard(c); });
    h += '<div class="lock" style="margin-top:12px">🔒 Vous ne voyez que votre course : pas de carte en direct, pas d’autres arrêts, une heure d’arrivée calculée pour votre seule livraison.</div>';
  } else if (tab === 'courses') {
    h += '<div class="card tscroll"><table><tr><th>Course</th><th>Date</th><th>Trajet</th><th>Statut</th><th>Documents</th></tr>' + C.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).map(function (c) {
      return '<tr><td><b>' + c.id + '</b></td><td>' + c.date + '</td><td>' + esc(c.from) + ' → ' + esc(c.to) + '<br><small>' + esc(c.goods) + '</small></td><td>' + pill(ST, c.st) + (c.reserve ? '<br><span class="pill st-or">réserve</span>' : '') + '</td><td>' + (c.st === 'livree' ? docsBlock(c) : '<small class="muted">après livraison</small>') + '</td></tr>';
    }).join('') + '</table></div>';
  } else if (tab === 'factures') {
    h += '<div class="card tscroll"><table><tr><th>Facture</th><th>Date</th><th>Courses</th><th>Montant HT</th><th>Statut</th><th></th></tr>' + inv.slice().reverse().map(function (i) {
      return '<tr><td><b>' + i.n + '</b></td><td>' + i.date + '</td><td><small>' + i.courses.join(', ') + '</small></td><td>' + eur(i.ht) + '</td><td>' + (i.st === 'payee' ? '<span class="pill st-vert">Payée</span>' : '<span class="pill st-or">À régler</span>') + '</td><td><button class="btn s" data-a="showinv" data-n="' + i.n + '">📄 PDF + CMR</button></td></tr>';
    }).join('') + '</table><p class="note">Chaque facture arrive ici dès son émission, avec ses CMR. Tout se télécharge d’un coup pour la comptabilité.</p></div>';
  } else if (tab === 'demande') {
    h += '<div class="card" style="max-width:560px"><h3>Demander une course</h3><p class="muted">Réponse complète sous 10 minutes, par WhatsApp et ici.</p>' +
      '<label>Où charger ?<br><input id="f-from" list="adr" value="Port de Rouen, hangar 12" style="width:100%;font:inherit;padding:8px;border:1px solid var(--ligne);border-radius:8px"></label><br><br>' +
      '<label>Où livrer ?<br><input id="f-to" list="adr" value="Évreux, ZI n°2" style="width:100%;font:inherit;padding:8px;border:1px solid var(--ligne);border-radius:8px"></label><datalist id="adr"><option>Port de Rouen, hangar 12</option><option>Évreux, ZI n°2</option><option>Louviers, ZA du Bec</option><option>Vernon, parc des Douers</option></datalist><br><br>' +
      '<label>Quand ?<br><select id="f-when"><option>Mercredi 16/12, le matin</option><option>Mercredi 16/12, l’après-midi</option><option>Aujourd’hui, urgent</option></select></label> ' +
      '<label>Quoi ?<br><select id="f-goods"><option>4 palettes</option><option>6 palettes</option><option>8 palettes</option><option>Colis · 50 kg</option></select></label><br><br>' +
      '<button class="btn p" data-a="newreq" data-cli="' + cli + '">Envoyer ma demande</button></div>';
  }
  return h;
}
function clientView(c) {
  // Ce que voit le client : jamais l'état de la tournée, seulement sa course
  var steps = ['Confirmée', 'Chauffeur et camion attribués', 'Chargée', 'En route vers vous', 'Livrée', 'CMR et photos disponibles'];
  var idx = { confirmee: 0, planifiee: 1, au_chargement: 1, chargee: 2, en_route: 3, sur_place: 3, livree: 4 }[c.st];
  if (c.st === 'livree' && c.docs.cmr) idx = 5;
  var label = {
    planifiee: 'Chargement prévu entre ' + c.slot, au_chargement: 'Le chauffeur est au chargement', chargee: 'Marchandise chargée · livraison prévue vers ' + c.eta,
    en_route: 'En route vers vous · arrivée estimée ' + c.eta, sur_place: 'Le chauffeur est arrivé chez vous', livree: 'Livrée à ' + c.delivered
  }[c.st] || '';
  return { steps: steps, idx: idx, label: label };
}
function clientCourseCard(c) {
  var v = clientView(c);
  return '<div class="card" style="margin-bottom:12px"><div class="row"><b>' + c.id + '</b> · ' + esc(c.from.split(',')[0]) + ' → ' + esc(c.to.split(',')[0]) + ' · lundi 14/12<span class="sp"></span>' + (c.st === 'livree' ? '<span class="pill st-vert">Livrée</span>' : '<span class="pill st-or">En cours</span>') + '</div>' +
    '<h2 style="margin:12px 0 4px;color:var(--bord)">📍 ' + esc(v.label) + '</h2>' +
    '<div class="steps">' + v.steps.map(function (s, i) { return '<div class="s ' + (i < v.idx ? 'done' : i === v.idx ? (i === v.steps.length - 1 ? 'done' : 'cur') : '') + '">' + s + '</div>'; }).join('') + '</div>' +
    '<div class="grid g4" style="gap:8px;font-size:14px"><div><small class="muted">Chauffeur</small><br><b>' + DRIVERS[c.drv].nom + '</b></div><div><small class="muted">Véhicule</small><br><b>' + VEH[c.veh].nom + '</b><br>' + VEH[c.veh].immat + '</div><div><small class="muted">Chargement</small><br><b>' + c.slot + '</b></div><div><small class="muted">Livraison</small><br><b>' + (c.delivered ? 'à ' + c.delivered : 'vers ' + c.eta) + '</b> <small>(' + c.limit + ')</small></div></div>' +
    (c.reserve ? '<div class="alert o">⚠️ Réserve notée à la livraison : ' + esc(c.reserve) + ' (photo disponible)</div>' : '') +
    (c.st === 'livree' ? '<div style="margin-top:10px">' + docsBlock(c) + '</div>' : '') + '</div>';
}

/* ----- Livreur ----- */
function tourSteps() {
  return [
    { btn: '▶ Pointer le début de journée', t: '06:05', do: function () { }, feed: 'Mehdi a pointé son début de journée (dépôt de Grand-Quevilly).' },
    { btn: '📍 Je suis arrivé au chargement', t: '06:58', where: 'Port de Rouen, terminal Nord', do: function () { set(['LS-4471', 'NP-208'], 'au_chargement'); }, feed: 'Mehdi est au chargement, port de Rouen.' },
    { btn: '📷 Chargement terminé (photo des palettes)', t: '07:24', do: function () { set(['LS-4471', 'NP-208'], 'chargee'); }, feed: 'LS-4471 et NP-208 chargées, photo des palettes jointe.' },
    { btn: '🚚 Je pars vers Évreux', t: '07:30', do: function () { set(['LS-4471'], 'en_route'); }, feed: 'Mehdi en route vers Évreux (LS-4471).' },
    { btn: '📍 Arrivé à Évreux', t: '09:02', do: function () { set(['LS-4471'], 'sur_place'); }, feed: 'Mehdi arrivé à Évreux (LS-4471).' },
    { btn: '📷 Photographier la CMR signée', t: '09:24', do: function () { byId('LS-4471').docs.cmr = true; byId('LS-4471').docs.photo = true; }, feed: 'CMR de LS-4471 photographiée.' },
    { btn: '✍️ Signature du réceptionnaire', t: '09:29', do: function () { byId('LS-4471').docs.sign = true; }, feed: 'Signature du réceptionnaire enregistrée (LS-4471).' },
    { btn: '✅ Livraison terminée · envoyer à Zoé', t: '09:31', cls: 'g', do: function () { var c = byId('LS-4471'); c.st = 'livree'; c.delivered = '9h31'; c.bill = 'a_controler'; }, feed: 'LS-4471 livrée à 9h31. CMR, photo et signature transmises à Zoé.', toast: 'LS-4471 livrée · documents chez Zoé' },
    { btn: '🚚 Je pars vers Vernon', t: '09:35', do: function () { set(['NP-208'], 'en_route'); }, feed: 'Mehdi en route vers Vernon (NP-208).' },
    { btn: '📍 Arrivé à Vernon', t: '10:48', do: function () { set(['NP-208'], 'sur_place'); }, feed: 'Mehdi arrivé à Vernon (NP-208).' },
    { btn: '📷 Photographier la CMR signée', t: '10:58', do: function () { var c = byId('NP-208'); c.docs.cmr = true; c.docs.photo = true; c.docs.sign = true; }, feed: 'CMR de NP-208 photographiée et signée.' },
    { btn: '✅ Livraison terminée · envoyer à Zoé', t: '11:02', cls: 'g', do: function () { var c = byId('NP-208'); c.st = 'livree'; c.delivered = '11h02'; c.bill = 'a_controler'; }, feed: 'NP-208 livrée à 11h02. Documents transmis à Zoé.', toast: 'NP-208 livrée · documents chez Zoé' },
    { btn: '⏹ Fin de journée · rendre le véhicule', t: '16:40', do: function () { }, feed: 'Mehdi a pointé sa fin de journée (amplitude 10h35).' }
  ];
}
function set(ids, st) { ids.forEach(function (id) { byId(id).st = st; }); }
function curCourseForDriver() { var s = S.tourStep; return s <= 7 ? byId('LS-4471') : byId('NP-208'); }
function viewDriver(d) {
  var h = '';
  if (!EMBED) h += '<div class="row" style="margin-bottom:10px"><b>Livreur :</b>' + Object.keys(DRIVERS).map(function (k) { return '<a class="btn s' + (k === d ? ' p' : '') + '" href="#/livreur/' + k + '">' + DRIVERS[k].nom + '</a>'; }).join('') + '</div>';
  h += '<div class="phone"><div class="ph-top"><div class="row"><b>🚚 Best Express</b><span class="sp"></span><small>' + S.clock + '</small></div><div style="font-size:13px;opacity:.9">' + (DRIVERS[d] ? DRIVERS[d].nom : '') + ' · lundi 14/12</div></div><div class="ph-body">';
  if (d !== 'mehdi') {
    var mine = S.courses.filter(function (c) { return c.drv === d && c.date === '14/12'; });
    h += mine.length ? mine.map(function (c) { return '<div class="stop ok"><b>' + c.id + '</b> · ' + esc(c.to) + '<br>' + pill(ST, c.st) + '</div>'; }).join('') : '<p class="muted">Pas de course dans la démo pour ce livreur.</p>';
    h += '<p class="note">La démo complète se joue avec <a href="#/livreur/mehdi">Mehdi</a>.</p></div></div>';
    return h;
  }
  var steps = tourSteps(), s = S.tourStep, cur = steps[s];
  var ls = byId('LS-4471'), np = byId('NP-208');
  h += '<div style="font-size:13px" class="muted">' + VEH.v2.nom + ' · ' + VEH.v2.immat + ' · départ du dépôt de Grand-Quevilly</div>';
  h += '<div class="stop ' + (s < 3 ? 'on' : 'ok') + '"><b>📦 Chargement · Port de Rouen, terminal Nord</b><br><small>entre 7h00 et 7h30 · LS-4471 (6 pal.) + NP-208 (4 pal.)</small></div>';
  h += '<div class="stop ' + (s >= 3 && s <= 7 ? 'on' : s > 7 ? 'ok' : '') + '"><b>1 · LS-4471 · Logistique Seine</b> ' + pill(ST, ls.st) + '<br><small>📍 Évreux, ZI n°2, quai B · ' + ls.limit + '<br>👤 Contact : M. Leroy (fictif) · hayon nécessaire</small>' + (s >= 3 && s <= 7 ? '<div style="margin-top:6px">' + docsMini(ls) + '</div>' : '') + '</div>';
  h += '<div class="stop ' + (s >= 8 && s <= 11 ? 'on' : s > 11 ? 'ok' : '') + '"><b>2 · NP-208 · Normandie Pharma</b> ' + pill(ST, np.st) + '<br><small>📍 Vernon, parc des Douers · ' + np.limit + '</small>' + (s >= 8 && s <= 11 ? '<div style="margin-top:6px">' + docsMini(np) + '</div>' : '') + '</div>';
  if (cur) {
    h += '<button class="bigbtn ' + (cur.cls || '') + '" data-a="step">' + cur.btn + '</button>';
    if (s >= 1 && s <= 11) h += '<div class="minibtns"><button data-a="wait">⏱️ Attente +15 min</button><button data-a="incident">⚠️ Signaler un problème</button><button data-a="nav">🗺️ Itinéraire</button><button data-a="call">📞 Contact site</button></div>';
  } else {
    h += '<div class="alert g">✅ Journée terminée. Heures transmises pour la paie.</div><button class="btn" data-a="replay">Rejouer la tournée</button>';
  }
  h += '<p class="note">Une course à la fois, gros boutons utilisables avec des gants. Photo obligatoire pour la CMR et tout incident.</p></div></div>';
  return h;
}
function docsMini(c) { var d = c.docs; return '<small>' + (d.cmr ? '✅' : '⬜') + ' CMR · ' + (d.photo ? '✅' : '⬜') + ' photo · ' + (d.sign ? '✅' : '⬜') + ' signature' + (c.wait ? ' · ⏱️ ' + c.wait + ' min' : '') + '</small>'; }

/* ----- Démo 3 écrans ----- */
function viewDemo() {
  return '<div class="demo3">' +
    '<div class="fr"><div class="lab" style="background:var(--bord)">🧭 Exploitation · Pascal et Zoé</div><iframe title="Exploitation" src="index.html?embed=1#/exploitation/jour"></iframe></div>' +
    '<div class="fr"><div class="lab" style="background:var(--bleu)">🏢 Client · ne voit que sa course</div><iframe title="Client" src="index.html?embed=1#/client/np/suivi"></iframe></div>' +
    '<div class="fr"><div class="lab" style="background:#b88a00">🚚 Livreur · Mehdi</div><iframe title="Livreur" src="index.html?embed=1#/livreur/mehdi"></iframe></div></div>';
}

/* ---------- Actions ---------- */
var A = {
  go: function (el) { go(el.dataset.h); },
  reset: function () { S = initialState(); ui = { modal: '', sel: null, clientTab: 'suivi', zoeSel: {}, chiffrage: null }; commit('Démo remise à zéro'); if (isDemo()) location.reload(); },
  closemodal: function () { ui.modal = ''; render(); },
  step: function () {
    var st = tourSteps()[S.tourStep]; if (!st) return;
    st.do(); S.clock = st.t; S.tourStep++;
    commit(st.toast || st.feed, { who: 'Mehdi', txt: st.feed });
  },
  replay: function () {
    S.tourStep = 0; S.clock = '06:00';
    ['LS-4471', 'NP-208'].forEach(function (id) { var c = byId(id); c.st = 'planifiee'; c.docs = {}; c.wait = 0; c.reserve = ''; c.bill = null; c.delivered = null; });
    commit('Tournée de Mehdi rejouée depuis le début');
  },
  wait: function () { var c = curCourseForDriver(); c.wait = (c.wait || 0) + 15; commit('Attente déclarée sur ' + c.id + ' : ' + c.wait + ' min', { who: 'Mehdi', txt: 'Attente sur site ' + c.id + ' : ' + c.wait + ' min (horodatée).' }); },
  incident: function () { var c = curCourseForDriver(); c.reserve = '1 palette au filmage abîmé, marchandise acceptée'; c.docs.photo = true; commit('Incident signalé avec photo sur ' + c.id, { who: 'Mehdi', txt: 'Réserve sur ' + c.id + ' : palette au filmage abîmé (photo jointe).' }); },
  nav: function () { toast('Ouvre Waze ou Google Maps avec l’adresse de livraison'); },
  call: function () { toast('Appelle le contact sur site (numéro fictif)'); },
  viewdoc: function (el) {
    var c = byId(el.dataset.id), k = el.dataset.k, ok = c.docs[k];
    ui.modal = '<h3>' + { cmr: 'CMR', photo: 'Photo de livraison', sign: 'Signature du réceptionnaire' }[k] + ' · ' + c.id + '</h3>' +
      (ok ? '<div style="text-align:center;transform:scale(3);transform-origin:top center;height:240px">' + docSvg(k, true) + '</div><p class="muted">Document fictif. Dans l’outil, la photo prise par le livreur, horodatée et géolocalisée au moment de la livraison.</p>' : '<div class="alert r">Document pas encore transmis par le livreur.</div>') +
      '<div class="row"><span class="sp"></span><button class="btn" data-a="closemodal">Fermer</button></div>';
    render();
  },
  chiffrer: function (el) { ui.chiffrage = el.dataset.id; render(); },
  price: function (el) {
    var r = S.requests.filter(function (x) { return x.id === el.dataset.id; })[0], k = costOf(r.km, r.veh, { adr: r.adr, urg: r.urg }), d = el.dataset.d;
    r.price = d === 'conseil' ? Math.round(k.conseil / 5) * 5 : d === 'grille' ? Math.round(k.grille / 5) * 5 : r.price + Number(d);
    commit();
  },
  propose: function (el) {
    var r = S.requests.filter(function (x) { return x.id === el.dataset.id; })[0]; r.st = 'proposee';
    commit('Proposition envoyée à ' + CLIENTS[r.cli].nom, { who: 'Pascal', txt: 'Proposition ' + eur(r.price) + ' HT envoyée à ' + CLIENTS[r.cli].nom + ' (WhatsApp + espace client).' });
  },
  accept: function (el) {
    var r = S.requests.filter(function (x) { return x.id === el.dataset.id; })[0]; if (!r || r.st === 'acceptee') return; r.st = 'acceptee';
    commit(CLIENTS[r.cli].nom + ' accepte la proposition', { who: CLIENTS[r.cli].nom, txt: 'Proposition acceptée (' + eur(r.price) + ' HT). Confirmation automatique envoyée, course ajoutée au planning.' });
  },
  newreq: function (el) {
    var cli = el.dataset.cli, n = S.requests.length + 1;
    var r = { id: 'DM-' + n + '-' + Date.now() % 1000, cli: cli, canal: 'Formulaire', at: S.clock, from: document.getElementById('f-from').value, to: document.getElementById('f-to').value, when: document.getElementById('f-when').value, goods: document.getElementById('f-goods').value, km: 123, veh: 'T2', adr: false, urg: /urgent/i.test(document.getElementById('f-when').value), st: 'nouvelle' };
    S.requests.push(r); ui.chiffrage = r.id;
    commit('Nouvelle demande de ' + CLIENTS[cli].nom, { who: CLIENTS[cli].nom, txt: 'Demande via le formulaire : ' + r.goods + ', ' + r.from + ' → ' + r.to + '. Accusé de réception envoyé.' });
    go('#/client/' + cli + '/suivi');
    toast('Demande reçue. Proposition complète sous 10 minutes.');
  },
  selplan: function (el) { ui.sel = el.dataset.id; render(); },
  shift: function (el) {
    var c = byId(el.dataset.id); c.start = 13; c.why = 'ADR : Pascal, décalé après CH-310';
    commit(c.id + ' décalée à 13h00, client prévenu', { who: 'Pascal', txt: c.id + ' décalée à 13h00 (conflit ADR). Message envoyé à ' + CLIENTS[c.cli].nom + '.' });
  },
  planvalid: function () {
    S.planValidated = true; planCourses().forEach(function (c) { c.st = 'planifiee'; });
    ui.modal = planMessages();
    commit('Planning validé : missions et rappels envoyés', { who: 'Pascal', txt: 'Planning de mardi validé : ' + planCourses().length + ' missions envoyées aux livreurs, rappels envoyés aux clients.' });
  },
  planmsgs: function () { ui.modal = planMessages(); render(); },
  valider: function (el) { var c = byId(el.dataset.id); c.bill = 'prete'; commit(c.id + ' contrôlée, prête à facturer', { who: 'Zoé', txt: c.id + ' contrôlée (CMR, réserves, attente). Prête à facturer.' }); },
  relance: function (el) {
    var c = byId(el.dataset.id);
    toast('Notification envoyée à ' + DRIVERS[c.drv].nom + ' : « Photo de la CMR ' + c.id + ' manquante »');
    var cid = c.id; setTimeout(function () { load(); c = byId(cid); c.docs.cmr = true; c.docs.sign = true; c.bill = 'a_controler'; commit('CMR ' + c.id + ' reçue de ' + DRIVERS[c.drv].nom, { who: DRIVERS[c.drv].nom, txt: 'CMR de ' + c.id + ' photographiée et transmise.' }); }, 1500);
  },
  invprev: function (el) {
    var cli = el.dataset.cli, L = S.courses.filter(function (c) { return c.cli === cli && c.bill === 'prete'; });
    var n = 'FA-2026-12-' + String(S.nextInv).padStart(3, '0');
    ui.modal = '<h3>Aperçu de la facture</h3>' + invoiceHtml(cli, L, n) + '<div class="row" style="margin-top:14px"><button class="btn" data-a="closemodal">Annuler</button><span class="sp"></span><button class="btn p" data-a="emit" data-cli="' + cli + '">📤 Émettre et envoyer (via Dashdoc au démarrage)</button></div>';
    render();
  },
  emit: function (el) {
    var cli = el.dataset.cli, L = S.courses.filter(function (c) { return c.cli === cli && c.bill === 'prete'; });
    var n = 'FA-2026-12-' + String(S.nextInv++).padStart(3, '0');
    var ht = L.reduce(function (s, c) { return s + c.price + waitFee(c); }, 0);
    L.forEach(function (c) { c.bill = 'facturee'; c.inv = n; });
    S.invoices.push({ n: n, cli: cli, date: '14/12', ht: ht, st: 'emise', courses: L.map(function (c) { return c.id; }), due: '13/01' });
    ui.modal = '';
    commit('Facture ' + n + ' émise · visible dans l’espace ' + CLIENTS[cli].nom, { who: 'Zoé', txt: 'Facture ' + n + ' émise (' + eur(ht) + ' HT) avec ' + L.length + ' CMR jointe(s). Visible dans l’espace client.' });
  },
  paid: function (el) { var i = S.invoices.filter(function (x) { return x.n === el.dataset.n; })[0]; i.st = 'payee'; commit('Facture ' + i.n + ' marquée payée', { who: 'Zoé', txt: 'Règlement reçu : ' + i.n + '.' }); },
  showinv: function (el) {
    var i = S.invoices.filter(function (x) { return x.n === el.dataset.n; })[0];
    var L = S.courses.filter(function (c) { return c.inv === i.n; });
    ui.modal = L.length ? invoiceHtml(i.cli, L, i.n) + '<div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn" data-a="closemodal">Fermer</button></div>' : '<h3>' + i.n + '</h3><p class="muted">Facture historique (fictive) : ' + eur(i.ht) + ' HT.</p><div class="row"><span class="sp"></span><button class="btn" data-a="closemodal">Fermer</button></div>';
    render();
  }
};

document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-a]');
  if (!el) return;
  if (el.dataset.a === 'closemodal' && e.target.closest('[data-stop]') && !e.target.closest('button')) return;
  e.preventDefault();
  var f = A[el.dataset.a]; if (f) f(el);
});
document.addEventListener('change', function (e) {
  var el = e.target, f = el.dataset && el.dataset.f; if (!f) return;
  if (f === 'switchcli') { go('#/client/' + el.value + '/suivi'); return; }
  if (f.indexOf('param.') === 0) { S.params[f.slice(6)] = Number(el.value); commit('Paramètre mis à jour, calculs refaits'); return; }
  if (f.indexOf('req.') === 0) {
    var r = S.requests.filter(function (x) { return x.id === el.dataset.id; })[0], k = f.slice(4);
    r[k] = el.type === 'checkbox' ? el.checked : (k === 'km' ? Number(el.value) : el.value);
    var c = costOf(r.km, r.veh, { adr: r.adr, urg: r.urg }); r.price = Math.round(c.conseil / 5) * 5;
    ui.chiffrage = r.id; commit(); return;
  }
  if (f.indexOf('plan.') === 0) {
    var cc = byId(el.dataset.id); cc[f.slice(5)] = el.value; cc.why = 'Choix de Pascal'; ui.sel = cc.id;
    commit(); return;
  }
});
window.addEventListener('hashchange', function () { ui.modal = ''; render(); window.scrollTo(0, 0); });

load(); render();
})();
