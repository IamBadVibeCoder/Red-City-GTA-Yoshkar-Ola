"""Two original dance-floor instrumentals. All pitched voices, percussion and effects are synthesised."""
from functools import lru_cache

from score import np, SR, PI, encode, drums
from shorts import clock, gate, freq, timbre

# Minor ninths, an early return to the relative major, then a short turnaround.
disco = [
    (37,[52,56,59,63]), (37,[54,56,59,64]), (33,[52,56,61,64]), (35,[54,57,61,63]),
    (37,[52,56,59,63]), (40,[55,59,62,66]), (33,[52,56,59,61]), (32,[51,54,60,63])]
lounge = [
    (33,[52,56,59,61]), (30,[52,57,61,64]), (35,[50,54,57,61]), (40,[50,56,59,64]),
    (37,[52,56,59,63]), (42,[52,57,61,64]), (35,[50,54,57,61]), (40,[50,56,59,62])]
hook = [
    [(0,75,.39),(.5,76,.61),(1.5,73,.41),(2.75,68,.71)],
    [(.5,71,.34),(1,73,.39),(1.75,76,.61),(2.5,78,.24),(3,76,.44)],
    [(0,73,.91),(1.5,71,.32),(2,69,.65),(3.25,68,.45)],
    [(.5,66,.31),(1,71,.74),(2.5,75,.92)],
    [(.25,68,.27),(.75,71,.38),(1.5,73,1.3),(3.5,75,.27)],
    [(0,76,1.2),(1.75,78,.25),(2.5,79,.78),(3.5,76,.29)],
    [(0,73,.66),(1,68,.43),(2.25,71,.49),(3,69,.46)],
    [(.5,68,.77),(1.5,66,.47),(2.5,63,.48),(3.25,68,.55)]]
answer = [
    [(.5,64,1.28),(2.20,68,.67),(3,69,.6)],
    [(0,73,1.78),(2,71,.44),(2.68,69,.94)],
    [(.5,66,.55),(1.5,64,.61),(3,62,.6)],
    [(0,64,1.5),(2.54,68,.58),(3.33,71,.64)],
    [(0,75,.77),(1.06,73,.48),(2,68,1.24)],
    [(.5,69,.38),(1,71,.62),(2.25,73,1.42)],
    [(0,69,1.07),(1.5,66,.46),(2.5,62,.62),(3.25,61,.38)],
    [(.25,59,.71),(1.5,64,1.12),(3,68,.81)]]

@lru_cache(maxsize=256)
def patch(kind, key, seconds):
    t = clock(seconds)
    p = PI*freq(key)*t
    s = np.sin
    if kind == 'electric':
        return (s(p+.58*s(p*2.002)*np.exp(-5*t))+.36*s(p*1.003)+.17*s(3*p)*np.exp(-5*t))*gate(t,.007,.08)*np.exp(-1.33*t)
    if kind == 'muted':
        wave = sum(s(n*p+.062*n*s(2.1*p))*np.exp(-t*(4+n*.92))/n**.69 for n in range(1,10))
        return wave*gate(t,.002,.048)
    if kind == 'bass':
        return (s(p+.301*(1-np.exp(-58*t)))+.35*s(2*p)*np.exp(-2*t)+.13*s(4*p)*np.exp(-8*t))*gate(t,.005,.045)*np.exp(-1.29*t)
    if kind == 'brass':
        q = p-.36*(1-np.exp(-28*t))+.132*s(t*PI*5.1)
        return (s(q)+.43*s(2*q)+.228*s(3*q)+.169*s(5*q)*np.exp(-5*t))*gate(t,.031,.062)*np.exp(-1.6*t)
    return timbre(kind,key,seconds)

