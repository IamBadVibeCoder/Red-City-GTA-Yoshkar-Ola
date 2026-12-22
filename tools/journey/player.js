import {gap,yawTo,angle} from '../../src/life/math.js'
import {aheadOn} from '../../src/life/road-driver.js'
import {doorPoint} from '../../src/life/door-room.js'
import {photoSpot,shotStatus} from '../../src/photo.js'
import {clearView,shielding} from '../../src/fighting.js'
import {press,read,summon} from './controls.js'
import {Walker,look} from './foot.js'
import {Wheel,driving} from './road.js'

const {abs,min,max,round}=Math
const n1=x=>round(x*10)/10
const xy=p=>p&&[n1(p.x),n1(p.z)]
const loose={handbrake:true}
const centre=(d,a=1.13)=>({x:d.x+a*d.nx,z:d.z+a*d.nz})
function entrance(w,q){
  const ds=w.near(q.x,q.z,9,'doors').filter(d=>gap(q,d)<8&&d.tenants.some(t=>t.name===q.venue))
  return ds.sort((a,b)=>gap(a,q)-gap(b,q))[0]
}
function fight(g,dt,pilot){
  const p=g.player,r=g.enemies.filter(n=>n.hp>0)
  if(!r.length)return {}
  const score=n=>gap(p,n)+(clearView(g,p,n)?0:100)+(g.weapon&&shielding(g,p,n,false)?50:0)
  const target=r.sort((a,b)=>score(a)-score(b))[0]
  const distance=gap(p,target),yaw=yawTo(p,target)
  // A parked taxi or a fence can be below the opponents' eye line but
  // still prevent a melee approach. Switch to the normal walking planner.
  if(pilot.engaged>=10&&!pilot.fightReport){
    pilot.fightReport=true
    const pose=n=>({x:n.x,z:n.z,yaw:n.yaw,model:n.model??null,variant:n.variant,hp:n.hp})
    pilot.log('fightView',{id:pilot.id,actor:pose(p),car:pose(g.car),others:r.map(pose)})
  }
  if(!g.weapon&&distance>1.82&&pilot.engaged>(pilot.observe===pilot.id?10:.71)){
    if(pilot.engaged>10&&!pilot.lateView){
      pilot.lateView=true
      pilot.inspect(pilot,'obstacle')
    }
    if(p.speed<.18||pilot.flank)pilot.flank=true
    if(pilot.flank)return pilot.foot.walk(g,dt,'obstacle',target,1.31)
  }else pilot.flank=false
  const turn=abs(angle(yaw-g.cameraYaw))
  look(g,yaw,.044,dt,7.66)
  g.graphics.lens(g)
  if(!g.weapon){
    const guard=r.some(n=>n.swingAt>g.t&&gap(n,p)<1.9)&&!p.swing
    return {guard,fire:distance<2.1&&!guard&&turn<.79,forward:distance>1.45&&turn<.6?1:0}
  }
  if(!g.clip[g.weapon]&&!g.rounds[g.weapon]){
    const backup=g.owned.findLastIndex((v,i)=>v&&i>0&&g.rounds[i]+g.clip[i]>0)
    press(g,'Digit'+(max(0,backup)+1));return {}
  }
  const visible=clearView(g,p,target)&&!shielding(g,p,target,false)
  const weave=Math.sin(g.t*2.03)>0?1:-1
  const fire=visible&&turn<.23
  return {fire,side:g.reloadUntil>g.t||!visible?weave:0,forward:!visible?.51:g.weapon===2&&distance>7?.8:0}
}

