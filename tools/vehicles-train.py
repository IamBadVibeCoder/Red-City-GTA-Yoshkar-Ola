"""Generate Red City's regional two-car railbus, using Blender 4.5.
blender -b --factory-startup --python-exit-code 1 -P tools/vehicles-train.py
"""
import bpy
import json
from math import sin, cos, pi
from pathlib import Path
from runpy import run_path

ROOT = Path(__file__).resolve().parents[1]
parts = run_path(str(ROOT/'tools/vehicles.py'))
Model, export = parts['Model'], parts['export']
silver, bright, iron, underside = 0xbec4c7, 0xd7d9d7, 0x4c555c, 0x22292c
stone, black, steel = 0x778387, 0x13181c, 0x919ba3
scarlet, nose, oxblood = 0xb42522, 0xdb3732, 0x7f1618
coach = Model()
box, wire = coach.box, coach.wire


def quad(c, a, b, d, e):
    coach.shape([a,b,d,e], [(0,1,2,3)], c)


def turned(x,y,z,axis,stages,n):
    for (r,dx,_), (rr,dx2,mat) in zip(stages,stages[1:]):
        def point(i,r,at):
            u,v = r*cos(2*pi*i/n),r*sin(2*pi*i/n)
            return (x+at,y+u,z+v) if axis=='x' else (x+u,y+v,z+at)
        pts=[point(i,r,dx) for i in range(n)]+[point(i,rr,dx2) for i in range(n)]
        coach.shape(pts, [(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)], mat)


def cabin():
    # Cab edges and luminaires ride the same sloping shell.
    rings=[
        (.686,1.304,-10.761,underside), (1.084,1.493,-11.092,iron),
        (1.344,1.537,-11.175,stone), (1.986,1.544,-11.146,nose),
        (2.064,1.541,-11.084,scarlet), (3.476,1.538,-10.469,nose),
        (3.841,1.47,-10.334,scarlet), (4.013,1.304,-10.233,scarlet),
        (4.104,.945,-10.104,iron)]
    def shape(y,w,z):
        return [(s*x*w,y,h) for s in (-1,1) for x,h in (
            (1,-9.352),(1,z+.414),(.951,z+.189),(.822,z+.036),(.596,z))][0:5]+[
            (x*w,y,h) for x,h in ((.596,z),(.822,z+.036),(.951,z+.189),(1,z+.414),(1,-9.352))]
    prev=None
    for y,w,z,c in rings:
        pts=shape(y,w,z)
        if prev:
            for i in range(9):
                if y==3.476:
                    # Through windows for the playable cab. Leave the corner
                    # posts and replace the old blind panel with mullions.
                    if 2<=i<=6:continue
                    if i in (0,8):continue
                quad(c,prev[i],prev[i+1],pts[i+1],pts[i])
        prev=pts
    # Rounded cowling with two windscreens and an inset driver's console.
    def p(x,y,d=0):
        return (x,y,-11.126+.436*(y-2.064)-d+max(0,abs(x)-.914)*.141)
    for lo,hi,c in [(2.064,2.16,nose),(2.16,2.214,black),(3.376,3.413,black),(3.413,3.476,nose)]:
        for a,b in [(-1.466,-.914),(-.914,.914),(.914,1.466)]:
            quad(c,p(a,lo),p(b,lo),p(b,hi),p(a,hi))
    quad(black,p(-.067,2.214),p(.067,2.214),p(.064,3.376),p(-.064,3.376))
    for s in (-1,1):
        quad(black,p(s*1.243,2.214),p(s*1.305,2.214),p(s*1.23,3.376),p(s*1.15,3.376))
        quad(scarlet,p(s*1.305,2.214),p(s*1.466,2.214),p(s*1.466,3.376),p(s*1.23,3.376))
        quad(nose,(s*1.541,2.064,-10.67),(s*1.541,2.064,-10.26),
             (s*1.538,3.476,-10.26),(s*1.538,3.476,-10.055))
        quad(nose,(s*1.541,2.064,-10.26),(s*1.541,2.064,-9.352),
             (s*1.541,2.11,-9.352),(s*1.541,2.11,-10.26))
        quad(nose,(s*1.538,3.182,-10.26),(s*1.538,3.182,-9.352),
             (s*1.538,3.476,-9.352),(s*1.538,3.476,-10.26))
    for s in (-1,1):
        wire(black,p(s*.641,2.144,.035),p(s*.196,2.45,.035),.019)
        wire(iron,p(s*.394,2.159,.038),p(s*1.168,2.868,.038),.017)
        box(scarlet,s*1.49,2.166,-9.542,.099,.149,.452,.037)
        box(black,s*1.666,2.658,-9.494,.147,.497,.158,.036)
        wire(iron,(s*1.474,2.167,-9.394),(s*1.653,2.437,-9.495),.036)
        box(underside,s*.99,1.694,-11.104,.73,.339,.15,.043)
        box(silver,s*.99,1.838,-11.161,.711,.024,.041,.018)
        for k in (0,1):
            turned(s*(.801+k*.278),1.686,-11.202,'z',[
                (.126,.017,black),(.121,-.011,steel),(.098,-.021,metal)],10)
        box(black,s*.941,.863,-11.168,.348,.144,.16,.041)
        for j in range(3):box(black,s*.825,.744+j*.106,-11.036,.783,.051,.041)
        wire(black,(s*.347,.99,-11.161),(s*.514,.619,-11.205),.033)
    box(iron,0,.988,-11.209,.597,.432,.147,.044)
    box(black,0,.911,-11.389,.336,.223,.286,.052)
    box(iron,0,.962,-11.516,.366,.139,.123,.048)
    box(underside,0,3.678,-10.432,.583,.318,.19,.04)
    turned(0,3.681,-10.534,'z',[(.155,.029,black),(.147,-.008,steel),(.113,-.026,metal)],14)
    box(silver,0,1.966,-11.169,1.695,.055,.022)
    box(black,0,1.389,-11.204,.934,.172,.078,.024)
    box(underside,0,.582,-10.869,2.481,.233,.158)
    for s in (-1,1):
        for h in (.388,.541):
            wire(iron,(0,h,-11.087),(s*1.267,h,-10.921),.07)


