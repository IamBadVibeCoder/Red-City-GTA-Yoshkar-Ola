"""Build the six Red City passenger car bodies and their three levels of detail.
Run from the root with blender -b --factory-startup --python-exit-code 1 -P tools/commuters.py
"""
from math import sin,cos,pi,sqrt,exp
from pathlib import Path
from runpy import run_path
import json
import bpy

ROOT=Path(__file__).resolve().parents[1]
tools=run_path(str(ROOT/'tools/vehicles-imports.py'))
Coach,Model,mesh=tools['Coach'],tools['Model'],tools['mesh']
paint,light,shade,deep,black,rubber,graphite,chrome,steel,smoke,red,amber,white,mirror=(
    tools[name] for name in 'paint light shade deep black rubber graphite chrome steel smoke red amber white mirror'.split())
clamp,lerp=tools['clamp'],tools['lerp']
ice,glass,night,tail,blade=0xbfd2d6,0x405266,0x1e2c34,0xbc1c21,0x732127
# A longitudinal profile is length, width, height, wheelbase, rolling
# radius, belt, windscreen and backlight base, roof ends, leading and
# trailing edge of the deck, floor pan, and Blender preview paint.
profiles={
 'sport':    (4.055,1.832,1.441,2.495,.333,.825,-1.124,1.784,-.309,.974,.692,.858,.131,0xb63d26),
 'touring':  (4.338,1.850,1.713,2.633,.365,.996,-1.194,1.981,-.537,1.476,.875,.932,.235,0x916138),
 'city':     (3.640,1.675,1.506,2.198,.287,.792,-1.009,1.682,-.425,1.255,.662,.775,.165,0x758a4a),
 'liftback': (4.290,1.750,1.493,2.480,.313,.852,-1.220,1.919,-.350,.681,.736,.895,.164,0xc0c1c4),
 'executive':(4.877,1.876,1.455,2.831,.341,.870,-1.303,1.528,-.601,.935,.775,.867,.159,0x283842),
 'wagon':    (4.484,1.781,1.558,2.676,.324,.864,-1.196,2.090,-.488,1.748,.750,.853,.177,0x802829),
}

def blend(a,b,t):
    return tuple(lerp(x,y,t) for x,y in zip(a,b))

