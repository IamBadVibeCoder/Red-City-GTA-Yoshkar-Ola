import {tourPose,tourHeading} from '../life/river-trip.js'
import {tourHost} from '../river-life.js'
import {riverSeat} from './river-seat.js'
import {fadeMaterial,band} from './visibility.js'
import {catamaran} from './berths.js'
import {Wall} from './masonry.js'
import {stepOver,pierLens} from './embark.js'
import * as T from 'three'
import {boatCourse,mooring} from '../boating.js'
import {surfaceY,spanClearance} from '../geo/water.js'
import {solveLimb} from './people.js'
import {Batch} from './mesh.js'
import library from './pedalo.json' with {type:'json'}

const {sin,cos,abs,min,max}=Math
const gear=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:27,specular:0x363933})
const distantMaterial=gear.clone()
fadeMaterial(distantMaterial,band(224,286))
const canvas=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:6,specular:0x282728})
const cache=new Map()
function part(name){
  if(cache.has(name))return cache.get(name)
  const pos=[],norm=[],col=[],idx=[],tint=new T.Color(),v=new T.Vector3()
  for(const [color,points,indices] of library[name]){
    const offset=pos.length/3
    tint.set(color)
    for(let i=0;i<points.length;i+=6){
      pos.push(points[i]*.001,points[i+2]*.001,-points[i+1]*.001)
      v.set(points[i+3],points[i+5],-points[i+4]).normalize()
      norm.push(v.x,v.y,v.z)
      col.push(tint.r,tint.g,tint.b)
    }
    for(const i of indices)idx.push(i+offset)
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(idx)
  for(const [k,a] of [['position',pos],['normal',norm],['color',col]])geo.setAttribute(k,new T.Float32BufferAttribute(a,3))
  geo.computeBoundingSphere()
  cache.set(name,geo)
  return geo
}
const base=new T.Object3D()
function createBoat(){
  const boat=new T.Group()
  const body=new T.Mesh(part('deck'),gear)
  const top=new T.Mesh(part('canopy'),canvas.clone())
  top.material.transparent=true;top.material.depthWrite=false;top.material.forceSinglePass=true
  const crank=new T.InstancedMesh(part('crank'),gear,2)
  const pedals=new T.InstancedMesh(part('pedal'),gear,4)
  const fin=new T.Mesh(part('fin'),gear)
  fin.position.set(0,.081,1.47)
  const tiller=new T.Mesh(part('tiller'),gear)
  tiller.position.set(0,.481,.16)
  const drum=new T.Mesh(part('drum'),gear)
  drum.position.set(0,.036,-1.278)
  boat.add(body,top,crank,pedals,fin,tiller,drum)
  crank.frustumCulled=pedals.frustumCulled=false
  boat.userData={body,top,crank,pedals,fin,tiller,drum}
  return boat
}
const toe=new T.Vector3(),hand=new T.Vector3(),grip=new T.Quaternion(),foot=new T.Quaternion()
const axis=new T.Vector3(1,0,0),contact=new T.Vector3()
function rider(rig,ship,b,t,seat=0,hero=false){
  const data=rig.userData,j=data.bones,root=j.torso,angle=b.crank,scale=data.rig.scale
  if(!data.vest){
    data.vest=new T.Mesh(part('vest'),gear)
    data.vest.userData.shared=true
    root.add(data.vest)
  }
  data.atHelm=true
  if(b.transfer)return stepOver(rig,ship,b)
  data.vest.visible=true
  rig.position.copy(ship.position)
  rig.quaternion.copy(ship.quaternion)
  const x=seat?.335:-.335
  root.position.set(x,.471+.171*scale.y+.004*sin(angle*2),.488).divide(scale)
  root.rotation.set(-.069+.016*cos(angle*2),-.024*b.helm+.021*sin(angle),.017*cos(angle),'XYZ')
  const guest=hero&&b.guest&&!b.change
  const glance=hero?(guest?.172+.564*Number(tourHost(b).speaksUntil>t):0):b.glance||0
  j.head.rotation.set(.081+.014*sin(t*1.83),-.38*b.helm+glance*(seat?1:-1),.016*cos(angle))
  for(const k of [-1,1]){
    const side=k===1?'R':'L'
    const h=k*.13
    foot.setFromAxisAngle(axis,.04-.158*k*sin(angle))
    // Both the sole marker and the pedal top rotate at the crank's angle.
    toe.set(x+k*.108,.356+h*cos(angle),-.128+h*sin(angle)).add(contact.set(0,.017,0).applyQuaternion(foot))
      .divide(scale).sub(contact.set(0,-.106,-.105).applyQuaternion(foot))
    solveLimb(root,j['thigh'+side],j['shin'+side],j['foot'+side],toe,foot,.107*k,1,-.38)
    const r=k===1
    grip.setFromAxisAngle(axis,seat&&!r?.714:r?.117:.034)
    if(seat&&!r)hand.set(.184,.667,.084).divide(scale)
    else{
      if(seat||!r)hand.set(seat?.672:-.672,.505,.306)
      else{
        const o=ship.userData.tiller
        hand.set(.008,.361,.061).applyQuaternion(o.quaternion).add(o.position)
        grip.premultiply(o.quaternion)
      }
      hand.divide(scale).sub(contact.set(0,-.071,-.011).applyQuaternion(grip))
    }
    solveLimb(root,j['arm'+side],j['fore'+side],j['hand'+side],hand,grip,.78*k,-.47,.85)
  }
  if(b.tour||b.returnSeat)riverSeat(rig,b,seat===0&&!hero,hero,t)
}
function buoy(){
  const b=new Batch()
  b.cylinder(0x791813,0,-.124,0,.314,.232,.317,12)
  b.cylinder(0xfdf6e4,0,.108,0,.319,.084,.307,12)
  b.cylinder(0xfe561e,0,.192,0,.307,.157,.171,12)
  b.cylinder(0xff8244,0,.349,0,.082,.697,.029,8)
  b.quad(0xff5322,[0,1.011,0],[.624,.87,.047],[.517,.628,.034],[0,.702,0])
  const m=new T.Mesh(b.geometry(),gear)
  return m
}
function poseBoat(ship,m,b,t,near,opacity=1){
  const {body,top,crank,pedals,fin,tiller,drum}=ship.userData
  body.castShadow=body.receiveShadow=near
  top.visible=true
  top.material.opacity=opacity
  crank.visible=pedals.visible=fin.visible=tiller.visible=drum.visible=near
  ship.visible=true
  const roll=.016*sin(t*1.899)+.006*cos(t*4.14)+(b?.yawSpeed||0)*.021
  ship.position.set(m.x,surfaceY+.018*sin(2.4*t)+.009*cos(t*.765),m.z)
  ship.rotation.set(.014*cos(t*2.33)-.0058*(b?.speed||0),-m.yaw,roll,'YXZ')
  if(near){
    const theta=b?.crank||0
    fin.rotation.y=(b?.helm||0)*.44
    tiller.rotation.z=-(b?.helm||0)*.143
    drum.rotation.x=-theta*2.15
    let i=0,j=0
    for(const row of [-1,1]){
      base.position.set(row*.335,.356,-.128)
      base.rotation.set(theta,0,0)
      base.updateMatrix();crank.setMatrixAt(i++,base.matrix)
      for(const k of [-1,1]){
        base.position.set(row*.335+k*.108,.356+.13*k*cos(theta),-.128+.13*k*sin(theta))
        base.rotation.set(.04-.158*k*sin(theta),0,0)
        base.updateMatrix();pedals.setMatrixAt(j++,base.matrix)
      }
    }
    crank.instanceMatrix.needsUpdate=pedals.instanceMatrix.needsUpdate=true
  }
}
const mark=new T.Vector3()
export class Pedalo{
  constructor(scene,world){this.scene=scene;this.world=world;this.visitors=[];this.parties=[]}
  tourists(g,view,dt){
    for(const entry of this.parties)if(entry)entry.root.visible=false
    if(!g.boats||g.room)return
    for(const b of g.boats){
      const range=(b.x-g.player.x)**2+(b.z-g.player.z)**2
      if(!b.active||range>307**2)continue
      const ball=view.actorBounds
      ball.center.set(b.x,surfaceY+.84,b.z);ball.radius=2.52
      const taken=b===g.player.boat
      if(!taken&&!view.box.intersectsSphere(ball))continue
      const key=b.i+(b.crew.length===1?3:0)
      let entry=this.parties[key]
      if(!entry){
        const root=new T.Group(),hull=new Batch()
        catamaran(new Wall(hull,0,-11.388,0),0,false,true)
        for(let i=0;i<b.crew.length;i++){
          const x=i?-.335:.335
          hull.box(0xd16427,x,surfaceY+.82,-.513,.359,.441,.288)
          hull.box(0x653f33,x,surfaceY+1.182,-.439,.207,.31,.221)
        }
        const geom=hull.geometry()
        geom.translate(0,-surfaceY,0);geom.rotateY(Math.PI)
        const distant=new T.Mesh(geom,distantMaterial)
        root.add(distant)
        this.scene.add(root)
        entry=this.parties[key]={root,distant,rigs:[]}
      }
      this.visitors[b.i]=entry
      const {root,distant,rigs}=entry
      root.visible=true
      const close=range<(view.q?52:39)**2
      distant.visible=!close
      const t=g.t+3.71*b.i
      if(entry.ship)entry.ship.visible=close&&!taken
      for(const row of rigs)row.rig.visible=close
      if(!close){
        distant.position.set(b.x,surfaceY+.018*sin(2.4*t),b.z)
        distant.rotation.set(.014*cos(t*2.33)-.0058*b.speed,-b.yaw,.017*sin(t*1.899),'YXZ')
        continue
      }
      if(!entry.ship){
        entry.ship=createBoat();entry.ship.visible=!taken;root.add(entry.ship)
        for(const variant of b.crew){
          const n={variant,hp:100,seatLOD:2,seed:.3+variant/41,speed:0,handrail:true,seated:.47}
          const rig=view.cast.create(n)
          root.add(rig);rigs.push({n,rig})
        }
      }
      const ship=taken?this.model:entry.ship
      if(!taken)poseBoat(ship,b,b,t,true)
      for(let j=0;j<rigs.length;j++){
        const {n,rig}=rigs[j]
        const chat=!taken&&b.crew.length>1&&sin(t*.541-j*.61)>.59
        const host=j===0?tourHost(b):null
        n.seatLOD=range<6**2?0:range<14**2?1:2
        n.x=b.x;n.z=b.z;n.yaw=b.yaw
        n.speaking=host?.speaksUntil>g.t||chat&&!b.alert&&sin(t*1.9)*(j?-1:1)>0
        n.speechClip=host?.speaksUntil>g.t?host.speechClip:null
        view.cast.pose(rig,n,t,dt,0)
        const dx=g.player.x-b.x,dz=b.z-g.player.z
        const a=Math.atan2(dx,dz)-b.yaw
        const look=taken?(j?.578:n.speaking?.897:.186+.237*sin(.7*t)):b.alert?max(-.92,min(.92,Math.atan2(sin(a),cos(a))))*(j?-1:1):chat?.98:.135*sin(.79*t+j)
        const elapsed=min(.52,max(dt,g.t-(n.lookTime??g.t)))
        n.lookTime=g.t
        n.look=(n.look||0)+(look-(n.look||0))*(1-Math.exp(-elapsed*5.61))
        b.glance=n.look
        rider(rig,ship,b,t,j)
        rig.userData.rig.castShadow=range<18**2
      }
    }
  }
  update(g){
    const p=g.player,b=p.boat,m=b||mooring
    // The rentable boat remains tied to the pontoon throughout a
    // separate tour. One live hull is used for both tourist and hero.
    const extra=b?.tour&&!g.room&&(p.x-mooring.x)**2+(p.z-mooring.z)**2<256**2
    if(extra){
      if(!this.docked){
        this.docked=createBoat()
        this.scene.add(this.docked)
      }
      poseBoat(this.docked,mooring,null,g.t,(p.x-mooring.x)**2+(p.z-mooring.z)**2<42**2)
    }else if(this.docked)this.docked.visible=false
    const visible=!g.room&&(b||this.world.sites.pier&&(p.x-m.x)**2+(p.z-m.z)**2<256**2)
    if(!visible){
      if(this.model)this.model.visible=false
      if(this.marks)this.marks.visible=false
      return
    }
    if(!this.model){
      this.model=createBoat()
      this.scene.add(this.model)
    }
    const ship=this.model,t=g.t+(b?.tour?3.71*b.i:0)
    poseBoat(ship,m,b,t,!!b||(p.x-m.x)**2+(p.z-m.z)**2<42**2,b?this.canopyOpacity??1:1)
    if(!this.marks&&b?.race){
      this.marks=new T.Group()
      const m=buoy()
      for(const q of boatCourse)this.marks.add(m.clone())
      this.scene.add(this.marks)
    }
    if(this.marks){
      this.marks.visible=!!b?.race
      if(b?.race)for(let i=0;i<boatCourse.length;i++){
        const q=boatCourse[i],m=this.marks.children[i]
        m.visible=i>=b.race.gate
        m.position.set(q.x,surfaceY+.047*sin(t*2.34+i*2.14),q.z)
        m.rotation.set(.081*sin(t*2.19+i),.19+.23*sin(t*2.45+i),.096*cos(t*1.55+i))
      }
    }
  }
  fit(rig,p,t){
    if(p.boat){
      const b=p.boat,o=b.change
      const passenger=b.guest||o?.mode==='swap'&&o.age<o.duration*.54
      return rider(rig,this.model,b,t,passenger?1:0,true)
    }
    if(rig.userData.atHelm){
      rig.rotation.set(0,-p.yaw,0)
      rig.userData.vest.visible=false
      rig.userData.atHelm=false
    }
  }
  lens(g,cam,wide){
    const p=g.player,b=p.boat,y=b.change?tourHeading(b):g.cameraYaw,u=sin(y),v=-cos(y)
    const look=max(-.44,min(.816,g.pitch))
    this.canopyOpacity=1
    if(b.transfer)return pierLens(g,cam,wide)
    const eye=()=>{
      const c=cos(b.yaw),s=sin(b.yaw)
      const dx=b.guest?.335:-.335
      cam.position.set(p.x+dx*c-.242*s,surfaceY+1.267+.017*sin(2.4*g.t),p.z+dx*s+.242*c)
      cam.lookAt(cam.position.x+u,cam.position.y-Math.tan(look),cam.position.z+v)
      cam.fov=64/Math.pow(wide,.47)
      return 2
    }
    if(b.inside)return eye()
    const q=b.change&&tourPose(b)
    const close=q&&!q.swap?1-q.blend:0
    let distance=5.56-1.716*close,headroom=spanClearance(g.world,p.x,p.z,.125)
    const height=surfaceY+.946-.571*close
    for(let d=.33;d<distance;d+=.22){
      const x=p.x-u*d,z=p.z-v*d
      const ceiling=spanClearance(g.world,x,z,.13)
      if(ceiling<1.17||!g.world.submerged(x,z)&&g.world.riverBank(x,z)>height+d*Math.tan(look)-.19){
        distance=max(.3,d-.25);break
      }
      headroom=min(headroom,ceiling)
    }
    if(distance<1.88)return eye()
    const camY=max(surfaceY+.29,min(height+max(.056,look)*distance,surfaceY+headroom-.185))
    cam.position.set(p.x-u*distance,camY,p.z-v*distance)
    mark.set(p.x+u*.88,height-.263*look,p.z+v*.88)
    cam.lookAt(mark)
    this.canopyOpacity=1-.833*min(1,max(0,(camY-surfaceY-2.172)/1.44))
    if(q)this.canopyOpacity=min(this.canopyOpacity,.53)
    cam.fov=51/Math.pow(wide,.34)
    return distance
  }
}
