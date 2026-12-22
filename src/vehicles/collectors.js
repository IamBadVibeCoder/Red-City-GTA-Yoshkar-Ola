import * as T from 'three'
import {serviceWorld} from '../life/transit.js'
import {deckLocal} from './deck.js'
import {contactWire,contactHeight,wireProfile,poleReach as reach,shoeHeight as shoe} from './wires.js'

// The roof pivot and cable reel are baked into the original Blender
// model. The six tubes above each pivot move together in one GPU buffer.
const {abs,sin,cos,min,max,sqrt}=Math
function locate(line,at){
  const sections=line.sections
  let lo=0,hi=sections.length
  while(lo+1<hi){
    const mid=(lo+hi)>>1
    if(sections[mid].start<=at)lo=mid
    else hi=mid
  }
  return lo
}

// For a manually driven trolley the contact pair belongs to the traction
// simulation. Keep all visual easing local to the mesh so a parked or
// restored vehicle needs neither a route cursor nor a renderer-owned world.
function drivenTip(car,side,pivot,tip,dt,rest){
  const pair=car.wireContact?.tips
  const q=pair?.[0]&&pair[1]?pair[side>0?1:0]:null
  const live=!!q,raise=car.wireRaise||0
  // A branch change can skip the disconnected pose between rendered frames.
  const switched=live&&tip.live&&raise>(tip.raise||0)
  if(tip.x!=null&&(switched||live!==(tip.live??Number.isFinite(tip.score)))){
    const x=tip.x-pivot.x,y=tip.y-pivot.y,z=tip.z-pivot.z
    tip.move={x,y,z,u:tip.u,v:tip.v,w:tip.w,length:Math.hypot(x,y,z),switched,t:0}
  }
  tip.live=live
  tip.raise=raise
  tip.line=null
  tip.x=q?.x??rest?.x??side*.321
  tip.y=q?.y??rest?.y??pivot.y+.168
  tip.z=q?.z??rest?.z??pivot.z+6.299
  tip.u=q?.u??0;tip.v=q?.v??1;tip.w=q?.w??0
  tip.wireX=q?.wireX;tip.wireZ=q?.wireZ;tip.rise=q?.rise
  tip.score=q?.score??Infinity
  const a=tip.move
  if(a){
    a.t=min(1,a.t+dt/(live?.85:1.3))
    if(a.t===1)tip.move=null
    else{
      // Rotate the shaft about its pivot, allowing only the small change
      // in extension between an overhead contact and the roof cradle.
      const t=a.t*a.t*(3-2*a.t),k=1-t
      const x=tip.x-pivot.x,y=tip.y-pivot.y,z=tip.z-pivot.z
      const length=a.length*k+Math.hypot(x,y,z)*t
      // Dip below the other conductor while switching branches.
      const dx=a.x*k+x*t,dy=a.y*k+y*t-(a.switched?1.12*t*k:0),dz=a.z*k+z*t
      const scale=sqrt(max(0,length*length-dy*dy))/(Math.hypot(dx,dz)||1)
      tip.x=pivot.x+dx*scale;tip.y=pivot.y+dy;tip.z=pivot.z+dz*scale
      // The shoe has no front or back. Take the short rotation, even
      // when the map polyline points against the trolley's local axis.
      const m=a.u*tip.u+a.v*tip.v+a.w*tip.w<0?-k:k
      const u=a.u*m+tip.u*t,v=a.v*m+tip.v*t,w=a.w*m+tip.w*t
      const len=Math.hypot(u,v,w)||1
      tip.u=u/len;tip.v=v/len;tip.w=w/len
    }
  }
  tip.pending=!!tip.move
  return tip
}

