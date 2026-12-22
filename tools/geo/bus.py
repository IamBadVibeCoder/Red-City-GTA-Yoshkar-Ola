"""Public OSM bus relations, adapted for an October 2026 game world.

See docs/buses.md for operator maps, dated route changes and the difference
between surveyed road axes and estimated terminal manoeuvres.
"""
import json
import math
from pathlib import Path
import sys
import hashlib

import osmium
import shapely as sh

from osm_data import project, rounded


ROOT = Path(__file__).resolve().parents[2]
LINES = [
    ('2А', [15813429], 'через Яна Крастыня'),
    ('2А', [15813428], 'через Комсомольскую'),
    ('3-П', [13512753, 13512790], 'Сады Ветеран — Автовокзал'),
    ('6-П', [16303321, 16329947], 'Руэм — Савино'),
    ('7-П', [16239468, 16243427], 'Новый — Туруново-3'),
    ('10-П', [16242950], 'Медведево — Петрова'),
    ('24-П', [16340868], 'Кутрухина — Руэм'),
]
# Names missing on the surveyed platform. Match the same stop_position,
# opposite platform or label on the carrier's network diagram.
NAMES = {
    11141707192: 'Коммунальник', 720612554: 'Речная улица',
    11141707159: 'Ширяйково', 10011392218: 'Лесная улица',
    11141707170: 'Очистные сооружения', 720612552: 'Речная улица',
    9312187210: 'Коммунальник', 9219269637: 'Бульвар 70-летия Победы',
    11144462901: 'Фестивальная улица', 11144462899: 'Фестивальная улица',
    13075965340: 'Улица Вашская', 10816472921: 'Кристальная улица',
    10816472923: 'Кристальная улица', 10816472919: 'Промышленная улица',
    10816472917: 'Промышленная улица', 11305275738: 'Южная улица',
    11305275737: 'Южная улица', 11305288776: 'Славянка',
    10871055398: 'Славянка', 2631088700: 'Витаминный завод',
    2631088131: 'Витаминный завод', 1861974654: 'Юбилейная площадь',
    1861974645: 'Юбилейная площадь', 8166063819: 'Набережная',
    9219269542: 'Бульвар 70-летия Победы', 9219269729: 'Улица Петрова',
}
RUEM = ['Кооперативная улица', 'Улица Шумелёва', 'Лесная улица', 'Ипподром']


class Relations(osmium.SimpleHandler):
    def __init__(self,lines=LINES):
        super().__init__()
        self.selected = {rid for _, ids, _ in lines for rid in ids}
        self.routes = {}
        self.ways = {}
        self.platforms = {}

    def relation(self, r):
        if r.id not in self.selected:
            return
        roads, stations = [], []
        for m in r.members:
            if m.type == 'w' and m.role in ('', 'road'):
                roads.append(m.ref)
                self.ways[m.ref] = None
            if m.type == 'n' and m.role.startswith('platform'):
                stations.append(m.ref)
                self.platforms[m.ref] = None
        self.routes[r.id] = (roads, stations)


def xy(location):
    return tuple(map(rounded, project(location.lon, location.lat)))


class Geometry(osmium.SimpleHandler):
    def __init__(self, dataset):
        super().__init__()
        self.items = dataset

    def node(self, n):
        if n.id in self.items.platforms:
            self.items.platforms[n.id] = (*xy(n.location), n.tags.get('name'))

    def way(self, w):
        if w.id in self.items.ways:
            self.items.ways[w.id] = [xy(n.location) for n in w.nodes]


def append(path, points):
    if path and path[-1] != points[0]:
        raise ValueError(f'No OSM connection between {path[-1]} and {points[0]}')
    path.extend(points[1:] if path else points)


def extract(pbf, lines=LINES):
    data = Relations(lines)
    data.apply_file(str(pbf))
    Geometry(data).apply_file(str(pbf), locations=True)
    results = {}
    for rid, (roads, stations) in data.routes.items():
        path = []
        for i, way in enumerate(roads):
            section = data.ways[way]
            if not i:
                other = data.ways[roads[i + 1]]
                reverse = section[0] in (other[0], other[-1])
            else:
                reverse = section[-1] == path[-1]
            append(path, section[::-1] if reverse else section)
        stops = []
        for i, pid in enumerate(stations):
            x, z, title = data.platforms[pid]
            if rid == 16340868:
                if i in (0, len(stations)-1):
                    title = 'Улица Кутрухина'
                elif i in (1, len(stations)-2):
                    title = 'Микрорайон Дубки'
                elif 27 <= i <= 30:
                    title = RUEM[i-27]
            title = title or NAMES[pid]
            stops.append([x, z, title])
        results[rid] = (path, stops)
    return results


