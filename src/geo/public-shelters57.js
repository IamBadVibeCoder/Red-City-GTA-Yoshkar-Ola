import {edge} from './blocks.js'
import {courtApron} from './court-aprons.js'
import {localFrame,awning,clearanceTools} from './civic-square.js'

// Existing boarding markers, not additional platforms. The centre of
// the stopping lane is the origin. Positive depth faces the verge.
const locations=[
  [242,'Детская городская больница',436.272,-867.423,-1.216835,3.04,10.47,2.38,3.55,14.23],
  [386,'улица Комсомольская',413.078,-1199.616,-2.799196,3.16,11.44,2.31,3.55,13.07],
  [18,'Первомайская улица',89.183,-1314.77,-2.797713,2.43,8.85,1.874,4.027,10.31]
]

export function publicShelters57(w,box){
  if(!w.sites.konakova56||w.sites.publicShelters57)return
  const sites=w.sites.publicShelters57=[]
  const posts=w.sites.stopPosts57=new Map()
  const {barrier,reserve}=clearanceTools(w)
  for(const [id,name,x,z,angle,along,depth,half,near,far]of locations){
    const stop=w.stops[id],axis=localFrame(x,z,angle)
    const p=axis.at(along,depth)
    if(stop?.name!==name||Math.hypot(stop.x-p.x,stop.z-p.z)>5)continue
    // The old post was on the through path and the bin at the only boarding gap.
    if(id===18)posts.set(stop,{sign:axis.at(-.84,5.19),bin:axis.at(-2.39,5.22)})
    const f=localFrame(p.x,p.z,angle+Math.PI),{at}=f
    const back=-.762,front=.812,seat=half*.627
    barrier(at(-half,back),at(half,back),.053,2.386)
    for(const a of [-half,half])barrier(at(a,back),at(a,front),.058,2.386)
    barrier(at(-seat,-.41),at(seat,-.41),.23,.467)
    awning(w,f,-half-.175,half+.175,-.949,1.096,2.386,2.683)
    reserve(at(-half-.14,0),at(half+.14,0),2.18)
    const l=id===18?-2.751:-4.173,r=id===18?5.31:8.586
    const pad=[axis.at(l,near),axis.at(r,near),axis.at(r,far),axis.at(l,far)]
    courtApron(w,{p:pad.flatMap(p=>[p.x,p.z]),material:'stone',access:false})
    sites.push({...f,id,half,seat})
  }
  kioskWalk(w,box,posts)
}

// Красноармейская, 42А. The OSM ring measures the continuous roof.
// The two short stalls sit behind the drip edge. The original doorway
// and its saved coordinates are on the rear wall of the western stall.
function kioskWalk(w,box,posts){
  const b=w.buildings[30435],stop=w.stops[240]
  if(stop?.name!=='Дом Быта'||b?.p[0]!==264.9||b.p[7]!==-786.9||
      b.p.length!==8||w.doors[2435]?.b!==b||b.groundWings||b.h!==3.7)return
  const road=edge(b.p,3),yard=edge(b.p,1),base=2.897,opening=[8.31,15.08]
  const at=road.point,L=road.length
  const wall=u=>yard.point(yard.length*(1-u/L))
  function stall(a,c){
    const p=[at(a,-.943),at(c,-.943),wall(c),wall(a)].flatMap(p=>[p.x,p.z])
    return {...box(p),p,h:base}
  }
  const [a,c]=opening
  b.groundWings=[stall(0,a),stall(c,L)]
  // The roof is solid everywhere above head height, including the
  // pedestrian passage. The individual shop footprints carry the load.
  const ceiling={...box(b.p),p:b.p,base,h:b.h}
  b.upperVias=[ceiling]
  w.layers.ceilings.insert(ceiling,ceiling.left,ceiling.top,ceiling.right,ceiling.bottom,5)
  b.stopKiosk={opening,base}
  const {barrier,reserve}=clearanceTools(w)
  barrier(at(c-.29,-4.619),at(c-.29,-1.482),.211,.477)
  reserve(at(a,-2.62),at(c,-2.62),6.261)
  posts.set(stop,{sign:at(c+.956,.583),bin:at(a-.924,.68)})
  for(let u=-1.24;u<L+1.24;u+=8.641){
    const v=Math.min(u+8.641,L+1.24)
    const p=[at(u,-10.65),at(v,-10.65),at(v,1.58),at(u,1.58)].flatMap(p=>[p.x,p.z])
    courtApron(w,{p,material:'stone',access:false})
  }
}
