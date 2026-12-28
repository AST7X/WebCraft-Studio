/* WebCraftStudio – script commun à toutes les pages. Chaque partie ne s'active que si la page contient l'élément concerné. */
(function(){
/* Le numéro WhatsApp vient du bouton vert (réglé dans donnees/reglages.json). */
var waBtn=document.querySelector("a.wa");
var WA=waBtn?waBtn.href.split("?")[0]+"?text=":"https://wa.me/22379303841?text=";
var TEL="+"+WA.replace(/\D/g,"");

function openWA(u){
  var a=document.createElement("a");
  a.href=u;a.target="_blank";a.rel="noopener";a.style.display="none";
  document.body.appendChild(a);a.click();a.remove();
}

/* ---------- Statistiques maison (Supabase, sans cookie) ---------- */
/* On note seulement : la page vue, d'où vient le visiteur (nom du site), téléphone ou ordinateur,
   et quelques gestes (clic WhatsApp, démo ouverte, demande envoyée). Rien qui identifie la personne.
   Les visites de l'appareil sur lequel vous ouvrez l'espace admin ne sont pas comptées. */
var SB_URL="https://pkorsgxkgltncxknkbal.supabase.co",SB_CLE="sb_publishable__IZbCy0JsZ0toPQT8j_n5w_0GhSmQnP";
var sbPost=function(table,corps){
  if(!window.fetch)return;
  try{fetch(SB_URL+"/rest/v1/"+table,{method:"POST",keepalive:true,headers:{apikey:SB_CLE,Authorization:"Bearer "+SB_CLE,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify(corps)}).catch(function(){})}catch(x){}
};
var chemin=function(p){
  p=String(p||"/").replace(/^\/WebCraft-Studio(?=\/|$)/i,"").replace(/index\.html$/,"")||"/";
  return p.slice(0,120);
};
var moi=false;try{moi=localStorage.getItem("wcs-admin")==="1"}catch(x){}
var appareil=window.matchMedia&&window.matchMedia("(max-width:760px),(pointer:coarse)").matches?"mobile":"ordinateur";
var source="";try{var rf=document.referrer?new URL(document.referrer).hostname:"";if(rf&&rf!==location.hostname)source=rf.replace(/^www\./,"").slice(0,80)}catch(x){}
var compter=function(evt,page){if(moi||/^(localhost|127\.)/.test(location.hostname)&&!window.wcsTest)return;sbPost("visites",{page:chemin(page||location.pathname),evt:evt,source:evt==="vue"?source:"",appareil:appareil})};
window.wcsCompter=compter;
/* Une page préchargée (voir plus bas) n'est comptée que si la personne l'ouvre vraiment. */
if(document.prerendering)document.addEventListener("prerenderingchange",function(){compter("vue")},{once:true});else compter("vue");

/* ---------- Pages plus rapides ---------- */
/* Démos : téléchargées dès que le doigt touche le lien. Chrome les prépare aussi grâce aux « speculationrules ». */
(function(){
  var faits={},lk=document.createElement("link");
  if(!(lk.relList&&lk.relList.supports&&lk.relList.supports("prefetch")))return;
  var pre=function(e){
    var a=e.target.closest&&e.target.closest("a[href]");if(!a||a.target==="_blank"||a.hasAttribute("download"))return;
    var u;try{u=new URL(a.href,location.href)}catch(x){return}
    if(u.origin!==location.origin||/\/admin\//.test(u.pathname)||!/\/demo\//.test(u.pathname))return;
    var k=u.origin+u.pathname;if(faits[k])return;faits[k]=1;
    var l=document.createElement("link");l.rel="prefetch";l.href=k;document.head.appendChild(l);
  };
  document.addEventListener("pointerdown",pre,{passive:true});
  document.addEventListener("mouseover",pre,{passive:true});
  document.addEventListener("touchstart",pre,{passive:true});
})();
document.addEventListener("click",function(e){
  var a=e.target.closest?e.target.closest("a[href]"):null;if(!a)return;
  var h=a.getAttribute("href")||"";
  if(h.indexOf("wa.me/")>-1)compter("whatsapp");
  else if(/(^|\/)demo\/[a-z]+\/?/.test(h))compter("demo",new URL(a.href,location.href).pathname);
},true);
var calme=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
var OBS=[],barre=null,art=null; // à nettoyer quand on quitte la page

/* ---------- Pastille décalée (menu et onglets) ---------- */
/* La pastille suit l'onglet allumé : le bord de devant part vite, celui de derrière le rattrape. */
var pastille=function(zone,parent,actif){
  if(!window.MutationObserver||!window.ResizeObserver)return [];
  var p=document.createElement("span"),avant=null,la=false;p.className="pst net";p.setAttribute("aria-hidden","true");p.style.opacity=0;parent.appendChild(p);zone.classList.add("pa");
  var place=function(net){
    var a=zone.querySelector(actif),o=p.offsetParent;
    if(!a||!o||a.offsetParent!==o||a.matches("#nv .k")&&window.innerWidth>860){p.style.opacity=0;la=false;return}
    var x=a.offsetLeft,d=o.clientWidth-x-a.offsetWidth;
    if(net===true||!la)p.classList.add("net");else if(x===avant)return;else p.classList.remove("net");
    p.classList.toggle("arr",x<avant);avant=x;la=true;
    p.style.left=x+"px";p.style.right=d+"px";p.style.opacity=1;
  };
  var m=new MutationObserver(function(){place()});m.observe(zone,{subtree:true,attributes:true,attributeFilter:["class","aria-selected"]});
  /* Seulement si la largeur change : l'en-tête change de hauteur en défilant, ça ne doit pas couper le glissement. */
  var w0=0,z=new ResizeObserver(function(){if(zone.clientWidth!==w0){w0=zone.clientWidth;place(true)}});z.observe(zone);
  if(document.fonts&&document.fonts.status!=="loaded")document.fonts.ready.then(function(){place(true)});
  place(true);return [m,z];
};

/* ---------- Tout ce qui dépend du contenu affiché ---------- */
/* Appelé au chargement, puis à chaque changement d'onglet (voir « Passage d'un onglet à l'autre »). */
var page=function(){
window.wcsWhere=document.body.getAttribute("data-page")||"site";
window.wcsPay=window.wcsSimCalc=null;
if(window.wcsPage)wcsPage(location.pathname);

/* ---------- Simulateur de prix (tarifs) ---------- */
var sim=document.getElementById("sim");
if(sim){
  var f=function(n){return n.toLocaleString("fr-FR").replace(/ | /g," ")},$s=function(q){return sim.querySelector(q)};
  var calc=function(){
    var p=$s('input[name="pk"]:checked'),act=$s('input[name="act"]:checked');
    var t=+p.dataset.p,L=[[ "Formule "+p.dataset.n,+p.dataset.p]],j=+p.dataset.j;
    if(p.dataset.k==="boutique")L.push(["Commande en ligne",0]);
    sim.querySelectorAll(".ex:checked").forEach(function(c){if(+c.dataset.p){t+=+c.dataset.p;L.push([c.dataset.n,+c.dataset.p])}else L.push([c.dataset.n,0]);if(c.value==="resa")j+=3;if(c.value==="photos")j+=2});
    var pg=Math.max(0,parseInt(document.getElementById("s-pg").value)||0);
    var pp=+document.getElementById("s-pg").dataset.p||0;
    if(pg){t+=pg*pp;L.push([pg+" page"+(pg>1?"s":"")+" en plus",pg*pp]);j+=pg}
    var m=document.getElementById("s-mt").checked;
    document.getElementById("s-tot").textContent=f(t)+" FCFA";document.getElementById("s-mini-t").textContent=f(t)+" FCFA";
    document.getElementById("s-list").innerHTML=L.map(function(x){return "<li><span>"+x[0]+"</span><b>"+(x[1]?f(x[1])+" FCFA":"incluse")+"</b></li>"}).join("");
    document.getElementById("s-dep").textContent=f(Math.round(t/2))+" FCFA";
    document.getElementById("s-del").textContent="environ "+j+" jours";
    document.getElementById("s-mo").hidden=!m;
    var d=document.getElementById("s-demo");d.hidden=!(act&&act.dataset.demo);if(act&&act.dataset.demo)d.href=act.dataset.demo;
    sim.querySelectorAll(".ft").forEach(function(l){l.classList.toggle("is-rec",!!act&&act.dataset.rec.split(",").indexOf(l.querySelector("input").value)>-1)});
    return {t:t,L:L,m:m,j:j,act:act,p:p};
  };
  sim.addEventListener("change",function(e){
    var x=e.target;
    if(x.name==="act"){var rec=x.dataset.rec.split(",");sim.querySelectorAll(".ex").forEach(function(c){c.checked=rec.indexOf(c.value)>-1});$s('input[name="pk"][data-k="'+x.dataset.base+'"]').checked=true}
    calc();
  });
  var pgI=document.getElementById("s-pg"),pgB=document.getElementById("s-pgb"),pgV=0,pgT=0,pgR;
  var bulle=function(){
    var v=+pgI.value,m=+pgI.max,k=v/m,t=Date.now(),vit=(v-pgV)/Math.max(16,t-pgT)*1000; // pages par seconde
    pgB.textContent=v;pgB.style.setProperty("--v",k);pgI.style.setProperty("--p",(k*100)+"%");
    if(v!==pgV&&!calme){pgB.classList.add("vite");pgB.style.setProperty("--r",Math.max(-24,Math.min(24,-vit*.9))+"deg");clearTimeout(pgR);pgR=setTimeout(function(){pgB.classList.remove("vite");pgB.style.setProperty("--r","0deg")},90)}
    pgV=v;pgT=t;
  };
  pgI.addEventListener("input",function(){bulle();calc()});bulle();
  pgI.addEventListener("pointerdown",function(){pgI.parentNode.classList.add("doigt")});pgI.addEventListener("keydown",function(){pgI.parentNode.classList.remove("doigt")});
  document.getElementById("s-go").addEventListener("click",function(){
    var r=calc();
    var msg="Bonjour WebCraftStudio,\n\nJ’ai utilisé le simulateur de prix"+(r.act?" pour mon activité : "+r.act.dataset.n:"")+".\n\n"+r.L.map(function(x){return "• "+x[0]+(x[1]?" : "+f(x[1])+" FCFA":" (incluse)")}).join("\n")+(r.m?"\n• Maintenance : "+f(+document.getElementById("s-mt").dataset.p)+" FCFA par mois":"")+"\n\nTotal estimé : "+f(r.t)+" FCFA\nAcompte (50 %) : "+f(Math.round(r.t/2))+" FCFA\nDélai estimé : environ "+r.j+" jours\n\nPouvez-vous me confirmer le devis ?";
    if(window.wcsEvent)wcsEvent("simulateur-envoi");
    compter("simulateur");
    openWA(WA+encodeURIComponent(msg));
  });
  /* Téléphone : petit total qui suit pendant qu'on coche */
  var mini=document.getElementById("s-mini"),vis={main:false,sum:false};
  if("IntersectionObserver" in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){vis[e.target===sim.querySelector(".sim-sum")?"sum":"main"]=e.isIntersecting});mini.classList.toggle("on",vis.main&&!vis.sum)});
    OBS.push(io);io.observe(sim.querySelector(".sim-main"));io.observe(sim.querySelector(".sim-sum"));
  }
  mini.addEventListener("click",function(){sim.querySelector(".sim-sum").scrollIntoView({behavior:"smooth",block:"start"})});
  window.wcsSimCalc=calc;
  calc();
}

/* ---------- Copier le numéro (contact) ---------- */
var cp=document.getElementById("cp");
if(cp)cp.addEventListener("click",function(){
  var n=TEL,b=this;
  try{navigator.clipboard.writeText(n).then(function(){b.textContent="Copié ✓"},function(){window.prompt("Copiez ce numéro :",n)})}catch(x){window.prompt("Copiez ce numéro :",n)}
});

/* ---------- Activité au choix (contact) : un toucher remplit la case ---------- */
document.querySelectorAll(".puces").forEach(function(z){
  var ch=document.getElementById(z.dataset.pour),B=[].slice.call(z.querySelectorAll("button"));if(!ch)return;
  var maj=function(){B.forEach(function(b){b.setAttribute("aria-pressed",b.textContent===ch.value)})};
  B.forEach(function(b){b.addEventListener("click",function(){ch.value=ch.value===b.textContent?"":b.textContent;maj()})});
  ch.addEventListener("input",maj);maj();
});

/* ---------- Formulaire de demande (contact) ---------- */
var rq=document.getElementById("rq");
if(rq)rq.addEventListener("submit",function(e){
  e.preventDefault();
  var v=function(i){var el=document.getElementById(i);return el&&el.value.trim()||"-"};
  var w=function(i,n){var el=document.getElementById(i);return el?el.value.trim().slice(0,n):""};
  /* Copie de la demande dans l'espace admin (onglet Demandes), en plus de WhatsApp. */
  if(!rq.getAttribute("data-envoye")){
    rq.setAttribute("data-envoye","1");
    sbPost("demandes",{nom:w("f-nom",80)||"Sans nom",telephone:w("f-tel",30),email:(function(m){return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)?m:""})(w("f-mail",120)),offre:w("f-offre",80),activite:w("f-act",120),domaine:w("f-dom",120)||"-",delai:w("f-del",60)||"-",fonctions:w("f-fon",300)||"-",message:w("f-msg",2000)});
    compter("devis");
  }
  var t="Bonjour WebCraftStudio,\n\nVoici ma demande de site web :\n"+
   "• Nom : "+v("f-nom")+(w("f-tel",30)?"\n• WhatsApp : "+w("f-tel",30):"")+(w("f-mail",120)?"\n• E-mail : "+w("f-mail",120):"")+"\n• Offre : "+v("f-offre")+"\n• Activité : "+v("f-act")+
   (w("f-dom",120)?"\n• Nom de domaine : "+w("f-dom",120):"")+(w("f-del",60)?"\n• Délai : "+w("f-del",60):"")+(w("f-fon",300)?"\n• Fonctionnalités : "+w("f-fon",300):"")+
   (w("f-msg",2000)?"\n\nMon projet :\n"+w("f-msg",2000):"");
  var p=document.getElementById("rs");
  if(!p){p=document.createElement("div");p.id="rs";p.className="rs";rq.appendChild(p)}
  p.innerHTML='<b>Votre message est prêt ✓</b><textarea readonly rows="8"></textarea><div class="row"><a class="btn" id="rs-a" target="_blank" rel="noopener">Ouvrir WhatsApp</a><button type="button" class="btn ghost" id="rs-c">Copier le message</button></div><small>Si WhatsApp ne s’ouvre pas, copiez le message et envoyez-le au '+TEL+'.</small>';
  var ta=p.querySelector("textarea");ta.value=t;
  var a=p.querySelector("#rs-a");a.href=WA+encodeURIComponent(t);
  p.querySelector("#rs-c").onclick=function(){
    var b=this;
    try{navigator.clipboard.writeText(t).then(function(){b.textContent="Copié ✓"},function(){ta.select()})}catch(x){ta.select()}
  };
  var bq=rq.querySelector("button[type=submit],button:not([type])");
  if(bq&&!bq.classList.contains("fait")){var tq=bq.textContent;bq.classList.add("fait");bq.textContent="Message prêt ✓";setTimeout(function(){bq.classList.remove("fait");bq.textContent=tq},2600)}
  try{p.scrollIntoView({behavior:"smooth",block:"center"})}catch(x){}
  try{a.click()}catch(x){}
});

