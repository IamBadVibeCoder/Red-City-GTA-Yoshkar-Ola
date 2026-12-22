import {World} from '../../src/geo/index.js'
import data from '../../public/data/world.json' with {type:'json'}
import {testDrive} from '../vehicles-drive.mjs'

const world=new World(data)
const doors=[7471,7470,1131,998,2241,2154,2156,2390,1729,306,304,2027,2026,7438,2054,2052,1427,1428,2166,7473,1565,1564]
const locations=doors.map(id=>{
  const d=world.doors[id]
  const n=world.nearest(d.x+d.nx*8,d.z+d.nz*8,120,
    s=>s.r.drive&&world.network.component[s.a.id]===world.network.main)
  if(!n)throw Error('Missing road near d'+id)
  return {x:n.x,z:n.z,id,radius:8}
})
const trips=[]
for(let i=0;i<locations.length;i++){
  const prev=i?i-1:locations.length-1
  const p=locations[prev],q=locations[i]
  for(const [a,b] of [[p,q],[q,p]])trips.push({a,b,path:world.path(a,b)})
}
let attempts=0,passed=0,km=0
for(const [variant,rain] of [[0,0],[2,1]]){
  for(const trip of trips){
    const {a,b}=trip
    const ride=testDrive(world,trip,{variant,rain,fixtures:true})
    if(process.argv.includes('--verbose')||!ride.ok)
      console.log(ride.ok?'OK':'FAIL',variant,'d'+a.id,'→ d'+b.id,Math.round(ride.length)+'m',ride.reason,
        ride.x?.toFixed(2),ride.z?.toFixed(2),ride.left?.toFixed(2))
    if(ride.ok)passed++
    km+=ride.length*.001
    attempts++
  }
}
console.log(passed+'/'+attempts,km.toFixed(2)+' km')
if(passed!==attempts)process.exitCode=1
