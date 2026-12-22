"""Parametric bodywork for four original foreign makes in Red City.
Run with blender -b --factory-startup --python-exit-code 1 -P tools/vehicles-imports.py
"""
from math import sin,cos,pi,sqrt,exp
from pathlib import Path
from runpy import run_path
import json
import bpy
import mathutils

ROOT=Path(__file__).resolve().parents[1]
parts=run_path(str(ROOT/'tools/vehicles.py'))
Model, export=parts['Model'],parts['export']
mesh=parts['result']
config={
 # Dimensions match src/vehicles/chassis.js. Last values describe the
 # roof, windscreen and boot. Each car has its own longitudinal profile.
 'importSedan':(4.42,1.74,1.47,2.60,.305,.884,-1.22,1.55,-.445,.803,.757,.893,.151,0x964239),
 'importLux':(5.08,1.90,1.49,3.07,.361,.917,-1.38,1.66,-.55,.933,.766,.871,.146,0x303743),
 'importSuv':(4.43,1.82,1.66,2.66,.352,.975,-1.23,1.99,-.539,1.471,.878,.925,.218,0x7d878a),
 'importExtra':(4.76,1.82,1.51,2.76,.33,.925,-1.31,2.13,-.481,1.714,.796,.875,.161,0x5c7583),
}
paint=0x9c5e28
light=0xa6642b
shade=0x804d21
deep=0x553315
black=0x121619
rubber=0x23272b
graphite=0x383d43
chrome=0xc4c9c7
steel=0x737f87
smoke=0x193348
red=0x851d19
amber=0xca811e
white=0xe7e6d9
mirror=0x627280
body_colors={paint:1,light:1.13,shade:.79,deep:.53}

def clamp(t,a=0,b=1):return min(b,max(a,t))
def lerp(a,b,t):return a+(b-a)*t

