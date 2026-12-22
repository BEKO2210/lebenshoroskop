'use strict';
const $=s=>document.querySelector(s),mod=x=>((x%360)+360)%360,rad=x=>x*Math.PI/180;
const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;
const Z='Widder Stier Zwillinge Krebs Löwe Jungfrau Waage Skorpion Schütze Steinbock Wassermann Fische'.split(' ');
const zeichen=l=>Math.floor(mod(l)/30);

/* Mond: echte Phase, beleuchtet aus Sonnenrichtung */
const phase=w=>{w=mod(w);const n=['Neumond','zunehmende Sichel','zunehmender Halbmond','zunehmender Mond','Vollmond','abnehmender Mond','Halbmond','abnehmende Sichel'];
  if(w<10||w>350)return n[0];if(w<82)return n[1];if(w<98)return n[2];if(w<170)return n[3];if(w<=190)return n[4];if(w<262)return n[5];if(w<278)return n[6];return n[7]};
(function(){
  const c=$('#mond'),x=c.getContext('2d'),r=$('#jahr-regler'),out=$('#mond-text'),N=640,img=new Image();
  let quelle=null,ziel=null,winkel=SKY.moons[40],lauf=0;
  const nx=new Float32Array(N*N),nz=new Float32Array(N*N);
  for(let i=0;i<N*N;i++){const a=(i%N+.5)/N*2-1,b=(Math.floor(i/N)+.5)/N*2-1;nx[i]=a;nz[i]=Math.sqrt(Math.max(0,1-a*a-b*b))}
  function male(w){winkel=w;if(!quelle)return;const s=Math.sin(rad(w)),k=-Math.cos(rad(w)),q=quelle.data,z=ziel.data;
    for(let i=0,j=0;i<N*N;i++,j+=4){const h=.07+.93*Math.min(1,Math.max(0,(nx[i]*s+nz[i]*k)*3.2+.04));
      z[j]=q[j]*h+15*(1-h);z[j+1]=q[j+1]*h+58*(1-h)*.8;z[j+2]=q[j+2]*h*.94+69*(1-h)*.8;z[j+3]=q[j+3]}
    x.putImageData(ziel,0,0)}
  function gleite(bis,ms){cancelAnimationFrame(lauf);if(ruhig||!ms)return male(bis);const von=winkel,t0=performance.now();
    (function f(t){const p=Math.min(1,Math.max(0,(t-t0)/ms)),e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;male(von+(bis-von)*e);if(p<1)lauf=requestAnimationFrame(f)})(t0)}
  function text(a){out.textContent=`24. Dezember ${1986+a}, ${a===0?'Geburt':a===1?'1 Jahr':a+' Jahre'}: ${phase(SKY.moons[a])}`}
  r.addEventListener('input',()=>{const a=+r.value,d=mod(SKY.moons[a]-winkel+180)-180;text(a);r.setAttribute('aria-valuetext',out.textContent);gleite(winkel+d,450)});
  img.onload=()=>{x.drawImage(img,0,0,N,N);try{quelle=x.getImageData(0,0,N,N)}catch(e){return}
    ziel=x.createImageData(N,N);
    if(ruhig)return male(SKY.moons[40]);
    male(SKY.moons[0]);setTimeout(()=>{if(+r.value===40)gleite(SKY.moons[40]+360,3200)},900)};
  img.src='mond.webp';text(40);
})();

/* Geburtszeit, Aszendent */
const ORTE={Stuttgart:[48.78,9.18],Augsburg:[48.37,10.9],Basel:[47.56,7.59],Berlin:[52.52,13.4],Bern:[46.95,7.45],Bremen:[53.08,8.8],Dortmund:[51.51,7.47],Dresden:[51.05,13.74],Düsseldorf:[51.23,6.78],Erfurt:[50.98,11.03],Frankfurt:[50.11,8.68],Freiburg:[47.99,7.85],Hamburg:[53.55,10],Hannover:[52.37,9.73],Heilbronn:[49.14,9.22],Karlsruhe:[49.01,8.4],Kassel:[51.32,9.5],Kiel:[54.32,10.14],Köln:[50.94,6.96],Leipzig:[51.34,12.37],Magdeburg:[52.13,11.63],Mannheim:[49.49,8.47],München:[48.14,11.58],Nürnberg:[49.45,11.08],Regensburg:[49.01,12.1],Rostock:[54.09,12.1],Saarbrücken:[49.24,7],Ulm:[48.4,9.99],Wien:[48.21,16.37],Würzburg:[49.79,9.95],Zürich:[47.37,8.54]};
const lage=(p,h)=>{if(h==null)h=12;const i=Math.min(23,Math.floor(h));return mod(p.h[i]+(mod(p.h[i+1]-p.h[i]+180)-180)*(h-i))};
function achsen(h,b,l){const R=rad(mod(280.46061837+360.98564736629*(SKY.jd0+h/24-2451545)+l)),e=rad(23.4417),f=rad(b);
  return{ac:mod(Math.atan2(Math.cos(R),-(Math.sin(R)*Math.cos(e)+Math.tan(f)*Math.sin(e)))*180/Math.PI),mc:mod(Math.atan2(Math.sin(R),Math.cos(R)*Math.cos(e))*180/Math.PI)}}

