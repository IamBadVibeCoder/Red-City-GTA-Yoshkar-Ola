import * as T from 'three'
import {Batch,random} from '../render/mesh.js'
import {seatBase} from './upholstery.js'
import {footLevel,seatFrame} from './seat-frame.js'
import packed from './heavy.json' with {type:'json'}

// See tools/heavy.py. The payload is indexed by position. We preserve
// the normal split between panels and the paint boundaries at the creases.
function stream(base64,signed) {
  const raw=atob(base64)
  const data=signed?new Int16Array(raw.length/2):new Uint16Array(raw.length/2)
  for(let i=0;i<data.length;i++)data[i]=raw.charCodeAt(2*i)|raw.charCodeAt(2*i+1)<<8
  return data
}

// The delivery van uses two overlapping arch caps, one rectangular
// and one bevelled. Preserve the outside ramp and all four bevels;
// open the middle of both caps above the chassis, between the wheels.
// Input coordinates in the packed file are in millimetres.
function vanDeck(b,p,face,spec){
  if(![4,8].includes(face.length))return false
  let a=Infinity,d=-Infinity,w=0
  for(const id of face){
    const j=id*3
    if(p[j+1]!==837)return false
    a=Math.min(a,p[j+2])
    d=Math.max(d,p[j+2])
    w=Math.max(w,p[j])
  }
  if(a!==-2803||d!==-890)return false
  if(face.length===4)return w===716
  if(w!==964)return false
  const top=.837,floor=footLevel(spec.eye,spec.model,true)
  const left=-.664,right=.664,front=-2.347,rear=-1.477
  const c=0x242729
  const box=(x0,x1,z0,z1,h=top)=>b.quad(c,[x0,h,z0],[x0,h,z1],[x1,h,z1],[x1,h,z0])
  box(left,right,front,rear,floor)
  box(-.964,left,front,rear)
  box(right,.964,front,rear)
  for(const x of [left,right])b.quad(c,[x,top,front],[x,top,rear],[x,floor,rear],[x,floor,front])
  for(const [z,t,e]of [[front,-2.713,-2.803],[rear,-.98,-.89]]){
    box(-.964,.964,Math.min(t,z),Math.max(t,z))
    b.quad(c,[-.964,top,t],[.964,top,t],[.874,top,e],[-.874,top,e])
    b.quad(c,[left,top,z],[right,top,z],[right,floor,z],[left,floor,z])
  }
  return true
}

function cabTrim(asset,spec,paint){
  const b=new Batch()
  append(b,asset.inside,paint)
  for(const s of [-1,1])seatBase(b,seatFrame(spec.eye,false,s,spec.model,true,true),.246,0x353639)
  return b.geometry()
}

function append(b,source,paint,dx=0,dy=0,dz=0,radius=1,side=1,van=null) {
  const p=stream(source.p,true),f=stream(source.f,false)
  const palette=source.c.map(c=>{
    if(c>=0)return new T.Color(c)
    if(c>=-3)return new T.Color(paint).multiplyScalar(c===-2?.6:c===-3?1.14:1)
    return new T.Color([0x375261,0xfff0ce,0xb42821,0xd77932][-c-4])
  })
  let i=0
  while(i<f.length){
    const header=f[i++],color=header>>6,n=header&63
    if(van&&vanDeck(b,p,f.subarray(i,i+n),van)){i+=n;continue}
    const base=b.pos.length/3,swatch=palette[color]
    const uv=Math.max(0,-source.c[color]-2)
    for(let j=0;j<n;j++){
      const index=f[i++]*3
      b.vertex(dx+p[index]*.001*radius*side,dy+p[index+1]*.001*radius,
        dz+p[index+2]*.001*radius*side,swatch,uv,j>=2?1:0)
      if(j>=2)b.idx.push(base,base+j-1,base+j)
    }
  }
}

function unpack(source,paint,van=null){
  const b=new Batch()
  append(b,source,paint,0,0,0,1,1,van)
  return b.geometry()
}

// Workshop display. The truck has no driver, opening panels or lit bulbs.
// Batch the body and dual wheels so the display costs one draw and is owned
// entirely by the room, independent of traffic spawns and physics.
export function displayTruck(spec){
  const b=new Batch()
  const asset=packed[spec.model]
  append(b,asset.near,spec.color)
  for(const {corners} of asset.windows)b.quad(0x364b59,...corners)
  for(const side of [-1,1])for(let i=0;i<spec.axles.length;i++){
    const r=spec.wheel
    for(let n=0;n<(i?2:1);n++){
      const x=side*((i?asset.tread:asset.front)-n*.604*r)
      append(b,packed.wheel,0,x,r,spec.axles[i],r,side)
    }
  }
  return b.geometry()
}

export function panes(windows,mask=0){
  const b=new Batch()
  for(const {bit,corners} of windows){
    const tint=bit===4?0x3c545b:0x344953
    if(!(mask&1<<bit)){
      b.quad(tint,...corners)
      continue
    }
    // A few bonded shards stay in the rubber seal. Work in pane UV
    // coordinates so the edges coincide on all three windscreens.
    const rng=random(bit+73),col=new T.Color(0x8c9391)
    function add(u,v){
      const xy=k=>(1-v)*((1-u)*corners[0][k]+u*corners[1][k])+v*((1-u)*corners[3][k]+u*corners[2][k])
      b.vertex(xy(0),xy(1),xy(2),col,u,v)
    }
    for(let e=0;e<4;e++){
      const put=(u,v)=>e===0?add(u,v):e===1?add(1-v,u):e===2?add(1-u,1-v):add(v,1-u)
      const n=e%2===0?18:8
      for(let j=0;j<n;j++){
        const k=b.pos.length/3
        put(j/n,0)
        put((j+1)/n,0)
        put((j+rng())/n,.011+Math.pow(rng(),2)*(e%2?.054:.146))
        b.idx.push(k,k+1,k+2)
      }
    }
  }
  return b.geometry()
}

const shared=new Map(),painted=new Map()
let wheel
export function acquireHeavy(spec,color) {
  const key=spec.model+'/'+color
  const asset=packed[spec.model]
  if(!shared.has(spec.model)){
    shared.set(spec.model,{
      asset,driver:unpack(asset.driver,color),panes:panes(asset.windows),inner:cabTrim(asset,spec,color),
      wheel:wheel??=unpack(packed.wheel,0),
    })
  }
  if(!painted.has(key)){
    // Retain a small set of common fleet colours across despawns. Never
    // dispose a shared mesh still used by a second truck of the same colour.
    for(const [id,p] of painted){
      if(painted.size<9)break
      if(p.refs)continue
      p.near.dispose()
      p.mid.dispose()
      p.far.dispose()
      painted.delete(id)
    }
    const near=unpack(asset.near,color,spec.model==='bread'?spec:null)
    near.userData.windows=asset.windows
    near.userData.sill=asset.sill
    painted.set(key,{...shared.get(spec.model),near,mid:unpack(asset.mid,color),
      far:unpack(asset.far,color),refs:0})
  }
  const p=painted.get(key)
  p.refs++
  return p
}