/* ---------- Page Payer l'acompte : montant, numéros Orange Money / Wave, déclaration du paiement ---------- */
var pay=document.getElementById("pay");
if(pay){
  var $p=function(i){return document.getElementById(i)},Q=new URLSearchParams(location.search),fF=$p("py-f"),fM=$p("py-m");
  var fcfa=function(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g," ")+" FCFA"};
  var lisible=function(t){var c=String(t||"").replace(/\D/g,"");if(c.length===11&&c.indexOf("223")===0)c=c.slice(3);return c.length===8?c.replace(/(\d{2})(?=\d)/g,"$1 "):String(t||"").trim()};
  var NUM={om:"",wv:""};
  window.wcsPay=function(P){
    NUM.om=lisible(P.orange||P.orange_money||"");NUM.wv=lisible(P.wave||"");var wl=String(P.wave_lien||"").trim();
    [].forEach.call(pay.querySelectorAll(".py-om"),function(b){b.textContent=NUM.om?"numéro "+NUM.om:"–"});
    [].forEach.call(pay.querySelectorAll(".py-wv"),function(b){b.textContent=NUM.wv?"numéro "+NUM.wv:"–"});
    pay.querySelector(".pay-om").classList.toggle("hidden",!NUM.om);
    pay.querySelector(".pay-wv").classList.toggle("hidden",!NUM.wv&&!/^https:\/\//.test(wl));
    var a=$p("py-wl");if(/^https:\/\//.test(wl)){a.href=wl;a.classList.remove("hidden")}else a.classList.add("hidden");
    pay.querySelector("[data-copie=wv]").classList.toggle("hidden",!NUM.wv);
    $p("py-vide").classList.toggle("hidden",!!(NUM.om||NUM.wv||/^https:\/\//.test(wl)));
    $p("py-moy").innerHTML=(NUM.om||!NUM.wv?"<option>Orange Money</option>":"")+(NUM.wv||/^https:\/\//.test(wl)||!NUM.om?"<option>Wave</option>":"");
  };
  wcsPay({orange:pay.getAttribute("data-om"),wave:pay.getAttribute("data-wave"),wave_lien:pay.getAttribute("data-wl")});
  var montant=function(){var m=Math.round(+fM.value||0);$p("py-tot").textContent=m>0?fcfa(m):"–";[].forEach.call(pay.querySelectorAll(".py-mt"),function(b){b.textContent=m>0?fcfa(m):"le montant"});return m};
  var deF=function(){var o=fF.options[fF.selectedIndex],m=+o.getAttribute("data-m");if(m)fM.value=Math.round(m/2);else if(!+fM.value)fM.value="";montant()};
  var q=+Q.get("montant"),obj=(Q.get("objet")||"").slice(0,120);
  if(obj){var trouve=[].filter.call(fF.options,function(o){return o.value===obj})[0];if(trouve)fF.value=obj;else{var o=document.createElement("option");o.value=obj;o.textContent=obj;o.setAttribute("data-m","");fF.insertBefore(o,fF.firstChild);fF.value=obj}}
  if(q>0){if(!obj)fF.value="Paiement WebCraftStudio";fM.value=Math.round(q);montant()}else deF();
  if(Q.get("nom"))$p("py-nom").value=Q.get("nom").slice(0,80);
  fF.addEventListener("change",deF);fM.addEventListener("input",montant);
  pay.addEventListener("click",function(e){var b=e.target.closest("[data-copie]");if(!b)return;var n=NUM[b.getAttribute("data-copie")].replace(/\s/g,"");
    try{navigator.clipboard.writeText(n).then(function(){b.textContent="Copié ✓"},function(){window.prompt("Copiez ce numéro :",n)})}catch(x){window.prompt("Copiez ce numéro :",n)}});
  $p("py-form").addEventListener("submit",function(e){
    e.preventDefault();var f=this,m=montant(),btn=f.querySelector("button[type=submit]");
    if(!(m>=100)){fM.focus();alert("Indiquez le montant payé (en FCFA).");return}
    var c={nom:$p("py-nom").value.trim().slice(0,80)||"Sans nom",telephone:$p("py-tel").value.trim().slice(0,30),moyen:$p("py-moy").value,montant:m,reference:$p("py-ref").value.trim().slice(0,60),objet:fF.value.slice(0,120)};
    var msg="Bonjour WebCraftStudio,\n\nJe viens de payer "+fcfa(m)+" par "+c.moyen+" ("+c.objet+").\n• Nom : "+c.nom+(c.reference?"\n• Transaction : "+c.reference:"")+"\n\nMerci de me confirmer la réception.";
    var fini=function(ok){
      var d=document.createElement("div");d.className="pay-ok";
      d.innerHTML="<b>"+(ok?"Merci, c’est noté ✓":"Envoyez-nous la confirmation sur WhatsApp")+"</b><p>"+(ok?"Nous vérifions la réception de votre paiement et nous vous confirmons sur WhatsApp. Pour aller plus vite, envoyez-nous aussi la capture du SMS de confirmation.":"Votre déclaration n’a pas pu être enregistrée (connexion ?). Envoyez-nous le message ci-dessous, avec la capture du SMS de confirmation.")+'</p><div class="row"><a class="btn" target="_blank" rel="noopener">Envoyer la confirmation sur WhatsApp</a></div>';
      d.querySelector("a").href=WA+encodeURIComponent(msg);f.replaceWith(d);compter("paiement");
    };
    btn.disabled=true;btn.setAttribute("aria-label","Envoi en cours");var hb=btn.offsetHeight; // le bouton devient sa barre d'envoi
    btn.style.width=btn.offsetWidth+"px";btn.style.height=hb+"px";btn.offsetWidth;btn.classList.add("enb");btn.style.height="14px";btn.style.marginBlock=(hb-14)/2+"px"; // même place prise : rien ne bouge autour
    fetch(SB_URL+"/rest/v1/paiements",{method:"POST",headers:{apikey:SB_CLE,Authorization:"Bearer "+SB_CLE,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify(c)})
      .then(function(r){if(!r.ok)return fini(false);btn.classList.add("fait");btn.style.height=hb+"px";btn.style.marginBlock="0px";btn.textContent="Enregistré ✓";setTimeout(function(){fini(true)},calme?0:900)},function(){fini(false)});
  });
}

/* ---------- Accueil : choisir son commerce ---------- */
var met=document.querySelector("[data-metiers]");
if(met){
  var mT=[].slice.call(met.querySelectorAll("[role=tab]")),mP=[].slice.call(met.querySelectorAll(".mt"));
  var choisir=function(i,focus){
    mT.forEach(function(b,k){b.setAttribute("aria-selected",k===i?"true":"false");b.tabIndex=k===i?0:-1});
    mP.forEach(function(p,k){p.hidden=k!==i;p.classList.toggle("entre",k===i)});
    var b=mT[i],l=b.parentNode;l.scrollTo({left:b.offsetLeft-l.offsetWidth/2+b.offsetWidth/2,behavior:calme?"auto":"smooth"});if(focus)b.focus({preventScroll:true});
  };
  mT.forEach(function(b,i){b.tabIndex=i?-1:0;b.addEventListener("click",function(){choisir(i)});
    b.addEventListener("keydown",function(e){var d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(d){e.preventDefault();choisir((i+d+mT.length)%mT.length,true)}})});
  /* Les captures des autres métiers se chargent quand on approche : elles sont là au moment du choix. */
  if("IntersectionObserver" in window){var oM=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;oM.disconnect();met.querySelectorAll("img").forEach(function(im){im.loading="eager"})},{rootMargin:"300px"});OBS.push(oM);oM.observe(met)}
}

/* ---------- Captures : reflet pendant le chargement, puis l'image se découvre ---------- */
document.querySelectorAll(".mp img,.phone img,.eqp img,.astd img").forEach(function(im){
  if(im.complete&&im.naturalWidth)return;
  im.classList.add("sq");
  im.addEventListener("load",function(){im.classList.remove("sq");if(calme||!im.offsetParent)return;im.classList.add("dcv");im.addEventListener("animationend",function(){im.classList.remove("dcv")},{once:true})},{once:true});
  im.addEventListener("error",function(){im.classList.remove("sq")},{once:true});
});
document.querySelectorAll(".mtabs,.c-tabs").forEach(function(l){OBS=OBS.concat(pastille(l,l,"[aria-selected=true]"))});

/* ---------- Vignettes animées des en-têtes de page ---------- */
/* Chaque page a sa petite interface (voir css/site.css, « Vignettes animées »). */
document.querySelectorAll(".obj").forEach(function(o){
  var t=o.dataset.t,L=(o.dataset.l||"").split("|"),h="",i,ok='<b>✓</b>';
  var d=function(s){return ' style="--d:'+s+'s"'};
  if(t==="build"){
    h='<div class="vc vb"><div class="bar"><i></i><i></i><i></i><u>votre-commerce.ml</u></div>'+
      '<div class="nav vin"'+d(0)+'><span></span><span></span><span></span><span></span></div>'+
      '<div class="hero2 vin"'+d(.5)+'></div>'+
      '<span class="ln vgr" style="--d:1.1s;width:82%"></span><span class="ln vgr" style="--d:1.4s;width:60%"></span>'+
      '<span class="btn2 vin"'+d(1.9)+'>Commander</span>'+
      '<div class="row3 vin"'+d(2.4)+'><span></span><span></span><span></span></div>'+
      '<span class="cur"><svg viewBox="0 0 16 16"><path d="M2 1l11 7-5 1-2 5z"/></svg></span>'+
      '<span class="chip">'+ok+'Site en ligne</span></div>';
  }else if(t==="steps"){
    var S=["Vous écrivez","On vous montre","On construit","Vos clients arrivent"];
    h='<div class="vc vs"><ol>';
    for(i=0;i<L.length;i++)h+='<li><i'+d(i*1.25+.2)+'>'+(i+1)+'</i><span>'+L[i]+'<small>'+(S[i]||"")+'</small></span></li>';
    h+='</ol></div>';
  }else if(t==="coins"){
    var N=["Vitrine","Business","Boutique"];
    h='<div class="vc vq"><h5>Votre devis <small>gratuit</small></h5>';
    for(i=0;i<3;i++)h+='<div class="r"'+d(i*2)+'><span>'+N[i]+'</span><b>'+L[i]+'</b></div>';
    h+='<div class="pay"><span class="om">Orange Money</span><span class="wv">Wave</span></div><span class="chip">'+ok+'Sans surprise</span></div>';
  }else if(t==="pay"){
    h='<div class="vc vp"><h5>Acompte <small>pour démarrer</small></h5><div class="amt">50 %</div><span class="ln" style="width:70%"></span>'+
      '<div class="m"><span class="om"'+d(0)+'>Orange Money</span><span class="wv"'+d(3.2)+'>Wave</span></div>'+
      '<div class="okk vin"'+d(1.6)+'>'+ok+'Paiement reçu, on démarre</div></div>';
  }else if(t==="chat"){
    h='<div class="vc vt"><div class="hd"><i></i><span>WebCraftStudio<small>votre agence web</small></span></div><div class="bd">'+
      '<div class="m r vin"'+d(0)+'>Bonjour, je veux un site pour mon commerce<small>10:02 ✓✓</small></div>'+
      '<div class="typ"><b></b><b></b><b></b></div>'+
      '<div class="m l vin"'+d(3.2)+'>Avec plaisir ! Dites-nous ce que vous vendez.</div>'+
      '<div class="m r vin"'+d(4.6)+'>Des pagnes, à Bamako<small>10:04 ✓✓</small></div></div></div>';
  }else if(t==="orbit"){
    var P=[["2%","8%"],["58%","0%"],["0%","74%"],["54%","84%"]];
    h='<div class="vc va"><div class="rg"></div><div class="lg">W</div>';
    for(i=0;i<4&&i<L.length;i++)h+='<span class="chip" style="left:'+P[i][0]+';top:'+P[i][1]+';--d:-'+(i*1.3)+'s">'+ok+L[i]+'</span>';
    h+='</div>';
  }else if(t==="book"){
    var A=[["Combien coûte un site au Mali ?","4 min de lecture","var(--accent)","var(--rust)"],["Site web ou page Facebook ?","3 min de lecture","var(--dark)","var(--accent)"],["Vendre avec WhatsApp et Orange Money","5 min de lecture","var(--rust)","#e9a36f"]];
    h='<div class="vc vk">';
    for(i=0;i<3;i++)h+='<div class="ar" style="--d:-'+(i*3)+'s;--c1:'+A[i][2]+';--c2:'+A[i][3]+';transform:translateY('+(i*16)+'px) scale('+(1-i*.06)+');z-index:'+(3-i)+'"><i></i><span><b>'+A[i][0]+'</b><small>'+A[i][1]+'</small></span></div>';
    h+='</div>';
  }else if(t==="phone"){
    var demo=L[0]==="Démos",src=demo?"demo/restaurant/apercu.webp":"img/ast-store-mobile.webp";
    h='<div class="vc vf"><div class="sc"><img src="'+src+'" alt="" loading="lazy" decoding="async"></div>'+
      '<span class="chip">'+ok+(demo?"7 démos à tester":"Commande WhatsApp")+'</span><span class="chip c2">'+ok+(demo?"Comme un vrai client":"Orange Money")+'</span></div>';
  }else if(t==="docs"){
    h='<div class="vc vd"><h5>Conditions <small style="font:600 .64rem Barlow,sans-serif;color:var(--muted)">1 page</small></h5>';
    for(i=0;i<L.length;i++)h+='<div class="it"><i'+d(i*1.2+.3)+'>✓</i><span>'+L[i]+'<u></u></span></div>';
    h+='<svg class="sig" viewBox="0 0 160 26"><path d="M4 18c14-14 22-14 18 0s10-12 20-6 6 10 16 2 14-10 18 0 12-8 22-4 20 6 40 0"/></svg></div>';
  }
  o.innerHTML=h;
});

/* ---------- Animations au défilement ---------- */
/* Les blocs encore sous l'écran apparaissent en glissant quand on arrive dessus, les uns après les autres.
   Rien ne bouge si la personne a demandé « moins d'animations » sur son appareil. */
if(!calme&&"IntersectionObserver" in window){
  var compte=function(el){ // les prix comptent jusqu'à leur valeur
    var t=el.firstChild;if(t&&t.nodeType===1&&t.hasAttribute("data-v"))t=t.firstChild;if(!t||t.nodeType!==3)return;
    var fin=parseInt(t.nodeValue.replace(/\D/g,""),10);if(!fin)return;
    var reste=t.nodeValue.replace(/[\d\s  ]+/,""),d=600,t0=null;
    var pas=function(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/d),v=Math.round(fin*(1-Math.pow(1-k,3)));
      t.nodeValue=v.toLocaleString("fr-FR").replace(/\s/g," ")+" "+reste.trim()+(reste.trim()?" ":"");if(k<1)requestAnimationFrame(pas);else t.nodeValue=fin.toLocaleString("fr-FR").replace(/\s/g," ")+" "};
    requestAnimationFrame(pas);
  };
  var obs=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting)return;var el=e.target;obs.unobserve(el);el.classList.add("in");
    el.querySelectorAll(".price,.cnt").forEach(compte);
    setTimeout(function(){el.classList.remove("rv","in","zoom","left");el.style.removeProperty("--i")},800+(+el.style.getPropertyValue("--i")||0)*45);
  })},{rootMargin:"0px 0px -8% 0px",threshold:.08});
  OBS.push(obs);
  var av=document.querySelector(".avap"); // avant / après : les messages arrivent quand on les voit
  if(av&&av.getBoundingClientRect().top>window.innerHeight*.8){av.classList.add("pret");
    var oA=new IntersectionObserver(function(es){if(es[0].isIntersecting){oA.disconnect();av.classList.add("joue")}},{threshold:.35});OBS.push(oA);oA.observe(av)}
  var bas=window.innerHeight;
  [["main section.s h2,.faq>h2,.more-posts h2",""],
   [".grid>*,.steps li,.flow li,.faq details,.opts>label,.acts>label,.post,.case,.more-posts a,.pay2>*,.duo>*,.ft-g>*",""],
   [".cta","zoom"],[".page-h .obj","zoom"]].forEach(function(g){
    document.querySelectorAll(g[0]).forEach(function(el){
      if(el.closest(".rv,.c-track")||el.getBoundingClientRect().top<bas)return; // les démos du carrousel restent affichées : pas d'attente en changeant d'onglet // déjà visible au chargement : on n'y touche pas
      var freres=Array.prototype.filter.call(el.parentNode.children,function(x){return x.matches(g[0])});
      el.style.setProperty("--i",Math.min(freres.indexOf(el),5));
      el.classList.add("rv");if(g[1])el.classList.add(g[1]);obs.observe(el);
    });
  });
}

