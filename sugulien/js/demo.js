// Démonstration : mêmes réponses que la base (supabase/installation.sql), gardées dans le téléphone.
import { Erreur } from './api.js';

const CLE = 'sl-demo';
const id = () => Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 12);
const non = m => { throw new Erreur(m); };
const normRef = t => String(t || '').toUpperCase().replace(/[^A-Z0-9.]/g, '').replace(/^\.+|\.+$/g, '');
const normTel = t => { const c = String(t || '').replace(/\D/g, ''); return c.length === 8 ? `223${c}` : c; };
const ilYa = min => new Date(Date.now() - min * 60000).toISOString();

function depart() {
  const p = (i, nom, prix, description, options = [], disponible = true) => ({ id: i, nom, prix, description, options, photo_id: null, disponible });
  const b = {
    slug: 'demo', nom: 'Chez Awa Mode & Beauté', description: 'Bazin, mèches et soins. Livraison à Bamako le jour même.',
    whatsapp: '22370000000', om_mode: 'marchand', om_code: '123456', om_nom: 'AWA DEMO', actif: true,
    zones: [{ nom: 'Rive droite (Badalabougou, Kalaban…)', frais: 1000 }, { nom: 'Rive gauche (Hamdallaye, ACI…)', frais: 1500 }, { nom: 'Retrait à la boutique', frais: 0 }],
  };
  const produits = [
    p('d1', 'Ensemble bazin brodé', 35000, 'Bazin riche teint à Bamako, broderie main.', ['M', 'L', 'XL']),
    p('d2', 'Mèches ondulées 18 pouces', 27500, 'Un paquet suffit pour une tête complète.', ['Noir', 'Châtain', 'Bordeaux']),
    p('d3', 'Karité pur 250 g', 3000, 'Non raffiné, venu de Sikasso.'),
    p('d4', 'Robe wax portefeuille', 15000, 'Taille ajustable, poche cachée.', ['S', 'M', 'L']),
    p('d5', 'Savon noir et gant', 4500, 'Le duo pour le hammam à la maison.'),
    p('d6', 'Foulard satin', 2500, 'Protège les tresses la nuit.', ['Or', 'Prune', 'Vert']),
  ];
  const c = (n, min, nom, tel, articles, total, statut, plus = {}) => ({
    id: `c${n}`, numero: n, jeton: `demo${n}`, origine: 'catalogue', client_nom: nom, client_tel: tel, quartier: 'Badalabougou, près de la pharmacie',
    zone: b.zones[0].nom, frais: 1000, articles, total, statut, ref_declaree: null, payee_le: null, preuve: null, cree_le: ilYa(min), ...plus,
  });
  const a = (nom, prix, option = '', qte = 1) => ({ nom, prix, option, qte });
  return {
    b, produits, compteur: 104, photos: {},
    commandes: [
      c(104, 12, 'Mariam K.', '22370000104', [a('Robe wax portefeuille', 15000, 'M')], 16000, 'declaree', { ref_declaree: 'PP261224.0915.A10101' }),
      c(103, 35, 'Oumou S.', '22370000103', [a('Mèches ondulées 18 pouces', 27500, 'Noir')], 28500, 'declaree', { ref_declaree: 'PP261224.1412.B20202' }),
      c(102, 90, 'Kadi T.', '22370000102', [a('Karité pur 250 g', 3000, '', 3)], 10000, 'nouvelle'),
      c(101, 300, 'Aïssata D.', '22370000101', [a('Robe wax portefeuille', 15000, 'S')], 16000, 'payee', { ref_declaree: 'PP261224.0915.A10101', payee_le: ilYa(290), preuve: 'sms' }),
    ],
    paiements: [{ id: 'p1', ref: 'PP261224.0915.A10101', montant: 16000, emetteur: '22370000101', commande_id: 'c101', recu_le: ilYa(290) }],
  };
}

