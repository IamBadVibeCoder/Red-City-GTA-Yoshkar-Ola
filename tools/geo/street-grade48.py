"""Refine steep streets on the same spline used for rendering and handling."""
import sys,json,base64
import numpy as np
from pathlib import Path
src=Path(__file__).resolve().parents[2]
grid=json.load(open(src/'src/geo/relief-grid.json'))
w,h=grid['w'],grid['h']
delta=np.frombuffer(base64.b64decode(grid['rows']),dtype=np.uint8).reshape((h,w+1)).astype(int)
samples=delta[:,1:].copy()
samples[samples>127]-=256
samples[:,0]=delta[:,0]*256+delta[:,1]
grid_y=samples.cumsum(axis=1)*.25
def nudge(region,points,penalty,cross=None):
 xlo,zlo,xhi,zhi=region
 xx=np.arange(xlo,xhi+1,32);zz=np.arange(zlo,zhi+1,32)
 coords=np.stack(np.meshgrid(xx,zz),axis=-1).reshape(-1,2)
 nodes=grid_y[(coords[:,1]-grid['z'])//32,(coords[:,0]-grid['x'])//32]
 def basis(query):
  t=np.abs(query[:,None,:2]-coords[None,:,:])/32
  return np.prod(np.maximum(0,2-t)**3/6-np.maximum(0,1-t)**3*2/3,axis=-1)
 m=np.array([row[:3]for row in points])
 all_rows=basis(m)
 assert np.allclose(all_rows.sum(axis=1),1)
 fit=np.array([r[3]=='fit' for r in points])
 a=all_rows[fit]
 d=m[fit,2]-a@nodes
 dist2=((coords[:,None,:]-coords[None,:,:])**2).sum(axis=-1)
 # Paired edges can constrain bank angle without changing the mean
 # longitudinal grade. Only use sections with known opposite kerbs.
 if cross is not None:
  left,right,strength=cross
  diff=basis(right)-basis(left)
  a=np.vstack([a,strength*diff])
  d=np.r_[d,-strength*(diff@nodes)]
 # A broad shoulder and a second, more local term around the crest.
 k=.78*np.exp(-dist2/(2*62**2))+.22*np.exp(-dist2/(2*32**2))
 # Keep the transition to the surrounding map C2, including unseen slopes.
 edge=np.minimum.reduce([coords[:,0]-xlo,coords[:,1]-zlo,xhi-coords[:,0],zhi-coords[:,1]])
 t=np.clip(edge/101,0,1);t=t*t*(3-2*t)
 k*=t[:,None]*t[None,:]
 # Lebedeva already contributed to v42. Make repeat observations a
 # weak prior there to avoid amplifying noise in the older survey.
 weights=np.linalg.solve(a@k@a.T+penalty*np.eye(len(a)),d)
 offsets=np.round(k@a.T@weights,2)
 improved=nodes+offsets
 errors=all_rows@improved-m[:,2]
 for tag,index in [('fit',fit),('check',~fit)]:
  if any(index):
   orig=np.abs((all_rows@nodes-m[:,2])[index])
   now=np.abs(errors[index])
   print(tag,index.sum(),np.round([orig.mean(),orig.max(),now.mean(),now.max()],3))
 return [[int(x),int(z),int(round(v*100))]for (x,z),v in zip(coords,offsets)if v]
marks=json.load(open(src/'tools/geo/levels42.json'))
roads=[r for r in json.load(open(src/'tools/geo/pavlenko48.json')) if r[3]!='B']
other=[r for r in marks if 3110<r[0]<3700 and 80<r[1]<560 and r[3]!='B']
pav=nudge((2752,-32,3872,704),roads+other,.025)
leb=nudge((2784,960,3712,1632),[r for r in marks if 2890<r[0]<3585 and 1090<r[1]<1440 and r[3]!='B'],2)
target=src/'src/geo/grades48.json'
# Apply the western approach after pav20. Its eastern shoulder overlaps
# the first sheet. Sum the residuals once per node for the runtime.
nodes={}
def merge(rows):
 for x,z,cm in rows:
  nodes[x,z]=nodes.get((x,z),0)+cm
  grid_y[(z-grid['z'])//32,(x-grid['x'])//32]+=cm*.01
merge(pav+leb)
west=[r for r in json.load(open(src/'tools/geo/kirova49.json')) if r[3]!='B']
limits=[r for r in marks+roads if 2410<r[0]<3070 and -510<r[1]<270 and r[3]!='B']
merge(nudge((2304,-640,3232,416),west+limits,.12))
# South side of Nagorny from Engelsa down to Profsoyuznaya.
engels=[r for r in json.load(open(src/'tools/geo/engels51.json')) if r[3]!='B']
# Paired kerbs about 7 m apart on Geroev Stalingradskoy Bitvy
# show only a few cm of lateral rise below Engelsa. Stop before the
# junction. Georeference by chainage along the surveyed road axis.
z=np.array([1674,1693,1714,1733,1757,1785,1806,1826])
spine=np.column_stack([3356.-.132*(z-1674),z])
half=np.array([3.44,.45])
merge(nudge((3008,1408,3776,2080),engels,.03,(spine-half,spine+half,2.6)))
result=json.dumps([[x,z,cm]for (x,z),cm in nodes.items()if cm],separators=(',',':'))+'\n'
if '--write' in sys.argv:
 target.write_text(result)
elif target.read_text()!=result:
 raise SystemExit('grades48.json is out of sync')

# Correct the residual satellite height bias near Mashinostroiteley.
northwest=[r for r in json.load(open(src/'tools/geo/sverdlova50.json')) if r[3]!='B']
def terrain_patch(region,points,weight=.18,bias=.0008,limit=270,exclude=(),join=False):
 xlo,zlo,xhi,zhi=region
 xx=np.arange(xlo,xhi+1,32);zz=np.arange(zlo,zhi+1,32)
 coords=np.stack(np.meshgrid(xx,zz),axis=-1).reshape(-1,2)
 y0=grid_y[(coords[:,1]-grid['z'])//32,(coords[:,0]-grid['x'])//32]
 m=np.array([r[:3]for r in points if r[3]=='fit'])
 # Evaluate only the fitting marks through the engine spline.
 t=np.abs(m[:,None,:2]-coords[None,:,:])/32
 basis=np.prod(np.maximum(0,2-t)**3/6-np.maximum(0,1-t)**3*2/3,axis=-1)
 assert np.allclose(basis.sum(axis=1),1)
 # Regularise the height itself. Correcting only the residuals leaves
 # roof-shaped crests in the gaps between two surveyed carriageways.
 dist=np.sqrt(np.min(np.sum(t*t,axis=2),axis=0))*32
 edge=np.minimum.reduce([coords[:,0]-xlo,coords[:,1]-zlo,xhi-coords[:,0],zhi-coords[:,1]])
 if exclude:
  # Fade near existing survey islands as well as the rectangular border.
  gap=np.sqrt(np.min(np.sum((coords[:,None,:]-np.asarray(exclude)[None,:,:])**2,axis=2),axis=1))
  edge=np.minimum(edge,gap*(4 if join else 1))
 fade=np.clip(np.minimum((limit-dist)/135,edge/102),0,1)
 fade=fade*fade*(3-2*fade)
 n=len(coords)
 # Stencils penalise hxx² + 2 hxy² + hyy² on the measured streets.
 g=np.arange(n).reshape(len(zz),len(xx))
 lhs=basis.T@basis
 rhs=basis.T@m[:,2]
 def stencil(src,weights,factor):
  idx=[a.flatten() for a in src]
  scale=factor*weight*(np.max if join else np.min)(fade[idx],axis=0)
  for i,s in zip(idx,weights):
   for j,r in zip(idx,weights):lhs[i,j]+=s*r*scale
 for axis in (g,g.T):
  stencil([axis[:,:-2],axis[:,1:-1],axis[:,2:]],[1,-2,1],1)
 stencil([g[:-1,:-1],g[1:,:-1],g[:-1,1:],g[1:,1:]],[1,-1,-1,1],2)
 # Solve for centimetre corrections, tapering to the previous terrain
 # at unsurveyed borders and gaps. No matrix reaches the client.
 rhs-=lhs@y0
 lhs[np.diag_indices(n)]+=bias/np.maximum(fade,1e-5)**2
 delta=np.linalg.solve(lhs,rhs)
 return [[int(x),int(z),int(c)]for (x,z),c in zip(coords,np.rint(delta*100))if c]
patch=terrain_patch((-1856,-1824,-448,0),northwest)
assert all((x,z) not in nodes for x,z,_ in patch)
# The northern fringe was only a transition to unsurveyed ground.
# Fit it together with the neighbouring sheet after the farthest
# spline support of the original marks at z = -1476.26.
patch=[r for r in patch if r[1]>=-1568]
target=src/'src/geo/grades50.json'
result=json.dumps(patch,separators=(',',':'))+'\n'
if '--write' in sys.argv:
 target.write_text(result)
elif target.read_text()!=result:
 raise SystemExit('grades50.json is out of sync')
# Downtown on both sides of Prospekt Gagarina. Two survey sheets,
# fitted to grid crosses independently and checked at shared markers.
downtown=json.load(open(src/'tools/geo/central53.json'))
central=terrain_patch((-1024,0,384,1312),downtown,weight=.15,bias=.00065,limit=282)
occupied=set(nodes)|{(x,z) for x,z,_ in patch}
assert all((x,z) not in occupied for x,z,_ in central)
target=src/'src/geo/grades53.json'
result=json.dumps(central,separators=(',',':'))+'\n'
if '--write' in sys.argv:
 target.write_text(result)
elif target.read_text()!=result:
 raise SystemExit('grades53.json is out of sync')

# East of the river, north of Zoi Kosmodemyanskoy. Keep the existing
# grades around Lebedeva intact, including the unsurveyed transition.
occupied.update((x,z) for x,z,_ in central)
nearby=sorted((x,z) for x,z in occupied if x>2700 and z<0)
quarter=json.load(open(src/'tools/geo/zoya54.json'))
zoya=terrain_patch((2912,-1440,4192,-192),quarter,weight=.15,bias=.00065,exclude=nearby)
assert all((x,z) not in occupied for x,z,_ in zoya)
target=src/'src/geo/grades54.json'
result=json.dumps(zoya,separators=(',',':'))+'\n'
if '--write' in sys.argv:
 target.write_text(result)
elif target.read_text()!=result:
 raise SystemExit('grades54.json is out of sync')

# Sportivny, left bank. Ignore conflicting design levels. Keep the
# older road profiles and taper into unsurveyed ground.
occupied.update((x,z) for x,z,_ in zoya)
nearby=sorted((x,z) for x,z in occupied if 900<=x<=2700 and -1540<=z<=352)
# Keep the reservoir datum and taper the street correction up the bank.
# Every point on the edge is affected by at most two nodes on either
# side. Include long straight edges between the polygon vertices.
areas=json.load(open(src/'public/data/world.json'))['areas']
bank=set()
for k in (2392,2889):
 p=np.asarray(areas[k]['p']).reshape(-1,2)
 for a,b in zip(p,np.roll(p,1,axis=0)):
  if (np.maximum(a,b)<[1024,-1440]).any() or (np.minimum(a,b)>[2592,256]).any():continue
  for x,z in np.linspace(a,b,2+int(np.linalg.norm(a-b)/4)):
   for i in range(-2,3):
    for j in range(-2,3):
     u,v=32*(round(x/32)+i),32*(round(z/32)+j)
     if max(abs(x-u),abs(z-v))<66:bank.add((u,v))
nearby+=sorted(bank)
observed=json.load(open(src/'tools/geo/sport55.json'))
sport=terrain_patch((1120,-1312,2464,128),observed,weight=.18,bias=.00065,limit=247,exclude=nearby)
assert all((x,z) not in occupied for x,z,_ in sport)
target=src/'src/geo/grades55.json'
result=json.dumps(sport,separators=(',',':'))+'\n'
if '--write' in sys.argv:
 target.write_text(result)
elif target.read_text()!=result:
 raise SystemExit('grades55.json is out of sync')

# Blocks between Proletarskaya and Krasnoarmeyskaya. Keep the existing
# western profiles, the river and station approaches on their source nodes.
occupied.update((x,z) for x,z,_ in sport)
region=(-576,-1632,1056,-288)
fixed={(x,z) for x,z in occupied if -720<=x<=1216 and -1792<=z<=-128}
for k in (2392,2889):
 p=np.asarray(areas[k]['p']).reshape(-1,2)
 for a,b in zip(p,np.roll(p,1,axis=0)):
  if (np.maximum(a,b)<[-704,-1760]).any() or (np.minimum(a,b)>[1184,-160]).any():continue
  for x,z in np.linspace(a,b,2+int(np.linalg.norm(a-b)/4)):
   for i in range(-2,3):
    for j in range(-2,3):
     u,v=32*(round(x/32)+i),32*(round(z/32)+j)
     if max(abs(x-u),abs(z-v))<66:fixed.add((u,v))
observed=json.load(open(src/'tools/geo/north57.json'))
north=terrain_patch(region,observed,weight=.24,bias=.00053,limit=294,exclude=sorted(fixed))
assert all((x,z) not in occupied and (x,z) not in fixed for x,z,_ in north)
target=src/'src/geo/grades57.json'
result=json.dumps(north,separators=(',',':'))+'\n'
if '--write' in sys.argv:
 target.write_text(result)
elif target.read_text()!=result:
 raise SystemExit('grades57.json is out of sync')

# Druzhby between Transportnaya and Mashinostroiteley. Do not move
# the first source nodes fitted to the older Sverdlova sheet.
occupied.update((x,z) for x,z,_ in north)
region=(-2432,-2592,-576,-1408)
fixed=sorted((x,z)for x,z in occupied if -2560<=x<=-480 and -2688<=z<=-1312)
observed=json.load(open(src/'tools/geo/druzhba62.json'))
# Boundary condition for the curvature penalty. It must see the
# already corrected heights, even on a previously unmeasured fringe.
for x,z,cm in patch:
 grid_y[(z-grid['z'])//32,(x-grid['x'])//32]+=cm*.01
friendship=terrain_patch(region,observed,weight=.18,bias=.00053,limit=365,exclude=fixed,join=True)
assert all((x,z) not in occupied for x,z,_ in friendship)
target=src/'src/geo/grades62.json'
result=json.dumps(friendship,separators=(',',':'))+'\n'
if '--write' in sys.argv:
 target.write_text(result)
elif target.read_text()!=result:
 raise SystemExit('grades62.json is out of sync')
