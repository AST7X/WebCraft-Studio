import { appeler, DEMO } from './api.js';
import { lireSms } from './sms.js';
import { $, $$, esc, fcfa, telJoli, quand, vignette, photos, ouvrir, copier, occupe, message, lienWa, lienBoutique, lienCommande, lignesArticles } from './commun.js';

const app = $('#app');
const CLE = 'sl-gestion';
let jeton = decodeURIComponent(location.hash.slice(1));
if (!jeton) { try { jeton = localStorage.getItem(CLE) || ''; } catch { /* rien */ } }
const demo = jeton === DEMO;
let D, onglet = 'commandes', toutes = false;

const api = (nom, args = {}) => appeler(nom, { p_jeton: jeton, ...args }, demo);
const croix = '<button class="croix" type="button" data-fermer aria-label="Fermer">×</button>';
const attend = c => !c.payee_le && c.statut !== 'annulee';
const aTraiter = c => c.statut !== 'annulee' && !(c.statut === 'livree' && c.payee_le);

async function charger() {
  D = await api('sl_gerer');
  if (!demo) try { localStorage.setItem(CLE, jeton); } catch { /* rien */ }
}

// ── Messages prêts à envoyer ──
const bonjour = c => `Bonjour${c.client_nom ? ` ${c.client_nom}` : ''},`;
const MESSAGES = {
  relance: c => `${bonjour(c)} votre commande n° ${c.numero} chez ${D.boutique.nom} est réservée.
${lignesArticles(c.articles)}
Total : ${fcfa(c.total)}
Pour payer par Orange Money, tout est expliqué ici : ${lienCommande(c.jeton, demo)}`,
  verifier: c => `${bonjour(c)} nous ne retrouvons pas encore votre paiement pour la commande n° ${c.numero}. Pouvez-vous vérifier l’identifiant de transaction dans le SMS d’Orange Money ? ${lienCommande(c.jeton, demo)}`,
  recu: c => `${bonjour(c)} nous avons bien reçu ${fcfa(c.total)} pour la commande n° ${c.numero}. Nous la préparons. Merci de votre confiance ! ${D.boutique.nom}`,
  livraison: c => `${bonjour(c)} votre commande n° ${c.numero} est en route${c.quartier ? ` vers ${c.quartier}` : ''}. Gardez votre téléphone près de vous. ${D.boutique.nom}`,
  statut: () => `Nouveau : commandez directement ici, choisissez votre taille et payez par Orange Money. ${lienBoutique(D.boutique.slug)}`,
};
const boutonMsg = (c, type, texte, genre = 'clair') => `<a class="btn petit ${genre}" target="_blank" rel="noopener" href="${esc(lienWa(c.client_tel, MESSAGES[type](c)))}">${texte}</a>`;

// ── Commandes ──
function etat(c) {
  if (c.statut === 'annulee') return ['', 'Annulée'];
  if (c.statut === 'livree') return c.payee_le ? ['vert', 'Livrée'] : ['or', 'Livrée, à encaisser'];
  if (c.payee_le) return ['vert', 'Payée'];
  if (c.ref_deja) return ['rouge', 'Reçu suspect'];
  return c.statut === 'declaree' ? ['or', 'À vérifier'] : ['', 'Pas encore payée'];
}

