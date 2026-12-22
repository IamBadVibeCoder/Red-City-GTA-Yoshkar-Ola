"""Reproject targeted routes using the operator's main ITS directions.

Use an already prepared transit/physical survey for OSM waiting areas and
exact stop labels. Every new trajectory follows the existing street graph.
"""
import importlib.util
import json
import math
from pathlib import Path
import sys
import shapely as sh

spec = importlib.util.spec_from_file_location('local', Path(__file__).with_name('west-transit-local.py'))
local = importlib.util.module_from_spec(spec)
spec.loader.exec_module(local)
bus, shuttles, ROOT, BASE, OFFICIAL = local.bus, local.shuttles, local.ROOT, local.BASE, local.OFFICIAL
PHYS = BASE / 'transit/physical'
NAME='six' if '--six' in sys.argv else 'seven'
OUT=PHYS/NAME
OUT.mkdir(exist_ok=True,parents=True)
NEW = (-4400.6,-4897.9)
TUR = (5688.6,810.3)
local.ENDS.update({703:(NEW,TUR),704:(TUR,NEW)})
TURNS = bus.TURNS.copy()
CLEARANCE = [
 (3199,-74,2.21,1.38,27),
 (5683,759,3.03,1.33,30),
 (755.96,677.55,-1.36,.86,27),
 (633.61,629.66,-1.18,.77,29),
 (-1543,-1375.8,-1.67,.82,29),
 (-3373.15,-1165.0,-1.25,1.36,26),
 (-3630.3,-2528.2,-2.9,1.1,21),
 (375.86,-711.14,2.7,.74,27),
 (226.76,468.92,-1.22,1.92,36),
 (-972.83,-1224.35,2.07,.82,26),
]
LINE=('7-П',[703,704],'Новый — Туруново-3')
ROUTE=10
LABELS={
  2085:'Музей',1857:'бульвар Ураева',756:'Заречная',760:'улица Мира',
  1858:'бульвар Ураева',1978:'улица Мышино',852:'улица Мышино',
  2103:'улица Маршала Жукова',773:'микрорайон Фестивальный',
}
if NAME=='six':
 RUEM=(-8067.6,266.1)
 SAVINO=(7279.2,-2425.9)
 local.ENDS.update({701:(RUEM,SAVINO),702:(SAVINO,RUEM)})
 LINE=('6-П',[702,701],'Руэм — Савино')
 ROUTE=9
 CLEARANCE=[
   (3199,-74,2.21,1.38,27),
   (5514.5,-1868.6,-2.55,1.86,28),
   (2682,-404,1.10,1.32,25),
   (-1541.8,-1381,-3.1,1.17,29),
   (383.3,-722.9,-2.79,1.35,44),
   (-5023.6,621.9,-2.06,1.05,32),
 ]
 LABELS={
   1827:'Руэм (улица Мосолова)',1140:'Руэм (трасса)',1145:'Руэм (трасса)',
   684:'Медведево (Военкомат)',685:'Медведево (Аллея Победы)',863:'Медведево (Аллея Победы)',
   855:'Стадион Олимп',792:'Стадион Олимп',708:'Ясная Поляна',707:'улица Полевая',
   835:'улица Советская',1948:'улица Мира',580:'улица Строителей',
   1541:'Семёновка (улица Интернатская)',790:'Семёновка (улица Интернатская)',
   880:'Семёновка (Больница)',791:'Семёновка (Больница)',
   1857:'бульвар Ураева',756:'Заречная',663:'улица Карла Либкнехта',
 }
def read(p):return json.loads(Path(p).read_text())

def ruem_bay(direction,path):
 # At Руэм the approach from the new Ippodrom leg is perpendicular to
 # the old axis. Turn on the existing apron, keeping the north-south
 # approach on ul. Pobedy rather than cutting across the corner.
 centre=complex(-8068.3,265.95)
 tangent=complex(16.6,2)/math.hypot(16.6,2)
 def point(angle):
  p=centre+tangent*7.52*complex(math.cos(angle),math.sin(angle))
  return p.real,p.imag
 sweep=[point(math.pi*(.5-k/24)) for k in range(25)]
 if direction==702:
  return path[:-2]+[(-8084.6,269.3)]+sweep[:13]
 return sweep[12:]+[(-8083.6,256.6)]+path[2:]

