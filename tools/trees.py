"""Blender source and indexed canopy assets for the four park species."""
import bpy, json, math, random, struct, base64
from pathlib import Path
from mathutils import Vector
from math import sin, cos, pi
ROOT=Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
rand=random.Random(38491)
U=rand.uniform
Y=Vector((0,1,0))
X=Vector((1,0,0))
def horizontal(a):
    return Vector((cos(a),0,sin(a)))
def rotate(a):
    return Vector((a[0],-a[2],a[1]))
image=bpy.data.images.load(str(ROOT/'public/canopy.webp'))
image.pack()
material=bpy.data.materials.new('Авторские ветки и осенняя кора')
material.use_nodes=True
nodes=material.node_tree.nodes
bs=nodes.get('Principled BSDF')
tx=nodes.new('ShaderNodeTexImage')
tx.image=image
material.node_tree.links.new(tx.outputs[0],bs.inputs['Base Color'])
material.node_tree.links.new(tx.outputs[1],bs.inputs['Alpha'])
bs.inputs['Roughness'].default_value=.79
material.surface_render_method='DITHERED'

needle=material.copy()
needle.name='Хвоя и кора ели'
pine=bpy.data.images.load(str(ROOT/'public/pine.webp'))
pine.pack()
next(n for n in needle.node_tree.nodes if n.type=='TEX_IMAGE').image=pine

