"""Two original 36-second scores with synchronised foley. No sampled instruments."""
from functools import lru_cache

from score import np, SR, PI, encode, drums

N = SR * 36


def clock(seconds):
    return np.arange(round(seconds * SR)) / SR


def gate(t, up, down):
    return np.minimum(1, t/up) * np.minimum(1, (t[-1]-t)/down)


def freq(key):
    return 440 * 2 ** ((key - 69) / 12)


def filtered(rng, t, low, high=1):
    noise = rng.normal(size=t.size)
    def smooth(k):
        return np.convolve(noise, np.full(k, 1/k), 'same')
    band = smooth(high)-smooth(low)
    return band / np.sqrt(np.mean(band**2))


@lru_cache(maxsize=256)
def timbre(instrument, key, seconds):
    t = clock(seconds)
    pitch = freq(key)
    phase = PI*pitch*t
    m = np.sin
    if instrument == 'reed':
        # The closed reed favours odd harmonics.
        vibrato = m(PI*t*4.68)*np.minimum(.154, t*.48)
        ph = phase + vibrato + .194*m(PI*t*1.14)
        wave = m(ph) + .283*m(3*ph)*np.exp(-1.36*t) + .082*m(5*ph)
        wave += .066*m(2*ph)*np.exp(-3.68*t)
        env = gate(t, .046, .108)*(.75+.25*np.exp(-4.9*t))
    elif instrument == 'felt':
        wave = m(phase + .17*m(phase*1.001))
        wave += .41*m(phase*1.0021+.015)
        wave += .24*m(phase*2.003)*np.exp(-2.2*t)
        wave += .083*m(phase*6.091)*np.exp(-9*t)
        env = gate(t, .006, .08)*np.exp(-1.58*t)
    elif instrument == 'blade':
        wave = m(phase)*np.exp(-2.11*t)+.46*m(phase*3.989)*np.exp(-9.65*t)
        wave += .125*m(phase*10.31)*np.exp(-22*t)
        env = gate(t, .0012, .08)
    elif instrument == 'bell':
        wave = m(phase)*np.exp(-1.155*t)+.35*m(phase*2.764)*np.exp(-4.9*t)
        wave += .21*m(phase*1.0043+.193)*np.exp(-1.69*t)
        env = gate(t, .0032, .23)
    elif instrument == 'bow':
        wave = sum(m(phase*v+.084*m(PI*t*d)) for v,d in [(1.003,5.02),(.996,5.12),(2.003,4.92)])
        wave += .343*m(phase*3.001+.067*m(PI*5.122*t))
        env = .318*gate(t, .2, .24)
    else:
        ph = phase+.065*m(PI*t*4.912)+.54*(1-np.exp(-43*t))
        wave = m(ph)+.442*m(2*ph)*np.exp(-t*3.19)+.17*m(3*ph)*np.exp(-t*6.4)
        env = gate(t, .014, .11)*np.exp(-1.96*t)
    return wave*env


class Stage:
    def __init__(self, seed):
        self.rng = np.random.default_rng(seed)
        self.track = np.zeros((2, N))
        self.fx = np.zeros_like(self.track)

    def mix(self, at, wave, gain, pan=0, fx=False):
        first = round(SR*at)
        n = min(len(wave), N-first)
        if n <= 0:
            return
        pan = np.clip(pan, -.93, .93)
        channel = self.fx if fx else self.track
        channel[0,first:first+n] += wave[:n]*gain*np.sqrt(1-pan)
        channel[1,first:first+n] += wave[:n]*gain*np.sqrt(1+pan)

    def play(self, at, key, length, instrument, gain, pan=0):
        self.mix(at, timbre(instrument, key, length), gain*self.rng.uniform(.9, 1.06), pan)

    def shower(self, start, duration, count):
        for pan in [-.67,.67]:
            t = clock(duration)
            self.mix(start, filtered(self.rng, t, 11, 3)*gate(t, .35, .63), .0038, pan, True)
        t = clock(.121)
        for _ in range(count):
            pitch = self.rng.uniform(410, 1790)
            phase = PI*pitch*(t+.00186*(1-np.exp(-t*294)))
            drop = np.sin(phase)*np.exp(-65*t)*gate(t,.002,.006)
            self.mix(start+self.rng.uniform(.22, duration-.16), drop, self.rng.uniform(.018,.049),
                     self.rng.uniform(-.88,.88), True)

    def export(self, name):
        wet = self.track + self.fx
        dry = self.track + self.fx*.51
        for i in range(1, 23):
            offset = round((.029*i+self.rng.uniform(-.008,.009))*SR)
            wet[:,offset:] += dry[::-1 if i%2 else 1,:-offset]*(.075*np.exp(-.068*i))
        distance = (N-np.arange(N))/SR
        wave = np.tanh(wet*1.08)*np.minimum(1, distance/.722)
        scale = np.sqrt(np.mean(wave**2))
        encode(name, wave*min(.1/scale,.823/np.max(np.abs(wave))))


