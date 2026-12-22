"""Red City actors, authored in metres, Y up, looking along -Z.

Run blender -b --python tools/actors.py . The .blend contains the near,
medium and far meshes, editable skin groups and the colours baked into
the vertex paint layer. The web build shares identical parts across outfits.
"""
import base64
import bpy
import json
import math
import os
import random
import struct
from contextlib import contextmanager
from math import sin, cos, pi, sqrt, exp
from pathlib import Path
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ.get('RED_CITY_ACTOR_TEST', ROOT / 'public/actors-v6.json'))
bpy.ops.wm.read_factory_settings(use_empty=True)
palette = dict(
    skin='d19977', ear='c58867', hair='382b25', brow='392620', eyes='1a1719',
    white='e5e0d7', lips='a75d51', jacket='292f39', liner='454c56', zip='a7a6a0',
    stripe='cc3127', shirt='77797f', pants='313b48', soles='b9ae98', shoe='292726',
    rubber='16181b', bag='604532', gold='efbd68', iris='788b87', lens='255469',
    denim='415067', ink='2b1d1b', blush='c68368', lipLine='572722', teeth='dcd0bc',
    ivory='fff9ed', pearl='f0ddc4', scar='efbb92', belt='21252e', trim='4c5664',
    uniform='1e3049', leaf='607a51', rose='b23831', black='0e1014', bright='ffffff',
    navy='1d2735', blue='355d80', brass='cb9d58', silver='a5b1b8', red='9e201c',
    reflector='b8c5c6', felt='48443f', aft='3a312d',
)
bones = ['jaw','lid','brows','torso','armR','armL','thighR','thighL','foreR','foreL','shinR','shinL','head','gazeL','gazeR']
materials = {}


def linear(c):
    return c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4


for slot, value in palette.items():
    material = bpy.data.materials.new(slot)
    material.diffuse_color = (*(linear(int(value[i:i+2],16)/255) for i in [0,2,4]),1)
    materials[slot] = material
indices = {name: i for i, name in enumerate(materials)}
library = {}


def clamp(value, lo=0.0, hi=1.0):
    return min(hi, max(lo, value))


def mix(a, b, f):
    return a + (b-a)*f


def smooth(a, b, value):
    t = clamp((value-a)/(b-a))
    return t*t*(3-2*t)


def gauss(x, width):
    return exp(-(x/width)**2)


def ramp(keys, t):
    for (a, v), (b, w) in zip(keys, keys[1:]):
        if t <= b:
            return mix(v, w, clamp((t-a)/(b-a)))
    return keys[-1][1]


def begin(name, offset):
    global segments, collection, cx
    segments = {}
    library[name] = segments
    cx = offset
    collection = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(collection)


def part(name, pivot):
    global seg, joint_name
    joint_name = name
    seg = segments[name] = {'p':pivot, 'v':[], 'f':[], 'm':[], 'paint':[], 'rig':[], 'flow':{}}


@contextmanager
def attachment(name):
    """Alternative details share the torso transform, including at a counter."""
    global seg, joint_name
    parent, key = seg, joint_name
    part(name,parent['p'])
    try:
        yield
    finally:
        seg, joint_name = parent,key


def vertex(x, y, z, tint=1., bone=None, weight=1.):
    # Blend trouser fabric into the pelvis and deform the cuffs of each
    # adjoining limb around the same hinge. This also keeps stitched details
    # attached when the knee bends or the actor is carrying an object.
    if not bone and lod<2:
        side = joint_name[-1]
        if joint_name.startswith('thigh'):
            if y>.716:
                bone,weight = 'torso',smooth(.716,.889,y)
                if style=='hero':
                    x *= 1-.08*smooth(.825,.889,y)
                    z *= 1-.17*smooth(.819,.877,y)
            elif y<.56:
                bone,weight = 'shin'+side,(127/255)*smooth(.56,.489,y)
        elif joint_name.startswith('shin') and y>.43:
            bone,weight = 'thigh'+side,(128/255)*smooth(.43,.489,y)
        elif joint_name.startswith('arm'):
            if y>1.388:
                bone,weight = 'torso',.66*smooth(1.388,1.467,y)
            elif y<1.21:
                bone,weight = 'fore'+side,(127/255)*smooth(1.21,1.136,y)
        elif joint_name.startswith('fore') and y>1.062:
            bone,weight = 'arm'+side,(128/255)*smooth(1.062,1.136,y)
        elif joint_name.startswith(('wheel','hand','fist','hold','phone')) and y>.79:
            bone,weight = 'fore'+side,.84*smooth(.79,.849,y)
    seg['v'].append((round(x,4), round(y,4), round(z,4)))
    if isinstance(tint, (int, float)):
        tint = [tint]*3
    seg['paint'].append(tuple(round(clamp(t*160,0,255)) for t in tint))
    seg['rig'].append((bones.index(bone)+1, round(255*clamp(weight))) if bone else (0,0))
    return len(seg['v'])-1


def face(mat, *corners):
    seg['f'].append(corners)
    glove = style=='special' and mat=='skin' and joint_name.startswith(('hold','hand','fist','phone','wheel'))
    seg['m'].append(indices['rubber' if glove else mat])


def ring(mat, rows, n=12, angle=0, caps=True):
    """Horizontal profiles (height, halfwidth, halfdepth, x, z, power, shade)."""
    last = []
    for row in rows:
        y,w,d,x,z,*extra = row
        power = extra[0] if extra else 1.
        shade = extra[1] if len(extra)>1 else 1.
        now = []
        for j in range(n):
            t = angle+2*pi*j/n
            a,b = cos(t),sin(t)
            v = vertex(x+w*math.copysign(abs(a)**power,a), y, z+d*math.copysign(abs(b)**power,b), shade, *extra[2:])
            now.append(v)
        if last:
            for j in range(n):
                face(mat, last[j-1], now[j-1], now[j], last[j])
        elif caps:
            face(mat, *now)
        last = now
    if caps:
        face(mat, *reversed(last))


def ball(m,x,y,z,w,h,d,n=10, shade=1):
    ring(m, [(y+h*sin(t),w*cos(t),d*cos(t),x,z,1,shade*(1+.11*sin(t))) for t in [-1.46,-.84,0,.84,1.46]], n)


def tab(m,x,y,z,w,h,d,dx=0,dz=0):
    ring(m, [(y-h/2,w*.7071,d*.7071,x,z),(y+h/2,w*.7071,d*.7071,x+dx,z+dz)],4,pi*.25)


def patch(mat, u, v, point, reverse=False):
    """Surface facing -Z for left to right columns and bottom to top rows."""
    prev = None
    phase = (len(seg['v'])*.81739)%1.
    for j in range(v+1):
        row = [vertex(*point(i/u,j/v)) for i in range(u+1)]
        if mat=='hair' and not lod:
            for i,index in enumerate(row):
                seg['flow'][index] = (.34*phase+.648*i/u,.539+.452*j/v)
        if prev is not None:
            for i in range(u):
                f = [prev[i],row[i],row[i+1],prev[i+1]]
                face(mat, *(reversed(f) if reverse else f))
        prev = row


def strand(mat, path, n=5, depth=1., axis=(0,0,-1), closed=False):
    """Sweep a shaded tapered elliptical strand along the supplied controls."""
    points = [Vector(p[:3]) for p in path]
    prev = None
    phase = (len(seg['v'])*.61319)%1.
    for i, coord in enumerate(points):
        direction = (points[min(i+1,len(path)-1)]-points[max(i-1,0)]).normalized()
        across = direction.cross(Vector(axis))
        if across.length < .0001:
            across = direction.cross(Vector((1,0,0)))
        across.normalize()
        normal = across.cross(direction)
        radius = path[i][3]
        shade = path[i][4] if len(path[i]) > 4 else 1.
        row = []
        for index in range(n):
            t = 2*pi*index/n+.2
            p = coord + (across*cos(t) + normal*(depth*sin(t)))*radius
            row.append(vertex(*p, shade*(1+.12*sin(t))))
            if mat=='hair' and not lod:
                # Project the lock across its own section. The rear surface
                # uses a reflected sample, avoiding a discontinuity at closure.
                seg['flow'][row[-1]] = (.21*phase+.397+.389*cos(t), .53+.46*i/(len(path)-1))
        if prev:
            for k in range(n):
                face(mat, prev[k-1],row[k-1],row[k],prev[k])
        elif closed:
            face(mat, *row)
        prev = row
    if closed:
        face(mat, *reversed(prev))


def actor_y(model,y):
    # The driver's bomber ends high on his waist. Slightly longer legs and
    # raised shoulders give him a different silhouette from the other men.
    if model in ('pilot','pilotF','editor','commuter','retired','knitter'):
        # A little of the neck disappears inside the lining when seated.
        return y-.021*smooth(1.512,1.556,y)
    if model!='hero':
        return y
    return ramp([(0.,0.),(.106,.106),(.489,.521),(.891,.947),(.97,1.026),
                 (1.4,1.447),(1.556,1.583),(1.676,1.69),(1.81,1.81),(2.,2.)],y)


def adapt_joint(name,x,y,z):
    if style=='hero':
        if name=='head':
            x *= .905
            z *= .947
    return (x,actor_y(style,y),z)


def finish():
    for name,q in segments.items():
        q['v'] = [adapt_joint(name,*p) for p in q['v']]
        q['p'] = adapt_joint(name,*q['p'])
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata([(x,-z,y) for x,y,z in q['v']],[],q['f'])
        for m in materials.values():
            mesh.materials.append(m)
        for f, m in zip(mesh.polygons,q['m']):
            f.material_index = m
            f.use_smooth = True
        paint = mesh.color_attributes.new(name='Glaze', type='BYTE_COLOR', domain='POINT')
        for at, rgb in zip(paint.data, q['paint']):
            at.color_srgb = (*(v/255. for v in rgb),1.)
        if q['flow']:
            uv = mesh.uv_layers.new(name='Comb')
            for loop in mesh.loops:
                uv.data[loop.index].uv = q['flow'].get(loop.vertex_index,(0.,0.))
        mesh.update()
        mesh.calc_loop_triangles()
        q['f'] = [[t.material_index,*t.vertices] for t in mesh.loop_triangles]
        del q['m']
        obj = bpy.data.objects.new(name,mesh)
        collection.objects.link(obj)
        obj.location = (cx, lod*1.6, 0)
        if name in ('phoneR','badge') or name.startswith(('hold','fist','wheel')):
            obj.hide_set(True)
            obj.hide_render = True
        if any(bone for bone,weight in q['rig']):
            groups = [obj.vertex_groups.new(name=n) for n in bones]
            for i, (bone, weight) in enumerate(q['rig']):
                if bone:
                    groups[bone-1].add([i],weight/255.,'REPLACE')


# Face controls use millimetres from the line of the eyes. The profile,
# the facial planes and the decorative lines share the same surface.
profile = [
    (-120,14,79,-47),(-116,27,94,-27),(-111,39,101,-3),
    (-102,53,104,26),(-88,65,102,47),(-72,72,104,66),(-55,76,103,84),
    (-41,80,102,94),(-24,84,101,103),(-14,84.8,100,107),(0,84,99,111),
    (14,84,102,114),(24,85,101,115),(43,86,98,115),(63,84,91,111),
    (82,77,78,100),(102,62,55,83),(117,34,26,56),(122,10,-4,25)
]
widths = [(u,a) for u,a,b,c in profile]
fronts = [(u,b) for u,a,b,c in profile]
backs = [(u,c) for u,a,b,c in profile]
eye_y = 1.676


def temple(h):
    width = ramp(widths,h)
    narrow = (1-smooth(-115,-16,h))
    width *= face_width + jaw_width*narrow
    width += age * (2.76*gauss(h+72,16)-1.9*gauss(h+56,13))
    if style=='hero':
        width += 1.11*gauss(h+81,19) + .61*gauss(h+27,17) - .9*gauss(h+49,21) - 2.98*gauss(h+104,14)
    if style=='student':
        width += 1.46*gauss(h+32,23) - 3.84*gauss(h+86,17)
    return width


def depth(x, h):
    """Continuous cheek, nose, socket, chin and lip volumes."""
    w = temple(h)
    u = abs(x)
    f = ramp(fronts,h)
    k = (ramp(backs,h)-f)*.5
    contour = sqrt(max(0,1-(u/w)**2))
    z = k-(f+k)*contour
    # The upper cheek arches under the socket. Keep the centre of the cheek
    # soft and the outer orbital ridge a little lower than the inner one.
    z -= 3.96*gauss(u-46,27)*gauss(h+23,24)
    z -= (4.9 if woman else 6.7)*gauss(u-32,26)*gauss(h-14,10)
    z += 5.16*gauss(u-eye_x,20)*gauss(h-1.6,10.2)
    z += 1.85*gauss(u-17,7)*gauss(h+17,10)
    z -= 1.34*gauss(u-eye_x,17)*gauss(h+9-(u-eye_x)*.15,5.75)
    z += 1.17*gauss(u-27,15)*gauss(h+13+.19*(u-27),4.3)
    z -= (3.4 if woman else 2.42)*gauss(u-23,19)*gauss(h+37,17)
    z -= 2.76*gauss(u-20,13)*gauss(h+61,24)
    z += 2.08*gauss(u-29,5.1)*gauss(h+71,10)
    z -= 1.23*gauss(u-34,8)*gauss(h+73,16)
    z -= 2.8*gauss(u,25)*gauss(h+102,14)
    z += 2.2*gauss(u,25)*gauss(h+82,6)
    z -= 2.7*gauss(u,25)*gauss(h+66,9)
    z += 1.7*gauss(u,3)*gauss(h+54,6)
    z -= 1.5*gauss(u-4.8,2.7)*gauss(h+54,6)
    z += gauss(u-21+(.32*(h+49)),4)*gauss(h+55,14)*(2.1 if older else 1.2)
    # A bridge, rounded apex, two alae and a columella join the same skin
    # surface. The old single ridge made the tip look like a triangular wedge.
    tip, flare, bend = nasal_shape
    h0 = h + tip
    centre = abs(x-bend*gauss(h0-5,16))
    bridge = ramp([(-16,0),(-12,1.9),(-9,6.1),(-6,11.4),(-2,16.9),(0,18.7),(6,21.6),
                   (14,20.),(22,16.),(31,11.8),(38,8.2),(48,4.2),(58,0)], h0)
    z -= nose*bridge*gauss(centre, 9.3 + 1.6*gauss(h0-4,9) + 3.1*gauss(h0-31,14))
    z -= nose*6.99*gauss(centre,9.3*flare)*gauss(h0-1.11,7.25)
    z -= nose*4.86*gauss(centre,4.6)*gauss(h0+8,4.65)
    z -= nose*9.39*gauss(centre-13.81*flare,5.7*flare)*gauss(h0+2.5,6.97)
    z += 4.07*gauss(centre-10.22*flare,3.6)*gauss(h0+6.6,2.77)
    z += 1.93*gauss(centre-19.87*flare,2.8)*gauss(h0+2.2,6)
    if older:
        # Soft tissue drapes a little lower along the jaw. Sculpt the hollow
        # inside the smile fold and the bar of light under the lower lid.
        z+=age*3.1*gauss(u-52,14)*gauss(h+44,24)
        z-=age*2.7*gauss(u-50,18)*gauss(h+69,13)
        z+=age*2.4*gauss(u-29+.29*(h+64),4.8)*gauss(h+59,18)
        z-=age*1.6*gauss(u-35,15)*gauss(h+11,5)
    if style in ('retired','knitter'):
        z-=3.9*gauss(u,13)*gauss(h+43,11)
        z+=1.84*gauss(u-13,12)*gauss(h+92,12)
        z+=1.55*gauss(u-43,17)*gauss(h+19,6)
        z+=2.63*gauss(u-44,16)*gauss(h+43,19)
        z-=2.38*gauss(u-39,15)*gauss(h+79,14)
    elif style=='pilot':
        z-=2.79*gauss(u-52,14)*gauss(h+32,23)
        z-=3.71*gauss(u,20)*gauss(h+96,15)
        z-=2.14*gauss(x+2,11)*gauss(h+28,12)
    elif style=='pilotF':
        z-=2.71*gauss(u-43,24)*gauss(h+28,15)
        z+=1.06*gauss(x+52,14)*gauss(h+53,15)
        z+=2.24*gauss(u,23)*gauss(h+103,16)
    elif style=='commuter':
        z-=4.2*gauss(u-56,14)*gauss(h+44,25)
        z-=2.28*gauss(u-47,18)*gauss(h+69,16)
    elif style=='editor':
        z-=2.71*gauss(u-37,14)*gauss(h+31,21)
        z+=1.57*gauss(u-48,23)*gauss(h+53,14)
    elif style=='town':
        z-=3.9*gauss(u,13)*gauss(h+42,11)
        z+=2.*gauss(u,27)*gauss(h+96,13)
    elif style=='owner':
        z-=2.2*gauss(u-24,18)*gauss(h-13,12)
        z-=3.2*gauss(u-16,9)*gauss(h+39,8)
    elif style=='guide':
        z-=2.9*gauss(u-38,17)*gauss(h+22,15)
        z+=2.6*gauss(u-46,19)*gauss(h+48,21)
    elif style=='driver':
        z -= 3.8*gauss(u-54,18)*gauss(h+58,30)
    elif style in ('bride','student'):
        z += 3.2*gauss(u,23)*gauss(h+104,14)
        if style=='student':
            z -= 1.66*gauss(u,18)*gauss(h+69,16)
            z += 1.91*gauss(u-48,16)*gauss(h+57,17)
            z -= 1.37*gauss(x+34,16)*gauss(h+33,18)
            z += .94*gauss(u-13,13)*gauss(h+3,9)
    elif style=='hero':
        z -= 2.45*gauss(u,27)*gauss(h+101,14)
        z -= 2.16*gauss(u-48,24)*gauss(h+53,21)
        z -= 1.63*gauss(u-13,5.1)*gauss(h+39.5,4.7)
        z -= 1.57*gauss(u-47,21)*gauss(h+25,20)
        z -= 2.*gauss(u-24,24)*gauss(h-13,12)
        z += 1.5*gauss(u-39,19)*gauss(h+4,11)
        z += 1.04*gauss(u-50,18)*gauss(h+49,25)
        z += .83*gauss(x+21,13)*gauss(h+55,9)
        z += 1.41*gauss(u-31,7)*gauss(h+66,13)
        z -= 1.21*gauss(u-9,6)*gauss(h+32,7)
        z += .81*gauss(x-1,4)*gauss(h+98,5)
        z -= 1.16*gauss(u-36,15)*gauss(h+13,5)
        z += 1.19*gauss(u-37,14)*gauss(h+17,4)
        z -= 2.18*gauss(u-27,14)*gauss(h+57,15)
        z += .96*gauss(u-58,16)*gauss(h+60,18)
        z += 1.28*gauss(u-22+.32*(h+47),4.6)*gauss(h+54,12)
        z -= .91*gauss(x+34,8)*gauss(h+51,17)
        z += .93*gauss(x-43,17)*gauss(h+22,13)
        z -= .96*gauss(x-3.1,7)*gauss(h-13,11)
    return z


def facepoint(x,h,lift=0,shade=1,bone=None,weight=1):
    return x*.001,eye_y+h*.001,(depth(x,h)-lift)*.001,shade,bone,weight


def paint(x,h):
    u = abs(x)
    side = smooth(53,88,u)
    socket = gauss(u-eye_x,21)*gauss(h-2,12)
    tip, flare, bend = nasal_shape
    nose_shadow = gauss(u-13,7)*gauss(h+20,18) + gauss(u,16)*gauss(h+tip+9,3.8)*1.3
    hollow = gauss(u-58,13)*gauss(h+49,24)
    cheek = gauss(u-46,23)*gauss(h+24,15)
    blush = .77*cheek + .69*gauss(u,11)*gauss(h+tip,8)
    profile = (1.02-.14*side-.19*socket-.17*nose_shadow-.095*hollow
               +.04*cheek+.064*gauss(u-23,28)*gauss(h-34,18)
               -.092*gauss(u-32,21)*gauss(h+9,4) + .13*gauss(u,5)*gauss(h+30,9)
               -.17*gauss(u,22)*gauss(h+80,4)
               -.14*gauss(u-25,5)*gauss(h+67,4)
               -.11*gauss(u-14,6)*gauss(h+41,5)
               -.27*(1-smooth(-119,-103,h)))
    if older:
        profile -= .1*gauss(u-22+.35*(h+49),3.6)*gauss(h+55,15)
        profile -= age*.16*gauss(u-29+.29*(h+64),4.8)*gauss(h+59,18)
        profile -= age*.16*gauss(u-35,17)*gauss(h+14-((u-35)*.12),3.3)
        profile += age*.072*gauss(u-32,21)*gauss(h+11,4)
        profile -= age*.094*gauss(u-58,13)*gauss(h+43,23)
        profile -= age*.127*gauss(u-28,6)*gauss(h+76,11)
        if style in ('town','retired','knitter'):
            profile -= .086*gauss(u-48,14)*gauss(h+56,19)
            blush+=.63*gauss(u-48,26)*gauss(h+32,23)
        if style in ('retired','knitter'):
            profile -= .09*gauss(u-49,19)*gauss(h+44,17)
            profile += .088*gauss(u-53,16)*gauss(h+73,16)
            profile -= .094*gauss(u-25-.51*(-h-74),5)*gauss(h+79,9)
            profile -= .069*gauss(u-27,19)*gauss(h+8,3)
    profile -= .177*gauss(u-32,21)*gauss(h-15,4)
    profile -= .081*gauss(u-12,9)*gauss(h-10,15)
    profile -= .094*gauss(u,22)*gauss(h+tip+10,5)
    profile += .088*gauss(u,6)*gauss(h+20,17)
    profile -= .08*gauss(u-17,6)*gauss(h+21,13)
    profile += .081*gauss(u-14*flare,5)*gauss(h+tip+.6,4.4)
    profile -= .18*gauss(u-19.8*flare,3.)*gauss(h+tip+4,6.4)
    profile -= .298*gauss(u-11.2*flare,4.27)*gauss(h+tip+7,2.4)
    profile += .126*gauss(u,4.38)*gauss(h+tip+8,4.3)
    profile -= .101*gauss(u-27,3.8)*gauss(h+69,4.9)
    profile -= (.073 if woman else .124)*gauss(u-20.4+.34*(h+48),3.7)*gauss(h+53,12)
    profile += .067*gauss(u-33.8+.28*(h+55),7.8)*gauss(h+51,15)
    profile += .06*gauss(u-5.67,2.85)*gauss(h+54,9)
    profile -= .085*gauss(u,2.87)*gauss(h+55,8)
    profile -= .089*gauss(u-43,22)*gauss(h+7+.06*(u-42),4.5)
    profile += .061*gauss(u-38,17)*gauss(h+13,5.2)
    profile -= .113*gauss(u-59,12)*gauss(h-6,13)
    if style=='student':
        profile -= .093*gauss(h-58,13)
    if style in ('hero','student','guide','pilot','pilotF'):
        # A soft root shadow is baked into the temple even on the mobile LOD.
        a = math.asin(clamp(x/temple(h),-.999,.999))
        profile *= 1.-.286*smooth(-13.,3.,h-hairline(a))
    if style in ('officer','dps'):
        profile -= .202*smooth(-16,28,h)
    if not woman:
        profile -= .058*gauss(u-17,8)*gauss(h+58,7)
    if style=='hero':
        blush*=.68
        profile+=.027*socket-.056*cheek
    beard = beard_mask(u,h)*beard_strength
    rim = .07*gauss(u-77,10)*gauss(h+30,30)
    # Warm capillaries collect below the eye and around the nose and mouth.
    flush = gauss(u-8,21)*gauss(h+67,10)+.47*gauss(u-16,9)*gauss(h+38,11)
    circle = gauss(u-31,19)*gauss(h+8.8,5.7)
    r = profile + rim + .042*blush - .49*beard + .015*flush - .046*circle
    g = profile + .42*rim - .072*blush - .055*socket - .379*beard - .093*flush - .083*circle
    b = profile - .035*blush - .029*socket - .252*beard - .031*flush - .029*circle
    if style=='hero':
        shade = 1.-.079*gauss(h-6,9)*gauss(u-32,26)-.046*gauss(h+9,4)*gauss(u-37,16)
        shade -= .094*gauss(h+46,7)*gauss(u,16)
        shade += .022*gauss(h+25,10)*gauss(u-47,18)
        shade += .048*gauss(u-52,17)*gauss(h+46,19)
        shade += .031*gauss(h+93,10)*gauss(x+6,21)-.037*gauss(h+17,21)*gauss(u-56,11)
        shade -= .033*gauss(h-8,20)*gauss(u-27,19)
        shade -= .077*gauss(h+48,13)*gauss(u-55,13)
        shade -= .084*gauss(h+65,7)*gauss(u-29,5)
        shade -= .067*gauss(h+95,4)*gauss(x-1,3)
        shade += .052*gauss(h+93,10)*gauss(u-18,9)
        shade -= .102*gauss(h-48,12)*gauss(u-41,34)
        shade -= .055*gauss(h+17,5)*gauss(u-36,17)
        shade -= .055*gauss(h+61,9)*gauss(u-22,5)
        shade -= .057*gauss(h-19,9)*gauss(x-6,2.4)
        shade -= .069*gauss(h+16,4.8)*gauss(x+36,11)
        shade -= .137*gauss(h+93,16)*gauss(u,54)
        r *= shade
        g *= shade
        b *= shade
    return (r,g,b)


