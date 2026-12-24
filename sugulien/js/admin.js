import { appeler } from './api.js';
import { CONFIG } from './config.js';
import { $, esc, fcfa, telJoli, quand, copier, occupe, message, ouvrir, lienWa, lienBoutique, lienGestion } from './commun.js';

const app = $('#app');
const CLE = 'sl-operateur';
let cle = '', L = [];
try { cle = localStorage.getItem(CLE) || ''; } catch { /* rien */ }
const api = (nom, args = {}) => appeler(nom, { p_cle: cle, ...args });
const croix = '<button class="croix" type="button" data-fermer aria-label="Fermer">×</button>';

const bienvenue = (b, jeton) => `Bonjour, votre boutique « ${b.nom} » est prête !

1) Le lien à partager à vos clientes (statut, bio, Facebook) :
${lienBoutique(b.slug)}

2) VOTRE page privée, pour gérer vos commandes et vérifier les paiements. Ne la partagez avec personne :
${lienGestion(jeton)}

Ouvrez la page privée et ajoutez-la à l’écran d’accueil de votre téléphone.`;

function connexion() {
  app.innerHTML = `<form class="bloc" style="max-width:26rem;margin:3rem auto"><h1 style="font-size:1.5rem;margin-bottom:1rem">Installateur ${esc(CONFIG.marque)}</h1>
    ${CONFIG.supabase.url ? '' : '<p class="alerte" style="margin-bottom:1rem">La base n’est pas encore branchée : voir le fichier README, partie « Mise en route ».</p>'}
    <p class="champ"><label>Votre clé d’installateur<input name="cle" type="password" required autocomplete="current-password"></label></p><button class="btn large">Ouvrir</button></form>`;
  $('form').onsubmit = e => {
    e.preventDefault();
    cle = e.target.cle.value.trim();
    occupe($('button', e.target), async () => { await recharger(); try { localStorage.setItem(CLE, cle); } catch { /* rien */ } });
  };
}

function afficher() {
  const encaisse = L.reduce((s, b) => s + b.prix_paye, 0);
  app.innerHTML = `<div class="tete"><div><h1>Boutiques</h1><p class="aide">${L.length} installée${L.length > 1 ? 's' : ''}, ${fcfa(encaisse)} encaissés</p></div><div class="rang"><button class="btn" type="button" data-b="">Nouvelle boutique</button><button class="btn clair" type="button" id="sortir">Fermer</button></div></div>
    <div style="margin-top:1.25rem">${L.map(b => `<article class="commande"><div class="tete"><h2 style="font-size:1.2rem">${esc(b.nom)}</h2><span class="etat ${b.actif ? 'vert' : 'rouge'}">${b.actif ? 'En ligne' : 'En pause'}</span></div>
      <p>${b.produits} article${b.produits > 1 ? 's' : ''}, ${b.commandes} commande${b.commandes > 1 ? 's' : ''} dont ${b.payees} payée${b.payees > 1 ? 's' : ''}${b.derniere ? `<br>Dernière commande : ${quand(b.derniere)}` : ''}</p>
      <p class="aide">${telJoli(b.whatsapp)}, installée le ${new Date(b.cree_le).toLocaleDateString('fr-FR')}${b.formule ? `, ${esc(b.formule)}` : ''}, ${fcfa(b.prix_paye)}${b.note ? `<br>${esc(b.note)}` : ''}</p>
      <div class="rang"><a class="btn clair petit" href="${esc(lienBoutique(b.slug))}" target="_blank" rel="noopener">Voir</a><button class="btn clair petit" type="button" data-b="${b.id}">Modifier</button><button class="btn clair petit" type="button" data-lien="${b.id}">Nouveau lien privé</button><a class="btn wa petit" target="_blank" rel="noopener" href="${esc(lienWa(b.whatsapp, 'Bonjour, tout se passe bien avec votre boutique ?'))}">Écrire</a></div></article>`).join('') || '<div class="vide"><h2>Aucune boutique</h2><p>Créez la première pour votre prochaine cliente.</p></div>'}</div><dialog id="d"></dialog>`;
}
const recharger = async () => { L = await api('sl_admin_liste'); afficher(); };

const fenetre = html => { const d = $('#d'); d.innerHTML = `<div class="dedans">${html}</div>`; ouvrir(d); return d; };

