"""Private reference register. Match open OSM website/photo tags to game POIs.
No contacts or user details are collected. No web requests are made here.
"""
import json
from pathlib import Path
import sys
import osmium
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'geo'))
from osm_data import Extract
class Sources(Extract):
    def place(self,tags,x,z):
        points=self.features['pois']
        n=len(points)
        super().place(tags,x,z)
        if len(points)>n:
            q=points[-1]
            for key,tag in [('website','website'),('website','contact:website'),('image','image'),('commons','wikimedia_commons')]:
                if tag in tags and key not in q:q[key]=tags[tag]
def read(path):
    reader=Sources()
    for obj in osmium.FileProcessor(str(path)).with_areas():
        if obj.is_node() and obj.tags:reader.node(obj)
        elif obj.is_area():reader.area(obj)
    return reader.features['pois']
if __name__=='__main__':
    print(json.dumps(read(sys.argv[1]),ensure_ascii=False))
