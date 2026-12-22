import {contains} from './index.js'
import {specs} from '../destruction.js'
import {styleFor} from '../render/district.js'
import {stage,stageLocal} from './landing-stage.js'
import {arcRail,lamps} from './quay.js'
import zones from './workzones.json' with {type:'json'}

// Share the renderer's choice of roof, including its industrial buildings.
// A low OSM wall is often just the eaves of a pitched roof. Never give it
// a walkable floor through the attic or over a courtyard.
const workshops=new Set(zones.rows.map(row=>row[0]))
const roofs=new WeakMap(),panels=new WeakMap()
const empty=[]
function deckHeight(w,b){
  if(b.konakovaPodium||b.openShelter||b.forecourtRoof||b.base||b.volumes||b.parts?.length||b.spans?.length||
    b.groundWings||b.roofHeight||b.wash||b.washUnit||b.octagonal||b.smallStation||b.foodTruck||
    b.carLot||b.shoreHouse||b.sombathei||b.branch||b.balloonShop||b.leninStreet!=null||
    b.medvedevo||b.fort||b.prospect||b.drivingSchool||b.visitorCentre||b.id===6274||
    b.id===8019||b.id===8873||/набережная Брюгге|Воскресенская набережная/.test(b.addr))return
  // The round kiosk at Karla Marksa 99A has a flared 1 m cornice rather
  // than the vertical lip of the building footprint.
  if(b.showcase?.key==='crepe')return
  if(b.streetStall)return 3.08
  if(b.filling)return b.h+(b.filling.doorId===1897?.014:.006)
  if(b.ruem)return b.ruem==='shop'?b.h:undefined
  if(w.sourceSha256===zones.source&&workshops.has(b.id)&&!b.doors.length&&!b.porches?.length&&!b.showcase)
    return b.h+.008
  // district-roofs.js flattens gables on complex or very narrow outlines.
  const {frame,peak}=styleFor(b)
  if(frame.area<1||frame.span<.8||frame.width<.8)return
  if(!peak||b.holes?.length||b.p.length>48||frame.span<1.46||frame.width<1.57)
    return b.h+.012
}

function boundary(shape){
  const edges=[]
  for(const p of [shape.p,...(shape.holes||empty)]){
    // Winding is not guaranteed by the export, including on inner rings.
    let area=0
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)area+=p[j]*p[i+1]-p[j+1]*p[i]
    const normal=(area<0?-1:1)*(p===shape.p?1:-1)
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      const x=p[j],z=p[j+1],u=p[i]-x,v=p[i+1]-z,len2=u*u+v*v
      if(len2<1e-8)continue
      const scale=normal/Math.sqrt(len2)
      edges.push({x,z,u,v,inv:1/len2,nx:v*scale,nz:-u*scale})
    }
  }
  return edges
}

function outline(shape,fields){
  const edges=boundary(shape)
  function distance2(x,z,out){
    let best=Infinity
    for(const e of edges){
      const a=x-e.x,b=z-e.z,f=Math.max(0,Math.min(1,(a*e.u+b*e.v)*e.inv))
      const d=(a-f*e.u)**2+(b-f*e.v)**2
      if(d<best){
        best=d
        if(out){out.x=e.x+f*e.u;out.z=e.z+f*e.v;out.nx=e.nx;out.nz=e.nz}
      }
    }
    return best
  }
  return {
    ...fields,
    contains(x,z,padding=0){
      if(fields.fixture&&!active(fields.fixture))return false
      const inRing=contains(x,z,shape)
      if(!padding)return inRing
      return padding>0?inRing||distance2(x,z)<=padding*padding:inRing&&distance2(x,z)>=padding*padding
    },
    edge(x,z){
      const hit={}
      hit.d=Math.sqrt(distance2(x,z,hit))
      return hit
    }
  }
}

function rectangle(x,z,c,s,u,back,front){
  const p=[]
  for(const [a,b] of [[-u,back],[u,back],[u,front],[-u,front]])
    p.push(x+a*c-b*s,z+a*s+b*c)
  return {p}
}

// Standard entrance() in buildings.js. Use only its projecting cap and
// leave the 26 cm sign at the wall clear. Custom kiosks, fuel stations,
// shops in Ruem and special portal/porch models have their own geometry.
function awnings(b,decks){
  if(!b.doors.length||b.streetStall||b.ruem||b.filling||b.showcase||b.id===30101||
     !/^(yes|retail|commercial|kiosk|service|industrial|garage|garages|supermarket)$/.test(b.type))return
  for(const d of b.doors){
    if(d.extra||d.showcase||d.drapery||d.stairs||!d.tenants.length||d.id===2093||d.id===213)continue
    const magnitude=Math.hypot(d.nx,d.nz)
    if(!(magnitude>.9))continue
    const shape=rectangle(d.x,d.z,d.nz/magnitude,-d.nx/magnitude,1.2035,.265,1.0725)
    decks.push(outline(shape,{kind:'roof',building:b,canopy:d,id:'awning_'+d.id,base:2.402,top:2.536}))
  }
}