class Tree:
    def __init__(self,id):
        self.kind=id
        self.pos=[];self.attr=[];self.faces=[]
    def add(self,p,u,v,shade=1,bend=0):
        self.pos.append(p)
        self.attr.append((u,1-v,shade,bend))
        return len(self.pos)-1
    def tube(self,points,radii,sides,bark=1,trunk=False):
        towards=points[1]-points[0]
        unit=towards.normalized()
        tangent=(X if abs(unit.x)<.83 else Y).cross(unit).normalized()
        phase=U(0,1.1)
        for k,pos in enumerate(points):
            along=(points[min(k+1,len(points)-1)]-points[max(0,k-1)]).normalized()
            op=along.cross(tangent).normalized()
            tangent=op.cross(along).normalized()
            current=[]
            for j in range(sides+1):
                a=phase+pi*2*(j%sides)/sides
                dir=cos(a)*tangent+sin(a)*op
                here=pos+dir*radii[k]*(1+sin(a*3+phase)*.07)
                shade=(.73+.16*dir.y+U(-.037,.037))*bark
                if k==0 and pos.y<.03:shade*=.49
                v=1-k/(len(points)-1)
                if trunk:
                    # Follow the same rings with mirrored two-metre bark bands.
                    # The older nine-metre stretch erased the dark birch scars.
                    v=abs((k%6)/3-1)
                    if self.kind==0:
                        foot=[.17,.23,.49,.79,.96,1.08]
                        shade*=foot[min(k,5)]*(.77+.22*cos(a*3+pos.y*.91))
                    elif k<2:shade*=.49+.21*k
                i=self.add(here,(3.025+j*.95/sides)/4,(self.kind%3+.022+.95*v)/4,shade)
                current.append(i)
                if k and j:
                    self.faces.append((last[j-1],last[j],i,current[j-1]))
            last=current
    def leaves(self,c,r,span,inc,k=1,low=False):
        col=rand.randrange(3)
        w=horizontal(span)*(r*.5)
        v=(sin(inc)*Y+cos(inc)*horizontal(span+pi/2))*r*(U(.44,.62) if self.kind==0 else U(.382,.503))
        # Fold the fans so the region beneath the crown stays readable.
        fold=w.cross(v).normalized()*(r*U(.047,.132))
        row=3 if low else self.kind
        shade=k*U(.85,1.13)
        def point(u,t):
            p=c+w*(u*2-1)+v*(t*2-1)
            if u==.5:p+=fold
            if low:p.y=.023+U(0,.028)
            uv=((col+.014+u*.972)/4,(row+.014+(1-t)*.972)/4)
            return self.add(p,*uv,min(1.34,shade*(.69+.38*t)),0 if low else .3+.7*t)
        a,b,d,e,f,g=(point(u,t) for t in (0,1) for u in (0,.5,1))
        self.faces.extend([(a,b,f,e),(b,d,g,f)])
    def spray(self,base,a,distance,breadth,sag,shade):
        # The seam follows the branch. The needle fans fold down from
        # this ridge so they have volume both from below and from the side.
        col=rand.randrange(3)
        v=horizontal(a)
        w=horizontal(a+pi*.5)
        ids=[]
        for t in (0,1):
            for side in (-1,0,1):
                h=-sag*t-abs(side)*breadth*.29
                p=base+v*distance*t+w*(side*breadth*.5)+Y*h
                ids.append(self.add(p,(col+.50+side*.479)/4,(.98-.96*t)/4,shade*(1+.132*t-abs(side)*.164),.19+.81*t))
        i,j,k,l,m,n=ids
        self.faces.extend([(i,j,m,l),(j,k,n,m)])
    def conifer(self):
        tilt=horizontal(U(0,6.28))*.103
        trunk=lambda y:Y*y+tilt*(y/10)
        levels=[-.22,.19,.61,1.52,3.8,5.55,7.77,9.3,9.945]
        self.tube([trunk(y) for y in levels],[.312,.188,.161,.154,.109,.081,.05,.024,.004],8,.835)
        for i in range(5):
            arm=horizontal(i*1.257+U(-.23,.23))
            self.tube([trunk(.28),arm*.265+Y*.046,arm*.51-Y*.058],[.094,.067,.01],4,.63)
        for j in range(15):
            t=j/15
            y=1.58+8.22*t
            radius=2.49*(1-t**1.25)
            k=8 if j<9 else 6
            for i in range(k):
                a=j*2.4001+i*2*pi/k+U(-.136,.136)
                length=radius*U(.88,1.12)
                width=length*U(.648,.863)+.23
                sag=length*U(.028,.24)-.305*t
                base=trunk(y+U(-.132,.132))
                tip=base+horizontal(a)*length*.795-Y*sag
                if j<5:self.tube([base,tip],[.039-.014*t,.012],3,.72)
                light=(.69+.454*t)*U(.83,1.11)
                self.spray(base-horizontal(a)*.135,a,length+.18,width,sag,light)
                self.spray(base.lerp(tip,.323),a+U(-.53,.53),length*.72,width*.88,sag+.19,light*1.06)
        for j in range(4):self.spray(trunk(9.25),j*pi/2,.27,.54,-.84,1.12)
        return self
    def build(self):
        if self.kind==3:return self.conifer()
        birch=self.kind==0
        radius=[.142,.214,.196][self.kind]
        width=[2.5,3.54,3.063][self.kind]
        drift=horizontal(U(0,6.28))*U(.08,.54)
        axis=[]
        for i,y in enumerate([-.21,.21,.92,1.84,2.38,3.53,4.76,6.07,7.37,8.35,9.12]):
            axis.append(Y*y+drift*(y/10)+Vector((U(-.091,.091),0,U(-.103,.103)))*min(1,max(0,y)*.29))
        self.tube(axis,[radius*r for r in (1.59,1.108,.997,.93,.87,.79,.64,.48,.36,.19,.065)],8,trunk=True)
        for n in range(6):
            root=horizontal(n*1.047+U(-.36,.36))
            # Most roots disappear quickly into the soil. Vary their
            # exposed length, keeping the simulation's stem radius intact.
            shoulder=axis[1]+Y*U(-.19,.012)
            self.tube([shoulder,root*U(.166,.25)-Y*.015,root*U(.287,.55)-Y*.115],
                      [radius*.453,.043,.012],4,.185 if birch else .421)
        # Laterals spiral up from the trunk, then divide into two or
        # three slightly drooping tips. Maples spread further than birch.
        for n in range(16):
            u=n/16
            h=3+int(n*.375)
            start=axis[h].lerp(axis[h+1],(n*.375)%1)
            if birch:
                level=start.y+.725*(1-u)
                ring=min(9,h+int(level>axis[h+1].y))
                start=axis[ring].lerp(axis[ring+1],(level-axis[ring].y)/(axis[ring+1].y-axis[ring].y))
            a=n*2.39996+U(-.48,.48)
            dir=horizontal(a)
            branch=width*(.68+.338*sin(pi*(u+.062)))*U(.8,1.066)
            lift=U(.79,1.485)+.53*u
            mid=start+horizontal(a+U(-.34,.34))*branch*.43+Y*lift*.74
            tip=start+dir*branch*(.816 if birch else .879)+Y*lift
            self.tube([start,mid,tip],[radius*(.458-.245*u),radius*.191,.014],4,.94)
            self.leaves(tip.lerp(mid,.55),1.913 if birch else 2.27,a+.804,U(.703,1.392),.76+u*.27)
            for s in (-1,1):
                stem=mid.lerp(tip,U(.021,.34))
                reach=stem+horizontal(a+s*U(.63,1.33))*U(.879,1.368)+Y*U(.227,.731)
                self.tube([stem,reach],[.032,.009],3,.86)
                self.leaves(reach.lerp(stem,.249),U(1.87,2.46),a+s*.883,U(.089,.794),.85+u*.211)
                end=reach+dir*.216-Y*(.53 if birch else .133)
                self.leaves(end,U(1.46,2.21),a+s*1.44,U(1.1,1.73),.913+u*.241)
            self.leaves(tip+(Y*(-.512 if birch else .066)),U(1.75,2.57),a+1.548,U(.68,1.572),.81+u*.284)
            self.leaves(mid+Y*.212,U(1.573,2.38),a+U(-.4,.4),U(.122,.685),.72+u*.261)
        for i in range(12):
            a=2.4*i
            h=U(8.073,9.141)
            self.leaves(axis[-1]+horizontal(a)*U(.084,1.055)+Y*(h-9.119),U(1.68,2.21),a+1.14,U(.41,1.38),1.19)
        for j in range(6):
            a=j*1.023+U(0,.88)
            self.leaves(horizontal(a)*U(.435,1.98),U(.94,1.84),a+U(-.64,.64),0,.87,True)
        return self
    def save(self):
        label=['Берёза повислая','Клён остролистный','Липа мелколистная','Ель европейская'][self.kind]
        mesh=bpy.data.meshes.new(label)
        mesh.from_pydata([rotate(p) for p in self.pos],[],self.faces)
        mesh.update()
        uv=mesh.uv_layers.new(name='Ветви')
        for loop in mesh.loops:
            uv.data[loop.index].uv=self.attr[loop.vertex_index][:2]
        mesh.materials.append(needle if self.kind==3 else material)
        obj=bpy.data.objects.new(label,mesh)
        bpy.context.collection.objects.link(obj)
        obj.location.x=(self.kind-1)*8.731
        mesh.calc_loop_triangles()
        data=bytearray()
        for p,(u,v,c,t) in zip(self.pos,self.attr):
            data+=struct.pack('<hhhHHBB',*(round(s*2048) for s in p),round(u*65535),round(v*65535),min(255,round(c*176)),round(t*255))
        for tri in mesh.loop_triangles:data+=struct.pack('<HHH',*tri.vertices)
        print('tree',label,len(self.pos),len(mesh.loop_triangles),len(data))
        return [len(self.pos),base64.b64encode(data).decode('ascii')]

trees=[Tree(i).build().save() for i in range(4)]
(ROOT/'src/render/grove.json').write_text(json.dumps(trees,separators=(',',':')))
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'art/trees.blend'),compress=True)