export function collectorTip(world,car,side,pivot,tip={},dt=0,rest){
  if(car.seized)return drivenTip(car,side,pivot,tip,dt,rest)
  const {line,at,yaw}=car
  const u=sin(yaw),v=cos(yaw)
  const base=(car.ground||0)+.015
  const y=contactHeight-shoe-base
  tip.x=side*.338;tip.y=y;tip.z=5.71
  tip.u=tip.w=0;tip.v=1;tip.score=Infinity;tip.pending=false
  if(!world||!line?.sections?.length||!Number.isFinite(at))return tip
  const level=car.grade||car.crossfall?deckLocal({x:pivot.x,y:pivot.y,z:pivot.z},car):pivot
  const cx=car.x+level.x*v-level.z*u,cz=car.z+level.x*u+level.z*v
  const vertical=y-level.y
  const guess=(at+line.length-5.71)%line.length
  const centre=locate(line,guess),size=line.sections.length
  const slot=side>0?1:0
  let first=centre,from=line.sections[centre].start-guess
  let taken=1
  while(from> -10.5&&taken<min(size,8)){
    first=(first+size-1)%size
    from-=line.sections[first].len
    ++taken
  }
  const moving=dt>0&&tip.line===line&&abs(car.x-tip.cx)+abs(car.z-tip.cz)<3.68
  let arc=0,target=-1,previousArc=0,nearest=Infinity,chosen=0
  function select(a,dx,dz,dy,t,length){
    tip.wireX=a.x+dx*t
    tip.wireZ=a.z+dz*t
    tip.rise=(a.h||0)+dy*t
    tip.y=y+tip.rise
    tip.x=(tip.wireX-car.x)*v+(tip.wireZ-car.z)*u
    tip.z=(tip.wireZ-car.z)*v-(tip.wireX-car.x)*u
    tip.u=(dx*v+dz*u)/length
    tip.v=(dz*v-dx*u)/length
    tip.w=dy/length
    if(car.grade||car.crossfall){
      deckLocal(tip,car,true)
      const dir=deckLocal({x:tip.u,y:tip.w,z:tip.v},car,true)
      tip.u=dir.x;tip.v=dir.z;tip.w=dir.y
    }
  }
  // Intersect a sphere centred on the rotating roof joint with the
  // actual contact wire. Its first root follows the incoming line even
  // when the road below has already turned through ninety degrees.
  function candidate(a,b,start,span){
    const dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz
    if(l2<.00001)return
    const dy=(b.h||0)-(a.h||0)
    const length=sqrt(l2),base=arc
    arc+=length
    if(target>=0){
      if(target>=base&&target<=arc)select(a,dx,dz,dy,(target-base)/length,length)
      return
    }
    if(moving){
      const x=a.x-tip.previousX,z=a.z-tip.previousZ
      const t=max(0,min(1,-(x*dx+z*dz)/l2))
      const d=(x+dx*t)**2+(z+dz*t)**2
      if(d<nearest){
        nearest=d
        previousArc=base+t*length
      }
    }
    const px=a.x-cx,pz=a.z-cz,py=vertical+(a.h||0)
    const projection=px*dx+pz*dz+py*dy
    const squared=l2+dy*dy
    const disc=projection**2-squared*(px*px+pz*pz+py*py-reach**2)
    const t=max(0,min(1,(-projection-sqrt(max(0,disc)))/squared))
    const x=px+dx*t,z=pz+dz*t
    const right=x*v+z*u,back=z*v-x*u
    if(back< -6.5||back>9.2||abs(right)>6.48)return
    const drift=abs(start+span*t)
    const error=abs(sqrt(x*x+z*z+(py+dy*t)**2)-reach)
    const cost=error*5+drift*.066+abs(right)*.025
    if(cost>=tip.score)return
    tip.score=cost
    chosen=base+t*length
    select(a,dx,dz,dy,t,length)
  }
  function sectionSpan(a,b,start,span){
    const path=wireProfile(world,a,b)
    if(!path)return candidate(a,b,start,span)
    const step=span/(path.length-1)
    for(let i=1;i<path.length;i++)candidate(path[i-1],path[i],start+step*(i-1),step)
  }
  function follow(){
    let previous,d=from
    arc=0
    for(let i=0;i<min(size,18)&&d<11;i++){
      const section=line.sections[(first+i)%size]
      const edge=contactWire(world,section,slot)
      if(!edge)break
      if(previous){
        const dist=(previous.x-edge.a.x)**2+(previous.z-edge.a.z)**2
        if(dist>.025**2&&dist<=9**2)sectionSpan(previous,edge.a,d,0)
      }
      sectionSpan(edge.a,edge.b,d,section.len)
      d+=section.len
      previous=edge.b
    }
  }
  follow()
  if(!Number.isFinite(tip.score)){tip.line=null;return tip}
  // A junction can offer several valid roots. Limit the shoe's actual
  // travel along that polyline rather than interpolating through air.
  const limit=dt*max(9.4,abs(car.speed||0)*2.21)
  if(moving&&nearest<.11**2&&abs(chosen-previousArc)>limit){
    tip.pending=true
    target=previousArc+Math.sign(chosen-previousArc)*limit
    follow()
  }
  tip.previousX=tip.wireX;tip.previousZ=tip.wireZ
  tip.cx=car.x;tip.cz=car.z;tip.line=line
  return tip
}

