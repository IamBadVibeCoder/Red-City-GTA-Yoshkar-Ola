"""Cross-check only structural fields in public Prawdom street and building cards.

Only request pages linked from a city/street list. The local cache is limited to
numbers, typology, floors, years, material, stair counts, area and source URLs.
Street summaries and house pages from this site count as *one* source.
"""
import argparse
from collections import defaultdict
import html
import json
from pathlib import Path
import re
import time
import requests

from homes_match import QA, key, read

HOST='https://prawdom.ru/'
TOWNS = {
    'г Йошкар-Ола':401099088,'пгт Медведево':600000345,'п Руэм':600002139,
    'пгт Краснооктябрьский':600000432,'п Знаменский':600001105,'с Семеновка':600004028,
    'п Нолька':600002830,'с Шойбулак':600004669,
}
LINK = re.compile(r'<a\b[^>]*href="/nsk\.php\?nse=([a-z0-9_%.-]+)\s*"[^>]*>([^<]{1,110})(?:<b>\.</b>)?</a>',re.I)
HOME = re.compile(r'<a title=" *(\d*)-эт,([^,"]*),([^"]*)" href="/dom.php\?hm=([a-z0-9_%.-]+)"[^>]*>([^<]{1,18})</a>',re.I)
FIELDS = {
    'Этажность':'floors','Материал несущих стен':'walls','Количество подъездов':'porches',
    'Дата (год) постройки':'year','Площадь здания':'area'
}


def store(path,value):
    path.write_text(json.dumps(value,ensure_ascii=False,sort_keys=True,indent=2)+'\n')


def streets(raw):
    return [{'id':uid,'street':html.unescape(label).strip()} for uid,label in LINK.findall(raw)]


def homes(raw):
    return [{'id':uid,'number':label,'floors':int(n) if n else None,'walls':wall.strip(),
             'type':typ.strip()} for n,wall,typ,uid,label in HOME.findall(raw)]


def house(raw):
    result={}
    for title,value in re.findall(r'<li>([^<>-]{1,50}) - ([^<>]{1,60})</li>',raw):
        field=FIELDS.get(title.strip())
        v=html.unescape(value).strip(' ,')
        if field=='walls' and v and v!='не выбран':
            result[field]=v.lower()
        elif field=='area' and re.fullmatch(r'\d+(?:[.,]\d+)?',v):
            result[field]=float(v.replace(',','.'))
        elif field in ('floors','year','porches') and v.isdigit() and int(v):
            result[field]=int(v)
    return result


def gather(args):
    folder=args.work/'prawdom'
    folder.mkdir(parents=True,exist_ok=True)
    records=read(args.work/'audit.json')
    unavailable=set((args.work/'unavailable.txt').read_text().split())
    lookup=defaultdict(list)
    for r in records:
        if r['town'] in TOWNS and not r['skipped'] in ('special geometry','another footprint','intersection','misplaced point'):
            lookup[(r['town'],*key(*r['address'].rsplit(', ',1)))].append(r)
    wanted={k[:2] for k in lookup}
    session=requests.Session()
    session.headers.update({'User-Agent':'RedCity-Architecture/1.0 (address verification, redcity12.pw)'})
    calls=0
    failed=0
    def get(label,url,parse):
        nonlocal calls,failed
        path=folder/(label+'.json')
        if path.exists():
            return read(path)
        if not args.fetch or calls>=args.limit:
            return []
        calls+=1
        time.sleep(max(1,args.delay))
        try:
            response=session.get(url,timeout=12,allow_redirects=False)
            if response.status_code in (403,429):
                raise RuntimeError(f'Server response {response.status_code}, stopping.')
            if response.status_code not in (200,404):
                raise requests.HTTPError(str(response.status_code))
            data=parse(response.content.decode('cp1251','replace')) if response.status_code==200 else []
            store(path,data)
            failed=0
            if calls%25==0:
                print('fetched',calls,'latest',label,flush=True)
            return data
        except requests.RequestException as e:
            failed+=1
            if failed>=4:
                raise
            print('not cached',label,type(e).__name__,flush=True)
            return []
    entries=defaultdict(list)
    for town,code in TOWNS.items():
        listing=get('citylist_'+str(code),HOST+f'k_city.php?d=99088&c={code}&f=0',streets)
        print(town,'streets',len(listing),flush=True)
        for street in listing:
            name=key(street['street'],'')[0]
            if (town,name) not in wanted:
                continue
            sid=street['id']
            for row in get('st_'+sid,HOST+'nsk.php?nse='+sid,homes):
                k=town,name,key('',row['number'])[1]
                if k in lookup:
                    entries[k].append(row)
    result=[]
    for k,options in sorted(entries.items()):
        if len(lookup[k])!=1 or len(options)!=1:
            continue
        r=lookup[k][0]
        candidate=options[0]
        uid=candidate['id']
        url=HOST+'dom.php?hm='+uid
        data=None
        if args.details and args.details in ('all','issues'):
            seen=bool(r['oa']) or r['uid'] in unavailable
            need = (seen and (not r['result'] or not r['result'][5] or r['notes'])) or r['extended'] or 'Павленко' in r['address']
            if need or args.details=='all':
                data=get('home_'+uid,url,house) or None
        result.append(dict(id=r['id'],address=r['address'],town=r['town'],url=url,entry=candidate,house=data))
    store(args.work/'cross.json',result)
    print('street matches',len(result),'with full reports',sum(bool(x['house']) for x in result),'network',calls)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--work',type=Path,default=QA)
    parser.add_argument('--fetch',action='store_true')
    parser.add_argument('--limit',type=int,default=500)
    parser.add_argument('--delay',type=float,default=1)
    parser.add_argument('--details',choices=['all','issues'])
    gather(parser.parse_args())
