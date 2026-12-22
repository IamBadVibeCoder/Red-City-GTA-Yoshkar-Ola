"""Conservative joins between the shipped game, OSM, GIS ЖКХ and housing passports.

Never match a building by coordinates alone. The export only supplements ordinary
buildings. Courtyards, geometry, door positions, tenant records and indices stay
under the control of the game.
"""
import argparse
from collections import Counter, defaultdict
from hashlib import sha256
import gzip
import json
from pathlib import Path
import re
import shapely as sh
from homes_collect import QA, ROOT, registry

GIS = '5d78307e30eaef3049d8d2bc3c8751f69cb0f079a07aee36fa997b9325c9d48f'
OSM = '57fee83f1a0381562fa4eb7a015f1c60caa590024c38bd92d459d5d7581775fb'
HOUSING = {'residential','dormitory','house','detached','apartments','yes','terrace'}
# These blocks acquired hand-authored entrances and surface finishes
# since the baseline was captured. Keep their records for audit only.
MANUAL = {448,463,465,466}
STREET = re.compile(r'\b(?:улица|ул|проспект|пр-кт|просп|пр-т|пр-д|пр|переулок|пер|проезд|'
                    r'площадь|пл|бульвар|бул|б-р|шоссе|ш|набережная|наб)\b\.?')
# These are alternate orders/abbreviations, not similar-sounding or renamed streets.
NAMES = {
    'сернурскийтр':'сернурскийтракт','кокшайскийтр':'кокшайскийтракт',
    'трактсернурский':'сернурскийтракт','лениголикова':'голикова','сжилина':'сергеяжилина',
    'добролюбова2й':'2йдобролюбова','транспортный3й':'3йтранспортный',
    'яэшпая':'яковаэшпая','йкырли':'йыванакырли','8емарта':'8марта','пкурсантов':'подольскихкурсантов',
    'кмаркса':'карламаркса','воиновинтеранционалистов':'воиновинтернационалистов',
    'воиновинтернациалистов':'воиновинтернационалистов','зкосмодемьянской':'зоикосмодемьянской','ленинскому':'ленинский'
}
WALLS = {
    'кирпич':'brick','стены кирпичные':'brick','кирпичные':'brick','кирпичный':'brick',
    'панельные':'panel','панельный':'panel','панели':'panel',
    'панели керамзитобетонные':'panel','стены из несущих панелей':'panel',
    'стены из слоистых железобетонных панелей':'panel','стены из ж/б панелей':'panel',
    'деревянные':'wood','деревянный':'wood','монолитные':'concrete','монолитный':'concrete','монолит':'concrete'
}


def read(path):
    return json.loads(path.read_text())


def clean(value):
    return re.sub(r'[^а-я0-9a-z]', '', value.lower().replace("ё","е"))


def key(street, number):
    s = clean(STREET.sub('',street.lower()))
    return NAMES.get(s,s),clean(number)


def location(row):
    x = float(row['longitude'])
    z = float(row['latitude'])
    return sh.Point((x-47.89)*61370,(56.634-z)*111350)


def municipal_key(address):
    # Most reports add work-specific stair numbers after the house number.
    # The unqualified building-wide count is in a separate numeric column.
    s = re.sub(r'^г\.?\s*Йошкар-?Ола[ ,]*','',address,flags=re.I).lower().replace('ё','е')
    town = 'г Йошкар-Ола'
    village = re.match(r'^([сд])\.\s*(семеновка|савино)[ ,]+',s)
    if village:
        town = village[1]+' '+village[2].capitalize()
        s = s[village.end():]
    m = re.match(r'^(.+?)(?:,\s*|\s+)д\.\s*(\d+[- ]?[а-я]?)(?=\s|$|,|\()',s)
    if not m:
        m = re.fullmatch(r'(.+?)[ ,]+(\d+[а-я]?)(?:\s*\(.*)?',s)
    if m:
        return (town,*key(*m.groups()))


def single(values):
    all_values = set(x for x in values if x is not None)
    if len(all_values)==1:
        return next(iter(all_values))


def year_of(s):
    if s.isdigit() and 1750<int(s)<=2026:
        return int(s)


def cadastre(s):
    if re.fullmatch(r'12:\d+:\d+:\d+',s):
        return tuple(map(int,s.split(':')))


