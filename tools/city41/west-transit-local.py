"""Align public ITS route schematics 922/923 and 715/716 with the existing
OSM street graph. No extra road is created at a missing connection."""
from collections import defaultdict
from heapq import heappush, heappop
import json
import math
from pathlib import Path
import sys
import shapely as sh

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools' / 'geo'))
import bus
import shuttles
from osm_data import project

BASE = ROOT.parent / 'red-city-qa/city41'
OUT = BASE / 'transit/local'
OFFICIAL = BASE / 'cadastre/transport/official'
OUT.mkdir(exist_ok=True, parents=True)
LINES = [('4-П', [923, 922], 'Сады Ветеран — Яметкино'), ('15К', [715, 716], 'Вокзал — ТЭЦ-2')]
VETERAN = (-2456.1, -3713.9)
YAMETKINO = (7786.8, 737.6)
TARKHANOVO = (-2534.5, -2556.2)
ZNAMENSKY = (5972.1, -1264)
STATION = (-487, 1285.3)
CHP = (-2425.1, 2932.1)
ENDS = {923:(VETERAN,YAMETKINO), 922:(YAMETKINO,VETERAN), 715:(STATION,CHP), 716:(CHP,STATION)}
TURNS = {**bus.TURNS, YAMETKINO:(8.5,0,-5.7,37), ZNAMENSKY:(8.5,1.3,5.9,37), CHP:(8.5,0,0,25)}
CLEARANCE = [
    (-2407.5,-3401,2.96,1.2,32),
    (2311.33,581.19,-2.78,1.21,28),
    (7014.2,156.4,1.94,.97,37),
    (5826.77,-1177.37,-2.42,1.27,19),
    (387.02,-726.67,-.46,.86,23),
    (-330.98,1182.29,2.05,2.36,34),
    (-534.24,3286.92,-2.6,.98,25),
    (-2462.24,-3711.82,-2.33,.79,15),
    (2312.81,621.46,.36,.95,27),
    (666.31,-622.14,-1.23,.99,33),
]
SHIFT = {
    655:(2230.7,1011.2),
    1792:(7298.4,393.1),
    1779:(-2013.2,2789.2),
}
LABELS = {
    828:'улица Демьяна Бедного',717:'улица Демьяна Бедного',
    561:'Улица Подольских Курсантов',564:'улица Пролетарская',596:'улица Пролетарская',
    694:'Микрорайон Дубки',762:'Микрорайон Дубки',695:'Баня №4',761:'Баня №4',
    663:'улица Карла Либкнехта',665:'улица Карла Либкнехта',760:'улица Мира',
    716:'4-й микрорайон',833:'Сады «Коммунальник»',832:'Сады «Коммунальник»',
    858:'Знаменский, улица Черепанова',859:'Знаменский, улица Черепанова',
}


def coord(x, y):
    return tuple(bus.rounded(n) for n in project(x,y))


def routes():
    schemes = {}
    for name in ['4П','15к']:
        d = json.loads((OFFICIAL/(name+'.json')).read_text())
        for s in d['subroutes']:
            if s['id'] not in ENDS:
                continue
            schemes[s['id']] = dict(points=[coord(*p) for p in s['points']],
                                    stations=[(*coord(p['lng'],p['lat']),p['name'],p['id']) for p in s['stations']])
    return schemes


