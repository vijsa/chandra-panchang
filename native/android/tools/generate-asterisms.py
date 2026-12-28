import csv,math,json
from pathlib import Path
r=list(csv.DictReader(open('hyg.csv')))
# Traditional identifications: A. K. Bhatnagar, "Astronomical dating from Rigveda to
# Mahabharata", table Indian Nakshatras (2014). Core sets use the listed stars or
# representative yogatara where a group is unspecified. Nearby context is editorial.
G=[
('Aries','Ari:Alp Ari:Bet','Ari:Gam-2 Ari:Del'),
('Aries','Ari:35 Ari:39 Ari:41','Ari:Alp Ari:Bet'),
('Pleiades · Taurus','Tau:Alcyone Tau:Maia Tau:Electra Tau:Merope Tau:Taygeta Tau:Celaeno Tau:Atlas Tau:Pleione',''),
('Taurus','Tau:Aldebaran','Tau:Eps Tau:Gam Tau:Del-1 Tau:The-2'),
('Orion','Ori:Lam Ori:Phi-1 Ori:Phi-2','Ori:Alp Ori:Gam'),
('Orion','Ori:Betelgeuse','Ori:Lam Ori:Gam Ori:Eps Ori:Zet Ori:Del Ori:Bet Ori:Kap'),
('Gemini · Canis Minor','Gem:Alp Gem:Bet CMi:Alp CMi:Bet','Gem:The Gem:Kap'),
('Praesepe · Cancer','Cnc:Del','Cnc:Gam Cnc:The Cnc:Iot Cnc:Alp Cnc:Bet'),
('Hydra','Hya:Eta Hya:Sig Hya:Del Hya:Eps Hya:Zet Hya:The',''),
('Leo','Leo:Eps Leo:Mu Leo:Rho Leo:Gam-1 Leo:Eta Leo:Alp','Leo:Zet Leo:Del Leo:The'),
('Leo','Leo:Del Leo:The','Leo:Bet Leo:Alp Leo:Gam-1 Leo:Eta'),
('Leo','Leo:Bet Leo:93','Leo:Del Leo:The Leo:Iot'),
('Corvus','Crv:Alp Crv:Bet Crv:Gam Crv:Del Crv:Eps',''),
('Virgo','Vir:Spica','Vir:Gam Vir:Zet Vir:Del Vir:Eps'),
('Boötes','Boo:Arcturus','Boo:Eps Boo:Gam Boo:Del Boo:Bet Boo:Eta'),
('Libra','Lib:Alp-2 Lib:Bet','Lib:Gam Lib:Sig Lib:Ups'),
('Scorpius','Sco:Del','Sco:Bet-1 Sco:Pi Sco:Alp Sco:Sig'),
('Scorpius','Sco:Alp','Sco:Sig Sco:Tau Sco:Del Sco:Pi Sco:Eps'),
('Scorpius','Sco:Xi Sco:Mu-1 Sco:Zet-2 Sco:Eta Sco:The Sco:Iot-1 Sco:Kap Sco:Lam','Sco:Alp Sco:Eps'),
('Sagittarius','Sgr:Del Sgr:Eps','Sgr:Lam Sgr:Gam-2 Sgr:Sig Sgr:Zet'),
('Sagittarius','Sgr:Zet Sgr:Sig','Sgr:Phi Sgr:Lam Sgr:Del Sgr:Eps'),
('Aquila','Aql:Alp Aql:Bet Aql:Gam','Aql:Zet Aql:Del Aql:The'),
('Delphinus','Del:Alp Del:Bet Del:Gam-2 Del:Del Del:Eps',''),
('Aquarius','Aqr:Lam','Aqr:Del Aqr:Tau-2 Aqr:Phi Aqr:Psi-1 Aqr:Gam'),
('Pegasus','Peg:Alp Peg:Bet','Peg:Gam And:Alp Peg:Eta'),
('Pegasus · Andromeda','Peg:Gam And:Alp','Peg:Alp Peg:Bet And:Del And:Bet'),
('Pisces','Psc:Zet','Psc:Eps Psc:Del Psc:Eta Psc:Omi'),
]
def lookup(key):
 con,n=key.split(':')
 cand=[x for x in r if x['con']==con and (n in [x['proper'],x['bayer'],x['flam']] or x['bayer'].split('-')[0]==n)]
 if not cand: raise ValueError(key)
 return min(cand,key=lambda x:(0 if n in (x['proper'],x['bayer'],x['flam']) else 1,float(x['mag'])))
def mst(nodes,indices):
 if not indices: return []
 done=[indices[0]]; rem=list(indices[1:]); edges=[]
 while rem:
  _,a,b=min(((nodes[i][0]-nodes[j][0])**2+(nodes[i][1]-nodes[j][1])**2,i,j) for i in done for j in rem)
  edges.append([a,b]);done.append(b);rem.remove(b)
 return edges
out=[]
for parent,core,context in G:
 ks=core.split(); cs=context.split(); ss=[lookup(k) for k in ks+cs]
 ra0=float(ss[0]['ra'])*15;dec0=sum(float(x['dec']) for x in ss)/len(ss)
 points=[(((float(x['ra'])*15-ra0+540)%360-180)*math.cos(math.radians(dec0)),-float(x['dec'])) for x in ss]
 minx,maxx=min(x for x,y in points),max(x for x,y in points);miny,maxy=min(y for x,y in points),max(y for x,y in points)
 scale=max(maxx-minx,maxy-miny,0.01);cx=(maxx+minx)/2;cy=(maxy+miny)/2
 # x east-left, y north-up. Normalize individual diagrams; do not infer angular scale.
 pts=[[round(-(x-cx)/scale*1.65,4),round((y-cy)/scale*1.65,4),round(max(.16,min(1,1-float(st['mag'])/8)),3),1 if i<len(ks) else 0] for i,((x,y),st) in enumerate(zip(points,ss))]
 allEdges=mst(pts,list(range(len(pts))));coreEdges=mst(pts,list(range(len(ks))))
 edges=[[a,b,0] for a,b in allEdges if not(a<len(ks) and b<len(ks))]+[[a,b,1] for a,b in coreEdges]
 out.append(dict(parent=parent,stars=pts,edges=edges,ids=[(x['proper'] or (x['bayer'] or x['flam'])+' '+x['con']) for x in ss],sourceKeys=ks+cs))
 assert len(pts)>=2 and len(pts)==len(set(x['id'] for x in ss)),(parent,ks,cs)
Path('app/src/main/assets/asterisms.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
print('Generated',len(out),'asterisms and',sum(len(a['stars']) for a in out),'drawn stars.')
for i,a in enumerate(out): print(i+1,a['parent'],', '.join(a['ids']))
