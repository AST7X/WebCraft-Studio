/* DÉMO À SON NOM : le même exemple, affiché avec le nom du commerce qu'on démarche.
   Le lien est créé dans l'espace admin (onglet Prospects, « Démo à son nom »), par exemple :
     demo/pharmacie/?theme=quartier&pour=Pharmacie%20Kanu&q=Hamdallaye&c=1f7a4a&p=abc123
   pour = nom du commerce · q = quartier · c = couleur principale (sans #) · p = numéro du prospect (pour savoir quand il ouvre sa démo)
   Sans « pour », ce fichier ne change rien. Les prix, produits et photos restent ceux de l'exemple. */
(function () {
  var P = new URLSearchParams(location.search);
  var nom = (P.get("pour") || "").replace(/[<>"]/g, "").trim().slice(0, 60);
  if (!nom) return;
  var quartier = (P.get("q") || "").replace(/[<>"]/g, "").trim().slice(0, 40);
  var coul = /^[0-9a-f]{6}$/i.test(P.get("c") || "") ? "#" + P.get("c") : "";
  var html = function (s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); };
  var mots = nom.split(/\s+/);
  var marque = mots.length > 1 ? html(mots.slice(0, -1).join(" ")) + " <span>" + html(mots[mots.length - 1]) + "</span>" : "<span>" + html(nom) + "</span>";

  /* Les prénoms et raccourcis propres à un exemple, qui n'ont rien à faire chez un autre commerce */
  var propres = [[/au Grin(?! de)/g, "chez nous"], [/Le zamè de Mariam/g, "Le zamè maison"], [/Mariam a appris/g, "La cheffe a appris"], [/Mariam Coulibaly, cheffe et fondatrice/g, "La cheffe et fondatrice"],
    [/aux <em>Baobabs<\/em>/g, "avec <em>nous</em>"], [/chez <em>Parlons<\/em>/g, "chez <em>nous</em>"], [/deuxième étage du centre Kanté/g, "deuxième étage"], [/galerie Sira, /g, ""], [/immeuble Kanu, /g, ""], [/résidence Sabali \(accueil au rez-de-chaussée\)/g, "accueil au rez-de-chaussée"]];

  /* Le site de l'exemple (S) est réécrit avant d'être affiché : nom partout (messages WhatsApp compris), quartier, adresse. */
  window.wcsPerso = function (S) {
    if (!S || S._perso) return S;
    /* Le nom complet, et ses formes courtes de 2 mots ou plus (« Chez Awa Coiffure » → « Chez Awa ») */
    var m = String(S.name || "").split(/\s+/), anciens = [S.name];
    if (m.length > 2) anciens.push(m.slice(1).join(" "), m.slice(0, -1).join(" "));
    anciens = anciens.filter(function (a) { return a && a.split(/\s+/).length > 1; });
    var remplace = function (v) {
      if (typeof v === "string") {
        anciens.forEach(function (a) {
          v = v.split(a).join(nom);
          /* Au milieu d'une phrase : « Bienvenue chez Mariam » → « Bienvenue chez Fatou » ou « Bienvenue chez Maquis Le Baobab » */
          if (/^Chez /.test(a)) v = v.split("chez " + a.slice(5)).join(/^chez /i.test(nom) ? "chez " + nom.slice(5) : "chez " + nom);
        });
        propres.forEach(function (x) { v = v.replace(x[0], x[1]); });
        return v;
      }
      if (Array.isArray(v)) return v.map(remplace);
      if (v && typeof v === "object") { for (var k in v) if (Object.prototype.hasOwnProperty.call(v, k)) v[k] = remplace(v[k]); }
      return v;
    };
    for (var k in S) if (Object.prototype.hasOwnProperty.call(S, k) && k !== "name") S[k] = remplace(S[k]);
    S.name = nom; S.brand = marque; S._perso = 1;
    if (quartier) {
      if (typeof S.eye === "string") S.eye = S.eye.indexOf("·") > -1 ? S.eye.replace(/·[^·]*$/, "· " + html(quartier)) : S.eye + " · " + html(quartier);
      if (typeof S.adr === "string") S.adr = html(quartier) + ", Bamako. L’adresse exacte et votre plan Google Maps seront sur votre site.";
    }
    return S;
  };

  /* Couleur principale */
  if (coul) {
    var r = parseInt(coul.slice(1, 3), 16), g = parseInt(coul.slice(3, 5), 16), b = parseInt(coul.slice(5, 7), 16);
    var clair = (0.299 * r + 0.587 * g + 0.114 * b) > 160, sur = clair ? "#151515" : "#ffffff";
    var mix = function (x) { return Math.round(x + (255 - x) * 0.45); };
    var pale = "rgb(" + mix(r) + "," + mix(g) + "," + mix(b) + ")";
    var st = document.createElement("style");
    st.textContent = ":root:root:root{--acc:" + coul + ";--acc-t:" + coul + ";--on-acc-p:" + sur + "}" +
      ":root:root:root.wcs-core{--on-acc:" + sur + "}" +
      ":root:root:root.wcs-resto{--chili:" + coul + ";--on-chili:" + sur + "}" +
      "@media (prefers-color-scheme:dark){:root:root:root{--acc-t:" + pale + "}:root:root:root.wcs-resto{--chili:" + pale + ";--on-chili:#151515}}";
    document.head.appendChild(st);
    document.documentElement.classList.add(/restaurant/.test(location.pathname) ? "wcs-resto" : "wcs-core");
  }

  /* Les phrases « exemple imaginaire » deviennent « aperçu de votre futur site » */
  var phrases = [
    [/\s*est (?:une? [^:.]{1,30} )?imaginaire : ce site est un exemple\./, " : aperçu de votre futur site."],
    [/\s*n’existe pas : c’est un exemple créé par WebCraftStudio\./, " : voici un aperçu de votre futur site, préparé par WebCraftStudio."],
    [/\s*est (?:une? [^:.]{1,30} )?imaginaire\. Tout fonctionne vraiment/, " : voici un aperçu de votre futur site. Tout fonctionne vraiment"],
    [/^Ce site est un exemple$/, "Aperçu de votre futur site"],
    [/^Ceci est un exemple$/, "Aperçu pour vous"]
  ];
  var texte = function () {
    var ex = document.querySelector(".ex .in > span");
    if (ex && !ex.dataset.perso) {
      ex.dataset.perso = 1;
      ex.innerHTML = "<b>Aperçu de votre site</b><span class=\"exn\">, préparé pour " + html(nom) + ". Les produits, les prix et les photos sont des exemples : ce seront les vôtres.</span>";
    }
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, L = [];
    while ((n = w.nextNode())) L.push(n);
    L.forEach(function (t) {
      if (t.parentNode && /^(SCRIPT|STYLE|TEMPLATE)$/.test(t.parentNode.nodeName)) return;
      var v = t.nodeValue, o = v;
      phrases.forEach(function (p) { v = v.replace(p[0], p[1]); });
      if (v !== o) t.nodeValue = v;
    });
    document.title = nom + " – aperçu de votre site";
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { texte(); setTimeout(texte, 50); });
  else texte();
  /* Le titre change quand on choisit un autre style : on le remet */
  addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-k],[data-set-theme]")) setTimeout(texte, 30); });

  /* Prévenir WebCraftStudio que le commerce a ouvert sa démo (une fois par jour et par appareil ; jamais depuis l'appareil admin) */
  var id = (P.get("p") || "").replace(/[^a-z0-9]/gi, "").slice(0, 20);
  try {
    if (id && localStorage.getItem("wcs-admin") !== "1" && !/^(localhost|127\.)/.test(location.hostname) && window.fetch) {
      var cle = "wcs-perso-" + id, auj = new Date().toISOString().slice(0, 10);
      if (localStorage.getItem(cle) !== auj) {
        localStorage.setItem(cle, auj);
        var C = "sb_publishable__IZbCy0JsZ0toPQT8j_n5w_0GhSmQnP";
        fetch("https://pkorsgxkgltncxknkbal.supabase.co/rest/v1/visites", {method: "POST", keepalive: true,
          headers: {apikey: C, Authorization: "Bearer " + C, "Content-Type": "application/json", Prefer: "return=minimal"},
          body: JSON.stringify({page: location.pathname.replace(/^\/WebCraft-Studio/i, "").replace(/index\.html$/, "").slice(0, 120), evt: "demo_perso", source: id,
            appareil: matchMedia("(max-width:760px),(pointer:coarse)").matches ? "mobile" : "ordinateur"})}).catch(function () {});
      }
    }
  } catch (x) {}
})();