function carte(c) {
  const [genre, nom] = etat(c);
  const actions = [];
  if (c.statut !== 'annulee') {
    if (attend(c)) {
      if (c.statut === 'declaree') actions.push('<button class="btn petit" type="button" data-fait="sms">Vérifier avec le SMS</button>', boutonMsg(c, 'verifier', 'Demander de vérifier'));
      else actions.push(boutonMsg(c, 'relance', 'Relancer', 'wa'));
      actions.push('<button class="btn petit clair" type="button" data-fait="manuel">Argent reçu</button>');
    } else if (c.statut === 'payee') actions.push(boutonMsg(c, 'recu', 'Confirmer à la cliente', 'wa'), boutonMsg(c, 'livraison', 'Dire que ça part'));
    if (c.statut !== 'livree') actions.push('<button class="btn petit clair" type="button" data-fait="livree">Livrée</button>', '<button class="btn petit danger" type="button" data-fait="annulee">Annuler</button>');
  }
  return `<article class="commande" data-commande="${esc(c.id)}">
    <div class="tete"><h3>N° ${c.numero}${c.client_nom ? `, ${esc(c.client_nom)}` : ''}</h3><span class="etat ${genre}">${nom}</span></div>
    <ul>${c.articles.map(l => `<li>${l.qte > 1 ? `${l.qte} x ` : ''}${esc(l.nom)}${l.option ? ` (${esc(l.option)})` : ''}</li>`).join('')}</ul>
    <p class="prix">${fcfa(c.total)}</p>
    <p class="aide">${quand(c.cree_le)}${c.client_tel ? `, <a href="tel:+${esc(c.client_tel)}">${telJoli(c.client_tel)}</a>` : ''}${c.zone || c.quartier ? `<br>${esc([c.quartier, c.zone].filter(Boolean).join(' / '))}` : ''}${c.preuve ? `<br>${c.preuve === 'sms' ? 'Paiement prouvé par votre SMS Orange Money' : 'Paiement confirmé par vous, sans SMS'}` : ''}</p>
    ${attend(c) && c.ref_deja ? `<p class="alerte rouge">Attention : ce reçu a déjà été présenté pour la commande n° ${c.ref_deja}. Ne livrez pas avant d’avoir vu l’argent.</p>` : ''}
    ${attend(c) && c.ref_declaree ? `<p class="alerte">La cliente dit avoir payé. Identifiant : <b>${esc(c.ref_declaree)}</b></p>` : ''}
    ${actions.length ? `<div class="rang">${actions.join('')}</div>` : ''}
  </article>`;
}

function paiementsLibres() {
  if (!D.paiements.length) return '';
  return `<section class="bloc" style="margin:0 0 1rem"><h2>Argent reçu, commande à retrouver</h2>${D.paiements.map(p => {
    const possibles = D.commandes.filter(c => attend(c) && c.total <= p.montant)
      .sort((a, b) => (b.client_tel === p.emetteur) - (a.client_tel === p.emetteur) || (b.total === p.montant) - (a.total === p.montant));
    return `<div data-paiement="${esc(p.id)}" style="padding-block:.5rem"><p><b>${fcfa(p.montant)}</b>${p.emetteur ? ` du ${telJoli(p.emetteur)}` : ''}<br><span class="aide">${esc(p.ref)}, ${quand(p.recu_le)}</span></p>
      ${possibles.length ? `<div class="rang" style="margin-top:.4rem"><select aria-label="Commande payée" style="flex:1;margin:0">${possibles.map(c => `<option value="${esc(c.id)}">N° ${c.numero} ${esc(c.client_nom)} : ${fcfa(c.total)}</option>`).join('')}</select><button class="btn petit" type="button" data-attribuer>C’est elle</button></div>`
        : '<p class="aide">Aucune commande de ce montant. Si la cliente colle son SMS plus tard, la commande sera confirmée toute seule.</p>'}</div>`;
  }).join('')}</section>`;
}

