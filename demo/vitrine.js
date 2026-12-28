/* Vitrine WebCraftStudio : grande image d'ambiance en haut des démos, dessinée en code.
   Une scène par démo, qui change avec le style choisi (data-style sur <html>). */
(function(){
"use strict";
var D=(location.pathname.match(/demo\/([a-z]+)\//)||[])[1];
var SC={};
var OVER={restaurant:1,hotel:1,immobilier:1};
document.documentElement.classList.add("vit","vit-haut","vit-"+D,OVER[D]?"vit-over":"vit-split");

/* Petits outils */
function rnd(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function lin(id,st,x2,y2){return '<linearGradient id="'+id+'" x1="0" y1="0" x2="'+(x2==null?0:x2)+'" y2="'+(y2==null?1:y2)+'">'+st.map(function(s){return '<stop offset="'+s[0]+'" stop-color="'+s[1]+'"'+(s[2]!=null?' stop-opacity="'+s[2]+'"':'')+'/>'}).join("")+'</linearGradient>'}
function rad(id,st){return '<radialGradient id="'+id+'">'+st.map(function(s){return '<stop offset="'+s[0]+'" stop-color="'+s[1]+'"'+(s[2]!=null?' stop-opacity="'+s[2]+'"':'')+'/>'}).join("")+'</radialGradient>'}
function glow(x,y,r,c,o,cls,d){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#'+c+')"'+(o!=null?' opacity="'+o+'"':'')+(cls?' class="'+cls+'" style="--d:'+(d||0)+'s"':'')+'/>'}
function bokeh(R,n,cols,y0,y1){var g='<g filter="url(#bl)">';for(var i=0;i<n;i++){var r=10+R()*34;g+='<circle class="tw" style="--d:'+(R()*3).toFixed(2)+'s" cx="'+(R()*1600).toFixed(0)+'" cy="'+(y0+R()*(y1-y0)).toFixed(0)+'" r="'+r.toFixed(0)+'" fill="'+cols[i%cols.length]+'" opacity="'+(.18+R()*.3).toFixed(2)+'"/>'}return g+'</g>'}
function stars(R,n,h){var g="";for(var i=0;i<n;i++)g+='<circle class="tw" style="--d:'+(R()*3).toFixed(2)+'s" cx="'+(R()*1600).toFixed(0)+'" cy="'+(R()*h).toFixed(0)+'" r="'+(R()*1.6+.4).toFixed(1)+'" fill="#fff"/>';return g}
function q(a,b,c,t){var u=1-t;return u*u*a+2*u*t*b+t*t*c}
function guirlande(R,x0,y0,cx,cy,x1,y1,n,col){var g='<path d="M'+x0+' '+y0+'Q'+cx+' '+cy+' '+x1+' '+y1+'" stroke="#1a1210" stroke-width="2.5" fill="none"/>';
  for(var i=1;i<n;i++){var t=i/n,x=q(x0,cx,x1,t),y=q(y0,cy,y1,t)+6;g+=glow(x.toFixed(0),y.toFixed(0),26,"gl",.55,"tw",(R()*3).toFixed(2))+'<circle cx="'+x.toFixed(0)+'" cy="'+y.toFixed(0)+'" r="5" fill="'+col+'"/>'}return g}
function arbre(x,y,s,c){/* arbre touffu (manguier, karité) */
  var g='<g fill="'+c+'"><path d="M'+(x-10*s)+' '+y+'L'+(x-6*s)+' '+(y-150*s)+'L'+(x+6*s)+' '+(y-150*s)+'L'+(x+12*s)+' '+y+'Z"/>';
  [[0,-210,120],[-95,-170,90],[95,-175,95],[-50,-270,85],[60,-265,90],[-140,-115,60],[150,-120,62],[0,-150,80]].forEach(function(c2){g+='<circle cx="'+(x+c2[0]*s)+'" cy="'+(y+c2[1]*s)+'" r="'+c2[2]*s+'"/>'});return g+'</g>'}
function palmier(x,y,s,c,lean){lean=lean||0;var tx=x+lean*s,ty=y-300*s,g='<g fill="none" stroke="'+c+'" stroke-linecap="round"><path d="M'+x+' '+y+'Q'+(x+lean*.2*s)+' '+(y-150*s)+' '+tx+' '+ty+'" stroke-width="'+(14*s)+'"/></g><g fill="'+c+'">';
  for(var i=0;i<9;i++){var a=-Math.PI+i*(Math.PI/8)+(i%2?.08:-.05),L=(150+(i%3)*25)*s,ex=tx+Math.cos(a)*L,ey=ty+Math.sin(a)*L*.55+L*.35,mx=tx+Math.cos(a)*L*.5,my=ty+Math.sin(a)*L*.5-20*s;
    g+='<path d="M'+tx+' '+ty+'Q'+mx+' '+(my-14*s)+' '+ex+' '+ey+'Q'+mx+' '+(my+12*s)+' '+tx+' '+(ty+8*s)+'Z"/>'}return g+'<circle cx="'+tx+'" cy="'+(ty+6*s)+'" r="'+(12*s)+'"/></g>'}
function fenetres(R,x,y,w,h,cols,rows,lit,c1,c2){var g="",cw=w/cols,rh=h/rows;for(var i=0;i<cols;i++)for(var j=0;j<rows;j++){var on=R()<lit;g+='<rect x="'+(x+i*cw+cw*.18).toFixed(0)+'" y="'+(y+j*rh+rh*.2).toFixed(0)+'" width="'+(cw*.64).toFixed(0)+'" height="'+(rh*.6).toFixed(0)+'" rx="2" fill="'+(on?c1:c2)+'"'+(on&&R()<.25?' class="tw" style="--d:'+(R()*3).toFixed(1)+'s"':'')+'/>'}return g}
var DEFS='<filter id="bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter><filter id="bl2"><feGaussianBlur stdDeviation="3"/></filter>'+
  rad("gl",[[0,"#ffd98a",.9],[1,"#ffb347",0]])+rad("glw",[[0,"#fff6dc",.9],[1,"#fff1c4",0]])+rad("gla",[[0,"var(--vh)",.85],[1,"var(--vh)",0]]);
function ciel(top,mid,bot,h){return lin("sk",[[0,top],[.55,mid],[1,bot]])}
function svg(defs,body){return '<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>'+DEFS+defs+'</defs>'+body+'</svg>'}

/* Restaurant : terrasse sous les manguiers, au crépuscule, guirlandes allumées */
SC.restaurant=function(k){var R=rnd(7),nuit=k==="prestige"||k==="fleuve";
  var b='<rect width="1600" height="1000" fill="url(#sk)"/>'+(nuit?stars(R,90,420):"")+glow(1050,640,420,"gl",nuit?.25:.55)+
  '<path d="M0 640L120 610 240 625 380 600 520 615 700 590 860 612 1040 595 1200 610 1380 592 1600 615V700H0Z" fill="#2a1a22" opacity=".8"/>'+
  '<rect x="430" y="560" width="300" height="140" fill="#24161a"/><rect x="980" y="545" width="260" height="155" fill="#24161a"/>'+fenetres(R,440,575,280,110,6,2,.7,"#ffc66e","#1a1013")+fenetres(R,990,560,240,125,5,3,.6,"#ffc66e","#1a1013")+
  '<rect y="700" width="1600" height="300" fill="url(#sol)"/>';
  for(var i=0;i<9;i++)b+='<path d="M800 700L'+(-600+i*350)+' 1000" stroke="#000" stroke-opacity=".18"/>';
  b+=arbre(110,760,1.25,"#0e0a0b")+arbre(1500,770,1.3,"#0e0a0b")+
  guirlande(R,0,250,800,470,1600,230,22,"#ffe2a0")+guirlande(R,0,120,760,330,1600,110,24,"#ffe2a0");
  [[300,860,1.3],[1300,870,1.35],[620,770,.75],[985,775,.75]].forEach(function(t){var x=t[0],y=t[1],s=t[2];
    b+='<g><ellipse cx="'+x+'" cy="'+(y+48*s)+'" rx="'+(150*s)+'" ry="'+(18*s)+'" fill="#000" opacity=".35"/>'+
    '<path d="M'+(x-120*s)+' '+y+'h'+(240*s)+'l'+(14*s)+' '+(60*s)+'h-'+(268*s)+'Z" fill="var(--vh)"/><ellipse cx="'+x+'" cy="'+y+'" rx="'+(120*s)+'" ry="'+(20*s)+'" fill="var(--vh)"/><ellipse cx="'+x+'" cy="'+y+'" rx="'+(120*s)+'" ry="'+(20*s)+'" fill="#fff" opacity=".18"/>'+
    '<rect x="'+(x-170*s)+'" y="'+(y-40*s)+'" width="'+(34*s)+'" height="'+(110*s)+'" rx="'+(6*s)+'" fill="#120b0a"/><rect x="'+(x+136*s)+'" y="'+(y-40*s)+'" width="'+(34*s)+'" height="'+(110*s)+'" rx="'+(6*s)+'" fill="#120b0a"/>'+
    glow(x,y-14*s,50*s,"gl",.9,"tw",R()*2)+'<rect x="'+(x-4*s)+'" y="'+(y-22*s)+'" width="'+(8*s)+'" height="'+(16*s)+'" fill="#fff3d6"/>'+
    '<ellipse cx="'+(x-55*s)+'" cy="'+(y-4*s)+'" rx="'+(30*s)+'" ry="'+(8*s)+'" fill="#f4ead8"/><ellipse cx="'+(x+55*s)+'" cy="'+(y-4*s)+'" rx="'+(30*s)+'" ry="'+(8*s)+'" fill="#f4ead8"/></g>'});
  b+='<path class="fum" d="M1180 700c-20-40 30-60 0-110" stroke="#fff" stroke-opacity=".35" stroke-width="16" fill="none" stroke-linecap="round" filter="url(#bl2)"/>'+bokeh(R,16,["#ffcf7a","#ff9f5a","#fff0c0"],80,520);
  var sky=nuit?ciel("#0b1024","#1f2347","#5a3550"):ciel("#1c1433","#6e2e45","#f0955a");
  return svg(sky+lin("sol",[[0,"#3a2216"],[1,"#120a08"]]),b)};

/* Boutique : intérieur éclairé, étagères garnies selon le style */
SC.boutique=function(k){var R=rnd(11),b='<rect width="1600" height="1000" fill="url(#mur)"/>'+glow(800,380,560,"gla",.35)+
  '<path d="M640 1000V330a160 160 0 0 1 320 0V1000Z" fill="url(#porte)"/><path d="M640 1000V330a160 160 0 0 1 320 0V1000" fill="none" stroke="var(--vh)" stroke-width="6" class="tw"/>';
  function etagere(x0,x1){var g="";for(var r=0;r<4;r++){var y=200+r*150;g+='<rect x="'+x0+'" y="'+(y+92)+'" width="'+(x1-x0)+'" height="12" fill="#c9a47a" opacity=".55"/><rect x="'+x0+'" y="'+(y+104)+'" width="'+(x1-x0)+'" height="20" fill="#000" opacity=".25"/>';
    for(var x=x0+20;x<x1-40;x+=0){var w;
      if(k==="wax"){w=46+R()*20;var c=["var(--vh)","#e8b04a","#1f6f78","#c0392b","#f4e6c8","#6a3d9a"][Math.floor(R()*6)];
        for(var s=0;s<3;s++)g+='<rect x="'+x.toFixed(0)+'" y="'+(y+62-s*24)+'" width="'+w.toFixed(0)+'" height="22" rx="10" fill="'+c+'"/><rect x="'+x.toFixed(0)+'" y="'+(y+66-s*24)+'" width="'+w.toFixed(0)+'" height="4" fill="#fff" opacity=".25"/>'}
      else if(k==="beaute"){w=24+R()*22;var hh=40+R()*45,cc=["var(--vh)","#f3d1c4","#fff","#d9a3b3","#c9a16b"][Math.floor(R()*5)];
        g+='<rect x="'+x.toFixed(0)+'" y="'+(y+92-hh).toFixed(0)+'" width="'+w.toFixed(0)+'" height="'+hh.toFixed(0)+'" rx="'+(w/3).toFixed(0)+'" fill="'+cc+'" opacity=".92"/><rect x="'+(x+w*.3).toFixed(0)+'" y="'+(y+80-hh).toFixed(0)+'" width="'+(w*.4).toFixed(0)+'" height="14" rx="3" fill="#2b2023"/>'}
      else{w=36+R()*10;g+='<rect x="'+x.toFixed(0)+'" y="'+(y+8)+'" width="'+w.toFixed(0)+'" height="82" rx="8" fill="#0d0f14"/><rect x="'+(x+4).toFixed(0)+'" y="'+(y+14)+'" width="'+(w-8).toFixed(0)+'" height="68" rx="5" fill="'+(R()<.5?"var(--vh)":"#5b8cff")+'" opacity="'+(.5+R()*.4).toFixed(2)+'"'+(R()<.3?' class="tw" style="--d:'+(R()*3).toFixed(1)+'s"':'')+'/>'}
      x+=w+14}}return g}
  b+=etagere(40,600)+etagere(1000,1560);
  for(var i=0;i<5;i++){var x=200+i*300;b+='<path d="M'+x+' 0V90" stroke="#111" stroke-width="3"/><path d="M'+(x-40)+' 120h80l-14-32h-52Z" fill="#1a1414"/>'+glow(x,140,90,"glw",.6)+'<path d="M'+(x-34)+' 122L'+(x-180)+' 760H'+(x+180)+'L'+(x+34)+' 122Z" fill="url(#cone)"/>'}
  b+='<rect y="800" width="1600" height="200" fill="url(#comptoir)"/><rect y="800" width="1600" height="10" fill="#fff" opacity=".2"/>'+bokeh(R,12,["#fff2d0","var(--vh)"],100,700);
  return svg(lin("mur",[[0,"#16121a"],[1,"#2d2228"]])+lin("porte",[[0,"#fff3dc",.55],[1,"var(--vh)",.25]])+lin("cone",[[0,"#fff4d8",.35],[1,"#fff4d8",0]])+lin("comptoir",[[0,"#3b2a22"],[1,"#120c0a"]]),b)};

/* Salon : miroirs en arche entourés d'ampoules, fauteuils, plantes */
SC.salon=function(k){var R=rnd(5),b='<rect width="1600" height="1000" fill="url(#mur)"/>';
  for(var i=0;i<16;i++)b+='<rect x="'+i*100+'" y="0" width="2" height="780" fill="#fff" opacity=".04"/>';
  [[260,1],[800,1.08],[1340,1]].forEach(function(m){var x=m[0],s=m[1],w=170*s,top=190,bot=700;
    b+='<path d="M'+(x-w)+' '+bot+'V'+(top+w)+'a'+w+' '+w+' 0 0 1 '+(2*w)+' 0V'+bot+'Z" fill="url(#mir)" stroke="#d8b57a" stroke-width="8"/>'+
    '<path d="M'+(x-w*.6)+' '+(bot-40)+'L'+(x-w*.1)+' '+(top+w*.5)+'" stroke="#fff" stroke-opacity=".18" stroke-width="22"/>';
    for(var a=0;a<=12;a++){var t=Math.PI-a*Math.PI/12,bx=x+Math.cos(t)*(w+26),by=top+w-Math.sin(t)*(w+26);b+=glow(bx.toFixed(0),by.toFixed(0),24,"glw",.6,"tw",(R()*3).toFixed(2))+'<circle cx="'+bx.toFixed(0)+'" cy="'+by.toFixed(0)+'" r="7" fill="#fff6e0"/>'}
    for(var y=top+w+40;y<bot;y+=70){b+='<circle cx="'+(x-w-26)+'" cy="'+y+'" r="7" fill="#fff6e0"/><circle cx="'+(x+w+26)+'" cy="'+y+'" r="7" fill="#fff6e0"/>'+glow(x-w-26,y,22,"glw",.5)+glow(x+w+26,y,22,"glw",.5)}
    if(x!==800)b+='<g fill="#120d10"><rect x="'+(x-95)+'" y="560" width="190" height="200" rx="40"/><rect x="'+(x-120)+'" y="690" width="240" height="60" rx="24"/><rect x="'+(x-12)+'" y="750" width="24" height="90"/><ellipse cx="'+x+'" cy="845" rx="90" ry="16"/></g>'});
  b+='<rect y="780" width="1600" height="220" fill="url(#sol)"/>';
  for(var j=0;j<20;j++)b+='<path d="M'+(j*80)+' 780L'+(j*80-400+j*40)+' 1000" stroke="#fff" stroke-opacity=".05"/>';
  function plante(x,y,s){var g='<path d="M'+(x-45*s)+' '+y+'h'+(90*s)+'l-12 '+(90*s)+'h-'+(66*s)+'Z" fill="#c9a072"/>';for(var i=0;i<9;i++){var a=-Math.PI/2+(i-4)*.32,L=(140+R()*80)*s;g+='<path d="M'+x+' '+y+'Q'+(x+Math.cos(a)*L*.6-20)+' '+(y+Math.sin(a)*L*.6)+' '+(x+Math.cos(a)*L)+' '+(y+Math.sin(a)*L)+'Q'+(x+Math.cos(a)*L*.4+20)+' '+(y+Math.sin(a)*L*.5)+' '+x+' '+y+'Z" fill="#1f3b2a"/>'}return g}
  b+=plante(40,800,1.4)+plante(1560,810,1.4)+bokeh(R,10,["#fff3d6","var(--vh)"],80,600);
  var mur=k==="barbier"?lin("mur",[[0,"#121416"],[1,"#262a2e"]]):k==="ongles"?lin("mur",[[0,"#3a2430"],[1,"#5a3646"]]):lin("mur",[[0,"#2a1a17"],[1,"#4a2e26"]]);
  return svg(mur+lin("mir",[[0,"#5c5560"],[.5,"#8d8189"],[1,"#3a3238"]],1,1)+lin("sol",[[0,"#2b1d18"],[1,"#0f0a09"]]),b)};

/* Hôtel : résidence et piscine à la nuit tombante, ou lodge au bord du fleuve */
SC.hotel=function(k){var R=rnd(3),b='<rect width="1600" height="1000" fill="url(#sk)"/>'+stars(R,60,360)+glow(1200,560,360,"gl",.35);
  if(k==="lodge"){b+='<path d="M0 600Q300 560 600 585T1200 570 1600 590V640H0Z" fill="#1b2420"/><rect y="630" width="1600" height="370" fill="url(#eau)"/>';
    for(var i=0;i<26;i++)b+='<rect class="sh" style="--d:'+(R()*4).toFixed(1)+'s" x="'+(R()*1500).toFixed(0)+'" y="'+(650+R()*330).toFixed(0)+'" width="'+(60+R()*140).toFixed(0)+'" height="3" rx="2" fill="#ffd49a" opacity=".5"/>';
    [[260,640,1.3],[560,620,.9],[1080,622,.95],[1380,642,1.35]].forEach(function(h){var x=h[0],y=h[1],s=h[2];
      b+='<rect x="'+(x-80*s)+'" y="'+(y-90*s)+'" width="'+(160*s)+'" height="'+(90*s)+'" fill="#3a2a1e"/><rect x="'+(x-22*s)+'" y="'+(y-62*s)+'" width="'+(44*s)+'" height="'+(52*s)+'" fill="#ffc46a" class="tw"/>'+glow(x,y-40*s,90*s,"gl",.55)+
      '<path d="M'+(x-115*s)+' '+(y-80*s)+'L'+x+' '+(y-200*s)+'L'+(x+115*s)+' '+(y-80*s)+'Z" fill="#7a5a32"/><path d="M'+(x-115*s)+' '+(y-80*s)+'L'+x+' '+(y-200*s)+'L'+(x+115*s)+' '+(y-80*s)+'" fill="none" stroke="#2a1d10" stroke-width="'+(5*s)+'"/>'+
      '<rect x="'+(x-80*s)+'" y="'+y+'" width="'+(160*s)+'" height="'+(80*s)+'" fill="#ffc46a" opacity=".12" filter="url(#bl2)"/>'});
    b+=palmier(60,700,1.3,"#0b0f0d",40)+palmier(1530,700,1.25,"#0b0f0d",-50)}
  else{var aff=k==="affaires";b+='<rect x="380" y="'+(aff?220:330)+'" width="840" height="'+(aff?440:330)+'" fill="#1d2230"/>'+fenetres(R,400,aff?240:350,800,aff?400:290,12,aff?8:5,.55,"#ffcf86","#121620");
    if(!aff)for(var r=0;r<5;r++)b+='<rect x="380" y="'+(404+r*58)+'" width="840" height="6" fill="#2c3346"/>';
    b+='<rect y="660" width="1600" height="60" fill="#d9c7a8" opacity=".85"/><path d="M0 720H1600V1000H0Z" fill="url(#eau)"/>';
    for(var i2=0;i2<34;i2++)b+='<rect class="sh" style="--d:'+(R()*4).toFixed(1)+'s" x="'+(R()*1500).toFixed(0)+'" y="'+(740+R()*240).toFixed(0)+'" width="'+(50+R()*120).toFixed(0)+'" height="3" rx="2" fill="#e9fbff" opacity=".6"/>';
    [[180,690],[1280,690]].forEach(function(l){b+='<path d="M'+l[0]+' '+l[1]+'h190l40-40" stroke="#f4efe6" stroke-width="10" fill="none" stroke-linecap="round"/>'});
    b+=palmier(90,720,1.35,"#0c0f14",50)+palmier(1490,720,1.3,"#0c0f14",-60)+palmier(300,700,.85,"#0c0f14",-30)}
  b+=bokeh(R,10,["#ffd28a","#fff1cf"],100,560);
  return svg(ciel("#0c1230","#30305a","#c8775a")+lin("eau",k==="lodge"?[[0,"#3b3a4a"],[1,"#0c0e16"]]:[[0,"var(--vh)"],[.15,"#1b8ea0"],[1,"#062a36"]]),b)};

/* École : bâtiment à arcades sous un grand arbre, le matin, drapeau dans la cour */
SC.ecole=function(k){var R=rnd(9),b='<rect width="1600" height="1000" fill="url(#sk)"/>'+glow(1250,260,260,"glw",.9)+
  '<path d="M0 560L180 520 320 535 470 500 640 520 820 490 1000 515 1180 495 1360 520 1600 500V640H0Z" fill="#c79a74" opacity=".55"/>'+
  '<rect y="640" width="1600" height="360" fill="url(#cour)"/>';
  var mod=k==="formation";b+='<rect x="300" y="'+(mod?330:400)+'" width="1000" height="'+(mod?310:240)+'" fill="'+(mod?"#e8ecef":"#efe2cc")+'"/>';
  if(mod){b+=fenetres(R,320,350,960,270,10,3,.5,"#bfe6ff","#7aa6c2")+'<rect x="300" y="318" width="1000" height="16" fill="var(--vh)"/>'}
  else{b+='<path d="M270 400L800 300 1330 400Z" fill="var(--vh)"/><path d="M270 400L800 300 1330 400" stroke="#000" stroke-opacity=".2" stroke-width="4" fill="none"/>';
    for(var a=0;a<9;a++){var x=340+a*104;b+='<path d="M'+x+' 640V520a40 40 0 0 1 80 0V640Z" fill="#8a5a3a" opacity=".85"/><path d="M'+(x+10)+' 640V522a30 30 0 0 1 60 0V640Z" fill="#3b2418"/>'}}
  b+='<rect x="1400" y="330" width="8" height="320" fill="#ddd"/><path d="M1408 340h120v34h-120Z" fill="#14b53a"/><path d="M1448 340h40v34h-40Z" fill="#fcd116"/><path d="M1488 340h40v34h-40Z" fill="#ce1126"/>'+
  arbre(150,700,1.5,"#24452a")+arbre(1590,720,1.05,"#2c5232")+'<ellipse cx="150" cy="705" rx="260" ry="30" fill="#000" opacity=".18"/>';
  for(var i=0;i<7;i++){var cx=520+i*95+R()*30,h=60+R()*20;b+='<g fill="'+["var(--vh)","#2f4f8f","#f4f0e8","#2f4f8f"][i%4]+'"><circle cx="'+cx.toFixed(0)+'" cy="'+(760-h).toFixed(0)+'" r="13" fill="#4a2c1c"/><rect x="'+(cx-14).toFixed(0)+'" y="'+(772-h).toFixed(0)+'" width="28" height="'+(h-4).toFixed(0)+'" rx="10"/></g>'}
  for(var j=0;j<6;j++)b+='<path d="M'+(200+j*240)+' 180q30-20 60 0q30-20 60 0" stroke="#fff" stroke-opacity=".75" stroke-width="10" fill="none" stroke-linecap="round" filter="url(#bl2)"/>';
  var sky=k==="langues"?ciel("#6f8fd8","#c7b8e6","#ffd8b0"):ciel("#7fb6e8","#bcd9ee","#ffe2b8");
  return svg(sky+lin("cour",[[0,"#d8b48a"],[1,"#9c7350"]]),b)};

/* Pharmacie : devanture dans la rue, croix lumineuse */
SC.pharmacie=function(k){var R=rnd(13),nuit=k==="garde",jour=k==="para",b='<rect width="1600" height="1000" fill="url(#sk)"/>'+(nuit?stars(R,90,380):"")+
  '<rect x="0" y="260" width="1600" height="520" fill="'+(jour?"#efe6da":"#232a30")+'"/>'+
  '<rect x="120" y="420" width="1360" height="360" fill="'+(jour?"#d9cdbd":"#161b20")+'"/>';
  for(var s=0;s<17;s++)b+='<path d="M'+(100+s*82)+' 360h82l-10 60h-62Z" fill="'+(s%2?"var(--vh)":"#f4f4f0")+'"/>';
  b+='<rect x="100" y="350" width="1400" height="14" fill="#111" opacity=".35"/>';
  [[170,560],[1050,380]].forEach(function(v){var x=v[0],w=v[1];b+='<rect x="'+x+'" y="460" width="'+w+'" height="300" fill="url(#vit)"/>';
    for(var r=0;r<3;r++){b+='<rect x="'+x+'" y="'+(540+r*80)+'" width="'+w+'" height="6" fill="#fff" opacity=".35"/>';for(var px=x+14;px<x+w-30;px+=22+R()*18)b+='<rect x="'+px.toFixed(0)+'" y="'+(540+r*80-24-R()*20).toFixed(0)+'" width="'+(12+R()*10).toFixed(0)+'" height="'+(24+R()*20).toFixed(0)+'" rx="3" fill="'+["#fff","var(--vh)","#7fc4d6","#f3c3a0"][Math.floor(R()*4)]+'" opacity=".85"/>'}});
  b+='<rect x="760" y="460" width="260" height="320" fill="#0d1114"/><rect x="772" y="472" width="236" height="308" fill="url(#vit)" opacity=".6"/>';
  b+='<g transform="translate(1340 262) scale(.72)">'+glow(0,0,190,"gla",.75,"tw",0)+'<rect x="-30" y="-90" width="60" height="180" rx="6" fill="var(--vh)"/><rect x="-90" y="-30" width="180" height="60" rx="6" fill="var(--vh)"/><rect x="-22" y="-82" width="44" height="164" rx="4" fill="#fff" opacity=".28"/></g>';
  b+='<rect y="780" width="1600" height="220" fill="url(#rue)"/><rect y="780" width="1600" height="18" fill="#bfb6a8" opacity=".6"/>';
  b+='<g fill="#0c0d0f"><circle cx="380" cy="930" r="34"/><circle cx="560" cy="930" r="34"/><path d="M370 920l60-70h90l40 70Z"/><rect x="430" y="820" width="80" height="34" rx="12"/><path d="M500 830l40-50h18l-30 56Z"/></g>';
  b+='<rect x="60" y="300" width="10" height="580" fill="#2b2f33"/><path d="M60 300h90" stroke="#2b2f33" stroke-width="10"/>'+glow(150,312,130,"glw",nuit?.9:.4)+bokeh(R,10,["#fff3d0","var(--vh)"],100,700);
  var sky=nuit?ciel("#060a18","#141c38","#2a2f52"):jour?ciel("#9cc8ec","#d5e6f2","#fbe9d6"):ciel("#1a2140","#4a4870","#d88b62");
  return svg(sky+lin("vit",[[0,"#fff7e2",jour?.7:.95],[1,"#ffe2b0",jour?.5:.75]])+lin("rue",[[0,"#3a3a3c"],[1,"#141416"]]),b)};

/* Immobilier : villa au coucher du soleil, immeuble meublé, ou terrains bornés */
SC.immobilier=function(k){var R=rnd(21),b='<rect width="1600" height="1000" fill="url(#sk)"/>'+glow(400,600,420,"gl",.55);
  if(k==="terrains"){b+='<path d="M0 600Q400 560 800 590T1600 570V1000H0Z" fill="url(#terre)"/><path d="M0 600Q300 585 520 600L700 560 900 590 1100 555 1300 585 1600 565" fill="none" stroke="#6b4a30" stroke-width="3" opacity=".5"/>';
    for(var i=0;i<7;i++)b+='<path d="M800 590L'+(-700+i*500)+' 1000" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-dasharray="14 12"/>';
    [620,700,800,900,1000].forEach(function(y,j){b+='<path d="M0 '+y+'H1600" stroke="#fff" stroke-opacity="'+(.15+j*.05)+'" stroke-width="'+(2+j)+'" stroke-dasharray="'+(10+j*4)+' '+(10+j*3)+'"/>'});
    [[230,780,1],[640,660,.6],[960,660,.6],[1380,790,1],[800,900,1.3]].forEach(function(p){var s=p[2];b+='<rect x="'+(p[0]-7*s)+'" y="'+(p[1]-50*s)+'" width="'+(14*s)+'" height="'+(50*s)+'" fill="#f4efe6"/><rect x="'+(p[0]-7*s)+'" y="'+(p[1]-50*s)+'" width="'+(14*s)+'" height="'+(14*s)+'" fill="var(--vh)"/>'});
    b+=arbre(1250,600,.55,"#2a3322")+arbre(320,590,.45,"#2a3322")+arbre(1500,610,.7,"#2a3322")}
  else if(k==="meuble"){b+='<rect y="660" width="1600" height="340" fill="url(#jardin)"/><rect x="460" y="150" width="680" height="530" fill="#ece3d6"/>';
    for(var r=0;r<6;r++){b+='<rect x="440" y="'+(220+r*80)+'" width="720" height="10" fill="#cbbba5"/>';b+=fenetres(R,470,150+r*80,660,70,6,1,.6,"#ffcf86","#5a5f6a")}
    b+='<rect x="460" y="130" width="680" height="24" fill="var(--vh)"/>'+palmier(320,700,1.2,"#152018",40)+palmier(1300,700,1.25,"#152018",-40)+palmier(1480,720,.9,"#152018",-20)}
  else{b+='<rect y="650" width="1600" height="350" fill="url(#jardin)"/><rect x="560" y="420" width="560" height="240" fill="#f2ece2"/><rect x="760" y="300" width="420" height="140" fill="#e8e0d2"/>'+
    '<rect x="540" y="404" width="600" height="20" fill="#3a3230"/><rect x="740" y="286" width="460" height="18" fill="#3a3230"/>'+
    '<rect x="600" y="470" width="200" height="170" fill="url(#vit)" class="tw"/><rect x="840" y="470" width="120" height="190" fill="#4a3a30"/><rect x="990" y="470" width="100" height="120" fill="url(#vit)"/><rect x="800" y="330" width="340" height="80" fill="url(#vit)"/>'+
    glow(700,560,180,"gl",.5)+'<rect x="300" y="640" width="1000" height="22" fill="#d9cdb8"/><rect x="0" y="620" width="560" height="60" fill="#e6dccb"/><rect x="1120" y="620" width="480" height="60" fill="#e6dccb"/><rect x="0" y="616" width="560" height="8" fill="var(--vh)"/><rect x="1120" y="616" width="480" height="8" fill="var(--vh)"/>';
    b+=palmier(420,690,1.25,"#132016",30)+palmier(1260,690,1.3,"#132016",-40)+palmier(1460,710,.95,"#132016",-10)}
  b+=bokeh(R,8,["#ffd28a","#fff1cf"],80,560);
  return svg(ciel("#2a2050","#a2506a","#f6a964")+lin("jardin",[[0,"#2f4a2c"],[1,"#0f1a10"]])+lin("terre",[[0,"#b07a4f"],[1,"#4a2e1c"]])+lin("vit",[[0,"#fff1cc"],[1,"#ffc370"]]),b)};

var ICO={restaurant:'<path d="M5 12h14a7 7 0 0 1-14 0z"/><path d="M3 12h18M9 8c0-1.5 1-1.5 1-3M13 8c0-1.5 1-1.5 1-3"/>',
  boutique:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  salon:'<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8 16.5L18 4M16 16.5L6 4"/>',
  hotel:'<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2 2M14 9l2 2"/>',
  ecole:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
  pharmacie:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  immobilier:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10M10 20v-6h4v6"/>'};

function style(){return document.documentElement.dataset.style||""}
var bg,dernier;
/* Vraies photos (générées pour WebCraftStudio) : elles remplacent le dessin quand elles existent. */
var PHOTO={restaurant:{src:"photo-mariam.jpg",pos:"50% 50%",cr:"Photo : CC0, Wikimedia Commons (collection PD12M)",lien:"https://pd12m.s3.us-west-2.amazonaws.com/images/8da2f476-542d-5342-8633-a8b84cdb4540.jpeg",th:{"maquis": {"src": "photo-maquis.jpg", "pos": "50% 50%", "cr": "Photo : CC0, Wikimedia Commons (collection PD12M)", "lien": "https://pd12m.s3.us-west-2.amazonaws.com/images/cf062582-6dd9-5dc8-85ce-d9cbb8e36e53.jpeg"}, "fleuve": {"src": "photo-fleuve.jpg", "pos": "50% 60%", "cr": "Photo : CC0, Wikimedia Commons (collection PD12M)", "lien": "https://pd12m.s3.us-west-2.amazonaws.com/images/d2739bb5-61bc-5918-8a7a-731a89ae4c49.jpeg"}, "prestige": {"src": "photo-prestige.jpg", "pos": "50% 50%", "cr": "Photo : CC0, Wikimedia Commons (collection PD12M)", "lien": "https://pd12m.s3.us-west-2.amazonaws.com/images/7363ff63-5acf-5451-a73e-5a26358fc5a6.jpeg"}, "express": {"src": "photo-express.jpg", "pos": "80% 50%", "cr": "Photo : CC0, Wikimedia Commons (collection PD12M)", "lien": "https://pd12m.s3.us-west-2.amazonaws.com/images/26377a40-290c-5d82-9143-9e330108ef6b.jpeg"}, "bogolan": {"src": "photo-mariam.jpg", "pos": "50% 50%", "cr": "Photo : CC0, Wikimedia Commons (collection PD12M)", "lien": "https://pd12m.s3.us-west-2.amazonaws.com/images/8da2f476-542d-5342-8633-a8b84cdb4540.jpeg"}}},
  boutique:{th:{tech:{src:"photo-tech.jpg",pos:"50% 50%",cr:"Photo : Karim Diarra, CC BY-SA 4.0, Wikimedia Commons",lien:"https://commons.wikimedia.org/wiki/File:R%C3%A9parateur-d%C3%A9panneur_de_t%C3%A9l%C3%A9phones_mobiles_2.jpg"},beaute:{src:"photo-beaute.jpg",pos:"50% 50%",cr:"Photo : Adoscam, CC BY-SA 4.0, Wikimedia Commons",lien:"https://commons.wikimedia.org/wiki/File:M%C3%A9lange_du_Beurre_de_karit%C3%A9_et_huiles_essentielles_dans_une_boite_pour_massage_02.jpg"}},pos:"50% 50%",cr:"Photo : Jorge Franganillo, CC BY 2.0, Wikimedia Commons",lien:"https://commons.wikimedia.org/wiki/File:Erdo%C4%9Fan_D%C3%BC%C4%9Fme_(11588643494).jpg"},
  hotel:{pos:"50% 55%",cr:"Photo : Lebou221, CC BY-SA 4.0, Wikimedia Commons",lien:"https://commons.wikimedia.org/wiki/File:H%C3%B4tel_du_Parc_Exotique_du_S%C3%A9n%C3%A9gal.jpg"},
  ecole:{pos:"50% 60%",cr:"Photo : Seeeeck, CC BY-SA 4.0, Wikimedia Commons",lien:"https://commons.wikimedia.org/wiki/File:Ismthies.jpg"},
  pharmacie:{pos:"50% 50%",cr:"Photo : Bigfall91, CC BY-SA 4.0, Wikimedia Commons",lien:"https://commons.wikimedia.org/wiki/File:Inside_drugstore.jpg"},
  immobilier:{pos:"40% 55%",cr:"Photo : Ji-Elle, domaine public, Wikimedia Commons",lien:"https://commons.wikimedia.org/wiki/File:Ziguinchor-Hotel1.JPG"},
  salon:{pos:"50% 40%",cr:"Photo : Lifelame44, CC BY-SA 4.0, Wikimedia Commons",lien:"https://commons.wikimedia.org/wiki/File:Festival_Dialaw_Coiffure_Africaine_Tresse_01.png"}};
function dessine(){if(!SC[D]||!bg)return;var k=style();if(k===dernier)return;dernier=k;
  if(PHOTO[D]){var P=PHOTO[D];P=(P.th&&P.th[k])||P;var src=(P.src||"photo.jpg").replace(".jpg",".webp");document.documentElement.classList.add("vit-photo");
    var im=bg.querySelector("img");if(!im||im.getAttribute("src")!==src){/* Sur téléphone, une version plus légère (outils/alleger_images.py) */
      bg.innerHTML='<picture><source media="(max-width:600px)" srcset="'+src.replace(".webp","-m.webp")+'"><img src="'+src+'" alt="" decoding="async" fetchpriority="high" style="object-position:'+P.pos+'"></picture>'}
    var a=bg.querySelector(".vit-cr");if(P.cr){if(!a){a=document.createElement("a");a.className="vit-cr";a.target="_blank";a.rel="noopener";bg.appendChild(a)}a.href=P.lien;a.textContent=P.cr}return}
  bg.innerHTML=SC[D](k)}
/* « Résidence meublée · ACI 2000 » devient « Résidence meublée, ACI 2000 » */
function virgule(){var e=document.querySelector(".hero .eye");if(e&&e.textContent.indexOf(" · ")>=0)e.textContent=e.textContent.split(" · ").join(", ")}
/* Les émojis servant d'icônes décoratives sont masqués : ils font « modèle tout fait ». */
var EMO=/^[\s\u200d\ufe0f]*(\p{Extended_Pictographic}[\s\u200d\ufe0f]*)+$/u;
/* Jamais de « ? », « ! », « : » ou « » » seuls au début d'une ligne */
function insecables(){var m=document.querySelector("main");if(!m)return;var w=document.createTreeWalker(m,4),n;while(n=w.nextNode()){if(/[\w\u00C0-\u017F).] [?!:;»]|« /.test(n.data))n.data=n.data.replace(/ ([?!:;»])/g,"\u00a0$1").replace(/« /g,"«\u00a0")}}
function sansEmoji(){insecables();document.querySelectorAll('main [aria-hidden="true"]:not(svg):not(.vit-bg),main .ic,main .ico').forEach(function(e){if(!e.children.length&&e.offsetHeight>0&&e.offsetHeight<=56&&EMO.test(e.textContent))e.style.display="none"})}
function hauteur(){var t=document.querySelector(".top");if(t)document.documentElement.style.setProperty("--toph",t.offsetHeight+"px")}
function init(){var h=document.querySelector(".hero");if(!h||!SC[D]){document.documentElement.classList.remove("vit","vit-haut","vit-over","vit-split");return}
  bg=document.createElement("div");bg.className="vit-bg";h.insertBefore(bg,h.firstChild);
  dessine();hauteur();virgule();sansEmoji();var te=0;new MutationObserver(function(){clearTimeout(te);te=setTimeout(sansEmoji,60)}).observe(document.body,{childList:true,subtree:true});
  var e=h.querySelector(".eye");if(e)new MutationObserver(virgule).observe(e,{childList:true,characterData:true,subtree:true});
  new MutationObserver(dessine).observe(document.documentElement,{attributes:true,attributeFilter:["data-style"]});
  addEventListener("resize",hauteur);
  var tk=0;
  addEventListener("scroll",function(){if(tk)return;tk=requestAnimationFrame(function(){tk=0;document.documentElement.classList.toggle("vit-haut",scrollY<8);document.documentElement.classList.toggle("vit-bas",scrollY>innerHeight*.6)})},{passive:true})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
