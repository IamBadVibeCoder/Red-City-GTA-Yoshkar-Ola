"""Read a regional PBF into Red City's metric coordinate system.

The game uses a single grid for OSM, the housing survey, 3D assets and
navigation. Spatial clipping happens in projected metres, after multipolygon
assembly, so outer rings and islands are never handled as separate lakes.
"""

import re
from collections import defaultdict
from pathlib import Path
import subprocess
import tempfile

import osmium
import shapely as sh
from shapely.affinity import affine_transform

PUBLISHER = 'https://download.openstreetmap.fr/extracts/russia/volga_federal_district/mari_el_republic-latest.osm.pbf'
LAT, LON = 56.634, 47.89
DX, DZ = 61370, 111350
LIMITS = (-16000, -11500, 17500, 11500)
FRAME = sh.box(*LIMITS)
PREFETCH = FRAME.buffer(110, join_style='mitre')
sh.prepare(FRAME)
sh.prepare(PREFETCH)
BBOX = sh.box(47.58, 56.48, 48.20, 56.77)
sh.prepare(BBOX)

# Inferred full road widths when neither surveyed width nor lanes are known.
WIDTH = {
    'motorway': 14, 'trunk': 11, 'primary': 11, 'secondary': 9, 'tertiary': 8,
    'trunk_link': 5, 'primary_link': 5, 'secondary_link': 5, 'tertiary_link': 5,
    'living_street': 5, 'residential': 6.5, 'service': 4.5, 'road': 5,
    'track': 3.5, 'unclassified': 6, 'pedestrian': 5, 'cycleway': 2.2,
    'footway': 1.8, 'steps': 2, 'path': 1.5, 'bridleway': 2,
}
FOOT = {'pedestrian', 'cycleway', 'footway', 'steps', 'path', 'bridleway'}
SMALL = {'service', 'living_street', 'track'}
THEMES = ('shop', 'amenity', 'tourism', 'historic', 'leisure', 'office', 'craft', 'healthcare')
# Features with no room to visit, even if a named point is inside a building.
OUTSIDE = set('''park garden picnic_site playground pitch square track water_park fountain
attraction bench waste_basket parking vending_machine parcel_locker bicycle_parking
loading_dock viewpoint artwork information cannon wayside_cross memorial monument
atm charging_station recycling post_box shelter toilets fire_hydrant tower'''.split())
NODE_TAGS = {'bus_stop': 'stops', 'traffic_signals': 'lights', 'crossing': 'crossings'}


def project(lon, lat):
    return (lon - LON) * DX, (LAT - lat) * DZ


def num(value):
    match = re.match(r'^\s*(\d+(?:[.,]\d+)?)', str(value))
    return float(match[1].replace(',', '.')) if match else 0


def rounded(n):
    v = round(float(n), 1)
    return int(v) if v.is_integer() else v


def flat(geometry):
    coords = list(geometry.coords)
    if geometry.is_ring and geometry.geom_type == 'LinearRing':
        coords.pop()
    return [rounded(n) for xy in coords for n in xy]


def poly_json(poly):
    row = {'p': flat(poly.exterior)}
    if poly.interiors:
        row['holes'] = [flat(hole) for hole in poly.interiors]
    return row


def polygons(shape, minimum=0.1):
    if shape.is_empty:
        return
    if shape.geom_type == 'Polygon':
        if shape.area >= minimum:
            yield shape
    elif hasattr(shape, 'geoms'):
        for part in shape.geoms:
            yield from polygons(part, minimum)


def addr(tags):
    street = tags.get('addr:street') or tags.get('addr:place')
    house = tags.get('addr:housenumber')
    if street and house:
        return f'{street}, {house}'


def name(tags):
    return tags.get('name:ru') or tags.get('name') or tags.get('brand')


def classify(tags):
    nature, land, play = tags.get('natural'), tags.get('landuse'), tags.get('leisure')
    if nature == 'water' or land in ('reservoir', 'basin') or tags.get('waterway') == 'riverbank':
        return 'water'
    if land == 'forest' or nature in ('wood', 'scrub'):
        return 'forest'
    if play in ('park', 'garden', 'recreation_ground', 'nature_reserve'):
        return 'park'
    if play in ('playground', 'pitch'):
        return play
    if land in ('grass', 'meadow', 'village_green', 'recreation_ground') or nature == 'grassland':
        return 'grass'
    if land in ('farmland', 'orchard'):
        return 'farmland'
    if land in ('industrial', 'railway', 'garages'):
        return 'industrial'
    if nature in ('beach', 'sand'):
        return 'sand'
    if tags.get('amenity') == 'parking':
        return 'parking'
    if tags.get('place') == 'square' or tags.get('highway') == 'pedestrian':
        return 'square'


