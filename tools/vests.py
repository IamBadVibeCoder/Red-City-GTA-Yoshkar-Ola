"""Two high-visibility work vests using the Red City street skeleton."""
import sys
from pathlib import Path
import math
import json
import bpy

sys.path.insert(0,str(Path(__file__).parent.resolve()))
import actors as a

def tailoring():
    a.part('vest',[0,.97,0])
    n=[24,14,9][a.lod]
    lift=[.024,.029,.036][a.lod]
    def layer(mat,low,high,rise,shade=1):
        keys=[low]+[r[0] for r in a.torso if low<r[0]<high]+[high]
        def param(i,h):return a.ramp([(r[0],r[i]) for r in a.torso],h)
        a.ring(mat,[(y,param(1,y)+rise*.52,param(2,y)+rise,0,param(4,y),param(5,y),shade*(.85 if y==low else 1))
                    for y in keys],n,caps=False)
    layer('uniform',.955,1.357,lift)
    for y in [1.046,1.142]:
        layer('reflector',y,y+.043,lift+.006,1.12)
    for rear in [False,True]:
        for side in (-1,1):
            a.strip('uniform',[(side*.108,1.324),(side*.106,1.403),(side*.096,1.452),
                                (side*.081,1.478)],.091,lift+.002,rear)
            if a.lod<2:
                a.strip('reflector',[(side*.11,1.187),(side*.109,1.341),(side*.103,1.398),
                                    (side*.094,1.453),(side*.077,1.477)],.038,lift+.009,rear)
    if a.lod==2:return
    layer('navy',.946,.969,lift+.005,.88)
    a.strip('navy',[(0,.945),(0,1.367)],.031,lift+.014)
    if a.lod:return
    a.strip('silver',[(0,.945),(0,1.363)],.006,lift+.019)
    for s in (-1,1):
        a.strip('navy',[(.037*s,1.015),(.121*s,1.028)],.016,lift+.005)
    a.ribbon('navy',[(1.23,.032,.113),(1.276,.028,.118)],lift+.014)
    a.ribbon('ivory',[(1.238,.036,.109),(1.268,.032,.114)],lift+.017)
    for y,x in [(1.26,.105),(1.25,.078)]:
        a.ribbon('navy',[(y,.047,x),(y+.004,.047,x)],lift+.021)
    for slope in range(-1,2):
        ll=slope*.043
        a.strip('navy',[(ll-.016,1.269),(ll,1.309),(ll+.017,1.269)],.013,lift+.015,True)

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
        archive[name]=a.packed(a.segments['vest'])
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(a.ROOT/'art/vests.blend'),compress=True)
(a.ROOT/'src/render/vests.json').write_text(json.dumps(archive,separators=(',',':'))+'\n')
print({name:entry['n']//3 for name,entry in archive.items()})
