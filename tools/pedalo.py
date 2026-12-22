"""Original moulded two-seater. Waterline at Z=0, +Y points to the bow.
Run in Blender 4.5 from the project root using -P tools/pedalo.py.
"""
import bpy
import sys
import json
from pathlib import Path
from math import cos,sin,pi
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'tools'))
from marine_mesh import start,finish,add,skin,box,pipe,out

shell=0xdad7c8
ivory=0xeaeae1
blue=0x214685
navy=0x10254b
steel=0x97a09e
rim=0x6a7476
black=0x212324
teal=0x2f524e
orange=0xd97525

def roundpad(x,y,z,w,d,h,c,r=.038):
    r=min(w*.38,d*.38,r)
    def section(t,k):
        line=[]
        for i in range(4):
            sx,sy=(1 if i in (0,3) else -1),(1 if i<2 else -1)
            for j in range(3):
                a=(i+j*.5)*pi*.5
                line.append((x+sx*(w*.5-r)+cos(a)*(r-k),y+sy*(d*.5-r)+sin(a)*(r-k),z+t))
        return line
    skin([section(-.5*h,r*.275),section(-.313*h,0),section(.31*h,0),section(.5*h,r*.4)],c)
def rail(path,r,c):
    for a,b in zip(path,path[1:]):pipe(a,b,r,c,7)
def arcbar(x,y,z,offset,c):
    pp=[(x,y-.234,z),(x,y-.232,z+.071),(x,y-.178,z+.113),
        (x,y+.133,z+.127+offset),(x,y+.197,z+.093+offset),(x,y+.226,z+offset)]
    rail(pp,.014,c)
    for a in [pp[0],pp[-1]]:pipe(a,(a[0],a[1],a[2]+.012),.028,black,8)

start('deck')
# Each float has its own keel, hard chine, stepped gunwale and rub strip.
sections=[(-1.568,.171,-.08,.284),(-1.516,.222,-.14,.332),(-1.166,.259,-.199,.379),
          (-.649,.263,-.203,.377),(.214,.262,-.201,.372),(.841,.251,-.161,.371),
          (1.189,.216,-.105,.409),(1.428,.17,.047,.446),(1.658,.069,.235,.489),(1.709,.026,.338,.49)]
for sign in [-1,1]:
    a=sign*.55
    def deck(st):
        y,w,b,h=st
        k=h-b
        return [(a+w*x,y,b+k*z) for x,z in [(-.68,.928),(-.98,.802),(-1,.625),(-.829,.19),
          (-.597,.042),(-.307,.01),(0,0),(.307,.01),(.597,.042),(.829,.19),(1,.625),
          (.98,.802),(.68,.928),(.513,.984),(.362,1),(-.362,1),(-.513,.984)]]
    skin([deck(st) for st in sections],shell)
    for sign2 in [-1,1]:
        def stripe(st):
            y,w,b,h=st
            return [(a+sign2*w*m,y,b+(h-b)*k) for m,k in [(.974,.781),(.996,.755),(1.017,.61),(.997,.635)]]
        skin([stripe(st) for st in sections],blue)
        def rubber(st):
            y,w,b,h=st;z=b+.824*(h-b)
            return [(a+sign2*w*m,y,z+d) for m,d in [(.928,-.01),(1,-.013),(1.02,0),(1,.009),(.928,.009)]]
        skin([rubber(st) for st in sections],rim)
    # Rudder covers, cleats and moulded recesses.
    roundpad(a,-1.194,.389,.325,.428,.059,ivory)
    for y in [-1.262,-1.205,-1.148]:box(a,y,.421,.164,.015,.006,steel)
    for y,h in [(-1.438,.352),(1.342,.438)]:
        pipe((a,y,h),(a,y,h+.068),.012,steel)
        pipe((a,y-.063,h+.055),(a,y+.063,h+.055),.012,steel)
    # Inset foothold, deck channels, soft side grip.
    for y in [.698,.755,.814,.876,.934,.993,1.055]:
        box(a,y,.377+max(0.,y-.84)*.126,.242,.029,.017,ivory)
    arcbar(sign*.672,-.302,.382,0,steel)
    pipe((sign*.672,-.442,.5),(sign*.672,-.195,.513),.024,navy)
    x=sign*.335
    roundpad(x,-.516,.316,.58,.642,.203,shell,.078)
    roundpad(x,-.492,.434,.536,.508,.073,blue,.081)
    for j in [-1,1]:
        roundpad(x+j*.251,-.551,.423,.072,.605,.085,ivory,.027)
    # Sloped backs with side bolsters and two tone panels.
    def back(z,y,w,d):
        return [(x+u*w*.5,y+v*d*.5,z) for u,v in [(-.914,-1),(.914,-1),(1,-.52),
          (1,.56),(.83,1),(-.83,1),(-1,.56),(-1,-.52)]]
    skin([back(.387,-.79,.537,.147),back(.68,-.871,.561,.112),back(.86,-.918,.528,.118),
          back(.919,-.924,.472,.119),back(.934,-.928,.384,.099)],ivory)
    skin([back(.47,-.733,.422,.073),back(.79,-.837,.442,.064),back(.842,-.856,.404,.051)],blue)
    box(x,.15,.172,.46,.815,.048,0x737574)
    for j in range(5):box(x,-.18+j*.144,.198,.36,.065,.011,black)
    roundpad(x,.682,.327,.497,.282,.276,shell)
    # Seat, crank and hand rim axes stay in local coordinates for gameplay.
    for j in [-1,1]:
        x1=x+j*.181
        pipe((x1,.081,.217),(x1,.128,.362),.022,steel)
    pipe((x-.219,.128,.356),(x+.219,.128,.356),.024,rim)
    pipe((x-.044,.128,.356),(x+.044,.128,.356),.081,blue,12)
