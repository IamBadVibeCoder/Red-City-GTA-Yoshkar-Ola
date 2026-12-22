import {localFrame,clearanceTools,awning} from './civic-square.js'

export const resurrection=localFrame(793,-341,-.02)
export const trinity=localFrame(762,-172,.18)
export const belfry=localFrame(752.958,-184.666,.1584)
export const westPortal={frame:localFrame(822.959,-319,-Math.PI/2),u:0,r:1.142,sill:2.435}
export const bellPortal={frame:localFrame(belfry.x,belfry.z,belfry.angle-Math.PI/2),u:0,r:1.087,sill:2.993}
export const tints={red:0xc76947,white:0xf5f2e8}

function archSpan(world,portal,bounds,low,top){
  const [L,R,B,F]=bounds
  const p=[portal.frame.at(L,B),portal.frame.at(L,F),portal.frame.at(R,F),portal.frame.at(R,B)]
  const X=p.map(v=>v.x),Z=p.map(v=>v.z)
  const span={p:p.flatMap(q=>[q.x,q.z]),base:low,h:top,gateway:portal,
    left:Math.min(...X),right:Math.max(...X),bottom:Math.max(...Z),top:Math.min(...Z)}
  world.layers.ceilings.insert(span,span.left,span.top,span.right,span.bottom,5)
}
function top(world,frame,x,z,r,bottom,y){
  awning(world,frame,x-r,x+r,z-r,z+r,bottom,y)
}
function site(b){
  const {p,id}=b,d=b.doors[0]
  return {p,id,entry:d?{x:d.x,z:d.z,nx:d.nx,nz:d.nz}:null}
}

export function churchIndex(w){
  const {reserve,barrier}=clearanceTools(w)
  const r=w.buildings[23783],t=w.buildings[8930]
  const red=w.buildings[23796],lodge=w.buildings[23795]
  const north=w.buildings[19573],south=w.buildings[19574]
  if(r?.name==='Собор Воскресения Христова'&&w.doors[1978]?.b===r&&r.p.length===78&&
    red?.p[0]===821.5&&red.roofShape==='pyramidal'&&lodge?.p[0]===819.7){
    const f=resurrection
    r.h=10.408
    r.shoreTemple='resurrection'
    w.sites.resurrection=site(r)
    top(w,f,6.412,.067,7.036,r.h,21.164)
    top(w,f,6.412,.067,5.688,21.164,24.538)
    top(w,f,6.412,.067,2.053,24.538,33.928)
    top(w,f,-14.654,.376,3.825,r.h,23.613)
    top(w,f,-14.654,.376,1.79,23.613,32.918)
    top(w,f,16.237,.103,4.117,r.h,13.633)
    top(w,f,16.237,.103,.974,13.633,17.713)
    // w32891930 crosses r9423222 at the surveyed gate n6354945793.
    // Replace its all-solid footprint by the stone sides and curved vault.
    red.openShelter=true
    red.shoreTemple=lodge.shoreTemple='lodge'
    const p=westPortal.frame
    archSpan(w,westPortal,[-1.705,1.705,-1.543,1.543],westPortal.sill,6)
    for(const k of [-1,1])barrier(p.at(k*1.422,-1.357),p.at(k*1.422,1.357),.287,6)
    top(w,p,0,0,.998,6,9.418)
    reserve(p.at(0,-3.19),p.at(0,3.193),2.167)
    reserve(f.at(-1.718,6.134),f.at(-1.718,15.557),3.833)
    reserve(f.at(-24.68,6.851),f.at(-1.695,8.231),3.864)
  }
  if(t?.name==='Церковь Троицы Живоначальной'&&t.p.length===26&&w.doors[1232]?.b===t&&
    north?.p[0]===756.9&&south?.p[0]===756.3&&w.segments[72859]?.a?.x===756.4){
    t.h=7.633
    t.shoreTemple='trinity'
    w.sites.trinity=site(t)
    top(w,trinity,7.372,-.023,6.914,t.h,17.639)
    top(w,trinity,7.372,-.023,5.286,17.639,21.534)
    top(w,trinity,7.372,-.023,1.987,21.534,26.391)
    top(w,trinity,-7.244,-.044,6.183,t.h,15.43)
    top(w,trinity,21.442,.037,3.267,t.h,9.821)
    north.h=south.h=8.581
    north.shoreTemple=south.shoreTemple='bell'
    const f=bellPortal.frame
    archSpan(w,bellPortal,[-1.132,1.132,-3.501,3.532],bellPortal.sill,8.581)
    top(w,belfry,0,0,3.444,8.581,21.942)
    top(w,belfry,0,0,2.134,21.942,28.533)
    top(w,belfry,0,0,.877,28.533,32.423)
    reserve(f.at(0,-5.184),f.at(0,5.168),2.219)
    reserve(trinity.at(-4.128,-8.302),trinity.at(17.022,-8.486),3.517)
  }
}

// Building=wall was intentionally omitted from the residential index. These
// short surveyed sections belong to the compounds, with openings in places
// where a separate building outline sits over the pedestrian centreline.
const shoreWalls=[
  [23795,822.9,-346.1,823.1,-320.7,1.4,3],
  [23795,819.7,-352.45,809,-357.05,1.17,3],
  [23796,823.1,-317.3,838.7,-276.1,1.67,5],
  [23794,838.4,-272.53,827.9,-234.51,1.66,5],
  [23790,821.3,-231.75,801.8,-237.55,5.32,10],
  [23775,828.45,-372.1,842.65,-427.8,.74,5],
  [23775,826.55,-370.3,780.9,-377.35,.67,5],
  [23794,824.9,-311.6,799.9,-310.7,1.1,3]
]
export const apartmentPortal={frame:localFrame(838.55,-274.35,-Math.PI/2+.08551),u:0,r:1.168,sill:2.536}
export function bankIndex(world){
  if(!world.sites.resurrection||!world.sites.trinity)return
  const {reserve,barrier}=clearanceTools(world),b=world.buildings
  if(b[23794]?.p[0]!==840.2||world.segments[92979]?.a?.x!==840.3||b[23793]?.addr!=='Воскресенская набережная, 8')return
  const gate=b[23794],p=apartmentPortal.frame
  gate.shoreHouse='passage'
  gate.openShelter=true
  archSpan(world,apartmentPortal,[-1.754,1.754,-1.757,1.757],apartmentPortal.sill,6)
  for(const k of [-1,1])barrier(p.at(k*1.451,-1.461),p.at(k*1.451,1.461),.302,6)
  reserve(p.at(0,-4),p.at(0,4),2.251)
  for(const [id,x,z,X,Z,width,h] of shoreWalls){
    const len=Math.hypot(X-x,Z-z),angle=Math.atan2(Z-z,X-x)
    const f=localFrame(x,z,angle),q={...f,width,h,len}
    const ends=b[id].bankWalls??=[]
    ends.push(q)
    barrier(f.at(width*.481,0),f.at(len-width*.481,0),width*.5,h+.431)
    reserve(f.at(0,0),f.at(len,0),width+.317)
  }
  for(const i of [23793,23788,23789])b[i].shoreHouse='flats'
  for(const i of [23790,23791,23792,23775,23776,23780])b[i].shoreHouse='tower'
  for(const i of [10223,10224])b[i].shoreHouse='monastery'
  b[13210].shoreHouse='museum'
}
