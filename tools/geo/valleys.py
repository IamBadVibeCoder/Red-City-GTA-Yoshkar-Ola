"""Generate Red City's 32 m terrain. See docs/relief41.md for the source terms.
Needs NumPy, rasterio, SciPy and the pinned Copernicus GLO-30 / Skadi tiles and GEDTM30 v1.2.
"""
from pathlib import Path
import numpy as np
from scipy import ndimage as nd
import json
import hashlib
import rasterio
from rasterio.features import rasterize
import sys
import relief

FILES = {
    'Copernicus_DSM_COG_10_N56_00_E047_00_DEM.tif': '36a432c953250a635c5cbcb3380ff476cc94f76f2251d256e8c5ba9a7618cf38',
    'Copernicus_DSM_COG_10_N56_00_E048_00_DEM.tif': '41fe5e7e5f8360c0b18d16d732fd5c1672885062d4a5ff5e5e381ac2d66c54f9',
}
STEP = 32
X,Z = -22528,-18432
W,H = (24832-X)//STEP+1,(22528-Z)//STEP+1
lon = 47.89+(X+np.arange(W)*STEP)/61370
lat = 56.634-(Z+np.arange(H)*STEP)/111350

def copernicus(folder):
    tiles=[]
    for name,digest in FILES.items():
        path=folder/name
        if hashlib.sha256(path.read_bytes()).hexdigest()!=digest:
            raise ValueError(f'Check release for {name} before rebuilding')
        with rasterio.open(path) as src:
            assert src.shape==(3600,2400)
            tiles.append(src.read(1))
    return np.hstack(tiles)


