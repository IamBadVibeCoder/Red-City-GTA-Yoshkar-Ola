"""Generate compact settlement rings (not urban district boundaries) from the Mari El OSM extract."""
import json
import sys
from pathlib import Path
import osmium
from shapely import affinity, geometry, wkb

factory = osmium.geom.WKBFactory()
extent = geometry.box(47.59, 56.48, 48.20, 56.78)
areas = []


class Settlements(osmium.SimpleHandler):
    def area(self, obj):
        tags = dict(obj.tags)
        if not tags.get('name') or tags.get('place') not in ('city', 'town', 'village', 'hamlet'):
            return
        geom = wkb.loads(factory.create_multipolygon(obj), hex=True)
        if not geom.intersects(extent):
            return
        local = affinity.scale(affinity.translate(geom, -47.89, -56.634), 61370, -111350, origin=(0, 0))
        for poly in local.geoms:
            shape = poly.simplify(.35)
            rings = [[round(v, 1) for pair in list(ring.coords)[:-1] for v in pair[:2]]
                     for ring in [shape.exterior, *shape.interiors]]
            areas.append((poly.area, [tags['name'], obj.orig_id(), rings]))


if __name__ == '__main__':
    Settlements().apply_file(sys.argv[1], locations=True)
    target = Path(__file__).resolve().parents[2] / 'src/geo/settlements63.json'
    target.write_text(json.dumps([r for _, r in sorted(areas)], ensure_ascii=False, separators=(',', ':')) + '\n')
    print(len(areas), 'settlement rings')
