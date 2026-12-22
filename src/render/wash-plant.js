import {jets} from './wash-jets.js'
import * as T from 'three'
import packed from './wash-unit.json' with {type:'json'}
import {carriage,washProfile} from '../vehicles/wash-fit.js'
import {mix} from './mesh.js'
import {vehicleLength,vehicleWidth} from '../life/math.js'

// Seven byte triangles from tools/wash.py. Reuse the same six replaceable
// drum cartridges on both sides and on the suspended roller.
const shapes=new Map()
function read(text){
  return new DataView(Uint8Array.from(atob(text),c=>c.charCodeAt(0)).buffer)
}
export function equipment(key){
  if(shapes.has(key))return shapes.get(key)
  const part=packed[key],v=read(part.p),f=read(part.f),cols=part.c.map(c=>new T.Color(c))
  const pos=[],rgb=[]
  for(let i=0;i<(key==='brush'?6:1);i++){
    const a=key==='brush'?i*.253:0,s=Math.sin(a),c=Math.cos(a)
    for(let j=0;j<f.byteLength;j+=7){
      const color=cols[f.getUint8(j+6)]
      for(let k=0;k<6;k+=2){
        const index=f.getUint16(j+k,true)*6
        const x=v.getInt16(index,true)*.001,y=v.getInt16(index+2,true)*.001,z=v.getInt16(index+4,true)*.001
        pos.push(x*c-z*s,y+(key==='brush'?(i-2.5)*.35:0),x*s+z*c)
        rgb.push(color.r,color.g,color.b)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.computeVertexNormals()
  shapes.set(key,geo)
  return geo
}
let materials
function piece(group,key){
  materials??={
    outer:new T.MeshStandardMaterial({vertexColors:true,metalness:.27,roughness:.48,side:T.DoubleSide}),
    cloth:new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),
  }
  const m=new T.Mesh(equipment(key),key==='brush'?materials.cloth:materials.outer)
  m.receiveShadow=true
  group.add(m)
  return m
}
function pair(generate){return [-1,1].map(generate)}
export function washer(b){
  const root=new T.Group()
  root.name='Автомойка'
  root.position.set(b.x,0,b.z)
  root.rotation.y=-b.yaw
  for(const s of [-1,1]){
    const rail=piece(root,'rail')
    rail.position.set(s*(b.width/2-.186),3.974,0)
    rail.scale.z=b.length-.38
    rail.rotation.y=s>0?Math.PI:0
  }
  const head=new T.Group()
  root.add(head)
  const bridge=piece(head,'bridge')
  bridge.position.y=3.76
  bridge.scale.x=(b.width-.372)/4.3
  const rest=(b.width-.4)*.36
  const overhead=new T.Group()
  head.add(overhead)
  const brush=piece(overhead,'brush')
  brush.rotation.z=Math.PI/2
  const posts=pair(sign=>({sign,motor:piece(head,'motor'),lift:piece(head,'lift'),arm:piece(head,'lift'),roller:piece(head,'brush')}))
  let water
  function pose(w,model){
    const t=w?.time||0,m=w?carriage(w,washProfile(model,w.car)):null
    const down=m?.lower||0,glide=m?.glide||0
    const turn=t*7.9*glide
    head.position.z=m?.z||0
    const y=m?.y??3.166
    const length=m?.length??2.11
    overhead.position.set(m?.x||0,y,0)
    overhead.rotation.y=-(m?.angle||0)
    brush.rotation.order='ZYX'
    brush.rotation.y=turn
    brush.scale.y=length/2.1
    for(const [i,p] of posts.entries()){
      const {sign,roller,motor,lift,arm}=p
      const x=mix(sign*rest,m?.arms[i].x||0,glide)
      const z=glide*(m?.arms[i].z||0)
      const bottom=mix(3.018,.132,down),top=mix(3.324,2.218,down)
      roller.position.set(x,(top+bottom)*.5,z)
      roller.scale.y=(top-bottom)/2.1
      roller.rotation.y=turn*sign
      motor.position.set(x,top+.128,z)
      lift.position.set(x,3.669,z)
      lift.scale.y=(3.669-motor.position.y)/1.14
      arm.position.set(overhead.position.x+sign*Math.cos(m?.angle||0)*length*.5,3.67,
        sign*Math.sin(m?.angle||0)*length*.5)
      arm.scale.y=(3.67-y)/1.14
    }
    if(m&&!water){water=jets();head.add(water.mesh)}
    water?.pose(m,w)
    return m
  }
  pose()
  return {root,head,pose}
}

export class WashPlant{
  constructor(scene,bays){
    this.scene=scene
    this.bays=bays.flatMap(d=>d.carWashes||[d.carWash])
    this.plants=new Map()
  }
  update(game,models){
    for(const b of this.bays){
      let plant=this.plants.get(b)
      const range=(b.x-game.player.x)**2+(b.z-game.player.z)**2
      if(range>150**2){
        if(plant?.root.visible)plant.root.visible=false
        continue
      }
      if(!plant){
        plant=washer(b)
        this.plants.set(b,plant)
        this.scene.add(plant.root)
      }
      plant.root.visible=true
      if(game.wash?.bay===b&&models.has(game.wash.car)){
        const w=game.wash
        plant.last=plant.pose(w,models.get(w.car))
      }else if(plant.last){
        plant.pose()
        plant.last=null
      }
    }
  }
}

// Keep both exterior shots on the clear approach to the bay. The
// player can still switch to the cockpit at any time.
export function washLens(w,cam){
  const c=w.car,b=w.bay
  const co=Math.cos(b.yaw),si=Math.sin(b.yaw)
  const dir=Math.cos(c.yaw-b.yaw)<0?-1:1
  const near=w.time<4.02,sign=near?dir:-dir
  const lateral=(c.x-b.x)*co+(c.z-b.z)*si
  const side=Math.abs(lateral)>.42?-Math.sign(lateral):sign
  const progress=near?w.time/4.02:(w.time-4.02)/4.38
  const x=side*(b.width*.5-.62-.18*progress)
  const q=(c.z-b.z)*co-(c.x-b.x)*si
  const z=Math.max(-b.length*.5-1.42,Math.min(b.length*.5+1.42,q-sign*(6.03-.46*progress)))
  cam.position.set(b.x+x*co-z*si,near?2.227-progress*.38:1.42+progress*.62,b.z+x*si+z*co)
  const dx=c.x-cam.position.x,dz=c.z-cam.position.z
  const distance=Math.hypot(dx,dz)
  const along=Math.abs((dx*Math.sin(c.yaw)-dz*Math.cos(c.yaw))/distance)
  const across=Math.abs((dz*Math.sin(c.yaw)+dx*Math.cos(c.yaw))/distance)
  const nearCar=Math.max(1.41,distance-.5*(along*vehicleLength(c)+across*vehicleWidth(c)))
  const bottom=Math.atan2(.02-cam.position.y,nearCar)
  const top=Math.atan2(2.94-cam.position.y,nearCar)
  const pitch=.5*(bottom+top)-.051
  cam.lookAt(c.x,cam.position.y+distance*Math.tan(pitch),c.z)
  cam.fov=Math.max(49,Math.min(79,(top-bottom+.31)*180/Math.PI))
  return distance
}