let memoire = null;
const lire = () => {
  try { return JSON.parse(localStorage.getItem(CLE)) || depart(); } catch { return memoire || depart(); }
};
const garder = e => {
  memoire = e;
  try { localStorage.setItem(CLE, JSON.stringify(e)); } catch { /* photo trop lourde ou navigation privée */ }
};
export const remettreDemo = () => { memoire = null; try { localStorage.removeItem(CLE); } catch { /* rien à effacer */ } };

const payer = (c, preuve) => { c.payee_le = new Date().toISOString(); c.preuve = preuve; if (c.statut !== 'livree') c.statut = 'payee'; };

function rapprocher(e, p) {
  if (p.commande_id) return { resultat: 'doublon', numero: e.commandes.find(c => c.id === p.commande_id)?.numero };
  const possibles = e.commandes.filter(c => c.ref_declaree === p.ref && !c.payee_le && c.statut !== 'annulee');
  const c = possibles.find(x => x.total <= p.montant) || possibles[0];
  if (!c) return { resultat: 'en_attente' };
  if (p.montant < c.total) return { resultat: 'insuffisant', numero: c.numero, manque: c.total - p.montant };
  p.commande_id = c.id;
  payer(c, 'sms');
  return { resultat: 'confirme', numero: c.numero, commande_id: c.id };
}

function ajouter(e, c) {
  e.compteur += 1;
  const r = { client_nom: '', client_tel: '', quartier: '', zone: '', frais: 0, statut: 'nouvelle', ref_declaree: null, payee_le: null, preuve: null,
    ...c, id: id(), numero: e.compteur, jeton: id(), cree_le: new Date().toISOString() };
  e.commandes.unshift(r);
  return r;
}

const refDeja = (e, c) => {
  if (c.payee_le || !c.ref_declaree) return null;
  const p = e.paiements.find(x => x.ref === c.ref_declaree && x.commande_id);
  const o = e.commandes.find(x => x.id !== c.id && (p ? x.id === p.commande_id : x.ref_declaree === c.ref_declaree && x.statut !== 'annulee'));
  return o?.numero ?? null;
};

