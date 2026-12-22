"""Rejoin the imported roads with public OSM vehicle and industrial tags.

Run from the project directory with the same regional PBF as build.py.
These weights describe the game's simulated lorries only.
"""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile

import shapely as sh

from geometry import streets
from osm_data import Extract, FRAME, num, project, rounded


ROOT = Path(__file__).resolve().parents[2]
MAJOR = {'motorway', 'trunk', 'primary', 'secondary', 'tertiary'}
LOCAL = {'unclassified', 'residential', 'service'}
HARD = {'asphalt', 'concrete', 'concrete:plates', 'concrete:lanes', 'paved'}
OPEN = {None, 'yes', 'permissive', 'designated'}


class Freight(Extract):
    def __init__(self):
        super().__init__()
        self.tags = {}
        self.industry = []
        self.barriers = set()

    def node(self, obj):
        t = obj.tags
        if t.get('barrier') not in (None, 'no', 'entrance', 'kerb', 'cattle_grid') or (
                t.get('maxheight') and 0 < num(t['maxheight']) < 3.3) or t.get('hgv') not in OPEN:
            x, z = project(obj.location.lon, obj.location.lat)
            self.barriers.add((rounded(x), rounded(z)))

    def way(self, obj):
        k = len(self.features['roads'])
        super().way(obj)
        if len(self.features['roads']) > k:
            self.tags[obj.id] = dict(obj.tags)
            for a in range(k, len(self.features['roads'])):
                # The bridge splitter preserves extra attributes.
                self.features['roads'][a]['wayId'] = obj.id

    def area(self, obj):
        super().area(obj)
        # Keep factories and warehouses distinct from garages and rail yards.
        if obj.tags.get('landuse') == 'industrial':
            shape = sh.transform(sh.from_wkb(self.factory.create_multipolygon(obj)),
                                 project, interleaved=False)
            if FRAME.intersects(shape):
                self.industry.append(shape)


def eligibility(r, t):
    kind = r['type'].removesuffix('_link')
    if kind not in MAJOR | LOCAL or not r.get('drive', True) or r.get('passage'):
        return 0
    if any(t.get(key) not in OPEN for key in ('access', 'motor_vehicle', 'vehicle', 'hgv')):
        return 0
    if r.get('surface') or t.get('surface') not in HARD | {None} or t.get('width') == 'narrow':
        return 0
    if kind in LOCAL and (t.get('surface') not in HARD or t.get('service')):
        return 0
    width = min(r['width'], num(t.get('maxwidth')) or 99)
    weight = num(t.get('maxweight')) or 99
    height = num(t.get('maxheight')) or 99
    axle = num(t.get('maxaxleload')) or 99
    single = r.get('oneway')
    if width < (3 if single else 5.65) or weight < 5.18 or height < 2.92 or axle < 3.2:
        return 0
    if width < (3.3 if single else 6.18) or weight < 11.68 or height < 3.3 or axle < 5.84:
        return 1
    return 3 if kind in ('motorway', 'trunk') or t.get('hgv') == 'designated' else 2


def classify(roads, source):
    zones = sh.STRtree(source.industry)
    codes = []
    actual = source.features['roads']
    if len(roads) != len(actual):
        raise ValueError('Road count changed. Rebuild the world first.')
    for road, imported in zip(roads, actual):
        if road['p'] != imported['p'] or road['type'] != imported['type']:
            raise ValueError('Road order changed. Refusing to match partial data.')
        t = source.tags[imported['wayId']]
        code = eligibility(road, t)
        xy = list(zip(road['p'][::2], road['p'][1::2]))
        for a, b in zip(xy, xy[1:]):
            if a == b:
                continue
            if not code or a in source.barriers or b in source.barriers:
                codes.append(0)
                continue
            near = len(zones.query(sh.LineString([a, b]), predicate='dwithin', distance=42))
            if not near and road['type'] in ('residential', 'service'):
                codes.append(0)
            else:
                codes.append(3 if near and code >= 2 else code)
    return codes


def build(pbf):
    data = json.loads((ROOT / 'public/data/world.json').read_text())
    with pbf.open('rb') as file:
        if data['sourceSha256'] != hashlib.file_digest(file, 'sha256').hexdigest():
            raise ValueError('PBF does not match the game map.')
    with tempfile.TemporaryDirectory() as work:
        source = Freight().read(pbf, Path(work) / 'city.osm.pbf')
        streets(source)
        print('OSM industrial areas', len(source.industry), flush=True)
        codes = classify(data['roads'], source)
        subprocess.run(['node', str(Path(__file__).with_suffix('.mjs'))],
                       check=True, text=True, input=json.dumps(codes))


if __name__ == '__main__':
    build(Path(sys.argv[1]))