const paint=[0x47535d,0x243241,0x18303e,0x84775f,0x162127,0x111921]
const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
const rings=[1,0,0,1,-1,0,0,-1]
export function makeCollectors(close,roadside){
  const count=paint.length*2
  const shape=new T.BufferGeometry()
  const color=new Float32Array(count*8*3),indices=[]
  const pos=new T.BufferAttribute(new Float32Array(color.length),3)
  pos.setUsage(T.DynamicDrawUsage)
  for(let part=0;part<count;part++){
    const tint=new T.Color(paint[part%paint.length])
    for(let i=0;i<8;i++)tint.toArray(color,(part*8+i)*3)
    for(let j=0;j<4;j++){
      const a=part*8+j,b=part*8+(j+1)%4
      indices.push(a,b,b+4,a,b+4,a+4)
    }
  }
  shape.setIndex(indices)
  shape.setAttribute('position',pos)
  shape.setAttribute('color',new T.BufferAttribute(color,3))
  shape.boundingSphere=new T.Sphere(new T.Vector3(0,3.8,2.4),8.8)
  for(const node of [close,roadside])node.add(new T.Mesh(shape,material))
  return {shape,pos,tips:[{},{}],pivots:[new T.Vector3(),new T.Vector3()]}
}

function bar(array,i,a,b,r){
  const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z
  const horizontal=sqrt(x*x+z*z)||.00001
  const len=sqrt(horizontal*horizontal+y*y)
  const ux=-z/horizontal,uz=x/horizontal
  const wx=y*uz/len,wy=-horizontal/len,wz=-y*ux/len
  for(let k=0;k<8;k++){
    const u=rings[(k*2)%8]*r,v=rings[(k*2+1)%8]*r
    const point=k<4?a:b
    array[i++]=point.x+ux*u+wx*v
    array[i++]=point.y+wy*v
    array[i++]=point.z+uz*u+wz*v
  }
  return i
}
const reel=new T.Vector3(),contact=new T.Vector3(),sleeve=new T.Vector3(),rest=new T.Vector3()
const a=new T.Vector3(),b=new T.Vector3(),loop=new T.Vector3()
function samePair(c,car){
  if(!car.seized)return true
  const pair=car.wireContact?.tips
  if(!pair?.[0]||!pair[1])return !c.tips[0].live
  if(c.tips[0].raise!==(car.wireRaise||0))return false
  for(let k=0;k<2;k++){
    const p=c.tips[k],q=pair[k]
    if(!p.live||p.x!==q.x||p.y!==q.y||p.z!==q.z||p.u!==q.u||p.v!==q.v||p.w!==q.w)return false
  }
  return true
}
export function poseCollectors(data,car,detailed,dt){
  const c=data.collectors
  const {body}=data
  // A stopped trolley can be in view for many seconds. Avoid a buffer
  // upload while the doors are moving but the suspension is at rest.
  const pitch=detailed?body.rotation.x:0,lean=detailed?body.rotation.z:0
  const height=detailed?body.position.y:0
  if(!c.tips[0].pending&&!c.tips[1].pending&&c.seized===car.seized&&c.x===car.x&&c.z===car.z&&c.yaw===car.yaw&&c.h===height&&
     abs(c.pitch-pitch)+abs(c.lean-lean)<.00014&&samePair(c,car))return
  c.seized=car.seized
  c.x=car.x;c.z=car.z;c.yaw=car.yaw;c.pitch=pitch;c.lean=lean;c.h=height
  const world=serviceWorld(car)
  let index=0
  for(let k=0;k<2;k++){
    const side=k?1:-1
    const pivot=c.pivots[k].set(side*.264,3.22,-.58)
    reel.set(side*.375,1.49,6.027)
    if(car.seized)rest.set(side*.321,3.388,5.719)
    if(detailed){
      pivot.applyQuaternion(body.quaternion).add(body.position)
      reel.applyQuaternion(body.quaternion).add(body.position)
      if(car.seized)rest.applyQuaternion(body.quaternion).add(body.position)
    }
    const tip=collectorTip(world,car,side,pivot,c.tips[k],dt,rest)
    contact.set(tip.x,tip.y,tip.z)
    sleeve.lerpVectors(pivot,contact,.13)
    loop.lerpVectors(pivot,contact,.984)
    a.set(tip.x-.217*tip.u,tip.y-.217*tip.w,tip.z-.217*tip.v)
    b.set(tip.x+.217*tip.u,tip.y+.217*tip.w,tip.z+.217*tip.v)
    const p=c.pos.array
    index=bar(p,index,pivot,contact,.038)
    index=bar(p,index,pivot,sleeve,.063)
    index=bar(p,index,loop,contact,.064)
    index=bar(p,index,a,b,shoe)
    index=bar(p,index,reel,loop,.013)
    a.lerpVectors(reel,loop,.102)
    index=bar(p,index,reel,a,.029)
  }
  c.pos.needsUpdate=true
}
