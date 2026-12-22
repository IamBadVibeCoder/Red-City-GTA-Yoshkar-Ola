"""Generate variable landward offsets, in centimetres, for river and pond banks.
Run from the root of red-city with Python 3 and Shapely 2.2 before coasts.mjs.
The water line is fixed. Keep roads, buildings and mapped trees on flat terrain.
"""
from pathlib import Path
from math import hypot, ceil, sin, cos
from collections import Counter
import json
from shapely import STRtree, Point, LineString, Polygon, make_valid

world=json.loads(Path('public/data/world.json').read_bytes())
def points(p):
    return list(zip(p[::2],p[1::2]))
def geom(a):
    s=Polygon(points(a['p']),[points(r) for r in a.get('holes',[])])
    return s if s.is_valid else make_valid(s)
water={i:geom(a) for i,a in enumerate(world['areas']) if a['type']=='water'}
lake=STRtree(list(water.values()))
barriers=[geom(a) for a in world['buildings']]
barriers.extend(geom(a) for a in world['areas'] if a['type'] in ['parking','industrial','pitch','playground'])
for r in world['roads']:
    if r.get('bridge') or len(r['p'])<4:continue
    # render/land.js adds 1.73 m of paving on either side of these roads.
    # Include the whole slab, including its 24 cm extension at a junction.
    hard=r.get('passage') or r.get('surface') not in ('earth','gravel')
    drive=r.get('drive',r['type'] not in ('footway','pedestrian','steps','cycleway','path','bridleway','construction'))
    pavement=hard and drive and r['width']>4 and r['type'] not in ('service','track')
    guard=1.8 if pavement else .53
    barriers.append(LineString(points(r['p'])).buffer(r['width']*.5+guard,quad_segs=2))
for name in ['trees','lights','benches','stops','pois']:
    barriers.extend(Point(t['x'],t['z']).buffer(.85,quad_segs=2) for t in world.get(name,[]))
fixed=STRtree(barriers)
sand=STRtree([geom(a) for a in world['areas'] if a['type']=='sand'])
def near(tree,p,r=0):
    return len(tree.query(p,predicate='dwithin',distance=r))>0
def direction(a,b):
    x=b[0]-a[0];z=b[1]-a[1]
    d=hypot(x,z) or 1
    return x/d,z/d
def add(a,u,d):
    return (a[0]+u[0]*d,a[1]+u[1]*d)
def kind(city,e,x,z,normal):
    # The Brugean frontage and curved Patriarch Square apron have their
    # own surveyed upper and lower profiles in src/geo/quay.js.
    if city and 221<=e<238:return 3
    if near(lake,Point(x+normal[0]*.15,z+normal[1]*.15)):return 4
    if near(sand,Point(x,z),8.7):return 2
    if city and (204<=e<216 or 219<=e<255 or 281<=e<308 or 320<=e<327):return 1
    return 0