function decksNear(w,b,x,z,r){
  // The parent height is that of the highest part. The low roof of a
  // shop can be reachable from a vehicle even under a 14-storey block.
  const ledges=b.wingHeights>0&&b.wingHeights<=5.2
  if(!ledges&&!(b.h>0&&b.h<=5.2))return empty
  const margin=b.doors?.length?r+1.75:r
  if(b.left>x+margin||b.top>z+margin||b.right<x-margin||b.bottom<z-margin)return empty
  let decks=roofs.get(b)
  if(!decks){
    if(ledges){
      decks=[]
      for(const [j,v] of b.volumes.entries()){
        if(v.h>5.2||v.roofShape!=='flat'||v.roofHeight||styleFor(v).peak)continue
        decks.push(outline(v,{kind:'roof',building:b,id:'roof_'+b.id+'_'+j,base:0,top:v.h+.012}))
      }
    }else{
      const top=deckHeight(w,b)
      decks=top?[outline(b,{kind:'roof',building:b,id:'roof_'+b.id,base:0,top})]:empty
      if(top)awnings(b,decks)
    }
    roofs.set(b,decks)
  }
  return decks
}

const rails=new Set(['picket','fence','cycleRack','stoneBin','edging','barrier','chain','bench','bin','dumpster','domed','blueCart','rustCart','recycle','equipment'])
function active(o){
  return o.hp>0&&o.crossing==null&&(!o.liftGate||o.lift===0)
}
function fence(o){
  let panel=panels.get(o)
  if(panel)return panel
  const [width,depth,h]=specs[o.kind],u=(o.width??width)/2,v=depth/2
  const shape=rectangle(o.x,o.z,o.cos,o.sin,u,-v,v)
  const base=o.ground||0
  panel=outline(shape,{kind:'fence',id:o.id,fixture:o,base,top:base+h})
  panels.set(o,panel)
  return panel
}

// These sections are fixed landmarks, not destructible street props. Only
// the lateral faces are valid approaches. Jumping around the end of one
// section could otherwise skip a perpendicular rail or a retaining wall.
function embankment(o,x,z,radius){
  const {a,dx,dz,len}=o.s
  const u=x-a.x,v=z-a.z,t=u*dx+v*dz
  if(t<0||t>len)return
  const spec=o.embankment,half=o.pierRail ? .027 : spec.half
  if(Math.abs(u*dz-v*dx)>radius+half)return
  // The lamp standards on the Bruges railing are part of the cast section.
  if(spec?.start!=null&&lamps.some(q=>Math.abs(q.along-spec.start-t)<.88))return
  // The river sign has four uprights and a beam at head height over a vault.
  const sign=arcRail[10]
  if((a.x+t*dx-sign.x)**2+(a.z+t*dz-sign.z)**2<3.51**2)return
  let panel=panels.get(o)
  if(!panel){
    const shape=rectangle(a.x+dx*len*.5,a.z+dz*len*.5,dx,dz,len*.5,-half,half)
    const id=o.pierRail?'steps_'+Math.sign(stageLocal(a.x,a.z).u):spec.id
    panel=outline(shape,{kind:'fence',id:'embank_'+id,embankment:true,base:0,top:spec?.height})
    panels.set(o,panel)
  }
  if(!o.pierRail)return panel
  // The handrail follows the stairs continuously. Give this approach its
  // own height, so querying a second point cannot move a vault in progress.
  const base=stage.bottom*(1-t/len)
  return {...panel,base,top:base+.986}
}

// The buildings grid already includes a 5 m margin. No world-wide scan,
// creation of alternate colliders or mesh raycast in the walking loop.
function buildings(w,x,z,r){
  const layer=w?.layers?.buildings
  return !layer?empty:r+1.75<=5?layer.at(x,z):layer.around(x,z,r+1.75)
}

export function roofAt(g,x,z,padding=0,ceiling=Infinity){
  if(ceiling<2)return null
  let roof=null
  for(const b of buildings(g.world,x,z,padding)){
    for(const s of decksNear(g.world,b,x,z,padding))
      if(s.top<=ceiling&&(!roof||s.top>roof.top)&&s.contains(x,z,padding))roof=s
  }
  return roof
}

export function climbGeometry(g,x,z,radius=3){
  const found=[]
  for(const b of buildings(g.world,x,z,radius)){
    for(const s of decksNear(g.world,b,x,z,radius))if(s.contains(x,z,radius))found.push(s)
  }
  const fixed=g.world?.layers?.fixed
  if(fixed&&g.world.sites?.square){
    for(const o of radius<=4.75?fixed.at(x,z):fixed.around(x,z,radius+.25)){
      if(!o.embankment&&!o.pierRail)continue
      const panel=embankment(o,x,z,radius)
      if(panel)found.push(panel)
    }
  }
  const f=g.fixtures
  if(f){
    // A gate can be almost seven metres wide and straddle two sectors.
    const nearby=radius<=1.5&&f.colliders?f.colliders(x,z):f.objects?.values()||empty
    for(const o of nearby){
      if(Math.abs(x-o.x)>radius+3.5||Math.abs(z-o.z)>radius+3.5||!active(o)||!rails.has(o.kind))continue
      const panel=fence(o)
      if(panel.contains(x,z,radius))found.push(panel)
    }
  }
  return found
}
