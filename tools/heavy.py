"""Generate Red City's three delivery and works trucks and their traffic LODs.
blender -b --factory-startup --python-exit-code 1 -t 2 -P tools/heavy.py

Everything below is authored in metres, +Y up, -Z forward. Export uses the
actual Blender meshes. A separate colour slot follows each truck's paint.
"""
import base64
import bpy
import json
import random
import struct
from math import cos, sin, pi
from mathutils import Vector
from pathlib import Path

root = Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
bpy.context.scene.unit_settings.system = 'METRIC'
materials = {}
paint, dark, edge, glass, head, tail, amber = range(-1, -8, -1)
rubber = 0x171b1e
gasket = 0x101214
steel = 0x596062
chrome = 0xbfc4c1
frame = 0x323532
iron = 0x44463f
red = 0xb42821
ivory = 0xf1ead2
rim = 0xadaea7
markers = {glass:0x375261, head:0xfff0ce, tail:red, amber:0xd77932}
specs = {
    # length, width, radius, axle centres, paint
    'bread': (5.86, 2.09, .346, (-1.916, 1.634), 0xf1dfbc),
    'lorry': (6.54, 2.32, .453, (-2.034, 1.826), 0x517e88),
    'tipper': (7.56, 2.51, .525, (-2.45, .996, 2.336), 0xd35f26),
}


def material(code, tint):
    value = tint if code in [paint,dark,edge] else markers.get(code, code)
    key = code, value
    if key not in materials:
        gain = .6 if code == dark else 1.14 if code == edge else 1.
        m = bpy.data.materials.new(f'{value:06x}' + ({paint:' · cab',dark:' · skirt',edge:' · lip'}.get(code,'')))
        m.diffuse_color = tuple(min(1., gain*((value >> shift & 255) / 255)**2.2)
                                for shift in (16,8,0)) + (.6 if code == glass else 1.,)
        m.metallic = .34 if value in [steel, chrome, rim] else .06
        m.roughness = .18 if code == glass else .45
        m['code'] = code
        materials[key] = m
    return materials[key]


class Mesh:
    def __init__(self):
        self.vertices, self.faces, self.colors, self.map = [], [], [], {}

    def face(self, color, *points):
        indices = []
        for x,y,z in points:
            key = round(x*1000), round(-z*1000), round(y*1000)
            if key not in self.map:
                self.map[key] = len(self.vertices)
                self.vertices.append(tuple(i*.001 for i in key))
            indices.append(self.map[key])
        face = tuple(dict.fromkeys(indices))
        if len(face) >= 3:
            self.faces.append(face)
            self.colors.append(color)

    def mesh(self, name, tint=0):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.vertices, [], self.faces)
        mesh.update()
        assert not mesh.validate(verbose=True), name
        palette = {value:i for i,value in enumerate(dict.fromkeys(self.colors))}
        for code in palette:
            mesh.materials.append(material(code, tint))
        for f, rgb in zip(mesh.polygons, self.colors):
            f.material_index = palette[rgb]
        return mesh

    def join(self, color, a, b, closed=True):
        assert len(a) == len(b)
        for i in range(len(a)-(0 if closed else 1)):
            j=(i+1) % len(a)
            self.face(color, a[i], b[i], b[j], a[j])

    def prism(self, color, bottom, top, cap=True):
        self.join(color, bottom, top)
        if cap:
            self.face(color,*bottom)
            self.face(color,*reversed(top))

    def rect(self,x,y,z,w,d,r=0):
        u,v=w*.5,d*.5
        a=min(u,v,r)
        if a:
            return [(x+dx,y,z+dz) for dx,dz in (
                (-u,-v+a),(-u+a,-v),(u-a,-v),(u,-v+a),
                (u,v-a),(u-a,v),(-u+a,v),(-u,v-a))]
        return [(x-u,y,z-v),(x+u,y,z-v),(x+u,y,z+v),(x-u,y,z+v)]

    def box(self,color,x,y,z,w,h,d,r=0):
        self.prism(color,self.rect(x,y-h*.5,z,w,d,r),self.rect(x,y+h*.5,z,w,d,r))

    def loft(self,steps,cap=True):
        # y, half-width, front, rear, corner chamfer, colour of the section below
        prev=None
        for y,w,a,b,r,c in steps:
            ring=self.rect(0,y,(a+b)*.5,w*2,b-a,r)
            if prev:
                self.join(c,prev,ring)
            else:
                self.face(c,*ring)
            prev=ring
        if cap:self.face(c,*reversed(prev))

    def side(self,color,x,y,z,d,h):
        self.face(color,(x,y-h*.5,z-d*.5),(x,y+h*.5,z-d*.5),
                  (x,y+h*.5,z+d*.5),(x,y-h*.5,z+d*.5))

    def front(self,color,z,x,y,w,h):
        self.face(color,(x-w*.5,y-h*.5,z),(x-w*.5,y+h*.5,z),
                  (x+w*.5,y+h*.5,z),(x+w*.5,y-h*.5,z))

    def rod(self,color,a,b,r,n=6,cap=True):
        axis=(Vector(b)-Vector(a)).normalized()
        du=axis.orthogonal().normalized()
        dv=du.cross(axis)
        def ring(p):
            return [Vector(p)+du*(r*cos(2*pi*i/n))+dv*(r*sin(2*pi*i/n)) for i in range(n)]
        self.prism(color,ring(a),ring(b),cap)

    def disc(self,color,x,y,z,r,n=12):
        self.face(color,*[(x+r*cos(2*pi*i/n),y+r*sin(2*pi*i/n),z) for i in range(n)])

    def attach(self,collection,name,tint):
        obj=bpy.data.objects.new(name, self.mesh(name,tint))
        collection.objects.link(obj)
        return obj


def pack(mesh):
    # Quantise at 1 mm. Compact 16-bit streams tolerate shared positions
    # where adjacent flat faces have distinct colours, bevels and normals.
    p, f, palette = [], [], [m['code'] for m in mesh.materials]
    for v in mesh.vertices:
        x,z,y=v.co
        p.extend((round(x*1000),round(y*1000),round(-z*1000)))
    for face in mesh.polygons:
        assert len(face.vertices)<64
        f.append(face.material_index*64+len(face.vertices))
        f.extend(face.vertices)
    def stream(values,kind):
        return base64.b64encode(struct.pack('<'+str(len(values))+kind,*values)).decode()
    return dict(p=stream(p,'h'),f=stream(f,'H'),c=palette)


