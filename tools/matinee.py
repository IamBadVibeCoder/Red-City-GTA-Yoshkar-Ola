"""Original 36-second cue for the small cinema. Run with tools/score.py dependencies."""
from score import np, SR, PI, encode

# Bars of four followed by a short pickup before the last panorama.
harmony = [(0,40,55,59,64),(2,36,55,60,64),(4,33,57,60,64),(6,35,54,59,62),
           (8,40,55,59,64),(10,43,59,62,66),(12,36,55,60,64),(14,38,57,60,66),
           (16,43,55,59,62),(18,42,57,62,66),(20,40,55,59,64),(22,38,54,60,62),
           (23,36,55,59,64),(25,33,55,60,64),(27,35,54,59,63),(29,40,55,59,64),
           (31,36,55,60,64),(33,40,55,59,66)]
tune = [(1.,76),(1.4,78),(1.92,79),(2.66,74),(3.34,71),(4.15,72),(5.,76),(6.,71),
        (8.47,67),(9,71),(9.75,76),(10.36,74),(11.14,71),(11.75,69),(12.,67),(12.48,64),
        (13.5,72),(14.,69),(14.81,66),(16.,67),(16.46,71),(16.78,74),(18.,69),
        (19.32,66),(20.,67),(20.3,71),(21.,64),(22.,62),(22.63,66),
        (23.03,76),(23.46,78),(23.98,79),(24.74,74),(25.36,72),(25.81,76),(26.42,71),
        (27.03,75),(27.68,71),(28.42,66),(29.02,67),(30.19,71),(31.12,76),(33.06,78),(33.53,76)]
rng=np.random.default_rng(1284)
samples=SR*36
track=np.zeros((2,samples))
def put(when, key, gain, pan=0, voice='felt'):
    i=round(when*SR)
    n=min(round(SR*3.1),samples-i)
    t=np.arange(n)/SR
    pitch=440*2**((key-69)/12)
    phase=PI*t*pitch
    if voice=='felt':
        m=np.sin(phase)+.61*np.sin(phase*1.00145)+.39*np.sin(2.002*phase)*np.exp(-2.51*t)
        m+=.13*np.sin(3.008*phase)*np.exp(-4.84*t)+.06*np.sin(6.042*phase)*np.exp(-11.1*t)
        m*=(1-np.exp(-420*t))*np.exp(-(2+pitch*.00143)*t)
    elif voice=='strings':
        m=sum(np.sin(phase*f+np.sin(PI*t*4.76)*.108+o) for f,o in [(1.003,.82),(.998,1.3),(2.001,2.4)])
        m*=(1-np.exp(-t*1.57))*np.exp(-t*.91)
    else:
        m=np.sin(phase+.235*np.sin(phase*2))+np.sin(phase*2)*.236
        m*=(1-np.exp(-54*t))*np.exp(-2.78*t)
    m*=np.minimum(1,t[::-1]*6)
    for side in range(2):
        track[side,i:i+n]+=m*gain*(1+pan*(2*side-1))**.5
for bar,root,*tr in harmony:
    put(bar,root,.204,-.1,'bass')
    if bar<8 or bar>22:
        for i,k in enumerate(tr):put(bar+i*.016,k,.055,i*.36-.4,'strings')
    for j,k in enumerate([tr[0],tr[1],tr[2],tr[1],tr[0],tr[1]]):
        if bar==22 and j>=3:break
        put(bar+.092+j*.331+rng.uniform(-.02,.022),k,.085 if 7<bar<23 else .049,.65-j*.182)
    if 7<bar<22:put(bar+1.23,root+7,.116,.122,'bass')
for t,k in tune:put(t,k,rng.uniform(.135,.175),.18)
reverb=track.copy()
for i in range(1,28):
    d=int((.033*i+rng.uniform(-.01,.01))*SR)
    reverb[:,d:]+=track[::-1 if i%2 else 1,:-d]*(.105*np.exp(-i*.093))
for i in range(1,5):
    d=round(.515*SR*i)
    reverb[:,d:]+=track[::-1 if i%2 else 1,:-d]*.228**i
reverb*=np.clip((samples-np.arange(samples))/SR,0,1)
encode('matinee',np.tanh(reverb*.89))
