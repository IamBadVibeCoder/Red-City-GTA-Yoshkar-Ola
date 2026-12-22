"""Reproduce the Surok and Shapy sheets including the A-295 junctions.

python tools/geo/south48.py mari.osm.pbf /path/to/footprints [--write]
Use the same regional PBF as the city, with tiles 121022213 and 121022320
in the Microsoft 2026-02-23 release. Run in a separate process as explained
in north46.py. No downloads or private survey imagery are needed.
"""
import argparse
import tempfile
from pathlib import Path

import shapely as sh

import frontier42 as edge
from north46 import footprints

TILES = {
    '121022213': 'b94c28929786fd01d7885daf46aff973b762ab3fa3639a0a55bc1a494a505a50',
    '121022320': 'a2890af4ff17c34982c394ac9e253c6420c049e00c1887e4cee0413016c468c1',
}
SHEETS = (
    (-22340, -7900, -16000, -3500),
    (-22340, -3500, -17600, -1940),
    (6230, 16900, 15450, 22465),
)

# Clearance between the courtyard access and the west wall of Mira 1-5.
# A common junction must move on all its incident roads together.
DRIVES = {
    (13880.3,21188.6):(13877.7,21189.6), (13882.6,21190.5):(13880.7,21193.5),
    (13887.2,21191.4):(13887.6,21194.6), (13859.3,21140.1):(13856.2,21141.9),
    (13897.8,21187.6):(13892.9,21191.0), (13919.9,21237.8):(13914.9,21240.1),
    (13937.3,21277.3):(13931.7,21279.5),
}


def at_boundary(p):
    x, z = p
    return x == -16000 and -7882 <= z < -3500


def connect(result, near):
    roads = result['roads']
    # Preserve both last ramps from v42. Restore the intervening OSM nodes
    # instead of taking a straight shortcut between the clipped sheets.
    out, back = roads[33], roads[53]
    assert (out['osm'], back['osm']) == (165760342, 184342430)
    out['p'][:2] = [10283.7, 16534.2, 10318, 16577.4]
    back['p'][-2:] = [10248.8, 16465.3, 10157.5, 16344.2, 10085.6, 16236.8, 9987.6, 16113.1]
    # End both one-way carriageways at the last U-turn (way 510834021).
    for i, side, x, z in [(6,-1,14167.3,22182.4), (32,1,14134.8,22212.2)]:
        pts = edge.xy(roads[i]['p'])
        j = pts.index((x,z))
        pts = pts[j:] if side < 0 else pts[:j+1]
        assert len(pts) > 1
        roads[i]['p'] = [v for q in pts for v in q]
    joined = set()
    for r in roads:
        pts = [DRIVES.get(p,p) for p in edge.xy(r['p'])]
        r['p'] = [v for p in pts for v in p]
        joined.update(pts)

    def cut(road, sign):
        return tuple(road['p'][:2] if sign < 0 else road['p'][-2:])

    prior = [cut(near['roads'][i], s) for i,s in near['terminals']]
    result['priorStops'] = [p for p in prior if p in joined]
    result['terminals'] = [
        (i,s) for i,s in result['terminals']
        if (i,s) not in {(6,-1), (32,1), (33,-1), (53,1)}
        and cut(roads[i],s) not in result['priorStops']
    ]


def main(source, tiles, output):
    base = edge.read(edge.PROJECT/'public/data/world.json')
    near = edge.read(edge.PROJECT/'public/data/frontier42.json')
    north = edge.read(edge.PROJECT/'public/data/north46.json')
    border = edge.read(edge.PROJECT/'src/geo/border-data.json')
    edge.NORTHWARD = True
    edge.SHEETS = SHEETS
    edge.SHEET = sh.union_all([sh.box(*r) for r in SHEETS])
    old = sh.union_all([edge.BASE, *[sh.box(*r) for r in near['extension']]])
    # Keep the older 18 m inset exactly, including its concave corners.
    full = sh.union_all([edge.SHEET,old]).buffer(-18,join_style='mitre')
    edge.ROADS = full.difference(old.buffer(-18,join_style='mitre')).difference(edge.BASE)
    base['buildings'] += near['buildings']
    border['rects'] = north['rects']
    border['areas'] += near['areas']
    border['roads'] = [r for r in border['roads'] if edge.line_geom(r).intersects(edge.ROADS)
                       and not edge.line_geom(r).touches(edge.ROADS)]
    with tempfile.TemporaryDirectory() as work:
        edge.ROOT = Path(work)
        ex = edge.load(source, '47.49,56.41,48.17,56.72')
    result = ex.features
    assert result['source'] == base['sourceSha256'] == near['source'] == north['source']
    edge.normalize(ex,base,border)
    water, cuts = edge.geo.streets(ex)
    shapes = edge.geo.outlines(ex,cuts)
    result['areas'] = [{**a,**edge.od.poly_json(p)} for p,a in ex.surfaces]
    result['coverage'] = edge.doors.attachments(ex,shapes,water)
    missing = edge.seams(result,base,border,at_boundary)
    if missing:
        raise ValueError(f'Unresolved junctions {missing}')
    connect(result,near)
    result['stops'][2]['name'] = 'Большие Шапы'
    result['firstML'] = len(result['buildings'])
    result['footprints'] = dict(
        credit='Microsoft Global ML Building Footprints, CDLA Permissive 2.0',
        url='https://github.com/microsoft/GlobalMLBuildingFootprints',
        date='2026-02-23', tiles=list(TILES))
    result['buildings'].extend(footprints(tiles,TILES,'south-survey48.json'))
    dest = edge.PROJECT/'public/data/south48.json'
    body = edge.body(result)
    if output:
        dest.write_text(body)
    elif dest.read_text() != body:
        raise ValueError('South and west extension differs from shipped file')
    print(f'Checked {len(result["buildings"])} footprints for {result["areaKm2"]} km²')


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('pbf', type=Path)
    args.add_argument('tiles', type=Path)
    args.add_argument('--write',action='store_true')
    options = args.parse_args()
    main(options.pbf,options.tiles,options.write)