def tyre():
    m=Mesh()
    def point(x,r,a):
        return x,r*cos(a),r*sin(a)
    def circle(x,r,n=20):
        return [point(x,r,2*pi*i/n) for i in range(n)]
    prev=None
    for x,r,col in [
        (-.286,.882,rubber),(-.217,.973,0x1d1d1c),(.205,.973,0x1e1f1f),
        (.263,.927,0x25282a),(.289,.843,0x161a1c),
        (.293,.805,0x292a29),(.284,.591,0x1a1b1b),
        (.309,.541,rim),(.249,.502,0x696d69),(.216,.463,0x414442),
        (.275,.367,0x858881),(.303,.18,0x9d9f9b),
        (.361,.155,iron),(.388,.122,0x87887c)]:
        ring=circle(x,r)
        if prev:
            m.join(col,prev,ring)
        else:
            m.face(0x171819,*ring)
        prev=ring
    m.face(frame,*prev)
    for i in range(20):
        angle=i*pi/10
        for s in [-1,1]:
            a=angle+(s+1)*.056
            m.face(0x353330,point(.228*s,.977,a),point(.228*s,.977,a+.176),
                   point(.28*s,.914,a+.21),point(.28*s,.914,a+.041))
            m.face(0x2d2b29,point(.224*s,.99,a),point(.224*s,.99,a+.181),
                   point(.017*s,1,a+.288),point(.017*s,1,a+.1))
    for i in range(8):
        a=pi*i/4
        m.face(0x171615,*[point(x,r,a+u) for x,r,u in (
            (.25,.489,-.137),(.25,.489,.137),(.268,.433,.196),
            (.285,.364,.103),(.285,.364,-.103),(.268,.433,-.196))])
        _,y,z=point(0,.224,a+pi/8)
        m.rod(frame,(.302,y,z),(.333,y,z),.04,6,False)
        m.face(chrome,*[(.334,y+.034*cos(j*pi/3),z+.034*sin(j*pi/3)) for j in range(6)])
    return m.mesh('Разрезной диск и поперечный протектор')