profiles=[]
def bank(i,p,hole):
    raw=points(p)
    city=not hole and (1288.9,-243.9) in raw and (998.8,-267.4) in raw
    if city:assert raw[221]==(1137.3,140.4) and raw[238]==(998.8,-267.4)
    outline=[];normals=[];flags=[]
    sign=(-1 if Polygon(raw).exterior.is_ccw else 1)*(-1 if hole else 1)
    for e,a in enumerate(raw):
        b=raw[(e+1)%len(raw)]
        u=direction(a,b)
        n=(-u[1]*sign,u[0]*sign)
        count=max(1,ceil(hypot(a[0]-b[0],a[1]-b[1])/19))
        for t in range(count):
            x=a[0]+(b[0]-a[0])*t/count
            z=a[1]+(b[1]-a[1])*t/count
            outline.append((x,z));normals.append(n)
            flags.append(kind(city,e,x+(b[0]-a[0])*.5/count,z+(b[1]-a[1])*.5/count,n))
    offsets=[]
    for j,a in enumerate(outline):
        prev=outline[j-1];nxt=outline[(j+1)%len(outline)]
        nx,nz=normals[j];px,pz=normals[j-1]
        width=(6.3+1.15*sin(a[0]*.081)+.71*cos(a[1]*.131)) if flags[j]==0 else 8.6 if flags[j]==2 else 6.78
        if flags[j] in (3,4) or flags[j-1] in (3,4):
            offsets.append([0,0]);continue
        if nx*px+nz*pz<-.15:width=min(width,1.15)
        u=direction((0,0),(nx+px,nz+pz))
        # Never stretch a sharp corner past a neighbouring inlet.
        while width>.19:
            end=add(a,u,width)
            if near(lake,LineString([add(a,u,.065),end])) or near(fixed,LineString([a,end]),.21):
                width*=.74
            else:break
        else:width=0
        offsets.append([round(u[0]*width*100),round(u[1]*width*100)])
    def rim(k):
        q=outline[k];d=offsets[k]
        return (q[0]+d[0]*.01,q[1]+d[1]*.01)
    # Reject folds in the offset or excessively wide strip pieces, using
    # the whole slope footprint against protected streets, not just vertices.
    for j,a in enumerate(outline):
        b=outline[j-1]
        while any(offsets[j]) or any(offsets[j-1]):
            quad=Polygon((a,b,rim(j-1),rim(j)))
            if quad.is_valid and not near(fixed,quad,.065) and not near(lake,LineString((rim(j-1),rim(j))).interpolate(.5,normalized=True)):break
            for k in (j-1,j):
                offsets[k]=[int(d*.72) if abs(d)>9 else 0 for d in offsets[k]]
    # Very tight mouths: retract the particular section crossing another
    # vertex. Keep the rest of the water body at its intended width.
    segments=[LineString([rim(j-1),rim(j)]) for j in range(len(outline))]
    for repeat in range(10):
        tree=STRtree(segments)
        x,y=tree.query(segments,predicate='crosses')
        if not len(x):break
        for j in set(x):
            for k in (j-1,j):offsets[k]=[int(v*.41) for v in offsets[k]]
        segments=[LineString([rim(j-1),rim(j)]) for j in range(len(outline))]
    if not Polygon([rim(j) for j in range(len(outline))]).is_valid:
        offsets=[[0,0] for _ in outline]
    result=[v for j,(x,z) in enumerate(offsets) for v in (x,z,flags[j])]
    profiles.append((outline,result))
    return result
data={}
for i in water:
    a=world['areas'][i]
    data[i]=[bank(i,a['p'],False)]+[bank(i,p,True) for p in a.get('holes',[])]
# Separate neighbouring pond and river slopes across narrow strips of
# dry land. Water polygons must not cut across each other's newly raised rim.
for iteration in range(24):
    owners=[];quads=[]
    for index,(outline,profile) in enumerate(profiles):
        def top(j):
            x,z=outline[j]
            return x+profile[3*j]*.01,z+profile[3*j+1]*.01
        for j,q in enumerate(outline):
            if profile[3*j+2]>=3:continue
            k=(j+1)%len(outline)
            geom=Polygon((q,outline[k],top(k),top(j)))
            if geom.area<1e-10:continue
            owners.append((index,j,k))
            quads.append(geom if geom.is_valid else make_valid(geom))
    tree=STRtree(quads)
    first,second=tree.query(quads,predicate='intersects')
    shrink=set()
    for x,y in zip(first,second):
        if x>=y:continue
        i,j,k=owners[x]
        m,n,o=owners[y]
        if i==m and (k==n or j==o):continue
        if quads[x].intersection(quads[y]).area<1e-7:continue
        shrink.update([(i,j),(i,k),(m,n),(m,o)])
    if not shrink:break
    print('Retraction',iteration,len(shrink),flush=True)
    for i,j in shrink:
        row=profiles[i][1]
        for k in (3*j,3*j+1):
            row[k]=int(row[k]*.78) if abs(row[k])>=13 and iteration<18 else 0
else:raise RuntimeError('Overlapping profiles')
rows=[tuple(row[j:j+3]) for area in data.values() for row in area for j in range(0,len(row),3)]
print('Profiles',len(data),'sections',Counter(t for x,z,t in rows),'over 3 m',sum(hypot(x,z)>=300 for x,z,t in rows))
Path('src/geo/foreshore.json').write_text(json.dumps(data,separators=(',',':')))
