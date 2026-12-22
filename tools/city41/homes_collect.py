"""Reproduce the architecture-only address survey. Raw web pages are not saved."""
import argparse
import csv
import html
import json
import re
import time
from pathlib import Path
import requests

ROOT = Path(__file__).resolve().parents[2]
QA = ROOT.parent / "red-city-qa/city41/cadastre"
BASE = "https://openaddress.ru/houses/"
FACTS = {
    'Кадастровый номер': 'cadastre', 'Год постройки': 'year', 'Этажность': 'floors',
    'Количество подъездов': 'porches', 'Материал стен': 'walls',
    'Количество квартир': 'flats', 'Количество лифтов': 'lifts', 'Общая площадь': 'area',
    'Состояние дома': 'condition'
}


def registry(path, extended=False):
    with open(path, newline='', encoding='utf-8-sig') as file:
        for record in csv.DictReader(file, delimiter=';'):
            good = record['condition']=='Исправный' and record['life_cycle_stage'] in ('','Капитальный ремонт без отселения')
            if record['region_oktmo'] != '88000000' or (record['life_cycle_stage'] != 'Эксплуатация' and not (extended and good)):
                continue
            if record['qc_geo'] != 'Точные координаты':
                continue
            x = (float(record['longitude']) - 47.89) * 61370
            z = (56.634 - float(record['latitude'])) * 111350
            if not (-16000 < x < 17500 and -11500 < z < 11500):
                continue
            yield record


def facts(page, uid):
    """Keep structural fields only. Never persist data about individual apartments or residents."""
    if 'rel="canonical" href="' + BASE + uid + '"' not in page:
        return None
    data = {}
    for key, raw in re.findall(r'text-bold">([^<]+)</div>\s*<div class="col-md-8[^"]*">([^<]+)', page):
        if key not in FACTS:
            continue
        value = ' '.join(html.unescape(raw).split())
        field = FACTS[key]
        if field in ('year', 'floors', 'lifts', 'porches', 'flats'):
            match = re.fullmatch(r'(\d+)(?: \(нежилых помещений.*)?', value)
            if match:
                data[field] = int(match[1])
        elif field=='area':
            a = re.fullmatch(r'([\d., ]+) м', value)
            if a:
                data[field] = float(a[1].replace(' ','').replace(',','.'))
        elif field=='cadastre':
            if re.fullmatch(r'12:\d+:\d+:\d+',value):
                data[field]=value
        elif value:
            data[field] = value
    return data or None


def collect(args):
    cache = args.work / 'addresses'
    cache.mkdir(parents=True, exist_ok=True)
    records = sorted(registry(args.registry,args.extended), key=lambda r: (bool(r['internal_walls_type']),r['full_address']))
    session = requests.Session()
    session.headers.update({'User-Agent': 'RedCity-Architecture/1.0 (address verification, redcity12.pw)'})
    collected = net = errors = consecutive = 0
    start = time.monotonic()
    missing = args.work / 'unavailable.txt'
    skip = set(missing.read_text().split()) if missing.exists() else set()
    for r in records:
        uid = r['fias_id']
        if not re.fullmatch('[a-f0-9-]{36}', uid):
            continue
        target = cache / (uid + '.json')
        if target.exists() or uid in skip:
            continue
        old = args.previous / uid
        if old.exists():
            data = facts(old.read_text(), uid)
        else:
            data = None
        if not data:
            if not args.fetch or net >= args.limit:
                continue
            net += 1
            time.sleep(max(.95,args.delay))
            try:
                result = session.get(BASE + uid, timeout=16, allow_redirects=False)
                if result.status_code in (403,429):
                    print('stopped by server',result.status_code,uid,flush=True)
                    break
                if result.status_code == 200:
                    data = facts(result.content.decode('utf-8'),uid)
                if not data and result.status_code in (200, 404):
                    # An address absent from this older register is common for new
                    # construction and renumbered buildings.
                    with missing.open('a') as f:
                        print(uid,file=f)
                    print('no facts',uid,result.status_code,flush=True)
                    consecutive = 0
                    continue
            except requests.RequestException as e:
                print(uid,type(e).__name__,flush=True)
        if data:
            target.write_text(json.dumps(data,ensure_ascii=False,sort_keys=True)+'\n')
            collected += 1
            consecutive = 0
        else:
            errors += 1
            consecutive += 1
        if consecutive >= 5:
            print('stopped after repeated failures',flush=True)
            break
        if collected%50==0:
            print('new',collected,'fetched',net,'errors',errors,'elapsed',round(time.monotonic()-start),flush=True)
    print('registry',len(records),'new',collected,'fetched',net,'errors',errors,'total',len(list(cache.glob('*.json'))),flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('registry', type=Path)
    parser.add_argument('--previous', type=Path, default=QA.parent.parent/'housing37/oa')
    parser.add_argument('--work', type=Path, default=QA)
    parser.add_argument('--fetch', action='store_true')
    parser.add_argument('--extended',action='store_true',
                        help='Also consider houses in good condition with no recorded lifecycle stage or undergoing occupied repairs.')
    parser.add_argument('--limit',type=int,default=3000)
    parser.add_argument('--delay',type=float,default=1.0)
    collect(parser.parse_args())
