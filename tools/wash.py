"""Parametric roll-over wash for Red City, metric Y-up export and Blender scene.

Build with blender -b --python-exit-code 1 --python tools/wash.py
The file shows the working position. The runtime fits the carriage to the
inside width of each existing bay and samples roof height from the vehicle.
"""
from pathlib import Path
from math import sin, cos, pi
from random import Random
import base64
import struct
import json
import bpy

root = Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.render.engine = 'CYCLES'
scene.cycles.samples = 8
scene.world = bpy.data.worlds.new('Голубой бокс')
scene.world.color = (.28,.32,.4)
random = Random(999913)
blue = 0x166885
light = 0x50c5d5
slate = 0x354352
dark = 0x1b232d
rim = 0xa2b4bc
milk = 0xe7e6d9
rust = 0xb65a28
gold = 0xefab36
rubber = 0x24262b
steel = 0x617786
out = {}
mat = {}

def point(p):
    x,y,z = p
    return (x,-z,y)

def material(col):
    if col not in mat:
        m=bpy.data.materials.new(name='Эмаль %06x'%col)
        m.diffuse_color=tuple((((col >> i)&255)/255)**2.2 for i in [16,8,0])+(1,)
        m.roughness=.76 if col in [dark, rubber] else .37
        m.metallic=.63 if col in [steel,rim] else .13
        mat[col]=m
    return mat[col]

def begin():
    global coords, triangles, indices, palette, ids
    coords,triangles,indices,palette,ids=[],[],{},[],[]
def vert(p):
    k=tuple(round(x*1000) for x in p)
    if k not in indices:
        indices[k]=len(coords)
        coords.append(k)
    return indices[k]
def tri(color,a,b,c):
    ids3=[vert(a),vert(b),vert(c)]
    if len(set(ids3))!=3: return
    if color not in palette: palette.append(color)
    ids.append(palette.index(color))
    triangles.append(ids3)
def quad(color,a,b,c,d):
    tri(color,a,b,c)
    tri(color,a,c,d)
def box(color,x,y,z,w,h,d):
    p=[(x+(i-1)*w*.5,y+(j-1)*h*.5,z+(k-1)*d*.5) for i in [0,2] for j in [0,2] for k in [0,2]]
    for face in [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[1,5,7,3],[0,2,6,4]]:
        quad(color,*(p[i] for i in face))
def cyl(color,x,y,z,r,h,n=12):
    def p(i,v):return x+r*cos(i*2*pi/n),y+v*h*.5,z+r*sin(i*2*pi/n)
    for i in range(n):
        quad(color,p(i,-1),p(i,1),p(i+1,1),p(i+1,-1))
        tri(color,(x,y+.5*h,z),p(i+1,1),p(i,1))
        tri(color,(x,y-.5*h,z),p(i,-1),p(i+1,-1))
def pack(rows,fmt):
    return base64.b64encode(b''.join(struct.pack(fmt,*r) for r in rows)).decode()
def finish(key,label,at=(0,0,0)):
    mesh=bpy.data.meshes.new(label)
    mesh.from_pydata([point([k/1000 for k in p]) for p in coords],[],triangles)
    for col in palette: mesh.materials.append(material(col))
    for poly,index in zip(mesh.polygons,ids):poly.material_index=index
    mesh.update()
    obj=bpy.data.objects.new(label,mesh)
    obj.location=point(at)
    scene.collection.objects.link(obj)
    # Export positions from Blender after storage in its local frame.
    vs=[(round(v.co.x*1000),round(v.co.z*1000),round(-v.co.y*1000)) for v in mesh.vertices]
    faces=[(*f.vertices,f.material_index) for f in mesh.polygons]
    out[key]={'p':pack(vs,'<hhh'),'f':pack(faces,'<HHHB'),'c':palette}
    obj['part']=key
    return obj

def instance(obj,at,theta=0,roll=0):
    c=obj.copy()
    scene.collection.objects.link(c)
    c.location=point(at)
    c.rotation_euler[2]=theta
    c.rotation_euler[1]=roll
    return c