class StreetGraph:
    def __init__(self, world):
        self.adj = defaultdict(list)
        for i,r in enumerate(world['roads']):
            if not r.get('drive', r['width']>=3 and r['type'] not in
                         ['footway','pedestrian','steps','cycleway','path','bridleway','construction']):
                continue
            if r['type']=='track':
                continue
            path=list(zip(r['p'][::2],r['p'][1::2]))
            for a,b in zip(path,path[1:]):
                if a==b:continue
                self.adj[a].append((b,i))
                if not r.get('oneway'):
                    self.adj[b].append((a,i))
        self.coords = list(self.adj)
        self.index = sh.STRtree([sh.Point(*v) for v in self.coords])
        self.world = world

    def match(self,ref,points):
        start,end=ENDS[ref]
        anchors=[start]
        anchors_idx=[0]
        for j,p in enumerate(points[1:-1],1):
            q=self.coords[self.index.nearest(sh.Point(*p))]
            if ref==923 and q==(-2526.2,-2557.6):
                q=TARKHANOVO
            elif ref==716 and q==(-2421.8,2920.7):
                continue
            elif math.dist(p,q)>2.51:
                continue
            if q==anchors[-1] or q==end:
                continue
            if ref==922 and math.dist(q,VETERAN)<12:continue
            anchors.append(q);anchors_idx.append(j)
        anchors.append(end);anchors_idx.append(len(points)-1)
        path=[start];ways=[]
        for i,(a,b) in enumerate(zip(anchors,anchors[1:])):
            segment=points[anchors_idx[i]:anchors_idx[i+1]+1]
            if ref==716 and b==end:segment.extend([(-581.9,1338.9),(-541,1326.8),end])
            piece,ids=self.solve(a,b,segment)
            if len(ids)>2 and sum(math.dist(x,y) for x,y in zip(piece,piece[1:]))>max(210,math.dist(a,b)*2):
                print('Inspect detour',a,b,len(ids),set(ids))
            bus.append(path,piece)
            ways.extend(ids)
        return path,ways

    def solve(self,a,b,shape):
        route=sh.LineString(shape)
        queue=[(math.dist(a,b),0,a)];prev={a:None};cost={a:0}
        while queue:
            _,d,u=heappop(queue)
            if u==b:break
            if cost[u]<d:continue
            for v,i in self.adj[u]:
                length=math.dist(u,v)
                if d+length>=cost.get(v,math.inf):continue
                mid=sh.Point((u[0]+v[0])/2,(u[1]+v[1])/2)
                gap=route.distance(mid)
                weight=1+(min(140,gap)/18)**2
                if self.world['roads'][i]['type']=='service':weight+=.13
                trial=d+weight*length
                if trial>=cost.get(v,math.inf):continue
                cost[v]=trial
                prev[v]=(u,i)
                heappush(queue,(trial+math.dist(v,b),trial,v))
        if b not in prev:
            raise ValueError(f'No directed road from {a} to {b}')
        path=[b];ids=[]
        while prev[path[-1]]:
            p,i=prev[path[-1]]
            path.append(p);ids.append(i)
        return path[::-1],ids[::-1]


def match(world):
    source=routes()
    graph=StreetGraph(world)
    paths={}
    for rid,s in source.items():
        path,ways=graph.match(rid,s['points'])
        print(rid,len(path),round(sh.LineString(path).length),len(ways),'reversals',
              [b for a,b,c in zip(path,path[1:],path[2:]) if a==c])
        paths[rid]=dict(path=path,roads=ways,stations=s['stations'])
    bus.save(OUT/'matched.json',paths)


def main():
    world=json.loads((ROOT/'public/data/world.json').read_text())
    if '--reuse' not in sys.argv:
        match(world)
    graph=json.loads((OUT/'matched.json').read_text())
    shuttles.TURNS=TURNS
    data={}; additions={}
    for rid,s in graph.items():
        path=shuttles.prune([tuple(p) for p in s['path']])
        stations=[]
        for x,z,label,id in s['stations']:
            def distance(p):
                return math.dist((x,z),(p['x'],p['z']))
            stop=min(world['stops'],key=distance)
            source=(stop['x'],stop['z'])
            if distance(stop)>35 or id==830:
                source=(x,z)
            elif stop.get('name') and stop['name']!='Остановка' and id not in [1778,2099]:
                label=stop['name']
            q=bus.WAIT.get(source,source)
            q=shuttles.WAIT.get(q,q)
            pos=SHIFT.get(id,q)
            label=LABELS.get(id,label)
            stations.append([*pos,label])
            if source==(x,z) or math.dist(q,pos)>1.24:
                additions[id]=[*pos,*pos,label]
        data[int(rid)]=(path,stations)
    lines,extra=bus.build(world,data,LINES,TURNS)
    for line in lines:
        shuttles.CLEARANCE=CLEARANCE
        if line['ref']=='4-П':
            # Keep the seam outside the swept radius of the Veterans'
            # Gardens loop, including the return to the shared platform.
            p=line['path']
            line['path']=p[24:]+p[2:26]
        line['path']=shuttles.adjust_path(line['path'])
        print(line['ref'],len(line['path'])//2,len(line['platforms']))
    pads=[p for p in extra['pads'] if (p['x'],p['z']) not in bus.TURNS]
    print('turns',len(pads),'stops',len(additions))
    bus.save(OUT/'lines.json',lines)
    bus.save(OUT/'aprons.json',dict(source=world['sourceSha256'],stops=list(additions.values()),pads=pads))


if __name__=='__main__':
    main()