roundpad(0,-.139,.098,1.261,2.284,.134,shell)
roundpad(0,-1.141,.288,1.227,.443,.096,ivory)
roundpad(0,.866,.277,1.176,.482,.149,ivory,.106)
roundpad(0,.102,.382,.14,1.466,.205,blue)
# Pivot, guards and bearing blocks span the gap between the bows.
pipe((-.05,-.16,.479),(.05,-.16,.479),.032,rim,9)
for side in [-1,1]:
    pipe((side*.272,1.278,.036),(side*.429,1.278,.036),.033,steel,8)
    pipe((side*.288,1.278,.036),(side*.308,1.278,.036),.052,rim,10)
    pipe((side*.298,1.278,.036),(side*.298,1.037,.203),.024,navy,8)
    rail([(side*.289,1.414,.236),(side*.289,1.51,.131),(side*.289,1.529,.041)],.012,steel)
pipe((-.283,1.53,.042),(.283,1.53,.042),.012,steel)
pipe((-.283,1.498,.144),(.283,1.498,.144),.012,steel)
# Fender over the drum. Leave clearance for every blade at full rotation.
def guard(x):
    rings=[]
    for r,keys in [(.248,range(2,10)),(.229,range(9,1,-1))]:
        for n in keys:
            k=n*pi/10
            rings.append((x,1.278+r*cos(k),.036+r*sin(k)))
    return rings
skin([guard(-.299),guard(.299)],blue)
roundpad(0,1.019,.431,.239,.271,.102,navy)
for x in [-.203,.203]:
    pipe((x,-1.287,.33),(x,-1.287,.361),.051,steel,10)
    pipe((x,-1.287,.36),(x,-1.287,.367),.039,navy,10)
# Awning over both seats, double braces with visible hinges.
for sign in [-1,1]:
    x=sign*.743
    for y,b in [(-.733,-1.021),(-.676,.593)]:
        z=.393
        pipe((x,y,z),(x,y,.461),.026,steel)
        pipe((x,y,.449),(x,b,1.526),.0147,steel)
        pipe((x,b,1.526),(x*.59,b,1.578),.015,steel)
    pipe((x*.97,-1.283,.376),(x,-.936,1.184),.009,rim)
    pipe((x,.382,.37),(x,.524,1.394),.01,rim)
    pipe((x,-1.04,1.532),(x,.641,1.532),.011,steel)
finish(0)
start('canopy')
# Canvas with a centre seam, rounded valance and tension along the braces.
def awning(x,y):
    return 1.617-.084*(x/.88)**2-.032*cos((y+.226)*pi/1.76)+.004*sin(12*x)
for j in range(10):
    x=-.867+j*.1734
    rings=[]
    for i in range(10):
        y=-1.123+i*.204
        rings.append([(x+a,y,awning(x+a,y)+d) for a,d in [(0,0),(.1734,0),(.1734,.013),(0,.013)]])
    skin(rings,blue)
for sign in [-1,1]:
    x=sign*.867
    skin([[(x+t,y,awning(x,y)-h) for t,h in [(0,0),(.009,0),(.009,.058),(0,.056)]]
          for y in [-1.125,-.78,-.31,.27,.711]],navy)
    y=-1.124 if sign<0 else .715
    edge=[]
    for i in range(35):
        x=-.869+i*1.738/34
        z=awning(x,y)
        d=.069+.023*(1-cos(i*pi/2.83))
        edge.append([(x,y+a,z+b) for a,b in [(0,.011),(.009,.011),(.009,-d),(0,-d)]])
    skin(edge,blue)
    skin([[(x,y+sign*.012,z+h) for (x,y,z),h in zip([row[2],row[3],row[3],row[2]],[.018,.018,.008,.008])] for row in edge],ivory)
    for x in [-.547,0,.547]:pipe((x,y-.012,awning(x,y)-.021),(x,y+.018,awning(x,y)-.021),.009,rim)
finish(0)
start('crank')
for i in [-1,1]:
    x=i*.108
    pipe((x,0,0),(x,0,.13*i),.015,steel)
    pipe((x-.027,0,0),(x+.027,0,0),.026,steel,8)
    pipe((x-.041,0,.13*i),(x+.041,0,.13*i),.011,rim)
