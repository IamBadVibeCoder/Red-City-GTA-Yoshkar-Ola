"""Rebuild Direct Feed props with Blender in background mode."""
from math import sin,cos,pi
from pathlib import Path
from runpy import run_path
import json
import bpy

root=Path(__file__).resolve().parents[1]
tools=run_path(str(root/'tools/vehicles.py'))
Model, export, catalog=tools['Model'],tools['export'],tools['result']
brass,light,walnut,leather=0xb78a46,0xf6d783,0x603322,0x351e1c
felt,paper,red,black,steel=0x187052,0xf7eccf,0xbb2822,0x191c20,0x939b9e
def put(m,key,offset):
    obj=m.obj(key)
    export(obj,key)
    obj.location=offset

def castor(m,x,y,z):
    m.box(steel,x,y+.057,z,.121,.064,.094,.009)
    m.box(black,x,y,z,.097,.097,.057,.017)

def flight_case():
    m=Model()
    b=m.box
    dark=0x212728
    for s in (-1,1):
        for t in (-1,1):
            castor(m,.669*s,.049,t*.347)
    b(black,0,.597,0,1.533,.928,.842,.062)
    b(0x393e40,0,.608,0,1.517,.878,.854,.041)
    for y,h in ((.142,.042),(.848,.022),(.88,.02),(1.066,.042)):
        b(steel,0,y,0,1.561,h,.873,.054)
    for s in (-1,1):
        for t in (-1,1):
            x=.744*s
            z=.397*t
            b(0x7f888c,x,.608,z,.071,.862,.065,.017)
            for y in (.173,.825,.912,1.024):
                b(0xa6a7a5,x*.972,y,z*.947,.117,.086,.117,.015)
            x=.469*s
            z=.434*t
            b(steel,x,.787,z,.131,.218,.019,.01)
            b(dark,x,.785,z+.009*t,.104,.182,.014,.006)
            b(steel,x,.788,z+.021*t,.057,.128,.018,.006)
            b(black,x,.517,z,.236,.13,.025,.008)
            b(0x73787b,x,.477,z+.018*t,.184,.023,.017)
            for k in (-1,1):
                b(steel,x+.091*k,.501,z+.018*t,.018,.064,.019)
        b(0xd7d1b3,.106*s,.39,.429*s,.191,.079,.006)
        for i in range(10):
            b(dark,(.025+.0075*i)*s,.393,.434*s,.003+(i%3)*.0008,.054,.004)
        b(0xc45630,0,.638,.429*s,.105,.068,.005)
        b(black,.777*s,.66,0,.017,.133,.328)
        b(steel,.789*s,.681,0,.019,.029,.285)
    for x in (-.708,.708):
        b(black,x,1.077,0,.1,.028,.647,.017)
    put(m,'equipment',(2.87,0,0))

def drum(m,x,y,z,r,h,c,n=24,r2=None):
    points=[]
    for a,s in ((y,r),(y+h,r2 if r2 is not None else r)):
        points.extend((x+s*cos(i*2*pi/n),a,z+s*sin(i*2*pi/n)) for i in range(n))
    faces=[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
    faces.extend((tuple(range(n)),tuple(reversed(range(n,n*2)))))
    m.shape(points,faces,c)

def table():
    m=Model()
    b=m.box
    y=1.393
    for i in (-1,1):
        b(0x302320,0,.931,2.96+i*.69,.761,.727,.116,.017)
        b(0x5c4230,0,.623,2.96+i*.69,.928,.079,.256,.039)
    b(walnut,0,1.291,2.96,1.058,.169,2.074,.146)
    b(brass,0,1.33,2.96,1.07,.028,2.087,.151)
    b(leather,0,1.367,2.96,1.083,.062,2.096,.158)
    b(light,0,y-.012,2.96,.979,.038,1.984,.139)
    b(felt,0,y-.003,2.96,.956,.025,1.961,.133)
    # The rear two seats are separated by a square of baize.
    for i in range(4):
        b(paper,-.339+i*.224,y+.011,2.463,.002,.003,.68)
    for i in range(7):
        b(paper,-.003,y+.011,2.123+i*.113,.672,.003,.003)
    for i in range(18):
        x,z=-.226+i%3*.224,2.18+i//3*.113
        b(red if i%2 else black,x,y+.013,z,.178,.002,.071,.029)
        b(paper,x,y+.014,z,.008,.003,.031)
        if i%3==2:
            b(paper,x-.017,y+.014,z,.009,.003,.017)
    for i,(x,z) in enumerate(((.068,2.32),(.242,2.448),(-.193,2.395),(.409,2.312),(-.377,2.554),(-.37,2.636))):
        c=[0xc9a04c,0x243674,0xa53c28][i%3]
        drum(m,x,y+.016,z,.038,.009*(2+i),c,10)
        drum(m,x,y+.016+.009*(2+i),z,.037,.002,paper,10)
        drum(m,x,y+.018+.009*(2+i),z,.026,.002,c,10)
    z=3.352
    for r,h,a,c in ((.447,.134,y,walnut),(.449,.014,y+.032,brass),(.452,.019,y+.098,brass),(.406,.019,y+.124,black),(.397,.019,y+.127,0x996c39)):
        drum(m,0,a,z,r,h,c,44)
    for i in range(37):
        a,beta=i*2*pi/37,(i+.932)*2*pi/37
        color=0x268452 if not i else red if i%2 else black
        m.shape([(cos(t)*r,y+.151,z+sin(t)*r) for t,r in [(a,.249),(a,.375),(beta,.375),(beta,.249)]],[(0,1,2,3)],color)
        m.wire(light,(.338*cos(a+.045),y+.156,z+.338*sin(a+.045)),(.323*cos(a+.045),y+.156,z+.323*sin(a+.045)),.005)
    drum(m,0,y+.151,z,.24,.082,walnut,32,.099)
    drum(m,0,y+.227,z,.094,.038,brass,24,.04)
    drum(m,0,y+.264,z,.027,.093,light,12,.022)
    for a in range(4):
        end=(.119*cos(a*pi/2+.63),y+.322,z+.119*sin(a*pi/2+.63))
        m.wire(brass,(0,y+.332,z),end,.014)
        drum(m,end[0],end[1]-.014,end[2],.019,.03,light,7)
    drum(m,-.271,y+.151,z-.101,.021,.027,paper,8)
    # Soft pleats appear behind the table, clear of the second door.
    for j in range(28):
        x=(j-13.5)*.084
        b((0x712b26,0x4c2426)[j%2],x,1.848,4.384-(j%2)*.037,.091,1.473,.057,.017)
    put(m,'salon',(0,0,0))

flight_case()
table()
(root/'src/vehicles/live-set.json').write_text(json.dumps(catalog,separators=(',',':'))+'\n')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/transport/live-set.blend'),compress=True)
