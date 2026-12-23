/* Best Express · maquette cliquable de l'outil d'exploitation (données 100 % fictives)
   Site statique, sans serveur : l'état est gardé dans le navigateur (localStorage).
   Les onglets ouverts dans le même navigateur se mettent à jour en direct (BroadcastChannel),
   ce qui simule le temps réel entre les espaces exploitation, client et livreur. */
(function () {
'use strict';

var KEY = 'bx-maquette-v6';
var EMBED = /embed=1/.test(location.search);
var bc = ('BroadcastChannel' in window) ? new BroadcastChannel('bx-maquette') : null;
var TODAY = '15/12', TOMORROW = '16/12', TODAY_ISO = '2026-12-15';

/* ---------- Référentiels fictifs ---------- */
var CLIENTS = {
  sf: { nom: 'Seine Fret Affrètement', contact: 'Karim', ekm: 1.75, mini: 150, gaz: true },
  tn: { nom: 'Trans Normandie Express', contact: 'Claire', ekm: 1.90, mini: 150, gaz: false },
  cv: { nom: 'Cargo Vallée Logistique', contact: 'Hugo', ekm: 2.30, mini: 150, gaz: true },
  am: { nom: 'Atlantique Messagerie', contact: 'Nadia', ekm: 1.10, mini: 150, gaz: false },
  na: { nom: 'Nord Affrètement Services', contact: 'Julie', ekm: 1.45, mini: 150, gaz: false },
  ec: { nom: 'Express Caux Transports', contact: 'Marc', ekm: 2.10, mini: 180, gaz: true },
  rl: { nom: 'Rouen Log Partenaires', contact: 'Sophie', ekm: 1.95, mini: 180, gaz: true },
  pm: { nom: 'Pharma Médic Normandie', contact: 'Léa', ekm: 2.40, mini: 150, gaz: false }
};
var TEL = { sf: '06 12 34 56 01', tn: '06 12 34 56 02', cv: '06 12 34 56 03', am: '06 12 34 56 04', na: '06 12 34 56 05', ec: '06 12 34 56 06', rl: '06 12 34 56 07', pm: '06 12 34 56 08' };
var WA_TXT = {
  accuse: 'Bonjour et merci pour votre message 🙏\nBest Express l’a bien reçu, nous revenons vers vous très vite avec une proposition complète.\n\n⚡ Pour aller encore plus vite la prochaine fois : notre formulaire en ligne, 2 minutes, réponse prioritaire 👉 [votre lien personnel]\n\nPascal · Best Express, Rapide & sécurisé',
  nuit: 'Bonjour, merci pour votre message. Best Express est fermé pour le moment (7h-20h, du lundi au vendredi). Votre demande est bien enregistrée : nous la traitons en priorité à l’ouverture.\nUrgence ? Formulaire en ligne 24h/24 👉 [votre lien personnel]',
  recu: '/recu → Bien reçu 👍 Je vous envoie le prix et le créneau dans quelques minutes.',
  offre: 'Bonjour {contact}, voici notre proposition :\n🚚 {vehicule}\n📦 {marchandise} · {depart} → {arrivee}\n🕒 {quand}\n💶 {prix} HT, 30 min d’attente incluses\n✅ Pour accepter en un clic : {lien}\nPascal · Best Express'
};
function waSeed() { return [['accuse', '🤖 Accusé de réception automatique', 'Message d’absence de WhatsApp Business réglé sur « Toujours » : il part tout seul à chaque client qui écrit. À tester 1 jour sur le téléphone de Pascal.'], ['nuit', '🌙 Variante soir et week-end (20h-7h)', 'Même principe, avec les horaires d’ouverture.'], ['recu', '⚡ Réponse rapide /recu', 'Pascal tape /recu : le message complet s’écrit tout seul.'], ['offre', '💶 Message d’offre (rempli par l’outil)', 'L’outil remplit les champs entre accolades et ouvre la conversation du client.']].map(function (l) { return { k: l[0], lab: l[1], help: l[2], txt: WA_TXT[l[0]] }; }); }
function waTxt(k) { var m = (S.waMsgs || []).filter(function (x) { return x.k === k; })[0]; return m ? m.txt : (WA_TXT[k] || ''); }
var DRV0 = {
  pascal: { nom: 'Pascal', adr: true, vm: '2027-06-10', carte: '2028-03-01', adrExp: '2027-02-20' },
  mehdi: { nom: 'Mehdi', vm: '2027-09-01', carte: '2027-11-15' },
  julien: { nom: 'Julien', vm: '2027-03-12', carte: '2026-12-31' },
  sofiane: { nom: 'Sofiane', vm: '2027-05-30', carte: '2028-01-10' },
  yanis: { nom: 'Yanis', vm: '2027-01-05', carte: '2027-08-22' },
  thomas: { nom: 'Thomas', vm: '2027-10-02', carte: '2028-06-30' },
  nicolas: { nom: 'Nicolas', vm: '2027-04-18', carte: '2027-12-01' },
  samir: { nom: 'Samir', vm: '2027-07-07', carte: '2028-02-14' }
};
var VEH0 = {
  v1: { nom: 'Fourgon 12 m³', immat: 'AB-123-CD', type: 'T1', ct: '2027-04-02', chrono: null },
  v2: { nom: 'Porteur 20 m³ hayon', immat: 'EF-456-GH', type: 'T2', ct: '2026-12-28', chrono: '2027-08-15' },
  v3: { nom: 'Porteur 20 m³ hayon', immat: 'IJ-789-KL', type: 'T2', ct: '2027-06-20', chrono: '2027-03-01' },
  v4: { nom: 'Frigorifique 20 m³', immat: 'MN-012-OP', type: 'FR', frigo: true, ct: '2027-02-11', chrono: '2026-12-10' },
  v5: { nom: 'Porteur 20 m³ hayon ADR', immat: 'QR-345-ST', type: 'T2', adr: true, ct: '2027-05-05', chrono: '2027-09-30' },
  v6: { nom: 'Fourgon 12 m³', immat: 'UV-678-WX', type: 'T1', ct: '2027-01-08', chrono: null },
  v7: { nom: 'Porteur 20 m³ hayon', immat: 'YZ-901-AB', type: 'T2', ct: '2027-07-19', chrono: '2027-11-02' },
  v8: { nom: 'Porteur 20 m³ hayon', immat: 'CD-234-EF', type: 'T2', ct: '2027-03-27', chrono: '2027-01-20' }
};
var DRIVERS, VEH;

function defaultParams() {
  return {
    gasoil: 1.75, gasoilRef: 1.55, partCarb: 30, vitesse: 65, manut: 1, marge: 20,
    delegMarge: 15, delegMax: 800,
    adr: 40, adrCout: 30, urgence: 30, franchise: 30, attente: 10,
    heuresMois: 170, coursesMois: 290,
    vehLines: [{ k: 'conso', lab: '⛽ Consommation', unit: 'L/100 km', kind: 'l100' }, { k: 'adblue', lab: '💧 AdBlue', unit: '€/km', kind: 'km' }, { k: 'pneus', lab: '🛞 Pneus', unit: '€/km', kind: 'km' }, { k: 'entretien', lab: '🔧 Entretien et réparations', unit: '€/km', kind: 'km' }, { k: 'froid', lab: '❄️ Groupe froid (gazole)', unit: '€/km', kind: 'km' },
      { k: 'leasing', lab: '📄 Leasing ou amortissement', unit: '€/mois', kind: 'mois' }, { k: 'assurance', lab: '🛡️ Assurance véhicule', unit: '€/mois', kind: 'mois' }, { k: 'geoloc', lab: '📍 Géolocalisation / boîtier', unit: '€/mois', kind: 'mois' }, { k: 'essieu', lab: '⚖️ Taxe à l’essieu (12 t et plus)', unit: '€/mois', kind: 'mois' }, { k: 'divers', lab: '🧽 CT, chrono, lavage, ATP', unit: '€/mois', kind: 'mois' }],
    drvLines: [{ k: 'salaire', lab: '👤 Salaire chargé', val: 26, unit: '€/h' }, { k: 'fraisJour', lab: '🍽️ Frais de route (repas, découcher)', val: 15, unit: '€/jour' }],
    structLines: [{ k: 'bureau', lab: '👩‍💼 Personnel de bureau (salaires chargés)', val: 3400 }, { k: 'depot', lab: '🏭 Dépôt : loyer, énergie, charges', val: 1800 }, { k: 'honoraires', lab: '📑 Honoraires et frais bancaires', val: 900 }, { k: 'assurances', lab: '🛡️ Assurances RC et marchandises', val: 700 }, { k: 'telecom', lab: '📱 Téléphones, logiciels, internet', val: 500 }, { k: 'direction', lab: '🚗 Direction et frais généraux', val: 1700 }],
    extraSupp: [],
    veh: {
      T1: { conso: 9, adblue: 0.01, pneus: 0.02, entretien: 0.05, froid: 0, leasing: 650, assurance: 150, geoloc: 30, essieu: 0, divers: 50 },
      T2: { conso: 13, adblue: 0.01, pneus: 0.03, entretien: 0.07, froid: 0, leasing: 950, assurance: 220, geoloc: 30, essieu: 0, divers: 60 },
      FR: { conso: 15, adblue: 0.01, pneus: 0.03, entretien: 0.09, froid: 0.03, leasing: 1350, assurance: 260, geoloc: 30, essieu: 0, divers: 140 }
    },
  };
}
function vehKm(vt) { var p = S.params, v = p.veh[vt || 'T2']; return p.vehLines.reduce(function (a, l) { var x = Number(v[l.k]) || 0; return a + (l.kind === 'l100' ? x / 100 * p.gasoil : l.kind === 'km' ? x : 0); }, 0); }
function vehFixeMois(vt) { var v = S.params.veh[vt || 'T2']; return S.params.vehLines.reduce(function (a, l) { return a + (l.kind === 'mois' ? Number(v[l.k]) || 0 : 0); }, 0); }
function vehH(vt) { return vehFixeMois(vt) / S.params.heuresMois; }
function structMois() { return S.params.structLines.reduce(function (a, l) { return a + Number(l.val || 0); }, 0); }
function structCourse() { return structMois() / S.params.coursesMois; }
function drvH() { return S.params.drvLines.reduce(function (a, l) { return a + (l.unit === '€/jour' ? Number(l.val) / 10 : Number(l.val)); }, 0); }

/* ---------- Archives de novembre (fictives) ---------- */
function priceSeed() {
  var L = [['na', '02/12', 310, 340], ['na', '04/12', 280, 300], ['na', '08/12', 420, 450], ['na', '10/12', 365, 365], ['na', '11/12', 250, 270],
    ['sf', '01/12', 330, 330], ['sf', '03/12', 345, 345], ['sf', '07/12', 520, 510], ['sf', '09/12', 335, 335],
    ['rl', '02/12', 380, 380], ['rl', '09/12', 395, 395], ['tn', '03/12', 360, 360], ['tn', '08/12', 410, 410], ['pm', '04/12', 455, 455], ['cv', '10/12', 430, 440]];
  return L.map(function (l) { return { cli: l[0], at: l[1], suggest: l[2], final: l[3], who: 'Pascal' }; });
}
function priceHist(cli) { return (S.priceLog || []).filter(function (x) { return x.cli === cli; }); }
function learnRatio(cli) { var H = priceHist(cli); if (H.length < 3) return 1; return H.reduce(function (a, x) { return a + x.final / x.suggest; }, 0) / H.length; }
function learnedPrice(r) { var g = gridPrice(r.cli, r.km, { adr: r.adr, urg: r.urg }).total; return Math.round(g * learnRatio(r.cli) / 5) * 5; }
function zoeCan(r, k) {
  var p = S.params, pct = (r.price - k.total) / r.price * 100, H = priceHist(r.cli), why = [];
  if (pct < p.delegMarge) why.push('marge sous ' + p.delegMarge + ' %');
  if (r.price > p.delegMax) why.push('montant au-dessus de ' + eur(p.delegMax));
  if (H.length < 3) why.push('client peu connu');
  if (r.adr) why.push('course ADR (Pascal seul certifié)');
  return why;
}
function learnBlock(r) {
  var H = priceHist(r.cli), ok = H.filter(function (x) { return x.final === x.suggest; }).length, rt = learnRatio(r.cli);
  if (!H.length) return '<div class="alert b">🧠 <span>Premier devis pour ce client : l’outil apprendra des choix de Pascal.</span></div>';
  return '<div class="alert b" style="display:block">🧠 <b>Ce que l’outil a appris de Pascal pour ce client</b> · ' + H.length + ' devis : ' + ok + ' validés tels quels, ' + (H.length - ok) + ' corrigés' + (rt !== 1 ? ' (en moyenne ' + (rt > 1 ? '+' : '') + num((rt - 1) * 100, 1) + ' %)' : '') + '.<br>' +
    '<small>' + H.slice(-5).map(function (x) { return x.at + ' : ' + eur(x.suggest) + (x.final === x.suggest ? ' ✅' : ' → ' + eur(x.final) + ' ✏️'); }).join(' · ') + '</small>' +
    (rt !== 1 ? '<br>Prix appris pour cette course : <b>' + eur(learnedPrice(r)) + '</b> <button class="btn s" data-a="price" data-id="' + r.id + '" data-d="appris">Appliquer</button>' : '') + '</div>';
}
function zoeBrief() {
  var P = S.requests.filter(isPending), today = S.courses.filter(function (c) { return c.date === TODAY; });
  var low = today.filter(function (c) { var m = marginOf(c); return m != null && m < 0; });
  var bill = S.courses.filter(function (c) { return c.bill === 'bloquee'; }).length, ctl = S.courses.filter(function (c) { return c.bill === 'a_controler'; }).length;
  var late = S.invoices.filter(function (i) { return i.st !== 'payee' && lateOf(i) > 0; });
  var parc = parcAlerts().filter(function (a) { return a.lvl === 'r'; });
  var corr = (S.priceLog || []).filter(function (x) { return x.final !== x.suggest; }).length;
  var L = [
    [P.length ? 'r' : 'g', '📲', P.length ? P.length + ' demande(s) sans réponse, la plus ancienne depuis ' + P.reduce(function (a, r) { return Math.max(a, waitMin(r)); }, 0) + ' min' : 'Toutes les demandes ont une réponse'],
    [low.length ? 'r' : 'g', '💶', low.length ? low.length + ' course(s) du jour sous le prix plancher : ' + low.map(function (c) { return c.id; }).join(', ') : 'Aucune course du jour à perte'],
    [bill ? 'o' : 'g', '🧾', bill + ' course(s) bloquée(s) avant facture, ' + ctl + ' à contrôler'],
    [late.length ? 'o' : 'g', '⏰', late.length ? late.length + ' facture(s) en retard de paiement : relances prêtes' : 'Aucune facture en retard'],
    [parc.length ? 'o' : 'g', '🔧', parc.length ? parc.length + ' échéance(s) parc dépassée(s) : ' + parc.map(function (a) { return a.what + ' ' + a.who; }).join(' ; ') : 'Parc à jour'],
    ['b', '🧠', corr + ' prix corrigés par Pascal ce mois-ci : l’outil en tient compte dans ses prochaines propositions']];
  var p = S.params;
  return '<div class="grid g2" style="margin-bottom:14px"><div class="card"><div class="row"><h3 style="margin:0">🧭 Le point de Zoé pour Pascal</h3><span class="sp"></span><button class="btn s p" data-a="brief">📲 Envoyer le point à Pascal</button></div><p class="muted" style="margin:6px 0 8px">Préparé tout seul par l’outil. Zoé le relit, ajoute un mot et l’envoie.</p>' +
    L.map(function (l) { return '<div class="alert ' + l[0] + '" style="margin:4px 0">' + l[1] + ' <span>' + esc(l[2]) + '</span></div>'; }).join('') + '</div>' +
    '<div class="card"><h3>🤝 Quand Pascal est injoignable</h3><p class="muted" style="margin-top:0">Ce que Zoé décide seule, sans l’appeler. Règles réglables dans les Paramètres.</p>' +
    '<b style="color:var(--vert)">✅ Zoé peut</b><ul style="margin:4px 0 10px"><li>Envoyer un devis si la marge dépasse ' + p.delegMarge + ' %, sous ' + eur(p.delegMax) + ', pour un client connu (prix appris de Pascal)</li><li>Refaire une course régulière au même prix</li><li>Valider le livreur et le camion proposés ★</li><li>Relancer un client, contrôler et facturer</li></ul>' +
    '<b style="color:var(--bord)">⏸️ Elle attend Pascal pour</b><ul style="margin:4px 0"><li>Un prix sous la règle ou un nouveau client</li><li>Une course ADR (Pascal seul certifié)</li><li>Un litige ou une réserve importante</li></ul></div></div>';
}
function archiveHist() {
  var INV = { sf: '2026-340', tn: '2026-341', cv: '2026-345', pm: '2026-352', ec: '2026-361', am: '2026-338', na: '2026-339', rl: '2026-350' };
  var D = { sf: ['SF', 'Caen, port'], tn: ['TN', 'Le Havre, terminal de France'], cv: ['CV', 'Gennevilliers, port'], pm: ['PM', 'Amiens, plateforme santé'], ec: ['EC', 'Louviers puis Évreux'], am: ['AM', 'Lisieux, ZA'], na: ['NA', 'Beauvais, ZAC'], rl: ['RL', 'Dieppe, port'] };
  var ks = Object.keys(D), out = [];
  for (var i = 0; i < 48; i++) {
    var k = ks[(i * 3) % ks.length], j = 2 + Math.floor(i * 26 / 48);
    out.push({ id: D[k][0] + '-' + (4100 + i), cli: k, date: (j < 10 ? '0' : '') + j + '/11', to: D[k][1], scan: i % 3 !== 0, inv: INV[k] });
  }
  return out;
}

/* ---------- État initial ---------- */
function initialState() {
  var c = [];
  function add(o) { c.push(Object.assign({ docs: {}, wait: 0, waitLog: [], reserve: '', bill: null, date: TODAY }, o)); }
  var OK = function () { return { cmr: true, photo: true, sign: true }; };
  var SCAN = function () { return { cmr: true, photo: true, scan: true, stamp: true }; };
  // ---- Aujourd'hui, mardi 15/12 : 13 courses
  add({ id: 'SF-5521', cli: 'sf', from: 'Grand-Quevilly, dépôt', to: 'Caen, port', goods: '12 palettes', veh: 'v8', drv: 'julien', slot: '5h30', eta: '8h00', limit: 'avant 8h30', km: 270, price: 470, st: 'livree', delivered: '8h20', docs: OK() });
  add({ id: 'TN-0412', cli: 'tn', from: 'Rouen, port, hangar 7', to: 'Le Havre, terminal de France', goods: '8 palettes', veh: 'v3', drv: 'sofiane', slot: '5h45', eta: '7h45', limit: 'avant 8h00', km: 190, price: 360, st: 'livree', delivered: '8h05', docs: SCAN(), wait: 50, waitLog: ['7h46 → 8h36 au Havre'] });
  add({ id: 'PM-118', cli: 'pm', from: 'Grand-Quevilly, dépôt', to: 'Amiens, plateforme santé', goods: '6 palettes +2/+8 °C', veh: 'v4', drv: 'samir', slot: '6h00', eta: '10h30', limit: 'avant 11h00', km: 260, price: 620, st: 'en_route', need: 'FR' });
  add({ id: 'EC-T08', cli: 'ec', from: 'Elbeuf, entrepôt Caux', to: 'Louviers puis Évreux', goods: 'Tournée régulière · 14 colis', veh: 'v1', drv: 'thomas', slot: '7h00', eta: '10h00', limit: 'avant 10h30', km: 110, price: 230, st: 'sur_place', model: 'Tournée Elbeuf, Louviers, Évreux' });
  add({ id: 'CV-3301', cli: 'cv', from: 'Le Trait, ZI', to: 'Rouen rive gauche', goods: '3 palettes', veh: 'v6', drv: 'nicolas', slot: '7h30', eta: '8h45', limit: 'avant 9h00', km: 60, price: 150, st: 'livree', delivered: '8h40', docs: OK() });
  add({ id: 'AM-7702', cli: 'am', from: 'Grand-Quevilly, dépôt', to: 'Lisieux, ZA', goods: '10 palettes', veh: 'v7', drv: 'yanis', slot: '7h00', eta: '9h45', limit: 'avant 10h00', km: 190, price: 210, st: 'en_route' });
  add({ id: 'RL-ADR88', cli: 'rl', from: 'Grand-Couronne, site chimique', to: 'Dieppe, port', goods: '4 fûts · UN 1263 (ADR)', veh: 'v5', drv: 'pascal', adr: true, slot: '8h00', eta: '10h40', limit: 'avant 11h00', km: 150, price: 390, st: 'chargee' });
  add({ id: 'CV-3302', cli: 'cv', from: 'Rouen, port', to: 'Gennevilliers, port', goods: '14 palettes', veh: null, drv: null, sub: { partner: 'Transports Partenaire Vexin', cost: 300 }, slot: '9h00', eta: '12h00', limit: 'avant 13h00', km: 280, price: 560, st: 'en_route' });
  add({ id: 'NA-2290', cli: 'na', from: 'Rouen, port', to: 'Beauvais, ZAC', goods: '9 palettes', veh: 'v6', drv: 'nicolas', slot: '13h00', eta: '15h00', limit: 'avant 16h00', km: 170, price: 250, st: 'planifiee' });
  add({ id: 'SF-5522', cli: 'sf', from: 'Port de Rouen, terminal Nord', to: 'Évreux, ZI n°2, quai B', goods: '6 palettes', veh: 'v2', drv: 'mehdi', slot: '9h45 – 10h15', eta: '11h45', limit: 'avant 12h00', km: 123, price: 240, st: 'planifiee', tour: 'T4', ord: 1 });
  add({ id: 'TN-0413', cli: 'tn', from: 'Port de Rouen, terminal Nord', to: 'Vernon, parc des Douers', goods: '4 palettes', veh: 'v2', drv: 'mehdi', slot: '9h45 – 10h15', eta: '13h00', limit: 'avant 13h30', km: 60, price: 190, st: 'planifiee', tour: 'T4', ord: 2 });
  add({ id: 'PM-119', cli: 'pm', from: 'Grand-Quevilly, dépôt', to: 'Rouen, CHU', goods: '2 palettes +2/+8 °C', veh: 'v4', drv: 'samir', slot: '15h00', eta: '15h40', limit: 'avant 16h00', km: 30, price: 150, st: 'planifiee', need: 'FR' });
  add({ id: 'TN-0414', cli: 'tn', from: 'Le Havre, terminal de France', to: 'Rouen, port, hangar 7', goods: '7 palettes (retour chargé)', veh: 'v3', drv: 'sofiane', slot: '9h30', eta: '11h15', limit: 'avant 12h00', km: 95, price: 210, st: 'en_route' });
  // ---- Jours précédents, côté facturation
  add({ id: 'AM-7695', cli: 'am', date: '14/12', from: 'Grand-Quevilly, dépôt', to: 'Lisieux, ZA', goods: '9 palettes', veh: 'v7', drv: 'yanis', km: 190, price: 210, st: 'livree', delivered: '9h50', docs: SCAN() });
  add({ id: 'EC-T07', cli: 'ec', date: '14/12', from: 'Elbeuf, entrepôt Caux', to: 'Louviers puis Évreux', goods: 'Tournée régulière · 12 colis', veh: 'v1', drv: 'thomas', km: 110, price: null, st: 'livree', delivered: '10h05', docs: OK(), model: 'Tournée Elbeuf, Louviers, Évreux' });
  add({ id: 'NA-2281', cli: 'na', date: '11/12', from: 'Rouen, port', to: 'Beauvais, ZAC', goods: '8 palettes', veh: 'v8', drv: 'julien', km: 170, price: 250, st: 'livree', delivered: '14h40', docs: { cmr: false, photo: true, sign: false } });
  add({ id: 'XX-0007', cli: null, date: '10/12', from: 'Rouen, port', to: 'Yvetot', goods: '2 palettes', veh: 'v6', drv: 'nicolas', km: 80, price: 160, st: 'livree', delivered: '11h10', docs: OK() });
  [['SF-5512', 'sf', '08/12', 'Caen, port', 270, 470], ['SF-5515', 'sf', '09/12', 'Évreux, ZI n°2', 123, 240], ['SF-5518', 'sf', '11/12', 'Caen, port', 270, 470],
   ['TN-0404', 'tn', '09/12', 'Le Havre, terminal de France', 190, 360], ['TN-0408', 'tn', '10/12', 'Vernon, parc des Douers', 100, 190],
   ['CV-3295', 'cv', '10/12', 'Gennevilliers, port', 280, 560], ['PM-112', 'pm', '09/12', 'Amiens, plateforme santé', 260, 620],
   ['AM-7688', 'am', '10/12', 'Lisieux, ZA', 190, 210], ['RL-ADR85', 'rl', '10/12', 'Dieppe, port', 150, 390]].forEach(function (x) {
    add({ id: x[0], cli: x[1], date: x[2], from: 'Rouen, port', to: x[3], goods: 'palettes', veh: 'v3', drv: 'sofiane', km: x[4], price: x[5], st: 'livree', delivered: '10h00', docs: /^(SF-5512|TN-0404|CV-3295|AM-7688)$/.test(x[0]) ? SCAN() : OK(), bill: 'prete' });
  });
  // ---- Planning de demain (mercredi 16/12) : 13 courses confirmées
  var P = [
    ['PM-125', 'pm', 'Grand-Quevilly, dépôt', 'Amiens, plateforme santé', '6 palettes +2/+8 °C', 'FR', 6, 5, 260, 620, 'v4', 'samir', 'Seul véhicule frigorifique'],
    ['TN-0420', 'tn', 'Rouen, port, hangar 7', 'Le Havre, terminal de France', '8 palettes', 'T2', 6.5, 3.5, 190, 360, 'v3', 'sofiane', 'Habitué du terminal'],
    ['SF-5530', 'sf', 'Port de Rouen, terminal Nord', 'Caen, port', '12 palettes', 'T2', 7, 4.5, 270, 470, 'v2', 'mehdi', 'Hayon requis'],
    ['EC-T09', 'ec', 'Elbeuf, entrepôt Caux', 'Louviers puis Évreux', 'Tournée régulière', 'T1', 7, 3, 110, 230, 'v1', 'thomas', 'Créée par « refaire cette course »'],
    ['RL-ADR90', 'rl', 'Grand-Couronne, site chimique', 'Dieppe, port', '4 fûts ADR', 'T2', 8, 3.5, 150, 390, 'v5', 'pascal', 'ADR : Pascal seul certifié', true],
    ['RL-ADR91', 'rl', 'Grand-Couronne, site chimique', 'Elbeuf, ZI', '2 fûts ADR', 'T2', 8.5, 2, 40, 180, 'v5', 'pascal', 'ADR : Pascal seul certifié', true],
    ['CV-3310', 'cv', 'Le Trait, ZI', 'Rouen rive gauche', '3 palettes', 'T1', 9, 1.5, 60, 150, 'v6', 'nicolas', 'Petit volume, fourgon suffit'],
    ['AM-7710', 'am', 'Grand-Quevilly, dépôt', 'Lisieux, ZA', '10 palettes', 'T2', 9, 3.5, 190, 210, 'v8', 'julien', 'Porteur libre'],
    ['SF-5531', 'sf', 'Caen, port', 'Rouen, port', '10 palettes (retour chargé)', 'T2', 11.75, 3, 135, 260, 'v2', 'mehdi', 'Enchaîné : camion déjà à Caen', false, true],
    ['CV-3311', 'cv', 'Rouen, port', 'Gennevilliers, port', '14 palettes', 'T2', 13, 5, 280, 560, 'v7', 'yanis', 'Porteur libre l’après-midi'],
    ['NA-2300', 'na', 'Rouen, port', 'Beauvais, ZAC', '9 palettes', 'T2', 13, 3.5, 170, 250, 'v8', 'julien', 'Enchaîné après Lisieux'],
    ['TN-0421', 'tn', 'Port de Rouen, terminal Nord', 'Vernon, parc des Douers', '4 palettes', 'T2', 14, 2.5, 100, 190, 'v3', 'sofiane', 'Enchaîné après Le Havre'],
    ['PM-126', 'pm', 'Grand-Quevilly, dépôt', 'Rouen, CHU', '2 palettes +2/+8 °C', 'FR', 14, 1.5, 30, 150, 'v4', 'samir', 'Seul véhicule frigorifique']
  ];
  P.forEach(function (p) {
    add({ id: p[0], cli: p[1], date: TOMORROW, from: p[2], to: p[3], goods: p[4], need: p[5], start: p[6], dur: p[7], km: p[8], price: p[9], veh: p[10], drv: p[11], why: p[12], adr: !!p[13], regroup: !!p[14], st: 'confirmee', plan: true });
  });
  // les courses livrées sans prix, sans CMR ou sans client sont bloquées avant facture
  c.forEach(function (x) { if (x.st === 'livree' && x.bill !== 'prete') x.bill = billIssues(x).length ? 'bloquee' : 'a_controler'; });

  return {
    v: 6, clock: '09:40', priceLog: priceSeed(), clients: JSON.parse(JSON.stringify(CLIENTS)), waMsgs: waSeed(), kpis: ['courses', 'encours', 'ca', 'marge'], archive: archiveHist(), params: defaultParams(), courses: c, tourStep: 0, planValidated: false,
    drivers: JSON.parse(JSON.stringify(DRV0)), veh: JSON.parse(JSON.stringify(VEH0)),
    gaz: { sf: true, tn: false, cv: true, am: false, na: false, ec: true, rl: true, pm: false },
    waitOn: null, waitStart: '', sig: {},
    requests: [
      { id: 'ML-1', cli: 'am', canal: 'Mail · PDF', at: '09:12', st: 'pdf', pdf: 'Ordre_affretement_AM-7715.pdf', from: 'Grand-Quevilly, dépôt', to: 'Alençon, ZI Nord', when: 'Jeudi 17/12, chargement 7h00', goods: '11 palettes · 6,2 t', km: 300, veh: 'T2', adr: false, urg: false, clientPrice: 290,
        text: 'Bonjour, veuillez trouver ci-joint notre ordre d’affrètement pour jeudi. Merci de confirmer. Nadia, Atlantique Messagerie' },
      { id: 'WA-1', cli: 'na', canal: 'WhatsApp', at: '09:31', from: 'Rouen, port, hangar 12', to: 'Rennes, ZI Sud-Est', when: 'Jeudi 17/12, le matin', goods: '8 palettes', km: 460, veh: 'T2', adr: false, urg: false, st: 'nouvelle', express: true,
        text: 'Salut Pascal, jeudi matin 8 palettes du port de Rouen vers Rennes. Tu peux me faire ton meilleur prix ? Mon client me met la pression.' }
    ],
    models: [
      { id: 'M1', cli: 'ec', label: 'Tournée Elbeuf, Louviers, Évreux', freq: 'du lundi au vendredi', km: 110, price: 230, from: 'Elbeuf, entrepôt Caux', to: 'Louviers puis Évreux', goods: 'Tournée régulière', veh: 'T1' },
      { id: 'M2', cli: 'sf', label: 'Port de Rouen vers Caen', freq: 'mardi et jeudi', km: 270, price: 470, from: 'Port de Rouen, terminal Nord', to: 'Caen, port', goods: '12 palettes', veh: 'T2' },
      { id: 'M3', cli: 'pm', label: 'Navette frigo vers le CHU', freq: 'tous les jours', km: 30, price: 150, from: 'Grand-Quevilly, dépôt', to: 'Rouen, CHU', goods: '2 palettes +2/+8 °C', veh: 'FR' }
    ],
    invoices: [
      { n: '2026-318', cli: 'am', date: '2026-10-31', ht: 4410, st: 'emise', relances: [{ t: 'J+30', at: '30/11' }] },
      { n: '2026-322', cli: 'na', date: '2026-10-31', ht: 3750, st: 'emise', relances: [] },
      { n: '2026-340', cli: 'sf', date: '2026-11-30', ht: 11280, st: 'emise', relances: [] },
      { n: '2026-341', cli: 'tn', date: '2026-11-30', ht: 7920, st: 'payee', relances: [] },
      { n: '2026-345', cli: 'cv', date: '2026-11-30', ht: 6720, st: 'emise', relances: [] },
      { n: '2026-352', cli: 'pm', date: '2026-11-30', ht: 9300, st: 'payee', relances: [] },
      { n: '2026-361', cli: 'ec', date: '2026-11-30', ht: 4830, st: 'emise', relances: [] }
    ],
    nextInv: 362, autoRelance: true,
    feed: [
      { t: '09:31', who: 'WhatsApp', txt: 'Demande de Nord Affrètement Services (Rennes, 8 palettes) lue et pré-chiffrée.' },
      { t: '09:12', who: 'Boîte mail', txt: 'Ordre d’affrètement PDF d’Atlantique Messagerie reçu dans la boîte de Pascal.' },
      { t: '08:40', who: 'Nicolas', txt: 'CV-3301 livrée. e-CMR signée et photos transmises à Zoé.' },
      { t: '08:20', who: 'Julien', txt: 'SF-5521 livrée à Caen. e-CMR signée transmise.' },
      { t: '08:05', who: 'Sofiane', txt: 'TN-0412 livrée au Havre après 50 min d’attente horodatée.' },
      { t: '05:30', who: 'Système', txt: '13 missions de la journée envoyées aux 8 livreurs (planning validé hier à 20h10).' }
    ]
  };
}

var S;
/* Demandes d'exemple par e-mail et espace client (fictives). Complète aussi les états déjà enregistrés. */
function inboxSeed() {
  return [
    { id: 'FO-3', cli: 'sf', canal: 'Formulaire', src: 'espace', at: '08:05', st: 'acceptee', course: 'SF-5530', from: 'Port de Rouen, terminal Nord', to: 'Caen, port', when: 'Mercredi 16/12, 7h00', goods: '12 palettes', km: 270, veh: 'T2', adr: false, urg: false, price: 470, answeredMin: 3 },
    { id: 'ML-0', cli: 'am', canal: 'Mail', at: '08:20', st: 'refusee', text: 'Bonjour, 10 palettes Rouen vers Lisieux demain, budget 150 € maximum. Nadia', from: 'Rouen', to: 'Lisieux, ZI', when: 'Mercredi 16/12', goods: '10 palettes', km: 190, veh: 'T2', adr: false, urg: false, price: 150, answeredMin: 4 },
    { id: 'FO-2', cli: 'ec', canal: 'Formulaire', src: 'espace', at: '09:05', st: 'proposee', offAt: '09:09', from: 'Elbeuf, entrepôt Caux', to: 'Dieppe, zone portuaire', when: 'Jeudi 17/12, le matin', goods: '5 palettes', km: 180, veh: 'T2', adr: false, urg: false, price: 380, suggest: 380, vehId: 'v3', answeredMin: 4 },
    { id: 'ML-2', cli: 'tn', canal: 'Mail', at: '09:27', st: 'nouvelle', express: true, text: 'Bonjour Pascal, pouvez-vous nous chiffrer 4 palettes de Rouen à Évreux jeudi après-midi ? Merci. Claire, Trans Normandie Express', from: 'Rouen, rive gauche', to: 'Évreux, ZI n°2', when: 'Jeudi 17/12, l’après-midi', goods: '4 palettes', km: 125, veh: 'T2', adr: false, urg: false },
    { id: 'FO-1', cli: 'rl', canal: 'Formulaire', src: 'qr', at: '09:37', st: 'nouvelle', express: true, from: 'Grand-Quevilly, dépôt client', to: 'Le Havre, port 2000', when: 'Jeudi 17/12, 8h00', goods: '3 palettes', km: 175, veh: 'T2', adr: false, urg: false }
  ];
}
function fillInbox() {
  if (S.inbox) return; S.inbox = 1;
  inboxSeed().reverse().forEach(function (r) { if (!S.requests.some(function (x) { return x.id === r.id; })) { r.ts = Date.now() - minsSince(r.at) * 60000; S.requests.unshift(r); } });
  persist();
}
/* Parc : assurance, permis, compteur et entretien au km (fictifs). Complète aussi les états déjà enregistrés. */
var ENT_TYPES = [['vid', '🛢️ Vidange et révision', 30000], ['pneu', '🛞 Pneus', 40000]];
var ENT0 = {
  v1: { km: 84200, vid: 71000, pneu: 62000 }, v2: { km: 128800, vid: 100000, pneu: 104000 }, v3: { km: 96400, vid: 88000, pneu: 71500 }, v4: { km: 73900, vid: 61000, pneu: 48000 },
  v5: { km: 52300, vid: 31000, pneu: 30000 }, v6: { km: 141700, vid: 126500, pneu: 118000 }, v7: { km: 38600, vid: 30000, pneu: 8000 }, v8: { km: 109100, vid: 95000, pneu: 71000 }
};
var ASSUR0 = { v1: '2027-03-01', v2: '2027-03-01', v3: '2027-03-01', v4: '2027-03-01', v5: '2027-03-01', v6: '2027-03-01', v7: '2027-03-01', v8: '2027-03-01' };
var PERMIS0 = { pascal: '2031-05-14', mehdi: '2029-09-02', julien: '2030-01-20', sofiane: '2028-11-08', yanis: '2032-04-17', thomas: '2027-10-25', nicolas: '2033-02-11', samir: '2029-06-30' };
function fillParc() {
  Object.keys(VEH).forEach(function (k) { var v = VEH[k]; if (v.assur === undefined) v.assur = ASSUR0[k] || null; if (!v.ent) { var e = ENT0[k] || { km: 0, vid: 0, pneu: 0 }; v.km = e.km; v.ent = { vid: e.vid, pneu: e.pneu }; } });
  Object.keys(DRIVERS).forEach(function (k) { if (DRIVERS[k].permis === undefined) DRIVERS[k].permis = PERMIS0[k] || null; });
}
function kmTxt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' km'; }
function entEvery(k) { return (S.entEvery && S.entEvery[k]) || ENT_TYPES.filter(function (e) { return e[0] === k; })[0][2]; }
function entLeft(v, k) { return v.ent[k] + entEvery(k) - v.km; }
function load() {
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (!S || S.v !== 6) { S = initialState(); S.requests.forEach(function (r) { r.ts = Date.now() - minsSince(r.at) * 60000; }); persist(); }
  DRIVERS = S.drivers; VEH = S.veh; fillParc(); fillInbox();
  Object.keys(CLIENTS).forEach(function (k) { delete CLIENTS[k]; }); Object.assign(CLIENTS, S.clients);
  Object.keys(CLIENTS).forEach(function (k) { CLIENTS[k].gaz = !!S.gaz[k]; });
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
if (bc) bc.onmessage = function (e) {
  if (!e.data || e.data.type !== 'sync') return;
  load(); if (isDemo()) return;
  render();
  // un client ne reçoit jamais les notifications internes (chaque client ne voit que sa course)
  if (e.data.toast && route().space !== 'client') toast(e.data.toast, true);
};
window.addEventListener('storage', function (e) { if (e.key === KEY) { load(); if (!isDemo()) render(); } });

/* ---------- Utilitaires ---------- */
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); }
function eur(n, d) { if (n == null) return '—'; var k = d ? 100 : 1; return (Math.round(n * k) / k).toLocaleString('fr-FR', { minimumFractionDigits: d ? 2 : 0, maximumFractionDigits: d ? 2 : 0 }) + ' €'; }
function num(n, d) { return n.toFixed(d).replace('.', ','); }
function hh(h) { var H = Math.floor(h), M = Math.round((h - H) * 60); if (M === 60) { H++; M = 0; } return H + 'h' + (M < 10 ? '0' : '') + M; }
function byId(id) { return S.courses.filter(function (c) { return c.id === id; })[0]; }
function cliNom(k) { return k && CLIENTS[k] ? CLIENTS[k].nom : '⚠ client à rattacher'; }
function act(o) { return Object.keys(o).filter(function (k) { return !o[k].off; }); }
function drvNom(c) { return c.sub ? 'Sous-traitée' : (c.drv && DRIVERS[c.drv] ? DRIVERS[c.drv].nom : '—'); }
function vehTxt(c) { return c.sub ? esc(c.sub.partner) : (c.veh && VEH[c.veh] ? VEH[c.veh].immat : '—'); }
function days(iso) { return Math.round((new Date(iso + 'T12:00:00') - new Date(TODAY_ISO + 'T12:00:00')) / 86400000); }
function frDate(iso) { if (!iso) return '—'; var p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
function addDays(iso, n) { var d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); var m = d.getMonth() + 1, j = d.getDate(); return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (j < 10 ? '0' : '') + j; }
function toast(m, remote) {
  var t = document.getElementById('toast'); if (!t) return;
  var d = document.createElement('div'); d.textContent = (remote ? '🔄 ' : '') + m; while (t.children.length > 1) t.firstChild.remove(); t.appendChild(d);
  setTimeout(function () { d.remove(); }, 4200);
}
function gazPct() { var p = S.params; return Math.max(0, (p.gasoil - p.gasoilRef) / p.gasoilRef * p.partCarb); }
function costOf(km, vt, opts) {
  var p = S.params; opts = opts || {};
  var hours = km / p.vitesse + p.manut + (opts.wait || 0) / 60;
  var route = km * vehKm(vt);
  var drv = hours * drvH(), fixe = hours * vehH(vt), adr = opts.adr ? p.adrCout : 0;
  var base = route + drv + fixe + adr;
  var st = structCourse(), total = base + st;
  return { hours: hours, route: route, drv: drv, fixe: fixe, adr: adr, struct: st, total: total, conseil: total / (1 - p.marge / 100) };
}
function gridPrice(cli, km, opts) {
  var g = CLIENTS[cli], p = S.params; opts = opts || {};
  var base = Math.max(g.mini, km * g.ekm);
  var gaz = g.gaz ? base * gazPct() / 100 : 0;
  return { base: base, gaz: gaz, adr: opts.adr ? p.adr : 0, urg: opts.urg ? p.urgence : 0, total: base + gaz + (opts.adr ? p.adr : 0) + (opts.urg ? p.urgence : 0) };
}
function vtOf(c) { return c.veh && VEH[c.veh] ? VEH[c.veh].type : (c.need || 'T2'); }
function courseCost(c) { return c.sub ? c.sub.cost : costOf(c.km, vtOf(c), { adr: c.adr, wait: c.wait }).total; }
function waitFee(c) { var p = S.params; return c.wait > p.franchise ? Math.ceil((c.wait - p.franchise) / 15) * p.attente : 0; }
function billIssues(c) {
  var out = [];
  if (c.price == null) out.push('Prix manquant');
  if (!c.docs || !c.docs.cmr) out.push('CMR manquante');
  if (!c.cli) out.push('Client à facturer manquant');
  return out;
}
function marginOf(c) { return c.price == null ? null : c.price + waitFee(c) - courseCost(c); }

var ST = {
  confirmee: ['Confirmée', 'st-ciel'], planifiee: ['Planifiée', 'st-ciel'], au_chargement: ['Au chargement', 'st-or'], chargee: ['Chargée', 'st-or'],
  en_route: ['En route', 'st-or'], sur_place: ['Sur place', 'st-or'], livree: ['Livrée', 'st-vert']
};
var BILL = { a_controler: ['À contrôler', 'st-or'], bloquee: ['Bloquée', 'st-bord'], prete: ['Prête à facturer', 'st-ciel'], facturee: ['Facturée', 'st-vert'] };
function pill(map, k) { var v = map[k] || [k, 'st-gris']; return '<span class="pill ' + v[1] + '">' + esc(v[0]) + '</span>'; }

function docSvg(kind, ok) {
  if (kind === 'scan') return '<svg width="54" height="70" viewBox="0 0 54 70" aria-hidden="true"><rect x="5" y="5" width="44" height="60" fill="#fbf8f1" stroke="#9aa4ae" transform="rotate(-2 27 35)"/><text x="9" y="15" font-size="8" font-weight="700" fill="#555">CMR</text>' + [22, 28, 34].map(function (y) { return '<line x1="9" y1="' + y + '" x2="45" y2="' + y + '" stroke="#cfd5db" stroke-width="2"/>'; }).join('') + '<rect x="22" y="42" width="24" height="16" rx="2" fill="none" stroke="#2f5fb3" stroke-width="1.6" transform="rotate(-8 34 50)"/><text x="25" y="53" font-size="6" font-weight="700" fill="#2f5fb3" transform="rotate(-8 34 50)">REÇU</text><path d="M3 3 h8 M3 3 v8 M51 3 h-8 M51 3 v8 M3 67 h8 M3 67 v-8 M51 67 h-8 M51 67 v-8" stroke="#F2B81E" stroke-width="2" fill="none"/></svg>';
  if (kind === 'stamp') return '<svg width="70" height="54" viewBox="0 0 70 54" aria-hidden="true"><rect x="1" y="1" width="68" height="52" rx="4" fill="#fff" stroke="#9aa4ae"/><rect x="12" y="12" width="46" height="26" rx="3" fill="none" stroke="#2f5fb3" stroke-width="2" transform="rotate(-6 35 25)"/><text x="19" y="29" font-size="10" font-weight="700" fill="#2f5fb3" transform="rotate(-6 35 25)">REÇU ✓</text><path d="M14 46 q8 -8 14 0 t14 -3 t14 3" stroke="#1E6FA3" stroke-width="1.6" fill="none"/></svg>';
  if (kind === 'cmr') return '<svg width="54" height="70" viewBox="0 0 54 70" aria-hidden="true"><rect x="5" y="5" width="44" height="60" fill="#fff" stroke="#9aa4ae"/><text x="9" y="15" font-size="8" font-weight="700" fill="#9D2015">e-CMR</text>' + [22, 28, 34, 40].map(function (y) { return '<line x1="9" y1="' + y + '" x2="45" y2="' + y + '" stroke="#cfd5db" stroke-width="2"/>'; }).join('') + (ok ? '<path d="M10 56 q6 -8 10 0 t10 -2 t10 2" stroke="#1E6FA3" stroke-width="1.6" fill="none"/>' : '') + '</svg>';
  if (kind === 'photo') return '<svg width="70" height="54" viewBox="0 0 70 54" aria-hidden="true"><rect x="1" y="1" width="68" height="52" rx="4" fill="#eaf4fb"/><rect x="10" y="22" width="22" height="20" fill="#c9a26a"/><rect x="36" y="22" width="22" height="20" fill="#b88f55"/><rect x="8" y="42" width="52" height="5" fill="#8a6a3c"/><circle cx="56" cy="11" r="5" fill="#F2B81E"/></svg>';
  return '<svg width="70" height="54" viewBox="0 0 70 54" aria-hidden="true"><rect x="1" y="1" width="68" height="52" rx="4" fill="#fff" stroke="#9aa4ae"/><path d="M10 36 q8 -14 14 0 t14 -4 t14 4 t8 -6" stroke="#1E6FA3" stroke-width="2" fill="none"/><line x1="8" y1="44" x2="62" y2="44" stroke="#cfd5db"/></svg>';
}
var PHK = { cmr: '📄 CMR tamponnée', charg: '📦 Chargement', liv: '✅ Livraison', dmg: '⚠️ Dommage' };
function photosOf(c) { return (S.photos || []).map(function (p, i) { p.i = i; return p; }).filter(function (p) { return p.cid === c.id; }); }
function photoThumbs(c) { var L = photosOf(c); return L.length ? '<div class="phs">' + L.map(function (p) { return '<button class="ph" data-a="phview" data-i="' + p.i + '">' + (p.data ? '<img src="' + p.data + '" alt="">' : '<span class="noimg">📷</span>') + '<small>' + PHK[p.k] + ' · ' + p.at + '</small></button>'; }).join('') + '</div>' : ''; }
function photoChip(c) { var n = photosOf(c).length; return n ? ' <button class="pill st-ciel phchip" data-a="phlist" data-id="' + c.id + '">📷 ' + n + '</button>' : ''; }
function photoCard(d, L) {
  if (!L.length) return '';
  return '<div class="stop photoc"><b>📷 Prendre une photo</b><div class="row" style="gap:6px;margin:6px 0;flex-wrap:wrap"><select id="ph-c">' + L.map(function (c) { return '<option value="' + c.id + '"' + (ui.phc === c.id ? ' selected' : '') + '>' + c.id + '</option>'; }).join('') + '</select><select id="ph-k">' + Object.keys(PHK).map(function (k) { return '<option value="' + k + '">' + PHK[k] + '</option>'; }).join('') + '</select></div>' +
    '<label class="bigbtn b phbtn">📷 Photo<input type="file" accept="image/*" capture="environment" data-f="photo" data-d="' + d + '" style="display:none"></label>' +
    '<small class="muted">Ouvre l’appareil photo du téléphone. La photo part tout de suite sur la fiche de course (Pascal, Zoé), la CMR tamponnée débloque la facture.</small>' +
    L.map(photoThumbs).join('') + '</div>';
}
function photoTake(el) {
  var file = el.files && el.files[0]; if (!file) return;
  var cid = document.getElementById('ph-c').value, k = document.getElementById('ph-k').value, d = el.dataset.d, fr = new FileReader(); ui.phc = cid;
  fr.onload = function () {
    var im = new Image(); im.onload = function () {
      var sc = Math.min(1, 720 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * sc); cv.height = Math.round(im.height * sc);
      cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
      photoSave(cid, k, d, cv.toDataURL('image/jpeg', 0.6));
    }; im.onerror = function () { photoSave(cid, k, d, ''); }; im.src = fr.result;
  }; fr.readAsDataURL(file);
}
function photoSave(cid, k, d, data) {
  var c = byId(cid); if (!c) return; S.photos = S.photos || [];
  S.photos.push({ cid: cid, k: k, at: S.clock, by: DRIVERS[d] ? DRIVERS[d].nom : 'Livreur', data: data });
  S.photos.forEach(function (p, i) { if (i < S.photos.length - 8) p.data = ''; });
  c.docs = c.docs || {};
  if (k === 'cmr') { c.docs.cmr = true; c.docs.scan = true; c.docs.stamp = true; c.docs.photo = true; if (c.st === 'livree') c.bill = billIssues(c).length ? 'bloquee' : 'a_controler'; }
  if (k === 'liv') c.docs.photo = true;
  if (k === 'dmg') c.reserve = c.reserve || 'Dommage signalé par le livreur (photo jointe)';
  var nom = DRIVERS[d] ? DRIVERS[d].nom : 'Livreur';
  commit('📷 Photo envoyée : ' + PHK[k] + ' · ' + cid, { who: nom, txt: '📷 ' + PHK[k] + ' photographiée sur ' + cid + (k === 'cmr' ? ' : Zoé peut facturer.' : k === 'dmg' ? ' : réserve notée, Pascal prévenu.' : '.'), ph: cid });
  if (k === 'dmg') phoneNotif('⚠️ Dommage signalé · ' + cid, nom + ' a envoyé une photo. Touchez pour voir.');
}
function docsBlock(c) { return docsBlock0(c) + photoThumbs(c); }
function docsBlock0(c) {
  var d = c.docs || {};
  if (d.scan) return '<button class="doc" data-a="viewcmr" data-id="' + c.id + '">' + docSvg('scan') + 'CMR tamponnée (scan)</button>' +
    '<button class="doc ' + (d.photo ? '' : 'miss') + '" data-a="viewdoc" data-id="' + c.id + '">' + docSvg('photo') + (d.photo ? 'Photo livraison' : 'Pas de photo') + '</button>' +
    '<button class="doc" data-a="viewcmr" data-id="' + c.id + '">' + docSvg('stamp') + 'Cachet destinataire</button>';
  return '<button class="doc ' + (d.cmr ? '' : 'miss') + '" data-a="viewcmr" data-id="' + c.id + '">' + docSvg('cmr', d.cmr) + (d.cmr ? 'e-CMR signée' : 'CMR manquante') + '</button>' +
    '<button class="doc ' + (d.photo ? '' : 'miss') + '" data-a="viewdoc" data-id="' + c.id + '">' + docSvg('photo') + (d.photo ? 'Photo livraison' : 'Pas de photo') + '</button>' +
    '<button class="doc ' + (d.sign ? '' : 'miss') + '" data-a="viewcmr" data-id="' + c.id + '">' + docSvg('sign') + (d.sign ? 'Signature' : 'Pas de signature') + '</button>';
}

/* ---------- Interface (non partagée entre onglets) ---------- */
var ui = { modal: '', sel: null, chiffrage: null, prefill: null, sigData: null };
function route() { var h = (location.hash || '#/').slice(2).split('/'); return { space: h[0] || '', a: h[1] || '', b: h[2] || '' }; }
function go(h) { if (location.hash === h) render(); else location.hash = h; }

/* ---------- Rendu ---------- */
var PREF = (function () { try { return JSON.parse(localStorage.getItem('bx-pref')) || {}; } catch (e) { return {}; } })();
if (!PREF.view) PREF.view = 'pc'; if (!PREF.persona) PREF.persona = 'pascal';
function savePref() { try { localStorage.setItem('bx-pref', JSON.stringify(PREF)); } catch (e) {} }
function isMob() { return window.innerWidth < 760 && !EMBED; }
function isTel() { return (PREF.view === 'tel' || isMob()) && !EMBED; }
var ICO = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  euro: '<path d="M17 6.5A7 7 0 1 0 17 17.5M4 10h9M4 14h9"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',
  box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
  truck: '<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1"/>', back: '<path d="M15 5l-7 7 7 7"/>'
};
function ic(n) { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (ICO[n] || '') + '</svg>'; }
function render() {
  var r = route(), html = '';
  document.body.classList.toggle('embed', EMBED);
  document.body.classList.toggle('pres', !!PREF.pres);
  if (!r.space) { location.replace('#/exploitation/jour'); return; }
  var tour = tourPanel();
  if (r.space === 'film') { document.getElementById('app').innerHTML = demoBar('film') + viewFilm(); return; }
  if (r.space === 'demo') { document.getElementById('app').innerHTML = demoBar('demo') + '<div class="wrap">' + viewDemo() + '</div>' + tour; return; }
  if (r.space === 'exploitation') html = viewExploit(r.a || 'jour');
  else if (r.space === 'client') html = clientShell(r.a, r.b || 'suivi');
  else if (r.space === 'livreur') html = '<div class="drvwrap">' + viewDriver(r.a || 'mehdi') + '</div>';
  else if (r.space === 'presentation') html = '<div class="wrap">' + viewHome() + '</div>';
  document.getElementById('app').innerHTML = (EMBED ? '' : demoBar(r.space)) + html + tour + (ui.help ? helpPanel() : '') + (ui.modal ? '<div class="modal" data-a="closemodal"><div class="box" data-stop="1">' + ui.modal + '</div></div>' : '');
  if (r.space === 'livreur') initSigPad();
}
function demoBar(sp) {
  return '<div class="dbar"><b>Best Express</b><span class="dim">Maquette · données fictives</span>' +
    '<label>Espace <select data-f="space">' + (sp === 'film' ? '<option value="" selected disabled>Démo guidée</option>' : '') + '<option value="exploitation"' + (sp === 'exploitation' ? ' selected' : '') + '>Exploitation</option><option value="client"' + (sp === 'client' ? ' selected' : '') + '>Client</option><option value="livreur"' + (sp === 'livreur' ? ' selected' : '') + '>Livreur</option><option value="demo"' + (sp === 'demo' ? ' selected' : '') + '>3 écrans en direct</option></select></label>' +
    (sp === 'livreur' || sp === 'demo' ? '' : '<label>Affichage <select data-f="view"><option value="pc"' + (PREF.view === 'pc' ? ' selected' : '') + '>Ordinateur</option><option value="tel"' + (PREF.view === 'tel' ? ' selected' : '') + '>Téléphone</option></select></label>') +
    '<span class="sp"></span><button class="dbtn' + (PREF.pres ? ' on' : '') + '" data-a="pres">💡 Mode présentation</button>' + (sp === 'film' ? '<button class="dbtn gold" data-a="filmquit">✕ Quitter la démo</button>' : '<button class="dbtn gold" data-a="filmstart">▶ Démo guidée</button>') + '<button class="dbtn" data-a="reset">↺ Remettre à zéro</button></div>';
}
function bellItems() {
  var L = S.requests.filter(isPending).map(function (r) { return ['📲', cliNom(r.cli) + ' attend une réponse', 'depuis ' + waitMin(r) + ' min', 'answer', r.id]; });
  planIssues().filter(function (i) { return i.lvl === 'r'; }).forEach(function (i) { L.push(['🗓️', 'Planning de demain', i.txt, 'go', '#/exploitation/planning']); });
  parcAlerts().filter(function (a) { return a.lvl === 'r'; }).forEach(function (a) { L.push(['🔧', a.what, a.who, 'go', '#/exploitation/parc']); });
  return L;
}
function appHead(title, sub, withBell) {
  var B = bellItems(), per = PREF.persona === 'zoe' ? 'Zoé' : 'Pascal';
  return '<header class="ahead"><a href="#/exploitation/jour" class="logo"><img src="logo.svg" alt="Best Express"></a><div class="atitle">' + title + (sub ? '<small>' + sub + '</small>' : '') + '</div>' +
    (withBell ? '<div class="search">' + ic('search') + '<input placeholder="Rechercher une course, un client, une facture…"></div>' : '<span class="sp"></span>') +
    '<button class="bell helpb" data-a="help" title="Aide : poser une question">?</button>' +
    (withBell ? '<button class="bell" data-a="bell" title="Notifications">' + ic('bell') + (B.length ? '<span class="bn">' + B.length + '</span>' : '') + '</button>' +
      '<label class="who"><span class="av">' + per[0] + '</span><select data-f="persona"><option value="pascal"' + (per === 'Pascal' ? ' selected' : '') + '>Pascal · dirigeant</option><option value="zoe"' + (per === 'Zoé' ? ' selected' : '') + '>Zoé · exploitation</option></select></label>' : '') +
    '</header>' + (ui.bell && withBell ? '<div class="bellbox">' + (B.length ? B.map(function (x) { return '<div class="bi"><span>' + x[0] + '</span><div><b>' + esc(x[1]) + '</b><br><small>' + esc(x[2]) + '</small></div><button class="btn s" data-a="' + x[3] + '" ' + (x[3] === 'go' ? 'data-h="' + x[4] + '"' : 'data-id="' + x[4] + '"') + '>Voir</button></div>'; }).join('') : '<p class="muted">Rien en attente 👍</p>') + '</div>' : '');
}
function pageHead(title, extra) { return '<div class="phead"><div><small class="muted">Mardi 15 décembre · ' + S.clock + '</small><h1>' + title + '</h1></div><span class="sp"></span>' + (extra || '') + '</div>'; }
function phone(inner, tabs) { return '<div class="devwrap' + (isMob() ? ' real' : '') + '"><div class="device"><div class="notch"></div><div class="dscreen">' + inner + '</div>' + (tabs ? '<nav class="tabbar">' + tabs + '</nav>' : '') + '</div></div>'; }
function clientShell(cli, tab) {
  var inner = viewClient(cli, tab);
  if (!isTel() || !CLIENTS[cli]) return appHead('Espace client', CLIENTS[cli] ? CLIENTS[cli].nom : 'donneurs d’ordre', false) + '<div class="wrap">' + inner + '</div>';
  var T = [['suivi', 'home', 'En cours'], ['courses', 'doc', 'Courses'], ['factures', 'euro', 'Factures'], ['demande', 'plus', 'Demander']];
  return phone('<div class="mhead"><img src="logo.svg" alt=""><b>' + CLIENTS[cli].nom + '</b></div><div class="mbody client-m">' + inner + '</div>', T.map(function (t) { return '<a href="#/client/' + cli + '/' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '">' + ic(t[1]) + '<span>' + t[2] + '</span></a>'; }).join(''));
}

/* ----- Accueil ----- */
function viewHome() {
  var F = [
    ['🤖', 'Lecture IA des ordres reçus par mail ou PDF', 'exploitation/demandes'],
    ['🔁', 'Bouton « refaire cette course » pour les courses régulières', 'exploitation/demandes'],
    ['📋', 'Grilles tarifaires par client', 'exploitation/parametres'],
    ['⛽', 'Surcharge gazole indexée, activable par client', 'exploitation/parametres'],
    ['✅', 'Devis accepté qui devient une course tout seul', 'exploitation/demandes'],
    ['⏱️', 'Temps d’attente horodaté et facturé', 'livreur/mehdi'],
    ['✍️', 'CMR électronique signée sur le téléphone', 'livreur/mehdi'],
    ['📷', 'CMR papier tamponnée scannée sur place, archivée toute seule', 'exploitation/archives'],
    ['📱', 'Application livreur gratuite : statuts, photos, incidents', 'livreur/mehdi'],
    ['🚧', 'Alertes avant facture : sans prix, sans CMR, sans client', 'exploitation/facturation'],
    ['🔧', 'Rappels contrôle technique, assurance, permis, visite médicale, entretien au km', 'exploitation/parc'],
    ['📨', 'Relances automatiques des impayés à J+30 et J+45', 'exploitation/facturation']
  ];
  return '<section class="hero"><div><h1>Remplacer Dashdoc par un outil fait pour Best Express</h1>' +
    '<p>Une course = un seul dossier, du message WhatsApp à la facture payée. Pascal chiffre et planifie, le livreur signe la CMR sur son téléphone, Zoé contrôle et facture, le client suit sa course sans appeler.</p>' +
    '<div class="row"><a class="btn p" href="#/demo">▶ Lancer la démo 3 écrans</a><a class="btn" href="#/exploitation/demandes">Chiffrage express</a><a class="btn" href="#/exploitation/facturation">Facturation Zoé</a></div></div>' +
    '<div class="card" style="border-top:5px solid var(--or)"><h3>⭐ Ce que Dashdoc ne fait pas</h3>' +
    '<p><b>1 · Chiffrage express depuis WhatsApp.</b> La demande est lue, chiffrée et la réponse prête en moins de 5 minutes.</p>' +
    '<p><b>2 · Prix plancher et marge avant d’accepter.</b> Chaque course affiche son coût de revient, son prix plancher et sa marge avant de dire oui.</p>' +
    '<p class="muted" style="margin:0">Aujourd’hui, Dashdoc sert seulement à saisir après coup les CMR et les factures : ni coût, ni planning, ni appli livreur.</p></div></section>' +
    '<h2>Les 11 fonctions reprises de Dashdoc, en plus simple</h2><div class="grid g3">' +
    F.map(function (f, i) { return '<a class="space" style="padding:12px 14px" href="#/' + f[2] + '"><b>' + f[0] + ' ' + (i + 1) + '. ' + f[1] + '</b></a>'; }).join('') + '</div>' +
    '<h2 style="margin-top:22px">Trois espaces reliés en direct</h2><div class="grid g4">' +
    '<a class="space e" href="#/exploitation"><div class="ic">🧭</div><h3>Exploitation · Pascal et Zoé</h3><p class="muted">Journée en direct, demandes et chiffrage, planning du soir, facturation, parc, tableau de bord.</p></a>' +
    '<a class="space c" href="#/client"><div class="ic">🏢</div><h3>Client donneur d’ordre</h3><p class="muted">Ses courses, ses e-CMR, ses factures. Il ne voit que sa course, même si le camion est partagé.</p></a>' +
    '<a class="space l" href="#/livreur/mehdi"><div class="ic">🚚</div><h3>Livreur</h3><p class="muted">Une course à la fois, attente horodatée, CMR signée sur l’écran.</p></a>' +
    '<a class="space d" href="#/demo"><div class="ic">🖥️</div><h3>Démo 3 écrans</h3><p class="muted">Chaque geste du livreur se voit partout, en direct.</p></a></div>' +
    '<p class="note">Pour présenter : « Démo 3 écrans », puis les gros boutons du livreur à droite. « Remettre la démo à zéro » en haut pour recommencer.</p>';
}

/* ----- Exploitation ----- */
var EXNAV = [['jour', 'Accueil', 'home'], ['demandes', 'Cotations', 'euro'], ['planning', 'Planification', 'cal'], ['facturation', 'Facturation', 'doc'], ['archives', 'Archives CMR', 'box'], ['parc', 'Parc et échéances', 'truck'], ['heures', 'Heures et suivi', 'cal'], ['tableau', 'Rentabilité', 'chart'], ['parametres', 'Paramètres', 'gear']];
function exCounts() {
  return { jour: actionList().length, demandes: S.requests.filter(isPending).length, planning: planIssues().filter(function (i) { return i.lvl === 'r'; }).length,
    facturation: S.courses.filter(function (c) { return c.bill === 'a_controler' || c.bill === 'bloquee'; }).length, parc: parcAlerts().filter(function (a) { return a.lvl === 'r'; }).length };
}
function viewExploit(tab) {
  var N = exCounts(), nav = EXNAV.filter(function (n) { return n[0] === tab; })[0] || EXNAV[0];
  var F = { jour: exHome, demandes: isTel() ? mobileQuotes : exRequests, planning: exPlanning, facturation: exBilling, archives: exArchives, parc: exParc, heures: exHeures, tableau: exDash, parametres: exParams };
  var extra = tab === 'demandes' && !isTel() ? '<button class="btn" data-a="simform">' + ic('plus') + ' Simuler une demande reçue</button>' : '';
  var body = (tab === 'demandes' && isTel() ? '' : pageHead(tab === 'jour' ? 'Bonjour ' + (PREF.persona === 'zoe' ? 'Zoé' : 'Pascal') : nav[1], extra)) + (F[tab] || exHome)();
  if (isTel()) {
    var TB = [['jour', 'home', 'Accueil'], ['demandes', 'euro', 'Cotations'], ['planning', 'cal', 'Planning'], ['facturation', 'doc', 'Factures']];
    var MORE = EXNAV.filter(function (n) { return !TB.some(function (t) { return t[0] === n[0]; }); }), inMore = MORE.some(function (n) { return n[0] === tab; }), nMore = MORE.reduce(function (a, n) { return a + (N[n[0]] || 0); }, 0);
    var sheet = ui.more ? '<div class="msheet-bg" data-a="more"></div><div class="msheet"><div class="mgrip"></div><b class="mst">Toutes les rubriques</b>' + MORE.map(function (n) { return '<a href="#/exploitation/' + n[0] + '" data-a="morego" class="' + (tab === n[0] ? 'on' : '') + '">' + ic(n[2]) + '<span>' + n[1] + '</span>' + (N[n[0]] ? '<i>' + N[n[0]] + '</i>' : '') + '<em>›</em></a>'; }).join('') +
      '<b class="mst">Autres espaces</b><a href="#/client/na/suivi" data-a="morego">🏢 <span>Espace client</span><em>›</em></a><a href="#/livreur/mehdi" data-a="morego">🚚 <span>Espace livreur</span><em>›</em></a>' +
      '<b class="mst">Démo</b><a data-a="filmstart">▶️ <span>Démo guidée</span><em>›</em></a><a data-a="help">❓ <span>Aide</span><em>›</em></a><a data-a="reset">↺ <span>Remettre à zéro</span><em>›</em></a></div>' : '';
    return phone('<div class="mhead"><img src="logo.svg" alt=""><b>Exploitation</b><span class="sp"></span><button class="bell" data-a="bell">' + ic('bell') + (bellItems().length ? '<span class="bn">' + bellItems().length + '</span>' : '') + '</button></div>' + (ui.bell ? '<div class="bellbox m">' + bellItems().map(function (x) { return '<div class="bi"><span>' + x[0] + '</span><div><b>' + esc(x[1]) + '</b><br><small>' + esc(x[2]) + '</small></div></div>'; }).join('') + '</div>' : '') + '<div class="mbody">' + body + '</div>' + sheet,
      TB.map(function (t) { return '<a href="#/exploitation/' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '">' + ic(t[1]) + '<span>' + t[2] + '</span>' + (N[t[0]] ? '<i>' + N[t[0]] + '</i>' : '') + '</a>'; }).join('') + '<a data-a="more" class="' + (inMore || ui.more ? 'on' : '') + '"><span class="burger">☰</span><span>' + (inMore ? (EXNAV.filter(function (n) { return n[0] === tab; })[0] || [0, 'Plus'])[1].split(' ')[0] : 'Plus') + '</span>' + (nMore ? '<i>' + nMore + '</i>' : '') + '</a>');
  }
  return appHead('Exploitation', 'Pascal et Zoé', true) + '<div class="app"><aside class="side"><nav>' + EXNAV.map(function (n) { return '<a href="#/exploitation/' + n[0] + '" class="' + (tab === n[0] ? 'on' : '') + '">' + ic(n[2]) + '<span>' + n[1] + '</span>' + (N[n[0]] ? '<i>' + N[n[0]] + '</i>' : '') + '</a>'; }).join('') + '</nav>' +
    '<div class="sidefoot"><small>Prochaine étape</small><b>Planning du soir à 18h</b></div></aside><main class="main">' + body + '</main></div>';
}
function hm(m) { m = Math.round(m); return Math.floor(m / 60) + 'h' + ('0' + (m % 60)).slice(-2); }
function hmin(t) { var x = String(t).split(/[h:]/); return Number(x[0]) * 60 + Number(x[1] || 0); }
function hRows() {
  var C = S.hcorr || [];
  return act(DRIVERS).filter(function (k) { return DRIVERS[k].nom !== 'Pascal'; }).map(function (k, i) {
    var st = 420 + (i * 17) % 40, en = 990 + (i * 23) % 50, pause = 45, dlt = [6, 4, 52, 9, 27, 3, 11, 5][i % 8], rep = i % 8 === 2;
    var me = S.hday && S.hday[k];
    if (me && me.start) { st = hmin(me.start); en = me.end ? hmin(me.end) : st + 300; pause = me.pause || 0; dlt = 5; rep = false; }
    var q0 = st + 12, q1 = en - 8 - dlt, km = 140 + (i * 37) % 160;
    var cor = C.filter(function (c) { return c.d === k; }).slice(-1)[0];
    if (cor) en = hmin(cor.nw);
    var decl = en - st - pause, ecart = Math.max(0, (en - q1 - 8) + (q0 - st - 12));
    var lvl = cor ? 'c' : ecart < 15 ? 'g' : rep ? 'r' : 'o';
    return { k: k, nom: DRIVERS[k].nom, st: st, en: en, pause: pause, decl: decl, q0: q0, q1: q1, km: km, ecart: ecart, lvl: lvl, cor: cor, live: !!(me && me.start) };
  });
}
var HOPT = {
  A: ['📒', 'Option A · Livret papier + notre outil + Quartix', 'Le chauffeur remplit son livret individuel de contrôle (LIC), comme la loi le prévoit. Dans l’outil, il touche aussi « Je commence / Pause / Fin » : les heures restent chez Best Express, rien n’est transmis à l’État en dehors d’un contrôle.', ['Aucun changement d’habitude pour les chauffeurs', 'Double saisie : livret + outil', 'Le livret reste la preuve en cas de contrôle']],
  B: ['📲', 'Option B · Mobilic intégré + notre outil + Quartix', 'Les boutons « Je commence / Pause / Fin » de l’espace livreur remplissent Mobilic, le service gratuit de l’État qui remplace le livret. Pascal ou Zoé valident la journée dans l’outil, puis l’envoi part à Mobilic.', ['Plus de livret papier, une seule saisie', 'Données visibles seulement par le chauffeur, l’employeur et les contrôleurs', 'Interfaçage Mobilic à demander (gratuit)']]
};
function exHeures() {
  var O = S.hopt, R = hRows(), H = '';
  H += '<div class="card"><h3>🧭 Suivi des camions et cohérence des heures</h3><p class="muted">Le temps de travail des chauffeurs doit être relevé (livret papier ou Mobilic). Quartix suit les camions. Chaque soir, l’outil compare les deux et ne signale que les écarts. Deux façons légales de faire, au choix de Pascal :</p><div class="grid g2">' +
    ['A', 'B'].map(function (k) { var o = HOPT[k]; return '<div class="hopt' + (O === k ? ' on' : '') + '"><h4>' + o[0] + ' ' + o[1] + '</h4><p>' + o[2] + '</p><ul>' + o[3].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' + (O === k ? '<span class="pill st-vert">✅ Option retenue</span> <button class="btn s" data-a="hopt" data-k="">Revenir au choix</button>' : '<button class="btn ' + (O ? '' : 'p') + '" data-a="hopt" data-k="' + k + '">Choisir l’option ' + k + '</button>') + '</div>'; }).join('') +
    '</div><p class="note">Dans les deux cas : Quartix sert au suivi des camions et à la vérification, jamais de pointeuse (règle CNIL). Les corrections sont tracées, l’export paie sort tout seul.</p></div>';
  var nb = { g: 0, o: 0, r: 0, c: 0 }; R.forEach(function (r) { nb[r.lvl]++; });
  H += '<div class="card"><div class="row"><h3 style="margin:0">⏱️ Contrôle du soir · mardi 15/12</h3><span class="sp"></span><span class="pill st-vert">✅ ' + nb.g + ' cohérent' + (nb.g > 1 ? 's' : '') + '</span> <span class="pill st-or">🟠 ' + nb.o + ' à vérifier (Zoé)</span> <span class="pill st-bord">🔴 ' + nb.r + ' écart répété (Pascal)</span>' + (nb.c ? ' <span class="pill st-ciel">✏️ ' + nb.c + ' corrigé' + (nb.c > 1 ? 's' : '') + '</span>' : '') + '<button class="btn s" data-a="hexport">⬇️ Export paie (CSV)</button></div>' +
    '<div class="tscroll"><table class="sheet"><tr><th>👤 Chauffeur</th><th>Déclaré ' + (O === 'B' ? '(Mobilic)' : O === 'A' ? '(livret + outil)' : '') + '</th><th>Pause</th><th>Heures</th><th>🛰️ Quartix : 1er départ → dernier arrêt</th><th>Km</th><th>Écart</th><th>État</th><th></th></tr>' +
    R.map(function (r) { var L = { g: ['✅ cohérent', 'st-vert'], o: ['🟠 à vérifier', 'st-or'], r: ['🔴 écart répété', 'st-bord'], c: ['✏️ corrigé', 'st-ciel'] }[r.lvl];
      return '<tr><td><b>' + esc(r.nom) + '</b>' + (r.live ? ' <small class="muted">(saisi dans l’appli)</small>' : '') + '</td><td>' + hm(r.st) + ' → ' + hm(r.en) + '</td><td>' + r.pause + ' min</td><td><b>' + hm(r.decl) + '</b></td><td>' + hm(r.q0) + ' → ' + hm(r.q1) + '</td><td>' + r.km + '</td><td>' + (r.ecart < 15 ? '<span class="muted">' + r.ecart + ' min</span>' : '<b style="color:var(--bord)">' + r.ecart + ' min</b>') + '</td><td><span class="pill ' + L[1] + '">' + L[0] + '</span>' + (r.cor ? '<br><small class="muted">' + esc(r.cor.who) + ' : fin ' + r.cor.old + ' → ' + r.cor.nw + ' · ' + esc(r.cor.why) + '</small>' : r.lvl === 'r' ? '<br><small class="muted">3e écart du mois</small>' : '') + '</td><td>' + (r.lvl === 'o' || r.lvl === 'r' ? '<button class="btn s" data-a="hfix" data-k="' + r.k + '">✏️ Corriger</button> <button class="btn s" data-a="hok" data-k="' + r.k + '">Justifié</button>' : '') + '</td></tr>'; }).join('') + '</table></div>' +
    '<p class="note">👤 Pascal, dirigeant, n’est pas salarié : ses courses sont suivies comme les autres, mais il n’a pas d’heures à relever.</p><p class="note">Règle : écart < 15 min = vert ; sinon Zoé vérifie (oubli, attente chez un client, plein de gazole…) ; écarts répétés = Pascal. Chaque correction garde l’ancienne valeur, l’auteur et la raison.</p></div>';
  H += '<div class="card" style="background:#f5faff"><h3>🔒 Données personnelles</h3><ul><li>Best Express est responsable des données ; CAP·OS est sous-traitant (contrat de sous-traitance).</li><li>Note d’information remise à chaque chauffeur : finalités (suivi des camions, cohérence des heures, paie), durée, droits.</li><li>Positions hors temps de travail jamais utilisées ; la copie de travail des heures est supprimée après 12 mois (le livret ou Mobilic restent la référence légale).</li>' + (O === 'B' ? '<li>Mobilic n’est pas public : seuls le chauffeur, l’employeur et les contrôleurs y ont accès.</li>' : '') + '<li>🛰️ Quartix relié par son API (option à activer dans l’abonnement Quartix) : trajets, km et durées par camion.</li></ul></div>';
  return H;
}
function hFixModal(k) {
  var r = hRows().filter(function (x) { return x.k === k; })[0];
  return '<h3>✏️ Corriger la journée de ' + esc(r.nom) + '</h3><p class="muted">Déclaré : ' + hm(r.st) + ' → ' + hm(r.en) + ' · Quartix : dernier arrêt ' + hm(r.q1) + '</p><div class="grid g2 slotf"><label>Nouvelle heure de fin<input id="hf-t" value="' + hm(r.q1 + 10) + '"></label><label>Raison<select id="hf-w"><option>Oubli de pointer la fin</option><option>Retour au dépôt à pied / véhicule déjà garé</option><option>Erreur de saisie</option><option>Validé après échange avec le chauffeur</option></select></label></div><div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn" data-a="closemodal">Annuler</button><button class="btn p" data-a="hfixsave" data-k="' + k + '">Enregistrer la correction</button></div>';
}
function actionList() {
  var L = [];
  S.requests.filter(isPending).forEach(function (r) { var m = waitMin(r); L.push({ p: m >= 15 ? 1 : 2, who: 'Pascal', t: cliNom(r.cli) + ' attend un prix', s: srcTxt(r) + ' · ' + r.from + ' → ' + r.to, ts: r.ts, b: '<button class="btn s p" data-a="answer" data-id="' + r.id + '">Vérifier la cotation</button>' + (PREF.persona === 'zoe' ? '<button class="btn s" data-a="nudge" data-id="' + r.id + '">📣 Relancer Pascal</button>' : '') }); });
  parcAlerts().filter(function (a) { return a.lvl === 'r'; }).forEach(function (a) { L.push({ p: 1, who: 'Pascal', t: a.what + ' dépassé', s: a.who + ' · à régler avant d’affecter le véhicule', b: '<button class="btn s" data-a="go" data-h="#/exploitation/parc">Voir le parc</button>' }); });
  var pi = planIssues().filter(function (i) { return i.lvl === 'r'; });
  if (pi.length) L.push({ p: 2, who: 'Pascal', t: 'Planning de demain : ' + pi.length + ' conflit' + (pi.length > 1 ? 's' : '') + ' à régler', s: pi[0].txt, b: '<button class="btn s" data-a="go" data-h="#/exploitation/planning">Planifier</button>' });
  S.courses.filter(function (c) { return c.date === TODAY && marginOf(c) != null && marginOf(c) < 0; }).forEach(function (c) { L.push({ p: 2, who: 'Pascal', t: c.id + ' · ' + cliNom(c.cli) + ' : course à perte', s: 'Marge ' + eur(marginOf(c)) + ' : revoir le tarif de ce client', b: '<button class="btn s" data-a="go" data-h="#/exploitation/tableau">Voir la rentabilité</button>' }); });
  S.courses.filter(function (c) { return c.bill === 'bloquee'; }).forEach(function (c) { L.push({ p: 2, who: 'Zoé', t: c.id + ' · ' + cliNom(c.cli), s: billIssues(c).join(', ') || 'Bloquée avant facture', b: '<button class="btn s" data-a="go" data-h="#/exploitation/facturation">Contrôler le dossier</button>' }); });
  S.invoices.filter(function (i) { return i.st !== 'payee' && lateOf(i) > 0; }).forEach(function (i) { L.push({ p: 2, who: 'Zoé', t: 'Facture ' + i.n + ' · ' + cliNom(i.cli) + ' en retard', s: lateOf(i) + ' jours après l’échéance · ' + eur(i.ht) + ' HT', b: '<button class="btn s" data-a="go" data-h="#/exploitation/facturation">Relancer</button>' }); });
  return L;
}
var KPI = {
  courses: ['🚚', 'courses aujourd’hui', 'b', function () { return S.courses.filter(function (c) { return c.date === TODAY; }).length; }, function () { return S.courses.filter(function (c) { return c.date === TODAY; }); }],
  encours: ['🛣️', 'en route / livrées', 'o', function () { var T = S.courses.filter(function (c) { return c.date === TODAY; }); return T.filter(function (c) { return ['au_chargement', 'chargee', 'en_route', 'sur_place'].indexOf(c.st) >= 0; }).length + ' / ' + T.filter(function (c) { return c.st === 'livree'; }).length; }, function () { return S.courses.filter(function (c) { return c.date === TODAY && c.st !== 'confirmee'; }); }],
  ca: ['💶', 'chiffre d’affaires du jour (HT)', 'c', function () { return eur(S.courses.filter(function (c) { return c.date === TODAY; }).reduce(function (s, c) { return s + (c.price || 0) + waitFee(c); }, 0)); }, function () { return S.courses.filter(function (c) { return c.date === TODAY; }); }],
  marge: ['📈', 'marge prévue du jour', 'g', function () { return eur(S.courses.filter(function (c) { return c.date === TODAY; }).reduce(function (s, c) { return s + (marginOf(c) || 0); }, 0)); }, function () { return S.courses.filter(function (c) { return c.date === TODAY; }); }],
  perte: ['⚠️', 'courses du jour à perte', 'b', function () { return KPI.perte[4]().length; }, function () { return S.courses.filter(function (c) { return c.date === TODAY && marginOf(c) != null && marginOf(c) < 0; }); }],
  demain: ['🗓️', 'courses planifiées demain', 'c', function () { return planCourses().length; }, function () { return planCourses(); }],
  facturer: ['🧾', 'courses à contrôler ou bloquées', 'o', function () { return KPI.facturer[4]().length; }, function () { return S.courses.filter(function (c) { return c.bill === 'a_controler' || c.bill === 'bloquee'; }); }],
  demandes: ['📲', 'demandes sans réponse', 'b', function () { return S.requests.filter(isPending).length; }, null],
  retard: ['⏰', 'factures en retard (HT)', 'o', function () { return eur(S.invoices.filter(function (i) { return i.st !== 'payee' && lateOf(i) > 0; }).reduce(function (a, i) { return a + i.ht; }, 0)); }, null],
  util: ['🚚', 'utilisation des camions (15 j)', 'o', function () { var U = vehUse(1, 15); return (U.length ? Math.round(U.reduce(function (a, u) { return a + u.pct; }, 0) / U.length) : 0) + ' %'; }, null],
  leviers: ['🎯', 'à aller chercher (leviers, 15 j)', 'b', function () { return eur(levers(1, 15).filter(function (l) { return l.k !== 'attente'; }).reduce(function (a, l) { return a + l.e; }, 0)); }, null],
  km: ['🛣️', 'km prévus aujourd’hui', 'c', function () { return S.courses.filter(function (c) { return c.date === TODAY; }).reduce(function (s, c) { return s + (c.km || 0); }, 0) + ' km'; }, function () { return S.courses.filter(function (c) { return c.date === TODAY; }); }]
};
function kpiRow() {
  return '<div class="grid g4 kpis">' + S.kpis.filter(function (k) { return KPI[k]; }).map(function (k) { var K = KPI[k]; return '<div class="card kpi ' + K[2] + ' click" data-a="kpi" data-k="' + k + '"><button class="kx" data-a="kpidel" data-k="' + k + '" title="Retirer">✕</button><div class="ki">' + K[0] + '</div><div class="v">' + K[3]() + '</div><div class="l">' + K[1] + ' ›</div></div>'; }).join('') +
    '<button class="card kpiadd" data-a="kpiaddm">＋<br><small>Ajouter un indicateur</small></button></div>';
}
function coursesTable(L) {
  return '<div class="tscroll" style="max-height:60vh"><table><tr><th>Course</th><th>🏢 Client</th><th>📍 Trajet</th><th>👤 Livreur</th><th>🕒 Arrivée</th><th>Statut</th><th>💶 Prix</th><th>📈 Marge</th></tr>' + L.map(function (c) { var m = marginOf(c); return '<tr><td><b>' + c.id + '</b>' + (c.adr ? ' ☢️' : '') + (c.need === 'FR' ? ' ❄️' : '') + '</td><td>' + cliNom(c.cli) + '</td><td>' + esc(c.from) + '<br>→ ' + esc(c.to) + '</td><td>' + drvNom(c) + '<br><small>' + vehTxt(c) + '</small></td><td>' + (c.delivered ? '✅ ' + c.delivered : (c.eta || (c.start ? hh(c.start) : '—'))) + '</td><td>' + pill(ST, c.st) + '</td><td>' + eur(c.price) + '</td><td style="font-weight:700;color:' + (m < 0 ? 'var(--bord)' : 'var(--vert)') + '">' + eur(m) + '</td></tr>'; }).join('') + '</table></div>';
}
function exHome() {
  var t = exToday(), cut = t.indexOf('<div class="grid g2" style="margin-top:14px;grid-template-columns:2fr 1fr">');
  var flt = ui.actf || (PREF.persona === 'zoe' ? 'Zoé' : 'Tous');
  var L = actionList().filter(function (x) { return flt === 'Tous' || x.who === flt; });
  var grp = [[1, 'À traiter en priorité', 'r'], [2, 'À traiter aujourd’hui', 'o']];
  var h = kpiRow() + '<div class="row" style="margin:20px 0 8px"><h2 style="margin:0">Actions en attente</h2><span class="sp"></span><label class="muted">Afficher <select data-f="actf">' + ['Tous', 'Pascal', 'Zoé'].map(function (o) { return '<option' + (o === flt ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></label></div>';
  grp.forEach(function (g) {
    var G = L.filter(function (x) { return x.p === g[0]; }); if (!G.length) return;
    h += '<div class="acts ' + g[2] + '"><div class="ah">' + g[1] + ' <span>' + G.length + '</span></div>' + G.map(function (x) {
      return '<div class="ai"><span class="whoc ' + (x.who === 'Zoé' ? 'z' : 'p') + '">' + x.who + '</span><div class="at"><b>' + esc(x.t) + '</b><small>' + esc(x.s) + (x.ts ? ' · <span class="chrono-in" data-ts="' + x.ts + '">⏱️ ' + chronoTxt(Date.now() - x.ts) + '</span>' : '') + '</small></div><div class="ab">' + x.b + '</div></div>'; }).join('') + '</div>';
  });
  if (!L.length) h += '<div class="card">✅ Rien en attente pour ' + flt + '.</div>';
  var brief = '<div style="margin-top:18px">' + zoeBrief() + '</div>';
  return h + (PREF.persona === 'zoe' ? brief + t.slice(cut) : t.slice(cut) + brief);
}
function exToday() {
  var today = S.courses.filter(function (c) { return c.date === TODAY; });
  var done = today.filter(function (c) { return c.st === 'livree'; }).length;
  var run = today.filter(function (c) { return ['au_chargement', 'chargee', 'en_route', 'sur_place'].indexOf(c.st) >= 0; }).length;
  var ca = today.reduce(function (s, c) { return s + (c.price || 0) + waitFee(c); }, 0);
  var marge = today.reduce(function (s, c) { return s + (marginOf(c) || 0); }, 0);
  var h = '<div class="grid g4">' +
    '<div class="card kpi b"><div class="v">' + today.length + '</div><div class="l">courses aujourd’hui</div></div>' +
    '<div class="card kpi o"><div class="v">' + run + ' / ' + done + '</div><div class="l">en cours / livrées</div></div>' +
    '<div class="card kpi c"><div class="v">' + eur(ca) + '</div><div class="l">chiffre d’affaires du jour (HT)</div></div>' +
    '<div class="card kpi g"><div class="v">' + eur(marge) + '</div><div class="l">marge prévue du jour</div></div></div>';
  h += '<div class="grid g2" style="margin-top:14px;grid-template-columns:2fr 1fr"><div class="card"><h3>Courses du jour, en direct</h3><div class="tscroll"><table><tr><th>Course</th><th>Client</th><th class="hide-e">Trajet</th><th>Livreur</th><th>Arrivée</th><th>Statut</th><th>Marge</th></tr>' +
    today.map(function (c) {
      var m = marginOf(c);
      return '<tr><td><b>' + c.id + '</b>' + photoChip(c) + (c.tour ? '<br><small>tournée ' + c.tour + ' · arrêt ' + c.ord + '</small>' : '') + (c.adr ? ' <span class="pill st-bord">ADR</span>' : '') + (c.need === 'FR' ? ' <span class="pill st-ciel">❄</span>' : '') + '</td><td>' + cliNom(c.cli) + '</td><td class="hide-e">' + esc(c.from) + '<br>→ ' + esc(c.to) + '</td><td>' + drvNom(c) + '<br><small>' + vehTxt(c) + '</small></td><td>' + (c.delivered ? '✅ ' + c.delivered : c.eta) + '</td><td>' + pill(ST, c.st) + (c.wait ? '<br><small>⏱️ ' + c.wait + ' min</small>' : '') + '</td><td style="color:' + (m < 0 ? 'var(--bord)' : 'inherit') + ';font-weight:' + (m < 0 ? 700 : 400) + '">' + eur(m) + '</td></tr>';
    }).join('') + '</table></div>' +
    '<div class="lock" style="margin-top:10px">🔒 Tournée T4 : Seine Fret et Trans Normandie partagent le camion EF-456-GH. Visible ici seulement : chaque client voit sa course comme s’il était seul.</div>' +
    '<div class="alert o">⚠️ AM-7702 (Atlantique Messagerie) est payée 1,10 €/km : sous le prix plancher. Voir le tableau de bord.</div></div>' +
    '<div class="card"><h3>Fil de l’activité</h3><ul class="feed">' + S.feed.map(function (f) { return '<li><span class="t">' + f.t + '</span><span><b>' + esc(f.who) + '</b> · ' + esc(f.txt) + (f.ph ? ' <button class="btn s" data-a="phlist" data-id="' + f.ph + '">📷 Voir</button>' : '') + '</span></li>'; }).join('') + '</ul></div></div>';
  return h;
}

/* Demandes : WhatsApp express, ordre PDF lu par l'IA, formulaire, courses régulières */
function minsSince(at) { var a = at.split(':'), b = S.clock.split(':'); return Math.max(1, (+b[0] * 60 + +b[1]) - (+a[0] * 60 + +a[1])); }
// Source d'une demande : WhatsApp, e-mail ou espace client (son compte, le QR code ou le lien)
var SRC = { wa: ['💬', 'WhatsApp'], mail: ['📧', 'E-mail'], app: ['📱', 'Espace client'] };
function srcOf(r) { return r.canal === 'WhatsApp' ? 'wa' : r.canal.indexOf('Mail') === 0 ? 'mail' : 'app'; }
function srcTxt(r) { var k = srcOf(r); return k === 'app' ? (r.src === 'qr' ? 'QR code ou lien' : 'Espace client') : SRC[k][1] + (r.pdf ? ' · PDF' : ''); }
// Bandeau de couleur « source » (téléphone)
function srcBand(r) { var k = srcOf(r); return '<div class="srcb s-' + k + '"><span class="sbi">' + SRC[k][0] + '</span><b>' + (r.src === 'qr' ? 'Espace client · QR code' : srcTxt(r)) + '</b><span class="sp"></span><small>reçue à ' + r.at + '</small></div>'; }
function reqState(r) { return isPending(r) ? 'todo' : r.st === 'proposee' ? 'wait' : 'done'; }
var RST = { nouvelle: ['Nouvelle', 'st-bord'], pdf: ['PDF à lire', 'st-bord'], lu: ['Lue par l’IA', 'st-or'], proposee: ['Offre envoyée', 'st-or'], acceptee: ['Course créée', 'st-vert'], refusee: ['Refusée', 'st-gris'] };
function inboxList() {
  var f = ui.inb || (ui.inb = { src: '', st: 'todo' }), rank = { todo: 0, wait: 1, done: 2 };
  return S.requests.filter(function (r) { return (!f.src || srcOf(r) === f.src) && (!f.st || reqState(r) === f.st); }).sort(function (a, b) { return rank[reqState(a)] - rank[reqState(b)] || (a.ts || 0) - (b.ts || 0); });
}
function inboxFilters() {
  var f = ui.inb || (ui.inb = { src: '', st: 'todo' });
  var n = function (src, st) { return S.requests.filter(function (r) { return (!src || srcOf(r) === src) && (!st || reqState(r) === st); }).length; };
  var b = function (k, v, on, l, c) { return '<button class="' + (on ? 'on' : '') + '" data-a="inb" data-k="' + k + '" data-v="' + v + '">' + l + ' <b>' + c + '</b></button>'; };
  return '<div class="inbf"><div class="seg">' + [['todo', '📥 À traiter'], ['wait', '⏳ Offre envoyée'], ['done', '✅ Traitées'], ['', 'Toutes']].map(function (x) { return b('st', x[0], f.st === x[0], x[1], n(f.src, x[0])); }).join('') + '</div>' +
    '<div class="seg">' + b('src', '', !f.src, 'Toutes sources', n('', f.st)) + Object.keys(SRC).map(function (k) { return b('src', k, f.src === k, SRC[k][0] + ' ' + SRC[k][1], n(k, f.st)); }).join('') + '</div></div>';
}
function inboxCard() {
  var P = S.requests.filter(isPending), worst = P.reduce(function (a, r) { return Math.max(a, waitMin(r)); }, 0), lvl = worst < 5 ? 'g' : worst < 15 ? 'o' : 'r', L = inboxList();
  return '<div class="inb"><div class="card pend ' + lvl + '"><div class="row"><b style="font-size:16px">📨 Demandes reçues</b><span class="pill ' + (P.length ? 'st-bord' : 'st-vert') + '">' + (P.length ? P.length + ' à traiter' : 'aucune en attente') + '</span><div class="gauge" title="Jauge d’alerte : vert moins de 5 min, orange moins de 15 min, rouge au-delà"><div style="width:' + Math.min(100, worst / 20 * 100) + '%"></div></div><small class="muted">objectif : réponse en moins de 5 min</small></div>' + inboxFilters() +
    (L.length ? '<div class="tscroll"><table><tr><th>Source</th><th>Client</th><th>Demande</th><th>Statut</th><th></th></tr>' + L.map(function (r) {
      var k = srcOf(r), st = RST[r.st], pend = isPending(r);
      return '<tr class="' + (ui.chiffrage === r.id ? 'on' : '') + '"><td><span class="srcp s-' + k + '">' + SRC[k][0] + ' ' + srcTxt(r) + '</span><br><small>reçue à ' + r.at + '</small></td><td><b>' + esc(cliNom(r.cli)) + '</b></td><td>' + (r.st === 'pdf' ? '📎 ' + esc(r.pdf) : esc(r.from) + ' → ' + esc(r.to) + '<br><small>' + esc(r.goods) + ' · ' + esc(r.when) + '</small>') + '</td>' +
        '<td>' + (pend ? '<span class="pill chrono ' + chronoCls(r) + '" data-ts="' + r.ts + '">⏱️ en attente depuis ' + chronoTxt(Date.now() - r.ts) + '</span>' : '<span class="pill ' + st[1] + '">' + st[0] + '</span>' + (r.price ? ' <b>' + eur(r.price) + '</b>' : '') + (r.answeredMin != null ? '<br><small>répondu en ' + Math.max(1, r.answeredMin) + ' min</small>' : '')) + '</td>' +
        '<td class="iba">' + (pend ? '<button class="btn s p" data-a="answer" data-id="' + r.id + '">' + (r.st === 'pdf' ? '🤖 Lire' : 'Répondre') + '</button>' + (PREF.persona === 'zoe' ? '<button class="btn s" data-a="nudge" data-id="' + r.id + '">📣 Relancer Pascal</button>' : '') : r.st === 'acceptee' && r.course && byId(r.course) && byId(r.course).plan ? '<button class="btn s" data-a="inbplan" data-id="' + r.course + '">🗓️ Voir au planning</button>' : '<button class="btn s" data-a="answer" data-id="' + r.id + '">Ouvrir</button>') + '</td></tr>';
    }).join('') + '</table></div>' : '<p class="muted" style="margin:10px 0 0">Aucune demande avec ces filtres.</p>') + '</div></div>';
}
// Message d'origine de la demande ouverte
function reqCard(r) {
  var k = srcOf(r);
  return '<div class="card" style="margin-bottom:10px;border:2px solid var(--bord)"><div class="row"><b>' + SRC[k][0] + ' ' + esc(cliNom(r.cli)) + '</b><span class="pill st-gris">' + srcTxt(r) + ' · ' + r.at + '</span><span class="sp"></span><span class="pill ' + RST[r.st][1] + '">' + RST[r.st][0] + '</span></div>' +
    (r.text ? '<div class="msg ' + (k === 'wa' ? '' : 'mail') + '" style="margin:8px 0">' + esc(r.text) + (r.pdf ? '\n📎 ' + esc(r.pdf) : '') + '</div>' : '') +
    (k === 'wa' ? '<div class="msg" style="margin:0 0 8px 30px;background:#fff;font-size:12px">🤖 Accusé automatique parti à ' + r.at + ' : « Bonjour et merci pour votre message… formulaire en ligne, 2 minutes »</div><div style="margin:-2px 0 8px"><button class="btn s" data-a="wahist" data-cli="' + r.cli + '">💬 Dernier échange avec ' + esc(CLIENTS[r.cli] ? CLIENTS[r.cli].contact : '') + '</button></div>' : k === 'app' ? '<small class="muted">🤖 Accusé de réception envoyé automatiquement au client (écran + mail)</small><br>' : '') +
    (r.st !== 'pdf' ? '<div style="font-size:14px">📦 ' + esc(r.goods) + ' · 🕒 ' + esc(r.when) + '<br>⬆ ' + esc(r.from) + '<br>⬇ ' + esc(r.to) + '</div>' : '') + '</div>';
}
function exRequests() {
  var open = reqById(ui.chiffrage);
  var h = inboxCard() + '<div class="grid g2" id="chif" style="grid-template-columns:1fr 1.35fr"><div>' + (open ? reqCard(open) : '') + waPasteCard() + autoCard();
  h += '<div class="card"><h3>🔁 Courses régulières</h3><p class="muted" style="margin-top:0">Une course déjà faite se refait en un geste pour demain : mêmes adresses, même prix.</p><table>' +
    S.models.map(function (m) { return '<tr><td><b>' + esc(m.label) + '</b><br><small>' + cliNom(m.cli) + ' · ' + m.freq + ' · ' + eur(m.price) + ' HT</small></td><td style="text-align:right"><button class="btn s" data-a="redo" data-id="' + m.id + '">Refaire pour demain</button></td></tr>'; }).join('') + '</table></div>';
  h += '</div><div>';
  var r = S.requests.filter(function (x) { return x.id === ui.chiffrage; })[0];
  if (r && r.st === 'pdf') h += aiPanel(r);
  else if (r) h += quotePanel(r);
  else h += '<div class="card qempty"><div style="font-size:42px">📋</div><h3>Aucun chiffrage ouvert</h3><p class="muted">Collez un message WhatsApp à gauche puis « Lire et chiffrer » : le chiffrage apparaît ici avec le prix plancher, la marge et le message de réponse.<br>Pas de message sous la main ? Appuyez directement sur « Lire et chiffrer » : un exemple fictif est utilisé.</p><p class="muted">Ou cliquez sur « Répondre » dans la liste des demandes reçues, en haut.</p></div>';
  h += '</div></div>';
  return h;
}
function aiPanel(r) {
  var F = [['Client', cliNom(r.cli), 99], ['Référence de l’ordre', 'AM-7715', 98], ['Chargement', r.from + ' · jeudi 17/12, 7h00', 97], ['Livraison', r.to + ' · avant 12h00', 95], ['Marchandise', r.goods, 93], ['Véhicule demandé', 'Porteur 20 m³ avec hayon', 88], ['Prix indiqué par le client', eur(r.clientPrice) + ' HT', 99], ['Matières dangereuses', 'Non mentionné', 72]];
  return '<div class="card"><h3>🤖 Ordre lu par l’IA · ' + esc(r.pdf) + '</h3><p class="muted" style="margin-top:0">Pascal relit et corrige d’un tap si besoin. Les champs incertains sont en orange.</p><table>' +
    F.map(function (f) { return '<tr><td>' + f[0] + '</td><td><b>' + esc(f[1]) + '</b></td><td style="text-align:right"><span class="pill ' + (f[2] >= 90 ? 'st-vert' : 'st-or') + '">' + f[2] + ' %</span></td></tr>'; }).join('') + '</table>' +
    '<div class="row" style="margin-top:12px"><button class="btn p" data-a="aicheck" data-id="' + r.id + '">Valider la lecture et vérifier la marge</button></div></div>';
}
// Premier créneau où le camion ET le livreur sont libres (l'un des deux peut être vide)
function freeStart(veh, drv, dur, skip, pref) {
  var P = planCourses().filter(function (c) { return c !== skip; });
  return (pref != null ? [pref] : []).concat([7, 6, 5, 8, 9, 10, 11, 12, 13, 14, 15]).filter(function (st) { return st + dur <= 21 && !P.some(function (c) { return ((veh && c.veh === veh) || (drv && c.drv === drv)) && c.start < st + dur && c.start + c.dur > st; }); })[0];
}
// Heure demandée par le client dans son message (« 14h », « après-midi »), sinon null
function wantH(r) { var m = String(r.when || '').match(/(\d{1,2})h(\d{2})?/); return m ? Number(m[1]) + Number(m[2] || 0) / 60 : /après-midi/.test(r.when || '') ? 14 : null; }
function drvFree(r, d) { var w = wantH(r), st = freeStart(r.vehId, d, planBest({ km: r.km, need: r.veh }).dur, null, w); return st == null ? ' · déjà pris' : w == null || st === w ? ' · libre' : ' · libre à ' + hh(st); }
function vehFreeStart(k, dur, skip) { var P = planCourses().filter(function (c) { return c !== skip; }); return [7, 6, 5, 8, 9, 10, 11, 12, 13, 14, 15].filter(function (st) { return st + dur <= 21 && !P.some(function (c) { return c.veh === k && c.start < st + dur && c.start + c.dur > st; }); })[0]; }
function ordFiche(c) {
  var r = S.requests.filter(function (x) { return x.course === c.id; })[0] || {}, ref = 'OT-' + (50000 + (c.id.length * 7919 + c.id.charCodeAt(c.id.length - 1) * 37) % 9999);
  var F = [['🔖 Réf. client', ref], ['⬆ Chargement', c.from + ' · ' + (r.when || 'demain') + ', ' + hh(c.start)], ['⬇ Livraison', c.to], ['📦 Marchandise', c.goods || r.goods || '—'], ['🚚 Camion', (c.veh && VEH[c.veh] ? VEH[c.veh].immat + ' = offre ✅' : 'à choisir')], ['💶 Prix', eur(c.price) + ' HT = devis ✅']];
  return '<h3>📧 Ordre d’affrètement reçu · ' + esc(cliNom(c.cli)) + '</h3><p class="muted" style="margin-top:0">Simulation : le client envoie son ordre par mail (PDF). L’IA le lit et remplit la fiche de la course toute seule, puis la compare au devis.</p><div class="ffiche"><div class="fh">🤖 Fiche remplie par l’IA</div>' + F.map(function (f) { return '<div class="ffl"><span>' + f[0] + '</span><b>' + esc(f[1]) + '</b></div>'; }).join('') + '</div><p>Statut : <span class="fst prov">🟡 Provisoire</span> → <span class="fst val">🔵 À valider</span> → <span class="fst ok">🟢 Prête</span></p><div class="row"><span class="sp"></span><button class="btn" data-a="closemodal">Annuler</button><button class="btn p" data-a="ordok" data-ok="1" data-id="' + c.id + '">✅ Fiche vérifiée, course confirmée</button></div>';
}
function estBox(r) {
  if (!r.kmEst) return '';
  return '<div class="estbox"><b>✏️ Lieux ou km non reconnus : corrigez si besoin</b><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><label>⬆ <input class="inp" data-f="req.from" data-id="' + r.id + '" value="' + esc(r.from) + '" style="width:130px"></label><label>⬇ <input class="inp" data-f="req.to" data-id="' + r.id + '" value="' + esc(r.to) + '" style="width:130px"></label><label>🛣️ <input class="inp" type="number" step="10" data-f="req.km" data-id="' + r.id + '" value="' + r.km + '" style="width:80px"> km (aller-retour dépôt)</label></div><small class="muted">Chiffres approximatifs pour la démo : l’outil final calcule les km exacts.</small></div>';
}
function vehPick(r) {
  var L = act(VEH).filter(function (k) { return VEH[k].type === r.veh; }); if (!L.length) L = act(VEH);
  var PC = planCourses(), busy = function (k) { return PC.filter(function (c) { return c.veh === k; }).reduce(function (t, c) { return t + c.dur; }, 0); };
  L.sort(function (x, y) { return busy(x) - busy(y) || (VEH[x].adr ? 1 : 0) - (VEH[y].adr ? 1 : 0); });
  var PB = planBest({ km: r.km, need: r.veh, adr: r.adr }), gb = PB.best;
  var okV = L.filter(function (k) { return vehFreeStart(k, PB.dur) != null; }); L = okV.concat(L.filter(function (k) { return okV.indexOf(k) < 0; }));
  if (gb && L.indexOf(gb.v) >= 0) { L.splice(L.indexOf(gb.v), 1); L.unshift(gb.v); }
  if (r.vehId === undefined || (r.vehId && L.indexOf(r.vehId) < 0)) r.vehId = L[0] || '';
  return L;
}
function vehAnnounce(r) { return r.vehId && VEH[r.vehId] ? ' immatriculé ' + VEH[r.vehId].immat + (r.drvId && DRIVERS[r.drvId] ? ', chauffeur ' + DRIVERS[r.drvId].nom : '') : ''; }
function assignBox(r, mob) {
  var L = vehPick(r), lock = r.st === 'acceptee' || r.st === 'refusee';
  return '<div class="assign' + (r.vehId ? '' : ' miss') + '"><b>🪪 Camion annoncé au client</b> <small class="muted">le client exige l’immatriculation avant d’envoyer son ordre</small><div class="row" style="margin-top:6px;gap:8px;flex-wrap:wrap">' +
    '<label>🚚 Immatriculation <span style="color:var(--bord)">*</span> <select data-f="req.vehId" data-id="' + r.id + '"' + (lock ? ' disabled' : '') + '><option value="">— choisir —</option>' + L.map(function (k, i) { return '<option value="' + k + '"' + (r.vehId === k ? ' selected' : '') + '>' + VEH[k].immat + ' · ' + esc(VEH[k].nom) + (i === 0 ? ' ★' : '') + '</option>'; }).join('') + '</select></label>' +
    '<label>👤 Chauffeur <small class="muted">(facultatif)</small> <select data-f="req.drvId" data-id="' + r.id + '"' + (lock ? ' disabled' : '') + '><option value="">à préciser plus tard</option>' + act(DRIVERS).filter(function (d) { return d !== 'pascal' || r.adr; }).map(function (d) { return '<option value="' + d + '"' + (r.drvId === d ? ' selected' : '') + '>' + esc(DRIVERS[d].nom) + (lock ? '' : drvFree(r, d)) + '</option>'; }).join('') + '</select></label></div>' +
    (r.st === 'acceptee' ? '<small style="color:var(--vert)">✅ Course créée dans le planning</small>' : r.vehId ? (vehFreeStart(r.vehId, planBest({ km: r.km, need: r.veh }).dur) == null ? '<small style="color:#8a6200">⚠️ Ce camion n’est pas libre assez longtemps demain (course longue) : sous-traitance probable, l’immatriculation pourra changer.</small>' : '<small style="color:var(--vert)">✅ Libre demain pour cette course</small>') : '<small style="color:var(--bord)">Choisissez le camion pour pouvoir envoyer l’offre.</small>') + '</div>';
}
function quotePanel(r) {
  var p = S.params;
  var C0 = !r.kmManual && r.canal === 'WhatsApp' ? circuit(r) : null; if (C0 && C0.km !== r.km) { r.km = C0.km; r.price = null; r.suggest = null; }
  var k = costOf(r.km, r.veh, { adr: r.adr }), g = gridPrice(r.cli, r.km, { adr: r.adr, urg: r.urg });
  if (r.price == null) r.price = r.clientPrice != null ? r.clientPrice : learnedPrice(r);
  if (r.suggest == null) r.suggest = r.price;
  var m = r.price - k.total, pct = m / r.price * 100;
  var verdict = m < 0 ? ['⛔ Sous le prix plancher', 'st-bord'] : pct < p.marge ? ['⚠️ Marge faible', 'st-or'] : ['✅ Rentable', 'st-vert'];
  var vlab = { T1: 'Fourgon 12 m³', T2: 'Porteur 20 m³ avec hayon', FR: 'Frigorifique 20 m³' };
  var cl = CLIENTS[r.cli];
  var act;
  vehPick(r);
  if ((r.st === 'nouvelle' || r.st === 'lu') && isApp(r)) act = '<button class="btn p" data-a="propose" data-id="' + r.id + '"' + (r.vehId ? '' : ' disabled') + '>✅ Valider et envoyer dans l’appli (1 tap)</button>' + (m < 0 ? '<button class="btn" data-a="refuse" data-id="' + r.id + '">Refuser poliment</button>' : '');
  else if (r.st === 'nouvelle' || r.st === 'lu') act = '<button class="btn p" data-a="' + (srcOf(r) === 'mail' ? 'propose' : 'waoffer') + '" data-id="' + r.id + '"' + (r.vehId ? '' : ' disabled') + '>' + (srcOf(r) === 'mail' ? '📧 Valider et répondre par e-mail' : '💬 Envoyer l’offre dans la conversation WhatsApp') + '</button>' + (m < 0 ? '<button class="btn" data-a="refuse" data-id="' + r.id + '">Refuser poliment</button>' : '');
  else if (r.st === 'proposee') act = '<button class="btn p" data-a="accept" data-id="' + r.id + '">✅ Le client a dit OK : planifier tout de suite</button><small class="muted">ou il clique « J’accepte » dans son espace</small>';
  else if (r.st === 'acceptee') act = '<span class="pill st-vert">Devis accepté · course ' + esc(r.course) + ' créée dans le planning</span>';
  else act = '<span class="pill st-gris">Refusée</span>';
  return '<div class="card"><div class="row"><h3 style="margin:0">' + (r.express ? '⚡ Chiffrage express · ' : 'Chiffrage · ') + cliNom(r.cli) + '</h3><span class="sp"></span><span class="pill ' + verdict[1] + '" style="font-size:14px">' + verdict[0] + '</span></div>' +
    '<div class="grid g3" style="margin:12px 0;gap:10px">' +
    '<label>Véhicule<br><select data-f="req.veh" data-id="' + r.id + '">' + ['T1', 'T2', 'FR'].map(function (v) { return '<option value="' + v + '"' + (r.veh === v ? ' selected' : '') + '>' + vlab[v] + '</option>'; }).join('') + '</select></label>' +
    '<label>Km facturés (aller + retour dépôt)<br><input class="inp" type="number" step="5" min="10" data-f="req.km" data-id="' + r.id + '" value="' + r.km + '" style="width:100px"> km <small class="muted">' + esc(r.from) + ' → ' + esc(r.to) + '</small></label>' +
    '<label>Options<br><label><input type="checkbox" data-f="req.adr" data-id="' + r.id + '"' + (r.adr ? ' checked' : '') + '> ADR</label> <label><input type="checkbox" data-f="req.urg" data-id="' + r.id + '"' + (r.urg ? ' checked' : '') + '> Urgence</label> <label title="Chargement la veille, la marchandise dort au dépôt, livraison tôt le lendemain"><input type="checkbox" data-f="req.veille" data-id="' + r.id + '"' + (r.veille ? ' checked' : '') + '> 📦 Enlèvement la veille</label></label></div>' + circuitHtml(r) +
    '<div class="grid g2" style="gap:12px"><div><b>Coût de revient</b><table><tr><td>⛽ Gazole, AdBlue, pneus, entretien</td><td style="text-align:right">' + eur(k.route) + '</td></tr><tr><td>👤 Chauffeur (' + hh(k.hours) + ')</td><td style="text-align:right">' + eur(k.drv) + '</td></tr><tr><td>🚚 Véhicule (leasing, assurance, géoloc, taxes)</td><td style="text-align:right">' + eur(k.fixe) + '</td></tr>' + (r.adr ? '<tr><td>☢️ Surcoût ADR</td><td style="text-align:right">' + eur(k.adr) + '</td></tr>' : '') + '<tr><td>🏢 Structure (part par course)</td><td style="text-align:right">' + eur(k.struct) + '</td></tr><tr><th>Total</th><th style="text-align:right">' + eur(k.total) + '</th></tr></table></div>' +
    '<div><b>Grille du client</b><table><tr><td>' + num(cl.ekm, 2) + ' €/km × ' + r.km + ' km (min. ' + cl.mini + ' €)</td><td style="text-align:right">' + eur(g.base) + '</td></tr><tr><td>⛽ Surcharge gazole ' + (cl.gaz ? '(+' + num(gazPct(), 1) + ' %)' : '(non activée)') + '</td><td style="text-align:right">' + eur(g.gaz) + '</td></tr>' + (r.adr ? '<tr><td>☢️ Supplément ADR</td><td style="text-align:right">' + eur(g.adr) + '</td></tr>' : '') + (r.urg ? '<tr><td>⚡ Urgence</td><td style="text-align:right">' + eur(g.urg) + '</td></tr>' : '') + '<tr><th>Prix grille</th><th style="text-align:right">' + eur(g.total) + '</th></tr></table></div></div>' +
    '<div class="grid g3" style="margin-top:12px;gap:10px"><div class="card kpi b" style="box-shadow:none"><div class="l">🔻 Prix plancher (marge nulle)</div><div class="v" style="font-size:20px">' + eur(k.total) + '</div></div><div class="card kpi c" style="box-shadow:none"><div class="l">📋 Prix grille du client</div><div class="v" style="font-size:20px">' + eur(g.total) + '</div></div><div class="card kpi o" style="box-shadow:none"><div class="l">🎯 Conseillé (marge ' + p.marge + ' %)</div><div class="v" style="font-size:20px">' + eur(k.conseil) + '</div></div></div>' +
    (r.clientPrice != null ? '<div class="alert ' + (r.clientPrice < k.total ? 'r' : 'g') + '">Prix imposé par l’ordre du client : <b>' + eur(r.clientPrice) + '</b>. ' + (r.clientPrice < k.total ? 'C’est ' + eur(k.total - r.clientPrice) + ' sous le prix plancher : négocier ou refuser.' : 'Au-dessus du prix plancher.') + '</div>' : '') +
    learnBlock(r) + (function () { var w = zoeCan(r, k); return '<div class="alert ' + (w.length ? 'o' : 'g') + '">' + (w.length ? '⏸️ Pascal doit valider : ' + w.join(', ') : '✅ Dans les règles : Zoé peut envoyer ce devis seule si Pascal est injoignable') + '</div>'; })() +
    '<div class="row" style="margin-top:14px">' + priceStep(r) + '<button class="btn s" data-a="price" data-id="' + r.id + '" data-d="grille">Grille</button><button class="btn s" data-a="price" data-id="' + r.id + '" data-d="conseil">Conseillé</button></div>' +
    '<p style="margin:6px 0 12px;font-weight:700;color:' + (m < 0 ? 'var(--bord)' : 'var(--vert)') + '">Marge ' + eur(m) + ' (' + Math.round(pct) + ' %) · ' + num(r.price / r.km, 2) + ' €/km</p>' +
    (isApp(r) && (r.st === 'nouvelle' || r.st === 'lu') ? prepBox(r) : '') + '<div class="msg"' + (isApp(r) && (r.st === 'nouvelle' || r.st === 'lu') ? ' style="display:none"' : '') + '>Bonjour ' + cl.contact + ', voici notre proposition pour ' + esc(r.when.toLowerCase()) + ' :\n🚚 ' + vlab[r.veh] + vehAnnounce(r) + '\n📦 ' + esc(r.goods) + ' · ' + esc(r.from) + ' → ' + esc(r.to) + '\n💶 ' + eur(r.price) + ' HT, 30 min d’attente incluses\n✅ Pour accepter en un clic : votre lien Best Express\nPascal · Best Express</div>' +
    estBox(r) + assignBox(r) + flowSteps(r) + '<div class="row" style="margin-top:8px">' + act + '</div></div>';
}

/* Planning du soir */
var H0 = 5, H1 = 20;
// Ouvre le planning sur une course : filtres vidés, course mise en avant et amenée à l'écran
function showInPlan(id, seul) {
  ui.sel = id; ui.newC = seul ? null : id; ui.pf = null; ui.pview = 'liste';
  var t = document.getElementById('toast'); if (t) t.innerHTML = '';
  go('#/exploitation/planning');
  setTimeout(function () { var e = document.querySelector(isTel() ? '.pmc[data-pid="' + id + '"]' : seul ? '.gantt' : '.newc'); if (e) e.scrollIntoView({ block: isTel() ? 'center' : 'start', behavior: 'smooth' }); }, 250);
}
function newBanner(P) {
  var c = P.filter(function (x) { return x.id === ui.newC; })[0]; if (!c) return '';
  var r = S.requests.filter(function (x) { return x.course === c.id; })[0] || {}, autre = r.when && !/^demain|^mercredi/i.test(r.when), w = wantH(r);
  return '<div class="newc"><span class="nci">✅</span><div class="sp"><b>Nouvelle course ' + c.id + ' ajoutée ' + (c.sub ? 'en sous-traitance' : c.drv ? 'sur la ligne de ' + DRIVERS[c.drv].nom : ': livreur à choisir') + '</b><br>' + hh(c.start) + ' → ' + hh(c.start + c.dur) + ' · ' + esc(c.from) + ' → ' + esc(c.to) + (c.veh ? ' · 🚚 ' + VEH[c.veh].immat : '') + (autre ? '<br><small>Date demandée : ' + esc(r.when) + '. La maquette affiche une seule journée, le mercredi 16.</small>' : '') + (w != null && c.start !== w ? '<br><small>Demandée vers ' + hh(w) + ' : placée au premier créneau libre.</small>' : '') + '</div>' +
    (c.prov ? '<button class="btn s" data-a="ordok" data-id="' + c.id + '">📧 Simuler l’arrivée de l’ordre</button>' : '') + '<button class="btn s" data-a="newcx" title="Fermer">✕</button></div>';
}
// Filtres du planning : livreur, véhicule, statut, recherche de course
function pf() { return ui.pf || (ui.pf = { drv: '', veh: '', st: '', q: '' }); }
function pfOn() { var f = pf(); return !!(f.drv || f.veh || f.st || f.q); }
function pfMatch(c) {
  var f = pf(), t = [c.id, cliNom(c.cli), c.from, c.to, c.goods].join(' ').toLowerCase();
  return (!f.drv || (f.drv === 'sub' ? !!c.sub : f.drv === '-' ? !c.drv && !c.sub : c.drv === f.drv)) && (!f.veh || c.veh === f.veh) && (!f.st || planStatus(c)[1] === f.st) && (!f.q || t.indexOf(f.q.toLowerCase()) >= 0);
}
function pfSendable(L, issues) { return L.filter(function (c) { return planStatus(c)[1] === 'ok' && !issues.some(function (i) { return i.lvl === 'r' && i.id === c.id; }); }); }
function pfBar(P, V, issues) {
  var f = pf(), opt = function (v, l, cur) { return '<option value="' + v + '"' + (cur === v ? ' selected' : '') + '>' + l + '</option>'; };
  var h = '<div class="pfbar"><b>🔎 Filtrer</b><select class="inp" data-f="pf.drv" aria-label="Livreur">' + opt('', '👤 Tous les livreurs', f.drv) + act(DRIVERS).map(function (d) { return opt(d, DRIVERS[d].nom, f.drv); }).join('') + opt('-', '❓ À choisir', f.drv) + opt('sub', '🤝 Sous-traitance', f.drv) + '</select>' +
    '<select class="inp" data-f="pf.veh" aria-label="Véhicule">' + opt('', '🚚 Tous les véhicules', f.veh) + act(VEH).map(function (v) { return opt(v, VEH[v].immat + ' · ' + esc(VEH[v].nom), f.veh); }).join('') + '</select>' +
    '<select class="inp" data-f="pf.st" aria-label="Statut">' + opt('', '🚦 Tous les statuts', f.st) + opt('prov', '🟡 Provisoire', f.st) + opt('val', '🔵 À compléter', f.st) + opt('ok', '🟢 Prête', f.st) + opt('env', '✅ Mission envoyée', f.st) + '</select>' +
    '<input class="inp" type="search" data-f="pf.q" aria-label="Course" placeholder="📦 Course : n°, client, ville" value="' + esc(f.q) + '">' + (pfOn() ? '<button class="btn s" data-a="pfreset">✕ Tout afficher</button>' : '') + '</div>';
  if (!pfOn()) return h;
  var ca = V.reduce(function (s, c) { return s + (c.price || 0); }, 0), mg = V.reduce(function (s, c) { return s + (c.price || 0) - courseCost(c); }, 0), n = pfSendable(V, issues).length, w = V.length - n - V.filter(function (c) { return planStatus(c)[1] === 'env'; }).length;
  return h + '<div class="pfsum"><span><b>' + V.length + ' course' + (V.length > 1 ? 's' : '') + ' sur ' + P.length + '</b>' + (V.length ? ' · ' + hh(Math.min.apply(null, V.map(function (c) { return c.start; }))) + ' → ' + hh(Math.max.apply(null, V.map(function (c) { return c.start + c.dur; }))) + ' · ' + eur(ca) + ' HT · marge ' + eur(mg) : ' : ' + (f.drv && DRIVERS[f.drv] && !f.veh && !f.st && !f.q ? DRIVERS[f.drv].nom + ' est disponible toute la journée' : 'aucune ne correspond')) + (w ? ' · <span class="muted">' + w + ' pas encore prête' + (w > 1 ? 's' : '') + ' à envoyer</span>' : '') + '</span><span class="sp"></span>' +
    (n ? '<button class="btn s p" data-a="pfsend">📲 Envoyer ' + (n > 1 ? 'ces ' + n + ' missions' : 'cette mission') + (f.drv && DRIVERS[f.drv] ? ' à ' + DRIVERS[f.drv].nom : '') + '</button>' : '') + '</div>';
}
function planCourses() { return S.courses.filter(function (c) { return c.plan; }); }
function planIssues() {
  var P = planCourses(), out = [];
  P.forEach(function (c) {
    if (c.sub) return;
    if (!c.drv || !c.veh) { out.push({ id: c.id, lvl: 'r', txt: c.id + ' : livreur ou véhicule à choisir.' }); return; }
    if (c.adr && !DRIVERS[c.drv].adr) out.push({ id: c.id, lvl: 'r', txt: c.id + ' : matières dangereuses, ' + DRIVERS[c.drv].nom + ' n’est pas certifié ADR.' });
    if (c.need === 'FR' && !VEH[c.veh].frigo) out.push({ id: c.id, lvl: 'r', txt: c.id + ' : marchandise sous température, il faut le frigorifique.' });
    if (c.need === 'T2' && VEH[c.veh].type === 'T1') out.push({ id: c.id, lvl: 'o', txt: c.id + ' : volume ou hayon insuffisant avec un fourgon.' });
    var v = VEH[c.veh];
    if (v.ct && days(v.ct) < 0) out.push({ id: c.id, lvl: 'r', txt: v.immat + ' : contrôle technique dépassé.' });
    if (c.price != null && c.price < courseCost(c)) out.push({ id: c.id, lvl: 'o', txt: c.id + ' (' + cliNom(c.cli) + ') : prix sous le plancher, perte de ' + eur(courseCost(c) - c.price) + '.' });
  });
  Object.keys(VEH).forEach(function (k) {
    var v = VEH[k];
    if (v.chrono && days(v.chrono) < 0 && P.some(function (c) { return c.veh === k; })) out.push({ lvl: 'o', txt: v.immat + ' : chronotachygraphe à étalonner (échu le ' + frDate(v.chrono) + '). À régler dans Parc et échéances.' });
  });
  for (var i = 0; i < P.length; i++) for (var j = i + 1; j < P.length; j++) {
    var a = P[i], b = P[j];
    if (a.sub || b.sub || !(a.start < b.start + b.dur && b.start < a.start + a.dur)) continue;
    if (a.drv && a.drv === b.drv) out.push({ id: b.id, lvl: 'r', txt: DRIVERS[a.drv].nom + ' a deux courses en même temps : ' + a.id + ' et ' + b.id + '.' + (a.adr && b.adr ? ' Pascal est le seul certifié ADR : décaler une course ou la refuser.' : ''), fix: (a.adr && b.adr) ? b.id : null });
    else if (a.veh && a.veh === b.veh) out.push({ id: b.id, lvl: 'r', txt: 'Le véhicule ' + VEH[a.veh].immat + ' est pris deux fois : ' + a.id + ' et ' + b.id + '.' });
  }
  act(DRIVERS).forEach(function (d) {
    var mine = P.filter(function (c) { return c.drv === d; });
    if (!mine.length) return;
    var s = Math.min.apply(null, mine.map(function (c) { return c.start; })), e = Math.max.apply(null, mine.map(function (c) { return c.start + c.dur; }));
    if (e - s > 10) out.push({ lvl: 'o', txt: DRIVERS[d].nom + ' : amplitude de ' + hh(e - s) + ', au-delà de 10 h.' });
  });
  return out;
}
var COLORS = { sf: '#9D2015', tn: '#1E6FA3', cv: '#5a7d2a', am: '#b5651d', na: '#6b4fa0', ec: '#0f7c7c', rl: '#a3307a', pm: '#2f5f9e' };
function planStatus(c) { return c.prov ? ['🟡 Provisoire · attend l’ordre', 'prov'] : (!c.drv && !c.sub) || (!c.veh && !c.sub) ? ['🔵 À compléter', 'val'] : S.planValidated || c.sent ? ['✅ Mission envoyée', 'env'] : ['🟢 Prête', 'ok']; }
function planMobile(P, issues) {
  var G = act(DRIVERS).map(function (d) { return [d, DRIVERS[d].nom + (DRIVERS[d].adr ? ' ☢️' : ''), P.filter(function (c) { return c.drv === d && !c.sub; })]; });
  G.push(['', '❓ Chauffeur à choisir', P.filter(function (c) { return !c.drv && !c.sub; })], ['sub', '🤝 Sous-traitance', P.filter(function (c) { return c.sub; })]);
  return '<p class="note" style="margin:0 0 6px">✋ Maintenez ⠿ et glissez une course vers le haut ou le bas : changez son ordre ou son chauffeur, les heures se recalent seules.</p><div class="pmob">' + G.filter(function (g) { return g[2].length || (g[0] && g[0] !== 'sub' && (!pfOn() || pf().drv === g[0])); }).map(function (g) {
    return '<div class="pmg" data-pdrv="' + g[0] + '"><div class="pmh"><b>' + g[1] + '</b><small class="muted">' + (g[2].length ? g[2].length + ' course' + (g[2].length > 1 ? 's' : '') + ' · ' + hh(g[2][0].start) + ' → ' + hh(Math.max.apply(null, g[2].map(function (c) { return c.start + c.dur; }))) : 'disponible') + '</small></div>' +
      g[2].map(function (c) { var st = planStatus(c), bad = issues.filter(function (i) { return i.id === c.id && i.lvl === 'r'; })[0];
        return '<div class="pmc' + (bad ? ' bad' : '') + (ui.newC === c.id ? ' neuf' : '') + '" data-pid="' + c.id + '" style="border-left-color:' + (COLORS[c.cli] || '#90C3E3') + '"><div class="row"><span class="pgrip" title="Maintenir et glisser">⠿</span><b class="pmt">' + hh(c.start) + ' → ' + hh(c.start + c.dur) + '</b><span class="sp"></span><span class="fst ' + st[1] + '">' + st[0] + '</span></div>' +
          '<div>' + (ui.newC === c.id ? '<span class="pill st-vert">🆕 Nouvelle</span> ' : '') + '<b>' + c.id + '</b> · ' + esc(cliNom(c.cli)) + '</div><div class="muted">⬆ ' + esc(c.from) + '<br>⬇ ' + esc(c.to) + '</div>' +
          (c.sub ? '<div>🤝 ' + esc(c.sub.partner) + '</div>' : '<div class="row pmsel"><select data-f="plan.drv" data-id="' + c.id + '"><option value="">👤 à choisir</option>' + act(DRIVERS).map(function (d) { return '<option value="' + d + '"' + (c.drv === d ? ' selected' : '') + '>👤 ' + DRIVERS[d].nom + '</option>'; }).join('') + '</select><select data-f="plan.veh" data-id="' + c.id + '"><option value="">🚚 à choisir</option>' + act(VEH).map(function (v) { return '<option value="' + v + '"' + (c.veh === v ? ' selected' : '') + '>🚚 ' + VEH[v].immat + '</option>'; }).join('') + '</select></div>') +
          (c.prov ? '<button class="btn s wide" data-a="ordok" data-id="' + c.id + '">📧 Simuler l’ordre reçu par mail</button>' : '') + (bad ? '<div class="pmw">⛔ ' + esc(bad.txt) + '</div>' : '') + '</div>'; }).join('') + '</div>'; }).join('') + '</div>';
}
function exPlanning() {
  var P = planCourses().slice().sort(function (a, b) { return a.start - b.start; });
  var issues = planIssues(), blocking = issues.filter(function (i) { return i.lvl === 'r'; }).length;
  var ca = P.reduce(function (s, c) { return s + (c.price || 0); }, 0), mg = P.reduce(function (s, c) { return s + (c.price || 0) - courseCost(c); }, 0);
  var h = '<div class="row"><div><h2 style="margin:0">Planning du soir · mercredi 16 décembre</h2><span class="muted">' + P.length + ' courses confirmées · ' + eur(ca) + ' HT · marge prévue ' + eur(mg) + ' · livreur et véhicule déjà proposés (★)</span></div><span class="sp"></span>' +
    (S.planValidated ? '<span class="pill st-vert">✅ Validé · missions envoyées</span> <button class="btn s" data-a="planmsgs">Revoir les messages</button>' : '<button class="btn p" data-a="planvalid"' + (blocking ? ' disabled title="Résoudre les alertes rouges d’abord"' : '') + '>Valider et envoyer les missions</button>') + '</div>';
  h += issues.length ? issues.map(function (i) { return '<div class="alert ' + i.lvl + '">' + (i.lvl === 'r' ? '⛔' : '⚠️') + ' <span class="sp">' + esc(i.txt) + '</span>' + (i.fix ? '<button class="btn s" data-a="shift" data-id="' + i.fix + '">Décaler ' + i.fix + ' après la 1re course ADR et prévenir le client</button>' : '') + '</div>'; }).join('') : '<div class="alert g">✅ Aucun conflit : ADR, frigo, véhicules, échéances et horaires sont cohérents.</div>';
  h += pickupCard() + newBanner(P);
  var V = P.filter(pfMatch), on = pfOn(), hit = function (c) { return !on || V.indexOf(c) >= 0; };
  var scale = '', grid = '';
  for (var t = H0; t <= H1; t++) { scale += '<span style="left:' + ((t - H0) / (H1 - H0) * 100) + '%">' + t + 'h</span>'; grid += '<div class="grid-l" style="left:' + ((t - H0) / (H1 - H0) * 100) + '%"></div>'; }
  h += '<div class="row" style="margin-top:12px"><small class="muted">✋ Glissez une course pour changer d’heure ou de livreur · double-cliquez sur une ligne vide pour créer un créneau</small><span class="sp"></span><button class="btn s p" data-a="slotnew">＋ Créer un créneau</button></div>' + pfBar(P, V, issues);
  if (isTel()) {
    h += '<div class="seg" style="margin:10px 0"><button class="' + (ui.pview !== 'frise' ? 'on' : '') + '" data-a="pview" data-k="liste">📋 Liste</button><button class="' + (ui.pview === 'frise' ? 'on' : '') + '" data-a="pview" data-k="frise">📊 Frise horaire</button></div>';
    if (ui.pview !== 'frise') return h + planMobile(V, issues);
    h += '<div class="gscroll">';
  }
  h += '<div class="gantt" style="margin:12px 0"><div class="hrs"><div style="padding:4px 10px">Livreur</div><div class="scale">' + scale + '</div></div>' +
    act(DRIVERS).filter(function (d) { return !on || pf().drv === d || V.some(function (c) { return c.drv === d; }); }).map(function (d) {
      var mine = P.filter(function (c) { return c.drv === d; });
      return '<div class="ln"><div class="who" data-a="pfdrv" data-k="' + d + '" title="Voir seulement ' + DRIVERS[d].nom + '"><b>' + DRIVERS[d].nom + (DRIVERS[d].adr ? ' ☢️' : '') + '</b><small class="muted">' + (mine.length ? mine.length + ' course' + (mine.length > 1 ? 's' : '') : 'disponible') + '</small></div><div class="bar" data-drv="' + d + '" title="Glissez une course ici, ou double-cliquez pour créer un créneau">' + grid +
        mine.map(function (c) { return '<div class="blk' + (ui.sel === c.id ? ' sel' : '') + (c.prov ? ' prov' : '') + (ui.newC === c.id ? ' neuf' : '') + (hit(c) ? '' : ' off') + '" draggable="true" data-drag="' + c.id + '" data-a="selplan" data-id="' + c.id + '" style="left:' + ((c.start - H0) / (H1 - H0) * 100) + '%;width:' + (c.dur / (H1 - H0) * 100) + '%;background:' + (COLORS[c.cli] || '#666') + '" title="' + c.id + '">' + hh(c.start) + ' ' + c.id + '<br>' + esc(c.to.split(',')[0]) + '</div>'; }).join('') + '</div></div>';
    }).join('') + (V.some(function (c) { return c.sub; }) ? '<div class="ln"><div class="who"><b>🤝 Sous-traitance</b><small class="muted">partenaire</small></div><div class="bar">' + grid + V.filter(function (c) { return c.sub; }).map(function (c) { return '<div class="blk' + (ui.newC === c.id ? ' neuf' : '') + '" style="left:' + ((c.start - H0) / (H1 - H0) * 100) + '%;width:' + (Math.min(c.dur, H1 - c.start) / (H1 - H0) * 100) + '%;background:#8a94a0">' + hh(c.start) + ' ' + c.id + '<br>' + esc(c.to.split(',')[0]) + '</div>'; }).join('') + '</div></div>' : '') + '</div>';
  if (isTel()) h += '</div><small class="muted">↔️ Faites glisser la frise avec le doigt</small>';
  h += '<div class="row" style="font-size:12px;gap:12px">' + Object.keys(COLORS).filter(function (k) { return CLIENTS[k]; }).map(function (k) { return '<span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:' + COLORS[k] + '"></span> ' + CLIENTS[k].nom + '</span>'; }).join('') + '</div>';
  h += '<div class="card" style="margin-top:12px"><div class="tscroll"><table><tr><th>Créneau</th><th>Course</th><th>Besoin</th><th>Livreur</th><th>Véhicule</th><th>Pourquoi ce choix</th><th>Marge</th></tr>' + (V.length ? '' : '<tr><td colspan="7" class="muted">Aucune course avec ces filtres.</td></tr>') +
    V.map(function (c) {
      var bad = issues.some(function (i) { return i.id === c.id && i.lvl === 'r'; });
      var m = (c.price || 0) - courseCost(c);
      return '<tr style="' + (ui.sel === c.id ? 'background:var(--or-l)' : '') + '"><td><b>' + hh(c.start) + '</b><br><small>fin ~' + hh(c.start + c.dur) + '</small></td><td><b>' + c.id + '</b> · ' + cliNom(c.cli) + '<br><small>' + esc(c.from) + ' → ' + esc(c.to) + '</small>' + (c.prov ? '' : '<br><span class="fst ' + planStatus(c)[1] + '">' + planStatus(c)[0] + '</span>') + '</td><td>' + esc(c.goods) + (c.adr ? ' <span class="pill st-bord">ADR</span>' : '') + (c.need === 'FR' ? ' <span class="pill st-ciel">❄ frigo</span>' : '') + '</td>' +
        '<td><select data-f="plan.drv" data-id="' + c.id + '"><option value="">à choisir</option>' + act(DRIVERS).map(function (d) { return '<option value="' + d + '"' + (c.drv === d ? ' selected' : '') + '>' + DRIVERS[d].nom + (DRIVERS[d].adr ? ' (ADR)' : '') + '</option>'; }).join('') + '<option value="sub"' + (c.sub ? ' selected' : '') + '>🤝 Sous-traiter</option></select></td>' +
        (c.sub ? '<td><small>' + esc(c.sub.partner) + '<br>coût d’achat ' + eur(c.sub.cost) + '</small></td>' : '<td><select data-f="plan.veh" data-id="' + c.id + '"><option value="">à choisir</option>' + act(VEH).map(function (v) { return '<option value="' + v + '"' + (c.veh === v ? ' selected' : '') + '>' + VEH[v].nom + ' · ' + VEH[v].immat + '</option>'; }).join('') + '</select></td>') +
        '<td>' + (c.prov ? '<span class="pill st-or">⏳ Provisoire : ordre par mail attendu</span> <button class="btn s" data-a="ordok" data-id="' + c.id + '">📧 Simuler l’arrivée de l’ordre</button><br>' : '') + (c.veille ? '<span class="pill st-ciel">📦 chargée la veille</span><br>' : '') + '★ ' + esc(c.why || '') + (c.regroup ? '<br><span class="pill st-vert">Retour chargé : −135 km à vide</span>' : '') + (bad ? '<br><span class="pill st-bord">à corriger</span>' : '') + '</td><td style="color:' + (m < 0 ? 'var(--bord)' : 'inherit') + '">' + eur(m) + '</td></tr>';
    }).join('') + '</table></div>' +
    '<p class="note">Valider envoie à chaque livreur sa mission (adresses, créneau, consignes) et à chaque client un rappel avec le nom du chauffeur, l’immatriculation et son créneau, rien d’autre. Les courses regroupées dans un même camion n’apparaissent jamais chez les autres clients.</p></div>';
  return h;
}
function planMessages(only) {
  var P = only || planCourses();
  var h = '<h2>' + (only ? 'Missions envoyées : ' + only.length + ' course' + (only.length > 1 ? 's' : '') : 'Messages envoyés à 20h10') + '</h2><div class="grid g2"><div><h3>🚚 Missions des livreurs</h3>';
  act(DRIVERS).forEach(function (d) {
    var mine = P.filter(function (c) { return c.drv === d; }).sort(function (a, b) { return a.start - b.start; });
    if (!mine.length) return;
    h += '<div class="msg" style="margin-bottom:8px"><b>' + DRIVERS[d].nom + '</b>, demain mercredi 16/12 :\n' + mine.map(function (c, i) { return (i + 1) + '. ' + hh(c.start) + ' · ' + c.id + ' · ' + c.from + ' → ' + c.to + ' · ' + (VEH[c.veh] ? VEH[c.veh].immat : ''); }).join('\n') + '</div>';
  });
  h += '</div><div><h3>🏢 Rappels aux clients</h3>';
  var byCli = {};
  P.forEach(function (c) { (byCli[c.cli] = byCli[c.cli] || []).push(c); });
  Object.keys(byCli).forEach(function (k) {
    h += '<div class="msg mail" style="margin-bottom:8px"><b>À ' + cliNom(k) + '</b>\nBonjour ' + CLIENTS[k].contact + ', demain :\n' + byCli[k].map(function (c) { return '• ' + c.id + ' · chargement ' + hh(c.start) + ' · ' + (c.sub ? 'chauffeur et véhicule confirmés demain matin' : DRIVERS[c.drv].nom + ' · ' + VEH[c.veh].immat); }).join('\n') + '</div>';
  });
  h += '<div class="lock">🔒 Chaque client ne reçoit que ses propres courses.</div></div></div><div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn" data-a="closemodal">Fermer</button></div>';
  return h;
}

/* Facturation · Zoé */
function lateOf(i) { return -days(addDays(i.date, 30)); }
function nextRelance(i) {
  if (i.st === 'payee') return null;
  var late = lateOf(i), done = i.relances.map(function (r) { return r.t; });
  if (late >= 15 && done.indexOf('J+45') < 0) return 'J+45';
  if (late >= 0 && done.indexOf('J+30') < 0) return 'J+30';
  return null;
}
function exBillingCards(F) {
  var PR = bPeriod(), inP = function (d) { return (!PR[0] || d >= PR[0]) && (!PR[1] || d <= PR[1]); };
  var C = S.courses.filter(function (c) { return c.bill && inP(isoOf(c.date)); });
  var ctrl = C.filter(function (c) { return c.bill === 'a_controler' || c.bill === 'bloquee'; }).sort(function (a, b) { return (a.bill === 'bloquee' ? 0 : 1) - (b.bill === 'bloquee' ? 0 : 1); });
  var ready = C.filter(function (c) { return c.bill === 'prete'; });
  var late = S.invoices.filter(function (i) { return i.st !== 'payee' && lateOf(i) > 0; });
  var h = '<div class="grid g4">' +
    '<div class="card kpi o"><div class="v">' + C.filter(function (c) { return c.bill === 'a_controler'; }).length + '</div><div class="l">🔎 à contrôler</div></div>' +
    '<div class="card kpi b"><div class="v">' + C.filter(function (c) { return c.bill === 'bloquee'; }).length + '</div><div class="l">🚧 bloquées avant facture</div></div>' +
    '<div class="card kpi c"><div class="v">' + ready.length + '</div><div class="l">🧾 prêtes pour la facture de fin de mois</div></div>' +
    '<div class="card kpi g"><div class="v">' + eur(late.reduce(function (s, i) { return s + i.ht; }, 0)) + '</div><div class="l">📨 en retard de paiement (HT)</div></div></div>';
  h = '';
  h += '<div class="alert b tip" style="margin-top:12px">ℹ️ <span>Fini la saisie après coup dans Dashdoc : chaque course livrée arrive ici avec sa CMR (e-CMR signée ou CMR papier tamponnée scannée sur place), les photos, l’heure de livraison et l’attente horodatée. Une course ne passe en facture que si <b>prix, CMR et client</b> sont là.</span></div>';
  if (F === 'ctrl' || F === 'bloq') ctrl = ctrl.filter(function (c) { return F === 'bloq' ? c.bill === 'bloquee' : c.bill === 'a_controler'; });
  var showC = ['all', 'ctrl', 'bloq'].indexOf(F) >= 0, showF = ['all', 'fact'].indexOf(F) >= 0, showR = ['all', 'regl', 'rel'].indexOf(F) >= 0;
  if (showC) h += '<h3 style="margin-top:18px">1 · Contrôler</h3>';
  if (showC && !ctrl.length) h += '<div class="card muted">Rien à contrôler. Les prochaines courses livrées arriveront ici automatiquement.</div>';
  if (showC) h += '<div class="grid g2">' + ctrl.map(function (c) {
    var fee = waitFee(c), iss = billIssues(c);
    return '<div class="card"><div class="row"><b>' + c.id + '</b> · ' + cliNom(c.cli) + '<span class="sp"></span>' + pill(BILL, c.bill) + '</div>' +
      '<div class="muted" style="font-size:13px;margin:4px 0 8px">' + c.date + ' · ' + esc(c.from) + ' → ' + esc(c.to) + ' · ' + drvNom(c) + ' · livrée à ' + (c.delivered || '—') + '</div>' +
      iss.map(function (x) { return '<div class="alert r" style="margin:4px 0">🚧 ' + x + '</div>'; }).join('') +
      docsBlock(c) +
      '<table style="margin-top:8px"><tr><td>' + (c.reserve ? '⚠️ Réserve : ' + esc(c.reserve) : '✅ Aucune réserve') + '</td><td></td></tr>' +
      '<tr><td>💶 Prix de la course' + (c.model ? ' <small>(course régulière)</small>' : '') + '</td><td style="text-align:right">' + (c.price == null ? '<input type="number" placeholder="prix HT" id="px-' + c.id + '" style="width:90px;padding:4px;border:1px solid var(--ligne);border-radius:6px"> <button class="btn s" data-a="setprice" data-id="' + c.id + '">OK</button>' : eur(c.price)) + '</td></tr>' +
      '<tr><td>⏱️ Attente horodatée : ' + (c.wait || 0) + ' min' + (c.waitLog && c.waitLog.length ? ' <small>(' + esc(c.waitLog.join(', ')) + ')</small>' : '') + '<br><small>' + S.params.franchise + ' min incluses, puis ' + S.params.attente + ' € par quart d’heure</small></td><td style="text-align:right">' + (fee ? '+ ' + eur(fee) : '—') + '</td></tr>' +
      (!c.cli ? '<tr><td>🏢 Client à facturer</td><td style="text-align:right"><select id="cl-' + c.id + '">' + Object.keys(CLIENTS).map(function (k) { return '<option value="' + k + '">' + CLIENTS[k].nom + '</option>'; }).join('') + '</select> <button class="btn s" data-a="setcli" data-id="' + c.id + '">OK</button></td></tr>' : '') +
      '<tr><th>Montant à facturer HT</th><th style="text-align:right">' + (c.price == null ? '—' : eur(c.price + fee)) + '</th></tr></table>' +
      '<div class="row" style="margin-top:10px">' + (iss.indexOf('CMR manquante') >= 0 ? '<button class="btn" data-a="relance" data-id="' + c.id + '">📲 Demander la CMR à ' + drvNom(c) + '</button>' : '') + (!iss.length ? '<button class="btn g" data-a="valider" data-id="' + c.id + '">✓ Contrôlée, prête à facturer</button>' : '') + '</div></div>';
  }).join('') + '</div>';
  if (showF) h += '<h3 style="margin-top:22px">2 · Facturer (facture groupée de fin de mois, échéance 30 jours)</h3>';
  var byCli = {};
  ready.forEach(function (c) { (byCli[c.cli] = byCli[c.cli] || []).push(c); });
  if (showF && !ready.length) h += '<div class="card muted">Aucune course prête. Validez des courses à l’étape 1.</div>';
  if (showF) h += '<div class="grid g3">' + Object.keys(byCli).map(function (k) {
    var L = byCli[k], tot = L.reduce(function (s, c) { return s + c.price + waitFee(c); }, 0);
    return '<div class="card"><div class="row"><b>' + cliNom(k) + '</b><span class="sp"></span><b>' + eur(tot) + ' HT</b></div><small class="muted">' + L.map(function (c) { return c.id; }).join(', ') + '</small>' +
      '<div class="row" style="margin-top:10px"><button class="btn p s" data-a="invprev" data-cli="' + k + '">🧾 Préparer la facture (' + L.length + ' course' + (L.length > 1 ? 's' : '') + ')</button></div></div>';
  }).join('') + '</div>';
  if (showR) h += '<h3 style="margin-top:22px">3 · Règlements et relances</h3><div class="card"><div class="row"><label><input type="checkbox" data-f="autorelance"' + (S.autoRelance ? ' checked' : '') + '> 📨 Relances automatiques à J+30 (échéance) et J+45</label><span class="sp"></span><small class="muted">Les règlements sont pointés depuis le relevé bancaire : sans pointage, pas de relance.</small></div><div class="tscroll"><table><tr><th>Facture</th><th>Client</th><th>Date</th><th>Montant HT</th><th>Échéance</th><th>Statut</th><th>Relances</th><th></th></tr>' +
    S.invoices.slice().reverse().filter(function (i) { if (!inP(i.date)) return false; var late = i.st !== 'payee' && lateOf(i) > 0; return F === 'rel' ? late : F === 'regl' ? !late : true; }).map(function (i) {
      var lt = lateOf(i), nr = nextRelance(i);
      return '<tr><td><b>' + i.n + '</b></td><td>' + cliNom(i.cli) + '</td><td>' + frDate(i.date) + '</td><td>' + eur(i.ht) + '</td><td>' + frDate(addDays(i.date, 30)) + '</td><td>' + (i.st === 'payee' ? '<span class="pill st-vert">Payée</span>' : lt > 0 ? '<span class="pill st-bord">En retard de ' + lt + ' j</span>' : '<span class="pill st-or">À échoir</span>') + '</td><td><small>' + (i.relances.map(function (r) { return r.t + ' le ' + r.at; }).join('<br>') || '—') + '</small></td><td>' +
        (nr ? '<button class="btn s p" data-a="relprev" data-n="' + i.n + '" data-t="' + nr + '">📨 Relance ' + nr + '</button> ' : '') + (i.st !== 'payee' ? '<button class="btn s" data-a="paid" data-n="' + i.n + '">Pointer le règlement</button>' : '') + '</td></tr>';
    }).join('') + '</table></div></div>';
  h += '<p class="note">Numérotation continue reprise après la dernière facture Dashdoc (2026-361). Envoi par une plateforme agréée pour la facture électronique, choisie avec le comptable ; Dashdoc peut servir de relais le temps de la bascule.</p>';
  return h;
}
function billRows() {
  var R = [];
  S.courses.filter(function (c) { return c.bill; }).forEach(function (c) {
    var iss = billIssues(c), f = c.bill === 'bloquee' ? 'bloq' : c.bill === 'a_controler' ? 'ctrl' : c.bill === 'prete' ? 'fact' : 'done';
    R.push({ key: 'C:' + c.id, d: isoOf(c.date), f: f, ico: f === 'bloq' ? '🚧' : f === 'ctrl' ? '🔎' : f === 'fact' ? '🧾' : '✅', type: 'Course', ref: c.id, cli: c.cli, date: c.date, lib: c.from + ' → ' + c.to + ' · ' + drvNom(c), ht: c.price == null ? null : c.price + waitFee(c), st: pill(BILL, c.bill), info: iss.join(', ') || (c.reserve ? 'Réserve : ' + c.reserve : ''), act: f === 'ctrl' && !iss.length ? '<button class="btn s g" data-a="valider" data-id="' + c.id + '">✓ Contrôlée</button>' : f === 'fact' ? '<button class="btn s p" data-a="invprev" data-cli="' + c.cli + '">🧾 Facturer</button>' : iss.indexOf('CMR manquante') >= 0 ? '<button class="btn s" data-a="relance" data-id="' + c.id + '">📲 CMR</button>' : f !== 'done' ? '<button class="btn s" data-a="billv" data-k="cartes">Ouvrir</button>' : '' });
  });
  S.invoices.forEach(function (i) {
    var lt = lateOf(i), nr = nextRelance(i), f = i.st === 'payee' ? 'regl' : lt > 0 ? 'rel' : 'regl';
    R.push({ key: 'F:' + i.n, d: i.date, f: f, ico: i.st === 'payee' ? '💰' : lt > 0 ? '📨' : '⏳', type: 'Facture', ref: i.n, cli: i.cli, date: frDate(i.date), lib: 'Échéance ' + frDate(addDays(i.date, 30)), ht: i.ht, st: i.st === 'payee' ? '<span class="pill st-vert">Payée</span>' : lt > 0 ? '<span class="pill st-bord">En retard de ' + lt + ' j</span>' : '<span class="pill st-or">À échoir</span>', info: i.relances.map(function (r) { return r.t + ' le ' + r.at; }).join(', '), act: (nr ? '<button class="btn s p" data-a="relprev" data-n="' + i.n + '" data-t="' + nr + '">📨 ' + nr + '</button> ' : '') + (i.st !== 'payee' ? '<button class="btn s" data-a="paid" data-n="' + i.n + '">Pointer</button>' : '') });
  });
  return R;
}
var BF = [['all', '📋', 'Tout'], ['ctrl', '🔎', 'À contrôler'], ['bloq', '🚧', 'Bloquées'], ['fact', '🧾', 'À facturer'], ['regl', '💰', 'Règlements (à échoir, payées)'], ['rel', '📨', 'Relances']];
function isoOf(d) { var m = String(d || '').match(/(\d{1,2})\/(\d{1,2})/); return m ? '2026-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : ''; }
var BPER = { jour: ['📅 Aujourd’hui', TODAY_ISO, TODAY_ISO], semaine: ['🗓️ Cette semaine', '2026-12-14', '2026-12-20'], mois: ['📆 Ce mois', '2026-12-01', '2026-12-31'], tout: ['∞ Tout', '', ''] };
function bPeriod() { var k = ui.bper || 'tout'; return k === 'perso' ? [ui.bp0 || '', ui.bp1 || ''] : [BPER[k][1], BPER[k][2]]; }
function bankModal() {
  var B = ui.bank, h = '<h3>🏦 Pointer les règlements avec le relevé bancaire</h3>';
  if (!B) return h + '<p class="muted">Téléchargez le relevé du mois sur le site de la banque (format <b>CSV</b> ou <b>Excel</b>), puis déposez-le ici. L’outil retrouve chaque virement client et le rapproche de sa facture : par le <b>n° de facture</b> dans le libellé, sinon par le <b>client et le montant</b>. Le fichier est lu dans le navigateur, rien n’est envoyé ailleurs.</p>' +
    '<label class="drop">📄 Choisir le fichier (.csv, .xlsx, .xls)<input type="file" id="bankfile" accept=".csv,.txt,.xlsx,.xls"></label>' +
    '<div class="row" style="margin-top:10px"><button class="btn" data-a="bankdemo">Essayer avec un relevé d’exemple</button><span class="sp"></span><button class="btn" data-a="closemodal">Fermer</button></div>' +
    '<p class="note">💡 Pour que tout se rapproche seul : la facture demande au client d’indiquer « Facture n° … » dans le libellé de son virement.</p>';
  var ok = B.filter(function (x) { return x.conf === 'sur'; }).length, chk = B.filter(function (x) { return x.on && x.inv; }).length;
  return h + '<p><b>' + B.length + ' lignes lues</b> · <span class="pill st-vert">✅ ' + ok + ' rapprochées</span> <span class="pill st-or">❓ ' + B.filter(function (x) { return x.conf === 'doute'; }).length + ' à vérifier</span> <span class="pill st-gris">' + B.filter(function (x) { return !x.inv; }).length + ' sans facture</span></p>' +
    '<div class="tscroll" style="max-height:52vh"><table class="sheet"><tr><th></th><th>📅 Date</th><th>Libellé du virement</th><th>💶 Montant</th><th>🧾 Facture trouvée</th><th>Comment</th></tr>' +
    B.map(function (x, i) { return '<tr class="' + (x.on ? 'selr' : '') + '"><td>' + (x.inv ? '<input type="checkbox" data-f="bkchk" data-i="' + i + '"' + (x.on ? ' checked' : '') + '>' : '') + '</td><td>' + esc(x.date) + '</td><td><small>' + esc(x.lib) + '</small></td><td style="text-align:right;font-weight:700">' + eur(x.amt, 1) + '</td><td>' + (x.inv ? '<b>' + x.inv + '</b><br><small>' + cliNom(invByN(x.inv).cli) + ' · ' + eur(invByN(x.inv).ht * 1.2, 1) + ' TTC</small>' : '<span class="muted">—</span>') + '</td><td>' + (x.conf === 'sur' ? '<span class="pill st-vert">✅ ' + esc(x.why) + '</span>' : x.conf === 'doute' ? '<span class="pill st-or">❓ ' + esc(x.why) + '</span>' : '<small class="muted">' + esc(x.why) + '</small>') + '</td></tr>'; }).join('') + '</table></div>' +
    '<div class="row" style="margin-top:12px"><button class="btn" data-a="bankreset">↩️ Autre fichier</button><span class="sp"></span><button class="btn" data-a="closemodal">Annuler</button><button class="btn p" data-a="bankapply"' + (chk ? '' : ' disabled') + '>💰 Pointer les ' + chk + ' règlement' + (chk > 1 ? 's' : '') + ' cochés</button></div>';
}
function bankParse(text) {
  var lines = text.replace(/\r/g, '').split('\n').filter(function (l) { return l.trim(); }); if (!lines.length) return [];
  var sep = (lines[0].match(/;/g) || []).length >= (lines[0].match(/,/g) || []).length ? ';' : (lines[0].indexOf('\t') >= 0 ? '\t' : ',');
  var split = function (l) { var out = [], cur = '', q = false; for (var i = 0; i < l.length; i++) { var ch = l[i]; if (ch === '"') q = !q; else if (ch === sep && !q) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out.map(function (x) { return x.trim(); }); };
  var head = split(lines[0]).map(function (x) { return x.toLowerCase(); }), fi = function (re) { for (var i = 0; i < head.length; i++) if (re.test(head[i])) return i; return -1; };
  var iD = fi(/date/), iL = fi(/libell|label|descr|intitul|objet|motif/), iC = fi(/cr[ée]dit|montant|amount|somme/), start = 1;
  if (iD < 0 && iL < 0 && iC < 0) { iD = 0; iL = 1; iC = head.length - 1; start = 0; }
  var num2 = function (v) { v = String(v || '').replace(/[€\s ]/g, ''); if (/,\d{1,2}$/.test(v)) v = v.replace(/\./g, '').replace(',', '.'); else v = v.replace(/,/g, ''); return Number(v) || 0; };
  return lines.slice(start).map(function (l) { var c = split(l); return { date: c[iD] || '', lib: c[iL] || c.join(' '), amt: num2(c[iC]) }; }).filter(function (x) { return x.amt > 0; });
}
function bankMatch(rows) {
  var open = S.invoices.filter(function (i) { return i.st !== 'payee'; }), used = {};
  return rows.map(function (x) {
    var low = x.lib.toLowerCase(), byN = open.filter(function (i) { return !used[i.n] && low.indexOf(i.n.toLowerCase()) >= 0; })[0];
    var amt = open.filter(function (i) { return !used[i.n] && Math.abs(i.ht * 1.2 - x.amt) < 1; });
    var byCli = amt.filter(function (i) { var w = CLIENTS[i.cli].nom.toLowerCase().split(' '); return w.some(function (m) { return m.length > 3 && low.indexOf(m) >= 0; }); })[0];
    var m = byN ? [byN, 'sur', 'n° de facture dans le libellé'] : byCli ? [byCli, 'sur', 'client et montant identiques'] : amt.length === 1 ? [amt[0], 'doute', 'même montant, client non cité'] : [null, '', amt.length > 1 ? 'plusieurs factures du même montant' : 'aucune facture ouverte à ce montant'];
    if (m[0]) used[m[0].n] = 1;
    return { date: x.date, lib: x.lib, amt: x.amt, inv: m[0] ? m[0].n : null, conf: m[1], why: m[2], on: m[1] === 'sur' };
  });
}
function bankDemoRows() {
  var open = S.invoices.filter(function (i) { return i.st !== 'payee'; }), R = [];
  open.forEach(function (i, k) { var t = (i.ht * 1.2).toFixed(2).replace('.', ','), nom = CLIENTS[i.cli].nom.toUpperCase();
    R.push(['0' + (2 + k) + '/12/2026', k % 3 === 0 ? 'VIR SEPA ' + nom + ' FACTURE ' + i.n : k % 3 === 1 ? 'VIR ' + nom + ' REGLEMENT NOV' : 'VIREMENT RECU REF 88' + k + '1203', t]); });
  R.push(['05/12/2026', 'FRAIS TENUE DE COMPTE', '-12,50'], ['08/12/2026', 'VIR CLIENT DIVERS ACOMPTE', '250,00']);
  return 'Date;Libellé;Montant\n' + R.map(function (r) { return r.join(';'); }).join('\n');
}
function SEL() { return ui.bsel || (ui.bsel = {}); }
var STEPS = [['a_controler', '🔎 À contrôler'], ['bloquee', '🚧 Bloquée'], ['prete', '🧾 Prête à facturer'], ['facturer', '📄 Facturer (une facture par client)'], ['payee', '💰 Règlement reçu (pointer)'], ['relance', '📨 Envoyer la relance'], ['emise', '↩️ Annuler le pointage']];
function bulkBar(L) {
  var keys = Object.keys(SEL()).filter(function (k) { return SEL()[k]; }); ui.bvis = L.map(function (r) { return r.key; });
  if (!keys.length) return '<p class="muted" style="margin:0 0 8px;font-size:13px">☑️ Cochez des lignes (ou la case du titre pour tout prendre) pour les changer d’étape en une fois.</p>';
  var nc = keys.filter(function (k) { return k[0] === 'C'; }).length, nf = keys.length - nc;
  return '<div class="bulk"><b>' + keys.length + ' sélectionnée' + (keys.length > 1 ? 's' : '') + '</b><small>' + (nc ? nc + ' course' + (nc > 1 ? 's' : '') : '') + (nc && nf ? ' · ' : '') + (nf ? nf + ' facture' + (nf > 1 ? 's' : '') : '') + '</small>' +
    '<button class="btn s" data-a="bstep" data-d="-1">← Étape précédente</button><button class="btn s p" data-a="bstep" data-d="1">Étape suivante →</button>' +
    '<select id="bto" class="inp"><option value="">Choisir l’étape…</option>' + STEPS.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join('') + '</select><button class="btn s" data-a="bapply">Appliquer</button><span class="sp"></span><button class="btn s" data-a="bclear">✕ Désélectionner</button></div>';
}
function bulkMove(target, dir) {
  var keys = Object.keys(SEL()).filter(function (k) { return SEL()[k]; }), done = 0, skip = [], toInv = {};
  keys.forEach(function (key) {
    var id = key.slice(2);
    if (key[0] === 'C') {
      var c = byId(id); if (!c) return;
      var t = target || (dir > 0 ? { a_controler: 'prete', bloquee: 'prete', prete: 'facturer' }[c.bill] : { prete: 'a_controler', bloquee: 'a_controler', facturee: 'prete' }[c.bill]);
      if (!t || ['payee', 'relance', 'emise'].indexOf(t) >= 0) { skip.push(c.id + ' (étape non applicable à une course)'); return; }
      if ((t === 'prete' || t === 'facturer') && billIssues(c).length) { skip.push(c.id + ' : ' + billIssues(c).join(', ')); return; }
      if (t === 'facturer') { if (c.bill === 'facturee') { skip.push(c.id + ' déjà facturée'); return; } (toInv[c.cli] = toInv[c.cli] || []).push(c); return; }
      if (c.bill === 'facturee' && c.inv) { var iv = invByN(c.inv); if (iv) { iv.ht -= c.price + waitFee(c); if (iv.ht <= 0) S.invoices = S.invoices.filter(function (x) { return x !== iv; }); } c.inv = null; }
      c.bill = t; done++;
    } else {
      var i = invByN(id); if (!i) return;
      var t2 = target || (dir > 0 ? (i.st === 'payee' ? null : 'payee') : (i.st === 'payee' ? 'emise' : null));
      if (t2 === 'payee') { i.st = 'payee'; done++; }
      else if (t2 === 'emise') { i.st = 'emise'; done++; }
      else if (t2 === 'relance') { var nr = nextRelance(i); if (nr) { i.relances.push({ t: nr, at: '15/12' }); done++; } else skip.push(i.n + ' : pas de relance due'); }
      else skip.push(i.n + ' (étape non applicable à une facture)');
    }
  });
  Object.keys(toInv).forEach(function (cli) {
    var L = toInv[cli], n = '2026-' + (S.nextInv++), ht = L.reduce(function (s, c) { return s + c.price + waitFee(c); }, 0);
    L.forEach(function (c) { c.bill = 'facturee'; c.inv = n; }); S.invoices.push({ n: n, cli: cli, date: '2026-12-31', ht: ht, st: 'emise', relances: [] }); done += L.length;
  });
  ui.bsel = {};
  var nInv = Object.keys(toInv).length;
  commit(done + ' ligne' + (done > 1 ? 's' : '') + ' mise' + (done > 1 ? 's' : '') + ' à jour' + (nInv ? ' · ' + nInv + ' facture' + (nInv > 1 ? 's' : '') + ' créée' + (nInv > 1 ? 's' : '') : '') + (skip.length ? ' · ' + skip.length + ' ignorée' + (skip.length > 1 ? 's' : '') : ''), { who: 'Zoé', txt: 'Changement d’étape groupé : ' + done + ' ligne(s).' + (skip.length ? ' Non modifiées : ' + skip.join(' ; ') + '.' : '') });
  if (skip.length) toast('Non modifiées : ' + skip.slice(0, 3).join(' ; ') + (skip.length > 3 ? '…' : ''), true);
}
function exBilling() {
  var F = ui.billf || 'all', V = ui.billv || 'liste', R = billRows();
  var PR = bPeriod(); R = R.filter(function (r) { return (!PR[0] || r.d >= PR[0]) && (!PR[1] || r.d <= PR[1]); });
  var inF = function (r, f) { return f === 'all' ? r.f !== 'done' : r.f === f; };
  var bk = ui.bper || 'tout', PR0 = bPeriod();
  var h = '<div class="card row bperb" style="margin-bottom:12px;padding:10px 14px">📅 <b>Période</b>' + Object.keys(BPER).map(function (k) { return '<button class="bf' + (bk === k ? ' on' : '') + '" data-a="bper" data-k="' + k + '">' + BPER[k][0] + '</button>'; }).join('') +
    '<span class="muted">ou du</span><input type="date" class="inp" data-f="bp.bp0" value="' + (PR0[0] || '') + '"><span class="muted">au</span><input type="date" class="inp" data-f="bp.bp1" value="' + (PR0[1] || '') + '"></div>';
  h += '<div class="bfil">' + BF.map(function (b) { var n = R.filter(function (r) { return inF(r, b[0]); }).length; return '<button class="bf' + (F === b[0] ? ' on' : '') + '" data-a="billf" data-k="' + b[0] + '">' + b[1] + ' ' + b[2] + ' <span>' + n + '</span></button>'; }).join('') +
    '<span class="sp"></span><button class="btn s" data-a="bankm">🏦 Importer le relevé bancaire</button><div class="seg"><button class="' + (V === 'liste' ? 'on' : '') + '" data-a="billv" data-k="liste">☰ Liste</button><button class="' + (V === 'cartes' ? 'on' : '') + '" data-a="billv" data-k="cartes">▦ Cartes</button></div></div>';
  if (V === 'cartes') return h + exBillingCards(F);
  ui.bvis = null;
  var L = R.filter(function (r) { return inF(r, F) && (!ui.bcli || r.cli === ui.bcli) && (!ui.bq || (r.ref + ' ' + r.lib + ' ' + cliNom(r.cli) + ' ' + r.info).toLowerCase().indexOf(ui.bq.toLowerCase()) >= 0); });
  var sk = (ui.bsort || '').replace('-', ''), sd = (ui.bsort || '')[0] === '-' ? -1 : 1;
  if (sk) L.sort(function (a, b) { var x = sk === 'cli' ? cliNom(a.cli) : a[sk], y = sk === 'cli' ? cliNom(b.cli) : b[sk]; return (x > y ? 1 : x < y ? -1 : 0) * sd; });
  var th = function (k, lab) { return '<th class="click" data-a="bsort" data-k="' + k + '">' + lab + (sk === k ? (sd > 0 ? ' ▲' : ' ▼') : ' <span class="muted">↕</span>') + '</th>'; };
  var tot = L.reduce(function (a, r) { return a + (r.ht || 0); }, 0);
  h += '<div class="card"><div class="row" style="margin-bottom:10px">🔍 <input class="inp" data-f="bq" placeholder="Rechercher (n°, client, lieu, chauffeur)" value="' + esc(ui.bq || '') + '" style="width:280px"> 🏢 <select class="inp" data-f="bcli"><option value="">Tous les clients</option>' + Object.keys(CLIENTS).map(function (k) { return '<option value="' + k + '"' + (ui.bcli === k ? ' selected' : '') + '>' + CLIENTS[k].nom + '</option>'; }).join('') + '</select><span class="sp"></span><b>' + L.length + ' ligne' + (L.length > 1 ? 's' : '') + ' · ' + eur(tot) + ' HT</b></div>' +
    bulkBar(L) + '<div class="tscroll"><table class="sheet"><tr><th><input type="checkbox" data-f="bselall" title="Tout sélectionner"' + (L.length && L.every(function (r) { return SEL()[r.key]; }) ? ' checked' : '') + '></th><th></th>' + th('type', 'Type') + th('ref', 'N°') + th('cli', 'Client') + th('date', 'Date') + '<th>Détail</th>' + th('ht', 'Montant HT') + '<th>Statut</th><th>À savoir</th><th></th></tr>' +
    (L.length ? L.map(function (r) { return '<tr class="' + (SEL()[r.key] ? 'selr' : '') + '"><td><input type="checkbox" data-f="bsel" data-k="' + esc(r.key) + '"' + (SEL()[r.key] ? ' checked' : '') + '></td><td>' + r.ico + '</td><td>' + r.type + '</td><td><b>' + esc(r.ref) + '</b></td><td>' + cliNom(r.cli) + '</td><td>' + esc(r.date) + '</td><td><small>' + esc(r.lib) + '</small></td><td style="text-align:right;font-weight:700">' + (r.ht == null ? '<span style="color:var(--bord)">prix manquant</span>' : eur(r.ht)) + '</td><td>' + r.st + '</td><td><small>' + esc(r.info || '') + '</small></td><td style="white-space:nowrap">' + r.act + '</td></tr>'; }).join('') : '<tr><td colspan="11" class="muted">Rien dans ce filtre.</td></tr>') +
    '</table></div><p class="note" style="margin-bottom:0">Comme un tableur : cliquez sur un titre de colonne pour trier, filtrez par étape, par client ou par mot. La vue ▦ Cartes montre le détail (CMR, photos, attente) pour contrôler.</p></div>';
  return h;
}
function invoiceHtml(cli, L, n) {
  var gz = CLIENTS[cli].gaz ? gazPct() : 0, ht = 0, secs = '';
  L.forEach(function (c, i) {
    var g = gz ? c.price * gz / (100 + gz) : 0, rows = [['Transport', 1, c.price - g]];
    if (g) rows.push(['Surcharge gazole indexée (+' + num(gz, 1) + ' %)', 1, g]);
    if (waitFee(c)) rows.push(['Attente sur site (' + c.wait + ' min, ' + S.params.franchise + ' min incluses)', 1, waitFee(c)]);
    rows.forEach(function (r) { ht += r[1] * r[2]; });
    secs += '<div class="dd-tr">Transport n°' + (4180 + i) + ' · ' + c.id + '</div><div class="dd-info">Référence donneur d’ordre : Ordre N° ' + c.id + '<br>Chargement chez ' + esc(c.from) + ', FR · le ' + esc(c.date) + '<br>Livraison chez ' + esc(c.to) + ', FR<br>Marchandises : ' + esc(c.goods || 'Palettes') + '</div>' +
      '<table class="dd-t"><tr><th>Produits</th><th>Quantité</th><th>Prix unit. HT</th><th>Taux de TVA</th><th>Total HT</th></tr>' + rows.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + r[1] + '</td><td>' + eur(r[2], 1) + '</td><td>20 %</td><td>' + eur(r[1] * r[2], 1) + '</td></tr>'; }).join('') + '</table>';
  });
  return '<div class="inv dd"><div class="hd" style="border:0"><img src="logo.svg" alt="Best Express"><div class="dd-box"><b>Facture n° ' + n + '</b><br>Date de facturation 31/12/2026<br>Date d’échéance 30/01/2027</div></div>' +
    '<div class="row" style="align-items:flex-start;margin-bottom:14px"><div><b>BEST EXPRESS</b><br>191 Route des Docks<br>76120 Le Grand-Quevilly, FR<br><small>contact@exemple.fr · 07 00 00 00 00</small></div><span class="sp"></span><div class="dd-cli"><b>' + cliNom(cli) + '</b><br>Adresse fictive<br>76000 Rouen, FR<br><small>N° TVA FR00 000000000</small></div></div>' + secs +
    '<p style="font-size:12px;color:var(--gris)">🌱 Empreinte carbone totale estimée : ' + num(L.length * 0.21, 2) + ' t CO2e</p>' +
    '<div class="row" style="align-items:flex-start;gap:16px"><table class="dd-t" style="width:auto"><tr><th>Taux de TVA</th><th>Montant de TVA</th><th>Base HT</th></tr><tr><td>20 %</td><td>' + eur(ht * 0.2, 1) + '</td><td>' + eur(ht, 1) + '</td></tr></table><span class="sp"></span>' +
    '<div class="tot dd-sum"><div><span>Total HT</span><span>' + eur(ht, 1) + '</span></div><div><span>Total TVA</span><span>' + eur(ht * 0.2, 1) + '</span></div><div class="big"><span>Total TTC</span><span>' + eur(ht * 1.2, 1) + '</span></div></div></div>' +
    '<div class="dd-bank">Nom de la banque : Banque Exemple · IBAN : FR76 0000 0000 0000 0000 0000 000 (fictif)</div>' +
    '<p style="font-size:11px;color:var(--gris)">Aucun escompte n’est accordé pour paiement anticipé. En cas de retard de paiement, une pénalité égale à 3 fois le taux d’intérêt légal sera exigible, ainsi qu’une indemnité forfaitaire de 40 € pour frais de recouvrement.</p>' +
    '<p style="font-size:12px;color:var(--vert);font-weight:700">✅ Même présentation que les factures Dashdoc actuelles : le client ne voit aucun changement. 📎 ' + L.length + ' CMR jointe' + (L.length > 1 ? 's' : '') + '.</p></div>';
}

/* Parc et échéances */
function parcAlerts() {
  var out = [];
  act(VEH).forEach(function (k) {
    var v = VEH[k];
    if (v.ct) { var d = days(v.ct); if (d < 30) out.push({ lvl: d < 0 ? 'r' : 'o', what: 'Contrôle technique', who: v.immat + ' · ' + v.nom, d: d, date: v.ct, kind: 'veh', k: k, f: 'ct', n: 365 }); }
    if (v.chrono) { var d2 = days(v.chrono); if (d2 < 30) out.push({ lvl: d2 < 0 ? 'r' : 'o', what: 'Chronotachygraphe (étalonnage)', who: v.immat + ' · ' + v.nom, d: d2, date: v.chrono, kind: 'veh', k: k, f: 'chrono', n: 730 }); }
    if (v.assur) { var d3 = days(v.assur); if (d3 < 30) out.push({ lvl: d3 < 0 ? 'r' : 'o', what: 'Assurance', who: v.immat + ' · ' + v.nom, d: d3, date: v.assur, kind: 'veh', k: k, f: 'assur', n: 365 }); }
    ENT_TYPES.forEach(function (e) { var l = entLeft(v, e[0]); if (l < 2000) out.push({ lvl: l < 0 ? 'r' : 'o', what: e[1].replace(/^\S+ /, ''), who: v.immat + ' · ' + v.nom, d: l < 0 ? -0.5 : 29, km: l, k: k, f: e[0] }); });
  });
  act(DRIVERS).forEach(function (k) {
    var x = DRIVERS[k];
    [['permis', 'Permis de conduire', 5475], ['vm', 'Visite médicale', 1825], ['carte', 'Carte conducteur', 1825], ['adrExp', 'Certificat ADR', 1825]].forEach(function (f) {
      if (!x[f[0]]) return; var d = days(x[f[0]]); if (d < 30) out.push({ lvl: d < 0 ? 'r' : 'o', what: f[1], who: x.nom, d: d, date: x[f[0]], kind: 'drv', k: k, f: f[0], n: f[2] });
    });
  });
  return out.sort(function (a, b) { return a.d - b.d; });
}
function datePill(iso) { var d = days(iso); return '<span class="pill ' + (d < 0 ? 'st-bord' : d < 30 ? 'st-or' : 'st-vert') + '">' + frDate(iso) + '</span>'; }
function exParc() {
  var A = parcAlerts();
  var h = '<h3>🔔 À faire bientôt (moins de 30 jours ou de 2 000 km)</h3>' + (A.length ? A.map(function (a) {
    return '<div class="alert ' + a.lvl + '">' + (a.lvl === 'r' ? '⛔' : '⏰') + ' <span class="sp"><b>' + a.what + '</b> · ' + esc(a.who) + ' · ' + (a.km != null ? (a.km < 0 ? 'dépassé de ' + kmTxt(-a.km) : 'dans ' + kmTxt(a.km)) : a.d < 0 ? 'dépassé depuis ' + (-a.d) + ' j (' + frDate(a.date) + ')' : 'dans ' + a.d + ' j (' + frDate(a.date) + ')') + '</span><button class="btn s" data-a="' + (a.km != null ? 'entdone' : 'parcdone') + '" data-kind="' + a.kind + '" data-k="' + a.k + '" data-f="' + a.f + '" data-n="' + a.n + '">Fait, enregistrer</button></div>';
  }).join('') : '<div class="alert g">✅ Aucune échéance proche.</div>') +
    '<p class="note">Rappel automatique à Zoé et Pascal 30 jours puis 7 jours avant chaque échéance, et 2 000 km avant chaque entretien. Un véhicule au contrôle technique dépassé est bloqué dans le planning.</p>';
  h += entCard();
  h += '<div class="grid g2" style="margin-top:14px"><div class="card"><div class="row"><h3 style="margin:0">🚚 Véhicules <small class="muted">(' + act(VEH).length + ')</small></h3><span class="sp"></span><button class="btn s addb" data-a="fleetnew" data-kind="veh">＋ Ajouter un véhicule</button></div><div class="tscroll"><table><tr><th>Véhicule</th><th>Contrôle technique</th><th>Assurance</th><th>Chronotachygraphe</th><th></th></tr>' +
    act(VEH).map(function (k) { var v = VEH[k]; return '<tr><td><b>' + (v.frigo ? '❄️ ' : v.type === 'T1' ? '🚐 ' : '🚚 ') + esc(v.immat) + '</b>' + (v.adr ? ' ☢️' : '') + '<br><small>' + esc(v.nom) + '</small></td><td>' + datePill(v.ct) + '</td><td>' + (v.assur ? datePill(v.assur) : '<small class="muted">à saisir</small>') + '</td><td>' + (v.chrono ? datePill(v.chrono) : '<small class="muted">non concerné (moins de 3,5 t)</small>') + '</td><td class="rbtn"><button class="ib" title="Modifier" data-a="fleetnew" data-kind="veh" data-k="' + k + '">✏️</button><button class="ib del" title="Supprimer" data-a="fleetdel" data-kind="veh" data-k="' + k + '">🗑</button></td></tr>'; }).join('') + '</table></div>' + fleetOff('veh') + '</div>' +
    '<div class="card"><div class="row"><h3 style="margin:0">👤 Chauffeurs <small class="muted">(' + act(DRIVERS).length + ')</small></h3><span class="sp"></span><button class="btn s addb" data-a="fleetnew" data-kind="drv">＋ Ajouter un chauffeur</button></div><div class="tscroll"><table><tr><th>Chauffeur</th><th>Permis</th><th>Visite médicale</th><th>Carte conducteur</th><th></th></tr>' +
    act(DRIVERS).map(function (k) { var x = DRIVERS[k]; return '<tr><td><b>👤 ' + esc(x.nom) + '</b>' + (x.adr ? ' ☢️<br><small>ADR jusqu’au ' + frDate(x.adrExp) + '</small>' : '') + '</td><td>' + (x.permis ? datePill(x.permis) : '<small class="muted">à saisir</small>') + '</td><td>' + datePill(x.vm) + '</td><td>' + datePill(x.carte) + '</td><td class="rbtn"><button class="ib" title="Modifier" data-a="fleetnew" data-kind="drv" data-k="' + k + '">✏️</button><button class="ib del" title="Supprimer" data-a="fleetdel" data-kind="drv" data-k="' + k + '">🗑</button></td></tr>'; }).join('') + '</table></div>' + fleetOff('drv') + '</div></div>' +
    '<p class="note">Prévu au lot 3. Dans cette maquette, dates, compteurs et intervalles sont fictifs.</p>';
  return h;
}

function entCard() {
  return '<div class="card" style="margin-top:14px"><div class="row"><h3 style="margin:0">🛠️ Entretien au kilométrage</h3><span class="sp"></span><button class="btn s" data-a="kmsim">🛰️ Simuler une semaine de km Quartix</button></div>' +
    '<div class="row" style="margin:8px 0">' + ENT_TYPES.map(function (e) { return '<label>' + e[1] + ' tous les <input type="number" step="1000" min="1000" style="width:100px" value="' + entEvery(e[0]) + '" data-f="entevery" data-k="' + e[0] + '"> km</label>'; }).join(' ') + '</div>' +
    '<div class="tscroll"><table><tr><th>Véhicule</th><th>Compteur</th>' + ENT_TYPES.map(function (e) { return '<th>' + e[1] + '</th>'; }).join('') + '</tr>' +
    act(VEH).map(function (k) { var v = VEH[k]; return '<tr><td><b>' + esc(v.immat) + '</b><br><small>' + esc(v.nom) + '</small></td><td><b>' + kmTxt(v.km) + '</b></td>' + ENT_TYPES.map(function (e) {
      var l = entLeft(v, e[0]), p = Math.max(0, Math.min(100, Math.round((v.km - v.ent[e[0]]) / entEvery(e[0]) * 100)));
      return '<td><div class="entb"><i class="' + (l < 0 ? 'r' : l < 2000 ? 'o' : '') + '" style="width:' + p + '%"></i></div><small>' + (l < 0 ? '<b style="color:var(--bord)">dépassé de ' + kmTxt(-l) + '</b>' : 'reste ' + kmTxt(l)) + '</small> <button class="btn s" data-a="entdone" data-k="' + k + '" data-f="' + e[0] + '">Fait</button></td>'; }).join('') + '</tr>'; }).join('') +
    '</table></div><p class="note">Zoé saisit le compteur une fois, puis Quartix ajoute les km de chaque trajet (option API à activer). Les intervalles se règlent ici, selon le carnet du constructeur.</p></div>';
}
function fleetOff(kind) {
  var O = kind === 'veh' ? VEH : DRIVERS, L = Object.keys(O).filter(function (k) { return O[k].off; });
  return L.length ? '<p class="muted" style="margin-bottom:0">🗄️ Supprimés (historique des courses conservé) : ' + L.map(function (k) { return esc(kind === 'veh' ? O[k].immat : O[k].nom) + ' <button class="btn s" data-a="fleetback" data-kind="' + kind + '" data-k="' + k + '">Restaurer</button>'; }).join(' ') + '</p>' : '';
}
function fleetModal(kind, k) {
  var O = kind === 'veh' ? VEH : DRIVERS, x = k ? O[k] : null;
  var fi = function (id, lab, val, type) { return '<label>' + lab + '<input id="fl-' + id + '" type="' + (type || 'text') + '" value="' + esc(val == null ? '' : val) + '"></label>'; };
  var body = kind === 'veh'
    ? fi('immat', '🔢 Immatriculation', x ? x.immat : 'AA-000-AA') + '<label>🚚 Type<select id="fl-type">' + [['T1', 'Fourgon 12 m³'], ['T2', 'Porteur 20 m³ hayon'], ['FR', 'Frigorifique 20 m³']].map(function (t) { return '<option value="' + t[0] + '"' + (x && x.type === t[0] ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('') + '</select></label>' +
      fi('nom', '🏷️ Nom affiché', x ? x.nom : 'Porteur 20 m³ hayon') + '<label>☢️ Équipé ADR<select id="fl-adr"><option value="">non</option><option value="1"' + (x && x.adr ? ' selected' : '') + '>oui</option></select></label>' +
      fi('ct', '🔧 Contrôle technique', x ? x.ct : '2027-06-30', 'date') + fi('assur', '🛡️ Fin d’assurance', x ? x.assur : '', 'date') + fi('km', '🔢 Compteur (km)', x ? x.km : 0, 'number') + fi('chrono', '⏱️ Chronotachygraphe (vide si moins de 3,5 t)', x ? x.chrono : '', 'date')
    : fi('nom', '👤 Nom', x ? x.nom : 'Nouveau chauffeur') + '<label>☢️ Certifié ADR<select id="fl-adr"><option value="">non</option><option value="1"' + (x && x.adr ? ' selected' : '') + '>oui</option></select></label>' +
      fi('permis', '🪪 Permis de conduire', x ? x.permis : '', 'date') + fi('vm', '🩺 Visite médicale', x ? x.vm : '2027-09-30', 'date') + fi('carte', '💳 Carte conducteur', x ? x.carte : '2028-01-31', 'date') + fi('adrExp', '☢️ Fin du certificat ADR', x ? x.adrExp : '', 'date');
  ui.modal = '<h3>' + (k ? '✏️ Modifier ' : '＋ Ajouter ') + (kind === 'veh' ? 'un véhicule' : 'un chauffeur') + '</h3><div class="grid g2 slotf">' + body + '</div><div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn" data-a="closemodal">Annuler</button><button class="btn p" data-a="fleetsave" data-kind="' + kind + '" data-k="' + (k || '') + '">Enregistrer</button></div>';
  render();
}
function priceStep(r, big) {
  return '<div class="pstep' + (big ? ' big' : '') + '"><button class="pa" data-a="price" data-id="' + r.id + '" data-d="-5" title="Baisser de 5 €">▼</button><label><small>Prix proposé HT</small><span><input type="number" step="5" min="0" inputmode="numeric" value="' + r.price + '" data-f="rprice" data-id="' + r.id + '"> €</span></label><button class="pa" data-a="price" data-id="' + r.id + '" data-d="5" title="Augmenter de 5 €">▲</button></div>';
}

/* Aide : questions-réponses (sans IA, gratuit) */
var FAQ = [
  [['coller', 'whatsapp', 'message', 'collé', 'copier'], '💬 Coller un message WhatsApp', 'Cotations › cadre bleu en haut. ① Tapez le nom du client dans la barre de recherche et choisissez-le. ② Collez le message. ③ « Lire et chiffrer » : la demande est créée et le chiffrage s’ouvre à droite. La zone se vide ensuite.', '#/exploitation/demandes'],
  [['client', 'trouver', 'recherche', 'contact', 'numéro'], '🏢 Choisir le client', 'Dans le cadre « Collez ici », tapez quelques lettres du nom, du prénom du contact ou du numéro : la liste se filtre, touchez le bon client. Un client manquant s’ajoute dans Paramètres › Grilles clients.', '#/exploitation/demandes'],
  [['prix', 'flèche', 'augmenter', 'baisser', 'modifier le prix'], '💶 Changer le prix', 'Dans le chiffrage, ▲ et ▼ changent le prix de 5 €. Vous pouvez aussi taper le montant. « Grille » et « Conseillé » remettent le prix calculé.', '#/exploitation/demandes'],
  [['plancher', 'marge', 'rentable', 'perte', 'coût de revient'], '🔻 Prix plancher et marge', 'Prix plancher = ce que la course coûte (gazole, chauffeur, véhicule, structure). En dessous, vous perdez de l’argent. Prix conseillé = plancher + la marge cible (20 % par défaut, réglable dans Paramètres).', '#/exploitation/parametres'],
  [['envoyer', 'offre', 'répondre', 'devis'], '📤 Envoyer l’offre', 'Bouton « Envoyer l’offre dans la conversation WhatsApp » : le message est prêt, la conversation du client s’ouvre, Pascal appuie sur Envoyer.', '#/exploitation/demandes'],
  [['accusé', 'absence', 'réception', 'automatique'], '🤖 Accusé de réception', 'C’est le message d’absence de WhatsApp Business réglé sur « Toujours » : il part tout seul à chaque client qui écrit. Son texte se modifie dans Paramètres › Messages WhatsApp.', '#/exploitation/parametres'],
  [['historique', 'conversation', 'ancien'], '📜 Historique', 'L’outil garde seulement le dernier échange avec chaque client. L’historique complet reste dans WhatsApp sur le téléphone de Pascal.', '#/exploitation/demandes'],
  [['planning', 'glisser', 'déplacer', 'créneau', 'livreur', 'affecter'], '🗓️ Planning', 'Glissez une course vers un autre livreur ou une autre heure. « ＋ Créer un créneau » ou un double-clic sur une ligne vide crée une course.', '#/exploitation/planning'],
  [['facture', 'facturation', 'contrôler', 'bloquée', 'tableur', 'liste'], '🧾 Facturation', 'Vue ☰ Liste (comme un tableur : filtres, recherche, tri par colonne) ou ▦ Cartes (détail CMR, photos, attente). Une course passe en facture seulement si prix, CMR et client sont là.', '#/exploitation/facturation'],
  [['relance', 'retard', 'règlement', 'payé', 'impayé', 'pointer'], '📨 Règlements et relances', 'Facturation › filtre Règlements ou Relances. « Pointer » marque une facture payée. Les relances partent à J+30 et J+45 si l’option est cochée.', '#/exploitation/facturation'],
  [['cmr', 'scan', 'archive'], '📎 CMR', 'Le livreur scanne la CMR tamponnée sur place, Zoé facture sans attendre le papier. Toutes les CMR sont classées par client et par mois dans Archives CMR.', '#/exploitation/archives'],
  [['camion', 'véhicule', 'chauffeur', 'parc', 'ajouter un', 'supprimer', 'contrôle technique'], '🚚 Parc', 'Parc et échéances : ＋ pour ajouter un véhicule ou un chauffeur, ✏️ pour modifier, 🗑 pour supprimer (restaurable). Les alertes (contrôle technique, assurance, permis, visite médicale) arrivent 30 jours avant, l’entretien 2 000 km avant.', '#/exploitation/parc'],
  [['heure', 'pointage', 'mobilic', 'livret', 'quartix', 'géoloc', 'paie'], '⏱️ Heures et suivi', 'Le chauffeur touche « Je commence / Pause / Fin » dans son espace. Chaque soir, l’outil compare avec les trajets Quartix : vert si l’écart est sous 15 min, sinon Zoé vérifie. Option A = livret papier, option B = Mobilic. Export paie en un clic.', '#/exploitation/heures'],
  [['paramètre', 'grille', 'gazole', 'leasing', 'structure', 'coût'], '⚙️ Paramètres', 'Chaque bloc a ＋ Ajouter, ⧉ Dupliquer (sur le modèle de la ligne) et 🗑 Supprimer. Les prix plancher se recalculent tout de suite.', '#/exploitation/parametres'],
  [['rentabilité', 'période', 'chiffre', 'ca '], '📈 Rentabilité', 'Choisissez la période en haut. Cliquez sur un client ou un indicateur pour voir ses courses : date, trajet, km, prix, coût, marge.', '#/exploitation/tableau'],
  [['indicateur', 'accueil', 'kpi'], '📊 Indicateurs', 'Accueil : cliquez un indicateur pour le détail, ✕ pour le retirer, « ＋ Ajouter un indicateur » pour en choisir un autre.', '#/exploitation/jour'],
  [['zoé', 'zoe', 'seule', 'délégation', 'remplacer'], '🤝 Zoé seule', 'Zoé peut envoyer un devis sans Pascal si la marge est au moins de 15 % et le prix au plus 800 € (réglable dans Paramètres › Prix et marge). Sinon l’outil demande l’accord de Pascal.', '#/exploitation/parametres'],
  [['mail', 'email', 'pdf', 'ordre'], '📧 Mails et PDF', 'Les mails des clients connus arrivent dans Cotations avec leur PDF. Un expéditeur inconnu va dans « À classer » : Zoé le rattache une fois.', '#/exploitation/demandes']
];
function helpFind(q) {
  q = q.toLowerCase(); var best = null, sc = 0;
  FAQ.forEach(function (f) { var n = f[0].filter(function (w) { return q.indexOf(w) >= 0; }).length + (q.indexOf(f[1].toLowerCase().replace(/^[^a-zà-ü]+/, '')) >= 0 ? 2 : 0); if (n > sc) { sc = n; best = f; } });
  return best;
}
function helpAsk(q) {
  q = (q || '').trim(); if (!q) return;
  var f = FAQ.filter(function (x) { return x[1] === q; })[0] || helpFind(q);
  ui.helpLog.push(['u', q.replace(/^[^\wÀ-ü]+\s*/, '')]);
  ui.helpLog.push(f ? ['b', '<b>' + f[1] + '</b><br>' + esc(f[2]) + ' <a href="' + f[3] + '">Y aller ›</a>'] : ['b', 'Je n’ai pas trouvé. Essayez avec un mot simple (prix, facture, planning, client, CMR…) ou touchez un sujet ci-dessous. Sinon, appelez Ahmed.']);
  render(); var i = document.getElementById('help-q'); if (i) i.focus(); var l = document.querySelector('.hlog'); if (l) l.scrollTop = l.scrollHeight;
}
function helpPanel() {
  return '<div class="helpp"><div class="hh"><b>❓ Aide Best Express</b><span class="sp"></span><button data-a="help" title="Fermer">✕</button></div><div class="hlog">' +
    ui.helpLog.map(function (m) { return '<div class="hm ' + m[0] + '">' + (m[0] === 'u' ? esc(m[1]) : m[1]) + '</div>'; }).join('') + '</div>' +
    '<div class="hchips">' + FAQ.slice(0, 9).map(function (f) { return '<button data-a="helpask" data-q="' + esc(f[1]) + '">' + f[1] + '</button>'; }).join('') + '</div>' +
    '<div class="hin"><input id="help-q" placeholder="Posez votre question…"><button class="btn p s" data-a="helpask">Envoyer</button></div></div>';
}

/* ----- Démo animée : le parcours d'une course de bout en bout ----- */
var FILM = [
  ['💬', 'La demande arrive sur WhatsApp', 'Julie écrit à Pascal. L’accusé de réception part tout seul. Pascal appuie longuement sur le message et le copie (ou le partage vers Best Express).', '#/exploitation/demandes'],
  ['⚡', 'Pascal colle, l’outil chiffre, le camion est choisi', 'Il choisit le client, colle le message : l’outil lit le trajet et calcule prix plancher et prix conseillé. Pascal choisit le camion (immatriculation obligatoire pour le client), le chauffeur peut attendre.', '#/exploitation/demandes'],
  ['📤', 'L’offre part, le client dit OK', 'L’offre part dans la conversation de Julie avec l’immatriculation. Julie dit OK : Pascal touche « Le client a dit OK », la course entre au planning en provisoire.', '#/exploitation/demandes'],
  ['📧', 'L’IA lit l’ordre et enregistre toute la course', 'Le mail de Julie arrive avec l’ordre d’affrètement. L’IA le lit, remplit toute la fiche de la course et la compare au devis. La course passe de « provisoire » à « à valider ». Zoé ne saisit rien.', '#/exploitation/demandes'],
  ['🗓️', 'Le planning et ses statuts', 'Chaque course a un statut visible : provisoire, à valider, validée, mission envoyée. Pascal valide le planning du soir : les missions partent aux chauffeurs, la confirmation au client.', '#/exploitation/planning'],
  ['📦', 'Au chargement', 'Le chauffeur avance sa mission étape par étape : en route, arrivé, attente horodatée, chargé. Le client voit « Chargé » pour sa seule course.', '#/livreur/mehdi'],
  ['🚚', 'À la livraison', 'En route, arrivé, livré, CMR tamponnée photographiée, signature. Le client voit « Livré » et reçoit sa CMR.', '#/livreur/mehdi'],
  ['🧾', 'Documents et facture', 'La CMR est archivée et envoyée au client. La course passe en facturation : la facture part en fin de mois, le relevé bancaire pointe le règlement.', '#/exploitation/facturation']
];
function fx(d, html, cls) { return '<div class="fx ' + (cls || '') + '" style="animation-delay:' + d + 's">' + html + '</div>'; }
function fphone(title, body, sub) { return '<div class="fphone"><div class="fpt"><span>9:31</span><span>📶 🔋</span></div><div class="fwah"><span class="av">' + title[0] + '</span><div><b>' + title + '</b><small>' + (sub || 'en ligne') + '</small></div></div><div class="fwab">' + body + '</div></div>'; }
function fwin(title, body) { return '<div class="fwin"><div class="fwt"><i></i><i></i><i></i><span>' + title + '</span></div><div class="fwb">' + body + '</div></div>'; }
function fst(k) { var L = { prov: ['🟡', 'Provisoire'], val: ['🔵', 'À valider'], ok: ['🟢', 'Validée'], env: ['✅', 'Mission envoyée'] }[k]; return '<span class="fst ' + k + '">' + L[0] + ' ' + L[1] + '</span>'; }
function filmScene(i) {
  var msg = 'Salut Pascal, jeudi matin 8 palettes du port de Rouen vers Rennes. Tu peux me faire ton meilleur prix ? Julie';
  if (i === 0) return '<div class="fscene">' + fphone('Julie · Nord Affrètement',
    fx(0.4, '<div class="wb in">' + msg + '<small>09:31</small></div>', 'pop') +
    fx(1.8, '<div class="wb out auto">🤖 Bonjour et merci pour votre message ! Nous revenons vers vous très vite. Pour aller plus vite : formulaire en ligne, 2 minutes.<small>09:31 ✓✓ · automatique</small></div>', 'pop') +
    fx(3.4, '<div class="wmenu"><div>↩️ Répondre</div><div class="hot">📋 Copier</div><div>➡️ Transférer</div><div class="hot2">📤 Partager › Best Express</div></div>', 'pop')) +
    '<div class="fside">' + fx(0.8, '<div class="fstep">📲 Le message arrive sur le WhatsApp de Pascal</div>') + fx(2.0, '<div class="fstep">🤖 L’accusé de réception part tout seul</div>') + fx(3.6, '<div class="fstep">👆 Appui long : <b>Copier</b>, ou <b>Partager vers Best Express</b></div>') + fx(5, '<div class="fbig">Temps pour Pascal : 3 secondes</div>') + '</div></div>';
  if (i === 1) return '<div class="fscene">' + fwin('Best Express › Cotations',
    '<div class="fgrid"><div><div class="flab">🏢 ① Client</div>' + fx(0.5, '<span class="pick">✅ Nord Affrètement Services · Julie</span>') + '<div class="flab">💬 ② Message collé</div>' + fx(1.2, '<div class="fpaste">' + msg + '</div>') +
    fx(2, '<span class="fbtn pulse">⚡ ③ Lire et chiffrer</span>') + fx(2.7, '<div class="ffacts">⬆ Rouen, port · ⬇ Rennes · 📦 8 palettes · 🕒 Jeudi matin · 🚚 Porteur 20 m³ · 460 km</div>') +
    fx(5.6, '<div class="fassign"><b>🪪 ④ Camion annoncé au client</b><div>🚚 <b>EF-456-GH</b> · Porteur 20 m³ hayon ★ <span class="req">obligatoire</span></div><div>👤 Chauffeur : <i>à préciser plus tard</i> <span class="opt">facultatif</span></div></div>', 'pop') + '</div>' +
    '<div class="fquote">' + fx(3.1, '<b>Coût de revient</b>') + fx(3.3, '<div class="fl"><span>⛽ Gazole, AdBlue, pneus, entretien</span><span>155 €</span></div>') + fx(3.5, '<div class="fl"><span>👤 Chauffeur (8 h)</span><span>222 €</span></div>') + fx(3.7, '<div class="fl"><span>🚚 Véhicule</span><span>60 €</span></div>') + fx(3.9, '<div class="fl"><span>🏢 Structure</span><span>31 €</span></div>') +
    fx(4.3, '<div class="fkpis"><div class="r">🔻 Plancher<b>468 €</b></div><div class="g">🎯 Conseillé<b>585 €</b></div></div>') + fx(4.9, '<div class="fprice"><span>▼</span><b>585 €</b><span>▲</span></div><div class="fmarge">Marge 117 € (20 %) ✅</div>') + fx(6.6, '<span class="fbtn wa pulse">💬 Envoyer l’offre dans WhatsApp</span>') + '</div></div>') + '</div>';
  if (i === 2) return '<div class="fscene">' + fphone('Julie · Nord Affrètement',
    '<div class="wb in">' + msg + '<small>09:31</small></div>' + fx(0.6, '<div class="wb out">Bonjour Julie, voici notre proposition pour jeudi matin :<br>🚚 Porteur 20 m³ avec hayon, immatriculé <b>EF-456-GH</b><br>📦 8 palettes · Rouen, port → Rennes<br>💶 585 € HT, 30 min d’attente incluses<small>09:36 ✓✓</small></div>', 'pop') +
    fx(2.2, '<div class="wb in">Ok c’est bon 👍 je t’envoie l’ordre par mail avec l’immat<small>09:39</small></div>', 'pop')) +
    '<div class="fside">' + fx(0.8, '<div class="fstep">📤 L’offre part avec l’<b>immatriculation</b> demandée par le client</div>') + fx(2.6, '<div class="fstep">👆 Pascal touche <b>« ✅ Le client a dit OK »</b></div>') +
    fx(3.4, '<div class="fcard"><b>NA-2290 · Rouen → Rennes</b><br>jeudi 6h00 · EF-456-GH · chauffeur à choisir<br>' + fst('prov') + ' <small>en attente de l’ordre par mail</small></div>', 'pop') + fx(4.6, '<div class="fbig">Le camion est réservé tout de suite</div>') + '</div></div>';
  if (i === 3) return '<div class="fscene">' + fwin('Boîte mail de Pascal › lue par l’IA de l’outil',
    fx(0.3, '<div class="fmail"><b>📧 Nord Affrètement Services</b> · Ordre d’affrètement N° NA-2290 <span class="pdf">📎 ordre_NA-2290.pdf</span></div>', 'pop') +
    '<div class="fgrid"><div>' + fx(0.9, '<div class="fpdf"><b>ORDRE D’AFFRÈTEMENT</b><br>N° NA-2290 · réf. client OT-55812<br>Chargement : Rouen, port, hangar 12<br>Jeudi 17/12 · 6h00 · M. Durand<br>Livraison : Rennes, ZI Sud-Est<br>Jeudi 17/12 avant 12h · quai 4<br>8 palettes · 4,2 t · hayon<br>Véhicule : EF-456-GH<br>Prix convenu : 585 € HT</div>') + fx(5.8, '<div class="fbig">Saisie par Zoé : 0 min</div>') + '</div><div><div class="ffiche"><div class="fh">🤖 Fiche de la course remplie toute seule</div>' +
    [['🔖 Réf. client', 'OT-55812'], ['⬆ Chargement', 'Rouen, port, hangar 12 · jeu. 6h00'], ['👤 Contact chargement', 'M. Durand'], ['⬇ Livraison', 'Rennes, ZI Sud-Est, quai 4 · avant 12h'], ['📦 Marchandise', '8 palettes · 4,2 t'], ['⚠️ Consignes', 'hayon obligatoire'], ['🚚 Camion', 'EF-456-GH = offre ✅'], ['💶 Prix', '585 € HT = devis ✅']].map(function (t, k) { return fx(1.6 + k * 0.38, '<div class="ffl"><span>' + t[0] + '</span><b>' + t[1] + '</b></div>'); }).join('') + '</div>' +
    fx(4.9, '<div class="fdone">🔗 Rattachée au devis WA-1 · ' + fst('prov') + ' → ' + fst('val') + '</div>', 'pop') + '</div></div>') + '</div>';
  if (i === 4) { var G = [['Julien', [['NA-2290 · Rouen → Rennes', 7, 48, 'val', 'ok']]], ['Sofiane', [['TN-0418', 10, 35, 'ok']]], ['Yanis', [['SF-5530', 45, 30, 'ok'], ['RL-7801', 80, 15, 'prov']]], ['Thomas', [['AM-7712', 20, 40, 'val', 'ok']]]];
    return '<div class="fscene">' + fwin('Best Express › Planning de demain',
    '<div class="flegend">' + fst('prov') + fst('val') + fst('ok') + fst('env') + '</div><div class="fgantt">' + G.map(function (g) { return '<div class="fgl"><span>' + g[0] + '</span><div class="fgb">' + g[1].map(function (b) { return '<i class="st-' + b[3] + (b[4] ? ' flip' : '') + '" style="left:' + b[1] + '%;width:' + b[2] + '%">' + b[0] + '</i>'; }).join('') + '</div></div>'; }).join('') + '<div class="fhours"><span>5h</span><span>8h</span><span>11h</span><span>14h</span><span>17h</span><span>20h</span></div></div>' +
    fx(1.2, '<div class="fstep">👀 Pascal voit d’un coup d’œil : 🟡 attend l’ordre, 🔵 ordre reçu à vérifier, 🟢 prête</div>') + fx(2.4, '<span class="fbtn pulse">✅ Valider le planning et envoyer les missions</span>') +
    '<div class="fgrid">' + fx(3.4, '<div class="wb out">📲 À Julien : jeudi 6h00 · NA-2290 · Rouen, port, hangar 12 → Rennes, ZI Sud-Est · EF-456-GH ' + fst('env') + '</div>', 'pop') + fx(4.2, '<div class="wb out">📧 À Julie : chauffeur Julien, camion EF-456-GH, chargement 6h00</div>', 'pop') + '</div>') + '</div>'; }
  var TL = function (rows, d0) { return '<div class="ftl">' + rows.map(function (r, k) { return fx(d0 + k * 0.7, '<div class="ftli ' + (r[2] || '') + '"><i></i><span class="h">' + r[0] + '</span><span>' + r[1] + '</span></div>'); }).join('') + '</div>'; };
  if (i === 5) return '<div class="fscene">' + fphone('Mission · Julien',
    '<div class="fmis"><b>NA-2290 · jeudi 17/12</b><br>⬆ Rouen, port, hangar 12 · 6h00<br>⬇ Rennes, ZI Sud-Est, quai 4</div>' + TL([['5h20', '✅ Mission lue'], ['5h25', '🚚 En route vers le chargement'], ['5h55', '📍 Arrivé au chargement'], ['6h00', '⏱️ Attente horodatée…', 'w'], ['6h12', '📦 Chargé · 8 palettes · photo'], ['6h13', '➡️ Départ vers la livraison']], 0.4), 'chauffeur') +
    '<div class="fside">' + fx(1.2, '<div class="fstep">👆 Un gros bouton à chaque étape, rien à écrire</div>') + fx(3.2, '<div class="fstep">⏱️ L’attente au chargement est horodatée : facturable au client au-delà de 30 min</div>') + fx(4.4, '<div class="fnotif">🔔 Best Express · <b>NA-2290 chargée à 6h12</b></div>', 'pop') + fx(5.2, '<div class="fbig">Le client voit seulement sa course</div>') + '</div></div>';
  if (i === 6) return '<div class="fscene">' + fphone('Mission · Julien',
    '<div class="fmis"><b>NA-2290 · jeudi 17/12</b><br>⬇ Rennes, ZI Sud-Est, quai 4 · avant 12h</div>' + TL([['6h13', '🚚 En route vers la livraison'], ['10h35', '📍 Arrivé à la livraison'], ['10h48', '✅ Livré · aucune réserve'], ['10h49', '📷 CMR tamponnée photographiée', 'flash'], ['10h50', '✍️ Signature du destinataire'], ['11h00', '🏁 Course terminée · retour dépôt']], 0.4), 'chauffeur') +
    '<div class="fside">' + fx(1.6, '<div class="fnotif">🔔 Best Express · <b>Livré à 10h48</b> · CMR disponible</div>', 'pop') + fx(3, '<div class="fstep">📎 La CMR arrive chez Zoé tout de suite</div>') + fx(4.4, '<div class="fbig">Zoé n’attend plus le retour du papier</div>') + '</div></div>';
  return '<div class="fscene">' + fwin('Best Express › Facturation',
    '<div class="fgrid"><div>' + fx(0.4, '<div class="fok">📎 CMR archivée : Nord Affrètement › décembre › NA-2290</div>') + fx(1, '<div class="fok">📧 CMR envoyée à Julie</div>') + fx(1.6, '<div class="fok">🔎 Contrôle : prix ✓ CMR ✓ client ✓ → prête à facturer</div>') + fx(2.4, '<div class="fok">🧾 Facture de fin de mois 2026-362 · modèle identique à Dashdoc</div>') + fx(3.2, '<div class="fok">🏦 Relevé bancaire importé : règlement pointé tout seul</div>') + '</div>' +
    fx(2.2, '<div class="finv"><b>Facture n° 2026-362</b><br>Nord Affrètement Services<br>Transport NA-2290 · Rouen → Rennes<div class="fl"><span>Total HT</span><span>585,00 €</span></div><div class="fl"><span>TVA 20 %</span><span>117,00 €</span></div><div class="fl"><b>Total TTC</b><b>702,00 €</b></div></div>', 'pop') + '</div>' +
    fx(4, '<div class="fend">⏱️ Gestion d’une course : <s>25 min</s> → <b>7 min</b></div>', 'pop')) + '</div>';
}
var FILM_T = null;
function viewFilm() {
  var i = Math.max(0, Math.min(FILM.length - 1, ui.fi || 0)), F = FILM[i];
  clearTimeout(FILM_T); if (ui.fplay && !ui.fpause && i < FILM.length - 1) FILM_T = setTimeout(function () { if (route().space === 'film' && ui.fplay && !ui.fpause) { ui.fi = i + 1; render(); } }, 9000);
  return '<div class="film' + (ui.fpause ? ' paused' : '') + '"><div class="fhead"><div class="fsteps">' + FILM.map(function (f, k) { return '<button class="fsb ' + (k === i ? 'on' : k < i ? 'past' : '') + '" data-a="fgo" data-i="' + k + '"><span class="n">' + (k < i ? '✓' : k + 1) + '</span><span class="t">' + f[0] + ' ' + esc(f[1]) + '</span></button>'; }).join('<i class="fsep"></i>') + '</div></div>' +
    '<div class="fctl"><button class="btn ' + (ui.fpause ? 'p' : '') + '" data-a="fpause">' + (ui.fpause ? '▶ Reprendre' : '⏸ Pause') + '</button><label class="muted"><input type="checkbox" data-f="fauto"' + (ui.fplay ? ' checked' : '') + '> Passer seul à l’étape suivante (9 s)</label><button class="btn s" data-a="fgo" data-i="' + i + '">↻ Rejouer l’étape</button><span class="sp"></span><small class="muted">Barre d’espace = pause · flèches ← → = étapes</small><a class="btn s" href="#/exploitation/jour">✕ Quitter</a></div>' +
    '<div class="ftitle"><span class="fnum">' + (i + 1) + '/' + FILM.length + '</span><div><h2>' + F[0] + ' ' + F[1] + '</h2><p>' + F[2] + '</p></div></div>' +
    '<div class="fstage" data-k="' + i + '-' + (ui.fk || 0) + '">' + filmScene(i) + '</div>' +
    '<div class="fnav"><button class="btn" data-a="fgo" data-i="' + (i - 1) + '"' + (i ? '' : ' disabled') + '>← Précédent</button><a class="muted" href="' + F[3] + '">Voir cet écran dans l’outil ›</a>' + (i < FILM.length - 1 ? '<button class="btn p" data-a="fgo" data-i="' + (i + 1) + '">Suivant →</button>' : '<a class="btn p" href="#/exploitation/jour">Terminer</a>') + '</div>' +
    '<div class="fbar"><i style="width:' + ((i + 1) / FILM.length * 100) + '%"></i></div></div>';
}

/* Tableau de bord (rapports simplifiés) */
var MONTH = { sf: [31, 10850, 6020], tn: [26, 7300, 3880], cv: [18, 6180, 2690], am: [22, 4620, 4200], na: [15, 3750, 2580], ec: [11, 2530, 1210], rl: [9, 3510, 1350], pm: [21, 8930, 3790] };
var HIST = null;
function histCourses() {
  if (HIST) return HIST;
  var PL = ['Rouen, port', 'Le Havre, port 2000', 'Évreux, ZI n°2', 'Caen, ZI Mondeville', 'Elbeuf, ZA du Cléon', 'Dieppe, quai', 'Lisieux, ZA', 'Vernon, Douers', 'Beauvais, ZA', 'Rennes, ZI Sud-Est', 'Roissy, zone cargo', 'Alençon, ZI Nord'];
  HIST = [];
  Object.keys(MONTH).forEach(function (k, ci) {
    var m = MONTH[k], n = m[0];
    for (var i = 0; i < n; i++) {
      var d = 1 + ((i * 7 + ci * 3) % 15), w = 0.85 + ((i * 13 + ci) % 7) * 0.05;
      HIST.push({ id: k.toUpperCase() + '-' + (5400 + ci * 40 + i), cli: k, day: d, from: PL[(i + ci) % PL.length], to: PL[(i * 3 + ci + 5) % PL.length], km: Math.round(m[2] / n * w), price: Math.round(m[1] / n * w / 5) * 5, veh: ci % 4 === 2 ? 'FR' : i % 3 === 0 ? 'T1' : 'T2' });
    }
  });
  return HIST;
}
function dayOf(v) { return v ? Number(v.split('-')[2]) : null; }
function vehUse(d0, d1) {
  var V = act(VEH), byT = {}, use = {}, days = 0;
  for (var d = d0; d <= d1; d++) { var wd = new Date(2026, 11, d).getDay(); if (wd && wd < 6) days++; }
  V.forEach(function (k) { var t = VEH[k].type; (byT[t] = byT[t] || []).push(k); use[k] = { k: k, h: 0, n: 0, km: 0 }; });
  histCourses().filter(function (c) { return c.day >= d0 && c.day <= d1; }).forEach(function (c, j) {
    var L = byT[c.veh] || byT.T2 || V; if (!L || !L.length) return;
    var hh2 = c.km / S.params.vitesse + S.params.manut, cap0 = Math.max(1, days) * 10 * 0.92;
    // Pascal remplit d'abord les mêmes camions (comme dans la réalité) : les derniers restent au dépôt
    var k = L.filter(function (x) { return use[x].h + hh2 <= cap0; })[0] || L.slice().sort(function (x, y) { return use[x].h - use[y].h; })[0];
    use[k].h += hh2; use[k].n++; use[k].km += c.km;
  });
  var cap = Math.max(1, days) * 10;
  return V.map(function (k) { var u = use[k]; u.pct = Math.round(u.h / cap * 100); u.cap = cap; u.fixe = vehFixeMois(VEH[k].type) * (Math.max(1, days) / 21); return u; }).sort(function (a, b) { return b.pct - a.pct; });
}
function levers(d0, d1) {
  var L = histCourses().filter(function (c) { return c.day >= d0 && c.day <= d1 && CLIENTS[c.cli]; });
  L.forEach(function (c) { c.cost = costOf(c.km, c.veh).total; c.marge = c.price - c.cost; });
  var loss = L.filter(function (c) { return c.marge < 0; }), lossE = loss.reduce(function (a, c) { return a - c.marge; }, 0);
  var by = {}; L.forEach(function (c) { var r = by[c.cli] = by[c.cli] || { k: c.cli, ca: 0, km: 0, cost: 0 }; r.ca += c.price; r.km += c.km; r.cost += c.cost; });
  var under = Object.keys(by).map(function (k) { var r = by[k]; r.ekm = r.ca / r.km; r.ckm = r.cost / r.km; r.gap = Math.max(0, r.cost * (1 + S.params.marge / 100) - r.ca); return r; }).filter(function (r) { return r.ca < r.cost * (1 + S.params.marge / 100) * 0.9; }).sort(function (a, b) { return b.gap - a.gap; });
  var nb = S.courses.filter(function (c) { return c.bill === 'bloquee' || (c.bill && c.price == null); }), nbE = nb.reduce(function (a, c) { return a + (c.price != null ? c.price : Math.round(gridPrice(c.cli || 'sf', c.km || 150).total)); }, 0);
  var wait = S.courses.filter(function (c) { return waitFee(c) > 0; }), waitE = wait.reduce(function (a, c) { return a + waitFee(c); }, 0);
  var noGaz = Object.keys(by).filter(function (k) { return !CLIENTS[k].gaz; }), gazE = noGaz.reduce(function (a, k) { return a + by[k].ca * gazPct() / 100; }, 0);
  var U = vehUse(d0, d1), dorm = U.filter(function (u) { return u.pct < 35; }), avg = U.length ? Math.round(U.reduce(function (a, u) { return a + u.pct; }, 0) / U.length) : 0;
  return [
    { k: 'plancher', ico: '🔻', t: 'Courses sous le prix plancher', v: loss.length + ' course' + (loss.length > 1 ? 's' : ''), e: lossE, s: loss.length ? 'r' : 'g', obj: 'Objectif : 0', why: 'Le prix ne couvre pas le coût de la course (gazole, chauffeur, camion, structure).', act: 'L’outil bloque sous le plancher et demande l’accord de Pascal.', list: loss },
    { k: 'souspaye', ico: '🏢', t: 'Clients sous-payés', v: under.length + ' client' + (under.length > 1 ? 's' : ''), e: under.reduce(function (a, r) { return a + r.gap; }, 0), s: under.length ? 'o' : 'g', obj: 'Objectif : marge ≥ ' + S.params.marge + ' % par client', why: 'Leur prix au km est trop bas par rapport au coût de revient.', act: 'Renégocier la grille ou appliquer la surcharge gazole à ces clients.', under: under },
    { k: 'nonfact', ico: '🧾', t: 'Courses pas encore facturables', v: nb.length + ' course' + (nb.length > 1 ? 's' : ''), e: nbE, s: nb.length ? 'r' : 'g', obj: 'Objectif : 0 à la fin du mois', why: 'Prix manquant, CMR manquante ou client à rattacher : sans contrôle, elles risquent de ne jamais être facturées.', act: 'Facturation › filtre Bloquées.', go: '#/exploitation/facturation' },
    { k: 'attente', ico: '⏱️', t: 'Attente sur site facturable', v: wait.length + ' course' + (wait.length > 1 ? 's' : ''), e: waitE, s: 'b', obj: 'Facturer au-delà de ' + S.params.franchise + ' min', why: 'Avant, l’attente n’était jamais facturée. Elle est maintenant horodatée par le chauffeur.', act: 'Ajoutée automatiquement sur la facture.' },
    { k: 'gazole', ico: '⛽', t: 'Surcharge gazole non appliquée', v: noGaz.length + ' client' + (noGaz.length > 1 ? 's' : ''), e: gazE, s: noGaz.length ? 'o' : 'g', obj: 'Indexer tous les clients', why: 'Le gazole a augmenté de ' + num(gazPct(), 1) + ' % (part carburant) depuis le prix de référence.', act: 'Paramètres › Grilles clients : cocher la surcharge.', go: '#/exploitation/parametres' },
    { k: 'camions', ico: '🚚', t: 'Utilisation des camions', v: avg + ' % en moyenne', e: dorm.reduce(function (a, u) { return a + u.fixe; }, 0), s: dorm.length ? 'o' : 'g', obj: 'Objectif : 60 % ou plus', why: dorm.length + ' camion' + (dorm.length > 1 ? 's' : '') + ' sous 35 % : ils coûtent leur leasing et leur assurance même à l’arrêt.', act: 'Mieux répartir les courses ou rendre un véhicule au prochain renouvellement.', use: U }
  ];
}
function leverCard(d0, d1) {
  var LV = levers(d0, d1), tot = LV.filter(function (l) { return l.k !== 'attente'; }).reduce(function (a, l) { return a + l.e; }, 0);
  return '<div class="card" style="margin-top:14px"><div class="row"><h3 style="margin:0">🎯 Leviers de rentabilité · du ' + d0 + ' au ' + d1 + ' décembre</h3><span class="sp"></span><span class="pill st-bord">≈ ' + eur(tot) + ' à aller chercher</span></div><p class="muted" style="margin-top:4px">Ce qui explique un résultat faible, et ce qu’on peut corriger. Cliquez sur un levier pour le détail.</p><div class="levs">' +
    LV.map(function (l) { return '<div class="lev ' + l.s + ' click" data-a="levdet" data-k="' + l.k + '"><div class="lh"><span class="li">' + l.ico + '</span><b>' + l.t + '</b></div><div class="lv">' + l.v + '</div><div class="le">' + (l.k === 'attente' ? '+ ' : l.k === 'camions' ? 'coût à l’arrêt ' : 'manque ') + eur(l.e) + '</div><small>' + esc(l.obj) + '</small></div>'; }).join('') + '</div></div>';
}
function leverModal(k) {
  var d0 = dayOf(ui.p0) || 1, d1 = dayOf(ui.p1) || 15, l = levers(d0, d1).filter(function (x) { return x.k === k; })[0], h = '';
  if (l.list) h = '<div class="tscroll" style="max-height:50vh"><table><tr><th>📅 Date</th><th>Course</th><th>Client</th><th>📍 Trajet</th><th>Km</th><th>💶 Prix</th><th>🔻 Plancher</th><th>Écart</th></tr>' + l.list.map(function (c) { return '<tr><td>' + c.day + '/12</td><td><b>' + c.id + '</b></td><td>' + CLIENTS[c.cli].nom + '</td><td>' + esc(c.from) + ' → ' + esc(c.to) + '</td><td>' + c.km + '</td><td>' + eur(c.price) + '</td><td>' + eur(c.cost) + '</td><td style="color:var(--bord);font-weight:700">' + eur(c.marge) + '</td></tr>'; }).join('') + '</table></div>';
  if (l.under) h = '<table><tr><th>Client</th><th>CA HT</th><th>€/km payé</th><th>Coût €/km</th><th>Manque pour ' + S.params.marge + ' % de marge</th></tr>' + l.under.map(function (r) { return '<tr><td><b>' + CLIENTS[r.k].nom + '</b></td><td>' + eur(r.ca) + '</td><td>' + num(r.ekm, 2) + '</td><td>' + num(r.ckm, 2) + '</td><td style="color:var(--bord);font-weight:700">' + eur(r.gap) + '</td></tr>'; }).join('') + '</table>';
  if (l.use) h = '<table><tr><th>Camion</th><th>Courses</th><th>Km</th><th style="width:40%">Temps utilisé (sur ' + l.use[0].cap + ' h ouvrées)</th><th>Coût fixe sur la période</th></tr>' + l.use.map(function (u) { var v = VEH[u.k]; return '<tr><td><b>' + (v.frigo ? '❄️ ' : v.type === 'T1' ? '🚐 ' : '🚚 ') + v.immat + '</b><br><small>' + v.nom + '</small></td><td>' + u.n + '</td><td>' + u.km + '</td><td><div class="ubar"><i class="' + (u.pct < 35 ? 'r' : u.pct < 60 ? 'o' : 'g') + '" style="width:' + Math.min(100, u.pct) + '%"></i></div><small>' + u.pct + ' %' + (u.pct < 35 ? ' · dormant' : '') + '</small></td><td>' + eur(u.fixe) + '</td></tr>'; }).join('') + '</table><p class="note">Temps utilisé = trajet + chargement et livraison, sur 10 h par jour ouvré. Dans le vrai outil : heures réelles remontées par les boîtiers des camions (lot 3).</p>';
  return '<h3>' + l.ico + ' ' + l.t + ' · ' + l.v + '</h3><div class="alert ' + (l.s === 'r' ? 'r' : l.s === 'o' ? 'o' : 'b') + '"><span><b>Pourquoi ça compte :</b> ' + esc(l.why) + '<br><b>Action :</b> ' + esc(l.act) + '</span></div>' + h +
    '<div class="row" style="margin-top:10px">' + (l.go ? '<a class="btn" href="' + l.go + '">Y aller ›</a>' : '') + '<span class="sp"></span><button class="btn" data-a="closemodal">Fermer</button></div>';
}
function exDash() {
  var d0 = dayOf(ui.p0) || 1, d1 = dayOf(ui.p1) || 15;
  var L = histCourses().filter(function (c) { return c.day >= d0 && c.day <= d1 && CLIENTS[c.cli]; });
  L.forEach(function (c) { c.cost = costOf(c.km, c.veh).total; c.marge = c.price - c.cost; });
  var by = {}; L.forEach(function (c) { var r = by[c.cli] = by[c.cli] || { k: c.cli, n: 0, ca: 0, km: 0, marge: 0 }; r.n++; r.ca += c.price; r.km += c.km; r.marge += c.marge; });
  var rows = Object.keys(by).map(function (k) { var r = by[k]; r.ekm = r.ca / r.km; return r; }).sort(function (a, b) { return b.ca - a.ca; });
  var tot = rows.reduce(function (s, r) { s.n += r.n; s.ca += r.ca; s.mg += r.marge; s.km += r.km; return s; }, { n: 0, ca: 0, mg: 0, km: 0 });
  var ckm = tot.km ? (tot.ca - tot.mg) / tot.km : 1.2, maxE = 3, days = 0;
  for (var d = d0; d <= d1; d++) { var wd = new Date(2026, 11, d).getDay(); if (wd && wd < 6) days++; }
  var h = '<div class="card row" style="margin-bottom:14px">📅 <b>Période</b> du <input type="date" class="inp" data-f="per.p0" min="2026-12-01" max="2026-12-15" value="' + (ui.p0 || '2026-12-01') + '"> au <input type="date" class="inp" data-f="per.p1" min="2026-12-01" max="2026-12-15" value="' + (ui.p1 || '2026-12-15') + '">' +
    [['1-15', 'Tout décembre'], ['1-5', 'Semaine 1'], ['7-11', 'Semaine 2'], ['14-15', 'Cette semaine']].map(function (x) { return '<button class="btn s" data-a="per" data-r="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '<span class="sp"></span><small class="muted">Cliquez sur un client ou un indicateur pour le détail des courses.</small></div>';
  h += '<div class="grid g4">' + [['🚚', tot.n, 'courses sur la période', 'b', 'all'], ['💶', eur(tot.ca), 'chiffre d’affaires HT', 'c', 'all'], ['📈', eur(tot.mg), 'marge estimée', 'g', 'all'], ['⚠️', L.filter(function (c) { return c.marge < 0; }).length, 'courses à perte', 'o', 'loss']].map(function (k) { return '<div class="card kpi ' + k[3] + ' click" data-a="rentdet" data-k="' + k[4] + '"><div class="ki">' + k[0] + '</div><div class="v">' + k[1] + '</div><div class="l">' + k[2] + '</div></div>'; }).join('') + '</div>';
  h += leverCard(d0, d1);
  h += '<div class="card" style="margin-top:14px"><h3>💶 Chiffre d’affaires et marge par client</h3><p class="muted" style="margin-top:0">Trait rouge : coût de revient moyen ≈ ' + num(ckm, 2) + ' €/km. ' + days + ' jours ouvrés, ' + num(tot.n / Math.max(1, days), 1) + ' courses par jour.</p><div class="tscroll"><table><tr><th>Client</th><th>🚚 Courses</th><th>💶 CA HT</th><th style="width:34%">€ par km</th><th>📈 Marge</th><th></th></tr>' +
    rows.map(function (r) {
      var w = Math.min(100, r.ekm / maxE * 100), cl = ckm / maxE * 100, bad = r.ekm < ckm;
      return '<tr class="click" data-a="rentdet" data-k="' + r.k + '"><td><b>' + CLIENTS[r.k].nom + '</b></td><td>' + r.n + '</td><td>' + eur(r.ca) + '</td><td><div style="position:relative;height:18px;background:var(--gris-l);border-radius:4px"><div style="height:18px;width:' + w + '%;background:' + (bad ? 'var(--bord)' : r.ekm < ckm * 1.2 ? 'var(--or)' : 'var(--vert)') + ';border-radius:4px"></div><div style="position:absolute;top:-3px;bottom:-3px;left:' + cl + '%;width:2px;background:var(--bord)"></div></div><small>' + num(r.ekm, 2) + ' €/km</small></td><td style="color:' + (r.marge < 0 ? 'var(--bord)' : 'inherit') + ';font-weight:700">' + eur(r.marge) + '</td><td><span class="btn s">Détail ›</span></td></tr>';
    }).join('') + '</table></div></div>';
  h += fleetCard();
  return h;
}
function rentModal(k) {
  var d0 = dayOf(ui.p0) || 1, d1 = dayOf(ui.p1) || 15;
  var L = histCourses().filter(function (c) { return c.day >= d0 && c.day <= d1 && CLIENTS[c.cli] && (k === 'all' || k === 'loss' || c.cli === k); });
  L.forEach(function (c) { c.cost = costOf(c.km, c.veh).total; c.marge = c.price - c.cost; });
  if (k === 'loss') L = L.filter(function (c) { return c.marge < 0; });
  L.sort(function (a, b) { return a.day - b.day; });
  var vi = { T1: '🚐', T2: '🚚', FR: '❄️' };
  return '<h3>' + (k === 'all' ? '🚚 Toutes les courses' : k === 'loss' ? '⚠️ Courses à perte' : '🏢 ' + CLIENTS[k].nom) + ' · du ' + d0 + ' au ' + d1 + ' décembre</h3><p class="muted">' + L.length + ' courses · ' + eur(L.reduce(function (a, c) { return a + c.price; }, 0)) + ' HT · marge ' + eur(L.reduce(function (a, c) { return a + c.marge; }, 0)) + '</p>' +
    '<div class="tscroll" style="max-height:60vh"><table><tr><th>📅 Date</th><th>Course</th>' + (k.length > 3 ? '<th>Client</th>' : '') + '<th>📍 Trajet</th><th>🛣️ Km</th><th>💶 Prix</th><th>🧮 Coût</th><th>📈 Marge</th><th>€/km</th></tr>' +
    L.map(function (c) { return '<tr><td>' + (c.day < 10 ? '0' : '') + c.day + '/12</td><td><b>' + vi[c.veh] + ' ' + c.id + '</b></td>' + (k.length > 3 ? '<td>' + CLIENTS[c.cli].nom + '</td>' : '') + '<td>' + esc(c.from) + ' → ' + esc(c.to) + '</td><td>' + c.km + '</td><td>' + eur(c.price) + '</td><td>' + eur(c.cost) + '</td><td style="font-weight:700;color:' + (c.marge < 0 ? 'var(--bord)' : 'var(--vert)') + '">' + eur(c.marge) + '</td><td>' + num(c.price / c.km, 2) + '</td></tr>'; }).join('') + '</table></div><div class="row" style="margin-top:10px"><span class="sp"></span><button class="btn" data-a="closemodal">Fermer</button></div>';
}

function fleetCard() {
  var D = [['📦 Palettes', 45, 'T2', 'Porteurs 20 m³ hayon', 5], ['🧺 Colis et caisses', 30, 'T1', 'Fourgons 12 m³', 2], ['❄️ Frigo', 12, 'FR', 'Frigorifique', 1], ['✈️ Zones aéroport', 13, '', 'Chauffeurs badgés', 2]];
  var R = [['o', '🚚 Les colis (30 % des courses) partent souvent en porteur alors que 2 fourgons existent : l’outil propose d’abord un fourgon pour les colis. Économie ≈ ' + eur((costOf(190, 'T2').total - costOf(190, 'T1').total)) + ' par course de 190 km.'],
    ['b', '🔁 Au prochain renouvellement de leasing : remplacer un porteur par un fourgon (5 porteurs pour 45 % de palettes, 2 fourgons pour 30 % de colis).'],
    ['r', '❄️ Frigo : 12 % des courses mais les clients les moins payés au km. Revoir le tarif frigo avant d’envisager un 2e véhicule.'],
    ['b', '✈️ Aéroport : 13 % des courses, seulement 2 chauffeurs badgés. Former un 3e chauffeur pour ne plus refuser de courses.']];
  return '<div class="card" style="margin-top:14px"><h3>🚚 Flotte adaptée aux courses <small class="muted">(données fictives ; vraies données Dashdoc : palettes 44 %, colis 32 %, aéroport 14 %, frigo 11 %)</small></h3><div class="tscroll"><table><tr><th>Type de course</th><th style="width:34%">Part des courses</th><th>Véhicules adaptés</th><th>Part du parc</th></tr>' +
    D.map(function (d) { var pc = Math.round(d[4] / 8 * 100); return '<tr><td><b>' + d[0] + '</b></td><td><div style="height:16px;background:var(--gris-l);border-radius:4px"><div style="height:16px;width:' + d[1] + '%;background:var(--bleu);border-radius:4px"></div></div><small>' + d[1] + ' %</small></td><td>' + d[3] + '</td><td>' + (d[2] ? d[4] + ' sur 8 (' + pc + ' %)' : d[4] + ' chauffeurs') + '</td></tr>'; }).join('') + '</table></div>' +
    '<h3 style="margin-top:12px">💡 Recommandations de l’outil</h3>' + R.map(function (r) { return '<div class="alert ' + r[0] + '">' + r[1] + '</div>'; }).join('') + '</div>';
}

/* Grilles et paramètres */
function inp(f, val, w, type, extra) { return '<input class="inp" type="' + (type || 'number') + '" ' + (type === 'text' ? '' : 'step="any" ') + 'value="' + esc(val) + '" data-f="' + f + '" style="width:' + (w || 80) + 'px"' + (extra || '') + '>'; }
function rowBtns(kind, i, canDel) { if (kind === 'px') return '<span class="rbtn"><span class="ib lockd" title="Paramètre de base du calcul : modifiez la valeur">🔒</span></span>'; return '<span class="rbtn"><button class="ib" title="Dupliquer comme modèle" data-a="pdup" data-kind="' + kind + '" data-i="' + i + '">⧉</button>' + (canDel === false ? '<span class="ib lockd" title="Utilisé par le calcul : mettre à 0 plutôt que supprimer">🔒</span>' : '<button class="ib del" title="Supprimer" data-a="pdel" data-kind="' + kind + '" data-i="' + i + '">🗑</button>') + '</span>'; }
function addBtn(kind, lab) { return '<button class="btn s addb" data-a="padd" data-kind="' + kind + '">＋ ' + lab + '</button>'; }
function exParams() {
  var p = S.params, CK = Object.keys(CLIENTS).filter(function (k) { return !CLIENTS[k].archived; }), AR = Object.keys(CLIENTS).filter(function (k) { return CLIENTS[k].archived; });
  function f(k, lab, unit) { return '<label class="pf">' + lab + '<span>' + inp('param.' + k, p[k], 90) + ' <small>' + unit + '</small></span></label>'; }
  var h = '<div class="ptoc">' + [['pc-cli', '📋 Grilles clients'], ['pc-veh', '🚚 Coûts véhicules'], ['pc-drv', '👤 Chauffeur et course'], ['pc-str', '🏢 Structure'], ['pc-prix', '💶 Prix et marge'], ['pc-wa', '💬 Messages WhatsApp']].map(function (x) { return '<a href="javascript:void(0)" data-a="scrollto" data-t="' + x[0] + '">' + x[1] + '</a>'; }).join('') + '</div>';
  h += '<div class="card" id="pc-cli"><div class="row"><h3 style="margin:0">📋 Grilles tarifaires par client</h3><span class="sp"></span>' + addBtn('cli', 'Ajouter un client') + '</div><p class="muted">Tout se modifie directement dans le tableau. ⧉ crée un nouveau client sur le modèle de la ligne.</p><div class="tscroll"><table><tr><th>Client</th><th>Contact</th><th>€ / km</th><th>Minimum</th><th>⛽ Surcharge gazole</th><th>Exemple 190 km</th><th></th></tr>' +
    CK.map(function (k) { var c = CLIENTS[k], g = gridPrice(k, 190); return '<tr><td>' + inp('cli.' + k + '.nom', c.nom, 210, 'text') + '</td><td>' + inp('cli.' + k + '.contact', c.contact, 90, 'text') + '</td><td>' + inp('cli.' + k + '.ekm', c.ekm, 70) + '</td><td>' + inp('cli.' + k + '.mini', c.mini, 70) + ' €</td><td><label><input type="checkbox" data-f="gaz" data-k="' + k + '"' + (c.gaz ? ' checked' : '') + '> ' + (c.gaz ? '+' + num(gazPct(), 1) + ' %' : 'non') + '</label></td><td><b>' + eur(g.total) + '</b></td><td>' + rowBtns('cli', k) + '</td></tr>'; }).join('') + '</table></div>' +
    (AR.length ? '<p class="muted">🗄️ Clients archivés (historique conservé) : ' + AR.map(function (k) { return CLIENTS[k].nom + ' <button class="btn s" data-a="cliback" data-k="' + k + '">Restaurer</button>'; }).join(' ') + '</p>' : '') +
    '<p class="note">⛽ Indexation : (gazole du jour − gazole de référence) ÷ référence × part du carburant. Aujourd’hui : +' + num(gazPct(), 1) + ' %.</p></div>';
  var VT = [['T1', 'Fourgon 12 m³'], ['T2', 'Porteur 20 m³ hayon'], ['FR', 'Frigorifique 20 m³']];
  h += '<div class="card" id="pc-veh" style="margin-top:14px"><div class="row"><h3 style="margin:0">🚚 Coûts par type de véhicule <small class="muted">(fictifs, à valider avec Pascal)</small></h3><span class="sp"></span>' + addBtn('veh', 'Ajouter un coût') + '</div><div class="tscroll"><table><tr><th>Poste</th><th>Unité</th>' + VT.map(function (v) { return '<th>' + v[1] + '</th>'; }).join('') + '<th></th></tr>' +
    p.vehLines.map(function (l, i) { return '<tr><td>' + inp('vline.' + i + '.lab', l.lab, 220, 'text') + '</td><td><select data-f="vline.' + i + '.kind"><option value="km"' + (l.kind === 'km' ? ' selected' : '') + '>€/km</option><option value="l100"' + (l.kind === 'l100' ? ' selected' : '') + '>L/100 km</option><option value="mois"' + (l.kind === 'mois' ? ' selected' : '') + '>€/mois</option></select></td>' + VT.map(function (v) { return '<td>' + inp('cout.veh.' + v[0] + '.' + l.k, p.veh[v[0]][l.k] || 0, 80) + '</td>'; }).join('') + '<td>' + rowBtns('veh', i) + '</td></tr>'; }).join('') +
    '<tr class="tot"><th colspan="2">= Coût au km roulé</th>' + VT.map(function (v) { return '<th>' + num(vehKm(v[0]), 3) + ' €/km</th>'; }).join('') + '<th></th></tr><tr class="tot"><th colspan="2">= Coût véhicule à l’heure</th>' + VT.map(function (v) { return '<th>' + num(vehH(v[0]), 2) + ' €/h <small>(' + eur(vehFixeMois(v[0])) + '/mois)</small></th>'; }).join('') + '<th></th></tr></table></div>' +
    '<div class="alert o">⚖️ <span><b>Taxe à l’essieu</b> : seulement pour les camions de 12 tonnes et plus. Les utilitaires de moins de 3,5 t ne sont pas concernés.</span></div></div>';
  h += '<div class="grid g2" style="margin-top:14px"><div class="card" id="pc-drv"><div class="row"><h3 style="margin:0">👤 Chauffeur</h3><span class="sp"></span>' + addBtn('drv', 'Ajouter un coût') + '</div><table>' +
    p.drvLines.map(function (l, i) { return '<tr><td>' + inp('dline.' + i + '.lab', l.lab, 200, 'text') + '</td><td>' + inp('dline.' + i + '.val', l.val, 70) + ' <select data-f="dline.' + i + '.unit"><option' + (l.unit === '€/h' ? ' selected' : '') + '>€/h</option><option' + (l.unit === '€/jour' ? ' selected' : '') + '>€/jour</option></select></td><td>' + rowBtns('drv', i) + '</td></tr>'; }).join('') +
    '<tr class="tot"><th>= Chauffeur à l’heure</th><th>' + num(drvH(), 2) + ' €/h</th><th></th></tr></table>' +
    '<h3 style="margin-top:14px">🛣️ Course</h3><div class="pgrid">' + f('gasoil', '⛽ Gazole du jour', '€/L') + f('gasoilRef', '⛽ Gazole de référence', '€/L') + f('partCarb', '⛽ Part du carburant', '%') + f('vitesse', '🛣️ Vitesse moyenne', 'km/h') + f('manut', '📦 Chargement + livraison', 'h') + f('adrCout', '☢️ Coût ADR', '€/course') + f('heuresMois', '📅 Heures d’un véhicule', 'h/mois') + '</div></div>' +
    '<div class="card" id="pc-str"><div class="row"><h3 style="margin:0">🏢 Frais de structure</h3><span class="sp"></span>' + addBtn('str', 'Ajouter un poste') + '</div><table>' +
    p.structLines.map(function (l, i) { return '<tr><td>' + inp('sline.' + i + '.lab', l.lab, 250, 'text') + '</td><td>' + inp('sline.' + i + '.val', l.val, 80) + ' <small>€/mois</small></td><td>' + rowBtns('str', i) + '</td></tr>'; }).join('') +
    '<tr><td>Courses par mois</td><td>' + inp('param.coursesMois', p.coursesMois, 80) + '</td><td></td></tr><tr class="tot"><th>= Part par course</th><th>' + eur(structCourse()) + ' <small>(' + eur(structMois()) + '/mois)</small></th><th></th></tr></table></div></div>';
  var PX = [['marge', '🎯 Marge cible', '%'], ['adr', '☢️ Supplément ADR facturé', '€'], ['urgence', '⚡ Supplément urgence', '€'], ['franchise', '⏱️ Attente incluse', 'min'], ['attente', '⏱️ Attente facturée', '€ / 15 min'], ['delegMarge', '🤝 Zoé envoie seule si marge ≥', '%'], ['delegMax', '🤝 … et prix ≤', '€']];
  h += '<div class="card" id="pc-prix" style="margin-top:14px"><div class="row"><h3 style="margin:0">💶 Prix et marge</h3><span class="sp"></span>' + addBtn('supp', 'Ajouter un supplément') + '</div><table>' +
    PX.map(function (x) { return '<tr><td>' + x[1] + '</td><td>' + inp('param.' + x[0], p[x[0]], 80) + ' <small>' + x[2] + '</small></td><td>' + rowBtns('px', x[0], false) + '</td></tr>'; }).join('') +
    p.extraSupp.map(function (x, i) { return '<tr><td>' + inp('xsup.' + i + '.lab', x.lab, 220, 'text') + '</td><td>' + inp('xsup.' + i + '.val', x.val, 80) + ' <small>€</small></td><td>' + rowBtns('supp', i) + '</td></tr>'; }).join('') +
    '</table><p class="note">Coût d’une course = km × coût au km + durée × (chauffeur + véhicule) + ADR + part de structure. Prix plancher = coût. Prix conseillé = coût ÷ (1 − marge). Exemple 190 km en porteur : plancher ' + eur(costOf(190, 'T2').total) + '.</p></div>';
  h += '<div class="card" id="pc-wa" style="margin-top:14px"><div class="row"><h3 style="margin:0">💬 Messages WhatsApp Business de Pascal</h3><span class="sp"></span>' + addBtn('wa', 'Ajouter un message') + '</div><p class="muted">Gratuit, dans l’appli WhatsApp Business, sur le numéro actuel de Pascal. Champs possibles dans le texte : {contact} {vehicule} {marchandise} {depart} {arrivee} {quand} {prix} {lien}.</p><div class="grid g2">' +
    S.waMsgs.map(function (m, i) { return '<div class="wam"><div class="row">' + inp('wam.' + i + '.lab', m.lab, 250, 'text') + '<span class="sp"></span>' + rowBtns('wa', i, ['accuse', 'offre'].indexOf(m.k) < 0) + '</div><textarea data-f="wam.' + i + '.txt" rows="6">' + esc(m.txt) + '</textarea><small class="muted">' + esc(m.help || '') + '</small></div>'; }).join('') + '</div></div>';
  return h;
}

/* ----- File d'attente : aucune demande oubliée ----- */
function isPending(r) { return r.st === 'nouvelle' || r.st === 'pdf' || r.st === 'lu'; }
function waitMin(r) { return Math.floor((Date.now() - (r.ts || Date.now())) / 60000); }
function chronoTxt(ms) { var s = Math.max(0, Math.floor(ms / 1000)), m = Math.floor(s / 60); s = s % 60; return m + ' min ' + (s < 10 ? '0' : '') + s + ' s'; }
function chronoCls(r) { var m = waitMin(r); return m < 5 ? 'st-vert' : m < 15 ? 'st-or' : 'st-bord'; }
function pendingBar() {
  var P = S.requests.filter(isPending);
  var worst = P.reduce(function (a, r) { return Math.max(a, waitMin(r)); }, 0);
  var lvl = !P.length ? 'g' : worst < 5 ? 'g' : worst < 15 ? 'o' : 'r';
  var gauge = Math.min(100, worst / 20 * 100);
  var h = '<div class="card pend ' + lvl + '" style="margin-bottom:14px"><div class="row"><b style="font-size:16px">' + (P.length ? '🚨 ' + P.length + ' demande' + (P.length > 1 ? 's' : '') + ' sans réponse' : '✅ Aucune demande en attente') + '</b>' +
    '<div class="gauge" title="Jauge d’alerte : vert moins de 5 min, orange moins de 15 min, rouge au-delà"><div style="width:' + gauge + '%"></div></div><small class="muted">objectif : réponse en moins de 5 min</small><span class="sp"></span>' +
    (route().a === 'demandes' ? '' : '<button class="btn s" data-a="simform">📲 Simuler une demande reçue</button>') + '</div>';
  if (P.length) h += '<div class="pendl">' + P.map(function (r) {
    var icon = SRC[srcOf(r)][0];
    return '<div class="row pi"><span>' + icon + ' <b>' + cliNom(r.cli) + '</b> <small class="muted">' + srcTxt(r) + ' · arrivée ' + r.at + '</small></span><span class="pill chrono ' + chronoCls(r) + '" data-ts="' + r.ts + '">⏱️ en attente depuis ' + chronoTxt(Date.now() - r.ts) + '</span><span class="sp"></span>' +
      '<button class="btn s p" data-a="answer" data-id="' + r.id + '">Répondre</button><button class="btn s" data-a="nudge" data-id="' + r.id + '">📣 Relancer Pascal</button></div>';
  }).join('') + '</div>';
  return h + '</div>';
}
setInterval(function () {
  var els = document.querySelectorAll('.chrono[data-ts]'); document.querySelectorAll('.chrono-in[data-ts]').forEach(function (el) { el.textContent = '⏱️ ' + chronoTxt(Date.now() - Number(el.dataset.ts)); }); if (!els.length) return;
  var worst = 0;
  els.forEach(function (el) { var ms = Date.now() - Number(el.dataset.ts), m = Math.floor(ms / 60000); worst = Math.max(worst, m); el.textContent = '⏱️ en attente depuis ' + chronoTxt(ms); el.className = 'pill chrono ' + (m < 5 ? 'st-vert' : m < 15 ? 'st-or' : 'st-bord'); });
  document.querySelectorAll('.chrono-in[data-ts]').forEach(function (el) { el.textContent = '⏱️ ' + chronoTxt(Date.now() - Number(el.dataset.ts)); });
  var g = document.querySelector('.gauge > div'); if (g) g.style.width = Math.min(100, worst / 20 * 100) + '%';
  var c = document.querySelector('.pend'); if (c) c.className = 'card pend ' + (worst < 5 ? 'g' : worst < 15 ? 'o' : 'r');
}, 1000);
function phoneNotif(title, body) {
  var d = document.createElement('div'); d.className = 'inotif';
  d.innerHTML = '<div class="ih"><img src="logo.svg" alt=""><b>Best Express</b><span class="sp"></span><small>maintenant</small></div><b>' + esc(title) + '</b><br>' + esc(body);
  document.body.appendChild(d); setTimeout(function () { d.remove(); }, 5000);
}
function waMessagesCard() {
  var L = [['accuse', '🤖 Accusé de réception automatique', 'Message d’absence de WhatsApp Business réglé sur « Toujours » : il part tout seul à chaque client qui écrit. À tester 1 jour sur le téléphone de Pascal avant de le généraliser.'], ['nuit', '🌙 Variante soir et week-end (20h-7h)', 'Même principe, avec les horaires d’ouverture.'], ['recu', '⚡ Réponse rapide /recu', 'Pascal tape /recu : le message complet s’écrit tout seul.'], ['offre', '💶 Message d’offre (rempli par l’outil)', 'L’outil remplit les champs entre accolades et ouvre la conversation du client.']];
  return '<div class="card" style="margin-top:14px"><h3>💬 Messages WhatsApp Business de Pascal</h3><p class="muted" style="margin-top:0">Gratuit, dans l’appli WhatsApp Business, sur le numéro actuel de Pascal. Aucune API, aucun risque de blocage.</p><div class="grid g2">' +
    L.map(function (l) { return '<div><b>' + l[1] + '</b><div class="msg" style="margin:6px 0">' + esc(WA_TXT[l[0]]) + '</div><small class="muted">' + l[2] + '</small></div>'; }).join('') + '</div></div>';
}
var GEO = { 'grand-quevilly': [49.41, 1.04], 'rouen': [49.44, 1.10], 'le havre': [49.49, 0.11], 'havre': [49.49, 0.11], 'évreux': [49.02, 1.15], 'evreux': [49.02, 1.15], 'caen': [49.18, -0.37], 'elbeuf': [49.29, 1.01], 'dieppe': [49.92, 1.08], 'lisieux': [49.15, 0.23], 'vernon': [49.09, 1.49], 'beauvais': [49.43, 2.08], 'rennes': [48.11, -1.68], 'roissy': [49.00, 2.55], 'alençon': [48.43, 0.09], 'alencon': [48.43, 0.09], 'paris': [48.86, 2.35], 'lille': [50.63, 3.06], 'amiens': [49.89, 2.30], 'le mans': [48.00, 0.20], 'orléans': [47.90, 1.90], 'orleans': [47.90, 1.90], 'nantes': [47.22, -1.55], 'louviers': [49.22, 1.17], 'yvetot': [49.62, 0.75], 'fécamp': [49.76, 0.37], 'gonfreville': [49.50, 0.24], 'cherbourg': [49.64, -1.62], 'chartres': [48.45, 1.49], 'tours': [47.39, 0.69], 'reims': [49.26, 4.03], 'bernay': [49.09, 0.60], 'barentin': [49.55, 0.95], 'le trait': [49.48, 0.82], 'gennevilliers': [48.93, 2.29], 'rungis': [48.75, 2.35] };
function geoKm(a, b) { var A = GEO[a], B = GEO[b], R = 6371, dl = (B[0] - A[0]) * Math.PI / 180, dg = (B[1] - A[1]) * Math.PI / 180, x = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(A[0] * Math.PI / 180) * Math.cos(B[0] * Math.PI / 180) * Math.sin(dg / 2) * Math.sin(dg / 2); return 2 * R * Math.asin(Math.sqrt(x)) * 1.25; }
function cap(t) { return t.replace(/(^|[\s-])([a-zéè])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
function parseWa(t, cliSel) {
  var low = t.toLowerCase(), found = [];
  Object.keys(GEO).forEach(function (c) { var i = low.indexOf(c); if (i >= 0 && c !== 'havre' && !found.some(function (f) { return f.c.indexOf(c) >= 0 || c.indexOf(f.c) >= 0 && f.i === i; })) found.push({ c: c, i: i }); });
  if (low.indexOf('le havre') < 0 && low.indexOf('havre') >= 0) found.push({ c: 'le havre', i: low.indexOf('havre') });
  found = found.filter(function (f) { return f.c !== 'grand-quevilly' || found.length < 2; }).sort(function (a, b) { return a.i - b.i; });
  var A, B, km, est = false, fromT, toT;
  if (found.length >= 2) { A = found[0].c; B = found[1].c; }
  else {
    var m = t.match(/(?:\b(?:de|du|depuis|d[’'])\s*)([A-ZÀ-Ý][\wÀ-ÿ’'\-]+(?:[ \-](?:[A-ZÀ-Ýa-zà-ÿ’'\-]+)){0,3}?)\s+(?:à|a|au|aux|vers|pour|sur|jusqu[’']?à|->|→)\s+([A-ZÀ-Ý][\wÀ-ÿ’'\-]+(?:[ \-](?:[A-ZÀ-Ý][\wÀ-ÿ’'\-]+|sur|en|la|le|les|de)\b){0,3})/);
    if (m) { fromT = m[1].trim().replace(/\s+(de|la|le|les|en|sur)$/i, ''); toT = m[2].trim().replace(/\s+(de|la|le|les|en|sur)$/i, ''); var ga = geoKey(fromT), gb = geoKey(toT); if (ga && gb) { A = ga; B = gb; fromT = toT = null; } }
    else if (found.length === 1) { A = found[0].c; toT = 'À préciser'; }
    else { fromT = 'À préciser'; toT = 'À préciser'; }
  }
  if (A && B) km = [geoKm('grand-quevilly', A), geoKm(A, B), geoKm(B, 'grand-quevilly')].reduce(function (s, x) { return s + Math.max(3, Math.round(x)); }, 0);
  else { km = 200; est = true; }
  var q = low.match(/(\d+)\s*(palettes?|pal\b|colis|caisses?|cartons?|kg|tonnes?)/), goods = q ? q[1] + ' ' + (q[2].indexOf('pal') === 0 ? 'palettes' : q[2]) : 'Marchandise à préciser';
  var frigo = /frigo|froid|°|température|surgel|frais\b/.test(low), adr = /adr|dangereu/.test(low), urg = /urgent|asap|au plus vite|tout de suite/.test(low);
  var veh = frigo ? 'FR' : (/colis|carton|caisse/.test(low) && !/palette/.test(low) ? 'T1' : 'T2');
  var jour = (low.match(/aujourd’hui|aujourd'hui|demain|lundi|mardi|mercredi|jeudi|vendredi|samedi/) || ['demain'])[0].replace('’', "'"), h = low.match(/(\d{1,2})\s*h(\d{2})?\b/), mom = low.match(/matin|après-midi|apres-midi|soir/);
  var when = cap(jour) + (h ? ' ' + h[1] + 'h' + (h[2] || '') : mom ? ', ' + mom[0].replace('apres', 'après') : '');
  var cli = cliSel;
  Object.keys(CLIENTS).forEach(function (k) { var c = CLIENTS[k]; if (c.archived) return; var nom = c.nom.toLowerCase().split(' ')[0]; if (low.indexOf(c.contact.toLowerCase()) >= 0 || low.indexOf(nom) >= 0) cli = cli || k; });
  return { from: fromT || cap(A), to: toT || cap(B), km: km, kmEst: est, goods: goods, veh: veh, adr: adr, urg: urg, when: when, cli: cli };
}
var WA_EX = ['Salut, demain matin 6 palettes du Havre à Paris Gennevilliers, tu me fais un prix ? Karim', 'Bonjour Pascal, demain 14h 4 palettes de Elbeuf vers Évreux, c’est possible ? Julie', 'Bonjour, urgent : 12 colis à récupérer à Rouen pour Caen cet après-midi. Merci, Claire', 'Pascal, demain 7h, 3 palettes produits frais Rouen → Lille, en frigo stp. Hugo'];
function geoKey(t) { var low = String(t || '').toLowerCase(), best = null; Object.keys(GEO).forEach(function (c) { var i = low.indexOf(c); if (i >= 0 && (best === null || i < best.i)) best = { c: c === 'havre' ? 'le havre' : c, i: i }; }); return best ? best.c : null; }
function circuit(r) {
  var a = geoKey(r.from), b = geoKey(r.to), D = 'grand-quevilly';
  if (!a || !b) return null;
  var L = r.veille ? [['Dépôt', cap(a)], [cap(a), 'Dépôt (nuit au dépôt)'], ['Dépôt', cap(b)], [cap(b), 'Dépôt']] : [['Dépôt', cap(a)], [cap(a), cap(b)], [cap(b), 'Dépôt']];
  var K = r.veille ? [geoKm(D, a), geoKm(a, D), geoKm(D, b), geoKm(b, D)] : [geoKm(D, a), geoKm(a, b), geoKm(b, D)];
  K = K.map(function (x) { return Math.max(3, Math.round(x)); });
  return { legs: L.map(function (l, i) { return [l[0], l[1], K[i]]; }), km: K.reduce(function (s, x) { return s + x; }, 0) };
}
function circuitHtml(r) {
  var C = circuit(r); if (!C) return '<small class="muted">Circuit : dépôt → chargement → ' + (r.veille ? 'dépôt → ' : '') + 'livraison → dépôt</small>';
  return '<div class="circ">🛣️ <b>Circuit facturé</b> ' + C.legs.map(function (l) { return '<span>' + esc(l[0]) + ' → ' + esc(l[1]) + ' <b>' + l[2] + ' km</b></span>'; }).join('') + '<span class="tot">= ' + C.km + ' km</span></div>';
}
function nearestDrv(place) {
  var g = geoKey(place), best = null;
  act(DRIVERS).forEach(function (d) {
    var T = S.courses.filter(function (c) { return c.date === TODAY && c.drv === d && c.to; }), last = T[T.length - 1], lk = last ? geoKey(last.to) : 'grand-quevilly';
    var dist = g && lk ? geoKm(lk, g) : 999;
    if (!best || dist < best.dist) best = { d: d, dist: Math.round(dist), from: last ? last.to.split(',')[0] : 'le dépôt' };
  });
  return best;
}
function pickupCard() {
  var P = (S.pickups || []).filter(function (x) { return !x.done; });
  if (!P.length) return '';
  return '<div class="card" style="margin:12px 0;border:2px solid var(--ciel)"><h3 style="margin-top:0">📦 Enlèvements à faire aujourd’hui · marchandise qui dort au dépôt cette nuit</h3><table><tr><th>Course</th><th>⬆ Chargement</th><th>👤 Chauffeur</th><th>Pourquoi</th><th></th></tr>' +
    P.map(function (x) { return '<tr><td><b>' + x.id + '</b><br><small>' + cliNom(x.cli) + ' · ' + esc(x.goods) + '</small></td><td>' + esc(x.from) + '<br><small>retour au dépôt de Grand-Quevilly</small></td><td><select data-f="pick.drv" data-id="' + x.id + '">' + act(DRIVERS).map(function (d) { return '<option value="' + d + '"' + (x.drv === d ? ' selected' : '') + '>' + DRIVERS[d].nom + '</option>'; }).join('') + '</select></td><td><small>★ ' + esc(x.why) + '</small></td><td><button class="btn s g" data-a="pickdone" data-id="' + x.id + '">✓ Chargé, au dépôt</button></td></tr>'; }).join('') + '</table></div>';
}
function flowSteps(r) {
  var st = r.st === 'acceptee' ? 3 : r.st === 'proposee' ? 2 : 1, L = [['💬', 'Envoyer l’offre'], ['✅', 'Le client dit OK → planifier'], ['🗓️', 'Course dans le planning']];
  return '<div class="flow">' + L.map(function (x, i) { return '<span class="' + (i + 1 < st ? 'done' : i + 1 === st ? 'on' : '') + '">' + (i + 1 < st ? '✓' : x[0]) + ' ' + (i + 1) + '. ' + x[1] + '</span>'; }).join('<i>›</i>') + '</div>';
}
function waPasteCard() {
  return '<div class="card wapaste" style="margin-bottom:10px"><h3>📋 Collez un vrai message (WhatsApp ou mail)</h3><p class="muted" style="margin-top:0">① Dans WhatsApp, appui long sur le message › Copier. ② Collez-le ci-dessous. ③ « Lire et chiffrer » : une demande est créée dans la liste, avec le chiffrage à droite. La zone se vide ensuite, prête pour le message suivant. Seul le dernier échange de chaque client est gardé (pas d’images stockées) : l’historique complet reste dans WhatsApp.</p>' +
    '<div class="clisearch"><label>🏢 ① Choisissez le client</label><div id="wa-pick">' + pickChip() + '</div><div class="search" style="margin-top:6px">' + ic('search') + '<input id="wa-q" autocomplete="off" placeholder="Tapez un nom, une société ou un numéro…"></div><div id="wa-res" class="clires">' + cliResults('') + '</div></div>' +
    '<label style="display:block;margin-top:10px">💬 ② Collez son message</label><textarea id="wa-txt" rows="3" placeholder="Collez le message ici…" style="width:100%;margin-top:8px;font:inherit;padding:8px;border:2px dashed var(--ciel);border-radius:8px"></textarea>' +
    '<div class="row" style="margin-top:8px;flex-wrap:wrap"><button class="btn s" data-a="wapastecb">📋 Coller</button><button class="btn p s" data-a="wapaste">⚡ ③ Lire et chiffrer</button><button class="btn s" data-a="waex">Mettre un exemple</button><small class="muted">départ, arrivée, jour et marchandise sont lus dans le texte, Pascal corrige si besoin</small></div></div>';
}
function demoClient(nom, contact) {
  var k = Object.keys(CLIENTS).filter(function (x) { return CLIENTS[x].nom === nom; })[0];
  if (!k) { k = 'x' + Date.now().toString(36).slice(-4); CLIENTS[k] = { nom: nom, contact: contact || 'Client', ekm: 1.8, mini: 150, gaz: false, demo: true }; S.clients[k] = CLIENTS[k]; TEL[k] = '06 00 00 00 00'; }
  else if (contact) CLIENTS[k].contact = contact;
  return k;
}
function cliList() { return Object.keys(CLIENTS).filter(function (k) { return !CLIENTS[k].archived; }); }
function cliResults(q) {
  q = (q || '').toLowerCase().trim(); if (!q) return '';
  var L = cliList().filter(function (k) { var c = CLIENTS[k]; return (c.nom + ' ' + c.contact + ' ' + (TEL[k] || '').replace(/\s/g, '')).toLowerCase().indexOf(q.replace(/\s/g, q.match(/^\d/) ? '' : ' ')) >= 0; }).slice(0, 6);
  return L.length ? L.map(function (k) { var c = CLIENTS[k]; return '<button class="cr" data-a="pickcli" data-k="' + k + '"><b>' + esc(c.nom) + '</b><small>👤 ' + esc(c.contact) + ' · 📱 ' + ((TEL[k] || '06 00 00 00 00') || '') + '</small></button>'; }).join('') : '<button class="cr" data-a="newcli" data-q="' + esc(q) + '"><b>➕ Utiliser « ' + esc(q) + ' » pour la démo</b><small>client ajouté le temps de la simulation</small></button><div class="muted" style="padding:6px">Aucun client trouvé. Ajoutez-le dans Paramètres › Grilles clients.</div>';
}
function pickChip() { var k = ui.waCli; return k && CLIENTS[k] ? '<span class="pick">✅ ' + esc(CLIENTS[k].nom) + ' · ' + esc(CLIENTS[k].contact) + ' <button data-a="unpick" title="Changer">✕</button></span>' : '<span class="muted">Aucun client choisi</span>'; }
document.addEventListener('change', function (e) {
  if (e.target.id !== 'bankfile' || !e.target.files[0]) return;
  var file = e.target.files[0], done = function (txt) { ui.bank = bankMatch(bankParse(txt)); if (!ui.bank.length) { toast('Aucun virement reçu trouvé dans ce fichier'); ui.bank = null; return; } ui.modal = bankModal(); render(); };
  if (/\.xlsx?$/i.test(file.name)) {
    var go2 = function () { var fr = new FileReader(); fr.onload = function () { var wb = XLSX.read(new Uint8Array(fr.result), { type: 'array' }); done(XLSX.utils.sheet_to_csv(wb.Sheets[wb.SheetNames[0]], { FS: ';' })); }; fr.readAsArrayBuffer(file); };
    if (window.XLSX) go2(); else { var sc = document.createElement('script'); sc.src = 'vendor/xlsx.full.min.js'; sc.onload = go2; sc.onerror = function () { toast('Lecture Excel indisponible : enregistrez le fichier en CSV'); }; document.head.appendChild(sc); }
  } else { var fr2 = new FileReader(); fr2.onload = function () { done(fr2.result); }; fr2.readAsText(file, 'utf-8'); }
});
document.addEventListener('keydown', function (e) {
  if (route().space === 'film' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) {
    if (e.key === 'Escape') { A.filmquit(); return; }
    if (e.key === ' ') { e.preventDefault(); A.fpause(); return; }
    if (e.key === 'ArrowRight') { A.fgo({ dataset: { i: (ui.fi || 0) + 1 } }); return; }
    if (e.key === 'ArrowLeft') { A.fgo({ dataset: { i: (ui.fi || 0) - 1 } }); return; }
  } if (e.target.id === 'help-q' && e.key === 'Enter') { e.preventDefault(); helpAsk(e.target.value); } });
document.addEventListener('input', function (e) { if (e.target.dataset && e.target.dataset.f === 'pf.q') { var at = e.target.selectionStart; pf().q = e.target.value; render(); var e3 = document.querySelector('[data-f="pf.q"]'); e3.focus(); try { e3.setSelectionRange(at, at); } catch (x) {} return; } if (e.target.id === 'wa-q') { var r = document.getElementById('wa-res'); if (r) r.innerHTML = cliResults(e.target.value); } });
function _noop() {
}
function isApp(r) { return r.canal === 'Formulaire' || r.canal === 'Appli'; }
function offerTxt(r) { var cl = CLIENTS[r.cli] || { contact: '' }, vlab = { T1: 'Fourgon 12 m³', T2: 'Porteur 20 m³ avec hayon', FR: 'Frigorifique 20 m³' }; return waTxt('offre').replace('{contact}', cl.contact).replace('{vehicule}', vlab[r.veh] + vehAnnounce(r)).replace('{marchandise}', r.goods).replace('{depart}', r.from).replace('{arrivee}', r.to).replace('{quand}', r.when).replace('{prix}', eur(r.price)).replace('{lien}', isApp(r) ? 'bouton « J’accepte » ci-dessous' : 'best-express.fr/d/' + r.id.toLowerCase()); }
function cityOf(t) { return String(t || '').split(',')[0].toLowerCase().replace(/^(port de|zi|za|zac)\s+/, '').trim(); }
function usualTrips(cli) { var seen = {}; return S.courses.filter(function (c) { return c.cli === cli && c.from && c.to; }).filter(function (c) { var k = cityOf(c.from) + '>' + cityOf(c.to); if (seen[k]) return false; seen[k] = 1; return true; }); }
function usualOf(r) { return usualTrips(r.cli).filter(function (c) { return cityOf(c.from) === cityOf(r.from) && cityOf(c.to) === cityOf(r.to); })[0]; }
function autoCheck(r) {
  var p = S.params, F = [], k = costOf(r.km, r.veh, { adr: r.adr }), pct = r.price ? Math.round((r.price - k.total) / r.price * 100) : 0;
  if (!CLIENTS[r.cli] || CLIENTS[r.cli].demo) F.push('client nouveau');
  if (!usualOf(r)) F.push('trajet jamais fait pour ce client');
  if (pct < (p.autoMarge || 20)) F.push('marge ' + pct + ' % < ' + (p.autoMarge || 20) + ' %');
  vehPick(r); if (!r.vehId || vehFreeStart(r.vehId, planBest({ km: r.km, need: r.veh }).dur) == null) F.push('pas de camion libre');
  if (r.adr || r.urg) F.push(r.adr ? 'ADR' : 'urgence');
  return F;
}
function autoCard() {
  var p = S.params, on = !!p.auto;
  return '<div class="card autoc' + (on ? ' on' : '') + '" style="margin-bottom:10px"><div class="row"><b>🤖 Réponse automatique</b><span class="pill st-gris">lot 3</span><span class="sp"></span><button class="btn s ' + (on ? 'g' : '') + '" data-a="autotog">' + (on ? '✅ Activée' : '⏸ Désactivée') + '</button></div>' +
    '<small class="muted">Pour les demandes reçues dans l’appli, l’offre part seule <b>seulement si</b> : client connu · trajet habituel · marge ≥ ' + inp('param.autoMarge', p.autoMarge || 20, 50) + ' % · camion libre · ni ADR ni urgence. Sinon, Pascal reprend la main avec la réponse préparée.</small></div>';
}
function prepBox(r) {
  return '<div class="prep"><b>🤖 Réponse préparée par l’outil</b> <small class="muted">Pascal relit et valide en 1 tap</small><div class="msg" style="margin:6px 0;white-space:pre-wrap">' + esc(offerTxt(r)) + '</div>' +
    (r.autoWhy && r.autoWhy.length ? '<small style="color:#8a6200">✋ Pas d’envoi automatique : ' + esc(r.autoWhy.join(' · ')) + '. Pascal reprend la main.</small>' : '<small class="muted">Le client la reçoit dans son espace et par mail.</small>') + '</div>';
}
function waOfferModal(r) {
  var cl = CLIENTS[r.cli], vlab = { T1: 'Fourgon 12 m³', T2: 'Porteur 20 m³ avec hayon', FR: 'Frigorifique 20 m³' };
  var txt = offerTxt(r);
  var num = '33' + (TEL[r.cli] || '06 00 00 00 00').replace(/\s/g, '').slice(1);
  return '<h3>💬 Retour dans la conversation de ' + cl.contact + '</h3><p class="muted" style="margin-top:0">Le bouton ouvre WhatsApp sur la conversation déjà ouverte avec ce client (lien wa.me + numéro reconnu), le message est déjà écrit. Pascal n’a plus qu’à appuyer sur Envoyer.</p>' +
    '<div class="wachat"><div class="wah">👤 ' + cl.contact + ' · ' + cliNom(r.cli) + '<br><small>' + (TEL[r.cli] || '06 00 00 00 00') + '</small></div>' +
    (r.text ? '<div class="b in">' + esc(r.text) + '<small>' + r.at + '</small></div>' : '') +
    (r.canal === 'WhatsApp' ? '<div class="b out auto">' + esc(waTxt('accuse')) + '<small>' + r.at + ' · automatique</small></div>' : '') +
    '<div class="b out draft">' + esc(txt) + '<small>brouillon prêt · à envoyer</small></div></div>' +
    '<p style="font-size:12px;color:var(--gris)">Lien utilisé : wa.me/' + num + '?text=… (numéro fictif)</p>' +
    '<div class="row"><span class="sp"></span><button class="btn" data-a="closemodal">Annuler</button><button class="btn p" data-a="propose" data-id="' + r.id + '">➤ Envoyer dans WhatsApp</button></div>';
}


/* ----- Cotation sur iPhone (Pascal) ----- */
function mobileQuotes() {
  var r = ui.chiffrage && reqById(ui.chiffrage);
  if (r) return mobileQuote(r);
  return '<h2 class="mt">Cotations</h2><button class="btn p wide" style="margin-bottom:10px" data-a="gopaste">📋 Coller un message WhatsApp</button><h3 class="inbt">📨 Demandes reçues</h3>' + inboxFilters() + (inboxList().map(function (r) {
    var pend = isPending(r);
    return '<a class="mcard hasb" data-a="chiffrer" data-id="' + r.id + '">' + srcBand(r) + '<div class="row"><b>' + esc(cliNom(r.cli)) + '</b><span class="sp"></span>' + (pend ? '<span class="pill chrono-in ' + chronoCls(r) + '" data-ts="' + r.ts + '">⏱️ ' + chronoTxt(Date.now() - r.ts) + '</span>' : '<span class="pill ' + RST[r.st][1] + '">' + RST[r.st][0] + '</span>') + '</div><small class="muted">' + (r.st === 'pdf' ? '📎 ' + esc(r.pdf) : esc(r.from) + ' → ' + esc(r.to) + '<br>' + esc(r.goods) + ' · ' + esc(r.when)) + '</small></a>';
  }).join('') || '<p class="muted">Aucune demande avec ces filtres.</p>') + '<button class="btn s" style="margin:4px 0 14px" data-a="simform">' + ic('plus') + ' Simuler une demande</button><div id="wa-paste">' + waPasteCard() + '</div>' + autoCard();
}
function mobileQuote(r) {
  var C0 = !r.kmManual && r.canal === 'WhatsApp' ? circuit(r) : null; if (C0 && C0.km !== r.km) { r.km = C0.km; r.price = null; r.suggest = null; }
  var back = '<button class="mback" data-a="mback">' + ic('back') + ' Cotations</button>';
  if (r.st === 'pdf') return back + '<div class="mcard hasb">' + srcBand(r) + '<b>' + cliNom(r.cli) + '</b><div class="msg mail" style="margin:8px 0">' + esc(r.text) + '\n📎 ' + esc(r.pdf) + '</div><button class="btn p wide" data-a="aicheck" data-id="' + r.id + '">🤖 Lire l’ordre avec l’IA</button></div>';
  var p = S.params, k = costOf(r.km, r.veh, { adr: r.adr }), g = gridPrice(r.cli, r.km, { adr: r.adr, urg: r.urg });
  if (r.price == null) r.price = r.clientPrice != null ? r.clientPrice : learnedPrice(r);
  if (r.suggest == null) r.suggest = r.price;
  var m = r.price - k.total, pct = Math.round(m / r.price * 100), w = zoeCan(r, k), rt = learnRatio(r.cli);
  var vlab = { T1: 'Fourgon 12 m³', T2: 'Porteur 20 m³ hayon', FR: 'Frigorifique 20 m³' };
  vehPick(r);
  var act = (r.st === 'nouvelle' || r.st === 'lu') ? (isApp(r) ? prepBox(r) + '<button class="btn p wide big" data-a="propose" data-id="' + r.id + '"' + (r.vehId ? '' : ' disabled') + '>✅ Valider et envoyer dans l’appli</button>' : '<button class="btn p wide big" data-a="' + (srcOf(r) === 'mail' ? 'propose' : 'waoffer') + '" data-id="' + r.id + '">' + (srcOf(r) === 'mail' ? '📧 Répondre par e-mail' : '💬 Envoyer l’offre sur WhatsApp') + '</button>') : r.st === 'proposee' ? '<button class="btn p wide big" data-a="accept" data-id="' + r.id + '">✅ Le client a dit OK : planifier</button>' : '<div class="pill st-vert" style="display:block;text-align:center;padding:10px">✅ Course ' + esc(r.course || '') + ' créée (provisoire)</div><a class="btn wide" style="margin-top:8px;text-align:center" href="#/exploitation/planning">🗓️ Voir dans le planning › puis simuler l’ordre par mail</a>';
  return back + '<div class="mq">' + srcBand(r) + '<div class="row"><b style="font-size:17px">' + cliNom(r.cli) + '</b><span class="sp"></span>' + (isPending(r) ? '<span class="pill chrono ' + chronoCls(r) + '" data-ts="' + r.ts + '">⏱️ ' + chronoTxt(Date.now() - r.ts) + '</span>' : '') + '</div>' +
    (r.text ? '<div class="bub">' + esc(r.text) + '<small>' + r.at + '</small></div>' : '') +
    '<div class="mfacts"><div>⬆ ' + esc(r.from) + '</div><div>⬇ ' + esc(r.to) + '</div><div>🕒 ' + esc(r.when) + ' · 📦 ' + esc(r.goods) + '</div><div>🚚 <select data-f="req.veh" data-id="' + r.id + '">' + ['T1', 'T2', 'FR'].map(function (v) { return '<option value="' + v + '"' + (r.veh === v ? ' selected' : '') + '>' + vlab[v] + '</option>'; }).join('') + '</select> · ' + r.km + ' km</div><div><label><input type="checkbox" data-f="req.veille" data-id="' + r.id + '"' + (r.veille ? ' checked' : '') + '> 📦 Enlèvement la veille (nuit au dépôt)</label></div></div>' + circuitHtml(r) +
    estBox(r) + priceStep(r, true) + assignBox(r, true) + flowSteps(r) +
    '<div class="chips"><span class="' + (m < 0 ? 'bad' : pct < p.marge ? 'mid' : 'ok') + '">Marge ' + eur(m) + ' · ' + pct + ' %</span><span>Plancher ' + eur(k.total) + '</span><span>Grille ' + eur(g.total) + '</span></div>' +
    (rt !== 1 ? '<div class="mlearn">🧠 Pascal corrige ce client de ' + (rt > 1 ? '+' : '') + num((rt - 1) * 100, 1) + ' % en moyenne. ' + (r.price !== learnedPrice(r) ? '<button class="btn s" data-a="price" data-id="' + r.id + '" data-d="appris">Prix appris : ' + eur(learnedPrice(r)) + '</button>' : 'Prix appris appliqué.') + '</div>' : '') +
    '<div class="mrule ' + (w.length ? 'o' : 'g') + '">' + (w.length ? '⏸️ Pascal valide : ' + w.join(', ') : '✅ Zoé peut l’envoyer seule si besoin') + '</div>' +
    '<details class="mdet"><summary>Détail du coût</summary><table><tr><td>Gazole, pneus, entretien</td><td>' + eur(k.route) + '</td></tr><tr><td>Chauffeur (' + hh(k.hours) + ')</td><td>' + eur(k.drv) + '</td></tr><tr><td>Véhicule</td><td>' + eur(k.fixe) + '</td></tr>' + (r.adr ? '<tr><td>ADR</td><td>' + eur(k.adr) + '</td></tr>' : '') + '<tr><td>Structure</td><td>' + eur(k.struct) + '</td></tr></table></details>' +
    '<div class="msticky">' + act + '</div></div>';
}

/* ----- Démo guidée ----- */
var TOUR = [
  ['💬', '9h31 · Une demande arrive sur WhatsApp', 'Julie (Nord Affrètement) écrit à Pascal. L’accusé de réception part tout seul. Pascal colle le message : le chiffrage est prêt sur son iPhone.', function () { PREF.view = 'tel'; ui.chiffrage = 'WA-1'; ui.modal = ''; go('#/exploitation/demandes'); }],
  ['💶', 'Pascal vérifie le prix et l’envoie', 'Prix plancher, marge et prix appris de ses corrections. Un bouton rouvre la conversation de Julie avec l’offre déjà écrite.', function () { PREF.view = 'tel'; ui.chiffrage = 'WA-1'; ui.modal = waOfferModal(reqById('WA-1')); go('#/exploitation/demandes'); }],
  ['✅', 'Julie accepte en un clic', 'Elle accepte depuis son lien. La course est créée dans le planning, sans ressaisie. Julie la suit dans son espace.', function () { var r = reqById('WA-1'); ui.modal = ''; if (r.st === 'nouvelle' || r.st === 'lu') A.propose({ dataset: { id: 'WA-1' } }); if (r.st === 'proposee') A.accept({ dataset: { id: 'WA-1' } }); PREF.view = 'pc'; go('#/client/na/suivi'); }],
  ['🗓️', '18h · Pascal valide le planning de demain', 'Livreurs et camions déjà proposés. L’outil signale les conflits (ADR, frigo, contrôle technique). Toutes les missions partent d’un coup.', function () { PREF.view = 'pc'; PREF.persona = 'pascal'; go('#/exploitation/planning'); }],
  ['🚚', 'Le livreur livre et scanne la CMR', 'Une course à la fois sur son téléphone : statuts, attente horodatée, CMR signée ou scannée chez le client.', function () { go('#/livreur/mehdi'); }],
  ['🧾', 'Zoé contrôle et facture le jour même', 'La CMR est déjà là. Zoé contrôle, la facture sort au format Dashdoc, les relances partent toutes seules.', function () { PREF.view = 'pc'; PREF.persona = 'zoe'; go('#/exploitation/facturation'); }]
];
function tourPanel() {
  if (EMBED || PREF.tour == null) return '';
  var i = PREF.tour, t = TOUR[i];
  return '<div class="tour"><div class="row"><small>Démo guidée · ' + (i + 1) + '/' + TOUR.length + '</small><span class="sp"></span><button class="x" data-a="tourend">✕</button></div><div class="tdots">' + TOUR.map(function (x, j) { return '<span class="' + (j <= i ? 'on' : '') + '"></span>'; }).join('') + '</div>' +
    '<b>' + t[0] + ' ' + t[1] + '</b><p>' + t[2] + '</p><div class="row">' + (i ? '<button class="btn s" data-a="tourgo" data-i="' + (i - 1) + '">‹ Précédent</button>' : '') + '<span class="sp"></span>' + (i < TOUR.length - 1 ? '<button class="btn s p" data-a="tourgo" data-i="' + (i + 1) + '">Suivant ›</button>' : '<button class="btn s p" data-a="tourend">Terminer</button>') + '</div></div>';
}


/* ----- Paramètres : ajouter, dupliquer, supprimer ----- */
function uid(p) { return p + Date.now().toString(36).slice(-5); }
function paramAdd(kind, from) {
  var p = S.params;
  if (kind === 'cli') { var src = CLIENTS[from] || CLIENTS[Object.keys(CLIENTS)[0]], k = uid('c'); CLIENTS[k] = { nom: from ? src.nom + ' (copie)' : 'Nouveau client', contact: from ? src.contact : 'Contact', ekm: src.ekm, mini: src.mini, gaz: false }; TEL[k] = '06 00 00 00 00'; S.gaz[k] = false; S.clients = CLIENTS; commit('Client ajouté : complétez sa grille'); return; }
  if (kind === 'veh') { var l = from != null ? p.vehLines[from] : { lab: 'Nouveau coût', kind: 'mois' }, k2 = uid('v'); p.vehLines.splice(from != null ? Number(from) + 1 : p.vehLines.length, 0, { k: k2, lab: from != null ? l.lab + ' (copie)' : l.lab, unit: l.unit, kind: l.kind }); ['T1', 'T2', 'FR'].forEach(function (t) { p.veh[t][k2] = from != null ? p.veh[t][l.k] || 0 : 0; }); commit('Coût ajouté'); return; }
  var M = { drv: ['drvLines', { lab: 'Nouveau coût chauffeur', val: 0, unit: '€/h' }], str: ['structLines', { lab: 'Nouveau poste', val: 0 }], supp: ['extraSupp', { lab: 'Nouveau supplément (ex. hayon, week-end)', val: 0 }], wa: ['waMsgs', { lab: 'Nouveau message', txt: 'Bonjour {contact}, …', help: 'Réponse rapide à créer aussi dans WhatsApp Business.' }] }[kind];
  if (!M) return;
  var arr = kind === 'wa' ? S.waMsgs : p[M[0]], base = from != null ? JSON.parse(JSON.stringify(arr[from])) : M[1];
  base.k = uid('x'); if (from != null) base.lab = base.lab + ' (copie)';
  arr.splice(from != null ? Number(from) + 1 : arr.length, 0, base); commit('Élément ajouté : modifiez-le directement');
}
function paramDel(kind, i) {
  var p = S.params;
  if (kind === 'cli') { CLIENTS[i].archived = true; commit(CLIENTS[i].nom + ' archivé (son historique est conservé)'); return; }
  var arr = { veh: p.vehLines, drv: p.drvLines, str: p.structLines, supp: p.extraSupp, wa: S.waMsgs }[kind]; if (!arr) return;
  var lab = arr[i].lab; arr.splice(Number(i), 1); commit('Supprimé : ' + lab + ' · calculs refaits');
}
function slotModal(drv, hr) {
  var o = function (obj, lab, sel) { return Object.keys(obj).map(function (k) { return obj[k].off ? '' : '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + lab(k) + '</option>'; }).join(''); };
  var hs = ''; for (var t = 5; t <= 19; t += 0.5) hs += '<option value="' + t + '"' + (t === Number(hr) ? ' selected' : '') + '>' + hh(t) + '</option>';
  ui.modal = '<h3>＋ Créer un créneau · mercredi 16 décembre</h3><div class="grid g2 slotf">' +
    '<label>🏢 Client<select id="sl-cli">' + o(CLIENTS, function (k) { return CLIENTS[k].nom; }) + '</select></label><label>📦 Marchandise<input id="sl-goods" value="4 palettes"></label>' +
    '<label>⬆ Chargement<input id="sl-from" value="Rouen, port"></label><label>⬇ Livraison<input id="sl-to" value="Évreux, ZI n°2"></label>' +
    '<label>🕒 Heure de chargement<select id="sl-h">' + hs + '</select></label><label>🛣️ Km (aller + retour)<input id="sl-km" type="number" value="123"></label>' +
    '<label>👤 Livreur<select id="sl-drv"><option value="">à choisir</option>' + o(DRIVERS, function (k) { return DRIVERS[k].nom; }, drv) + '</select></label><label>🚚 Véhicule<select id="sl-veh"><option value="">à choisir</option>' + o(VEH, function (k) { return VEH[k].nom + ' · ' + VEH[k].immat; }) + '</select></label>' +
    '<label>Type<select id="sl-need"><option value="T2">Porteur 20 m³</option><option value="T1">Fourgon 12 m³</option><option value="FR">Frigorifique</option></select></label><label>💶 Prix HT (vide = grille du client)<input id="sl-price" type="number" placeholder="grille"></label></div>' +
    '<div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn" data-a="closemodal">Annuler</button><button class="btn p" data-a="slotsave">Créer le créneau</button></div>';
  render();
}
var DRAG = null;
document.addEventListener('dragstart', function (e) { var el = e.target.closest && e.target.closest('[data-drag]'); if (!el) return; DRAG = { id: el.dataset.drag, off: e.clientX - el.getBoundingClientRect().left }; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', DRAG.id); } catch (x) {} });
document.addEventListener('dragover', function (e) { var b = e.target.closest && e.target.closest('.bar[data-drv]'); if (b && DRAG) { e.preventDefault(); b.classList.add('over'); } });
document.addEventListener('dragleave', function (e) { var b = e.target.closest && e.target.closest('.bar[data-drv]'); if (b) b.classList.remove('over'); });
document.addEventListener('drop', function (e) {
  var b = e.target.closest && e.target.closest('.bar[data-drv]'); if (!b || !DRAG) return; e.preventDefault();
  var r = b.getBoundingClientRect(), x = e.clientX - r.left - DRAG.off, c = byId(DRAG.id); DRAG = null; if (!c) return;
  var st = Math.round((H0 + x / r.width * (H1 - H0)) * 4) / 4; c.start = Math.max(H0, Math.min(H1 - 0.5, st));
  var nd = b.dataset.drv; if (c.sub) c.sub = null; if (c.drv !== nd) { c.drv = nd; }
  c.why = 'Déplacé par Pascal'; ui.sel = c.id; commit(c.id + ' déplacée : ' + DRIVERS[nd].nom + ' à ' + hh(c.start), { who: 'Pascal', txt: c.id + ' déplacée sur ' + DRIVERS[nd].nom + ', chargement ' + hh(c.start) + '.' });
});
document.addEventListener('dblclick', function (e) { var b = e.target.closest && e.target.closest('.bar[data-drv]'); if (!b || e.target.closest('.blk')) return; var r = b.getBoundingClientRect(); slotModal(b.dataset.drv, Math.round((H0 + (e.clientX - r.left) / r.width * (H1 - H0)) * 2) / 2); });

/* ----- Espace client ----- */
function viewClient(cli, tab) {
  if (!CLIENTS[cli]) {
    return '<h1>Espace client</h1><p class="muted">Chaque donneur d’ordre entre par son lien personnel (ou un code reçu par mail), sans mot de passe. Choisissez un client fictif :</p><div class="grid g3">' +
      Object.keys(CLIENTS).map(function (k) { return '<a class="space c" href="#/client/' + k + '"><div class="ic">🏢</div><h3>' + CLIENTS[k].nom + '</h3><p class="muted">' + CLIENTS[k].contact + '</p></a>'; }).join('') +
      '</div><div class="lock" style="margin-top:14px">🔒 Ouvrez Seine Fret puis Trans Normandie : ce matin leurs palettes sont dans le même camion, mais aucun des deux ne le voit.</div>';
  }
  var C = S.courses.filter(function (c) { return c.cli === cli && (!c.plan || S.planValidated || c.sent || c.fromQuote); });
  var props = S.requests.filter(function (r) { return r.cli === cli && r.st === 'proposee'; });
  var inv = S.invoices.filter(function (i) { return i.cli === cli; });
  var T = [['suivi', '📍 Mes courses du jour'], ['courses', '📄 Historique et documents'], ['factures', '💶 Factures'], ['demande', '➕ Demander une course']];
  var h = '<div class="row"><div><h1 style="margin:0">Bonjour ' + CLIENTS[cli].contact + '</h1><span class="muted">' + CLIENTS[cli].nom + ' · espace client Best Express</span></div><span class="sp"></span>' + (EMBED ? '<select data-f="switchcli">' + Object.keys(CLIENTS).map(function (k) { return '<option value="' + k + '"' + (k === cli ? ' selected' : '') + '>' + CLIENTS[k].nom + '</option>'; }).join('') + '</select>' : '<a class="btn s" href="#/client">Changer de client</a>') + '</div>';
  h += '<div class="tabs">' + T.map(function (t) { return '<button data-a="go" data-h="#/client/' + cli + '/' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '">' + t[1] + (t[0] === 'suivi' && props.length ? '<span class="n">' + props.length + '</span>' : '') + '</button>'; }).join('') + '</div>';
  if (tab === 'suivi') {
    S.requests.filter(function (r) { return r.cli === cli && (r.st === 'proposee' || (isApp(r) && (r.st === 'nouvelle' || r.st === 'lu')) || (r.st === 'acceptee' && r.okAt)); }).slice().reverse().forEach(function (r) { h += reqTrack(r); });
    var live = C.filter(function (c) { return c.date === TODAY; });
    if (!live.length) h += '<div class="card muted">Pas de course aujourd’hui.</div>';
    live.forEach(function (c) { h += clientCourseCard(c); });
    h += '<div class="lock" style="margin-top:12px">🔒 Vous ne voyez que vos courses : pas de carte en direct, pas d’autres arrêts, une heure d’arrivée calculée pour votre seule livraison.</div>';
  } else if (tab === 'courses') {
    h += '<div class="card tscroll"><table><tr><th>Course</th><th>Date</th><th>Trajet</th><th>Statut</th><th>Documents</th><th></th></tr>' + C.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).map(function (c) {
      return '<tr><td><b>' + c.id + '</b></td><td>' + c.date + '</td><td>' + esc(c.from) + ' → ' + esc(c.to) + '<br><small>' + esc(c.goods) + '</small></td><td>' + pill(ST, c.st) + (c.wait > S.params.franchise ? '<br><small>attente ' + c.wait + ' min</small>' : '') + '</td><td>' + (c.st === 'livree' ? docsBlock(c) : '<small class="muted">après livraison</small>') + '</td><td><button class="btn s" data-a="clientredo" data-id="' + c.id + '">🔁 Refaire</button></td></tr>';
    }).join('') + '</table></div>';
  } else if (tab === 'factures') {
    h += '<div class="card tscroll"><table><tr><th>Facture</th><th>Date</th><th>Montant HT</th><th>Échéance</th><th>Statut</th><th></th></tr>' + inv.slice().reverse().map(function (i) {
      var lt = lateOf(i);
      return '<tr><td><b>' + i.n + '</b></td><td>' + frDate(i.date) + '</td><td>' + eur(i.ht) + '</td><td>' + frDate(addDays(i.date, 30)) + '</td><td>' + (i.st === 'payee' ? '<span class="pill st-vert">Payée</span>' : lt > 0 ? '<span class="pill st-bord">Échue</span>' : '<span class="pill st-or">À régler</span>') + '</td><td><button class="btn s" data-a="showinv" data-n="' + i.n + '">📄 PDF + e-CMR</button></td></tr>';
    }).join('') + '</table><p class="note">Chaque facture arrive ici dès son émission, avec ses e-CMR. Tout se télécharge d’un coup pour la comptabilité.</p></div>';
  } else if (tab === 'demande') {
    var pf = ui.prefill && ui.prefill.cli === cli ? ui.prefill : null;
    var pre = pf || { from: 'Port de Rouen, hangar 12', to: 'Évreux, ZI n°2', goods: '6 palettes' };
    var inp = function (id, v) { return '<input id="' + id + '" list="adr" value="' + esc(v) + '" style="width:100%;font:inherit;padding:8px;border:1px solid var(--ligne);border-radius:8px">'; };
    var UT = usualTrips(cli).slice(0, 3);
    h += '<div class="card" style="max-width:560px"><h3>Demander une course</h3><p class="muted">Accusé de réception immédiat, offre complète sous 10 minutes, ici et par mail. Vous suivez l’avancement dans « En cours ».</p>' + (pf ? '<div class="alert g">🔁 Pré-rempli depuis la course ' + esc(pf.id) + '</div>' : '') +
      (UT.length ? '<div style="margin:0 0 10px"><small class="muted">🔁 Vos trajets habituels :</small><br>' + UT.map(function (c) { return '<button class="btn s" data-a="clientredo" data-id="' + c.id + '">' + esc(c.from.split(',')[0]) + ' → ' + esc(c.to.split(',')[0]) + '</button>'; }).join(' ') + '</div>' : '') +
      '<label>Où charger ?<br>' + inp('f-from', pre.from) + '</label><br><br><label>Où livrer ?<br>' + inp('f-to', pre.to) + '</label><datalist id="adr"><option>Port de Rouen, hangar 12</option><option>Évreux, ZI n°2</option><option>Caen, port</option><option>Le Havre, terminal de France</option><option>Beauvais, ZAC</option></datalist><br><br>' +
      '<label>Quand ?<br><select id="f-when"><option>Jeudi 17/12, le matin</option><option>Jeudi 17/12, l’après-midi</option><option>Aujourd’hui, urgent</option></select></label> ' +
      '<label>Quoi ?<br><input id="f-goods" value="' + esc(pre.goods) + '" style="font:inherit;padding:6px;border:1px solid var(--ligne);border-radius:8px"></label><br><br>' +
      '<button class="btn p" data-a="newreq" data-cli="' + cli + '">Envoyer ma demande</button></div>';
  }
  return h;
}
function reqTrack(r) {
  var idx = r.st === 'acceptee' ? 3 : r.st === 'proposee' ? 2 : 1, steps = ['📨 Reçue', '🧮 Chiffrage', '💶 Offre', '✅ Confirmée'];
  var L = ['<div>✅ <b>' + r.at + '</b> · Demande reçue, accusé de réception envoyé (écran + mail)</div>'];
  if (idx === 1) L.push('<div>⏳ Pascal prépare votre offre · réponse sous 10 minutes</div>');
  if (idx >= 2) L.push('<div>💶 <b>' + (r.offAt || r.at) + '</b> · Offre envoyée' + (r.auto ? ' automatiquement 🤖' : ' par Pascal') + '</div>');
  if (idx === 3) L.push('<div>✅ <b>' + r.okAt + '</b> · Vous avez accepté : course ' + esc(r.course || '') + ' confirmée, suivi ci-dessous</div>');
  return '<div class="card rtrack' + (idx === 2 ? ' due' : '') + '" style="margin-bottom:12px"><div class="row"><b>📨 Votre demande</b><span class="sp"></span><span class="pill ' + (idx === 3 ? 'st-vert' : 'st-or') + '">' + (idx === 1 ? 'Reçue' : idx === 2 ? 'Offre à accepter' : 'Confirmée') + '</span></div>' +
    '<p style="margin:6px 0">' + esc(r.when) + ' · ' + esc(r.from) + ' → ' + esc(r.to) + ' · ' + esc(r.goods) + '</p>' +
    '<div class="steps">' + steps.map(function (s, i) { return '<div class="s ' + (i < idx || idx === 3 ? 'done' : i === idx ? 'cur' : '') + '">' + s + '</div>'; }).join('') + '</div>' +
    '<div class="rtl">' + L.join('') + '</div>' +
    (idx === 2 ? '<div class="row" style="margin-top:8px"><div><b style="font-size:20px">' + eur(r.price) + ' HT</b><br><small class="muted">🚚 ' + (r.vehId && VEH[r.vehId] ? VEH[r.vehId].immat : 'camion confirmé à l’acceptation') + (r.drvId && DRIVERS[r.drvId] ? ' · ' + esc(DRIVERS[r.drvId].nom) : '') + ' · 30 min d’attente incluses</small></div><span class="sp"></span><button class="btn g" data-a="accept" data-id="' + r.id + '">✓ J’accepte</button></div><small class="muted">En acceptant, la course est créée et confirmée automatiquement.</small>' : '') + '</div>';
}
function clientCourseCard(c) {
  var steps = ['Confirmée', 'Chauffeur attribué', 'Chargée', 'En route vers vous', 'Livrée', 'e-CMR disponible'];
  var idx = { confirmee: 0, planifiee: 1, au_chargement: 1, chargee: 2, en_route: 3, sur_place: 3, livree: 4 }[c.st];
  if (c.st === 'livree' && c.docs.cmr) idx = 5;
  var label = { planifiee: 'Chargement prévu ' + (c.slot || ''), au_chargement: 'Le chauffeur est au chargement', chargee: 'Marchandise chargée · livraison prévue vers ' + c.eta, en_route: 'En route vers vous · arrivée estimée ' + c.eta, sur_place: 'Le chauffeur est arrivé chez vous', livree: 'Livrée à ' + c.delivered }[c.st] || '';
  return '<div class="card" style="margin-bottom:12px"><div class="row"><b>' + c.id + '</b> · ' + esc(c.from.split(',')[0]) + ' → ' + esc(c.to.split(',')[0]) + '<span class="sp"></span>' + (c.st === 'livree' ? '<span class="pill st-vert">Livrée</span>' : '<span class="pill st-or">En cours</span>') + '</div>' +
    '<h2 style="margin:12px 0 4px;color:var(--bord)">📍 ' + esc(label) + '</h2>' +
    '<div class="steps">' + steps.map(function (s, i) { return '<div class="s ' + (i < idx ? 'done' : i === idx ? (i === steps.length - 1 ? 'done' : 'cur') : '') + '">' + s + '</div>'; }).join('') + '</div>' +
    '<div class="grid g4" style="gap:8px;font-size:14px"><div><small class="muted">Chauffeur</small><br><b>' + drvNom(c) + '</b></div><div><small class="muted">Véhicule</small><br><b>' + (c.sub ? 'Partenaire' : VEH[c.veh].immat) + '</b></div><div><small class="muted">Chargement</small><br><b>' + (c.slot || '—') + '</b></div><div><small class="muted">Livraison</small><br><b>' + (c.delivered ? 'à ' + c.delivered : 'vers ' + c.eta) + '</b> <small>(' + (c.limit || '') + ')</small></div></div>' +
    (c.reserve ? '<div class="alert o">⚠️ Réserve notée à la livraison : ' + esc(c.reserve) + ' (photo disponible)</div>' : '') +
    (c.st === 'livree' ? '<div style="margin-top:10px">' + docsBlock(c) + '</div>' : '') + '</div>';
}

/* ----- Archives CMR ----- */
function archRows() {
  var live = S.courses.filter(function (c) { return c.st === 'livree' && c.docs && c.docs.cmr && c.cli; }).map(function (c) {
    return { id: c.id, cli: c.cli, date: c.date, to: c.to, scan: !!c.docs.scan, inv: c.inv || '', live: true };
  });
  return live.concat(S.archive || []);
}
function exArchives() {
  var f = ui.arch || (ui.arch = { cli: '', mois: '', q: '' });
  var all = archRows(), R = all.filter(function (r) {
    return (!f.cli || r.cli === f.cli) && (!f.mois || r.date.slice(3) === f.mois) && (!f.q || (r.id + ' ' + r.to + ' ' + cliNom(r.cli)).toLowerCase().indexOf(f.q.toLowerCase()) >= 0);
  });
  var miss = S.courses.filter(function (c) { return c.st === 'livree' && (!c.docs || !c.docs.cmr); });
  var h = '<div class="grid g4">' +
    '<div class="card kpi c"><div class="v">' + all.length + '</div><div class="l">🗂️ CMR archivées</div></div>' +
    '<div class="card kpi g"><div class="v">' + all.filter(function (r) { return r.scan; }).length + '</div><div class="l">📷 CMR papier scannées sur place</div></div>' +
    '<div class="card kpi b"><div class="v">' + all.filter(function (r) { return !r.scan; }).length + '</div><div class="l">✍️ e-CMR signées au doigt</div></div>' +
    '<div class="card kpi o"><div class="v">' + miss.length + '</div><div class="l">⬜ CMR manquante (' + miss.map(function (c) { return c.id; }).join(', ') + ')</div></div></div>';
  h += '<div class="alert b tip" style="margin-top:12px">ℹ️ <span>Plus d’archivage à la main : chaque CMR est <b>classée toute seule</b> par client, par mois et par course, <b>jointe à la facture</b> et <b>conservée 10 ans</b> avec sauvegarde. L’original papier va dans la bannette, puis dans la boîte du mois.</span></div>';
  h += '<div class="card" style="margin-top:12px"><div class="row">' +
    '<label>Client <select data-f="arch.cli"><option value="">Tous</option>' + Object.keys(CLIENTS).map(function (k) { return '<option value="' + k + '"' + (f.cli === k ? ' selected' : '') + '>' + CLIENTS[k].nom + '</option>'; }).join('') + '</select></label>' +
    '<label>Mois <select data-f="arch.mois"><option value="">Tous</option><option value="12"' + (f.mois === '12' ? ' selected' : '') + '>Décembre 2026</option><option value="11"' + (f.mois === '11' ? ' selected' : '') + '>Novembre 2026</option></select></label>' +
    '<label>🔎 <input type="search" data-f="arch.q" value="' + esc(f.q) + '" placeholder="N° de course, ville…" style="font:inherit;padding:6px;border:1px solid var(--ligne);border-radius:8px"></label>' +
    '<span class="sp"></span><button class="btn p" data-a="archzip">📦 Exporter en ZIP (' + R.length + ')</button></div>' +
    '<div class="tscroll" style="margin-top:10px"><table><tr><th>Date</th><th>Course</th><th>Client</th><th>Livraison</th><th>Document</th><th>Facture</th><th></th></tr>' +
    R.slice(0, 60).map(function (r, i) {
      return '<tr><td>' + esc(r.date) + '</td><td><b>' + esc(r.id) + '</b></td><td>' + cliNom(r.cli) + '</td><td>' + esc(r.to) + '</td><td>' + (r.scan ? '📷 CMR papier scannée' : '✍️ e-CMR signée') + '</td><td>' + (r.inv ? '<span class="pill st-vert">' + r.inv + '</span>' : '<span class="pill st-or">à facturer</span>') + '</td><td><button class="btn s" data-a="' + (r.live ? 'viewcmr' : 'viewarch') + '" data-id="' + esc(r.id) + '">👁️ Voir</button></td></tr>';
    }).join('') + '</table></div>' + (R.length > 60 ? '<p class="note">60 premières lignes affichées sur ' + R.length + '.</p>' : '') + (!R.length ? '<p class="muted">Aucune CMR pour ce filtre.</p>' : '') + '</div>';
  return h;
}

/* ----- Livreur ----- */
function tourSteps() {
  return [
    { btn: '📍 Je suis arrivé au chargement', t: '09:52', do: function () { set(['SF-5522', 'TN-0413'], 'au_chargement'); }, feed: 'Mehdi est au chargement, port de Rouen.' },
    { btn: '📷 Chargement terminé (photo des palettes)', t: '10:15', do: function () { set(['SF-5522', 'TN-0413'], 'chargee'); }, feed: 'SF-5522 et TN-0413 chargées, photo des palettes jointe.' },
    { btn: '🚚 Je pars vers Évreux', t: '10:20', do: function () { set(['SF-5522'], 'en_route'); }, feed: 'Mehdi en route vers Évreux (SF-5522).' },
    { btn: '📍 Arrivé à Évreux', t: '11:35', do: function () { set(['SF-5522'], 'sur_place'); }, feed: 'Mehdi arrivé à Évreux (SF-5522).' },
    { btn: '✍️ Valider l’e-CMR signée', t: '12:10', sign: 'SF-5522', do: function () { var c = byId('SF-5522'); c.docs.cmr = true; c.docs.sign = true; c.docs.photo = true; }, feed: 'e-CMR de SF-5522 signée sur le téléphone.' },
    { btn: '✅ Livraison terminée · envoyer à Zoé', t: '12:12', cls: 'g', do: function () { var c = byId('SF-5522'); c.st = 'livree'; c.delivered = '12h12'; c.bill = billIssues(c).length ? 'bloquee' : 'a_controler'; }, feed: 'SF-5522 livrée. e-CMR, photo et attente transmises à Zoé.', toast: 'SF-5522 livrée · documents chez Zoé' },
    { btn: '🚚 Je pars vers Vernon', t: '12:15', do: function () { set(['TN-0413'], 'en_route'); }, feed: 'Mehdi en route vers Vernon (TN-0413).' },
    { btn: '📍 Arrivé à Vernon', t: '12:58', do: function () { set(['TN-0413'], 'sur_place'); }, feed: 'Mehdi arrivé à Vernon (TN-0413).' },
    { btn: '📷 Scanner la CMR papier tamponnée', t: '13:08', scan: 'TN-0413', do: function () { var c = byId('TN-0413'); c.docs = { cmr: true, photo: true, scan: true, stamp: true }; }, feed: 'CMR papier de TN-0413 tamponnée, scannée sur place (2 pages) et transmise à Zoé.', toast: 'CMR de TN-0413 scannée · Zoé peut facturer' },
    { btn: '✅ Livraison terminée · envoyer à Zoé', t: '13:10', cls: 'g', do: function () { var c = byId('TN-0413'); c.st = 'livree'; c.delivered = '13h10'; c.bill = billIssues(c).length ? 'bloquee' : 'a_controler'; }, feed: 'TN-0413 livrée. Documents transmis à Zoé.', toast: 'TN-0413 livrée · documents chez Zoé' },
    { btn: '⏹ Fin de journée · rendre le véhicule', t: '17:30', do: function () { }, feed: 'Mehdi a pointé sa fin de journée (heures transmises pour la paie).' }
  ];
}
function set(ids, st) { ids.forEach(function (id) { byId(id).st = st; }); }
function dayBar(d) {
  var h = (S.hday || {})[d] || {}, b = function (k, t, c) { return '<button class="btn s ' + (c || '') + '" data-a="hday" data-k="' + k + '" data-d="' + d + '">' + t + '</button>'; };
  var st = !h.start ? b('start', '▶️ Je commence', 'p') : h.end ? '<span class="pill st-vert">✅ Journée ' + h.start + ' → ' + h.end + '</span>' : (h.pauseAt ? b('resume', '▶️ Je reprends', 'p') : b('pause', '☕ Pause')) + b('end', '⏹ Fin');
  return '<div class="daybar"><b>⏱️ Ma journée</b>' + (h.start && !h.end ? '<small> depuis ' + h.start + (h.pause ? ' · pause ' + h.pause + ' min' : '') + '</small>' : '') + '<span class="sp"></span>' + st + '<div><small class="muted">' + (S.hopt === 'B' ? '📲 Envoyé à Mobilic (remplace le livret)' : S.hopt === 'A' ? '📒 À reporter aussi dans votre livret' : '📒 Livret ou 📲 Mobilic : au choix de Pascal') + '</small></div></div>';
}
function curCourseForDriver() { return S.tourStep <= 5 ? byId('SF-5522') : byId('TN-0413'); }
function viewDriver(d) {
  var h = '';
  if (!EMBED) h += '<div class="row" style="margin-bottom:10px"><b>Livreur :</b>' + act(DRIVERS).map(function (k) { return '<a class="btn s' + (k === d ? ' p' : '') + '" href="#/livreur/' + k + '">' + DRIVERS[k].nom + '</a>'; }).join('') + '</div>';
  h += '<div class="phone"><div class="ph-top"><div class="row"><b>🚚 Best Express</b><span class="sp"></span><small>' + S.clock + '</small></div><div style="font-size:13px;opacity:.9">' + (DRIVERS[d] ? DRIVERS[d].nom : '') + ' · mardi 15/12</div></div><div class="ph-body">';
  if (d !== 'mehdi') {
    var mine = S.courses.filter(function (c) { return c.drv === d && c.date === TODAY; });
    h += mine.length ? mine.map(function (c) { return '<div class="stop"><b>' + c.id + '</b> · ' + esc(c.to) + '<br>' + pill(ST, c.st) + '</div>'; }).join('') : '<p class="muted">Pas de course aujourd’hui.</p>';
    h += photoCard(d, mine);
    h += '<p class="note">La démo complète se joue avec <a href="#/livreur/mehdi">Mehdi</a>.</p></div></div>';
    return h;
  }
  h += dayBar(d);
  var steps = tourSteps(), s = S.tourStep, cur = steps[s], a = byId('SF-5522'), b = byId('TN-0413'), cc = curCourseForDriver();
  h += '<div style="font-size:13px" class="muted">' + VEH.v2.nom + ' · ' + VEH.v2.immat + ' · 2e mission de la journée</div>';
  h += '<div class="stop ' + (s < 2 ? 'on' : 'ok') + '"><b>📦 Chargement · Port de Rouen, terminal Nord</b><br><small>entre 9h45 et 10h15 · SF-5522 (6 pal.) + TN-0413 (4 pal.)</small></div>';
  h += '<div class="stop ' + (s >= 2 && s <= 5 ? 'on' : s > 5 ? 'ok' : '') + '"><b>1 · SF-5522 · Seine Fret</b> ' + pill(ST, a.st) + '<br><small>📍 Évreux, ZI n°2, quai B · ' + a.limit + '<br>👤 Contact : M. Leroy (fictif) · hayon nécessaire</small>' + (s >= 2 && s <= 5 ? '<div style="margin-top:6px">' + docsMini(a) + '</div>' : '') + '</div>';
  h += '<div class="stop ' + (s >= 6 && s <= 9 ? 'on' : s > 9 ? 'ok' : '') + '"><b>2 · TN-0413 · Trans Normandie</b> ' + pill(ST, b.st) + '<br><small>📍 Vernon, parc des Douers · ' + b.limit + '</small>' + (s >= 6 && s <= 9 ? '<div style="margin-top:6px">' + docsMini(b) + '</div>' : '') + '</div>';
  if (cur) {
    var waiting = S.waitOn === cc.id;
    if (cc.st === 'sur_place') h += '<div class="stop" style="background:var(--or-l)">' + (waiting ? '<b>⏱️ Attente en cours depuis ' + S.waitStart + '</b><button class="bigbtn b" data-a="waitstop">⏹ Fin de l’attente</button>' : '<button class="btn" style="width:100%" data-a="waitstart">⏱️ Début de l’attente (horodaté)</button>' + (cc.wait ? '<br><small>Attente enregistrée : ' + cc.wait + ' min (' + esc(cc.waitLog.join(', ')) + ')</small>' : '')) + '</div>';
    if (cur.sign && !waiting) h += '<div class="stop"><b>✍️ Signature du réceptionnaire</b><br><small>Il signe avec le doigt : l’e-CMR est générée et jointe à la facture.</small><canvas id="sigpad" width="320" height="120" style="width:100%;height:120px;border:1px dashed var(--gris);border-radius:8px;touch-action:none;background:#fff;margin-top:6px"></canvas><button class="btn s" data-a="sigclear">Effacer</button></div>';
    if (cur.scan && !waiting) h += '<div class="stop"><b>📷 CMR papier tamponnée par le client</b><br><small>Le destinataire a son propre bon : on photographie la CMR avec son cachet. Recadrage automatique, 2 pages.</small><div class="row" style="margin-top:6px;justify-content:center;gap:10px">' + docSvg('scan') + docSvg('scan') + '</div><small>✅ Lisible · ✅ cachet détecté · Zoé pourra facturer tout de suite</small></div>';
    if (!waiting) h += '<button class="bigbtn ' + (cur.cls || '') + '" data-a="step">' + cur.btn + '</button>';
    h += photoCard(d, [a, b]);
    h += '<div class="minibtns"><button data-a="incident">⚠️ Signaler un problème</button><button data-a="nav">🗺️ Itinéraire</button><button data-a="call">📞 Contact site</button><button data-a="offline">📶 Hors connexion</button></div>';
  } else {
    h += '<div class="alert g">✅ Journée terminée. Heures transmises pour la paie.</div><button class="btn" data-a="replay">Rejouer la tournée</button>';
  }
  h += '<p class="note">Application web gratuite, sans coût par chauffeur. Une course à la fois, gros boutons utilisables avec des gants.</p></div></div>';
  return h;
}
function docsMini(c) { var d = c.docs; if (d.scan) return '<small>✅ CMR tamponnée scannée · ✅ photo · ✅ cachet' + (c.wait ? ' · ⏱️ ' + c.wait + ' min' : '') + '</small>'; return '<small>' + (d.cmr ? '✅' : '⬜') + ' e-CMR · ' + (d.photo ? '✅' : '⬜') + ' photo · ' + (d.sign ? '✅' : '⬜') + ' signature' + (c.wait ? ' · ⏱️ ' + c.wait + ' min' : '') + '</small>'; }
function initSigPad() {
  var cv = document.getElementById('sigpad'); if (!cv) return;
  var ctx = cv.getContext('2d'), drawing = false, drawn = false;
  ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.strokeStyle = '#1E6FA3';
  function pos(e) { var r = cv.getBoundingClientRect(); var p = e.touches ? e.touches[0] : e; return [(p.clientX - r.left) * cv.width / r.width, (p.clientY - r.top) * cv.height / r.height]; }
  function down(e) { drawing = true; var p = pos(e); ctx.beginPath(); ctx.moveTo(p[0], p[1]); e.preventDefault(); }
  function move(e) { if (!drawing) return; var p = pos(e); ctx.lineTo(p[0], p[1]); ctx.stroke(); drawn = true; e.preventDefault(); }
  function up() { if (drawing && drawn) ui.sigData = cv.toDataURL('image/png'); drawing = false; }
  cv.addEventListener('mousedown', down); cv.addEventListener('mousemove', move); cv.addEventListener('mouseup', up); cv.addEventListener('mouseleave', up);
  cv.addEventListener('touchstart', down, { passive: false }); cv.addEventListener('touchmove', move, { passive: false }); cv.addEventListener('touchend', up);
}
function autoSig() {
  var cv = document.createElement('canvas'); cv.width = 320; cv.height = 120; var x = cv.getContext('2d');
  x.strokeStyle = '#1E6FA3'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(30, 80);
  for (var i = 0; i < 8; i++) x.quadraticCurveTo(44 + i * 30, i % 2 ? 30 : 100, 60 + i * 30, 70);
  x.stroke(); return cv.toDataURL('image/png');
}
function cmrHtml(c) {
  if (c.docs && c.docs.scan) return scanHtml(c);
  var sig = S.sig[c.id];
  return '<div class="inv"><div class="hd"><img src="logo.svg" alt="Best Express"><div style="text-align:right"><b style="font-size:18px;color:var(--bord)">LETTRE DE VOITURE · e-CMR</b><br>N° ' + c.id + ' · ' + c.date + '/2026</div></div>' +
    '<table><tr><td><b>1. Expéditeur</b><br>' + esc(c.from) + '</td><td><b>2. Destinataire</b><br>' + esc(c.to) + '</td></tr>' +
    '<tr><td><b>16. Transporteur</b><br>Best Express · 191 route des Docks, 76120 Le Grand-Quevilly</td><td><b>Donneur d’ordre</b><br>' + cliNom(c.cli) + '</td></tr>' +
    '<tr><td><b>Marchandise</b><br>' + esc(c.goods) + (c.adr ? '<br>☢️ Matières dangereuses (ADR)' : '') + '</td><td><b>Véhicule</b><br>' + vehTxt(c) + ' · chauffeur ' + drvNom(c) + '</td></tr>' +
    '<tr><td><b>Livraison</b><br>' + (c.delivered ? 'le ' + c.date + ' à ' + c.delivered : '—') + (c.wait ? '<br>Attente horodatée : ' + c.wait + ' min' : '') + '</td><td><b>24. Réception</b><br>' + (c.docs.sign ? (sig ? '<img src="' + sig + '" alt="Signature du réceptionnaire" style="height:60px">' : docSvg('sign')) + '<br><small>signée sur le téléphone du livreur, horodatée et géolocalisée</small>' : '<span class="pill st-bord">non signée</span>') + '</td></tr>' +
    (c.reserve ? '<tr><td colspan="2"><b>Réserves</b> : ' + esc(c.reserve) + '</td></tr>' : '') + '</table><p style="font-size:12px;color:var(--gris)">Document fictif de démonstration. Archivé avec la course et joint à la facture.</p></div>';
}

function scanHtml(c) {
  var pg = '<svg viewBox="0 0 300 380" style="width:100%;max-width:300px;background:#fbf8f1;border:1px solid #cfd5db;box-shadow:0 2px 6px rgba(0,0,0,.12)" aria-label="Scan fictif de CMR papier">' +
    '<text x="16" y="28" font-size="16" font-weight="700" fill="#444">CMR · Lettre de voiture</text><text x="16" y="46" font-size="10" fill="#666">N° ' + esc(c.id) + ' · ' + esc(c.date) + '/2026</text>' +
    [70, 120, 170, 220].map(function (y, i) { return '<rect x="16" y="' + y + '" width="268" height="42" fill="none" stroke="#bbb"/><text x="22" y="' + (y + 14) + '" font-size="9" fill="#777">' + ['1. Expéditeur', '2. Destinataire', '16. Transporteur : Best Express', '6. Marchandise'][i] + '</text><text x="22" y="' + (y + 30) + '" font-size="11" fill="#1a2a6c" font-family="cursive">' + esc(['Port de Rouen', c.to, 'Grand-Quevilly', c.goods || 'palettes'][i]) + '</text>'; }).join('') +
    '<rect x="16" y="272" width="268" height="92" fill="none" stroke="#bbb"/><text x="22" y="286" font-size="9" fill="#777">24. Marchandise reçue (cachet et signature)</text>' +
    '<g transform="rotate(-7 200 325)"><rect x="140" y="296" width="130" height="52" rx="4" fill="none" stroke="#2f5fb3" stroke-width="3"/><text x="150" y="318" font-size="13" font-weight="700" fill="#2f5fb3">REÇU LE ' + esc(c.date) + '</text><text x="150" y="336" font-size="9" fill="#2f5fb3">Destinataire (fictif)</text></g>' +
    '<path d="M30 340 q14 -22 26 0 t24 -8 t24 8" stroke="#1a2a6c" stroke-width="2" fill="none"/></svg>';
  return '<div class="inv"><div class="hd"><img src="logo.svg" alt="Best Express"><div style="text-align:right"><b style="font-size:18px;color:var(--bord)">CMR PAPIER · SCAN</b><br>N° ' + c.id + ' · ' + cliNom(c.cli) + '</div></div>' +
    '<div class="grid g2" style="align-items:start"><div style="text-align:center">' + pg + '<br><small class="muted">Page 1 / 2 · recadrée et redressée automatiquement</small></div>' +
    '<div><p>📷 <b>Scannée sur place</b> par ' + drvNom(c) + (c.delivered ? ' le ' + c.date + ' à ' + c.delivered : '') + ', horodatée et géolocalisée.</p><p>✅ Cachet du destinataire lisible<br>✅ Signature présente<br>' + (c.reserve ? '⚠️ Réserve : ' + esc(c.reserve) : '✅ Pas de réserve') + '</p>' +
    '<p>🗂️ Classée automatiquement : <b>' + cliNom(c.cli) + ' › ' + (/\/11$/.test(c.date) ? 'novembre' : 'décembre') + ' 2026 › ' + c.id + '</b><br>🧾 Jointe à la facture du client<br>🔒 Conservée 10 ans, sauvegardée</p>' +
    '<p class="muted" style="font-size:13px">📦 L’original papier va dans la bannette au retour du chauffeur, puis dans la boîte du mois. Rien à rapprocher : tout est déjà en ligne.</p></div></div>' +
    '<p style="font-size:12px;color:var(--gris)">Document fictif de démonstration.</p></div>';
}

/* ----- Démo 3 écrans ----- */
function viewDemo() {
  return '<div class="demo3">' +
    '<div class="fr"><div class="lab" style="background:var(--bord)">🧭 Exploitation · Pascal et Zoé</div><iframe title="Exploitation" src="index.html?embed=1#/exploitation/jour"></iframe></div>' +
    '<div class="fr"><div class="lab" style="background:var(--bleu)">🏢 Client · ne voit que sa course</div><iframe title="Client" src="index.html?embed=1#/client/tn/suivi"></iframe></div>' +
    '<div class="fr"><div class="lab" style="background:#b88a00">🚚 Livreur · Mehdi</div><iframe title="Livreur" src="index.html?embed=1#/livreur/mehdi"></iframe></div></div>';
}

/* ---------- Actions ---------- */
function reqById(id) { return S.requests.filter(function (x) { return x.id === id; })[0]; }
function invByN(n) { return S.invoices.filter(function (x) { return x.n === n; })[0]; }
function planBest(o) {
  var dur = Math.max(1.5, Math.round((o.km / 65 + 1) * 4) / 4), P = planCourses(), best = null;
  [15, 13, 9, 7].forEach(function (st) {
    act(DRIVERS).forEach(function (d) {
      if (d === 'pascal') return;
      var mine = P.filter(function (c) { return c.drv === d; });
      if (mine.some(function (c) { return c.start < st + dur && c.start + c.dur > st; })) return;
      var s0 = Math.min.apply(null, mine.map(function (c) { return c.start; }).concat([st])), e0 = Math.max.apply(null, mine.map(function (c) { return c.start + c.dur; }).concat([st + dur]));
      if (e0 - s0 > 10) return;
      var v = act(VEH).filter(function (k) { return VEH[k].type === (o.need || 'T2') && (!VEH[k].adr || o.adr) && !P.some(function (c) { return c.veh === k && c.start < st + dur && c.start + c.dur > st; }); })[0];
      if (v && (!best || e0 - s0 < best.amp)) best = { d: d, v: v, st: st, amp: e0 - s0 };
    });
  });
  return { best: best, dur: dur };
}
function newPlanCourse(o) {
  var PB = planBest(o), best = PB.best, dur = PB.dur;
  var base = { docs: {}, wait: 0, waitLog: [], reserve: '', bill: null, date: TOMORROW, st: 'confirmee', plan: true, dur: dur };
  var c = best ? Object.assign(base, { start: best.st, drv: best.d, veh: best.v, why: 'Proposé : ' + DRIVERS[best.d].nom + ' est libre, amplitude ' + hh(best.amp) }, o)
    : Object.assign(base, { start: 7, drv: null, veh: null, sub: { partner: 'Transports Partenaire Vexin', cost: Math.round(o.price * 0.82) }, why: 'Aucun livreur libre : sous-traitance proposée' }, o);
  if (o.why && best) c.why = o.why + ' · ' + DRIVERS[best.d].nom + ' libre';
  S.courses.push(c); return c;
}
var A = {
  go: function (el) { ui.bell = false; go(el.dataset.h); },
  reset: function () { localStorage.removeItem(KEY); load(); ui = { modal: '', sel: null, chiffrage: null, prefill: null, sigData: null }; commit('Démo remise à zéro'); if (isDemo()) location.reload(); },
  pview: function (el) { ui.pview = el.dataset.k; render(); },
  more: function () { ui.more = !ui.more; render(); },
  morego: function (el) { ui.more = false; var h = el.getAttribute('href'); if (location.hash === h) render(); else location.hash = h; },
  closemodal: function () { ui.modal = ''; render(); },
  step: function () {
    var st = tourSteps()[S.tourStep]; if (!st) return;
    if (st.sign) S.sig[st.sign] = ui.sigData || autoSig();
    ui.sigData = null;
    st.do(); S.clock = st.t; S.tourStep++;
    commit(st.toast || st.feed, { who: 'Mehdi', txt: st.feed });
  },
  hopt: function (el) { S.hopt = el.dataset.k || null; commit(S.hopt ? 'Option ' + S.hopt + ' retenue pour le relevé des heures' : 'Choix de l’option remis à zéro', S.hopt ? { who: 'Pascal', txt: 'Relevé des heures : ' + HOPT[S.hopt][1] + '.' } : null); },
  hfix: function (el) { ui.modal = hFixModal(el.dataset.k); render(); },
  hfixsave: function (el) { var k = el.dataset.k, r = hRows().filter(function (x) { return x.k === k; })[0]; S.hcorr = S.hcorr || []; S.hcorr.push({ d: k, old: hm(r.en), nw: document.getElementById('hf-t').value.replace(':', 'h'), why: document.getElementById('hf-w').value, who: PREF.persona === 'zoe' ? 'Zoé' : 'Pascal' }); ui.modal = ''; commit('Correction enregistrée et tracée', { who: PREF.persona === 'zoe' ? 'Zoé' : 'Pascal', txt: 'Heures de ' + r.nom + ' corrigées (ancienne valeur gardée).' }); },
  hok: function (el) { var k = el.dataset.k, r = hRows().filter(function (x) { return x.k === k; })[0]; S.hcorr = S.hcorr || []; S.hcorr.push({ d: k, old: hm(r.en), nw: hm(r.en), why: 'Écart justifié (attente client, gazole…)', who: PREF.persona === 'zoe' ? 'Zoé' : 'Pascal' }); commit('Écart marqué justifié', null); },
  hexport: function () { var csv = 'Chauffeur;Date;Début;Fin;Pause (min);Heures;Km Quartix;État\n' + hRows().map(function (r) { return [r.nom, '15/12/2026', hm(r.st), hm(r.en), r.pause, hm(r.decl), r.km, r.lvl].join(';'); }).join('\n'); var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })); a.download = 'heures_15-12-2026_fictif.csv'; document.body.appendChild(a); a.click(); a.remove(); toast('Export paie téléchargé (données fictives)'); },
  hday: function (el) { var k = el.dataset.k, d = el.dataset.d; S.hday = S.hday || {}; var h = S.hday[d] = S.hday[d] || { pause: 0 }; var t = S.clock.replace(':', 'h');
    if (k === 'start') h.start = t; if (k === 'pause') h.pauseAt = hmin(t); if (k === 'resume') { h.pause += Math.max(15, hmin(t) - (h.pauseAt || hmin(t))); h.pauseAt = null; } if (k === 'end') h.end = t === h.start ? hm(hmin(t) + 480) : t;
    var lab = { start: 'Début de journée', pause: 'Pause', resume: 'Reprise', end: 'Fin de journée' }[k];
    commit(lab + ' noté' + (S.hopt === 'B' ? ' et envoyé à Mobilic' : S.hopt === 'A' ? ' (à reporter aussi dans le livret)' : ''), { who: DRIVERS[d].nom, txt: lab + ' à ' + t + (S.hopt === 'B' ? ' (Mobilic).' : '.') }); },
  replay: function () {
    S.tourStep = 0; S.clock = '09:40'; S.waitOn = null;
    ['SF-5522', 'TN-0413'].forEach(function (id) { var c = byId(id); c.st = 'planifiee'; c.docs = {}; c.wait = 0; c.waitLog = []; c.reserve = ''; c.bill = null; c.delivered = null; delete S.sig[id]; });
    commit('Tournée de Mehdi rejouée depuis le début');
  },
  waitstart: function () { var c = curCourseForDriver(); S.waitOn = c.id; S.waitStart = S.clock.replace(':', 'h'); commit('Attente démarrée sur ' + c.id, { who: 'Mehdi', txt: 'Début d’attente sur ' + c.id + ' à ' + S.waitStart + ' (horodaté).' }); },
  waitstop: function () {
    var c = byId(S.waitOn), p = S.clock.split(':'), m = +p[0] * 60 + +p[1] + 45;
    var H = Math.floor(m / 60), M = m % 60, end = H + 'h' + (M < 10 ? '0' : '') + M;
    c.wait = (c.wait || 0) + 45; c.waitLog.push(S.waitStart + ' → ' + end); S.clock = H + ':' + (M < 10 ? '0' : '') + M; S.waitOn = null;
    commit('Attente de 45 min enregistrée sur ' + c.id, { who: 'Mehdi', txt: 'Fin d’attente sur ' + c.id + ' : ' + c.wait + ' min, ' + eur(waitFee(c)) + ' facturés automatiquement (au-delà de ' + S.params.franchise + ' min).' });
  },
  sigclear: function () { ui.sigData = null; render(); },
  incident: function () { var c = curCourseForDriver(); c.reserve = '1 palette au filmage abîmé, marchandise acceptée'; c.docs.photo = true; commit('Incident signalé avec photo sur ' + c.id, { who: 'Mehdi', txt: 'Réserve sur ' + c.id + ' : palette au filmage abîmé (photo jointe).' }); },
  nav: function () { toast('Ouvre Waze ou Google Maps avec l’adresse de livraison'); },
  call: function () { toast('Appelle le contact sur site (numéro fictif)'); },
  offline: function () { toast('Sans réseau, les gestes restent sur le téléphone et partent au retour du réseau'); },
  viewdoc: function (el) {
    var c = byId(el.dataset.id), ok = c.docs.photo;
    ui.modal = '<h3>Photo de livraison · ' + c.id + '</h3>' + (ok ? '<div style="text-align:center;transform:scale(3);transform-origin:top center;height:190px">' + docSvg('photo') + '</div><p class="muted">Photo fictive. Dans l’outil, la photo prise par le livreur, horodatée et géolocalisée.</p>' : '<div class="alert r">Photo pas encore transmise.</div>') + '<div class="row"><span class="sp"></span><button class="btn" data-a="closemodal">Fermer</button></div>';
    render();
  },
  viewarch: function (el) {
    var r = (S.archive || []).filter(function (x) { return x.id === el.dataset.id; })[0]; if (!r) return;
    var c = { id: r.id, cli: r.cli, date: r.date, from: 'Rouen, port', to: r.to, goods: 'palettes', veh: 'v3', drv: 'sofiane', delivered: '10h00', wait: 0, reserve: '', docs: r.scan ? { cmr: true, scan: true, stamp: true, photo: true } : { cmr: true, sign: true, photo: true } };
    ui.modal = cmrHtml(c) + '<div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn" data-a="closemodal">Fermer</button></div>'; render();
  },
  archzip: function () {
    var f = ui.arch || {}, R = archRows().filter(function (r) { return (!f.cli || r.cli === f.cli) && (!f.mois || r.date.slice(3) === f.mois) && (!f.q || (r.id + ' ' + r.to + ' ' + cliNom(r.cli)).toLowerCase().indexOf(f.q.toLowerCase()) >= 0); });
    var name = 'CMR_' + (f.cli ? CLIENTS[f.cli].nom.replace(/[^A-Za-zÀ-ÿ]+/g, '-') : 'tous-clients') + '_' + (f.mois ? '2026-' + f.mois : '2026') + '.zip';
    ui.modal = '<h3>📦 ' + esc(name) + '</h3><p class="muted">' + R.length + ' CMR en PDF, classées par client puis par mois. Prêt pour un client qui réclame ses preuves de livraison, ou pour le comptable.</p><div class="msg mail" style="max-height:260px;overflow:auto">' +
      R.slice(0, 25).map(function (r) { return cliNom(r.cli) + ' / ' + (r.date.slice(3) === '11' ? '2026-11' : '2026-12') + ' / ' + r.id + '_CMR' + (r.scan ? '_scan' : '') + '.pdf'; }).join('\n') + (R.length > 25 ? '\n… et ' + (R.length - 25) + ' autres' : '') + '</div><div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn" data-a="closemodal">Fermer</button><button class="btn p" data-a="archdl">⬇️ Télécharger</button></div>';
    render();
  },
  archdl: function () { ui.modal = ''; render(); toast('ZIP téléchargé (démonstration : aucun fichier réel)'); },
  viewcmr: function (el) { ui.modal = cmrHtml(byId(el.dataset.id)) + '<div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn" data-a="closemodal">Fermer</button></div>'; render(); },
  chiffrer: function (el) { ui.chiffrage = el.dataset.id; render(); },
  aicheck: function (el) { var r = reqById(el.dataset.id); r.st = 'lu'; ui.chiffrage = r.id; commit('Ordre AM-7715 lu par l’IA', { who: 'IA', txt: 'Ordre PDF d’Atlantique Messagerie lu : 8 champs remplis, 1 à vérifier (ADR). Prix imposé comparé au plancher.' }); },
  price: function (el) {
    var r = reqById(el.dataset.id), k = costOf(r.km, r.veh, { adr: r.adr }), g = gridPrice(r.cli, r.km, { adr: r.adr, urg: r.urg }), d = el.dataset.d;
    r.price = d === 'conseil' ? Math.round(k.conseil / 5) * 5 : d === 'grille' ? Math.round(g.total / 5) * 5 : d === 'appris' ? learnedPrice(r) : r.price + Number(d);
    commit();
  },
  brief: function () { toast('Point envoyé à Pascal sur WhatsApp (démonstration)'); phoneNotif('🧭 Le point de Zoé', 'Demandes, marges, factures, parc : tout est résumé. Touchez pour lire.'); },
  scrollto: function (el) { var t = document.getElementById(el.dataset.t); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  kpi: function (el) { var K = KPI[el.dataset.k]; if (!K[4]) { if (el.dataset.k === 'util') { ui.modal = leverModal('camions'); render(); return; } go(el.dataset.k === 'demandes' ? '#/exploitation/demandes' : el.dataset.k === 'leviers' ? '#/exploitation/tableau' : '#/exploitation/facturation'); return; } ui.modal = '<h3>' + K[0] + ' ' + K[1] + ' · ' + K[3]() + '</h3>' + coursesTable(K[4]()) + '<div class="row" style="margin-top:10px"><span class="sp"></span><button class="btn" data-a="closemodal">Fermer</button></div>'; render(); },
  kpidel: function (el) { S.kpis = S.kpis.filter(function (k) { return k !== el.dataset.k; }); commit('Indicateur retiré'); },
  kpiaddm: function () { var L = Object.keys(KPI).filter(function (k) { return S.kpis.indexOf(k) < 0; }); ui.modal = '<h3>＋ Ajouter un indicateur à l’accueil</h3>' + (L.length ? L.map(function (k) { return '<div class="bi"><span style="font-size:20px">' + KPI[k][0] + '</span><div><b>' + KPI[k][1] + '</b><br><small>Aujourd’hui : ' + KPI[k][3]() + '</small></div><button class="btn s p" data-a="kpiadd" data-k="' + k + '">Ajouter</button></div>'; }).join('') : '<p class="muted">Tous les indicateurs sont déjà affichés.</p>') + '<div class="row" style="margin-top:10px"><span class="sp"></span><button class="btn" data-a="closemodal">Fermer</button></div>'; render(); },
  kpiadd: function (el) { S.kpis.push(el.dataset.k); ui.modal = ''; commit('Indicateur ajouté à l’accueil'); },
  fleetnew: function (el) { fleetModal(el.dataset.kind, el.dataset.k); },
  fleetsave: function (el) {
    var kind = el.dataset.kind, O = kind === 'veh' ? VEH : DRIVERS, k = el.dataset.k || (kind === 'veh' ? 'v' : 'd') + Date.now().toString(36).slice(-5), x = O[k] || {}, g = function (id) { var e = document.getElementById('fl-' + id); return e ? e.value : ''; };
    if (kind === 'veh') { x.immat = g('immat').toUpperCase(); x.type = g('type'); x.nom = g('nom'); x.frigo = x.type === 'FR'; x.adr = !!g('adr'); x.ct = g('ct'); x.chrono = g('chrono') || null; x.assur = g('assur') || null; x.km = Number(g('km')) || 0; if (!x.ent) x.ent = { vid: x.km, pneu: x.km }; }
    else { x.nom = g('nom'); x.adr = !!g('adr'); x.permis = g('permis') || null; x.vm = g('vm'); x.carte = g('carte'); x.adrExp = g('adrExp') || null; }
    O[k] = x; ui.modal = ''; commit((el.dataset.k ? 'Modifié : ' : 'Ajouté : ') + (kind === 'veh' ? x.immat : x.nom) + (el.dataset.k ? '' : ' · disponible dans le planning'));
  },
  fleetdel: function (el) {
    var kind = el.dataset.kind, O = kind === 'veh' ? VEH : DRIVERS, x = O[el.dataset.k], n = 0; x.off = true;
    S.courses.forEach(function (c) { if (c.plan && c.date === TOMORROW && c[kind] === el.dataset.k) { c[kind] = null; n++; } });
    commit((kind === 'veh' ? x.immat : x.nom) + ' supprimé' + (n ? ' · ' + n + ' course' + (n > 1 ? 's' : '') + ' de demain à réaffecter' : ''));
  },
  fleetback: function (el) { var O = el.dataset.kind === 'veh' ? VEH : DRIVERS; O[el.dataset.k].off = false; commit('Restauré'); },
  bper: function (el) { ui.bper = el.dataset.k; ui.bsel = {}; render(); },
  billf: function (el) { ui.billf = el.dataset.k; ui.bsel = {}; render(); },
  bstep: function (el) { bulkMove(null, Number(el.dataset.d)); },
  bapply: function () { var v = document.getElementById('bto').value; if (!v) { toast('Choisissez l’étape'); return; } bulkMove(v, 0); },
  bclear: function () { ui.bsel = {}; render(); },
  billv: function (el) { ui.billv = el.dataset.k; render(); },
  bsort: function (el) { ui.bsort = ui.bsort === el.dataset.k ? '-' + el.dataset.k : el.dataset.k; render(); },
  ordok: function (el) { var c = byId(el.dataset.id); if (!el.dataset.ok) { ui.modal = ordFiche(c); render(); return; } ui.modal = ''; c.prov = false; commit('Ordre reçu et lu : ' + c.id + ' confirmée', { who: 'IA', txt: 'Ordre d’affrètement de ' + cliNom(c.cli) + ' reçu par mail et lu : mêmes adresses, même prix (' + eur(c.price) + '). Rattaché à ' + c.id + ', course confirmée. Aucun écart.' }); },
  pickdone: function (el) { var x = (S.pickups || []).filter(function (p) { return p.id === el.dataset.id; })[0]; x.done = true; commit('Marchandise de ' + x.course + ' au dépôt pour la nuit', { who: DRIVERS[x.drv].nom, txt: 'Enlèvement ' + x.id + ' fait : ' + x.goods + ' au dépôt, prêt pour demain matin.' }); },
  bankm: function () { ui.bank = null; ui.modal = bankModal(); render(); },
  bankdemo: function () { ui.bank = bankMatch(bankParse(bankDemoRows())); ui.modal = bankModal(); render(); },
  bankreset: function () { ui.bank = null; ui.modal = bankModal(); render(); },
  bankapply: function () { var n = 0, tot = 0; (ui.bank || []).forEach(function (x) { if (x.on && x.inv) { var i = invByN(x.inv); if (i && i.st !== 'payee') { i.st = 'payee'; i.paidAt = x.date; n++; tot += x.amt; } } }); ui.bank = null; ui.modal = ''; commit(n + ' règlement' + (n > 1 ? 's' : '') + ' pointé' + (n > 1 ? 's' : '') + ' depuis le relevé (' + eur(tot) + ')', { who: 'Zoé', txt: 'Relevé bancaire importé : ' + n + ' facture(s) passée(s) en payée(s), ' + eur(tot) + ' TTC.' }); },
  levdet: function (el) { ui.modal = leverModal(el.dataset.k); render(); },
  rentdet: function (el) { ui.modal = rentModal(el.dataset.k); render(); },
  per: function (el) { var r = el.dataset.r.split('-'); ui.p0 = '2026-12-' + (r[0] < 10 ? '0' : '') + r[0]; ui.p1 = '2026-12-' + (r[1] < 10 ? '0' : '') + r[1]; render(); },
  padd: function (el) { paramAdd(el.dataset.kind, null); },
  pdup: function (el) { paramAdd(el.dataset.kind, el.dataset.i); },
  pdel: function (el) { paramDel(el.dataset.kind, el.dataset.i); },
  cliback: function (el) { CLIENTS[el.dataset.k].archived = false; commit('Client restauré'); },
  slotnew: function (el) { slotModal(el.dataset.drv || '', el.dataset.h || 9); },
  slotsave: function () {
    var g = function (id) { return document.getElementById(id).value; }, cli = g('sl-cli'), km = Number(g('sl-km')) || 120;
    var c = { id: cli.toUpperCase() + '-N' + (S.courses.length + 1), cli: cli, from: g('sl-from'), to: g('sl-to'), goods: g('sl-goods'), need: g('sl-need'), km: km, price: Number(g('sl-price')) || Math.round(gridPrice(cli, km).total), docs: {}, wait: 0, waitLog: [], reserve: '', bill: null, date: TOMORROW, st: 'confirmee', plan: true, start: Number(g('sl-h')), dur: Math.max(1.5, Math.round((km / 65 + 1) * 4) / 4), drv: g('sl-drv') || null, veh: g('sl-veh') || null, why: 'Créneau créé par Pascal' };
    S.courses.push(c); ui.modal = ''; ui.sel = c.id; commit('Créneau créé : ' + c.id + ' à ' + hh(c.start), { who: 'Pascal', txt: 'Nouveau créneau ' + c.id + ' (' + cliNom(cli) + ') à ' + hh(c.start) + '.' });
  },
  pres: function () { PREF.pres = !PREF.pres; savePref(); render(); },
  bell: function () { ui.bell = !ui.bell; render(); },
  mback: function () { ui.chiffrage = null; render(); },
  fpause: function () { ui.fpause = !ui.fpause; var f = document.querySelector('.film'); if (f) f.classList.toggle('paused', ui.fpause); var b = document.querySelector('[data-a=fpause]'); if (b) { b.textContent = ui.fpause ? '▶ Reprendre' : '⏸ Pause'; b.classList.toggle('p', ui.fpause); } clearTimeout(FILM_T); if (!ui.fpause && ui.fplay) { var i = ui.fi || 0; if (i < FILM.length - 1) FILM_T = setTimeout(function () { if (route().space === 'film' && ui.fplay && !ui.fpause) { ui.fi = i + 1; render(); } }, 6000); } },
  filmquit: function () { clearTimeout(FILM_T); ui.fplay = false; ui.fpause = false; go('#/exploitation/jour'); },
  filmstart: function () { ui.fi = 0; ui.fplay = false; ui.fpause = false; PREF.tour = null; savePref(); go('#/film'); },
  fgo: function (el) { var n = Number(el.dataset.i); if (n < 0 || n >= FILM.length) return; ui.fi = n; ui.fpause = false; ui.fk = (ui.fk || 0) + 1; render(); },
  fplay: function () { ui.fplay = !ui.fplay; render(); },
  tourold: function () { ui.keepModal = true; PREF.tour = 0; savePref(); TOUR[0][3](); render(); },
  tourgo: function (el) { ui.keepModal = true; PREF.tour = Number(el.dataset.i); TOUR[PREF.tour][3](); savePref(); render(); },
  tourend: function () { PREF.tour = null; savePref(); render(); },
  answer: function (el) {
    ui.chiffrage = el.dataset.id; ui.bell = false; if (route().a === 'demandes') render(); else go('#/exploitation/demandes');
    setTimeout(function () { var e = document.getElementById('chif'); if (e && !isTel()) e.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 120);
  },
  nudge: function (el) { var r = reqById(el.dataset.id); commit('Pascal relancé : notification renvoyée sur son iPhone', { who: 'Zoé', txt: 'Relance de Pascal : ' + cliNom(r.cli) + ' attend depuis ' + waitMin(r) + ' min.' }); phoneNotif('📣 Zoé vous relance', cliNom(r.cli) + ' attend une réponse depuis ' + waitMin(r) + ' min'); },
  autotog: function () { S.params.auto = !S.params.auto; if (S.params.autoMarge == null) S.params.autoMarge = 20; commit(S.params.auto ? 'Réponse automatique activée (dans le cadre)' : 'Réponse automatique désactivée', null); },
  phview: function (el) { var p = (S.photos || [])[+el.dataset.i]; if (!p) return; ui.modal = '<h3>' + PHK[p.k] + ' · ' + p.cid + '</h3><p class="muted" style="margin-top:0">Prise par ' + esc(p.by) + ' à ' + p.at + ' · horodatée, rattachée à la course</p>' + (p.data ? '<img src="' + p.data + '" style="max-width:100%;border-radius:10px">' : '<p class="muted">Photo archivée (la maquette ne garde que les 8 dernières images).</p>') + '<div class="row" style="margin-top:10px"><span class="sp"></span><button class="btn" data-a="closemodal">Fermer</button></div>'; render(); },
  phlist: function (el) { var c = byId(el.dataset.id); if (!c) return; ui.modal = '<h3>📷 Photos de ' + c.id + ' · ' + cliNom(c.cli) + '</h3>' + (photoThumbs(c) || '<p class="muted">Aucune photo.</p>') + '<div class="row" style="margin-top:10px"><span class="sp"></span><button class="btn" data-a="closemodal">Fermer</button></div>'; render(); },
  simform: function () {
    var i = S.simN = (S.simN || 0) + 1, X = [
      { cli: 'cv', canal: 'Formulaire', src: 'qr', from: 'Le Havre, port 2000', to: 'Caen, ZI Mondeville', goods: '6 palettes · 3 t', km: 270 },
      { cli: 'pm', canal: 'Mail', from: 'Rouen, rive droite', to: 'Amiens, centre', goods: '3 palettes', km: 240, text: 'Bonjour Pascal, avez-vous un camion demain matin pour 3 palettes de Rouen vers Amiens ? Merci. Léa, Pharma Médic Normandie' },
      { cli: 'na', canal: 'Formulaire', src: 'espace', from: 'Rouen, port', to: 'Beauvais, ZAC', goods: '9 palettes', km: 170 }][(i - 1) % 3];
    var r = Object.assign({ id: 'SI-' + i, at: S.clock, ts: Date.now(), when: 'Demain matin', veh: 'T2', adr: false, urg: false, st: 'nouvelle', express: true }, X);
    S.requests.push(r); ui.inb = { src: '', st: 'todo' };
    commit('Nouvelle demande · ' + srcTxt(r) + ' : ' + cliNom(r.cli), { who: cliNom(r.cli), txt: 'Demande reçue (' + srcTxt(r) + ') : ' + r.goods + ', ' + r.from + ' → ' + r.to + '. Accusé de réception envoyé automatiquement.' });
    phoneNotif(SRC[srcOf(r)][0] + ' Nouvelle demande · ' + cliNom(r.cli), r.goods + ', ' + r.from + ' → ' + r.to + ', demain matin. Touchez pour chiffrer.');
  },
  newcli: function (el) { var q = el.dataset.q; A.pickcli({ dataset: { k: demoClient(cap(q), 'Client') } }); },
  pickcli: function (el) { ui.waCli = el.dataset.k; document.getElementById('wa-pick').innerHTML = pickChip(); document.getElementById('wa-res').innerHTML = ''; document.getElementById('wa-q').value = ''; var t = document.getElementById('wa-txt'); if (t) t.focus(); },
  unpick: function () { ui.waCli = null; document.getElementById('wa-pick').innerHTML = pickChip(); document.getElementById('wa-q').focus(); },
  help: function () { ui.help = !ui.help; if (ui.help && !ui.helpLog) ui.helpLog = [['b', 'Bonjour 👋 Je suis l’aide de l’outil. Posez votre question ou touchez un sujet ci-dessous.']]; render(); var i = document.getElementById('help-q'); if (i) i.focus(); },
  helpask: function (el) { helpAsk(el.dataset.q || (document.getElementById('help-q') || {}).value || ''); },
  wapastecb: function () { var e = document.getElementById('wa-txt'); if (!navigator.clipboard || !navigator.clipboard.readText) { e.focus(); toast('Appui long dans la zone › Coller'); return; } navigator.clipboard.readText().then(function (t) { e.value = t; e.focus(); toast('Message collé'); }).catch(function () { e.focus(); toast('Appui long dans la zone › Coller'); }); },
  waex: function () { var e = document.getElementById('wa-txt'); e.value = WA_EX[(ui.exi = ((ui.exi || 0) + 1)) % WA_EX.length]; ui.waCli = parseWa(e.value, '').cli || ui.waCli; document.getElementById('wa-pick').innerHTML = pickChip(); e.focus(); },
  reqzero: function () { ui.chiffrage = null; render(); },
  inb: function (el) { (ui.inb || (ui.inb = { src: '', st: 'todo' }))[el.dataset.k] = el.dataset.v; render(); },
  inbplan: function (el) { showInPlan(el.dataset.id, true); },
  gopaste: function () { var e = document.getElementById('wa-paste'); if (e) e.scrollIntoView({ block: 'start', behavior: 'smooth' }); },
  wahist: function (el) {
    var k = el.dataset.cli, L = S.requests.filter(function (r) { return r.cli === k; }), c = CLIENTS[k];
    var b = function (who, t, txt) { return '<div class="hb ' + who + '"><small>' + t + '</small>' + esc(txt) + '</div>'; };
    ui.modal = '<h3>💬 Dernier échange WhatsApp · ' + esc(c.contact) + ' (' + esc(c.nom) + ')</h3><p class="muted" style="margin-top:0">' + (TEL[k] || '06 00 00 00 00') + '. L’outil garde seulement <b>le dernier échange</b> avec ce client : le suivant l’efface. L’historique complet reste dans WhatsApp sur le téléphone de Pascal. Les courses, prix et factures restent, eux, dans l’outil.</p><div class="hist">' +
      L.map(function (r) { return '<div class="hday">' + r.id + ' · ' + esc(r.when || '') + '</div>' + (r.text ? b('cli', r.at + ' · ' + c.contact, r.text) : '') + (r.canal === 'WhatsApp' ? b('auto', r.at + ' · accusé automatique', 'Bonjour et merci pour votre message… formulaire en ligne, 2 minutes') : '') +
        (r.st === 'proposee' || r.st === 'acceptee' ? b('pas', 'Pascal · offre', eur(r.price) + ' HT · ' + (r.goods || '') + ' · ' + (r.from || '') + ' → ' + (r.to || '')) : '') + (r.st === 'acceptee' ? b('cli', c.contact, '✅ Offre acceptée, course créée') : r.st === 'refusee' ? b('cli', c.contact, '❌ Refusée') : ''); }).join('') +
      '</div><div class="row" style="margin-top:10px"><span class="sp"></span><button class="btn" data-a="closemodal">Fermer</button></div>';
    render();
  },
  wapaste: function () {
    var t = document.getElementById('wa-txt').value.trim(), ex = !t;
    if (ex) { t = WA_EX[(ui.exi = ((ui.exi || 0) + 1)) % WA_EX.length]; }
    if (!ex && !ui.waCli) { var sig = (t.match(/([A-ZÀ-Ý][a-zà-ÿ]+)[\s.!]*$/) || [0, 'Client'])[1]; ui.waCli = demoClient('Client test (démo)', sig); }
    var P = parseWa(t, ex ? '' : ui.waCli), k = ex ? (P.cli || cliList()[0]) : ui.waCli; ui.waCli = null;
    var r = { id: 'WA-' + Date.now().toString(36).slice(-4).toUpperCase(), cli: k, canal: 'WhatsApp', at: S.clock, ts: Date.now(), text: t, from: P.from, to: P.to, when: P.when, goods: P.goods, km: P.km, kmManual: P.kmEst || undefined, kmEst: P.kmEst, veh: P.veh, adr: P.adr, urg: P.urg, st: 'lu', express: true };
    S.requests.push(r); ui.chiffrage = r.id;
    var gone = 0;
    S.requests = S.requests.filter(function (x) { if (x !== r && x.cli === k && x.canal === 'WhatsApp' && x.st !== 'nouvelle' && x.st !== 'lu') { gone++; return false; } return true; });
    commit('Message WhatsApp lu : ' + CLIENTS[k].nom + (gone ? ' · l’échange précédent est effacé (seul le dernier est gardé)' : ''), { who: 'IA', txt: 'Message WhatsApp de ' + CLIENTS[k].contact + ' lu : ' + P.goods + ' ' + P.from + ' → ' + P.to + ', ' + P.when + ' (' + P.km + ' km avec retour dépôt). Chiffrage prêt.' });
  },
  waoffer: function (el) { ui.modal = waOfferModal(reqById(el.dataset.id)); render(); },
  propose: function (el) {
    ui.modal = '';
    var r = reqById(el.dataset.id); r.st = 'proposee'; r.answeredMin = waitMin(r);
    if (r.clientPrice == null) { S.priceLog.push({ cli: r.cli, at: TODAY, suggest: r.suggest || r.price, final: r.price, who: 'Pascal' }); if (r.price !== r.suggest) S.feed.unshift({ t: S.clock, who: 'Outil', txt: 'Prix corrigé par Pascal (' + eur(r.suggest) + ' → ' + eur(r.price) + ') : noté, l’outil en tiendra compte pour ' + cliNom(r.cli) + '.' }); }
    r.offAt = S.clock;
    commit('Proposition envoyée à ' + cliNom(r.cli), { who: 'Pascal', txt: 'Proposition ' + eur(r.price) + ' HT envoyée à ' + cliNom(r.cli) + ' en ' + minsSince(r.at) + ' min (' + (isApp(r) ? 'dans son espace client + mail' : srcOf(r) === 'mail' ? 'e-mail + lien de devis' : 'WhatsApp + lien de devis') + ').' });
  },
  refuse: function (el) { var r = reqById(el.dataset.id); r.st = 'refusee'; commit('Demande refusée : sous le prix plancher', { who: 'Pascal', txt: 'Ordre de ' + cliNom(r.cli) + ' refusé poliment : prix sous le plancher.' }); },
  accept: function (el) {
    var r = reqById(el.dataset.id); if (!r || r.st === 'acceptee') return; r.okAt = S.clock;
    var id = r.cli.toUpperCase() + '-' + (7800 + S.courses.length);
    newPlanCourse({ id: id, cli: r.cli, from: r.veille ? 'Dépôt Grand-Quevilly (chargé la veille)' : r.from, to: r.to, goods: r.goods, need: r.veh, km: r.km, price: r.price, adr: r.adr, fromQuote: true });
    var cN = byId(id); if (cN) { cN.prov = r.canal === 'WhatsApp'; if (r.veille) {
      var C3 = circuit(r), kmL = C3 ? C3.legs[2][2] + C3.legs[3][2] : r.km; cN.start = 6; cN.dur = Math.round((kmL / 75 + 1) * 4) / 4; cN.veille = true;
      var P3 = planCourses().filter(function (c) { return c !== cN; }), e3 = cN.start + cN.dur, free = function (f, v) { return !P3.some(function (c) { return c[f] === v && c.start < e3 && c.start + c.dur > cN.start; }); };
      cN.drv = act(DRIVERS).filter(function (d) { return d !== 'pascal' && free('drv', d); })[0] || null;
      cN.veh = act(VEH).filter(function (k) { return VEH[k].type === (r.veh || 'T2') && !VEH[k].adr && free('veh', k); })[0] || act(VEH).filter(function (k) { return VEH[k].type === 'T2' && free('veh', k); })[0] || null; cN.sub = null;
      cN.why = 'Livraison tôt : marchandise chargée la veille · ' + (cN.drv ? DRIVERS[cN.drv].nom + ' libre de 6h à ' + hh(e3) : 'aucun chauffeur libre : à choisir'); } }
    var orig = cN ? { veh: cN.veh, drv: cN.drv, sub: cN.sub, start: cN.start, why: cN.why } : null, clash = false;
    if (cN && r.vehId && VEH[r.vehId]) { cN.veh = r.vehId; cN.sub = null;
      var Po = planCourses().filter(function (c) { return c !== cN; }), fr = function (f, v, st) { return !Po.some(function (c) { return c[f] === v && c.start < st + cN.dur && c.start + c.dur > st; }); };
      if (!cN.veille) { var w2 = wantH(r), st2 = freeStart(r.vehId, r.drvId, cN.dur, cN, w2 != null ? w2 : cN.start); if (st2 == null) st2 = vehFreeStart(r.vehId, cN.dur, cN); if (st2 != null) cN.start = st2; }
      if (!r.drvId && cN.drv && !fr('drv', cN.drv, cN.start)) cN.drv = act(DRIVERS).filter(function (d) { return d !== 'pascal' && fr('drv', d, cN.start); })[0] || null;
      clash = !cN.veille && !fr('veh', r.vehId, cN.start); }
    if (cN && r.drvId && DRIVERS[r.drvId]) { cN.drv = r.drvId; cN.sub = null;
      if (!cN.veille && !clash) { var st3 = freeStart(cN.veh, cN.drv, cN.dur, cN, cN.start); if (st3 != null) cN.start = st3; } }
    if (clash) { Object.assign(cN, orig); cN.why = '⚠️ ' + VEH[r.vehId].immat + ' annoncé au client mais pris toute la journée : ' + (orig.sub ? 'sous-traitance proposée' : 'autre camion proposé') + ', prévenir le client du changement d’immatriculation'; }
    else if (cN && (r.vehId || r.drvId)) cN.why = 'Annoncé au client dans l’offre : ' + (r.vehId ? VEH[r.vehId].immat : '') + (r.drvId ? ', ' + DRIVERS[r.drvId].nom : ', chauffeur à préciser') + (cN.veille ? ' · livraison tôt, chargé la veille' : '');
    if (r.veille) { var nd = nearestDrv(r.from); (S.pickups = S.pickups || []).push({ id: id + '-E', course: id, cli: r.cli, from: r.from, goods: r.goods, drv: nd.d, why: DRIVERS[nd.d].nom + ' est le plus proche (finit à ' + nd.from + ', ' + nd.dist + ' km du chargement)' }); }
    r.st = 'acceptee'; r.course = id;
    commit('Accord de ' + cliNom(r.cli) + ' : course ' + id + (cN && cN.prov ? ' créée en provisoire (en attente de l’ordre par mail)' : ' créée') + (r.veille ? ' · enlèvement à faire aujourd’hui' : ''), { who: cliNom(r.cli), txt: 'Devis accepté (' + eur(r.price) + ' HT). Course ' + id + ' créée dans le planning, confirmation envoyée.' });
    if (route().space === 'exploitation' && !EMBED) showInPlan(id);
  },
  redo: function (el) {
    var m = S.models.filter(function (x) { return x.id === el.dataset.id; })[0];
    var id = m.cli.toUpperCase() + '-R' + (S.courses.length + 1);
    newPlanCourse({ id: id, cli: m.cli, from: m.from, to: m.to, goods: m.goods, need: m.veh, km: m.km, price: m.price, why: 'Refaite depuis « ' + m.label + ' »' });
    commit('« ' + m.label + ' » refaite pour demain : ' + id, { who: 'Pascal', txt: 'Course régulière « ' + m.label + ' » refaite pour demain (' + id + ').' });
  },
  clientredo: function (el) { var c = byId(el.dataset.id); ui.prefill = { cli: c.cli, id: c.id, from: c.from, to: c.to, goods: c.goods }; go('#/client/' + c.cli + '/demande'); },
  newreq: function (el) {
    var cli = el.dataset.cli, when = document.getElementById('f-when').value;
    var r = { id: 'FO-' + (S.requests.length + 1), cli: cli, canal: 'Formulaire', src: 'espace', at: S.clock, ts: Date.now(), from: document.getElementById('f-from').value, to: document.getElementById('f-to').value, when: when, goods: document.getElementById('f-goods').value, km: 190, veh: 'T2', adr: false, urg: /urgent/i.test(when), st: 'nouvelle', express: true };
    var U = usualOf(r); if (U) { r.km = U.km; r.veh = U.veh && VEH[U.veh] ? VEH[U.veh].type || 'T2' : 'T2'; }
    S.requests.push(r); ui.chiffrage = r.id; ui.prefill = null;
    commit('Nouvelle demande de ' + cliNom(cli), { who: cliNom(cli), txt: 'Demande via l’appli : ' + r.goods + ', ' + r.from + ' → ' + r.to + '. Accusé de réception envoyé.' });
    var auto = false;
    if (S.params.auto) { r.price = learnedPrice(r); r.suggest = r.price; var F = autoCheck(r); if (!F.length) { r.st = 'proposee'; r.auto = true; r.offAt = S.clock; r.answeredMin = 0; auto = true; S.feed.unshift({ t: S.clock, who: 'Outil', txt: '🤖 Offre ' + eur(r.price) + ' HT envoyée automatiquement à ' + cliNom(cli) + ' (client connu, trajet habituel, marge OK, camion ' + VEH[r.vehId].immat + ' libre).' }); persist(); } else { r.autoWhy = F; S.feed.unshift({ t: S.clock, who: 'Outil', txt: '✋ Pas d’offre automatique pour ' + cliNom(cli) + ' : ' + F.join(' · ') + '. Réponse préparée pour Pascal.' }); persist(); } }
    go('#/client/' + cli + '/suivi');
    toast(auto ? '✅ Demande reçue et offre prête en quelques secondes !' : '✅ Demande reçue ! Accusé de réception envoyé par mail. Proposition complète sous 10 minutes.');
    phoneNotif('📝 Nouvelle demande · ' + cliNom(cli), r.goods + ', ' + r.from + ' → ' + r.to + '. Touchez pour chiffrer.');
  },
  newcx: function () { ui.newC = null; ui.sel = null; render(); },
  pfreset: function () { ui.pf = null; render(); },
  pfdrv: function (el) { var f = pf(); f.drv = f.drv === el.dataset.k ? '' : el.dataset.k; render(); },
  pfsend: function () {
    var L = pfSendable(planCourses().filter(pfMatch), planIssues()); if (!L.length) return;
    L.forEach(function (c) { c.sent = true; c.st = 'planifiee'; }); ui.modal = planMessages(L);
    commit(L.length + ' mission' + (L.length > 1 ? 's envoyées' : ' envoyée'), { who: 'Pascal', txt: 'Missions envoyées avant la validation du soir : ' + L.map(function (c) { return c.id; }).join(', ') + '. Clients prévenus.' });
  },
  selplan: function (el) { ui.sel = el.dataset.id; render(); },
  shift: function (el) {
    var c = byId(el.dataset.id), P = planCourses().filter(function (x) { return x !== c && !x.sub; });
    c.start = [12, 12.5, 13, 13.5, 14, 15].filter(function (st) { return !P.some(function (x) { return (x.drv === c.drv || x.veh === c.veh) && x.start < st + c.dur && x.start + x.dur > st; }); })[0] || 13; c.why = 'ADR : Pascal, décalé après RL-ADR90'; commit(c.id + ' décalée à ' + hh(c.start) + ', client prévenu', { who: 'Pascal', txt: c.id + ' décalée à ' + hh(c.start) + ' (conflit ADR). Message envoyé à ' + cliNom(c.cli) + '.' }); },
  planvalid: function () {
    S.planValidated = true; planCourses().forEach(function (c) { c.st = 'planifiee'; });
    ui.modal = planMessages();
    commit('Planning validé : missions et rappels envoyés', { who: 'Pascal', txt: 'Planning de mercredi validé : ' + planCourses().length + ' missions envoyées, rappels envoyés aux clients.' });
  },
  planmsgs: function () { ui.modal = planMessages(); render(); },
  valider: function (el) { var c = byId(el.dataset.id); c.bill = 'prete'; commit(c.id + ' contrôlée, prête à facturer', { who: 'Zoé', txt: c.id + ' contrôlée (e-CMR, réserves, attente). Prête pour la facture de fin de mois.' }); },
  setprice: function (el) {
    var c = byId(el.dataset.id), v = Number(document.getElementById('px-' + c.id).value);
    if (!v) { toast('Saisir un prix'); return; }
    c.price = v; c.bill = billIssues(c).length ? 'bloquee' : 'a_controler';
    commit('Prix ajouté sur ' + c.id, { who: 'Zoé', txt: 'Prix manquant complété sur ' + c.id + ' (' + eur(v) + ').' });
  },
  setcli: function (el) {
    var c = byId(el.dataset.id); c.cli = document.getElementById('cl-' + c.id).value; c.bill = billIssues(c).length ? 'bloquee' : 'a_controler';
    commit(c.id + ' rattachée à ' + cliNom(c.cli), { who: 'Zoé', txt: c.id + ' rattachée au client ' + cliNom(c.cli) + '.' });
  },
  relance: function (el) {
    var cid = el.dataset.id, c = byId(cid);
    toast('Notification envoyée à ' + drvNom(c) + ' : « e-CMR ' + cid + ' manquante »');
    setTimeout(function () { load(); var x = byId(cid); x.docs.cmr = true; x.docs.sign = true; x.bill = billIssues(x).length ? 'bloquee' : 'a_controler'; commit('CMR ' + cid + ' reçue de ' + drvNom(x), { who: drvNom(x), txt: 'CMR de ' + cid + ' photographiée et transmise.' }); }, 1500);
  },
  invprev: function (el) {
    var cli = el.dataset.cli, L = S.courses.filter(function (c) { return c.cli === cli && c.bill === 'prete'; });
    ui.modal = '<h3>Facture de fin de mois · aperçu</h3>' + invoiceHtml(cli, L, '2026-' + S.nextInv) + '<div class="row" style="margin-top:14px"><button class="btn" data-a="closemodal">Annuler</button><span class="sp"></span><button class="btn p" data-a="emit" data-cli="' + cli + '">📤 Émettre et envoyer (plateforme agréée)</button></div>';
    render();
  },
  emit: function (el) {
    var cli = el.dataset.cli, L = S.courses.filter(function (c) { return c.cli === cli && c.bill === 'prete'; });
    var n = '2026-' + (S.nextInv++);
    var ht = L.reduce(function (s, c) { return s + c.price + waitFee(c); }, 0);
    L.forEach(function (c) { c.bill = 'facturee'; c.inv = n; });
    S.invoices.push({ n: n, cli: cli, date: '2026-12-31', ht: ht, st: 'emise', relances: [] });
    ui.modal = '';
    commit('Facture ' + n + ' émise · visible dans l’espace ' + cliNom(cli), { who: 'Zoé', txt: 'Facture ' + n + ' émise (' + eur(ht) + ' HT) avec ' + L.length + ' CMR jointe(s).' });
  },
  relprev: function (el) {
    var i = invByN(el.dataset.n), t = el.dataset.t;
    ui.modal = '<h3>📨 Relance ' + t + ' · facture ' + i.n + '</h3><div class="msg mail">À : comptabilité ' + cliNom(i.cli) + '\nObjet : ' + (t === 'J+30' ? 'Rappel' : 'Second rappel') + ' · facture Best Express ' + i.n + '\n\nBonjour,\nSauf erreur de notre part, la facture ' + i.n + ' du ' + frDate(i.date) + ' (' + eur(i.ht * 1.2, 1) + ' TTC), échue le ' + frDate(addDays(i.date, 30)) + ', reste à régler.\n' + (t === 'J+45' ? 'Sans règlement sous 8 jours, les pénalités de retard et l’indemnité forfaitaire de 40 € s’appliqueront.\n' : '') + 'La facture et ses e-CMR sont dans votre espace Best Express.\n\nZoé · Best Express</div><div class="row" style="margin-top:12px"><button class="btn" data-a="closemodal">Annuler</button><span class="sp"></span><button class="btn p" data-a="relsend" data-n="' + i.n + '" data-t="' + t + '">Envoyer la relance</button></div>';
    render();
  },
  relsend: function (el) { var i = invByN(el.dataset.n); i.relances.push({ t: el.dataset.t, at: '15/12' }); ui.modal = ''; commit('Relance ' + el.dataset.t + ' envoyée pour ' + i.n, { who: 'Zoé', txt: 'Relance ' + el.dataset.t + ' envoyée à ' + cliNom(i.cli) + ' (facture ' + i.n + ').' }); },
  paid: function (el) { var i = invByN(el.dataset.n); i.st = 'payee'; commit('Règlement pointé : ' + i.n, { who: 'Zoé', txt: 'Règlement reçu et pointé : ' + i.n + '.' }); },
  entdone: function (el) { var v = VEH[el.dataset.k], f = el.dataset.f, n = ENT_TYPES.filter(function (e) { return e[0] === f; })[0][1]; v.ent[f] = v.km; commit(n + ' enregistré, prochain à ' + kmTxt(v.km + entEvery(f)), { who: 'Zoé', txt: n + ' fait sur ' + v.immat + ' à ' + kmTxt(v.km) + '.' }); },
  kmsim: function () { act(VEH).forEach(function (k, i) { VEH[k].km += 700 + (i * 137) % 600; }); commit('Kilomètres de la semaine ajoutés (simulation Quartix)'); },
  parcdone: function (el) {
    var d = el.dataset, obj = d.kind === 'veh' ? VEH[d.k] : DRIVERS[d.k];
    obj[d.f] = addDays(TODAY_ISO, Number(d.n));
    commit('Échéance enregistrée, prochaine le ' + frDate(obj[d.f]), { who: 'Zoé', txt: 'Échéance mise à jour (' + (obj.immat || obj.nom) + ').' });
  },
  showinv: function (el) {
    var i = invByN(el.dataset.n);
    var L = S.courses.filter(function (c) { return c.inv === i.n; });
    ui.modal = (L.length ? invoiceHtml(i.cli, L, i.n) : '<h3>Facture ' + i.n + '</h3><p class="muted">Facture fictive de ' + eur(i.ht) + ' HT du ' + frDate(i.date) + ', avec ses e-CMR.</p>') + '<div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn" data-a="closemodal">Fermer</button></div>';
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
  if (f === 'photo') { photoTake(el); return; }
  if (f === 'entevery') { S.entEvery = S.entEvery || {}; S.entEvery[el.dataset.k] = Math.max(1000, Number(el.value) || 1000); commit('Intervalle d’entretien mis à jour'); return; }
  if (f.indexOf('arch.') === 0) { ui.arch = ui.arch || { cli: '', mois: '', q: '' }; ui.arch[f.slice(5)] = el.value; render(); return; }
  if (/^(cli|vline|dline|sline|xsup|wam)\./.test(f)) {
    var P = f.split('.'), val = el.type === 'number' ? Number(el.value) : el.value, o2;
    if (P[0] === 'cli') { CLIENTS[P[1]][P[2]] = val; S.clients = CLIENTS; commit('Grille mise à jour'); return; }
    o2 = { vline: S.params.vehLines, dline: S.params.drvLines, sline: S.params.structLines, xsup: S.params.extraSupp, wam: S.waMsgs }[P[0]][Number(P[1])];
    o2[P[2]] = val; if (P[0] === 'vline' && P[2] === 'kind') o2.unit = { km: '€/km', l100: 'L/100 km', mois: '€/mois' }[val];
    commit(P[0] === 'wam' ? 'Message enregistré' : 'Paramètre mis à jour, calculs refaits'); return;
  }
  if (f === 'rprice') { var rq = reqById(el.dataset.id); rq.price = Math.max(0, Math.round(Number(el.value) || 0)); commit(); return; }
  if (f.indexOf('bp.') === 0) { if (ui.bper !== 'perso') { var P0 = bPeriod(); ui.bp0 = P0[0]; ui.bp1 = P0[1]; } ui[f.slice(3)] = el.value; ui.bper = 'perso'; ui.bsel = {}; render(); return; }
  if (f === 'fauto') { ui.fplay = el.checked; render(); return; }
  if (f === 'bkchk') { ui.bank[Number(el.dataset.i)].on = el.checked; ui.modal = bankModal(); render(); return; }
  if (f === 'bsel') { SEL()[el.dataset.k] = el.checked; render(); return; }
  if (f === 'bselall') { (ui.bvis || []).forEach(function (k) { SEL()[k] = el.checked; }); render(); return; }
  if (f.indexOf('pf.') === 0) { pf()[f.slice(3)] = el.value; render(); return; }
  if (f === 'bcli') { ui.bcli = el.value; render(); return; }
  if (f === 'bq') { ui.bq = el.value; render(); var e2 = document.querySelector('[data-f=bq]'); if (e2) { e2.focus(); e2.setSelectionRange(e2.value.length, e2.value.length); } return; }
  if (f.indexOf('per.') === 0) { ui[f.slice(4)] = el.value; render(); return; }
  if (f === 'space') { go({ exploitation: '#/exploitation/jour', client: '#/client/' + (route().space === 'client' && route().a ? route().a : 'na') + '/suivi', livreur: '#/livreur/mehdi', demo: '#/demo' }[el.value]); return; }
  if (f === 'view') { PREF.view = el.value; savePref(); render(); return; }
  if (f === 'persona') { PREF.persona = el.value; ui.actf = null; savePref(); render(); return; }
  if (f === 'actf') { ui.actf = el.value; render(); return; }
  if (f === 'switchcli') { go('#/client/' + el.value + '/suivi'); return; }
  if (f === 'autorelance') { S.autoRelance = el.checked; commit(el.checked ? 'Relances automatiques activées' : 'Relances automatiques désactivées'); return; }
  if (f === 'gaz') { S.gaz[el.dataset.k] = el.checked; CLIENTS[el.dataset.k].gaz = el.checked; commit('Surcharge gazole ' + (el.checked ? 'activée' : 'désactivée') + ' pour ' + CLIENTS[el.dataset.k].nom); return; }
  if (f.indexOf('cout.') === 0) { var parts = f.slice(5).split('.'), o = S.params; while (parts.length > 1) o = o[parts.shift()]; o[parts[0]] = Number(el.value); commit('Coût mis à jour, prix plancher recalculés'); return; }
  if (f.indexOf('param.') === 0) { S.params[f.slice(6)] = Number(el.value); commit('Paramètre mis à jour, calculs refaits'); return; }
  if (f.indexOf('req.') === 0) {
    var r = reqById(el.dataset.id), k = f.slice(4);
    r[k] = el.type === 'checkbox' ? el.checked : (k === 'km' ? Number(el.value) : el.value);
    if (k === 'km') r.kmManual = true;
    if (k === 'from' || k === 'to') { var C9 = circuit(r); if (C9) { r.km = C9.km; r.kmManual = false; r.kmEst = false; } }
    if (k === 'vehId' || k === 'drvId') { ui.chiffrage = r.id; commit(k === 'vehId' && r.vehId ? 'Camion ' + VEH[r.vehId].immat + ' annoncé dans l’offre' : null); return; }
    if (k === 'veille') { var C2 = circuit(r); if (C2) r.km = C2.km; else r.km += r.veille ? 60 : -60; }
    if (r.clientPrice == null) { r.price = learnedPrice(r); r.suggest = r.price; }
    ui.chiffrage = r.id; commit(); return;
  }
  if (f === 'pick.drv') { var px = S.pickups.filter(function (q) { return q.id === el.dataset.id; })[0]; px.drv = el.value; px.why = 'Choisi par Pascal'; commit('Enlèvement confié à ' + DRIVERS[el.value].nom); return; }
  if (f.indexOf('plan.') === 0) {
    var cc = byId(el.dataset.id);
    cc.sent = false;
    if (f === 'plan.drv' && el.value === 'sub') { cc.sub = { partner: 'Transports Partenaire Vexin', cost: Math.round((cc.price || 0) * 0.82) }; cc.drv = null; cc.veh = null; cc.why = 'Sous-traitée par Pascal'; }
    else { if (f === 'plan.drv' && cc.sub) { cc.sub = null; cc.veh = null; } cc[f.slice(5)] = el.value || null; cc.why = 'Choix de Pascal'; }
    ui.sel = cc.id; commit(); return;
  }
});
(function () {
  var D = null;
  function at(x, y) { D.ghost.style.display = 'none'; var e = document.elementFromPoint(x, y); D.ghost.style.display = ''; return e; }
  function mark(x, y) {
    document.querySelectorAll('.pmc.dropb,.pmc.dropa,.pmg.dropg').forEach(function (n) { n.classList.remove('dropb', 'dropa', 'dropg'); });
    var e = at(x, y), card = e && e.closest('.pmc'), grp = e && e.closest('.pmg'); D.target = null;
    if (card && card.dataset.pid !== D.id) { var r = card.getBoundingClientRect(), before = y < r.top + r.height / 2; card.classList.add(before ? 'dropb' : 'dropa'); D.target = { drv: card.closest('.pmg').dataset.pdrv, ref: card.dataset.pid, before: before }; }
    else if (grp) { grp.classList.add('dropg'); D.target = { drv: grp.dataset.pdrv, ref: null }; }
  }
  document.addEventListener('pointerdown', function (e) {
    var g = e.target.closest('.pgrip'); if (!g) return;
    var card = g.closest('.pmc'); e.preventDefault();
    var r = card.getBoundingClientRect(), gh = card.cloneNode(true); gh.classList.add('pghost'); gh.style.width = r.width + 'px'; gh.style.left = r.left + 'px'; gh.style.top = r.top + 'px'; document.body.appendChild(gh);
    card.classList.add('pdragging'); D = { id: card.dataset.pid, ghost: gh, dy: e.clientY - r.top, card: card, y: e.clientY };
    if (navigator.vibrate) try { navigator.vibrate(15); } catch (x) {}
  });
  document.addEventListener('pointermove', function (e) {
    if (!D) return; e.preventDefault(); D.y = e.clientY; D.ghost.style.top = (e.clientY - D.dy) + 'px'; mark(e.clientX, e.clientY);
    var H = window.innerHeight; if (e.clientY < 90) window.scrollBy(0, -14); else if (e.clientY > H - 110) window.scrollBy(0, 14);
  }, { passive: false });
  function end() {
    if (!D) return; var t = D.target, id = D.id; D.ghost.remove(); D.card.classList.remove('pdragging'); D = null;
    document.querySelectorAll('.dropb,.dropa,.dropg').forEach(function (n) { n.classList.remove('dropb', 'dropa', 'dropg'); });
    if (!t || t.drv === 'sub') return;
    var c = byId(id), drv = t.drv || null, P = planCourses().filter(function (x) { return x.drv === drv && !x.sub && x !== c; }).sort(function (a, b) { return a.start - b.start; });
    var i = t.ref ? P.findIndex(function (x) { return x.id === t.ref; }) + (t.before ? 0 : 1) : P.length;
    P.splice(i, 0, c); var t0 = Math.min.apply(null, P.map(function (x) { return x.start; }));
    if (drv !== null) { var cur = t0; P.forEach(function (x) { x.start = cur; cur = Math.round((x.start + x.dur + 0.5) * 4) / 4; }); }
    var old = c.drv; c.drv = drv; c.sub = null; c.sent = false; c.why = 'Déplacé par Pascal sur téléphone';
    commit(c.id + (drv ? ' → ' + DRIVERS[drv].nom + ' à ' + hh(c.start) : ' → chauffeur à choisir') , old !== drv ? { who: 'Pascal', txt: c.id + ' confiée à ' + (drv ? DRIVERS[drv].nom : '« à choisir »') + ', heures recalées.' } : null);
  }
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
})();
var RZ = isMob(); window.addEventListener('resize', function () { if (isMob() !== RZ) { RZ = isMob(); render(); } });
window.addEventListener('hashchange', function () { if (!ui.keepModal) ui.modal = ''; ui.keepModal = false; ui.bell = false; ui.more = false; render(); window.scrollTo(0, 0); });

load(); render();
})();