finish(0)
start('pedal')
box(0,0,0,.128,.088,.024,black)
for y in [-.029,.029]:
    box(0,y,.014,.134,.009,.011,rim)
    box(0,y*1.52,0,.087,.007,.013,orange)
finish(0)
start('tiller')
pipe((0,0,0),(0,-.049,.322),.019,steel,9)
pipe((0,-.042,.282),(0,-.062,.389),.029,black,10)
pipe((0,-.061,.386),(0,-.063,.397),.029,orange,10,.023)
pipe((0,-.043,.288),(0,-.044,.298),.031,rim,10)
finish(0)
bpy.data.objects['tiller'].location=(0,-.16,.481)

start('drum')
pipe((-.281,0,0),(.281,0,0),.026,steel,10)
for x in [-.215,.215]:
    pipe((x-.013,0,0),(x+.013,0,0),.062,navy,10)
for n in range(8):
    k=n*pi/4
    def blade(x):
        return [(x,r*cos(k)-d*sin(k),r*sin(k)+d*cos(k))
                for r,d in [(.098,-.005),(.202,-.013),(.206,.002),(.098,.007)]]
    skin([blade(-.247),blade(.247)],0x81949e if n%2 else 0x5a6c76,False)
    for x in [-.214,.214]:
        pipe((x,.025*cos(k),.025*sin(k)),(x,.133*cos(k),.133*sin(k)),.012,navy,5)
finish(0)
bpy.data.objects['drum'].location=(0,1.278,.036)
start('fin')
skin([[(x,y,z) for y,z in [(-.156,-.189),(-.116,-.081),(-.023,-.082),(.093,-.206),(.024,-.406),(-.138,-.411)]] for x in [-.011,.011]],navy,False)
pipe((0,0,-.191),(0,0,.195),.022,steel)
finish(0)
# Padded buoyancy aid, authored relative to each figure's pelvis.
start('vest')
red=0xea5d1d
orange=0xf17424
tape=0xdad7ae
def jacket(z,x,y):
    points=[]
    for i in range(20):
        a=(i-.5)*pi*.1
        u,v=sin(a),cos(a)
        points.append((x*(abs(u)**.78)*(1 if u>0 else -1),y*(abs(v)**.84)*(1 if v>0 else -1),z))
    return points
skin([jacket(*a) for a in [(.031,.158,.146),(.042,.189,.178),(.096,.206,.191),(.137,.206,.193),
    (.217,.208,.198),(.26,.207,.19),(.271,.192,.172)]],red)
for k in [-1,1]:
    def panel(front,x1,x2,y,d,z):
        return [(k*x,front*a,z) for x,a in [(x1,y-.049),(x1+.005,y+.001),(.5*(x1+x2),y+.008),
                  (x2-.009,y-d+.01),(x2,y-d-.009),(x2-.008,y-d-.061),(.5*(x1+x2),y-.086)]]
    for front in [-1,1]:
        skin([panel(front,*a) for a in [(.008,.188,.181,.036,.204),(.009,.203,.196,.059,.257),(.014,.196,.193,.054,.324),
                (.027,.181,.177,.054,.382),(.068,.176,.147,.031,.433),(.077,.163,.114,.024,.459),(.083,.153,.092,.019,.465)]],orange)
        skin([panel(front,.063,.151,.201,.026,.338),panel(front,.067,.154,.193,.023,.376)],tape,False)
        skin([panel(front,.078,.147,.185,.021,.387),panel(front,.086,.146,.172,.021,.411)],tape,False)
    skin([[(k*x,y,z+e) for x,e in [(.079,-.04),(.081,0),(.143,.008),(.17,.001),(.169,-.046)]] for
            y,z in [(-.126,.429),(-.088,.458),(-.02,.475),(.035,.478),(.086,.467),(.126,.438)]],red)
    pipe((k*.012,.2,.194),(k*.014,.194,.358),.0058,black,5)
    pipe((k*.014,.194,.358),(k*.074,.147,.433),.0058,black,5)
for z in [.109,.227]:
    skin([jacket(z-.017,.212,.211),jacket(z+.017,.212,.211)],black,False,False)
    roundpad(.006,.21,z,.078,.024,.052,0x3f4544,.012)
    box(.012,.223,z,.041,.006,.02,0x272a29)
finish(0)
bpy.data.objects['vest'].location=(-.335,-.488,.642)
# The moving parts retain local origins, so the game can rotate and
# instance identical cranks and pedals without additional vertex buffers.
for name in ['crank','pedal','fin']:
    ob=bpy.data.objects[name]
    if name=='fin':
        ob.location=(0,-1.47,.081)
        continue
    for side in [-1,1]:
        signs=[0] if name=='crank' else [-1,1]
        for j in signs:
            part=ob.copy()
            bpy.context.collection.objects.link(part)
            part.location=(side*.335+j*.108,.128,.356+j*.13)
    bpy.data.objects.remove(ob,do_unlink=True)
bpy.context.scene.unit_settings.system='METRIC'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/pedalo.blend'),compress=True)
(root/'src/render/pedalo.json').write_text(json.dumps(out,separators=(',',':')))
