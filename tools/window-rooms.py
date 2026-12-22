"""Small sets for the parallax atlas. Blender units are metres.
Each camera sees the open fourth wall exactly in the width of the image."""
from pathlib import Path
import math
import os
import random
import bmesh
import bpy
from mathutils import Vector

root=Path(__file__).resolve().parents[1]
out=root.parent/'red-city-qa'/'panes22'
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.samples=20
s.cycles.use_denoising=True
s.cycles.max_bounces=4
s.cycles.diffuse_bounces=3
s.cycles.glossy_bounces=1
s.render.resolution_x=s.render.resolution_y=320
s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGB'
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world=bpy.data.worlds.new('Overcast')
s.world.color=(.031,.034,.045)
r=random.Random(3107)
cache={}
def mat(c,lux=0):
    if (c,lux) in cache:return cache[(c,lux)]
    m=bpy.data.materials.new(str(c))
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    color=tuple((int(c[i:i+2],16)/255)**2.2 for i in [0,2,4])+(1,)
    m.diffuse_color=color
    p.inputs['Base Color'].default_value=color
    p.inputs['Roughness'].default_value=.62
    if lux:
        p.inputs['Emission Color'].default_value=color
        p.inputs['Emission Strength'].default_value=lux
    cache[(c,lux)]=m
    return m

def add(name,data,x,y,z):
    o=bpy.data.objects.new(name,data)
    layer.objects.link(o)
    o.location=(x+X,y,z)
    return o

def part(c,x,y,z,w,d,h,bevel=0,kind='box',spin=0,tilt=0,lux=0):
    b=bmesh.new()
    if kind=='ball':bmesh.ops.create_uvsphere(b,u_segments=14,v_segments=9,radius=.5)
    elif kind=='box':bmesh.ops.create_cube(b,size=1)
    else:bmesh.ops.create_cone(b,cap_ends=True,segments=22,radius1=.5,radius2=.5 if kind=='tube' else .34,depth=1)
    for v in b.verts:
        v.co.x*=w
        v.co.y*=d
        v.co.z*=h
    if bevel:bmesh.ops.bevel(b,geom=list(b.edges),offset=min(bevel,.48*min(w,d,h)),segments=4,affect='EDGES')
    m=bpy.data.meshes.new(kind)
    b.to_mesh(m)
    b.free()
    o=add(kind,m,x,y,z)
    m.materials.append(mat(c,lux))
    o.rotation_euler=(0,tilt,spin)
    return o

def light(x,y,z,power,color,size,aim=None):
    a=bpy.data.lights.new('Light','AREA' if aim else 'POINT')
    a.energy=power
    a.color=color
    o=add('Light',a,x,y,z)
    if aim:
        a.shape='DISK'
        a.size=size
        o.rotation_euler=(Vector(aim)-Vector((x,y,z))).to_track_quat('-Z','Y').to_euler()
    else:a.shadow_soft_size=size
    return o

wood='774838'
brass='a4774d'
ivory='f6ebdb'
black='28232c'
books=['956931','a14636','567574','293347','b08a79','c8c0ab','9f3921','c38140']

def art(x,z,w,h,side=0):
    def plate(c,a,b,width,height,ext):
        if side:part(c,side*(1.9-ext),x+a,z+b,.019,width,height)
        else:part(c,x+a,3.8-ext,z+b,width,.019,height)
    plate(black,0,0,w,h,.014)
    plate(ivory,0,0,w-.048,h-.048,.025)
    plate(r.choice(['364c5b','a25830','829d9b','bd8540']),0,0,w*.79,h*.76,.037)
    for k in range(5):plate(r.choice(books),r.uniform(-.24,.24)*w,r.uniform(-.21,.21)*h,w*.22,h*.21,.049+.012*k)

def shelf(x,width,height,arch=False):
    rail='482f24' if not arch else 'e2d2b2'
    part(rail,x,3.733,height*.5,width,.074,height)
    for side in (-1,1):part(rail,x+side*width*.495,3.539,height*.5,.052,.408,height)
    rows=round(height/.363)
    for k in range(rows+1):
        z=.097+(height-.097)*k/rows
        part(rail,x,3.535,z,width,.411,.044)
        if k==rows:break
        p=x-width*.46
        if r.random()<.14:
            part(r.choice(books),x,3.52,z+.144,width*.84,.301,.253,.023)
            continue
        while p<x+width*.39:
            w=r.uniform(.032,.13)
            h=r.uniform(.173,.281)
            part(r.choice(books),p+w/2,3.51+r.random()*.033,z+.022+h*.5,w,.263,h,.003)
            p+=w+.006

def leaves(x,y,z,k):
    part(r.choice(['975646','d09753','f9e4c3']),x,y,z+.158*k,.36*k,.36*k,.34*k,.01,'tube')
    for j in range(11):
        a=j*2.39
        g=k*r.uniform(.65,1.10)
        part('43512d',x,y,z+.531*g,.018,.018,.64*g,kind='tube')
        part(r.choice(['678334','788c45','395735','629746']),x+math.cos(a)*.151*g,y+math.sin(a)*.151*g,
            z+(.69+.028*j)*g,.154*g,.077*g,.66*g,kind='ball',spin=a,tilt=.32+(j%5)*.23)

def table(x,y,w,d,h):
    part(wood,x,y,h-.05,w,d,.097,.022)
    for a in [-1,1]:
        for b in [-1,1]:part(wood,x+a*(w*.5-.064),y+b*(d*.5-.064),h*.5,.083,.073,h)

