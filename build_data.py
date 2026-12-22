"""Berechnet alle Himmelsdaten (Swiss Ephemeris) und schreibt site/data.js, Mondbild und Symbole."""
import json, math
import numpy as np, swisseph as s
from PIL import Image
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
s.set_ephe_path('ephe')
B=[('sonne','Sonne',0,'☉'),('mond','Mond',1,'☽'),('merkur','Merkur',2,'☿'),('venus','Venus',3,'♀'),('mars','Mars',4,'♂'),('jupiter','Jupiter',5,'♃'),('saturn','Saturn',6,'♄'),('uranus','Uranus',7,'♅'),('neptun','Neptun',8,'♆'),('pluto','Pluto',9,'♇'),('chiron','Chiron',s.CHIRON,'⚷'),('knoten','Mondknoten',s.MEAN_NODE,'☊'),('lilith','Lilith',s.MEAN_APOG,'⚸')]
T0=s.julday(1986,12,23,23.0)  # 24.12.1986 00:00 MEZ
L=lambda t,b:s.calc_ut(t,b,s.FLG_SWIEPH|s.FLG_SPEED)[0]
elong=lambda t:(L(t,1)[0]-L(t,0)[0])%360
planets=[dict(id=i,name=n,h=[round(L(T0+k/24,b)[0],4) for k in range(25)],r=L(T0+.5,b)[3]<0) for i,n,b,_ in B]
moons=[round(elong(s.julday(y,12,24,11.0)),1) for y in range(1986,2067)]
def root(f,a,b):
    for _ in range(60):
        m=(a+b)/2
        if f(a)*f(m)<=0:b=m
        else:a=m
    return a
def mez(t):
    y,m,d,h=s.revjul(t+1/24);return f'{d:02d}.{m:02d}.{y} {int(h):02d}:{int(h%1*60):02d} MEZ'
print('Halbmond',mez(root(lambda t:(elong(t)-270+180)%360-180,T0,T0+1)))
f=root(lambda t:(elong(t)+180)%360-0-360*(((elong(t)+180)%360)>180),s.julday(2026,12,23,12),s.julday(2026,12,24,12))
print('Vollmond',mez(f),'Abstand km',round(L(f,1)[2]*149597870.7))
print('Mond->Waage',mez(root(lambda t:L(t,1)[0]-180,T0,T0+1)))
v=[L(s.julday(y,12,24,11),3)[0] for y in range(1986,2027,8)];print('Venus alle 8 J.',[f'{x%30:.1f}/{int(x//30)}' for x in v])
print('Beleuchtung 1986/2026',s.pheno_ut(T0+.5,1)[1],s.pheno_ut(s.julday(2026,12,24,11),1)[1])
AY=s.houses(T0+.5,48.78,9.18,b'W')
ref=[]
for h,la,lo in((0,48.78,9.18),(6,52.52,13.4),(12,47.05,8.3),(18,53.55,10),(3.5,48.78,9.18),(22,48.2,16.37)):
    a=s.houses(T0+h/24,la,lo,b'W')[1];ref.append([h,la,lo,round(a[0],3),round(a[1],3)])
json.dump(ref,open('src/asc_ref.json','w'))
# Symbole als SVG-Pfade: keine Emoji-Darstellung auf Handys
font=TTFont('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf')
cm=font.getBestCmap();gs=font.getGlyphSet();sym={}
for key,ch in [(i,c) for i,_,_,c in B]+[(f'z{k}',chr(0x2648+k)) for k in range(12)]:
    g=gs[cm[ord(ch)]];p=SVGPathPen(gs,ntos=lambda v:str(round(v)));g.draw(p);b=BoundsPen(gs);g.draw(b);x0,y0,x1,y1=b.bounds
    sym[key]=[p.getCommands(),round((x0+x1)/2),round((y0+y1)/2),round(max(x1-x0,y1-y0))]
json.dump(sym,open('src/symbols.json','w'))
open('site/data.js','w').write('const SKY='+json.dumps(dict(jd0=T0,planets=planets,moons=moons,sym=sym),ensure_ascii=False,separators=(',',':'))+';')
# Mondscheibe (Vorderseite) aus der NASA-Karte
m=np.asarray(Image.open('src/moonmap.jpg').convert('RGB')).astype(float);H,W,_=m.shape;n=640
y,x=np.mgrid[0:n,0:n];x=(x+.5)/n*2-1;y=1-(y+.5)/n*2;r=x*x+y*y;z=np.sqrt(np.clip(1-r,0,1))
la=np.arcsin(np.clip(y,-1,1));lo=np.arctan2(x,z)
px=m[np.clip(((.5-la/math.pi)*H).astype(int),0,H-1),np.clip(((.5+lo/2/math.pi)*W).astype(int),0,W-1)]
px=np.clip((px/255)**.8*1.25*255,0,255)
al=np.clip((1-np.sqrt(r))*n/2,0,1)*255
Image.fromarray(np.dstack([px,al]).astype('uint8'),'RGBA').save('site/mond.webp',quality=86)
