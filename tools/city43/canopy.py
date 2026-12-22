"""Find candidate positions for urban trees. The game never downloads the source rasters.

python canopy.py CACHE world.json OUTPUT.json
world.json here is the output of node tools/city41/survey.mjs
See docs/city43-planting.md for data terms and limitations.
"""
import json
import hashlib
import sys
from pathlib import Path
import numpy as np
from scipy import ndimage as nd
import rasterio
from rasterio.windows import Window
from rasterio.features import rasterize
from affine import Affine
from pyproj import Transformer

BASE='https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/'
FILES={
 '121022302':'f68eb3954e9429d352e2aea57df099b7389f5ddc7de04bd0651e50f8f00cc4e2',
 '121022213':'7580c844ba09d603df58cef9bbccca9a2316b4bc7d7b653062cd7dc67818b01b',
 '121022320':"44c1131f9e5ec503401a157ab87a38ee07ced1b84ef1ac179c76809bc1d873e8"
}
def fetch(folder):
    import requests
    result=[]
    folder.mkdir(exist_ok=True,parents=True)
    for key,sha in FILES.items():
        name=folder/('chm-'+key+'.tif')
        if not name.exists():
            tmp=name.with_suffix('.partial')
            with requests.get(BASE+key+'.tif',stream=True,timeout=240) as r:
                r.raise_for_status()
                with tmp.open('wb') as f:
                    for part in r.iter_content(2**19):
                        f.write(part)
            tmp.rename(name)
        digest=hashlib.sha256()
        with name.open('rb') as f:
            for part in iter(lambda:f.read(2**20),b''):
                digest.update(part)
        assert digest.hexdigest()==sha,name
        result.append(rasterio.open(name))
    return result

area=768
halo=90
transform=Transformer.from_crs(4326,3857,always_xy=True)

def read(sources,x,z,size):
    # Transform game-space pixel centres directly. Converting the bounding
    # box alone would shift trees at the seam of adjacent Web Mercator tiles.
    t=np.arange(size)+.5
    east,north=transform.transform(47.89+(x+t)/61370,56.634-(z+t)/111350)
    result=np.zeros((size,size),dtype='uint8')
    for s in sources:
        cols=np.floor((east-s.bounds.left)/s.res[0]).astype(int)
        rows=np.floor((s.bounds.top-north)/s.res[1]).astype(int)
        i,j=(cols>=0)&(cols<s.width),(rows>=0)&(rows<s.height)
        if not i.any() or not j.any():
            continue
        l,t=cols[i][0],rows[j][0]
        block=s.read(1,window=Window(l,t,cols[i][-1]-l+1,rows[j][-1]-t+1))
        result[np.ix_(j,i)]=block[np.ix_(rows[j]-t,cols[i]-l)]
    return result

def houses(world):
    # The adjustment is deliberately local to multistorey housing.
    blocks={}
    for b in world['homes']:
        if b['levels']<2 or b['type'] not in ('apartments','residential','yes','house','dormitory'):
            continue
        if not b['porches'] and b['type']!='apartments':
            continue
        pts=np.asarray(b['p']).reshape((-1,2))
        poly={'type':'Polygon','coordinates':[pts.tolist()]}
        x0,z0=(pts.min(0)-halo)//area
        x1,z1=(pts.max(0)+halo)//area
        for i in range(int(x0),int(x1)+1):
            for j in range(int(z0),int(z1)+1):
                blocks.setdefault((i*area,j*area),[]).append(poly)
    return blocks

def build(sources,world):
    size=area+2*halo
    found=[]
    regions=[]
    dense=[]
    for (x,z),shapes in sorted(houses(world).items()):
        v=read(sources,x-halo,z-halo,size)
        mask=rasterize(shapes,out_shape=v.shape,transform=Affine.translation(x-halo,z-halo),dtype='uint8')
        dist=nd.distance_transform_edt(1-mask)
        # Work with canopy groups, not individual leaves or roof edges.
        # Ties in flat crowns are settled by a wider surrounding sample.
        smooth=nd.gaussian_filter(v.astype(np.float32),1.32)
        score=smooth+.065*nd.gaussian_filter(smooth,3.8)
        rz,rx=np.nonzero((score==nd.maximum_filter(score,7))&(smooth>=3.65)&(dist>2.65)&(dist<=48))
        for r,c in zip(rz,rx):
            if not (halo<=r<area+halo and halo<=c<area+halo):
                continue
            h=np.percentile(v[r-2:r+3,c-2:c+3],82)
            if h<4:continue
            found.append([int(x+c-halo),int(z+r-halo),int(round(h))])
        # A long, joined crown can give only one local maximum. Sample
        # additional centres inside high areas. The second pass in the
        # baker spaces these around accepted peaks and existing trees.
        eligible=(dist>3.1)&(dist<44)&(smooth>=5.05)
        patch=np.where(eligible,smooth,0)[halo:-halo,halo:-halo].reshape(area//6,6,area//6,6)
        cells=patch.transpose(0,2,1,3).reshape(area//6,area//6,36)
        for j,i in zip(*np.nonzero(np.sum(cells>0,axis=2)>=17)):
            k=int(np.argmax(cells[j,i]))
            dense.append([int(x+i*6+k%6),int(z+j*6+k//6),int(round(cells[j,i,k]))])
        # Flag old procedural placements over a clear or covered part of
        # the survey. Keep a narrow buffer by the outer edge of the sample.
        regions.append([int(x),int(z)])
    print('regions',len(regions),'peaks',len(found),'dense',len(dense))
    return {'source':world['source'],'peaks':found,'regions':regions,'dense':dense}

if __name__=='__main__':
    folder,inp,out=map(Path,sys.argv[1:])
    sources=fetch(folder)
    try:
        result=build(sources,json.loads(inp.read_text()))
        out.write_text(json.dumps(result,separators=(',',':'))+'\n')
    finally:
        for f in sources:
            f.close()