function livrer(b, jeton) {
  const t = bienvenue(b, jeton);
  fenetre(`<div class="haut"><h2>Liens de ${esc(b.nom)}</h2>${croix}</div><p class="alerte" style="margin:0 0 1rem">Le lien privé n’est affiché qu’une fois. Envoyez-le maintenant.</p>
    <p class="bloc" style="margin:0 0 1rem;background:var(--brume);white-space:pre-line;overflow-wrap:anywhere">${esc(t)}</p>
    <div class="rang"><a class="btn wa" target="_blank" rel="noopener" href="${esc(lienWa(b.whatsapp, t))}">Envoyer sur WhatsApp</a><button class="btn clair" type="button" data-copie="${esc(t)}">Copier</button><a class="btn clair" target="_blank" rel="noopener" href="${esc(lienGestion(jeton))}">Remplir la boutique</a></div>`);
}

const enSlug = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

function editer(b) {
  const n = b || { nom: '', slug: '', whatsapp: '', om_mode: 'marchand', om_code: '', om_nom: '', formule: 'Je remplis moi-même', prix_paye: 10000, note: '', actif: true };
  const d = fenetre(`<div class="haut"><h2>${b ? 'Modifier' : 'Nouvelle boutique'}</h2>${croix}</div><form>
    <p class="champ"><label>Nom de la boutique<input name="nom" required maxlength="60" value="${esc(n.nom)}"></label></p>
    <p class="champ"><label>Adresse du lien <small>(après ?s=)</small><input name="slug" required pattern="[a-z0-9][a-z0-9\\-]{1,38}[a-z0-9]" title="3 à 40 lettres minuscules, chiffres ou tirets" value="${esc(n.slug)}"></label></p>
    <p class="champ"><label>WhatsApp de la vendeuse<input name="whatsapp" inputmode="tel" required value="${esc(n.whatsapp)}"></label></p>
    <p class="champ"><label>Comment elle encaisse<select name="om_mode"><option value="marchand">Compte marchand Orange (Sarali)</option><option value="transfert" ${n.om_mode === 'transfert' ? 'selected' : ''}>Numéro Orange Money ordinaire</option></select></label></p>
    <p class="champ"><label>Code marchand ou numéro<input name="om_code" inputmode="numeric" required value="${esc(n.om_code)}"></label></p>
    <p class="champ"><label>Nom affiché par Orange Money <small>(rassure la cliente)</small><input name="om_nom" maxlength="60" value="${esc(n.om_nom)}"></label></p>
    <div class="deux"><p class="champ"><label>Formule<select name="formule"><option>Je remplis moi-même</option><option ${n.formule === 'On remplit pour moi' ? 'selected' : ''}>On remplit pour moi</option></select></label></p><p class="champ"><label>Encaissé (FCFA)<input name="prix_paye" inputmode="numeric" value="${esc(n.prix_paye)}"></label></p></div>
    <p class="champ"><label>Note pour vous<input name="note" maxlength="500" value="${esc(n.note)}"></label></p>
    ${b ? `<label class="coche"><input type="checkbox" name="actif" ${n.actif ? 'checked' : ''}>Boutique en ligne</label>` : ''}
    <button class="btn large" style="margin-top:.75rem">${b ? 'Enregistrer' : 'Créer la boutique'}</button></form>`);
  const f = $('form', d);
  if (!b) {
    let libre = true;
    f.slug.oninput = () => { libre = false; };
    f.nom.oninput = () => { if (libre) f.slug.value = enSlug(f.nom.value); };
    f.formule.onchange = () => { f.prix_paye.value = f.formule.selectedIndex ? 15000 : 10000; };
  }
  f.onsubmit = e => {
    e.preventDefault();
    occupe($('button.large', f), async () => {
      const p = { ...Object.fromEntries(new FormData(f)), prix_paye: f.prix_paye.value.replace(/\D/g, '') || '0', ...(b ? { id: b.id, actif: f.actif.checked } : {}) };
      const r = await api('sl_admin_enregistrer', { p });
      await recharger();
      if (r.jeton) livrer(L.find(x => x.id === r.id), r.jeton); else message('Enregistré');
    });
  };
}

app.addEventListener('click', e => {
  const t = e.target.closest('button');
  if (!t) return;
  if (t.dataset.copie) copier(t.dataset.copie);
  else if ('b' in t.dataset) editer(L.find(b => b.id === t.dataset.b));
  else if (t.dataset.lien) {
    const b = L.find(x => x.id === t.dataset.lien);
    if (confirm(`Créer un nouveau lien privé pour « ${b.nom} » ? L’ancien ne marchera plus.`)) occupe(t, async () => livrer(b, (await api('sl_admin_nouveau_lien', { p_id: b.id })).jeton));
  } else if (t.id === 'sortir') { try { localStorage.removeItem(CLE); } catch { /* rien */ } cle = ''; connexion(); }
});

if (cle) recharger().catch(e => { connexion(); message(e.message, 'erreur'); }); else connexion();