def section(world, index, backwards=False):
    arr = world['roads'][index]['p']
    points = list(zip(arr[::2], arr[1::2]))
    return points[::-1] if backwards else points


# A bus cannot reverse its heading instantaneously on a stop_position.
# Coordinates mark the final OSM node. Dimensions in metres describe the
# estimated turning apron and are checked against the actual game buildings.
# radius, longitudinal adjustment, transverse adjustment, transition length
TURNS = {
    (-2534.5, -2556.2): (8.4, 0, 0, 24),  # Тарханово
    (-8067.6, 266.1): (8.8, 0, 0, 27),  # Руэм
    (7279.2, -2425.9): (8.5, 0, 0, 25),  # Савино
    (-4400.6, -4897.9): (8.35, 3.75, 2.67, 25),  # Новый
    (5688.6, 810.3): (8.5, 0, 0, 25),  # Туруново-3
}


def turns(path, aprons, turns_at=TURNS):
    if path[0] != path[-1]:
        raise ValueError('Bus loop is open')
    if path[0] in turns_at:
        # Keep terminal arcs away from the array seam.
        shift = len(path)//4
        path = path[shift:] + path[1:shift+1]
    result = []
    after = 0
    for i, b in enumerate(path):
        if b not in turns_at or i < after:
            continue
        radius, advance, bias, transition = turns_at[b]
        p, q = i-1, i+1
        if path[p] != path[q]:
            continue  # Another line can pass the same node without turning.
        while math.dist(path[p], b) < transition-advance:
            p -= 1
        while math.dist(path[q], b) < transition-advance:
            q += 1
        if path[p] != path[q]:
            raise ValueError('Unmatched approaches')
        length = math.dist(path[p], b)
        dx, dz = (b[j]-path[p][j] for j in (0, 1))
        dx, dz = dx/length, dz/length

        def at(u, v):
            return b[0]+u*dx-v*dz, b[1]+u*dz+v*dx

        def approach(j, side):
            t = j/12
            return at(advance-transition*(1-t), (bias+side*radius)*t*t*(3-2*t))

        sweep = [approach(j, 1) for j in range(12)]
        for j in range(21):
            theta = math.pi*(.5-j/20)
            sweep.append(at(advance+radius*math.cos(theta), bias+radius*math.sin(theta)))
        sweep += [approach(j, -1) for j in range(11, -1, -1)]
        # The entry and exit share the original centreline before the split.
        result += path[after:p+1] + sweep
        after = q
        apron = sh.LineString(sweep).buffer(4.05).convex_hull.simplify(.11)
        aprons[b] = {'x': b[0], 'z': b[1],
                     'p': [rounded(n) for pt in list(apron.exterior.coords)[:-1] for n in pt]}
    return result + path[after:]


# Move the waiting point to the pedestrian side of the same stop when the
# mapped point is inside a shelter, too far from the carriageway, or in a
# swept turning lane. Original OSM data remains unmodified in world.json.
WAIT = {
    (-2407.9, -3231.2): (-2386.2, -3234.5),
    (-2525.1, -2549.6): (-2523.4, -2547),
    (-264.6, 1295.7): (-262.7, 1293.7),
    (793.6, 1904.7): (791.2, 1906.1),
    (-646.1, 117): (-648.6, 120.3),
    (7273.3, -2420.5): (7270, -2416.3),
    (1228.3, -1251.9): (1220.1, -1243),
    (-8066.4, 256.5): (-8065.9, 252.6),
    (-8068.1, 275.6): (-8069.2, 279.6),
    (5674.6, 810.5): (5674.4, 810.4),
    (-4405.5, -4888.9): (-4405.5, -4888.7),
    (5582.2, 204.7): (5564.7, 215.2),
    (2553.7, -22.1): (2551.8, -22.9),
    (256.8, -783.7): (255.6, -780.9),
    (-4548.9, -4551.7): (-4542.5, -4547.5),
    (-101.6, 1031.1): (-102.3, 1029.7),
    (1871.2, -114.5): (1873.9, -113.5),
}


