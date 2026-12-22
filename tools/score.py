"""Original instrumental loops. The only sources are oscillators, envelopes and noise.
Python 3, numpy, FFmpeg with libmp3lame. Each movement closes on a bar line.
"""
from pathlib import Path
import numpy as np
from functools import lru_cache
import subprocess as sp
SR=32000
PI=2*np.pi
out=Path(__file__).resolve().parents[1]/'public/music'
out.mkdir(parents=True,exist_ok=True)
modes={
    # From the market to the river. Electric piano over a syncopated bass.
    'river':(94,[
        (38,[53,57,60,64]),(43,[53,57,59,64]),(36,[52,55,59,62]),(41,[52,55,57,60]),
        (35,[50,53,57,62]),(40,[50,56,59,65]),(33,[48,52,55,59]),(37,[49,53,59,64])]),
    # A night drive, played half-time in the introduction.
    'boulevard':(114,[
        (33,[52,55,60,64]),(29,[52,57,60,64]),(36,[52,55,59,62]),(31,[50,55,59,62]),
        (38,[53,57,60,64]),(33,[52,57,60,64]),(29,[53,57,60,64]),(28,[52,56,59,62])]),
    # Suspense, then drums and staccato pulses for pursuit.
    'pursuit':(128,[
        (35,[47,50,54,59]),(35,[47,50,54,62]),(35,[47,52,55,59]),(36,[48,52,55,59]),
        (35,[47,50,54,59]),(31,[47,50,55,59]),(40,[47,52,55,59]),(30,[46,49,54,58])]),
}
def encode(name,data):
    stereo=np.ascontiguousarray(data.T.astype('<f4'))
    sp.run(['ffmpeg','-nostdin','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','pipe:0',
            '-map_metadata','-1','-b:a','112k','-c:a','libmp3lame','-write_xing','1',str(out/(name+'.mp3'))],
           input=stereo.tobytes(),check=True)
    print(name,len(stereo)/SR,'s; peak',round(np.max(abs(stereo)),3),flush=True)
def drums(rng):
    def tone(t):return np.sin(PI*t)
    s=np.arange(int(.48*SR))/SR
    def noise(cut):
        q=rng.normal(size=len(s))
        return q-np.convolve(q,np.full(cut,1/cut),'same')
    kick=(tone(48*s+2.5*(1-np.exp(-s*51)))*np.exp(-s*9.5)+.095*noise(4)*np.exp(-s*137))
    snare=(noise(31)*.39*np.exp(-s*19)+tone(192*s+2*(1-np.exp(-s*38)))*.44*np.exp(-s*26))
    clap=sum(np.roll(noise(9)*np.exp(-s*48),i)*.38 for i in [0,318,571,1030])
    hat=noise(3)*.65*np.exp(-s*73)
    open_hat=noise(5)*.49*np.exp(-s*14)
    return kick,snare,clap,hat,open_hat
