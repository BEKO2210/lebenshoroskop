import swisseph as s
s.set_ephe_path('ephe')
Z="Widder Stier Zwillinge Krebs Löwe Jungfrau Waage Skorpion Schütze Steinbock Wassermann Fische".split()
B=dict(Sonne=0,Mond=1,Merkur=2,Venus=3,Mars=4,Jupiter=5,Saturn=6,Uranus=7,Neptun=8,Pluto=9,Knoten=s.MEAN_NODE,Lilith=s.MEAN_APOG,Chiron=s.CHIRON)
def jd(y,m,d,h=0): return s.julday(y,m,d,h)
def lon(t,b): return s.calc_ut(t,B[b],s.FLG_SWIEPH|s.FLG_SPEED)[0]
def f(x): 
    d=x%30; return f"{int(d)}°{int(d%1*60):02d} {Z[int(x//30)]}"
def dt(t):
    y,m,d,h=s.revjul(t); return f"{y}-{m:02d}-{d:02d} {int(h):02d}:{int(h%1*60):02d}UT"
T0=jd(1986,12,23,23);T=T0+.5;T1=T0+1
n={}
for b in B:
    a,c,e=lon(T0,b),lon(T,b),lon(T1,b); n[b]=c[0]; print(b,f(a[0]),'|',f(c[0]),'|',f(e[0]),'R' if c[3]<0 else '')
A={0:'Konj',60:'Sextil',90:'Quadrat',120:'Trigon',180:'Oppo',150:'Quincunx'}
k=list(B)
print('ASPEKTE')
for i in range(len(k)):
  for j in range(i+1,len(k)):
    x=abs((n[k[i]]-n[k[j]]+180)%360-180)
    for a,nm in A.items():
      if abs(x-a)<=(3 if a==150 else 7): print(k[i],nm,k[j],round(abs(x-a),2))
def cross(fn,t0,t1,step):
    r=[];t=t0;p=fn(t)
    while t<t1:
        q=fn(t+step)
        if p*q<=0 and abs(p)<20 and abs(q)<20:
            a,b=t,t+step
            for _ in range(45):
                m=(a+b)/2
                if fn(a)*fn(m)<=0:b=m
                else:a=m
            r.append(a)
        p=q;t+=step
    return r
def to(b,L): return lambda t:(lon(t,b)[0]-L+180)%360-180
print('Halbmond',[dt(x) for x in cross(lambda t:(lon(t,'Mond')[0]-lon(t,'Sonne')[0]-270+180)%360-180,T0-2,T1+2,.1)])
print('Mond illum',s.pheno_ut(T,1)[:4], 'Mars->Widder',[dt(x) for x in cross(to('Mars',0),T0-5,T1+30,1)])
E=jd(2072,1,1)
for name,b,L in [('Jupiter-Return','Jupiter',n['Jupiter']),('Saturn-Return','Saturn',n['Saturn']),('Saturn-Oppo','Saturn',n['Saturn']+180),('Uranus-Oppo','Uranus',n['Uranus']+180),('Uranus-Return','Uranus',n['Uranus']),('Neptun-Quadrat','Neptun',n['Neptun']+90),('Pluto-Quadrat','Pluto',n['Pluto']+90),('Pluto-Konj-Sonne','Pluto',n['Sonne']),('Chiron-Return','Chiron',n['Chiron']),('Knoten-Return','Knoten',n['Knoten']),('Uranus-Konj-Sonne','Uranus',n['Sonne']),('Neptun-Quadr-Sonne','Neptun',n['Sonne']+90),('Saturn-Quadr-Sonne','Saturn',n['Sonne']+90),('Saturn-Konj-Sonne','Saturn',n['Sonne'])]:
    print(name,[dt(x)[:10] for x in cross(to(b,L%360),T1+20,E,3)])
P=lambda b:(lambda y:lon(T+y,b)[0])
print('PROGRESSION')
for b in ['Sonne','Merkur','Venus','Mars']:
    o=int(P(b)(0)//30)
    y=0
    while y<85:
        c=int(P(b)(y)//30)
        if c!=o: print(b,'->',Z[c],'Alter',round(y,1));o=c
        y+=.1
print('prog Mond heute',f(P('Mond')(40)))
for a,nm in((0,'Neu'),(90,'1.V'),(180,'Voll'),(270,'3.V')):
    print('prog',nm,[round(x-T,2) for x in cross(lambda t:(lon(t,'Mond')[0]-lon(t,'Sonne')[0]-a+180)%360-180,T+.5,T+85,.2)])
sr=cross(to('Sonne',n['Sonne']),jd(2026,12,20),jd(2026,12,28),1)[0]
print('SOLAR',dt(sr))
for b in B:print('  ',b,f(lon(sr,b)[0]),'R' if lon(sr,b)[3]<0 else '')
s.set_sid_mode(s.SIDM_LAHIRI)
ay=s.get_ayanamsa_ut(T);print('ayan',ay)
for b in B:print('  sid',b,f((n[b]-ay)%360),'nak',int(((n[b]-ay)%360)/(360/27))+1)
print('Mond sid nak range',[((lon(t,'Mond')[0]-ay)%360)/(360/27) for t in(T0,T1)])
print('Transite 2027-28')
for b in ['Jupiter','Saturn','Uranus','Neptun','Pluto']:
  for p in k[:10]:
    for a,nm in [(0,'Konj'),(60,'Sextil'),(300,'Sextil'),(90,'Quadrat'),(270,'Quadrat'),(120,'Trigon'),(240,'Trigon'),(180,'Oppo')]:
      r=cross(to(b,(n[p]+a)%360),jd(2026,12,24),jd(2028,1,1),2)
      if r:print(b,nm,p,[dt(x)[:10] for x in r])
print('Ingress 27')
for b in ['Jupiter','Saturn','Uranus','Neptun','Pluto']:
    print(b,[(z,dt(x)[:10]) for i,z in enumerate(Z) for x in cross(to(b,i*30),jd(2026,12,24),jd(2028,1,1),2)])
# asc check & Tzolkin & Sexagenary
for c,la,lo in(('Stuttgart',48.78,9.18),('Berlin',52.52,13.40)):
  for h in(0,6,12,18): print(c,h,[f(x) for x in s.houses(T0+h/24,la,lo,b'P')[1][:2]])
j=int(jd(1986,12,24,12)); kk=j-584283
print('Tzolkin',(kk+4-1)%13+1,(kk+20-1)%20, 'Haab',(kk+348)%365,'JDN',j,'Tagessäule idx',(j-11)%60, 'Wochentag',j%7)