def shell():
    # The window band and the opening behind a sliding door are recessed.
    box(iron,0,1.228,.828,3.041,.168,20.402)
    box(silver,0,3.557,.828,3.041,.448,20.402)
    box(iron,0,2.327,10.964,3.037,2.074,.133)
    for side in (-1,1):
        x=side*1.49
        # Wall stock under each pane, behind the exterior banding.
        for a,b in ((-9.373,-7.822),(-6.414,7.838),(9.244,11.027)):
            box(silver,x,1.631,(a+b)*.5,.072,.647,b-a)
        for a,b in ((-9.378,-9.335),(-9.335,-9.123),(-7.939,-7.81),
                    (-6.412,-6.237),(6.913,7.842),(9.24,9.355),(10.483,11.027)):
            box(silver,x,2.62,(a+b)*.5,.072,1.401,b-a)
        for i in range(7):
            box(silver,x,2.62,-4.624+i*1.654,.072,1.401,.082)
    box(iron,0,1.171,.883,3.057,.288,20.601)
    box(underside,0,1.023,.512,2.496,.224,20.472)
    box(iron,0,3.831,.672,3.026,.156,20.142,.092)
    for s in (-1,1):
        x=s*1.527
        for color,h,y in [(stone,.193,1.335),(bright,.411,1.631),(scarlet,.075,1.875),
                          (black,.067,1.947),(black,.074,3.324),(bright,.314,3.527),
                          (oxblood,.044,3.706),(scarlet,.091,3.768)]:
            for a,b in ((-9.365,-7.82),(-6.425,7.836),(9.244,11.026)):
                box(color,x,y,(a+b)/2,.024,h,b-a)
        for z in (-7.118,8.541):
            for k in (-1,1):box(black,x,2.278,z+k*.665,.034,2.115,.071)
            for i in range(3):
                box(steel,x+s*(.015+.043*i),1.151-.228*i,z,.141,.058,1.394)
            for k in (-1,1):
                box(underside,x+s*.086,.947,z+.677*k,.088,.647,.067)
                wire(bright,(x+.031*s,1.062,z+.608*k),(x+.031*s,2.415,z+.608*k),.029)
        # Side windows between the vestibules and in the cab.
        for center,width in [(-9.838,1.005),(-8.531,1.184),(9.919,1.128)]+[
                (-5.451+1.654*i,1.572) for i in range(8)]:
            for k in (-1,1):
                box(black,x-s*.033,2.622,center+k*(width-.072)*.5,.103,1.348,.072)
            for y,h in ((1.984,.072),(2.973,.079),(3.256,.079)):
                box(black,x-s*.033,y,center,.103,h,width-.144)
            if width>1.3:
                box(iron,x+s*.028,2.979,center,.023,.024,width)
            if center<-9:
                box(nose,x,1.615,center,.033,.616,1.236)
        for z,depth in [(-8.53,1.682),(.716,14.223),(10.126,1.729)]:
            for y in (1.455,1.542,1.634,1.718):
                box(silver,x+.019*s,y,z,.021,.022,depth)
        # Cab wrap and two-tone chevrons by the vestibules.
        for z in (-8.511,9.94):
            box(scarlet,x+.021*s,1.583,z,.013,.591,1.164)
        for z in (-6.388,7.833):
            box(iron,x+.017*s,2.635,z,.025,1.395,.092)
        quad(nose,(x+.033*s,1.341,-6.406),(x+.033*s,1.341,-5.549),
             (x+.033*s,1.893,-4.224),(x+.033*s,1.893,-5.264))
        box(black,x+s*.029,1.858,-8.495,.027,.059,.188)
        box(bright,x+s*.044,1.873,-8.48,.016,.018,.161)
    box(iron,0,2.299,11.06,2.234,2.631,.202)
    for i in range(4):box(black,0,2.313,11.164+.075*i,1.819,2.692,.051)
    box(iron,0,.997,11.21,.322,.232,.341,.052)