def resample(array):
    # Both products have point samples at integral degrees. Grid spacing
    # in longitude differs on this latitude band. Do not duplicate 48E.
    indices = np.meshgrid((57-lat)*3600,(lon-47)*(array.shape[1]//2),indexing='ij')
    result=nd.map_coordinates(array,indices,order=1,output='float32')
    if not np.all(np.isfinite(result)) or result.min()<30 or result.max()>240:
        raise ValueError('Bad terrain sample')
    return result


def bare_ground(folder):
    # Ho & Hengl, GEDTM30 v1.2. Download only this city's raster window.
    # Check samples, not the GDAL release's file padding and metadata.
    url=('https://s3.opengeohub.org/global/dtm/v1.2/'
         'gedtm_rf_m_30m_s_20060101_20151231_go_epsg.4326.3855_v1.2.tif')
    path=folder/'gedtm46.tif'
    if not path.exists():
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_MAX_RETRY=2):
            with rasterio.open('/vsicurl/'+url) as src:
                win=rasterio.windows.from_bounds(47.49,56.41,48.32,56.82,src.transform)
                win=win.round_offsets().round_lengths()
                values=src.read(1,window=win)
                with rasterio.open(path,'w',driver='GTiff',width=values.shape[1],height=values.shape[0],
                                   count=1,dtype=values.dtype,transform=src.window_transform(win),crs=src.crs) as dst:
                    dst.write(values,1)
    with rasterio.open(path) as src:
        tile=src.read(1)
        if hashlib.sha256(tile.astype('<f4').tobytes()).hexdigest()!='8bd95189562f302867ca117f834ffa2d69b450394242e97f3313186f6a52f97e':
            raise ValueError('Check GEDTM30 release and raster window')
        inverse=~src.transform
        ix,iz=inverse.a*lon+inverse.c,inverse.e*lat+inverse.f
    return nd.map_coordinates(tile,np.meshgrid(iz-.5,ix-.5,indexing='ij'),order=1)


def water_profile(y):
    # The reservoir extends through the city centre to the gate at
    # 56°36′48″N 47°55′53″E. The low outlet is on the other side of the
    # gate. Never flatten that whole valley to the upstream normal pool.
    areas=json.loads((relief.BASE/'public/data/world.json').read_text())['areas']
    assert areas[2392]['p'][:2]==[392.6,1146.4]
    transform=rasterio.Affine(STEP,0,X-STEP/2,0,STEP,Z-STEP/2)
    def distance(ids):
        shapes=[]
        for i in ids:
            a=areas[i]
            assert a['type']=='water'
            ring=np.reshape(a['p'],(-1,2))
            shapes.append({'type':'Polygon','coordinates':[ring]})
        mask=rasterize(shapes,out_shape=y.shape,transform=transform,all_touched=True)
        return nd.distance_transform_edt(mask==0)*STEP
    def blend(array,level,d,margin):
        t=np.clip((d-margin)/165,0,1)
        return level+(array-level)*(t*t*(3-2*t))
    # Smooth the reach beyond the dam against its own lower-bank samples.
    lower=distance([2829,2834])
    level=np.quantile(y[lower==0],.22)
    y=blend(y,level,lower,52)
    # The banks already have hand-shaped local geometry down to -3.2 m.
    # Preserve the shared datum for piers, bridges, boats and sidewalks.
    # Round 82.5 + 3.2 to the nearest 25 cm grid value.
    upper=distance([2889,3590,2392,3050])
    return blend(y,85.75,upper,76)


def surveyed(terrain):
    """Local correction to the DEM using labelled heights on municipal plans.
    Rows are x, z, metres, use, source:sheet coordinates, street. Unclear
    labels and every fifth clear mark per street are kept out of the fit.
    """
    rows=json.loads(Path(__file__).with_name('levels42.json').read_text())
    x,z,level=np.asarray([r[:3] for r in rows if r[3]=='fit']).T
    residual=level-nd.map_coordinates(terrain,[(z-Z)/STEP,(x-X)/STEP],
                                      order=3,prefilter=False)

    def kernel(d):
        # Two compact C2 kernels capture a whole hillside and shorter ramps
        # respectively. Leave the DEM untouched outside the survey margin.
        def compact(t):
            return np.maximum(0,1-t)**4*(4*t+1)
        return .72*compact(d/660)+.28*compact(d/235)

    dist=np.hypot(x[:,None]-x,z[:,None]-z)
    weights=np.linalg.solve(kernel(dist)+.045*np.eye(len(x)),residual)
    for a,b,w in zip(x,z,weights):
        i,j=int((a-X)/STEP),int((b-Z)/STEP)
        r=int(np.ceil(660/STEP))
        iz,ix=np.ogrid[j-r:j+r+1,i-r:i+r+1]
        d=np.hypot(X+ix*STEP-a,Z+iz*STEP-b)
        terrain[j-r:j+r+1,i-r:i+r+1]+=w*kernel(d)
    return terrain


def surface(folder):
    cop=resample(copernicus(folder))
    old=resample(relief.source(folder))
    # Align local offsets against open land in the overlap. If only one
    # survey sees a new roof, favour the lower, older street measurement.
    bias=nd.gaussian_filter(np.clip(cop-old,-2,2),11)
    old+=bias
    raw=np.minimum(cop,old+1.25)
    raw=nd.median_filter(raw,size=3)
    # A grey-scale opening removes short crests (buildings) without
    # flattening a continuous ramp. Soft limit to preserve ridge tops.
    opened=nd.grey_opening(raw,size=5)
    y=.24*raw+.76*opened
    # A forest over a long stretch of road can occupy every pixel in
    # the radar filter. Use the terrain model for the grade and keep a
    # bounded residual from the two independent surface observations.
    ground=nd.gaussian_filter(bare_ground(folder),.72)
    residual=nd.gaussian_filter(y,.91)-ground
    y=water_profile(surveyed(ground+.29*np.clip(residual,-2.35,2.35)))
    # Restrict isolated residual radar spikes across a steep bank. Do not
    # apply a single low grade cap to the hillside roads.
    # Limit isolated sawtooth slopes by projecting neighbouring pairs
    # onto a common maximum rise. Do not lose genuine 7–8% inclines by
    # applying additional blur to already smooth roads.
    pairs=[(np.s_[:-1,:],np.s_[1:,:],1),(np.s_[:,:-1],np.s_[:,1:],1),
           (np.s_[:-1,:-1],np.s_[1:,1:],2**.5),(np.s_[1:,:-1],np.s_[:-1,1:],2**.5)]
    for _ in range(3):
        a,b=np.gradient(y,STEP)
        t=np.clip((np.hypot(a,b)-.084)/.032,0,1)
        y+=t*(nd.gaussian_filter(y,1.15)-y)
    for _ in range(90):
        peak=0
        for a,b,scale in pairs:
            delta=y[b]-y[a]
            excess=np.abs(delta)-STEP*.087*scale
            mask=excess>0
            corr=np.sign(delta[mask])*excess[mask]*.45
            y[a][mask]+=corr
            y[b][mask]-=corr
            peak=max(peak,excess.max())
        if peak<.024:
            break
    return y


def main(folder):
    y=surface(folder)
    packed=relief.encode(y)
    packed.update(x=X,z=Z,step=STEP,w=W,h=H)
    assert y.shape==(H,W)
    print(f'{W} x {H}, {y.min():.2f}..{y.max():.2f}, max grade {np.hypot(*np.gradient(y,STEP)).max():.4f}')
    out=relief.BASE/'src/geo/relief-grid.json'
    out.write_text(json.dumps(packed,separators=(',',':'))+'\n')


if __name__=='__main__':
    main(Path(sys.argv[1]))