def main():
 world=read(ROOT/'public/data/world.json')
 data=read(OFFICIAL/(LINE[0].replace('-','')+'.json'))
 source={d['id']:d for d in data['subroutes'] if d['id'] in LINE[1]}
 if '--reuse' not in sys.argv:
  graph=local.StreetGraph(world)
  paths={}
  for k,d in source.items():
   points=[local.coord(*pt) for pt in d['points']]
   path,roads=graph.match(k,points)
   print(k,len(path),round(sh.LineString(path).length),len(roads),'reversals',
         [b for a,b,c in zip(path,path[1:],path[2:]) if a==c])
   paths[str(k)]=dict(path=path,roads=roads)
  bus.save(OUT/'matched.json',paths)
 else:paths=read(OUT/'matched.json')
 markers={t['id']:t['match']['marker'] for t in read(PHYS/'stations.json') if t.get('match')}
 for t in read(PHYS/'added.json'):markers[t['station']]=t['marker']
 for a,b,x,z,n in read(PHYS/'merge.json')+read(PHYS/'aprons.json')['stops']:
  for k,m in markers.items():
   if m[:2]==[a,b]:markers[k]=[x,z,n]
 shuttles.TURNS=TURNS
 inputs={}; seen={}
 for k in LINE[1]:
  stations=[]
  path=[tuple(p) for p in paths[str(k)]['path']]
  if k in (701,702):
   path=ruem_bay(k,path)
   # Begin the turn one nearly collinear node earlier. The very short
   # OSM edges otherwise generate a 3.4 m fillet on the bus centreline.
   path=[p for p in path if p not in {(1642.5,-1055.4),(1631.3,-1061.8),(-754.6,622.6)}]
  if k==703:
   # The ITS polyline spans 110 m with no intermediate points at Myshino.
   # The actual stopping bay sits on the shared OSM loop with the 5К.
   a=path.index((-3619.4,-2546.4))
   bay=[]
   for i in [10077,10080,2154]:bus.append(bay,bus.section(world,i))
   assert path[a]==bay[0] and path[a+1]==bay[-1]
   path[a:a+2]=bay
  for s in source[k]['stations']:
   i=s['id'];x,z,label=markers[i]
   if i==763 and k==701:x,z=-8065.9,252.6
   label=LABELS.get(i,label)
   seen[i]=[x,z,label]
   stations.append([x,z,label])
  inputs[k]=(shuttles.prune(path),stations)
 routes,extra=bus.build(world,inputs,[LINE],TURNS)
 for route in routes:
  shuttles.CLEARANCE=CLEARANCE
  route['path']=shuttles.adjust_path(route['path'])
  # Saved passenger distance starts at a particular directed vertex. Keep
  # that same seam for the revised road axis, even when the approach was
  # simplified in the map exporter.
  before=read(PHYS/'before.json')[ROUTE]['path']
  start=complex(*before[:2])
  heading=complex(*before[2:4])-start
  points=list(zip(route['path'][::2],route['path'][1::2]))
  if points[-1]==points[0]:points.pop()
  choices=[i for i,p in enumerate(points)
           if complex(*p)==start and ((complex(*points[(i+1)%len(points)])-start)/heading).real>0]
  if not choices:raise ValueError(f'No old seam at {start}')
  k=choices[0]
  route['path']=[v for p in points[k:]+points[:k+1] for v in p]
  print(route['ref'],len(route['path'])//2,len(route['platforms']))
 pads=[p for p in extra['pads'] if (p['x'],p['z']) not in bus.TURNS]
 bus.save(OUT/'lines.json',routes)
 bus.save(OUT/'its.json',seen)
 bus.save(OUT/'aprons.json',dict(source=world['sourceSha256'],stops=[],pads=pads))
if __name__=='__main__':main()
