import {aisleArt} from './food-rack-art.js'
import {board,lobby} from './food-supermarket-front.js'
import {groceries} from './food-supermarket-racks.js'
import {identity} from './food-supermarket-detail.js'

const pi=Math.PI,steel=0xa2adb1,gray=0x657277
function roof(r){
  const {kit:k,width:w,depth:d,height:h,profile:p}=r
  const lenta=p.code==='lenta',smart=p.code==='smart'
  const high=h>=5.1
  const wire=smart?0x46494a:steel
  const girder=high?.646:.396
  const height=h-girder-.193,drop=high?.461:.118
  const columns=Math.ceil(w/(lenta?3.5:3.24))
  const rows=Math.ceil(d/4.44)
  r.lighting.cells.x=w/columns
  r.lighting.cells.y=d/rows
  const trusses=Math.floor(d/7.6)
  for(let i=0;i<trusses;i++){
    const z=d*((i+.5)/trusses-.5)
    k.box(wire,0,height,z,w,.087,.13)
    k.box(wire,0,height+girder,z,w,.086,.13)
    const n=Math.ceil(w/(high?1.39:1.877))
    for(let j=0;j<n;j++){
      const dx=w/n,slant=Math.atan(girder/dx)*(j%2?1:-1)
      k.box(wire,w*((j+.5)/n-.5),height+girder*.5,z,Math.hypot(dx,girder),.06,.06,0,slant)
    }
  }
  for(let i=0;i<columns;i++){
    const x=w*((i+.5)/columns-.5)
    k.box(gray,x,height-drop,0,.151,.093,d)
    for(let j=0;j<rows;j++){
      const z=d*((j+.5)/rows-.5)
      const yaw=smart?(j%2?1:-1)*.551:pi/2
      k.lamp(0xfffef3,x,height-drop-.078,z,d/rows*.814,.061,.16,yaw)
      if(i%3===0)k.box(gray,x,height-drop/2,z,.031,drop,.031)
    }
  }
  for(const s of [-1,1]){
    const x=s*w*.316
    k.rod(steel,x,height+.267,0,.429,d,.429,0,0,pi/2)
    k.rod(0x9d462d,x-.409,height+.255,0,.087,d,.087,0,0,pi/2)
    for(let i=0;i<trusses;i++){
      const z=d*((i+.5)/trusses-.5)
      k.rod(gray,x,height+.267,z,.464,.14,.464,0,0,pi/2)
    }
  }
  if(lenta)for(const s of [-1,1]){
    const z=d*.202*s
    for(const i of [-5,-2,2,5]){
      // Steel roof supports coincide with the shelving, outside walking lanes.
      const x=Math.sign(i)*(3.36+(w/2-7.256)*(Math.abs(i)-1)/(p.lines-1))
      k.box(0xc0c0b9,x,h/2,z,.373,h,.374)
    }
  }
}

// The arcade's businesses already have their own rooms and inventory. Their
// doors open from the public lobby and return to it after a purchase.
function gallery(r){
  const {kit:k,depth:d,profile:p}=r
  const z=d/2-.496
  if(!r.directory?.length)return
  const spots=[10.94,15.46,19.98,24.5,-21.711,-26.23,-30.75]
  for(const [i,unit] of r.directory.entries()){
    if(i>=spots.length)break
    const t=unit.tenant
    const color=t.type==='pharmacy'?0x267d5b:t.type==='mobile_phone'?0x262524:p.accent
    const x=spots[i]
    k.box(0xd0d5d2,x,1.646,z,4.49,3.239,.767)
    k.box(0x516a76,x,1.337,z-.409,4.332,2.525,.052)
    k.box(0x243b46,x,1.337,z-.44,1.326,2.483,.052)
    for(const s of [-1,1]){
      k.box(0xd6d9cd,x+s*.667,1.331,z-.473,.037,2.515,.056)
      k.box(0xddddda,x+s*.19,1.139,z-.48,.02,.437,.041)
    }
    const label=t.type==='cafe'?'Кафе · '+t.name:t.name
    board(r,label,x,2.954,z-.464,4.382,.624,color,pi,'#fff',true)
    k.lamp(0xffedc4,x,2.608,z-.516,4.081,.059,.139)
    r.block(x,z,4.502,1.024)
    r.portals.push({...unit,x,z:z-1.393,r:1.683})
  }
}
export function supermarketRoom(r){
  roof(r)
  const art=aisleArt(r)
  const front=lobby(r,art)
  groceries(r,art,front)
  identity(r,front)
  if(r.profile.code==='lenta')gallery(r)
  art.finish()
}
