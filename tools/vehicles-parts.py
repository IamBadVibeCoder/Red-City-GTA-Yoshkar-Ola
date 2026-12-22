"""Model body fittings in metric units. Called by tools/vehicles.py."""
from math import sin, cos, pi

# The importer replaces these three slots with the requested body colour.
COAT, RIB, SHADOW = 0x150000, 0x250000, 0x350000
IRON, FRAME, SILVER, NICKEL = 0x303537, 0x161b1f, 0xb9bcb7, 0x6a7074


def finish(model, key):
    obj = model.obj(key)
    obj['Author'] = 'Red City, 2026'
    export(obj, key)


def cargo():
    """A two-row cab, hinged bed walls and a separate ladder frame."""
    m = Model()
    box = m.box
    lo, hi = .657, 2.435
    centre = (lo + hi) / 2
    length = hi - lo
    box(FRAME, 0, .736, centre, 1.899, .11, length)
    box(IRON, 0, .818, centre, 1.931, .069, length)
    # Longitudinal planks stop just short of the end gate.
    for i in range(10):
        box((0x776a51,0x645d4f,0x84775f)[i%3], -.818+i*.182, .862,
            centre, .18, .032, length-.078)
    for sign in (-1, 1):
        box(IRON, sign*.434, .484, 1.089, .118, .173, 2.635)
        box(0x45473c, sign*.556, .538, .814, .358, .184, .347, .032)
        box(IRON, sign*.55, .651, 1.628, .134, .111, 1.42)
        box(FRAME, sign*.821, .406, 1.911, .301, .461, .055)
        box(NICKEL, sign*.821, .601, 1.944, .304, .048, .012)
        box(SHADOW, sign*.932, 1.088, centre, .047, .483, length)
        box(RIB, sign*.942, 1.341, centre, .059, .038, length+.014, .009)
        for h in (.893, 1.011, 1.129, 1.247):
            box(COAT, sign*.957, h, centre, .025, .097, length-.076)
        for v in (lo+.058, centre, hi-.058):
            box(RIB, sign*.968, 1.09, v, .028, .473, .064)
            box(IRON, sign*.981, .863, v, .039, .05, .147)
        box(FRAME, sign*.72, .575, hi-.025, .347, .175, .111, .018)
        box(IRON, sign*.86, .402, hi-.068, .137, .13, .206, .021)
        box(0xeb9f32, sign*.979, .912, hi-.185, .015, .048, .105)
    for z, sign in ((lo,-1),(hi,1)):
        box(SHADOW, 0, 1.091, z, 1.863, .468, .042)
        box(RIB, 0, 1.341, z, 1.897, .041, .057, .008)
        for h in (.893, 1.011, 1.129, 1.247):
            box(COAT, 0, h, z+.026*sign, 1.84, .097, .025)
        for x in (-.834,-.332,.332,.834):
            box(RIB, x, 1.09, z+.038*sign, .061, .485, .021)
            box(IRON, x, .859, z+.039*sign, .15, .043, .048)
    box(IRON, 0, .561, 2.399, .688, .213, .12)
    box(FRAME, 0, .405, 2.321, 1.786, .104, .088)
    for side in (-1,1):
        box(SILVER, .611*side, 1.099, 2.48, .156, .091, .009)
        box(0xd94a35, .611*side, 1.099, 2.486, .139, .069, .006)
        box(IRON, .781*side, 1.236, 2.489, .111, .046, .044)
        box(IRON, .826*side, 1.191, 2.495, .039, .134, .036)
    finish(m, 'tipper')


def trim(cross=False):
    """Deep spun headlight bezels with a chrome overhang and moulded lip."""
    m = Model()
    box = m.box
    l = 1.92 if cross else 2.21
    y = .692 if cross else .617
    mat = 0x41494b if cross else SILVER
    box(FRAME,0,y,-l+.036,1.623,.298,.092,.03)
    for v in (1,-1):
        box(mat,0,y+v*.132,-l-.015,1.579,.025,.048,.009)
        box(IRON,0,y+v*.111,-l-.012,1.482,.015,.022)
    for i in range(6):
        box(0x46525b if cross else 0x828689,0,y+.078-.031*i,-l-.022,1.046,.012,.02)
    for i in range(-4,5):
        box(IRON,i*.102,y,-l-.016,.008,.199,.017)
    for s in (-1,1):
        def p(i,r,d):
            angle=2*pi*i/18
            return (.626*s+r*cos(angle), y+r*sin(angle), -l-d)
        for r,q,d,h,colour in (
            (.145,.132,.025,.044,FRAME),(.132,.126,.044,.057,SILVER),
            (.126,.115,.057,.061,mat),(.115,.109,.061,.045,NICKEL),
            (.109,.099,.045,.041,FRAME)):
            points = [p(i,r,d) for i in range(18)]+[p(i,q,h) for i in range(18)]
            faces = [(i,(i+1)%18,(i+1)%18+18,i+18) for i in range(18)]
            m.shape(points,faces,colour)
        box(mat,s*.791,y,-l-.01,.033,.257,.056,.013)
        box(IRON,s*.701,y+(.182 if cross else -.176),-l-.002,.176,.088,.061,.013)
        # Rear combination lamps sit in individual plated housings.
        if cross:
            box(FRAME,s*.719,.742,l-.005,.189,.398,.083,.012)
            box(SHADOW,s*.702,.657,l-.053,.248,.531,.063)
        else:
            box(mat,s*.61,.633,l-.006,.379,.165,.075,.025)
            box(FRAME,s*.61,.633,l+.022,.36,.15,.029,.012)
        for face in (-1,1):
            box(FRAME,s*.824,.39,face*(l-.11),.093,.132,.284,.028)
            box(SILVER if not cross else NICKEL,s*.826,.407,face*(l-.106),.097,.031,.266,.018)
    box(IRON,0,.662 if cross else .61,l+.012,.655,.167,.051,.022)
    box(SILVER,0,y,-l-.041,.09,.122,.018,.012)
    box(0x642e20 if not cross else 0x1d272d,0,y,-l-.053,.07,.104,.012)
    if cross:
        for x in (-.602,.602):
            box(FRAME,x,1.733,.381,.043,.039,1.459,.012)
            for z in (-.213,.975):
                box(IRON,x,1.701,z,.057,.048,.138,.016)
        for z in (-.169,.91):
            box(0x44484b,0,1.764,z,1.41,.039,.083,.015)
    finish(m,'utility' if cross else 'oldtimer')


cargo()
trim(True)
trim()
