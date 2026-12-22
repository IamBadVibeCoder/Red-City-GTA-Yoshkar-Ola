"""Measure the Red City head meshes and sculpt facial controls in Blender."""
from pathlib import Path
import math
import json
import struct
import base64
import bpy

root=Path(__file__).resolve().parents[1]
src=json.loads((root/'public/actors-v6.json').read_text())
slots=list(src['palette'])
bpy.ops.wm.read_factory_settings(use_empty=True)
# Values per side in millimetres. Positive corner motion lifts and
# broadens the mouth. The inner brow moves relative to its upper arch.
shapes={
    'concern':[-.84,-2.36,.62,3.8,1.22,1.7],
    'doubt':[-.48,-1.34,.04,1.62,-.44,2.38],
    'warm':[2.45,3.74,1.17,.97,.88,.62],
    'resolve':[-1.77,-1.52,-.96,-2.63,-1.36,-.48],
    'shock':[.52,-2.66,-1.35,3.86,2.96,2.46],
    'pain':[-1.84,-4.21,.57,-3.3,-1.85,-1.22],
    'rest':[0,0,0,0,0,0],
}
materials=[]
for k in slots:
    c=src['palette'][k]
    m=bpy.data.materials.new(name=k)
    m.diffuse_color=tuple((int(c[i:i+2],16)/255)**2.2 for i in [0,2,4])+(1.,)
    materials.append(m)

def read(piece):
    data=base64.b64decode(piece['v'])
    pts=list(struct.iter_unpack('<hhhBBBBBB',data))
    buf=base64.b64decode(piece['f'])
    ids=[]
    i=j=0
    while i<len(buf):
        u=buf[i]
        i+=1
        if u==255:
            j=buf[i]+buf[i+1]*256
            i+=2
        else:j+=u-127
        ids.append(j)
    return pts,list(zip(ids[::3],ids[1::3],ids[2::3]))

def ease(a,b,x):
    r=max(0,min((x-a)/(b-a),1))
    return r*r*(3.-2*r)
def control(x,y,z,c):
    u=abs(x)/c[0]
    h=y-c[1]
    return (ease(.14,.94,u)*ease(2.27,1.08,u)*ease(31,2,abs(h))*
            ease(c[2]+30,c[2]+3,z))

def sample(name,id):
    piece=src['parts'][src['skins'][name+'.0']['head']]
    v,faces=read(piece)
    pts=[(x/10.,y/10.,z/10.) for x,y,z,*_ in v]
    corners=[p for p,u in zip(pts,v) if slots[u[-1]]=='lips']
    brow=[p for p,u in zip(pts,v) if slots[u[-1]]=='brow' and u[6]==3]
    if not corners:return
    edge=max(abs(p[0]) for p in corners)
    c=[p for p in corners if abs(p[0])>.978*edge]
    arc=max((abs(p[0]) for p in brow),default=46.)*.88
    anchor=[edge,sum(p[1] for p in c)/len(c),sum(p[2] for p in c)/len(c),arc]
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([(.001*x,-.001*z,.001*y) for x,y,z in pts],[],faces)
    mesh.update()
    for m in materials:mesh.materials.append(m)
    for f,indices in zip(mesh.polygons,faces):
        f.use_smooth=True
        f.material_index=v[indices[0]][-1]
    ob=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(ob)
    ob.location=(.247*(id%5),0,-1.35-(id//5)*.352)
    ob.shape_key_add(name='Basis')
    for pose,(width,lift,depth,inner,level,oneSide) in shapes.items():
        if pose=='rest':continue
        key=ob.shape_key_add(name=pose)
        for i,((x,y,z),u) in enumerate(zip(pts,v)):
            side=1 if x>0 else -1
            if u[6]==3:
                weight=u[7]/255.
                key.data[i].co.z+=.001*weight*(level+(1-abs(x)/arc)*inner+side*oneSide*.5)
            influence=control(x,y,z,anchor)
            if influence:
                factor=.001*influence
                key.data[i].co.x+=factor*side*width
                key.data[i].co.z+=factor*(lift+side*oneSide*.32)
                key.data[i].co.y-=factor*depth
    return [round(x,3) for x in anchor]
controls={}
for i,name in enumerate(src['facePivots']):
    c=sample(name,i)
    if c:controls[name]=c
print(controls)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/expressions.blend'),compress=True)
(root/'src/render/face-controls.json').write_text(json.dumps({'shapes':shapes,'heads':controls},separators=(',',':'))+'\n')
