"""Setzt site/index.html aus Texten und berechneten Daten zusammen."""
import json,re,html,sys
sys.path.insert(0,'src')
from texte import NAME,AC,WEG
sky=json.loads(open('site/data.js').read()[len('const SKY='):-1]);S=sky['sym']
Z="Widder Stier Zwillinge Krebs Löwe Jungfrau Waage Skorpion Schütze Steinbock Wassermann Fische".split()
def sym(k):
    d,x,y,m=S[k];r=m*.56
    return f'<svg class="sym" viewBox="{x-r:.0f} {-y-r:.0f} {2*r:.0f} {2*r:.0f}" aria-hidden="true"><path transform="scale(1 -1)" d="{d}"/></svg>'
def pos(l): return f"{int(l%30)}° {int(l%30%1*60):02d}′"
P={p['id']:p for p in sky['planets']}
c=open('src/content.html').read()
def art(m):
    i,t,u=m.groups();l=P[i]['h'][12]
    p='Am Geburtstag 26° 45′ Jungfrau bis 9° 42′ Waage' if i=='mond' else f"{pos(l)} {Z[int(l//30)]}"
    return f'<article class="planet" id="p-{i}">{sym(i)}<header><h3>{t}</h3><p class="unter">{u}, {p}</p></header>'
c=re.sub(r'\{\{P:(\w+)\|([^|]+)\|([^}]+)\}\}',art,c)
c=c.replace('{{TABELLE}}','<table><thead><tr><th>Himmelspunkt</th><th>Position</th><th>Zeichen</th></tr></thead><tbody>'+''.join(f"<tr><td>{sym(p['id'])} {p['name']}</td><td>{pos(p['h'][12])}</td><td>{Z[int(p['h'][12]//30)]}{' (rückläufig)' if p['r'] else ''}</td></tr>" for p in sky['planets'])+'</tbody></table>')
c=c.replace('{{AC}}',''.join(f'<div id="ac-{i}"><dt>{sym(f"z{i}")} {n}</dt><dd>{t}</dd></div>' for i,(n,t) in enumerate(AC)))
def w(e):
    k=' class="jetzt"' if e[0].startswith('Heilig') else ''
    a=e[1]; return f'<li{k}><p class="wann">{e[0]}<span>mit {a}</span></p><div><h3>{e[2]}</h3><p>{e[3]}</p></div></li>'
c=c.replace('{{WEG}}',''.join(map(w,WEG)))
kap=re.findall(r'<section id="(\w+)"[^>]*>\s*<h2>(.*?)</h2>',c)
nav=''.join(f'<li><a href="#{i}">{t}</a></li>' for i,t in kap)
t=open('src/template.html').read().replace('{{NAV}}',nav).replace('{{INHALT}}',c).replace('{{NAME}}',NAME)
assert '{{' not in t,re.findall(r'\{\{.*?\}\}',t)
open('site/index.html','w').write(t)
print('Wörter',len(re.sub('<[^>]+>',' ',c).split()),'Kapitel',len(kap))