class Local(Coach):
    def __init__(self,name,lod):
        self.name=name
        self.key=name+('-near','-middle','-far')[lod]
        self.full,self.far=lod==0,lod==2
        self.model=Model()
        self.windows=[]
        self.lenses=[]
        self.gt=name=='sport'
        self.suv=name=='touring'
        self.lux=name=='executive'
        self.estate=name=='wagon'
        self.city=name=='city'
        self.lift=name=='liftback'
        self.rail=self.estate or self.suv
        self.hatch=self.rail or self.gt or self.city
        self.trim=chrome if self.lux else steel if self.lift else black
        (length,width,self.h,span,self.r,self.sill,self.z0,self.z1,self.za,
            self.zb,self.hood,self.tail,self.bottom,self.demo)=profiles[name]
        self.l,self.w,self.axle=length/2,width/2,span/2
        self.arch=self.r+(.06 if self.suv else .045 if self.estate else .04)
        self.glassBottom=self.sill-.008
        # The B-pillar and the upper profile are shared by all three levels.
        b,drop,waist,corner=self.choose((.32,.104,.146,.39),(.282,.111,.084,.269),
            (.193,.137,.116,.34),(.23,.129,.143,.352),(.271,.091,.064,.316),(.212,.078,.042,.237))
        self.bpost,self.railHeight,self.rise,self.corner=b,self.h-drop,waist,corner
        self.rearHandle=self.bpost+(.47 if self.city else .558)
        if self.far:self.silhouette()
        else:
            self.lower()
            self.deck(True)
            self.deck(False)
            self.greenhouse()
            self.front()
            self.back()
            self.details()
        self.form_panels()

    def choose(self,sport,touring,city,liftback,executive,wagon):
        return sport if self.gt else touring if self.suv else city if self.city else liftback if self.lift else executive if self.lux else wagon

    def width(self,z):
        margin=self.l-abs(z)
        bend=clamp(1-margin/self.corner)
        flare=exp(-((abs(z)-self.axle)/.556)**4)
        return self.w-.034*(1-flare)-.126*bend*bend

    def outline(self,z,y):
        w=self.width(z)
        t=clamp((y-self.bottom)/max(.03,(self.edge(z)-self.bottom)))
        if self.far:return w-.023
        rocker=self.choose(.081,.061,.118,.086,.084,.077)
        shoulder=.692+.098*clamp((z-self.z0)/(self.z1-self.z0))
        shoulder=.747 if self.estate else shoulder
        radius=.042 if self.gt or self.lift or self.suv else .11
        return w-rocker*(1-t)**3-.06*t**9+.016*exp(-((t-shoulder)/radius)**2)

    def form_panels(self):
        # Wrap the bumper corners, roll the lower valance under the car
        # and incline the leading edge of the hood. All lamp ribbons and
        # panel seams use the same deformation so impacts stay local.
        def roll(x,y,z):
            if abs(z)<self.l-.48:return x,y,z
            sign=1 if z>0 else -1
            margin=max(.01,min(.48,self.l-self.z1) if z>0 else .48)
            t=clamp(1-(self.l-abs(z))/margin)
            f=clamp((abs(x)-.365)/(self.w-.365))
            low=(.095 if self.gt else .161)*clamp((.351-y)/.191)**1.51
            h=self.hood if z<0 else self.tail
            high=.083*clamp((y-h+.14)/.158)**2.41
            if z<0:low*=f
            if z>0:high*=.48
            bend=self.choose(.191,.109,.159,.162,.137,.081)
            return x,y,z-sign*t*t*(low+high+bend*f**1.95)
        def local(x,z,y):
            a,b,c=roll(x,y,-z)
            return a,-c,b
        self.model.vertices=[local(*p) for p in self.model.vertices]
        for offset,items in ((1,self.windows),(3,self.lenses)):
            for item in items:item[offset:]=[[round(x,4) for x in roll(*p)] for p in item[offset:]]

    def mirror(self,s):
        x,y,z=self.w+.099,self.sill+.132,self.z0+.424
        self.model.wire(black,(s*(x-.204),y-.098,z-.058),(s*(x-.039),y-.039,z-.027),.033)
        count=12 if self.full else 7
        def case(i,t,d):
            a=2*pi*i/count
            u,v=cos(a),sin(a)
            def square(t):return abs(t)**.675*(1 if t>0 else -1)
            u,v=square(u),square(v)
            return s*(x+t*u*.114),y+t*v*.064+.009*u,z+d+t*u*.024
        for i in range(count):
            if self.full:
                layers=[(.49,-.126),(.891,-.101),(1,-.061),(.979,-.011),(.883,-.013)]
            else:layers=[(.71,-.102),(1,-.016)]
            for j,((t0,d0),(t1,d1)) in enumerate(zip(layers,layers[1:])):
                c=black if j==3 or i>count/2 else paint
                self.face(c,case(i,t0,d0),case(i+1,t0,d0),case(i+1,t1,d1),case(i,t1,d1))
        for t,d,c in [(*layers[0],paint),(*layers[-1],mirror)]:
            self.face(c,*[case(i,t,d) for i in range(count)])
        if self.full:
            self.face(white,case(0,.88,-.112),case(0,.19,-.134),case(1,.17,-.135),case(1,.83,-.116))

    def lower(self):
        # The belt and hood are cut on the same station grid as the
        # wings. At each tyre, trim just the part below the arch.
        count=13 if self.full else 7
        self.arc_steps=4 if self.full else 2
        stops=[-.58,self.bpost,.65]
        self.start=self.z0+.117
        self.end=self.z1-self.choose(.242,.162,.182,.414,.237,.146)
        self.quarter=self.choose(.71,1.075,.836,.49,.79,1.046)
        for a,b in [(self.z0,self.start),(self.z1,self.end)]:
            stops.extend(lerp(a,b,j/self.arc_steps) for j in range(self.arc_steps+1))
        stops.extend((self.bpost-.059,self.bpost+.042))
        if self.rail or self.city:stops.extend((self.quarter,self.quarter+.061))
        for s in (-1,1):
            axle=s*self.axle
            stops.extend(axle+self.arch*cos(i*pi/count) for i in range(count+1))
            stops.extend((axle-self.arch-.011,axle+self.arch+.011))
            for t in (0,.055,.15,.29,.46) if self.full else (0,.074,.229):
                stops.append(s*(self.l-t))
        self.spine=sorted(set(round(t,6) for t in stops))
        floor=self.bottom
        self.model.box(black,0,floor+.022,0,self.w*2-.478,.044,self.l*2-.41)
        self.model.box(rubber if self.suv else deep,0,floor+.037,0,self.w*2-.162,.074,2*(self.axle-self.arch)-.036,.025)
        for s in (-1,1):
            sections=[]
            for z in self.spine:
                span=abs(abs(z)-self.axle)
                sill=self.edge(z)
                bottom=floor+.058*clamp((abs(z)-self.axle-.421)/.394)**2
                if span<=self.arch+.00001:bottom=self.r+sqrt(max(0,self.arch**2-span**2))
                levels=[0,.134,.37,.657,.742,.798,.91,1] if self.full else [0,.28,.747,1]
                sections.append([self.skin(s,z,max(bottom,lerp(floor,sill,k))) for k in levels])
            for a,b in zip(sections,sections[1:]):
                for i in range(len(a)-1):
                    if a[i]==a[i+1] and b[i]==b[i+1]:continue
                    y=(a[i][1]+b[i][1])*.5
                    c=paint
                    if y<floor+.146 and self.suv:c=rubber
                    elif y<floor+.06:c=shade
                    self.face(c,a[i],b[i],b[i+1],a[i+1])
            for axle in (-self.axle,self.axle):
                width=.048 if self.suv else .019
                def arch(r,i,extra):
                    z=axle+cos(i*pi/count)*r
                    y=self.r+sin(i*pi/count)*r
                    return (s*(self.w+extra+.014),y,z)
                for i in range(count):
                    a,b=arch(self.arch,i,.003),arch(self.arch,i+1,.003)
                    d,e=arch(self.arch+width,i,.005),arch(self.arch+width,i+1,.005)
                    self.face(rubber if self.suv else shade,a,b,e,d)
                    self.face(black,a,b,arch(self.arch,i+1,-.249),arch(self.arch,i,-.249))
                    self.face(black,arch(self.arch,i,-.249),arch(self.arch,i+1,-.249),(s*(self.w-.235),self.r,axle))
                    if self.full:self.face(graphite if self.suv else light,d,e,self.skin(s,e[2],e[1],.001),self.skin(s,d[2],d[1],.001))
                for sign in (-1,1):
                    z=axle+sign*self.arch
                    a=arch(self.arch,0 if sign>0 else count,.003)
                    d=arch(self.arch+width,0 if sign>0 else count,.005)
                    self.face(rubber if self.suv else shade,a,d,
                        self.skin(s,d[2],floor,.001),self.skin(s,z,floor,.001))

    def wrap(self,s,sign,x,y,extra=0):
        # Meet the swept body at the edge of a lens, even on the short,
        # steeply tapered nose of the city car.
        lo,hi=0,self.corner
        start=self.outline(s*self.l,y)
        if x>start:
            for i in range(10):
                mid=(lo+hi)*.5
                if self.outline(s*(self.l-mid),y)<x:lo=mid
                else:hi=mid
        return sign*x,y,s*(self.l+.016+extra-lo+.015*clamp(lo/.084))

    def end_panels(self,s):
        z=s*self.l
        lo=self.bottom+.058
        hi=self.edge(z)
        levels=[0,.135,.38,.654,.747,.807,.916,1] if self.full else [0,.365,.822,1]
        rows=[]
        for t in levels:
            y=lerp(lo,hi,t)
            end=self.outline(z,y)
            row=[]
            for u in [-1,-.865,-.657,-.42,0,.42,.657,.865,1] if self.full else [-1,-.714,0,.714,1]:
                y2=y+.026*t**9*(1-u*u)
                row.append((u*end,y2,z+.006*s*(1-u*u)*sin(t*pi)))
            rows.append(row)
        for i,(a,b) in enumerate(zip(rows,rows[1:])):
            for j in range(len(a)-1):
                c=paint
                if not i:c=rubber if self.suv or self.gt else shade
                self.face(c,a[j],b[j],b[j+1],a[j+1])
        self.model.box(black,0,.365 if s<0 else .606,z+s*.023,.546,.137,.037)
        self.model.box(rubber,0,lo+.004,z-s*.096,self.w*1.448,.032,.205,.048)
        if self.suv:self.model.box(steel,0,lo+.008,z+s*.005,.924,.041,.046,.017)

    def deck(self,front):
        z0,z1=(-self.l,self.z0) if front else (self.l,self.z1)
        rowtop=[]
        slices=[z for z in self.spine if z<=z1] if front else [z for z in reversed(self.spine) if z>=z1]
        for z in slices:
            t=clamp((z-z0)/(z1-z0))
            h=self.edge(z)
            edge=self.outline(z,h)
            us=[0,.474,.649,.786,.92,1] if self.full else [0,.654,1]
            row=[]
            for u in [-k for k in reversed(us[1:])]+us:
                k=abs(u)
                lift=.028*(1-k**2)
                if self.city:lift+=.039*(1-k**2)*sin(t*pi)
                if front:
                    crest=self.choose(.504,.708,.77,.58,.742,.809)
                    lift+=self.choose(.044,.037,.011,.029,.018,.014)*exp(-((k-crest)/.124)**2)*sin(pi*t)**.86
                else:
                    lift*=.687 if self.rail else 1
                    if self.lift or self.gt:lift+=.038*(1-k**4)*exp(-((t-.24)/.185)**2)
                row.append((edge*u,h+lift,z))
            rowtop.append(row)
        for a,b in zip(rowtop,rowtop[1:]):
            for i in range(len(a)-1):self.face(paint,a[i],b[i],b[i+1],a[i+1])
        if not self.full:return
        for sign in (-1,1):
            cut=[]
            for row in rowtop:
                x,y,z=row[2 if sign<0 else -3]
                cut.append(((x-.003,y+.002,z),(x+.003,y+.002,z)))
            self.stripe(graphite,cut)
        self.stripe(rubber,[((x,y+.002,z),(x,y+.001,z+(.007 if front else -.007))) for x,y,z in rowtop[0]])

    def glass(self,bit,points):
        self.pane(bit,*points)
        if not self.full:return
        front=bit==4
        def outward(q):
            x,y,z=q
            if bit in (4,5):return x,y+.002,z+(-.004 if front else .004)
            return x+(-.004 if x<0 else .004),y,z
        # Taper the solid gasket round each glass corner. The underlying
        # transparent quad remains intact for the rain and wiper shader.
        pts=list(map(outward,points))
        for j,q in enumerate(pts):
            prev=pts[(j-1)%4]
            after=pts[(j+1)%4]
            k=.102 if self.city else .062 if self.estate else .083
            if bit<4 and ((bit<2 and j in (0,3)) or (bit>=2 and j in (1,2))):k*=1.53
            a,b=blend(q,prev,k),blend(q,after,k)
            self.face(black,a,q,b,blend(blend(a,q,.53),blend(q,b,.53),.5))
            self.model.wire(black,q,after,.013 if bit<4 else .017)

    def greenhouse(self):
        w,za,zb=self.w,self.za,self.zb
        h=self.railHeight
        lo=w-.082
        neck=w-self.choose(.179,.138,.152,.184,.146,.123)
        outer=neck-.022
        def wind(sign,t,d):
            width=w-(.121 if d<0 else .142) if t==0 else neck-.041
            y=h if t else self.glassBottom+.032
            z=(za if t else self.z0) if d<0 else (zb if t else self.z1)
            return sign*width,y,z
        for d in (-1,1):
            a,b,c,e=wind(-1,0,d),wind(1,0,d),wind(1,1,d),wind(-1,1,d)
            self.glass(4 if d<0 else 5,[a,b,c,e])
            self.face(black,a,b,(b[0],b[1]-.039,b[2]),(a[0],a[1]-.039,a[2]))
            if d>0 and self.full:
                for i in range(1,9):
                    line=[blend(a,e,i*.099),blend(b,c,i*.099)]
                    self.stripe(0x392f2a,[((x,y,z+.004),(x,y+.002,z+.004)) for x,y,z in line])
        # Taper the roof at the ends. Rounded sail panels retain clear
        # door frames even on the short-wheelbase city hatchback.
        start,end=self.start,self.end
        b0,b1=self.bpost-.059,self.bpost+.042
        u=za+.096
        v=zb-.103
        quarter=self.quarter
        extra=self.rail or self.city
        belt=[start,b0,b1]+([quarter,quarter+.061] if extra else [])+[end]
        upper=[u,b0,b1]+([quarter-.056,quarter+.01] if extra else [])+[v]
        stations=[0,.047,.116,.283,.495,.671,.826,.928,.971,1] if self.full else [0,.128,.5,.882,1]
        rows=sorted(set([lerp(za,zb,t) for t in stations]+upper))
        roof=black if self.gt else paint
        def rail(z):
            t=clamp((z-za)/(zb-za))
            return sin(t*pi)**.743
        def cap(s,z):return (s*(neck+.018*rail(z)),h+(self.h-h-.043)*rail(z),z)
        def ribbon(s,z):return (s*(outer+.013*rail(z)),cap(1,z)[1]-.042,z)
        def base(s,z):
            t=clamp((z-start)/(end-start))
            y=self.sill+.043+self.rise*t**1.48+.012*sin(pi*t)
            if self.gt:y+=.045*t**6
            return s*lo,y,z
        spans=[-1,-.974,-.927,-.836,-.664,-.445,0,.445,.664,.836,.927,.974,1] if self.full else [-1,-.83,0,.83,1]
        crown=[]
        for z in rows:
            x,y,_=cap(1,z)
            top=[]
            for u0 in spans:
                r=(1-abs(u0)**7)**.707
                rise=.042*r+.006*rail(z)*(1-u0*u0)
                top.append((u0*x,y+rise,z))
            crown.append(top)
        for a,b in zip(crown,crown[1:]):
            for i in range(len(a)-1):self.face(roof,a[i],a[i+1],b[i+1],b[i])
        for edge in (crown[0],crown[-1]):
            self.stripe(roof,[((x,h-.002,z),(x,y,z)) for x,y,z in edge])
        for s in (-1,1):
            bounds=[base(s,z) for z in belt]
            lip=[ribbon(s,z) for z in upper]
            for i,(a,b) in enumerate(zip(bounds,bounds[1:])):
                c,d=lip[i+1],lip[i]
                if i%2==1:self.face(black,a,b,c,d)
                else:self.glass((2 if i else 0)+(s>0),[a,b,c,d])
                top=[upper[i]]+[z for z in rows if upper[i]<z<upper[i+1]]+[upper[i+1]]
                self.stripe(roof,[(blend(d,c,(z-d[2])/(c[2]-d[2])),cap(s,z)) for z in top])
                low=[belt[i]]+[v for v in self.spine if belt[i]+.00001<v<belt[i+1]-.00001]+[belt[i+1]]
                self.stripe(paint,[(blend(a,b,(z-a[2])/(b[2]-a[2])),self.skin(s,z,self.edge(z))) for z in low])
                if self.full and (self.lux or self.lift or self.rail):
                    for lowline in [True,False] if self.lux else [True]:
                        def bead(q):
                            x,y,z=q
                            return x+.009*s,y+(-.012 if lowline else .012),z
                        self.model.wire(self.trim,bead(a if lowline else d),bead(b if lowline else c),.011)
            for d,idx in ((-1,0),(1,-1)):
                a,b=wind(s,0,d),wind(s,1,d)
                p,q=bounds[idx],lip[idx]
                railEdge=cap(s,b[2])
                # Non-planar A and D pillars are rounded across the section.
                segments=self.arc_steps
                arc=[]
                for j in range(segments+1):
                    t=j/segments
                    def bend(q):
                        x,y,z=q
                        f=sin(pi*t)
                        return x+s*.027*f,y+.012*f,z
                    arc.append((bend(blend(a,p,t)),bend(blend(b,q,t))))
                self.stripe(paint,arc)
                edgeZ=a[2]
                self.stripe(paint,[(lo,self.skin(s,lo[2],self.edge(lo[2]))) for lo,_ in arc])
                self.stripe(paint,[(hi,blend(b,railEdge,j/segments)) for j,(_,hi) in enumerate(arc)])
                self.stripe(roof,[(q,cap(s,z)) for z in rows if min(q[2],b[2])-.0001<=z<=max(q[2],b[2])+.0001])
            if self.rail:
                for a,b in zip((.1,.204,.637,.817),(.204,.637,.817,.91)):
                    def rack(t):return (s*(w-.25),self.h+.055-.22*(t-.5)**2,lerp(za,zb,t))
                    self.model.wire(steel if self.suv else rubber,rack(a),rack(b),.025)
                if self.full:
                    for t in (.129,.87):
                        self.model.box(black,s*(w-.25),self.h-.005,lerp(za,zb,t),.067,.075,.209,.029)
        if self.hatch and not self.estate:
            # Small integral lip on the roof edge over the backlight.
            wing=black if self.gt else paint
            self.model.box(wing,0,h+.029,zb+.074,neck*2.013,.051,.211,.061)
            self.model.box(red,0,h+.021,zb+.18,.401,.022,.014)
        if self.full and self.rail:
            self.model.wire(rubber,(.102,self.sill+.113,self.z1-.044),(-.439,self.sill+.129,self.z1-.053),.014)

    def ribbon(self,s,side,c,profile,layer=.003,lit=None):
        # Wrap a profile around the corner in narrow strips. The same
        # vertices drive the switchable light and its impact mask.
        points=[]
        prev=None
        for column in profile:
            if self.full and prev and column[0]>.531:
                # The lamp cover follows the concave section on the last
                # 25 cm of a wing. A chord through it would hide the bulb.
                count=max(1,int(abs(column[0]-prev[0])/.046+.86))
                rows=[blend(prev,column,(i+1)/count) for i in range(count)]
            else:rows=[column]
            for x,y,h in rows:
                points.append((self.wrap(side,s,x,y,layer),self.wrap(side,s,x,y+h,layer)))
            prev=column
        if not lit:self.stripe(c,points)
        else:
            bit=(0 if side<0 else 2)+(s>0)
            for (a,b),(d,e) in zip(points,points[1:]):self.glow(lit,bit,c,a,d,e,b)

    def grille(self,lo,hi,a,b,c,lip=0,offset=.004):
        # Lower and upper widths and a centre lift define a full intake.
        for s in (-1,1):
            self.face(c,self.wrap(-1,s,0,lo+lip,offset),self.wrap(-1,s,a,lo,offset),
                      self.wrap(-1,s,b,hi,offset),self.wrap(-1,s,0,hi+lip,offset))

    def projector(self,s,x,y,r,active=True):
        n=12 if self.full else 8
        def at(i,k,h):
            t=2*pi*i/n
            return self.wrap(-1,s,x+r*k*cos(t),y+r*k*sin(t),h)
        # One recessed projector, a dark bevel, a machined reflector and
        # a real annular daytime light (one independent bit per side).
        for i in range(n):
            if self.full:
                if self.city or self.lux:
                    self.face(rubber,at(i,1,.022),at(i,1.02,-.049),at(i+1,1.02,-.049),at(i+1,1,.022))
                self.face(black,at(i,1,.022),at(i+1,1,.022),at(i+1,.846,.022),at(i,.846,.022))
                self.face(steel,at(i,.846,.022),at(i+1,.846,.022),at(i+1,.61,.028),at(i,.61,.028))
                if active:self.glow('head',int(s>0),ice,at(i,.761,.029),at(i+1,.761,.029),at(i+1,.577,.031),at(i,.577,.031))
            inner=.648 if self.full else 1
            self.face(glass if active else graphite,at(i,inner,.029),at(i+1,inner,.029),at(i,0,.043))
        if self.full and active:
            self.panel(ice,-1,s,x-r*.29,x+r*.23,y-r*.032,y+r*.17,extra=.044,lit='head')

    def grille_trim(self):
        if self.lux:
            self.grille(.456,.759,.359,.399,chrome)
            self.grille(.471,.743,.348,.376,black,offset=.009)
            self.grille(.275,.382,.378,.359,black)
            if self.full:
                for s in (-1,1):
                    for i in range(10):
                        x=.022+.036*i
                        self.panel(steel,-1,s,x-.01,x+.008,.477,.742,extra=.014)
                        self.panel(chrome,-1,s,x-.009,x-.005,.481,.737,extra=.017)
                    self.panel(chrome,-1,s,.001,.703,.422,.439,extra=.014)
        elif self.gt:
            self.grille(.509,.652,.281,.449,black,-.029)
            self.grille(.263,.483,.555,.312,black,-.054)
            self.grille(.279,.468,.501,.321,rubber,-.054,.008)
            if self.full:
                for s in (-1,1):
                    for i in range(7):
                        start=.281+.022*i
                        self.ribbon(s,-1,graphite,[(0,start-.052,.009),(.482-.021*i,start,.009)],.011)
                    self.ribbon(s,-1,red,[(0,.443,.014),(.347,.481,.021),(.454,.493,.024)],.016)
                    self.ribbon(s,-1,deep,[(.369,.468,.034),(.596,.262,.074),(.797,.282,.043)],.011)
        elif self.suv:
            self.grille(.503,.833,.403,.399,graphite)
            self.grille(.528,.814,.383,.392,black,offset=.011)
            self.grille(.336,.471,.436,.372,black)
            for s in (-1,1):
                for i in range(3):
                    x=.039+.119*i
                    self.panel(steel,-1,s,x,x+.062,.552,.796,extra=.015)
                    if self.full:
                        self.panel(black,-1,s,x+.008,x+.056,.566,.784,extra=.02)
                        self.panel(chrome,-1,s,x+.002,x+.01,.552,.79,extra=.022)
                self.ribbon(s,-1,steel,[(0,.272,.024),(.339,.272,.038),(.431,.341,.017)],.013)
        elif self.city:
            self.grille(.509,.602,.247,.322,black,-.054)
            self.grille(.274,.444,.331,.436,rubber,-.057)
            for s in (-1,1):
                self.ribbon(s,-1,steel,[(0,.486,.022),(.116,.493,.011),(.293,.544,.017)],.009)
                if self.full:
                    for i in range(3):
                        self.ribbon(s,-1,graphite,[(0,.266+i*.041,.009),(.315+i*.028,.329+i*.04,.009)],.011)
        elif self.lift:
            self.grille(.481,.716,.298,.459,black,-.019)
            self.grille(.256,.463,.494,.315,black,-.018)
            for s in (-1,1):
                self.ribbon(s,-1,steel,[(.31,.476,.017),(.413,.548,.028),(.567,.541,.026),(.761,.628,.016)],.019)
                self.ribbon(s,-1,chrome,[(.31,.476,.019),(.463,.361,.028),(.644,.241,.028)],.019)
                if self.full:
                    for y in (.556,.63):
                        self.ribbon(s,-1,steel,[(0,y-.023,.019),(.381,y,.013)],.013)
        else:
            self.grille(.538,.697,.307,.36,black)
            self.grille(.269,.39,.395,.422,black)
            self.grille(.42,.457,.703,.705,rubber)
            if self.full:
                for s in (-1,1):
                    for i in range(3):
                        self.panel(graphite,-1,s,0,.284+.016*i,.559+i*.046,.578+i*.046,extra=.009)
        if self.full:
            y=self.choose(.553,.679,.533,.588,.61,.619)
            self.badge(-self.l-.043,y,chrome)

    def front(self):
        self.end_panels(-1)
        self.grille_trim()
        for s in (-1,1):
            blink='left' if s<0 else 'right'
            if self.city:
                self.projector(s,.519,.546,.111)
                self.ribbon(s,-1,amber,[(.611,.519,.048),(.682,.567,.062),(.738,.625,.031)],.012,blink)
            elif self.lux:
                self.ribbon(s,-1,black,[(.396,.554,.165),(.686,.548,.166),(.823,.563,.132)],.009)
                self.projector(s,.492,.639,.081)
                self.projector(s,.637,.633,.081)
                self.ribbon(s,-1,amber,[(.728,.577,.113),(.789,.596,.093)],.015,blink)
                self.panel(steel,-1,s,.394,.687,.718,.729,extra=.012)
            elif self.suv:
                self.ribbon(s,-1,black,[(.391,.578,.242),(.678,.596,.232),(.793,.636,.184),(.858,.696,.119)],.007)
                self.ribbon(s,-1,ice,[(.411,.778,.024),(.661,.788,.026),(.797,.789,.024),(.844,.79,.023)],.012,'head')
                self.projector(s,.53,.678,.076)
                self.projector(s,.683,.69,.067,False)
                self.ribbon(s,-1,amber,[(.769,.691,.079),(.832,.712,.051)],.019,blink)
            else:
                x,y=self.choose((.46,.587),(0,0),(0,0),(.448,.622),(0,0),(.361,.605))
                dy=.064 if self.gt else .045 if self.lift else .014
                high=.1 if self.gt else .132 if self.lift else .135
                self.ribbon(s,-1,black,[(x-.051,y-.054,high*.76),(.615,y-.069,high+.022),
                    (.722,y-.046+dy*.76,high),(.815,y+.006+dy,high*.73),(.848,y+.071+dy,.019)],.008)
                self.ribbon(s,-1,glass,[(x-.033,y-.043,high*.621),(.611,y-.056,high),(.714,y-.039+dy*.75,high-.018),
                    (.796,y+.011+dy,high*.51)],.011)
                if self.estate:
                    self.panel(ice,-1,s,.368,.565,.578,.661,dy=.009,extra=.017,lit='head')
                    self.panel(white,-1,s,.583,.656,.577,.665,dy=.01,extra=.017)
                    self.ribbon(s,-1,amber,[(.662,.583,.097),(.718,.611,.079),(.806,.652,.052)],.019,blink)
                else:
                    self.projector(s,.557,y,.048 if self.gt else .061)
                    self.ribbon(s,-1,ice,[(x-.028,y+.007,.023),(.518,y+.04,.026),(.662,y+.053,.021),
                        (.746,y+.028+dy,.023),(.816,y+.052+dy,.017)],.022,'head')
                    self.ribbon(s,-1,amber,[(.659,y-.026,.023),(.736,y+dy-.024,.019),(.826,y+.046+dy,.018)],.023,blink)
            if self.full:
                y=self.choose(.307,.419,.319,.375,.327,.328)
                profile=[(.471,y-.052,.101),(.599,y-.064,.167),(.706,y-.051,.151),(.791,y-.026,.116)]
                if self.gt:profile=[(.497,.344,.064),(.596,.301,.175),(.742,.293,.156),(.821,.315,.094)]
                self.ribbon(s,-1,black,profile,.012)
                if self.gt:
                    for i in range(3):
                        self.ribbon(s,-1,graphite,[(.586,.328+.036*i,.014),(.736,.324+.036*i,.018)],.018)
                    self.ribbon(s,-1,red,[(.415,.217,.022),(.679,.221,.018),(.812,.238,.016)],.019)
                elif self.suv or self.city:self.projector(s,.63,y+.015,.048,False)
                else:self.ribbon(s,-1,ice,[(.511,y-.009,.021),(.641,y-.016,.028),(.744,y+.006,.021)],.022)

    def back(self):
        self.end_panels(1)
        for s in (-1,1):
            blink='left' if s<0 else 'right'
            if self.rail or self.city:
                x,y=self.choose((0,0),(.577,.886),(.53,.71),(0,0),(0,0),(.563,.796))
                width=.241 if self.suv else .184
                edge=x+width
                low=.547 if self.suv else .482
                self.ribbon(s,1,black,[(x-.012,low,y-low),(.694,low-.005,y-low+.018),(edge,low+.044,y-low-.041)],.006)
                self.ribbon(s,1,red,[(x,low+.019,y-low-.034),(.688,low+.014,y-low-.015),(edge-.014,low+.051,y-low-.071)],.012)
                self.ribbon(s,1,tail,[(x+.01,y-.064,.039),(.683,y-.054,.041),(edge-.017,y-.063,.036)],.019,'tail')
                self.ribbon(s,1,red,[(x+.011,y-.114,.036),(.682,y-.104,.043),(edge-.018,y-.109,.032)],.02,'stop')
                self.panel(white,1,s,x+.013,x+.082,low+.032,low+.086,extra=.019,lit='reverse')
                self.panel(amber,1,s,x+.094,edge-.024,low+.043,low+.089,dy=.017,extra=.021,lit=blink)
                if self.suv:
                    self.ribbon(s,1,tail,[(.367,.812,.046),(.576,.822,.053)],.017,'tail')
                if self.estate:
                    self.panel(red,1,s,x+.012,x+.169,.597,.664,extra=.021,lit='stop')
            else:
                y=self.choose(.684,.0,.0,.702,.658,.0)
                angle=.043 if self.gt else .065 if self.lift else .018
                x=.374 if self.gt else .329 if self.lift else .293
                self.ribbon(s,1,black,[(x-.016,y-.064,.097),(.437,y-.079,.146),(.67,y-.071,.163),
                    (.789,y-.06+angle,.147),(.844,y+.009+angle,.069)],.007)
                self.ribbon(s,1,red,[(x,y-.054,.078),(.429,y-.071,.123),(.666,y-.064,.147),(.775,y-.054+angle,.128),(.833,y+.018+angle,.043)],.014)
                self.ribbon(s,1,tail,[(x,y-.026,.025),(.431,y+.013,.031),(.66,y+.031,.027),(.78,y+.047+angle,.024),(.829,y+.044+angle,.018)],.019,'tail')
                self.ribbon(s,1,red,[(.453,y-.056,.031),(.634,y-.045,.044),(.754,y-.049+angle,.043)],.02,'stop')
                self.ribbon(s,1,amber,[(.676,y-.006,.028),(.771,y+.008+angle,.024)],.021,blink)
                self.panel(white,1,s,x+.018,x+.094,y-.053,y-.016,extra=.021,lit='reverse')
                if self.gt:self.panel(blade,1,s,.001,.407,y-.011,y+.011,extra=.012)
                if self.lux:self.panel(chrome,1,s,0,.651,y+.102,y+.123,extra=.013)
            if not self.full:continue
            y=self.bottom+.117
            self.ribbon(s,1,rubber,[(0,y-.088,.078),(.34,y-.083,.108),(.542,y-.069,.151),(.74,y-.055,.093)],.011)
            self.panel(tail,1,s,.483,.686,y+.034,y+.059,dy=.022,extra=.017)
            if s<0 or self.gt or self.lux:
                for i in range(2 if self.gt else 1):
                    x=.44+.118*i
                    for j in range(12):
                        def tip(a,r,z):
                            return (s*(x+r*cos(a*pi/6)),y-.067+r*.832*sin(a*pi/6),self.l+z)
                        self.face(steel,tip(j,.049,.004),tip(j+1,.049,.004),tip(j+1,.042,.007),tip(j,.042,.007))
                        self.face(black,tip(j,.042,.007),tip(j+1,.042,.007),tip(0,0,-.013))
            if self.suv:
                self.panel(steel,1,s,0,.427,y-.011,y+.022,extra=.014)
        if self.full:
            self.badge(self.l+.036,max(.708,self.tail-.121),chrome)
            self.panel(rubber,1,1,.246,.368,.50,.524,extra=.014)

    def details(self):
        super().details()
        for s in (-1,1):
            edge=self.axle-self.arch-.021
            # Swept lower rib and the recess in the forward door. These
            # stay on the curved door rather than bridging an arch.
            depth=self.choose(.081,.138,.059,.073,.03,.067)
            bottom=self.bottom+.099
            for t,thick,c in ((0,.013,deep),(.014,.019,light)):
                line=[]
                for i in range(13 if self.full else 6):
                    k=i/(12 if self.full else 5)
                    z=lerp(-edge,edge,k)
                    y=bottom+t+depth*k**2.48+.014*sin(pi*k)
                    line.append((self.skin(s,z,y,.01),self.skin(s,z,y+thick,.009)))
                self.stripe(c,line)
            if self.gt:
                self.model.box(black,s*(self.w-.036),.182,0,.093,.092,2*edge,.028)
                if self.full:self.model.box(red,s*(self.w+.014),.177,0,.009,.012,2*edge-.114)
            if self.full:
                z=-self.axle+self.arch+.08
                self.model.box(chrome,s*(self.w-.016),self.sill-.183,z,.014,.025,.095)
                if self.suv:
                    for i in range(3):
                        self.model.box(black,s*(self.w+.007),.725,-self.axle+.241+.057*i,.043,.144,.034)
                if self.lift:
                    for sign in (-1,1):
                        self.stripe(shade,[(self.skin(s,sign*edge*t,.37+.23*t,.006),
                            self.skin(s,sign*edge*t,.387+.231*t,.006)) for t in (0,.29,.45,.67,.85,.968)])

    def silhouette(self):
        # The distant silhouette includes its own tyres. Separate vertices
        # at the axles, shoulder and roof distinguish the six cars even
        # though the whole far mesh stays under two hundred triangles.
        w,h,l=self.w,self.railHeight,self.l
        start,end=self.z0,self.z1
        upper=w-(.128 if self.rail else .168)
        l1=lerp(-l,start,.337)
        l2=lerp(end,l,.591)
        stations=(-l,l1,start,self.bpost,end,l2,l)
        def cap(s,z):return (s*(self.width(z)-.037),self.edge(z),z)
        def under(s,z):return (s*(self.width(z)-.056),self.bottom+.024,z)
        def crest(s,z):return (s*self.width(z),self.edge(z)-.114,z)
        for s in (-1,1):
            self.stripe(shade,[(under(s,z),crest(s,z)) for z in stations])
            self.stripe(paint,[(crest(s,z),cap(s,z)) for z in stations])
            for z in (-self.axle,self.axle):
                rim=self.r
                def wheel(i,k,d):
                    m=i*pi/4
                    return (s*(w+d),rim+rim*k*cos(m),z+rim*k*sin(m))
                self.face(black,*[wheel(i,1,.003) for i in range(8)])
                self.face(steel,*[wheel(i,.518,.008) for i in (.3,2.3,4.3,6.3)])
                for i in (2,3,4,5):
                    self.face(black,wheel(i,1,.003),wheel(i+1,1,.003),wheel(i+1,1,-.21),wheel(i,1,-.21))
            for z in (-l,l):
                self.face(paint,under(0,z),under(s,z),crest(s,z),cap(s,z),cap(0,z))
            a=cap(s,start)
            b=cap(s,end)
            c=(s*upper,h,self.zb)
            d=(s*upper,h,self.za)
            before=cap(s,self.bpost)
            split0=blend(before,cap(s,start),.037)
            split1=blend(before,cap(s,end),.027)
            x=(s*upper,self.h-.039,self.bpost-.049)
            y=(s*upper,self.h-.039,self.bpost+.041)
            self.pane(int(s>0),blend(a,split0,.106),split0,x,blend(d,x,.12))
            self.pane(2+int(s>0),split1,blend(b,split1,.19),blend(c,y,.14),y)
            self.face(black,split0,split1,y,x)
            self.face(paint,a,d,blend(d,x,.12),blend(a,split0,.106))
            self.face(paint,b,c,blend(c,y,.14),blend(b,split1,.19))
            self.stripe(paint,[(d,(0,h+.053,self.za)),(x,(0,self.h,self.bpost)),(c,(0,h+.053,self.zb))])
            if self.rail:self.face(black,(s*upper,h,self.za),x,c,(s*upper,self.h+.02,self.zb-.34),(s*upper,self.h+.03,self.za+.38))
            cx,cy=self.choose((.564,.586),(.604,.718),(.535,.541),(.548,.622),(.58,.631),(.52,.61))
            self.ribbon(s,-1,ice,[(cx-.174,cy-.038,.067),(cx+.171,cy-.013,.084)],.019,'head')
            y=self.choose(.681,.716,.602,.729,.653,.644)
            k=.117 if self.hatch and not self.gt else .044
            self.ribbon(s,1,tail,[(.433,y-k,2*k),(.747,y-k+.031,2*k)],.019,'tail')
        self.pane(4,cap(-1,start),cap(1,start),(upper,h,self.za),(-upper,h,self.za))
        self.pane(5,cap(-1,end),cap(1,end),(upper,h,self.zb),(-upper,h,self.zb))
        self.stripe(paint,[(cap(-1,z),cap(1,z)) for z in (-l,l1,start)])
        self.stripe(paint,[(cap(-1,z),cap(1,z)) for z in (end,l2,l)])
        self.face(black,under(-1,l1),under(1,l1),under(1,l2),under(-1,l2))
        lower,upper=self.choose((.286,.464),(.399,.399),(.217,.303),(.31,.398),(.357,.39),(.282,.331))
        self.grille(.441 if self.gt else .479,.609 if self.city else self.hood-.054,lower,upper,black,-.029)
        if self.lux or self.suv:
            for s in (-1,1):
                self.panel(steel,-1,s,0,.373,self.hood-.087,self.hood-.06,extra=.016)
        self.grille(self.bottom+.037,.359,.479,.372,black)

for i,car in enumerate(profiles):
    for lod in range(3):
        model=Local(car,lod)
        model.save((i-2.5)*3.193)
        if lod==2:mesh[model.key]['integralWheels']=True
mesh['paint']=tools['body_colors']
(ROOT/'src/vehicles/commuters.json').write_text(json.dumps(mesh,separators=(',',':')))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'art/transport/commuters.blend'),compress=True)
