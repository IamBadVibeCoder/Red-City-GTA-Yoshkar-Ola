"""Read only the structural columns of the city's apartment repair programme."""
from hashlib import sha256
from pathlib import Path
import argparse
import html
import json
import re
import urllib.request

import pymupdf

QA = Path(__file__).resolve().parents[3] / 'red-city-qa/city41/cadastre'
DOCUMENTS = [
    ('https://i-ola.ru/upload/iblock/f07/post2399_2015_12_pril.pdf',
     '563474dff66262667fac90da50cf666a52a228e927ba4e6d75f2f4881415ce09'),
    ('https://i-ola.ru/upload/iblock/22b/post2016_1588_pril_1.pdf',
     'f103e8ac1107ec5b2fdec8251ed1a350172c031b5a1a7081e1c0a6ef00a5cff1'),
    ('https://i-ola.ru/upload/iblock/509/Post2018_546_pril1.pdf',
     'bd4b48d2973273cf15e637bf8cf4e19282868a6ea804fbded51e5a4d138e200b'),
    ('https://i-ola.ru/upload/iblock/ed9/Post2021_392_pril1.pdf',
     'e550921178304648a4fbd24adc2ccae25eea286be771028ae1d2da85a1583651'),
    ('https://i-ola.ru/upload/iblock/cc9/idqda4pc53elu01pacnxwz1xm162z662/Post2025_276_pril1.pdf',
     'b2fe009bd099b6776ec9a4d4dfbd36fba2fe442900d16017634f325629659786'),
    ('https://i-ola.ru/upload/iblock/4e7/33cwdn92hkv1vl2rsny07caz6l7gj5an/Post2025_1474_pril1.pdf',
     '9c7ed5a621d463f52ff8c408f775ba61f199febe5e2d16ef65b6dc8ec4ae7354')
]


def municipal(folder):
    for url, checksum in DOCUMENTS:
        path = folder / url.rsplit('/',1)[1]
        if not path.exists():
            with urllib.request.urlopen(url,timeout=30) as reply:
                raw = reply.read()
            if sha256(raw).hexdigest()!=checksum:
                raise ValueError(f'City publication changed, review before use: {url}')
            path.write_bytes(raw)
        if sha256(path.read_bytes()).hexdigest()!=checksum:
            raise ValueError(f'Bad copy: {path}')
        with pymupdf.open(path) as book:
            for n,page in enumerate(book,1):
                for table in page.find_tables():
                    for row in table.extract():
                        if len(row)<8 or not (row[0] or '').isdigit() or 'Йошкар' not in str(row[1]):
                            continue
                        address = ' '.join(row[1].split())
                        year, levels, stairs, area = (''.join((row[i] or '').split()).replace(',','.') for i in [2,5,6,7])
                        if not (re.fullmatch(r'(?:19|20)\d\d',year) and levels.isdigit() and stairs.isdigit() and row[4] and re.fullmatch(r'\d+(?:\.\d+)?',area)):
                            print('Incomplete row, skipping',path.name,n,row[0],address,year,row[4:8])
                            continue
                        yield dict(url=url,page=n,row=int(row[0]),address=address,year=int(year),
                                   walls=' '.join(row[4].split()),floors=int(levels),porches=int(stairs),area=float(area))


DANGER = 'https://i-ola.ru/city/construction_and_housing/resettlement/avardom.php'


def emergency_register():
    # Keep only the address, council decision and row number. Recognition
    # requires review, it is not evidence that the house is already gone.
    with urllib.request.urlopen(DANGER,timeout=25) as response:
        page=response.read().decode('utf-8')
    data=[]
    for row in re.findall(r'<tr\b[^>]*>(.*?)</tr>',page,re.I|re.S):
        cells=[' '.join(html.unescape(re.sub('<[^>]*>',' ',c)).split())
               for c in re.findall(r'<td\b[^>]*>(.*?)</td>',row,re.I|re.S)]
        if len(cells)==3 and cells[0].isdigit() and re.search(r'20[12]\d',cells[2]):
            data.append(dict(row=int(cells[0]),address=cells[1],decision=cells[2]))
    return data


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--work',type=Path,default=QA)
    folder = parser.parse_args().work
    folder.mkdir(parents=True,exist_ok=True)
    records = list(municipal(folder))
    (folder/'municipal.json').write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n')
    print('Read',len(records),'rows')
    data=emergency_register()
    digest=sha256(json.dumps(data,ensure_ascii=False,sort_keys=True).encode()).hexdigest()
    print('Emergency register',len(data),'rows',digest)
    (folder/'emergency.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