def equivalent(a,b,tolerance):
    # Use the larger denominator. Square metres can include basements/shops.
    return a and b and min(a,b)>=max(a,b)*(1-tolerance)


def matched_passport(r, passport, counts):
    """FIAS is always identical; check independent structural attributes too."""
    if not passport:
        return 'absent'
    cad = cadastre(r['cadastral_number'])
    other = cadastre(passport.get('cadastre',''))
    if cad and counts[cad]>1:
        return 'ambiguous cadastre'
    if cad and other and cad!=other:
        return 'cadastre mismatch'
    built = year_of(r['building_year'] or r['comissioning_year'])
    year = passport.get('year')
    if year and built and abs(year-built)>1:
        return 'year mismatch'
    flats = int(r['flats'] or 0)
    old = passport.get('flats')
    if old and flats and abs(flats-old)>max(3,.19*flats):
        return 'flat count mismatch'
    close_flats = bool(flats and old and abs(flats-old)<=max(1,.08*flats))
    close_area = equivalent(float(r['total_area'] or 0),passport.get('area'),.08)
    if cad and cad==other and ((year and built) or close_flats or close_area):
        return 'cadastre'
    if year and built and (close_flats or close_area):
        return 'structure'
    if close_flats and close_area and (year or built):
        return 'area'
    return 'insufficient evidence'


def cross_check(row, record):
    """Treat mirrored reports as one source, even if they agree.

    Prawdom carries no FIAS ID here. Require the exact town, street and
    number, together with the year, footprint match and a similar area.
    """
    details=record.get('house')
    if not details:
        return None
    year=year_of(row['building_year'] or row['comissioning_year'])
    if not year or year!=details.get('year') or not details.get('floors'):
        return None
    if not equivalent(float(row['total_area'] or 0),details.get('area'),.08):
        return None
    return details


def geometry_issue(i, k, row, polygons, idx, addresses, snap, world, tags):
    b = world[i]
    p = polygons[i]
    if i in MANUAL or not snap or b.get('addr')!=snap[0] or b.get('estimated') or snap[6] or b.get('parts') or b.get('spans'):
        return 'special geometry'
    if any(p.distance(polygons[j])<100 for j in addresses[k] if j!=i):
        return 'another footprint'
    if tags.get('overlap',0)<.97 or tags.get('building:parts') or tags.get('building:part'):
        return 'OSM overlap'
    if any(j!=i and p.intersection(polygons[j]).area>2 for j in idx.query(p)):
        return 'intersection'
    if location(row).distance(p)>4 and any(j!=i for j in idx.query(location(row),predicate='within')):
        return 'misplaced point'
    year = year_of(row['building_year'] or row['comissioning_year'])
    if snap[3] and year and snap[3]!=year:
        return 'game year differs'


def assess(snap, tags, area, row, sources, previous):
    address,n,height,game_year,game_material,face,_,doors,estimated,double,public = snap
    notes = []
    actual = doors-estimated+double
    built = year_of(row['building_year'] or row['comissioning_year'])
    stairs = single(d.get('porches') for d in sources)
    wall = single(WALLS.get(d.get('walls','').lower()) for d in sources)
    floors = single(d.get('floors') for d in sources)
    recorded_year = single(d.get('year') for d in sources)
    flats = int(row['flats'] or 0)
    new_year = None
    if not game_year and recorded_year and recorded_year==built:
        new_year = recorded_year
    if not stairs and any(d.get('porches') for d in sources):
        notes.append('stair conflict')
    if not wall and any(WALLS.get(d.get('walls','').lower()) for d in sources):
        notes.append('material conflict')
    if not floors and any(d.get('floors') for d in sources):
        notes.append('floor conflict')
    target = n
    if floors and floors!=n:
        explicit = any(tags.get(k) for k in ('height','building:height','building:levels','roof:levels','roof:height'))
        measured = [d['area']/area for d in sources if d.get('area')]
        if previous or explicit or height!=(n*31+6)/10 or n not in (1,3,5):
            notes.append('protected height')
        elif not (1<=floors<=5 and recorded_year and built and abs(recorded_year-built)<=1):
            notes.append('unsupported height')
        elif not any(.6*floors<=v<=1.19*floors and abs(v-floors)<abs(v-n) for v in measured):
            notes.append('area does not support height')
        else:
            target=floors
    if stairs:
        if tags.get('building:entrances') and str(stairs)!=tags['building:entrances']:
            notes.append('OSM entrances differ')
            stairs=None
        elif stairs<actual or not (1<=stairs<=18 and 60<=area/stairs<=860):
            notes.append('stair count implausible')
            stairs=None
        elif flats and not .72<=flats/(stairs*(floors or n))<=14:
            notes.append('units per entrance implausible')
            stairs=None
        elif (floors and abs(floors-target)>1) or 'floor conflict' in notes:
            notes.append('check number of blocks')
            stairs=None
    plan = WALLS.get(row['plan_series'].lower().strip())
    if wall and plan and wall!=plan:
        notes.append('plan conflict')
        wall=None
    if wall and (game_material or face or tags.get('building:material') or tags.get('facade:material')):
        if game_material and wall!=game_material:
            notes.append('existing material differs')
        wall=None
    if wall=='wood' and (target>3 or (built and built>=2010)):
        notes.append('unconfirmed timber')
        wall=None
    if not wall and not stairs and target==n and not new_year:
        return None,notes
    return [address,n,target,wall,stairs,new_year], notes