class Truck:
    def __init__(self,model,lod):
        self.model=model
        self.lod=lod
        self.close=lod==0
        self.far=lod==2
        self.bread=model=='bread'
        self.lorry=model=='lorry'
        self.tipper=model=='tipper'
        l,w,self.r,self.axles,self.tint=specs[model]
        self.w=w*.5
        self.l=l*.5
        self.body=Mesh()
        self.windows=[]
        self.bulbs=[]
        self.mirrors=[]
        self.inner=Mesh()
        self.eyex,self.eyey,self.eyez={
            'bread':(-.445,1.704,-1.542),'lorry':(-.48,1.943,-1.428),'tipper':(-.586,2.421,-2.482),
        }[model]
        # Sill, header, front of roof and rear wall of cabin. Higher
        # seating and a split upright windscreen in the cab-over.
        self.cw,self.sill,self.header,self.wind,self.brow,self.back={
            'bread':(.976,1.286,2.015,-2.317,-1.804,-.89),
            'lorry':(.927,1.594,2.214,-2.304,-1.922,-.822),
            'tipper':(1.165,1.966,2.828,-3.591,-3.41,-1.732),
        }[model]
        self.plate=[.421 if self.bread else .577 if self.lorry else .642,
                    .538 if self.bread else .662 if self.lorry else .739]
        self.tread=self.w-.343*self.r
        self.front=min(self.tread,self.cw-.198*self.r) if self.bread else self.tread-.019
        self.chassis()
        self.cabin()
        if self.bread:
            self.delivery()
        elif self.lorry:
            self.bonnet()
            self.timber()
        else:
            self.cabover()
            self.skip()
        self.tailboard()

    def lamp(self,key,x,y,z,w,h,r=0):
        if self.close:
            self.bulbs.append([key,x,y,z,w,h,r])
            return
        if key in ['head','tail','mark']:
            self.body.front({'head':head,'tail':tail,'mark':amber}[key],z,x,y,w,h)

    def chassis(self):
        m,w,l,r=self.body,self.w,self.l,self.r
        if self.far:
            m.box(frame,0,r+.12,0,w*1.54,r*.85,l*1.8)
        else:
            for s in [-1,1]:
                m.box(frame,s*.444,r+.174,0,.107,.194,2*l-.38)
                if self.close:
                    m.box(iron,s*.444,r+.256,0,.13,.043,2*l-.36)
                    m.box(iron,s*.444,r+.077,0,.13,.043,2*l-.36)
            if self.close:
                for z in [self.axles[0]+.69,.2,l-.534]:
                    m.box(frame,0,r+.165,z,1.196,.128,.081)
        if self.close:
            for i,z in enumerate(self.axles):
                m.rod(frame,(-self.tread,r,z),(self.tread,r,z),r*.178,8,False)
                m.rod(iron,(0,r,z-.177),(0,r,z+.163),r*.427,9)
                for s in [-1,1]:
                    for j in range(3):
                        m.box(iron,s*.457,r+.102+j*.027,z,.082,.022,1.045-j*.16)
                    m.rod(steel,(s*.494,r+.031,z-.06),(s*.477,r+.367,z-.254),.037)
            m.rod(gasket,(0,r,-1.64),(0,r,self.axles[-1]),.058)
        else:
            # Merge static wheels into one draw call at traffic distances.
            for i,z in enumerate(self.axles):
                for s in [-1,1]:
                    x=s*(self.front if i==0 else self.tread)
                    n=7 if self.far else 11
                    x0=x-s*(.23 if i else .29)*r
                    x1=x+s*.28*r
                    m.rod(rubber,(x0,r,z),(x1,r,z),r,n,False)
                    def side(x,rad,color):
                        m.face(color,*[(x,r+rad*r*cos(j*2*pi/n),z+rad*r*sin(j*2*pi/n)) for j in range(n)])
                    side(x1,1,rubber)
                    side(x1+(.044 if self.far else .013)*s,.554,rim)
                    if not self.far:
                        side(x0,1,rubber)
                        side(x1+.025*s,.283,iron)
        if self.far:
            return
        # The filler and two straps remain legible on the kerb side.
        q=.346 if self.bread else .465
        for s in [-1,1]:
            x=s*(w-.296)
            z=.273 if self.bread else -.107
            m.box(steel if s<0 else frame,x,r+.12,z,.459,q,.814,.06 if self.close else 0)
            if self.close:
                for u in [-.25,.25]:
                    m.box(iron,x,r+.12,z+u,.472,q+.033,.063)
                    m.box(iron,x*.754,r+.121,z+u,s*x*.622,.077,.081)
                    m.box(steel,x,r+.118-q*.5,z+u,.482,.04,.067)
                if s<0:
                    m.rod(rubber,(x-.106,r+q*.5+.119,z-.046),(x-.106,r+q*.5+.166,z-.046),.054,9)
                else:
                    m.side(gasket,x+.235,r+.131,z,.205,.048)
                if not self.bread:
                    m.box(iron,x,r-.006,z+.668,.084,.085,.581)
                    m.box(frame,x,r+.299,z+.668,.089,.085,.581)
                    m.box(iron,x,r+.145,z+.911,.067,.34,.058)
                    m.box(frame,x*.755,r+.281,z+.826,x*s*.485,.063,.064)
        self.mudguards()

    def mudguards(self):
        m,r=self.body,self.r
        for i,z in enumerate(self.axles):
            for s in [-1,1]:
                x=(self.front if i==0 else self.tread)
                lip=x+.374*r
                if i and self.tipper and i==1:
                    continue
                if i and self.tipper:
                    m.box(frame,s*(x-.3*r),2*r+.076,1.667,1.2*r,.064,2.594)
                    m.box(rubber,s*(x-.3*r),r+.094,2.956,1.223*r,.803,.042)
                    if self.close:
                        m.front(ivory,2.981,s*(x-.3*r),.319,.39,.066)
                    continue
                n=11 if self.close else 5
                outer=[]; inner=[]; rim=[]
                for j in range(n+1):
                    a=-.073+j*(pi+.146)/n
                    def bend(u,rr):
                        return s*u, r+rr*sin(a), z+rr*cos(a)
                    outer.append(bend(lip,r+.096))
                    inner.append(bend(lip,r+.056))
                    rim.append(bend(x-(.894 if i else .439)*r,r+.096))
                c=dark if not i and not self.tipper else rubber
                m.join(c,rim,outer,False)
                m.join(rubber,inner,outer,False)
                if self.close:
                    roll=[(a,b-.012,d) for a,b,d in outer]
                    m.join(steel,[(a+s*.004,b,d) for a,b,d in outer],
                           [(a+s*.004,b,d) for a,b,d in roll],False)
                    if i:
                        m.box(rubber,s*(x-.3*r),r-.045,z+r+.109,1.22*r,r-.065,.031)

    def cabin(self):
        m=self.body
        w,y,h,a,t,b=self.cw,self.sill,self.header,self.wind,self.brow,self.back
        taper=.065 if self.bread else .034
        # The lower front quarters curve around each steering wheel.
        z=self.axles[0]
        bottom=.4 if self.bread else .74 if self.lorry else .887
        wheel_top=self.r*2+.117
        lead=a if self.lorry else (-3.644 if self.tipper else -2.803)
        if self.far:
            m.box(paint,0,(y+bottom)*.5,(lead+b)*.5,w*2,y-bottom,b-lead)
            m.box(paint,0,h+.056,(t+b)*.5,(w-taper)*2,.143,b-t+.12)
        else:
            arch=wheel_top+.028
            # Lower narrow section keeps both wheel wells recessed.
            if not self.lorry:
                narrow=self.front-self.r*.552
                m.box(dark,0,(arch+bottom)*.5,(lead+b)*.5,narrow*2,arch-bottom,b-lead)
                m.box(paint,0,(arch+bottom)*.5,(lead+z-self.r-.116)*.5,w*2,
                      arch-bottom,z-self.r-.116-lead,.078)
                m.box(dark,0,(arch+bottom)*.5,(b+z+self.r+.113)*.5,w*2,
                      arch-bottom,b-z-self.r-.113,.048)
                for s in [-1,1]:
                    # Fill the corner panels tangent to the arch instead of
                    # covering the wheel with a square door.
                    n=12 if self.close else 6
                    for j in range(n):
                        p=j*pi/n; q=(j+1)*pi/n
                        def ring(theta):
                            return s*(w-.022),self.r+(self.r+.093)*sin(theta),z+(self.r+.109)*cos(theta)
                        u,v=ring(p),ring(q)
                        m.face(dark,u,v,(v[0],arch,v[2]),(u[0],arch,u[2]))
            if self.bread:
                m.loft([(arch,w-.012,lead,b,.09,dark),(arch+.084,w,lead+.047,b,.088,paint),
                        (y-.084,w,a-.082,b,.086,paint),(y,w-.014,a-.04,b,.06,paint)],not self.close)
            elif self.lorry:
                m.loft([(bottom,w-.061,a+.166,b-.036,.087,dark),
                        (bottom+.063,w,a+.132,b,.101,paint),
                        (y-.078,w,a+.039,b,.11,paint),(y,w-.009,a-.026,b,.069,paint)],not self.close)
            else:
                m.loft([(arch,w-.01,lead,b,.064,dark),(y-.078,w,lead,b,.056,paint),
                        (y,w-.009,a-.037,b,.044,paint)],not self.close)
            m.loft([(h-.012,w-taper,t-.034,b,.063,paint),
                    (h+.062,w-taper+.008,t-.031,b,.083,edge),
                    (h+.138,w-taper-.035,t+.033,b-.03,.081,paint),
                    (h+.168,w-taper-.104,t+.102,b-.09,.06,paint)])
            if self.close:
                m.box(dark,0,h+.025,(b+t)*.5,2*(w-taper+.019),.025,b-t+.085,.056)
                for i in [-2,-1,0,1,2]:
                    m.box(edge,i*.291,h+.171,(t+b)*.5,.041,.013,b-t-.263,.014)
        # Top and bottom corners of each pane are also exported to drive
        # wipers, the interior rain shader and impact fragments.
        aw=w-.035; bw=w-taper
        def pane(bit,corners):
            self.windows.append(dict(bit=bit,corners=corners))
            if not self.close:
                m.face(glass,*corners)
                return
            centre=sum([Vector(q) for q in corners],Vector((0,0,0)))/4
            border=[]; reveal=[]
            for point in corners:
                offset=Vector(point)-centre
                border.append(tuple(centre+offset*1.051))
                reveal.append(tuple(centre+offset*1.029))
            m.join(gasket,corners,reveal)
            m.join(0x484644,reveal,border)
        fl=(-aw+.054,y,a);fr=(aw-.054,y,a)
        tl=(-bw+.054,h,t);tr=(bw-.054,h,t)
        pane(4,[fl,fr,tr,tl])
        if self.tipper and not self.far:
            m.face(gasket,(-.014,y,a-.014),(.014,y,a-.014),(.014,h,t-.014),(-.014,h,t-.014))
        m.box(dark,0,(y+h)*.5,b-.037,w*1.74,h-y,.074)
        for s in [-1,1]:
            f=(s*(aw-.054),y,a)
            k=(s*(bw-.054),h,t)
            side=[(s*aw,y,a+.111),(s*aw,y,b-.166),(s*bw,h,b-.225),(s*bw,h,t+.121)]
            pane(0 if s<0 else 1,side)
            m.face(paint,f,k,side[3],side[0])
            m.face(paint,side[1],side[2],(s*bw,h,b-.053),(s*aw,y,b-.043))
            m.face(paint,(s*bw,h,b-.053),(s*aw,y,b-.043),(s*w*.86,y,b-.005),(s*w*.86,h,b-.005))
            if self.far:continue
            if self.close:
                m.rod(dark,f,k,.035,6,False)
                m.rod(paint,(s*(aw+.003),y,a+.106),(s*(bw+.004),h,t+.12),.032,5,False)
                m.rod(rubber,(s*(aw-.012),y,b-.165),(s*(bw-.013),h,b-.224),.019,5,False)
                m.box(gasket,s*(aw+.002),y-.014,(a+b)*.5,.055,.046,b-a-.134)
                m.box(dark,s*(w+.002),y-.112,(a+b)*.5,.014,.025,b-a-.116)
                if self.lorry or self.tipper:
                    m.rod(gasket,(s*aw,y,a+.471),(s*bw,h,t+.328),.019,5,False)
                    m.box(steel,s*(aw+.004),y+.052,a+.475,.025,.023,.084)
                # Recessed latch, a thin door shut line and steel step.
                m.box(dark,s*(w+.012),y-.197,b-.337,.022,.079,.261,.008)
                m.box(gasket,s*(w+.025),y-.188,b-.337,.029,.038,.197)
                m.box(chrome,s*(w+.041),y-.18,b-.337,.007,.015,.163)
                jamb=arch if not self.lorry else bottom+.053
                m.side(iron,s*(w+.005),(jamb+y-.066)*.5,b-.119,.014,y-.066-jamb)
                m.side(iron,s*(w+.004),(jamb+y-.066)*.5,a+.172,.013,y-.066-jamb)
                m.side(iron,s*(w+.004),jamb,(a+b+.053)*.5,b-a-.291,.022)
                m.box(rubber,s*(w-.032),bottom+.045,b-.33,.252,.051,.572)
                if self.lorry:
                    m.box(frame,s*.993,bottom-.177,b-.381,.348,.061,.791)
                    for j in [-1,0,1]:
                        m.box(steel,s*(.989+.083*j),bottom-.136,b-.381,.029,.019,.723)
                    m.box(iron,s*.882,bottom-.09,b-.19,.063,.133,.067)
                if self.tipper:
                    for j in range(2):
                        step=bottom-.178-.247*j
                        m.box(frame,s*(w-.14),step,a+.313,.35,.055,.456)
                        m.side(chrome,s*(w+.037),step+.008,a+.313,.427,.022)
                    m.box(iron,s*(w-.279),bottom-.185,a+.106,.088,.471,.055)
                    m.box(iron,s*(w-.279),bottom-.185,a+.518,.088,.471,.055)
                    m.rod(frame,(s*(w+.037),y-.572,b-.169),(s*(w+.037),y+.104,b-.169),.017)
                    for j in [-.573,.104]:
                        m.rod(frame,(s*(w-.042),y+j,b-.169),(s*(w+.047),y+j,b-.169),.019)
            # Arm, case and offset wing mirror. Its first-person face uses
            # the same offset for the small rear-view render target.
            x=w+(.287 if self.lorry else .202)
            my=y+(.444 if self.lorry else .359 if self.tipper else .266)
            mz=a+.195
            mw=.143 if self.bread else .176
            mh=.289 if self.bread else .406
            self.mirrors.append([s*x,my,mz+.061,mw-.02,mh-.026])
            if self.close:
                m.rod(iron,(s*(w-.051),y+.011,a+.24),(s*x,my-.074,mz-.014),.018)
                m.rod(iron,(s*(w-.02),y-.147,a+.214),(s*x,my-.101,mz-.014),.015)
                m.box(rubber,s*x,my,mz,mw,mh,.109,.043)
                m.front(0x617381,mz+.057,s*x,my,mw-.02,mh-.026)
            else:
                m.box(rubber,s*x,my,mz,mw,mh,.08)
                m.face(rubber,(s*w,y,mz),(s*x,my,mz),(s*x,my-.046,mz),(s*w,y-.049,mz))
                m.side(rubber,s*(w+.004),y-.178,b-.308,.194,.054)
        if not self.close:return
        i=self.inner
        for s in [-1,1]:
            x=abs(self.eyex)*s
            i.box(0x28282c,x,self.eyey-.469,self.eyez+.155,.515,.706,.144,.061)
            i.box(0x32353a,x,self.eyey-.109,self.eyez+.127,.33,.204,.123,.048)
            i.box(steel,x,self.eyey-.211,self.eyez+.127,.028,.147,.024)
        i.box(0x252327,0,y+.021,a+.291,2*aw-.065,.094,.544,.064)
        i.box(rubber,self.eyex,y+.09,a+.353,.435,.099,.149,.046)
        for j in range(14):
            p=j*pi/7;q=(j+1)*pi/7
            def pt(theta):
                return self.eyex+.182*cos(theta),y+.084+.136*sin(theta),self.eyez-.441-.097*sin(theta)
            i.rod(rubber,pt(p),pt(q),.016,4,False)
        i.rod(steel,pt(0),pt(pi),.022,5,False)

    def bread_sign(self,side,x,y,z,scale,color):
        # Cyrillic ХЛЕБ assembled from four vector stencils. The bakery
        # uses a three-grain ear on both long flanks and the rear door.
        letters=[
            [(0,0,.68,1),(.68,0,0,1)],
            [(0,0,.28,1),(.28,1,.68,1),(.68,1,.68,0)],
            [(0,0,0,1),(0,1,.64,1),(0,.5,.495,.5),(0,0,.64,0)],
            [(0,0,0,1),(0,1,.647,1),(0,.52,.55,.52),(.55,.52,.69,.383),
             (.69,.383,.69,.105),(.69,.105,.55,0),(.55,0,0,0)],
        ]
        def at(u,v):
            if side:return x,y+scale*(v-.5),z-side*scale*(u-1.773)
            return x+scale*(u-1.773),y+scale*(v-.5),z
        for i,letter in enumerate(letters):
            for a,b,c,d in letter:
                dx,dy=c-a,d-b
                fac=.085/(dx*dx+dy*dy)**.5
                dx,dy=dx*fac,dy*fac
                u=i*.944
                self.body.face(color,at(u+a-dy-dx,b+dx-dy),at(u+c-dy+dx,d+dx+dy),
                               at(u+c+dy+dx,d-dx+dy),at(u+a+dy-dx,b-dx-dy))
        if self.close:
            for j in (0,1):
                u=4.068 if j else -.582
                self.body.face(color,at(u-.028,-.166),at(u-.022,1.127),at(u+.016,1.127),at(u+.029,-.166))
                for k in range(3):
                    v=.019+k*.327
                    for s in [-1,1]:
                        self.body.face(color,at(u,v),at(u+s*.191,v+.084),
                                       at(u+s*.287,v+.328),at(u+s*.073,v+.261))

    def driver(self):
        # A separate, removable occupant. Arm and wrist centres align
        # with the exterior steering wheel even on the tall tipper cab.
        m=Mesh()
        x,y,z=self.eyex,self.eyey,self.eyez
        coat=0x284560 if self.bread else 0x453731 if self.lorry else 0x414754
        vest=0xd88436 if self.lorry else 0xd5be44
        hair=0x322622 if self.bread else 0x513b33
        skin=0xc9906c
        def segment(steps,n=10):
            prev=None
            for h,w,d,v,color in steps:
                ring=[(x+w*sin(2*pi*j/n),y+h,z+v-d*cos(2*pi*j/n)) for j in range(n)]
                if prev:m.join(color,prev,ring)
                else:m.face(color,*ring)
                prev=ring
            m.face(color,*reversed(prev))
        segment([(-.563,.165,.122,.018,coat),(-.326,.203,.157,.021,coat),
                 (-.224,.218,.116,.021,coat),(-.179,.093,.092,.03,coat)])
        segment([(-.202,.078,.073,.02,skin),(-.073,.063,.071,.019,skin)],8)
        segment([(-.114,.042,.058,-.017,skin),(-.071,.078,.087,.001,skin),
                 (-.023,.095,.102,.016,skin),(.062,.092,.106,.019,skin),
                 (.103,.084,.093,.019,hair),(.137,.043,.066,.023,hair)])
        m.face(0xc38362,(x-.021,y-.051,z-.078),(x,y-.048,z-.112),(x+.019,y-.046,z-.078),
               (x,y+.016,z-.084))
        m.front(0x743f32,z-.09,x,y-.069,.054,.009)
        if self.lorry:
            segment([(-.111,.048,.052,-.026,hair),(-.073,.08,.096,.001,hair)])
        if self.tipper or self.bread:
            hat=0x373a43 if self.tipper else 0x34527c
            segment([(.045,.109,.123,.018,hat),(.096,.109,.121,.018,hat),
                     (.134,.081,.099,.022,hat),(.154,.036,.058,.022,hat)])
            if self.tipper:
                m.box(hat,x,y+.049,z-.118,.192,.014,.134,.045)
        else:
            segment([(.043,.092,.109,.018,hair),(.082,.1,.112,.026,hair),
                     (.137,.062,.083,.026,hair)])
        for s in [-1,1]:
            m.front(hair,z-.086,x+s*.041,y+.019,.047,.011)
            m.front(gasket,z-.085,x+s*.041,y,.024,.009)
            m.rod(skin,(x+s*.094,y-.034,z+.014),(x+s*.094,y+.011,z+.014),.018,6)
            if not self.bread:
                m.face(vest,(x+s*.068,y-.189,z-.064),(x+s*.153,y-.213,z-.091),
                       (x+s*.142,y-.568,z-.104),(x+s*.014,y-.568,z-.149))
                m.front(0xd9d3b5,z-.149,x+s*.077,y-.346,.109,.04)
            shoulder=(x+s*.18,y-.253,z+.018)
            elbow=(x+s*.237,y-.394,z-.176)
            hand=(x+s*.157,self.sill+.147,z-.488)
            m.rod(coat,shoulder,elbow,.072,8)
            m.rod(coat,elbow,hand,.061,8)
            m.rod(skin,(hand[0],hand[1]-.033,hand[2]),(hand[0],hand[1]+.049,hand[2]),.043,7)
        return m

    def delivery(self):
        m,l,w=self.body,self.l,self.w
        # Low sloping engine cover and paired lenses on a delivery cab.
        if self.close:
            m.loft([(.679,.799,-2.841,-2.392,.095,dark),(.843,.78,-2.811,-2.369,.103,paint),
                    (1.216,.779,-2.426,-2.329,.039,paint),(1.262,.761,-2.379,-2.318,.023,edge)])
            m.box(gasket,0,.732,-2.848,.96,.241,.077,.034)
            for i in range(4):
                m.box(chrome if i==3 else steel,0,.649+.054*i,-2.892,.759+.043*i,.019,.022)
            m.box(steel,0,.734,-2.906,.063,.137,.021)
        elif not self.far:
            m.front(gasket,-2.836,0,.746,.848,.21)
        m.box(rubber,0,.454,-l+.112,1.962,.288,.224,.061 if self.close else 0)
        if self.close:
            m.box(steel,0,.557,-l+.013,1.772,.024,.044,.014)
            m.front(gasket,-l-.003,0,.412,.625,.166)
        for s in [-1,1]:
            if self.close:
                m.box(gasket,s*.666,.77,-2.841,.419,.233,.047,.021)
                m.box(chrome,s*.666,.774,-2.858,.395,.209,.029,.012)
                m.front(0x202126,-l-.006,s*.658,.414,.36,.158)
                m.front(0x938e7c,-l-.008,s*.694,.424,.183,.068)
            self.lamp('head',s*.622,.776,-2.876,.279,.173)
            self.lamp('blink',s*.819,.776,-2.877,.086,.173)
        a,b=-.776,l-.066
        d=b-a;z=(a+b)*.5
        m.box(0xe4ddca,0,1.833,z,w*2-.034,1.833,d,.037 if self.close else 0)
        m.box(0x433e38,0,.889,z,w*2,.113,d+.019)
        if self.far:
            for s in [-1,1]:
                m.side(0x9d2820,s*(w+.023),1.92,z,d-.064,.653)
            m.front(0x9d2820,b+.047,0,1.738,2*w-.058,.618)
            m.front(iron,-2.889,0,.75,.859,.234)
        if self.far:return
        m.box(steel,0,2.724,z,w*2,.092,d+.031)
        m.front(0xa82a22,b+.003,0,1.738,2*w-.058,.618)
        self.bread_sign(0,0,1.769,b+.008,.312,ivory)
        for s in [-1,1]:
            x=s*(w-.012)
            m.side(0x9d2820,x,1.92,z,d-.064,.653)
            for k in [-1,1]:
                m.side(0xc98739,x,1.92+.373*k,z,d-.048,.056)
            self.bread_sign(s,x+s*.002,1.934,z,.389,ivory)
            for k in [-1,1]:
                m.box(steel,s*(w-.029),1.812,z+k*(d*.5-.028),.045,1.782,.057)
            if not self.close:continue
            m.front(chrome,b+.016,s*.945,1.822,.048,1.782)
            m.front(red,b+.019,s*.937,1.228,.058,.223)
            # Four independent vertical bread-tray compartments on the
            # pavement side. Each has a locking plate and two hinges.
            if s>0:
                for j in range(4):
                    x=s*w
                    mid=a+d*(j+.5)*.25
                    right=a+d*(j+1)*.25
                    m.side(gasket,x,1.818,right-.019,.031,1.79)
                    m.side(chrome,x+.002,1.818,right-.019,.01,1.79)
                    for yy in [1.149,2.484]:
                        m.box(iron,x,yy,right-.079,.027,.059,.139)
                        m.box(chrome,x+.017,yy,right-.054,.015,.033,.036)
                    m.box(iron,x,1.199,mid-.292,.031,.119,.202)
                    m.box(chrome,x+.026,1.204,mid-.281,.033,.029,.135)
            else:
                m.side(steel,x,1.325,z,2.749,.014)
                for j in range(12):
                    m.side(steel,x,1.017,a+.143+.298*j,.022,.022)
            for j in range(5):
                m.front(iron,b+.013,s*.751,2.306+.039*j,.289,.019)
            self.lamp('mark',s*.941,2.571,b+.026,.135,.071)

    def bonnet(self):
        m,l=self.body,self.l
        if self.far:
            m.box(paint,0,1.103,-2.576,2.185,.722,1.122)
            m.front(ivory,-3.191,0,1.103,2.17,.71)
            m.front(iron,-3.229,0,1.051,.91,.481)
        else:
            # Rounded, narrow bonnet above full-width flared wings.
            m.loft([(.731,.572,-3.022,-2.236,.144,dark),
                    (1.297,.629,-3.139,-2.265,.128,paint),
                    (1.421,.589,-3.079,-2.273,.111,paint),
                    (1.477,.486,-3.036,-2.279,.113,edge),
                    (1.502,.394,-2.944,-2.311,.061,paint)])
            m.loft([(.695,.989,-3.129,-2.712,.082,ivory),
                    (.751,1.065,-3.139,-2.731,.058,ivory),
                    (1.263,1.065,-3.143,-2.71,.064,ivory),
                    (1.358,.979,-3.134,-2.68,.083,ivory)])
        m.box(gasket,0,.566,-l+.083,2.266,.193,.166,.035 if self.close else 0)
        if self.close:
            m.box(steel,0,.664,-l+.048,2.126,.024,.115,.039)
            m.front(0xb7af97,-3.148,0,1.02,1.143,.587)
            for i in range(-4,5):
                m.front(rubber,-3.152,i*.118,1.013,.064,.502)
                m.front(chrome,-3.156,i*.118-.034,1.011,.008,.487)
                for k in range(3):
                    m.front(iron,-3.155,i*.118,.888+.114*k,.062,.015)
            m.box(frame,0,1.394,-3.095,.424,.023,.036)
            m.box(steel,0,1.404,-3.096,.104,.033,.043)
        elif not self.far:
            m.front(frame,-3.149,0,1.041,.949,.484)
            for k in [-1,0,1]:
                m.front(ivory,-3.155,k*.225,1.041,.072,.494)
        for s in [-1,1]:
            if not self.far:
                x=.861*s
                if self.close:
                    track=None
                    for y,half,f,b,c in [(1.029,.257,-3.061,-1.39,dark),
                                         (1.134,.25,-3.061,-1.395,paint),
                                         (1.193,.226,-3.036,-1.485,paint),
                                         (1.218,.17,-2.991,-1.575,edge)]:
                        arc=m.rect(x,y,(f+b)/2,half*2,b-f,.076)
                        if track:m.join(c,track,arc)
                        else:m.face(dark,*arc)
                        track=arc
                    m.face(paint,*reversed(arc))
                else:
                    m.box(paint,x,1.12,-2.16,.477,.152,1.752)
                m.box(paint,x,.813,-2.835,.477,.512,.377,.067 if self.close else 0)
                m.box(paint,x,.896,-1.51,.45,.434,.247,.043 if self.close else 0)
            if self.close:
                # The rolled wing connects the bonnet shoulder to the
                # wheel opening. Leave a dark reveal below the lip.
                for j in range(12):
                    def pt(a):
                        return s*1.107,self.r+(self.r+.088)*sin(a),self.axles[0]+(self.r+.091)*cos(a)
                    left,right=pt(j*pi/12),pt((j+1)*pi/12)
                    m.face(paint,left,right,(s*1.107,1.08,right[2]),(s*1.107,1.08,left[2]))
                m.rod(gasket,(s*.842,.986,-3.124),(s*.842,.986,-3.163),.136,18)
                m.rod(chrome,(s*.842,.986,-3.162),(s*.842,.986,-3.181),.113,18)
                m.rod(gasket,(s*.842,1.223,-3.125),(s*.842,1.223,-3.162),.078,14)
                m.rod(chrome,(s*.842,1.223,-3.162),(s*.842,1.223,-3.18),.065,14)
                m.rod(iron,(s*.438,.601,-3.222),(s*.438,.708,-3.166),.032)
                m.rod(iron,(s*.438,.708,-3.166),(s*.438,.729,-3.046),.032)
                m.side(amber,s*1.122,1.111,-2.867,.109,.047)
                for j in range(6):
                    z=-2.785+j*.081
                    m.side(dark,s*.628,1.309,z,.036,.089)
                m.side(chrome,s*1.12,1.113,-2.34,.426,.027)
            self.lamp('head',s*.842,.986,-3.186,.22,.22,.104)
            self.lamp('blink',s*.842,1.223,-3.185,.12,.12,.059)

    def timber(self):
        m,l,w=self.body,self.l,self.w
        a,b=-.666,l-.081;z=(a+b)*.5;d=b-a
        m.box(0x584934,0,1.128,z,w*2,.163,d)
        m.box(0x435147,0,1.899,a,2*w,1.302,.083)
        if self.far:
            m.box(0x795b43,0,1.747,z,w*1.86,1.116,d-.064)
            for s in [-1,1]:
                m.side(0x414d3e,s*w,1.469,z,d,.575)
            return
        stain=0x5d634e
        oak=0xa48353
        for s in [-1,1]:
            m.box(stain,s*(w-.036),1.475,z,.067,.542,d)
            m.box(steel,s*(w-.027),1.766,z,.057,.063,d)
            if self.close:
                for i in range(4):
                    m.side(0x3c4539,s*(w+.001),1.294+i*.114,z,d,.023)
                    m.side(0x717459,s*(w+.001),1.318+i*.114,z,d,.014)
                for i in range(5):
                    m.box(iron,s*(w+.006),1.419,a+.083+i*(d-.18)/4,.029,.677,.067)
                    m.side(rim,s*(w+.023),1.491,a+.083+i*(d-.18)/4,.023,.023)
            for u in (-.994,.936):
                m.box(0x373f3d,s*w,1.85,z+u,.08,1.294,.096)
                m.side(amber,s*(w+.042),1.183,z+u,.114,.044)
                if self.close:
                    m.box(0x865635,s*w,2.457,z+u,.084,.047,.118)
                    m.rod(0xbe6932,(s*(w-.008),1.154,z+u+.091),(s*.959,2.356,z+u+.091),.03,5)
        for u in (-.994,.936):
            m.rod(0xbe6932,(-.971,2.326,z+u+.091),(.971,2.326,z+u+.091),.032,5)
        rng=random.Random(12)
        bark=[0x5c402c,0x76513a,0x6a4835,0x66442f,0x866447,0x77583e]
        grain=[0xd2a66c,0xbd8e5c,0xb18455,0xd7b278]
        for j in range(3):
            for i in range(5-j%2):
                x=(i-2+j%2*.5)*.394
                y=1.394+j*.347
                if not self.close and j==0:
                    continue
                r=.177+rng.random()*.024
                end=b-.016-rng.random()*.204
                if self.close:
                    m.rod(rng.choice(bark),(x,y,a+.105),(x,y,end),r,10)
                    cx,cy=x+.008*rng.random(),y-.014*rng.random()
                    m.disc(rng.choice(grain),cx,cy,end+.003,r*.911,10)
                    m.disc(0xb28652,cx,cy,end+.006,r*.554,9)
                    m.disc(0xc09061,cx-.011,cy,end+.008,r*.453,9)
                    m.disc(0x8f6741,cx-.014,cy-.012,end+.011,r*.126,7)
                    t=rng.random()*pi*2
                    m.face(0x825c40,(cx,cy,end+.014),(x+r*.781*cos(t),y+r*.78*sin(t),end+.014),
                           (x+r*.761*cos(t+.096),y+r*.76*sin(t+.096),end+.014))
                    if j==2:
                        for k in [-1,0,1]:
                            u=rng.random()*3
                            m.face(0x916644,(x+k*.098,y+r-.012,u-.67),(x+k*.098+.023,y+r-.012,u-.67),
                                   (x+k*.098-.021,y+r+.008,u+.287))
                else:
                    m.rod(0x614933,(x,y,a+.106),(x,y,end),r,6,False)
                    m.disc(oak,x,y,end+.004,r*.894,6)
        if not self.close:
            m.front(0x987449,b-.168,0,1.349,w*1.805,.282)
        for j in [-1,1]:
            m.front(0x9b2b1c,b+.004,j*.946,1.125,.272,.091)

    def cabover(self):
        m,l,w=self.body,self.l,self.w
        if self.far:
            m.box(paint,0,1.021,-3.382,2.282,.591,.514)
            m.front(rubber,-3.69,0,1.12,1.463,.291)
        else:
            m.loft([(.825,1.039,-3.603,-3.168,.062,dark),
                    (.915,1.133,-3.674,-3.117,.067,paint),
                    (1.314,1.159,-3.678,-3.139,.076,paint),
                    (1.392,1.148,-3.655,-3.123,.082,edge)])
            m.front(rubber,-3.681,0,1.12,1.463,.291)
            for i in range(2):
                m.front(paint,-3.684,0,1.067+.112*i,1.514,.031)
            m.front(paint,-3.686,0,1.115,.033,.304)
        m.box(rubber,0,.657,-l+.094,2.464,.263,.188,.064 if self.close else 0)
        if self.close:
            m.box(steel,0,.768,-l+.034,2.299,.022,.074,.021)
            for i in range(19):
                m.front(iron,-3.683,(i-9)*.076,1.114,.011,.287)
            m.front(dark,-3.648,0,1.427,1.971,.023)
            m.front(edge,-3.649,0,1.903,2.005,.046)
            m.front(0x733224,-3.65,0,1.572,.281,.079)
            for i in range(-1,2):
                m.front(chrome,-3.652,.079*i,1.572,.039,.049)
            # Round breather and its protective guard at rear of cab.
            m.rod(iron,(.764,1.164,-1.625),(.764,2.946,-1.625),.091,9)
            m.rod(gasket,(.764,2.861,-1.625),(.764,2.997,-1.625),.136,9)
            m.box(iron,-.713,2.97,-2.976,.179,.082,.168,.03)
        for s in [-1,1]:
            if self.close:
                m.rod(gasket,(s*.924,1.118,-3.669),(s*.924,1.118,-3.701),.14,18)
                m.rod(chrome,(s*.924,1.118,-3.699),(s*.924,1.118,-3.718),.113,18)
                for k in [0,.151]:
                    m.rod(0x5c5b52,(s*(.886+k),.658,-l+.007),(s*(.886+k),.658,-l-.009),.07,12)
                m.box(paint,s*1.086,1.646,-3.648,.073,.532,.072,.031)
                m.side(amber,s*1.17,1.684,-3.533,.139,.076)
                m.box(iron,s*.466,.488,-3.59,.094,.084,.274)
            self.lamp('head',s*.924,1.118,-3.723,.221,.221,.107)
            self.lamp('blink',s*1.037,.658,-l-.014,.126,.126,.059)
            self.lamp('fog',s*.886,.658,-l-.014,.126,.126,.059)
            self.lamp('mark',s*.895,2.897,-3.45,.101,.047)

    def skip(self):
        m,l,w=self.body,self.l,self.w
        a,b=-1.372,l-.121
        c=0x86503a
        orange=0xa64c26
        light=0xc25b28
        brown=0x673c2a
        # The hood over the cab is part of the U-shaped dump box.
        m.box(orange,0,3.073,-1.916,w*2-.026,.144,1.334)
        if self.far:
            m.box(orange,0,1.937,1.129,w*2,1.346,4.981)
            m.box(c,0,2.6,a,w*2,1.01,.082)
            return
        m.box(brown,0,1.306,.887,2.441,.144,4.447)
        m.box(orange,0,2.153,a,2*w,1.751,.128)
        for s in [-1,1]:
            def pos(y,z):
                return s*(w-.051),y,z
            outer=[pos(1.256,a),pos(1.256,b-.632),pos(1.824,b),
                   pos(2.598,b),pos(2.598,a)]
            inner=[(x-s*.079,y,z) for x,y,z in outer]
            m.face(orange,*outer)
            m.face(c,*reversed(inner))
            m.join(brown,outer,inner)
            m.box(light,s*(w-.067),2.628,(a+b)*.5,.134,.109,b-a+.063)
            m.box(brown,s*(w-.067),1.384,(a+b-.631)*.5,.133,.188,b-a-.624)
            m.box(c,s*(w-.074),2.786,a,.119,.44,.173)
            m.face(orange,pos(3.022,-2.586),pos(3.022,-1.378),pos(2.469,-1.376))
            m.side(light,s*(w-.046),3.051,-1.91,1.326,.054)
            for i in range(5):
                z=a+.177+i*1.071
                m.box(light,s*(w-.057),1.993,z,.113,1.196,.153)
                if self.close:
                    m.side(orange,s*(w+.003),1.999,z,.096,1.023)
                    m.side(0xe4c577,s*(w+.004),2.624,z,.302,.048)
                    m.side(amber,s*w,1.399,z,.117,.059)
                    for y in [1.617,2.468]:
                        m.side(brown,s*(w+.007),y,z,.036,.036)
                if not self.close: continue
                # Faded seams and a few thin scrape marks on the steel.
                for j in range(3):
                    zz=z+.229+j*.157
                    m.side(c,s*(w-.046),1.683+.182*j,zz,.131+.067*j,.008)
            if self.close:
                m.rod(iron,(s*.914,1.076,2.679),(s*.914,1.362,2.917),.127,9)
                m.box(frame,s*.714,1.112,2.597,.136,.132,.962)
                m.rod(steel,(s*.323,.656,-.521),(s*.323,1.368,-1.304),.079,8)
                m.rod(iron,(s*.323,.659,-.523),(s*.323,1.253,-1.159),.112,8)
                m.side(0xe3b44a,s*(w-.049),2.399,b-.243,.266,.054)
        m.face(brown,(-w,1.277,b-.644),(w,1.277,b-.644),(w,1.821,b),(-w,1.821,b))
        m.box(orange,0,2.196,b,2*w-.057,.787,.085)
        for y in [1.872,2.577]:
            m.box(light,0,y,b+.045,2*w,.116,.112)
        if self.close:
            for j in range(-3,4):
                x=j*.36
                m.box(light,x,2.199,b+.048,.092,.667,.107)
                m.front(brown,b+.107,x,2.199,.035,.568)
                if j%2:
                    m.front(red,b+.112,x,2.569,.23,.067)
            for s in [-1,1]:
                m.rod(iron,(s*.92,2.596,b+.031),(s*1.198,2.596,b+.031),.067,10)
                m.box(iron,s*1.012,1.834,b+.04,.078,.283,.11)
                for j in range(3):
                    x=(.579+j*.161)*s
                    m.face(0xe4cca8,(x,2.489,b+.113),(x+.098*s,2.489,b+.113),
                           (x+.235*s,2.262,b+.113),(x+.137*s,2.262,b+.113))
                # Recessed ladder, behind the plane of the tailgate.
                m.box(steel,s*.191,1.379,b-.217,.036,.908,.038)
            for j in range(3):
                m.box(iron,0,1.126+j*.231,b-.215,.391,.036,.044)
        # A low mound of river sand. Random deviations are seeded to avoid
        # per-vehicle geometry allocation. The lip is intentionally visible.
        if self.close:
            rand=random.Random(103)
            rows=[]
            for i in range(12):
                z=a+.145+(b-a-.33)*i/11
                row=[]
                for j in range(8):
                    x=1.118*(2*j/7-1)
                    y=2.341+sin(pi*i/11)*(.332+.267*sin(pi*j/7))+.085*rand.random()
                    row.append((x,y,z))
                if rows:
                    for j in range(7):
                        p,q,r,s=rows[-1][j],rows[-1][j+1],row[j+1],row[j]
                        m.face(rand.choice([0xb78d5a,0xb89564,0xb68f5f]),p,s,q)
                        m.face(rand.choice([0xb99769,0xb89263,0xb78756]),q,s,r)
                rows.append(row)
        else:
            m.box(0xb89464,0,2.556,.921,1.852,.36,3.14)

    def tailboard(self):
        m,w,l=self.body,self.w,self.l
        y=self.plate[1];z=l-.057
        m.box(iron,0,y,z,w*1.92,.17,.114)
        for s in [-1,1]:
            x=s*(w-.298)
            if self.close:
                m.box(iron,s*.412,y+.106,l-.104,.076,.492,.073)
                m.box(rubber,x,y,l-.013,.406,.181,.074,.033)
                m.front(0xa6a7a5,l+.028,x,y,.382,.15)
                m.front(0xa6a7a5,l+.005,s*.401,y,.114,.114)
                m.front(red,l+.009,s*.401,y,.109,.049)
            self.lamp('tail',x,y+.034,l+.032,.182,.062)
            self.lamp('stop',x,y-.034,l+.032,.182,.062)
            self.lamp('reverse',x-s*.138,y,l+.032,.079,.13)
            self.lamp('blink',x+s*.138,y,l+.032,.081,.13)