class Coach:
    def __init__(self,name,lod):
        self.name=name
        self.key=name+('-near','-middle','-far')[lod]
        self.full=lod==0
        self.far=lod==2
        self.lux=name=='importLux'
        self.suv=name=='importSuv'
        self.estate=name=='importExtra'
        self.hatch=self.estate or self.suv
        self.city=name=='importSedan'
        self.model=Model()
        self.windows=[]
        self.lenses=[]
        (length,width,self.h,span,self.r,self.sill,self.z0,self.z1,self.za,
            self.zb,self.hood,self.tail,self.bottom,self.demo)=config[name]
        self.l,self.w,self.axle=length/2,width/2,span/2
        self.arch=self.r+(.065 if self.suv else .043)
        self.bpost=.376 if self.lux else .266 if self.city else .334
        self.glass0=self.z0+.055
        self.railHeight=self.h-(.093 if self.hatch else .124)
        self.rearLip=self.z1-.041
        self.glassBottom=self.sill-.018
        self.trim=chrome if self.lux or self.estate else black
        self.parts()
        self.form_panels()

    def form_panels(self):
        # The leading edge of each wing bends back into the side panel.
        # Apply the same forming operation to bumpers, lamps and shut lines.
        def roll(x,y,z):
            span=min(.48,self.l-self.z1) if z>0 else .48
            if abs(z)<self.l-span:return x,y,z
            t=clamp((abs(z)-self.l+span)/span)
            edge=clamp((abs(x)-.412)/(self.w-.412))
            nose=z<0
            low=.131*clamp((.318-y)/.186)**1.39
            high=(.049 if nose else .083)*clamp((y-(.562 if nose else .678))/.253)**1.83
            if nose:
                high*=clamp((abs(x)-.486)/.416)
                low*=clamp((abs(x)-.431)/.35)
            z-=(-1 if nose else 1)*t*t*(low+high+(.091 if nose else .065)*edge**2.17)
            return x,y,z
        def game(x,z,y):
            x,y,z=roll(x,y,-z)
            return x,-z,y
        self.model.vertices=[game(*p) for p in self.model.vertices]
        for lens in self.lenses:
            lens[3:]=[[round(q,4) for q in roll(*p)] for p in lens[3:]]
        for gl in self.windows:
            gl[1:]=[[round(q,4) for q in roll(*p)] for p in gl[1:]]

    def parts(self):
        self.lower()
        self.deck(True)
        self.deck(False)
        self.greenhouse()
        self.front()
        self.back()
        if not self.far:self.details()

    def face(self,c,*points):
        self.model.shape(points,[tuple(range(len(points)))],c)

    def stripe(self,c,rows):
        for (a,b),(d,e) in zip(rows,rows[1:]):self.face(c,a,d,e,b)

    def side(self,s,c,coords):
        self.face(c,*[(s*x,y,z) for x,y,z in coords])

    def pane(self,bit,a,b,c,d):
        self.windows.append([bit]+[[round(q,4) for q in p] for p in (a,b,c,d)])

    def glow(self,kind,idx,c,*points):
        self.lenses.append([kind,idx,c]+[[round(q,4) for q in p] for p in points])

    def width(self,z):
        margin=self.l-abs(z)
        bend=clamp(1-margin/(.29 if z<0 else .233))
        waist=exp(-(z/1.26)**4)
        return self.w-.157*bend*bend-.018*waist

    def edge(self,z):
        # Crown at the junction between the belt and bonnet or luggage lid.
        if z<self.z0:
            t=clamp((self.z0-z)/(self.l+self.z0))
            return lerp(self.glassBottom,self.hood,t**1.79)-.017*sin(t*pi)
        if z>self.z1:
            t=clamp((z-self.z1)/(self.l-self.z1))
            return lerp(self.glassBottom,self.tail,t**1.83)
        return self.glassBottom+.036*sin(pi*(z-self.z0)/(self.z1-self.z0))

    def outline(self,z,y):
        w=self.width(z)
        t=clamp((y-self.bottom)/(self.edge(z)-self.bottom))
        if self.far:return w-.022
        return w-.083*(1-t)**3-.057*t**10+.014*exp(-((t-.795)/.079)**2)

    def skin(self,s,z,y,add=0):
        return (s*(self.outline(z,y)+add),y,z)

    def lower(self):
        # Intersections with the tyre arches are sampled explicitly so that
        # the doors, sills and front wings all meet one continuous edge.
        n=6 if self.far else 16 if self.full else 7
        if self.far:
            stations=[-self.l,-self.l+.234,self.z0,self.z1,self.l-.234,self.l]
        else:
            stations=[-self.l,-self.l+.048,-self.l+.121,-self.l+.267,
                  self.l-.212,self.l-.099,self.l-.032,self.l,self.z0,
                  self.z1,-.593,self.bpost,.789]
            for a in (-self.axle,self.axle):
                stations += [a+self.arch*cos(i*pi/n) for i in range(n+1)]
                stations += [a-self.arch-.011,a+self.arch+.011]
        stations=sorted(set(round(t,6) for t in stations))
        for s in (-1,1):
            pairs=[]
            for z in stations:
                dz=abs(abs(z)-self.axle)
                rail=self.edge(z)
                bottom=self.bottom
                if dz<=self.arch+.00001 and not self.far:
                    bottom=self.r+sqrt(max(0,self.arch**2-dz*dz))
                else: bottom+=.058*clamp((abs(z)-self.axle-.44)/.413)**2
                topT=[0,.78,1] if self.far else [0,.21,.76,1] if not self.full else [0,.071,.138,.376,.639,.72,.759,.797,.926,1]
                row=[]
                for u in topT:
                    y=max(bottom,lerp(self.bottom,rail,u))
                    row.append(self.skin(s,z,y))
                pairs.append(row)
            for a,b in zip(pairs,pairs[1:]):
                for i in range(len(a)-1):
                    center=(a[i][1]+b[i][1])*.5
                    c=paint
                    if center<self.bottom+.07:c=rubber if self.suv else shade
                    elif center<self.bottom+.137:c=black if self.suv else paint
                    self.face(c,a[i],b[i],b[i+1],a[i+1])
            if self.far:continue
            for axle in (-self.axle,self.axle):
                width=.048 if self.suv else .019
                def arch(r,i,extra):
                    z=axle+cos(i*pi/n)*r
                    y=self.r+sin(i*pi/n)*r
                    return (s*(self.w+extra+.014),y,z)
                for i in range(n):
                    a,b=arch(self.arch,i,.003),arch(self.arch,i+1,.003)
                    d,e=arch(self.arch+width,i,.005),arch(self.arch+width,i+1,.005)
                    self.face(rubber if self.suv else shade,a,b,e,d)
                    self.face(black,a,b,arch(self.arch,i+1,-.249),arch(self.arch,i,-.249))
                    self.face(black,arch(self.arch,i,-.243),arch(self.arch,i+1,-.243),
                        (s*(self.w-.243),self.r,axle))
                    if self.full:
                        self.face(graphite if self.suv else light,d,e,
                            self.skin(s,e[2],e[1],.001),self.skin(s,d[2],d[1],.001))
                for sign in (-1,1):
                    z=axle+sign*self.arch
                    a=arch(self.arch,0 if sign>0 else n,.003)
                    d=arch(self.arch+width,0 if sign>0 else n,.005)
                    self.face(rubber if self.suv else shade,a,d,
                        self.skin(s,d[2],self.bottom,.001),self.skin(s,z,self.bottom,.001))
        self.model.box(black,0,self.bottom+.029,0,self.w*2-.478,.051,self.l*2-.266,.026)
        if not self.far:
            self.model.box(rubber if self.suv else deep,0,self.bottom+.052,0,self.w*2-.172,.102,2*(self.axle-self.arch)-.046,.043)

    def deck(self,front):
        z0,z1=(-self.l,self.z0) if front else (self.l,self.z1)
        n=2 if self.far else 9 if self.full else 4
        sections=[]
        for i in range(n+1):
            t=i/n
            z=lerp(z0,z1,t)
            h=self.edge(z)
            edge=self.outline(z,h)
            u=[-1,0,1] if self.far else [-1,-.709,0,.709,1] if not self.full else [-1,-.858,-.727,-.608,-.479,0,.479,.608,.727,.858,1]
            row=[]
            for k in u:
                bump=.022*(1-k*k)
                if front:bump+=.025*exp(-((abs(k)-.678)/.117)**2)*sin(t*pi)
                if not front and self.suv:bump*=.43
                row.append((edge*k,h+bump,z))
            sections.append(row)
        for a,b in zip(sections,sections[1:]):
            for i in range(len(a)-1):
                self.face(paint,a[i],b[i],b[i+1],a[i+1])
        if not self.full:return
        for sign in (-1,1):
            line=[]
            for row in sections:
                p=row[2 if sign<0 else -3]
                line.append(((p[0]-.003,p[1]+.002,p[2]),(p[0]+.003,p[1]+.002,p[2])))
            self.stripe(graphite,line)

    def greenhouse(self):
        w=self.w
        bottom=self.glassBottom
        top=self.railHeight
        neck=w-.173
        upper=w-.197
        lo=w-.095
        z0,z1=self.z0,self.z1
        za,zb=self.za,self.zb
        left,right=-1,1
        def wind(s,upper):
            return (s*(w-(.213 if upper else .126)),top if upper else bottom+.023,za if upper else z0)
        def rear(s,upper):
            return (s*(w-(.214 if upper else .148)),top if upper else bottom+.024,zb if upper else z1)
        self.pane(4,wind(-1,False),wind(1,False),wind(1,True),wind(-1,True))
        self.pane(5,rear(-1,False),rear(1,False),rear(1,True),rear(-1,True))
        for s in (-1,1):
            # Seal the gap between the curved bonnet lip and the windscreen.
            z=z0 if s<0 else z1
            base=wind if s<0 else rear
            half=abs(base(1,False)[0])
            self.face(black,base(-1,False),base(1,False),(half,bottom-.002,z),(-half,bottom-.002,z))
        # Roof crown and rain gutters.
        stations=[0,1] if self.far else [0,.13,.5,.87,1] if not self.full else [0,.041,.161,.39,.61,.812,.964,1]
        rows=[]
        for t in stations:
            z=lerp(za,zb,t)
            rise=sin(t*pi)**.81
            row=[]
            for u in ([-1,0,1] if self.far else [-1,-.777,0,.777,1] if not self.full else [-1,-.919,-.82,-.68,0,.68,.82,.919,1]):
                height=self.h-top
                y=top+.034*(1-abs(u)**8)+rise*(height-.034-.018*u*u)
                if abs(u)==1:y=top+(height-.055)*rise
                row.append((u*(neck+.012*rise),y,z))
            rows.append(row)
        for a,b in zip(rows,rows[1:]):
            for i in range(len(a)-1):
                self.face(paint,a[i],a[i+1],b[i+1],b[i])
        for front,row in ((True,rows[0]),(False,rows[-1])):
            at=za if front else zb
            for a,b in zip(row,row[1:]):
                self.face(paint,a,b,(b[0],top-.004,at),(a[0],top-.004,at))
        for sign in (-1,1):
            x=sign*lo
            sillSide=bottom+.045
            # The waist rises gently over the rear haunches.
            end=z1-(.163 if self.hatch else .317 if self.city else .271)
            start=z0+.132
            split=self.bpost
            quarter=1.095 if self.suv else 1.176 if self.estate else end
            def side(z,y,t):return (sign*lerp(lo,upper,t),y,z)
            def low(z):
                t=clamp((z-start)/(end-start))
                rise=.117 if self.city or self.suv else .074 if self.lux else .06
                return side(z,sillSide+rise*t**1.34+.017*sin(pi*t),0)
            def crown(z):
                return (self.h-top-.055)*sin(pi*clamp((z-za)/(zb-za)))**.81
            def high(z):return side(z,top-.038+crown(z),1)
            p0,p1=low(start),high(za+.098)
            p2,p3=low(end),high(zb-.118)
            self.pane(1 if sign>0 else 0,p0,low(split-.061),high(split-.061),p1)
            self.pane(3 if sign>0 else 2,low(split+.044),low(quarter),high(quarter if self.hatch else zb-.118),high(split+.044))
            if self.hatch:
                self.pane(3 if sign>0 else 2,low(quarter+.069),p2,p3,high(quarter+.069))
                self.face(black,low(quarter),low(quarter+.069),high(quarter+.069),high(quarter))
            self.face(black,low(split-.061),low(split+.044),high(split+.044),high(split-.061))
            self.face(paint,wind(sign,False),wind(sign,True),p1,p0)
            # A broad painted sail over the rear wheel, flared toward the
            # luggage lid. A black fillet rounds the rear quarter glass.
            self.face(paint,rear(sign,False),rear(sign,True),p3,p2)
            if self.full:
                def mixpoint(a,b,t):return tuple(lerp(x,y,t) for x,y in zip(a,b))
                self.face(black,mixpoint(p2,p3,.113),p2,mixpoint(p2,low(split),.138))
                self.face(black,mixpoint(p3,p2,.124),p3,mixpoint(p3,high(split),.154))
                self.face(black,mixpoint(p1,p0,.095),p1,mixpoint(p1,high(split),.098))
                self.face(black,mixpoint(p0,p1,.183),p0,mixpoint(p0,low(split),.119))
            self.face(paint,wind(sign,True),(sign*neck,top,za),p1)
            self.face(paint,rear(sign,True),(sign*neck,top,zb),p3)
            self.face(paint,wind(sign,False),p0,self.skin(sign,start,self.edge(start)),self.skin(sign,z0,self.edge(z0)))
            self.face(paint,rear(sign,False),p2,self.skin(sign,end,self.edge(end)),self.skin(sign,z1,self.edge(z1)))
            roofRail=[za+.098,split-.061,split+.044]
            if self.hatch:roofRail.extend([quarter,quarter+.069])
            roofRail.append(zb-.118)
            for u,v in zip(roofRail,roofRail[1:]):
                if abs(u-v)<.006:continue
                # Follow the rounded roof rather than drawing a straight
                # strip that separates from the roof crown in profile.
                points=[u]+[row[0][2] for row in rows if u+.001<row[0][2]<v-.001]+[v]
                def join(z):
                    t=(z-u)/(v-u)
                    y=lerp(high(u)[1],high(v)[1],t)
                    return ((sign*upper,y,z),(sign*neck,top+crown(z)+.002,z))
                self.stripe(paint,[join(z) for z in points])
            self.face(paint,(sign*neck,top,za),p1,(sign*neck,top+crown(za+.098),za+.098))
            self.face(paint,(sign*neck,top,zb),p3,(sign*neck,top+crown(zb-.118),zb-.118))
            n=2 if self.far else 10 if self.full else 4
            for i in range(n):
                u=lerp(start,end,i/n);v=lerp(start,end,(i+1)/n)
                self.face(paint,low(u),low(v),self.skin(sign,v,self.edge(v)),self.skin(sign,u,self.edge(u)))
            if self.far:continue
            if not self.full:
                if self.hatch:self.model.box(steel,sign*(w-.242),self.h+.017,(za+zb)*.5,.052,.045,(zb-za)*.806)
                continue
            def trim(a,b,size,c):
                v=mathutils.Vector(b)-mathutils.Vector(a)
                if v.length<.0001:return
                if abs(v.x)>abs(v.z) and abs(v.y)<.01:
                    self.face(c,(a[0],a[1]-.5*size,a[2]),(a[0],a[1]+.5*size,a[2]),
                        (b[0],b[1]+.5*size,b[2]),(b[0],b[1]-.5*size,b[2]))
                else:self.model.wire(c,a,b,size)
            trim(p0,p1,.022,black)
            trim(p2,p3,.023,black)
            strip=[low(start),low(split),low(quarter),low(end)]
            for a,b in zip(strip,strip[1:]):trim(a,b,.016,self.trim)
            for u,v in zip(roofRail,roofRail[1:]):trim(high(u),high(v),.014,self.trim)
            trim(wind(sign,False),wind(sign,True),.017,black)
            trim(rear(sign,False),rear(sign,True),.019,black)
            if self.hatch:
                for t in (.153,.782):
                    self.model.box(black,sign*(w-.242),self.h+.012,lerp(za,zb,t),.067,.073,.207,.026)
                for a,b in zip((.137,.247,.671),(.247,.671,.816)):
                    rail=lambda t:(sign*(w-.242),self.h+.041-.029*(2*t-1)**2,lerp(za,zb,t))
                    trim(rail(a),rail(b),.028,chrome)
            else:
                trim(low(end-.191),high(zb-.213),.014,black)
        if self.hatch and not self.far:
            self.model.box(paint,0,self.h-.048,zb+.067,w*1.593,.067,.219,.051)
            self.model.box(red,0,self.h-.073,zb+.178,.417,.027,.014)
        if self.lux and not self.far:
            self.model.box(black,0,self.h-.004,.158,1.014,.012,.512,.041)

    def end_panels(self,s):
        # The bumpers curve into the wings. Lights lie on a second ribbon
        # along each corner, following the body instead of floating over it.
        z=s*self.l
        h=self.edge(z)
        lo=self.bottom+.058
        pts=[0,.17,.42,.78,.92,1] if self.full else [0,.5,1]
        rows=[]
        for t in pts:
            y=lerp(lo,h,t)
            end=self.outline(z,y)
            row=[]
            for u in (-1,-.825,0,.825,1) if self.full else (-1,0,1):
                rise=t**11*.022*(.43 if s==1 and self.suv else 1)
                row.append((u*end,y+rise*(1-u*u),z+s*.009*sin(t*pi)*(1-u*u)))
            rows.append(row)
        for i,(a,b) in enumerate(zip(rows,rows[1:])):
            for j in range(len(a)-1):
                c=paint
                if i==0:c=rubber if self.suv else shade
                if i==1 and self.suv and self.full:c=graphite
                self.face(c,a[j],b[j],b[j+1],a[j+1])
        if self.far:return
        # Bumper lip and outer crease, matte undertray and number plate frame.
        self.model.box(rubber,0,lo+.004,z-s*.096,self.w*1.567,.043,.224,.082)
        self.model.box(black,0,.365 if s<0 else .606,z+s*.014,.546,.137,.013)
        if not self.full:return
        for sign in (-1,1):
            wing=sign*(self.w-.226)
            self.face(black,(wing,lo-.006,z),(wing,lo+.037,z),
               (sign*(self.w-.019),lo+.038,z-s*.192),(sign*(self.w-.041),lo-.005,z-s*.192))
            self.face(black,(wing,lo,z),(sign*(self.w-.038),lo,z-s*.192),
               (sign*(self.w-.043),self.bottom+.003,s*(self.axle+self.arch)),
               (sign*(self.w-.354),self.bottom+.003,s*(self.axle+self.arch)))
        if self.suv:
            self.model.box(steel,0,lo+.008,z+s*.012,.907,.054,.041,.018)

    def wrap(self,s,sign,x,y,extra=.0):
        # Quadratic wrap at the corners with raised edges to keep the lamps
        # clear of the body even on their outermost tip.
        side=clamp((x-(self.w-.256))/.243)
        return (sign*x,y,s*(self.l+.016+extra-(.129 if s<0 else .094)*side**2.67))

    def panel(self,c,s,sign,x0,x1,y0,y1,dy=0,extra=.002,lit=None):
        def at(x,y):
            return self.wrap(s,sign,x,y+dy*((x-x0)/(x1-x0)),extra)
        arc=[self.w-d for d in (.281,.213,.16,.118,.077) if (self.full or d in (.213,.118) and not self.far) and x0+.001<self.w-d<x1-.001]
        pieces=[x0]+arc+[x1]
        for u,v in zip(pieces,pieces[1:]):
            corners=(at(u,y0),at(v,y0),at(v,y1),at(u,y1))
            if lit:self.glow(lit,(0 if s<0 else 2)+(sign>0),c,*corners)
            else:self.face(c,*corners)

    def badge(self,z,h,c):
        d=.002 if z>0 else -.002
        self.face(black,(-.06,h,z),(-.035,h+.041,z),(.035,h+.041,z),(.06,h,z),(.029,h-.042,z),(-.029,h-.042,z))
        for sign in (-1,1):
            # Two diagonals form a unique chevron or split-wing badge.
            i,j=((-1,.5) if self.suv else (.92,-.76) if self.lux else (-.94,.97) if self.estate else (.19,-.97))
            self.face(c,(.055*sign,h+.027*j,z+d),(.046*sign,h+.032*j,z+d),
                (0,h+.029*i,z+d),(0,h+.015*i,z+d))
            self.face(c,(.056*sign,h-.013,z+d),(.024*sign,h-.034,z+d),(0,h-.033,z+d),(.026*sign,h-.026,z+d))

    def front(self):
        self.end_panels(-1)
        w,l=self.w,self.l
        a=.424 if self.lux else .361 if self.suv else .352 if self.estate else .333
        top=self.hood-.031
        lo=.451 if self.lux or self.estate else .328 if self.suv else .294
        curve=[(0,top),(.89*a,top-.009),(a,top-.031),(a+.021,top-.126),(.88*a,lo+.011),(.72*a,lo),(0,lo)]
        if self.city:curve=[(0,top),(.83*a,top-.017),(a,top-.027),(.944*a,top-.109),(a+.044,lo+.071),(.963*a,lo),(0,lo)]
        if self.suv:curve=[(0,top),(.862*a,top),(a,top-.029),(a+.058,top-.18),(.818*a,lo+.044),(.667*a,lo),(0,lo)]
        for sign in (-1,1):
            turn='left' if sign<0 else 'right'
            z=-l-.011
            self.face(black,*[(sign*x,y,z) for x,y in curve])
            if not self.far:
                tint=chrome if not self.suv else graphite
                rim=[((sign*x,y,z-.002),(sign*x*1.041,y+(y-.5)*.064,z-.002)) for x,y in curve]
                self.stripe(tint,rim)
            # Projector and high beam are mounted in a separate dark housing.
            # The turn lamps wrap around the corner on each side.
            outer=w-.041
            lead=a+.027
            y=self.hood-(.092 if self.lux else .093 if self.suv else .125 if self.estate else .132)
            h=.053 if self.lux else .042 if self.suv else .072
            dy=.019 if self.lux else .038 if self.estate else .075 if self.suv else .083
            if self.far:
                self.panel(white,-1,sign,lead,outer,y-h,y+h,dy,lit='head')
                continue
            def head(x,y,extra):
                return self.wrap(-1,sign,x,y+dy*(x-lead)/(outer-lead),extra)
            outerline=[(lead-.018,y+h*.89),(outer-.139,y+h+.008),(outer-.021,y+h*.89),
                       (outer,y+h*.17),(outer-.059,y-h*.934), (lead+.036,y-h-.012),(lead-.016,y-h*.686)]
            rim=[lead-.009,lead+.017,lerp(lead,outer,.375),lerp(lead,outer,.662),outer-.101,outer-.066,outer-.029]
            self.stripe(black,[(head(x,y-h*(.784 if x==rim[0] or x==rim[-1] else 1.109),-.004),
                                head(x,y+h,-.004)) for x in rim])
            self.stripe(steel,[(head(x,oy,.001),head(x,y+(oy-y)*.897,.001)) for x,oy in outerline[:4]])
            def bar(c,u,v,t,b,lit=None):
                edges=[u]+[x for x in rim if u+.001<x<v-.001]+[v]
                for x0,x1 in zip(edges,edges[1:]):
                    corners=(head(x0,t,.008),head(x1,t,.008),head(x1,b,.008),head(x0,b,.008))
                    if lit:self.glow(lit,int(sign>0),c,*corners)
                    else:self.face(c,*corners)
            if not self.full:
                bar(white,lead+.007,outer-.066,y-h*.69,y+h*.72,'head')
            elif self.suv:
                bar(white,lead+.009,outer-.063,y+.008,y+.029,'head')
                bar(steel,lead+.024,outer-.141,y-.028,y-.008)
            else:
                count=3 if self.lux else 2
                for i in range(count):
                    cx=lerp(lead+.068,outer-.149,i/(count-1))
                    r=(.038 if self.lux else .057 if i==0 else .051)
                    def bulb(j,r,d):
                        a=pi*.2*j
                        return head(cx+cos(a)*r,y+sin(a)*r,d)
                    self.stripe(steel if self.lux else chrome,[(bulb(j,r,.002),bulb(j,r*.794,.002)) for j in range(11)])
                    self.face(0x365368,*[bulb(j,r*.794,.002) for j in range(10)])
                    self.glow('head',int(sign>0),0xb8cfe1,*[bulb(j,r*.69,.006) for j in (1,4,6,9)])
                bar(white,lead+.019,outer-.094,y+h*.706,y+h*.914,'head')
                if self.lux:
                    for i in range(3):
                        x=lead+.043+i*.093
                        bar(0xacc6d2,x,x+.061,y-h*.837,y-h*.586,'head')
            bar(amber,outer-.085,outer-.049,y-h*.514,y+h*.384,turn)
            self.wing_lamp(sign,False,y+dy,h,turn)
            # Signature rib above the lower intake.
            self.panel(graphite,-1,sign,.451,w-.186,.453,.466,.015)
            y=.423 if self.suv else .352 if self.lux else .317
            self.panel(black,-1,sign,.461,w-.193,y-.073,y+.065,.017)
            self.panel(chrome if self.lux else steel,-1,sign,.469,w-.206,y-.063,y-.046,.017,.007)
            if self.suv:
                self.panel(black,-1,sign,.467,w-.181,.392,.673,.012)
                self.panel(steel,-1,sign,.504,w-.217,.436,.628,.017,.007)
                for i in range(2):
                    self.panel(white,-1,sign,.527,w-.242,.456+.083*i,.513+.083*i,.014,.009,'head')
            elif self.full:
                self.panel(white,-1,sign,.543,w-.238,y-.017,y+.018,.016,.005,'head')
        if self.far:return
        z=-l-.014
        if self.lux:
            self.model.box(black,0,.294,z,.851,.111,.008)
        if self.estate:
            self.model.box(black,0,.312,z,.829,.108,.008)
        if self.full:
            rows=8 if self.suv or self.city else 5
            for i in range(1,rows):
                y=lerp(lo,top,i/rows)
                half=a*(.951 if self.lux else .961 if self.city else .82+.154*sin(pi*i/rows))
                self.face(chrome if self.lux else graphite,(-half,y,z),(half,y,z),(half,y+.009,z),(-half,y+.009,z))
            if self.suv or self.estate:
                for i in range(-8,9):
                    x=i*a/10
                    self.face(rubber,(x-.021,lo+.071,z),(x-.012,lo+.071,z),(x+.027,top-.021,z),(x+.018,top-.021,z))
            if self.lux:
                for x in (-.135,.135):
                    self.model.box(chrome,x,.588,z-.001,.013,.234,.007)
            self.badge(z-.008,(top+max(lo,.442))/2,chrome)

    def wing_lamp(self,sign,rear,y,h,key):
        direction=1 if rear else -1
        lamp=(2 if rear else 0)+int(sign>0)
        span=.372 if rear else .351
        color=0xae181c if rear else 0xe7dcb6
        # The wrap-around section follows the curvature of the sheet metal
        # at each station. Subdivision keeps the lens outside the body.
        def section(d,u,extra):
            t=clamp((d-.04)/span)
            z=direction*(self.l-d)
            dy=(.043 if rear else .086)*t
            height=y+dy+h*u*(1-.913*t**2)
            x=self.width(z)+.002
            return sign*(x+extra),height,z
        samples=(.043,.081,.13,.177,.211,.281,.335,span+.039) if self.full else (.061,.179,span+.009)
        self.stripe(0x581a20 if rear else rubber,[(section(d,-.93,.014),section(d,.866,.014)) for d in samples])
        for a,b in zip(samples,samples[1:]):
            self.glow(key,lamp,color,section(a,-.435,.019),section(b,-.435,.019),
                        section(b,.571,.019),section(a,.571,.019))

    def back(self):
        self.end_panels(1)
        w,l=self.w,self.l
        z=l+.016
        if not self.far:
            self.model.box(self.trim,0,.698,z,.797,.025,.014)
            if self.full:
                self.badge(z+.009,self.tail-.09,chrome)
                if self.suv:
                    self.model.box(black,0,.343,z-.013,.853,.051,.017)
                if self.estate or self.lux:
                    self.model.box(chrome,0,.286,z-.006,1.294,.023,.018)
        for sign in (-1,1):
            turn='left' if sign<0 else 'right'
            y=self.tail-.164 if not self.hatch else self.tail-.176
            left=.535 if self.estate else .366 if self.suv else .291
            if self.far:
                self.panel(red,1,sign,left,w-.064,y-.078,y+.077,.044,lit='tail')
                continue
            self.panel(0x50161b,1,sign,left-.012,w-.039,y-.087,y+.083,.043)
            self.panel(0xb3221c,1,sign,left,w-.074,y+.026,y+.065,.042,.005,'tail')
            self.panel(0xbd2723,1,sign,left+.099,w-.083,y-.064,y-.019,.052,.005,'stop')
            self.panel(white,1,sign,left,left+.081,y-.054,y-.017,.018,.005,'reverse')
            self.panel(amber,1,sign,w-.187,w-.071,y+.008,y+.033,.007,.006,turn)
            self.wing_lamp(sign,True,y+.043,.083,'tail')
            if self.full:
                self.panel(red,1,sign,w-.309,w-.198,.341,.368,.012,.005)
                # Hatchbacks have high pillar lamps and side repeaters.
                if self.hatch:
                    bottom=(sign*(self.w-.112),self.sill+.033,self.z1-.058)
                    top=(sign*(self.w-.174),self.h-.159,self.zb+.089)
                    inner=(sign*(self.w-.139),self.sill+.044,self.z1+.023)
                    high=(sign*(self.w-.214),self.h-.146,self.zb+.112)
                    self.glow('tail',2+(sign>0),0x98211e,bottom,inner,high,top)
                if self.lux or self.suv or sign<0:
                    x=sign*(.558 if self.suv else .536)
                    self.model.box(steel,x,self.bottom+.037,l-.014,.162,.071,.104,.021)
                    self.model.box(black,x,self.bottom+.037,l+.041,.132,.047,.008)
        if self.full:
            for sign in (-1,1):
                # The boot seal bends around the lamp and follows the
                # indentation above the rear number plate.
                self.panel(rubber,1,sign,0,.524,.489,.496,-.012)
                self.panel(rubber,1,sign,.517,.524,.474,.574)
                self.panel(self.trim,1,sign,0,.573,.443,.458,-.007)
                self.panel(black,1,sign,.484,.659,.301,.317,.011)
                self.panel(red,1,sign,.496,.649,.304,.319,.009,.006)
            if not self.hatch:self.model.box(paint,0,self.tail+.015,l-.028,self.w*1.397,.017,.091,.022)
            if not self.hatch:
                self.model.box(black,0,self.glassBottom+.091,self.z1-.132,.323,.044,.059,.012)
                self.glow('stop',2,red,(-.158,self.sill+.059,self.z1-.098),(.158,self.sill+.059,self.z1-.098),
                       (.158,self.sill+.087,self.z1-.098),(-.158,self.sill+.087,self.z1-.098))

    def details(self):
        for s in (-1,1):
            # Door shut lines follow sculpted surfaces, including detours at
            # the rear wheel. Front doors on the long saloon are wider.
            waist=self.sill-.103
            end=self.axle-self.arch-.039
            if self.full:
                for door,upper in ((-end,self.z0+.122),(self.bpost-.013,self.bpost),(end,self.axle-.024)):
                    def at(t,off=0):
                        y=lerp(self.bottom+.081,self.sill-.02,t)
                        z=lerp(door,upper,clamp((t-.472)/.528)**1.39)
                        return self.skin(s,z,y,.004+off)
                    rows=[]
                    for t in (0,.157,.413,.531,.674,.722,.757,.788,.821,.885,.931,.976,1):
                        p=at(t)
                        rows.append((p,(p[0],p[1],p[2]+.006)))
                    self.stripe(rubber,rows)
                rows=[]
                for z in (-end,-.588,.1,.497,end):
                    p=self.skin(s,z,self.bottom+.091,.006)
                    rows.append((p,(p[0],p[1]+.007,p[2])))
                self.stripe(black,rows)
                if self.lux or self.suv:
                    self.stripe(chrome if self.lux else steel,[(self.skin(s,z,self.bottom+.062,.012),
                           self.skin(s,z,self.bottom+.077,.014)) for z in (-end,-.47,.182,end)])
                if self.estate:
                    for y,c in ((.444,graphite),(.471,chrome)):
                        self.stripe(c,[(self.skin(s,z,y,.007),self.skin(s,z,y+.017,.007)) for z in (-end,-.47,.182,end)])
            for z in (self.bpost-.215,getattr(self,'rearHandle',self.axle-.289)):
                x=self.outline(z,waist)+.013
                if not self.full:
                    self.face(rubber,(s*x,waist-.016,z-.08),(s*x,waist-.016,z+.08),
                          (s*x,waist+.016,z+.08),(s*x,waist+.016,z-.08))
                    continue
                self.model.box(rubber,s*x,waist,z,.016,.047,.171)
                self.model.box(chrome if self.lux or self.estate else light,s*(x+.011),waist+.008,z-.003,.029,.031,.153,.011)
            self.mirror(s)
        if self.full:
            self.model.wire(rubber,(0,self.h-.019,self.zb-.218),(0,self.h+.071,self.zb-.035),.02)

    def mirror(self,s):
        x,y,z=self.w+.114,self.sill+.13,self.z0+.426
        self.model.wire(black,(s*(x-.238),y-.098,z-.058),(s*(x-.045),y-.006,z-.048),.039)
        self.model.box(black,s*x,y-.008,z-.064,.193,.11,.103,.035 if self.full else 0)
        if self.full:
            self.model.box(paint,s*x,y+.019,z-.086,.195,.065,.102,.044)
            self.model.box(paint,s*x,y+.047,z-.077,.168,.034,.081,.028)
            self.model.box(mirror,s*x,y,z-.022,.171,.089,.009,.004)
            self.model.box(white,s*x,y-.005,z-.132,.148,.014,.012)

    def save(self,x):
        obj=self.model.obj(self.key)
        export(obj,self.key)
        record=mesh[self.key]
        record['windows']=self.windows
        record['lenses']=self.lenses
        obj.location.x=x
        obj['Model']=self.name
        obj['Design']='Red City, original coachwork'
        if not self.full:
            obj.hide_set(True)
            obj.hide_render=True
            return
        demo=Model()
        for bit,*points in self.windows:
            demo.shape(points,[(0,1,2,3)],smoke)
        for _,_,c,*points in self.lenses:
            demo.shape(points,[(0,1,2,3)],c)
        for s in (-1,1):
            for d in (-1,1):
                def pt(j,r,u):
                    t=2*pi*j/24
                    return (s*(self.w+u),self.r+r*cos(t),d*self.axle+r*sin(t))
                for i in range(24):
                    demo.shape([pt(i,self.r,-.219),pt(i+1,self.r,-.219),pt(i+1,self.r,-.012),pt(i,self.r,-.012)],[(0,1,2,3)],black)
                    demo.shape([pt(i,self.r,-.012),pt(i+1,self.r,-.012),pt(i+1,self.r*.618,-.006),pt(i,self.r*.618,-.006)],[(0,1,2,3)],rubber)
                    demo.shape([pt(i,self.r*.618,-.006),pt(i+1,self.r*.618,-.006),pt(i,self.r*.001,-.012)],[(0,1,2)],steel)
        wheels=demo.obj(self.name+'-preview')
        wheels.location.x=x
        for slot in obj.material_slots:
            rgb=int(slot.material.name,16)
            if rgb not in body_colors:continue
            base=parts['material'](self.demo).copy()
            base.name=self.name+' '+str(rgb)
            base.diffuse_color=tuple(min(1,v*body_colors[rgb]) for v in base.diffuse_color[:3])+(1,)
            slot.material=base

if __name__ == '__main__':
    for i,car in enumerate(config):
        for lod in range(3):
            Coach(car,lod).save((i-1.5)*3.154)
    mesh['paint']=body_colors
    (ROOT/'src/vehicles/imports.json').write_text(json.dumps(mesh,separators=(',',':')))
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'art/transport/imports.blend'),compress=True)
