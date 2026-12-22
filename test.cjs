const {chromium}=require('playwright');const fs=require('fs');const url=process.argv[2]||'http://127.0.0.1:8765/',out=process.argv[3]||'.';
(async()=>{const b=await chromium.launch();let bad=0;
for(const[n,w,h]of[['d',1440,900],['m',412,915]]){const p=await b.newPage({viewport:{width:w,height:h}});p.on('console',m=>{if(m.type()==='error'){bad++;console.log('ERR',m.text())}});p.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});p.on('requestfailed',r=>{bad++;console.log('FAIL',r.url())});
 await p.goto(url);await p.waitForTimeout(500);await p.screenshot({path:`${out}/${n}-start.png`});await p.waitForTimeout(4300);await p.screenshot({path:`${out}/${n}-hero.png`});
 console.log(n,'overflow',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
 const ref=JSON.parse(fs.readFileSync(__dirname+'/src/asc_ref.json'));
 console.log('max AC/MC-Abweichung °',await p.evaluate(r=>Math.max(...r.flatMap(([h,a,o,ac,mc])=>{const x=achsen(h,a,o);return[Math.abs(x.ac-ac),Math.abs(x.mc-mc)]})),ref));
 await p.click('.pl[data-id=venus]');await p.locator('#karte').screenshot({path:`${out}/${n}-karte.png`});
 await p.fill('#uhr','05:30');await p.selectOption('#ort','Stuttgart');await p.click('#zeit button[type=submit]');console.log(await p.textContent('#zeit-ergebnis'),'| Waage-Text versteckt',await p.locator('[data-mond="6"]').isHidden());
 await p.locator('#haeuser').screenshot({path:`${out}/${n}-haus.png`});await p.reload();console.log('nach Neuladen:',await p.textContent('#zeit-ergebnis'));await p.click('#weg-knopf');console.log('gelöscht:',JSON.stringify(await p.textContent('#zeit-ergebnis')));
 for(const s of['kurz','weg','elemente'])await p.locator('#'+s).screenshot({path:`${out}/${n}-${s}.png`});
 await p.evaluate(()=>{document.documentElement.style.scrollBehavior='auto';document.querySelector('#p-venus').scrollIntoView()});await p.waitForTimeout(300);await p.screenshot({path:`${out}/${n}-lesen.png`});
 console.log('kaputte Anker',await p.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].filter(a=>!document.getElementById(a.hash.slice(1))).length,),'doppelte ids',await p.evaluate(()=>{const i=[...document.querySelectorAll('[id]')].map(e=>e.id);return i.length-new Set(i).size}));}
await b.close();console.log('Fehler',bad)})()
