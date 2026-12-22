import {weapons} from './activities.js'
import {scenery,throughCar,throughTrain} from './ballistics.js'
import {hurtCar} from './vehicles/index.js'
import {clamp} from './render/mesh.js'

const step=1/40,ticks=68,radius=7.6
function spawn(g){
  const p=g.player,yaw=g.cameraYaw
  const lift=clamp(.24-(g.pitch||0),-.9,.53),speed=15.3*Math.cos(lift)
  return {x:p.x,y:(p.ground||0)+(p.y||0)+1.49,z:p.z,
    dx:speed*Math.sin(yaw),dy:15.3*Math.sin(lift),dz:-speed*Math.cos(yaw),
    ground:p.ground||0,age:0,carry:0}
}

// The sight and the live projectile share the same fixed-size simulation.
// Sample short segments so railings, shop windows and vehicle skins stop it.
function advance(g,b){
  b.age++
  if(b.rest)return
  b.dy-=13*step
  const x=b.x+b.dx*step,z=b.z+b.dz*step,y=b.y+b.dy*step
  const ground=g.world.floor(x,z,b.ground)
  const floor=ground<=b.y+.07&&y<ground+.056
  const nextY=floor?ground+.056:y
  const length=Math.hypot(x-b.x,z-b.z,nextY-b.y)||.00001
  const dir={x:(x-b.x)/length,y:(nextY-b.y)/length,z:(z-b.z)/length}
  let blocked=g.world.solid(x,nextY,z)||scenery(g.world,b,dir,length)<length||
    throughTrain(g.life,b,dir,length)<length||g.fixtures.trace(b,dir,length)
  if(!blocked)for(const car of g.life.cars){
    if(Math.abs(car.x-x)>9||Math.abs(car.z-z)>9)continue
    if(throughCar(b,dir,car,length)<length){blocked=true;break}
  }
  if(blocked){
    b.dx*=-.29;b.dz*=-.29;b.dy*=-.21
    if(b.y<b.ground+.13&&Math.hypot(b.dx,b.dz)<.5)b.rest=true
    return
  }
  b.x=x;b.y=nextY;b.z=z;b.ground=ground
  if(nextY< -2.4&&g.world.wet?.(x,z)){
    b.wet=b.rest=true
  }else if(floor){
    b.dx*=.43;b.dz*=.43;b.dy=Math.abs(b.dy)*.26
    if(b.dy<.72&&Math.hypot(b.dx,b.dz)<.92)b.rest=true
  }
}
export function trajectory(g){
  const b=spawn(g),dots=[]
  for(let i=1;i<=ticks;i++){
    advance(g,b)
    if(i%4===0||b.rest)dots.push({x:b.x,y:b.y,z:b.z})
    if(b.rest)break
  }
  return dots
}
export function toss(g){
  const p=g.player
  p.yaw=g.cameraYaw;p.trigger=.35
  g.throwHeld=true
  g.nextShot=g.t+weapons[9].delay
  g.missiles.push(spawn(g))
  g.sound.fx('toss')
  g.clip[9]--
  if(g.rounds[9])g.reload()
  else g.emptyHandAt=g.t+.36
}
function impact(g,b,n,height){
  const dx=n.x-b.x,dy=(n.ground||0)+height-b.y,dz=n.z-b.z
  const d=Math.hypot(dx,dy,dz)
  if(!(d<radius))return 0
  const scale=1/Math.max(.001,d)
  const dir={x:dx*scale,y:dy*scale,z:dz*scale}
  if(scenery(g.world,b,dir,d)<d||throughTrain(g.life,b,dir,d)<d)return 0
  for(const car of g.life.cars){
    if(car===n||car===n.car||car===n.passenger)continue
    if(Math.abs(car.x-b.x)>d+9||Math.abs(car.z-b.z)>d+9)continue
    if(throughCar(b,dir,car,d)<d)return 0
  }
  return Math.round(weapons[9].damage*Math.min(1,(radius-d)/(radius-1.6)))
}
function explode(g,b,hurt){
  g.blasts.push({...b,start:g.t})
  g.sound.fx(b.wet?'crash':'blast')
  if(b.wet)return
  g.life.gunfire?.(b)
  if(!g.enemies.length)g.life.report('shot',g.player,2)
  const self=impact(g,b,g.player,.85)
  if(self)g.damage(self*((g.player.car||g.player.passenger)?.55:1))
  const hit=new Set()
  for(const list of [g.enemies,g.life.people]){
    for(const n of list){
      if(n===g.player||n.hidden||n.inCar||n.hp<=0||hit.has(n))continue
      const value=impact(g,b,n,.81)
      if(value){hit.add(n);hurt(g,n,value,9,b)}
    }
  }
  for(const c of g.life.cars){
    const value=impact(g,b,c,.72)
    if(!value)continue
    hurtCar(c,b.x,b.z,value*.74,'shot',(c.ground||0)+.72)
    if(c.police)g.life.report('hit',c,3,true)
  }
  for(const o of g.fixtures.objects.values()){
    if(o.hp<=0||Math.abs(o.x-b.x)>radius||Math.abs(o.z-b.z)>radius)continue
    const value=impact(g,b,o,.55)
    if(value)g.fixtures.damage(o,value,{x:o.x-b.x,z:o.z-b.z})
  }
}
export function tickThrows(g,dt,hurt){
  if(g.emptyHandAt&&g.t>=g.emptyHandAt){
    g.emptyHandAt=0
    if(g.weapon===9&&!g.clip[9]&&!g.rounds[9]){
      g.weapon=0;g.aiming=g.lockAim=false
    }
  }
  for(let i=g.missiles.length-1;i>=0;i--){
    const b=g.missiles[i]
    b.carry+=dt
    while(b.carry+1e-8>=step&&b.age<ticks){
      advance(g,b)
      b.carry-=step
    }
    if(b.age>=ticks){
      g.missiles.splice(i,1)
      explode(g,b,hurt)
    }
  }
  while(g.blasts.length&&g.t-g.blasts[0].start>1.16)g.blasts.shift()
}