def road_info(tags):
    kind = tags.get('highway')
    direction = tags.get('oneway')
    single = direction in ('yes', 'true', '1', '-1') or (tags.get('junction') == 'roundabout' and direction != 'no')
    lanes, speed, width = (num(tags.get(k)) for k in ('lanes', 'maxspeed', 'width'))
    if not 0.6 <= width <= 30:
        width = WIDTH[kind]
        if tags.get('service') == 'driveway':
            width = 3.5
        elif kind not in FOOT | SMALL:
            if 1 <= lanes <= 8:
                width = max(3.8, lanes * 3.25 + 0.45)
            elif single:
                width = min(width, 6.7)
    road = {'type': kind, 'width': rounded(width)}
    if width < 2.65 or kind in FOOT or tags.get('motor_vehicle') == 'no' or tags.get('motorcar') == 'no':
        road['drive'] = False
    elif width < 3:
        road['drive'] = True
    if name(tags):
        road['name'] = name(tags)
    if 1 <= lanes <= 8:
        road['lanes'] = int(lanes)
    if 5 <= speed <= 130:
        road['speed'] = int(speed)
    if single:
        road['oneway'] = True
    if tags.get('bridge') not in (None, 'no'):
        road['bridge'] = True
    if tags.get('tunnel') not in (None, 'no') or tags.get('covered') == 'yes':
        road['passage'] = True
    if tags.get('trolley_wire') == 'yes':
        road['wire'] = True
    if tags.get('surface') in ('paving_stones', 'sett', 'cobblestone', 'unhewn_cobblestone'):
        road['surface'] = 'stones'
    elif tags.get('surface') in ('gravel', 'fine_gravel', 'pebblestone', 'compacted'):
        road['surface'] = 'gravel'
    elif tags.get('surface', 'dirt' if kind == 'track' else '') in ('sand', 'unpaved', 'earth', 'ground', 'dirt', 'grass'):
        road['surface'] = 'earth'
    return road