def roof():
    profile=[(-1.52,3.797),(-1.46,3.948),(-1.295,4.087),(-.994,4.166),(0,4.196)]
    profile+=[(-x,y) for x,y in reversed(profile[:-1])]
    for (x,y),(xx,yy) in zip(profile,profile[1:]):
        quad(steel,(x,y,-10.091),(xx,yy,-10.091),(xx,yy,11.01),(x,y,11.01))
        for end in (-10.091,11.01):quad(iron,(x,y,end),(xx,yy,end),(xx,3.785,end),(x,3.785,end))
    for z in (-7.499,-1.873,5.438):
        box(iron,0,4.192,z,1.956,.081,2.731,.08)
        box(steel,0,4.284,z,1.821,.173,2.593,.152)
        box(silver,0,4.364,z,1.644,.055,2.457,.162)
        for s in (-1,1):
            box(underside,.422*s,4.391,z,.609,.026,1.912)
            for j in range(9):box(iron,.422*s,4.409,z-.801+j*.191,.559,.01,.063)
    for x in (-1.077,-.959,.959,1.077):
        box(silver,x,4.165,.512,.028,.03,19.84)


def chassis():
    for z in (-7.43,7.43):
        box(underside,0,.77,z,2.319,.345,3.38)
        for s in (-1,1):
            for dz in (-1.16,1.16):
                # Axle length and flange placement use the game's 1520 mm gauge.
                turned(s*.76,.456,z+dz,'x', [
                    (.001,-.088*s,black),(.417,-.088*s,iron),(.411,.062*s,metal),
                    (.343,.092*s,black),(.077,.101*s,underside)],12)
                box(iron,s*1.103,.47,z+dz,.236,.332,.352,.023)
                turned(s*1.228,.468,z+dz,'x',[(.142,0,iron),(.117,s*.039,steel),
                    (.012,s*.039,iron)],8)
            box(iron,s*1.098,.721,z,.248,.313,3.317)
            box(black,s*1.096,.478,z,.231,.154,1.46)
            for offset in (-.653,.653):
                for i in range(4):box(steel,s*1.227,.521+.068*i,z+offset,.092,.03,.327)
    for z in (-4.174,-1.383,1.394,4.122):
        box(iron,0,.697,z,2.314,.674,2.447,.066)
        for s in (-1,1):
            box(0x33373a,s*1.149,.684,z,.097,.545,2.23)
            box(steel,s*1.176,.73,z,.124,.324,.535)
            for j in range(5):box(black,s*1.24,.596+.064*j,z,.024,.027,.452)