const vues = {
  commandes() {
    const l = toutes ? D.commandes : D.commandes.filter(aTraiter);
    return `${paiementsLibres()}
      ${l.map(carte).join('') || `<div class="vide"><h2>${D.commandes.length ? 'Tout est traité' : 'Pas encore de commande'}</h2><p>${D.commandes.length ? 'Les nouvelles commandes arriveront ici.' : 'Partagez votre boutique en statut WhatsApp pour recevoir la première.'}</p></div>`}
      ${D.commandes.length ? `<p style="text-align:center"><button class="btn clair petit" type="button" id="bascule">${toutes ? 'Voir seulement à traiter' : 'Voir toutes les commandes'}</button></p>` : ''}`;
  },
  articles() {
    return `<button class="btn large" type="button" data-produit="">Ajouter un article</button>
      <div class="bloc">${D.produits.map(p => `<div class="produit">${vignette(p)}<div><b>${esc(p.nom)}</b><br>${fcfa(p.prix)}${p.disponible ? '' : ' <span class="etat rouge">Épuisé</span>'}</div><button class="btn clair petit" type="button" data-produit="${esc(p.id)}" aria-label="Modifier ${esc(p.nom)}">Modifier</button></div>`).join('') || '<p class="vide">Ajoutez votre premier article : une photo, un nom, un prix.</p>'}</div>`;
  },
  reglages() {
    const b = D.boutique;
    return `<form class="bloc" id="reglages" style="margin-top:0">
      <p class="champ"><label>Nom de la boutique<input name="nom" required minlength="2" maxlength="60" value="${esc(b.nom)}"></label></p>
      <p class="champ"><label>Une phrase pour vous présenter<input name="description" maxlength="200" value="${esc(b.description)}"></label></p>
      <p class="label">Zones de livraison</p><div id="zones" style="margin-top:.5rem">${b.zones.map(zone).join('')}</div>
      <button class="btn clair petit" type="button" id="plus-zone">Ajouter une zone</button>
      <button class="btn large" style="margin-top:1.25rem">Enregistrer</button></form>
      <section class="bloc"><h2>Votre compte Orange Money</h2><p>${b.om_mode === 'marchand' ? 'Code marchand' : 'Numéro'} : <b>${b.om_mode === 'marchand' ? esc(b.om_code) : telJoli(b.om_code)}</b>${b.om_nom ? `, au nom de ${esc(b.om_nom)}` : ''}<br>WhatsApp : <b>${telJoli(b.whatsapp)}</b></p>
      <p class="aide" style="margin-top:.5rem">Pour votre sécurité, seul votre installateur peut les changer. Même si quelqu’un vole votre lien, il ne peut pas détourner votre argent.</p></section>
      <section class="bloc"><h2>Garder cette page</h2><p>Ajoutez-la à l’écran d’accueil depuis le menu de votre navigateur. Ne partagez jamais ce lien : il ouvre vos commandes.</p></section>`;
  },
};
const zone = (z = { nom: '', frais: '' }) => `<div class="zone"><input aria-label="Nom de la zone" data-nom maxlength="60" placeholder="Ex. : ACI 2000" value="${esc(z.nom)}"><input aria-label="Prix en FCFA" data-frais inputmode="numeric" placeholder="1000" value="${esc(z.frais)}"><button type="button" data-moins aria-label="Enlever cette zone">×</button></div>`;

function afficher() {
  const n = D.commandes.filter(aTraiter).length;
  document.title = `${n ? `(${n}) ` : ''}${D.boutique.nom}`;
  app.innerHTML = `${demo ? '<p class="bandeau-demo">Démonstration. <a href="../b/?s=demo">Voir la boutique côté cliente</a></p>' : ''}
    <main class="page etroit" style="padding-bottom:3rem">
      <div class="tete"><div><h1>${esc(D.boutique.nom)}</h1><p class="aide">Ce mois-ci : ${D.mois.ventes} vente${D.mois.ventes > 1 ? 's' : ''}, ${fcfa(D.mois.montant)}</p></div><button class="btn clair petit" type="button" id="partager">Partager ma boutique</button></div>
      <div class="actions-haut"><button class="btn" type="button" id="verifier">Vérifier un paiement</button><button class="btn clair" type="button" id="lien">Créer un lien de paiement</button></div>
      <div class="onglets" role="tablist">${[['commandes', `Commandes${n ? ` (${n})` : ''}`], ['articles', 'Articles'], ['reglages', 'Réglages']].map(([k, t]) => `<button type="button" role="tab" id="t-${k}" aria-controls="vue" aria-selected="${k === onglet}" data-onglet="${k}">${t}</button>`).join('')}</div>
      <div id="vue" role="tabpanel" aria-labelledby="t-${onglet}">${vues[onglet]()}</div>
      ${demo ? '<p style="margin-top:1.5rem;text-align:center"><button class="btn danger petit" type="button" id="zero">Remettre la démo à zéro</button></p>' : ''}
    </main><dialog id="d"></dialog>`;
  photos(app, demo);
}
const recharger = async () => { await charger(); afficher(); };

function fenetre(html) {
  const d = $('#d');
  d.innerHTML = `<div class="dedans">${html}</div>`;
  ouvrir(d);
  return d;
}

