import {isGun,weapons} from './activities.js'
import {rivalGuns} from './rival-arms.js'
import {rayBox,specs} from './destruction.js'
import {Frustum,Matrix4,Box3} from 'three'
import {npcLine} from './story/street.js'
import {gap,vehicleLength,vehicleWidth} from './life/math.js'

const bounds=new Box3(),view=new Frustum(),clip=new Matrix4()
// A head or shoulder can be visible even when the actor's chest projects
// below the frame. Reserve extra room for one step before the next draw.
export function inPicture(g,q,pad=.46){
  const c=g.graphics?.camera
  if(!c?.isPerspectiveCamera)return false
  view.setFromProjectionMatrix(clip.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
  const y=q.ground||0
  bounds.min.set(q.x-pad,y-.035,q.z-pad)
  bounds.max.set(q.x+pad,y+2.06,q.z+pad)
  return view.intersectsBox(bounds)
}

export function remark(g,n,event){
  if(!g.line||g.dialogue||g.subtitle?.end>g.t||g.nextRemark>g.t||!n||n.hp<=0||gap(n,g.player)>28)return
  let voice=(n.serial||0)%3
  if(event==='takeShelter'&&voice===1&&!n.refuge?.carRef)voice=n.serial%2?0:2
  const alt=event==='scuffle'||event==='newGroup'
  const line=npcLine(event,'m',voice+(alt&&Math.floor(g.t*53)%2?3:0))
  if(g.lastRemark===line.id)return
  g.nextRemark=g.t+4.96
  g.lastRemark=line.id
  g.line(n,line,'enemy')
}

// Only low cover where a standing actor can see over the same bonnet.
// Check every step between the actor and the position, not just the end.
export function lowCover(g,n,usable,shielding,clearView,arriving=false){
  const p=g.player
  let best=null,score=arriving?18.5:5.34
  for(const car of g.life.cars){
    if(car.fire||car.transit||car.bus||car.bike||Math.abs(car.speed)>.12||!car.parked&&!car.owned||
       Math.abs(car.x-n.x)>score+3||Math.abs(car.z-n.z)>score+3)continue
    const along=vehicleLength(car)*.5-.39,across=vehicleWidth(car)*.5+.64
    const u=Math.cos(car.yaw),v=Math.sin(car.yaw)
    for(const a of [-across,across])for(const b of [-along,along]){
      const q={x:car.x+u*a-v*b,z:car.z+v*a+u*b,carRef:car}
      const len=gap(n,q)
      if(len>=score||gap(q,p)<(arriving?7.43:4.4)||!usable(g,q,n,true))continue
      if(arriving&&(inPicture(g,q,.92)||g.life.people.some(a=>gap(a,q)<1.07)))continue
      if(g.enemies.some(e=>e!==n&&e.hp>0&&(gap(e,q)<1.11||e.refuge&&gap(e.refuge,q)<1.24)))continue
      if(shielding(g,p,q,true)?.car!==car||shielding(g,q,p,false)||!clearView(g,q,p))continue
      let ok=true
      for(let d=.43;!arriving&&d<len;d+=.43){
        if(!usable(g,{x:n.x+(q.x-n.x)*d/len,z:n.z+(q.z-n.z)*d/len},n,true)){ok=false;break}
      }
      if(ok){score=len;best=q}
    }
  }
  return best||streetCover(g,n,usable,shielding,clearView,arriving)
}

function stillCovered(g,o,q){
  if(!o.hp||!g.fixtures.objects.has(o.id))return false
  const p=g.player,d=gap(p,q)
  if(d<3.6)return false
  const a={x:p.x,y:1.409+(p.ground||0),z:p.z}
  const v={x:(q.x-p.x)/d,y:((q.ground||0)+.72-a.y)/d,z:(q.z-p.z)/d}
  if(rayBox(o,a,v,d)>=d-.2)return false
  v.y+=.61/d
  return rayBox(o,a,v,d)>=d
}

function streetCover(g,n,usable,shielding,clearView,arriving){
  let best=null,score=arriving?17.65:6.37
  const p=g.player
  for(const o of g.fixtures?.objects?.values()||[]){
    if(!o.hp||!['equipment','bench','fence','barrier'].includes(o.kind)||gap(n,o)>score+2)continue
    const width=specs[o.kind][1]
    const sign=(p.x-o.x)*o.sin-(p.z-o.z)*o.cos>0?1:-1
    const h=(width*.5+.593)*sign
    for(const offset of [0,.38,-.38]){
      const q={x:o.x+o.cos*offset-o.sin*h,z:o.z+o.sin*offset+o.cos*h,prop:o}
      const d=gap(n,q)
      if(d>score||gap(q,p)<(arriving?7.46:4.7)||!usable(g,q,n,true))continue
      if(arriving&&inPicture(g,q,.92)||g.life.people.some(a=>a.hp>0&&gap(a,q)<1.07))continue
      if(g.enemies.some(e=>e!==n&&e.hp>0&&(gap(e,q)<1.11||e.refuge&&gap(e.refuge,q)<1.24)))continue
      if(!stillCovered(g,o,q)||shielding(g,q,p,false)||!clearView(g,q,p))continue
      let free=true
      for(let a=.33;!arriving&&a<d;a+=.33){
        if(!usable(g,{x:n.x+(q.x-n.x)*a/d,z:n.z+(q.z-n.z)*a/d},n,true)){free=false;break}
      }
      if(free){best=q;score=d}
    }
  }
  return best
}

function advanceToCover(g,n,dt,usable){
  const goal=n.refuge,d=gap(n,goal)
  if(d<.13)return true
  const speed=n.reloading?1.87:3.26
  const f=Math.min(1,dt*speed/d)
  const q={x:n.x+(goal.x-n.x)*f,z:n.z+(goal.z-n.z)*f}
  if(!usable(g,q,n,true)||g.enemies.some(e=>e!==n&&e.hp>0&&gap(q,e)<.87)||
     g.life.people.some(e=>e.hp>0&&!e.inCar&&!e.hidden&&gap(q,e)<.56)){
    n.refuge=null;return false
  }
  Object.assign(n,q)
  n.speed=f*d/dt
  return true
}

export function opponentStep(g,n,dt,d,visible,usable,shielding,clearView){
  if(n.speaksUntil<g.t)n.speaking=false
  if(!isGun(n.weapon))return false
  if(n.reloading){
    n.loadProgress=Math.min(1,(g.t-n.changeAt)/n.reloadTime)
    if(n.loadProgress>=1){n.reloading=false;n.ammo=weapons[n.weapon].clip}
  }
  if(!visible||n.hitReaction>.055)n.burst=0
  if(visible){n.lastView=g.t;n.lost=false}
  else if(!n.lost&&g.t-n.lastView>1.91){
    n.lost=true
    remark(g,n,'outOfSight')
  }
  if(n.refuge){
    const {carRef:car,prop}=n.refuge
    const lost=prop?!stillCovered(g,prop,n.refuge):!car||car.fire||Math.abs(car.speed)>.14||
       !g.life.cars.includes(car)||shielding(g,g.player,n.refuge,true)?.car!==car
    if(!visible||d<4.2||d>23||g.t>n.stayUntil||lost)n.refuge=null
  }
  if(!n.refuge&&g.t>=n.scanAt&&d>5&&d<21&&visible){
    n.scanAt=g.t+1.38+.12*n.serial
    if(!g.enemies.some(e=>e!==n&&e.refuge&&e.hp>0)){
      n.refuge=lowCover(g,n,usable,shielding,clearView)
      if(n.refuge){
        n.stayUntil=g.t+5.4
        n.scanAt=n.stayUntil+3
        remark(g,n,'takeShelter')
      }
    }
  }
  const holding=!!n.refuge&&gap(n,n.refuge)<.14
  const duck=n.reloading||holding&&!n.trigger&&n.next-g.t>.81
  n.crouch=Math.min(1,Math.max(0,(n.crouch||0)+(duck?4.7:-5.5)*dt))
  n.focus=!n.reloading&&!duck
  if(n.hitReaction>.055)return true
  if(n.refuge)return advanceToCover(g,n,dt,usable)
  return !!n.reloading
}

export function consumeRound(g,n){
  const kit=rivalGuns[n.weapon]
  if(!kit)return
  if(!Number.isFinite(n.ammo)||--n.ammo>0){
    if(kit.burst&&(n.burst||0)+1<kit.burst){
      n.burst=(n.burst||0)+1
      n.next=g.t+kit.gap
    }else n.burst=0
    return
  }
  n.burst=0
  n.changeAt=g.t+.19
  n.reloading=true
  n.loadProgress=0
  n.reloadTime=kit.reload
  n.next=Math.max(n.next,n.changeAt+n.reloadTime+.4)
  remark(g,n,'refill')
}
