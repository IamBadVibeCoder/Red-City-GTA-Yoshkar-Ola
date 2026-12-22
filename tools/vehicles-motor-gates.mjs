// Exercise each surveyed gate in both directions. Three roads bend
// inside 6 m, so shorten just those straight test approaches to 4.5 m.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Fixtures} from '../src/destruction.js'
import {Life} from '../src/life/index.js'
import {link,blankScooter} from '../src/life/scooter-motion.js'
import {ridingZone} from '../src/life/scooter-map.js'

const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const gates=world.sites.liftGates
const dt=1/30
const tally={gates:gates.length,short:0,passes:0,npc:0}
for(const g of gates)for(const dir of [1,-1]){
  const fixtures=new Fixtures(world)
  fixtures.refresh(g)
  const panel=fixtures.lifts.find(k=>k.osm===g.osm)
  assert.ok(panel,g.osm)
  const life=new Life(world,{fixture:(x,z,d)=>fixtures.at(x,z,d)})
  const yaw=g.angle+(dir<0?Math.PI:0)
  const ux=Math.sin(yaw),uz=-Math.cos(yaw)
  const range=[6.2,4.5].find(half=>{
    for(let t=-half;t<half+1.1;t+=.1){
      const x=g.x+t*ux,z=g.z+t*uz
      const o=fixtures.at(x,z,.391)
      if((o&&o!==panel)||world.blocked(x,z,.382)||world.steps(x,z))return false
    }
    return true
  })
  assert.ok(range,'blocked approach '+g.osm+' '+dir)
  if(range<6)tally.short++
  const p={x:g.x-range*ux,z:g.z-range*uz,yaw,hp:100}
  const model=['road','enduro','classic'][(g.osm+1+dir)%3]
  const s=blankScooter(p,g.osm,model)
  life.player={}
  life.scooters=[s]
  fixtures.senseLifts(dt,life)
  assert.equal(panel.lift,0,'vacant '+g.osm)
  link(s,p,ridingZone(world,s))
  fixtures.senseLifts(dt,life)
  assert.ok(panel.lift>0,'npc '+g.osm)
  tally.npc++
  // A new release cycle, with only the player's vehicle in the sensor.
  fixtures.refresh({x:-17000,z:6500})
  fixtures.refresh(g)
  life.player=p
  life.scooters=[]
  s.speed=3.8
  let pass=false
  for(let i=0;i<185;i++){
    life.time+=dt
    fixtures.senseLifts(dt,life)
    const impact=life.rideScooter(p,{gas:3.8/s.zone.limit},dt)
    assert.ok(!impact&&s.rider,'contact '+g.osm+' '+dir)
    if((s.x-g.x)*ux+(s.z-g.z)*uz>range){pass=true;break}
  }
  assert.ok(pass,'pass '+g.osm+' '+dir)
  tally.passes++
}
console.log(tally)
