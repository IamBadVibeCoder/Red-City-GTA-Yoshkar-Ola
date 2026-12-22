import {localBanks} from '../geo/foreshore.js'
import {inside} from '../geo/wood.js'

// Atlas indices 0..3 are the authored models. A pine uses the needle
// atlas and a willow uses the deciduous one. Narrow forms share meshes.
const birch={model:0,width:.91,palette:[0xfff6b6,0xffdb94,0xecf3c9]}
const maple={model:1,width:1,palette:[0xffdea6,0xffb18c,0xffeacd]}
const red={model:1,width:.95,palette:[0xff9175,0xf77a64,0xffb377]}
const lime={model:2,width:1,palette:[0xffdf8d,0xf2e5ad,0xe5edab]}
const spruce={model:3,width:1,palette:[0xe2f3ff,0xd4e4cc,0xc3e6ee]}
const thuja={model:3,width:.596,palette:[0xadd388,0xacc87c,0x9bcb7d]}
const pine={model:4,width:1,palette:[0xd6e9d8,0xc2ddcc,0xf1edc1]}
const willow={model:5,width:1,palette:[0xd6eece,0xb7d2bd,0xdee6ac]}
const alder={model:2,width:.84,palette:[0xadd7c3,0xbdd7a9,0xc0e2c6]}
const aspen={model:1,width:.69,palette:[0xffc971,0xffa788,0xffde9b]}
const poplar={model:2,width:.51,palette:[0xffda83,0xeff4bb,0xffe198]}
const narrow={model:2,width:.354,palette:[0xe6e79f,0xd3e098,0xc0d394]}
const clipped={model:2,width:.86,palette:[0xe0da8d,0xcacf84,0xebd990]}
const planted=[birch,maple,lime,spruce]
const avenue=[lime,birch,poplar,lime,maple,poplar,lime]

function streetSpecies(street){
  if(street==='бульвар Победы')return maple
  let k=0
  if(typeof street==='string'){
    for(let i=0;i<street.length;i++)k=(k*31+street.charCodeAt(i))|0
  }else k=street
  return avenue[Math.abs(k)%avenue.length]
}

// Reuse the physical rim, including oxbows, islands and holes. Visit the
// 32 m cells covering a terrain tile plus 64 m on all sides exactly once.
export function naturalBanks(w,x,z,restricted){
  if(!w.layers.water||!restricted.some(a=>a.type==='water'))return []
  const edges=new Set()
  for(let u=x-112;u<x+128;u+=32)for(let v=z-112;v<z+128;v+=32){
    for(const edge of localBanks(w,u,v))if(!edge.s.style)edges.add(edge)
  }
  return [...edges]
}
export function bankDistance2(edges,x,z){
  let limit=64*64
  for(const {s,t,l,r,top,bottom} of edges){
    if(x<l-64||x>r+64||z<top-64||z>bottom+64)continue
    const a=x-s.u,b=z-s.v,dx=t.u-s.u,dz=t.v-s.v
    const f=Math.max(0,Math.min(1,(a*dx+b*dz)/(dx*dx+dz*dz||1)))
    limit=Math.min(limit,(a-f*dx)**2+(b-f*dz)**2)
  }
  return limit
}

export function habitat(w,x,z,tile){
  const banks=naturalBanks(w,x,z,tile.restricted)
  const parks=tile.woods.filter(a=>a.type==='park')
  const forests=tile.woods.filter(a=>a.type==='forest')
  // Coherent patches use world coordinates. Individual crowns keep
  // separate colour, orientation and width, even in a planted row.
  function species(p,n){
    const {x,z,site}=p
    if(p.avenue==='thuja')return thuja
    if(p.avenue==='poplar')return narrow
    if(p.avenue==='birch')return birch
    if(p.avenue==='pollard')return clipped
    if(!site)return planted[p.kind]
    if(site==='verge')return n<.89?streetSpecies(p.street):planted[p.kind]
    const patch=Math.sin(.057*x+.042*z)+Math.sin(.113*z-.037*x)
    const park=parks.find(a=>inside(a,x,z))
    const grove=park?.name==='Сосновая Роща'
    const wild=grove||site==='forest'||site==='mapped'&&forests.some(a=>inside(a,x,z))
    const d=bankDistance2(banks,x,z)
    if(d<15*15)return n<.52?willow:n<.84?alder:birch
    if(d<(wild?58*58:29*29))return n<.46?alder:n<.73?birch:n<.88?aspen:lime
    if(wild){
      if(patch>.54)return n<(grove?.58:.76)?pine:n<.87?spruce:birch
      if(patch<-.61)return n<.66?birch:n<.81?lime:aspen
      return n<.34?lime:n<.64?aspen:n<.82?birch:n<.94?alder:spruce
    }
    if(park){
      const central=park.name==='Центральный парк культуры и отдыха'
      if(central&&patch>.55)return n<.78?red:n<.9?pine:lime
      return n<.26?birch:n<.55?maple:n<.87?lime:n<.95?spruce:pine
    }
    return planted[p.kind]
  }
  return {banks,crown(p){
    // Use the fractional part of an independent coordinate hash. A new
    // foliage pass must never consume random numbers from forestTile.
    const k=Math.abs(Math.sin(p.x*12.971+p.z*39.157)*57891.67)
    const type=species(p,k%1)
    return {model:type.model,width:type.width*(.91+.18*(k*31%1)),tint:type.palette[Math.floor(k)%3]}
  }}
}