def bend(path):
    # A short, nearly reversing pair of vertices at the industrial estate
    # describes a change of carriageway in the OSM road graph.
    path = [p for p in path if p != (-2231.8, 1187.2)]
    result = [path[0]]
    for a, b, c in zip(path, path[1:], path[2:]):
        x, y, z = (complex(*p) for p in (a, b, c))
        u, v = y-x, z-y
        if not abs(u) or not abs(v):
            continue
        cosine = ((v/u)/abs(v/u)).real
        if cosine > .81:
            result.append(b)
            continue
        # A tangent fillet instead of a pivot about the junction node.
        turn = math.acos(max(-1, cosine))
        arm = min(.47*min(abs(u), abs(v)), 8.6*math.tan(turn*.5), 10.2)
        if arm < .81:
            result.append(b)
            continue
        radius = arm/math.tan(turn*.5)
        sign = 1 if (v/u).imag > 0 else -1
        center = y + u/abs(u)*complex(-arm, sign*radius)
        entry = y - arm*u/abs(u)
        n = max(3, round(turn*radius/1.49))
        for i in range(n+1):
            t = turn*sign*i/n
            p = center + (entry-center)*complex(math.cos(t), math.sin(t))
            result.append((p.real, p.imag))
    return result + path[-1:]


def waiting_points(stations, coords, changes):
    result = []
    seen = set()
    for x, z, name in stations:
        if (x, z) in seen and name != 'Тарханово':
            continue
        a, b = WAIT.get((x, z), (x, z))
        row = [a, b, name]
        if (x, z) in seen:
            # Both directions stop on the very same turning loop.
            path = sh.LineString(list(zip(coords[::2], coords[1::2])))
            at = path.length-sh.reverse(path).project(sh.Point(a,b))
            row.append(rounded(at))
        changes[x, z] = [x, z, a, b, name]
        result.append(row)
        seen.add((x, z))
    return result


def build(world, data, lines=LINES, turns_at=TURNS):
    aprons, routes, changes = {}, [], {}
    for ref, ids, direction in lines:
        path, stations = [], []
        for rid in ids:
            section_path, stops = data[rid]
            if rid == 13512753:
                # The relation ends on the south service lane. Follow the
                # continuous OSM perimeter road around the coach terminal.
                section_path = section_path[:section_path.index((2506.3, 1036.4))+1]
                for i in [11443, 10759, 11563, 11562, 11561, 11560, 11564,
                          11566, 11555, 11556, 11557, 11558, 11559]:
                    append(section_path, section(world, i, True))
                stops = stops + [[2554.5, 1019.6, 'Республиканский автовокзал']]
            if rid == 16340868:
                # From 3 February 2026 the inbound leg runs past bathhouse
                # no. 4, down Mira Street and back along Kutrukhina Street.
                section_path = section_path[:len(section_path)-section_path[::-1].index((3487, 758.1))]
                for i in [12631, 11499, 987]:
                    append(section_path, section(world, i))
                south = section(world, 957)
                append(section_path, south[:south.index((3823.6, 726.3))+1])
                append(section_path, section(world, 12632, True))
                stops = stops[:-1] + [[3522.6, 537.2, 'Баня №4']]
            append(path, section_path)
            stations.extend(stops)
        path = bend(turns(path, aprons, turns_at))
        coords = []
        for x, z in path:
            pair = [rounded(x), rounded(z)]
            if coords[-2:] != pair:
                coords.extend(pair)
        stations = waiting_points(stations, coords, changes)
        routes.append(dict(ids=ids, ref=ref, direction=direction, path=coords, platforms=stations))
    locations = {(p['x'], p['z']):p['name'] for p in world['stops']}
    adjusted = [a for k,a in changes.items() if tuple(a[2:4]) != k or locations.get(k) != a[4]]
    return routes, dict(source=world['sourceSha256'], pads=list(aprons.values()), stops=adjusted)


def save(dest, obj):
    dest.write_text(json.dumps(obj, ensure_ascii=False, separators=(',', ':'))+'\n')


def assemble(pbf):
    world = json.loads((ROOT / 'public/data/world.json').read_text())
    with pbf.open('rb') as file:
        if world['sourceSha256'] != hashlib.file_digest(file, 'sha256').hexdigest():
            raise ValueError('Use the PBF corresponding to the game map.')
    routes, aprons = build(world, extract(pbf))
    save(ROOT / 'src/life/bus-lines.json', routes)
    save(ROOT / 'src/geo/termini.json', aprons)


if __name__ == '__main__':
    assemble(Path(sys.argv[1]))
