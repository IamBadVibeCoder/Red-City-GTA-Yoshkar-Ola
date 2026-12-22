"""Original Red City small buses. Axes in game metres, nose at -Z.
blender -b --factory-startup --python-exit-code 1 -P tools/vehicles-shuttle.py
"""
from math import sin, cos, pi
from pathlib import Path
from runpy import run_path
import json
import bpy

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'src/vehicles/shuttle.json'
SCENE=ROOT/'art/transport/shuttle.blend'
lib=run_path(str(ROOT/'tools/vehicles.py'))
Model, export, catalog=lib['Model'],lib['export'],lib['result']
seal=0x141b20
trim=0x394147
black=0x0c1015
paint=0xeeeef0
enamel=0xd9dfe1
metal=0xa7b0b4
amber=0xec9626
rubber=0x272d31
glint=0xf4f8e9
chrome=0xc9cecf
yellow=0xeec03b
fabric=0x244864
velour=0x43718b
red=0xbb2c24

def build(city,maxi=False):
    # The medium low-floor service uses a longer forward-control cab,
    # an upper destination box and a single wide entry between axles.
    name='midCab' if maxi else 'stepCab' if city else 'lineCab'
    l=3.31 if city else 3.044
    height=2.86 if city else 2.72
    span=3.95 if city else 3.745
    door=-.443 if city else -.948
    width=1.21 if city else .818
    if maxi:
        l=4.055
        height=2.8
        span=4.965
        door=-.596
        width=1.1
    front=-l
    w=1.10
    tyre=.369 if maxi else .339
    wheels=[-span/2,span/2]
    lower=1.09 if maxi else 1.155 if city else 1.313
    top=height-.205
    glass=[]
    frame=Model()
    b=frame.box
    wire=frame.wire
    def quad(c,*pts):frame.shape(pts,[(0,1,2,3)],c)
    def pane(bit,*pts):glass.append([bit]+[[round(q,4) for q in p] for p in pts])
    def slab(c,a,d,lo,hi,x,depth=.068):
        if d>a:b(c,x,(lo+hi)/2,(a+d)/2,depth,hi-lo,d-a)
    # Ladder chassis. The centre of the wider door is low and step free.
    aisle=.382 if city else .615
    b(rubber,0,.313,0,1.614,.155,2*l-.321,.106)
    b(0x42494e,0,aisle-.041,.073,1.995,.081,l*2-.354)
    for axle in wheels:
        b(seal,0,.344,axle,1.938,.128,.142)
        for s in (-1,1):
            b(0x383e41,s*.843,.545,axle,.427,.435,.80,.095)
            b(rubber,s*.881,.263,axle+.453,.349,.292,.034)
    # Left to right, the three front skin sections form a sloping bonnet.
    def ring(y,z,x,corner):
        return [(-w,y,front+.967),(-w+.025,y,front+.624),
                (-x,y,front+.209),(-x+corner,y,front+z+.054),
                (-.462,y,front+z),(.462,y,front+z),(x-corner,y,front+z+.054),
                (x,y,front+.209),(w-.025,y,front+.624),(w,y,front+.967)]
    rows=[(.305,.103,.921,.127),(.339,.042,.955,.128),(.673,.001,.958,.14),
          (.926,.036,.948,.144),(1.016,.087,.911,.115),(1.258,.542,1.002,.08)]
    if maxi:
        # The low-floor bus has the rounded painted bumper and swept
        # headlamp corners. The grille itself remains dark.
        rows=[(.287,.083,.948,.114),(.352,.055,.978,.141),(.673,.017,.992,.142),
              (.926,.046,.965,.151),(1.016,.087,.911,.115),(1.258,.542,1.002,.08)]
    layers=[ring(*p) for p in rows]
    upper=layers[-1]
    for j in range(len(upper)):
        x=upper[j][0]
        upper[j]=(x,1.258 if abs(x)<1.02 else 1.246,max(upper[j][2],front+.573))
    for j,c in enumerate([seal,trim,trim,paint,paint]):
        a,d=layers[j:j+2]
        for i in range(len(a)-1):
            skin=c
            if maxi and 0<j<3 and i!=4:
                skin=paint if j==2 else enamel
            quad(skin,a[i],a[i+1],d[i+1],d[i])
    # Wide grille, honeycomb strips, bumper and two projector buckets.
    b(seal,0,.682,front+.056,1.34 if maxi else 1.21,.646,.13,.051)
    if maxi:
        for i in range(-9,10):
            b(trim,.061*i,.684,front-.029,.022,.571,.037)
        for s in (-1,1):
            b(white,s*.694,.424,front+.015,.362,.109,.138,.047)
            b(white,s*.594,.582,front-.007,.079,.386,.088,.027)
            # Side bumper over the seam with the front wing.
            quad(enamel,(s*1.019,.355,front+.278),(s*1.1,.35,front+.637),
                         (s*1.1,.656,front+.637),(s*1.031,.662,front+.278))
            wire(steel,(s*.968,.379,front+.173),(s*1.098,.39,front+.632),.009)
            wire(metal,(s*.978,.707,front+.19),(s*1.092,.718,front+.636),.009)
            b(trim,s*1.071,.812,front+.488,.018,.088,.152,.014)
            b(amber,s*1.084,.815,front+.489,.018,.054,.111,.011)
            for i in range(3):
                b(metal,s*(.689+.064*i),1.066+.026*i,front+.111+.061*i,.037,.039,.045)
            wire(trim,(s*.746,1.039,front+.056),(s*.951,1.231,front+.455),.012)
    for k in range(5):
        d=.926+.054*k
        b(black,0,.545+k*.092,front-.014,d,.088,.023)
        b(trim,0,.562+k*.092,front-.031,d,.034,.029)
        b(0x696e70,0,.579+k*.092,front-.041,d,.008,.013)
    b(chrome,0,.811,front-.053,.104,.128,.035,.021)
    b(seal,0,.819,front-.073,.077,.091,.022,.018)
    b(glint,0,.825,front-.083,.025,.039,.011)
    b(seal,0,.425,front-.035,.605,.155,.037)
    b(glint,0,.428,front-.056,.524,.116,.017)
    b(metal,0,.433,front-.070,.487,.018,.012)
    b(enamel,0,.973,front+.014,1.093,.037,.086)
    for s in (-1,1):
        # Headlight glass follows the swept upper corner of the mudguard.
        def lens(c,x0,x1,y0,y1,y2,y3,z0,z1):
            quad(c,(s*x0,y0,front+z0),(s*x1,y1,front+z1),
                 (s*x1,y2,front+z1),(s*(x0+.067),y3,front+z0))
        lens(seal,.559,.946,.650,.748,1.052,.921,.010,.159)
        lens(metal,.586,.924,.695,.761,1.018,.909,.003,.121)
        lens(0xb3ae9f,.61,.914,.702,.769,.812,.766,-.004,.113)
        lens(chrome,.606,.899,.801,.854,.995,.897,-.003,.094)
        for cx,cy,r in [(.726,.844,.068),(.843,.886,.042)]:
            for j in range(10):
                a=j*pi/5;t=(j+1)*pi/5
                q=lambda e,k:(s*(cx+k*r*cos(e)),cy+k*r*sin(e),front+.312*(cx+k*r*cos(e)-.611)-.018)
                quad(glint if j<5 else metal,q(a,1),q(t,1),q(t,.69),q(a,.69))
                quad(0xd0cdc2 if j>3 else glint,q(a,.682),q(t,.682),q(t,.01),q(a,.01))
        wire(seal,(s*.599,.951,front+.035),(s*.932,1.079,front+.237),.016)
        wire(trim,(s*.733,1.091,front+.264),(s*.912,1.237,front+.526),.008)
        wire(trim,(s*.641,.371,front+.021),(s*.938,.377,front+.171),.038)
        b(black,s*.778,.479,front+.065,.211,.137,.074,.057)
        b(trim,s*.778,.478,front+.018,.136,.092,.032)
        b(metal,s*.792,.467,front+.001,.05,.034,.017)
        b(rubber,s*.756,.339,front+.069,.366,.046,.069)
    # Two distinct cabins with angled windscreens. Enamel A pillars are
    # closed around each pane so rain stays on the exterior surface.
    baseY=1.238
    roofZ=front+(1.101 if maxi else .935 if city else 1.034)
    baseZ=front+.535
    crown=top-.081
    pane(4,(-.945,baseY,baseZ),(.945,baseY,baseZ),(.945,crown,roofZ),(-.945,crown,roofZ))
    b(seal,0,1.243,baseZ+.039,1.969,.046,.144)
    b(seal,0,crown,roofZ+.023,1.923,.085,.064)
    b(0x263336,0,crown-.057,roofZ-.011,1.902,.074,.035)
    b(paint,0,top+.018,roofZ+.018,1.97,.146,.11,.08)
    if maxi:
        # Weather shield over the windscreen, with a projecting rim.
        b(0x162435,0,crown+.015,roofZ-.071,1.955,.336,.177,.067)
        b(black,0,crown+.151,roofZ-.138,1.927,.039,.127,.013)
        for s in (-1,1):
            b(paint,s*.953,crown+.014,roofZ-.04,.047,.298,.117)
            for i in range(3):
                b(amber,s*(.765+i*.047),crown+.148,roofZ-.191,.028,.021,.029)
    for s in (-1,1):
        wire(seal,(s*.953,baseY-.018,baseZ),(s*.953,crown+.04,roofZ),.055)
        quad(paint,(s*.967,baseY,baseZ),(s*1.092,baseY,front+.684),
          (s*1.059,crown+.06,roofZ+.133),(s*.966,crown+.035,roofZ))
        quad(black,(s*1.092,baseY,front+.684),(s*w,baseY,front+1.041),
          (s*w,crown+.04,roofZ+.151),(s*1.059,crown+.06,roofZ+.133))
        wire(paint,(s*1.07,baseY,front+.661),(s*1.043,crown+.035,roofZ+.113),.064)
        quad(paint,(s*w,1.131,front+.624),(s*1.043,1.218,baseZ),
          (s*1.06,1.309,front+.622),(s*w,1.327,front+1.025))
        quad(seal,(s*(w-.009),1.327,front+1.025),(s*(w-.009),1.263,front+.622),
          (s*(w-.009),crown+.093,roofZ+.124),(s*(w-.009),top,front+1.027))
    # Rear doors, glazing, mouldings, registration plate and tail lamps.
    back=l-.028
    y0=1.529 if city else 1.551
    pane(5,(-.831,y0,back),(.831,y0,back),(.831,top-.051,back),(-.831,top-.051,back))
    b(paint,0,.931,l-.074,2.1,1.239,.132,.066)
    b(seal,0,y0,l-.039,1.716,.072,.054)
    b(paint,0,top+.015,l-.084,2.045,.21,.157,.102)
    b(black,0,top-.078,l-.028,1.658,.05,.04)
    b(enamel if maxi else trim,0,.428,l-.095,2.199,.285,.216,.095)
    b(seal,0,.615,l-.023,.618,.161,.07)
    b(glint,0,.614,l+.015,.529,.128,.012)
    b(metal,0,.614,l+.029,.468,.024,.012)
    b(paint,0,.743,l+.008,.587,.063,.071,.032)
    b(enamel,0,1.436,l+.005,1.59,.066,.023)
    for s in (-1,1):
        b(paint,s*.959,1.893,l-.113,.248,1.265,.204,.044)
        b(seal,s*.824,(top+y0)*.5,l-.037,.044,top-y0,.04)
        if maxi:
            # One-piece service hatch and tall wraparound tail lamps.
            b(seal,s*.934,.917,l-.004,.172,.828,.049,.032)
            b(red,s*.936,1.285,l+.019,.13,.105,.044,.017)
            b(seal,s*.839,.995,l-.001,.012,.796,.015)
            b(enamel,s*.954,.39,l+.019,.148,.026,.057)
        b(seal,s*.938,.996,l-.004,.149,.637,.043,.018)
        for j,c in enumerate([red,0x793f3b,metal,red,amber]):
            b(c,s*.937,.764+.116*j,l+.014,.119,.101,.032)
        b(black,s*.724,.433,l+.013,.303,.094,.035)
        b(red,s*.724,.431,l+.033,.265,.073,.018)
        b(red,s*.815,height-.068,l-.066,.167,.051,.056)
        b(amber,s*.794,height-.101,roofZ+.013,.102,.056,.073)
    if maxi:
        b(seal,0,y0-.026,l+.003,1.729,.082,.039)
        b(red,0,top-.109,l+.002,.54,.028,.034)
        b(seal,0,1.181,l+.025,.081,.075,.026)
        b(chrome,0,1.182,l+.041,.037,.039,.024)
        b(black,0,.375,l+.013,1.312,.027,.014)
        # Recessed service hatch under the rear window.
        b(metal,0,1.374,l+.008,1.442,.012,.017)
        b(metal,0,.673,l+.009,1.459,.013,.017)
        for side in (-1,1):
            wire(metal,(side*.719,1.374,l+.019),(side*.822,1.298,l+.019),.008)
            wire(metal,(side*.822,1.298,l+.019),(side*.822,.743,l+.019),.008)
            wire(metal,(side*.822,.743,l+.019),(side*.726,.672,l+.019),.008)
            b(steel,side*.567,.744,l+.012,.063,.029,.022)
            b(red,side*.979,1.174,l+.036,.032,.217,.024)
            b(black,side*.643,.327,l+.014,.16,.028,.019)
        for s in (-1,1):
            wire(trim,(s*.76,1.407,l+.017),(s*.836,1.347,l+.023),.013)
    # Rounded roof and rooftop air intakes.
    def roofRow(y,d,a,t):
        bz=roofZ-.012+t*.53
        ez=l-.025-t*.13
        return [(-d,y,bz+a),(-d+a,y,bz),(d-a,y,bz),(d,y,bz+a),
                (d,y,ez-a),(d-a,y,ez),(-d+a,y,ez),(-d,y,ez-a)]
    cap=[roofRow(height-.245,1.092,.094,0),roofRow(height-.121,1.078,.124,.015),
         roofRow(height-.042,1.039,.137,.073),roofRow(height, .951,.143,.193)]
    for j in range(len(cap)-1):
        for i in range(8):
            k=(i+1)%8
            quad(paint,cap[j][i],cap[j][k],cap[j+1][k],cap[j+1][i])
    frame.shape(cap[-1],[tuple(range(8))],enamel)
    frame.shape(cap[0],[tuple(range(8))],0xbfc4c4)
    b(0xc4c6c6,0,height+.019,.542,.735,.063,.867,.047)
    b(rubber,0,height+.052,.542,.599,.023,.706,.031)
    for i in range(7):b(steel,0,height+.072,.236+i*.103,.611,.027,.02)
    if maxi:
        b(enamel,0,height+.068,-.836,1.566,.169,1.578,.148)
        b(paint,0,height+.158,-.836,1.367,.034,1.411,.101)
        for n in range(8):
            b(steel,0,height+.18,-1.312+n*.123,.911,.018,.052)
        for s in (-1,1):
            for i in range(9):b(trim,s*.784,height+.058,-1.27+.11*i,.012,.083,.045)
    # Wide panel of uninterrupted white flank, paired arches with lips.
    for s in (-1,1):
        left=front+.643
        end=l-.123
        opening=[(door-width*.5-.026,door+width*.5+.026)] if s>0 else []
        spans=[(left,opening[0][0]),(opening[0][1],end)] if opening else [(left,end)]
        for a,e in spans:
            z=a
            for axle in wheels:
                r=.44 if maxi else .398
                if axle-r<a or axle+r>e:continue
                slab(paint,z,axle-r,.256,lower,s*(w-.036))
                z=axle+r
                for k in range(11):
                    t=pi*k/11;u=t+pi/11
                    z0=axle-r*cos(t);z1=axle-r*cos(u)
                    y=tyre+r*sin(t);v=tyre+r*sin(u)
                    quad(paint,(s*w,y,z0),(s*w,v,z1),(s*w,lower,z1),(s*w,lower,z0))
                    wire(enamel,(s*w,y,z0),(s*w,v,z1),.029)
                    wire(seal,(s*(w-.03),y-.012,z0),(s*(w-.03),v-.012,z1),.018)
                for d in (-1,1):b(paint,s*(w-.032),.31,axle+r*d,.071,.118,.043)
            slab(paint,z,e,.256,lower,s*(w-.036))
            lo=max(front+(1.147 if maxi else 1.013),a)
            hi=e
            if hi-lo<.15:continue
            if a==left:blocks=[lo,min(hi,front+1.861)]
            else:blocks=[lo]
            n=max(1,round((hi-blocks[-1])/1.209))
            if hi-blocks[-1]>.145:
                blocks.extend([blocks[-1]+(hi-blocks[-1])*(i+1)/n for i in range(n)])
            else:blocks[-1]=hi
            for q,v in zip(blocks,blocks[1:]):
                bit=int(s>0)+(2 if q+v>0 else 0)
                pane(bit,(s*(w-.011),lower,q),(s*(w-.011),lower,v),(s*(w-.011),top,v),(s*(w-.011),top,q))
                b(seal,s*(w-.017),.5*(top+lower),q,.053,top-lower,.05)
                b(seal,s*(w-.017),lower,.5*(q+v),.053,.068,v-q)
                if v-q>.927:
                    b(seal,s*(w-.012),top-.336,.5*(q+v),.044,.045,v-q)
                    b(trim,s*(w-.005),top-.151,q+.507,.037,.343,.034)
                    b(chrome,s*(w+.014),top-.276,q+.436,.011,.029,.084)
                if maxi:
                    b(seal,s*(w-.004),1.035,.5*(q+v),.017,.143,v-q)
                    b(0x195776,s*(w-.002),.947,.5*(q+v),.016,.031,v-q)
                elif city:
                    b(0x255587,s*(w-.003),1.032,.5*(q+v),.014,.134,v-q)
                    b(0x6da4b8,s*(w-.001),1.134,.5*(q+v),.013,.028,v-q)
        if maxi:
            # Fleet decals are small geometric shapes, without logos.
            for base in (1.926,-1.417):
                pts=[(s*(w+.014),y,z) for y,z in ((.882,base),(.882,base-.456),(.537,base))]
                frame.shape(pts,[(0,1,2)],0x06946d)
                wire(0x0d714b,pts[1],pts[2],.013)
            b(paint,s*(w+.003),.674,-1.638,.012,.319,.615)
            for y in (.575,.636,.696):
                b(steel,s*(w+.012),y,-1.712,.016,.018,.35)
            b(0x1b855f,s*(w+.011),.726,3.456,.017,.103,.58)
            b(black,s*(w+.015),2.441,-l+1.987,.021,.118,.292)
            if s>0:
                for z in (3.064,3.825):
                    b(trim,s*(w+.006),1.407,z,.016,2.185,.018)
                b(seal,s*(w+.014),1.903,3.073,.025,1.227,.055)
                b(rubber,s*(w+.022),1.261,3.679,.021,.047,.146)
                b(red,s*(w+.024),1.26,3.731,.024,.016,.033)
        b(seal,s*(w-.044),top+.015,(front+1+l-.15)/2,.106,.083,2*l-1.163)
        b(paint,s*(w-.073),top+.091,.429,.117,.064,2*l-1.183)
        b(paint,s*(w-.043),(height+.113)*.5,l-.154,.073,height-.391,.209)
        b(trim,s*(w-.014),1.003,l-.219,.014,1.441,.012)
        for y in [1.961,2.044,2.126,2.207]:b(seal,s*.953,y,l-.004,.013,.055,.014)
        for iz in (front+1.336,front+1.503):b(steel,s*w,1.158,iz,.017,.024,.056)
        b(seal,s*(w-.026),.5*(lower+top),l-.214,.068,top-lower,.077)
        # Recessed side hatch, repeaters and mirror housing over the arch.
        for iz in (l-.927,l-.201):
            b(0x818582,s*w,.732,iz,.013,.868,.011)
        b(metal,s*w,.368,l-.558,.009,.012,.717)
        b(white,s*w,.959,l-.245,.044,.116,.052)
        b(seal,s*w,.949,l-.252,.033,.027,.098)
        for iz in (-l+1.052,l-.321):
            b(trim,s*w,.886 if iz<0 else .44,iz,.036,.084,.173)
            b(amber,s*(w+.019),.886 if iz<0 else .44,iz,.031,.061,.126)
        wire(seal,(s*1.084,1.293,front+.745),(s*1.246,1.376,front+.607),.033)
        wire(seal,(s*1.249,1.348,front+.602),(s*1.253,1.858,front+.602),.031)
        b(seal,s*1.236,1.641,front+.581,.135,.469,.174,.059)
        b(0x738b96,s*1.241,1.686,front+.676,.104,.283,.026)
        b(0x94a2ab,s*1.241,1.485,front+.676,.104,.073,.026)
    a,d=opening[0]
    for z in (a,d):b(seal,w-.021,.5*(top+.255),z,.077,top-.235,.066)
    b(seal,w-.08,top,door,.156,.118,width+.173)
    for i in range(1 if city else 2):
        y=.342+i*.145
        b(rubber,w-.199-i*.163,y,door,.373,.063,width)
        b(yellow,w-.044-i*.229,y+.021,door,.067,.041,width)
    # Open driver's cabin, dashboard sill and raised seating deck.
    b(trim,0,.708,front+.974,1.978,.176,.97,.066)
    b(seal,0,1.156,front+.846,1.976,.219,.458,.106)
    b(0x4d565d,0,1.207,front+.833,1.947,.087,.437,.093)
    b(rubber,-.559,1.279,front+.921,.613,.134,.218,.088)
    for s in (-1,1):
        for j in range(8):b(black,.48*s+j*.029,1.255,front+.729,.016,.018,.118)
    b(rubber,-.57,.971,front+1.347,.57,.115,.484,.033)
    b(fabric,-.57,1.214,front+1.543,.583,.54,.106,.042)
    b(seal,-.57,1.603,front+1.549,.334,.193,.111,.032)
    rows=[]
    for i in range(9):
        z=front+2.326+i*.753
        if z>=l-.182:break
        for sign in (-1,1):
            if sign>0 and abs(z-door)<width*.5+.519:continue
            x=.802*sign
            rows.append([x,round(z-.161,4)])
            b(rubber,x,.834,z-.061,.432,.418,.348)
            b(fabric,x,1.221,z,.476,.548,.079,.024)
            b(velour,x,1.458,z-.026,.362,.09,.089,.034)
            b(fabric,x,1.005,z-.161,.492,.082,.416,.025)
            for u in (-1,1):b(amber,x+u*.175,1.501,z,.024,.097,.022)
            b(amber,x,1.547,z,.378,.029,.025)
    if maxi:
        # Widen only the shell. Maintain the alignment of the hands
        # and driver's seat with the separately animated steering wheel.
        def widen(x):
            return x+(.105 if x>0 else -.105)*min(1,max(0,(abs(x)-.85)/.24))
        frame.vertices=[(widen(x),z,y) for x,z,y in frame.vertices]
        glass=[[row[0]]+[[round(widen(x),4),y,z] for x,y,z in row[1:]] for row in glass]
        w=1.205
    obj=frame.obj(name)
    obj['Author']='Red City, 2026'
    export(obj,name)
    obj.location=(8 if maxi else 4*city,0,0)
    catalog[name].update(windows=glass,doors=[[door,width]],belt=lower,top=round(top,4),
      half=l,side=w,span=span,wheel=tyre,rows=rows,floor=aisle)
    preview=Model()
    for bit,*pts in glass:preview.shape(pts,[(0,1,2,3)],0x273945)
    preview.box(seal,w-.023,(top+.26)/2,door,.052,top-.276,width)
    preview.box(0x29455c,w+.016,(top+.286)/2,door,.027,top-.446,width-.093)
    for axle in wheels:
        for sign in (-1,1):
            n=24
            pts=[(sign*u,tyre+tyre*cos(i*pi/12),axle+tyre*sin(i*pi/12)) for u in (w-.311,w) for i in range(n)]
            preview.shape(pts,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+
                [tuple(range(n)),tuple(range(n,2*n))],rubber)
    preview.obj(name+' glass and wheels').location=(8 if maxi else 4*city,0,0)

steel=0x747c82
white=0xf8f8fb
for mode in [False, True]:build(mode)
build(True,True)
OUT.write_text(json.dumps(catalog,separators=(',',':')))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(SCENE),compress=True)