/* ---------- Articles : barre de lecture ---------- */
art=document.querySelector(".p-article .art");
if(art&&!calme){barre=document.createElement("div");barre.className="lecture";barre.setAttribute("aria-hidden","true");document.body.appendChild(barre)}

/* ---------- Économie de batterie ---------- */
/* Les animations hors de l'écran sont mises en pause. */
if("IntersectionObserver" in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle("paused",!e.isIntersecting)})},{rootMargin:"80px"});
  OBS.push(io);
  document.querySelectorAll(".film,.obj").forEach(function(el){io.observe(el)});
}
carrousel();
};

/* ---------- Cartes : un reflet suit la souris ---------- */
if(window.matchMedia&&matchMedia("(hover:hover)").matches){
  document.addEventListener("pointermove",function(e){
    var c=e.target.closest&&e.target.closest(".card,.dcard");if(!c)return;
    var r=c.getBoundingClientRect();c.style.setProperty("--mx",(e.clientX-r.left)+"px");c.style.setProperty("--my",(e.clientY-r.top)+"px");
  },{passive:true});
}

/* ---------- Ordinateur : les boutons sont légèrement aimantés par la souris ---------- */
if(!calme&&window.matchMedia&&matchMedia("(hover:hover) and (pointer:fine)").matches){
  var aim=null,lache=function(){if(aim){aim.classList.remove("aim");aim.style.translate="";aim=null}};
  document.addEventListener("pointermove",function(e){
    var b=e.target.closest&&e.target.closest(".btn");if(b!==aim)lache();if(!b||b.disabled)return;
    if(!aim){aim=b;b.classList.add("aim")}
    var r=b.getBoundingClientRect(),t=(b.style.translate||"0px 0px").split(" ");
    var x=e.clientX-(r.left-(parseFloat(t[0])||0))-r.width/2,y=e.clientY-(r.top-(parseFloat(t[1])||0))-r.height/2;
    b.style.translate=Math.max(-9,Math.min(9,x*.1)).toFixed(1)+"px "+Math.max(-6,Math.min(6,y*.22)).toFixed(1)+"px";
  },{passive:true});
  document.addEventListener("pointerleave",lache);
}

