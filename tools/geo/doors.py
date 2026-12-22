"""Snap mapped entrances to measured walls, then fit named tenants to doors."""

from collections import Counter, defaultdict
from math import hypot, cos, sin, pi, atan2
import shapely as sh
from osm_data import FRAME, OUTSIDE
from geometry import line

OUTDOOR = OUTSIDE | set('''racetrack fitness_station vehicle locomotive bird_hide camp_site grave_yard tank
                           boat castle ice_rink water_park playground trail_riding_station'''.split())
CAMPUS = set('''school kindergarten college hospital police fire_station prison place_of_worship
                university stadium sports_centre zoo resort monastery summer_camp government
                community_centre fuel marketplace station bus_station hotel courthouse'''.split())


def outdoor(p):
    return p['type'] in OUTDOOR or (p['type']=='place_of_worship' and
        (p['name']=='Купальня' or 'молельная роща' in p['name'].lower()))


def edges(poly):
    coords = list(poly.exterior.coords)
    side = 1 if poly.exterior.is_ccw else -1
    for (x,z),(qx,qz) in zip(coords,coords[1:]):
        dx,dz = qx-x,qz-z
        length = hypot(dx,dz)
        if length < 0.4:
            continue
        yield (x,z,dx/length,dz/length,length,side)


def candidates(point, walls, margin=0):
    px,pz = point.x,point.y
    for x,z,dx,dz,length,side in walls:
        if length <= 2*margin:
            continue
        t = min(length-margin,max(margin,(px-x)*dx+(pz-z)*dz))
        u,v = x+dx*t,z+dz*t
        yield hypot(u-px,v-pz), min(t,length-t), dict(x=round(u,3),z=round(v,3),nx=round(side*dz,6),nz=round(-side*dx,6))


def entry_point(d, distance=2):
    return sh.Point(d['x'] + distance*d['nx'], d['z'] + distance*d['nz'])


def separation(a,b):
    return hypot(a['x']-b['x'],a['z']-b['z'])


def match_mapped(raw, structures, index):
    count = 0
    for p, attrs in raw:
        options = []
        for j in index.query(p, predicate='dwithin',distance=.48):
            for d,margin,q in candidates(p,edges(index.geometries[j])):
                if d <= .48 and margin >= .12:
                    options.append((d,int(j),q))
        if not options:
            continue
        options.sort(key=lambda t:t[0])
        if len(options)>1 and options[1][1]!=options[0][1] and options[1][0]-options[0][0]<.08:
            continue
        _,i,q = options[0]
        structures[i].setdefault('porches',[]).append({**q,**attrs})
        count += 1
    return count


def assign(poi,index,buildings):
    point = sh.Point(poi['x'],poi['z'])
    kind = poi['type']
    threshold = 100 if kind in CAMPUS else 12
    candidates = []
    for value in index.query(point,predicate='dwithin',distance=threshold):
        j = int(value)
        b = buildings[j]
        poly = index.geometries[j]
        d = point.distance(poly)
        exact = poi.get('addr') and poi.get('addr') == b.get('addr')
        if b.get('estimated'):
            continue
        if not exact and d > 3 and b['type'] in ('house','apartments','residential','garage','garages','shed'):
            continue
        commercial = b['type'] in ('retail','commercial','office','public')
        if d > 0 and not exact and d > 8 and kind not in CAMPUS and not commercial:
            continue
        if d > 15 and not exact and kind in CAMPUS and b['type'] != kind and poly.area<100:
            continue
        cost = d
        if exact:
            cost -= 12
        if kind == b['type']:
            cost -= 25 if kind in CAMPUS else 3
        if kind in CAMPUS:
            cost += max(0,200-poly.area)*.12
        elif commercial and d < 1:
            cost -= 1
        candidates.append((cost, j))
    if candidates:
        return min(candidates)[1]