// Use public gameplay actions and axes. The only writable view properties
// are camera look controls. Do not patch Run, move actors or dismiss patrols.
export class Journey{
  constructor(g,{branch=0,dt=1/30,log=()=>{},inspect=()=>{},fast=false,onFoot=false,until}={}){
    this.buttons={pressure:0,ticks:0,throttle:0}
    this.g=g;this.dt=dt;this.branch=branch;this.log=log;this.inspect=inspect;this.fast=fast
    this.onFoot=onFoot
    this.until=until
    this.priorDecisions=Object.keys(g.campaign?.choices||{}).length
    this.foot=new Walker()
    this.wheel=new Wheel()
    this.stats={goals:0,lines:0,decisions:0,shots:0,rides:0,fights:0,driving:0,walking:0,recalls:0,
      frames:0,damage:0,retries:0,unblocks:0,start:g.t,cash:g.money}
  }
  sample(){
    const g=this.g,p=g.player,d=this.wheel.bot
    return {id:this.id,t:n1(g.t),pos:xy(p),task:this.task,interaction:g.interaction?.[1],target:xy(this.dest),
      ride:!!p.car,car:xy(g.car),vehicle:n1(g.car.hp),hp:n1(p.hp),speed:n1(p.speed),yaw:n1(p.yaw),
      ground:n1(p.ground),mark:g.room?.profile?.code,
      left:g.remaining?n1(g.remaining):undefined,
      traffic:g.life.cars.length,police:g.life.wanted,
      chase:g.chase?.hint,taskCar:xy(g.chase?.car),fight:g.combat?.index,enemies:g.enemies.map(n=>round(n.hp)),
      foot:this.foot.route.length,steps:this.foot.count,replans:this.wheel.legs,turns:this.wheel.turns,
      course:d?[round(d.at),round(d.course.length),n1(d.stall),d.side]:undefined}
  }
  begin(o){
    const g=this.g
    const key=(g.campaign.number-1)*g.campaign.missions+g.campaign.mission
    if(this.id!==o.id)this.retriesHere=0
    if(this.current)this.finish()
    this.current=o
    this.task=''
    this.id=o.id;this.began=g.t
    this.dest=o.kind==='photo'?photoSpot(o):o
    this.door=o.kind==='enter'?entrance(g.world,o):null
    if(this.door)this.dest=centre(this.door)
    this.foot.reset();this.wheel.reset()
    this.metric={segment:key,id:o.id,kind:o.kind||'line',t:n1(g.t),hp:n1(g.player.hp),vehicle:n1(g.car.hp),
      deadline:o.deadline,meters:0,attempts:0,stars:0}
    this.damage=this.engaged=0
    this.flank=this.lateView=this.fightReport=false
    this.metric.peak=0
    this.parked=false;this.recall=0;this.nextDrive=0;this.nudge=0;this.wave=-1;this.tried=0;this.carFoot=null
    this.anchor=this.detour=null
    if(o.kind){
      this.stats.goals++
      if(o.kind==='fight')this.stats.fights++
    }else{
      this.stats.lines++
      if(o.choice)this.stats.decisions++
    }
    this.inspect(this,'start')
  }
  finish(){
    const {g,metric:m}=this
    if(!this.current)return
    this.log('end',{...m,duration:n1(g.t-this.began),meters:n1(m.meters),hpAfter:n1(g.player.hp),
      damage:n1(this.damage),fight:this.engaged?n1(this.engaged):undefined,
      carAfter:n1(g.car.hp),cash:g.money,peak:n1(m.peak)})
    this.current=null
  }
  recover(cause){
    if(!this.metric)return
    this.log('retry',{cause,...this.sample()})
    this.metric.attempts++;this.stats.retries++;this.retriesHere++
    this.foot.reset();this.wheel.reset()
    this.parked=false;this.recall=0;this.nextDrive=0;this.anchor=this.detour=null
  }
  done(){
    this.finish()
    const {g,stats}=this
    return {...stats,driving:n1(stats.driving),walking:n1(stats.walking),damage:n1(stats.damage),
      end:n1(g.t),earned:g.money-stats.cash,ending:g.campaign.ending,choices:g.campaign.choices}
  }
  answer(o){
    // Cover both common routes as well as a mixed playthrough leading
    // to the third ending. Never press a missing option.
    const index=this.branch===2&&o.choice!=='final'?(this.priorDecisions+this.stats.decisions)%2:this.branch
    if(!o.options[index])throw Error('Missing option '+index+' for '+o.id)
    return index
  }
  tick(){
    const {g,dt,stats}=this,p=g.player
    const o=g.dialogue||g.goal
    if(!o)throw Error('Missing beat')
    if(o!==this.current)this.begin(o)
    // Let observers record the initial state, but no first input (such
    // as ordering a new car) should leak into the requested checkpoint.
    if(this.until&&this.until===o.id){
      if(!o.kind)throw Error('Use a goal, not a dialogue line, for --until')
      return
    }
    const last=p.hp
    const t=g.t-this.began
    if(t>310*(1+min(2,this.metric.attempts))+min(450,this.metric.meters/9)||this.retriesHere>4)throw Error('Too long on '+o.id)
    if(!o.kind){
      this.task='line'
      const wait=this.fast?.15:Math.max(2.2,o.text.length*.061+.58)
      if(t>=wait){
        if(o.choice)press(g,'Digit'+(this.answer(o)+1))
        else press(g,'KeyE')
      }else g.step(dt,{})
    }else{
      const keys=this.input(o,t)||{}
      const riding=!!p.car,x=p.x,z=p.z,room=g.room
      if(g.combat)this.engaged+=dt
      g.step(dt,read(g,this.buttons,keys))
      const delta=gap(p,{x,z})
      const moved=room===g.room&&delta<3?delta:0
      stats[riding?'driving':'walking']+=moved
      this.metric.meters+=moved
      this.metric.peak=max(this.metric.peak,abs(p.speed||0))
      if(last>p.hp){this.damage+=last-p.hp;stats.damage+=last-p.hp}
      this.metric.stars=max(g.life.wanted,this.metric.stars)
      this.inspect(this,'step')
    }
    stats.frames++
  }
  input(o,t){
    const {g,dt}=this,p=g.player
    if(p.ride?.hero||p.ragdoll||g.searching)return loose
    if(p.scooter){press(g,'KeyF');return}
    if(g.life.inspection){
      this.task='papers'
      if(g.interaction?.[1]==='papers')press(g,'KeyE')
      return loose
    }
    if(g.room){
      this.task=g.atMissionShop?'counter':'exit'
      const button=g.interaction?.[1]
      if(button===(g.atMissionShop?'shop':'exit')){press(g,'KeyE');return}
      return this.foot.walk(g,dt,this.task,g.atMissionShop?g.room.counter:g.room.exit)
    }
    if(g.combat){
      this.task='fight'
      if(g.combat.index!==this.wave){this.wave=g.combat.index;this.inspect(this,'wave')}
      return fight(g,dt,this)
    }
    const contact=o.kind==='talk'&&g.life.meeting?.person
    const a=contact||this.dest
    const dist=gap(p,a)
    const drive=driving(o)
    if(p.car){
      if(p.car.waitForFares>0)return loose
      if(!this.anchor||gap(p,this.anchor)>8)this.anchor={x:p.x,z:p.z,time:g.t}
      const bot=this.wheel.bot
      if(bot&&!this.wheel.arrived&&!g.chase?.active&&!this.detour&&g.t-this.anchor.time>19){
        if(!drive&&dist<120&&!g.life.wanted){
          this.wheel.arrived=true
          return loose
        }
        this.detour=aheadOn(bot.course,bot.at+35,bot.edge)
        this.detour.until=g.t+18
        this.stats.unblocks++
        this.log('detour',{...this.sample(),walk:xy(this.detour)})
      }
      if(this.detour){
        if(abs(p.speed)<1.7&&g.t>=this.nextDrive){
          this.nextDrive=g.t+.92
          press(g,'KeyF')
          if(!p.car)this.foot.reset()
        }
        return loose
      }
      const safeDoor=dist<42&&g.life.search>0&&!g.life.seen&&g.life.wanted<=3&&!g.life.pending
      const wait=o.kind==='escape'||o.kind==='enter'&&g.life.wanted&&!safeDoor
      if(!drive&&!wait&&(this.wheel.arrived||dist<23||!p.car.hp)){
        this.task='parking'
        if(abs(p.speed)<1.4&&g.t>this.nextDrive){
          press(g,'KeyF');this.nextDrive=g.t+.55
          if(!p.car){this.parked=true;this.foot.reset()}
        }
        return loose
      }
      this.task=wait?'escaping':g.chase?'chase':'driving'
      return this.wheel.go(g,o,wait?{...o,escape:true}:a,dt)
    }
    if(this.detour){
      this.task='detour'
      const b=this.detour
      if(g.life.wanted&&g.interaction?.[1]==='surrender'&&g.t>b.until){
        press(g,'KeyE');return
      }
      if(gap(b,p)<2||g.t>b.until){
        if(!g.life.wanted&&summon(g)){
          this.stats.recalls++
          this.detour=null;this.anchor=null;this.foot.reset()
          return
        }
        b.x+=41*Math.sin(b.yaw);b.z-=41*Math.cos(b.yaw)
        b.until=g.t+14
      }
      return this.foot.walk(g,dt,'detour',b)
    }
    // Alternative test route past Kokshaisky 60, then through the yards
    // of Bolshoye Chigashevo. These are walking targets, never spawns.
    if(this.onFoot&&o.id==='d24-g4'&&g.life.wanted){
      this.task='courtyard'
      const west=p.z<3381&&p.x>-557?{x:-558,z:3386}:p.x>-600?{x:-621,z:3338}:{x:-699,z:3286}
      return this.foot.walk(g,dt,this.task,west)
    }
    if(drive||!this.parked&&dist>162){
      this.task='car'
      const c=g.car
      const target=g.rideTarget
      if(target?.vehicle===c&&g.t>this.nextDrive){
        this.nextDrive=g.t+.63
        press(g,'KeyF')
        if(p.car){this.wheel.reset();this.stats.rides++}
        return
      }
      // Alternating between two boarding prompts restarts the walker,
      // so its step count alone cannot detect a loop in a crowded bay.
      if(!this.carFoot||gap(this.carFoot,p)>2.43)this.carFoot={x:p.x,z:p.z,at:g.t}
      const noProgress=g.t-this.carFoot.at>9.6
      if(g.t>=this.recall&&(gap(p,c)>113||c.hp<=10||c.fire||t>22&&this.foot.count>11||noProgress)){
        this.recall=g.t+17
        if(summon(g)){this.carFoot=null;this.foot.reset();this.stats.recalls++}
      }
      if(gap(p,c)<5.2&&target&&target.vehicle!==c){
        const key=Number(gap(p,doorPoint(c,1,.62))<gap(p,doorPoint(c,0,.62)))
        return this.foot.walk(g,dt,'door'+key,doorPoint(c,key,.56),.244)
      }
      return this.foot.walk(g,dt,'car',c,1.64)
    }
    // A passing pickup can close the gap behind a wreck after a fight.
    // Clear our own taxi through the garage if neither the regular nor
    // the local sidestep plan found a way out. Never move other drivers.
    if(g.car.hp<=0&&gap(g.car,p)<3.54&&!g.life.wanted&&this.foot.retries>=8&&
       !this.foot.route.length&&g.t>=this.recall&&t>3.1){
      this.recall=g.t+17
      if(summon(g)){
        this.stats.unblocks++
        this.stats.recalls++
        this.log('clearWreck',this.sample())
        this.foot.reset()
        return
      }
    }
    if(g.weapon&&o.kind!=='fight')press(g,'Digit1')
    if(o.kind==='photo'){
      if(dist<1.46||g.photo){
        if(!g.photo)press(g,'KeyP')
        g.graphics.lens(g)
        const status=shotStatus(g)
        if(status==='ready'){
          this.inspect(this,'photo')
          press(g,'KeyE');this.stats.shots++
          return
        }
        if(g.photo){press(g,'Escape');this.nudge++}
      }
    }else if(o.kind==='enter'){
      const hit=g.interaction
      if(hit?.[1]==='door'&&hit[2]===this.door&&!g.life.pending&&(!g.life.wanted||g.life.canHide(p))){
        press(g,'KeyE')
        return
      }
    }else if(g.interaction?.[1]==='mission'){
      this.inspect(this,'press')
      press(g,'KeyE')
      return
    }
    this.task=o.kind
    return this.foot.walk(g,dt,o.id,a,o.kind==='photo'?.31:o.kind==='talk'||o.kind==='inspect'?1.65:.58)
  }
}
