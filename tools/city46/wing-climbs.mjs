// Simulate actual jumps, not just ray intersections. Output usable
// vehicle and player positions for reproducing a problematic roof.
import assert from 'node:assert/strict'
import {World} from '../../src/geo/index.js'
import {Run} from '../../src/run.js'
import {headless} from '../journey/controls.js'
import {edge} from '../../src/geo/blocks.js'
import data from '../../public/data/world.json' with {type:'json'}
const world=new World(data)
function start(save={}){
  const g=new Run({world,mobile:false,settings:{quality:0,auto:false},hint(){},edition:true,
    sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,save)
  headless(g)
  g.nextSave=g.life.refreshAt=Infinity
  g.life.people.length=g.life.scooters.length=0
  g.life.cars=[g.car]
  return g
}
function place(g,x,z,yaw){
  Object.assign(g.player,{ground:0,y:0,vy:0,x,z,yaw})
  g.cameraYaw=yaw
  g.fixtures.refresh(g.player)
}
function jump(g,hz=30){
  const p=g.player
  g.input.jump()
  g.step(1/hz,{})
  const target=p.climb?.target
  for(let i=0;i<2*hz&&(p.climb||p.y);i++){
    const pose=p.climb
    if(pose){
      g.input.jump()
      assert.equal(pose,p.climb)
      assert.equal(g.rideTarget,null)
      assert.equal(g.interaction,null)
    }
    const {x,z,ground}=p
    g.step(1/hz,{})
    assert.ok(Math.hypot(p.x-x,p.z-z,p.ground-ground)<13/hz,JSON.stringify({x,z,ground,to:[p.x,p.z,p.ground],target:target?.id,phase:p.climb?.phase,hp:p.hp,ride:p.ride?.hero}))
  }
  assert.ok(!p.climb&&!p.y)
  return target?.id||target?.kind
}
function walk(g,n){
  for(let i=0;i<n;i++)g.step(1/30,{forward:1})
}
const g=start()
const cases=[]
function check(b,v,i,k,e,dist,t,variant){
 const yaw=e.angle,facing=e.angle+Math.PI/2
 const{x,z}=e.point(t,dist)
 Object.assign(g.player,{target:null,climb:null,support:null,descent:null,y:0,vy:0,swimming:false,speed:0})
 Object.assign(g.car,{x,z,yaw:facing,speed:0,parked:true,variant,cab:false,ground:0,hp:100})
 place(g,x-Math.sin(yaw)*1.76,z+Math.cos(yaw)*1.76,yaw)
 if(!g.open(g.player.x,g.player.z)||g.world.blocked(x,z,.92,0,true))return
 for(const a of [-2,-1,0,1,2])for(const h of [-.7,.7]){
  const p=e.point(t+a,dist+h)
  if(g.world.blocked(p.x,p.z,.18,0,true)||g.fixtures.at(p.x,p.z,.19))return
 }
 const ground={x:g.player.x,z:g.player.z,carX:x,carZ:z,facing,yaw,i,t,dist,variant}
 const first=jump(g,30)
 if(first!=='car')return
 const carHeight=g.player.ground
 const target=jump(g,30)
 if(target!=='roof_'+b.id+'_'+k)return
 const reached={x:g.player.x,z:g.player.z,y:g.player.ground}
 if(Math.abs(reached.y-v.h-.012)>.001)throw Error('height')
 walk(g,5)
 if(!g.player.support)return
 return {id:b.id,addr:b.addr,k,target,ground,carHeight,reached}
}
for(const b of world.buildings){
 if(!b.volumes||b.wingHeights>5.2)continue
 for(const [k,v]of b.volumes.entries()){
  if(v.h>4.5||!v.outerWall&&![30188,29812].includes(b.id))continue
  let c
  for(let i=0;i<v.p.length/2&&!c;i++){
   if(v.party?.[i])continue
   const e=edge(v.p,i)
   if(e.length<5.2)continue
   for(const dist of [1.31,1.45,1.16])for(const f of [.5,.2,.3,.4,.6,.7,.8]){
    const t=e.length*f
    if(c||t<2.5||t>e.length-2.5)continue
    c=check(b,v,i,k,e,dist,t,v.h<=3.97?0:1)
   }
  }
  if(!c){
    // The two semicircular bays are reached by walking from the same
    // adjacent roof. See tests/city46-wing-climbs.test.js.
    assert.ok(b.id===29932&&[2,3].includes(k),b.id+' '+k+' '+b.addr)
  }
  else cases.push(c)
 }
}
assert.ok(cases.length>=56)
console.log(JSON.stringify(cases,null,2))
