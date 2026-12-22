"""Rebuild 5К and 137-П from the same regional PBF as the city.

Writes standalone proposals for review. Existing public route arrays and map
files are never changed. The closed 34К is intentionally absent.
"""
import hashlib
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools' / 'geo'))
import bus
import shuttles

OUT = ROOT.parent / 'red-city-qa/city41/transit/west'
LINES = [('5К', [1605721, 11940343], 'Луговая — Мышино'),
         ('137-П', [13764549, 13764547], 'Автовокзал — Светлый')]
LUGOVAYA = (1690.6, -2088.7)
SVETLY = (-3296.9, 9086.2)
TURNS = {LUGOVAYA: (8.5, 0, -7.3, 38), SVETLY: (8.5, 0, 5.7, 37)}
WAIT = {
    (-1500.3, 6938.3): (-1500.9, 6938),
}
CLEARANCE = [
    (822.31, -1054.57, -2.2, 1.49, 26),
    (755.96, 677.55, -1.36, .86, 27),
    (-1337.11, 6603.6, -2.64, .79, 27),
    (2498.09, 1006.06, .33, .95, 14),
    (-3630.3, -2528.2, -2.9, 1.1, 21),
    (383.3, -722.9, -2.79, 1.35, 44),
    (633.61, 629.66, -1.18, .77, 29),
    (272.93, 802.57, -2.86, .85, 24),
    (-1740.54, 7341.73, -2.65, 1.28, 29),
    (-2226.66, 8903.13, -2.34, .86, 27),
]


COACH = [2574.2, 1007.6, 'Автовокзал, платформа №5']
COACH_EXIT = [2511.2, 1035.5, 'Автовокзал, высадка']
SVETLY_TURN = [-2249, 8899, 'Поворот на Светлый']
SVETLY_LAST = [-3289.9, 9079.4, 'Светлый']
EXTRA = [COACH, COACH_EXIT, SVETLY_TURN, SVETLY_LAST]


def connect(world, data):
    # The return relation would reverse in the north aisle immediately
    # after crossing platform 5. Approach from the western service loop
    # instead, the same perimeter used by the city's 3-П service.
    inbound = data[13764547][0]
    del inbound[inbound.index((2506.3, 1036.4))+1:]
    for i in [11443, 10759, 11563, 11562]:
        bus.append(inbound, bus.section(world, i, True))
    # The small OSM return at the western entrance describes a car. Use
    # the paved inside edge for the bus's swept wheelbase.
    i = inbound.index((2501.4, 1050.8))
    j = inbound.index((2501.2, 1028.7))
    inbound[i+1:j] = [(2505.6, 1037.9), (2505.8, 1034.6),
                      (2505.1, 1032.1), (2503.7, 1030.2)]
    assert inbound[-1] == data[13764549][0][0]
    # ITS 586 and 585 continue to Makarenko St, beyond the old OSM
    # terminus. Use the existing road through the village in both directions.
    bus.append(data[13764549][0], bus.section(world, 3190))
    inbound[:0] = bus.section(world, 3190, True)[:-1]
    stations = data[13764549][1]
    stations[:] = [COACH, *[stations[i] for i in [3,5,6,10,11,12,13,14]], SVETLY_TURN, SVETLY_LAST]
    stations = data[13764547][1]
    stations[:] = [SVETLY_LAST, *[stations[i] for i in [1,2,3,4,5,6,8,10,11,12]], COACH_EXIT]
    stations[1][2] = 'Поворот на Светлый'
    stations[-3][2] = 'Марий Парк'


def assemble(pbf, reuse=False):
    OUT.mkdir(exist_ok=True, parents=True)
    world = json.loads((ROOT / 'public/data/world.json').read_text())
    with pbf.open('rb') as file:
        if world['sourceSha256'] != hashlib.file_digest(file, 'sha256').hexdigest():
            raise ValueError('Use the PBF corresponding to the game map.')
    if not reuse:
        data = bus.extract(pbf, LINES)
        bus.save(OUT / 'source.json', data)
    data = {int(k): ([tuple(p) for p in path], stations)
            for k, (path, stations) in json.loads((OUT / 'source.json').read_text()).items()}
    connect(world, data)
    data = {k: (shuttles.prune(path), stops) for k, (path, stops) in data.items()}
    lines, extra = bus.build(world, data, LINES, TURNS)
    existing = {(p['x'], p['z']): p.get('name') for p in world['stops']}
    additions = {}
    for line in lines:
        for stop in line['platforms']:
            if tuple(stop[:2]) in shuttles.WAIT:
                stop[:2] = shuttles.WAIT[tuple(stop[:2])]
            src = tuple(stop[:2])
            if src in WAIT:
                stop[:2] = WAIT[src]
            dest = tuple(stop[:2])
            if list(dest) in [s[:2] for s in EXTRA] and dest not in existing:
                additions[src] = [*src, *dest, stop[2]]
        shuttles.CLEARANCE = CLEARANCE
        line['path'] = shuttles.adjust_path(line['path'])
        print(line['ref'], len(line['path'])//2, len(line['platforms']))
    print('turns', len(extra['pads']), 'stops', len(additions))
    bus.save(OUT / 'lines.json', lines)
    bus.save(OUT / 'aprons.json', dict(source=world['sourceSha256'], stops=list(additions.values()), pads=extra['pads']))


if __name__ == '__main__':
    assemble(Path(sys.argv[1]), '--reuse' in sys.argv)
