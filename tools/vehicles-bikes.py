"""Original commuter bicycles and motorcycles.
blender -b --factory-startup --python-exit-code 1 -P tools/vehicles-bikes.py
"""
from math import sin, cos, pi
from pathlib import Path
from runpy import run_path
import json
import bpy

ROOT = Path(__file__).resolve().parents[1]
tools = run_path(str(ROOT/'tools/vehicles-scooter.py'))
Model, export, catalog = tools['Model'],tools['export'],tools['parts']['result']
pipe=tools['pipe']
black, rubber, dark, gray, silver = 0x121619, 0x242724, 0x3a4242, 0x687074, 0xb9c2c3
gold, amber, coral, red, ivory = 0xffc900, 0xed8517, 0xee5022, 0xbd1712, 0xf0f0d7
teal, copper, oxblood, blue = 0x15796f, 0xa9642b, 0x902529, 0x2781a3

def emit(m,name,x=0,z=0,hidden=False):
    obj=m.obj(name)
    obj['Author']='Red City, 2026'
    export(obj,name)
    obj.location=(x,-z,0)
    if hidden: obj.hide_set(True)
    return obj

def tube(m,a,b,r,c,steps=6,tip=None):
    pipe(m,c,a,b,r,tip,steps)

def chain(m,points,r,c,n=6):
    for a,b in zip(points,points[1:]): tube(m,a,b,r,c,n)

def disc(m,x,y,z,r,w,c,n=12):
    tube(m,(x-w/2,y,z),(x+w/2,y,z),r,c,n)