def cabin_stock():
    # Recessed aisle, sloping ceiling, luggage shelves and sound-deadening
    # linings. Seat centres below agree with vehicles/rail-saloon.js.
    b=Model()
    plate,rod=b.box,b.wire
    bone,ivory,trim,ash=0xbcbab1,0xdedbcf,0x646665,0x858782
    plate(0x555551,0,1.311,.834,2.944,.038,20.301)
    plate(0x434744,.183,1.334,.61,.683,.009,17.332)
    plate(ivory,0,3.319,.867,2.949,.046,20.076)
    for s in (-1,1):
        x=s*1.434
        plate(bone,x,1.639,.732,.055,.628,14.119)
        plate(trim,s*1.393,1.445,.732,.107,.232,14.113)
        plate(ivory,s*1.369,1.959,.732,.166,.043,14.123)
        plate(ash,s*1.393,1.977,.732,.138,.016,14.123)
        plate(bone,s*1.414,3.249,.732,.093,.132,14.09)
        for i in range(9):plate(ivory,x,2.585,-5.451-.827+1.654*i,.058,1.242,.086)
        # Racks and a recessed warm white LED strip along the aisle.
        plate(bone,s*1.183,3.089,.744,.509,.031,13.511)
        plate(ash,s*.922,3.111,.744,.032,.069,13.556)
        for i in range(7):
            z=-4.624+1.654*i
            rod(ash,(x,3.265,z),(s*.922,3.111,z),.014)
        plate(bone,s*.523,3.276,.761,.216,.063,17.493)
        plate(trim,s*.523,3.238,.761,.188,.014,17.447)
        for i in range(9):
            plate(0xfff6d8,s*.523,3.222,-6.894+i*1.912,.154,.019,1.856)
        for k in range(13):
            plate(trim,s*.182,3.292,-6.139+k*1.244,.365,.007,.012)
        for z,side in [(-6.172,-1),(7.156,1)]:
            plate(bone,.168+s*.942,2.265,z,min(.931,1.048-s*.241),1.868,.068)
            plate(ash,.168+s*.423,2.265,z,.038,1.872,.112)
            plate(trim,.168+s*.192,2.241,z,.382,1.813,.058)
            plate(ivory,.168+s*.192,1.633,z,.338,.564,.133)
            plate(0x344351,.168+s*.192,2.421,z,.315,.849,.09)
            plate(ivory,.168+s*.192,3.017,z,.338,.201,.133)
            plate(bone,.168+s*.502,3.239,z,1.019,.133,.125)
            plate(0xeaaa27,.168+s*.192,2.514,z,.092,.122,.103)
            rod(steel,(s*1.171,1.348,z+.281*side),(s*1.171,3.25,z+.281*side),.019)
    # Passenger information display. Screen pixels use the bounds
    # inside the two protective metal rails.
    plate(0x171f22,.168,3.124,-6.077,1.103,.179,.104,.017)
    for y in [3.042,3.206]:
        plate(0x606768,.168,y,-6.019,1.085,.014,.026)
    # Cab, vestibule and rear gangway doors.
    for z in (-7.916,9.561):
        plate(bone,0,2.269,z,2.937,1.924,.092)
        plate(ash,0,2.285,z,.923,1.903,.113)
        plate(ivory,0,2.276,z,.841,1.889,.155)
        plate(trim,0,2.57,z,.513,.662,.176,.027)
        plate(0x354151,0,2.57,z,.462,.59,.185)
        plate(iron,.273,2.107,z,.186,.029,.263)
    # The driver's desk follows the rake of the windscreen. The blue
    # enamel fascia receives the gauges and the trip board at runtime.
    blue,edge=0x536d82,0x394857
    plate(0x333837,0,1.468,-9.376,2.924,.264,2.91)
    plate(ivory,0,3.327,-9.168,2.884,.054,2.352)
    plate(blue,0,1.817,-10.475,2.873,.538,.571)
    plate(blue,0,2.014,-10.371,2.879,.083,.792,.125)
    plate(edge,0,1.995,-9.976,2.617,.046,.032)
    plate(blue,0,2.169,-10.596,2.872,.269,.382)
    plate(edge,0,2.311,-10.543,2.874,.035,.416,.057)
    for s in (-1,1):
        plate(blue,s*.661,2.174,-10.396,1.274,.231,.034)
        plate(0x202c38,s*.661,2.175,-10.354,1.203,.212,.064,.017)
        rod(ivory,(s*1.242,2.226,-10.948),(s*1.14,3.37,-10.438),.044)
        plate(bone,s*1.433,1.918,-9.421,.136,.627,1.82)
        plate(ash,s*1.406,2.229,-9.454,.181,.027,1.832)
        plate(trim,s*.521,3.362,-10.222,.992,.073,.252)
        plate(iron,s*.47,2.056,-10.136,.393,.014,.235)
        for i in range(6):
            for j in range(3):
                palette=[0x243439,0x273137,0x353b41,0xad4432,0xd1ae53,0x325346]
                plate(palette[(i+j*2)%6],s*.47-.151+i*.059,2.075,-10.18+j*.056,.038,.023,.039,.005)
        for i in (-1,1):
            rod(black,(s*.746+.125*i,2.048,-10.051),(s*.746+.145*i,2.207,-9.984),.016)
            plate(scarlet if i==1 else black,s*.746+.145*i,2.212,-9.984,.061,.042,.063,.021)
        plate(iron,s*.657,1.814,-9.345,.169,.429,.229,.046)
        plate(black,s*.657,1.988,-9.338,.502,.087,.443,.046)
        plate(0x303a45,s*.657,2.064,-9.338,.528,.078,.506,.053)
        plate(0x283641,s*.657,2.363,-9.073,.521,.654,.122,.032)
        plate(0x303a45,s*.657,2.763,-9.042,.388,.166,.146,.039)
    return b.obj('Coach lining, luggage racks and cab')


