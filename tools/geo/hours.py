"""Reproject the same regional extract used to build world.json."""
import json
import sys
import osmium
from osm_data import Extract


class Hours(Extract):
    def __init__(self):
        super().__init__()
        self.times = {}

    def place(self, tags, x, z):
        if not tags.get('opening_hours'):
            return
        n = len(self.features['pois'])
        super().place(tags, x, z)
        if len(self.features['pois']) > n:
            poi = self.features['pois'][-1]
            self.times[f"{poi['x']:g},{poi['z']:g},{poi['name']}"] = tags['opening_hours']


if __name__ == '__main__':
    data = Hours()
    for item in osmium.FileProcessor(sys.argv[1]).with_areas():
        if not item.tags.get('opening_hours'):
            continue
        if item.is_node():
            data.node(item)
        elif item.is_area():
            data.area(item)
    print(json.dumps(data.times, ensure_ascii=False, sort_keys=True, indent=1))