/* ---------- En-tête : ombre quand on descend ---------- */
var top_=document.querySelector(".top"),prevu=false;
var defile=function(){
  prevu=false;
  if(top_)top_.classList.toggle("scrolled",window.scrollY>8);
  if(barre&&art){var r=art.getBoundingClientRect(),h=r.height-window.innerHeight;barre.style.transform="scaleX("+Math.max(0,Math.min(1,h>0?-r.top/h:1))+")"}
};
if(top_)pastille(top_,document.getElementById("nv"),"#nv a.on,.tl.on");
window.addEventListener("scroll",function(){if(!prevu){prevu=true;requestAnimationFrame(defile)}},{passive:true});

/* L'intro (accueil, première visite) est retirée de la page une fois terminée. */
var intro=document.getElementById("intro");
if(intro){
  if(document.documentElement.classList.contains("no-intro"))intro.remove();
  else intro.addEventListener("animationend",function(e){if(e.animationName==="gone")intro.remove()});
}
/* ---------- Prix, annonce et questions en direct ---------- */
/* Les pages sont fabriquées avec les réglages du moment. Pour qu'un changement fait dans l'espace admin
   se voie tout de suite, le site relit les réglages dans Supabase (lecture publique seulement) et
   remplace les prix, délais, le bandeau d'annonce et les questions fréquentes. Si Supabase ne répond
   pas, la page garde simplement ce qui est déjà écrit. */