def beard_mask(x,h):
    jaw = (1-smooth(-101,-68,h))*(1-.92*gauss(x,19)*gauss(h+76,7))
    whiskers = gauss(x-11,13)*gauss(h+56+.304*x,7.3)
    strap = smooth(16,69,x) * (1-smooth(-78+1.16*(x-36),-56+1.13*(x-36),h))
    strap *= 1-.33*gauss(x-64,9)*gauss(h+48,6)
    strap = max(strap, .91*smooth(57,78,x)*(1-smooth(-20,-2,h)))
    if style=='commuter':
        return clamp(max(jaw*1.14,whiskers*1.19,.95*strap))
    if style=='owner':
        return clamp(max(jaw*smooth(38,18,x),whiskers*1.67,.43*strap))
    if style=='walker':
        return clamp(max(jaw*1.1,strap,whiskers*.32))
    return clamp(max(jaw,strap,whiskers*.76))


def skin():
    if lod==0:
        rows = [-120,-116,-112,-107,-102,-96,-90,-85,-81,-77,-74,-71,-69,-67,-64,-61,-58,
                -54,-51,-48,-46,-44,-42,-40,-38,-36,-33,-29,-24,-20,-16,-12,-9,-6,-3,0,
                3,6,9,13,17,22,28,35,42,50,59,68,77,91,107,122]
        columns,back = 48,8
    elif lod==1:
        rows = [-120,-109,-91,-70,-48,-38,-25,-10,0,14,39,66,92,115]
        columns,back = 16,5
    else:
        rows = [-116,-97,-70,-48,-38,-17,0,29,89]
        columns,back = 10,4
    if style=='special' and lod:
        # The helmet and balaclava completely cover the lower jaw and crown.
        rows = [-47,-23,-10,0,15,33,56] if lod==1 else [-47,0,40]
    prev = None
    last_count = 0
    for h in rows:
        # Reserve the dense grid for the eyes, cheeks and lips. The smooth
        # forehead, underside of the chin and scalp need half as many points.
        n = columns//2 if lod==0 and (h<-93 or h>35) else columns
        w = temple(h)
        row = []
        for j in range(n+1):
            t = (j/n-.5)*pi
            if lod==2:
                # Spend the scarce frontal columns on the nose and eyes.
                t *= [1.,.471,.661,.748,.833,1.][abs(j-n//2)]
            elif lod==1 and abs(j-n//2)==1:
                t *= .695
            x = w*sin(t)
            color = paint(x,h)
            weight = smooth(-55,-86,h)
            if abs(x)<32 and h<-61:
                weight = mix(weight,smooth(-67,-70,h)*(1-.45*smooth(0,32,abs(x))),1-smooth(24,32,abs(x)))
            lift = 0.
            if not lod and -12<=h<=12:
                # The eyelids continue into the orbit instead of standing
                # like two floating patches on a flat cheek.
                du = abs(x)-eye_x
                lift = (1.09+2.32*gauss(du,11.3))*smooth(17,11,abs(du))*smooth(11.9,3.8,abs(h))
            row.append(vertex(*facepoint(x,h,lift,color,'jaw',weight)))
        front, rear = ramp(fronts,h), ramp(backs,h)
        for j in range(1,back):
            a = pi*j/back
            z = (rear-front)*.5+(rear+front)*.5*sin(a)
            tint = mix(.91,.735,smooth(-23,-108,h))
            if style=='hero':
                tint -= .22*smooth(-13.,5.,h-hairline(pi*.5+a))
            row.append(vertex(w*cos(a)*.001,eye_y+h*.001,z*.001,tint))
        if prev is None:
            face('skin',*row)
        else:
            if last_count==n:
                for j in range(n+back):
                    face('skin',prev[j-1],row[j-1],row[j],prev[j])
            else:
                # Stitch the change in density with a fan on each coarse edge.
                for j in range(min(n,last_count)):
                    if n<last_count:
                        a,b,c=prev[2*j:2*j+3]
                        d,e=row[j:j+2]
                        triangles=((a,d,b),(b,d,e),(b,e,c))
                    else:
                        a,b,c=row[2*j:2*j+3]
                        d,e=prev[j:j+2]
                        triangles=((d,a,b),(d,b,e),(e,b,c))
                    for tri in triangles:face('skin',*tri)
                for j in range(-back+1,1):
                    face('skin',prev[j-1],row[j-1],row[j],prev[j])
        prev,last_count = row,n
    face('skin',*reversed(prev))


def eye(side):
    radius = 15.6 if woman else (14.2 if older else 15.45)
    eyelid = 5.9 if woman else (3.85 if older else 5.04)
    radius,eyelid,tilt={
        'hero':(15.6,5.38,.46),'student':(15.68,5.65,1.18),'bride':(15.8,5.83,1.26),
        'guide':(16.05,5.12,.52),'groom':(15.58,5.29,.43),'coat':(14.86,4.14,.32),
        'owner':(14.65,4.12,-.14),'driver':(15.2,3.83,.47),'town':(14.61,4.29,-.16),
        'civilian':(14.55,4.35,-.31),'walker':(15.36,5.36,.98),
        'pilot':(15.22,5.2,.36),'pilotF':(15.88,5.61,.62),
        'commuter':(14.79,4.97,-.43),'editor':(15.51,5.02,.04),
        'retired':(14.65,4.19,-.37),'knitter':(14.77,4.36,-.62),
    }.get(style,(radius,eyelid,.76))
    gaze = 'gazeL' if side<0 else 'gazeR'

    def shape(x):
        d = (x-eye_x*side)*side/radius
        margin = max(.01,1-d*d)**.87
        canthus = tilt*d+.13
        return (canthus-(3.94 if woman else 3.57)*margin*(1+.21*d)-.54*gauss(d+.78,.18),
                canthus+eyelid*margin*(1-.21*d)-.43*gauss(d+.89,.16),margin)

    def point(x, h, extra, shade, move=False):
        gap = (x-eye_x*side)/radius
        bulge = 1.3+3.1*max(0,1-gap*gap)-(h*.08)**2
        return facepoint(x,h,bulge+extra,shade,gaze if move else 'lid',1.)

    def white(u,v):
        x = eye_x*side + (2*u-1)*radius
        bottom,top,k = shape(x)
        val = .652+.278*k-.316*v**2-.078*(1-v)**3
        return point(x,mix(bottom,top,v),0,(val*1.013+.091*(1-k),val,val*1.028))
    patch('white',12,4,white)
    for r,mat,bump in [(7.01,'ink',.69),(6.16,'iris',1.03),(3.65,'eyes',1.42)]:
        def iris(u,v):
            x = (eye_x-.47)*side+(2*u-1)*r
            bottom,top,_ = shape(x)
            h = r*sqrt(max(.001,1-(2*u-1)**2))
            y = mix(max(bottom,-h+.44),min(top,h+.44),v)
            tone = .72+.56*(1.-v)-.47*v**2+.089*cos(63*u) if mat=='iris' else .746
            return point(x,y,bump,tone,True)
        patch(mat,12,3,iris)
    for dx,dy,r in [(-2.27,1.71,1.114),(2.59,-1.82,.487)]:
        def sheen(u,v):
            x = eye_x*side+dx+(2*u-1)*r
            h = r*sqrt(max(.001,1-(2*u-1)**2))
            return point(x,dy+h*(2*v-1),1.78,1.35 if dy>0 else .86,True)
        patch('bright',5,1,sheen)
    for upper in [False,True]:
        def edge(u,v):
            x = eye_x*side + (2*u-1)*radius
            bottom,top,k = shape(x)
            width = ((1.26 if older else 1.72) if woman else 1.14) if upper else .89
            d=(x-eye_x*side)*side/radius
            h = (top if upper else bottom) + (v-.34)*width*(.43+.75*k+.36*d)
            return point(x,h,1.89 if upper else 1.53,.81 if upper else .92+.12*k-.32*v)
        patch('ink' if upper else 'ear',12,1,edge)
        # Skin turns over the eyeball into the folds of both lids. The outer
        # edge stays put when the lashes meet. Rounded shape and glazing keep
        # the eye corners visible at oblique camera angles.
        for inside in [True,False]:
            if not inside and not upper:continue
            def lid(u,v):
                x = eye_x*side + (2*u-1)*radius
                a,b,k = shape(x)
                s = 1 if upper else -1
                t = (v if upper else 1-v)*.5+(0 if inside else .5)
                if not upper:t*=2
                h = (b if upper else a)+s*(.41+(4.88 if upper else 3.6)*t)*(.23+.77*k)
                offset = 1.62 + 4.16*k*(1.-t**1.44)-1.84*t
                value = (.55+.22*sin(t*pi)-.02*t) if upper else (.812+.073*sin(t*pi)+.015*t)
                value *= .91+.09*k
                shade = (value+.046,value-.026,value-.019)
                if not upper:
                    shade=tuple(mix(a,b,smooth(0.,1.,t)) for a,b in zip(shade,paint(x,h)))
                    offset=5.52*(.38+.62*k)*(1.-t)+1.08*t
                return facepoint(x,h,offset,shade,'lid',(1.-t)**1.39)
            patch('skin',12,1,lid)
    def tear(u,v):
        x=(eye_x-radius+3.26*u)*side
        return point(x,-1.11+.19*u+(v-.5)*2.74*sin(pi*u),1.53,.82)
    patch('ear',4,1,tear,side<0)
    if woman and not older:
        def flick(u,v):
            x = (eye_x+radius-3 + 7*u)*side
            return point(x,2.61+2.34*u+(v-.5)*2.81*(1-u),1.74,1.)
        patch('ink',3,1,flick,side<0)
    def crease(u,v):
        x = eye_x*side + (2*u-1)*radius
        _,b,k = shape(x)
        return facepoint(x,b+(4.41+(v-.5)*1.18)*k,.47,.79-.16*k)
    patch('ear',12,1,crease)
    if style in ('hero','student','bride','guide','pilotF'):
        # Lashes are tapered solid strokes. They follow the blink, without
        # transparent cards interfering with the glass of a vehicle.
        for i in range(10 if woman else 6):
            def lash(u,v):
                gap = .22+i*(.078 if woman else .134)
                x = (eye_x-radius+2*radius*gap)*side
                _,h,k = shape(x)
                x += side*((gap-.23)*3.47*v+.7*(u-.5)*(1-v))
                h += v*(2.91 if woman else 1.42)*(.91+.19*cos(52*gap))-.12
                return point(x,h,2.+1.72*v,.89+.18*v)
            patch('ink',1,2,lash,side<0)
    def arch(u):
        root = (9.84 if stern else 12.2)+(3.78 if woman else 1.19) + .67*side
        curl = {'hero':3.78,'student':6.28,'guide':4.61,'bride':6.74,'town':4.04,'coat':5.4,
                'driver':2.84,'owner':3.45,'civilian':3.1,'commuter':2.91}
        arch = curl.get(style,6.18 if woman else (4.39 if stern else 3.45))*sin(u*pi*.94)
        height = root+arch+u*(1.19 if stern else -1.67)+.38*sin(u*8+side*.4)
        height += (1.15 if woman else .67)*gauss(u-.63,.26)-.88*smooth(.73,1,u)
        width = (5.94 if woman else (8.53 if older else 8.19))*(1-u**3.48)
        width *= (.23+.77*smooth(.0,.122,u))*(1.021 if style=='hero' else 1.)
        return (10.91+u*45.9)*side,height,max(.29,width)
    def brow(u,v):
        x,h,w = arch(u)
        fade = smooth(0,.19,u)*smooth(1.,.79,u)
        dark = gauss(v-.437,.401)*(.32+.68*fade)
        ink = (.659 if woman else .627) - (.139 if older else 0)
        if side<0 and style=='hero':
            ink *= 1.-.67*gauss(u-.69,.043)
        val=.837-ink*dark+.058*sin(u*59+v*1.83)
        return facepoint(x,h+w*(v-.5),.47+.84*sin(v*pi),
                         (val*.98,val*.956,val*1.05),'brows',1-u*.48)
    patch('skin',18,4,brow,side<0)
    fibres = 17 if woman else 24
    for k in range(fibres):
        def fibre(u,v):
            f=k/fibres
            p=f*.841+u*(.031+.113*f)
            x,h,w = arch(p)
            a=.45+.21*cos(17*k+side)
            h += w*(mix(-.29+.138*sin(12*k),a-f*.53,u)+sin(pi*u)*.116) + (v-.5)*(.54 if woman else .74)*(1.-u*.79)
            tint = 1.184+.181*sin(k*7.54)+.19*u
            return facepoint(x,h,1.66,tint,'brows',1-p*.48)
        if side<0 and style=='hero' and k in [17,18]:
            continue
        patch('brow',3,1,fibre,side<0)
    if older:
        for i in range(3 if style in ('town','civilian') else 2):
            def wrinkle(u,v):
                x = (eye_x+12+u*(8+i*2))*side
                return facepoint(x,-3-i*2-(i*4+1)*u+v*(1-u),1.13,.85)
            patch('ear',4,1,wrinkle,side<0)


def small_face():
    """Keep whites, dark pupils and a moving jaw even in a crowded cabin."""
    for side in (-1,1):
        x=eye_x*side
        gaze='gazeR' if side>0 else 'gazeL'
        def white(u,v):
            w=2*u-1
            k=max(.01,1-w*w)
            return facepoint(x+15.2*w,k*((10.5 if woman else 9.75)*v-4.1)+side*w*.67,
                             2.8+3.1*k,.706+.317*k-.189*v,'lid')
        patch('white',5 if lod==1 else 3,1,white)
        def iris(u,v):
            w=2*u-1
            return facepoint(x+6.25*w,.9+(v-.5)*10.1*(1-.54*w*w),
                             6.64-.96*w*w,1.13-.32*v-.139*w*w,'lid' if lod==2 else gaze)
        patch('iris' if lod==1 else 'eyes',4 if lod==1 else 2,1,iris)
        if lod==1:
            def pupil(u,v):
                w=2*u-1
                return facepoint(x+3.74*w,.69+(v-.5)*8.41*(1-.5*w*w),7.58,1.,gaze)
            patch('eyes',3,1,pupil)
            patch('ivory',1,1,lambda u,v:facepoint(x+2.74*u-3,1.21+2.74*v,8.35,1.16,gaze))
        def lash(u,v):
            w=2*u-1
            k=max(.01,1-w*w)
            return facepoint(x+15.7*w,4.54*k+.76*side*w+v*1.71,3.43+3.54*k,.87,'lid')
        patch('brow',5 if lod==1 else 3,1,lash)
        def arch(u,v):
            k=sin(u*pi)
            h=11.4+(6.6 if woman else 3.8)*k+u*1.5+side*.37
            return facepoint((11.3+43*u)*side,h+(v-.21)*(5.6 if not woman else 4.3)*(.197+k),
                             3.88,.97+.25*abs(u-.42),'brows')
        patch('brow',4 if lod==1 else 3,1,arch,side<0)
        if lod==1:
            ring('ear',[(1.631,.009,.009,side*.084,.001,1,.83),
                        (1.662,.017,.019,side*.085,0),
                        (1.688,.011,.014,side*.087,.006,1,.96)],5)
        elif style not in ('special','guide','editor','town'):
            ring('ear',[(1.625,.008,.009,side*.084,.001,1,.75),
                        (1.664,.014,.017,side*.086,0),(1.691,.009,.009,side*.085,.005)],3)
        def nose(u,v):
            return facepoint((6+8*u)*side,-44+(v-.5)*2.87*sin(pi*u),2.27,.93)
        if lod==1 or style not in ('special','dps','officer'):
            patch('lipLine',3 if lod==1 else 2,1,nose,side<0)
    if style=='special':return
    def lips(u,v):
        k=sin(pi*u)
        y=-69.5+(v-.42)*(10.6 if woman else 8.86)*k+(1.54 if woman else -.98)*(1-k)
        return facepoint(48.7*(u-.5),y,4+.66*k,1.18-.31*v,'jaw',1.-v)
    def mouth_line(u,v):
        y=-69+(v-.5)*2.36*sin(pi*u)
        return facepoint(45*(u-.5),y,5.16,.94,'jaw',1.-v)
    patch('lips',6 if lod==1 else 4,1,lips)
    patch('ink',4,1,mouth_line)


def mouth():
    # Width, corner tilt, fullness and asymmetry in the closed expression.
    half,curve,fullness,lean={
        'hero':(27.84,-1.13,1.05,.94),'bride':(24.92,1.66,1.04,.38),
        'student':(24.78,1.34,1.069,-.93),'guide':(25.48,-.58,.93,.41),
        'coat':(23.96,.28,.84,.83),'town':(24.22,-1.47,.74,-.45),
        'owner':(27.14,-3.18,.92,-.82),'civilian':(23.92,-.77,.84,.37),
        'driver':(27.78,-1.91,.96,-1.12),'walker':(25.08,.41,1.03,-.39),
        'groom':(24.72,.92,1.12,.63),'pilot':(26.87,-1.1,.96,-.34),
        'pilotF':(25.31,.59,1.04,.46),'editor':(23.93,.77,.89,-.55),
        'commuter':(26.27,-1.64,.94,-.83),'retired':(25.69,-1.11,.82,-.73),
        'knitter':(23.96,.21,.76,.35),
    }.get(style,(24.7,-2.04,1.,.68))
    def tissue(u,section):
        i = 2*u-1
        x = i*half
        k = max(.01,1-i*i)
        line = -68.2 + curve*i*i + i*lean + .412*gauss(abs(i)-.29,.21) - .61*gauss(i,.166)
        line -= (.62 if woman else .93)*gauss(abs(i)-.71,.19)
        cut = 3.36*gauss(i,.73) + .73*gauss(abs(i)-.278,.16) - .71*gauss(i,.17)
        top = line+k**.79*fullness*(2.91+cut*.87 if woman else 2.43+.649*cut)
        bottom = line-k**1.09*fullness*(7.04 if woman else 6.03)
        gap = .526*k
        weight = (1-.21*abs(i)**2)*k**.62
        keys = [
            (bottom-.71,.03,weight,.998),
            (bottom+.913*k,2.43,weight,1.064),
            (mix(bottom,line,.52),3.89,weight,1.16),
            (line-gap*2,4.02,weight,.884),
            (line-gap*.52,3.33,weight,.751),
            (line-.04,3.39,0.,.85),
            (line+.726*k,4.04,0.,.793),
            (mix(top,line,.41),4.24,0.,.925),
            (top+.37,.19,0.,1.014)
        ]
        h,lift,w,shade = keys[section]
        lift = 1.42+(lift-1.42)*k**.57
        tint = shade*(.759+.241*k)
        return x,h,lift,w,(tint,tint*(.94+.062*k),tint*(.944+.088*k))
    for i,mat in enumerate(['lips','lips','lips','lipLine','ink','lipLine','lips','lips']):
        def layer(u,v):
            x,h,lift,w,shade = tissue(u,i+round(v))
            return facepoint(x,h,lift,shade,'jaw',w)
        patch(mat,20,1,layer)
    # A thin upper row of teeth becomes visible when the jaw drops.
    def smile(u,v):
        i = 2*u-1
        x,h,lift,w,_ = tissue(.5+i*.391,5)
        edge = .419-.012*cos(i*15)-.023*cos(i*8)
        enamel = (1.141-.213*v)*(1.-.56*i*i)-.072*gauss(sin(i*8.01),.248)
        return facepoint(x,h+.389+v*.18,lift+.062-.181*i*i,enamel,'jaw',edge*(1-v)*(1-i*i))
    patch('teeth',20,1,smile)
    def inner(u,v):
        i=2*u-1
        x,h,lift,w,_=tissue(.5+i*.436,5)
        weight=(.534+.411*(1-v)*sqrt(max(.0,1-i*i)))*(1-i*i)
        return facepoint(x,h-.093+v*.081,lift+1.043,.611+.404*v,'jaw',weight)
    patch('lipLine',13,1,inner)


def nose_detail():
    tip, flare, bend = nasal_shape
    for s in (-1,1):
        def nostril(u,v):
            k=max(.01,sin(u*pi))**.81
            x = s*flare*(5.28+9.21*u)+bend*.42
            height = -tip-8.74+.86*k+u*2.35+(v-.5)*3.76*k
            return facepoint(x,height,1.79,.891-.407*k+.091*cos(pi*v))
        patch('lipLine',8,2,nostril,s<0)


def details():
    rng = random.Random(11248+(4 if woman else 0))
    if style in ('hero','owner'):
        for i in range(2):
            def scar(u,v):
                k=.29+.71*sin(pi*u)
                x = (-44.4 if style=='hero' else 51) + (v-.5)*1.42*k+u*4+sin(u*pi*4)*.36
                return facepoint(x,12+u*20,.78,.928) if not i else facepoint(x+.98*k,12+u*20,.79,.92)
            patch('scar' if i==0 else 'ear',7,1,scar,True)
    if style=='civilian':
        for side in (-1,1):
            # Thin metal half-rims and earpieces, with clear open lenses.
            path = []
            for j in range(17):
                a = 2*pi*j/16
                x = (33 + 23*math.copysign(abs(cos(a))**.69,cos(a)))*side
                y = 12*math.copysign(abs(sin(a))**.65,sin(a))
                path.append((x*.001,1.674+.001*y,-.115+.014*(abs(x)/55)**2,.0014 if y>=0 else .0007))
            strand('aft',path,5)
            strand('aft',[(side*.056,1.678,-.101,.0015),(side*.071,1.68,-.08,.0013),
                           (side*.087,1.687,-.012,.0015),(side*.085,1.678,.009,.0018)],5,axis=(0,1,0))
        strand('aft',[(-.01,1.677,-.115,.0013),(0,1.68,-.115,.0011),(.01,1.677,-.115,.0013)],5)
    if age>.51 or style=='hero':
        for i in range(2):
            def furrow(u,v):
                x = (2*u-1)*(31-i*6)
                h = 31+i*6+sin(u*9+i)*.91
                return facepoint(x,h+v*(1.1 if older else .76)*sin(pi*u),1.032,.91 if older else 1.01)
            patch('ear',10,1,furrow)
    if style in ('bride','student'):
        for i in range(18):
            x = rng.choice([-1,1])*rng.uniform(22,56)
            h = rng.uniform(-26,-13)
            w=rng.uniform(.39,.82)
            patch('ear',4,1,lambda u,v:facepoint(x+(u-.5)*2*w,h+(v-.5)*1.86*w*sin(pi*u),.88,1.03))


def ear(side):
    x = temple(-7)*.969
    # One continuous pinna. The surface turns over the helix, then under
    # the lobe and back into the side of the skull. The concha is recessed.
    rings=[(.04,4.7,.52),(.24,5.7,.641),(.42,9.2,.861),(.59,8.,.763),
           (.72,7.36,.706),(.81,12.33,1.021),(.914,13.07,1.049),
           (1.,10.43,.929),(.972,5.47,.874),(.754,-3.85,.631)]
    prev=None
    for r, lift, tone in rings:
        row=[]
        for i in range(20):
            a=i*pi/10
            sy,sz=r*sin(a),r*cos(a)
            h=-18.24+30.7*sy
            z=4.57+16.47*sz*(1+.18*sy)+5.48*sy
            crest=2.06*gauss(sz-.42,.31)*gauss(sy+.09,.49)
            lobe=gauss(sy+.77,.28)
            v=lift+2.61*sy+4.17*sz + crest + lobe*(6.73-lift)*.393
            tint=tone+.11*crest+.19*lobe*(1-tone)-.132*gauss(sz+.28,.17)*gauss(sy+.083,.28)
            row.append(vertex(.001*(x+v)*side,eye_y+h*.001,z*.001,(1.02*tint,.901*tint,.846*tint)))
        if prev is None:
            face('skin',*(reversed(row) if side>0 else row))
        else:
            for i in range(20):
                points=[prev[i-1],prev[i],row[i],row[i-1]]
                face('skin',*(points if side>0 else reversed(points)))
        prev=row
    face('skin',*(row if side>0 else reversed(row)))
    def line(points):
        strand('skin',[((x+b)*.001*side,eye_y+h*.001,d*.001,r*.001,t)
              for b,h,d,r,t in points],5,.76,axis=(side,0,0))
    line([(9,-35,1,1,.76),(12,-27,8,2.1,.98),(14,-19,11,2.67,1.),
          (13,-12,9,2.43,.963),(12,-5,12,1.56,1.),(11,-1,12,.63,.79)])
    line([(14,-14,10,1.47,.981),(12,-10,6,1.66,1.014),(9,-8,3,.61,.834)])
    line([(7,-27,-6,2.,.84),(10,-23,-5,3.26,.95),(9,-17,-5,2.86,.952),(7,-14,-6,.41,.81)])
    if woman:
        ball('gold',side*(x+12)/1000,1.634,-.004,.0048,.0052,.0048,7)
        if style=='bride':
            strand('gold',[(side*(x+12)*.001,1.634,-.004,.0012),
                           (side*(x+12)*.001,1.617,-.004,.0008)],4)
            ball('ivory',side*(x+12)/1000,1.614,-.004,.0045,.0067,.0053,7)


def hairline(a):
    t = abs(a)
    if style=='hero':
        shape = [(0,54),(.27,57),(.61,62),(.807,53),(.91,39),(1.16,28),(1.22,17),
                 (1.266,-11),(1.33,-14),(1.41,-8),(1.52,11),(1.71,12),(1.95,-31),
                 (2.275,-54),(2.76,-62),(pi,-67)]
    elif style=='student':
        shape = [(0,57),(.24,58),(.52,55),(.78,45),(.997,38),(1.223,14),(1.27,2),
                 (1.37,7),(1.51,16),(1.72,22),(1.96,-37),(2.56,-58),(pi,-64)]
    elif style in ('driver','town','owner','retired','commuter'):
        shape = [(0,81),(.43,86),(.76,90),(1,45),(1.38,1),(1.67,19),(2,-39),(pi,-61)]
    elif woman:
        shape = [(0,58),(.43,62),(.72,48),(1.,40),(1.27,8),(1.49,14),
                 (1.72,22),(1.96,-37),(2.56,-58),(pi,-64)]
    else:
        shape = [(0,52),(.36,56),(.7,51),(.91,45),(1.07,30),(1.21,20),(1.35,-8),
                 (1.43,5),(1.71,19),(1.95,-26),(2.34,-49),(pi,-58)]
    crest=0
    if style=='pilotF':
        crest=9.14*gauss(a+.39,.51)-8.57*gauss(a-.72,.37)
    if style=='knitter':
        crest=13.4*gauss(t,.84)
    if style=='hero':
        crest=3.67*gauss(a+.59,.21)-2.36*gauss(a-.24,.26)
    if style=='student':
        crest=5.28*gauss(a+.28,.23)-4.28*gauss(a-.45,.26)
    return ramp(shape,t) + 1.63*sin(19*a+.83)+1.4*cos(11*a)+crest


def hair_point(a, f, extra=0):
    # The line of the temples is lower than the forehead. The back is tapered.
    volume = (8.2 if style=='student' else 13) if woman else (5 if style=='driver' else 7.5 if style=='hero' else 8)
    root = hairline(a)
    h = mix(root,122.,f)
    x = abs(temple(h))
    front,back = ramp(fronts,h),ramp(backs,h)
    z = (back-front)*.5
    sweep = (.211*math.tanh((a+.34)*3.1) if style=='student' else .12) if woman else -.18
    b = a + sweep*sin(f*pi)
    flare = (volume+extra)*(.35+.65*smooth(0,.35,f))
    if style=='hero':
        flare *= (.58+.42*smooth(.07,.49,f))
        flare += .46*sin(11*a+f*.9)*smooth(.18,.56,f)-.61*sin(17*a+2.6*f)*smooth(.2,.52,f)
        flare += 1.61*max(0.,-cos(a))*(1-smooth(.11,.47,f))
    w = x+flare
    d = (front+back)*.5 + flare
    u,v = w*sin(b), z-d*cos(b)
    if cos(b)>0:
        v = min(v,depth(u,h)-flare*.9)
    u *= 1-.64*smooth(.90,1,f)
    v += .005
    crest = 0.
    if style in ('hero','student'):
        crest = (5.74 if style=='hero' else 4.03)*smooth(.66,.993,f)
    return .001*u,eye_y+.001*(h+volume*f+crest),.001*v


def helmet():
    n=[24,10,7][lod]
    # Matte helmet, a band of goggles over the brow and a soft lower mask.
    ring('uniform',[(1.697,.106,.128,0,.001,1,.71),
                    (1.715,.115,.136,0,.003,1,1.04),
                    (1.757,.114,.132,0,.007,1,1.11),
                    (1.799,.096,.117,0,.009,1,1.04),
                    (1.831,.058,.081,0,.013,1,1.16),
                    (1.839,.025,.048,0,.011,1,.95)],n)
    ring('felt',[(1.533,.076,.085,0,.0,1,.72),
                 (1.557,.072,.113,0,-.013,.89,.86),
                 (1.606,.089,.129,0,-.012,.81,1.08),
                 (1.645,.094,.132,0,-.015,.82,.96),
                 (1.661,.092,.119,0,-.008,.86,.81)],n)
    if lod==2:return
    ring('rubber',[(1.714,.116,.137,0,.001,1,.79),
                (1.742,.117,.138,0,.002,1,1.06)],n)
    for k in (-1,1):
        tab('belt',k*.102,1.675,-.003,.041,.087,.089)
        tab('rubber',k*.042,1.729,-.131,.088,.044,.032)
        tab('lens',k*.043,1.73,-.148,.069,.032,.009)
        if lod:continue
        ball('rubber',k*.118,1.661,-.012,.013,.046,.039,10)
        ball('trim',k*.126,1.662,-.012,.011,.036,.031,10)
        tab('trim',k*.095,1.709,-.083,.022,.038,.053)
        tab('silver',k*.046,1.744,-.153,.048,.002,.003)
        for i in range(3):
            tab('rubber',k*.128,1.685-.013*i,-.029,.008,.006,.02)
    if not lod:
        tab('trim',0,1.782,-.116,.038,.059,.013)
        tab('rubber',0,1.778,-.124,.024,.034,.007)
        strand('belt',[(.113,1.657,-.031,.003),(.105,1.615,-.109,.003),
                        (.06,1.594,-.153,.003),(.025,1.596,-.148,.003)],6)
        ball('rubber',.027,1.596,-.151,.011,.007,.006,8)


def equipment():
    n=[20,9,7][lod]
    if style=='dps':
        for y in (1.009,1.204):
            w,d=(.179,.13) if y<1.1 else (.18,.129)
            ring('reflector',[(y,w,d,0,.002,.88,.79),(y+.04,w-.003,d-.001,0,.002,.88,1.)],n)
        if lod==2:return
        ribbon('jacket',[(.93,-.016,.016),(1.095,-.014,.014),(1.318,-.019,.019),
                        (1.452,-.081,.081),(1.49,-.072,.072)],.011)
        for k in (-1,1):
            strip('reflector',[(k*.101,1.247),(k*.117,1.34),(k*.122,1.431),(k*.093,1.466)],.049,.008)
        ribbon('uniform',[(1.297,-.143,.143),(1.392,-.143,.143)],.008,True)
        if lod:return
        # The white stencil on the back of a traffic uniform.
        def label(x,y,w,h):
            ribbon('ivory',[(y-h/2,x-w/2,x+w/2),(y+h/2,x-w/2,x+w/2)],.012,True,False)
        for x in (-.121,-.069,-.031,.025,.063):
            label(x,1.349,.011,.047)
        for x in (-.094,-.003,.091):
            label(x,1.374,.065,.01)
        label(-.094,1.325,.083,.012)
        label(.091,1.325,.065,.012)
        for x in (-.13,-.058):
            label(x,1.317,.009,.014)
        tab('gold',.093,1.343,-.141,.029,.038,.011)
        tab('rubber',-.099,1.356,-.145,.052,.082,.022)
        tab('lens',-.099,1.368,-.158,.039,.023,.005)
        tab('belt',-.116,1.426,-.144,.007,.066,.007)
        return
    ring('belt',[(.953,.195,.143,0,.006,.79,.78),(1.061,.193,.144,0,.003,.79,1.07),
                (1.24,.209,.154,0,.003,.78,.96),(1.347,.202,.16,0,.004,.8,1.06),
                (1.413,.155,.14,0,.002,.79,.93),(1.45,.117,.118,0,.002,.78,.79)],n)
    for k in (-1,1):
        tab('trim',k*.113,1.436,.008,.078,.073,.197)
    if lod==2:return
    tab('rubber',0,1.264,-.155,.26,.229,.036)
    tab('trim',0,1.297,.166,.218,.153,.028)
    for j in range(-1,2):
        tab('uniform',j*.085,1.112,-.154,.078,.174,.059)
        tab('trim',j*.085,1.159,-.185,.08,.063,.015)
    if lod:return
    for j in range(-1,2):
        tab('rubber',j*.085,1.105,-.188,.013,.098,.008)
        tab('silver',j*.085,1.135,-.195,.017,.013,.006)
    for i in range(3):
        for k in range(-1,2):
            tab('belt',.084*k,1.219+.034*i,-.177,.074,.022,.011)
            tab('belt',.064*k,1.216+.034*i,.185,.054,.022,.008)
    tab('silver',0,1.333,-.174,.116,.027,.014)
    tab('navy',0,1.331,-.182,.096,.016,.006)
    for k in (-1,1):
        tab('trim',k*.161,1.342,-.107,.046,.122,.056)
        tab('rubber',k*.161,1.361,-.137,.042,.022,.007)
        tab('belt',k*.176,.96,-.074,.089,.134,.072)



def spectacles():
    # Wine-red reading glasses, with no alpha surfaces over the eyes.
    for side in (-1,1):
        a,b = (24,16)
        path=[]
        count = 18 if not lod else 9
        for k in range(count+1):
            t=2*pi*k/count
            x=side*(33+a*math.copysign(abs(cos(t))**.81,cos(t)))
            y=-4+b*math.copysign(abs(sin(t))**.84,sin(t))
            path.append((x*.001,eye_y+.001*y,-.118+.017*(x/57)**2,
                         .00178 if y<-3 and not lod else .00248,1.+.21*sin(t)))
        strand('aft',path,5 if not lod else 3)
        if lod:
            strand('aft',[(side*.057,1.678,-.101,.0024),(side*.075,1.68,-.076,.0023),
                          (side*.091,1.682,-.004,.0021)],3,axis=(0,1,0))
            continue
        strand('aft',[(side*.057,1.678,-.101,.0024),(side*.069,1.676,-.086,.0023),
                    (side*.091,1.684,-.014,.0021),(side*.087,1.677,.013,.0024)],5,axis=(0,1,0))
        tab('brass',side*.058,1.677,-.101,.006,.003,.006)
    strand('aft',[(-.01,1.673,-.117,.0023),(0,1.678,-.119,.0024),(.01,1.673,-.117,.0023)],4 if not lod else 3)


def road_hair():
    rng=random.Random(631)
    count=[18,9,6][lod]
    if style=='retired':
        # The eight-panel cap curves down over the temples. The peak is
        # shorter and rounder than a police or sports cap.
        ring('felt',[(1.705,.096,.119,0,.002,1,.71),(1.72,.109,.131,0,.001,1,1.12),
                     (1.744,.115,.145,.004,-.009,1,1.02),(1.769,.104,.128,.004,.002,1,.89),
                     (1.803,.082,.097,.003,.025,1,1.17),(1.816,.033,.052,.002,.033,1,1.05)],count)
        ring('felt',[(1.71,.063,.059,0,-.082,.77,.71),(1.717,.081,.065,0,-.081,.77,1.1),
                     (1.724,.063,.041,0,-.069,.86,1.)],count)
        for side in (-1,1):
            def moustache(u,v):
                x=(1.61+27*u+.33*v)*side
                y=-53.2-u*12.6-2.4*sin(u*pi)+(.51-v)*(13-4*u)+side*.36
                return facepoint(x,y,4.35+3.1*sin(v*pi)*sin(u*pi),.85+.22*sin(pi*u)-v*.29)
            patch('hair',11 if not lod else 4,3 if not lod else 1,moustache,side>0)
            if not lod:
                for i in range(13):
                    x=(3+i*1.73)*side
                    def hair_tip(u,v):
                        t=x+side*(v*(4.47+sin(i*17))+u*.91)
                        y=-47.7-abs(x)*.379-(12+3*sin(i*.823))*v
                        return facepoint(t,y,4.67+2.6*sin(v*pi),.85+.29*sin(i*17)+.18*(1-v))
                    patch('hair',1,5,hair_tip,side>0)
        if lod:return
        for i in range(8):
            a=pi*(i+.22)/4
            strand('felt',[(.111*cos(a),1.724,.132*sin(a),.0025,.84),
                    (.116*cos(a)+.004,1.744,-.009+.145*sin(a),.0021,.93),
                    (.104*cos(a)+.004,1.77,.002+.129*sin(a),.0019,.89),
                    (.081*cos(a),1.804,.025+.097*sin(a),.0018,.9),
                    (.034*cos(a),1.816,.032+.052*sin(a),.0017,.92),
                    (.002*cos(a),1.817,.034,.0016,.85)],4,.76,(cos(a),.1,sin(a)))
        ball('felt',.002,1.82,.033,.008,.004,.008,7)
        ring('felt',[(1.703,.098,.12,0,.002,1,.74),
                     (1.711,.101,.126,0,.002,1,.87),(1.718,.103,.128,0,.002,1,1.03)],18)
        return
    if style=='knitter':
        if lod<2:spectacles()
        # Loosely coiled silver hair, held low behind the nape.
        ring('hair',[(1.556,.029,.021,0,.098,1,.81),
                    (1.579,.052,.043,0,.106,1,.88),
                    (1.625,.064,.057,0,.104,1,1.),
                    (1.706,.062,.047,0,.092,1,.92)],count)
        if not lod:
            for k in range(13):
                a=k*.483
                strand('hair',[(.063*cos(a+.51),1.68,.105+.052*sin(a+.51),.007,1.1),
                       (.062*cos(a),1.623,.107+.056*sin(a),.011,.92),
                       (.04*cos(a-.69),1.581,.106+.038*sin(a-.69),.011,.97),
                       (.009*cos(a-1.6),1.568,.11+.016*sin(a-1.6),.007,.82)],6,.71,(cos(a),-.46,sin(a)))
    if style=='pilotF':
        # Compact bun clear of the seat back and collar.
        ball('hair',0,1.693,.111,.064,.057,.058,count,.98)
        if not lod:
            for i in range(11):
                a=i*2*pi/11
                strand('hair',[(.041*cos(a+.22),1.71+.027*sin(a+.22),.106,.013,.93),
                       (.062*cos(a),1.694+.056*sin(a),.126,.013,1.03),
                       (.046*cos(a-.5),1.693+.046*sin(a-.5),.152,.012,1.28),
                       (.012*cos(a-1.),1.692+.006*sin(a-1.),.167,.007,.94)],6,.73)
    if style=='editor':
        # Tucked-under wavy bob with a shorter temple on the right.
        ring('hair',[(1.553,.052,.044,0,.073,.92,.79),(1.592,.096,.076,0,.072,.91,.92),
                    (1.66,.111,.083,0,.042,.98,1.06),(1.746,.085,.077,0,.046,1,.89)],count)
        for side in (-1,1):
            ring('hair',[(1.596+.021*side,.019,.027,.083*side,.034,1,.71),
                         (1.638,.026,.049,.091*side,.024,1,1.01),
                         (1.686,.026,.057,.086*side,.013,1,1.06),
                         (1.738,.011,.036,.076*side,-.014,1,.76)],max(5,count//2))
        if not lod:
            for side in (-1,1):
                for i in range(11):
                    t=i/10
                    lean=.69*sin(7*t)
                    z=.033+.144*(t-.5)
                    v=rng.uniform(.91,1.16)
                    path=[]
                    for k in range(11):
                        f=k/10
                        y=1.752-f*(.17+.037*t-.023*side+.015*lean)
                        x=(.069+.048*sin((.84*f+.02)*pi)+.008*sin(13*f+4*t)-.028*f**7)*side
                        r=.003+.011*sin(pi*f)**.69
                        path.append((x,y,z*(.88+.12*f)+.018*sin(4*f+t)-.011*f,r,v*(.941+.2*sin(pi*f))))
                    strand('hair',path,5,.72,(side,.12,.17))
    if style=='commuter':
        if lod==0:
            # Grey at the temples and a trimmed line following the jaw.
            for side in (-1,1):
                for i in range(15):
                    x=(.078+.002*sin(i))*side
                    z=-.043+.002*i
                    strand('hair',[(x,1.695,z,.0018,.94),(x,1.666,z+.002,.0028,.91),
                           (x*.976,1.647,z-.003,.0016,.8),(x*.95,1.63,z-.002,.00031,.67)],4,.72,(side,0,0))
                for i in range(32):
                    x=(i+.33)/32.
                    def stubble(u,v):
                        a=(1+x*48+u*.81-v*.94)*side
                        h=-94+13*x+9*x*x-6*v+6.*cos(i*13.4)
                        return facepoint(a,h,.88,1.42+.12*sin(i*11))
                    patch('hair',1,2,stubble,side>0)
        return
    crest = .0069 if style in ('pilot','hero','civilian') else .0113
    if lod==2:return
    # In a distant cabin a single row of swept locks still casts a readable
    # silhouette. The close tier adds roots, highlights and separate curls.
    n=21 if not lod else 6
    sweep=.591 if style=='pilotF' else -.34 if style in ('pilot','hero') else .272
    for i in range(n):
        seed=-1.41+2.82*(i+.42)/n
        center=max(.01,1-(seed/1.53)**2)
        depth=rng.uniform(.72,1.12)
        scale=crest*depth*center+.003
        color=rng.uniform(.84,1.18)
        offset=rng.uniform(-.061,.041)
        push=.045 if style in ('pilot','civilian','hero') else .052 if style=='knitter' else .113
        push+=rng.uniform(-.087,.053)
        if style=='pilotF':
            push*=.43+.64*seed
        if style=='knitter':
            sweep=.336*sin(seed*3.9)
        wave_offset=.0 if style=='pilot' else rng.uniform(-.81,.81)
        wave=.157 if style=='knitter' else .073
        def lock(u,v):
            across=2*u-1
            arc=sin(v*pi)
            t=seed+(.092 if not lod else .313)*across*(.48+.85*arc)+sweep*arc
            f=(v-(push*center+.039*cos(i*1.73))*(1-v)**3)
            t+=offset+wave*sin(6.81*v+i*.76+wave_offset)*arc
            p=.003+scale*(1.-.78*across**2)*(.17+.86*arc)
            x,y,z=hair_point(t,f,1000*p)
            return (x,y+p*(.39+.74*v),z-p*center*(1-v),color*(.92+.19*arc-.18*across**2))
        patch('hair',3 if not lod else 2,10 if not lod else 3,lock)
    if lod:return
    for s in (-1,1):
        for i in range(8):
            t=(1.15+.053*i)*s
            path=[]
            color=rng.uniform(.89,1.16)
            for k in range(6):
                f=.08*k-.016
                x,y,z=hair_point(t+.169*s*f,f,1.5)
                r=.0027+.003*sin(f*6) if woman else .00065+.00046*sin(f*6)
                path.append((x,y+.002,z,r,color))
            strand('hair' if woman or i%3 else 'brow',path,4,.79,(s,.06,-.164))


def bob(rng):
    # A continuous bent sheet protects the silhouette in profile. The outer
    # locks curl in under the jaw and turn as they rise into the side part.
    widths = [(0,.077),(.062,.092),(.159,.102),(.296,.106),(.437,.105),(.649,.1),
              (.769,.091),(.881,.074),(.953,.046),(1.,.017)]
    depths = [(0,.093),(.13,.104),(.356,.109),(.596,.112),(.72,.113),
              (.817,.106),(.914,.083),(.971,.051),(1.,.018)]
    def cut(u,v,extra=0.,luma=1.):
        a = mix(.992,2*pi-1.068,u)
        side = sin(a)
        back = -cos(a)
        bias = side*.011 + .006*sin(4*a+v*1.83)
        end = .009*gauss(a-3.,1.16)-.008*side+.003*sin(11*a+.53)
        angle = a + .061*sin(7.*v+a) - .086*side*(1-v)**3
        angle += .087*side*smooth(.0,.48,v)*smooth(1.,.7,v)+.088*sin(v*4.76+a)
        wave = .002*sin(a*22.+v*3.1)+.0019*cos(a*8.27+v*7.33)
        w = ramp(widths,v)+wave+extra
        d = ramp(depths,v)+wave+extra
        x = w*sin(angle)+bias*.21-.011*smooth(.68,1.,v)
        y = mix(1.558+end,1.81,v)+.0023*cos(5.3*a+v*5)
        z = .021-d*cos(angle)-.008*side+.0034*sin(a*5.+v*7)
        z += .015*back*smooth(.92,.56,v)+.014*(1-v)**4
        value = (.74+.31*sin(pi*clamp(v))+.051*sin(18*a+v*6)+.06*cos(11*a+v*8))
        return x,y,z,luma*value
    start=len(seg['v'])
    patch('hair',47,17,cut)
    for i in range(len(seg['v'])-start):
        seg['flow'][start+i]=(.054+.87*(i%48)/47.,.017+.43*(i//48)/17.)
    # The inward-facing surface is visible from the front under the jaw.
    # It joins the side locks at both temples and curls around the nape.
    def inner(u,v):
        x,y,z,c=cut(u,v)
        k=.29*smooth(.77,.35,v)*smooth(.0,.117,min(u,1-u))
        return x*(1-k),y+.009*k,z*(1-k),.766*c
    patch('hair',22,9,inner,True)
    for k in (0.,1.):
        def edge(u,v):
            x,y,z,c=cut(k,v)
            return x*(1-u*.117),y,z+.0056*u,.831*c
        patch('hair',2,14,edge,k==0.)
    for i in range(32):
        u=(i+.28)/31.6
        drop=rng.uniform(-.069,.016)
        width=rng.uniform(.017,.041)
        turn=rng.uniform(-.088,.088)
        hue=rng.uniform(.96,1.31)
        phase=rng.random()*pi*2
        def lock(v,t):
            across=2*v-1
            arc=sin(t*pi)
            a=u+width*across*(.24+.76*arc**.72)
            a+=.021*sin(phase+6.382*t)+turn*t*t
            f=mix(drop,.987,t)+.032*across*across*(1-t)**3
            push=(.0028+.0047*arc+.0017*sin(phase+11*t))*(1.-.7*across*across)
            x,y,z,c=cut(a,f,push,hue)
            return x,y,z,c*(1-.117*across*across+.052*sin(t*9.2+phase))
        patch('hair',3,11,lock)
    for side in (-1,1):
        for i in range(5):
            phase=rng.random()*pi*2
            u=i*.008
            drop=rng.uniform(-.092,.039)
            def wisp(v,t):
                a=u+.0062*(v-.5)*t+.019*cos(phase+t*8.43)
                x,y,z,c=cut(a if side>0 else 1-a,mix(drop,.881,t),.0082*(1-t),1.26)
                return x,y,z-.007,c
            patch('hair',1,12,wisp,side<0)
    # The fringe grows from the same forehead, with a left-hand part and
    # alternating broad and narrow locks. The lower edge remains tapered.
    for i in range(25):
        a=2.86*i/24-1.43
        width=rng.uniform(.084,.218)
        hue=rng.uniform(.95,1.26)
        phase=rng.random()*pi*2
        gap=gauss(a+.41,.193)
        turn=math.tanh((a+.41)*4.84)
        drop=.19*gap-.16*gauss(a-.61,.59)+rng.uniform(-.069,.026)
        def fringe(v,t):
            across=2*v-1
            f=mix(drop,.999,t)+.067*across*across*(1-t)**2
            arc=sin(t*pi)**.77
            angle=a-.408*turn*arc+width*across*(.077+.97*arc)+.046*sin(phase+t*6.28)
            extra=(1.68+9.97*arc)*(1.-.69*across*across)
            x,y,z=hair_point(angle,f,extra)
            y+=(.012*arc+.0031*sin(t*6.51+phase)*arc)*(1.-.63*across*across)
            return x,y,z,hue*(.86+.234*arc-.167*across*across+.017*cos(phase))
        patch('hair',3,11,fringe)


def street_hair():
    rng = random.Random(3781)
    n = [23,9,6][lod]
    if style=='walker':
        ring('felt',[(1.679,.096,.119,0,.002,1,.76),(1.717,.101,.121,0,.004,1,.87),
                     (1.783,.093,.11,.001,.011,1,1.05),(1.811,.071,.089,.009,.023,1,1.08),
                     (1.832,.036,.051,.014,.042,1,.94),(1.839,.01,.018,.019,.052,1,.85)],n)
        ring('felt',[(1.678,.096,.12,0,.004,1,.89),(1.686,.105,.127,0,.003,1,1.03),
                     (1.724,.102,.127,0,.004,1,1.16),(1.731,.099,.12,0,.005,1,.89)],n)
        if lod==0:
            for j in range(32):
                a=j*pi/16
                path=[]
                for x,y,z,d,t in [(106,1687,128,3.8,.85),(105,1702,128,3.4,1.13),
                                   (103,1719,128,3.2,1.08),(102,1727,126,2.4,.91)]:
                    path.append((x*.001*cos(a),.001*y,.004+.001*z*sin(a),d*.001,t))
                strand('felt',path,5,.71,(cos(a),.06,sin(a)))
            tab('bag',-.029,1.707,-.127,.026,.023,.005)
            tab('ivory',-.029,1.705,-.131,.016,.006,.003)
        return
    if style=='town':
        ring('felt',[(1.684,.099,.119,0,.007,1,.77),(1.716,.121,.137,.012,.009,1,1.11),
                     (1.751,.131,.149,.019,.01,1,.92),(1.799,.109,.13,.021,.017,1,1.16),
                     (1.819,.065,.096,.018,.009,1,.93),(1.824,.023,.045,.009,.015,1,.93)],n)
        ring('felt',[(1.687,.101,.122,0,.008,1,.86),(1.702,.115,.133,.003,.008,1,1.18)],n,caps=False)
        if lod==0:
            ball('felt',.011,1.828,.018,.013,.012,.015,8)
            for i in range(12):
                a=i*pi/6
                strand('felt',[(.004+.109*cos(a),1.704,.008+.131*sin(a),.0025,1.02),
                    (.019+.13*cos(a),1.751,.01+.149*sin(a),.0025,.91),
                    (.021+.109*cos(a),1.8,.017+.13*sin(a),.0023,.96),
                    (.018+.065*cos(a),1.819,.009+.096*sin(a),.0018,1.1),
                    (.011+.009*cos(a),1.824,.018+.022*sin(a),.001,.97)],4,.7,(cos(a),.1,sin(a)))
            for side in (-1,1):
                for i in range(8):
                    ang=i*1.25
                    ball('hair',side*(.089-.002*i),1.683-i*.009,.019+.009*cos(ang),
                         .012+.005*sin(ang),.013,.018,6,1.01+.13*cos(ang))
                path=[]
                for i in range(17):
                    t=i*pi/8
                    x=side*(.033+.022*cos(t))
                    path.append((x,1.674+.016*sin(t),-.113+.017*(x/.06)**2,.00115))
                strand('brass',path,5)
                strand('brass',[(side*.055,1.674,-.098,.0013),(side*.071,1.679,-.071,.0014),
                            (side*.091,1.684,-.014,.0013),(side*.089,1.676,.013,.0016)],5,axis=(0,1,0))
            strand('brass',[(-.012,1.678,-.114,.0013),(0,1.682,-.116,.0012),(.012,1.678,-.114,.0013)],5)
            ball('gold',.075,1.728,-.115,.009,.009,.011,8)
        return
    if style=='guide':
        if not lod:return bob(rng)
        # A side-parted bob turns under the jaw. Back and side clumps are
        # modelled separately so low tiers also have a clean silhouette.
        ring('hair',[(1.531,.067,.041,0,.073,.88,.71),
                     (1.563,.108,.073,0,.071,.9,1.),
                     (1.635,.114,.085,0,.051,.9,1.03),
                     (1.721,.093,.088,0,.039,1,.97),(1.761,.073,.064,0,.036,1,.87)],n)
        for k in (-1,1):
            ring('hair',[(1.566,.013,.035,k*.087,.006,1,.76),
                         (1.60,.022,.048,k*.091,.002,1,.94),
                         (1.693,.022,.061,k*.089,-.002,1,1.03),
                         (1.731,.023,.042,k*.076,-.023,1,1.)],max(6,n//2))
        if lod:return
    if style=='student':
        # Tied-up hair with a loose strand on either cheek.
        ring('hair',[(1.522,.009,.01,.024,.169,1,.68),
                     (1.551,.027,.029,.019,.167,1,.83),
                     (1.569,.041,.046,.026,.172,1,.9),
                     (1.627,.048,.045,.009,.167,1,1.04),
                     (1.724,.039,.037,.001,.135,1,1.03),
                     (1.758,.015,.022,.001,.128,1,.97)],max(6,n//2))
        ball('hair',0,1.756,.128,.045,.033,.039,8 if not lod else 5)
        if lod:return
        ring('jacket',[(1.699,.039,.037,.002,.145,1,.71),
                       (1.702,.044,.042,.002,.145,1,.96),
                       (1.711,.045,.041,.002,.142,1,1.17),
                       (1.718,.043,.039,.002,.138,1,.88),
                       (1.721,.038,.036,.002,.137,1,.74)],16)
        ring('stripe',[(1.709,.0454,.0413,.002,.143),
                       (1.712,.0454,.0413,.002,.142)],16,caps=False)
        for i in range(18):
            a=i*pi/9+rng.uniform(-.041,.039)
            x=cos(a)
            z=sin(a)
            c=.974+rng.uniform(-.17,.23)
            tip = rng.uniform(-.011,.023)
            strand('hair',[(.022*x,1.747,.13+.028*z,.009,c*.86),
                         (.032*x,1.689,.153+.031*z,.009,c*1.2),
                         (.007+.043*x,1.634,.166+.043*z,.011,c*1.22),
                         (.025+.041*x,1.573,.171+.046*z,.009,c),
                         (.021+.024*x,1.549,.17+.03*z,.006,c*.91),
                         (.018+.03*x,1.523+tip*.61,.164+.027*z,.004,c*.93),
                         (.011+.027*x,1.506-.013*x+tip,.162+.021*z,.0005,c*.85)],5,.7)
        for i in [-1,1]:
            for j in range(4):
                length = (.145 if i>0 else .117)*rng.uniform(.84,1.07)
                root = .061+rng.uniform(-.012,.013)
                width = [.004,.0028,.00153,.00077][j]
                phase = rng.uniform(.349,1.59)
                path=[]
                for k in range(12):
                    f=k/11
                    x = mix(root,.078,smooth(.0,.32,f))-.008*smooth(.37,1.,f)
                    x += .0045*sin(f*8.46+phase)+.00126*(j-1.6)
                    y = 1.748-length*f
                    z = -.056+.011*sin(5.43*f+phase)-.00194*j
                    r = width*(.061+.94*(sin(f*pi)**.65))
                    path.append((i*x,y,z,r,1.023+.216*sin(phase*4+f*3.13)))
                strand('hair',path,5,.67,(i*.52,-.26,-1.))
            ball('gold',i*.085,1.626,-.005,.003,.006,.003,7)
        root_wisps(rng,True)
        crown(rng,True)
        return
    if style=='owner' and not lod:
        for i in range(26):
            a=1.36*(i/12.5-1)
            path=[]
            for j in range(9):
                f=.015+j*.121
                x,y,z=hair_point(a+.29*sin(f*pi),f,1.97)
                path.append((x,y+.001,z,.0005+.006*sin(f*pi)**.65,1.09+.18*cos(i)))
            strand('hair',path,5,.71,(sin(a),.37,-cos(a)))
        for k in [-1,1]:
            for i in range(12):
                a=(1.07+.039*i)*k
                strand('silver',[(*hair_point(a+.11*j*k,j*.057,1.42),.00054+.00027*sin(j),.69)
                    for j in range(6)],4,.84,(k,.16,-.07))



def root_wisps(rng, student):
    """Broken edge of a cropped nape or a pulled-back hairline.

    Every strip starts at the scalp and turns back under the next clump.
    No material needs alpha blending in the taxi or in a changing mirror.
    """
    count = 65 if student else 94
    for i in range(count):
        root = (2*(i+rng.random())/count-1)*(1.417 if student else pi)
        rear = abs(root)>1.77
        fall = rng.uniform(.009,.051) * (.79 if not rear else .8)
        width = rng.uniform(.009,.034)
        reach = rng.uniform(.104,.281)
        turn = .016+rng.random()*.066
        direction = math.tanh((root+.27)*3.58) if student else -.77+.4*sin(6*root)
        luma = rng.uniform(1.,1.4)
        def lock(u,v):
            p = root+direction*turn*sin(v*1.711)+width*(u-.5)*(.21+v)
            x,y,z = hair_point(p,reach*v-fall,1.29+1.12*sin(pi*v))
            return x,y,z,luma*(.94+.14*v)
        patch('hair',1,3,lock)


def crown(rng, student=False):
    """Three staggered rows. Each clump has a curved cross-section and
    its own strand coordinates. A handful of hooks lift off the silhouette.
    """
    for row,count in enumerate((21,16,10) if student else (22,17,11)):
        for i in range(count):
            a = (2*(i+.33)/count-1)*(1.475-.188*row)+rng.uniform(-.041,.039)
            center = gauss(a-.04,1.21)
            turn = math.tanh((a+.313)*3.86) if student else -.83+.5*sin(a*2.7+.3)
            split = gauss(a+.353,.157) if student else gauss(a-.716,.205)
            start = -.021+.092*split+.061*(1-center)+[0.,.062,.269][row]+rng.uniform(-.072,.075)
            end = min(.997,start+.78+.097*row+rng.uniform(-.061,.12))
            crest = (.0037+.0054*center+.00037*row)*rng.uniform(.72,1.14)
            c = (.036+.076*(1-.18*row))*rng.uniform(.82,1.19)
            turn *= ((.21 if student else .267)+rng.random()*.157)*(.33+.67*smooth(1.33,.68,abs(a)))
            phase = rng.random()*pi*2
            luma = rng.uniform(.91,1.21)
            def clump(u,v):
                w = u*2-1
                t = start+(end-start)*v
                wave = max(.001,sin(v*pi))**.61
                width = (.14+.86*wave)*(.98+.23*sin(phase+v*5.4))
                angle = a+w*c*width+turn*sin(v*pi*.82)+.046*sin(v*6.92+phase)
                edge = .24+.76*(1-w*w)
                t += (.074 if not student else .039)*w*w*(1-v)**3
                # Re-parameterise from the starting height so locks don't
                # zigzag as they cross the hairline above the temples.
                base = hairline(angle)
                h = mix(mix(base,hairline(a),.77),122.,t)
                t = clamp((h-base)/(122.-base),-.047,.999)
                fade = smooth(.997,.695,t)
                f = (crest+.0008*sin(phase+v*11))*wave*edge*fade
                x,y,z = hair_point(angle,t,1.29)
                top = smooth(.02,.91,t)
                x += f*(sin(angle)*(1-top)+turn*.69)
                z -= (f*cos(angle)*(1-top)+center*(.002 if student else .0067)*wave)*fade
                y += .00025+f*(.36+1.04*top)+.00097*row*wave*fade
                tint = (.84+.22*edge)*(.83+.25*wave+.071*sin(v*6.44+phase))*luma
                return x,y,z,tint
            patch('hair',3,8,clump)
            if row!=2 and i%2==0:
                # Individual wisps catch grazing light in the fringe.
                def tip(u,v):
                    x,y,z,tint=clump(.59+(u-.5)*.117,v)
                    extra=.0015*sin(v*pi)**.84
                    return x+.00093,y+extra,z-extra,tint*1.22
                patch('hair',1,8,tip)


def short_crop():
    rng = random.Random(9714)
    root_wisps(rng,False)
    crown(rng)
    # The sides are shorter than the crest. Sweep them into a low crown
    # swirl and break up the silhouette at the nape, the main gameplay view.
    for i in range(24):
        a = (i+.24)/24*(2*pi-2.29)+1.159
        if a>pi:a-=2*pi
        reach = rng.uniform(.83,1.11)
        loose = rng.uniform(.67,1.41)
        shift = rng.uniform(-.067,.03)
        luma = rng.uniform(1.,1.29)
        def channel(u,v):
            w = 2*u-1
            f = min(.996,shift+reach*v)
            curve = sin(v*5.7+shift*11)
            angle = a + .127*w*(1-.67*v)+.116*sin(v*2)+shift*curve
            wave = sin(v*pi)**.77
            relief = (1-w*w)*loose*(.54+wave+.61*curve)
            x,y,z=hair_point(angle,f,1.35+relief)
            value = luma*(.96+.103*curve+.32*(1-v)**4-.16*w*w)
            return x,y+.0014*relief,z,value
        patch('hair',2,7,channel)


def hair():
    rng = random.Random(1992+len(style))
    steps = [62 if style=='hero' else 48,18,8][lod]
    levels = [11 if style=='hero' else 9,5,3][lod]
    prev = None
    for j in range(levels+1):
        f = j/levels
        row = []
        for i in range(steps):
            a = (2*i/steps-1)*pi
            shade = (.77+.35*f + .08*cos(4*a+5*f))
            if style=='hero':
                fade=smooth(1.01,1.43,abs(a))*(1-smooth(0,.37,f))
                shade += fade*(.993+.233*sin(39*a+f))
                shade += .053*sin(22*a-f*3.1)
            elif not woman:
                shade += (1-f)**2*(.68 if style!='driver' else .94)
            fullness = 0
            if lod and style in ('groom','civilian','hero','student','owner'):
                fullness=2.79*smooth(1.47,.78,abs(a))*sin(pi*f)
                shade*=.963+.116*sin(a*12+4.41*f)
            if lod==0 and style in ('groom','civilian'):
                fullness = (4.11 if style!='civilian' else 3.4)*smooth(1.61,.71,abs(a))*sin(pi*f)
            hx,hy,hz=hair_point(a,f,fullness)
            row.append(vertex(hx,hy+.0014*fullness,hz,shade))
            if not lod:
                seg['flow'][row[-1]] = (.015+.971*i/steps,.011+.444*f)
        if prev:
            for i in range(steps):
                face('hair',prev[i-1],row[i-1],row[i],prev[i])
        else:
            face('hair',*row)
        prev = row
    face('hair',*reversed(prev))
    if style in ('pilot','pilotF','commuter','editor','retired','knitter'):
        road_hair()
        return
    if style in ('walker','town','guide','student','owner'):
        start=len(seg['v'])
        street_hair()
        if style in ('walker','town'):
            for i in range(start,len(seg['v'])):
                x,y,z=seg['v'][i]
                if style=='town' and i>=start+8*[23,9,6][lod] and y<1.694:continue
                factor=(1-smooth(1.737,1.846,y))*smooth(.044,-.111,z)
                seg['v'][i]=(x,y+(.032 if style=='town' else .029)*factor,z)
            if style=='town' and lod==1:
                spectacles()
        return
    if style=='hero' and not lod:
        short_crop()
        return
    if style=='special':
        helmet()
        return
    if style in ('officer','dps'):
        ring('uniform',[(1.708,.094,.113,0,.005),(1.735,.095,.117,0,.004),
             (1.78,.111,.134,0,-.006),(1.796,.096,.112,0,-.002),(1.81,.061,.071,0,.006)],12 if lod else 20)
        ring('stripe',[(1.725,.096,.119,0,.005),(1.73,.097,.12,0,.005)],12 if lod else 20)
        ring('rubber',[(1.692,.068,.071,0,-.084),(1.699,.074,.073,0,-.085),
             (1.719,.078,.051,0,-.065)],12 if lod else 18)
        if lod<2:
            ball('gold',0,1.75,-.125,.012,.014,.006,8)
            tab('red',0,1.749,-.131,.006,.014,.001)
        return
    if woman:
        if style=='bride':
            ball('hair',.004,1.727,.124,.065,.060,.064,10 if not lod else 6)
        else:
            ring('hair',[(1.492,.082,.037,0,.075),(1.521,.096,.071,0,.067),
                         (1.622,.108,.087,0,.062),(1.70,.094,.09,0,.051),(1.751,.078,.059,0,.057)],
                         16 if not lod else 8)
    elif style not in ['driver','officer'] and lod:
        if style=='civilian' and lod==1:
            spectacles()
        if lod==1:
            road_hair()
        else:
            ring('hair',[(1.759,.074,.083,0,-.015),(1.782,.081,.102,.008,-.013),
                         (1.806,.049,.074,.014,-.011),(1.818,.027,.037,.014,.001)],6)
    if lod:
        return
    for i in range(64 if woman else 34):
        a = (2*i/(64 if woman else 34)-1)*pi
        if style=='driver' or (not woman and abs(a)<1):
            continue
        shade = (1.07 if style=='bride' else 1.18)+rng.uniform(-.19,.15)
        points = []
        for j in range(7):
            f = .015+j*.144
            w = (.00045 if j in (0,6) else rng.uniform(.0028,.0068)) if woman else (.00038 if not j else .0012)
            points.append((*hair_point(a+.082*sin(f*pi),f,1.39),w,shade+rng.uniform(-.24,.24)))
        strand('hair',points,4,.63,(sin(a),.31,-cos(a)))
    if style=='bride':
        for i in range(9):
            a = 2*pi*i/9
            strand('hair',[(.004+.052*cos(a+t),1.724+.046*sin(a+t),.121+.045*cos(t*1.6),
                         .012+.004*cos(3*t),1.22+.24*cos(a+t)) for t in (0,.48,.96,1.44,1.92)],5,.84)
        for i in range(6):
            ball('pearl',.072-i*.006,1.748+i*.004,.083+.012*i,.004,.004,.004,6)
    if woman:
        for i in (-1,1):
            side = i*.001
            for j in range(4):
                lr = side*(1-.015*j)
                strand('hair',[(lr*61,1.754,-.051,.004,1.18),(lr*79,1.723,-.03,.007,1.27),
                    (lr*88,1.684,-.026,.0055,1.35),(lr*(86+j),1.652,-.021,.0037,1.18),
                    (lr*(82+j),1.616-j*.005,-.033,.0018,1.1),(lr*(76+j),1.601-j*.006,-.03,.0004,.95)],4,.72)
            if style=='coat':
                for j in range(6):
                    a = j*.16
                    strand('hair',[(side*93,1.727,-.012+.073*a,.012,1.35),
                        (side*(91+8*cos(a*3)),1.631,.042+.064*a,.014,1.25),
                        (side*(101-12*a),1.558,.03+.091*a,.015,1.31),
                        (side*(96-17*a),1.519,.025+.069*a,.009,1.13),
                        (side*(79-12*a),1.503-.011*a,.017+.057*a,.002,.87)],6,.61)
        return
    if style=='driver':
        return
    # Swept crop. Each lock grows from the curved scalp, with a different
    # width, crown, parting and twist. A fine layer catches the rim light.
    direction = {'civilian':.73,'groom':.91}[style]
    count = 24
    for i in range(count):
        a = (2*(i+.33)/count-1)*1.23 + rng.uniform(-.021,.021)
        center = 1-(a/1.26)**2
        f0 = rng.uniform(-.117,.067)*center
        flared = smooth(.0,.68,a*direction)
        f0 += .106*flared
        offset = (.13+.29*center)*direction
        flow = rng.uniform(-.125,.105)
        angle = rng.uniform(-1.3,1.3)
        w = rng.uniform(.066,.133)
        height = rng.uniform(.0058,.012)+.005*flared
        if style=='civilian':
            height *= .56
            f0 = .09+.04*rng.uniform(-1,1)
            offset *= 1.21
        if style=='groom':
            offset *= .53
            height *= .77
        luma = rng.uniform(.9,1.21)
        def lock(u,v,fine=False):
            u = 2*u-1.
            taper = (.11+.89*smooth(0,.23,v))*(1-.46*v)
            if fine:
                u = .09*u-.27
            t = f0+(1-f0)*v
            sweep = offset*(sin(pi*v*.79)+.13*center)
            p = a+sweep+flow*sin(v*5.3+angle)*center
            p += u*w*taper
            t += .089*u*u*(1-v)**3
            x,y,z = hair_point(p,t)
            wave = max(.08,sin(pi*v))**.81
            crest = (.27+.73*max(0.,1-u*u))*(1+.11*u)
            push = (height*wave+.0047*(1-v)**3)*crest+.0006
            if fine:
                push += .00081
            phase = smooth(0.,.913,v)
            x += push*sin(p)*(1.-phase)
            z -= push*cos(p)*(1.-phase)+center*.0061*wave
            y += push*(.16+1.12*phase)+.004*flared
            tint = (.79+.23*crest)*(.89+.25*wave-.17*v)*luma
            return x,y,z,tint*(1.15 if fine else 1.)
        patch('hair',4,12,lock)
        if i%2==0 and style=='groom':
            patch('hair',1,10,lambda u,v:lock(u,v,True))


def head(with_hair=True,stubble=None):
    global face_width, jaw_width, eye_x, nose, beard_strength, age, older, stern, nasal_shape
    face_width,jaw_width,eye_x,nose,beard_strength = {
        'bride':(.95,-.094,31,.81,0),
        'coat':(1.015,-.036,32,.92,0),
        'hero':(.995,.011,32.9,.934,.664),
        'civilian':(.982,.01,31.9,1.04,.16),
        'groom':(.98,-.024,31.6,.96,.29),
        'driver':(1.024,.086,33.,1.09,.73),
        'officer':(1.015,.034,32.7,1.02,.16),
        'dps':(.984,.038,32.,1.061,.47),
        'special':(1.006,.016,32.7,1.018,.16),
        'owner':(1.008,.057,32.26,1.077,.74),
        'walker':(.973,-.026,32.2,.947,.57),
        'town':(1.006,.032,31.72,.967,0),
        'guide':(.998,-.024,32,.921,0),
        'student':(.934,-.089,31.25,.871,0),
        'pilot':(.979,.026,31.9,1.036,.49),
        'pilotF':(.97,-.019,31.62,.873,0),
        'commuter':(1.017,.067,33.05,1.062,.83),
        'editor':(.982,-.045,31.3,.941,0),
        'retired':(1.013,.051,32.15,1.14,.28),
        'knitter':(.989,.034,31.42,1.034,0),
    }[style]
    age = 1.23 if style in ('retired','knitter') else 1. if style in ('town','civilian') else (
          .42 if style in ('pilot','pilotF') else .65 if style in ('coat','driver','owner','editor','commuter') else 0.)
    older = age > 0.
    stern = style in ['hero','officer','driver','owner','guide','dps','special','pilot']
    # Height of the tip measured from the eyes, lateral scale and asymmetry.
    nasal_shape = {
        'hero':(36.4,1.068,-1.31),'student':(34.85,.917,.88),'guide':(36.8,.989,-.37),
        'civilian':(38.88,1.04,-.74),'bride':(35.64,.961,-.65),'groom':(36.27,.982,1.16),
        'owner':(38.74,1.096,1.24),'walker':(36.81,.982,.69),'driver':(39.16,1.092,-1.34),
        'retired':(39.48,1.064,.49),'knitter':(38.13,1.032,-.83),
    }.get(style, (36.2,.976,.57) if woman else (37.94,1.036,-.74))
    if stubble is not None:
        beard_strength = stubble
    part('head',[0,1.556,.009])
    skin()
    if lod==0:
        for s in (-1,1):
            eye(s)
            ear(s)
        mouth()
        nose_detail()
        details()
    else:
        small_face()
    if with_hair:
        hair()


def drape(a,y,rear,hero):
    side = abs(a)
    shoulder = gauss(y-1.339,.105)
    lower = gauss(y-1.065,.104)
    v = y + a*.038
    bend = .009*gauss(v-.996,.024)-.011*gauss(v-1.014,.016)
    bend += .011*gauss(y-1.074+.06*a,.032) - .009*gauss(y-1.105+.052*a,.024)
    bend -= .009*gauss(y-1.18-.108*abs(a),.019)*side
    bend += .008*gauss(y-1.212-.11*abs(a),.023)*side
    bend += .006*sin(13*a+y*4.6)*(lower+.26*shoulder)
    bend -= .004*cos(a*24+y*4)*lower
    bend += .004*sin(14*a-y*9)*shoulder
    # Folds hang unevenly between the shoulder blades.
    bend += .008*sin(a*12-y*2.7)*gauss(y-1.231,.162)*rear
    bend += .007*cos(a*8+y*2.5)*gauss(y-1.356,.126)*rear
    bend += .006*gauss(y-1.334+abs(a-.17)*.061,.014)*rear
    bend -= .011*gauss(y-1.305+abs(a-.12)*.064,.018)*rear
    bend += .006*gauss(y-1.168-.032*a,.031)*rear
    bend -= .006*gauss(y-1.144-.052*a,.018)*rear
    bend -= .014*gauss(y-1.225+abs(a)*.134,.019)*rear
    if not hero:return .26*bend*rear
    # The leather carries its weight vertically between the shoulder blades.
    # The smaller diagonal creases meet the armhole and the waistband.
    yoke = gauss(y-1.383,.08)
    blades = gauss(y-1.253,.149)
    waist = gauss(y-1.086,.11)
    v = y-.063*a-.024*sin(a*4.29)
    tension = .007*gauss(a+.39-.38*(y-1.07),.13)*blades
    tension -= .009*gauss(a+.51-.43*(y-1.07),.096)*blades
    tension += .009*gauss(a-.38+.74*(y-1.08),.17)*blades
    tension -= .009*gauss(a-.56+.76*(y-1.08),.087)*blades
    tension += .008*gauss(a-.22,.34)*yoke
    tension += .007*sin(a*19+2.7*y)*waist
    tension -= .007*gauss(v-1.085,.017)*gauss(a+.09,.577)
    tension += .009*gauss(v-1.05,.024)*gauss(a+.13,.59)
    tension -= .011*gauss(y-1.175-.17*(a+.58),.014)*gauss(a+.6,.275)
    tension -= .009*gauss(y-1.161+.29*(a-.43),.014)*gauss(a-.513,.344)
    tension -= .008*gauss(y-.947-.047*abs(a),.019)
    tension += .008*gauss(y-.994-.037*abs(a),.031)
    return bend*(.37+.106*rear)+tension*rear



def chest_at(x,y,ahead=.0,back=False):
    """Project tailoring onto the same torso profiles as the clothing."""
    def sample(index):
        return ramp([(p[0],p[index]) for p in torso], y)
    w,d,z,power = sample(1),sample(2),sample(4),sample(5)
    dx = clamp(abs(x)/w)
    if not lod and style=='hero':
        for _ in range(2):
            angle = math.copysign(dx**(1/power),x)
            rear = smooth(-.3,.7,sqrt(max(0,1-angle**2))) if back else 0
            stretch = drape(angle,y,rear,True)*smooth(.922,.94,y)*smooth(1.495,1.477,y)
            dx = clamp(abs(x)/(w+stretch))
        d += stretch
    f = max(.001,1-dx**(2/power))**(power*.5)
    return z + (1 if back else -1)*(d*f+ahead)


def ribbon(mat, rows, rise=.003, rear=False, fade=True):
    """Rows are y, left edge and right edge of a strip, bottom to top."""
    controls = []
    spread = max(b-a for _,a,b,*extra in rows)
    if lod==1 and not rear:
        # A long straight chord across the curved chest clips in and out
        # of the low-detail jacket. Follow the same transverse profiles.
        rise+=.004
    for i, row in enumerate(rows):
        if i and (not lod or lod==1 and spread>.067):
            y1,a1,b1,*_ = rows[i-1]
            y2,a2,b2,*_ = row
            for y,*_ in torso:
                if y1<y<y2:
                    t = (y-y1)/(y2-y1)
                    controls.append((y,mix(a1,a2,t),mix(b1,b2,t)))
        controls.append(row)
    count = (3 if spread>.068 else 1) if lod else (7 if spread>.054 else 2)
    prev = None
    for y,a,b,*extra in controls:
        layer = extra[0] if extra else rise
        row = []
        for j in range(count+1):
            t = j/count
            x = mix(a,b,t)
            color = .89+.17*sin(pi*t) if fade else 1.
            if mat=='skin':
                color *= 1-.26*smooth(1.43,1.495,y)
            row.append(vertex(x,y,chest_at(x,y,layer,rear),color))
        if prev:
            for i in range(count):
                f = [prev[i],row[i],row[i+1],prev[i+1]]
                face(mat,*(reversed(f) if rear else f))
        prev = row


def strip(mat, controls, width, rise=.005, rear=False, fade=True):
    ribbon(mat, [(y,x-width/2,x+width/2) for x,y in controls], rise, rear, fade)


def line_between(x1,y1,x2,y2,n=6):
    return [(mix(x1,x2,i/n),mix(y1,y2,i/n)) for i in range(n+1)]


def button(mat,x,y,r,ahead=.006):
    z = chest_at(x,y,ahead)
    if not lod:
        ball(mat,x,y,z,r,r,.0032,6)
    else:
        tab(mat,x,y,z,1.8*r,1.8*r,.004)


def rose(x,y):
    z = chest_at(x,y,.017)
    strand('leaf',[(x-.007,y-.057,z,.002),(x,y,z,.003)],5)
    for dx,dy in [(-1.,1),(1.6,.6),(-1.5,-1.05)]:
        strand('leaf',[(x,y-.006,z,.002),(x+.012*dx,y+.009*dy,z,.008),(x+.022*dx,y+.021*dy,z,.0006)],5,.52)
    for i in range(5):
        a=i*pi*.4
        ball('rose',x+.011*sin(a),y+.011*cos(a),z-.005,.011,.011,.007,6,.86+.13*cos(a))
    ball('red',x,y,z-.013,.012,.012,.006,6,1.2)


def garment(mat,rows,n,kind,s=1):
    """Asymmetric folds at stress points in the cut. Inset lines and wear
    share the garment's topology, so shadows follow the bent arms and knees.
    """
    if lod:
        ring(mat,rows,n)
        return
    hero = style=='hero'
    uvs = []
    step = (.0155 if kind!='back' else .0135) if hero else .026
    for i,control in enumerate(rows):
        if i:
            prev = rows[i-1]
            count = math.ceil((control[0]-prev[0])/step)
            for k in range(1,count):
                uvs.append(tuple(mix(a,b,k/count) for a,b in zip(prev,control)))
        uvs.append(control)

    prev = None
    for y,width,depth,x,z,power,shade in uvs:
        row = []
        for j in range(n):
            angle = j/n*2*pi
            ax,az = cos(angle),sin(angle)
            a,b = ax*s,az
            dx,dz = math.copysign(abs(ax)**power,ax),math.copysign(abs(az)**power,az)
            stretch = 0.
            color = shade
            asym = .004*s
            if kind=='back':
                rear = smooth(-.3,.7,b)
                side = abs(a)
                stretch = drape(a,y,rear,hero)
                if hero:
                    color = mix(color,.981,.597*rear)
                color *= 1-.209*side-.181*gauss(y-1.421,.089)*rear
                if hero:
                    color *= 1-.13*gauss(y-1.272-.13*a,.029)*rear*abs(a)
                    color *= 1+.067*gauss(y-1.33,.17)*rear-.08*gauss(y-1.142,.1)*rear
                if rear>.2:
                    color *= 1+.07*gauss(y-1.271,.105)-.082*gauss(y-1.398,.068)
            elif kind in ('fore','arm'):
                v = y+asym
                stretch = .007*sin(v*88+3*b+a)*gauss(v-1.155,.109)
                stretch += .004*sin(v*107+a*5+b)*gauss(v-.939,.103)
                stretch -= .006*gauss(v-1.239+b*.024,.012)
                stretch += .005*gauss(v-1.265+b*.028,.026)
                stretch -= .007*gauss(v-1.089+b*.046,.016)
                stretch += .006*gauss(v-1.073+b*.054,.021)
                stretch += .004*cos(a*11-y*11)*gauss(v-1.34,.077)
                color *= .99+.09*a-.097*gauss(y-1.135,.045)
                if not hero:
                    # Bias the wrinkles towards the crook of the elbow and
                    # keep the cap of the sleeve smooth under the armhole.
                    stretch *= .48 + .32*smooth(.42,-.49,b)
                    crease = y-1.135+.056*b+.027*a
                    stretch += .008*gauss(crease+.037,.026)-.004*gauss(crease,.021)
                    stretch -= .003*cos(9*a+10*b+y*16)*gauss(y-1.133,.118)
                    color *= .97-.073*gauss(y-1.147+.04*a-.06*b,.012)
                    color *= 1+.06*gauss(y-1.136-.033*a+.048*b,.021)
                if hero:
                    stretch *= .734
                    crease=v-1.151-.031*a+.04*b
                    stretch += .0064*gauss(crease+.038,.023)-.005*gauss(crease+.012,.018)
                    color *= 1-.114*gauss(crease+.012,.021)
                    stretch += .005*gauss(v-1.273+.078*b+.046*a,.02)
                    stretch -= .006*gauss(v-1.294+.078*b+.046*a,.018)
                    stretch += .0048*gauss(v-1.022+.046*a-.054*b,.019)
                    stretch -= .0064*gauss(v-1.046+.036*a-.044*b,.016)
                    stretch -= .0051*gauss(v-.911+.031*a-.026*b,.016)
                    stretch += .0043*gauss(v-.929+.031*a-.026*b,.013)
                    color *= .954-.108*gauss(a+.91,.29)+.081*gauss(v-1.4,.052)
                    color *= .971-.108*gauss(v-1.144,.026)
            elif kind=='thigh':
                v = y + b*.014 + a*.035+asym
                stretch = .008*gauss(v-.632,.024)-.007*gauss(v-.654,.012)
                stretch += .006*sin(72*v+1.3*a)*gauss(y-.544,.075)
                stretch -= .008*gauss(y-.739+b*.014-a*.043,.022)
                stretch += .006*gauss(y-.697+b*.015-a*.035,.02)
                stretch += .003*sin(4*angle+v*9)*gauss(y-.72,.135)
                color *= .96+.13*gauss(y-.685,.076)+.09*gauss(y-.522,.045)-.19*gauss(y-.862,.07)
                if hero:
                    color *= 1-.11*gauss(a+1,.45)+.064*gauss(y-.812,.055)
                    color *= 1+.176*gauss(y-.641,.082)*max(0,b)
                    stretch += .009*sin(y*60+2*a)*gauss(y-.544,.07)*max(.0,b)
            else:
                v = y+asym+a*.032
                stretch = .009*gauss(v-.188,.024)-.011*gauss(v-.215,.02)
                stretch -= .008*gauss(y-.263-.043*a+.015*b,.02)
                stretch += .006*sin(80*v+2*b)*gauss(y-.427,.057)
                stretch += .004*cos(5*angle+.7*y)*gauss(y-.314,.107)
                stretch += .007*gauss(v-.462,.017)-.008*gauss(v-.475,.013)
                color *= 1.01+.075*gauss(y-.331,.136)-.16*gauss(y-.119,.04)
                if hero:
                    stretch += .009*gauss(y-.169-.025*a,.023)-.004*gauss(y-.222-.021*a,.019)
                    color *= 1-.11*gauss(y-.218,.023)-.07*gauss(y-.152,.069)
            if kind in ('thigh','shin'):
                joint=smooth(.0,.046,abs(y-.489))
                stretch*=joint*(.72 if hero and kind=='thigh' else 1.)
                color=mix(.95+.059*a, color, joint)
            if not hero:
                stretch *= .48
            # Both sections of the sleeve and trouser leg share the same
            # perimeter and weights at the joint. Keep these joins open.
            if kind!='arm':
                stretch *= smooth(uvs[0][0],uvs[0][0]+.018,y)
            if kind!='fore':
                stretch *= smooth(uvs[-1][0],uvs[-1][0]-.018,y)
            color *= 1+clamp(stretch*(15 if hero else 19),-.32,.19)
            row.append(vertex(x+(width+stretch)*dx,y,z+(depth+stretch)*dz,color))
        if prev is None:
            if kind not in ('arm','thigh'):face(mat,*row)
        else:
            for j in range(n):
                face(mat,prev[j-1],row[j-1],row[j],prev[j])
        prev = row
    if kind not in ('fore','shin'):face(mat,*reversed(prev))


def bomber_back():
    # Yoke, waistband and welt pockets. Flat seams follow the rest-space shader.
    ring('liner',[(.886,.175,.132,0,.004,.84,.72),(.893,.182,.137,0,.005,.83,.98),
                 (.9,.183,.139,0,.006,.83,1.06),(.918,.18,.14,0,.006,.82,.98),
                 (.927,.184,.141,0,.006,.83,.82),(.946,.18,.13,0,.006,.85,.58)],24)
    ring('belt',[(.921,.175,.132,0,.006,.84,.69),(.93,.188,.144,0,.005,.84,.92),
                 (.937,.193,.145,0,.004,.84,1.13),(.951,.194,.146,0,.004,.84,.931),
                 (.967,.196,.146,0,.005,.84,1.06),(.982,.198,.145,0,.006,.83,.788),
                 (.991,.188,.139,0,.006,.83,.74)],24)
    for s in (-1,1):
        for j in (0,1):
            strip('belt' if j==0 else 'trim',[(s*.111,1.),(s*.142,1.097),(s*.147,1.119)],
                  .018 if j==0 else .003,.005+.001*j)
    strip('zip',[(0,.931),(0,1.03),(0,1.09),(0,1.171)],.004,.012)
    z=chest_at(0.,1.161,.016)
    tab('zip',0.,1.161,z,.012,.014,.006)
    tab('brass',.002,1.146,z-.005,.009,.023,.003,-.002)


def bomber_hood():
    # Side height, centre height, width, reach from neck and ambient shade.
    # Fold all the way over the raised rim and return to the collar as one
    # piece. Offsetting the layers breaks up the otherwise parallel folds.
    folds=[
        (1.435,1.442,.101,.091,.53),
        (1.448,1.416,.129,.114,.68),
        (1.456,1.423,.134,.139,.82),
        (1.462,1.438,.141,.161,1.073),
        (1.471,1.454,.139,.159,.918),
        (1.48,1.467,.135,.149,.691),
        (1.487,1.476,.131,.148,.614),
        (1.496,1.483,.136,.164,.846),
        (1.509,1.506,.137,.175,1.066),
        (1.518,1.52,.136,.173,1.026),
        (1.531,1.538,.132,.155,.98),
        (1.538,1.547,.124,.153,.713),
        (1.543,1.553,.129,.157,.96),
        (1.553,1.565,.129,.154,1.113),
        (1.557,1.571,.121,.143,1.026),
        (1.554,1.579,.112,.128,.939),
        (1.539,1.587,.094,.094,.727),
        (1.528,1.559,.081,.072,.59),
        (1.481,1.461,.089,.073,.526),
    ]
    rings=[]
    for i,(side,centre,width,depth,shade) in enumerate(folds):
        row=[]
        for j in range(31):
            theta=(j/30-.5)*pi
            u,v=sin(theta),cos(theta)
            part=gauss(i-8,4.2)
            rolled=gauss(i-13.4,1.92)
            stretch=.005*sin(theta*5.+.17*i) + .0021*cos(theta*10.-.17*i)
            y=mix(side,centre,v**1.28)
            y+=.016*u*part+.011*cos(2.42*theta)*rolled
            y+=stretch-.021*gauss(u+.31,.39)*part
            y=1.521+.847*(y-1.521)+.009*gauss(u-.52,.46)*part
            # The free centre of the hood drops under its own weight.
            sag=gauss(i-5,6.1)*gauss(u+.08,.55)
            pinch=gauss(u+.44-(i-8)*.026,.156)*gauss(i-8,5.1)
            y-=.039*sag+.007*pinch
            x=width*u*(1.021+.019*part) + v*(.012*part-.007*rolled)
            z=.014+v*depth+stretch*(.37+part*.73)+.0035*gauss(u+.08,.34)
            z-=.009*pinch+.003*sag
            tint=shade*(.946+stretch*8.15+.088*v-.14*gauss(u-.864,.144)-.174*pinch)
            row.append(vertex(x,y,z,tint))
        rings.append(row)
    for i,row in enumerate(rings):
        prev=rings[i-1]
        for j in range(1,len(row)):
            face('shirt' if i<16 else 'liner',prev[j-1],prev[j],row[j],row[j-1])
    face('shirt',*(row[0] for row in rings))
    face('shirt',*(row[-1] for row in reversed(rings)))
    # The front of a loose sweatshirt hangs in a V. Follow the
    # clavicle and turn both facings under just behind the drawcord.
    neck=[
        (1.424,.076,.084,.013,.62),
        (1.449,.102,.107,.008,.87),
        (1.463,.111,.112,.011,1.01),
        (1.479,.108,.107,.017,.83),
        (1.491,.115,.118,.008,1.14),
        (1.51,.114,.111,.008,.96),
        (1.523,.11,.105,.011,.83),
        (1.532,.111,.108,.012,1.18),
        (1.538,.102,.104,.012,1.09),
        (1.528,.096,.096,.009,.71),
        (1.5,.072,.077,.006,.56),
        (1.439,.056,.055,.006,.44),
    ]
    n=36
    rings=[]
    for i,(high,width,depth,offset,occlusion) in enumerate(neck):
        row=[]
        for j in range(n):
            angle=2*pi*j/n
            u,v=cos(angle),sin(angle)
            front=max(0.,-v)
            drape=front**2.95
            reach=gauss(i-7,4.1)
            crease=gauss(u+.35-.036*i,.125)*front
            corner=gauss(u-.59+.021*i,.23)*front
            h=high-.061*drape*(.54+.46*reach)+.012*u*front-.009*crease+.006*corner
            h+=.004*sin(angle*4.8+.27*i)*front
            x=width*u+.007*front*sin(h*12.7)
            z=offset+depth*v-.024*drape+.016*crease*reach-.007*corner
            shade=occlusion*(1-.186*crease+.08*corner-.162*front*(1-reach))
            row.append(vertex(x,h,z,shade))
        rings.append(row)
    for i,row in enumerate(rings):
        prev=rings[i-1]
        for j in range(n):
            face('shirt' if i<9 else 'liner',prev[j-1],row[j-1],row[j],prev[j])



def hood_profile():
    # Thick fleece facing rolled into the neck, with a dark opening on top.
    n = 20 if not lod else 9
    ring('shirt',[(1.407,.044,.024,0,.124,.94,.51),(1.422,.101,.038,0,.124,.86,.73),
                 (1.445,.145,.041,0,.111,.91,1.02),(1.482,.141,.064,0,.086,.92,.84),
                 (1.508,.138,.085,0,.069,.94,.72),(1.536,.113,.084,0,.056,.95,.83),
                 (1.551,.089,.073,0,.047,.95,.73)],n)
    ring('shirt',[(1.46,.096,.094,0,.009,.93,.76),(1.493,.114,.11,0,.01,1.,1.05),
                  (1.518,.109,.104,0,.013,1.,.98),(1.536,.092,.084,0,.015,1.,.65)],n)
    if lod:
        return
    for layer in range(3):
        path = []
        for j in range(19):
            u = 2*j/18-1
            r = 1-u*u
            x = .126*u
            y = 1.507+.006*layer-(.094-.031*layer)*r+.004*sin(8*u+layer*.71)
            z = .031 + (.134-.001*layer)*sqrt(r)
            path.append((x,y,z,(.013+layer*.001)*(.47+.53*smooth(1,.79,abs(u))),.88+.2*cos(6*u+layer*.65)))
        strand('shirt',path,8,.95,(0,.2,1.),True)
    for s in [-1,1]:
        strand('shirt',[(s*.112,1.489,.021,.009),
                       (s*.126,1.525,.096,.017),
                       (s*.09,1.514,.143,.016),
                       (s*.035,1.498,.159,.014),
                       (-s*.038,1.49,.156,.009)],8,.9,(0,.4,1.),True)
        strand('liner',[(s*.107,1.521,.084,.012),
                       (s*.072,1.525,.128,.014),
                       (s*.021,1.517,.147,.011),
                       (-s*.039,1.514,.143,.01)],8,.94,(0,.7,1.),True)


def folded_hood():
    if style=='hero' and not lod:
        bomber_hood()
        return
    first = len(seg['v'])
    hood_profile()
    if style=='hero':
        # The hood is a rolled layer over the shoulders, with a folded
        # channel between the lining and the outer rim.
        for i in range(first,len(seg['v'])):
            x,y,z = seg['v'][i]
            y += (.035+.021*smooth(1.52,1.4,y)+.005*x/.14)*smooth(.037,.123,z)
            x *= 1.-.106*smooth(.104,.147,abs(x))*smooth(1.437,1.466,y)
            y -= .006*smooth(.094,.14,abs(x))
            z -= .004*smooth(.093,.14,z)
            seg['v'][i] = tuple(round(v,4) for v in (x,y,z))


def boots(x,s):
    # Broad forefoot with a rounded heel and a rubber tread. Lugs alternate
    # along both sides of the sole, including the raised rear heel pad.
    ring('soles',[(.012,.062,.138,x,-.055,.73,.78),(.022,.067,.14,x,-.053,.69,.97),
                  (.041,.067,.141,x,-.053,.68,1.01),(.052,.065,.141,x,-.053,.69,.76)],18)
    ring('shoe',[(.044,.065,.14,x,-.053,.72,.69),(.056,.067,.142,x,-.053,.73,1.19),
                 (.064,.066,.139,x,-.052,.73,.77),(.078,.06,.134,x,-.05,.72,1.19),
                 (.088,.059,.127,x,-.043,.76,1.07),(.113,.058,.096,x,-.017,.9,.91),
                 (.144,.052,.059,x,-.009,.94,.74),(.155,.048,.053,x,-.003,.95,.93)],18)
    for i in range(10):
        z = -.172+i*.025
        w = .051 if i==0 else (.058 if i in (1,9) else .064)
        for k in [-1,1]:
            tab('soles',x+k*(w-.016),.011,z,.034,.02,.018,0,.003*k)
        for k in (-1,1):
            tab('rubber',x+.011*k,.01,z-.004+.002*k,.016,.016,.017,0,.004*k)
    tab('rubber',x,.075,.082,.048,.045,.009)
    tab('trim',x,.098,.079,.014,.042,.005)
    for i in range(5):
        h = .096+i*.009
        z = -.131+i*.012
        for k in [-1,1]:
            ball('brass',x+.033*k,h,z,.0037,.0037,.0037,5,.67)
            strand('soles',[(x+k*.033,h,z,.0025),(x,h+.007,z-.001,.003),
                           (x-k*.033,h+.01,z+.011,.0026)],4)


def hoodie():
    folded_hood()
    ribbon('shirt',[(1.157,-.006,.006),(1.234,-.048,.043),(1.319,-.061,.067),
                    (1.39,-.07,.08),(1.45,-.099,.088),(1.495,-.079,.077)],.006)
    for s in [-1,1]:
        pts = [(s*.016,1.158),(s*.047,1.234),(s*.064,1.319),(s*.079,1.39),
               (s*.094,1.447),(s*.09,1.484)]
        strip('belt',pts,.035,.01)
        strip('zip',[(x-.015*s,y) for x,y in pts],.0042,.012)
        strip('liner',[(x+.015*s,y) for x,y in pts],.005,.014)
        collar = [(s*.076,1.373,-.119,.009,.79),(s*.087,1.431,-.107,.018,.92),
                  (s*.101,1.472,-.070,.023,1.06),(s*.114,1.486,-.021,.021,1.113),
                  (s*.124,1.495,.035,.021,1.01),(s*.121,1.479,.089,.02,.816)]
        strand('belt',collar,6 if lod else 10,.39,(s*.8,.15,-.66))
        if not lod:
            string = [(s*.043,1.307 if s>0 else 1.338),(s*.041,1.364),(s*.047,1.397),
                      (s*.043,1.424),(s*.039,1.451),(s*.041,1.462+s*.006)]
            strip('pearl',string,.0042,.016)
            x,y = string[0]
            tab('zip',x,y,chest_at(x,y,.017),.006,.016,.005)
            x,y = string[-1]
            button('brass',x,y,.006,.014)
            # One stamped fastening instead of a line of floating studs.
            x,y=s*.098,1.412
            tab('brass',x,y,chest_at(x,y,.007),.006,.007,.002)
    if lod: strip('zip',[(0,.945),(0,1.03),(0,1.09),(0,1.171)],.004,.008)


def suit():
    # Lapels, shirt and tie follow the fitted shape through the shoulders.
    front = 'ivory' if style in ['groom','bride'] else 'liner'
    lapel = 'pearl' if style=='bride' else ('navy' if style=='groom' else 'jacket')
    ribbon(front,[(1.164,-.003,.003),(1.25,-.041,.041),(1.317,-.062,.062),
             (1.397,-.078,.078),(1.451,-.095,.095),(1.484,-.074,.074),(1.495,-.066,.066)],.006)
    for s in [-1,1]:
        edge = [(1.149,.003,.004),(1.24,.036,.068),(1.317,.054,.096),
                (1.398,.071,.133),(1.421,.078,.112),(1.451,.087,.134),(1.484,.065,.104)]
        if not lod and style=='groom':
            edge = [(1.144,.001,.006),(1.231,.031,.064),(1.31,.052,.095),
                    (1.384,.068,.134),(1.412,.078,.147),(1.43,.079,.119),
                    (1.431,.079,.141),(1.468,.076,.109),(1.49,.059,.089)]
        ribbon(lapel,[(y,*sorted([s*a,s*b])) for y,a,b in edge],.011)
        if not lod:
            strip('trim' if style!='bride' else 'ivory',[(s*a,y) for y,a,b in edge],.0018,.013)
            if style=='groom':
                strip('liner',[(s*b,y) for y,a,b in edge],.0026,.014)
        if style=='groom':
            edge = [(1.425,.036,.042),(1.468,.012,.074),(1.49,.008,.072),(1.517,.032,.058)]
            ribbon('ivory',[(y,*sorted([s*a,s*b])) for y,a,b in edge],.016)
    if style=='groom':
        ring('ivory',[(1.448,.088,.087,0,.006),(1.483,.078,.08,0,.011),
                      (1.521,.067,.071,0,.011)],16 if not lod else 10)
        ribbon('stripe',[(1.206,-.001,.001),(1.237,-.028,.028),(1.339,-.02,.022),
                         (1.419,-.013,.014),(1.456,-.012,.012),(1.477,-.014,.016)],.019)
        if not lod:
            ring('stripe',[(1.461,.013,.008,0,-.106,.84,.83),(1.466,.017,.011,0,-.108,.82,.92),
                 (1.486,.024,.013,0,-.094,.82,1.05),(1.493,.021,.012,0,-.089,.82,1.17),
                 (1.501,.014,.009,0,-.077,.89,.83)],12)
        else:
            ribbon('stripe',[(1.461,-.011,.012),(1.492,-.021,.021)],.022)
        z = chest_at(0,1.319,.02)
        tab('silver',0,1.319,z,.044,.006,.005)
    if style=='bride':
        ribbon('skin',[(1.398,-.003,.003),(1.444,-.049,.049),(1.47,-.058,.058),
                       (1.495,-.053,.053)],.011)
        for j in range(13 if not lod else 7):
            x = -.064 + j*(.128/(12 if not lod else 6))
            y = 1.41+.065*(x/.064)**2
            button('pearl',x,y,.005 if abs(x)>.01 else .007,.014)
        if not lod:
            rose(-.106,1.362)
    if style=='groom' and not lod:
        with attachment('personal'):
            rose(-.12,1.367)
    if style=='civilian':
        ring('liner',[(1.406,.107,.081,0,.01,1,.66),(1.471,.101,.094,0,0),
                          (1.508,.089,.092,0,.001),(1.531,.079,.077,0,.01)],14 if not lod else 8)
    for i in range(3):
        if style=='bride' and i==1:
            continue
        button('gold' if style=='bride' else 'belt',.017,1.009+i*.072,.008)


def scarf():
    # The shoulder carries the wrap at the back. Across the front one end
    # runs under the lower fold then drops along a line of brass fasteners.
    n=31
    prev=None
    for j in range(14):
        v=j/13
        row=[]
        for i in range(n):
            angle=2*pi*i/n
            a,b=cos(angle),sin(angle)
            front=smooth(.56,-.44,b)
            sag=.084*front*gauss(a+.076,.683)
            tilt=.018*a*(.26+front)*sin(v*3.79+.85)
            bottom=1.462-sag+tilt
            top=1.538+.006*sin(4*angle+v*1.1)
            y=mix(bottom,top,v)
            f=v+.156*a*front+.04*cos(3*angle+v*8)
            groove=.006*sin(f*12.35)+.0023*cos(f*16+angle*5)
            brim=.11+.011*sin(v*pi)-.024*v-.024*v**8-.017*(1-v)**6
            dx=brim+groove
            dz=dx+front*(.048-.056*v**4)
            x=a*dx-.006*sin(v*4)
            z=b*dz-.012*front*(1-v)
            value=.69+.39*max(.001,sin(v*pi))**.45+.127*sin(f*12.35+.59)+.041*cos(3*angle)
            row.append(vertex(x,y,z,value))
        if prev is not None:
            for i in range(n):
                face('rose' if j in (2,9) else 'red',prev[i-1],row[i-1],row[i],prev[i])
        prev=row
    face('red',*reversed(prev))
    def tail(u,v):
        x=.043+.011*cos(5.9*v+.7)+(.088+.011*sin(4.*v))*(u-.5)
        y=1.14+.313*v+.013*(u-.5)+.004*cos(6.7*u+v*3.1)
        bend=.012+.007*sin(u*12.+.8+v*5)
        z=chest_at(x,y,bend+.009)
        return x,y,z,.95+.14*sin(12*u+v*5)-.179*v**3
    patch('red',10,16,tail)
    for i in range(13):
        x,y,z,c=tail((i+.5)/13,0.)
        dy=.023+.005*sin(4*i)
        strand('red' if i%4 else 'rose',[(x,y,z,.0028,c),
          (x+.001,y-dy*.61,z-.002,.0024),(x-.002,y-dy,z-.003,.0011)],4)
    for s in (-1,1):
        a,b=sorted([.142*s,.085*s])
        ribbon('liner',[(1.267,.54*a,.54*b),(1.392,a,b),(1.414,a*.9,b*.92),(1.457,a,b)],.008)
    # A softly boxed cross-body bag. A flap sits in front of the gusset.
    ring('bag',[(.995,.051,.026,.148,-.125,.61,.77),(1.01,.066,.034,.148,-.125,.59,.9),
        (1.078,.07,.036,.148,-.124,.52,1.),(1.13,.065,.028,.147,-.122,.49,.93),
        (1.148,.06,.021,.146,-.113,.49,.78)],16)
    ring('bag',[(1.065,.047,.003,.149,-.166,.66,.85),(1.076,.064,.006,.149,-.163,.58,1.14),
        (1.131,.064,.012,.149,-.151,.54,1.09),(1.149,.058,.021,.147,-.13,.57,.97)],14)
    tab('brass',.149,1.071,-.17,.022,.018,.006)
    tab('belt',.149,1.07,-.173,.011,.007,.003)
    tab('brass',.145,1.147,-.126,.027,.014,.025)


def longcoat():
    n = 24 if not lod else 10
    if style=='bride':
        # The dress ends below the knee. The coat is cinched with a red sash.
        ring('ivory',[(.42,.258,.186,0,.001,.89,.86),(.476,.251,.179,0,.002,.84,.98),
                      (.685,.224,.151,0,0,.89,.8)],n)
        ring('stripe',[(1.047,.157,.128,0,.006,.8,.82),(1.067,.154,.123,0,.005,.83,1.1),
                       (1.095,.15,.117,0,.005,.83,.94)],n)
        x,y,z = .083,1.07,-.109
        ball('red',x,y,z,.021,.022,.018,8)
        for s in [-1,1]:
            strand('stripe',[(x,y,z-.015,.004),(x+s*.032,y+.011,z-.008,.019),
                             (x+s*.049,y+.015,z,.025),(x+s*.027,y-.006,z+.008,.017),
                             (x,y,z,.005)],7,.38)
            tab('stripe',x+s*.022,.932,-.138,.033,.252,.007,-s*.022,.03)
        if not lod:
            for j in range(-4,5):
                x = .055*j
                strand('pearl',[(x,.426,-.19+.078*(x/.225)**2,.007,.94),
                    (x*.98,.555,-.17+.081*(x/.225)**2,.004,1.06),
                    (x*.93,.655,-.157+.07*(x/.225)**2,.002,.87)],4,.68)
    else:
        for s in [-1,1]:
            for j in range(3):
                button('brass',s*.037,1.021+j*.088,.009,.012)
        strip('bag',line_between(.142,1.15,.137,1.451),.021,.009)
        if not lod:
            scarf()
            return
        ring('red',[(1.399,.117,.144,0,-.013,.88,.57),
              (1.438,.123,.149,0,-.013,.82,1.03),(1.485,.121,.121,0,-.012,.88,.95),
              (1.516,.093,.092,0,-.004,1.,1.)],n)
        strip('red',[(.062,1.171),(.042,1.299),(.049,1.361),(.052,1.427)],.081,.018)
        strip('rose',[(.086,1.171),(.066,1.299),(.073,1.36),(.076,1.417)],.007,.021)
        tab('bag',.14,1.078,-.127,.128,.139,.067)
        tab('brass',.14,1.105,-.162,.018,.011,.004)


def workwear():
    ring('jacket',[(1.437,.102,.107,0,.004,.91,.76),(1.474,.096,.092,0,.005,.94,1.12),
                   (1.509,.081,.081,0,.008,.94,1.18),(1.519,.076,.078,0,.008,.92,1.3)],14 if not lod else 8)
    if style=='officer':
        for s in [-1,1]:
            tab('liner',.094*s,1.311,-.123,.081,.071,.014)
            tab('belt',.094*s,1.337,-.133,.085,.023,.009)
            button('silver',.094*s,1.333,.004,.023)
            strip('belt',[(s*.041,1.414),(s*.072,1.468),(s*.076,1.492)],.034,.009)
        ring('rubber',[(.936,.18,.137,0,.008,.83),(.988,.18,.131,0,.009,.83)],14 if not lod else 8)
        tab('silver',0,.958,-.13,.052,.031,.009)
        tab('belt',.134,.932,-.087,.089,.142,.054)
        tab('uniform',.134,.972,-.117,.089,.036,.008)
        tab('gold',.093,1.378,-.126,.052,.014,.006)
        for s in [-1,1]:
            tab('stripe',s*.149,1.439,-.054,.067,.013,.081)
        if not lod:
            for x in [-.025,0,.025]:
                tab('reflector',x,1.339,.138,.016,.035,.008)
    if style=='driver':
        ribbon('jacket',[(.924,-.014,.014),(1.126,-.016,.016),(1.315,-.017,.017),
                         (1.41,-.059,.059),(1.469,-.088,.088),(1.495,-.062,.062)],.005)
        for s in [-1,1]:
            for rear in [False,True]:
                strip('reflector',[(s*.09,.955),(s*.081,1.119),(s*.092,1.26),
                       (s*.106,1.376),(s*.11,1.466)],.049,.006,rear)
        for y in [1.01,1.222]:
            for rear in (False,True):
                for s in (-1,1):
                    edge = sorted([s*.015,s*.155])
                    ribbon('reflector',[(y,*edge),(y+.04,*edge)],.011,rear)
        if not lod:
            tab('belt',.083,1.311,-.138,.072,.052,.008)
            tab('pearl',.083,1.317,-.145,.066,.029,.006)
            tab('ink',.093,1.319,-.149,.035,.005,.002)
    strip('zip',[(0,.948),(0,1.06),(0,1.15),(0,1.33),(0,1.46)],.004,.011)


def headphones():
    # A padded band runs just behind the neck. Each earpiece sits in its
    # own yoke; the dial and cushion share a tilted local cylinder axis.
    path=[]
    for i in range(23):
        a=i*pi/22
        path.append((.109*cos(a),1.457+.065*sin(a),.177*sin(a)-.081,.017-.007*abs(cos(a))))
    strand('rubber',path,8,.49,(0,1,0),True)
    strand('liner',[(x,y-.008,z,.74*r) for x,y,z,r in path[3:-3]],5,.43,(0,1,0))
    for k in (-1,1):
        start=len(seg['v'])
        ring('rubber',[(-.023,.022,.031,0,0,.92,.72),(-.019,.034,.044,0,0,.88,.79),
                       (-.013,.037,.046,0,0,.86,1.31),(-.002,.036,.045,0,0,.86,1.09),
                       (.003,.034,.043,0,0,.85,.67)],16)
        ring('zip',[(.003,.034,.041,0,0,.86,.54),(.007,.036,.044,0,0,.89,.86),
                    (.011,.034,.043,0,0,.89,1.07)],16)
        ring('belt',[(.011,.033,.042,0,0,.87,.8),(.014,.032,.041,0,0,.89,1.26),
                     (.022,.026,.032,0,0,.9,.95)],16)
        ring('stripe',[(.019,.027,.035,0,0,.88,.72),(.023,.026,.032,0,0,.91,1.21),
                       (.026,.02,.025,0,0,.93,.87)],16)
        ring('belt',[(.026,.012,.012,0,0),(.028,.012,.012,0,0)],12)
        for i in range(3):
            tab('pearl',.004*(i-1),.029,0,.00191,.002,.006+.009*(i%2))
        for i in range(start,len(seg['v'])):
            a,b,c=seg['v'][i]
            seg['v'][i]=(k*(.106+.835*a+.55*b),1.401+c*k,.55*a-.835*b-.117)
        for s in (-1,1):
            strand('belt',[(k*.109,1.463,-.08,.007),
                            (k*(.107+.023*s),1.445,-.097+.015*s,.005),
                            (k*(.112+.032*s),1.427,-.116+.021*s,.0046),
                            (k*(.111+.032*s),1.405,-.125+.021*s,.0041)],6,.71,(0,0,-1),True)
        tab('zip',k*.109,1.458,-.086,.017,.014,.013)


def street_coat():
    # Accessories on the chest follow the underlying profile, just as on
    # the story outfits. At a distance keep only large patches and collars.
    n=18 if lod==0 else 8
    if style=='student':
        ring('liner',[(.908,.17,.126,0,.004,.88,.84),
                       (.919,.172,.127,0,.004,.88,1.),
                       (.938,.169,.12,0,.005,.86,1.05)],n)
        ribbon('shirt',[(.922,-.027,.023),(.969,-.028,.026),(1.173,-.032,.035),
                         (1.324,-.062,.062),(1.431,-.079,.081),(1.492,-.052,.052)],.009)
        if lod:
            for k in (-1,1):
                edge=[(k*.027,.961),(k*.033,1.171),(k*.062,1.324),(k*.081,1.431),(k*.054,1.482)]
                strip('zip',edge,.004,.011)
            ring('shirt',[(1.462,.063,.071,0,.001),(1.524,.057,.067,0,.007)],n)
            for k in (-1,1):
                ball('rubber',k*.106,1.405,-.117,.035,.045,.036,6)
                ball('stripe',k*.115,1.405,-.137,.022,.03,.021,5)
            return
        ring('shirt',[(1.439,.088,.086,0,.003,.98,.89),(1.479,.076,.085,0,.003,.93,.91),
                    (1.49,.072,.077,0,.005,1.,1.02),(1.519,.062,.07,0,.006,1.,.98),
                    (1.535,.06,.066,0,.009,1.,.89),(1.538,.057,.065,0,.009,1.,.81)],n)
        ring('jacket',[(.921,.173,.124,0,.006,.84,.72),(.927,.181,.132,0,.006,.84,.91),
                        (.944,.186,.139,0,.006,.84,.93),(.955,.184,.135,0,.006,.84,1.11),
                        (.976,.176,.131,0,.005,.88,.91)],24)
        for k in (-1,1):
            edge=[(k*.026,.935),(k*.031,1.061),(k*.037,1.17),(k*.062,1.324),
                  (k*.081,1.433),(k*.062,1.472),(k*.04,1.488)]
            strip('jacket',[(x+.012*k,y) for x,y in edge],.031,.011)
            strip('belt',edge,.009,.014)
            strip('zip',[(x-.002*k,y) for x,y in edge],.0032,.015)
            pocket=[(k*.084,.993),(k*.111,1.06),(k*.117,1.071)]
            strip('jacket',pocket,.033,.007)
            strip('belt',pocket,.011,.009)
            strip('zip',pocket,.004,.011)
            tab('zip',k*.111,1.053,chest_at(.111,1.053,.014),.005,.023,.004,k*.004,-.002)
        headphones()
        return
    if style=='guide':
        ring('shirt',[(1.456,.087,.088,0,.009),(1.476,.081,.079,0,.009),
                      (1.515,.061,.071,0,.013)],n)
        ribbon('shirt',[(1.151,-.002,.002),(1.241,-.031,.033),(1.294,-.054,.055),
                       (1.397,-.076,.078),(1.456,-.09,.092),(1.495,-.069,.069)],.008)
        for k in (-1,1):
            edge=[(1.139,.001,.004),(1.237,.03,.059),(1.293,.047,.09),
                  (1.37,.065,.116),(1.411,.076,.14),(1.428,.079,.111),
                  (1.43,.079,.13),(1.469,.078,.111),(1.49,.058,.081)]
            ribbon('liner',[(y,*sorted([k*a,k*b])) for y,a,b in edge],.011)
            strip('belt',[(k*.098,.971),(k*.124,1.022),(k*.129,1.044)],.013,.008)
            if not lod:
                strip('trim',[(k*a,y) for y,a,b in edge],.0017,.013)
                strip('jacket',[(k*b,y) for y,a,b in edge],.0024,.012)
                lapel=[(1.378,.036,.039),(1.426,.015,.057),(1.451,.0,.078),(1.487,.048,.075)]
                ribbon('shirt',[(y,*sorted([k*a,k*b])) for y,a,b in lapel],.014)
                strip('ivory',[(k*a,y) for y,a,b in lapel],.002,.015)
        if not lod:
            strip('shirt',[(.0,1.168),(.0,1.433)],.017,.009)
            for h in (1.207,1.27,1.343,1.42):
                button('pearl',.0,h,.005,.012)
        with attachment('personal'):
            strip('bag',line_between(.134,.986,-.147,1.444,18 if not lod else 4),.032,.017)
            tab('bag',.135,.97,-.119,.143,.15,.058)
            if not lod:
                tab('belt',.135,.985,-.148,.134,.061,.007)
                tab('gold',.135,.954,-.152,.018,.018,.004)
                for side in (-1,1):
                    strand('gold',[(side*.048,1.479,-.062,.002),
                           (side*.035,1.395,-.136,.002),(side*.027,1.364,-.149,.002),
                           (0,1.343,-.154,.0017)],5)
                ball('iris',0,1.337,-.153,.007,.009,.004,8)
        if lod:return
        for i in range(3):
            button('brass',-.012,.956+i*.084,.008,.009)
        return
    if style=='walker':
        folded_hood()
        ring('liner',[(.91,.176,.13,0,.004,.9,.83),(.945,.184,.131,0,.003,.88,1.07),
                     (.969,.177,.123,0,.003,.92,.89)],n)
        strip('zip',[(0,.945),(0,1.102),(0,1.267),(0,1.451)],.005,.008)
        strip('belt',line_between(-.157,1.114,.155,1.43,18 if not lod else 4),.046,.012)
        tab('bag',-.042,1.238,-.134,.163,.117,.047,.021,.005)
        if lod:return
        tab('zip',-.026,1.266,-.157,.143,.006,.006)
        tab('rubber',.036,1.258,-.158,.013,.022,.004)
        tab('ivory',-.048,1.231,-.158,.04,.008,.003)
        for k in (-1,1):
            strip('liner',[(k*.116,.996),(k*.138,1.075)],.015,.009)
            strip('reflector',[(k*.126,1.348),(k*.131,1.423)],.011,.005)
            strip('ivory',[(k*.067,1.312),(k*.048,1.406),(k*.055,1.48)],.004,.009)
            button('zip',k*.067,1.312,.004,.013)
        return
    if style=='owner':
        ring('liner',[(1.435,.086,.084,0,.013,.89,.83),
                       (1.501,.079,.081,0,.011,.97,.94),
                       (1.533,.069,.076,0,.008,.94,1.05)],n)
        ribbon('liner',[(1.204,-.004,.004),(1.316,-.05,.05),(1.418,-.083,.083),(1.49,-.066,.066)],.005)
        for k in (-1,1):
            edge=[(1.19,.0,.003),(1.29,.041,.066),(1.371,.069,.117),
                  (1.413,.083,.101),(1.44,.084,.144),(1.469,.061,.13),(1.49,.052,.086)]
            ribbon('trim',[(y,*sorted([k*a,k*c])) for y,a,c in edge],.009)
        if lod:return
        for k in (-1,1):
            path=[]
            for j in range(16):
                x=k*.054*j/15
                y=1.306+.181*(j/15)**1.39
                path.append((x,y,chest_at(x,y,.017),.0026 if j%2 else .0035,1.03 if j%2 else .84))
            strand('gold',path,6,.83)
            strip('belt',[(k*.071,1.314),(k*.108,1.354)],.009,.011)
        ball('gold',0,1.295,chest_at(0,1.295,.019),.011,.014,.004,9)
        for i in range(3):
            button('brass',.021,.998+i*.078,.009,.009)



def transport():
    # A short autumn shell with raised collar, cuffed sleeves, a sky-blue
    # shirt and contrasting piping. The service emblem is original.
    n=16 if not lod else 9
    ring('liner',[(1.443,.101,.102,0,.002,1,.77),
                  (1.478,.094,.093,0,.006,1,.87),
                  (1.492,.091,.092,0,.009,1,1.08),
                  (1.503,.084,.085,0,.009,1,1.03)],n)
    ring('shirt',[(1.471,.071,.089,0,.005),(1.513,.063,.071,0,.008)],n)
    ribbon('shirt',[(1.268,-.004,.004),(1.341,-.036,.036),
                    (1.406,-.059,.059),(1.464,-.081,.081),(1.493,-.061,.061)],.012)
    for s in (-1,1):
        for mat,y,h,a in [('stripe',1.366,.017,.007),('reflector',1.361,.005,.006)]:
            edge=[(y,.054,.15),(y+h,.054,.15)]
            ribbon(mat,[(y,*sorted([s*x1,s*x2])) for y,x1,x2 in edge],a)
        edge=[(1.265,.002,.006),(1.344,.032,.054),(1.423,.059,.093),
              (1.463,.076,.119),(1.489,.054,.084)]
        ribbon('liner',[(y,*sorted([s*a,s*b])) for y,a,b in edge],.017)
        edge=[(1.38,.037,.042),(1.418,.018,.052),(1.463,.031,.072),(1.493,.051,.064)]
        ribbon('shirt',[(y,*sorted([s*a,s*b])) for y,a,b in edge],.019)
        if not lod:
            strip('zip',[(s*a,y) for y,a,b in edge],.0025,.02)
            strip('trim',[(s*.087,.96),(s*.118,1.021),(s*.142,1.083)],.018,.006)
            strip('zip',[(s*.087,.96),(s*.118,1.021),(s*.142,1.083)],.003,.009)
            edge=[(1.246,.061,.126),(1.266,.048,.136),(1.333,.048,.134)]
            ribbon('jacket',[(y,*sorted([s*a,s*b])) for y,a,b in edge],.007)
            edge=[(1.296,.092,.096),(1.31,.048,.136),(1.336,.048,.134)]
            ribbon('liner',[(y,*sorted([s*a,s*b])) for y,a,b in edge],.012)
            button('zip',s*.093,1.312,.004,.014)
    if style=='pilotF':
        ribbon('red',[(1.312,-.003,.011),(1.362,-.041,.009),(1.408,-.024,.018),
                      (1.463,-.063,.041),(1.489,-.057,.059)],.021)
        ribbon('stripe',[(1.361,.014,.017),(1.428,-.012,.041),(1.472,-.043,.046),
                      (1.486,-.045,.061)],.024)
    else:
        ribbon('navy',[(1.314,-.003,.003),(1.339,-.024,.024),(1.412,-.012,.012),
                     (1.449,-.013,.013),(1.463,-.021,.021)],.022)
    strip('zip',[(0,.948),(0,1.014),(0,1.112),(0,1.257),(0,1.275)],.0039,.008)
    ring('liner',[(.917,.174,.128,0,.006,.86,.75),(.946,.186,.137,0,.005,.84,.92),
                  (.958,.183,.135,0,.005,.84,.8)],n)
    # Placard on the wearer's left chest, a stylised bus pictogram and two
    # horizontal lines. Bevel and clip catch the light while turning.
    tab('navy',-.098,1.295,-.147,.091,.06,.008)
    tab('ivory',-.098,1.295,-.153,.086,.051,.004)
    tab('blue',-.098,1.316,-.156,.084,.01,.002)
    if lod:
        tab('navy',-.111,1.294,-.157,.041,.009,.002)
        return
    tab('zip',-.098,1.329,-.151,.017,.016,.004)
    tab('blue',-.12,1.289,-.157,.028,.023,.002)
    tab('bright',-.12,1.294,-.159,.022,.009,.002)
    for s in (-1,1):
        tab('navy',-.12+s*.009,1.277,-.16,.004,.007,.002)
    tab('navy',-.084,1.296,-.156,.033,.005,.002)
    tab('blue',-.086,1.285,-.156,.029,.003,.002)
    tab('zip',0,1.244,chest_at(0,1.244,.013),.009,.041,.005)
    for s in (-1,1):
        edge=[(1.379,.087,.15),(1.434,.078,.147),(1.451,.072,.126)]
        ribbon('liner',[(y,*sorted([s*a,s*b])) for y,a,b in edge],.006)
        strip('stripe',[(s*.081,1.382),(s*.071,1.434),(s*.066,1.45)],.004,.008)
    for inset,color in [(1.372,'reflector'),(1.385,'stripe')]:
        ribbon(color,[(inset,-.176,.176),(inset+.009,-.172,.172)],.011,True)


def passenger():
    # Middle-aged commuters have lighter layers. Older riders wear wool
    # coats and looped scarves so they remain recognisable from behind.
    n=18 if not lod else 9
    if style in ('commuter','editor'):
        ring('liner',[(1.433,.103,.114,0,.004,.94,.79),(1.478,.101,.104,0,.007,1,1.03),
                     (1.509,.088,.092,0,.006,1,1.13),(1.523,.084,.09,0,.006,1,.91)],n)
        ring('shirt',[(1.447,.081,.099,0,.004),(1.495,.069,.089,0,.007),
                      (1.53,.061,.071,0,.009)],n)
        ribbon('shirt',[(1.146,-.006,.006),(1.228,-.028,.028),(1.328,-.051,.051),
               (1.401,-.063,.063),(1.453,-.09,.09),(1.493,-.068,.068)],.009)
        for k in (-1,1):
            strip('zip',[(k*.006,1.146),(k*.025,1.228),(k*.051,1.328),
                  (k*.063,1.401),(k*.09,1.453),(k*.068,1.493)],.005,.014)
        strip('liner',[(0,.933),(0,1.082),(0,1.122),(0,1.158)],.021,.006)
        strip('zip',[(0,.933),(0,1.082),(0,1.122),(0,1.158)],.004,.01)
        if style=='editor':
            strip('bag',line_between(.143,.97,-.125,1.449,16 if not lod else 7),.034,.022)
            tab('bag',.145,1.022,-.131,.134,.139,.058)
            tab('gold',.145,1.016,-.165,.019,.016,.008)
            if not lod:
                tab('liner',.145,1.057,-.161,.132,.068,.007)
                for k in (-1,1):
                    edge=[(1.174,.014,.019),(1.321,.041,.111),(1.443,.081,.152),(1.47,.078,.094)]
                    ribbon('liner',[(y,*sorted([k*a,k*b])) for y,a,b in edge],.008)
                    button('gold',k*.067,1.244,.006,.013)
            return
        if not lod:
            for i in range(6):
                y=1.019+i*.063
                for s in (-1,1):
                    a=max(.011,(y-1.11)*.274)
                    strip('liner',[(s*a,y),(s*.131,y+.022)],.0038,.005)
            tab('bag',.099,1.317,-.13,.061,.032,.015)
            tab('gold',.099,1.317,-.14,.033,.004,.002)
        return
    ring('red',[(1.391,.099,.098,0,-.013,.91,.72),
                (1.437,.119,.122,0,-.013,.91,.93),
                (1.478,.109,.115,.008,-.006,.93,1.12),
                (1.514,.089,.092,.002,.002,1,1.06)],n)
    ring('red',[(1.448,.111,.139,0,-.012,.9,.72),(1.466,.121,.137,.004,-.013,.89,.98),
                (1.498,.103,.107,.002,-.006,.9,1.13)],n)
    for k in (-1,1):
        edge=[(1.143,.003,.011),(1.291,.021,.074),(1.32,.031,.091),(1.344,.037,.067),
              (1.412,.071,.155),(1.463,.074,.131)]
        ribbon('liner',[(y,*sorted([k*a,k*b])) for y,a,b in edge],.006)
    ribbon('red',[(1.204,.031,.107),(1.238,.028,.103),(1.312,.017,.081),
                  (1.379,-.043,.044),(1.431,-.101,.076),(1.454,-.081,.037)],.022)
    if lod:return
    for j in range(4):
        button('brass',-.016,.987+.058*j,.0079,.013)
    for i in range(12):
        x=.037+i*.0062
        strand('red',[(x,1.213,chest_at(x,1.213,.022),.0031,.91),
              (x,1.203,chest_at(x,1.207,.024),.0027,1.12),
              (x-.003,1.18+.006*sin(i*.88),chest_at(x,1.197,.029),.0014,.83)],5)
    for y,width,color in [(1.219,.008,'felt'),(1.231,.005,'gold'),(1.256,.014,'felt'),(1.271,.004,'felt')]:
        a=.031-.16*(y-1.217)
        ribbon(color,[(y,a,a+.073),(y+width,a-.16*width,a+.073-.16*width)],.025)


def staff_card():
    # A card holder and enamel pin replace the casual bag and boutonnière.
    # Keep both the clip and the printed side on the curvature of the suit.
    def band(color,y1,y2,x1,x2,depth):
        ribbon(color,[(y1,x1,x2),(y2,x1,x2)],depth,fade=False)
    if lod:
        band('ivory',1.291,1.336,-.14,-.074,.024)
        band('stripe',1.323,1.335,-.14,-.074,.028)
        return
    band('navy',1.289,1.337,-.144,-.066,.022)
    band('ivory',1.291,1.335,-.142,-.068,.023)
    band('stripe',1.323,1.335,-.142,-.068,.024)
    band('silver',1.329,1.348,-.111,-.1,.025)
    band('navy',1.308,1.312,-.113,-.076,.025)
    band('navy',1.301,1.303,-.113,-.086,.025)
    band('stripe',1.297,1.318,-.137,-.119,.025)
    band('ivory',1.306,1.312,-.131,-.125,.026)


def neckline():
    # The nape blends into the back of the skull, well inside the skin.
    # The clavicular heads diverge from the sternum as the chin turns.
    n=[36,14,7][lod]
    levels=[
        (1.429,.088,.082,.009,0.),(1.494,.069,.069,.012,.02),
        (1.511,.062,.066,.015,.08),(1.528,.057,.063,.016,.17),
        (1.546,.054,.062,.013,.29),(1.557,.053,.064,.007,.42),
        (1.566,.054,.065,.004,.51),(1.578,.055,.064,.001,.63),
        (1.591,.054,.062,-.002,.78),(1.606,.051,.056,-.004,.92),
        (1.625,.046,.048,-.006,1.)]
    if lod:levels=levels[::2 if lod==1 else 3]
    prev=None
    for y,w,d,z,bend in levels:
        ring=[]
        h=smooth(1.491,1.595,y)
        for i in range(n):
            t=(2*i/n-1)*pi
            front=smooth(-.52,.47,cos(t))
            muscle=gauss(abs(t)-(.61+.93*h),.24)
            tendon=gauss(abs(t)-(.933+.994*h),.28)
            throat=gauss(t,.31)*gauss(y-1.534,.011)
            q=w+.0032*muscle-.0015*tendon
            reach=d+.0027*muscle-.0016*tendon+.0049*throat
            # Falloff underneath the jaw and at the inside of the collar.
            jaw=smooth(1.521,1.568,y-.021*(1-front))
            colour=.708+.124*muscle-.086*tendon+.028*cos(t*4.3)
            colour+=.076*throat+.072*(1-front)-jaw*front*.224
            colour-=.163*(1-smooth(1.469,1.522,y))
            colour+=.141*smooth(1.572,1.609,y)
            ring.append(vertex(q*sin(t),y,z-reach*cos(t),colour,'head',bend))
        if prev is not None:
            for i in range(n):face('skin',prev[i-1],ring[i-1],ring[i],prev[i])
        else:face('skin',*ring)
        prev=ring
    face('skin',*reversed(prev))


def body():
    global torso
    part('torso',[0,.97,0])
    if not lod:
        ring('pants',[(.792,.031,.033,0,.003,1.,.72),(.813,.104,.063,0,.004,.91,.86),
                      (.862,.141,.094,0,.009,.82,.9),(.94,.16,.102,0,.001),(.99,.147,.102,0,0)],16)
    else:
        ring('pants',[(.774,.104,.074,0,.003),(.873,.15,.097,0,.007),(.99,.146,.104,0,0)],12 if not lod else 8)
    waist = .136 if woman else .157
    shoulder = .182 if woman else .21
    chest = .165 if woman else .19
    torso = [(.922,.17,.117,0,.006,.9,.72),(.952,.182,.132,0,.005,.84,.88),
             (1.014,.159 if woman else .174,.121,0,.003,.89,1.06),
             (1.082,waist+.008,.109,0,.002,.88,.92),(1.114,waist,.108,0,.002,.86,.81),
             (1.146,waist+.009,.112,0,.003,.92,1.03),(1.214,waist+.012,.118,0,.003,.9,.96),
             (1.296,chest,.137 if woman else .127,0,-.006 if woman else .001,.91,1.05),
             (1.341,chest+.005,.136 if woman else .131,0,-.004,.94,1.1),
             (1.402,shoulder,.118,0,.002,.9,1.1),(1.433,shoulder-.011,.104,0,.004,.87,1.13),
             (1.462,shoulder-.042,.093,0,.004,.89,1.09),(1.495,.07,.07,0,.009,.9,.75)]
    if style in ('coat','town','bride') and lod!=2:
        hem = .654 if style=='bride' else .768
        torso[:2] = [(hem,.244,.163,0,.004,.86,.81),(hem+.023,.24,.164,0,.004,.88,.97),
                     (.901,.197,.143,0,.002,.91,1.),(.96,.174,.132,0,.004,.9,1.)]
    if style=='guide':
        torso[:2] = [(.824,.209,.143,0,.005,.87,.79),(.866,.202,.144,0,.004,.85,1.),
                     (.925,.188,.139,0,.004,.93,.91),(.956,.174,.132,0,.004,.89,.98)]
    if not lod and style in ('guide','student'):
        # A continuous profile below the cut lapels softens the transition
        # between the fitted waist, chest and rolled shoulder.
        torso=[r for r in torso if r[0]<1.146]+[
            (1.157,.143,.11,0,.003,.94,1.02),
            (1.222,.148,.118,0,.002,.96,.966),
            (1.263,.156,.13,0,-.002,.942,1.014),
            (1.293,.164,.136,0,-.005,.939,1.068),
            (1.313,.167,.137,0,-.005,.916,1.08),
            (1.341,.17,.134,0,-.003,.929,1.092),
            (1.392,.18,.12,0,.001,.91,1.095),
            (1.433,.171,.104,0,.003,.89,1.125),
            (1.462,.148,.093,0,.006,.894,1.075),
            (1.483,.107,.079,0,.006,.884,.933),
            (1.495,.07,.07,0,.009,.9,.77)]
    if style in ('knitter','retired'):
        torso = [(y,w+.022*gauss(y-1.075,.222),d+.018*gauss(y-1.148,.174),
                  x,z,p,a) for y,w,d,x,z,p,a in torso]
    if style=='commuter':
        torso = [(y,w+.016*gauss(y-1.118,.21),d+.014*gauss(y-1.162,.24),
                  x,z,p,a) for y,w,d,x,z,p,a in torso]
    if style=='walker':
        torso = [(y,w+.009*gauss(y-1.11,.16),d+.007*gauss(y-1.16,.19),x,z,p,a) for y,w,d,x,z,p,a in torso]
    fabric = 'stripe' if style in ('driver','dps') else 'jacket'
    if style=='hero':
        torso = [(y,w+.023*gauss(y-1.118,.21)+.012*gauss(y-1.352,.12),d+.012*gauss(y-1.182,.256),
                  x,z,p,a) for y,w,d,x,z,p,a in torso]
    garment(fabric,torso if lod!=2 else [torso[i] for i in (0,4,8,10,12)],[28,12,8][lod],'back')
    neck = .049 if woman else .057
    if style=='hero':
        neckline()
    else:
        ring('skin',[(1.429,neck+.027,.082,0,.012,1,.61),(1.499,neck+.005,.064,0,.015,1,.76),
                     (1.531,neck,.063,0,.014,1,.72,'head',.14),(1.565,neck+.001,.062,0,.013,1,.66,'head',.45),
                     (1.601,neck+.003,.063,0,.011,1,.78,'head',.88),
                     (1.629,neck-.002,.058,0,.008,1,.83,'head',1.)],[18,10,6][lod])
    if style in ('dps','special'):
        equipment()
    if lod==2:
        if style in ('coat','bride','town'):
            ring('jacket',[(.69,.23,.157,0,0),(.9,.19,.139,0,0),(1.104,.134,.114,0,0)],8)
            ring('red' if style in ('coat','town') else 'pearl',[(1.403,.101,.132,0,-.013),
                 (1.47,.112,.129,0,-.015)],8)
        elif style in ('retired','knitter'):
            ring('red',[(1.397,.103,.128,0,-.017),(1.471,.111,.136,0,-.017),
                         (1.513,.092,.093,0,.001)],7)
        elif style in ('pilot','pilotF'):
            ribbon('shirt',[(1.264,-.004,.004),(1.346,-.04,.04),
                   (1.417,-.073,.073),(1.47,-.082,.082)],.021)
            tab('ivory',-.096,1.301,-.142,.092,.051,.012)
        elif style in ('officer','dps','special'):
            ring('belt',[(.943,.183,.134,0,0),(.982,.184,.131,0,0)],8)
            tab('gold',.093,1.364,-.132,.051,.019,.009)
        else:
            ribbon('stripe' if style=='driver' else 'liner',[(1.181,-.012,.012),
                   (1.31,-.051,.051),(1.399,-.076,.076),(1.471,-.079,.079)],.01)
        return
    if style=='bride':
        # The pearls carry around the back of the neckline as a narrow choker.
        ring('pearl',[(1.49,.062,.07,0,.01,1,.91),(1.495,.062,.071,0,.01,1,1.1),
                      (1.499,.06,.068,0,.01)],16)
    if not lod and not woman and style not in ('driver','hero'):
        for s in [-1,1]:
            pocket = [(s*.113,.967),(s*.131,1.073),(s*.132,1.109)]
            strip('belt' if not woman else 'liner',pocket,.018,.006)
            strip('zip' if not woman else 'pearl',pocket,.003,.007)
            for rear in [False,True]:
                strip('liner' if style=='hero' else 'jacket',
                      [(s*.131,1.204),(s*.145,1.289),(s*.145,1.39)],.006,.004,rear)
    if style in ('guide','student','owner','walker'):
        street_coat()
    if style in ('pilot','pilotF'):
        transport()
    if style in ('commuter','editor','retired','knitter'):
        passenger()
    if style in ('coat','bride','town'):
        longcoat()
        if not lod:
            for s in [-1,1]:
                strip('liner',[(s*.123,.851),(s*.126,.919),(s*.124,.955)],.009,.007)

    if style in ['bride','groom','civilian']:
        suit()
    if style in ('guide','groom'):
        with attachment('badge'):staff_card()
    if style in ['officer','driver','dps','special']:
        workwear()
    if style=='hero':
        hoodie()
        if lod==0:
            bomber_back()
    if style in ['officer','driver','dps','special']:
        ring('liner',[(.917,.173,.124,0,.006,.86,.75),(.946,.185,.136,0,.005,.84,.92),
                      (.958,.183,.135,0,.005,.84,.8)],20 if not lod else 8)


def footwear(x,s):
    w = .051 if woman else .061
    if style=='hero' and not lod:
        boots(x,s)
        return
    if lod==2:
        ring('shoe',[(.004,w,.134,x,-.054,.76),(.078,w,.121,x,-.041,.75),
                     (.135,w*.91,.065,x,.004)],6)
        return
    n = 7 if lod else 14
    ring('soles',[(.003,w,.134,x,-.054,.7,.76),(.016,w+.003,.14,x,-.054,.72,.95),
                  (.032,w+.001,.137,x,-.052,.68,1.04)],n)
    ring('shoe',[(.03,w,.136,x,-.052,.68,.85),(.055,w-.001,.132,x,-.051,.72,1.07),
                 (.072,w-.004,.112,x,-.041,.78,1.24),(.104,w-.008,.065,x,-.005),
                 (.139,w-.015,.046,x,.002)],n)
    if not lod:
        if style in ('hero','officer','driver','civilian','walker','student','owner','dps','special'):
            for i in range(4):
                tab('liner',x,.076+i*.008,-.124+i*.014,.068,.005,.009)
            tab('trim',x,.107,.05,.024,.054,.009)
        if style=='bride':
            tab('pearl',x,.074,-.134,.043,.018,.012)
        if style in ('coat','guide','town'):
            tab('brass',x+s*(w-.004),.084,-.006,.009,.017,.024)


def hand_surface(at, side, sections, fingers):
    """Continuous wrist, metacarpals and digits, in local mm.

    A row has 16 vertices over the back of the hand and 16 returning along
    the palm. At the webbing neighbouring fingers share the same vertex,
    allowing all four 8-sided fingers to grow from the same skin surface.
    """
    def join(prev,row):
        for i in range(len(row)):
            quad = (prev[i-1],prev[i],row[i],row[i-1])
            face('skin',*(quad if side>0 else reversed(quad)))
    prev=None
    for a,b,c,width,span,shade in sections:
        row=[]
        for i in range(32):
            t=(i if i<16 else 32-i)/8-1
            arc=math.sqrt(max(0.,1.-abs(t)**2.57))
            u=arc if i<16 else -arc
            tendons=smooth(2.,56.,b)
            z=c+span*t
            ridge=.5+.5*math.cos((i%4-2)*pi*.5)
            outside=smooth(.03,.81,u)*tendons
            swell=1.83*(ridge-.41)*outside
            x=a+width*u+swell-.0016*(z+11)**2*tendons
            h=b-3.72*t*t*tendons
            value=shade*(1.-.037*abs(t)+.073*(2*ridge-1.)*outside)
            flush=tendons*ridge
            tint=(value+.016*flush,value-.032*flush,value-.017*flush)
            row.append(vertex(*at(x,h,z),tint))
        if prev is None:face('skin',*(reversed(row) if side>0 else row))
        else:join(prev,row)
        prev=row
    ends={}
    roots=[]
    for k,path in enumerate(fingers):
        prev_finger=None
        for j,(a,b,c,r,shade) in enumerate(path):
            near=path[max(0,j-1)]
            far=path[min(len(path)-1,j+1)]
            da,db=far[0]-near[0],far[1]-near[1]
            length=math.hypot(da,db)
            da,db=da/length,db/length
            row=[]
            for i in range(8):
                t=i*pi/4-pi/2
                u,v=cos(t),sin(t)
                if j==0 and i in (0,4):
                    edge=k+(i==4)
                    if edge not in ends:
                        if edge in (0,4):
                            ends[edge]=vertex(*at(a,b-2,c+v*r),.886)
                        else:
                            other=fingers[k+1][0]
                            ends[edge]=vertex(*at((a+other[0])*.5,(b+other[1])*.5+4.2,
                                                   (c+other[2])*.5),.813)
                    row.append(ends[edge])
                    continue
                x=a+r*u*db
                h=b-r*u*da
                z=c+r*v
                joint=shade*(1.-.107*v*v+.061*u)
                flush=.04+.67*shade-.37*abs(u)+.14*j/len(path)
                row.append(vertex(*at(x,h,z),(joint+.03*flush,joint-.077*flush,joint-.029*flush)))
            if prev_finger is None:
                roots.append(row)
            else:join(prev_finger,row)
            prev_finger=row
        face('skin',*(row if side>0 else reversed(row)))
    dorsal=[index for loop in roots for index in loop[:4]]
    palmar=[index for loop in reversed(roots) for index in loop[4:]]
    join(prev,dorsal+palmar)


def digit_surface(at, path, axis=(0,0,-1), sides=8):
    base=len(seg['paint'])
    strand('skin',[(*at(a,b,c),r*.001,g) for a,b,c,r,g in path],sides,axis=axis,closed=True)
    # Slightly redder tips and joints, cooler shadow in the narrow gaps.
    if style=='special':return
    for i,(_,_,_,_,shade) in enumerate(path):
        pressure = .23+.49*(i/(len(path)-1))**2 + .26*smooth(.98,1.1,shade)
        for k in range(sides):
            j=base+i*sides+k
            v=seg['paint'][j][0]
            seg['paint'][j]=(round(v*(1.+.037*pressure)),round(v*(1.-.097*pressure)),
                              round(v*(1.-.049*pressure)))


def fingernail(at,path,side):
    if style=='special':return
    # Stay on the same curving finger through the last two phalanges. The
    # free edge of the nail and the cuticle are modelled in a single patch.
    controls=path[-4:-1]
    da=controls[2][0]-controls[0][0]
    db=controls[2][1]-controls[0][1]
    length=math.hypot(da,db)
    da,db=da/length,db/length
    def nail(u,v):
        x=2*u-1.
        t=1+(v*2-1)*(.964-.213*x*x)
        j=0 if t<1 else 1
        a,b,c,r,_=[mix(p,q,t-j) for p,q in zip(controls[j],controls[j+1])]
        half=r*x*.578
        r=r*(1.01-.209*x*x)-.32*x*x
        value=1.078+.086*v-.065*x*x
        return (*at(a+db*r,b-da*r,c+half),(value,value-.042+.056*v,value+.064))
    patch('skin',4,3,nail,side>0)


def resting_hand(x,s):
    def at(a,b,c):
        return x+s*.001*a,.835-.001*b,-.052+.001*c
    palm=[(0,-26,5,21,30,.67),(0,-5,2,22,32,.82),(0,14,-3,23,34,.974),
          (-1,31,-7,22,36,1.),(-2,48,-10,19,38,1.),(-1,62,-11,17,40,1.027),
          (0,69,-10,13,39,1.024)]
    fingers=[]
    for i,(z,r,size,curl,fan) in enumerate([(-38,9.41,72.,17.,-3.1),(-18,9.74,80.,22.,-.6),
                                             (1.7,9.24,73.,28.,1.4),(20.3,8.06,56.,29.,3.76)]):
        start = 71.-(4.44 if i==3 else 0.)
        path=[]
        for t,radius,shade in [(-.08,1.18,.964),(.067,1.19,1.104),(.205,1.046,.972),(.361,.968,.965),
                               (.421,1.03,1.074),(.472,.982,.91),(.594,.904,.992),(.659,.916,1.059),
                               (.693,.871,.929),(.76,.826,.991),(.829,.803,1.075),(.921,.757,1.009),
                               (.968,.531,.991),(1.,.232,.814)]:
            k=clamp(t)
            a=2.21+.69*sin(2*pi*k)-curl*(.072*k+.928*k**2.34)
            path.append((a,start+size*t,z+fan*k,r*radius,shade))
        fingers.append(path[1:])
        fingernail(at,path[:-1],s)
    hand_surface(at,s,palm,fingers)
    # Opposed thumb. Its thenar pad starts inside the lower palm.
    thumb=[(-4,24,-19,16,.91),(-9,36,-28,16.9,.968),(-14,48,-37,14.4,1.03),
           (-21,59,-45,12.41,.97),(-26,68,-49,11.67,1.058),(-29,77,-52,10.36,.931),
           (-32,83,-52,10.05,1.062),(-34,88,-51,9.81,1.053),(-36,94,-49,8.85,.99),
           (-37,97,-47,6.11,.94),(-38,99,-46,2.38,.853)]
    digit_surface(at,thumb,(-s,.27,.12))


def hands(x,s):
    m = 'skin'
    if lod:
        if lod==2:
            ring(m,[(.702,.014,.026,x-.014*s,-.074),(.755,.026,.041,x-.004*s,-.064),
                    (.85,.022,.032,x,-.048)],6)
            return
        ring(m,[(.734,.018,.032,x,-.066,1,.81),
                (.761,.024,.039,x,-.064,.82,1.06),
                (.807,.023,.034,x,-.059,.89,1.),
                (.853,.021,.031,x,-.047,1,.72)],6)
        for i in range(2):
            z=-.084+i*.038
            y=.692+.01*i
            ring(m,[(y,.006,.014,x-(.011+.01*i)*s,z,1,.83),
                    (y+.019,.011,.019,x-.007*s,z,1,1.066),
                    (.755,.011,.02,x+.002*s,z,1,.93)],5)
        ring(m,[(.739,.009,.011,x-.033*s,-.104,1,1.1),(.771,.013,.012,x-.022*s,-.095),
                (.798,.011,.009,x-.013*s,-.085)],5)
        return
    resting_hand(x,s)


def phone_grip(x):
    # Rest frame in mm at the wrist. The handset is 76 x 148 x 12, its
    # centre is at (-32,107,0). Up points towards the cuff's local -Y,
    # and positive depth towards the rear cameras. The four fingers wrap
    # around the right edge, while the thumb pads the front of the glass.
    part('phoneR',[x,.835,-.052])

    def xyz(u,v,d):
        return x+.001*u,.835-.001*v,-.052+.001*d

    if lod:
        ring('skin',[(.712,.016,.018,x+.002,-.053,1,.95),(.76,.032,.022,x-.002,-.06),
                    (.814,.028,.022,x,-.06),(.845,.024,.021,x,-.052)],6)
        for i in range(1 if lod==2 else 4):
            h = 88 if lod==2 else 58+19*i
            r = 28 if lod==2 else 8
            ring('skin',[(.835-(h+r)*.001,.018,.008,x-.01,-.039),
                         (.835-(h-r)*.001,.02,.008,x-.009,-.039,1,.8)],6)
        return
    palm = [
        (-20, 0,1,24,28, .72),(0,0,1,28,22,.86),(18,1,-1,30,20,1.),
        (33,0,-6,31,16,1.06),(46,-1,-13,28,13,1.02),(62,3,-16,23,12,.98),
        (82,9,-14,16,11,1.1),(99,12,-13,11,10,1.02),(111,12,-11,8,7,.96),
    ]
    ring('skin',[(b,w*.001,d*.001,a,c,.92,t) for h,u,z,w,d,t in reversed(palm)
                 for a,b,c in [xyz(u,h,z)]],12)

    def digits(mat,path,n=8,depth=.98,axis=(0,-1,0)):
        strand(mat,[(*xyz(x,y,z),r*.001,t) for x,y,z,r,t in path],n,depth,axis,True)

    for i, (h, length, r, slope) in enumerate([(55,26,7.3,1),(74,33,8.35,2),(94,36,9.,4),(115,30,8.75,8)]):
        # The proximal phalanx rounds the device edge, with broad knuckles
        # and a gently rising arc towards each fingertip.
        digits('skin',[(6,h-10,-16,r*1.25,.84),
                       (14,h-6,-10,r*1.23,1.04),(16,h-3,-2,r*1.13,1.08),
                       (14.5,h,7,r*1.14,1.14),(10,h+1,13,r,1.04),
                       (4,h+1.6,15.8,r*.94,1.06),(-length*.42,h+slope*.5+1,15.3,r*.94,.98),
                       (-length*.52,h+slope*.65+1,15.7,r*.97,1.08),
                       (-length*.76,h+slope,14.4,r*.9,.93),(-length*.86,h+slope+.3,13.8,r*.81,1.05),
                       (-length*.98,h+slope+.3,13.25,r*.54,1.02),(-length-1.6,h+slope,13,r*.17,.89)])
        # Soft dorsal nail plate, inset at both ends.
        def nail(u,v):
            uu=2*u-1
            q=(v-.5)*8.2*sqrt(max(.001,1-uu*uu))
            a,b,c=xyz(-length*.813+4.4*uu,h+slope+.57+q,14.04+r*.879+.77*uu-.044*q*q)
            return a,b,c,(1.069,1.015,1.071)
        patch('skin',6,2,nail)
        for j in range(2):
            def crease(u,v):
                q=(u-.5)*8
                a,b,c=xyz(-length*.54+.062*q*q+v*.63-j*1.7,h+slope*.67+1+q,15.89+r*.96-.084*q*q)
                return a,b,c,.927
            patch('skin',4,1,crease,True)

    digits('skin',[(-9,18,-7,16,.91),(-19,31,-16,14,1.08),
                   (-20,44,-24,13.8,1.02),(-17,58,-26,11.4,1.04),
                   (-17,72,-23,10.4,.97),(-20,83,-19,10.1,1.08),
                   (-24,90,-17,9.3,1.04),(-27,95,-16,7.4,1.),
                   (-29,97,-15,4.2,.96),(-30,98,-15,1,.83)],10,.99,(1,0,0))
    digits('skin',[(-15,37,-25,4,.93),(-8,48,-28,3.8,1.0),(-5,59,-27,1.5,.87)],6,.71,(1,0,0))
    def thumb(u,v):
        q=(u-.5)*9
        return (*xyz(-21-v*6+q,83+v*11+q*.5,-28+4.3*v+.071*q*q),(.97,.89,.94))
    patch('skin',5,4,thumb,True)


def hold(x,side,label,gun):
    # Closed hand. The same curled pose supports a long gun from below.
    # On a sidearm the index finger is separated from the other knuckles.
    part(('hold' if gun else 'fist')+label,[x,.835,-.052])
    def at(a,b,c):
        return x+.001*side*a,.835-.001*b,-.052+.001*c
    if lod:
        ring('skin',[(.72,.016,.031,x-.017*side,-.052,1,.81),
                     (.744,.036,.044,x-.014*side,-.052),
                     (.813,.025,.033,x,-.051),
                     (.846,.022,.028,x,-.051)],6)
        return
    # Continuous dorsal sheet, metacarpals and individual knuckles. The
    # finger roots turn inwards earlier on the smaller side of the hand.
    f = 1. if gun else 0.
    palm=[(0,-25,2,22,28,.69),(0,-5,2,22,30,.82),(0,14,2,23,32,.98),
          (-1,26,2,22,34,.97),(-1,43,1+3*f,21,38,1.),(1,55,1+6*f,18,40,1.),
          (2,66,8*f,15,39,.964)]
    def digit(path):
        strand('skin',[(*at(u,h,z),r*.001,g) for u,h,z,r,g in path],9,1.,axis=(0,0,-1),closed=True)
    fingers=[]
    for i,(z,r) in enumerate([(-29,10.3),(-9,10.4),(11,9.95),(29,8.95)]):
        if gun and i==0 and side>0:
            path=[(4,73,-22,11,.99),(3,81,-21,10.8,1.135),
                  (3,94,-19,10.5,1.039),(2,102,-18,9.41,.981),
                  (1,111,-17,9.41,1.083),(-2,117,-16,9.5,1.116),
                  (-7,120,-16,8.87,.979),(-16,122,-16,8.64,.95),
                  (-23,122,-16,8.47,1.079),(-27,121,-16,8.16,1.017),
                  (-32,119,-16,7.88,.973),(-36,115,-16,6.51,1.012),
                  (-38,112,-16,3.8,.85)]
        else:
            close = 1. if gun else .73
            bend = [0,0.,1.4,4.91][i] + (0 if gun else 8)
            start=z+(8.*f if side>0 else 0.)
            z+=[0.,18.,15.,12.][i]*f if side>0 else 0.
            path=[(4,72.,start,r*1.214,.979),(4,84-bend*.41,mix(start,z,.56),r*1.09,1.086),
                (2,92-bend*.74,mix(start,z,.87),r*1.061,1.033),(-2,101-bend,z,r*1.103,1.16),
                (-9,107-bend,z,r*1.041,1.047),(-16,110-bend,z,r*.969,.952),
                (-27*close,111-bend,z,r*.93,.948),(-36*close,110-bend,z,r*.954,1.058),
                (-42*close,106-bend,z,r,1.111),(-47*close,98-bend,z,r*.91,.98),
                (-47*close,92-bend,z,r*.86,.934),(-46*close,83-bend,z,r*.866,1.048),
                (-42*close,76-bend,z,r*.788,1.035),(-38*close,73-bend,z,r*.593,.968),
                (-35*close,72-bend,z,r*.28,.88)]
        fingers.append(path)
        fingernail(at,path,side)
    hand_surface(at,side,palm,fingers)
    if not gun:
        # A fighter closes the thumb across the first two fingers, well
        # below the striking surface. The nail turns away from the fist.
        digit([(-12,22,-14,14,.91),(-19,39,-25,15,1.08),(-26,52,-29,14,1.),
               (-37,65,-32,12.5,1.1),(-44,76,-27,11.1,1.),
               (-47,82,-18,10.2,1.07),(-47,85,-10,9.6,1.06),
               (-46,86,-4,8.7,1.09),(-45,86,1,6,1.),(-44,86,3,2,.81)])
        if style!='special':
            def nail(u,v):
                q=(u-.5)*10.8
                z=-7+(v-.5)*11*sqrt(max(.001,1-(u*2-1)**2))
                return (*at(-55.93+.19*(z+8)+.052*q*q,85+q,z),(1.095,.96,1.023))
            patch('skin',5,3,nail,side<0)
        return
    digit([(-12,23,-14,14,.91),(-19,39,-25,15,1.08),(-27,49,-29,13,1.),
           (-40,62,-28,11,1.13),(-47,75,-23,10,1.),(-51,87,-20,9.6,1.1),
           (-51,91,-19,8,1.06),(-48,95,-18,5,.96)])


def steering(x,s,label):
    """Curled hands gripping a 28–34 mm wheel rim, tangent to local Z.

    The centre measured by seated.js is 71 mm forward and 11 mm toward the
    index finger. The thumb and four fingers curl from opposing sides.
    """
    part('wheel'+label,[x,.835,-.052])

    def at(a,b,c):
        return x+s*.001*a,.835-.001*b,-.052+.001*c

    def section(mat,rows,sides):
        ring(mat,[(y,.001*w,.001*d,u,z,.9,v) for a,b,c,w,d,v in reversed(rows)
                  for u,y,z in [at(a,b,c)]],sides)
    if lod==2:
        section('skin',[(0,-9,0,24,28,.76),(14,37,-3,25,38,1.),(4,86,-7,31,37,1.08),
                        (-3,104,-11,19,32,.83)],6)
        return
    if lod:
        section('skin',[(0,-15,0,24,26,.76),(5,30,-5,22,32,.9),
                        (23,65,-7,17,39,1.1),(20,88,-8,14,38,.91)],6)
        for i in range(4):
            z=-38+i*20
            k=max(0,i-1)*1.46
            path=[(24,78-k,12,.94),(12,97-k,11,1.14),
                  (-13,96-k,11,.99),(-23,77,9,1.07)]
            strand('skin',[(*at(a,b,z),r*.001,g) for a,b,r,g in path],4)
        strand('skin',[(*at(-7,28,-27),.015,.83),(*at(-24,54,-41),.014,1.02),
                       (*at(-33,74,-39),.013,.94),(*at(-33,79,-22),.008,1.07)],4)
        return

    palm=[(0,-26,2,23,26,.64),(0,-5,2,24,29,.83),(3,13,1,23,31,.96),
          (9,29,-4,22,35,.981),(17,44,-7,19,39,1.),(24,56,-8,16,40,1.03),
          (27,63,-8,13.07,39,.983)]
    fingers=[]

    for k,(z,r) in enumerate([(-38.08,9.85),(-18.34,9.89),(1.26,9.28),(19.52,8.59)]):
        # The wheel curves inward towards the index and little fingers.
        # Move the knuckles with the arc; keep the distal pads on the rim.
        d=-.00272*(z+11)**2
        t=[-.58,1.28,-.483,-3.11][k]
        fan=[-1.6,-.26,.51,1.92][k]
        path=[(16+d,43,z,1.27,.91),(23+d,57,z,1.20,.996),
              (27+d,69+t,z,1.18,1.123),(28+d,76+t,z,1.136,1.061),
              (25+d,85+t,z,1.091,.976),(19+d,91+t,z+.21*fan,1.07,1.083),
              (13+d,94.4+t,z+.63*fan,.968,.926),(7+d,96.34+t,z+.77*fan,1.026,1.107),
              (3+d,97.32+t,z+.77*fan,.97,.875),(-5+d,97.17+t,z+.84*fan,.93,1.052),
              (-12+d,94.4+t,z+.96*fan,.892,.958),(-17+d,91.46+t,z+fan,.936,1.064),
              (-22+d,85+t,z+fan,.891,.899),(-24.4+d,79,z+fan,.862,1.048),
              (-24.5+d,72-t,z+fan,.853,.973),(-23+d,66-t,z+fan,.799,1.017),
              (-20+d,61-t,z+fan,.606,.926),(-18+d,59-t,z+fan,.274,.821)]
        path=[(a,b,c,r*rr,g) for a,b,c,rr,g in path]
        fingers.append(path[2:])
        fingernail(at,path[:-1],s)
        if style=='special':continue
        for line in (0,1):
            def crease(u,v):
                w=(u-.5)*11
                h=97.05+t+.964*r-.051*w*w+(1-line)*.49
                c=z+w+.8*fan
                shade=.826+.23*abs(u-.5)+.043*line
                return (*at(2.56+d+v*.78+.036*w*w+line*1.67,h,c),shade)
            patch('skin',4,1,crease,s>0)
    hand_surface(at,s,palm,fingers)
    # Thumb crosses the index finger from the other side. The section axis
    # follows the palm, avoiding a twist as the tip becomes parallel to Z.
    thumb=[(-4,17,-14,14.4,.91),(-9,27,-24,17.4,.98),(-14,38,-33,15.8,1.05),
           (-21,49,-41,13.43,.963),(-25,58,-45,11.67,1.08),(-26,65,-46,10.96,.97),
           (-28,71,-44,11.1,1.06),(-31,76,-40,10.7,.98),(-35,79,-34,10.56,1.038),
           (-37,80,-28,9.95,1.012),(-37,79,-23,9.39,1.04),(-37,77,-18,8.65,1.008),
           (-36,75,-14,6.53,.929),(-35,74,-12,3.14,.91)]
    digit_surface(at,thumb,(-.76*s,.72,0.),9)
    if style!='special':
        def thumbnail(u,v):
            w=(v-.5)*11.5
            z=-24.78+(u-.5)*(12.9-.077*w*w)
            b=79.21+w-.295*(z+25)
            a=-47.12+.053*w*w+.024*(z+28)**2
            tint=1.054+.068*u
            return (*at(a,b,z),(tint,tint-.043,tint+.035))
        patch('skin',5,4,thumbnail,s<0)


def limbs(s,t):
    # All three resolutions share the same hinges for seamless LOD swaps.
    u = (.083 if woman else .091)*s
    hero = style=='hero'
    leg = .926 if woman else (1.124 if hero else 1.)
    n = [14,9,6][lod]
    part('thigh'+t,[u,.891,0])
    rows = [(.464,.057,.068,u,-.027,1,.82),(.484,.064,.079,u,-.023,1,1.03),
            (.52,.065,.074,u,-.021,1,.93),(.541,.07,.08,u,-.018,.92,1.08),
            (.607,.072,.077,u,-.012,1,.96),(.745,.081,.099,u,.002,1,1.04),
            (.846,.084,.105,u,.01,1,.89),(.897,.082,.101,u,.007,1,.88),
            (.944,.06,.076,u,0,1,.75)]
    use = [range(9),(0,2,4,6,8),(0,1,6,8)][lod]
    if not lod:
        knee=(.489,.064,.078,u,-.025,1,.955)
        rows[1]=knee
        rows[3]=(.544,.067,.078,u,-.018,.98,1.015)
        rows[4]=(.608,.073,.082,u,-.012,1.,1.)
        rows[5]=(.741,.083,.101,u,.002,1.,1.037)
        rows[6]=(.852,.088,.109,u*.94,.011,1.,.922)
        use=range(1,9)
    garment('pants',[(rows[i][0],rows[i][1]*leg,rows[i][2]*leg,*rows[i][3:]) for i in use],n,'thigh',s)
    if not lod and not hero:
        strand('pants',[(u+s*.06*leg,.491,-.036,.003,.76),(u+s*.065*leg,.538,-.019,.003,.77),
                        (u+s*.083*leg,.746,.001,.003,.74),(u+s*.083*leg,.877,0,.003,.8)],4)

    part('shin'+t,[u,.489,-.025])
    rows = [(.103,.066,.081,u,.002,.81,.77),(.132,.066,.082,u,.002,.8,1.12),
            (.164,.057,.061,u,.002,.89,.84),(.185,.061,.067,u,.002,1,1.04),
            (.228,.054,.063,u,.002,1,.95),(.351,.064,.073,u,.004,1,1.05),
            (.422,.062,.071,u,-.013,1,.93),(.461,.062,.079,u,-.021,.89,.91),
            (.488,.064,.08,u,-.022,1,1.03),(.523,.051,.056,u,-.022,1,.88)]
    use = [range(10),(0,2,5,7,9),(0,6,8)][lod]
    if not lod:
        rows[8]=knee
        use=range(9)
    below = leg * (1.113 if hero else 1.)
    garment('pants',[(rows[i][0],rows[i][1]*mix(below,leg,smooth(.305,.474,rows[i][0])),rows[i][2]*leg,
                      *rows[i][3:]) for i in use],n,'shin',s)
    if style=='special' and lod<2:
        tab('belt',u,.453,-.096,.113,.111,.044)
        tab('trim',u,.466,-.12,.083,.074,.019)
    part('foot'+t,[u,.106,0])
    footwear(u,s)
    a = (.17 if woman else .193)*s
    arm = .85 if woman else (1.038 if hero else 1.)
    part('arm'+t,[a,1.4,0])
    rows = [(1.11,.048,.054,a*1.174,.026,1,.925),(1.148,.066,.071,a*1.172,.025,1,.96),
            (1.182,.066,.072,a*1.16,.024,1,1.029),(1.212,.067,.073,a*1.14,.015,1,.969),
            (1.238,.071,.076,a*1.135,.011,.94,1.052),(1.291,.075,.082,a*1.09,.006,1,1.012),
            (1.372,.081,.091,a,0,1,1.1),(1.408,.076,.087,a-.005*s,0,1,1.06),
            (1.436,.067,.074,a-.017*s,.001,1,1.18),(1.459,.056,.055,a-.029*s,0,1,1.14),
            (1.471,.026,.031,a-.044*s,0,1,1.12)]
    if not lod:
        elbow=(1.136,.064,.069,a*1.17,.026,1,.944)
        rows[0]=elbow
    use = [range(11),(0,2,5,7,9,10),(0,3,7,9)][lod]
    garment('jacket',[(rows[i][0],rows[i][1]*arm,rows[i][2]*arm,*rows[i][3:]) for i in use],n,'arm',s)
    if style=='special' and lod<2:
        ring('belt',[(1.35,.093,.104,a,0,.92,.78),
                    (1.415,.093,.098,a,0,.92,1.01),
                    (1.456,.071,.082,a-.015*s,0,.94,1.14),
                    (1.477,.051,.056,a-.023*s,0,1,.85)],14 if not lod else 7)
    if style=='hero' and not lod:
        # Welt on the upper sleeve and a single red zip pull.
        if s==-1:
            tab('belt',a-.07,1.309,.014,.026,.092,.064)
            tab('trim',a-.085,1.319,.014,.005,.009,.067)
            tab('stripe',a-.087,1.31,.04,.005,.023,.005)
    if style in ('officer','dps','special') and lod!=2:
        tab('navy',a+.073*s,1.302,-.003,.025,.069,.053)
        tab('gold',a+.087*s,1.306,-.003,.006,.039,.026)
        for j,c in enumerate(['ivory','blue','red']):
            tab(c,a+.086*s,1.367-j*.009,.0,.005,.008,.043)
    w = a*1.27
    part('fore'+t,[a*1.17,1.136,.032])
    rows = [(.839,.045,.052,w,-.05,1,.74),(.883,.053,.058,w,-.037,1,.931),
            (.912,.059,.066,w,-.031,1,1.08),(.945,.057,.063,w*1.007,-.021,1,.952),
            (.97,.062,.067,w,-.013,1,1.043),(1.035,.067,.072,w*.983,.007,1,1.),
            (1.096,.069,.074,a*1.196,.021,1,1.026),(1.13,.065,.071,a*1.18,.026,1,.95),
            (1.164,.047,.052,a*1.17,.025,1,.88)]
    if not lod:rows[-1]=elbow
    use = [range(9),(0,2,4,6,8),(0,5,8)][lod]
    garment('jacket',[(rows[i][0],rows[i][1]*arm,rows[i][2]*arm,*rows[i][3:]) for i in use],n,'fore',s)
    if lod!=2:
        cuff = 'ivory' if style in ['groom','bride'] else 'liner'
        ring(cuff,[(.814,.039*arm,.044*arm,w,-.055,1,.736),(.819,.041*arm,.046*arm,w,-.053,1,1.031),
                   (.853,.041*arm,.046*arm,w,-.046,1,.886),(.862,.039*arm,.043*arm,w,-.041,1,.696)] if not lod else [
                   (.819,.04*arm,.044*arm,w,-.054),(.851,.041*arm,.046*arm,w,-.045),
                   (.862,.039*arm,.043*arm,w,-.042)],n)
    if not lod:
        ball('zip',w+s*.05*arm,.868,-.047,.004,.007,.006,6)
    part('hand'+t,[w,.835,-.052])
    hands(w,s)
    hold(w,s,t,False)
    hold(w,s,t,True)
    steering(w,s,t)
    if style in ('pilot','pilotF'):
        # A steeply raked bus wheel is nearly horizontal. Turn the axis of
        # the curled fingertips inside the palm so that the wrist stays in
        # line with the forearm. The seat rig applies the inverse rotation.
        a = .72
        for i,(x,y,z) in enumerate(seg['v']):
            k = smooth(.85,.792,y)
            dy,dz = y-.764,z+.063
            ny = .764+cos(a)*dy+sin(a)*dz
            nz = -.063-sin(a)*dy+cos(a)*dz
            seg['v'][i]=(x,mix(y,ny,k),mix(z,nz,k))
    if s==1:
        phone_grip(w)


def person(name, offset, level):
    global style, woman, lod
    style, lod = name,level
    woman = style in ['bride','coat','student','guide','town','pilotF','editor','knitter']
    begin(style+'.'+str(lod),offset)
    body()
    head()
    for side,token in [(1,'R'),(-1,'L')]:
        limbs(side,token)
    finish()


def packed(data):
    # Split vertices at colour boundaries once, offline. The runtime can then
    # read directly into typed buffers, with no triangulation or vertex map.
    vertices, triangles, flow = bytearray(),bytearray(),bytearray()
    remap,prev = {},0
    for mat,*corners in data['f']:
        for index in corners:
            key = mat,index
            if key not in remap:
                xyz = [round(x*10000) for x in data['v'][index]]
                remap[key] = len(remap)
                vertices.extend(struct.pack('<hhhBBBBBB',*xyz,*data['paint'][index],*data['rig'][index],mat))
                if mat==indices['hair'] and data['flow']:
                    flow.extend(round(255*clamp(x)) for x in data['flow'].get(index,(0.,0.)))
            # Neighbours along a strip are usually a few vertices apart.
            # Reserve 255 for an absolute 16-bit restart at a distant vertex.
            idx = remap[key]
            delta = idx-prev
            if -127 <= delta <= 127:
                triangles.append(127+delta)
            else:
                triangles.extend(struct.pack('<BH',255,idx))
            prev = idx
    encoded = dict(p=data['p'],v=base64.b64encode(vertices).decode(),f=base64.b64encode(triangles).decode(),
                   n=3*len(data['f']))
    if flow:
        encoded['flow'] = base64.b64encode(flow).decode()
    return encoded


if __name__ == '__main__':
    styles = ['hero','bride','coat','civilian','officer','driver','groom','guide','student','owner','town','walker','dps','special',
              'pilot','pilotF','commuter','editor','retired','knitter']
    for level in range(3):
        for i,name in enumerate(styles):
            person(name,i,level)
    bpy.context.preferences.filepaths.save_version = 0
    if not os.environ.get('RED_CITY_ACTOR_TEST'):
        bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'art/actors-v6.blend'), compress=True)
    parts,ids,skins,wrists = [],{},{},{}
    for name,body_parts in library.items():
        skins[name] = {}
        model,tier=name.split('.')
        # One hand pattern fits both shoulder widths and all 3 detail tiers.
        # The driver's y profile is affine from hip to knee, including every
        # hand vertex. The transport steering grip has its own wrist angle.
        if model=='hero' or abs(body_parts['handR']['p'][0])<.24:
            x,y,_=body_parts['handR']['p']
            scale=(actor_y(model,.82)-actor_y(model,.72))/.1
            wrists[model]=[x,y,round(scale,10)]
        count = 0
        for joint,data in body_parts.items():
            if model in wrists and joint.startswith(('hand','hold','wheel','fist','phone')):
                template='pilot' if model=='pilotF' and joint.startswith('wheel') else 'civilian'
                source=library[template+'.'+tier][joint]
                assert source['p'][2]==data['p'][2] and len(source['f'])==len(data['f'])
                if model=='hero':
                    assert all(.489<=v[1]<=.947 for v in data['v'])
                data=source
            encoded = packed(data)
            key = (tuple(encoded['p']),encoded['v'],encoded['f'],encoded.get('flow'))
            if key not in ids:
                ids[key] = len(parts)
                parts.append(encoded)
            skins[name][joint] = ids[key]
            if joint not in ('phoneR','badge') and not joint.startswith(('hold','fist','wheel')):
                count += len(data['f'])
        print(name,count,'triangles')
    face_pivots = {name:[round(actor_y(name,y),5) for y in (1.654,eye_y,1.692)] for name in styles}
    OUT.write_text(json.dumps({'palette':palette,'parts':parts,'skins':skins,'boneWeights':bones,'facePivots':face_pivots,
                               'wrists':wrists},separators=(',',':')))
    print('Exported',len(parts),'pieces to', OUT)
