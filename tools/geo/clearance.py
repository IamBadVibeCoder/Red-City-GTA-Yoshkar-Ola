"""Fit estimated street widths against walls. Run offline with Shapely 2 and Node 22."""
import json
import math
from pathlib import Path
import subprocess
from collections import defaultdict, Counter
import shapely as sh
from shapely.ops import nearest_points

root = Path(__file__).resolve().parents[2]
world = json.loads(subprocess.check_output(['node', 'tools/geo/clearance.mjs'], cwd=root))


def pairs(coords):
    return list(zip(*[iter(coords)] * 2))


walls = [sh.Polygon(pairs(p), [pairs(h) for h in holes]) for p, holes in world['buildings']]
walls = [p if p.is_valid else sh.make_valid(p) for p in walls]
tree = sh.STRtree(walls)
segments = {i: ((ax, az), (bx, bz), width, adjustable)
            for i, way, ax, az, bx, bz, width, adjustable in world['segments']}
roads = defaultdict(set)
for index, path in enumerate(world['ways']):
    for pt in pairs(path):
        roads[pt].add(index)

# Only short lateral adjustments at unfixed nodes. Preserve the exact location
# of crossings, signals, platforms, bridge joints and the dedicated Pavlenko fit.
fixed = set(map(tuple, world['fixed']))
attached = defaultdict(set)
for i, (a, b, width, allowed) in segments.items():
    attached[a].add(i)
    attached[b].add(i)
    if (not allowed and width > 4.5) or math.dist(a, b) < 5 or 274 in roads[a] or 274 in roads[b]:
        fixed.update([a, b])

lines = sh.linestrings([[a, b] for a, b, _, _ in segments.values()])
ids = list(segments)
near = defaultdict(list)
for si, bi in zip(*tree.query(lines, predicate='dwithin', distance=8.5)):
    near[ids[si]].append(walls[bi])

moved = {}


def line(i):
    a, b = segments[i][:2]
    return sh.LineString([moved.get(a, a), moved.get(b, b)])


def closest(i):
    return min((line(i).distance(poly) for poly in near[i]), default=100)


def chunks(length):
    return 1 if length <= 240 else math.ceil(length/128)


# Prefer the original centreline. If only one side is obstructed, move
# connected paths together towards the open verge. Maximize the tightest gap first. Protect
# the neighbours of every node and limit changes of direction.
for i in sorted(segments, key=lambda j: -math.dist(*segments[j][:2])):
    a, b, width, allowed = segments[i]
    if not allowed or not near[i] or (a in fixed and b in fixed):
        continue
    segment = line(i)
    poly = min(near[i], key=segment.distance)
    dist = segment.distance(poly)
    if dist >= width / 2 or dist < 1:
        continue
    p, q = nearest_points(segment, poly)
    x, z = (p.x-q.x)/dist, (p.y-q.y)/dist
    points = [v for v in (a, b) if v not in fixed and v not in moved]
    if not points:
        continue
    related = set.union(*(attached[v] for v in points))
    keep = {j: min(closest(j), segments[j][2]/2 + .12) for j in related if j != i}
    amount = min(width/2 - dist + .4, 2.2)
    best, choice = min(dist, width/2+.24), {}
    for k in range(1, math.ceil(amount*10)+1):
        for v in points:
            moved[v] = round(v[0]+x*k/10, 1), round(v[1]+z*k/10, 1)
        if any(moved[v] in roads or math.dist(v, moved[v]) > 2.25 for v in points):
            continue
        if any(line(j).length < .84 * math.dist(*segments[j][:2]) or
               chunks(line(j).length) != chunks(math.dist(*segments[j][:2])) for j in related):
            continue
        score = min(closest(i), width/2 + .24)
        if score < best+.04:
            continue
        for j, gap in keep.items():
            room = closest(j)
            if room < gap-.001:
                if not segments[j][3] or gap >= segments[j][2]/2 or room < 1.8:
                    score = 0
                    break
                score = min(score, room)
        if score > best+.04:
            best, choice = score, {v: moved[v] for v in points}
    for v in points:
        del moved[v]
    moved.update(choice)

widths = []
for i, (a, b, width, allowed) in segments.items():
    if not allowed or not near[i]:
        continue
    dist = closest(i)
    if dist >= width/2 or dist < 1.28:
        continue
    # Match the tar, edge markings, physical road surface and traffic lanes.
    # A single narrow shared lane has no centre paint.
    fit = max(25, math.floor(20*dist-2))
    widths.append([i, fit])
nodes = [[sorted(roads[v]), *v, *pos] for v, pos in sorted(moved.items())]
print('adjusted nodes', len(nodes), 'segments with narrower carriageway', len(widths),
      'by width (m)', sorted(Counter(w//10 for _, w in widths).items()))
out = dict(source=world['source'], nodes=nodes, widths=widths)
(root/'src/geo/clearance.json').write_text(json.dumps(out, separators=(',', ':'))+'\n')