/* Himmelskarte */
const HAUPT=['sonne','mond','merkur','venus','mars','jupiter','saturn','uranus','neptun','pluto'];
let gewaehlt=null;
function karte(h,ac){
  const C=310,rot=ac==null?0:ac,pkt=(l,r)=>[C-r*Math.cos(rad(l-rot)),C+r*Math.sin(rad(l-rot))].map(v=>v.toFixed(1));
  const sym=(k,l,r,g)=>{const[d,x,y,m]=SKY.sym[k],[a,b]=pkt(l,r),s=g/m;return`<path transform="translate(${a} ${b}) scale(${s} ${-s}) translate(${-x} ${-y})" d="${d}"/>`};
  const linie=(l,a,b,z)=>{const[p,q]=pkt(l,a),[u,v]=pkt(l,b);return`<line x1="${p}" y1="${q}" x2="${u}" y2="${v}" ${z}/>`};
  let s=`<svg viewBox="0 0 620 620" role="group" aria-label="Himmelskarte"><circle cx="310" cy="310" r="300" fill="#f5f9f9" stroke="#0f3a45" stroke-width="1.5"/><circle cx="310" cy="310" r="248" fill="#e3edee" stroke="#0f3a45" stroke-width="1.5"/><circle cx="310" cy="310" r="168" fill="#f5f9f9" stroke="#b9cdd0"/>`;
  for(let i=0;i<12;i++)s+=linie(i*30,248,300,'stroke="#0f3a45"')+sym('z'+i,i*30+15,274,28);
  for(let i=0;i<72;i++)if(i%6)s+=linie(i*5,248,i%2?253:257,'stroke="#0f3a45"');
  const P=SKY.planets.map(p=>({...p,l:lage(p,h)}));
  for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){const a=P[i],b=P[j],d=Math.abs(mod(a.l-b.l+180)-180);
    for(const[w,o,f,g]of[[0,8,'#e2a93f',''],[60,5,'#2b7f8d',''],[90,7,'#a32a49','stroke-dasharray="7 5"'],[120,7,'#2b7f8d',''],[180,8,'#a32a49','stroke-dasharray="7 5"']])
      if(Math.abs(d-w)<=o){const[x1,y1]=pkt(a.l,168),[x2,y2]=pkt(b.l,168);s+=`<line class="as" data-a="${a.id}" data-b="${b.id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${f}" stroke-width="${w?2:6}" ${g}/>`}}
  if(ac!=null)s+=linie(ac,168,300,'stroke="#a32a49" stroke-width="4"')+linie(ac+180,168,300,'stroke="#a32a49" stroke-width="1.5"');
  /* Symbole auseinanderschieben, Strich zeigt den echten Ort */
  const o=[...P].sort((a,b)=>a.l-b.l);o.forEach(p=>p.s=p.l);
  for(let n=0;n<300;n++)for(let i=0;i<o.length;i++){const a=o[i],b=o[(i+1)%o.length],d=mod(b.s-a.s+180)-180;if(d<12.5){const v=(12.5-d)/2;a.s-=v;b.s+=v}}
  for(const p of P){const[a,b]=pkt(p.s,207),[u,v]=pkt(p.l,248),[q,w]=pkt(p.s,227);
    s+=`<line x1="${u}" y1="${v}" x2="${q}" y2="${w}" stroke="#47666e"/><g class="pl" tabindex="0" role="button" data-id="${p.id}" aria-label="${p.name} in ${Z[zeichen(p.l)]}"><circle cx="${a}" cy="${b}" r="21"/>${sym(p.id,p.s,207,HAUPT.includes(p.id)?24:18)}</g>`}
  $('#rad').innerHTML=s+'</svg>';
  document.querySelectorAll('.pl').forEach(g=>{g.onclick=()=>waehle(g.dataset.id,h);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();waehle(g.dataset.id,h)}}});
  if(gewaehlt)waehle(gewaehlt,h);
}
function waehle(id,h){gewaehlt=id;const p=SKY.planets.find(p=>p.id===id),l=lage(p,h),a=$('#p-'+id);
  document.querySelectorAll('.pl').forEach(g=>g.classList.toggle('an',g.dataset.id===id));
  document.querySelectorAll('.as').forEach(x=>x.style.opacity=x.dataset.a===id||x.dataset.b===id?1:.12);
  $('#info').innerHTML=`<h3>${p.name} in ${Z[zeichen(l)]}, ${Math.floor(l%30)}°</h3><p>${a.querySelector('.kurz').innerHTML}</p><p><a href="#p-${id}">${p.name} ganz lesen</a></p>`}

