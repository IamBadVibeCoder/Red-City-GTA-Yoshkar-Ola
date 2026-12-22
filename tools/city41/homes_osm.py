"""Re-read raw OSM tags from the exact game extract; no inferred levels."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import sys
import shapely as sh
from homes_collect import ROOT, QA

sys.path.insert(0,str(ROOT/'tools/geo'))
import osm_data

FIELDS = {'building','building:levels','height','building:height','building:part','building:parts',
          'building:material','building:colour','facade:material','addr:street','addr:housenumber',
          'roof:levels','roof:height','start_date','building:flats','building:entrances'}


def raw_houses(world,pbf):
    if sha256(pbf.read_bytes()).hexdigest()!=world['sourceSha256']:
        raise ValueError('OSM digest differs from the game')
    original = osm_data.load(pbf)
    index = sh.STRtree([p for p,t in original.structures])
    for b in world['buildings']:
        poly = sh.Polygon(zip(b['p'][::2],b['p'][1::2]))
        choices = index.query(poly.representative_point(),predicate='within')
        if not len(choices) or b.get('estimated') or not b.get('addr'):
            yield {}
            continue
        j = max(choices,key=lambda j:original.structures[j][0].intersection(poly).area)
        original_poly,tags = original.structures[j]
        overlap = original_poly.intersection(poly).area/max(poly.area,original_poly.area)
        yield dict({k:v for k,v in tags.items() if k in FIELDS}, overlap=round(overlap,4))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pbf',type=Path)
    parser.add_argument('--work',type=Path,default=QA)
    parser.add_argument('--world',type=Path,default=ROOT/'public/data/world.json')
    args = parser.parse_args()
    args.work.mkdir(parents=True,exist_ok=True)
    data = json.loads(args.world.read_text())
    rows = list(raw_houses(data,args.pbf))
    (args.work/'raw.json').write_text(json.dumps(rows,ensure_ascii=False,sort_keys=True)+'\n')
    print(len(rows),'footprints',sum(bool(r) for r in rows),'with tags')
