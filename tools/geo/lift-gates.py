"""Lift gates from the same OSM snapshot as the city. Position only."""
import argparse
import hashlib
import json
from pathlib import Path

import osmium
from osm_data import project, LIMITS


def catalog(pbf):
    a,b,c,d=LIMITS
    result=[]
    objects=osmium.FileProcessor(pbf,osmium.osm.NODE)
    for n in objects.with_filter(osmium.filter.TagFilter(('barrier','lift_gate'))):
        x,z=project(n.location.lon,n.location.lat)
        if a<x<c and b<z<d:
            result.append([n.id,round(x,1),round(z,1)])
    return dict(source=hashlib.sha256(pbf.read_bytes()).hexdigest(),nodes=result)


parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('pbf',type=Path)
parser.add_argument('--write',action='store_true')
args=parser.parse_args()
gates=catalog(args.pbf)
print(len(gates['nodes']),gates['source'])
if args.write:
    base=Path(__file__).resolve().parents[2]
    for folder in ('src/geo','public/data'):
        (base/folder/'lift-gates.json').write_text(json.dumps(gates,separators=(',',':'))+'\n')