def lamp(x,y,z):
    part(brass,x,y,z+.17,.041,.041,.35,kind='tube')
    part('ffd080',x,y,z+.425,.38,.38,.269,kind='shade',lux=3.1)
    light(x,y,z+.28,36,(1,.55,.27),.15)

def sofa(x,y,t):
    part(t,x,y,.254,1.968,.812,.402,.095)
    part(t,x,y+.31,.654,1.96,.29,.69,.127)
    for i in [-1,1]:
        part(t,x+i*.91,y,.51,.222,.88,.465,.092)
        part(t,x+i*.405,y-.092,.454,.802,.615,.169,.069)
        part(r.choice(books),x+i*.538,y+.039,.781,.487,.254,.489,.119,tilt=i*.29)
    part('925746',x,y-.68,.025,2.4,1.061,.014)
    table(x,y-.88,1.032,.529,.412)
    for j in range(4):part(r.choice(books),x+.16,y-.87,.426+j*.029,.373,.21,.03,spin=.18*j)

def pendant(x,y,z,globe):
    part(black,x,y,(3+z)/2,.023,.023,3-z,kind='tube')
    part('ffdd97',x,y,z,.458,.458,.294,kind='ball' if globe else 'shade',lux=4.5)
    light(x,y,z-.18,68,(1,.69,.354),.223)

cameras=[]
layers=[]
for i,label in enumerate(['Living','Kitchen','Study','Bedroom','Library','Studio','Cafe','Office']):
    layer=bpy.data.collections.new(label)
    s.collection.children.link(layer)
    layers.append(layer)
    X=i*9.0
    data=bpy.data.cameras.new(label)
    data.lens=18
    data.sensor_width=36
    data.clip_end=8
    cam=add(label+' window',data,0,-1.9,1.5)
    cam.rotation_euler=(math.pi/2,0,0)
    cameras.append(cam)
    plaster=['b8947e','98a68e','a89574','be9b93','7c827b','859197','ac7853','b7c1bd'][i]
    part(plaster,0,3.87,1.5,4,.14,3)
    part('ccb799',0,1.87,3.067,4,4.12,.134)
    part('75503b',0,1.87,-.044,4,4.12,.088)
    for j in range(18):
        part(r.choice(['825c40','896146','835a45','946b51']),-1.833+j*.216,1.9,.004,.213,3.8,.008)
    for side in [-1,1]:
        part(plaster,side*1.969,1.9,1.5,.138,3.8,3)
        part(ivory,side*1.855,1.9,2.933,.086,3.8,.13,.027)
        part(wood,side*1.868,1.9,.07,.057,3.8,.14)
        art(.97,1.61,.71,.88,side)
        if side==1:art(2.42,1.814,.799,.675,side)
    part(ivory,0,3.749,2.94,3.8,.099,.12,.021)
    if i==1:
        for j in range(5):
            x=-1.47+j*.584
            for z,h in [(2.14,.832),(.452,.866)]:
                part('ccb390',x,3.479,z,.573,.58,h,.021)
                part(brass,x+.211,3.168,z-.185,.022,.045,.171)
        part('40312a',-.326,3.452,.934,2.987,.71,.076)
        part('dedcce',1.489,3.425,.958,.703,.671,1.91,.042)
        table(.1,1.33,1.75,.885,.814)
        leaves(.28,1.31,.815,.547)
        leaves(-1.3,3.23,.99,.529)
    elif i in [2,4,7]:
        for j in (-1,0,1):
            if j or i==4:shelf(j*1.21,1.16,2.48,i==7)
        if i!=4:art(0,1.911,.828,.689)
        table(.06,1.69,2.2,.83,.793)
        part(black,.12,1.66,1.203,1.038,.14,.586,.015)
        part('8baeb4',.12,1.566,1.203,.947,.05,.503,lux=.58)
        part(black,.12,1.68,.939,.065,.09,.386)
        lamp(-.729,1.655,.81)
        leaves(1.34,.83,.014,1.25)
    else:
        shelf(1.446,.796,2.37)
        art(-.439,1.836,1.327,.771)
        if i==3:
            part('653629',-.386,3.421,.589,2.016,.138,1.15,.048)
            part('dcc7ad',-.381,2.362,.381,1.97,2.038,.659,.132)
            part('80504d',-.381,1.835,.658,1.986,1.407,.181,.077)
        else:sofa(-.39,2.941,['445963','af6639','9e5633','567673','854634','337070','783636'][i])
        table(-1.612,2.563,.476,.569,.81)
        lamp(-1.61,2.57,.82)
        leaves(1.393,1.032,.014,1.469)
        if i==6:
            table(.1,.882,2.131,.684,.886)
            lamp(.712,.83,.888)
    if i in (1,6):
        for x in [-.84,.84]:pendant(x,1.62,2.25,False)
    else:pendant((i%3-1)*.34,1.86,2.368+i%2*.156,i in (0,3,7))
    light(0,.021,1.51,71,(.73,.819,1),2.18,(0,3,1.39))
s.camera=cameras[0]
if not os.environ.get('PREVIEW'):
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'art'/'window-rooms.blend'),compress=True)
for i,cam in enumerate(cameras):
    if os.environ.get('PREVIEW') and i!=0:continue
    for j,c in enumerate(layers):c.hide_render=i!=j
    s.camera=cam
    s.render.filepath=str(out/('view%02d.png'%i))
    bpy.ops.render.render(write_still=True)