def trolley():
    s = Stage(5723)
    # Muted ninths over a walking bass. The final sound hangs over the cut.
    bar = 2.5
    quarter = bar/4
    s.shower(0, 11, 86)
    s.shower(20, 15, 123)
    changes = [
        (38,[53,57,60,64]), (43,[53,57,59,64]),
        (36,[52,55,59,62]), (33,[52,55,60,64]),
        (38,[53,57,60,64]), (43,[53,56,59,62]),
        (36,[52,55,59,62]), (40,[55,59,62,66]),
        (33,[52,55,59,60]), (38,[53,57,60,64]),
        (43,[53,57,59,64]), (36,[52,55,59,62]),
        (41,[52,55,57,60]), (43,[53,57,59,62]),
    ]
    kick, _, _, hat, brushed = drums(s.rng)
    for i,(root, chord) in enumerate(changes):
        start = i*bar
        for off, level in [(0,.039), (1.63,.028), (3,.022)]:
            if i==0 and off>0:
                break
            for j,key in enumerate(chord):
                s.play(start+quarter*off+.018*j,key,1.58,'felt',level,.41-j*.21)
        if i in (0,1,7):
            s.play(start,root,2.1,'gut',.083,-.12)
            continue
        next_root = changes[(i+1)%len(changes)][0]
        for j,key in enumerate([root,root+7,root+12,next_root-1]):
            s.play(start+quarter*j,key,.59,'gut',.119 if not j else .088,-.13)
            s.mix(start+quarter*j, hat, .015 if j%2 else .011,.21)
        for off in (1,3):
            s.mix(start+quarter*off,brushed,.02,-.36)
            s.mix(start+quarter*(off+.637),hat,.021,-.11)
        s.mix(start,kick,.064)
        s.mix(start+2*quarter,kick,.047)
    melody = [(1.15,72,.25),(1.63,74,.64),(3.25,71,.34),(3.71,69,.65),
              (5.0,67,.77),(6.21,64,.28),(6.64,67,.34),(7.5,72,1.13),
              (9.13,71,.36),(9.56,69,.45),(10,65,.61),(12.48,62,.42),
              (13.19,65,.22),(13.51,68,.53),(14.38,71,.51),(15.025,72,1.18),
              (16.71,67,.42),(19.21,71,.27),(19.61,74,.28),
              (20,76,.89),(21.22,74,.32),(21.64,72,.49),(22.5,69,.75),
              (23.51,65,.42),(24.36,69,.44),(25,71,.93),(26.42,69,.49),
              (27.5,67,1.12),(30,64,.84),(31.41,62,.26),(32.5,59,.56),
              (33.09,60,1.86)]
    for at,key,d in melody:
        s.play(at,key,d,'reed',.087,.16)
    for at,key in [(29.15,79),(30.36,76),(31.57,74),(33.75,72)]:
        s.play(at,key,1.35,'bell',.046,.34 if key==79 else -.32)
    # Regenerative whine descends on arrival. The motor rises and recedes
    # to the right as the trolley turns along the river.
    for at, duration, approach in [(4.88,5.64,True),(20,9.3,False)]:
        t=clock(duration)
        u=t/duration
        speed=1-u if approach else u
        phase=PI*np.cumsum(105+152*speed)/SR
        motor=(np.sin(phase)+.413*np.sin(phase*3)+.19*np.sin(phase*6)+
               filtered(s.rng,t,280,53)*.514)
        pan=(u*1.47-.78) if approach else (.03+u*.88)
        s.mix(at,motor*gate(t,.59,.78)*(.88-.59*speed),.029,pan,True)
    t=clock(.85)
    s.mix(11,filtered(s.rng,t,21,2)*gate(t,.046,.16)*np.exp(-3*t),.041,.17,True)
    s.mix(11.62,kick,.13,.17,True)
    # A glissando with moving formants makes a short feline call.
    t=clock(.86)
    f=np.interp(t,[0,.15,.25,.49,.79],[391,604,658,561,337])+7*np.sin(PI*6*t)
    phase=PI*f.cumsum()/SR
    v=1-(t/.86)**2
    cat=sum((.15/h+.37*np.exp(-((f*h-1290)/510)**2)+.18*np.exp(-((f*h-2280)/410)**2))
            *np.sin(h*phase) for h in range(1,7))
    s.mix(18.015,cat*gate(t,.119,.099)*v,.118,-.11,True)
    s.export('trolley')


