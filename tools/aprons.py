"""Small modular Blender costume for Red City shop workers."""
import sys
from pathlib import Path
import math
import json
import bpy

sys.path.insert(0,str(Path(__file__).parent.resolve()))
import actors as a

def tailoring():
    a.part('apron',[0,.97,0])
    # Belt, skirt and bib. Open around the seat so bending to the till
    # never drives a rigid model through the worker's legs.
    n=[24,14,9][a.lod]
    a.ring('uniform',[(.9,.197,.16,0,.002,.82,.77),(.971,.196,.158,0,.001,.89,.92),
              (1.014,.19,.15,0,-.002,.86,.97),(1.046,.183,.143,0,-.004,.86,1.)],n,caps=False)
    a.ring('felt',[(.983,.202,.161,0,0,.85,.82),(1.013,.197,.16,0,0,.85,1.)],n,caps=False)
    top=1.387
    # The wrap hugs the torso when the cashier reaches upwards.
    def bib_piece(mat,y0,y1,band=0):
        points=[]
        height=[(1.0,.158),(1.073,.143),(1.204,.126),(1.289,.123),(top,.119)]
        for y in [y0]+[k for k,_ in height if y0<k<y1]+[y1]:
            width=a.ramp(height,y)
            points.append((y,-width,width))
        a.ribbon(mat,points,[.032,.04,.055][a.lod]+band)
    bib_piece('uniform',.987,top)
    for s in (-1,1):
        a.strip('felt',[(s*.098,1.363),(s*.102,1.404),(s*.089,1.451),
                        (s*.084,1.469),(s*.081,1.487)],.025,[.034,.046,.054][a.lod])
    if a.lod==2:return
    bib_piece('felt',1.375,top,.005)
    a.ribbon('felt',[(1.028,-.095,.095),(1.108,-.106,.106),(1.151,-.11,.11)],.049)
    a.ribbon('uniform',[(1.03,-.092,.092),(1.105,-.099,.099),(1.142,-.104,.104)],.053)
    # Wheat emblem and a brass pen clip.
    a.strip('gold',[(-.01,1.218),(.0,1.286),(.006,1.332)],.005,.047)
    for j in range(3 if not a.lod else 2):
        for s in (-1,1):
            y=1.248+j*.02+.005*s
            x=-.005+.004*j
            tip=x+s*.028
            a.ribbon('gold',[(y,x-.001,x+.001),(y+.013,min(x,tip),max(x,tip)),(y+.025,tip-.001,tip+.001)],.05)
    if a.lod:return
    for s in (-1,1):
        a.button('brass',s*.097,1.381,.007,.044)
        a.strip('pearl',[(s*.136,1.066),(s*.121,1.201),(s*.113,1.372)],.002,.039)
    a.strip('trim',[(.073,1.145),(.078,1.18)],.012,.055)
    a.strip('gold',[(.071,1.134),(.076,1.172)],.004,.06)

archive={}
for level in range(3):
    for i,skin in enumerate(['guide','groom']):
        a.lod=level
        a.style=skin
        a.woman=skin=='guide'
        name=skin+'.'+str(level)
        a.begin(name,i)
        a.body()
        a.head()
        for side,token in [(1,'R'),(-1,'L')]:a.limbs(side,token)
        tailoring()
        a.finish()
        archive[name]=a.packed(a.segments['apron'])
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(a.ROOT/'art/aprons.blend'),compress=True)
(a.ROOT/'src/render/aprons.json').write_text(json.dumps(archive,separators=(',',':'))+'\n')
print({name:entry['n']//3 for name,entry in archive.items()})