def match(args):
    folder=args.work
    data=read(args.world)
    snapshot=read(folder/'v40.json')
    if data['sourceSha256']!=OSM or snapshot['source']!=OSM or sha256(args.registry.read_bytes()).hexdigest()!=GIS:
        raise ValueError('Survey source changed. Re-evaluate the join before using it.')
    world = data['buildings']
    houses = snapshot['houses']
    raw = read(folder/'raw.json')
    if len(raw)!=len(world) or len(houses)<len(world):
        raise ValueError('Mismatched snapshots')
    previous = set(r[0] for r in read(ROOT/'src/geo/housing-records.json')['homes'])
    danger=read(folder/'emergency.json')
    if sha256(json.dumps(danger,ensure_ascii=False,sort_keys=True).encode()).hexdigest()!='887c7d118e81c045c742037c39ac43b3999a020be90de6691888b22803fd0486':
        raise ValueError('Review the amended resettlement programme before use.')
    resettlement={municipal_key(a['address']):a for a in danger}
    cross = {}
    if not args.initial:
        cross = {d['id']:d for d in read(folder/'cross.json')}
    city=defaultdict(list)
    publications=read(folder/'municipal.json')
    for item in publications:
        city[municipal_key(item['address'])].append(item)
    addresses=defaultdict(list)
    polygons=[]
    for i,b in enumerate(world):
        polygons.append(sh.Polygon(zip(b['p'][::2],b['p'][1::2])))
        if b.get('addr') and b['type'] in HOUSING:
            addresses[key(*b['addr'].rsplit(', ',1))].append(i)
    idx=sh.STRtree(polygons)
    records=list(registry(args.registry,extended=True))
    counts=Counter(cadastre(r['cadastral_number']) for r in records)
    candidates=defaultdict(list)
    seen=set()
    stats=Counter()
    for r in records:
        uid=r['fias_id']
        if uid in seen:
            raise ValueError(f'FIAS collision {uid}')
        seen.add(uid)
        m=re.search(r', ([^,]+), ([^,]+), д\. (.+)$',r['full_address'])
        if not m:
            stats['no street']+=1
            continue
        town=m[1]
        k=key(m[2],m[3])
        q=location(r)
        nearby=[i for i in addresses[k] if polygons[i].distance(q)<15]
        if len(nearby)!=1:
            stats['no unambiguous footprint']+=1
            continue
        candidates[nearby[0]].append((k,town,r))
    homes=[]
    log=[]
    published=set()
    for i,opts in sorted(candidates.items()):
        if len(opts)!=1:
            stats['nonunique registry']+=len(opts)
            continue
        k,town,r=opts[0]
        snap=houses[i]
        reason=geometry_issue(i,k,r,polygons,idx,addresses,snap,world,raw[i])
        uid=r['fias_id']
        file=folder/'addresses'/(uid+'.json')
        document=read(file) if file.exists() else {}
        evidence=matched_passport(r,document,counts)
        passport = document if evidence in ('cadastre','structure','area') else {}
        yr=year_of(r['building_year'] or r['comissioning_year']) or passport.get('year')
        municipal=[d for d in city[town,*k] if yr and abs(d['year']-yr)<=1]
        secondary=cross.get(i,{})
        if secondary and (secondary['town']!=town or secondary['address']!=world[i]['addr']):
            raise ValueError('Address cross-check and footprint disagree')
        details=cross_check(r,secondary)
        # A conflicting cadastral record, date or apartment count may mark
        # another block of a phased building. A mirrored page must never
        # restore those disputed fields.
        if evidence not in ('cadastre','structure','area','absent','insufficient evidence'):
            details=None
        notice=resettlement.get((town,*k))
        if not reason and notice:
            reason='listed for resettlement'
        if not reason and (r['condition']!='Исправный' or document.get('condition') in ('Аварийный','Ветхий')):
            reason='review condition'
        extended = r['life_cycle_stage']!='Эксплуатация'
        if extended and not reason:
            # Empty status is not a reason to add dwellings to the map. Only
            # enrich an existing unambiguous footprint when another document
            # independently confirms the date/area or cadastral reference.
            if location(r).distance(polygons[i])>4 or not passport or not (evidence=='cadastre' or municipal):
                reason='unconfirmed status'
        published.update((d['url'],d['page'],d['row']) for d in municipal)
        audit=dict(id=i,address=world[i]['addr'],town=town,uid=uid,cadastre=r['cadastral_number'],
                   extended=extended,gisYear=r['building_year'] or r['comissioning_year'],gisFlats=r['flats'],gisInternal=r['internal_walls_type'],
                   distance=round(location(r).distance(polygons[i]),3),area=round(polygons[i].area,1),
                   v40=snap,osmLevels=raw[i].get('building:levels'),status=evidence,oa=document,municipal=municipal,
                   condition=r['condition'],resettlement=notice,cross=secondary.get('url'),crossMatched=bool(details),
                   skipped=reason,notes=[],result=None)
        log.append(audit)
        if reason:
            stats[reason]+=1
            continue
        sources = ([passport] if passport else []) + municipal + ([details] if details else [])
        if not sources:
            stats[evidence]+=1
            continue
        out,notes=assess(snap,raw[i],polygons[i].area,r,sources,i in previous)
        audit['notes']=notes
        if out:
            audit['result']=[i,*out]
            homes.append(audit['result'])
            stats['selected']+=1
        else:
            stats['no change']+=1
    assert sum(stats.values())==len(records)
    compact=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'))
    payload='{"source":"'+OSM+'","homes":[\n  '+',\n  '.join(map(compact,homes))+'\n]}\n'
    verified=[d for d in log if d['result']]
    results={'inputs':len(records),'unique':len(log),'supplement':sum(d['extended'] for d in verified),'municipalRows':len(publications),
             'municipalMatches':len(published),'audit':dict(stats),
             'evidence':dict(Counter(d['status'] for d in verified)),
             'towns':dict(Counter(d['town'] for d in verified)),
             'material':dict(Counter(row[4] for row in homes if row[4])),
             'crossCards':len(cross),'crossMatched':sum(d['crossMatched'] for d in log),
             'crossUsed':sum(d['crossMatched'] for d in verified),
             'height':sum(row[2]!=row[3] for row in homes),'year':sum(bool(row[6]) for row in homes),
             'stairs':sum(bool(row[5]) for row in homes),
             'discrepancies':sum(d['result'][5]!=d['v40'][7]+d['v40'][9] for d in verified if d['result'][5]),
             'gzip':len(gzip.compress(payload.encode(),mtime=0))}
    (folder/'audit.json').write_text(json.dumps(log,ensure_ascii=False,indent=2)+'\n')
    (folder/'summary.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
    (folder/'preview.json').write_text(payload)
    if args.publish:
        if args.initial or not cross or any(not (folder/'prawdom'/('home_'+r['entry']['id']+'.json')).exists() for r in cross.values()):
            raise ValueError('Complete the additional address check before publishing.')
        missing=set((folder/'unavailable.txt').read_text().split())
        pending=seen-missing-{p.stem for p in (folder/'addresses').glob('*.json')}
        if pending:
            raise ValueError(f'{len(pending)} registry entries still pending')
        (ROOT/'src/geo/homes41.json').write_text(payload)
    print(json.dumps(results,ensure_ascii=False,indent=2))


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('registry',type=Path)
    parser.add_argument('--work',type=Path,default=QA)
    parser.add_argument('--world',type=Path,default=ROOT/'public/data/world.json')
    parser.add_argument('--publish',action='store_true')
    parser.add_argument('--initial',action='store_true',help='First pass for the secondary lookup')
    match(parser.parse_args())