const F = {
  sl_boutique: e => ({ ...e.b, produits: [...e.produits].sort((a, b) => b.disponible - a.disponible) }),
  sl_photo: (e, a) => e.photos[a.p_id] || null,
  sl_commander(e, { p_client: k, p_articles: arts }) {
    if ((k.nom || '').trim().length < 2) non('Écrivez votre nom.');
    if (normTel(k.tel).length < 10) non('Le numéro de téléphone est incorrect.');
    if (!arts.length) non('Votre panier est vide.');
    const articles = arts.map(a => {
      const p = e.produits.find(x => x.id === a.id);
      if (!p?.disponible) non('Un article de votre panier n’est plus disponible.');
      if (p.options.length && !p.options.includes(a.option)) non(`Choisissez une option pour « ${p.nom} ».`);
      return { nom: p.nom, prix: p.prix, qte: a.qte, option: a.option || '' };
    });
    const z = e.b.zones.find(x => x.nom === k.zone);
    if (e.b.zones.length && !z) non('Choisissez votre zone de livraison.');
    const c = ajouter(e, { origine: 'catalogue', client_nom: k.nom.trim(), client_tel: normTel(k.tel), quartier: (k.quartier || '').trim(),
      zone: z?.nom || '', frais: z?.frais || 0, articles, total: articles.reduce((s, a) => s + a.prix * a.qte, z?.frais || 0) });
    return { jeton: c.jeton };
  },
  sl_commande(e, a) {
    const c = e.commandes.find(x => x.jeton === a.p_jeton) || non('Commande introuvable. Vérifiez le lien.');
    return { ...c, payee: Boolean(c.payee_le), boutique: e.b };
  },
  sl_declarer(e, a) {
    const c = e.commandes.find(x => x.jeton === a.p_jeton) || non('Commande introuvable. Vérifiez le lien.');
    if (c.statut === 'annulee') non('Cette commande a été annulée. Écrivez à la boutique.');
    const r = normRef(a.p_ref);
    if (!c.payee_le) {
      if (r.length < 6 || !/\d/.test(r)) non('Cet identifiant est incorrect. Recopiez-le depuis le SMS d’Orange Money.');
      c.ref_declaree = r;
      if (c.statut === 'nouvelle') c.statut = 'declaree';
      const p = e.paiements.find(x => x.ref === r && !x.commande_id);
      if (p) rapprocher(e, p);
    }
    return F.sl_commande(e, a);
  },
  sl_gerer(e) {
    const mois = e.commandes.filter(c => c.payee_le && c.statut !== 'annulee' && c.payee_le.slice(0, 7) === new Date().toISOString().slice(0, 7));
    return { boutique: e.b, produits: e.produits, commandes: e.commandes.map(c => ({ ...c, ref_deja: refDeja(e, c) })),
      paiements: e.paiements.filter(p => !p.commande_id), mois: { ventes: mois.length, montant: mois.reduce((s, c) => s + c.total, 0) } };
  },
  sl_maj_boutique(e, { p }) {
    if ((p.nom || '').trim().length < 2) non('Le nom doit faire entre 2 et 60 lettres.');
    Object.assign(e.b, { nom: p.nom.trim(), description: p.description, zones: p.zones });
  },
  sl_produit(e, { p }) {
    if (!(p.nom || '').trim()) non('Écrivez le nom de l’article.');
    if (!(p.prix > 0)) non('Le prix est incorrect.');
    let r = e.produits.find(x => x.id === p.id);
    if (!r) { r = { id: id(), photo_id: null }; e.produits.unshift(r); }
    if (p.photo) { delete e.photos[r.photo_id]; r.photo_id = id(); e.photos[r.photo_id] = p.photo; }
    Object.assign(r, { nom: p.nom.trim(), prix: Number(p.prix), description: p.description, options: p.options, disponible: p.disponible });
    return r.id;
  },
  sl_produit_supprimer(e, a) { e.produits = e.produits.filter(p => p.id !== a.p_id); },
  sl_lien_paiement(e, a) {
    if (!(a.p_montant > 0)) non('Le montant est incorrect.');
    if (!(a.p_motif || '').trim()) non('Écrivez ce que la cliente achète.');
    const c = ajouter(e, { origine: 'lien', client_nom: a.p_client_nom || '', client_tel: normTel(a.p_client_tel), total: a.p_montant,
      articles: [{ nom: a.p_motif.trim(), prix: a.p_montant, qte: 1, option: '' }] });
    return { jeton: c.jeton, numero: c.numero };
  },
  sl_paiement_recu(e, a) {
    const ref = normRef(a.p_ref);
    if (ref.length < 6 || !/\d/.test(ref)) non('L’identifiant de transaction est incorrect.');
    if (!(a.p_montant > 0)) non('Le montant est incorrect.');
    let p = e.paiements.find(x => x.ref === ref);
    if (!p) { p = { id: id(), ref, montant: a.p_montant, emetteur: normTel(a.p_emetteur), commande_id: null, recu_le: new Date().toISOString() }; e.paiements.unshift(p); }
    return rapprocher(e, p);
  },
  sl_attribuer(e, a) {
    const p = e.paiements.find(x => x.id === a.p_paiement && !x.commande_id) || non('Paiement introuvable.');
    const c = e.commandes.find(x => x.id === a.p_commande);
    if (p.montant < c.total) non(`Il manque ${c.total - p.montant} FCFA pour cette commande.`);
    p.commande_id = c.id;
    payer(c, 'sms');
  },
  sl_statut(e, a) {
    const c = e.commandes.find(x => x.id === a.p_commande);
    if (a.p_statut === 'payee') payer(c, 'manuel'); else c.statut = a.p_statut;
  },
};

export async function demoRpc(nom, args) {
  const e = lire();
  const r = structuredClone(F[nom](e, args) ?? null);
  garder(e);
  return r;
}
