"""Rebuild public/river-v1.bin from CC0 field recordings.

Run python3 tools/audio/make-river.py [directory of cached MP3 previews].
Needs ffmpeg and the standard library. See public/credits.txt for the creators.
"""
from array import array
from functools import lru_cache
import hashlib, math, sys, tempfile, subprocess, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HZ = 22050
SOURCES = {
    # Sound ID, author ID and SHA-256 of the public, high-quality preview.
    'swim': ('530154_5387364','ef75675ac046da6262e53f10e80750fd6ec3cb3f20ea945a364811de505af013'),
    'splash': ('434978_1661766','47db85ab1f917190ac327113e2c5e615d7026516e7552be1f2a42208caff9066'),
    'river': ('318064_4457609','633f65aa915de7c83aca9d6100cb6a497000f4e39c36b6bef9cdefed06612313'),
    'kayak': ('503208_2977885','c25653c4019aac5c48b0b5ed157087f175627d918e988f519b162f5e815ad480'),
    'chain': ('426731_8031303','211929eb5d7b3641e9cbc2e6dd64869f4348f1137e4ed1c216b5c129009e807a'),
}

@lru_cache(None)
def source(name):
    uid,digest=SOURCES[name]
    path=directory/(uid.split('_')[0]+'.mp3')
    if not path.exists():
        url=f'https://cdn.freesound.org/previews/{uid[:3]}/{uid}-hq.mp3'
        with urllib.request.urlopen(url,timeout=200) as response:
            path.write_bytes(response.read())
    if hashlib.sha256(path.read_bytes()).hexdigest()!=digest:
        raise ValueError('Unexpected source version: '+str(path))
    return path

@lru_cache(None)
def band(name,low,high):
    result=subprocess.check_output(['ffmpeg','-loglevel','error','-nostdin','-i',str(source(name)),
        '-af',f'highpass=f={low}:p=2,lowpass=f={high}:p=2,aresample={HZ}',
        '-ac','1','-f','f32le','pipe:1'])
    data=array('f',result)
    if sys.byteorder!='little':data.byteswap()
    return data

def rms(clip):
    return math.sqrt(sum(x*x for x in clip)/len(clip))

def take(name,start,length,low,high,pace=1):
    # Start times are seconds into the high-quality previews.
    data=band(name,low,high)
    out=[]
    for i in range(length):
        t=start*HZ+i*pace
        k=int(t)
        out.append(data[k]+(data[k+1]-data[k])*(t-k))
    energy=rms(out)
    return [v/energy for v in out]

def mix(ms,tracks,crossfade=0):
    size=HZ*ms//1000
    overlap=HZ*crossfade//1000
    y=[0.]*(size+overlap)
    for weight,*args in tracks:
        signal=take(args[0],args[1],len(y),*args[2:])
        for i,v in enumerate(signal):
            y[i]+=v*weight
    if overlap:
        # Keep the original adjacent samples across the loop boundary.
        for i in range(overlap):
            theta=math.pi*.5*i/(overlap-1)
            y[i]=math.cos(theta)*y[size+i]+math.sin(theta)*y[i]
        y=y[:size]
    else:
        for i in range(size):
            y[i]*=min(1,i/115)*min(1,(size-i-1)/(.43*size))**1.5
    k=.082/rms(y)
    return [round(32760*math.tanh(k*v)) for v in y]

def pack():
    # Long hand sweep, with a second layer of runoff as the swimmer glides.
    for a,b in [(2.685,25.9),(5.495,58.4),(9.198,30.7),(10.175,40.86),(11.245,72.54)]:
        yield mix(900,[(1,'swim',a,120,5200,.82),(.38,'kayak',b,260,6300,.91)])
    # Freestyle hand entries stay short enough not to mask the opposite arm.
    for a in [6.283,6.83,7.165,7.853,8.398,10.45]:
        yield mix(520,[(1,'swim',a,98,7800),(.23,'splash',a%1,150,4300)])
    for a,b in [(0,6.32),(.467,7.178)]:
        yield mix(1140,[(1,'splash',a,74,6700),(.32,'swim',b,116,5900,.92)])
    # A muted knock against the hull and the resulting wash at boarding.
    for a,b in [(21.606,9.12),(23.755,1.42)]:
        yield mix(780,[(.52,'kayak',a,67,2100,.92),(1,'river',b,118,5200,.95)])
    # The hull, churn along the stern and drivetrain have independent loop
    # durations, so their most audible transients do not repeat together.
    yield mix(6700,[(1,'river',10.47,89,5000),(.37,'river',39.3,136,3800,.93)],460)
    yield mix(5360,[(1,'kayak',30.975,165,5800),(.47,'kayak',44.92,90,4800,.92)],350)
    yield mix(2620,[(1,'chain',6.05,170,3200,.9)],190)

if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp:
        directory=Path(sys.argv[1]) if len(sys.argv)>1 else Path(tmp)
        pcm=array('h')
        for clip in pack():
            assert .055<rms(clip)/32768<.09 and max(map(abs,clip))<32700
            pcm.extend(clip)
            print(len(clip),round(rms(clip)/32768,3),max(map(abs,clip)))
        if sys.byteorder!='little':pcm.byteswap()
        result=ROOT/'public/river-v1.bin'
        result.write_bytes(b'RCWAVE01'+pcm.tobytes())
        print(result,len(pcm)*2+8,hashlib.sha256(result.read_bytes()).hexdigest())
