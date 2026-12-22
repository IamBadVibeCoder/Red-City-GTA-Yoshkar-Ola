"""Small OSM station fixtures that do not belong to the road network."""
from pathlib import Path
import json
import subprocess
import sys
import tempfile

import osmium
import shapely as sh
from osm_data import project, flat, FRAME

class Lines(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.data = {'platforms': [], 'bridges': [], 'crossings': [], 'buffers': [], 'monuments': []}

    def node(self, node):
        kind = node.tags.get('railway')
        if kind not in ('level_crossing', 'buffer_stop'):
            return
        x, z = project(node.location.lon, node.location.lat)
        if FRAME.contains(sh.Point(x, z)):
            key = 'crossings' if kind == 'level_crossing' else 'buffers'
            self.data[key].append([round(x, 1), round(z, 1)])

    def way(self, way):
        is_platform = way.tags.get('railway') == 'platform'
        is_monument = way.tags.get('historic') == 'locomotive'
        if not (is_platform or is_monument) and way.tags.get('bridge') != 'yes':
            return
        line = sh.LineString([project(n.location.lon, n.location.lat) for n in way.nodes])
        if not FRAME.contains(line):
            return
        key = 'monuments' if is_monument else 'platforms' if is_platform else 'bridges'
        self.data[key].append({'way': way.id, 'p': flat(line.simplify(0.25))})

if __name__ == '__main__':
    dest = Path(__file__).resolve().parents[2] / 'src/geo/railway-data.json'
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td) / 'rail.osm.pbf'
        subprocess.run(['osmium', 'tags-filter', sys.argv[1],
                        'w/railway=platform,rail', 'w/historic=locomotive', 'n/railway=level_crossing,buffer_stop',
                        '-o', tmp], check=True)
        layer = Lines()
        layer.apply_file(str(tmp), locations=True)
    dest.write_text(json.dumps(layer.data, separators=(',', ':')) + '\n')
    print({k:len(v) for k,v in layer.data.items()})
