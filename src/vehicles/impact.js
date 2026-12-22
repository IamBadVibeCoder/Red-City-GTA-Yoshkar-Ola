import * as T from 'three'
import {deckLocal} from './deck.js'

// One lazily allocated, unlit batch for the whole street. Debris leaves
// the vehicle and moves in world space, lens edges stay on the body.
const maxFaces=512
const glass=[0x65818c,0xacc5c8,0x566976,0x92acb2,0xd4e3df]
const red=[0xa53b2c,0xd73416,0x70221d,0xc96a54,0xe2752a]
const palette=new Map()
function paint(hex){
  if(!palette.has(hex))palette.set(hex,new T.Color(hex))
  return palette.get(hex)
}
const vector=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)

// Use the actual, possibly dented, outer face. Box-shaped lenses have
// six faces, curved strips can have a dozen trapezoidal sections.
function lensFace(data,bit,key){
  const lamps=data.lamps,p=lamps.geometry.attributes.position
  const rest=data.lightPos||p,side=bit>=2?1:-1
  let best=-Infinity,index=-1
  for(const g of lamps.groups){
    if(g.index!==bit||g.key!==key)continue
    for(let i=g.start;i+3<g.end;i+=4){
      const x=rest.getX(i),y=rest.getY(i)
      const width=rest.getX(i+1)-x,height=rest.getY(i+3)-y
      const area=Math.abs(width*height-(rest.getX(i+3)-x)*(rest.getY(i+1)-y))
      const weight=area*(2+side*rest.getZ(i))
      if(area>1e-6&&weight>best){best=weight;index=i}
    }
  }
  if(index<0)return null
  return [0,1,2,3].map(i=>{
    const point=vector().fromBufferAttribute(p,index+i)
    point.z+=.006*side
    return point
  })
}

function lensMarks(data,c){
  const revision=c.damageRevision||0,mask=c.lightsOut||0
  let marks=data.lamps.fractures
  if(marks?.mask===mask&&marks.revision===revision)return marks
  const cracks=[],centres=[]
  for(let bit=0;bit<4;bit++)if(mask&1<<bit){
    for(const key of bit<2?['head']:['tail','stop']){
      const face=lensFace(data,bit,key)
      if(!face)continue
      const [a,b,e,f]=face
      const at=(u,v)=>a.clone().lerp(b,u).lerp(f.clone().lerp(e,u),v)
      const k=key==='stop'?.69:bit%2?.34:.53
      const centre=at(k,.52)
      centres[bit]??=centre
      if(bit<2){
        cracks.push(
          [a,b,at(.72,.1),0x6a767a],[e,f,at(.29,.84),0x869395],
          [e,at(.84,.65),at(.81,.39),0x626e76],[at(.03,.34),centre,at(.13,.41),0xaab3b4],
          [at(.51,.28),at(.95,.1),at(.71,.32),0x63767b],[centre,at(.31,.1),at(.28,.03),0x6c736f]
        )
        continue
      }
      // Leave slivers of different depths in the frame and a pale edge
      // on the fractured side. The dark cavity is still the unlit bulb.
      cracks.push(
        [a,b,at(k-.21,.19),0x6f1713],[b,e,at(.83,.72),0x983125],[e,f,at(.71,.81),0x7d2018],
        [a,f,at(.12,.49),0x9c2a22],[at(.04,.04),at(k-.08,.77),at(.16,.18),0x4e2625],
        [centre,at(1,.08),at(.65,.39),0x8c5344],
        [at(.06,.91),centre,at(.15,.83),0xcab4a2],[centre,at(.55,0),at(.49,.08),0x797b75],
        [at(k+.15,.66),at(.98,.99),at(.77,.94),0xc77c68]
      )
    }
  }
  return data.lamps.fractures={revision,mask,cracks,centres}
}

function glassOrigin(data,h){
  // Some vans have two panes under one mask. Emit from the nearer one.
  const windows=data.asset?.windows||data.detailed.userData.windows
  let best=Infinity,centre
  if(windows)for(const {corners,bit} of windows){
    if(!(h.glass&1<<bit))continue
    const a=vector()
    for(const p of corners){a.x+=p[0];a.y+=p[1];a.z+=p[2]}
    a.multiplyScalar(1/corners.length)
    const d=(a.x-h.u)**2+(a.z-h.v)**2+(a.y-h.height)**2
    if(d<best){best=d;centre=a}
  }
  return centre
}

