// Lecture d'un SMS Orange Money : identifiant de transaction, montant, numéro de l'expéditeur.
// Le texte exact des SMS change selon les opérations : on repère les informations par leur forme,
// et la vendeuse vérifie toujours le résultat avant d'enregistrer.

const nombre = t => parseInt(String(t).replace(/[.,]\d{2}$/, '').replace(/\D/g, ''), 10) || null;

export function lireReference(texte) {
  const t = String(texte || '').toUpperCase();
  // Forme habituelle : PP241224.1530.A12345
  const forme = t.match(/\b[A-Z]{0,4}\d{6}\.\d{4}\.[A-Z]{0,2}\d{3,8}\b/);
  if (forme) return forme[0];
  const apres = t.match(/(?:\bID\b|\bREF(?:ERENCE)?\b|\bRÉF(?:ÉRENCE)?|\bTXN\b|\bTRANS(?:ACTION)?\b)(?:\s+(?:DE\s+)?(?:LA\s+)?TRANS(?:ACTION)?)?(?:\s+ID)?\s*(?:N[°O]\s*)?[:.=\s-]*([A-Z0-9][A-Z0-9.]{5,38}[A-Z0-9])/);
  if (apres && /\d{4}/.test(apres[1])) return apres[1];
  const seul = t.trim();
  if (/^[A-Z0-9][A-Z0-9.]{4,38}[A-Z0-9]$/.test(seul) && /\d{4}/.test(seul)) return seul;
  return null;
}

export function lireMontant(texte) {
  const t = String(texte || '').replace(/[\u00a0\u202f]/g, ' ');
  const trouve = [];
  for (const m of t.matchAll(/(\d{1,3}(?:[ .,]\d{3})+(?:[.,]\d{2})?|\d+(?:[.,]\d{1,2})?)\s*(?:F\s?CFA|CFA|XOF|FRS?|F)\b/gi)) {
    const avant = t.slice(Math.max(0, m.index - 28), m.index).toLowerCase();
    // on écarte le solde, les frais, les commissions et les bonus
    if (/(solde|frais|commission|bonus|taxe)[^.\d]*$/.test(avant)) continue;
    const n = nombre(m[1]);
    if (n) trouve.push(n);
  }
  return trouve[0] ?? null;
}

export function lireNumero(texte) {
  const t = String(texte || '').replace(/[A-Z]{0,4}\d{6}\.\d{4}\.[A-Z]{0,2}\d{3,8}/gi, ' ');
  const m = t.match(/(?:^|[^\d.])(?:\+|00)?(?:223[ .]?)?([5-9]\d(?:[ .]?\d{2}){3})(?!\d|[ ]?(?:FCFA|F|CFA|XOF)\b)/i);
  return m ? m[1].replace(/\D/g, '') : null;
}

export const lireSms = t => ({ ref: lireReference(t), montant: lireMontant(t), emetteur: lireNumero(t) });
