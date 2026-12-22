"""Small props at Uraeva. Author in millimetres. Export one set of faces
and remap only the bumper colour per handset in the game."""
import bpy
import json
import math
from pathlib import Path
from math import cos,sin,pi
root=Path(__file__).resolve().parents[1]
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
bpy.context.preferences.filepaths.save_version=0
colors=[0xef6848,0x15191e,0x353942,0x88939a,0xe2e4e6,0x0d1115]
mats=[]
for i,c in enumerate(colors):
    m=bpy.data.materials.new(['Cover','Seal','Rim','Aluminium','Steel','Receiver'][i])
    m.diffuse_color=tuple((((c>>s)&255)/255)**2.2 for s in (16,8,0))+(1,)
    m.metallic=.63 if i in (3,4) else .056
    m.roughness=.28 if i in (2,3,4) else .56
    mats.append(m)
points=[]
faces=[]
def layer(name,i,w,d,r,levels,x=0,y=0,steps=6):
    vertices=[]
    polygons=[]
    for z,shrink in levels:
        for j,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
            for k in range(steps+1):
                a=(j+k/steps)*pi*.5
                vertices.append((x+(w*.5-r)*sx+cos(a)*(r-shrink),y+(d*.5-r)*sy+sin(a)*(r-shrink),z))
    n=4*(steps+1)
    for h in range(len(levels)-1):
        for k in range(n):
            a=n*h+k;b=n*h+(k+1)%n
            polygons.append((a,b,b+n,a+n))
    polygons.extend([tuple(reversed(range(n))),tuple(range(len(vertices)-n,len(vertices)))])
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([tuple(a*.001 for a in v) for v in vertices],[],polygons)
    mesh.materials.append(mats[i])
    mesh.update()
    mesh.calc_loop_triangles()
    ob=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(ob)
    base=len(points)//3
    for px,py,pz in vertices:
        points.extend([round(px*10),round(pz*10),round(-py*10)])
    for f in mesh.loop_triangles:faces.extend([i]+[base+j for j in f.vertices])
layer('Shock bumper',0,83,166,10.3,[(0,1.8),(.86,.61),(2.32,0),(10.41,0),(11.55,.62),(12.47,1.85)])
layer('Lip',3,78.72,161.52,8.5,[(12.47,0),(12.912,.58)])
layer('Glass bezel',1,77.4,160.2,7.88,[(12.91,0),(13.26,.78)])
layer('Receiver',5,16,1.31,.64,[(13.27,0),(13.68,.125)],0,78.35,3)
for j in range(3):
    layer('Keys',4 if j==0 else 2,1.63,16 if not j else 10,.81,[(5.17,.23),(6.8,0),(8.2,.23)],
        41.32 if not j else -41.32,19+j*13,3)
for j in range(5):
    layer('Speaker',5,2.52,1.38,.65,[(4.71,.19),(6.73,.031)],14+j*3.1,-83.12,2)
layer('Charge',5,9.78,.97,.45,[(4.11,.22),(7.52,.013)],0,-83.08,2)
# Four case colours in the editable scene share the same underlying geometry.
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.length_unit='MILLIMETERS'
for j,h in enumerate([0xf1b33c,0xed8cb0,0x66c399]):
    for o in list(bpy.context.collection.objects):
        if o.location.x>0:continue
        inst=o.copy()
        bpy.context.collection.objects.link(inst)
        inst.location.x=.103*(j+1)
        if o.name=='Shock bumper':
            mat=mats[0].copy()
            mat.diffuse_color=tuple((((h>>s)&255)/255)**2.2 for s in (16,8,0))+(1,)
            inst.material_slots[0].link='OBJECT'
            inst.material_slots[0].material=mat
bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/handsets.blend'),compress=True)
(root/'src/indoors/handset.json').write_text(json.dumps({'p':points,'f':faces,'colors':colors},separators=(',',':'))+'\n')
print('RC_HANDSET',len(points)//3,len(faces)//4)
