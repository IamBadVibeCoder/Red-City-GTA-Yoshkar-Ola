"""Public passenger platforms at the Republican bus station."""
from pathlib import Path
import json
import subprocess
import sys
import tempfile

import osmium
from osm_data import project


class Platforms(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.stands=[]

    def way(self,way):
        if not (way.tags.get('public_transport')=='platform' and way.tags.get('highway')=='bus_stop'
                and way.tags.get('shelter')=='yes' and way.tags.get('ref','').isdigit()):
            return
        points=[project(n.location.lon,n.location.lat) for n in way.nodes]
        if len(points)!=5 or points[0]!=points[-1]:
            return
        if not all(2548<x<2595 and 998<z<1032 for x,z in points):
            return
        self.stands.append({'way':way.id, 'ref':int(way.tags['ref']),
                            'p':[round(k,3) for p in points[:-1] for k in p]})


if __name__=='__main__':
    dest=Path(__file__).resolve().parents[2]/'src/geo/coach-data.json'
    with tempfile.TemporaryDirectory() as td:
        tmp=Path(td)/'platform.osm.pbf'
        subprocess.run(['osmium','tags-filter',sys.argv[1],'w/public_transport=platform',
                        '-o',tmp],check=True)
        layer=Platforms()
        layer.apply_file(str(tmp),locations=True)
    platforms=sorted(layer.stands,key=lambda w:w['ref'])
    assert [p['ref'] for p in platforms]==list(range(1,11)),platforms
    dest.write_text(json.dumps(platforms,separators=(',',':'))+'\n')
    print(len(platforms),'coach stands')
