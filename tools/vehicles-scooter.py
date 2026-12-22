"""Original rental scooter for Red City. All dimensions in metres.
blender -b --factory-startup --python-exit-code 1 -P tools/vehicles-scooter.py
"""
from math import sin, cos, pi
from pathlib import Path
from runpy import run_path
import json
import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
parts = run_path(str(ROOT/'tools/vehicles.py'))
Model, export = parts['Model'], parts['export']
black, rubber, dark, gray, silver = 0x14191c, 0x252928, 0x393e3d, 0x656861, 0xc3c6b8
gold, amber, coral, red, ivory = 0xffc900, 0xd8870b, 0xff5517, 0xc51512, 0xf0f0d7

def pipe(m, c, a, b, start, end=None, n=8, caps=True):
    end = start if end is None else end
    axis = Vector(b)-Vector(a)
    normal = Vector((0,1,0)) if abs(axis.x)>.0001 else Vector((1,0,0))
    u = axis.cross(normal).normalized()
    v = axis.normalized().cross(u)
    ring = [u*cos(2*pi*i/n)+v*sin(2*pi*i/n) for i in range(n)]
    faces = [(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    if caps:
        faces.extend([tuple(reversed(range(n))),tuple(range(n,2*n))])
    m.shape([tuple(Vector(p)+r*vec) for p,r in ((a,start),(b,end)) for vec in ring],faces,c)

def bead(m,c,y,z,r,w,n=20):
    for sign in (-1,1):
        for (u,r0),(v,r1),color in [
            ((0,r),(.69*w,r*.972),rubber),((.69*w,r*.972),(w,.84*r),black),
            ((w,.84*r),(.94*w,.69*r),rubber),((.94*w,.69*r),(.89*w,.655*r),gray),
            ((.89*w,.655*r),(.59*w,.53*r),dark),((.59*w,.53*r),(.65*w,.001),c)]:
            pipe(m,color,(sign*u,y,z),(sign*v,y,z),r0,r1,n,False)
        pipe(m,silver,(sign*w*.66,y,z),(sign*(w+.003),y,z),.029,.021,10)
        for k in range(6):
            a=k*pi/3
            def spot(radius,t):
                return (sign*w*.73,y+radius*cos(a+t),z+radius*sin(a+t))
            pipe(m,dark,spot(.025,0),spot(.54*r,.28),.011,.019,4)

def guard(m,y,z,r,half,arc0,arc1,c):
    def row(a):
        return [(x,y+radius*cos(a),z+radius*sin(a)) for x,radius in
          ((-half,r),(-half*.72,r+.013),(half*.72,r+.013),(half,r))]
    for i in range(10):
        a,b = arc0+(arc1-arc0)*i/10,arc0+(arc1-arc0)*(i+1)/10
        m.shape(row(a)+row(b),[(0,1,5,4),(1,2,6,5),(2,3,7,6)],c)

def commit(m,name):
    o=m.obj(name)
    o['Author']='Red City, 2026'
    export(o,name)
    return o

def scooter():
    body = Model()
    deck=body.box
    deck(black,0,.112,.029,.204,.059,.67,.045)
    deck(dark,0,.147,.029,.211,.024,.685,.043)
    deck(rubber,0,.164,.029,.203,.013,.66,.037)
    for i in range(-4,5):
        deck(black,i*.021,.171,.026,.008,.003,.576)
    for sign in (-1,1):
        deck(gold,sign*.104,.132,.029,.009,.023,.55)
        deck(ivory,sign*.109,.135,-.187,.003,.013,.081)
        deck(coral,sign*.109,.135,.252,.003,.013,.045)
        pipe(body,gray,(sign*.065,.123,.259),(sign*.057,.132,.432),.039,.024)
        pipe(body,black,(sign*.071,.155,.292),(sign*.072,.132,.432),.026,.018)
        pipe(body,silver,(sign*.088,.131,.432),(sign*.096,.131,.432),.011,n=6)
        for z in (-.244,.297):
            deck(gray,sign*.064,.174,z,.013,.004,.013)
    guard(body,.13,.432,.151,.057,-1.23,1.05,black)
    deck(black,0,.233,.556,.085,.048,.045,.009)
    deck(red,0,.236,.579,.071,.032,.011,.003)
    pipe(body,black,(0,.127,-.252),(0,.322,-.412),.079,.054)
    pipe(body,gold,(0,.149,-.269),(0,.341,-.405),.061,.052)
    pipe(body,dark,(0,.279,-.431),(0,.388,-.415),.058,.048)
    pipe(body,gray,(0,.389,-.413),(0,.411,-.41),.048,.04)
    commit(body,'deck')
    stand=Model()
    pipe(stand,dark,(-.082,.112,.181),(-.172,.019,.258),.014,.011)
    stand.box(black,-.17,.012,.256,.034,.014,.049)
    commit(stand,'stand')
    stem=Model()
    for sign in (-1,1):
        pipe(stem,dark,(sign*.061,.15,-.451),(sign*.053,.29,-.433),.024,.029)
        pipe(stem,gold,(sign*.053,.29,-.433),(0,.31,-.429),.029)
        pipe(stem,silver,(sign*.086,.15,-.451),(sign*.091,.15,-.451),.014,n=6)
        stem.box(amber,sign*.08,.225,-.442,.011,.054,.018)
    guard(stem,.15,-.451,.165,.053,-.82,1.08,dark)
    def front(y): return (0,y,-.411+(y-.4)*.154)
    for y0,y1,r,c in [(.401,.467,.04,black),(.467,.994,.037,gold),(.994,1.067,.0375,coral),
            (1.067,1.08,.038,black),(1.08,1.188,.036,gold),(1.188,1.222,.04,black)]:
        pipe(stem,c,front(y0),front(y1),r,n=12)
    pipe(stem,ivory,(0,.517,-.432),(0,.928,-.368),.007,n=6)
    pipe(stem,dark,(0,1.208,-.291),(0,1.208,-.366),.044,.042,n=12)
    pipe(stem,silver,(0,1.208,-.366),(0,1.208,-.371),.038,n=12)
    pipe(stem,ivory,(0,1.208,-.372),(0,1.208,-.375),.033,n=12)
    stem.box(black,0,1.237,-.283,.12,.038,.103,.015)
    stem.box(0x1d3438,0,1.258,-.283,.085,.007,.072,.013)
    for sign in (-1,1):
        def tip(x,y,z): return (sign*x,y,z)
        pipe(stem,black,tip(0,1.222,-.282),tip(.309,1.222,-.249),.016,n=10)
        pipe(stem,dark,tip(.185,1.222,-.262),tip(.306,1.222,-.249),.021,n=10)
        pipe(stem,coral,tip(.299,1.222,-.25),tip(.311,1.222,-.249),.022)
        pipe(stem,black,tip(.167,1.214,-.262),tip(.19,1.192,-.313),.014)
        pipe(stem,gray,tip(.19,1.192,-.313),tip(.29,1.184,-.294),.009)
        for a,b in [((.177,1.209,-.264),(.142,1.108,-.317)),
                    ((.142,1.108,-.317),(.034,1.076,-.294))]:
            pipe(stem,black,tip(*a),tip(*b),.005,n=5)
        stem.box(black,*tip(.151,1.22,-.267),.044,.064,.053,.008)
        stem.box(gold,*tip(.149,1.238,-.237),.026,.018,.009)
    commit(stem,'steering')
    for name,y,z,r,w in [('front',.15,-.451,.15,.046),('rear',.13,.432,.13,.044)]:
        wheel=Model()
        bead(wheel,gray,y,z,r,w)
        commit(wheel,name)
    far=Model()
    far.box(black,0,.128,.03,.212,.08,.72)
    pipe(far,black,(0,.138,-.264),(0,.321,-.416),.072,n=4)
    pipe(far,gold,(0,.26,-.429),(0,1.212,-.28),.05,n=5)
    pipe(far,black,(-.306,1.218,-.26),(.306,1.218,-.26),.026,n=4)
    for y,z in ((.15,-.451),(.13,.432)):
        pipe(far,black,(-.065,y,z),(.065,y,z),y,n=8)
    commit(far,'distant').hide_set(True)

if __name__=='__main__':
    scooter()
    (ROOT/'src/vehicles/scooter.json').write_text(json.dumps(parts['result'],separators=(',',':')))
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'art/transport/scooter.blend'),compress=True)
