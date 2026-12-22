"""Read selected trolleybus routes from Red City's regional OSM extract."""
from pathlib import Path
import math
import json
import sys
import osmium

routes = {}
ways = {}
platforms = {}
selected = (380505, 451724, 660095, 9848327, 11970813, 13165334, 16244623, 16448812, 451722, 13616263)
pbf = sys.argv[1]
output = Path(__file__).resolve().parents[1] / "src/life/routes.json"
supplement = "--urban" in sys.argv[2:]
if supplement:
    # Preserve the numbering of earlier saves. No trolleybus 3: its
    # service ended on 1 January 2026 in favour of bus 24-П.
    selected = (660095, 660093, 13165334)
    output = output.with_name("trolley-lines.json")


class Network(osmium.SimpleHandler):
    def relation(self, r):
        if r.id not in selected:
            return
        roads, stations = [], []
        for m in r.members:
            if m.type == 'w' and m.role in ('', 'road'):
                roads.append(m.ref)
                ways[m.ref] = None
            if m.type == 'n' and m.role.startswith('platform'):
                stations.append(m.ref)
                platforms[m.ref] = None
        routes[r.id] = (r.tags['ref'], roads, stations)


def xy(location):
    return round((location.lon - 47.89) * 61370, 1), round((56.634 - location.lat) * 111350, 1)


class Geometry(osmium.SimpleHandler):
    def node(self, n):
        if n.id in platforms:
            platforms[n.id] = (*xy(n.location), n.tags.get('name', 'Остановка'))

    def way(self, w):
        if w.id in ways:
            ways[w.id] = [xy(n.location) for n in w.nodes]


Network().apply_file(pbf)
Geometry().apply_file(pbf, locations=True)
out = []
for rid in selected:
    if rid not in routes:
        continue
    number, roads, stations = routes[rid]
    if rid == 13616263:
        continue
    relation_ids = [rid]
    if rid == 451722:
        roads = roads + routes[13616263][1]
        stations = stations + routes[13616263][2]
        relation_ids.append(13616263)
    path = []
    breaks = []
    for i, way in enumerate(roads):
        line = ways[way]
        if not line:
            continue
        if not path:
            second = ways[roads[1]]
            if line[0] in (second[0], second[-1]):
                line = list(reversed(line))
        elif math.dist(line[-1], path[-1]) < math.dist(line[0], path[-1]):
            line = list(reversed(line))
        if path and math.dist(line[0], path[-1]) > 1:
            breaks.append((int(math.dist(line[0], path[-1])), way, path[-1], line[0]))
        path.extend(line[1:] if path and line[0] == path[-1] else line)
    if supplement and rid == 660095 and breaks:
        # The relation consists of two closed loops spliced at the
        # same junction. Travel both halves in the order of the stops.
        join = path.index((122.7, -1302.8))
        split = path.index(path[0], 1) + 1
        assert path[split] == path[join] == path[-1]
        path = [*path[:join], *path[split:], *path[join+1:split]]
        breaks = []
        for ordinal, label in [(7, "улица Данилина"), (10, "улица Котовского"),
                               (19, "улица Котовского"), (21, "Больничная"),
                               (22, "улица Данилина")]:
            key = stations[ordinal]
            platforms[key] = (*platforms[key][:2], label)
    if supplement and rid == 13165334 and breaks:
        # At Панфилова the relation briefly visits the opposite
        # carriageway. Match the connected turn shared by М2, М12 and 7.
        join = path.index((465., 576.7)) - 1
        assert path[join-2:join+2] == [(366.1,537.7),(369.9,528.1),(389.7,535.3),(465.0,576.7)]
        del path[join-1:join+1]
        breaks = []
    if supplement and number == '5':
        number = 'М5'
    loop = math.dist(path[0], path[-1])
    print(number, len(path), len(stations), 'gaps',len(breaks),breaks[:3], 'loop', round(loop))
    if breaks or loop > 45:
        continue
    out.append(dict(ids=relation_ids, ref=number, path=[x for point in path for x in point],
                    platforms=[platforms[stop] for stop in stations if platforms.get(stop)]))
if supplement:
    assert len(out) == 3
output.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
