"""Blender hull primitives and exporter. Y forward, Z up, dimensions in metres."""
import bpy,bmesh
from math import pi,cos,sin
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
mats={}
out={}
def start(name):
    global obj,mesh,pieces
    obj=name
    mesh=bmesh.new()
    pieces={}
def add(verts,faces,col,smooth=False):
    vs=[mesh.verts.new(v) for v in verts]
    if col not in pieces:pieces[col]=len(pieces)
    for indices in faces:
        f=mesh.faces.new([vs[j] for j in indices])
        f.material_index=pieces[col]
        f.smooth=smooth
def finish(offset):
    data=bpy.data.meshes.new(obj)
    bmesh.ops.recalc_face_normals(mesh,faces=mesh.faces[:])
    mesh.to_mesh(data)
    mesh.free()
    model=bpy.data.objects.new(obj,data)
    bpy.context.collection.objects.link(model)
    model.location.x=offset
    data.calc_loop_triangles()
    bundle=[]
    for col,i in pieces.items():
        if col not in mats:
            m=mats[col]=bpy.data.materials.new(f'Enamel {col:06x}')
            m.diffuse_color=[((col>>i)&255)**2.2/(255**2.2) for i in [16,8,0]]+[1]
        data.materials.append(mats[col])
        points=[];index=[];lookup={}
        for tri in data.loop_triangles:
            if tri.material_index!=i:continue
            for vi,li in zip(tri.vertices,tri.loops):
                v=data.vertices[vi]
                n=data.corner_normals[li].vector
                key=(vi,*[round(x*113) for x in n])
                if key not in lookup:
                    lookup[key]=len(lookup)
                    points.extend([round(t*1000) for t in v.co]+list(key[1:]))
                index.append(lookup[key])
        bundle.append([col,points,index])
    out[obj]=bundle
    print('Marine',obj,len(data.vertices),len(data.loop_triangles))
def skin(rings,col,smooth=True,seal=True):
    n=len(rings[0]);f=[]
    for k in range(len(rings)-1):
        for j in range(n):
            a=k*n+j;b=k*n+(j+1)%n
            f.append([a,b,b+n,a+n])
    if seal:
        f.append(list(range(n))[::-1]);f.append(list(range((len(rings)-1)*n,len(rings)*n)))
    add(sum(rings,[]),f,col,smooth)
def box(x,y,z,w,d,h,col):
    skin([[(x+i*w/2,y+j*d/2,v) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]] for v in [z-h/2,z+h/2]],col,False)
def pipe(a,b,r,col,n=7,r2=None):
    a=Vector(a);b=Vector(b);d=(b-a).normalized()
    u=d.orthogonal().normalized();v=d.cross(u)
    skin([[p+(u*cos(i*2*pi/n)+v*sin(i*2*pi/n))*s for i in range(n)] for p,s in [(a,r),(b,r2 or r)]],col)