class Fragments{
  constructor(scene){
    const geometry=new T.BufferGeometry()
    const stream=()=>new T.BufferAttribute(new Float32Array(maxFaces*9),3).setUsage(T.DynamicDrawUsage)
    this.points=stream()
    this.colors=stream()
    geometry.setAttribute('position',this.points)
    geometry.setAttribute('color',this.colors)
    const material=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,depthWrite:true})
    this.mesh=new T.Mesh(geometry,material)
    this.mesh.frustumCulled=false
    this.mesh.visible=false
    this.mesh.name='Осколки фар и стёкол'
    scene.add(this.mesh)
    this.flying=[]
    this.plates=[]
    this.a=vector();this.b=vector();this.c=vector();this.d=vector()
  }
  face(a,b,c,hex){
    if(this.n+3>maxFaces*3)return
    const i=this.n,p=this.points,tint=paint(hex),u=this.colors
    p.setXYZ(i,a.x,a.y,a.z)
    p.setXYZ(i+1,b.x,b.y,b.z)
    p.setXYZ(i+2,c.x,c.y,c.z)
    u.setXYZ(i,tint.r,tint.g,tint.b)
    u.setXYZ(i+1,tint.r*.63,tint.g*.63,tint.b*.63)
    u.setXYZ(i+2,tint.r*.94,tint.g*.94,tint.b*.94)
    this.n+=3
  }
  scatter(c,data,h,local,pane,q,time){
    if(!local)return
    const u=Math.cos(h.yaw),v=Math.sin(h.yaw)
    const anchor=deckLocal(local.clone().applyQuaternion(data.body.quaternion).add(data.body.position),h)
    const x=h.x+u*anchor.x-v*anchor.z,z=h.z+v*anchor.x+u*anchor.z
    // Resolve the small slope of the local road plane once per broken
    // component. No map collision queries are needed for flying debris.
    const normal=deckLocal(vector(0,1,0),h)
    const slopeX=(v*normal.z-u*normal.x)/normal.y,slopeZ=-(u*normal.z+v*normal.x)/normal.y
    const side=pane&&h.glass<16,sign=Math.sign(side?local.x:local.z)||1
    const glassColor=pane||h.lamps<4,colors=glassColor?glass:red
    const dirX=sign*(side?u:-v),dirZ=sign*(side?v:u)
    const count=pane?(q?22:14):(q?13:8)
    let seed=((c.damageRevision||1)*347+(pane?h.glass*187:h.lamps*157))>>>0
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    for(let i=0;i<count;i++){
      const outward=(.65+random()*1.7)*(.64+h.energy*.79)
      const sweep=(random()-.5)*(pane?4.04:3.26),momentum=h.speed*(.18+random()*.29)
      const vx=dirX*outward+dirZ*sweep+v*momentum,vz=dirZ*outward-dirX*sweep-u*momentum
      const vy=.22+random()*(1.74+h.energy),offset=(random()-.5)*(pane?.6:.114)
      const px=x+dirX*.051+dirZ*offset,pz=z+dirZ*.051-dirX*offset
      const floor=h.ground+.029+slopeX*(px-h.x)+slopeZ*(pz-h.z)
      const climb=vx*slopeX+vz*slopeZ,relative=vy-climb
      const y=h.ground+anchor.y+random()*(pane?.21:.07)
      const hit=(relative+Math.sqrt(relative*relative+19.62*Math.max(.01,y-floor)))/9.81
      const piece={
        x:px,z:pz,y,vx,vz,vy,hit,floor,climb,
        start:time-h.age,life:hit+.36+random()*.58,color:colors[i%colors.length],
        size:(.017+random()*.032)*(pane?1.18:.81),angle:random()*6.28,spin:11+random()*14
      }
      if(this.flying.length>=(q?128:64))this.flying.shift()
      this.flying.push(piece)
    }
  }
  advance(time){
    let n=0
    for(const part of this.flying){
      const t=time-part.start
      if(t>=part.life)continue
      this.flying[n++]=part
      const down=Math.max(0,t-part.hit)
      const s=t-down+.3*Math.min(.24,down)
      const x=part.x+s*part.vx,z=part.z+s*part.vz
      const y=down?part.floor+s*part.climb+Math.max(0,down*(1.21-4.905*down)):part.y+t*(part.vy-4.905*t)
      const k=part.size*Math.min(1,(part.life-t)*4),a=part.angle+part.spin*s
      const u=Math.cos(a)*k,v=Math.sin(a)*k,lift=k*.68*Math.max(0,1-down*4)
      this.a.set(x-u,y,z-v)
      this.b.set(x+u,y+.22*lift,z+v)
      this.c.set(x+v*.54,y+lift,z-u*.54)
      this.d.set(x-v*.61,y,z+u*.61)
      this.face(this.a,this.b,this.c,part.color)
      this.face(this.b,this.a,this.d,lift&&u*.5>v?0xeedcd0:part.color)
    }
    this.flying.length=n
  }
  plate(data,cracks){
    if(!cracks.length)return
    data.body.updateWorldMatrix(true,false)
    const m=data.body.matrixWorld
    for(const [a,b,c,color] of cracks){
      this.face(this.a.copy(a).applyMatrix4(m),this.b.copy(b).applyMatrix4(m),this.c.copy(c).applyMatrix4(m),color)
    }
  }
  finish(){
    this.mesh.visible=this.n>0
    this.mesh.geometry.setDrawRange(0,this.n)
    if(!this.n)return
    for(const a of [this.points,this.colors]){
      a.clearUpdateRanges()
      a.addUpdateRange(0,this.n*3)
      a.needsUpdate=true
    }
  }
}

export function impactEffects(graphics,g,dt){
  let pool=graphics.impact
  const time=g.t??((pool?.time||0)+dt)
  if(pool){
    if(g.room||pool.player!==g.player||time<pool.time)pool.flying.length=0
    pool.n=0
    pool.plates.length=0
  }
  if(!g.room)for(const [car,model] of graphics.cars){
    const hits=car.breakage
    if(!hits&&!car.lightsOut)continue
    if(hits)car.breakage=null
    const camera=graphics.camera.position
    if((camera.x-car.x)**2+(camera.z-car.z)**2>(graphics.q?47:28)**2)continue
    const data=model.userData.vehicle
    if(!data||data.lod.getCurrentLevel()>0)continue
    if(!pool){
      pool=graphics.impact=new Fragments(graphics.scene)
      pool.n=0
    }
    const marks=lensMarks(data,car)
    if(hits)for(const h of hits)if(h.age<=.23){
      if(h.lamps)pool.scatter(car,data,h,marks.centres[Math.log2(h.lamps)],false,graphics.q,time)
      if(h.glass)pool.scatter(car,data,h,glassOrigin(data,h),true,graphics.q,time)
    }
    if(marks.cracks.length)pool.plates.push(data)
  }
  if(pool){
    pool.player=g.player
    pool.time=time
    pool.advance(time)
    for(const data of pool.plates)pool.plate(data,data.lamps.fractures.cracks)
    pool.finish()
  }
}
