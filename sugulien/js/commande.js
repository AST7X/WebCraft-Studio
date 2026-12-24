import { appeler } from './api.js';
import { lireReference } from './sms.js';
import { $, esc, fcfa, telJoli, copier, occupe, message, lienWa, lienCommande, lienBoutique, lignesArticles } from './commun.js';

const app = $('#app');
const q = new URLSearchParams(location.search);
const jeton = q.get('c') || '';
const demo = q.has('demo');
const cleEnvoi = `sl-envoi-${jeton}`;
let C;

const lireEnvoi = () => { try { return localStorage.getItem(cleEnvoi); } catch { return null; } };

const texteCommande = () => `Bonjour, je veux commander chez ${C.boutique.nom} :
${lignesArticles(C.articles)}${C.zone ? `\n• Livraison ${C.zone} : ${C.frais ? fcfa(C.frais) : 'gratuit'}` : ''}
Total : ${fcfa(C.total)}

${C.client_nom}, ${telJoli(C.client_tel)}${C.quartier ? `\n${C.quartier}` : ''}
Commande n° ${C.numero}
${lienCommande(jeton, demo)}`;

const textePaye = () => `Bonjour, j’ai payé ${fcfa(C.total)} pour la commande n° ${C.numero}.
Identifiant Orange Money : ${C.ref_declaree}
${lienCommande(jeton, demo)}`;

const aCopier = (nom, valeur, brut) => `<div class="acopier"><span><small>${nom}</small><strong>${esc(valeur)}</strong></span><button class="btn clair petit" type="button" data-copie="${esc(brut)}" aria-label="Copier : ${esc(nom)}">Copier</button></div>`;

function etapes() {
  const b = C.boutique;
  const marchand = b.om_mode === 'marchand';
  const catalogue = C.origine === 'catalogue';
  return `<ol class="etapes">
    ${catalogue ? `<li class="${lireEnvoi() ? 'fait' : ''}"><h2>Envoyez la commande</h2><p>Le message est déjà écrit. ${esc(b.nom)} vous confirme que tout est disponible.</p>
      <p style="margin-top:.75rem"><a class="btn wa" id="envoyer" target="_blank" rel="noopener" href="${esc(lienWa(b.whatsapp, texteCommande()))}">Envoyer sur WhatsApp</a></p></li>` : ''}
    <li><h2>Payez ${fcfa(C.total)}</h2>
      ${aCopier(marchand ? 'Code marchand' : 'Numéro Orange Money', marchand ? b.om_code : telJoli(b.om_code), marchand ? b.om_code : b.om_code.replace(/^223(?=\d{8}$)/, ''))}
      ${b.om_nom ? `<p class="aide" style="margin-top:.5rem">Le nom qui doit s’afficher : <b>${esc(b.om_nom)}</b></p>` : ''}
      <ol>
        <li>Composez <b>#144#</b></li>
        <li>${marchand ? 'Choisissez le paiement marchand (<b>8</b>)' : 'Choisissez le transfert d’argent'}</li>
        <li>Entrez le ${marchand ? 'code' : 'numéro'}, puis <b>${C.total}</b></li>
        <li>Validez avec votre code secret, sur votre téléphone seulement</li>
      </ol>
      <a class="btn" href="tel:%23144%23">Composer #144#</a>
    </li>
    <li><h2>Collez le SMS de confirmation</h2><p>Orange Money vous envoie un SMS après le paiement. Collez-le ici.</p>
      <form id="declarer"><label class="cache" for="sms">SMS ou identifiant de transaction</label>
      <textarea id="sms" required placeholder="Le SMS complet, ou seulement l’identifiant de transaction"></textarea>
      <p class="aide">Votre solde n’est pas envoyé : seul l’identifiant part à la boutique.</p>
      <button class="btn large" style="margin-top:.75rem">J’ai payé</button></form></li>
  </ol>`;
}

