"""Build the three original Red City buses and their open body shells.
blender -b --factory-startup --python-exit-code 1 -P tools/vehicles-city-bus.py
"""
from math import sin,cos,pi,ceil
from pathlib import Path
from runpy import run_path
import json
import bpy

ROOT=Path(__file__).resolve().parents[1]
parts=run_path(str(ROOT/'tools/vehicles.py'))
Model, export = parts['Model'],parts['export']
catalog=parts['result']

blue=0x1065be
deep=0x0c448a
navy=0x112a43
black=0x12181e
rubber=0x22282e
steel=0x596572
chrome=0xabb7bb
mirror=0x677e89
white=0xe6e9e9
orange=0xe79c35
yellow=0xecc253
red=0xbe2115
green=0x78a181
config={
  'vector':(7.645,2.445,2.965,3.8,.394,[(-.93,.70),(2.95,.99)],0x1052a4),
  'vega':(9.07,2.5,3.085,4.5,.447,[(-3.36,1.04),(1.01,1.23)],0x1272d5),
  'nefaz':(12.25,2.55,3.16,6.08,.5,[(-4.65,1.1),(0,1.3)],0x155db0),
}
def build(name,x):
    length,width,height,span,radius,doors,paint=config[name]
    w=width*.5
    l=length*.5
    compact=name=='vector'
    big=name=='nefaz'
    belt=1.285 if compact else 1.138
    top=height-.431
    slant=.284 if compact else .13 if big else .176
    glass=[]
    arches=[-span/2,span/2]
    frame=Model()
    b=frame.box
    def panel(c,*points):
        frame.shape(points,[(0,1,2,3)],c)
    def side(c,s,x,z0,y0,z1,y1):
        panel(c,(s*x,y0,z0),(s*x,y0,z1),(s*x,y1,z1),(s*x,y1,z0))
    def pane(bit,*points):
        glass.append([bit]+[[round(q,4) for q in p] for p in points])
    def rib(c,s,u,v,m,n,z=.007,t=.017):
        frame.wire(c,(s*(w+z),v,u),(s*(w+z),n,m),t)
    # Underframe and interior floor. The bodywork is open in the windows
    # and doorways, so the outside and inside use the same apertures.
    b(black,0,.411,0,width-.6,.192,length-.25,.094)
    b(0x596066,0,.666 if compact else .494,0,width-.087,.111,length-.135,.089)
    b(0x3e4548,0,.719 if compact else .547,0,width-.157,.027,length-.223)
    for axle in arches:
        b(dark,0,radius,axle,width-.31,.156,.174)
        for s in (-1,1):
            b(0x232b32,s*(w-.315),.727,axle,.521,.615,radius*2+.092,.078)
    # Roof cap, hatches and grille of the air conditioner.
    b(paint,0,height-.238,0,width-.059,.397,length-.118,.196)
    b(0xd0d5d9 if not compact else blue,0,height-.052,0,width-.241,.106,length-.33,.19)
    b(0x777e81,0,top+.018,0,width-.104,.044,length-.268)
    b(0xaeafb1,0,height+.054,-.18,1.36,.129,2.15 if not compact else 1.42,.126)
    for s in (-1,1):
        b(rubber,.338*s,height+.124,-.183,.525,.019,1.516 if not compact else .956,.037)
        for i in range(-4,5):
            b(steel,.338*s,height+.139,-.18+i*(.17 if not compact else .108),.503,.016,.026)
        b(steel,0,height+.016,s*(l-1.206),.932,.039,.672,.041)
        b(0xcfd4d8,0,height+.049,s*(l-1.206),.858,.028,.599,.033)
    for s in (-1,1):
        own=doors if s>0 else []
        # Continuous upper band and curved edge strips.
        b(black,s*(w-.027),height-.407,0,.06,.17,length-.31)
        b(paint,s*(w-.036),height-.211,0,.069,.226,length-.386)
        b(deep,s*(w-.027),height-.07,0,.032,.036,length-.441)
        for h in (.265,belt+.012,top-.021):
            for d in (-1,1):
                b(black,s*(w-.026),h,d*(l-.204),.065,.024,.141)
        # Each wall section is split by wheel wells and then door openings.
        spans=[]
        last=-l+.167
        for z,d in own:
            spans.append((last,z-d*.5-.036))
            last=z+d*.5+.036
            for sign in (-1,1):
                b(black,s*(w-.044),.5*(top+.258),z+sign*(d*.5+.019),.091,top-.258,.061)
            b(black,w-.057,top-.049,z,.132,.147,d+.145)
            b(black,w-.243,.342,z,.462,.153,d)
            b(steel,w-.19,.271,z,.363,.075,d)
            b(yellow,w-.029,.308,z,.09,.033,d)
            b(steel,w-.325,.442,z,.249,.053,d)
            b(yellow,w-.231,.471,z,.049,.016,d)
            b(rubber,w-.352,.511,z,.127,.097,d)
            if compact:
                b(steel,w-.421,.608,z,.191,.069,d)
                b(yellow,w-.362,.637,z,.064,.021,d)
                b(rubber,w-.563,.639,z,.192,.172,d)
        spans.append((last,l-.172))
        for a,end in spans:
            if end-a<.08:continue
            # The glass stays separate and can be removed after a hit.
            count=max(1,round((end-a)/(1.31 if compact else 1.598)))
            for i in range(count):
                lo=a+(end-a)*i/count
                hi=a+(end-a)*(i+1)/count
                bit=(1 if s>0 else 0)+(2 if lo+hi>0 else 0)
                pane(bit,(s*(w-.009),belt,lo),(s*(w-.009),belt,hi),
                     (s*(w-.009),top,hi),(s*(w-.009),top,lo))
                if i:
                    b(black,s*(w-.02),.5*(top+belt),lo,.067,top-belt+.03,.063)
                if hi-lo>1.084:
                    b(black,s*(w-.001),top-.32,(lo+hi)*.5,.03,.048,hi-lo)
                    b(black,s*(w-.004),top-.169,(lo+hi)*.5,.027,.293,.038)
                    b(steel,s*(w+.014),top-.279,(lo+hi)*.5,.016,.027,.089)
                b(black,s*(w-.011),belt, (lo+hi)*.5,.051,.069,hi-lo)
            # Belt rail and lower panels.
            left=a
            def slab(lo,hi):
                if hi-lo<.005:return
                b(paint,s*(w-.032),.5*(belt+.261),(lo+hi)*.5,.059,belt-.261,hi-lo)
                b(deep,s*(w-.029),.344,(lo+hi)*.5,.065,.172,hi-lo)
                b(black,s*(w-.014),.444,(lo+hi)*.5,.034,.021,hi-lo)
                if hi-lo>.8:
                    b(steel,s*(w+.001),.691,(lo+hi)*.5,.009,.011,hi-lo-.041)
                    b(black,s*(w+.003),.759,lo+.122,.009,.427,.012)
                    b(black,s*(w+.003),.729,lo+.224,.016,.023,.127)
            for axle in arches:
                r=radius+.082
                if axle-r<a or axle+r>end:continue
                slab(left,axle-r)
                left=axle+r
                for j in range(12):
                    t=pi*j/12
                    u=pi*(j+1)/12
                    v0=axle-r*cos(t);v1=axle-r*cos(u)
                    y0=radius+r*sin(t);y1=radius+r*sin(u)
                    panel(paint,(s*(w-.002),y0,v0),(s*(w-.002),y1,v1),
                        (s*(w-.002),belt,v1),(s*(w-.002),belt,v0))
                    rib(black,s,v0,y0,v1,y1,.002,.033)
                    rib(deep,s,v0,y0+.034,v1,y1+.034,.004,.013)
                for k in (-1,1):
                    b(black,s*(w-.01),.377,axle+k*r,.055,.238,.063)
            slab(left,end)
            for i in range(ceil((end-a)/1.44)):
                z=min(a+.323+i*1.44,end-.164)
                b(deep,s*w,1.04,z,.009,.109,.165)
                b(orange,s*(w+.012),1.043,z,.024,.039,.102)
            # A painted wave below the sill, interrupted at door openings.
            if end-a>1.13:
                for k in range(3 if compact else 2):
                    for i in range(9):
                        u=i/9;v=(i+1)/9
                        def wave(t):
                            z=a+.038+(end-a-.076)*t
                            h=belt-.139-.041*k+.042*sin(1.197*z+k*.42)
                            if compact:h-=.016*k
                            return z,h
                        z0,y0=wave(u);z1,y1=wave(v)
                        rib(orange if compact else 0x62a0cb if k else 0xd1e4ec,
                              s,z0,y0,z1,y1,.006,.014 if compact else .019)
        # Faired pillars around the windscreen, rounded rear corner.
        for sign in (-1,1):
            z=sign*(l-.161)
            low=.273
            high=height-.223
            # Form the front screen surround in short facets rather than a
            # squared extrusion. The compact bus has the steepest rake.
            if sign<0:
                def post(u,y):
                    dh=max(0,min(1,(y-(1.213 if compact else 1.052))/(top-(1.213 if compact else 1.052))))
                    tx=w-.145+.145*cos(u*pi/2)
                    tz=z-(.147-(slant-.022)*dh)*sin(u*pi/2)
                    return (s*tx,y,tz)
                for k in range(5):
                    a,b2=k/5,(k+1)/5
                    for y0,y1,c in ((low,1.052,paint),(1.052,top,black if compact else paint),(top,high,paint)):
                        panel(c,post(a,y0),post(b2,y0),post(b2,y1),post(a,y1))
                if compact:
                    panel(black,(s*(w+.014),belt,z),(s*(w+.014),belt,z+.376),
                       (s*(w+.014),top,z+.128),(s*(w+.014),top,z))
            else:
                panel(paint,(s*w,low,z),(s*(w-.145),low,sign*(l-.029)),
                   (s*(w-.145),high,sign*(l-.053)),(s*w,high,z))
            b(black,s*(w-.04),.5*(belt+top),z,.087,top-belt+.03,.067)
        # Driver mirrors and marker lamps. Leave a gap to the sliding door.
        frame.wire(black,(s*(w-.147),top-.053,-l+.089),(s*(w+.274),top-.205,-l-.116),.041)
        b(black,s*(w+.248),top-.452,-l-.094,.218,.476,.117,.042)
        b(mirror,s*(w+.248),top-.444,-l-.023,.179,.372,.026,.008)
        b(black,s*(w+.248),top-.511,-l-.008,.193,.026,.011)
        b(orange,s*(w-.267),height-.18,-l+.094,.139,.043,.039)
    # Front and rear screens.
    nose=1.213 if compact else 1.052
    back=1.637 if not compact else 1.247
    aw=w-.144
    pane(4,(-aw,nose,-l+.022),(aw,nose,-l+.022),(aw,top,-l+slant),(-aw,top,-l+slant))
    pane(5,(-aw,back,l-.029),(aw,back,l-.029),(aw,top,l-.039),(-aw,top,l-.039))
    for sign in (-1,1):
        frame.wire(black,(sign*(w-.141),nose,-l+.025),(sign*(w-.141),top,-l+slant),.048)
        b(black,sign*(w-.143),.5*(top+back),l-.053,.063,top-back+.04,.063)
    b(black,0,nose,-l+.039,2*aw+.094,.097,.063)
    b(black,0,top,-l+slant*.5+.054,2*aw+.098,.076,slant+.071)
    b(black,0,back,l-.048,2*aw+.076,.089,.059)
    b(black,0,top,l-.06,2*aw+.061,.063,.078)
    b(black,0,top+.116,-l+.091,2*aw-.139,.329,.096,.043)
    b(rubber,0,top+.103,l-.059,2*aw-.203,.278,.091,.022)
    b(paint,0,height-.116,-l+.108,2*aw+.041,.132,.098,.035)
    if compact:
        b(deep,0,top+.033,-l+.081,2*aw+.074,.087,.143,.032)
        for sign in (-1,1):
            panel(paint,(sign*.636,.572,-l-.03),(sign*1.127,.661,-l-.029),
                (sign*1.093,.261,-l-.014),(sign*.794,.246,-l-.037))
            b(black,sign*.969,.438,-l-.047,.126,.112,.026,.008)
    elif big:
        for sign in (-1,1):
            frame.wire(chrome,(sign*.742,.392,-l-.023),(sign*.96,.969,-l-.023),.013)
            for i in range(3):b(white,sign*1.039,.435+.081*i,-l-.017,.043,.039,.023)
    else:
        for sign in (-1,1):
            b(chrome,sign*.381,.82,-l-.011,.459,.018,.022)
    b(paint,0,height-.113,l-.081,2*aw+.05,.131,.083,.024)
    face=black if big or compact else deep
    b(face,0,(nose+.286)*.5,-l+.116,2*aw+.055,nose-.286,.219,.069)
    b(paint,0,.318,-l+.109,2*aw+.09,.148,.211,.065)
    b(black,0,.439,-l+.018,1.279,.271,.05,.024)
    b(black,0,.265,-l+.047,1.692,.051,.061)
    for i in range(5):b(steel,0,.358+.044*i,-l-.011,1.228,.015,.016)
    if compact:
        b(0x59636a,0,.626,-l+.008,1.721,.087,.069,.033)
        b(chrome,0,.663,-l-.012,1.649,.027,.042)
    for s in (-1,1):
        b(rubber,s*.863,.763,-l+.014,.493,.241,.045,.018)
        b(chrome,s*.837,.762,-l+.003,.359,.176,.024)
        b(steel,s*.905,.498,-l+.008,.142,.077,.022)
        b(white,s*.905,.498,-l-.005,.077,.035,.01)
        for j in range(3):
            b(white,s*.982,.454+j*.044,-l,.037,.031,.011)
    b(chrome,0,.844,-l,.156,.139,.016)
    b(navy,0,.844,-l-.01,.126,.118,.008)
    # Rear engine access, tail lamps, exhaust, licence plate recesses.
    b(paint,0,(back+.262)*.5,l-.089,2*aw+.087,back-.262,.169,.052)
    b(deep,0,.33,l-.049,2*aw+.069,.136,.128,.043)
    b(black,0,.862,l-.006,1.567,.575,.051,.022)
    for i in range(10): b(rubber,0,.603+i*.058,l+.026,1.521,.024,.03)
    for u in (-.70,-.47,-.235,0,.235,.47,.70):
        b(steel,u,.857,l+.029,.012,.508,.016)
    for s in (-1,1):
        b(black,s*1.014,.879,l-.006,.178,.779,.037,.014)
        b(red,s*.886,top+.146,l+.006,.167,.064,.013)
        b(black,s*.818,.328,l+.022,.148,.049,.033)
        b(red,s*.818,.329,l+.044,.105,.03,.012)
    b(chrome,.854,.232,l-.039,.193,.094,.203,.022)
    b(black,.854,.231,l+.066,.162,.072,.016)
    for s in (-1,1):
        b(black,0,.433,s*(l+.024),.573,.146,.041)
        b(white,0,.435,s*(l+.047),.523,.115,.014)
    # Driver's compartment and upholstery silhouette, visible from outside.
    b(dark,-.521,1.081,-l+.389,.94,.201,.48,.064)
    b(black,-.598,1.074,-l+1.127,.536,.901,.121,.046)
    b(black,-.598,1.012,-l+.899,.536,.134,.488,.041)
    b(rubber,0,.647,l-.348,width-.29,.456,.416,.079)
    b(0x33536c,0,1.273,l-.247,width-.38,.46,.217,.067)
    for s in (-1,1):
        for i in range(12):
            z=-l+2.274+.892*i
            if z>=l-.467:break
            if s>0 and any(abs(z-c)<.43+d/2 for c,d in doors):continue
            b(0x23415c,s*.841,1.221,z,.582,.557,.081,.026)
            b(0x193246,s*.841,.969,z-.19,.582,.081,.441,.027)
            b(steel,s*.841,1.537,z-.012,.512,.033,.061,.014)
            b(orange,s*.551,1.504,z,.041,.107,.079)
    # Export an independent, re-openable Blender object for every variant.
    obj=frame.obj(name)
    obj['Author']='Red City, 2026'
    export(obj,name)
    obj.location=(x,0,0)
    catalog[name].update(windows=glass,doors=doors,belt=belt,top=round(top,4),
      half=round(l,5),side=round(w,5),span=span,wheel=radius)
    # Stand-ins are kept in the source scene for easy visual inspection,
    # separate from the body mesh used at runtime.
    preview=Model()
    for bit,a,b,c,d in glass:
        preview.shape([a,b,c,d],[(0,1,2,3)],0x243849)
    for z,d in doors:
        preview.box(black,w+.021,(top+.26)/2,z,.046,top-.276,d)
        preview.box(0x29455c,w+.046,(top+.286)/2,z,.027,top-.446,d-.093)
    for axle in arches:
        for sign in (-1,1):
            n=24
            pts=[(sign*u,radius+radius*cos(i*pi/12),axle+radius*sin(i*pi/12))
                 for u in (w-.311,w) for i in range(n)]
            preview.shape(pts,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+
                [tuple(range(n)),tuple(range(n,2*n))],black)
    preview.obj(name+' windows and wheels').location=(x,0,0)

dark=0x353a41
for i,name in enumerate(config):
    build(name,i*4)
(ROOT/'src/vehicles/city-bus.json').write_text(json.dumps(catalog,separators=(',',':')))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'art/transport/city-bus.blend'),compress=True)
