"""Build the standalone Red City map. See docs/geography.md for sources."""

import argparse
import hashlib
import json
from pathlib import Path
import tempfile

from osm_data import load
from geometry import streets, outlines, waterfront, match_housing
from doors import attachments, add_kiosks

ROOT = Path(__file__).resolve().parents[2]


def build(pbf, csv, output):
    with pbf.open('rb') as f:
        digest = hashlib.file_digest(f,'sha256').hexdigest()
    extract = load(pbf)
    data = extract.features
    data['sourceSha256'] = digest
    print('Loaded',data['timestamp'],'from',pbf,flush=True)
    water, cuts = streets(extract)
    shapes = outlines(extract,cuts)
    waterfront(extract,water)
    print('Outlines',len(shapes),'areas',len(data['areas']),'water',len(water),flush=True)
    if csv:
        records = match_housing(csv,data['buildings'],shapes)
        data['housing'] = dict(matches=records,source='https://tochno.st/datasets/gisgkh',license='CC BY 4.0',
            credit='Минстрой, ГИС ЖКХ, обработка «Если быть точным», 2025',snapshot='2026-09-17')
    kiosks = add_kiosks(extract,shapes,water)
    data['coverage'] = attachments(extract,shapes,water)
    data['coverage']['estimatedKiosks'] = kiosks
    print('Coverage',data['coverage'],flush=True)
    print('Datasets',{k:len(v) for k,v in data.items() if isinstance(v,list)})
    output.parent.mkdir(exist_ok=True,parents=True)
    with tempfile.NamedTemporaryFile(mode='w',encoding='utf8',dir=output.parent,delete=False) as target:
        json.dump(data,target,separators=(',',':'),ensure_ascii=False,allow_nan=False)
    tmp = Path(target.name)
    tmp.chmod(0o644)
    tmp.replace(output)
    print('Saved',output,output.stat().st_size,'bytes')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pbf',type=Path)
    parser.add_argument('--housing',type=Path)
    parser.add_argument('--out',type=Path,default=ROOT / 'public/data/world.json')
    args = parser.parse_args()
    build(args.pbf,args.housing,args.out)