# One metre of ceiling guide with two inverted flanges.
begin()
box(slate,0,.025,0,.082,.182,1)
box(rim,0,-.076,0,.178,.033,1)
box(steel,0,.117,0,.201,.026,1)
box(rust,-.043,.021,0,.006,.029,1)
rail=finish('rail','Направляющая',(-2.27,3.98,-4))
for sign in [-1,1]:
    for j in range(-4,5):
        if sign==-1 and j==-4:continue
        instance(rail,(sign*2.27,3.98,j),pi if sign>0 else 0)

# The main bridge is 4.5 m long. Rolled edging and inspection covers.
begin()
box(dark,0,.029,0,4.52,.184,.396)
box(steel,0,-.102,0,4.36,.109,.463)
for side in [-1,1]:
    s=side
    box(blue,0,.006,s*.218,4.42,.211,.056)
    box(light,0,.082,s*.249,4.28,.017,.007)
    box(milk,0,-.086,s*.249,4.28,.021,.007)
    box(rim,s*2.146,.163,0,.254,.101,.58)
    box(slate,s*2.146,-.071,0,.243,.23,.521)
    for k in range(10):
        box(rim,s*2.14,-.146+.021*k,s*.265,.141,.008,.01)
    for j in [-1,1]:
        box(gold,s*2.146,.05,j*.27,.184,.083,.061)
        box(rubber,s*2.146,.05,j*.302,.062,.083,.005)
    for x in [-1.22,0,1.22]:
        box(slate,x,-.002,s*.252,.65,.131,.019)
        box(0xe4f6ff,x,-.002,s*.267,.58,.087,.013)
    box(slate,0,-.147,s*.169,3.8,.062,.035)
    for i in range(-4,5):
        cyl(0x9ca5ae,i*.413,-.192,s*.169,.034,.049,6)
        cyl(0xc29d46,i*.413,-.222,s*.169,.017,.019,6)
finish('bridge','Балка с двойным рядом форсунок',(0,3.76,0))

begin()
cyl(steel,0,-.57,0,.055,1.14)
cyl(rim,0,-.083,0,.081,.166)
cyl(0x485864,0,-1.082,0,.102,.136)
finish('lift','Телескопическая подвеска',(-1.026,3.65,0))
begin()
cyl(steel,0,0,0,.154,.166)
cyl(dark,0,-.069,0,.169,.032)
cyl(rim,0,-.1,0,.07,.041)
cyl(blue,0,.11,0,.119,.078)
for j in range(9):
    a=j*2*pi/9
    cyl(rim,.134*cos(a),.081,.134*sin(a),.011,.036,6)
finish('motor','Редуктор',(-1.261,2.328,0))

# One replaceable drum cartridge. Bent, split and offset cloth ends.
begin()
cyl(rubber,0,0,0,.137,.35,18)
piles=[[0x176882,0x1c7194,0x238cac,0x127c93],
       [0x1a3e59,0x15344a,0x2d4258,0x25516e],
       [0x66c4cb,0x4aaaae,0x369caa,0x4baaac]]
for j in range(5):
    for i in range(32):
        color=random.choice(piles[[0,0,2,1,1][j]])
        angle=(i+j*.46)*pi/16
        y=(j-2)*.07+random.uniform(-.009,.009)
        size=random.uniform(.037,.045)
        reach=random.uniform(.346,.405)
        sweep=random.uniform(.139,.32)
        tilt=random.uniform(-.036,.016)
        def end(r,da,dy,side):
            return (r*cos(angle+da),y+dy+side*size,r*sin(angle+da))
        a=end(.126,0,0,-1);b=end(.126,0,0,1)
        c=end(.25,sweep*.24,0,-1);d=end(.25,sweep*.24,0,1)
        e=end(reach,sweep,tilt,-1);f=end(reach-.013,sweep+.06,tilt,1)
        quad(color,a,b,d,c)
        quad(color,c,d,f,e)
        if i%2==0:
            tri(color,e,f,end(.286,sweep+.102,tilt,0))
brush=finish('brush','Текстильное кольцо',(-1.26,.287,0))
for i in range(6):
    for sign in [-1,1]:
        if i+sign!=-1:instance(brush,(sign*1.26,.287+i*.35,0),i*.25)
    instance(brush,((i-2.5)*.35,1.92,0),0,pi/2)

bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/wash.blend'),compress=True)
(root/'src/render/wash-unit.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