const HAUS=[['Du selbst','Auftreten, Körper, erster Eindruck'],['Besitz und Selbstwert','Geld, Sicherheit, was dir gehört'],['Gespräch und Nähe','Geschwister, Nachbarn, Lernen, Alltag'],['Wurzeln','Familie, Herkunft, Zuhause'],['Freude','Kinder, Liebe, Spiel, Kreativität'],['Alltag und Gesundheit','Arbeit, Gewohnheiten, Dienst an anderen'],['Partnerschaft','Beziehung, Ehe, enge Bündnisse'],['Tiefe','Krisen, Vertrauen, geteiltes Geld, Wandlung'],['Weite','Reisen, Glaube, Bildung, Sinn'],['Berufung','Beruf, Ansehen, Lebensziel'],['Freunde','Gemeinschaft, Netzwerke, Wünsche'],['Rückzug','Träume, Stille, Verborgenes']];
const WIRK={sonne:'Hier leuchtest du und willst wirklich etwas sein.',mond:'Hier suchst du Geborgenheit.',merkur:'Hier denkst und redest du am meisten.',venus:'Hier findest du Liebe und Schönes.',mars:'Hier setzt du deine Kraft ein.',jupiter:'Hier hast du Glück und wächst fast von allein.',saturn:'Hier ist Arbeit gefragt, und hier wirst du Meisterin.',uranus:'Hier brauchst du Freiheit.',neptun:'Hier träumst du, und hier brauchst du klare Grenzen.',pluto:'Hier verwandelst du dich.'};
function zeige(d){
  const h=d?d.h:null,A=d?achsen(d.h,...ORTE[d.o]):null;karte(h,A&&A.ac);
  const m=d?zeichen(lage(SKY.planets[1],h)):null;
  document.querySelectorAll('[data-mond]').forEach(e=>e.hidden=d?+e.dataset.mond!==m:false);
  $('#haus-leer').hidden=!!d;$('#haus-voll').hidden=!d;$('#weg-knopf').hidden=!d;
  if(!d){$('#zeit-ergebnis').textContent='';return}
  const a=zeichen(A.ac),rand=A.ac%30<1||A.ac%30>29;
  $('#zeit-ergebnis').textContent=`Aszendent ${Z[a]}, Mond in ${Z[m]}.`+(rand?' Der Aszendent liegt nah an einer Zeichengrenze. Schon wenige Minuten ändern ihn, lies auch das Nachbarzeichen.':'');
  const inH=i=>SKY.planets.slice(0,10).filter(p=>mod(zeichen(lage(p,h))-a)%12===i);
  $('#haus-voll').innerHTML=`<h3>Dein Aszendent: ${Z[a]}, ${Math.floor(A.ac%30)}°</h3><p>${$('#ac-'+a+' dd').innerHTML}</p><p>Der höchste Punkt deines Himmels, die Himmelsmitte, liegt in ${Z[zeichen(A.mc)]}. Er zeigt, wofür du in der Welt stehen willst.</p><h3>Wo sich dein Leben abspielt</h3><p>Zwölf Häuser stehen für zwölf Lebensbereiche. Diese sind bei dir besetzt:</p><ul class="haus">`+
    HAUS.map((t,i)=>{const p=inH(i);return p.length?`<li><b>${i+1}. Haus, ${t[0]}</b> (${t[1]})<br>${p.map(q=>`${q.name}: ${WIRK[q.id]}`).join('<br>')}</li>`:''}).join('')+'</ul>';
}
const lies=()=>{try{const d=JSON.parse(localStorage.getItem('geburt'));return d&&ORTE[d.o]&&d.h>=0&&d.h<24?d:null}catch(e){return null}};
(function(){
  $('#ort').innerHTML=Object.keys(ORTE).map(o=>`<option>${o}</option>`).join('');
  const w=$('#weg-knopf');
  $('#zeit').addEventListener('submit',e=>{e.preventDefault();const[a,b]=$('#uhr').value.split(':').map(Number),d={h:a+b/60,o:$('#ort').value,t:$('#uhr').value};try{localStorage.setItem('geburt',JSON.stringify(d))}catch(e){}zeige(d)});
  w.addEventListener('click',()=>{try{localStorage.removeItem('geburt')}catch(e){}$('#uhr').value='';zeige(null)});
  const d=lies();if(d){$('#uhr').value=d.t;$('#ort').value=d.o}zeige(d);
})();

/* Kapitelliste */
(function(){
  const k=$('#kapitel'),breit=matchMedia('(min-width:1040px)'),setz=()=>{k.open=breit.matches};setz();breit.addEventListener('change',setz);
  k.addEventListener('click',e=>{if(e.target.closest('a')&&!breit.matches)k.open=false});
  const L=[...k.querySelectorAll('a')],io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)L.forEach(a=>a.hash==='#'+e.target.id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}),{rootMargin:'-20% 0px -75%'});
  document.querySelectorAll('main section').forEach(s=>io.observe(s));
})();
