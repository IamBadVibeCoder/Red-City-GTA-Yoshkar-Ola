"""Rebuild public/steps-v1.bin from the two attributed OpenGameArt packs.
Requires Python 3, 7z and ffmpeg. Only a build machine needs the archives.
Run with no arguments to download or supply a directory containing them.
"""
from array import array
from functools import lru_cache
import hashlib, math, sys, tempfile, subprocess, urllib.request, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RATE, SIZE = 22050, 6615
MATERIALS = ['tar','stone','tile','wood','metal','grass','grit','sand','earth','carpet','wet']
SOURCES = {
    'footsteps_0.zip':'542564e7f6b3a0b89a0d08542438e030e77a46303855fe5bf1644a48185861e9',
    'Fantozzi-footsteps.7z':'415d360e0911c1c1c5355ee94023b772e6f4044f59b9b580610e7dbffd1840fd',
}

def fetch(directory):
    for name,digest in SOURCES.items():
        path=directory/name
        if not path.exists():
            with urllib.request.urlopen('https://opengameart.org/sites/default/files/'+name,timeout=60) as res:
                path.write_bytes(res.read())
        if hashlib.sha256(path.read_bytes()).hexdigest()!=digest:
            raise ValueError('Unexpected archive version: '+name)

def convert(source,options):
    return subprocess.check_output(['ffmpeg','-loglevel','error','-nostdin',*options],input=source)

def rms(x):
    return math.sqrt(sum(v*v for v in x)/len(x))

def norm(x):
    s=rms(x)
    return [v/s for v in x]

@lru_cache(None)
def original(kind,variant):
    if kind in ('Sand','Stone'):
        # Keep the distinct left and right takes in alternating slots.
        suffix='LR'[variant%2]+str(1+variant//2)
        return (clips/('Fantozzi-'+kind+suffix+'.flac')).read_bytes()
    ids={'boots':[1,4,0,6,5,3], 'grass':[3,2,1,6,8,7], 'tile':[8,2,1,6,0,7],
         'wood':[7,0,6,1,2,5], 'metal':[5,0,4,3,6,2], 'gravel':[2,6,7,0,4,3],
         'water':[1,0,2,4,0,3]}
    return archive.read('footsteps/%s/%d.ogg'%(kind,ids[kind][variant]))

@lru_cache(None)
def band(kind,variant,low,high):
    # Filter single contacts separately before mixing. Do not retain subsonic
    # energy from the hollow wooden surface or the squeak of an indoor boot.
    filters='highpass=f=%d:p=2,lowpass=f=%d:p=2,aresample=%d'%(low,high,RATE)
    raw=convert(original(kind,variant),['-i','pipe:0','-ac','1','-af',filters,'-f','f32le','pipe:1'])
    x=array('f',raw)
    if sys.byteorder!='little':x.byteswap()
    return norm(list(x[:SIZE])+[0.0]*max(0,SIZE-len(x)))

def make(kind,i):
    x=[0.0]*SIZE
    def add(src,strength,low,high,delay=0,speed=1.,take=i):
        buf=band(src,take,low,high)
        first=round(RATE*delay*.001)
        for j in range(first,SIZE):
            t=(j-first)*speed
            k=int(t)
            if k+1>=SIZE:break
            x[j]+=strength*(buf[k]+(buf[k+1]-buf[k])*(t-k))
    delay=(9,16,6,18,11,14)[i]
    if kind=='tar':
        add('boots',1,73,3400,speed=.97)
        add('Stone',.27,350,3800,delay)
        add('gravel',.12,780,4100,delay*2)
    if kind=='stone':
        add('Stone',.77,100,5400,speed=1.09)
        add('boots',.86,100,3000)
    if kind=='tile':
        add('tile',.87,89,3200)
        add('Stone',.38,240,4700,delay,1.08)
        add('boots',.21,105,2400,39+delay)
    if kind=='wood':
        add('wood',.66,79,3400)
        add('boots',.71,95,2600,delay)
        add('Stone',.24,450,2950,21+i)
    if kind=='metal':
        add('metal',.67,153,4900)
        add('boots',.94,95,1800)
    if kind=='grass':
        add('grass',1,83,5900)
        add('Sand',.24,480,5000,delay)
    if kind=='grit':
        add('gravel',1,89,6700)
        add('boots',.51,84,1600)
    if kind=='sand':
        add('Sand',1,105,3550,speed=1.13)
        add('grass',.8,72,970)
    if kind=='earth':
        add('grass',.82,110,1100)
        add('boots',.55,87,1350)
        add('gravel',.27,160,3600,delay)
    if kind=='carpet':
        add('boots',.68,105,740,speed=.86)
        add('grass',.6,93,790,delay)
        add('Sand',.12,120,1650)
    if kind=='wet':
        # Only the splash. Leave the low-end impact to the dry shoe.
        add('water',1,730,6150,speed=.96+.017*i)
    for k in range(SIZE):
        x[k]*=min(1,k/33)*min(1,(SIZE-1-k)/780)**2
    # Match the impact energy, then soften outliers without hard clipping.
    return [math.tanh(.082*v) for v in norm(x)]

if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp:
        clips=Path(tmp)
        base=Path(sys.argv[1]) if len(sys.argv)>1 else clips
        fetch(base)
        subprocess.run(['7z','e','-y','-o'+tmp,str(base/'Fantozzi-footsteps.7z'),'*.flac','-r'],check=True,stdout=subprocess.DEVNULL)
        data=array('f')
        with zipfile.ZipFile(base/'footsteps_0.zip') as archive:
            for surface in MATERIALS:
                for index in range(6):
                    clip=make(surface,index)
                    assert .045<rms(clip)<.09 and max(map(abs,clip))<1
                    data.extend(clip)
        if sys.byteorder!='little':data.byteswap()
        body=convert(data.tobytes(),['-f','f32le','-ar',str(RATE),'-ac','1','-i','pipe:0','-f','mulaw','pipe:1'])
        assert len(body)==SIZE*6*len(MATERIALS)
        result=ROOT/'public/steps-v1.bin'
        result.write_bytes(b'RCSTEP01'+body)
        print(result,len(body),hashlib.sha256(body).hexdigest())
