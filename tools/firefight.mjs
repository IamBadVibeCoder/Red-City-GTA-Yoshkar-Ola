// Fixed starts let us run the same encounters under different reaction times.
// Only player input, the camera and real collision simulation control combat.
import {World,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {Graphics} from '../src/render/graphics.js'
import {bearing,wrap,clamp} from '../src/render/mesh.js'
import {PerspectiveCamera} from 'three'
import {Campaign} from '../src/story/driver.js'
import {inPicture} from '../src/fight-behavior.js'
import {clearView,shielding} from '../src/fighting.js'
import {aimPreview} from '../src/combat.js'
import {touchesCar} from '../src/vehicles/index.js'
import data from '../public/data/world.json' with {type:'json'}
import {readFileSync,writeFileSync} from 'node:fs'

globalThis.innerWidth=844
globalThis.innerHeight=390

const world=new World(data)
const all=new Map()
for(const wedding of [false,true])for(const alt of [false,true]){
  const c=new Campaign(undefined,{wedding})
  let prior=null
  const gear=[]
  while(!c.done){
    const q=c.goal
    if(q?.kind==='fight'){
      all.set(q.id+'-'+q.count,{q,wedding,snapshot:c.snapshot(),gear:[...gear],prior})
    }
    if(q){
      prior=q
      const step=c.complete()
      if(step?.unlock)gear.push(step.unlock)
    }
    else c.next(c.dialogue.choice?alt?c.dialogue.options.length-1:0:undefined)
  }
}
function sample({q,wedding,snapshot,gear,prior},angle,skill){
  let retry=false
  const talk=new Set()
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(m){
    if(m.includes('Госпитализация')||m.includes('Задержание'))retry=m
  },sound:{fx(){},speak(a){talk.add(a?.id)},stopVoice(){}}})
  const approach=process.argv.includes('--approach')
  const touch=process.argv.includes('--tap')
  if(approach)angle=prior?bearing(prior,q)+angle:angle
  const from=r=>({x:q.x-Math.sin(angle)*r,z:q.z+Math.cos(angle)*r,yaw:angle})
  const base=approach?from(116):q
  g.load(false,{[wedding?'wedding':'story']:{campaign:snapshot,location:base}},wedding)
  if(process.env.SAVED){
    g.load(false,JSON.parse(readFileSync(process.env.SAVED,'utf8')))
    angle=g.cameraYaw
  }else if(!process.env.EMPTY)for(const id of gear)g.equip(id)
  g.graphics=Object.assign(Object.create(Graphics.prototype),{world,camera:new PerspectiveCamera(55,innerWidth/innerHeight,.08,1200)})
  g.cameraYaw=angle
  g.pitch=.12
  g.graphics.lens(g)
  const dt=1/30
  if(process.env.DELAY)g.t+=+process.env.DELAY
  if(g.goal?.id!==q.id)throw Error('Save error '+q.id)
  const waiting=new Set()
  if(approach){
    // Position fixtures at the edge of streaming and at the trigger.
    // The full journey test covers driving and walking between them.
    g.step(dt,{})
    for(const n of g.crowd?.actors||[])if(n)waiting.add(n)
    const p=g.player
    for(const r of [30,q.radius+.4,q.radius-.23]){
      const normal=from(r)
      const place=[normal,...Array.from({length:42},(_,i)=>{
        const a=angle+(i%2?-1:1)*(.15+Math.floor(i/2)*.15)
        return {x:q.x-Math.sin(a)*r,z:q.z+Math.cos(a)*r}
      })].find(a=>!world.blocked(a.x,a.z,.46)&&!g.fixtures.at(a.x,a.z,.29)&&
        !g.life.cars.some(c=>touchesCar(c,a.x,a.z,.29)))
      if(!place)throw Error('Missing approach '+q.id)
      Object.assign(p,place,{ground:world.floor(place.x,place.z,0)||0})
      g.cameraYaw=bearing(p,q)
      g.graphics.lens(g)
      g.step(dt,{})
    }
  }else g.step(dt,{})
  const seen=new Set(g.enemies),times=new Set(),reloads=new Set(),crouch=new Set(),props=new Set(),cars=new Set()
  if(process.env.CREW)for(const n of waiting)if(!seen.has(n)){
    console.log('left on street',q.id,JSON.stringify({d:+dist(n,g.player).toFixed(2),life:g.life.people.includes(n),hp:n.hp,
      ground:n.ground,blocked:world.blocked(n.x,n.z,.36,n.ground),alarm:n.alarm>g.life.time,
      fixture:g.fixtures.at(n.x,n.z,.27)?.kind,visible:clearView(g,n,g.player),car:!!shielding(g,n,g.player,false)}))
  }
  const p=g.player,r={id:q.id,skill,gun:g.weapon,start:angle,low:p.hp,waiting:waiting.size,reused:[...seen].filter(n=>waiting.has(n)).length,initial:seen.size,initialSeen:[...seen].filter(n=>!waiting.has(n)&&inPicture(g,n)).length,seen:0,extra:0,reloads:0,cars:0,duck:0,shots:0,secs:0,parked:0,near:999}
  r.expected=g.combat?.waves.reduce((a,b)=>a+b,0)
  let target=null,react=0,tapAt=0,moveAt=0,still=0
  for(let i=0;i<1800&&g.goal?.id===q.id&&!retry;i++){
    const enemies=g.enemies.filter(a=>a.hp>0)
    if(i%30===0)for(const car of g.life.cars)if(car.parked||car.owned){
      for(const n of enemies)r.near=Math.min(r.near,Math.round(dist(n,car)*10)/10)
      r.parked=Math.max(r.parked,g.life.cars.filter(c=>c.parked).length)
    }
    for(const n of enemies){
      if(!seen.has(n)){
        r.extra++
        if(inPicture(g,n))r.seen++
        seen.add(n)
      }
      if(n.refuge?.carRef)cars.add(n)
      if(n.refuge?.prop)props.add(n)
      if(n.reloading)reloads.add(n)
      if(n.crouch>.46)crouch.add(n)
    }
    let control={}
    if(!target||target.hp<1||g.t>react+4){
      const cost=n=>dist(n,p)+Math.abs(wrap(g.cameraYaw-bearing(p,n)))*4+
        (!clearView(g,p,n)||shielding(g,p,n,false)?20:0)
      target=enemies.sort((a,b)=>cost(a)-cost(b))[0]
      react=g.t+(skill===0?.19:skill===1?.36:.52)
    }
    if(!(touch&&g.weapon)&&target&&g.t>react&&i*dt>=+(process.env.STALL||0)){
      const yaw=bearing(p,target),gap=dist(p,target)
      const error=wrap(yaw-g.cameraYaw)
      const step=dt*[6.4,4.1,2.52][skill]
      const sway=skill*.043*Math.sin(i*.27)
      g.cameraYaw+=clamp(error+sway,-step,step)
      g.pitch+=clamp(.056-g.pitch,-.03,.03)
      if(g.weapon){
        const open=clearView(g,p,target)&&!shielding(g,p,target,false)
        control={fire:open&&Math.abs(error)<.23,side:open?0:Math.sign(Math.cos(g.t*2)),
          forward:open?0:.34}
      }else{
        const guard=skill!==2&&!p.swing&&enemies.some(n=>n.swingAt>g.t&&dist(n,p)<1.9)
        control={guard,fire:!guard&&gap<2.1&&Math.abs(error)<.5,forward:gap>1.31&&Math.abs(error)<.8?1:0}
      }
    }
    g.graphics.lens(g)
    if(touch&&g.weapon&&g.combat){
      // No yaw or pitch input. React only to the same visible reticle,
      // ammo indicator and wave changes available to the mobile player.
      const k=[.14,.24,.355][skill]
      const ready=aimPreview(g)?.type==='enemy'
      if(ready)still+=dt
      else still=0
      if(g.t>=tapAt){
        if(!g.lockAim||!ready){
          still=0
          g.lockAim=!g.lockAim
          g.findOpponent=g.lockAim?true:null
          g.aiming=g.lockAim
          tapAt=g.t+(g.lockAim?.55+k:k)
        }else tapAt=g.t+k
      }
      control={fire:g.lockAim&&still>k}
      if(control.fire)moveAt=g.t+1.97
      else if(g.t>Math.max(moveAt,1.97)&&still===0)control.side=Math.sign(Math.cos(g.t*1.35))*.66
      if(!g.clip[g.weapon]&&!g.rounds[g.weapon]){
        g.switchTo(g.owned.findLastIndex((v,i)=>v&&(!i||g.clip[i]||g.rounds[i])))
      }
    }
    const clip=g.clip[g.weapon]
    // Optional run reacts to the same amber and cyan warnings as the HUD.
    // Keep the baseline run to measure player mistakes without that help.
    if(process.env.CAUTION&&g.weapon&&control.fire){
      const mark=aimPreview(g)
      if(mark?.type==='blocked'||mark?.type==='bystander'){
        control={fire:false,side:Math.sign(Math.cos(g.t*1.35)),forward:0}
      }
    }
    if(process.env.TRACE&&i%30===0&&angle>+process.env.TRACE){
      const pos=a=>a&&[+(a.x-q.x).toFixed(1),+(a.z-q.z).toFixed(1),a.hp]
      const sight=g.weapon&&aimPreview(g)
      console.log('frame',JSON.stringify({t:i/30,p:pos(p),wanted:g.life.wanted,c:g.clip[g.weapon],target:pos(target),
        firing:control.fire,sight:sight?.type,at:pos(sight?.at),bus:g.directFeed?.bus.hp,
        crew:enemies.map(pos),guests:g.directFeed?.actors.map(a=>pos(a.n))}))
    }
    const before=process.env.FIRE_TRACE&&control.fire&&g.weapon&&clip&&g.nextShot<=g.t+dt&&g.reloadUntil<=g.t+dt?
      {sight:aimPreview(g),crew:g.enemies.map(n=>n.hp),pitch:g.pitch,lock:g.lockAim}:null
    g.step(dt,control)
    if(before&&g.clip[g.weapon]<clip){
      const v=before.sight?.at,fmt=a=>a&&[+(a.x-p.x).toFixed(2),+a.y.toFixed(2),+(a.z-p.z).toFixed(2)]
      const at=g.effects.find(e=>e.shooter===p&&!e.secondary&&e.when>=g.t-dt*.95)?.at
      console.log('tap',JSON.stringify({t:+g.t.toFixed(2),s:before.sight?.type,at:fmt(v),hit:fmt(at),
        hp:before.crew,now:g.enemies.map(n=>n.hp),lock:before.lock,enemy:g.life.people.filter(n=>n.police).length,
        by:g.life.people.filter(n=>n.hp<76).map(n=>n.hp).slice(0,3),pitch:+before.pitch.toFixed(2)}))
    }
    if(g.clip[g.weapon]<clip)r.shots++
    if(g.player!==p)retry=true
    r.low=Math.min(r.low,p.hp)
    r.secs=(i+1)/30
    if(g.combat)times.add(g.combat.index)
  }
  return {...r,win:g.goal?.id!==q.id&&!retry,retry,seconds:+r.secs.toFixed(2),secs:undefined,
    waves:times.size,reloads:reloads.size,duck:crouch.size,props:props.size,cars:cars.size,speech:talk.size}
}
const results=[]
for(const a of all.values()){
  if(process.env.ONLY&&!a.q.id.match(process.env.ONLY))continue
  for(const skill of [0,1,2]){
    if(process.env.SKILL&&+process.env.SKILL!==skill)continue
    for(const angle of process.argv.includes('--stress')?[0,1.93,3.54,5.08]:[0]){
      const r=sample(a,angle,skill)
      results.push(r)
      console.log(JSON.stringify(r))
    }
  }
}
if(!results.length)throw Error('No fights')
for(const skill of [0,1,2]){
  const group=results.filter(a=>a.skill===skill)
  if(!group.length)continue
  const sum=key=>group.reduce((n,q)=>n+q[key],0)
  console.log('skill',skill,'wins',sum('win'),group.length,'seconds',Math.round(sum('seconds')),
    'waiting',sum('waiting'),'reused',sum('reused'),'initial',sum('initial'),'on screen',sum('initialSeen'),'supplementary',sum('extra'),'in sight',sum('seen'),'reloading',sum('reloads'),
    'duck',sum('duck'),'props',sum('props'),'cars',sum('cars'),'speech',sum('speech'))
}
if(process.env.RESULTS)writeFileSync(process.env.RESULTS,JSON.stringify(results))
if(process.env.CHECK_VIEW){
  const errors=results.filter(r=>r.initialSeen||r.seen||(r.win&&r.initial+r.extra!==r.expected))
  if(errors.length)throw Error('Visible or missing arrivals '+JSON.stringify(errors.slice(0,3)))
}
