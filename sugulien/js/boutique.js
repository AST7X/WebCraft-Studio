import { appeler, DEMO } from './api.js';
import { $, $$, esc, fcfa, tissu, vignette, photos, ouvrir, occupe, message, lienCommande, lienWa } from './commun.js';

const app = $('#app');
const slug = new URLSearchParams(location.search).get('s') || '';
const demo = slug === DEMO;
const clePanier = `sl-panier-${slug}`;
let B, panier = [];

const memo = (cle, v) => {
  try {
    if (v === undefined) return JSON.parse(localStorage.getItem(cle));
    localStorage.setItem(cle, JSON.stringify(v));
  } catch { /* stockage indisponible */ }
  return null;
};
const produit = l => B.produits.find(p => p.id === l.id);
const sousTotal = () => panier.reduce((s, l) => s + produit(l).prix * l.qte, 0);

const pas = (n, attr = '') => `<div class="qte" ${attr}><button type="button" data-pas="-1" aria-label="Enlever un">−</button><output>${n}</output><button type="button" data-pas="1" aria-label="Ajouter un">+</button></div>`;

function afficher() {
  document.title = B.nom;
  app.innerHTML = `
    ${demo ? '<p class="bandeau-demo">Démonstration. <a href="../gerer/#demo">Voir le côté vendeuse</a></p>' : ''}
    <header><div class="enseigne"><div><div class="plaque"><h1 class="dela">${esc(B.nom)}</h1></div></div></div>
    ${B.description ? `<div class="sous-enseigne"><p class="page" style="padding-block:.75rem">${esc(B.description)}</p></div>` : ''}</header>
    <main class="page">
      ${B.produits.length ? `<h2 class="cache">Articles</h2><div class="grille">${B.produits.map(p => `
        <button class="article ${p.disponible ? '' : 'epuise'}" type="button" data-id="${esc(p.id)}">
          ${vignette(p)}<b>${esc(p.nom)}</b><span>${p.disponible ? fcfa(p.prix) : 'Épuisé'}</span>
        </button>`).join('')}</div>`
      : `<div class="vide"><h2>Le catalogue arrive</h2><p>La boutique n’a pas encore ajouté d’articles.</p></div>`}
      <p style="margin-top:2.5rem"><a class="btn clair" href="${esc(lienWa(B.whatsapp, `Bonjour ${B.nom}, j’ai une question.`))}">Poser une question sur WhatsApp</a></p>
    </main>
    <div class="barre" hidden><button class="btn large" type="button" id="voir-panier"><span></span><span></span></button></div>
    <dialog id="fiche" class="fiche" aria-label="Article"></dialog><dialog id="panier" aria-label="Votre panier"></dialog>`;
  $('.enseigne').style.backgroundImage = `url("${tissu(B.nom)}")`;
  photos(app);
  barre();
}

function barre() {
  memo(clePanier, panier);
  const n = panier.reduce((s, l) => s + l.qte, 0);
  $('.barre').hidden = !n;
  const [a, b] = $$('#voir-panier span');
  a.textContent = `Commander (${n} article${n > 1 ? 's' : ''})`;
  b.textContent = fcfa(sousTotal());
}

function ouvrirFiche(p) {
  const d = $('#fiche');
  d.innerHTML = `${vignette(p)}<form class="dedans">
    <div class="haut" style="margin-bottom:.4rem"><h2>${esc(p.nom)}</h2><button class="croix" type="button" data-fermer aria-label="Fermer">×</button></div>
    <p class="prix">${fcfa(p.prix)}</p>
    ${p.description ? `<p style="margin-top:.5rem">${esc(p.description)}</p>` : ''}
    ${p.options.length && p.disponible ? `<fieldset style="border:0;padding:0;margin:1rem 0 0"><legend class="label">Votre choix</legend><div class="choix">
      ${p.options.map(o => `<label><input type="radio" name="option" value="${esc(o)}" required><span>${esc(o)}</span></label>`).join('')}</div></fieldset>` : ''}
    ${p.disponible ? `<div class="rang" style="margin-top:1.25rem">${pas(1)}<button class="btn" style="flex:1">Ajouter au panier</button></div>`
      : '<p class="alerte">Cet article est épuisé pour le moment.</p>'}
  </form>`;
  photos(d);
  $('form', d).onsubmit = e => {
    e.preventDefault();
    const option = new FormData(e.target).get('option') || '';
    const qte = Number($('output', d).textContent);
    const deja = panier.find(l => l.id === p.id && l.option === option);
    if (deja) deja.qte = Math.min(20, deja.qte + qte); else panier.push({ id: p.id, option, qte });
    barre();
    d.close();
    message('Ajouté au panier');
  };
  $('form', d).onclick = e => {
    const b = e.target.closest('[data-pas]');
    if (b) { const o = $('output', d); o.textContent = Math.min(20, Math.max(1, Number(o.textContent) + Number(b.dataset.pas))); }
  };
  ouvrir(d);
}