def attachments(extract, shapes, water):
    payload = extract.features
    buildings, pois = payload['buildings'],payload['pois']
    index = sh.STRtree(shapes)
    obstacles = sh.STRtree(shapes + water)
    street = sh.STRtree([line(r) for r in payload['roads'] if r['type'] not in ('path','track','steps')])
    count = match_mapped(extract.entrances, buildings, index)
    groups = defaultdict(list)
    unmatched = []
    for i,poi in enumerate(pois):
        if outdoor(poi):
            continue
        j = poi.get('building')
        if j is None:
            j = assign(poi,index,buildings)
        if j is None:
            unmatched.append(poi)
            continue
        poi['building'] = j
        groups[j].append(i)

    def usable(q):
        pt = entry_point(q)
        if not FRAME.contains(pt):
            return False
        probe = sh.LineString([entry_point(q, .72), entry_point(q, 2.55)])
        return not len(obstacles.query(probe, predicate='dwithin',distance=.55))

    def road_distance(q):
        p = entry_point(q)
        return p.distance(street.geometries[street.nearest(p)])

    for j,occupants in groups.items():
        b = buildings[j]
        walls = list(edges(shapes[j]))
        doors = []
        surveyed = [d for d in b.get('porches',[]) if d.get('type') in ('main','yes','shop','entrance') and usable(d)]
        # Anchor major tenants first, then share a lobby when separate signs
        # would collide. This also handles shopping centres with dozens of POIs.
        occupants.sort(key=lambda i: pois[i]['type'] not in ('mall','supermarket','cinema','hospital','university','theatre'))
        for i in occupants:
            poi = pois[i]
            p = sh.Point(poi['x'],poi['z'])
            best = min(doors,key=lambda d:separation(poi,d),default=None)
            if best and (len(doors)>=6 or separation(poi,best)<8 or pois[occupants[0]]['type']=='mall'):
                best['tenants'].append(i)
                continue
            def occupied(d):
                return any(separation(d,v)<7.8 for v in doors)
            options = []
            for d in surveyed:
                if not occupied(d):
                    options.append((separation(poi,d) - (15 if d['type']=='shop' else 8), {**d,'mapped':True}))
            if not options or (len(occupants)>1 and min(v[0] for v in options)>6):
                projections = sorted(candidates(p,walls,.95),key=lambda v:v[0])
                for distance,clearance,d in projections:
                    if distance>30 and options:
                        break
                    if options and distance > min(v[0] for v in options)+5:
                        break
                    if occupied(d) or any(separation(d,o)<3 for o in b.get('porches',[])) or not usable(d):
                        continue
                    options.append((distance + min(12,road_distance(d)*.24) + max(0,2.4-clearance),d))
            if options:
                door = min(options,key=lambda v:v[0])[1]
                doors.append(dict(**door,tenants=[i]))
            elif best:
                best['tenants'].append(i)
            else:
                for _,_,d in sorted(candidates(p,walls,.42),key=lambda v:v[0]):
                    if usable(d):
                        doors.append(dict(**d,tenants=[i]))
                        break
                else:
                    unmatched.append(poi)
        if doors:
            b['doors'] = doors
            if 'porches' in b:
                b['porches'] = [d for d in b['porches'] if not any(separation(d,q)<.4 for q in doors)]

    return dict(mapped=count, raw=len(extract.entrances),
                unmatched=len(unmatched),missingTypes=dict(Counter(p['type'] for p in unmatched)),
                named=sum(len(d['tenants']) for b in buildings for d in b.get('doors',[])),
                shared=sum(len(d['tenants'])>1 for b in buildings for d in b.get('doors',[])),
                entrances=sum(len(b.get('doors',[])) for b in buildings))


def add_kiosks(extract, shapes, water):
    # A number of kiosk nodes on pavements have no OSM building polygon.
    # Place small game pavilions nearby, never in the lane, on a platform,
    # in the water, or over an existing footprint. Mark all of them as estimates.
    from shapely.affinity import rotate
    from osm_data import poly_json
    payload = extract.features
    bs = payload['buildings']
    index = sh.STRtree(shapes)
    obstacles = sh.STRtree(shapes+water)
    roads = sh.STRtree([line(r) for r in payload['roads']])
    tracks = sh.STRtree([sh.LineString(zip(rail[::2],rail[1::2])) for rail in payload['rails']])
    added = []
    for p in payload['pois']:
        if outdoor(p) or p['type']=='place_of_worship':
            continue
        if assign(p,index,bs) is not None:
            continue
        point = sh.Point(p['x'],p['z'])
        wide = p['type'] in ('restaurant','car_repair','hostel','resort','doityourself','scaffolder')
        size = 5 if wide else 1.3 if p['type']=='kiosk' else 1.8
        j = roads.nearest(point)
        ls = roads.geometries[j]
        forward = ls.interpolate(min(ls.project(point)+2,ls.length))
        back = ls.interpolate(max(ls.project(point)-2,0))
        yaw = atan2(forward.y-back.y,forward.x-back.x)
        for radius in range(0, 20):
            count = 1 if radius == 0 else 12
            for i in range(count):
                x = point.x + radius * cos(yaw + 2*pi*i/count)
                z = point.y + radius * sin(yaw + 2*pi*i/count)
                q = sh.set_precision(rotate(sh.box(x-size,z-size*.8,x+size,z+size*.8),yaw,use_radians=True),.1)
                if not FRAME.contains(q) or any(t.distance(q)<2 for t in added):
                    continue
                if len(obstacles.query(q,predicate='dwithin',distance=1.4)):
                    continue
                if len(tracks.query(q,predicate='dwithin',distance=4)):
                    continue
                if any(roads.geometries[k].distance(q)<payload['roads'][k]['width']*.5+.35
                       for k in roads.query(q,predicate='dwithin',distance=16)):
                    continue
                p['building']=len(bs)
                bs.append(dict(**poly_json(q),type='commercial' if wide else 'kiosk',
                               estimated=True,name=p['name'],levels=1,h=3.6 if wide else 3.1))
                shapes.append(q)
                added.append(q)
                break
            else:
                continue
            break
    return len(added)
