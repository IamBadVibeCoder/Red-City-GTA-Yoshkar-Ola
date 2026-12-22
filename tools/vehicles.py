"""Rebuild Red City's trolleybus and CC0 distance meshes in Blender 4.5.
blender -b --factory-startup --python-exit-code 1 -P tools/vehicles.py
"""
from pathlib import Path
import math
import json
import bpy
import bmesh
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'art/transport'
OUT = ROOT / 'src/vehicles/fleet.json'
bpy.ops.wm.read_factory_settings(use_empty=True)
mats = {}
result = {}


def material(rgb):
    if rgb not in mats:
        m = bpy.data.materials.new(f'{rgb:06x}')
        m.diffuse_color = tuple(((rgb >> shift & 255) / 255) ** 2.2 for shift in (16,8,0)) + (1.0,)
        mats[rgb] = m
    return mats[rgb]


class Model:
    def __init__(self):
        self.vertices, self.faces, self.colors = [], [], []

    def shape(self, vertices, faces, rgb):
        offset = len(self.vertices)
        self.vertices.extend([(x, -z, y) for x,y,z in vertices])
        self.faces.extend(tuple(i + offset for i in f) for f in faces)
        self.colors.extend([rgb] * len(faces))

    def obj(self, name):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.vertices, [], self.faces)
        mesh.update()
        colors = list(dict.fromkeys(self.colors))
        for rgb in colors:
            mesh.materials.append(material(rgb))
        for f, rgb in zip(mesh.polygons, self.colors):
            f.material_index = colors.index(rgb)
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)
        return obj

    def box(self, color, x,y,z, w,h,d, chamfer=0):
        edge = min(chamfer, w/2, d/2)
        ring = [(x-w/2,z-d/2+edge), (x-w/2+edge,z-d/2), (x+w/2-edge,z-d/2), (x+w/2,z-d/2+edge),
                (x+w/2,z+d/2-edge), (x+w/2-edge,z+d/2), (x-w/2+edge,z+d/2), (x-w/2,z+d/2-edge)]
        if not edge:
            ring = ring[::2]
        n = len(ring)
        vertices = [(u,a,v) for a in (y-h/2, y+h/2) for u,v in ring]
        self.shape(vertices, [tuple(range(n)), tuple(reversed(range(n,2*n)))] +
            [(i, n+i, n+(i+1)%n, (i+1)%n) for i in range(n)], color)

    def wire(self,color,a,b,r):
        delta = Vector(b)-Vector(a)
        side = delta.cross(Vector((1,0,0))).normalized() * r
        other = delta.normalized().cross(side)
        ring = [side,other,-side,-other]
        self.shape([tuple(Vector(p)+u) for p in (a,b) for u in ring],[
            (i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)],color)


def export(obj, ident):
    mesh = obj.data
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.00001)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    colors = [int(m.name,16) for m in mesh.materials]
    result[ident] = {
        'p':[round(v,4) for pt in mesh.vertices for v in (pt.co.x, pt.co.z,-pt.co.y)],
        'f':[v for f in mesh.polygons for v in (colors[f.material_index], *f.vertices)],
    }
    print(ident, len(mesh.vertices), 'vertices,', len(mesh.polygons), 'faces')


def import_distance(name, file, texture, width, height, length, forward):
    # The source OBJs have centimetre-like game units, split corners and a
    # pixel-art atlas. Bake the face centre colour into palettes in Blender.
    pixels = bpy.data.images.load(str(ASSETS / texture))
    w,h = pixels.size
    raw = pixels.pixels[:]
    points, uv, faces = [], [], []
    for row in (ASSETS / file).read_text().splitlines():
        parts = row.split()
        if not parts:
            continue
        if parts[0] == 'v':
            points.append(tuple(map(float, parts[1:])))
        elif parts[0] == 'vt':
            uv.append(tuple(map(float, parts[1:])))
        elif parts[0] == 'f':
            faces.append([tuple(int(v)-1 for v in key.split('/')[:2]) for key in parts[1:]])
    dims = list(zip(*points))
    lo, hi = list(map(min,dims)),list(map(max,dims))
    normalized = [tuple((a[i]-lo[i])/(hi[i]-lo[i]) for i in range(3)) for a in points]
    out = Model()
    for face in faces:
        u,v = [sum(items)/len(items) for items in zip(*(uv[t] for i,t in face))]
        x,y = int(u*w)%w,int(v*h)%h
        rgb = sum(round(raw[4*(x+y*w)+j]*255) << (16-8*j) for j in range(3))
        pts = [(width*(normalized[i][0]-.5)*forward, height*normalized[i][1], length*(normalized[i][2]-.5)*forward) for i,t in face]
        out.shape(pts, [(0,1,2)], rgb)
    obj = out.obj(name)
    obj['Author'] = 'MadMedicSoft (2025), CC0. Adapted in Blender.'
    obj.location = (-4 if forward == -1 else 4,0,0)
    export(obj, name)
    bpy.data.images.remove(pixels)


