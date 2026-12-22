"""Reconcile OSM building outlines with traversable paths and water."""

from collections import defaultdict
import csv
import re
import shapely as sh
from shapely.ops import substring
from osm_data import flat, FRAME, FOOT, addr, name, num, polygons, poly_json, project, rounded

RESIDENTIAL = {'yes','house','detached','residential','dormitory','apartments','terrace'}
CIVIC = {'church','university','college','mosque','school','office','hospital','public','hotel'}
UPRIGHT = {'church','cathedral','chapel','mosque'}


def line(row):
    return sh.LineString(zip(row['p'][::2], row['p'][1::2]))


def walls(poly, tags):
    kind = tags['building']
    metres = num(tags.get('height') or tags.get('building:height'))
    if not 1.5 <= metres <= 135:
        metres = 0
    levels = num(tags.get('building:levels'))
    if not 1 <= levels <= 35:
        if metres:
            levels = round(metres / 3.2)
        elif kind in ('residential', 'dormitory', 'apartments') and poly.area > 260:
            levels = 5
        elif kind in UPRIGHT:
            levels = 5
        elif kind in CIVIC:
            levels = 3
        elif kind in ('retail','commercial','industrial','kindergarten','warehouse'):
            levels = 1 if poly.area < 200 else 2
        elif kind == 'yes' and poly.area > 400:
            levels = 3 if addr(tags) and not tags.get('shop') else 2
        else:
            levels = 1
    levels = max(1, round(levels))
    if not metres:
        metres = 3.10 * levels + .55
        if levels == 1 and kind in ('shed','garages','garage'):
            metres = 2.85
    result = dict(type=kind, levels=levels, h=rounded(metres))
    if tags.get('amenity') == 'shelter' and levels == 1 and not tags.get('shop'):
        result['openShelter'] = True
    values = dict(addr=addr(tags), name=name(tags), material=tags.get('building:material'),
                  color=tags.get('building:colour') or tags.get('colour'),
                  roof=tags.get('roof:colour'), roofShape=tags.get('roof:shape'))
    result.update((k,v) for k,v in values.items() if v)
    return result


def theme_part(poly, t):
    floor = num(t.get('min_height')) or 3.1 * num(t.get('building:min_level'))
    height = num(t.get('height'))
    levels = num(t.get('building:levels'))
    if height <= 0 and levels <= 0:
        return
    shape = t.get('roof:shape')
    cap = num(t.get('roof:height')) or num(t.get('roof:levels')) * 3.1
    if not cap and shape in ('pyramidal','gabled','onion','dome','hipped','conical'):
        cap = min(max(poly.area ** .5 * .55, 1.2), 9)
    top = max(floor, height - cap if height else levels * 3.1)
    if top + cap <= floor + .05 or top + cap > 135:
        return
    row = {**poly_json(poly), 'base':rounded(floor), 'h':rounded(top)}
    if cap > 0:
        row['roofHeight'] = rounded(cap)
    for k,v in [('roofShape',shape),('roof',t.get('roof:colour')),('color',t.get('building:colour'))]:
        if v:
            row[k] = v
    return row


def add_parts(parts, shapes, buildings):
    index = sh.STRtree(shapes)
    for poly, tags in parts:
        info = theme_part(poly, tags)
        if not info:
            continue
        choices = [(poly.intersection(shapes[j]).area,j) for j in index.query(poly)]
        if not choices:
            continue
        size, j = max(choices)
        if size < 0.3 * poly.area:
            continue
        buildings[j].setdefault('parts', []).append(info)
    for b in buildings:
        # The main footprint encloses towers of very different heights.
        # Only extrude the plinth below the individual wings on this square.
        if b.get('parts') and b.get('addr') in ('Царьградский проспект, 37', 'Царьградский проспект, 35'):
            b['h'] = 6.2


def match_housing(csv_path, records, shapes):
    if not csv_path:
        return 0
    def normalized(text):
        text = re.sub(r'\b(ул|улица|проспект|пр-кт|просп|переулок|пер|проезд|пр-д|площадь|пл|бульвар|б-р|шоссе|ш|набережная|наб)\b', '', text.lower())
        return re.sub(r'\W', '', text.replace('ё','е'))
    index = defaultdict(list)
    for i,b in enumerate(records):
        if b.get('addr') and b['type'] in RESIDENTIAL:
            street, house = b['addr'].rsplit(', ', 1)
            index[normalized(street), normalized(house)].append(i)
    results = {}
    with open(csv_path, newline='', encoding='utf-8-sig') as file:
        for record in csv.DictReader(file,delimiter=';'):
            if record['region_oktmo'] != '88000000' or record['life_cycle_stage'] != 'Эксплуатация' or record['qc_geo'] != 'Точные координаты':
                continue
            key = re.search(r', ([^,]+), д\. (.+)$',record['full_address'])
            if not key:
                continue
            point = sh.Point(*project(float(record['longitude']),float(record['latitude'])))
            matches = [i for i in index.get((normalized(key[1]),normalized(key[2])),[]) if point.distance(shapes[i]) < 15]
            if len(matches) != 1:
                continue
            i = matches[0]
            info = {}
            year = record['building_year'] or record['comissioning_year']
            if year.isdigit() and 1750 < int(year) <= 2026:
                info['year'] = int(year)
            categories = {'brick':'кирпич','panel':'панел','wood':'деревянн|брев|бруса','concrete':'монолит'}
            groups = [k for k,pat in categories.items() if re.search(pat, record['internal_walls_type'].lower())]
            if len(groups) == 1:
                info['structure'] = groups[0]
            results[i] = info if results.get(i, info) == info else None
    for i,item in results.items():
        if item:
            records[i].update(item)
    return sum(bool(item) for item in results.values())


