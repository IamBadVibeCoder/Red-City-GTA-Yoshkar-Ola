"""Additional city minibuses. See docs/shuttle-geography.md for route versions."""
import hashlib
import json
import math
from pathlib import Path
import sys

import bus


LINES = [
    ('1К', [15730349], 'через Чавайна'),
    ('1К', [15730350], 'через Комсомольскую'),
    ('22К', [380499], 'через Госархив'),
    ('22К', [11940342], 'через Сомбатхей'),
    ('40К', [16343598, 16388135], 'Ветеран — Туруново-3'),
    ('17К', [11961704, 11961706], 'Прохорова — Семёновка'),
    ('21К', [16340699, 16340700], 'Звёздный — Яна Крастыня'),
]
KRASTYNYA = (-3775.1, -27.4)
# Keep the west edge on the asphalt between the residential buildings.
TURNS = {**bus.TURNS, KRASTYNYA: (7.5, 0, 5.4, 27)}
# Alighting points are on the same platform. This neither edits OSM data
# nor changes the coordinates used by the existing bus and trolley services.
WAIT = {
    (1595.9, 851): (1596, 847.1),
    (2995, 260.4): (2998.7, 261.7),
    (1658.6, 451.3): (1662.7, 452.9),
}
# Surveyed OSM junction vertices are on the road centreline, not a lane.
# Shift the line up to the listed distance from the right kerb, easing back
# to the unmodified axis on both sides. A tangent is given to match only
# the affected direction, including when another route uses the same turn.
# x, z,heading (north-clockwise, radians), inward metres, half-length
CLEARANCE = [
    (-1541.8, -1381, -3.1, 1.17, 29),
    (-25, -881, -.42, .69, 28),
    (229, 463, -2.75, .95, 29),
    (2682, -404, 1.10, 1.32, 25),
    (3199, -74, 2.21, 1.38, 27),
    (761, 679, -1.37, .88, 30),
    (-1543, -1375.8, -1.67, .82, 29),
    (5683, 759, 3.03, .86, 27),
    (1554.3, 825.8, -.70, .83, 25),
    (5514.5, -1868.6, -2.55, 1.86, 28),
    (2310.2, 584, -2.78, .93, 26),
    (4022.1, 1445.6, 2.47, 1.12, 24),
]


def connect(data, world):
    # Семёновка. Follow the service-road loop around the boarding school
    # instead of reversing instantly on Интернатская улица.
    inbound = data[11961704][0]
    outbound = data[11961706][0]
    bus.append(inbound, bus.section(world, 10122))
    corner = (4681.2, -1871.8)
    start = bus.section(world, 6422, True)
    end = bus.section(world, 16971, True)
    bus.append(inbound, start[:start.index(corner)+1])
    bus.append(inbound, end[end.index(corner):])
    del outbound[:outbound.index(inbound[-1])]

    # Яна Крастыня. The two mapped relations stop and start at different
    # locations. Continue up the same road, turn on an estimated apron just
    # north of the return platform, then follow the one-way terminal loop
    # at Звёздный on the other end.
    inbound = data[16340699][0]
    outbound = data[16340700][0]
    bus.append(inbound, bus.section(world, 12628, True))
    arm = bus.section(world, 12629, True)[:2]
    bus.append(inbound, arm)
    bus.append(inbound, arm[::-1])
    bus.append(outbound, bus.section(world, 12484))
    if arm[-1] != KRASTYNYA:
        raise ValueError('Check the apron on Яна Крастыня')
    # Southbound platform, same paired stop as on line 24-П.
    for p in data[380499][1]:
        if p[:2] == [3479.1, 859.6]:
            p[:] = [3455, 921.1, 'Микрорайон Дубки']


def adjust_path(coords):
    v = [complex(x, z) for x, z in zip(coords[::2], coords[1::2])]
    shifts = []
    at = 0
    for a, b in zip(v, v[1:]):
        length = abs(b-a)
        if length == 0:
            continue
        u = (b-a)/length
        for x, z, yaw, amount, half in CLEARANCE:
            normal = complex(math.cos(yaw), math.sin(yaw))
            if ((u*1j)/normal).real < .84:
                continue
            p = (complex(x, z)-a)/u
            if abs(p.imag) > 3 or p.real < 0 or p.real >= length:
                continue
            center = at+p.real
            if not any(abs(c-center) < half for c, n, h in shifts):
                shifts.append((center, -normal*amount, half))
        at += length

    out = []
    at = 0
    for a, b in zip(v, v[1:]):
        length = abs(b-a)
        local = [(c, n, h) for c, n, h in shifts if at < c+h and at+length > c-h]
        count = max(1, math.ceil(length/4)) if local else 1
        for k in range(count):
            s = at+length*k/count
            pos = a+(b-a)*k/count
            for center, shift, half in local:
                t = abs(s-center)/half
                if t < 1:
                    pos += shift*(.5+.5*math.cos(math.pi*t))
            out.extend((bus.rounded(pos.real), bus.rounded(pos.imag)))
        at += length
    return out+out[:2]


def prune(path):
    # Extremely short collinear edges at OSM junctions can limit the
    # radius of the bus fillet. Preserve junctions and real bends.
    out = [path[0]]
    for b, c in zip(path[1:], path[2:]):
        x, y, z = [complex(*v) for v in (out[-1], b, c)]
        # Start the right turn one control point sooner at Интернатская.
        if b == (4676.6, -1869.9):
            continue
        if abs(x-z) > 0 and min(abs(x-y), abs(y-z)) < 14 and all(
            abs(y-complex(*p)) > 220 for p in TURNS
        ):
            v = (y-x)/(z-x)
            if 0 < v.real < 1 and abs(v.imag)*abs(z-x) < .25:
                continue
        out.append(b)
    return out+[path[-1]]


def build(world, data):
    connect(data, world)
    data = {k: (prune(path), stops) for k, (path, stops) in data.items()}
    lines, extra = bus.build(world, data, LINES, TURNS)
    for line in lines:
        for p in line['platforms']:
            if tuple(p[:2]) in WAIT:
                p[:2] = WAIT[tuple(p[:2])]
        line['path'] = adjust_path(line['path'])
    # Keep the original pads for Руэм, Туруново-3 etc.
    return lines, dict(source=extra['source'], pads=[
        p for p in extra['pads'] if (p['x'], p['z']) == KRASTYNYA
    ])


def assemble(pbf):
    world = json.loads((bus.ROOT / 'public/data/world.json').read_text())
    with pbf.open('rb') as file:
        if world['sourceSha256'] != hashlib.file_digest(file, 'sha256').hexdigest():
            raise ValueError('Use the PBF corresponding to the game map.')
    lines, aprons = build(world, bus.extract(pbf, LINES))
    bus.save(bus.ROOT / 'src/life/shuttle-lines.json', lines)
    bus.save(bus.ROOT / 'src/geo/shuttle-aprons.json', aprons)


if __name__ == '__main__':
    assemble(Path(sys.argv[1]))