def compose(bpm):
    club = bpm==120
    rng = np.random.default_rng(1168+bpm)
    kick, snare, clap, hh, cymbal = drums(rng)
    beat = 60/bpm
    n = round(SR*64*beat)
    rhythm = np.zeros((2,n))
    band = np.zeros_like(rhythm)
    def mix(dst, when, y, gain, pan=0):
        pos = round(when*beat*SR)%n
        end = min(len(y),n-pos)
        for channel, lr in enumerate([-1,1]):
            amp = gain*np.sqrt(1+lr*pan)
            dst[channel,pos:pos+end] += amp*y[:end]
            if end<len(y):
                dst[channel,:len(y)-end] += amp*y[end:]
    def voice(at, key, kind, length, gain, pan=0):
        y = patch(kind,key,round(beat*length,4))
        mix(band,at,y,gain*rng.uniform(.942,1.054),pan)
    for bar in range(16):
        bass, chord = (disco if club else lounge)[bar%8]
        start = bar*4
        for j in range(4):
            moment = start+j
            mix(rhythm,moment,kick,.65 if j%2==0 else .44 if club else .23)
            if j%2:
                mix(rhythm,moment+.009,snare,.28 if club else .31,.18)
                mix(rhythm,moment+.004,clap,.36 if club else .126,-.17)
            mix(rhythm,moment,hh,.093,.3)
            mix(rhythm,moment+(.5 if club else .548),cymbal if club or j==3 else hh,.144,-.31)
            if club or bar>=8:
                mix(rhythm,moment+.747,hh,.08,.56)
        if bar%4==3:
            for j in range(3):mix(rhythm,start+3.25+j*.25,snare,.104+j*.046,.3-j*.226)
        if club:
            for offset, note, length in [(0,0,.402),(.51,12,.322),(1.24,0,.389),(1.75,7,.22),(2.04,0,.631),(2.77,12,.21),(3.52,7,.291)]:
                voice(start+offset,bass+note,'bass',length,.367 if not note else .238)
        else:
            for offset,note,length in [(0,0,1.13),(1.46,7,.623),(2.08,0,.52),(2.74,12,.58),(3.58,7,.36)]:
                voice(start+offset,bass+note,'bass',length,.352 if not note else .261)
        for i,k in enumerate(chord):
            pan = (i-1.5)*.291
            if club:
                for moment in [.502,1.687,2.50,3.291]:
                    voice(start+moment+.008*i,k+12,'muted',.29,.061,pan)
                voice(start+.046*i,k,'electric',2.59,.046,pan)
                voice(start+2.748+.018*i,k,'electric',1.25,.042,-pan)
            else:
                voice(start+.032*i,k,'electric',2.177,.075,pan)
                voice(start+2.04+.014*i,k,'electric',1.68,.064,-pan)
                for moment in [1.47,3.49]:
                    voice(start+moment-.007*i,k+12,'muted',.281,.041,pan)
            if bar>=7:voice(start,k,'bow',4.47,.038,pan)
        for offset,note,duration in (hook if club else answer)[bar%8]:
            on = start+offset
            voice(on,note,'brass' if club else 'reed',duration,.173 if club else .149,-.123)
            if bar>=8:
                voice(on+.014,note-12,'brass' if club else 'felt',duration+.183,.106,.23)
                if offset>=2.4:voice(on+.5,note,'bell',.783,.046,.63)
        if bar%4==3:
            t=clock(.86)
            sweep=rng.normal(size=len(t))*t*t*.069
            sweep=np.convolve(sweep,np.full(5,.2),'same')*gate(t,.2,.042)
            mix(rhythm,start+4-.86/beat,sweep,1,.39)
    # The reverb and the delayed response cross the loop boundary.
    dry=band.copy()
    for seconds, gain in [(0.064,.084),(.118,.058),(beat*.75,.136),(beat*1.52,.083)]:
        band+=np.roll(dry[::-1],round(SR*seconds),axis=1)*gain
    sidechain=1-(.34 if club else .18)*np.exp(-np.mod(np.arange(n)/(SR*beat),1)*7.46)
    mixdown=rhythm+band*sidechain
    mixdown-=np.mean(mixdown,axis=1,keepdims=True)
    master=np.tanh(mixdown*1.227)
    return master*(.444 if club else .482)/np.max(np.abs(master))

if __name__=='__main__':
    for name,bpm in [('club',120),('karaoke',100)]:encode(name,compose(bpm))
