"""Validate the selected OSM outlines and generate compact wall correspondence.

Node writes the input with wing-outlines.mjs. Shapely 2 is needed offline only.
No map coordinates are duplicated for the browser. Shared edges name their
neighbour and exterior edges retain the index of the original parent wall.
"""
import json
import sys
from collections import defaultdict
from pathlib import Path
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import nearest_points, unary_union

# Only surveyed apartment blocks, no passages, domes or raised roof elements.
approved = [
    21440, 23539,
    767, 1034, 8883, 12182, 12763, 29707, 29761, 29762, 29764, 29765,
    29768, 29782, 29783, 29786, 29800, 29827, 29828, 29829, 29880, 29893,
    29897, 29904, 29908, 29912, 29915, 29920, 29932, 29937, 29945, 29955,
    29956, 29957, 29959, 29960, 29961, 29962, 29964, 29965, 29966, 29974,
    30026, 30037, 30083, 30086, 30099, 30139, 30142, 30146, 30183, 30230,
    30231, 30234, 30264, 30283, 30284, 30286, 30313, 30325, 30776,
]

def vertices(p):
    return list(zip(p[::2], p[1::2]))

def edges(q):
    points = list(q.exterior.coords)
    return list(zip(points, points[1:]))

def index_nearest(edges, point):
    return min(range(len(edges)), key=lambda j: edges[j].distance(point))

def layout(b):
    parent = Polygon(vertices(b['p']))
    parts = b['parts']
    rings = [Polygon(vertices(d['p'])) for d in parts]
    assert b.get('shape') in (None, 'flat') and not b.get('holes') and not b.get('arch')
    assert all(not d['b'] and not d['roof'] for d in parts)
    assert all(t.is_valid and not t.exterior.is_ccw for t in [parent] + rings)
    top = max(p['h'] for p in parts)
    assert abs(top - b['h']) <= 1.2 or (b['id'], top, b['h']) == (23539, 46, 43.9)
    assert top - min(p['h'] for p in parts) >= 2.7
    union = unary_union(rings)
    assert union.geom_type == 'Polygon' and not union.interiors
    assert (union.symmetric_difference(parent).area +
            sum(x.area for x in rings) - union.area) / parent.area <= .002
    assert union.exterior.hausdorff_distance(parent.exterior) <= .18

    # Both outlines were rounded to a decimetre. Snap the free end of a
    # shared wall to its original boundary, keeping parent corners exact.
    corners = set(parent.exterior.coords)
    outside = set(union.exterior.coords)
    walls = [LineString(pair) for pair in edges(parent)]
    adjusted, rows, links = [], [], defaultdict(list)
    for k, (part, src) in enumerate(zip(parts, rings)):
        points, snap = [], []
        for j, a in enumerate(list(src.exterior.coords)[:-1]):
            if a in outside and a not in corners:
                edge = index_nearest(walls, Point(a))
                q = nearest_points(walls[edge], Point(a))[0]
                assert q.distance(Point(a)) <= .18
                a = q.coords[0]
                snap.extend([j, edge])
            points.append(a)
        shape = Polygon(points)
        assert shape.area > 10 and shape.is_valid and not shape.exterior.is_ccw
        adjusted.append(shape)
        for j, pair in enumerate(edges(shape)):
            assert LineString(pair).length > .095
            links[tuple(sorted(pair))].append((k, j))
        rows.append([part['h'], snap, [None] * len(points)])
    union = unary_union(adjusted)
    assert union.symmetric_difference(parent).area < .002
    assert abs(sum(v.area for v in adjusted) - parent.area) < .002
    for pair, indices in links.items():
        i, j = indices[0]
        if len(indices) == 1:
            line = LineString(pair)
            e = index_nearest(walls, line.interpolate(.5, normalized=True))
            assert all(walls[e].distance(Point(a)) < .001 for a in pair)
            rows[i][2][j] = e
        else:
            assert len(indices) == 2
            k, t = indices[1]
            assert edges(adjusted[i])[j] == edges(adjusted[k])[t][::-1]
            rows[i][2][j] = -k-1
            rows[k][2][t] = -i-1
    return [b['id'], b['h'], *b['p'][:2], rows]

def main():
    blocks = {b['id']: b for b in json.loads(Path(sys.argv[1]).read_text())}
    rows = []
    for key in approved:
        try:
            rows.append(layout(blocks[key]))
        except AssertionError as e:
            raise ValueError(f'Check house {key} before publishing') from e
    print('[\n' + ',\n'.join('  '+json.dumps(row, separators=(',', ':')) for row in rows) + '\n]')

if __name__ == '__main__':
    main()
