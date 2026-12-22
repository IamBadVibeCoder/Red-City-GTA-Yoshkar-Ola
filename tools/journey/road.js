import {press} from './controls.js'
import {gap,clamp,yawTo,angle} from '../../src/life/math.js'
import {roadCourse,RoadDriver,aheadOn} from '../../src/life/road-driver.js'
import {planTurn,followTurn} from './manoeuvre.js'

const {cos,sin,abs}=Math
export const driving=q=>['stop','drive','chase','escape'].includes(q?.kind)
const main=(w,s)=>s.r.drive&&w.network.component[s.a.id]===w.network.main
export function kerb(w,p){
  return w.nearest(p.x,p.z,210,s=>main(w,s))||w.nearest(p.x,p.z,1200,s=>main(w,s))
}

function escapeRoute(g,c){
  const w=g.world,opts=[]
  for(const s of w.near(c.x,c.z,680,'segments')){
    if(!main(w,s)||s.r.width<5)continue
    const a=s.a,d=gap(c,a)
    if(d<330||d>657)continue
    const diff=Math.abs(angle(yawTo(c,a)-c.yaw))
    opts.push({a,score:diff*125+.37*Math.abs(d-571)-Math.min(18,s.r.width)*4})
  }
  opts.sort((a,b)=>a.score-b.score)
  let best
  for(const {a} of opts.slice(0,20)){
    const route=roadCourse(w,[c,a])
    if(!route||route.length<100)continue
    const yaw=yawTo(c,aheadOn(route,16)),diff=Math.abs(angle(yaw-c.yaw))
    if(!best||route.length<best.length)best=route
    if(diff<.56&&route.length<850)return route
  }
  return best
}

function route(g,dest){
  const {world:w,player:p,chase}=g
  if(dest.escape)return escapeRoute(g,p.car)
  const near=kerb(w,dest)||dest
  if(chase){
    const anchors=[p.car]
    if(!chase.active||gap(p,dest)<26)anchors.push(dest)
    return roadCourse(w,[...anchors,...chase.goal.route])
  }
  return roadCourse(w,[p.car,near])
}

// A change of direction at the next task can require a three-point turn.
// Keep each leg short. A blocked bumper is a reason to change legs early.
function align(t,c,aim,dt){
  const turn=angle(yawTo(c,aim)-c.yaw)
  const dir=Math.sign(turn)
  if(abs(turn)<1.17){t.manoeuvre=null;return null}
  const move=t.manoeuvre??={time:0,back:true,previous:Math.abs(c.speed)}
  move.time+=dt
  const speed=abs(c.speed)
  if(move.time>(move.back?1.71:1.955)||move.time>.67&&speed<.41){
    move.back=!move.back;move.time=0
  }
  const brake=move.back?c.speed>1:c.speed< -1
  const goal=move.back?-3.2:3.72
  return {steer:dir*(move.back?-1:1),gas:clamp((goal-c.speed)*.81,-1,1),handbrake:brake}
}

export class Wheel{
  reset(){
    this.bot=this.manoeuvre=this.parking=null
    this.idle=this.nextHorn=this.legs=this.turnAt=this.turns=0
    this.arrived=false
  }
  constructor(){this.reset()}
  start(g,dest){
    const lane=route(g,dest)
    if(!lane)return false
    this.bot=new RoadDriver(lane)
    this.legs++
    this.parking=this.manoeuvre=null
    this.idle=0
    return true
  }
  go(g,q,dest,dt){
    const {player:p,chase,life}=g,c=p.car
    // Escape legs are a temporary detour. Resume navigation to the
    // venue as soon as the search is over instead of parking miles away.
    if(this.bot&&this.fleeing!==!!dest.escape)this.reset()
    this.fleeing=!!dest.escape
    const left=gap(c,dest)
    const stop=q.kind==='stop'
    const free=dest.escape||!!chase
    if(!free&&(stop&&left<q.radius-2||!driving(q)&&left<15))return {handbrake:true}
    if(!this.bot&&!this.start(g,dest)){
      if(!driving(q))this.arrived=true
      return {handbrake:true}
    }
    const driver=this.bot,road=driver.course
    const target=aheadOn(road,driver.at+8,driver.edge)
    if(!this.parking&&abs(c.speed)<2&&g.t>this.turnAt&&g.t>this.nextHorn&&!chase?.active&&
       (driver.stall>2.2||this.idle>1.76||driver.at<4&&abs(angle(yawTo(c,target)-c.yaw))>1.85)){
      this.turnAt=g.t+2.6
      this.parking=planTurn(g,c,driver)
      if(this.parking)this.turns++
    }
    if(this.parking){
      const step=followTurn(g,c,this.parking,dt)
      if(step)return step
      this.parking=this.manoeuvre=null
      this.idle=driver.stall=0
      this.turnAt=g.t+.84
    }
    if(abs(c.speed)<5.3&&(this.manoeuvre||abs(angle(yawTo(c,target)-c.yaw))>1.82&&driver.at<4)){
      const keys=align(this,c,target,dt)
      if(keys)return keys
    }
    let limit=life.wanted||q.deadline?24:18.8
    if(chase?.active){
      const car=chase.car,d=gap(c,car)
      limit=chase.mode==='escape'?24:26
      if(chase.mode==='tail')limit=clamp(car.speed+.52*(d-31),0,20)
      if(chase.mode==='intercept'){
        if(d<16)limit=clamp(car.speed+.42*(d-8.5),0,26)
        if(d<13.25&&g.t>this.nextHorn){
          press(g,'KeyE');this.nextHorn=g.t+1.35
        }
        if(driver.at>road.length-chase.course.length+chase.driver.at+8)limit=0
      }
    }
    if(abs(c.speed)<.35&&!c.waitForFares&&limit>1.6)this.idle+=dt
    else this.idle=0
    const end=driver.at>road.length-5.3
    if(dest.escape&&(end||this.idle>3||driver.stall>7)){this.bot=null;return {}}
    if(!driving(q)&&!dest.escape&&(end||this.idle>2.65&&left<107)){
      this.arrived=true
      return {handbrake:true}
    }
    if(!chase&&(driver.stall>8||this.idle>4.5)&&this.legs<5){
      this.bot=null;return {}
    }
    return driver.controls(life,c,p,dt,limit,limit<.14)
  }
}
