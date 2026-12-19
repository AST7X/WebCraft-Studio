/* Service worker de l'espace admin : affiche les notifications et ouvre le bon onglet quand on les touche.
   Pas de mise en cache : l'admin est toujours chargé à jour depuis le site. */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function () {}); // nécessaire pour que certains téléphones proposent « Installer »

self.addEventListener("push", function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = {texte: e.data && e.data.text()}; }
  e.waitUntil(self.registration.showNotification(d.titre || "WebCraftStudio", {
    body: d.texte || "",
    icon: "icone-192.png",
    badge: "icone-192.png",
    tag: d.tag || "wcs",
    data: {url: new URL(d.url || "./", self.registration.scope).href}
  }));
});

self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(self.clients.matchAll({type: "window", includeUncontrolled: true}).then(function (L) {
    for (var i = 0; i < L.length; i++) {
      if (L[i].url.indexOf(self.registration.scope) === 0) { L[i].navigate(url); return L[i].focus(); }
    }
    return self.clients.openWindow(url);
  }));
});