var nb=function(n){return String(Math.round(+n||0)).replace(/\B(?=(\d{3})+(?!\d))/g," ")};
var valeurs=function(R){
  var V={},F=R.formules||{},O=R.options||{},k,J=[],P=[];
  var c=R.coordonnees||{},tel="+"+String(c.telephone||"").replace(/\D/g,""),ta=tel;
  var cc=tel.slice(1);if(cc.indexOf("223")===0&&cc.length===11)ta="+223 "+cc.slice(3).match(/../g).join(" ");
  V.email=c.email||"";V.site=String(c.adresse_site||"").replace(/\/*$/,"/");V.telephone=tel;V.telephone_affiche=ta;V.telephone_wa=cc;V.telephone_local=ta.replace("+223 ","");
  for(k in F){V["prix_"+k]=nb(F[k].prix);V["p_"+k]=String(Math.round(F[k].prix));V["acompte_"+k]=nb(Math.round(F[k].prix/2));V["jours_"+k]=String(Math.round(F[k].jours));J.push(+F[k].jours);P.push(+F[k].prix)}
  if(J.length){V.jours_min=String(Math.min.apply(0,J));V.jours_max=String(Math.max.apply(0,J));V.prix_min=nb(Math.min.apply(0,P));V.prix_max=nb(Math.max.apply(0,P))}
  for(k in O){V["prix_"+k]=nb(O[k]);V["p_"+k]=String(Math.round(O[k]))}
  if(F.business&&O.reservation)V.prix_rdv=nb(+F.business.prix+ +O.reservation); // site avec rendez-vous ou réservation
  return V;
};
var remplis=function(t,V){
  return String(t).replace(/\{\{([a-z_]+)\}\}/g,function(m,k){return k in V?V[k]:m})
    .replace(/\{\{whatsapp:\s*([\s\S]*?)\}\}/g,function(m,x){return "https://wa.me/"+V.telephone_wa+"?text="+encodeURIComponent(x)});
};
var applique=function(D){
  if(window.wcsPay&&D.reglages)window.wcsPay(D.reglages.paiement||{});
/* Avis clients (accueil) : la section reste cachée tant qu'aucun avis n'est publié dans l'admin. */
  var avisL=document.getElementById("avis-l");
  if(avisL&&Array.isArray(D.avis)){
    var es=function(x){return String(x==null?"":x).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
    var pub=D.avis.filter(function(x){return x&&x.publie&&String(x.texte||"").trim()&&String(x.nom||"").trim()});
    var ha=pub.map(function(x){
      var n=Math.max(0,Math.min(5,Math.round(+x.note||0)));
      return '<figure class="card av">'+(n?'<div class="etoiles" aria-label="'+n+' sur 5">'+"★★★★★".slice(0,n)+'<span>'+"★★★★★".slice(n)+'</span></div>':"")+
        '<blockquote>« '+es(x.texte)+' »</blockquote><figcaption><span class="ini">'+es(String(x.nom).trim().charAt(0).toUpperCase())+'</span><span><b>'+es(x.nom)+'</b>'+(x.commerce?'<small>'+es(x.commerce)+'</small>':"")+'</span></figcaption></figure>';
    }).join("");
    if(avisL.getAttribute("data-h")!==ha){avisL.innerHTML=ha;avisL.setAttribute("data-h",ha)}
    document.getElementById("avis").hidden=!pub.length;
  }
  var R=D.reglages;if(!R||!R.formules)return;
  var V=valeurs(R),change=false;
  document.querySelectorAll("[data-v]").forEach(function(el){var v=V[el.getAttribute("data-v")];if(v!=null&&el.textContent!==v){el.textContent=v;change=true}});
  document.querySelectorAll("[data-vp]").forEach(function(el){var v=V[el.getAttribute("data-vp")];if(v!=null&&el.getAttribute("data-p")!==v){el.setAttribute("data-p",v);change=true}});
  document.querySelectorAll("[data-vj]").forEach(function(el){var v=V[el.getAttribute("data-vj")];if(v!=null&&el.getAttribute("data-j")!==v){el.setAttribute("data-j",v);change=true}});
  document.querySelectorAll("[data-vl]").forEach(function(el){
    var L=el.getAttribute("data-vl").replace(/\[([a-z_]+)\]/g,function(m,k){return k in V?V[k]:m}).split("|");
    el.setAttribute("data-l",L.join("|"));el.querySelectorAll(".coin").forEach(function(c,i){if(L[i]!=null)c.textContent=L[i]});
  });
  if(change&&window.wcsSimCalc)window.wcsSimCalc();
  /* Bandeau d'annonce */
  var a=R.annonce||{},txt=String(a.texte||"").trim(),ban=document.querySelector(".annonce"),main=document.querySelector("main");
  if(a.active&&txt){
    if(!ban&&main){ban=document.createElement("div");ban.className="annonce";ban.setAttribute("role","note");main.parentNode.insertBefore(ban,main)}
    if(ban)ban.textContent=txt;
  }else if(ban)ban.remove();
  /* Questions fréquentes (accueil) */
  var fl=document.getElementById("faq-l");
  if(fl&&Array.isArray(D.faq)){
    var esc=function(x){return String(x).replace(/[&<>]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;"}[c]})};
    var h=D.faq.filter(function(x){return x&&x.question}).map(function(x){return "<details><summary>"+esc(remplis(x.question,V))+"</summary><p>"+esc(remplis(x.reponse||"",V))+"</p></details>"}).join("");
    if(fl.getAttribute("data-h")!==h){
      var ouvert=[].map.call(fl.querySelectorAll("details"),function(d){return d.open});
      if(fl.innerHTML.replace(/\s+</g,"<").trim()!==h)fl.innerHTML=h;
      fl.querySelectorAll("details").forEach(function(d,i){if(ouvert[i])d.open=true});
      fl.setAttribute("data-h",h);
    }
  }
};
var CACHE="wcs-reglages",RD=null;
try{RD=JSON.parse(sessionStorage.getItem(CACHE)||"null")}catch(x){}
var affiche=function(){page();if(RD)try{applique(RD)}catch(x){}defile()};
if(window.fetch&&document.querySelector("[data-v],[data-vp],#faq-l,main")){
  fetch(SB_URL+"/rest/v1/contenu?select=cle,valeur&cle=in.(reglages,faq,avis)",{headers:{apikey:SB_CLE,Authorization:"Bearer "+SB_CLE}})
    .then(function(r){if(!r.ok)throw r;return r.json()})
    .then(function(rows){
      var D={};rows.forEach(function(r){D[r.cle]=r.valeur});
      try{sessionStorage.setItem(CACHE,JSON.stringify(D))}catch(x){}
      RD=D;applique(D);
      setTimeout(function(){applique(D)},800); // après l'animation des prix qui comptent
    })
    .catch(function(){});
}

/* Page Démos : on passe d'une démo à l'autre en glissant, avec les flèches, les onglets ou le clavier.
   L'adresse garde la démo affichée (#demo-pharmacie), pour pouvoir envoyer le lien. */
var carrousel=function(){
  var c=document.querySelector("[data-carou]");if(!c)return;
  var tr=c.querySelector(".c-track"),S=[].slice.call(tr.children),T=[].slice.call(c.querySelectorAll(".c-tabs button")),D=[].slice.call(c.querySelectorAll(".c-dots i")),
      pv=c.querySelector(".c-prev"),nx=c.querySelector(".c-next"),cur=-1;
  var bloque=0,va=function(i,doux){i=Math.max(0,Math.min(S.length-1,i));
    /* Démo voisine : glissement doux. Démo éloignée (onglet) : on y va directement, sans faire défiler toutes celles du milieu. */
    var loin=doux===false||Math.abs(i-cur)>1;maj(i);bloque=Date.now()+(loin?150:600);
    tr.style.scrollBehavior=loin?"auto":"";tr.scrollTo({left:S[i].offsetLeft-tr.offsetLeft,behavior:loin?"auto":"smooth"});if(loin)requestAnimationFrame(function(){tr.style.scrollBehavior=""})};
  /* Les aperçus des autres démos se chargent dès que la page est prête : ils sont déjà là quand on change d'onglet. */
  var tout=function(){tr.querySelectorAll("img[loading=lazy]").forEach(function(im){im.loading="eager"})};
  if(document.readyState==="complete")setTimeout(tout,300);else addEventListener("load",function(){setTimeout(tout,300)});
  var maj=function(i){if(i===cur)return;cur=i;
    T.forEach(function(b,k){b.setAttribute("aria-selected",k===i?"true":"false")});D.forEach(function(d,k){d.classList.toggle("on",k===i)});
    pv.disabled=i===0;nx.disabled=i===S.length-1;
    var t=T[i];if(t&&t.scrollIntoView&&c.getBoundingClientRect().top<innerHeight)t.parentNode.scrollTo({left:t.offsetLeft-t.parentNode.offsetWidth/2+t.offsetWidth/2,behavior:"smooth"});
    try{history.replaceState(history.state,"","#"+S[i].id)}catch(x){}};
  var ici=function(){var x=tr.scrollLeft,w=tr.clientWidth;return Math.round(x/(w+parseFloat(getComputedStyle(tr).columnGap||18)))};
  var att;tr.addEventListener("scroll",function(){clearTimeout(att);att=setTimeout(function(){if(Date.now()<bloque)return;maj(Math.max(0,Math.min(S.length-1,ici())))},60)},{passive:true});
  pv.addEventListener("click",function(){va(cur-1)});nx.addEventListener("click",function(){va(cur+1)});
  T.forEach(function(b,k){b.addEventListener("click",function(){va(k)})});
  tr.addEventListener("keydown",function(e){if(e.key==="ArrowRight"){e.preventDefault();va(cur+1)}if(e.key==="ArrowLeft"){e.preventDefault();va(cur-1)}});
  var h=location.hash.slice(1),d=S.map(function(s){return s.id}).indexOf(h);
  maj(0);if(d>0){cur=-1;requestAnimationFrame(function(){va(d,false);maj(d)})}
  var rz=function(){if(!c.isConnected)return removeEventListener("resize",rz);va(cur,false)};addEventListener("resize",rz);
};

affiche();

/* ---------- Passage d'un onglet à l'autre ---------- */
/* L'en-tête et le menu restent en place : seul le contenu change, sans recharger la page.
   Les pages du menu sont téléchargées à l'avance, donc l'onglet s'ouvre tout de suite.
   Si quelque chose manque (vieux navigateur, coupure de réseau), le lien marche normalement. */
if(top_&&window.fetch&&window.DOMParser&&history.pushState){(function(){
  var racine=document.querySelector(".top .logo").href,PG={},IM={},ici=location.pathname,tour=0,cle=String(Date.now()),pos={};
  var LIENS="a:not(.logo)";
  var version=function(d){var x=d.querySelector('script[src*="js/site.js"]');return x?x.getAttribute("src").split("?")[1]:""},V0=version(document);
  /* Adresses fixes pour ce qui reste en place (le blog est dans un sous-dossier). */
  if(window.WCS_THF)window.WCS_THF=new URL(WCS_THF,location.href).href;
  var lg=top_.querySelector(".logo img");if(lg)lg.src=lg.src;
  var interne=function(a){
    if(!a||a.target==="_blank"||a.hasAttribute("download"))return null;
    var u;try{u=new URL(a.href,location.href)}catch(x){return null}
    if(u.href.indexOf(racine)!==0)return null;
    return /^(blog\/)?([a-z0-9-]+\.html)?$/.test(u.pathname.slice(new URL(racine).pathname.length))?u:null;
  };
  var cherche=function(u){
    var k=u.pathname;
    if(!PG[k])PG[k]=fetch(u.origin+k).then(function(r){if(!r.ok)throw r;return r.text()}).catch(function(x){delete PG[k];throw x});
    return PG[k];
  };
  var note=function(){pos[cle]=window.scrollY;try{sessionStorage.setItem("wcs-pos",JSON.stringify(pos))}catch(x){}};
  try{pos=JSON.parse(sessionStorage.getItem("wcs-pos")||"{}")}catch(x){}
  var saute=function(y){window.scrollTo({top:y,left:0,behavior:"instant"})};
  var actif=function(u){ // l'onglet touché s'allume tout de suite
    top_.querySelectorAll(LIENS).forEach(function(a){var o=new URL(a.href,location.href).pathname===u.pathname;a.classList.toggle("on",o);if(o)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
  };
  var pose=function(d,u,retour){
    var neuf=d.querySelector("main"),vieux=document.querySelector("main");
    OBS.forEach(function(o){o.disconnect()});OBS=[];if(barre){barre.remove();barre=null}
    var it=document.getElementById("intro");if(it)it.remove();
    document.documentElement.classList.add("deja");
    document.title=d.title;
    ['meta[name="description"]','link[rel="canonical"]'].forEach(function(q){var a=document.querySelector(q),b=d.querySelector(q);if(a&&b){var t=a.tagName==="META"?"content":"href";a.setAttribute(t,b.getAttribute(t))}});
    document.body.className=d.body.className;document.body.setAttribute("data-page",d.body.getAttribute("data-page")||"");
    var A=top_.querySelectorAll(LIENS),B=d.querySelectorAll(".top "+LIENS);
    B.forEach(function(b,i){var a=A[i];if(!a)return;a.setAttribute("href",b.getAttribute("href"));a.className=b.className;if(b.hasAttribute("aria-current"))a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
    top_.querySelector(".logo").setAttribute("href",d.querySelector(".top .logo").getAttribute("href"));
    if(waBtn)waBtn.href=d.querySelector("a.wa").href;
    neuf=document.importNode(neuf,true);if(!calme&&!retour)neuf.classList.add("arrive");
    neuf.tabIndex=-1;vieux.replaceWith(neuf);
    document.querySelector(".ft").replaceWith(document.importNode(d.querySelector(".ft"),true));
    /* La position d'abord : les animations au défilement regardent ce qui est visible. */
    var cible=!retour&&u.hash.length>1&&document.getElementById(decodeURIComponent(u.hash.slice(1)));
    if(!cible)saute(retour?pos[cle]||0:0);
    neuf.focus({preventScroll:true});
    var y=window.scrollY;affiche();if(!cible)saute(retour?pos[cle]||0:y); // les vignettes ont pu décaler la page
    if(cible)cible.scrollIntoView({behavior:"instant",block:"start"});
  };
  var va=function(u,retour){
    var n=++tour,lent=setTimeout(function(){document.documentElement.classList.add("charge")},150);
    var fin=function(){clearTimeout(lent);if(n===tour)document.documentElement.classList.remove("charge")};
    if(!retour)actif(u);
    cherche(u).then(function(h){
      fin();if(n!==tour)return;
      var d=new DOMParser().parseFromString(h,"text/html");
      if(!d.querySelector("main")||version(d)!==V0)throw 0; // le site a été mis à jour : vrai chargement
      /* Images pas encore chargées de la page qu'on quitte : l'adresse va changer, elles ne doivent plus partir. */
      document.querySelectorAll("main img,.ft img").forEach(function(i){if(!i.complete)i.removeAttribute("src")});
      if(!retour){note();cle=String(Date.now());history.pushState({k:cle},"",u.href)}
      ici=u.pathname;pose(d,u,retour);compter("vue");
    }).catch(function(){fin();if(n===tour){if(retour)location.reload();else location.href=u.href}});
  };
  document.addEventListener("click",function(e){
    if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var a=e.target.closest&&e.target.closest("a[href]"),u=interne(a);if(!u)return;
    if(u.pathname===location.pathname){
      if(u.hash||u.search!==location.search)return;
      e.preventDefault();tour++;document.documentElement.classList.remove("charge");actif(u);window.scrollTo({top:0,behavior:calme?"auto":"smooth"});return; // onglet déjà ouvert : on remonte
    }
    e.preventDefault();va(u,false);
  });
  /* Retour et avance du navigateur : on retrouve la page là où on l'avait laissée. */
  if("scrollRestoration" in history)history.scrollRestoration="manual";
  addEventListener("popstate",function(){
    var k=history.state&&history.state.k;
    if(location.pathname===ici){if(k){tour++;cle=k;saute(pos[k]||0)}return}
    cle=k||cle;va(new URL(location.href),true);
  });
  var att;addEventListener("scroll",function(){clearTimeout(att);var k=cle;att=setTimeout(function(){if(k===cle)note()},120)},{passive:true});
  addEventListener("pagehide",note);
  if(history.state&&history.state.k){cle=history.state.k;var y0=pos[cle];if(y0){saute(y0);addEventListener("load",function(){if(Math.abs(window.scrollY-y0)>4&&window.scrollY<4)saute(y0)})}}
  else history.replaceState({k:cle},"");
  /* À l'avance : dès qu'on touche un lien, et toutes les pages du menu une fois la page prête. */
  ["touchstart","pointerdown","mouseover"].forEach(function(t){document.addEventListener(t,function(e){
    var u=interne(e.target.closest&&e.target.closest("a[href]"));if(u&&u.pathname!==location.pathname)cherche(u).catch(function(){})},{passive:true})});
  var co=navigator.connection||{};
  if(!co.saveData&&!/2g/.test(co.effectiveType||"")){
    var avance=function(){
      var L=[].map.call(top_.querySelectorAll(LIENS),function(a){return new URL(a.href)}).filter(function(u){return u.pathname!==location.pathname});
      var suite=function(){var u=L.shift();if(!u)return;
        cherche(u).then(function(h){ // les premières images aussi, pour qu'elles n'apparaissent pas en retard
          var d=new DOMParser().parseFromString(h,"text/html");
          [].slice.call(d.querySelectorAll("main img"),0,2).forEach(function(i){var q=i.parentNode.querySelector("source[media]"),s=new URL(q&&matchMedia(q.media).matches?q.getAttribute("srcset"):i.getAttribute("src"),u.href).href;if(!IM[s]){IM[s]=new Image();IM[s].src=s}});
        }).catch(function(){}).then(suite)};
      suite();
    };
    if(document.readyState==="complete")setTimeout(avance,400);else addEventListener("load",function(){setTimeout(avance,400)});
  }
})()}
})();

/* ---------- Deux thèmes : Terre cuite (par défaut) ou Fleuve, au choix du visiteur ---------- */
document.querySelectorAll(".thsw").forEach(function(b){b.addEventListener("click",function(){
  var l=document.getElementById("thf"),m=document.querySelector('meta[name="theme-color"]');
  if(l){l.remove();try{localStorage.removeItem("wcs-theme")}catch(e){}if(m)m.content="#a6431f"}
  else{l=document.createElement("link");l.id="thf";l.rel="stylesheet";l.href=window.WCS_THF;document.head.appendChild(l);
    try{localStorage.setItem("wcs-theme","fleuve")}catch(e){}if(m)m.content="#1b4f8a"}
})});
if(document.getElementById("thf")){var tm=document.querySelector('meta[name="theme-color"]');if(tm)tm.content="#1b4f8a"}