def umbrella():
    s = Stage(7118)
    # Eighteen two-second bars. The hedgehog gets a lower reed echo of
    # the rabbit's motif. The wind drives a rising cascade in the middle.
    chord = [
        (36, [52,55,60]), (43, [50,53,59]), (36, [52,55,60]),
        (40, [52,55,59]), (41, [53,57,60]), (38, [53,57,62]),
        (43, [53,59,62]), (36, [52,55,60]), (33, [52,57,60]),
        (38, [54,57,62]), (43, [55,59,62]), (40, [52,56,62]),
        (33, [52,57,60]), (41, [53,57,60]), (38, [53,57,62]),
        (43, [53,59,62]), (36, [52,55,60]), (36, [52,55,60])
    ]
    quarter=2/3
    for i,(root,notes) in enumerate(chord):
        onset=2*i
        level=.72 if i<2 or i in [8,9,10,17] else 1
        s.play(onset,root+.0,1.3,'gut',.14*level,-.12)
        for j,k in enumerate(notes):
            s.play(onset+j*.015,k,1.87,'bow',.041*level,.34-.23*j)
            for beat in [1,2]:
                if i==17:
                    continue
                s.play(onset+quarter*beat+j*.012,k,.384,'felt',.046*level,.08-.32*j)
    # Glazed bell and a small re-strike as the curtain rises.
    for at,k in [(.127,84),(.496,79),(2.14,76)]:
        s.play(at,k,1.78,'bell',.081,-.36)

    def theme(at, line, voice, level, pan):
        for step, key, beats in line:
            s.play(at+step*quarter,key,beats*quarter,voice,level,pan)

    rabbit=[(0,67,.94), (1,72,.5),(1.5,74,.5),(2,76,.97),
            (3,74,1.23),(4.5,71,.52),(5,67,.9),(6,69,.93),
            (7,65,.66),(7.7,69,.33),(8,72,.91)]
    echo=[(0,62,.74),(1,65,.5),(1.5,67,.61),(2.5,69,.44),
          (3,65,1.23),(4.5,62,.53),(5,59,.86),(6,60,1.29),(8,64,.55)]
    theme(4, rabbit, 'blade', .119, -.3)
    theme(10, echo, 'reed', .117, .26)
    theme(22, [(a,k-3,b) for a,k,b in rabbit[:6]],'reed',.103,-.24)
    theme(26, [(0,69,1.22),(1.5,72,.47),(2,69,.72)],'blade',.124,-.18)
    theme(28,[(0,65,.81),(1,62,.73),(2,65,.7),(3,67,.94),(4,71,.95),
              (5,74,.75),(6,72,2.4)],'reed',.122,.19)
    for i,k in enumerate([60,64,69,72,76,81,86,81,78,74,69,66,67,71,74,79,83,86]):
        s.play(16+i/3,k,.57,'blade',.092,.77*np.sin(i*PI/6))
    # A paper umbrella spinning away in a gust.
    t=clock(6)
    gust=filtered(s.rng,t,351,79)*(.73+.24*np.sin(PI*(1+t*.15)*t))
    spun=np.sin(PI*(330*t+39*t**2)+19*np.sin(PI*t*.96))
    s.mix(16,(gust*.021+spun*.035)*gate(t,1.31,1.89),1,.71*np.cos(PI*t*.42),True)
    # Felt feet on the boards.
    for start,count,space in [(4.07,9,.227),(10.1,6,.551),(22.19,7,.206)]:
        for i in range(count):
            t=clock(.142)
            sound=filtered(s.rng,t,42,16)*np.exp(-46*t)*gate(t,.006,.02)
            s.mix(start+space*i,sound,.062,-.4+.12*i,True)
    s.shower(23.3,8.52,75)
    for i,k in enumerate([72,76,79,84]):
        s.play(32.048+i*.29,k,1.33,'bell',.074,.34-.24*i)
    # Different clap timbres and timings, widening beyond the stage.
    for _ in range(153):
        start=s.rng.uniform(32.31,35.86)
        t=clock(.14)
        clap=filtered(s.rng,t,22,int(s.rng.integers(3,10)))
        clap*=gate(t,.00084,.05)*np.exp(-s.rng.uniform(49,92)*t)
        s.mix(start,clap,s.rng.uniform(.012,.049)*min(1,(start-32.31)*1.8),
              s.rng.uniform(-.9,.9),True)
    s.export('umbrella')


if __name__ == '__main__':
    trolley()
    umbrella()