function verdict() {
  if (C.statut === 'annulee') return `<section class="verdict rouge"><h2>Commande annulée</h2><p>Ne payez pas. Écrivez à la boutique si c’est une erreur.</p></section>`;
  if (C.payee) return `<section class="verdict vert"><h2>${C.statut === 'livree' ? 'Commande payée et livrée' : 'Paiement confirmé'}</h2><p>${C.statut === 'livree' ? 'Merci pour votre achat.' : `${esc(C.boutique.nom)} a bien reçu ${fcfa(C.total)} et prépare votre commande.`}</p></section>`;
  if (C.statut === 'livree') return `<section class="verdict or"><h2>Commande livrée</h2><p>Le paiement n’est pas encore confirmé.</p></section>`;
  if (C.statut === 'declaree') return `<section class="verdict or"><h2>Vérification en cours</h2><p>${esc(C.boutique.nom)} vérifie que l’argent est arrivé. Cette page se met à jour toute seule.</p><p style="margin-top:.5rem">Identifiant : <b>${esc(C.ref_declaree)}</b></p>
    <p class="rang" style="margin-top:.85rem"><a class="btn wa" target="_blank" rel="noopener" href="${esc(lienWa(C.boutique.whatsapp, textePaye()))}">Prévenir la boutique</a><button class="btn clair" type="button" id="corriger">Corriger l’identifiant</button></p></section>`;
  return '';
}

function afficher(corriger = false) {
  document.title = `Commande n° ${C.numero} chez ${C.boutique.nom}`;
  const payer = !C.payee && (C.statut === 'nouvelle' || corriger) && C.boutique.actif;
  app.innerHTML = `
    <p><a href="${esc(lienBoutique(C.boutique.slug))}">${esc(C.boutique.nom)}</a></p>
    <h1 style="font-size:1.25rem;margin-top:.75rem">${C.client_nom && C.origine === 'lien' ? `${esc(C.client_nom)}, votre` : 'Votre'} commande n° ${C.numero}</h1>
    <p class="montant dela">${fcfa(C.total)}</p>
    ${corriger ? '' : verdict()}
    ${payer ? etapes() : ''}
    <section class="bloc"><h2>Le détail</h2>
      ${C.articles.map(l => `<div class="ligne"><span>${l.qte > 1 ? `${l.qte} x ` : ''}${esc(l.nom)}${l.option ? ` (${esc(l.option)})` : ''}</span><b>${fcfa(l.prix * l.qte)}</b></div>`).join('')}
      ${C.zone ? `<div class="ligne"><span>Livraison : ${esc(C.zone)}</span><b>${C.frais ? fcfa(C.frais) : 'Gratuit'}</b></div>` : ''}
      <div class="total"><span>Total</span><span>${fcfa(C.total)}</span></div>
      ${C.quartier ? `<p class="aide">À livrer : ${esc(C.quartier)}</p>` : ''}
    </section>
    ${demo ? `<p class="bandeau-demo" style="margin-top:1rem;border-radius:12px">Démonstration : ne payez pas. Collez un identifiant inventé, par exemple PP261224.1800.D40404, puis <a href="../gerer/#demo">passez côté vendeuse</a>.</p>` : ''}`;
}

app.addEventListener('click', e => {
  const c = e.target.closest('[data-copie]');
  if (c) copier(c.dataset.copie);
  if (e.target.closest('#envoyer')) {
    try { localStorage.setItem(cleEnvoi, '1'); } catch { /* sans importance */ }
    e.target.closest('li').classList.add('fait');
  }
  if (e.target.closest('#corriger')) { afficher(true); $('#sms').focus(); }
});

app.addEventListener('submit', e => {
  e.preventDefault();
  const ref = lireReference($('#sms').value);
  if (!ref) { message('On ne trouve pas l’identifiant de transaction. Collez le SMS complet d’Orange Money.', 'erreur'); return; }
  occupe($('button', e.target), async () => {
    C = await appeler('sl_declarer', { p_jeton: jeton, p_ref: ref }, demo);
    afficher();
    scrollTo({ top: 0 });
  });
});

async function actualiser() {
  if (document.hidden || !C || C.payee || C.statut !== 'declaree' || $('#declarer')) return;
  try {
    const n = await appeler('sl_commande', { p_jeton: jeton }, demo);
    if (n.statut !== C.statut || n.payee !== C.payee) { C = n; afficher(); }
  } catch { /* on réessaiera */ }
}
setInterval(actualiser, 15000);
document.addEventListener('visibilitychange', actualiser);

try {
  C = await appeler('sl_commande', { p_jeton: jeton }, demo);
  afficher();
} catch (e) {
  app.innerHTML = `<div class="vide"><h2>Commande introuvable</h2><p>${esc(e.message)}</p></div>`;
}