def toroid(m,y,z,profile,color,n):
    for (r,u),(s,v) in zip(profile,profile[1:]):
        # A flat ring still has a radial span even when u == v.
        m.shape([(x,y+radius*cos(i*2*pi/n),z+radius*sin(i*2*pi/n))
                 for x,radius in ((u,r),(v,s)) for i in range(n)],
                [(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],color)

def fairing(m,color,rings,n=10):
    # Longitudinal cross sections. Each has a height centre, half-height
    # and half-width, so seats and tanks can taper independently.
    verts=[(width*cos(t*2*pi/n),y+height*sin(t*2*pi/n),z)
           for z,y,width,height in rings for t in range(n)]
    faces=[]
    for i in range(len(rings)-1):
        for j in range(n):
            a=i*n+j
            b=i*n+(j+1)%n
            faces.append((a,b,b+n,a+n))
    a=(len(rings)-1)*n
    faces.extend((tuple(reversed(range(n))),tuple(range(a,a+n))))
    m.shape(verts,faces,color)

def cover(m,c,y,z,r,w,start,end,n=10):
    def row(a):
        return [(x,y+radius*cos(a),z+radius*sin(a)) for x,radius in
          ((-w,r),(-w*.68,r+.017),(w*.68,r+.017),(w,r))]
    for i in range(n):
        a,b=start+(end-start)*i/n,start+(end-start)*(i+1)/n
        m.shape(row(a)+row(b),[(0,1,5,4),(1,2,6,5),(2,3,7,6)],c)

def spokes(m,y,z,r,hub,wire,n):
    for i in range(n):
        a=i*pi*2/n
        def pos(w,x,angle=0): return (x,y+w*cos(a+angle),z+w*sin(a+angle))
        if wire:
            m.wire(gray,pos(hub,.031*(1 if i%2 else -1)),pos(r,0,.2),.0032)
        else:
            tube(m,pos(hub,0),pos(r,0,.37),.028,gray,5,.021)
            tube(m,pos(hub*1.73,0,.18),pos(r,0,-.17),.019,dark,5,.013)

def bicycle_wheel(wide):
    m=Model()
    r=.342
    w=.036 if wide else .022
    for sign in (-1,1):
        toroid(m,0,0,[(r,0),(r-.012,sign*w),(r-1.42*w,sign*w),(r-1.64*w,sign*.014)],rubber,24)
        toroid(m,0,0,[(r-1.64*w,sign*.014),(r-1.64*w-.023,sign*.012),
                      (r-1.64*w-.023,0)],dark if wide else silver,24)
    disc(m,0,0,0,.026,.13,dark)
    disc(m,.041,0,0,.073,.004,gray,16)
    spokes(m,0,0,r-1.64*w-.021,.019,True,22)
    for sign in (-1,1):
        m.box(amber,0,.191*sign,0,.015,.07,.017)
    if wide:
        for i in range(24):
            a=i*pi/12
            tube(m,(-.026,.336*cos(a),.336*sin(a)),(.026,.336*cos(a+.028),.336*sin(a+.028)),.013,black,4)
    return m

def bicycle(model,x):
    wide=model=='trail'
    paint=coral if wide else teal
    saddle=black if wide else 0x633f2c
    body,steer=Model(),Model()
    # Fork, down tube, seat tube and stays.
    hub=(0,.314,.062)
    front=(0,.74,-.374)
    rear=(0,.747,.161)
    top=(0,.876,-.364)
    tube(body,hub,front,.039 if wide else .027,paint,8)
    tube(body,hub,rear,.023,paint)
    tube(body,(0,.727,.155),(0,.885,.194),.017,gray)
    tube(body,front,top,.032,paint)
    tube(body,top,rear if wide else (0,.39,.081),.026 if wide else .016,paint)
    tube(body,(0,.72,-.387),(0,.613,-.268),.04 if wide else .029,black)
    tube(body,(0,.615,-.261),(0,.588,-.234),.04 if wide else .029,ivory)
    disc(body,*hub,.035,.16,dark)
    disc(body,.088,.314,.062,.105,.012,gray)
    for a in range(8):
        t=a*pi*.25
        disc(body,.095,.314+.071*cos(t),.062+.071*sin(t),.026,.004,dark,7)
    disc(body,.077,.342,.52,.064,.03,dark)
    for i in (-1,1):
        tube(body,(.092,.314+i*.1,.062),(.092,.342+i*.066,.52),.006,black,4)
    for sign in (-1,1):
        body.wire(paint,(sign*.069,.342,.52),(sign*.018,.724,.16),.017)
        tube(body,(sign*.069,.342,.52),(sign*.033,.314,.062),.014,paint)
        disc(body,sign*.074,.342,.52,.017,.024,gray)
        tube(steer,(sign*.062,.342,-.536),(sign*.06,.572,-.45),.026 if wide else .017,black if wide else teal)
        tube(steer,(sign*.061,.572,-.45),(sign*.057,.727,-.404),.017 if wide else .014,silver if wide else teal)
        tube(steer,(sign*.057,.727,-.404),(0,.739,-.383),.024,dark if wide else teal)
    fairing(body,saddle,[(-.013,.897,.028,.018),(.123,.887,.046,.032),
            (.205,.889,.092,.032),(.256,.895,.088,.033),(.288,.907,.051,.023)])
    body.box(red,0,.756,.203,.04,.027,.02)
    if not wide:
        cover(body,gray,.342,.52,.366,.036,-1.08,1.58)
        cover(steer,gray,.342,-.536,.366,.036,-.74,1.48)
        body.box(teal,0,.752,.542,.134,.021,.372,.012)
        for sign in (-1,1):
            tube(body,(sign*.061,.342,.52),(sign*.061,.753,.674),.008,gray,5)
            tube(body,(sign*.061,.342,.52),(sign*.061,.753,.376),.008,gray,5)
            tube(body,(sign*.058,.755,.348),(sign*.02,.799,.162),.009,silver,5)
        body.box(red,0,.746,.742,.092,.044,.014)
        # A woven commuter basket with air between the rails.
        for j in range(4):
            y=.789+j*.061
            for sign in (-1,1):
                tube(steer,(sign*.158,y,-.731),(sign*.158,y,-.46),.0055,dark,4)
                tube(steer,(-.158,y,-.731 if sign>0 else -.46),(.158,y,-.731 if sign>0 else -.46),.0055,dark,4)
        for j in range(-2,3):
            for sign in (-1,1):
                z=-.731 if sign>0 else -.46
                tube(steer,(j*.079,.79,z),(j*.079,.974,z),.004,gray,4)
        steer.box(dark,0,.787,-.587,.319,.011,.286)
    high=1.018 if wide else 1.112
    grip=-.402 if wide else -.332
    chain(steer,[top,(0,high-.018,-.34),(0,high,grip-.04)],.017,dark if wide else gray)
    for sign in (-1,1):
        tube(steer,(0,high,grip-.04),(sign*.345,high,grip),.014,black if wide else silver)
        tube(steer,(sign*.213,high,grip-.015),(sign*.345,high,grip),.021,black,9)
        tube(steer,(sign*.212,high-.005,grip-.016),(sign*.312,high-.037,grip-.073),.009,gray,5)
        chain(steer,[(sign*.19,high,grip-.016),(sign*.095,.936,-.459),(0,.727,-.423)],.004,black,4)
    steer.box(dark,0,high-.031,grip-.05,.069,.061,.084,.013)
    steer.box(ivory,0,high-.031,grip-.097,.059,.046,.022)
    emit(body,model+'-body',x)
    emit(steer,model+'-steer',x)

def crank():
    m=Model()
    for sign in (-1,1):
        tube(m,(sign*.103,.314,.062),(sign*.108,.314,.062+.164*sign),.015,silver)
        m.box(black,sign*.131,.314,.062+.164*sign,.089,.034,.054)
        m.box(amber,sign*.131,.314,.062+.189*sign,.081,.013,.007)
    return m

def motor_wheel(wire):
    m=Model()
    width=.066 if wire else .083
    for sign in (-1,1):
        toroid(m,0,0,[(.329,0),(.324,sign*width*.72),(.292,sign*width),
                      (.253,sign*width),(.238,sign*width*.76)],rubber,22)
        toroid(m,0,0,[(.241,sign*width*.76),(.215,sign*width*.81),(.203,0)],silver if wire else dark,22)
    disc(m,0,0,0,.065,.187,dark,12)
    if wire:
        for i in range(26):
            a=i*pi/13
            tube(m,(-.047,.324*cos(a),.324*sin(a)),(.047,.324*cos(a+.051),.324*sin(a+.051)),.011,black,4)
    spokes(m,0,0,.222,.044,wire,20 if wire else 5)
    disc(m,.071,0,0,.144,.012,gray,17)
    disc(m,.079,0,0,.088,.013,dark,12)
    for i in range(10):
        a=i*pi/5
        disc(m,.078,.115*cos(a),.115*sin(a),.011,.003,black,5)
    return m

def motorcycle(model,x):
    old=model=='classic'
    cross=model=='enduro'
    paint=oxblood if old else ivory if cross else 0x25445d
    accent=ivory if old else red if cross else 0x4299c2
    chrome=silver if old else gray
    body,steer=Model(),Model()
    rear=.707
    seat=.859 if cross else .78 if old else .805
    high=1.124 if cross else 1.091 if old else .987
    grip=-.332 if cross else -.343 if old else -.417
    frame=red if cross else dark
    engine=gray if old else 0x494f52
    # Subframe, brakes and fork.
    for sign in (-1,1):
        chain(body,[(sign*.05,.851,-.466),(sign*.121,.252,-.213),
                    (sign*.129,.255,.226),(sign*.122,.673,.422),
                    (sign*.06,.865,-.462)],.029,frame)
        chain(body,[(sign*.121,.252,-.213),(sign*.061,.741,.163),
                    (sign*.112,seat-.068,.601)],.022,frame)
        tube(body,(sign*.107,.331,.707),(sign*.119,.367,.142),.038,gray if old else dark)
        disc(body,sign*.134,.331,.707,.046,.026,chrome)
        if old:
            tube(body,(sign*.135,.343,.605),(sign*.136,.734,.411),.027,silver)
            tube(body,(sign*.134,.4,.576),(sign*.136,.577,.489),.04,gray)
            for i in range(6):
                tube(body,(sign*.134,.4+i*.032,.576-i*.0159),
                     (sign*.134,.413+i*.032,.57-i*.0159),.043,black,6)
        # Pegs and engine cases.
        tube(body,(sign*.112,.309,.063),(sign*.275,.309,.063),.023,rubber,7)
        disc(body,sign*.164,.389,.038,.123,.057,dark,14)
        disc(body,sign*.195,.389,.038,.102,.016,engine,12)
        disc(body,sign*.207,.39,.038,.041,.013,chrome,10)
        tube(steer,(sign*.109,.33,-.738),(sign*.107,.652,-.595),.043,dark if old else 0xb78734)
        tube(steer,(sign*.109,.642,-.599),(sign*.107,.95,-.462),.033,silver)
        disc(steer,sign*.121,.33,-.738,.034,.064,chrome,9)
        tube(steer,(sign*.105,.904,-.482),(sign*.04,high-.054,grip-.09),.019,dark,6)
    body.box(dark,0,.413,-.062,.314,.265,.368,.049)
    body.box(engine,0,.562,-.161,.332,.217,.177,.025)
    tube(body,(0,.495,-.239),(0,.718,-.273),.103,engine,8)
    for i in range(6):
        body.box(chrome if old else dark,0,.513+i*.028,-.157,.366,.015,.218,.019)
    body.box(black,0,.607,-.347,.241,.234,.047,.015)
    for i in range(5): body.box(gray,0,.535+i*.037,-.373,.215,.008,.01)
    # Exhaust manifold and muffler.
    for sign in (-1,1):
        chain(body,[(sign*.105,.557,-.235),(sign*.158,.44,-.337),
              (sign*.162,.23,-.264),(sign*.153,.222,.171)],.021,chrome)
        if not old and sign<0: continue
        rear_pipe=(sign*.185,.59 if cross else .358,.863)
        front_pipe=(sign*.164,.432 if cross else .254,.334)
        tube(body,(sign*.153,.222,.171),front_pipe,.027,chrome)
        tube(body,front_pipe,rear_pipe,.05 if old else .067,chrome,10,.057 if old else .083)
        tube(body,rear_pipe,(sign*.186,rear_pipe[1]+.006,.88),.042,black,10)
    # Tank and saddle.
    fairing(body,paint,[(-.445,.824,.104,.094),(-.366,.877,.167,.153),
           (-.208,.864,.186,.149),(-.029,.811,.127,.097),(.036,.747,.092,.041)])
    tube(body,(0,1.001,-.254),(0,1.029,-.254),.044,chrome,10)
    fairing(body,paint,[(-.047,.704,.1,.049),(.079,.627,.147,.106),(.324,.653,.139,.077),(.523,seat-.068,.127,.047)])
    fairing(body,rubber,[(-.047,seat-.041,.073,.043),(.074,seat-.03,.138,.049),(.275,seat-.01,.144,.059),
                  (.406,seat+.012,.145,.061),(.579,seat+.026,.13,.057),(.638,seat+.034,.091,.027)])
    if old:
        for i in range(7):
            tube(body,(-.121,seat+.05+i*.004,.287+i*.048),(.121,seat+.05+i*.004,.287+i*.048),.008,black,4)
        cover(body,gray,.33,rear,.382,.102,-.64,1.59)
        cover(steer,gray,.33,-.738,.379,.096,-.896,1.179)
    elif cross:
        fairing(steer,red,[(-1.122,.793,.048,.018),(-.904,.812,.103,.038),(-.606,.77,.088,.03),(-.53,.71,.038,.016)])
        fairing(body,red,[(.286,seat-.047,.14,.044),(.592,seat-.041,.132,.069),(.903,seat+.026,.084,.021)])
    else:
        cover(steer,paint,.33,-.738,.362,.096,-1.03,1.32)
        fairing(body,paint,[(.238,.613,.137,.064),(.442,.734,.178,.085),(.638,.822,.131,.039),(.826,.898,.073,.023)])
        for sign in (-1,1):
            fairingPart=[(.102,.53,-.431),(.145,.805,-.478),(.224,.81,-.231),(.206,.663,.024),
                         (.145,.351,-.215),(.187,.62,-.311)]
            body.shape([(sign*u,y,z) for u,y,z in fairingPart],[(0,1,5),(1,2,5),(2,3,5),(3,4,5),(4,0,5)],paint)
            tube(body,(sign*.137,.486,-.414),(sign*.218,.686,-.055),.016,accent,5)
        body.box(black,0,.236,-.188,.31,.076,.458,.039)
    for sign in (-1,1):
        tube(body,(sign*.168,.904,-.361),(sign*.187,.864,-.206),.011,accent,5)
        tube(body,(sign*.187,.864,-.206),(sign*.141,.813,-.061),.011,accent,5)
        disc(body,sign*.185,.908,-.278,.036,.009,black,10)
        disc(body,sign*.192,.908,-.278,.024,.009,accent,8)
    # Controls, bar-end mirrors, levers.
    steer.box(dark,0,.9,-.47,.31,.053,.155,.037)
    for sign in (-1,1):
        chain(steer,[(0,high-.058,grip-.09),(sign*.167,high,grip-.062),(sign*.39,high,grip)],.017,chrome)
        tube(steer,(sign*.243,high,grip-.041),(sign*.397,high,grip),.024,black,8)
        chain(steer,[(sign*.242,high,grip-.062),(sign*.252,high-.022,grip-.12),
                     (sign*.378,high-.047,grip-.082)],.011,chrome,5)
        steer.box(dark,sign*.24,high,grip-.038,.05,.06,.076,.008)
        chain(steer,[(sign*.22,high,grip-.061),(sign*.265,high+.124,grip-.11),
                     (sign*.34,high+.156,grip-.115)],.009,chrome,5)
        steer.box(black,sign*.344,high+.168,grip-.126,.119,.076,.038,.016)
        steer.box(0x899aa5,sign*.344,high+.168,grip-.105,.105,.061,.009)
        if cross:
            steer.box(red,sign*.31,high+.012,grip-.12,.189,.069,.027,.009)
    if old:
        tube(steer,(0,.891,-.608),(0,.891,-.731),.124,dark,16)
        tube(steer,(0,.891,-.731),(0,.891,-.757),.121,silver,16)
        tube(steer,(0,.891,-.758),(0,.891,-.768),.097,ivory,16)
        for sign in (-1,1):
            tube(steer,(sign*.151,.862,-.596),(sign*.151,.862,-.688),.041,amber,9)
    else:
        fairing(steer,paint,[(-.82,.886,.059,.046),(-.748,.947,.16,.124),(-.59,.934,.154,.143),(-.501,.933,.106,.114)])
        steer.box(ivory,0,.934,-.804,.161,.077,.034,.013)
        steer.box(dark,0,1.021,-.698,.227,.072,.089,.025)
        if not cross:
            fairing(steer,0x263646,[(-.701,1.043,.121,.026),(-.613,1.122,.127,.051),(-.509,1.194,.087,.015)])
    chain(body,[(0,seat+.012,.59),(0,seat+.006,.776),(0,seat-.057,.822)],.034,dark,5)
    body.box(red,0,seat-.025,.828,.146,.043,.039,.011)
    body.box(dark,0,seat-.059,.823,.21,.062,.047,.012)
    body.box(ivory,0,seat-.113,.854,.158,.095,.013)
    for sign in (-1,1):body.box(amber,sign*.104,seat-.037,.85,.047,.031,.023)
    for i in range(6):
        body.box(black,-.058+i*.023,seat-.097,.863,.012,.024,.004)
    for i in range(3):
        body.box(black,-.054+i*.024,seat-.135,.863,.015,.021,.004)
    body.box(blue,.047,seat-.142,.863,.037,.006,.003)
    body.box(red,.047,seat-.15,.863,.037,.006,.003)
    emit(body,model+'-body',x)
    emit(steer,model+'-steer',x)

def helmet():
    m=Model()
    n=16
    rings=[(-.046,.125,.133),(-.008,.147,.168),(.092,.149,.174),
           (.164,.129,.15),(.206,.094,.106),(.225,.039,.059)]
    def spot(y,x,z,t):
        return (sin(t)*x,y,-cos(t)*z-.018)
    for i,(r,s) in enumerate(zip(rings,rings[1:])):
        for j in range(n):
            col=0x30424d if i==1 and (j<3 or j>12) else rubber if i==0 else 0x202935
            a,b=j*pi/8,(j+1)*pi/8
            m.shape([spot(*r,a),spot(*r,b),spot(*s,b),spot(*s,a)],[(0,1,2,3)],col)
    m.shape([spot(*rings[-1],i*pi/8) for i in range(n)],[tuple(range(n))],black)
    for sign in (-1,1):
        disc(m,sign*.145,.072,-.012,.03,.013,gray,10)
        chain(m,[(sign*.139,.122,.021),(sign*.105,.102,.102),(sign*.029,.085,.157)],.009,coral,4)
    for i in range(3): m.box(black,0,-.004-i*.012,-.182,.07,.006,.014)
    return m

def far(motor):
    m=Model()
    for z in ((.707,-.738) if motor else (.52,-.536)):
        if motor: disc(m,0,.33,z,.327,.15,black,10)
        else:
            toroid(m,.34,z,[(.34,-.03),(.34,.03),(.267,.03)],black,10)
            chain(m,[(0,.34,z),(0,.777,.155 if z>0 else -.363),(0,.34,.03)],.032,dark,4)
    if motor:
        m.box(dark,0,.532,-.02,.37,.45,.626)
        m.box(oxblood,0,.849,-.214,.38,.26,.427,.057)
        m.box(rubber,0,.765,.326,.31,.158,.681)
        tube(m,(0,.329,-.739),(0,1.01,-.492),.085,gray,5)
        m.box(ivory,0,.9,-.693,.163,.149,.101)
    else:
        tube(m,(0,.792,.154),(0,.814,-.372),.028,teal,4)
        tube(m,(0,.344,.51),(0,.334,.036),.029,dark,4)
        m.box(black,0,.899,.171,.171,.084,.285)
    tube(m,(0,.74,-.372),(0,1.061,-.388),.037,dark,4)
    tube(m,(-.345,1.061,-.388),(.345,1.061,-.388),.028,dark,4)
    return m

if __name__=='__main__':
    for x,name in enumerate(('city','trail','classic','road','enduro')):
        if x<2: bicycle(name,x*2)
        else: motorcycle(name,x*2)
    for name,m,x,y,z0,z1 in [
      ('narrow',bicycle_wheel(False),0,.342,.52,-.536),('wide',bicycle_wheel(True),2,.342,.52,-.536),
      ('chrome',motor_wheel(True),4,.33,.707,-.738),('alloy',motor_wheel(False),6,.33,.707,-.738)]:
        obj=emit(m,name)
        obj.location=(x,-z0,y)
        for at in ([x,8] if name=='alloy' else [x]):
            for z in ([z0,z1] if at==8 else [z1]):
                other=obj.copy()
                bpy.context.collection.objects.link(other)
                other.location=(at,-z,y)
    obj=emit(crank(),'crank')
    other=obj.copy()
    bpy.context.collection.objects.link(other)
    other.location.x=2
    emit(helmet(),'helmet',x=10)
    emit(far(True),'motor-far',x=12,hidden=True)
    emit(far(False),'cycle-far',x=14,hidden=True)
    (ROOT/'src/vehicles/bikes.json').write_text(json.dumps(catalog,separators=(',',':')))
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'art/transport/bikes.blend'),compress=True)
