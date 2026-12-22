"""Look up OSM tags using directed endpoint pairs before adjusting the scene."""
from pathlib import Path
import json
import osmium
import sys
ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/'tools/geo'))
from osm_data import project, rounded
OUT=ROOT.parent/'red-city-qa/city41/access'
groups=json.loads((OUT/'survey.json').read_text())
sought={}
def key(p):return p['x'],p['z']
for row in groups:
 a,b=key(row['a']),key(row['b'])
 sought[a,b]=sought[b,a]=row
for way in (osmium.FileProcessor(sys.argv[1]).with_locations()
            .with_filter(osmium.filter.EntityFilter(osmium.osm.WAY))
            .with_filter(osmium.filter.KeyFilter('highway'))):
 prev=None
 for node in way.nodes:
  if not node.location.valid():
   prev=None
   continue
  current=tuple(map(rounded,project(node.lon,node.lat)))
  if row:=sought.get((prev,current)):
   row.setdefault('osm',[]).append({'id':way.id,'tags':dict(way.tags),'date':way.timestamp.date().isoformat()})
  prev=current
(OUT/'survey-ways.json').write_text(json.dumps(groups,ensure_ascii=False,indent=2))
print('missing',[(r['id'],r['road'])for r in groups if not r.get('osm')])
