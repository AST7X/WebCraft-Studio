/*
 * Statistiques de visite avec GoatCounter (gratuit, sans cookie, respectueux de la vie privée).
 *
 * POUR ACTIVER :
 *   1. Créez un compte gratuit sur https://www.goatcounter.com/signup
 *      et choisissez un code, par exemple « webcraftstudio ».
 *   2. Écrivez ce code entre les guillemets ci-dessous, puis publiez.
 *   3. Les visites apparaissent sur https://VOTRE-CODE.goatcounter.com
 *
 * Tant que le code est vide, rien n'est envoyé nulle part.
 *
 * Ce qui est mesuré :
 *   - chaque page vue (y compris les sections de l'accueil : #tarifs, #contact…) ;
 *   - chaque clic vers WhatsApp, le téléphone ou l'e-mail, en tant qu'« événement »
 *     nommé d'après la page où il a eu lieu, par exemple « whatsapp/tarifs ».
 */
var WCS_GOATCOUNTER = "";

(function () {
  var queue = [];

  function send(o) {
    if (window.goatcounter && window.goatcounter.count) window.goatcounter.count(o);
    else queue.push(o);
  }

  /* Page vue. path : chemin à enregistrer ; title : titre lisible. */
  window.wcsPage = function (path, title) {
    if (!WCS_GOATCOUNTER) return;
    send({ path: path, title: title || document.title });
  };

  /* Événement (clic). name : par exemple « whatsapp/tarifs ». */
  window.wcsEvent = function (name) {
    if (!WCS_GOATCOUNTER) return;
    send({ path: name, title: name, event: true });
  };

  if (!WCS_GOATCOUNTER) return;

  var s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.setAttribute("data-goatcounter", "https://" + WCS_GOATCOUNTER + ".goatcounter.com/count");
  s.setAttribute("data-goatcounter-settings", '{"no_onload":true}');
  s.onload = function () {
    var q = queue; queue = [];
    q.forEach(send);
  };
  document.head.appendChild(s);

  /* Clics vers WhatsApp, téléphone et e-mail. window.wcsWhere est fixé par la page. */
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var h = a.getAttribute("href") || "", kind = "";
    if (h.indexOf("wa.me/") > -1) kind = "whatsapp";
    else if (h.indexOf("tel:") === 0) kind = "appel";
    else if (h.indexOf("mailto:") === 0) kind = "email";
    if (kind) window.wcsEvent(kind + "/" + (window.wcsWhere || "site"));
  }, true);
})();
