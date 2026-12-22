"""Generate original showroom stock in Blender, in metres with the bow on +Y.
Run from the root using blender -b --factory-startup --python-exit-code 1 -P tools/boats.py
"""
import bpy,bmesh,json
from math import pi,cos,sin
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parents[1]
import sys
sys.path.insert(0,str(root/'tools'))
from marine_mesh import start,finish,add,skin,box,pipe,out
dark=0x20272a
steel=0x8e9ba1
pvc=0x556555
timber=0x9a6f41
start('skiff')
# Inflatable tubes with flared ends, rubbing strake and reinforced joints.
arc=[(.563,-1.47,.224,.029,1,0),(.563,-1.30,.224,.215,1,0),(.563,-1.24,.224,.222,1,0),(.563,.58,.224,.222,1,0)]
for j in range(1,7):
    a=pi*.5*j/6
    arc.append((.563*cos(a),.58+.693*sin(a),.224+.119*sin(a),.222,cos(a),sin(a)))
path=arc+[(-x,y,z,r,-u,v) for x,y,z,r,u,v in arc[-2::-1]]
def tube(t,al,scale=1):
    x,y,z,r,u,v=t
    return (x+u*r*cos(al)*scale,y+v*r*cos(al)*scale,z+r*sin(al)*scale)
skin([[tube(t,i*pi/7) for i in range(14)] for t in path],pvc)
for a,b,c in [(-.185,.173,dark),(-.029,.048,0x939b95),(-1.12,-.79,dark)]:
    skin([[tube(t,y,v) for y,v in [(a,1.008),(a,1.028),(b,1.028),(b,1.008)]] for t in path[1:-1]],c)
skin([[(x,y,z+h) for x,y,z in [(-.551,-1.157,.041),(.551,-1.157,.041),(.558,.69,.041),(.306,1.14,.097),(0,1.29,.125),(-.306,1.14,.097),(-.558,.69,.041)]] for h in [0,.063]],0x434d4a,False)
for y in [-.98,-.716,-.45,-.184,.082,.348,.614,.88]:
    box(0,y,.102,.855,.257,.038,0x737670)
box(0,-1.084,.25,.96,.058,.427,dark)
box(0,-1.06,.443,.493,.026,.097,0x6a6862)
for y in [-.69,.258]:
    box(0,y,.369,.94,.198,.043,timber)
    for sign in [-1,1]:box(sign*.447,y,.373,.107,.232,.057,dark)
for sign in [-1,1]:
    x=sign*.588
    for y in [-1.184,-.61,-.045,.517]:
        pipe((x,y,.408),(x,y,.457),.055,dark,8,.029)
        if y<.45:
            pipe((x,y,.463),(x,y+.276,.438),.012,dark,5)
            pipe((x,y+.276,.438),(x,y+.56,.463),.012,dark,5)
    x=sign*.491
    pipe((x,-1.04,.46),(x,.612,.46),.016,steel)
    pipe((x,-1.12,.46),(x,-.828,.46),.025,dark)
    box(x,.751,.46,.085,.445,.023,dark)
    for y in [-.828,.369]:
        box(x,y,.442,.1,.049,.071,dark)
    pipe((sign*.349,-1.014,.226),(sign*.304,-1.014,.226),.033,steel)
finish(-2.31)
start('outboard')
# Layered mouldings of the engine hood.
def casing(layers,col):
    profile=[(-.74,-1),(.74,-1),(.97,-.72),(1,.57),(.72,.93),(0,1),(-.72,.93),(-1,.57),(-.97,-.72)]
    skin([[(x*w,y0+y*d,z) for x,y in profile] for z,w,d,y0 in layers],col)
casing([(.792,.117,.127,.013),(.844,.171,.194,0),(.868,.173,.207,0)],0x333a43)
casing([(.865,.174,.207,0),(.897,.179,.221,0),(1.073,.176,.202,0),(1.147,.14,.181,.012),(1.17,.102,.124,.014)],0x192331)
casing([(.938,.182,.223,0),(.987,.18,.221,0)],0x913933)
casing([(.989,.18,.221,0),(1.0,.181,.22,0)],0xd6d6d3)
casing([(.25,.041,.09,-.018),(.453,.064,.098,.023),(.816,.089,.111,.023)],0x2a323a)
pipe((0,-.106,.812),(.159,-.383,.886),.029,dark)
pipe((.159,-.383,.886),(.208,-.468,.91),.037,dark)
for s in [-1,1]:
    box(.087*s,-.109,.682,.039,.159,.28,0x464d51)
    pipe((.087*s,-.278,.718),(.087*s,-.158,.718),.013,steel)
    box(.087*s,-.291,.718,.061,.024,.021,dark)
box(0,-.062,.269,.18,.347,.022,dark)
pipe((0,-.175,.143),(0,.121,.143),.061,0x2e3337,10,.041)
pipe((0,-.239,.143),(0,-.16,.143),.03,steel)
box(0,.026,.081,.017,.106,.145,dark)
for i in range(3):
    a=i*2*pi/3
    rings=[]
    for r,w,tilt in [(.016,.017,0),(.088,.046,.2),(.119,.034,.45),(.129,.002,.68)]:
        u=cos(a+tilt);v=sin(a+tilt)
        rings.append([(u*r-v*w*x,-.201+.39*w*x+.007*z,.143+v*r+u*w*x) for x,z in [(-1,-1),(1,-1),(1,1),(-1,1)]])
    skin(rings,steel)
finish(-.95)
start('alloy')
# Sheet metal fishing skiff with a hard chine and gunwales.
stations=[(-2.1,.842,.196,.775),(-1.79,.896,.17,.786),(-.54,.921,.135,.796),(.72,.91,.145,.822),(1.28,.8,.211,.88),(1.81,.51,.388,.974),(2.18,.041,.806,1.032)]
def keel(station):
    y,w,b,h=station
    return [(-w,y,h),(-w*.812,y,b+.106),(0,y,b),(.812*w,y,b+.106),(w,y,h),(.949*w,y,h),(.775*w,y,b+.158),(0,y,b+.061),(-.775*w,y,b+.158),(-w*.951,y,h)]
skin([keel(st) for st in stations],0xc9d1cf,False)
for sign in [-1,1]:
    sides=[]
    for y,w,b,h in stations:
        sides.append([(sign*(w-.033),y,h-.109),(sign*(w+.014),y,h-.108),(sign*(w+.017),y,h-.026),(sign*(w-.026),y,h-.022)])
    skin(sides,0x214662,False)
    for i,st in enumerate(stations[:-1]):
        def rail(s):return (sign*s[1],s[0],s[3])
        pipe(rail(st),rail(stations[i+1]),.033,steel)
    for y in [-.57,.82]:
        pipe((sign*.82,y,.74),(sign*.82,y,.94),.023,steel)
    pipe((sign*.82,-.57,.94),(sign*.82,.82,.94),.024,steel)
box(0,-2.085,.518,1.439,.042,.51,steel)
box(0,-.486,.358,1.34,3.073,.073,0x666d6a)
for y in [-1.52,-.216,1.037]:
    box(0,y,.565,1.336,.301,.348,steel)
    box(0,y,.753,1.437,.371,.052,0x3e4547)
finish(1.02)
bpy.context.scene.unit_settings.system='METRIC'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/boats.blend'),compress=True)
(root/'src/indoors/boats.json').write_text(json.dumps(out,separators=(',',':')))
