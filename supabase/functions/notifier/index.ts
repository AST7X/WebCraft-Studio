// Fonction Supabase « notifier » : envoie les notifications de l'espace admin sur les téléphones abonnés.
// - GET            : donne la clé publique à utiliser pour s'abonner (créée au premier appel).
// - POST demande   : appelé par la base quand un visiteur envoie le formulaire de contact.
// - POST rappels   : appelé chaque matin à 8 h (retards de livraison, maintenances, demandes, relances).
// - POST demo      : appelé par la base quand un prospect ouvre la démo à son nom.
// - POST paiement  : appelé par la base quand un client déclare un acompte (page Payer du site).
// - POST relances  : appelé chaque matin à 9 h : relance par e-mail les devis restés sans réponse.
// - POST test      : appelé depuis l'espace admin (bouton « Envoyer une notification test »).
// - POST email_etat, email_regler, relancer : réglage des e-mails et relance immédiate, depuis l'espace admin.
// Les types appelés par la base sont protégés par un jeton connu seulement d'elle ; les autres demandent la connexion admin.
// Les e-mails partent du compte Gmail de l'agence, avec un « mot de passe d'application » Gmail rangé dans notif_interne
// (table que seul le serveur peut lire) : il n'est jamais renvoyé à la page admin.
import webpush from "npm:web-push@3.6.7";
import nodemailer from "npm:nodemailer@6.9.16";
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

// Même règle que statutVu dans admin/index.html : rappel arrivé, ou 3 jours sans nouvelles (2 relances au plus).
type Prospect = { statut: string; dernier?: string; cree: string; rappel?: string; relances?: number };
const aRelancer = (p: Prospect) => {
  if (p.statut === "client" || p.statut === "non") return false;
  if (p.rappel) return p.rappel <= auj();
  if (Date.now() - new Date(p.dernier || p.cree).getTime() < 3 * JOUR) return false;
  return p.statut === "interesse" || (p.statut === "envoye" && (p.relances || 0) < 2);
};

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
  const rel = (P.prospects || []).filter(aRelancer).length;
  if (rel) L.push(rel === 1 ? "1 prospect à relancer" : rel + " prospects à relancer");
  const { data: dv } = await db.from("demandes").select("email, devis_le, relance_le, relances").eq("statut", "devis").lt("relances", 2);
  const auto = !!(await lire("gmail_mdp"));
  const aWa = (dv || []).filter((d) => d.devis_le && !(auto && d.email) && Date.now() - new Date(d.relance_le || d.devis_le).getTime() >= 3 * JOUR).length;
  if (aWa) L.push(aWa === 1 ? "1 devis sans réponse à relancer sur WhatsApp" : aWa + " devis sans réponse à relancer sur WhatsApp");
  if (!L.length) return { rien: true };
  return envoyer(L.length === 1 ? "Un rappel pour aujourd’hui" : L.length + " rappels pour aujourd’hui", L.slice(0, 4).join("\n") + (L.length > 4 ? "\n…" : ""), "./#accueil", "rappels");
}

