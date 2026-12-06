/* WebCraftStudio – script commun à toutes les pages. Chaque partie ne s'active que si la page contient l'élément concerné. */
(function(){
var WA="https://wa.me/22379303841?text=";

function openWA(u){
  var a=document.createElement("a");
  a.href=u;a.target="_blank";a.rel="noopener";a.style.display="none";
  document.body.appendChild(a);a.click();a.remove();
}

/* ---------- Statistiques : page vue ---------- */
window.wcsWhere=document.body.getAttribute("data-page")||"site";
if(window.wcsPage)wcsPage(location.pathname);

/* ---------- Simulateur de prix (tarifs) ---------- */
var sim=document.getElementById("sim");
if(sim){
  var f=function(n){return n.toLocaleString("fr-FR")};
  var calc=function(){
    var p=sim.querySelector('input[name="pk"]:checked');
    var t=+p.dataset.p,L=[p.dataset.n+" ("+f(+p.dataset.p)+" FCFA)"];
    sim.querySelectorAll(".ex:checked").forEach(function(c){t+=+c.dataset.p;L.push(c.dataset.n+" (+"+f(+c.dataset.p)+" FCFA)")});
    var pg=Math.max(0,parseInt(document.getElementById("s-pg").value)||0);
    if(pg){t+=pg*10000;L.push(pg+" page(s) supplémentaire(s) (+"+f(pg*10000)+" FCFA)")}
    var m=document.getElementById("s-mt").checked;
    document.getElementById("s-tot").textContent=f(t)+" FCFA";
    document.getElementById("s-mo").textContent=m?"+ 15 000 FCFA par mois (maintenance)":"";
    return {t:t,L:L,m:m};
  };
  sim.addEventListener("input",calc);
  document.getElementById("s-go").addEventListener("click",function(){
    var r=calc();
    var msg="Bonjour WebCraftStudio,\n\nJ’ai utilisé le simulateur de prix :\n• "+r.L.join("\n• ")+(r.m?"\n• Maintenance mensuelle (15 000 FCFA/mois)":"")+"\n\nTotal estimé : "+f(r.t)+" FCFA\n\nPouvez-vous me confirmer le devis ?";
    openWA(WA+encodeURIComponent(msg));
  });
  calc();
}

/* ---------- Copier le numéro (contact) ---------- */
var cp=document.getElementById("cp");
if(cp)cp.addEventListener("click",function(){
  var n="+22379303841",b=this;
  try{navigator.clipboard.writeText(n).then(function(){b.textContent="Copié ✓"},function(){window.prompt("Copiez ce numéro :",n)})}catch(x){window.prompt("Copiez ce numéro :",n)}
});

/* ---------- Formulaire de demande (contact) ---------- */
var rq=document.getElementById("rq");
if(rq)rq.addEventListener("submit",function(e){
  e.preventDefault();
  var v=function(i){return document.getElementById(i).value.trim()||"-"};
  var t="Bonjour WebCraftStudio,\n\nVoici ma demande de site web :\n"+
   "• Nom : "+v("f-nom")+"\n• Offre : "+v("f-offre")+"\n• Activité : "+v("f-act")+
   "\n• Nom de domaine : "+v("f-dom")+"\n• Délai : "+v("f-del")+"\n• Fonctionnalités : "+v("f-fon")+
   "\n\nDescription du projet :\n"+v("f-msg");
  var p=document.getElementById("rs");
  if(!p){p=document.createElement("div");p.id="rs";p.className="rs";rq.appendChild(p)}
  p.innerHTML='<b>Votre message est prêt ✓</b><textarea readonly rows="8"></textarea><div class="row"><a class="btn" id="rs-a" target="_blank" rel="noopener">Ouvrir WhatsApp</a><button type="button" class="btn ghost" id="rs-c">Copier le message</button></div><small>Si WhatsApp ne s’ouvre pas, copiez le message et envoyez-le au +223 79 30 38 41.</small>';
  var ta=p.querySelector("textarea");ta.value=t;
  var a=p.querySelector("#rs-a");a.href=WA+encodeURIComponent(t);
  p.querySelector("#rs-c").onclick=function(){
    var b=this;
    try{navigator.clipboard.writeText(t).then(function(){b.textContent="Copié ✓"},function(){ta.select()})}catch(x){ta.select()}
  };
  try{p.scrollIntoView({behavior:"smooth",block:"center"})}catch(x){}
  try{a.click()}catch(x){}
});

/* ---------- Scène 3D de l'accueil : particules et inclinaison à la souris ---------- */
var sc=document.getElementById("sc");
if(sc){
  var tl=sc.querySelector(".tilt");
  for(var i=0;i<26;i++){
    var pt=document.createElement("i");pt.className="pt";
    pt.style.left=(Math.random()*100)+"%";pt.style.top=(Math.random()*85)+"%";
    pt.style.animationDelay=(Math.random()*4)+"s";pt.style.setProperty("--s",(2+Math.random()*3)+"px");
    sc.appendChild(pt);
  }
  if(window.matchMedia("(hover:hover)").matches){
    sc.addEventListener("pointermove",function(e){var r=sc.getBoundingClientRect();var x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;tl.style.transform="rotateX("+(-y*14)+"deg) rotateY("+(x*18)+"deg)"});
    sc.addEventListener("pointerleave",function(){tl.style.transform=""});
  }
}

/* ---------- Objets animés des en-têtes de page ---------- */
var sp=function(){var s="";for(var i=0;i<7;i++)s+='<span class="sp" style="left:'+Math.round(Math.random()*90+5)+'%;top:'+Math.round(Math.random()*85+5)+'%;animation-delay:'+(Math.random()*3).toFixed(1)+'s"></span>';return s};
document.querySelectorAll(".obj").forEach(function(o){
  var t=o.dataset.t,L=o.dataset.l.split("|"),h="",i;
  if(t==="build"){
    var P=[[0,26,"-110px","-40px","-14deg"],[34,66,"120px","-20px","10deg"],[108,36,"-120px","30px","12deg"],[152,18,"110px","50px","-10deg"]];
    h='<div class="shadow"></div><div class="bld">';
    P.forEach(function(p,k){h+='<div class="bk" style="top:'+p[0]+'px;height:'+p[1]+'px;--fx:'+p[2]+';--fy:'+p[3]+';--r:'+p[4]+';--n:'+k+'">'+L[k]+'</div>'});
    h+='</div>';
  }else if(t==="phone"){
    var it="";for(i=0;i<8;i++)it+='<div class="it"></div>';
    h='<div class="shadow"></div><div class="ph"><div class="scr"><div class="hd">'+L[0]+'</div><div class="lst">'+it+'</div></div></div><div class="fb o">Orange Money ✓</div><div class="fb g">WhatsApp ✓</div>';
  }else if(t==="coins"){
    h='<div class="shadow"></div>';
    var X=[-100,0,100],Y=[130,85,30];
    for(i=0;i<3;i++)h+='<div class="coin" style="--x:'+X[i]+'px;--y:'+Y[i]+'px">'+L[i]+'</div>';
  }else if(t==="book"){
    h='<div class="shadow"></div><div class="book">';
    var A=[-165,-140,-115,-90];
    for(i=0;i<4;i++)h+='<div class="pg" style="--i:'+i+';--a:'+A[i]+'deg"></div>';
    h+='<div class="pg cv" style="--i:5;--a:-150deg">'+L[0]+'</div></div>';
  }else if(t==="orbit"){
    h='<div class="rg" style="--d:170px"></div><div class="rg" style="--d:110px"></div><div class="sun">W</div>';
    for(i=0;i<4;i++)h+='<div class="oc" style="--d:'+i+'"><span>'+L[i]+'</span></div>';
  }else if(t==="docs"){
    h='<div class="shadow"></div>';
    var DX=[-44,0,44],DY=[18,0,-18],DZ=[0,40,80];
    for(i=0;i<3;i++)h+='<div class="doc" style="--x:'+DX[i]+'px;--y:'+DY[i]+'px;--z:'+DZ[i]+'px">'+L[i]+'<u style="--dl:'+(i*.8)+'s">✓</u></div>';
  }else if(t==="chat"){
    h='<div class="shadow"></div><div class="bub l" style="top:12%;left:4%">Bonjour, je veux un site</div><div class="bub r" style="top:38%;right:2%;animation-delay:1.4s">Devis gratuit ✓</div><div class="bub l" style="top:62%;left:10%;animation-delay:2.8s">Paiement Orange Money ✓</div><div class="bub t" style="top:84%;right:12%;animation-delay:4.2s"><b></b><b></b><b></b></div>';
  }
  o.innerHTML='<div class="w3">'+h+sp()+'</div>';
});

/* ---------- Économie de batterie ---------- */
/* Les animations hors de l'écran sont mises en pause. */
if("IntersectionObserver" in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle("paused",!e.isIntersecting)})},{rootMargin:"80px"});
  document.querySelectorAll(".scene,.stage2,.obj,.marquee").forEach(function(el){io.observe(el)});
}
/* L'intro (accueil, première visite) est retirée de la page une fois terminée. */
var intro=document.getElementById("intro");
if(intro){
  if(document.documentElement.classList.contains("no-intro"))intro.remove();
  else intro.addEventListener("animationend",function(e){if(e.animationName==="gone")intro.remove()});
}
})();
