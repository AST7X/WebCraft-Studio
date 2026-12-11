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

/* ---------- Statistiques : page vue ---------- */
window.wcsWhere=document.body.getAttribute("data-page")||"site";
if(window.wcsPage)wcsPage(location.pathname);

/* ---------- Simulateur de prix (tarifs) ---------- */
var sim=document.getElementById("sim");
if(sim){
  var f=function(n){return n.toLocaleString("fr-FR").replace(/ | /g," ")},$s=function(q){return sim.querySelector(q)};
  var auto=false;
  var calc=function(){
    var cmd=$s('.ex[value="cmd"]');
    var p=$s('input[name="pk"]:checked'),act=$s('input[name="act"]:checked');
    var t=+p.dataset.p,L=[[ "Formule "+p.dataset.n,+p.dataset.p]],j=+p.dataset.j;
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
    var note=document.getElementById("s-note");note.hidden=!(cmd.checked&&auto);note.textContent="La commande en ligne demande la formule Boutique : nous l’avons choisie pour vous.";
    var d=document.getElementById("s-demo");d.hidden=!(act&&act.dataset.demo);if(act&&act.dataset.demo)d.href=act.dataset.demo;
    sim.querySelectorAll(".ft").forEach(function(l){l.classList.toggle("is-rec",!!act&&act.dataset.rec.split(",").indexOf(l.querySelector("input").value)>-1)});
    return {t:t,L:L,m:m,j:j,act:act,p:p};
  };
  sim.addEventListener("change",function(e){
    var x=e.target;
    if(x.name==="act"){var rec=x.dataset.rec.split(",");sim.querySelectorAll(".ex").forEach(function(c){c.checked=rec.indexOf(c.value)>-1});$s('input[name="pk"][data-k="'+x.dataset.base+'"]').checked=true;auto=false}
    if(x.name==="pk"){auto=false;if(x.dataset.n!=="Boutique")$s('.ex[value="cmd"]').checked=false}
    if(x.value==="cmd"&&x.checked&&!$s('input[name="pk"][data-n="Boutique"]').checked){$s('input[name="pk"][data-n="Boutique"]').checked=true;auto=true}
    calc();
  });
  document.getElementById("s-pg").addEventListener("input",calc);
  document.getElementById("s-go").addEventListener("click",function(){
    var r=calc();
    var msg="Bonjour WebCraftStudio,\n\nJ’ai utilisé le simulateur de prix"+(r.act?" pour mon activité : "+r.act.dataset.n:"")+".\n\n"+r.L.map(function(x){return "• "+x[0]+(x[1]?" : "+f(x[1])+" FCFA":" (incluse)")}).join("\n")+(r.m?"\n• Maintenance : "+f(+document.getElementById("s-mt").dataset.p)+" FCFA par mois":"")+"\n\nTotal estimé : "+f(r.t)+" FCFA\nAcompte (50 %) : "+f(Math.round(r.t/2))+" FCFA\nDélai estimé : environ "+r.j+" jours\n\nPouvez-vous me confirmer le devis ?";
    if(window.wcsEvent)wcsEvent("simulateur-envoi");
    openWA(WA+encodeURIComponent(msg));
  });
  /* Téléphone : petit total qui suit pendant qu'on coche */
  var mini=document.getElementById("s-mini"),vis={main:false,sum:false};
  if("IntersectionObserver" in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){vis[e.target===sim.querySelector(".sim-sum")?"sum":"main"]=e.isIntersecting});mini.classList.toggle("on",vis.main&&!vis.sum)});
    io.observe(sim.querySelector(".sim-main"));io.observe(sim.querySelector(".sim-sum"));
  }
  mini.addEventListener("click",function(){sim.querySelector(".sim-sum").scrollIntoView({behavior:"smooth",block:"start"})});
  calc();
}

/* ---------- Copier le numéro (contact) ---------- */
var cp=document.getElementById("cp");
if(cp)cp.addEventListener("click",function(){
  var n=TEL,b=this;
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
  p.innerHTML='<b>Votre message est prêt ✓</b><textarea readonly rows="8"></textarea><div class="row"><a class="btn" id="rs-a" target="_blank" rel="noopener">Ouvrir WhatsApp</a><button type="button" class="btn ghost" id="rs-c">Copier le message</button></div><small>Si WhatsApp ne s’ouvre pas, copiez le message et envoyez-le au '+TEL+'.</small>';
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

/* ---------- Animations au défilement ---------- */
/* Les blocs encore sous l'écran apparaissent en glissant quand on arrive dessus, les uns après les autres.
   Rien ne bouge si la personne a demandé « moins d'animations » sur son appareil. */
var calme=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
if(!calme&&"IntersectionObserver" in window){
  var compte=function(el){ // les prix comptent jusqu'à leur valeur
    var t=el.firstChild;if(!t||t.nodeType!==3)return;
    var fin=parseInt(t.nodeValue.replace(/\D/g,""),10);if(!fin)return;
    var reste=t.nodeValue.replace(/[\d\s  ]+/,""),d=900,t0=null;
    var pas=function(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/d),v=Math.round(fin*(1-Math.pow(1-k,3)));
      t.nodeValue=v.toLocaleString("fr-FR").replace(/\s/g," ")+" "+reste.trim()+(reste.trim()?" ":"");if(k<1)requestAnimationFrame(pas);else t.nodeValue=fin.toLocaleString("fr-FR").replace(/\s/g," ")+" "};
    requestAnimationFrame(pas);
  };
  var obs=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting)return;var el=e.target;obs.unobserve(el);el.classList.add("in");
    el.querySelectorAll(".price").forEach(compte);
    setTimeout(function(){el.classList.remove("rv","in","zoom","left");el.style.removeProperty("--i")},1400+(+el.style.getPropertyValue("--i")||0)*90);
  })},{rootMargin:"0px 0px -8% 0px",threshold:.08});
  var bas=window.innerHeight;
  [["main section.s h2,.faq>h2,.more-posts h2",""],
   [".grid>*,.steps li,.flow li,.faq details,.opts>label,.acts>label,.post,.case,.more-posts a,.pay2>*,.duo>*",""],
   [".cta","zoom"],[".page-h .obj","zoom"]].forEach(function(g){
    document.querySelectorAll(g[0]).forEach(function(el){
      if(el.closest(".rv")||el.getBoundingClientRect().top<bas)return; // déjà visible au chargement : on n'y touche pas
      var freres=Array.prototype.filter.call(el.parentNode.children,function(x){return x.matches(g[0])});
      el.style.setProperty("--i",Math.min(freres.indexOf(el),5));
      el.classList.add("rv");if(g[1])el.classList.add(g[1]);obs.observe(el);
    });
  });
}

/* ---------- En-tête : ombre quand on descend ; articles : barre de lecture ---------- */
var top_=document.querySelector(".top"),art=document.querySelector(".p-article .art"),barre=null,prevu=false;
if(art&&!calme){barre=document.createElement("div");barre.className="lecture";barre.setAttribute("aria-hidden","true");document.body.appendChild(barre)}
var defile=function(){
  prevu=false;
  if(top_)top_.classList.toggle("scrolled",window.scrollY>8);
  if(barre){var r=art.getBoundingClientRect(),h=r.height-window.innerHeight;barre.style.transform="scaleX("+Math.max(0,Math.min(1,h>0?-r.top/h:1))+")"}
};
window.addEventListener("scroll",function(){if(!prevu){prevu=true;requestAnimationFrame(defile)}},{passive:true});
defile();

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
