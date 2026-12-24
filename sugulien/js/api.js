import { CONFIG } from './config.js';

export const DEMO = 'demo';

export class Erreur extends Error {}

async function rpc(nom, args) {
  const { url, cle } = CONFIG.supabase;
  if (!url) throw new Erreur('Le service n’est pas encore branché. Seule la démonstration fonctionne.');
  let r;
  try {
    r = await fetch(`${url}/rest/v1/rpc/${nom}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(cle && { apikey: cle }) },
      body: JSON.stringify(args),
    });
  } catch {
    throw new Erreur('Pas de connexion. Vérifiez Internet puis réessayez.');
  }
  const texte = await r.text();
  let corps = null;
  try { corps = texte ? JSON.parse(texte) : null; } catch { /* réponse illisible, traitée dessous */ }
  if (!r.ok) {
    // P0001 = message écrit par nos fonctions, en français, fait pour être lu
    throw new Erreur(corps?.code === 'P0001' ? corps.message : 'Quelque chose a bloqué. Réessayez dans un instant.');
  }
  return corps;
}

// La démonstration garde tout dans le téléphone, sans rien envoyer.
export async function appeler(nom, args, demo) {
  if (!demo) return rpc(nom, args);
  const { demoRpc } = await import('./demo.js');
  return demoRpc(nom, args);
}

// Une photo ne change jamais d'identifiant : on la garde dans le téléphone pour économiser les données.
export async function chargerPhoto(id, demo) {
  if (demo) return appeler('sl_photo', { p_id: id }, true);
  let cache = null;
  try { cache = await caches.open('sl-photos'); } catch { /* navigation privée */ }
  const cle = `${location.origin}/__photo/${id}`;
  const deja = await cache?.match(cle);
  if (deja) return deja.text();
  const data = await rpc('sl_photo', { p_id: id });
  if (data) try { await cache?.put(cle, new Response(data)); } catch { /* mémoire pleine */ }
  return data;
}
