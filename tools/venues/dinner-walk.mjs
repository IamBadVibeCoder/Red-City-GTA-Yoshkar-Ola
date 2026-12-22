// Supplemental navigation regression. Traverse each restaurant from its
// entrance with Run.step, including simultaneous customer and queue movement.
// Static flood checks on a denser grid are in indoors-restaurants.test.js.
import {strict as assert} from 'node:assert'
import {Run} from '../../src/run.js'
import {World,dist} from '../../src/geo/index.js'
import {restaurantPlan} from '../../src/indoors/restaurant-plan.js'
import {motorPlan} from '../../src/indoors/motor-profile.js'
import {serviceProfile} from '../../src/indoors/service-profile.js'
import data from '../../public/data/world.json' with {type:'json'}

globalThis.innerWidth=844
globalThis.innerHeight=390
const world=new World(data)
const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},
  hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
g.load(true,null)
const dt=1/30,hop=3.46*dt,edge=.212
let rooms=0,steps=0,goals=0,blocks=0,meters=0
function cells(r){
  const halfX=r.width/2,halfZ=r.depth/2
  const w=Math.ceil(r.width/edge),h=Math.ceil(r.depth/edge),len=w*h
  const at=i=>({x:(i%w)*edge-halfX,z:Math.floor(i/w)*edge-halfZ})
  const grid=Array.from({length:len},(_,i)=>at(i))
  const id=p=>Math.round((p.z+halfZ)/edge)*w+Math.round((p.x+halfX)/edge)
  const base=Uint8Array.from(grid,c=>r.blocked(c.x,c.z,.368))
  const links=[w,-w,1,-1]
  function path(target){
    const from=id(g.player),queue=[from]
    const prev=new Int32Array(len).fill(-1)
    prev[from]=from
    const seen=base.slice()
    for(const n of [r.clerk,...r.visitors]){
      const origin=id(n)
      for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){
        const k=origin+dx+dz*w
        if(k>=0&&k<len&&dist(n,grid[k])<.557)seen[k]=1
      }
    }
    let best=from,distance=Infinity
    for(let i=0;i<queue.length;i++){
      const n=queue[i],delta=dist(target,grid[n])
      if(delta<distance){best=n;distance=delta}
      if(distance<.27)break
      for(const k of links){
        const m=n+k
        if(m>=0&&m<len&&!seen[m]&&prev[m]<0){
          prev[m]=n
          queue.push(m)
        }
      }
    }
    const route=[]
    for(let i=best;i!==from;i=prev[i])route.push(grid[i])
    return route
  }
  return target=>{
    let route=path(target),stuck=0
    const p=g.player,label=r.door.id+' '+g.tenant.name+' · '+(target.prompt||'касса или выход')
    for(let i=0;i<780;i++){
      const q=g.interaction
      if(q&&(target===r.counter?q[1]==='counter':target===r.exit?q[1]==='exit':q[1]==='look'&&q[2]===target)){
        goals++
        return
      }
      while(route.length&&dist(p,route.at(-1))<.055)route.pop()
      if(!route.length||stuck>4){
        route=path(target)
        stuck=0
      }
      const aim=route.at(-1)||target,len=dist(p,aim),d=Math.max(hop,len)
      const x=p.x,z=p.z
      g.cameraYaw=0
      g.step(dt,{side:(aim.x-p.x)/d,forward:(p.z-aim.z)/d})
      const moved=Math.hypot(p.x-x,p.z-z)
      meters+=moved
      if(moved<.006){stuck++;blocks++}
      else stuck=0
      steps++
      assert.equal(r.blocked(p.x,p.z,.289),false,label)
    }
    throw Error(label+' '+JSON.stringify([p.x,p.z,target.x,target.z,g.interaction?.[0]]))
  }
}

const use=process.argv.includes('--motor')?motorPlan:process.argv.includes('--service')?serviceProfile:restaurantPlan
const ids=process.argv.slice(2).filter(s=>!s.startsWith('--'))
for(const d of world.doors)for(const t of d.tenants){
  if(!use(d,t)||ids.length&&!ids.includes(String(d.id)))continue
  const p=g.player
  Object.assign(p,{x:d.x+d.nx,z:d.z+d.nz,ground:0,y:0,speed:0})
  g.enter(d,t)
  const r=g.room
  try{
    assert.ok(r,d.id+' '+t.name)
    const walk=cells(r)
    for(const goal of [r.counter,...r.objects||[],r.exit])walk(goal)
    rooms++
  }finally{if(r)g.leave()}
}
console.log({rooms,steps,goals,blocks,meters:Math.round(meters)})