class Extract:
    def __init__(self):
        self.features = defaultdict(list)
        self.structures = []
        self.parts = []
        self.surfaces = []
        self.entrances = []
        self.addresses = []
        self.factory = osmium.geom.WKBFactory()
        self.seen = set()

    def place(self, tags, x, z):
        title = name(tags)
        if not title or not sh.contains_xy(FRAME, x, z):
            return
        kind = tags.get('place')
        if kind in ('town', 'city', 'hamlet', 'village'):
            self.features['places'].append(dict(name=title, type=kind, x=rounded(x), z=rounded(z)))
            return
        group = next((k for k in THEMES if k in tags), None)
        if group:
            kind = tags[group]
        elif tags.get('railway') == 'station':
            kind = 'station'
        elif tags.get('man_made') == 'tower':
            kind = 'tower'
        elif kind != 'square':
            return
        if kind in ('waste_basket', 'parking', 'bench', 'vending_machine', 'parcel_locker', 'no'):
            return
        if kind == 'yes':
            kind = group
        if title.lower().replace('ё', 'е') == 'пятерочка':
            title, kind = 'Пятёрочка', 'supermarket'
        key = (round(x / 2), round(z / 2), title.casefold())
        if key in self.seen:
            return
        self.seen.add(key)
        point = dict(name=title, type=kind, x=rounded(x), z=rounded(z))
        if group in ('office','craft','healthcare'):
            point['group'] = group
        if addr(tags):
            point['addr'] = addr(tags)
        self.features['pois'].append(point)

    def node(self, obj):
        x, z = project(obj.lon, obj.lat)
        if not sh.contains_xy(FRAME, x, z):
            return
        tags = dict(obj.tags)
        self.place(tags, x, z)
        if tags.get('entrance') not in (None, 'no'):
            entry = {'type': tags['entrance']}
            if re.fullmatch(r'\d{1,3}[а-яА-Я]?', tags.get('ref', '')):
                entry['ref'] = tags['ref']
            self.entrances.append((sh.Point(x, z), entry))
        if addr(tags):
            self.addresses.append((sh.Point(x, z), addr(tags)))
        field = NODE_TAGS.get(tags.get('highway'))
        if tags.get('natural') == 'tree':
            field = 'trees'
        elif tags.get('amenity') == 'bench':
            field = 'benches'
        if not field or (field == 'crossings' and tags.get('railway') in ('crossing','level_crossing')):
            return
        point = dict(x=rounded(x), z=rounded(z))
        if field == 'stops':
            point['name'] = name(tags) or 'Остановка'
        self.features[field].append(point)

    def way(self, obj):
        tags = obj.tags
        is_road = tags.get('highway') in WIDTH and tags.get('area') != 'yes'
        is_rail = tags.get('railway') == 'rail' and tags.get('tunnel') != 'yes'
        is_row = tags.get('natural') == 'tree_row'
        if not (is_road or is_rail or is_row):
            return
        if len(obj.nodes) < 2 or not all(n.location.valid() for n in obj.nodes):
            return
        xy = [project(n.lon, n.lat) for n in obj.nodes]
        if tags.get('oneway') == '-1':
            xy.reverse()
        # Clip only at the playable limit to avoid invisible shortcuts outside
        # the boundary. Shared road vertices are intentionally not simplified.
        raw = sh.LineString(xy)
        if not FRAME.intersects(raw):
            return
        clipped = raw if FRAME.contains(raw) else FRAME.intersection(raw)
        for line in sh.get_parts(sh.set_precision(clipped, 0.1)):
            if line.geom_type != 'LineString' or line.length < 0.2:
                continue
            if is_road:
                road = road_info(tags)
                if not tags.get('width'):
                    # The gate under the Annunciation tower is visibly wider
                    # than the approach footpath. The service road behind
                    # Tsargradsky 33 has 1.86 m clearance at the south wall.
                    if obj.id == 1360783023:
                        road['width'] = 6.5
                    elif obj.id == 1359212522:
                        road['width'] = 3.6
                self.features['roads'].append({**road, 'p': flat(line)})
            if is_rail:
                self.features['rails'].append(flat(line.simplify(0.25)))
            if is_row:
                for pos in range(0, round(line.length), 7):
                    q = line.interpolate(pos)
                    self.features['trees'].append(dict(x=rounded(q.x), z=rounded(q.y)))

    def area(self, obj):
        tags = dict(obj.tags)
        district = not obj.from_way() and obj.orig_id() == 1662421
        zone = classify(tags)
        structure = tags.get('building')
        part = tags.get('building:part')
        if not (district or zone or structure or part or (name(tags) and any(k in tags for k in THEMES))):
            return
        geo = sh.from_wkb(self.factory.create_multipolygon(obj))
        if not BBOX.intersects(geo):
            return
        shape = affine_transform(geo, [DX, 0, 0, -DZ, -DX*LON, DZ*LAT])
        if not shape.is_valid:
            shape = sh.make_valid(shape)
        if not PREFETCH.intersects(shape):
            return
        if district:
            assert FRAME.contains(shape), 'City district extends outside the play area'
            self.features['cityBoundary'] = flat(max(polygons(shape), key=lambda p:p.area).simplify(.65).exterior)
            self.features['cityAreaKm2'] = round(shape.area / 1e6, 2)
            return
        if name(tags):
            q = shape.representative_point()
            self.place(tags, q.x, q.y)
        if part and not structure:
            self.parts.extend((p,tags) for p in polygons(sh.set_precision(shape, 0.1)))
        if structure:
            if structure in ('no', 'roof', 'ruins', 'collapsed', 'greenhouse', 'wall') or tags.get('location') == 'underground':
                return
            # Preserve curved elevations, inner courtyards and small kiosks.
            geometry = sh.set_precision(shape.simplify(.11), .1)
            self.structures.extend((p,tags) for p in polygons(geometry, 4))
        elif zone and not part:
            clipped = shape if PREFETCH.contains(shape) else PREFETCH.intersection(shape)
            eps = .23 if zone in ('water','square','pitch','playground','parking') else .95
            for p in polygons(sh.set_precision(clipped.simplify(eps), .1), 8):
                item = {'type': zone}
                if name(tags):
                    item['name'] = name(tags)
                if tags.get('sport'):
                    item['sport'] = tags['sport']
                self.surfaces.append((p, item))

    def read(self, source, subset):
        with osmium.io.Reader(str(source)) as reader:
            header = reader.header()
            stamp = header.get('osmosis_replication_timestamp') or header.get('timestamp')
            if not stamp or 'mari_el_republic' not in header.get('osmosis_replication_base_url'):
                raise ValueError('Expected OSM France Mari El regional extract')
            self.features.update(timestamp=stamp, source=PUBLISHER,
                license='© OpenStreetMap contributors, ODbL 1.0', copyright='https://www.openstreetmap.org/copyright',
                licenseUrl='https://opendatacommons.org/licenses/odbl/1-0/',
                origin=[LAT,LON], metresPerDegree=[DZ,DX],
                bounds=flat(FRAME.exterior), areaKm2=FRAME.area / 1e6)
        subprocess.run(['osmium', 'extract', '--bbox', ','.join(map(str,BBOX.bounds)),
                        '--strategy=smart', str(source), '-o', str(subset)], check=True)
        for obj in osmium.FileProcessor(str(subset)).with_areas():
            if obj.is_node():
                if obj.tags:
                    self.node(obj)
            elif obj.is_way():
                self.way(obj)
            elif obj.is_area():
                self.area(obj)
        if 'cityBoundary' not in self.features or len(self.structures) < 25000:
            raise ValueError('Incomplete extract')
        return self


def load(source):
    with tempfile.TemporaryDirectory() as work:
        return Extract().read(source, Path(work) / 'city.osm.pbf')