function lignesPanier() {
  $('#lignes').innerHTML = panier.map((l, i) => `<div class="ligne"><div><b>${esc(produit(l).nom)}</b>${l.option ? `<br>${esc(l.option)}` : ''}<br>${fcfa(produit(l).prix * l.qte)}</div>${pas(l.qte, `data-ligne="${i}"`)}</div>`).join('');
  const z = B.zones[$('#zone')?.value];
  $('#frais').textContent = z ? `Dont livraison : ${fcfa(z.frais)}` : '';
  $('#total').textContent = fcfa(sousTotal() + (z?.frais || 0));
}

function ouvrirPanier() {
  const moi = memo('sl-moi') || {};
  const d = $('#panier');
  d.innerHTML = `<form class="dedans">
    <div class="haut"><h2>Votre commande</h2><button class="croix" type="button" data-fermer aria-label="Fermer">×</button></div>
    <div id="lignes"></div>
    <div style="margin-top:1.25rem">
      <p class="champ"><label>Votre nom<input name="nom" autocomplete="name" required minlength="2" maxlength="60" value="${esc(moi.nom)}"></label></p>
      <p class="champ"><label>Votre numéro WhatsApp<input name="tel" type="tel" inputmode="tel" autocomplete="tel" required placeholder="70 00 00 00" value="${esc(moi.tel)}"></label></p>
      ${B.zones.length ? `<p class="champ"><label>Livraison<select id="zone" required><option value="">Choisir une zone</option>${B.zones.map((z, i) => `<option value="${i}">${esc(z.nom)} : ${z.frais ? fcfa(z.frais) : 'gratuit'}</option>`).join('')}</select></label></p>` : ''}
      <p class="champ"><label>Quartier et repère<input name="quartier" maxlength="160" placeholder="Ex. : Badalabougou, près de la pharmacie" value="${esc(moi.quartier)}"></label></p>
    </div>
    <div class="total"><span>Total</span><span id="total"></span></div>
    <p class="aide" id="frais"></p>
    <button class="btn large" style="margin-top:.75rem">Valider ma commande</button>
    <p class="aide" style="margin-top:.6rem">Vous paierez à l’étape suivante, par Orange Money.</p>
  </form>`;
  lignesPanier();
  $('form', d).onchange = lignesPanier;
  $('form', d).onclick = e => {
    const b = e.target.closest('[data-pas]');
    if (!b) return;
    const i = Number(b.closest('[data-ligne]').dataset.ligne);
    panier[i].qte = Math.min(20, panier[i].qte + Number(b.dataset.pas));
    if (panier[i].qte < 1) panier.splice(i, 1);
    barre();
    if (panier.length) lignesPanier(); else d.close();
  };
  $('form', d).onsubmit = e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    memo('sl-moi', f);
    occupe($('button.large', d), async () => {
      const r = await appeler('sl_commander', { p_slug: slug, p_client: { ...f, zone: B.zones[$('#zone')?.value]?.nom || '' }, p_articles: panier }, demo);
      panier = [];
      memo(clePanier, panier);
      location.href = lienCommande(r.jeton, demo);
    });
  };
  ouvrir(d);
}

app.addEventListener('click', e => {
  const a = e.target.closest('.article');
  if (a) ouvrirFiche(B.produits.find(p => p.id === a.dataset.id));
  else if (e.target.closest('#voir-panier')) ouvrirPanier();
});

// Retour arrière depuis la page de paiement : le panier est déjà parti
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

try {
  B = await appeler('sl_boutique', { p_slug: slug }, demo);
  // articles supprimés, épuisés ou modifiés depuis la dernière visite
  panier = (memo(clePanier) || []).filter(l => {
    const p = produit(l);
    return p?.disponible && (p.options.length ? p.options.includes(l.option) : !l.option);
  });
  afficher();
} catch (e) {
  app.innerHTML = `<main class="vide"><h2>Boutique indisponible</h2><p>${esc(e.message)}</p></main>`;
}