def attach(collection,mesh,name):
    obj=bpy.data.objects.new(name,mesh)
    collection.objects.link(obj)
    return obj


def create(model,wheel):
    result={}
    for lod,label in enumerate(['Street','Traffic','Skyline']):
        prefix=model+' · '+label
        collection=bpy.data.collections.new(prefix)
        bpy.context.scene.collection.children.link(collection)
        collection.hide_render=collection.hide_viewport=lod>0
        truck=Truck(model,lod)
        obj=truck.body.attach(collection,prefix,truck.tint)
        result[['near','mid','far'][lod]]=pack(obj.data)
        if not lod:
            inside=truck.inner.attach(collection,prefix+' · Interior',truck.tint)
            inside.parent=obj
            driver=truck.driver().attach(collection,prefix+' · Driver',truck.tint)
            driver.parent=obj
            result.update(dict(inside=pack(inside.data),driver=pack(driver.data),windows=truck.windows,
                mirrors=truck.mirrors,bulbs=truck.bulbs,plate=truck.plate,front=truck.front,
                tread=truck.tread,sill=truck.sill))
            previews=Mesh()
            for window in truck.windows: previews.face(glass,*window['corners'])
            for key,x,y,z,w,h,r in truck.bulbs:
                col=tail if key in ['stop','tail'] else head if key in ['head','reverse'] else amber
                if r: previews.disc(col,x,y,z,r,18)
                else: previews.front(col,z,x,y,w,h)
            previews.attach(collection,prefix+' · Lenses',truck.tint).parent=obj
            for i,z in enumerate(truck.axles):
                for s in [-1,1]:
                    for j in range(2 if i else 1):
                        x=s*((truck.tread if i else truck.front)-j*.604*truck.r)
                        tyre=attach(collection,wheel,model+' · Axle '+str(i+1))
                        tyre.location=(x,-z,truck.r)
                        tyre.scale=(truck.r,)*3
                        tyre.rotation_euler.z=pi if s<0 else 0
                        tyre.parent=obj
        obj.location.x={'bread':-3.74,'lorry':0,'tipper':3.74}[model]
        obj['model']=model
        obj['distance']=lod
        print(prefix,len(obj.data.vertices),'vertices',
              sum(len(p.vertices)-2 for p in obj.data.polygons),'triangles')
    return result


wheel=tyre()
payload={key:create(key,wheel) for key in specs}
payload['wheel']=pack(wheel)
(root/'src/vehicles/heavy.json').write_text(json.dumps(payload,separators=(',',':'))+'\n')
bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/heavy.blend'),compress=True)
