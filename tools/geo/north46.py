"""Rebuild the four northern sheets. By default verify the public release.

python tools/geo/north46.py mari.osm.pbf /path/to/footprints [--write]
Use the two dated Microsoft tiles and the regional snapshot in the report.
No network access or credentials needed. Run in a separate process as
osm_data and the geometry index are configured for one clip per run.
"""
import argparse
import gzip
import hashlib
import json
import tempfile
from pathlib import Path

import shapely as sh
from shapely import affinity
from shapely.geometry.polygon import orient

import frontier42 as edge

TILES = {
    '121022213':'b94c28929786fd01d7885daf46aff973b762ab3fa3639a0a55bc1a494a505a50',
    '121022302':'e63328d0466dbb41bc89646fd35888bcd4a6af9b73f9a97675424f146143d0e6',
}
SHEETS = (
    (-7380, -17550, 8020, -11500),
    (17500, -13200, 23800, -7540),
    (11000, -16150, 18400, -11500),
    (8020, -17550, 9340, -15500),
)


def footprints(folder, tiles=TILES, survey='north-survey46.json'):
    # The reviewed list is deliberately stable. Re-running a regional
    # classifier against newer photography would renumber houses and saves.
    # Rows are tile, line, use, registration dx/dz, first facade vertex.
    # A hand-corrected outline instead carries its full geometry and address.
    rows = edge.read(Path(__file__).with_name(survey))
    for i, (key, digest) in enumerate(tiles.items()):
        path = folder / (key + '.gz')
        if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
            raise ValueError(f'Check the Microsoft release and tile {key}')
        todo = {r[1]:j for j, r in enumerate(rows) if isinstance(r, list) and r[0] == i}
        with gzip.open(path, 'rt') as source:
            for n, line in enumerate(source):
                if n not in todo:
                    continue
                j = todo.pop(n)
                _, _, kind, dx, dz, first = rows[j]
                ring = json.loads(line)['geometry']['coordinates'][0]
                poly = sh.Polygon([((x-47.89)*61370, (56.634-y)*111350) for x,y in ring])
                poly = affinity.translate(poly, dx, dz).simplify(.22)
                poly = orient(sh.set_precision(poly, .1), sign=-1)
                points = list(poly.exterior.coords)[:-1]
                coords = [int(u) if u == int(u) else round(u, 1)
                          for xy in points[first:] + points[:first] for u in xy]
                rows[j] = dict(type=kind, h=2.8 if kind == 'shed' else 3.6, levels=1, p=coords)
        if todo:
            raise ValueError(f'Missing footprints in {key}')
    return rows


def main(source, tiles, output):
    edge.NORTHWARD = True
    edge.SHEETS = SHEETS
    edge.SHEET = sh.union_all([sh.box(*r) for r in SHEETS])
    edge.ROADS = sh.union_all([edge.SHEET, edge.BASE]).buffer(-18, join_style='mitre').intersection(edge.SHEET)
    with tempfile.TemporaryDirectory() as work:
        edge.ROOT = Path(work)
        result = json.loads(edge.build(source))
    for i in (0, 5, 6, 13, 14, 15):
        result['stops'][i]['name'] = 'Поворот на Азаново' if i < 13 else 'Шуарсола'
    for road in result['roads']:
        if road.get('osm') == 112129396:
            road['name'] = 'улица Яндылетково'
    # Small bend around the Green Street homes. Keep both junctions.
    bend = result['roads'][84]
    assert 20100 < bend['p'][4] < 20200
    bend['width'] = 4.6
    bend['p'][4:8] = [20160.8, -9198, 20163.6, -9190.8]
    result['firstML'] = len(result['buildings'])
    result['buildings'].extend(footprints(tiles))
    result['footprints'] = dict(
        credit='Microsoft Global ML Building Footprints, CDLA Permissive 2.0',
        url='https://github.com/microsoft/GlobalMLBuildingFootprints',
        date='2026-02-23', tiles=list(TILES))
    dest = edge.PROJECT / 'public/data/north46.json'
    body = edge.body(result)
    if output:
        dest.write_text(body)
    elif dest.read_text() != body:
        raise ValueError('Northern extension differs from shipped file')
    print(f'Checked {len(result["buildings"])} footprints for {result["areaKm2"]} km²')


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('pbf', type=Path)
    args.add_argument('tiles', type=Path)
    args.add_argument('--write', action='store_true')
    options = args.parse_args()
    main(options.pbf, options.tiles, options.write)