def streets(extract):
    areas = extract.surfaces
    water = [p for p,t in areas if t['type'] == 'water']
    idx = sh.STRtree(water)
    structures = sh.STRtree([p for p,_ in extract.structures])
    cuts, output = [], []
    for road in extract.features['roads']:
        ls = line(road)
        if road.get('passage'):
            width = max(road['width'], 2 if road['type'] in FOOT else 3.8)
            cuts.append(ls.buffer(width / 2 + .12, cap_style='square', join_style='mitre'))
        elif road.get('drive', True) and len(structures.query(ls, predicate='dwithin',distance=1.38)):
            # An OSM driveway may cross its own gatehouse even without a
            # building_passage tag. Keep the centreline clear for the player.
            cuts.append(ls.buffer(1.47, cap_style='round', join_style='mitre', quad_segs=3))
        # Where the PBF has no bridge tag, infer only a local deck rather than
        # marking an entire kilometre-long way when its edge clips a lake.
        waters = idx.query(ls, predicate='dwithin',distance=1.2)
        if road.get('bridge') or not len(waters):
            output.append(road)
            continue
        overlap = ls.intersection(sh.union_all([water[j] for j in waters]).buffer(1.35))
        intervals = []
        for piece in sh.get_parts(overlap):
            if piece.geom_type != 'LineString':
                continue
            start,end = sorted([ls.project(sh.Point(piece.coords[i])) for i in [0,-1]])
            intervals.append((max(0,start-.8),min(ls.length,end+.8)))
        def section(a,b,bridge=False):
            if b-a < .05:
                return
            part = sh.set_precision(substring(ls,a,b),.1)
            if part.geom_type!='LineString' or part.is_empty:
                return
            row = {**road, 'p':flat(part)}
            if bridge:
                row.update(bridge=True,inferredBridge=True)
            output.append(row)
        spans=[]
        for a,b in sorted(intervals):
            if spans and a <= spans[-1][1]+.5:
                spans[-1][1] = max(spans[-1][1],b)
            else:
                spans.append([a,b])
        pos = 0
        for a,b in spans:
            section(pos,a)
            section(a,b,True)
            pos = b
        section(pos,ls.length)
    extract.features['roads'] = output
    return water, cuts


def outlines(extract, cuts):
    index = sh.STRtree(cuts)
    shapes, records = [], []
    for poly, tags in extract.structures:
        item = walls(poly, tags)
        intersect = index.query(poly, predicate='intersects')
        if not len(intersect):
            shapes.append(poly)
            records.append({**item, **poly_json(poly)})
            continue
        mask = sh.union_all([cuts[i] for i in intersect], grid_size=.1)
        result = sorted(polygons(sh.difference(poly, mask, grid_size=.1), 2), key=lambda p:-p.area)
        if not result:
            # Roofed drive-through or car wash over the entire street.
            continue
        spans = []
        if item['h'] > 4 and len(result) > 1:
            for span in polygons(sh.intersection(poly,mask,grid_size=.1), 1):
                spans.append(dict(**poly_json(span), base=3.8, h=item['h']))
        for i,chunk in enumerate(result):
            shapes.append(chunk)
            records.append({**item, **poly_json(chunk)})
            if i == 0 and spans:
                records[-1]['spans'] = spans
    address_hints = defaultdict(set)
    index = sh.STRtree(shapes)
    for point,address in extract.addresses:
        candidates = index.query(point, predicate='within')
        if len(candidates)==1:
            address_hints[candidates[0]].add(address)
    for j,hints in address_hints.items():
        if len(hints)==1:
            records[j].setdefault('addr',hints.pop())
    add_parts(extract.parts, shapes, records)
    extract.features['buildings'] = records
    return shapes


def waterfront(extract, water):
    # A public promenade bounded by the OSM shoreline, Tsargradsky parking
    # court and the Voskresensky pedestrian approach. This paving is inferred.
    clip = sh.box(445, -810, 1540, 675)
    river = sh.union_all([p.intersection(clip) for p in water if clip.intersects(p) and p.area > 5000])
    plaza = sh.Polygon([(937,-327),(959,-386),(991,-375),(1057,-343),(1104,-327),
                        (1119,-359),(1172,-342),(1184,-310),(1315,-259),(1307,-237),
                        (1187,-278),(1107,-195),(1014,-213),(947,-280)])
    paving = plaza.difference(river)
    for part in polygons(sh.set_precision(paving,.1), 100):
        extract.surfaces.append((part, {'type':'square','name':'Патриаршая площадь'}))
    strips = []
    for r in extract.features['roads']:
        if 'набережная' not in r.get('name','').lower() or r.get('bridge'):
            continue
        if r['type'] not in FOOT:
            continue
        strips.append(line(r).buffer(max(3.1, r['width']/2),join_style='mitre'))
    for part in polygons(sh.set_precision(sh.union_all(strips).difference(river).simplify(.22),.1), 18):
        extract.surfaces.append((part, {'type':'square','name':'Набережная'}))
    extract.features['areas'] = [{**t,**poly_json(shape)} for shape,t in extract.surfaces]