/* ---------- E-mails (relances des devis) ---------- */
const fcfa = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " FCFA";
const echap = (t: string) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
async function reglagesSite() {
  const { data } = await db.from("contenu").select("valeur").eq("cle", "reglages").maybeSingle();
  const c = data?.valeur?.coordonnees || {};
  return { site: String(c.adresse_site || "https://ast7x.github.io/WebCraft-Studio/").replace(/\/?$/, "/"), tel: String(c.telephone || "").replace(/\D/g, "") };
}
async function courrier(a: string, sujet: string, texte: string, html: string) {
  const mdp = await lire("gmail_mdp");
  if (!mdp) throw new Error("pas de mot de passe d'application Gmail");
  const t = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user: ADMIN, pass: mdp.replace(/\s/g, "") } });
  await t.sendMail({ from: `"WebCraftStudio" <${ADMIN}>`, to: a, replyTo: ADMIN, subject: sujet, text: texte, html });
}
type Demande = { id: number; nom: string; email: string; offre: string; activite: string; montant: number | null; relances: number };
async function mailRelance(d: Demande) {
  const R = await reglagesSite();
  const prenom = String(d.nom).trim().split(/\s+/)[0];
  const quoi = d.activite && d.activite !== "-" ? " pour votre activité (" + d.activite + ")" : "";
  const offre = (d.offre || "").replace(/\s*\(.*\)$/, "");
  const acompte = d.montant ? Math.round(d.montant / 2) : 0;
  const payer = R.site + "payer.html?" + new URLSearchParams({ ...(acompte ? { montant: String(acompte) } : {}), objet: "Acompte site " + (offre || "web"), nom: d.nom }).toString();
  const wa = R.tel ? "https://wa.me/" + R.tel + "?text=" + encodeURIComponent("Bonjour WebCraftStudio, je reviens vers vous pour mon devis de site.") : "";
  const second = d.relances >= 1;
  const sujet = second ? "Votre projet de site, on en parle ?" : "Votre devis WebCraftStudio" + (offre ? " (" + offre + ")" : "");
  const L = [
    "Bonjour " + prenom + ",",
    second
      ? "Je me permets un dernier petit message au sujet de votre site" + quoi + ". Si le moment n'est pas idéal, aucun souci : dites-le-moi simplement, et je ne vous relancerai plus."
      : "Je reviens vers vous au sujet du devis de site" + quoi + " que je vous ai envoyé" + (d.montant ? " (" + fcfa(d.montant) + ")" : "") + ". Avez-vous pu le regarder ? Je peux répondre à vos questions ou adapter la formule à votre budget.",
    acompte ? "Pour lancer le travail, il suffit de régler l'acompte de " + fcfa(acompte) + " par Orange Money ou Wave : " + payer : "",
    wa ? "Le plus simple est souvent d'en parler sur WhatsApp : " + wa : "",
    "Bonne journée,\nL'équipe WebCraftStudio\n" + R.site,
    "Vous ne voulez plus recevoir de message ? Répondez simplement « STOP » à cet e-mail.",
  ].filter(Boolean);
  const lien = (u: string, t: string) => `<a href="${echap(u)}" style="display:inline-block;background:#2f6b3a;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px;font-weight:600">${t}</a>`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#1d2a20;max-width:560px">
<p>Bonjour ${echap(prenom)},</p><p>${echap(L[1])}</p>
${acompte ? `<p>Pour lancer le travail, il suffit de régler l'acompte de <b>${fcfa(acompte)}</b> par Orange Money ou Wave.</p><p>${lien(payer, "Payer l'acompte")}</p>` : ""}
${wa ? `<p>Le plus simple est souvent d'en parler sur WhatsApp :</p><p>${lien(wa, "Répondre sur WhatsApp")}</p>` : ""}
<p>Bonne journée,<br>L'équipe WebCraftStudio<br><a href="${echap(R.site)}">${echap(R.site.replace(/^https?:\/\//, ""))}</a></p>
<p style="font-size:12px;color:#6b776d">Vous ne voulez plus recevoir de message ? Répondez simplement « STOP » à cet e-mail.</p></div>`;
  await courrier(d.email, sujet, L.join("\n\n"), html);
  await db.from("demandes").update({ relances: d.relances + 1, relance_le: new Date().toISOString() }).eq("id", d.id);
}
async function relances() {
  if (!(await lire("gmail_mdp"))) return { rien: true, raison: "e-mails non réglés" };
  const { data } = await db.from("demandes").select("id, nom, email, offre, activite, montant, relances, devis_le, relance_le").eq("statut", "devis").neq("email", "").lt("relances", 2);
  let ok = 0; const err: string[] = [];
  for (const d of data || []) {
    const depuis = Date.now() - new Date(d.relance_le || d.devis_le || 0).getTime();
    if (!d.devis_le || depuis < (d.relances ? 4 : 3) * JOUR) continue;
    try { await mailRelance(d); ok++; } catch (e) { err.push(d.nom + " : " + String(e).slice(0, 120)); console.error("relance", d.id, String(e)); }
  }
  if (ok || err.length) await envoyer(ok ? "📧 " + (ok === 1 ? "1 relance envoyée" : ok + " relances envoyées") + " par e-mail" : "Relances par e-mail en panne",
    err.length ? "Échec : " + err[0] : "Les clients qui n’ont pas répondu à leur devis ont reçu un rappel.", "./#demandes", "relances");
  return { envoyees: ok, echecs: err };
}
async function estAdmin(req: Request) {
  const t = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const { data } = await db.auth.getUser(t);
  return data?.user?.email === ADMIN;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    if (req.method === "GET") return json({ cle: (await cles()).pub });
    if (req.method !== "POST") return json({ erreur: "méthode" }, 405);
    const corps = await req.json().catch(() => ({}));
    if (["demande", "rappels", "demo", "paiement", "relances"].includes(corps.type)) {
      const jeton = await lire("jeton");
      if (!jeton || req.headers.get("x-wcs-jeton") !== jeton) return json({ erreur: "refusé" }, 403);
      if (corps.type === "rappels") return json(await rappels());
      if (corps.type === "relances") return json(await relances());
      if (corps.type === "paiement") return json(await envoyer("💰 Acompte déclaré : " + fcfa(+corps.montant || 0), String(corps.nom || "Un client").slice(0, 60) + " dit avoir payé par " + String(corps.moyen || "").slice(0, 20) + ". Vérifiez la réception puis confirmez-le.", "./#demandes", "paiement-" + Date.now()));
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
    if (!(await estAdmin(req))) return json({ erreur: "refusé" }, 403);
    if (corps.type === "test") return json(await envoyer("Notifications activées ✓", "Vous serez prévenu ici à chaque nouvelle demande, et chaque matin s’il y a des rappels.", "./#accueil", "test"));
    if (corps.type === "email_etat") return json({ pret: !!(await lire("gmail_mdp")), adresse: ADMIN });
    if (corps.type === "email_regler") {
      const mdp = String(corps.mdp || "").replace(/\s/g, "");
      if (!mdp) { await db.from("notif_interne").delete().eq("cle", "gmail_mdp"); return json({ pret: false }); }
      if (!/^[a-z]{16}$/i.test(mdp)) return json({ erreur: "Le mot de passe d’application Gmail fait 16 lettres (ex. abcd efgh ijkl mnop)." }, 400);
      await db.from("notif_interne").upsert({ cle: "gmail_mdp", valeur: mdp }, { onConflict: "cle" });
      try {
        await courrier(ADMIN, "Relances WebCraftStudio activées ✓", "Les relances automatiques par e-mail fonctionnent. Les clients qui n'ont pas répondu à leur devis recevront un rappel 3 jours après l'envoi du devis, puis un dernier 4 jours plus tard.", "<p>Les relances automatiques par e-mail fonctionnent.</p><p>Les clients qui n'ont pas répondu à leur devis recevront un rappel 3 jours après l'envoi du devis, puis un dernier 4 jours plus tard.</p>");
      } catch (e) {
        await db.from("notif_interne").delete().eq("cle", "gmail_mdp");
        return json({ erreur: "Gmail refuse ce mot de passe (" + String(e).slice(0, 140) + "). Vérifiez-le et réessayez." }, 400);
      }
      return json({ pret: true });
    }
    if (corps.type === "relancer") {
      const { data: d } = await db.from("demandes").select("id, nom, email, offre, activite, montant, relances").eq("id", +corps.id).maybeSingle();
      if (!d || !d.email) return json({ erreur: "Pas d’adresse e-mail pour cette demande." }, 400);
      try { await mailRelance(d); } catch (e) { return json({ erreur: String(e).slice(0, 200) }, 400); }
      return json({ ok: true });
    }
    return json({ erreur: "type inconnu" }, 400);
  } catch (e) {
    console.error(e);
    return json({ erreur: String(e) }, 500);
  }
});
