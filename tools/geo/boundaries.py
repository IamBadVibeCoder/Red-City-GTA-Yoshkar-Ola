"""Export OSM residential barriers and explicit gate nodes for the local yard baker.

    python tools/geo/boundaries.py /tmp/redgeo/broad.osm.pbf > /tmp/yard-lines.json

Copyright OpenStreetMap contributors, ODbL 1.0. See docs/geography.md.
The PBF is a local extract with all the nodes of the ways included.
"""
import json
import sys
import osmium
from pathlib import Path

world = json.loads((Path(__file__).resolve().parents[2] / 'public/data/world.json').read_text())
lat, lon = world['origin']
sy, sx = world['metresPerDegree']


def point(node):
    return [round((node.lon-lon)*sx, 2), round((lat-node.lat)*sy, 2)]


class Barriers(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.gates = []
        self.edges = []

    def node(self, n):
        if n.tags.get('barrier') in ('gate', 'lift_gate', 'entrance', 'swing_gate', 'kissing_gate', 'stile'):
            self.gates.append(point(n))

    def way(self, w):
        if w.tags.get('barrier') not in ('fence', 'hedge', 'wall'):
            return
        coords = [point(n) for n in w.nodes if n.location.valid()]
        if len(coords) < 2:
            return
        material = w.tags.get('material') or w.tags.get('fence_type')
        self.edges.append([w.id, material or w.tags.get('barrier'), coords])


if __name__ == '__main__':
    source = Barriers()
    source.apply_file(sys.argv[1], locations=True)
    json.dump(dict(gates=source.gates, lines=source.edges), sys.stdout, separators=(',', ':'))