def play(name,bpm,chart):
    tension=name=='pursuit'
    night=name=='boulevard'
    bars=16 if tension else 32
    beat=60/bpm
    count=round(bars*4*beat*SR)
    dry=np.zeros((2,count))
    wet=np.zeros_like(dry)
    rng=np.random.default_rng(9453+bpm)
    kick,snare,clap,hat,open_hat=drums(rng)
    def mix(when,samples,gain,pan=0,reverb=False):
        i=round(when*beat*SR)%count
        dest=wet if reverb else dry
        a=min(len(samples),count-i)
        for side in range(2):
            amp=gain*(1+pan*(2*side-1))**.5
            dest[side,i:i+a]+=amp*samples[:a]
            if a<len(samples):dest[side,:len(samples)-a]+=amp*samples[a:]
    @lru_cache(maxsize=256)
    def voice(key,length,inst):
        t=np.arange(int((.16+length*beat)*SR))/SR
        phase=PI*t*440*2**((key-69)/12)
        age=t/(length*beat)
        if inst=='keys':
            a=np.sin(phase+.94*np.exp(-t*5)*np.sin(2.004*phase))+.23*np.sin(phase*2.003)
            a+=.16*np.sin(phase*4.011)*np.exp(-t*7)
            a*=np.exp(-t*1.6)
        elif inst=='pluck':
            a=sum(np.sin((k+.0009*k*k)*phase)*np.exp(-t*(1.9+k*.87))/k for k in range(1,9))
        elif inst=='pad':
            a=sum((np.sin(k*phase*.997)+np.sin(k*phase*1.004))/(k*k) for k in range(1,6))
            a*=(1-np.exp(-t*5))*(.92+.08*np.sin(t*7.9))
        elif inst=='lead':
            a=np.sin(phase+.039*np.sin(PI*5*t))+.42*np.sin(phase*2.004)
            a+=.1*np.sin(phase*3.998)*np.exp(-6*t)
            a*=(1-np.exp(-t*43))*np.exp(-t*1.51)
        elif inst=='bass':
            a=np.sin(phase+.82*np.exp(-t*34))+.42*np.sin(2*phase)+.17*np.sin(3*phase)
            a=np.tanh(a*1.5)*np.exp(-t*.68)
        else:
            a=sum(np.sin(k*phase)*np.exp(-t*(6+k*2.5))/k for k in range(1,7))
        return a*np.minimum(1,t/.006)*np.exp(-np.maximum(0,(age-1)*length*beat)*31)
    for bar in range(bars):
        start=bar*4
        root,chord=chart[bar%8]
        intro=bar<4
        hush=bar in (14,15) if tension else 16<=bar<=19
        def put(at,key,length,gain,inst,pan=0):
            mix(start+at,voice(key,length,inst),gain,pan,inst in ('keys','lead','pluck','pad'))
        for i,k in enumerate(chord):
            pan=(i-1.6)*.25
            if tension or night or bar>=16:
                put(0,k+(-12 if tension else 0),3.89,.038 if not tension else .045,'pad',pan)
            if not tension:
                for pos,level in ([(0,.111),(2.66,.08)] if night else [(0,.143),(1.72,.071),(3.25,.064)]):
                    put(pos+i*.013,k,1.34 if not pos else .52,level,'keys',pan)
        pattern=([0,2.5] if intro else [0,.75,1.5,2.25,3,3.5]) if tension else [0,1.5,2.78,3.48]
        for j,pos in enumerate(pattern):
            if hush and j:continue
            bass=root+([0,12,0,7,0,12][j] if tension else [0,12,7,0][j])
            put(pos,bass,.47 if j else 1.21,.28 if not j else .185,'bass')
        if tension or night and not intro:
            for j in range(8):
                if hush and j%2:continue
                k=chord[[0,2,1,3,0,2,3,1][j]]+(0 if tension else 12)
                put(j*.5,k,.33,.15 if tension else .081,'pulse' if tension else 'pluck',.42*(-1)**j)
        if not tension and (bar in range(4,16) or bar>19):
            order=([2,3,1,0],[1,2,3,2],[3,2,1,0],[0,2,1,3])[bar%4]
            for j,pos in enumerate([.52,1.32,2.51,3.27]):
                if (j==1 and bar%2) or (bar%4==3 and j>=2):continue
                put(pos,chord[order[j]]+12,.8 if j==2 else .54,.129,'lead' if bar<16 else 'pluck',.13)
        if hush or intro and not tension:continue
        for pos in ([0,1,2,3] if night else [0,1.48,2,2.78] if tension else [0,.78,2.48]):
            mix(start+pos,kick,.65 if pos==0 else .49)
        for pos in [1,3]:
            mix(start+pos+.004,snare,.31)
            mix(start+pos+.018,clap,.15,.15,True)
        for j in range(8):
            pos=j*.5+(.039 if not tension and j%2 else 0)
            mix(start+pos,open_hat if j==7 and bar%2 else hat,.13 if j%2 else .066,.3)
        if bar%4==3:
            for j in range(3):mix(start+3.26+j*.24,snare,.1+.083*j,-.45+.4*j)
    wet2=wet.copy()
    for i in range(1,5):wet2+=np.roll(wet[::-1 if i%2 else 1],round((.75*beat*i)*SR),axis=1)*(.27**i)
    for i in range(1,16):
        wet2+=np.roll(wet,round((.037*i+.005*rng.random())*SR),axis=1)*.067*np.exp(-.15*i)
    signal=dry+wet2
    signal=np.tanh(signal*.88)
    return signal*.77/np.max(np.abs(signal))
if __name__=='__main__':
    for name,args in modes.items():
        encode(name,play(name,*args))