def stock_seat():
    # Keep the cushions, headrests and clearance under the seat readable
    # through the window. Hide the support against the sill at this LOD.
    m=Model()
    m.box(0x2a4053,0,.423,-.009,.448,.097,.509)
    m.box(0x375469,0,.769,.23,.439,.61,.094)
    m.box(0x30485e,0,1.154,.258,.409,.22,.124)
    m.box(0xbdbdb3,0,1.229,.321,.337,.025,.02)
    return m.obj('Suburban seat from the platform')


def rail_seat():
    # A reusable seat centred on the passenger's pelvis, facing -Z.
    m=Model()
    frame,cloth,border=0xbdbdb3,0x375469,0x2a4053
    m.box(iron,0,.209,.051,.114,.419,.171)
    m.box(frame,0,.379,-.015,.455,.072,.483,.064)
    m.box(border,0,.419,-.027,.426,.074,.474,.048)
    m.box(cloth,0,.453,-.03,.403,.04,.447,.041)
    def cushion(y,z,w,h,d,c):
        pts=[]
        for dx in [-w*.5,w*.5]:
            for dy,dz in [(-h*.5,0),(-h*.5,d),(h*.5-.041,d),(h*.5,d-.038),
                          (h*.5,.033),(h*.5-.027,0)]:
                pts.append((dx,y+dy,z+dy*.129+dz))
        m.shape(pts,[tuple(range(6)),tuple(reversed(range(6,12)))]+[
            (i,(i+1)%6,6+(i+1)%6,i+6) for i in range(6)],c)
    cushion(.731,.235,.45,.655,.038,border)
    cushion(.731,.181,.415,.632,.075,cloth)
    cushion(1.142,.268,.419,.247,.057,border)
    cushion(1.144,.182,.371,.244,.092,cloth)
    for s in (-1,1):
        cushion(1.133,.164+s*.001,.034,.218,.048,border)
        m.vertices[-12:]=[(x+s*.161,y,z) for x,y,z in m.vertices[-12:]]
        # Hand grip follows a traveller's fingers over the headrest.
        m.wire(frame,(s*.186,1.016,.286),(s*.204,1.188,.292),.016)
        m.wire(frame,(s*.204,1.188,.292),(s*.168,1.245,.308),.016)
        m.box(frame,s*.164,1.235,.323,.044,.044,.042,.016)
        m.box(0x747c7c,s*.15,.988,.312,.016,.016,.015)
    # Narrow scuff rail and recessed slip pocket behind each seat.
    m.box(0x223843,0,.739,.289,.387,.022,.032,.011)
    m.box(0x788786,0,.744,.307,.371,.008,.009)
    m.box(iron,0,.898,.303,.145,.05,.016,.006)
    return m.obj('Suburban seat')


metal=0xa9aeb1
cabin()
shell()
roof()
chassis()
obj=coach.obj('Regional diesel coach')
obj['Author']='Red City, 2026'
export(obj,'regional')
export(cabin_stock(),'interior')
export(rail_seat(),'seat')
export(stock_seat(),'low')
(ROOT/'src/vehicles/railbus.json').write_text(json.dumps(parts['result']['regional'],separators=(',',':')))
(ROOT/'src/vehicles/rail-seats.json').write_text(json.dumps(
    {key:parts['result'][key] for key in ('interior','seat','low')},separators=(',',':')))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'art/transport/railbus.blend'),compress=True)
