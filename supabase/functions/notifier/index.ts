// Fonction Supabase « notifier » : envoie les notifications de l'espace admin sur les téléphones abonnés.
// - GET            : donne la clé publique à utiliser pour s'abonner (créée au premier appel).
// - POST demande   : appelé par la base quand un visiteur envoie le formulaire de contact.
// - POST rappels   : appelé chaque matin à 8 h (retards de livraison, maintenances, demandes, relances).
// - POST demo      : appelé par la base quand un prospect ouvre la démo à son nom.
// - POST test      : appelé depuis l'espace admin (bouton « Envoyer une notification test »).
// Les trois premiers sont protégés par un jeton connu seulement de la base ; « test » demande la connexion admin.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const ADMIN = "webcraftstudio112@gmail.com";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

async function lire(cle: string): Promise<string | undefined> {
  const { data } = await db.from("notif_interne").select("valeur").eq("cle", cle).maybeSingle();
  return data?.valeur;
}
async function cles() {
  let pub = await lire("vapid_public"), priv = await lire("vapid_prive");
  if (!pub || !priv) {
    const k = webpush.generateVAPIDKeys();
    await db.from("notif_interne").upsert([{ cle: "vapid_public", valeur: k.publicKey }, { cle: "vapid_prive", valeur: k.privateKey }], { onConflict: "cle", ignoreDuplicates: true });
    pub = await lire("vapid_public"); priv = await lire("vapid_prive");
  }
  return { pub: pub!, priv: priv! };
}

async function envoyer(titre: string, texte: string, url: string, tag: string) {
  const k = await cles();
  webpush.setVapidDetails("mailto:" + ADMIN, k.pub, k.priv);
  const { data: abos } = await db.from("abonnements_push").select("id, abonnement");
  let ok = 0, ko = 0;
  for (const a of abos || []) {
    try {
      await webpush.sendNotification(a.abonnement, JSON.stringify({ titre, texte, url, tag }), { TTL: 86400, urgency: "high" });
      ok++;
    } catch (e) {
      ko++;
      const s = (e as { statusCode?: number }).statusCode;
      if (s === 404 || s === 410) await db.from("abonnements_push").delete().eq("id", a.id); // téléphone désabonné
      else console.error("push", s, String(e));
    }
  }
  return { envoyees: ok, echecs: ko, abonnes: (abos || []).length };
}

const JOUR = 864e5;
const auj = () => new Date().toISOString().slice(0, 10);
const ecart = (d: string) => Math.round((new Date(d + "T12:00:00Z").getTime() - new Date(auj() + "T12:00:00Z").getTime()) / JOUR);

async function rappels() {
  const L: string[] = [];
  const { count } = await db.from("demandes").select("id", { count: "exact", head: true }).eq("statut", "nouvelle");
  if (count) L.push(count === 1 ? "1 demande de site sans réponse" : count + " demandes de site sans réponse");
  const { data } = await db.from("contenu").select("valeur").eq("cle", "prive").maybeSingle();
  const P = data?.valeur || {};
  for (const c of P.clients || []) {
    const e = c.etapes || {};
    if (!e.livre && c.livraison) { const j = ecart(c.livraison); if (j < 0) L.push(c.nom + " : livraison en retard"); else if (j <= 1) L.push(c.nom + " : site à livrer " + (j ? "demain" : "aujourd’hui")); }
    if (e.livre && +c.maint > 0 && c.echeance) { const m = ecart(c.echeance); if (m < 0) L.push(c.nom + " : maintenance non renouvelée"); else if (m <= 3) L.push(c.nom + " : maintenance à renouveler"); }
  }
  const rel = (P.prospects || []).filter((p: { statut: string; dernier?: string; cree: string }) => p.statut === "envoye" && Date.now() - new Date(p.dernier || p.cree).getTime() >= 3 * JOUR).length;
  if (rel) L.push(rel === 1 ? "1 prospect à relancer" : rel + " prospects à relancer");
  if (!L.length) return { rien: true };
  return envoyer(L.length === 1 ? "Un rappel pour aujourd’hui" : L.length + " rappels pour aujourd’hui", L.slice(0, 4).join("\n") + (L.length > 4 ? "\n…" : ""), "./#accueil", "rappels");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    if (req.method === "GET") return json({ cle: (await cles()).pub });
    if (req.method !== "POST") return json({ erreur: "méthode" }, 405);
    const corps = await req.json().catch(() => ({}));
    if (corps.type === "demande" || corps.type === "rappels" || corps.type === "demo") {
      const jeton = await lire("jeton");
      if (!jeton || req.headers.get("x-wcs-jeton") !== jeton) return json({ erreur: "refusé" }, 403);
      if (corps.type === "rappels") return json(await rappels());
      if (corps.type === "demo") {
        const { data } = await db.from("contenu").select("valeur").eq("cle", "prive").maybeSingle();
        const p = (data?.valeur?.prospects || []).find((x: { id: string }) => x.id === corps.p);
        if (!p) return json({ rien: true });
        const metier = String(corps.page || "").replace(/^\/demo\/|\/$/g, "");
        return json(await envoyer("👀 " + String(p.nom).slice(0, 60) + " regarde sa démo", "C’est le bon moment pour lui écrire" + (metier ? " (démo " + metier + ")" : "") + ".", "./#prospects", "demo-" + p.id));
      }
      const quoi = [corps.offre, corps.activite].filter((x: string) => x && x !== "-").join(" · ");
      return json(await envoyer("Nouvelle demande de site 🎉", String(corps.nom || "Un visiteur").slice(0, 80) + (quoi ? " — " + quoi.slice(0, 120) : ""), "./#demandes", "demande-" + Date.now()));
    }
    if (corps.type === "test") {
      const t = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
      const { data } = await db.auth.getUser(t);
      if (data?.user?.email !== ADMIN) return json({ erreur: "refusé" }, 403);
      return json(await envoyer("Notifications activées ✓", "Vous serez prévenu ici à chaque nouvelle demande, et chaque matin s’il y a des rappels.", "./#accueil", "test"));
    }
    return json({ erreur: "type inconnu" }, 400);
  } catch (e) {
    console.error(e);
    return json({ erreur: String(e) }, 500);
  }
});
