"""Read the crossing and lane tags omitted from the compact game map."""
import hashlib
import json
from pathlib import Path
import sys
import osmium
from osm_data import project, rounded


world = json.loads(Path('public/data/world.json').read_text())
pbf = Path(sys.argv[1])
with pbf.open('rb') as source:
    digest = hashlib.file_digest(source, 'sha256').hexdigest()
if digest != world['sourceSha256']:
    raise ValueError('Use the PBF corresponding to public/data/world.json')
roads = {(r['type'], tuple(r['p'])): i for i, r in enumerate(world['roads'])}
nodes = {(p['x'], p['z']): i for i, p in enumerate(world['crossings'])}
marks = [''] * len(nodes)
sections = {}


def xy(p):
    return tuple(map(rounded, project(p.location.lon, p.location.lat)))


def crossing(tags):
    value = tags.get('crossing')
    if value == 'unmarked' or tags.get('crossing:markings') == 'no':
        return 'u'
    if tags.get('crossing:signals') == 'yes' or value == 'traffic_signals':
        mode = 's'
    elif tags.get('crossing:signals') == 'no' or value == 'uncontrolled':
        mode = 'n'
    else:
        mode = 'a'
    return mode.upper() if tags.get('tactile_paving') == 'yes' else mode


def arrows(tags, key, count):
    turns = tags.get(key, '').split('|')
    if len(turns) != count:
        return ''
    codes = {'left': 1, 'through': 2, 'right': 4}
    result = ''
    for lane in turns:
        if not all(turn in codes for turn in lane.split(';')):
            return ''
        result += str(sum(codes[turn] for turn in set(lane.split(';'))))
    return result


for obj in osmium.FileProcessor(str(pbf)).with_locations().with_filter(osmium.filter.KeyFilter('highway')):
    if obj.is_node():
        if obj.tags['highway'] == 'crossing':
            idx = nodes.get(xy(obj))
            if idx is not None:
                marks[idx] = crossing(obj.tags)
        continue
    if not obj.is_way():
        continue
    tags = dict(obj.tags)
    if not any(k.startswith(('sidewalk', 'lane_markings', 'turn:lanes', 'lanes:forward', 'lanes:backward')) for k in tags):
        continue
    if not all(n.location.valid() for n in obj.nodes):
        continue
    reverse = tags.get('oneway') == '-1'
    points = [xy(n) for n in obj.nodes]
    if reverse:
        points.reverse()
    idx = roads.get((tags['highway'], tuple(v for p in points for v in p)))
    if idx is None:
        continue
    road = world['roads'][idx]
    if road['type'] in ('track', 'service') or road.get('drive') is False or road.get('bridge'):
        continue
    lanes = road.get('lanes', 0)
    forward = lanes if road.get('oneway') else int(tags.get('lanes:forward', 0))
    backward = 0 if road.get('oneway') else int(tags.get('lanes:backward', 0))
    if forward + backward != lanes or not lanes or not 2.8 <= road['width']/lanes <= 4.24:
        forward = backward = 0
    pos = arrows(tags, 'turn:lanes' if road.get('oneway') else 'turn:lanes:forward', forward)
    neg = arrows(tags, 'turn:lanes:backward', backward)
    if reverse:
        pos = neg = ''
    sidewalk = tags.get('sidewalk', tags.get('sidewalk:both'))
    left = tags.get('sidewalk:left') == 'no' or sidewalk in ('no', 'right')
    right = tags.get('sidewalk:right') == 'no' or sidewalk in ('no', 'left')
    if reverse:
        left, right = right, left
    flags = int(left) + 2 * right + 4 * (tags.get('lane_markings') == 'no')
    if flags or pos or neg or forward and backward and forward != backward:
        sections[idx] = [forward, backward, flags, pos, neg]

assert all(marks) and len(marks) == len(world['crossings'])
result = dict(source=digest, crossings=''.join(marks), sections=sections)
Path('src/geo/street-marks.json').write_text(json.dumps(result, separators=(',', ':')) + '\n')
