"""Two off-sheet highway turns and clearance for vehicles at the road ends.

Use the same uncut PBF as the base map. Clip only the extensions. Retain
the quantised ends of the original ways, as other game layers refer to
those vertices and segment numbers. No public image assets are needed.
"""
import argparse
import hashlib
import json
from pathlib import Path

import osmium
import shapely as sh
from shapely.geometry.polygon import orient

from osm_data import project, road_info

root = Path(__file__).resolve().parents[2]
north = (17231, -11652, 17616, -11500)
south = (6630, 11500, 7250, 12075)
forest = {129786715, 129786740, 47040395, 47040397, 52437156, 52437171, 53588296}
# The two cut highway pairs rejoin the sheet at the same first vertices.
# Stop on the far side of the U, without adding two new isolated tails.
connectors = {
    114969825: (15656, 'end', (17564, -11589.3)),
    108942851: (15127, 'start', (17555.3, -11608.9)),
    1573422046: (92674, 'start', (17334.2, -11508.9)),
    184342428: (26193, 'end', (7102, 11997.9)),
    1123084970: (68163, 'start', (7140.9, 11980.1)),
    184342435: (26194, 'start', (6925.9, 11526.8)),
    988534309: (62754, 'start', (6925.9, 11526.8)),
    802801229: (54214, 'end', (6845.8, 11681.1)),
    802801230: (54215, 'start', (6905.9, 11737.8)),
}
additional = [114969816, 124189866, 184342439, 988534310, 802801228,
              802801231, 802801232, 289800842, 802801226]


def flat(points):
    return [int(c) if c.is_integer() else c for p in points for c in (round(float(v), 1) for v in p)]


class Select(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.ways = {}
        self.ids = set(connectors) | set(additional) | forest

    def way(self, w):
        if w.id not in self.ids:
            return
        coords = [tuple(round(c, 1) for c in project(n.location.lon, n.location.lat)) for n in w.nodes]
        self.ways[w.id] = (dict(w.tags), coords)


def build(pbf, world):
    source = hashlib.sha256(pbf.read_bytes()).hexdigest()
    if source != world['sourceSha256']:
        raise ValueError('Different source from public/data/world.json')
    select = Select()
    select.apply_file(str(pbf), locations=True)
    assert select.ids == set(select.ways)
    core = sh.Polygon(list(zip(world['bounds'][::2], world['bounds'][1::2])))
    x0, z0, x1, z1 = core.bounds
    zones = [sh.box(*north), sh.box(*south)]
    expanded = sh.union_all(zones)
    # Reserve 18 m of unbuilt ground past each terminal point. A long
    # wheelbase can line up with the end of the road before stopping.
    ends, segments = [], []
    for r in world['roads']:
        points = list(zip(r['p'][::2], r['p'][1::2]))
        for a, b in zip(points, points[1:]):
            if a == b:
                continue
            index = len(segments)
            segments.append((a, b))
            if not r.get('drive', r['width'] >= 3 and r['type'] not in
                         ('footway', 'pedestrian', 'steps', 'cycleway', 'path', 'bridleway', 'construction')):
                continue
            for sign, p in ((-1, a), (1, b)):
                if expanded.covers(sh.Point(p)):
                    continue
                x, z = p
                margin = 19 + int(r['width'] * .5)
                if x in (x0, x1):
                    zones.append(sh.box(x if x == x1 else x - 18, round(z) - margin,
                                        x if x == x0 else x + 18, round(z) + margin))
                elif z in (z0, z1):
                    zones.append(sh.box(round(x) - margin, z if z == z1 else z - 18,
                                        round(x) + margin, z if z == z0 else z + 18))
                else:
                    continue
                ends.append([index, sign])
    boundary = sh.union_all([core] + zones).simplify(.001)
    assert boundary.geom_type == 'Polygon' and not boundary.interiors
    ribbons = sh.union_all(zones).simplify(.001)
    rects = []
    for polygon in sh.get_parts(ribbons):
        assert polygon.equals(sh.box(*polygon.bounds))
        rects.append([int(q) for q in polygon.bounds])
    lines = []
    woods = []
    for osm_id in [*connectors, *additional, *sorted(forest)]:
        tags, pts = select.ways[osm_id]
        if osm_id in forest:
            poly = sh.make_valid(sh.Polygon(pts)).intersection(expanded)
            for piece in sh.get_parts(poly):
                if piece.area >= 4:
                    woods.append(dict(type='forest', osm=osm_id, p=flat(piece.exterior.coords[:-1])))
            continue
        shape = sh.LineString(pts)
        if osm_id in connectors:
            index, end, stop = connectors[osm_id]
            start = end == 'start'
            join = segments[index][0 if start else 1]
            assert shape.distance(sh.Point(join)) < .16
            stop_index = pts.index(stop)
            a, b = sh.line_locate_point(shape, sh.Point(join)), sh.line_locate_point(shape, sh.Point(stop))
            arc = [stop] if start else [join]
            if start:
                assert a > b
                seq = pts[stop_index + 1:]
            else:
                assert b > a
                seq = pts[:stop_index]
            arc.extend(v for v in seq if min(a, b) < sh.line_locate_point(shape, sh.Point(v)) < max(a, b))
            arc.append(join if start else stop)
            pieces = [sh.LineString(arc)]
        else:
            pieces = sh.get_parts(shape.intersection(sh.box(6648, -11634, 17600, 12057)))
        for piece in pieces:
            if piece.length < 1:
                continue
            r = road_info(tags)
            if osm_id in (114969816, 1573422046):
                r.update(width=6.7, speed=20)
            elif osm_id == 184342439:
                r.update(speed=20)
            elif osm_id == 124189866:
                r.update(ref=tags['ref'], terminal=-1)
            elif osm_id == 802801231:
                r.update(terminal=1)
            if osm_id in (802801226, 289800842):
                r.update(drive=False, trail=True)
            r.update(osm=osm_id, p=flat(piece.coords))
            assert expanded.buffer(.12).covers(piece)
            lines.append(r)
    return dict(source=source, rects=rects, exits=ends, areas=woods, roads=lines,
                bounds=flat(orient(boundary, sign=1).exterior.coords[:-1]),
                areaKm2=boundary.area / 1e6)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pbf', type=Path)
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    base = json.loads((root / 'public/data/world.json').read_text())
    output = build(args.pbf, base)
    path = root / 'src/geo/border-data.json'
    body = json.dumps(output, separators=(',', ':'), ensure_ascii=False) + '\n'
    if args.write:
        path.write_text(body)
    elif not path.exists() or path.read_text() != body:
        raise SystemExit('Different from border-data.json, use --write to regenerate')
    print(output['areaKm2'], 'km²,', len(output['roads']), 'ways,',
          len(output['areas']), 'wood polygons,', len(output['exits']), 'road ends')
