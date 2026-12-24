import { CONFIG } from './config.js';
import { $, $$, lienWa } from './commun.js';

$$('[data-wa]').forEach(a => { a.href = lienWa(CONFIG.whatsapp, a.dataset.wa); });

$$('[data-recu]').forEach(r => r.addEventListener('click', () => {
  const vrai = r.dataset.recu === 'vrai';
  r.classList.add(r.dataset.recu);
  $('.verif', r).textContent = vrai ? 'Payé, livrez' : 'Déjà utilisé';
  $('#verdict-hero').textContent = vrai
    ? 'Reçu d’Aïssata : cet argent est bien arrivé, pour la commande 101.'
    : 'Reçu de Mariam : même identifiant que la commande 101. Elle a renvoyé la capture d’une autre. Ne livrez pas.';
}));
