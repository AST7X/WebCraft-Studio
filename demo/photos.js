/* Photos réelles des démos (Wikimedia Commons, licences libres).
   Chaque démo charge photos/photos.js : window.PHOTOS = {clé: {f: "fichier.jpg", t, art, lic, page}}.
   photoDe(clé, n) donne la balise <img> de la photo (n : variante, pour ne pas répéter la même photo), ou "" s'il n'y en a pas :
   la démo garde alors son dessin. Les crédits sont ajoutés en bas de page, comme le demandent les licences. */
(function(){
  var P=window.PHOTOS||{};
  window.photoDe=function(k,n){
    var L=Object.keys(P).filter(function(x){return x===k||x.indexOf(k+"~")===0}).sort();
    if(!L.length)return "";
    var c=P[L[(n||0)%L.length]];
    return '<img class="phx" src="photos/'+c.f.replace(/\.jpg$/,".webp")+'" alt="" loading="lazy" decoding="async">';
  };
  var css=document.createElement("style");
  css.textContent=".phx{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}.credits-ph{flex-basis:100%;font-size:12px;opacity:.75;margin-top:6px}.credits-ph summary{cursor:pointer}.credits-ph p{margin:6px 0 0;line-height:1.5}.credits-ph a{color:inherit}";
  document.head.appendChild(css);
  document.addEventListener("DOMContentLoaded",function(){
    var cles=Object.keys(P);if(!cles.length)return;
    var f=document.querySelector("footer .in")||document.querySelector("footer");if(!f||document.getElementById("credits"))return;
    var vus={},d=document.createElement("details");d.className="credits-ph";
    d.innerHTML="<summary>Crédits photos</summary><p></p>";
    d.querySelector("p").innerHTML=cles.map(function(k){return P[k]}).filter(function(c){return vus[c.page]?0:(vus[c.page]=1)}).map(function(c){
      var e=function(t){return String(t).replace(/[&<>"]/g,function(x){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[x]})};
      return '<a href="'+e(c.page)+'" target="_blank" rel="noopener">'+e(c.t.replace(/\.[a-z]+$/i,""))+"</a> : "+e(c.art||"auteur inconnu")+", "+e(c.lic);
    }).join(" · ")+". Photos via Wikimedia Commons, recadrées par WebCraftStudio.";
    f.appendChild(d);
  });
})();
