// Fixed cadence and locations to isolate HUD CPU time from the driving model.
import data from '../public/data/world.json' with {type:'json'}
import {World} from '../src/geo/index.js'
import {paintOverlay} from '../src/geo/atlas.js'
import {trackWood} from '../src/geo/wood.js'
const w=new World(data)
const noop=()=>{},gradient={addColorStop:noop}
let fans=0,calls=0
const ctx=new Proxy({createRadialGradient(){fans++;return gradient}},{get(target,key){return target[key]||noop}})
const blocked=w.blocked.bind(w)
w.blocked=(...args)=>{calls++;return blocked(...args)}
for(const wanted of [1,3,5]){
  const common={hp:100,police:true,ground:0,yaw:0}
  const cars=Array.from({length:wanted},()=>({...common,variant:1,siren:true}))
  const people=Array.from({length:[0,1,3,4,6,8][wanted]},()=>({...common,fov:1.96}))
  const player={car:{},yaw:0}
  const life={world:w,people,cars,wanted,player,rain:.45,time:0}
  const v={w:210,h:210,k:1.24,yaw:0}
  const elapsed=[]
  const all=[...cars,...people]
  let maxCalls=0,minFans=Infinity
  for(const [x,z] of [[2441,-492],[1014,-251],[935,-84],[-5291,83],[714,368]]){
    trackWood(w,{x,z})
    for(let i=0;i<180;i++){
      life.time+=.1
      player.x=v.x=x+i*.31
      player.z=v.z=z+Math.sin(i*.02)*9
      player.yaw=v.yaw=i*.07
      for(const [j,p] of all.entries()){
        const a=i*(p.siren?.036:.008)+j*.861
        const d=(p.siren?53:21)+j*.84
        p.x=v.x-d*Math.sin(a);p.z=v.z+d*Math.cos(a)
        p.yaw=a+.11*Math.cos(i*.068+2*j)
        p.ground=w.floor(p.x,p.z)
      }
      calls=0;fans=0
      const start=performance.now()
      paintOverlay(ctx,{player,life},v,true)
      const t=performance.now()-start
      if(i>=20)elapsed.push(t)
      maxCalls=Math.max(maxCalls,calls)
      minFans=Math.min(minFans,fans)
    }
  }
  elapsed.sort((a,b)=>a-b)
  const ms=[.50,.95,.99,1].map(q=>+elapsed[Math.floor(q*(elapsed.length-1))].toFixed(3))
  console.log({wanted,minFans,maxCalls,ms})
}