// ── Vérifier un paiement ──
function verifier() {
  const attendu = demo ? D.commandes.find(c => attend(c) && c.ref_declaree && !c.ref_deja) : null;
  const exemple = attendu && `Vous avez recu ${attendu.total} FCFA du ${attendu.client_tel.slice(3)}. Nouveau solde: 245000 FCFA. ID Transaction: ${attendu.ref_declaree}.`;
  const d = fenetre(`<div class="haut"><h2>Vérifier un paiement</h2>${croix}</div>
    <p class="alerte" style="margin:0 0 1rem">Prenez le SMS reçu d’Orange Money sur <b>votre</b> téléphone. Jamais un texte ou une capture envoyés par la cliente.</p>
    <form><p class="champ"><label>SMS d’Orange Money<textarea name="sms" placeholder="Collez le SMS ici"></textarea></label></p>
    <p class="rang" style="margin-bottom:1rem">${navigator.clipboard?.readText ? '<button class="btn clair petit" type="button" id="coller">Coller</button>' : ''}${exemple ? '<button class="btn clair petit" type="button" id="exemple">Mettre un SMS d’exemple</button>' : ''}</p>
    <div class="deux"><p class="champ"><label>Montant reçu<input name="montant" inputmode="numeric" required></label></p><p class="champ"><label>Son numéro<input name="emetteur" inputmode="tel"></label></p></div>
    <p class="champ"><label>Identifiant de transaction<input name="ref" required autocapitalize="characters" autocomplete="off"></label></p>
    <button class="btn large">Vérifier</button></form>`);
  const f = $('form', d);
  const lire = () => {
    const s = lireSms(f.sms.value);
    if (s.montant) f.montant.value = s.montant;
    if (s.ref) f.ref.value = s.ref;
    f.emetteur.value = s.emetteur || f.emetteur.value;
  };
  f.sms.oninput = lire;
  if ($('#coller')) $('#coller').onclick = async () => { try { f.sms.value = await navigator.clipboard.readText(); lire(); } catch { message('Appuyez longtemps dans la case, puis « Coller ».'); } };
  if (exemple) $('#exemple').onclick = () => { f.sms.value = exemple; lire(); };
  f.onsubmit = e => {
    e.preventDefault();
    occupe($('button.large', f), async () => {
      const montant = Number(f.montant.value.replace(/\D/g, ''));
      const r = await api('sl_paiement_recu', { p_ref: f.ref.value, p_montant: montant, p_emetteur: f.emetteur.value });
      await recharger();
      resultat(r, montant);
    });
  };
}

function resultat(r, montant) {
  const c = D.commandes.find(x => x.id === r.commande_id);
  const [genre, titre, texte] = {
    confirme: ['vert', 'Payé, vous pouvez livrer', `Commande n° ${r.numero}${c?.client_nom ? ` de ${esc(c.client_nom)}` : ''} : ${fcfa(c?.total ?? montant)}.${c && montant > c.total ? ` La cliente a envoyé ${fcfa(montant - c.total)} de trop.` : ''}`],
    doublon: ['rouge', 'Ce SMS a déjà servi', `Il a payé la commande n° ${r.numero}. Il ne peut pas en payer une deuxième.`],
    insuffisant: ['rouge', `Il manque ${fcfa(r.manque || 0)}`, `La commande n° ${r.numero} n’est pas payée en entier. Ne livrez pas tout de suite.`],
    en_attente: ['or', 'Argent noté', 'Aucune cliente n’a encore donné cet identifiant. Choisissez la commande dans « Argent reçu », ou attendez que la cliente colle son SMS.'],
  }[r.resultat];
  fenetre(`<section class="verdict ${genre}" style="margin:0"><h2>${titre}</h2><p>${texte}</p></section>
    <div class="rang" style="margin-top:1rem">${c ? boutonMsg(c, 'recu', 'Confirmer à la cliente', 'wa') : ''}<button class="btn clair petit" type="button" data-fermer>Fermer</button></div>`);
}

