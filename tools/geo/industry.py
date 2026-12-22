"""Estimate garage and workyard facades without editing building outlines.

A gate can only face open space, preferably toward a parallel service road.
The mask describes visual treatment. It never grants access or changes the
collision hull, OSM coordinates, store assignments or navigation graph.
"""
from collections import Counter
import hashlib
import json
import math
from pathlib import Path
import subprocess
import sys
import tempfile

import osmium
import shapely as sh

from osm_data import project, BBOX, FRAME

ROOT = Path(__file__).resolve().parents[2]


def workzones(pbf):
    factory = osmium.geom.WKBFactory()
    with tempfile.TemporaryDirectory() as work:
        source = Path(work)/'districts.osm.pbf'
        subprocess.run(['osmium', 'extract', '--bbox', ','.join(map(str,BBOX.bounds)),
                        '--strategy=smart', str(pbf), '-o', str(source)], check=True)
        for obj in osmium.FileProcessor(str(source)).with_areas():
            if not obj.is_area():
                continue
            t = obj.tags.get('landuse')
            if t not in ('garages', 'industrial'):
                continue
            poly = sh.transform(sh.from_wkb(factory.create_multipolygon(obj)),
                                project, interleaved=False)
            if FRAME.intersects(poly):
                yield t, obj.orig_id(), poly, obj.tags.get('name')


def edges(shape, sheds, streets, walls):
    points = list(shape.exterior.coords)
    candidates = []
    limit = 2.71 if sheds else 5.41
    for i, (a, b) in enumerate(zip(points, points[1:])):
        span = math.dist(a, b)
        if span < limit:
            continue
        tx, tz = (b[0]-a[0])/span, (b[1]-a[1])/span
        nx, nz = -tz, tx
        x, z = (a[0]+b[0])*.5, (a[1]+b[1])*.5
        # A visual module can have several bays. Test the quarters as well
        # as the midpoint on long walls. Avoid the back of a neighbouring row.
        offsets = (-.33, 0, .33) if span >= 9 else (0,)
        clear = 0
        for u in offsets:
            p = sh.Point(x+u*span*tx+nx*1.72, z+u*span*tz+nz*1.72)
            if not len(walls.query(p, predicate='dwithin', distance=1.36)):
                clear += 1
        if clear <= len(offsets)/2:
            continue
        midpoint = sh.Point(x+nx*4, z+nz*4)
        sampled = streets.geometries[streets.nearest(midpoint)]
        near = sampled.interpolate(sampled.project(midpoint))
        d = math.hypot(near.x-x, near.y-z)
        facing = ((near.x-x)*nx+(near.y-z)*nz) / max(.1, d)
        attraction = max(0, facing)/(1+.088*d)
        score = attraction + min(span, 50)*.0042 + .09*clear/len(offsets)
        candidates.append((score, i, span, nx, nz))
    return sorted(candidates, reverse=True)


def fronts(shape, rows, streets, walls):
    possible = edges(shape, rows, streets, walls)
    if not possible:
        return []
    if not rows:
        # Keep windows on the other walls and use one line of loading bays.
        return [possible[0][1]]
    outline = list(shape.minimum_rotated_rectangle.exterior.coords)
    width, length = sorted(math.dist(a,b) for a,b in zip(outline,outline[1:3]))
    if length < 9.5:
        return [max(possible,key=lambda a:a[0]-.078*abs(a[2]-width))[1]]
    if width > 9.72:
        # Most 12 m deep cooperatives have two rows, back to back.
        min_span = min(23.7, width*1.27) if length > width*2.2 else min(10.43, length*.6)
        sides = [i for _,i,span,_,_ in possible if span >= min_span]
        return sides or [possible[0][1]]
    # Single-depth rows should show shutters on one side only.
    long = [e for e in possible if e[2] >= min(9.3,length*.64)] or possible[:1]
    nx, nz = long[0][3:]
    return [i for _,i,_,x,z in long if x*nx+z*nz > .91]


def label_site(shape, mask, streets, walls):
    """Choose one blank exterior wall near the edge of a named cooperative."""
    for score, idx, span, nx, nz in edges(shape, True, streets, walls):
        if idx in mask or span < 3.25:
            continue
        a, b = shape.exterior.coords[idx:idx+2]
        x, z = (a[0]+b[0])*.5, (a[1]+b[1])*.5
        ray = sh.LineString([(x+nx*.65,z+nz*.65), (x+nx*5,z+nz*5)])
        if len(walls.query(ray, predicate='dwithin', distance=.45)):
            continue
        distance = streets.geometries[streets.nearest(ray)].distance(ray)
        yield score - distance*.021, idx


def build(pbf):
    world = json.loads((ROOT/'public/data/world.json').read_text())
    with pbf.open('rb') as file:
        if world['sourceSha256'] != hashlib.file_digest(file,'sha256').hexdigest():
            raise ValueError('Use the PBF corresponding to the game map.')
    zones = list(workzones(pbf))
    index = sh.STRtree([p[2] for p in zones])
    print('OSM zones',Counter(z[0] for z in zones),flush=True)
    records = world['buildings']
    coords = lambda obj: list(zip(obj['p'][::2],obj['p'][1::2]))
    hulls = [sh.Polygon(coords(b)) for b in records]
    walls = sh.STRtree(hulls)
    streets = sh.STRtree([sh.LineString(coords(r)) for r in world['roads']
                          if r.get('drive', True) and r['type']!='track'])
    primary = sh.STRtree([sh.LineString(coords(r)) for r in world['roads']
                          if r['type'] in ('residential','secondary','tertiary',
                                           'primary','unclassified')])
    items = []
    labels = {}
    for i, (b, shape) in enumerate(zip(records, hulls)):
        # Public motor dealerships at Stroiteley 110 and 110B and the
        # F5 reception at Chekhova 10 are added after the base OSM import.
        if (i in (7982, 10186, 12848) or b.get('doors') or b.get('spans') or b.get('porches') or b.get('parts')
                or b.get('year') or b.get('openShelter') or b.get('base') or b['h'] < 2.35):
            continue
        group = sorted(index.query(shape.centroid, predicate='within'),
                       key=lambda k: zones[k][0])
        kind, parent = zones[group[0]][:2] if group else ('', i)
        t = b['type']
        garage = (t in ('garages','garage') or
                  t=='yes' and kind=='garages' and b['levels']==1)
        works = (t in ('industrial','hangar','warehouse','factory','manufacture','depot') or
                 t=='yes' and kind=='industrial' and shape.area>=62 and b['levels']<=3)
        if not (garage or works):
            continue
        mask = fronts(shape, garage, streets, walls)
        # One palette per estate, plus deterministic bay-by-bay variation.
        palette = (parent*31+parent//177)%12
        mode = 1 if garage else 2
        items.append([i, mode, palette, *mask])
        if garage and kind == 'garages':
            title = zones[group[0]][3]
            if not title:
                continue
            title = (title.replace('Гаражно-строительный кооператив', 'ГСК')
                          .replace('Гаражный кооператив', 'ГК'))
            for score, wall in label_site(shape, mask, primary, walls):
                if parent not in labels or labels[parent][0] < score:
                    labels[parent] = score, i, wall, title
    print('Profiles', Counter(r[1] for r in items), 'blank', sum(len(r)==3 for r in items))
    boards = sorted(row[1:] for row in labels.values())
    print('Garage signs', len(boards))
    output = dict(source=world['sourceSha256'], rows=items, boards=boards)
    (ROOT/'src/geo/workzones.json').write_text(json.dumps(output,separators=(',',':'))+'\n')


if __name__ == '__main__':
    build(Path(sys.argv[1]))
