"""Generate compatible head pieces using the same profile and rig as the cast.
Run blender -b --factory-startup --python-exit-code 1 -P tools/grooming.py.
"""
from pathlib import Path
import math,sys,random,json,struct,base64
from math import cos,sin,pi,exp,sqrt
import bpy
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'tools'))
import actors as a
from actors import face,vertex,mix,clamp,smooth,gauss,ramp
a.style='hero'
a.woman=False
pivot=[0,1.556,.009]

def prepare_head(lod,stubble):
    a.begin(('shaved' if not stubble else 'shadow')+'.'+str(lod),0)
    a.head(with_hair=False,stubble=stubble)
    a.finish()
    return a.packed(a.segments['head'])

def make(label,x,generate,*args):
    a.begin(label+'.'+str(a.lod),x)
    a.part('head',pivot)
    generate(*args)
    a.finish()
    return a.packed(a.segments['head'])

def change_beard(natural,shaved):
    assert natural['f']==shaved['f']
    old=base64.b64decode(shaved['v'])
    new=base64.b64decode(natural['v'])
    assert len(old)==len(new)
    delta=bytearray()
    for i in range(0,len(old),12):
        if old[i+6:i+9]!=new[i+6:i+9]:
            delta.extend(struct.pack('<H',i//12)+new[i+6:i+9])
    return base64.b64encode(delta).decode()

# Following the actual vertex surface avoids a helmet-like air gap at the
# temples and makes the shaved portions meet the rim of the ear.
def crown(style,t,f,lock=0):
    root=a.hairline(t)
    front=gauss(t,1.04)
    top=smooth(.08,.84,f)
    edge=smooth(1.71,.89,abs(t))
    roll=sin(pi*f)
    volume=.72
    twist=lift=depth=offset=0
    shade=.8+.23*f+.046*cos(t*22+f*7.3)
    if style==1:
        root+=6.*front+11.5*(1-front)
        volume=1.27+.85*top
        lift=.78*top
        shade+=.33+.36*(1-top)
    elif style==2:
        root+=3.8*front+12.*(1-front)
        cap=smooth(.19,.62,f+.271*front)
        twist=-.17*roll*cap
        volume=1.21+6.84*cap+roll*(3.74+3.46*front)*cap
        lift=top*11.52+front*6.79*roll
        depth=-front*roll*3.47
        shade+=(1-cap)*.88
    elif style==3:
        # Loose side part. A small recess divides the opposing sweeps.
        root-=front*(6.73+8.87*gauss(t+.24,.45))
        side=math.tanh((t-.674)*11.)
        wave=gauss(t+.19,.84)
        twist=roll*(.34*side-.12)
        part=gauss(t-.674,.082)
        volume=3.62+roll*(5.2+11.8*wave-4.*part)+top*1.95
        offset=-7.6*top
        lift=16.95*top+roll*(10.6*wave-6.49*part)
        depth=-7.11*wave*roll
        shade+=.12*roll-.28*part*roll
    elif style==4:
        # Combed back, close to the sides, with the highest point behind
        # the forehead and a longer line at the nape.
        root+=front*5.1-9.83*gauss(abs(t)-pi,.746)
        twist=.24*math.tanh(t*3)*roll
        volume=2.42+7.13*top+roll*(5.26*front+2.94*max(0,-cos(t)))
        depth=12.8*top
        lift=top*16.95+front*roll*6.21
        shade-=.047
    elif style==5:
        root-=front*(10.3+2.6*sin(t*9.3))
        cap=smooth(.18,.59,f+.279*front)
        wave=.93*cos(14*t+6*f)+.77*sin(9*t-14*f)+.32*sin(13*t+21*f)
        twist=.132*sin(9*f+sin(7*t))*(.8*roll+.2)*cap
        volume=2.74+cap*(10.3+2.14*wave)+roll*(8.4*front+2.34)
        lift=top*17.9+roll*cap*(4.84*front+2.08*wave)
        depth=-7.41*front*roll
        shade+=.112*wave+.18*(1-cap)-.152
    h=mix(root,122.,f)
    b=t+twist
    w=a.temple(h)
    fore,rear=ramp(a.fronts,h),ramp(a.backs,h)
    flare=max(.788,volume*(.62+.38*smooth(0,.22,f))+lock)
    u=w*sin(b)
    v=(rear-fore)*.5-(fore+rear)*.5*cos(b)
    if cos(b)>0:
        v=min(v,a.depth(u,h))
    tip=smooth(.91,1,f)
    u+=sin(b)*flare
    v-=cos(b)*flare
    u*=1-.56*tip
    shade+=.037*sin(48*t+8*f)
    return (u+offset)*.001,a.eye_y+.001*(h+lift+.18*flare*top),(v+depth)*.001,shade

def hairstyle(style):
    rng=random.Random(1710+style)
    n=[68 if style!=5 else 82,24,12][a.lod]
    levels=[13 if style!=5 else 17,6,3][a.lod]
    prev=None
    for j in range(levels+1):
        row=[]
        f=j/levels
        for i in range(n):
            t=(2*i/n-1)*pi
            x,y,z,c=crown(style,t,f)
            row.append(vertex(x,y,z,c*(.981+.038*rng.random())))
            if not a.lod:a.seg['flow'][row[-1]]=(.015+.971*i/n,.012+.445*f)
        if prev:
            for i in range(n):face('hair',prev[i-1],row[i-1],row[i],prev[i])
        else:face('hair',*row)
        prev=row
    face('hair',*reversed(prev))
    if a.lod or style==1:return
    count=[0,0,29,39,42,46][style]
    for i in range(count):
        t=(2*(i+.45)/count-1)*pi+rng.uniform(-.041,.041)
        edge=gauss(t,1.41)
        if style==3 and abs(t-.674)<.078:continue
        f0=rng.uniform(-.06,.04)*edge+.125*(1-edge)
        if style==2:f0+=.18*(1-edge)
        if style==5 and i%2:f0+=rng.uniform(.17,.423)
        f1=min(.993,f0+rng.uniform(.39,.844))
        radius=rng.uniform(.0037,.0079) if style!=5 else rng.uniform(.0082,.0142)
        tone=rng.uniform(.86,1.26)
        phase=rng.random()*pi*2
        path=[]
        steps=9 if style==5 else 6
        for j in range(steps+1):
            l=j/steps
            f=mix(f0,f1,l)
            curl=sin(phase+l*5.12)*.077 if style==5 else .028*sin(phase+l*3.2)
            pull=.14 if style==3 else -.034
            k=t+curl+pull*sin(l*pi)
            x,y,z,shade=crown(style,k,f,.38+(.72 if style==5 else 1.062)*sin(pi*l))
            y+=.001*(.764 if style!=5 else 2.43)*sin(l*pi)
            r=radius*(.131+.869*sin(pi*l)**.69)
            path.append((x,y,z,r,shade*tone))
        a.strand('hair',path,5,.423 if style!=5 else .36,(sin(t),.67,-cos(t)))

def whiskers(style):
    # Keep the philtrum, lip line and corners visible. The moustache follows
    # the upper lip; the chin and sideburns interpolate to the jaw instead.
    for sign in (-1,1):
        def moustache(u,v):
            x=.52+u*(33.45 if style==2 else 29.8)
            lower=-62.1-(8.96 if style==2 else 12.31)*u**1.7+.54*cos(u*21)
            upper=-49.7-15.67*u**2-.84*sin(18*u)
            height=mix(lower,upper,v)
            depth=1.6+(3.97 if style==2 else 3.18)*sin(v*pi*.91)*(1-.68*u)
            shade=(.79+.14*v+.09*sin(u*37+v*1.73))*(.86+.27*sin(pi*u))
            return a.facepoint(sign*x,height,depth,shade)
        a.patch('hair',[26,9,5][a.lod],[5,3,1][a.lod],moustache,sign<0)
    if style==2:return
    goatee=style==3
    thickness=9.4 if goatee else 5.1 if style==4 else 13.9
    # A strip from the bottom of the chin to the cheek on a curved surface.
    # h and x stay in mm in the face functions.
    def beard(u,v):
        side=u*2.-1
        k=abs(side)
        bottom=-119.4+(11.86 if goatee else 67.1)*k**3.94
        if goatee:
            top=ramp([(0,-78.),(.217,-79.),(.441,-87.),(.634,-88.),(.752,-76.),(.832,-63.),(.93,-66.),(1,-102.)],k)
        else:
            top=ramp([(0,-78.),(.132,-81.),(.154,-84.),(.228,-81.),(.276,-70.),(.335,-71.),(.411,-65.),(.63,-54.),(.80,-44.),(.883,-37.),(.926,-28.),(.974,-14.),(1,-9.)],k)
            if style==5:top+=4.17*smooth(.304,.58,k)
            top+=.74*sin(side*63)*smooth(0,.27,k)
        h=mix(bottom,top,v)
        w=a.temple(h)
        turn=sin(.5*pi*side)
        x=(side*min(36.8,w) if goatee else w*turn)
        falloff=(.08+.92*smooth(0,.35,v)*smooth(1,.591,v))*(1-.83*smooth(.68,.984,k))
        if goatee:falloff*=smooth(1,.8,k)
        fringe=.47*sin(u*97+v*8)+.39*sin(u*59-v*6)
        depth=.59+thickness*falloff+.718*fringe
        lift=depth*cos(turn*1.23)
        sag=(thickness*.884+fringe*1.24)*(1-smooth(-119.4,-77,h))
        tint=.749+.13*v+.098*fringe+.073*cos(side*112+v*5)+.086*gauss(k,.39)
        jaw=smooth(-55,-86,h)
        return (.001*(x+turn*depth*.84),a.eye_y+.001*(h-sag),.001*(a.depth(x,h)-lift),tint,'jaw',jaw)
    n=[68 if not goatee else 42,20,10][a.lod]
    m=[13,6,3][a.lod]
    a.patch('hair',n,m,beard)
    if not a.lod:
        # Short tapered tufts give the silhouette an uneven, soft edge.
        rng=random.Random(778+style)
        for i in range(52 if not goatee else 23):
            u=rng.uniform(.093,.906)
            start=rng.uniform(.379,.811)
            length=rng.uniform(.294,.749)
            width=rng.uniform(.0043,.0095)
            first=len(a.seg['v'])
            for k in range(5):
                t=k/4
                x,y,z,tint,b,w=beard(u+.018*sin(u*37+t*3.1),max(.026,start-t*length))
                if not k:path=[]
                path.append((x,y-.002*t,z-.00092,width*(.12+.88*sin(pi*t)),tint))
            a.strand('hair',path,4,.34)
            for k in range(first,len(a.seg['v'])):
                y=(a.seg['v'][k][1]-a.eye_y)*1000
                a.seg['rig'][k]=(1,round(255*smooth(-55,-86,y)))
    def underside(u,v):
        x,y,z,tint,b,w=beard(u,0.)
        k=abs(2*u-1)
        x*=1-.24*v
        return x,mix(y,a.eye_y-.104+.057*k**3.9,v),mix(z,-.029+.052*k*k,v),tint*.71,'jaw',w
    a.patch('hair',n,2,underside,True)

catalog=[]
for lod in range(3):
    a.lod=lod
    shaved=prepare_head(lod,0.)
    shadow=prepare_head(lod,.664)
    hair=[make('everyday',1,a.hair)]
    for cut in range(1,6):
        hair.append(make('hair-'+str(cut),cut+1,hairstyle,cut))
    beards=[None,None]
    for cut in range(2,6):
        beards.append(make('beard-'+str(cut),cut+5,whiskers,cut))
    catalog.append(dict(base=shaved,stubble=change_beard(shadow,shaved),hair=hair,beard=beards))
    print('Detail',lod,'face',shaved['n']//3,'hair',[x['n']//3 for x in hair],'beards',[x['n']//3 for x in beards[2:]])
for obj in bpy.context.scene.objects:
    if obj.users_collection[0].name.startswith('shadow'):
        obj.hide_set(True)
        obj.hide_render=True
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/grooming.blend'),compress=True)
(root/'src/render/grooming.json').write_text(json.dumps(catalog,separators=(',',':')))