// ── Lien de paiement ──
function lien() {
  const d = fenetre(`<div class="haut"><h2>Lien de paiement</h2>${croix}</div><form>
    <p class="champ"><label>Ce que la cliente achète<input name="motif" required maxlength="120" placeholder="Ex. : 2 paquets de mèches, livraison ACI"></label></p>
    <p class="champ"><label>Montant total en FCFA<input name="montant" inputmode="numeric" required placeholder="25000"></label></p>
    <div class="deux"><p class="champ"><label>Son nom<input name="nom" maxlength="60"></label></p><p class="champ"><label>Son numéro<input name="tel" inputmode="tel" placeholder="70 00 00 00"></label></p></div>
    <button class="btn large">Créer le lien</button></form>`);
  $('form', d).onsubmit = e => {
    e.preventDefault();
    const f = e.target;
    occupe($('button.large', f), async () => {
      const r = await api('sl_lien_paiement', { p_montant: Number(f.montant.value.replace(/\D/g, '')), p_motif: f.motif.value, p_client_nom: f.nom.value, p_client_tel: f.tel.value });
      await recharger();
      const c = D.commandes.find(x => x.jeton === r.jeton);
      const url = lienCommande(r.jeton, demo);
      fenetre(`<div class="haut"><h2>Lien prêt</h2>${croix}</div><p style="overflow-wrap:anywhere;margin-bottom:1rem">${esc(url)}</p><div class="rang">${boutonMsg(c, 'relance', 'Envoyer sur WhatsApp', 'wa')}<button class="btn clair petit" type="button" data-copie="${esc(url)}">Copier le lien</button></div>`);
    });
  };
}

function partager() {
  const url = lienBoutique(D.boutique.slug);
  fenetre(`<div class="haut"><h2>Partager ma boutique</h2>${croix}</div><p style="overflow-wrap:anywhere"><b>${esc(url)}</b></p>
    <p class="alerte" style="margin-block:1rem">${esc(MESSAGES.statut())}</p>
    <div class="rang"><a class="btn wa petit" target="_blank" rel="noopener" href="${esc(lienWa('', MESSAGES.statut()))}">Envoyer sur WhatsApp</a><button class="btn clair petit" type="button" data-copie="${esc(url)}">Copier le lien</button><button class="btn clair petit" type="button" data-copie="${esc(MESSAGES.statut())}">Copier le message</button></div>`);
}

// ── Articles ──
// Les photos sont réduites dans le téléphone : environ 50 Ko au lieu de plusieurs Mo.
async function reduire(fichier) {
  const url = URL.createObjectURL(fichier);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    for (const [cote, qualite] of [[800, .72], [640, .65], [480, .55]]) {
      const r = Math.min(1, cote / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * r));
      c.height = Math.max(1, Math.round(img.naturalHeight * r));
      const x = c.getContext('2d');
      x.fillStyle = '#fff';
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(img, 0, 0, c.width, c.height);
      const data = c.toDataURL('image/jpeg', qualite);
      if (data.length < 150000) return data;
    }
  } finally { URL.revokeObjectURL(url); }
  throw new Error('trop lourde');
}

function produit(p) {
  const n = p || { nom: '', prix: '', description: '', options: [], disponible: true };
  let photo = '';
  const d = fenetre(`<div class="haut"><h2>${p ? 'Modifier l’article' : 'Nouvel article'}</h2>${croix}</div><form>
    <div class="produit" style="border:0;grid-template-columns:96px 1fr;padding-top:0"><div id="apercu">${vignette(p || { nom: 'nouveau' })}</div><p><label class="btn clair petit" style="display:inline-flex">Choisir une photo<input class="cache" type="file" name="fichier" accept="image/*"></label></p></div>
    <p class="champ"><label>Nom<input name="nom" required maxlength="80" value="${esc(n.nom)}"></label></p>
    <p class="champ"><label>Prix en FCFA<input name="prix" inputmode="numeric" required value="${esc(n.prix)}"></label></p>
    <p class="champ"><label>Tailles ou couleurs <small>(séparées par des virgules)</small><input name="options" placeholder="S, M, L" value="${esc(n.options.join(', '))}"></label></p>
    <p class="champ"><label>Description<textarea name="description" maxlength="400" style="min-height:4.5rem">${esc(n.description)}</textarea></label></p>
    <label class="coche"><input type="checkbox" name="disponible" ${n.disponible ? 'checked' : ''}>En stock</label>
    <button class="btn large" style="margin-top:.75rem">Enregistrer</button>
    ${p ? '<button class="btn danger large" type="button" id="supprimer">Supprimer cet article</button>' : ''}</form>`);
  photos(d, demo);
  const f = $('form', d);
  f.fichier.onchange = async () => {
    if (!f.fichier.files[0]) return;
    try { photo = await reduire(f.fichier.files[0]); $('#apercu').innerHTML = `<img class="photo" src="${photo}" alt="">`; } catch { message('Cette photo ne passe pas. Essayez-en une autre.', 'erreur'); }
  };
  f.onsubmit = e => {
    e.preventDefault();
    occupe($('button.large', f), async () => {
      await api('sl_produit', { p: { ...(p && { id: p.id }), nom: f.nom.value, prix: Number(f.prix.value.replace(/\D/g, '')), description: f.description.value,
        options: f.options.value.split(',').map(s => s.trim()).filter(Boolean), disponible: f.disponible.checked, photo } });
      await recharger();
      message('Article enregistré');
    });
  };
  if (p) $('#supprimer').onclick = e => {
    if (confirm(`Supprimer « ${p.nom} » ?`)) occupe(e.target, async () => { await api('sl_produit_supprimer', { p_id: p.id }); await recharger(); message('Article supprimé'); });
  };
}

