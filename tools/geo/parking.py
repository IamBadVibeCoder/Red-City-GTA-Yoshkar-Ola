"""Estimate parking rows inside mapped lots away from roads and door paths."""
import json
import math
from pathlib import Path
import subprocess
import numpy as np
import shapely as sh
from shapely import affinity as af

ROOT=Path(__file__).resolve().parents[2]
WIDTH,DEPTH=2.84,5.78
AISLE=5.89
world=json.loads((ROOT/'public/data/world.json').read_text())
extras=json.loads(subprocess.check_output(['node',str(ROOT/'tools/geo/parking-features.mjs')]))

def ring(p): return list(zip(p[::2],p[1::2]))
def polygon(a):return sh.Polygon(ring(a['p']),[ring(h) for h in a.get('holes',[])])
def line(a):return sh.LineString(ring(a['p']))
def query(tree,p):
    return tree.geometries.take(tree.query(p,predicate='intersects'))

drives=[]
hard=[]
soft=[]
for a in world['roads']:
    d=line(a)
    if a.get('drive',a['width']>=3 and a['type'] not in ('footway','steps','pedestrian','path','cycleway')):
        drives.append(d)
        soft.append(d.buffer(a['width']/2+.583,quad_segs=3))
    else:hard.append(d.buffer(a['width']/2+.211,quad_segs=3))
for a in world['buildings']:hard.append(polygon(a).buffer(.719,quad_segs=2))
for a in world['areas']:
    if a['type']=='water':hard.append(polygon(a).buffer(.91))
for p in world['rails']:hard.append(sh.LineString(ring(p)).buffer(2.34,quad_segs=2))
for p in extras['paths']:
    if len(p)<2:continue
    hard.append(sh.LineString(p).buffer(1.256,quad_segs=2))
for r,*p in extras['fixed']:
    q=sh.Point(p) if len(p)==2 else sh.LineString(ring(p))
    hard.append(q.buffer(r+.481,quad_segs=2))
for a in world['benches']+world['trees']+world['stops']:hard.append(sh.Point(a['x'],a['z']).buffer(.961,quad_segs=3))
hard=sh.STRtree(hard)
soft=sh.STRtree(soft)
drives=sh.STRtree(drives)
def angle(p):
    def score(s):return math.dist(*s)
    q,r=max(zip(list(p.exterior.coords)[:-1],list(p.exterior.coords)[1:]),key=score)
    return math.atan2(r[1]-q[1],r[0]-q[0])%math.pi
def intervals(allowed,ul,start,yaw,x0,z0,site):
    group=[]
    for i,free in enumerate(np.r_[allowed,False]):
        if free:group.append(i)
        elif group:
            n=len(group)
            if n>=2:
                u=ul+WIDTH*(group[0]+n*.5)
                x=x0+u*math.cos(yaw)-start*math.sin(yaw)
                z=z0+u*math.sin(yaw)+start*math.cos(yaw)
                yield [site,round(x,3),round(z,3),round(yaw,7),n]
            group=[]
def plan(site,poly,theta,forbidden,pavement,streets):
    x,z=poly.centroid.coords[0]
    def local(q):return af.rotate(af.translate(q,-x,-z),-theta,(0,0),use_radians=True)
    plot=local(poly)
    l,t,r,b=plot.bounds
    height=b-t
    if height<DEPTH+.107 or r-l<2*WIDTH+.08:return []
    obstacle=sh.unary_union([local(g) for g in forbidden])
    lane=sh.unary_union([local(g) for g in pavement])
    free=plot.buffer(-.048).difference(obstacle).difference(lane)
    approach=plot.buffer(.27).union(lane).difference(obstacle)
    sh.prepare(free);sh.prepare(approach)
    # Try rows parallel to service aisles and both edges of an irregular lot.
    starts=[]
    for road in streets:
        coords=list(local(road).coords)
        for (u,v),(q,w) in zip(coords,coords[1:]):
            if abs(q-u)<6 or abs(w-v)>abs(q-u)*.13 or min(q,u)>r or max(q,u)<l:continue
            for sign in (-1,1):
                for shift in (3.17,4.27):
                    starts.append(((w+v)*.5+sign*shift,sign))
    for k in range(math.ceil(height/(2*DEPTH+AISLE))):
        for v,sign in [(t+.135,1),(b-.135,-1)]:
            v+=sign*k*(2*DEPTH+AISLE+.29)
            starts.extend([(v+sign*DEPTH,-sign),(v+sign*(DEPTH+AISLE),sign)])
    for sign in (-1,1):starts.append(((t+b)*.5+sign*.109,sign))
    count=math.floor((r-l-.12)/WIDTH)
    if count<2:return []
    ul=(l+r-count*WIDTH)/2
    q=ul+np.arange(count)*WIDTH
    layouts=[]
    for y,sign in starts:
        v=y+sign*DEPTH
        if min(v,y)<t or max(v,y)>b:continue
        slots=sh.box(q,min(v,y),q+WIDTH,max(v,y))
        ok=sh.contains(free,slots)
        if sum(ok)<2:continue
        # The vehicle reverses or drives forward into this reserved aisle.
        a=y-sign*(AISLE-.11)
        reach=sh.box(q+.104,min(y,a),q+WIDTH-.104,max(y,a))
        ok &= sh.contains(approach,reach)
        # Keep a transverse lane at least every 31.24 m.
        run=0
        for i in range(len(ok)):
            run=run+1 if ok[i] else 0
            if run>11:ok[i:i+2]=False;run=0
        if sum(ok)>=2:layouts.append((ok,slots,reach,(y+v)*.5,sign))
    taken=sh.Polygon();waiting=sh.Polygon(); rows=[]
    for ok,slots,reach,v,sign in sorted(layouts,key=lambda row:-sum(row[0])):
        ok &= ~sh.intersects(taken,slots)&~sh.intersects(waiting,slots)&~sh.intersects(taken,reach)
        if sum(ok)<2:continue
        found=list(intervals(ok,ul,v,theta,x,z,site))
        if not found:continue
        for item in found:
            if sign<0:item[3]=round(theta-math.pi,7)
        rows+=found
        taken=sh.union(taken,sh.unary_union(slots[ok]))
        waiting=sh.union(waiting,sh.unary_union(reach[ok]))
    return rows

rows=[]
for i,p in enumerate(world['areas']):
    if p['type']!='parking':continue
    poly=polygon(p)
    if poly.area<46:continue
    window=poly.buffer(6)
    bad=query(hard,window)
    lanes=query(soft,window)
    streets=query(drives,window)
    if not len(streets):continue
    axes=[angle(poly),angle(poly.minimum_rotated_rectangle)]
    if abs(math.sin(axes[1]-axes[0]))<.042:axes.pop()
    if poly.area>300:axes.append((axes[0]+math.pi*.5)%math.pi)
    results=[plan(i,poly,axis,bad,lanes,streets) for axis in axes]
    rows.extend(max(results,key=lambda a:sum(r[-1] for r in a)))
# OSM can describe a single lot with both an area and a multipolygon.
rows=list({tuple(row[1:]):row for row in rows}.values())
dest=ROOT/'src/geo/parking.json'
dest.write_text(json.dumps(rows,separators=(',',':'))+'\n')
print(f'{len(rows)} rows, {sum(r[-1] for r in rows)} bays in {len(set(r[0] for r in rows))} lots')
