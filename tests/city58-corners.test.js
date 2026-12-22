import assert from 'node:assert/strict'
import test from 'node:test'
import {w,dist,stream,fixtures,planTurn,driveable} from '../tools/city41/access-core.mjs'

// Load the module after access-core exposes the private planner in memory.
const {makeCar}=await import('../src/life/traffic.js')
const {lotClear}=await import('../src/life/parking-path.js')

function approachGate(life){
  const gate=fixtures.lifts.find(q=>q.osm===13042135112)
  if(!gate||gate.lift===1)return
  const {x,z,angle:yaw}=gate
  const c={variant:2,driven:true,hp:100,speed:3.74,yaw,x:x-6.5*Math.sin(yaw),z:z+6.5*Math.cos(yaw)}
  for(let i=0;i<36;i++)fixtures.senseLifts(1/30,{...life,cars:[c]})
}

function* sweep(points,s,dir,next,sign){
  let last
  for(const [i,p]of points.entries()){
    const a=points[i-1]||{x:p.x-dir*s.dx,z:p.z-dir*s.dz}
    const b=points[i+1]||{x:p.x+sign*next.dx,z:p.z+sign*next.dz}
    const yaw=p.yaw??Math.atan2(b.x-a.x,a.z-b.z)
    if(!last)yield {...p,yaw}
    else{
      const n=Math.max(1,Math.ceil(dist(p,last)/.1))
      const turn=Math.atan2(Math.sin(yaw-last.yaw),Math.cos(yaw-last.yaw))
      for(let j=1;j<=n;j++){
        const f=j/n
        yield {x:last.x+f*(p.x-last.x),z:last.z+f*(p.z-last.z),yaw:last.yaw+f*turn}
      }
    }
    last={...p,yaw}
  }
}

test('Дворы у Орая и Прохорова — повороты фургона по игровым траекториям при полной стоянке',()=>{
  const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
  const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)},time:1,random:()=>.6}
  const streets=[9041,41384,41385,12384,12385,12386,12387,12388,12389,83174,83172,83173,60466,
    20685,20686,41826,41827,41828,41829,41830,41831,41832,41833,41834,41835,24996,25041]
  let moves=0,probes=0
  for(const id of streets){
    const s=w.segments[id]
    for(const dir of s.r.oneway?[1]:[-1,1]){
      const node=dir>0?s.b:s.a
      stream(node)
      approachGate(life)
      const near=cars.filter(car=>dist(car,node)<25)
      for(const next of node.links){
        if(next===s||!driveable(next))continue
        const sign=next.a===node?1:-1
        if(sign<0&&next.r.oneway)continue
        const dot=dir*sign*(s.dx*next.dx+s.dz*next.dz)
        if(dot<-.76)continue
        moves++
        const from=Math.min(s.len*.89,20)
        const c=makeCar(life,s,dir>0?s.len-from:from,dir,2)
        planTurn(life,c.route,c,{s:next,dir:sign,dot})
        assert.ok(c.route.points.length)
        for(const p of sweep(c.route.points,s,dir,next,sign)){
          assert.ok(lotClear(life,c,p,near),[id,dir,next.id,sign,p.x,p.z])
          probes++
        }
      }
    }
  }
  assert.ok(moves>=86&&probes>5400,[moves,probes])
})