// ── Gestes ──
app.addEventListener('click', e => {
  const t = e.target.closest('button');
  if (!t) return;
  if (t.dataset.copie) return copier(t.dataset.copie);
  if (t.dataset.onglet) { onglet = t.dataset.onglet; afficher(); $(`#t-${onglet}`).focus(); return; }
  if ('produit' in t.dataset) return produit(D.produits.find(p => p.id === t.dataset.produit));
  if ('attribuer' in t.dataset) {
    const z = t.closest('[data-paiement]');
    occupe(t, async () => { await api('sl_attribuer', { p_paiement: z.dataset.paiement, p_commande: $('select', z).value }); await recharger(); message('Commande payée'); });
    return;
  }
  if ('moins' in t.dataset) return t.closest('.zone').remove();
  const actions = {
    verifier, lien, partager,
    bascule: () => { toutes = !toutes; afficher(); },
    'plus-zone': () => { $('#zones').insertAdjacentHTML('beforeend', zone()); $$('#zones [data-nom]').pop().focus(); },
    zero: async () => { (await import('./demo.js')).remettreDemo(); await recharger(); message('Démo remise à zéro'); },
  };
  if (actions[t.id]) return actions[t.id]();
  const fait = t.dataset.fait;
  if (!fait) return;
  if (fait === 'sms') return verifier();
  const id = t.closest('[data-commande]').dataset.commande;
  const c = D.commandes.find(x => x.id === id);
  const question = {
    manuel: `Avez-vous vu ${fcfa(c.total)} arriver sur votre compte Orange Money, ou reçu les espèces ?${c.ref_deja ? `\n\nAttention, ce reçu a déjà été présenté pour la commande n° ${c.ref_deja}.` : ''}`,
    annulee: `Annuler la commande n° ${c.numero} ?`,
    livree: c.payee_le ? null : `La commande n° ${c.numero} n’est pas encore payée. La marquer livrée quand même ?`,
  }[fait];
  if (question && !confirm(question)) return;
  occupe(t, async () => { await api('sl_statut', { p_commande: id, p_statut: fait === 'manuel' ? 'payee' : fait }); await recharger(); });
});

app.addEventListener('submit', e => {
  if (e.target.id !== 'reglages') return;
  e.preventDefault();
  const zones = $$('.zone').map(z => ({ nom: $('[data-nom]', z).value.trim(), frais: Number($('[data-frais]', z).value.replace(/\D/g, '')) })).filter(z => z.nom);
  occupe($('button.large', e.target), async () => { await api('sl_maj_boutique', { p: { nom: e.target.nom.value, description: e.target.description.value, zones } }); await recharger(); message('Réglages enregistrés'); });
});

// Nouvelles commandes : on regarde toutes les 30 s, sans déranger une saisie en cours
setInterval(async () => {
  if (document.hidden || !D || onglet !== 'commandes' || $('#d')?.open || app.contains(document.activeElement) && document.activeElement.tagName === 'SELECT') return;
  const avant = JSON.stringify(D);
  try { await charger(); if (JSON.stringify(D) !== avant) afficher(); } catch { /* on réessaiera */ }
}, 30000);
addEventListener('hashchange', () => location.reload());

try {
  if (!jeton) throw new Error('Ouvrez cette page avec le lien que votre installateur vous a envoyé.');
  await recharger();
} catch (e) {
  app.innerHTML = `<main class="vide"><h2>Boutique fermée à clé</h2><p>${esc(e.message)}</p></main>`;
}
