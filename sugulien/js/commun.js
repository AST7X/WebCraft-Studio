import { chargerPhoto } from './api.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fcfa = n => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f')}\u00a0FCFA`;
export const telJoli = t => {
  const c = String(t || '').replace(/\D/g, '');
  return (c.length === 11 && c.startsWith('223') ? c.slice(3) : c).replace(/(\d{2})(?=\d)/g, '$1 ');
};
export const quand = d => new Date(d).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export const racine = new URL('../', import.meta.url).href;
export const lienBoutique = slug => `${racine}b/?s=${encodeURIComponent(slug)}`;
export const lienCommande = (jeton, demo) => `${racine}c/?c=${encodeURIComponent(jeton)}${demo ? '&demo=1' : ''}`;
export const lienGestion = jeton => `${racine}gerer/#${jeton}`;
export const lienWa = (tel, texte) => `https://wa.me/${tel || ''}?text=${encodeURIComponent(texte)}`;

export function message(texte, genre = '') {
  let m = $('#message');
  if (!m) {
    m = document.createElement('div');
    m.id = 'message';
    m.setAttribute('role', 'status');
    document.body.append(m);
  }
  // un <dialog> ouvert passe devant tout le reste : on y met le message
  (($$('dialog[open]').pop()) || document.body).append(m);
  m.textContent = texte;
  m.className = `montre ${genre}`;
  clearTimeout(message.t);
  message.t = setTimeout(() => { m.className = ''; }, 4500);
}

export async function copier(texte, confirmation = 'Copié') {
  try {
    await navigator.clipboard.writeText(texte);
  } catch {
    const z = document.createElement('textarea');
    z.value = texte;
    ($$('dialog[open]').pop() || document.body).append(z);
    z.select();
    document.execCommand('copy');
    z.remove();
  }
  message(confirmation);
}

// Empêche le double appui et affiche l'erreur s'il y en a une.
export async function occupe(bouton, action) {
  if (bouton?.disabled) return undefined;
  if (bouton) { bouton.disabled = true; bouton.setAttribute('aria-busy', 'true'); }
  try {
    return await action();
  } catch (e) {
    if (e.name !== 'Erreur' && e.constructor.name !== 'Erreur') console.error(e);
    message(e.message || 'Quelque chose a bloqué. Réessayez.', 'erreur');
    return undefined;
  } finally {
    if (bouton) { bouton.disabled = false; bouton.removeAttribute('aria-busy'); }
  }
}

// ── Tissu : un motif teint, propre à chaque article, quand il n'y a pas de photo ──
const TEINTES = [['#35208a', '#8d7be0'], ['#8a1f5c', '#f0a3cb'], ['#0b5b57', '#7fd0c4'], ['#7a2e12', '#f1b27a'], ['#1f3f8a', '#93b5f0'], ['#5a1f7a', '#d3a4ee']];
const FORMES = [
  c => `<circle cx="20" cy="20" r="12" fill="none" stroke="${c}" stroke-width="3"/><circle cx="20" cy="20" r="4" fill="${c}"/>`,
  c => `<path d="M20 3 37 20 20 37 3 20Z" fill="none" stroke="${c}" stroke-width="3"/><path d="M20 14l6 6-6 6-6-6Z" fill="${c}"/>`,
  c => `<path d="M0 10q10-10 20 0t20 0M0 30q10-10 20 0t20 0" fill="none" stroke="${c}" stroke-width="3"/>`,
  c => `<path d="M20 4v32M4 20h32M9 9l22 22M31 9 9 31" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>`,
];
export function tissu(nom) {
  let h = 7;
  for (const c of String(nom)) h = (h * 31 + c.codePointAt(0)) >>> 0;
  const [fond, trait] = TEINTES[h % TEINTES.length];
  const forme = FORMES[(h >>> 4) % FORMES.length](trait);
  const angle = ((h >>> 8) % 4) * 15;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})">${forme}</pattern></defs><rect width="200" height="200" fill="${fond}"/><rect width="200" height="200" fill="url(#p)" opacity=".7"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export const vignette = p => `<img class="photo" src="${esc(tissu(p.nom))}" ${p.photo_id ? `data-photo="${esc(p.photo_id)}"` : ''} alt="">`;

// Charge les vraies photos seulement quand elles arrivent à l'écran.
export function photos(zone, demo) {
  const charger = async img => {
    try {
      const src = await chargerPhoto(img.dataset.photo, demo);
      if (/^data:image\/(jpeg|webp|png|svg\+xml)[;,]/.test(src || '')) img.src = src;
    } catch { /* le motif reste affiché */ }
  };
  const vue = new IntersectionObserver(l => l.forEach(e => {
    if (e.isIntersecting) { vue.unobserve(e.target); charger(e.target); }
  }), { rootMargin: '200px' });
  $$('img[data-photo]', zone).forEach(i => vue.observe(i));
}

export const ouvrir = d => { if (!d.open) d.showModal(); };
document.addEventListener('click', e => {
  if (e.target.closest('[data-fermer]')) e.target.closest('dialog').close();
  else if (e.target.tagName === 'DIALOG') e.target.close();
});

export const lignesArticles = a => a.map(l => `• ${l.qte > 1 ? `${l.qte} x ` : ''}${l.nom}${l.option ? ` (${l.option})` : ''} : ${fcfa(l.prix * l.qte)}`).join('\n');
