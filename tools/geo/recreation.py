"""Public recreation points not otherwise encoded by the polygon export."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import osmium
from osm_data import LAT, LON, DX, DZ, LIMITS

root = Path(__file__).resolve().parents[2]
with Path(sys.argv[1]).open('rb') as src:
    sha = hashlib.file_digest(src,'sha256').hexdigest()
raw = []
for p in osmium.FileProcessor(sys.argv[1], osmium.osm.NODE).with_filter(osmium.filter.KeyFilter('leisure','playground')):
    kind = p.tags.get('playground') or p.tags.get('leisure')
    if kind not in ('playground','swing','slide','basketswing','trampoline','playhouse'):
        continue
    x,z = (p.location.lon-LON)*DX,(LAT-p.location.lat)*DZ
    if LIMITS[0]<x<LIMITS[2] and LIMITS[1]<z<LIMITS[3]:
        raw.append([p.id,kind,round(x,2),round(z,2)])
subprocess.run(['node','tools/geo/recreation.mjs'],cwd=root,check=True,
               input=json.dumps({'source':sha,'nodes':raw}).encode())