def build_trolley():
    model = Model()
    box, wire = model.box, model.wire
    ice, azure, ink = 0xb9c6d0, 0x134d8e, 0x101821
    body, frame, trim = 0x226eb3, 0x17232f, 0x3e4955
    # The windows stay open here. The runtime fits breakable glass, sliding
    # doors, route displays, wheel assemblies and passengers separately.
    box(ink,0,.49,0,2.184,.51,11.63,.18)
    box(0x424650,0,.738,0,2.41,.03,11.85,.16)
    box(frame,0,2.746,0,2.513,.263,11.89,.16)
    box(body,0,2.923,0,2.538,.141,11.9,.18)
    box(azure,0,3.012,0,2.41,.082,11.69,.13)
    for z in (-3.82,1.84):
        box(0x8497a7,0,3.19,z,1.7,.32,2.39,.10)
        for k in range(9):
            box(0x425263,0,3.36,z-.96+k*.24,1.51,.032,.069)
    for side in (-1,1):
        for centre, length in [(-4.76,2.17),(0,4.78),(4.76,2.17)]:
            if side > 0 and centre:
                continue
            if side > 0:
                for mid in [-1.57,1.645]:
                    box(body,side*1.164,.68,mid,.18,.84,1.49)
                    box(azure,side*1.176,.375,mid,.19,.19,1.49)
            else:
                box(body,side*1.164,.68,centre,.18,.84,length)
                box(azure,side*1.176,.375,centre,.19,.19,length)
        for axle in (-3.04,3.04):
            for i in range(12):
                a, b = math.pi*i/12, math.pi*(i+1)/12
                u,v = axle+.648*math.cos(a), axle+.648*math.cos(b)
                model.shape([(side*1.266,.495+.648*math.sin(a),u),
                             (side*1.266,.495+.648*math.sin(b),v),
                             (side*1.266,1.16,v),(side*1.266,1.16,u)],
                            [(0,1,2,3)], body)
        for z in (-5.695,-1.89,1.88,5.64):
            box(0xff9a27,side*1.271,.561,z,.026,.072,.113)
        spans = [(-5.677,-3.97),(-3.91,-2.2),(-2.14,-.44),(-.38,1.32),
                 (1.38,3.08),(3.14,4.84),(4.9,5.64)] if side<0 else [
                    (-5.675,-5.36),(-3.926,-2.125),(-2.06,-.655),(.817,2.55),
                    (2.616,3.877),(5.304,5.64)]
        for z0,z1 in spans:
            mid = (z0+z1)/2
            box(0x657785,side*1.26,2.299,mid,.042,.034,z1-z0)
            box(frame,side*1.24,1.121,mid,.068,.134,z1-z0)
            for z in [z0,z1]:
                box(frame,side*1.245,1.901,z,.071,1.555,.041)
        for sign in (-1,1):
            box(0xffa020,side*.985,2.88,sign*5.91,.128,.045,.089)
            box(body,side*1.119,1.561,sign*5.793,.293,2.588,.328,.085)
        wire(ink,(side*1.13,2.51,-5.69),(side*1.455,2.43,-5.98),.047)
        box(ink,side*1.471,2.28,-5.975,.149,.395,.126,.032)
        box(0x879ba9,side*1.472,2.28,-5.91,.112,.35,.017)
        box(ink,side*.264,3.165,-.58,.22,.21,.56)
        wire(0x47535d,(side*.264,3.22,-.58),(side*.338,5.36,5.71),.038)
        wire(ink,(side*.338,5.36,5.71),(side*.338,5.36,6.11),.044)
        wire(ink,(side*.338,5.29,5.7),(side*.375,1.49,6.027),.013)
    for sign in (-1,1):
        box(frame,0,.737,sign*5.832,2.34,.73,.265,.11)
        box(azure,0,.431,sign*5.864,2.39,.28,.238,.082)
        box(ink,0,2.671,sign*5.961,2.052,.367,.044)
        box(ink,sign*.998,1.851,-5.882,.115,1.64,.148,.037)
        box(frame,sign*1.034,1.884,5.882,.14,1.699,.161,.037)
        box(frame,sign*1.018,.835,5.945,.214,.861,.063,.029)
        box(frame,sign*.185,1.618,6.035,.035,2.654,.047)
        box(ink,sign*.387,1.394,6.011,.32,.298,.108,.042)
        box(0x393e43,sign*.387,1.394,6.071,.248,.232,.057,.032)
        # Rear engine cooling vents have open slats visible between rungs.
        for j in range(6):
            box(ink,sign*.397,.617+j*.081,6.014,.717,.044,.039)
    for j in range(11):
        box(trim,0,.343+j*.259,6.039,.384,.034,.051)
    box(body,0,1.052,5.877,1.926,1.316,.223,.071)
    box(ink,0,.805,6.001,1.668,.524,.028)
    box(0x445161,0,1.737,5.982,1.98,.036,.055)
    box(azure,0,.615,-5.973,1.403,.212,.048)
    box(ice,0,.704,-5.978,.934,.025,.053)
    box(0x555b61,0,1.078,-5.947,1.907,.077,.023)
    for z in (-4.65,.075,4.59):
        for sign in (-1,1):
            box(ink,1.267,1.487,z+.684*sign,.051,2.392,.069)
            box(azure,1.219,.672,z+.891*sign,.118,.838,.344)
        box(ink,1.259,2.678,z,.049,.153,1.411)
        box(0xe4ce6f,1.254,.344,z,.095,.044,1.396)
        box(0x47474a,1.099,.453,z,.261,.069,1.396)
        box(0xaca288,.889,.588,z,.193,.059,1.396)
    for z in (-1.9,-1.65,-1.4,-1.15):
        box(0x3c6179,-1.271,.771,z,.027,.342,.075)
    # Seats, rails and the steering position are visible through glass.
    for side in (-1,1):
        box(ice,side*.53,2.631,0,.089,.059,10.821)
        box(0xd0a557,side*.463,2.398,.01,.045,.046,10.22)
        for z in [-3.88,-1.941,-.67,1.12,2.902,4.168]:
            if side>0 and z>3.9:
                continue
            box(0xd0a557,side*.537,1.694,z,.032,1.832,.032)
            box(0x172945,side*.946,.939,z,.433,.34,.414,.034)
            box(0x143060,side*.946,1.263,z+.188,.454,.558,.062,.021)
            box(0x747c86,side*.946,1.561,z+.196,.381,.036,.045)
    box(0x36393b,0,1.092,-5.545,2.215,.326,.582,.119)
    box(0x283552,-.562,1.334,-4.891,.616,1.135,.19,.074)
    box(ink,-.587,1.513,-5.587,.457,.081,.221,.038)
    obj = model.obj('Trolley')
    obj['Author'] = 'Red City, 2026'
    export(obj,'trolley')


if __name__ == '__main__':
    build_trolley()
    exec((ROOT / 'tools' / 'vehicles-parts.py').read_text())
    import_distance('sedan', 'vaz_klassika.obj','vaz2101_albedo_grey.png',1.81,1.42,4.42,-1)
    import_distance('van', 'buhanka.obj','buhanka_grey_albedo.png',1.95,2.16,4.93,1)
    OUT.write_text(json.dumps(result, separators=(',',':')))
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(ASSETS/'fleet.blend'),compress=True)
