// Update with "node tools/geo/lamps.mjs --write" after an OSM rebuild.
// The raw rule can clear its closest centreline but leave a narrower verge
// sticking through a wider road at a fork. Resolve those few cases offline.
import {readFileSync,writeFileSync} from 'node:fs'
import {along,World} from '../../src/geo/index.js'
import {basicStations,basicOffset} from '../../src/geo/standard.js'
const data=JSON.parse(readFileSync(new URL('../../public/data/world.json',import.meta.url)))
const w=new World(data)
const plan={}
let placed=0,road=0,walk=0,relocated=0,omitted=0

function conflict(p,buffer=0,checkFoot=true){
  const {x,z}=p
  let foot=false
  for(const s of w.near(x,z,20,'segments')){
    const u=x-s.a.x,v=z-s.a.z
    const t=Math.max(0,Math.min(s.len,u*s.dx+v*s.dz))
    const dx=u-t*s.dx,dz=v-t*s.dz
    const gap=s.r.drive?s.r.width*.5+.32+buffer:Math.min(1.07,s.r.width*.43)+buffer
    if(dx*dx+dz*dz>=gap*gap)continue
    if(s.r.drive)return 'road'
    if(checkFoot)foot=true
  }
  return foot?'walk':null
}

function visible({x,z}){
  const lane=w.nearest(x,z,12)
  return lane&&lane.d>lane.s.r.width*.5+.32&&!w.onTurnPad(x,z,.35)&&
    !w.blocked(x,z,.12)&&w.riverBank(x,z)>=-.08
}
function replacement(s,t,off,before,after,mode){
  const direction=off>0?1:-1
  let best,score=Infinity
  const charge=mode==='road'?[.22,0]:[.062,0]
  for(const extra of charge){
    for(const verge of [0,.38,.84,1.44,2.1,2.77]){
      const cost0=verge*1.429
      if(cost0>=score)continue
      for(let j=0;j<=28;j++){
        const step=Math.ceil(j/2)*.713*(j%2?-1:1)
        const cost=cost0+Math.abs(step)
        if(cost>=score)break
        const at=+(t+step).toFixed(3)
        if(at<3.12||at>s.len-3.12||at-before<17||after-at<17)continue
        const dist=+(off+direction*verge).toFixed(3)
        const p=along(s,at,dist)
        if(conflict(p,extra)||!visible(p)||w.blocked(p.x,p.z,.379))continue
        const close=(q,r)=>Math.hypot(q.x-p.x,q.z-p.z)<r
        if(w.near(p.x,p.z,5,'doors').some(d=>close(d,3.813))||
          w.near(p.x,p.z,5,'parking').some(a=>close(a,3.276))||
          w.near(p.x,p.z,5,'crossings').some(a=>close(a,2.782))||
          w.near(p.x,p.z,5,'benches').some(a=>close(a,1.891)))continue
        best=[at,dist]
        score=cost
      }
    }
    if(best)return best
  }
}
for(const s of w.segments){
  if(!s.r.drive||s.r.bridge||s.r.passage||s.len<6||s.r.type==='service'||s.r.type==='track')continue
  const chain=[...basicStations(s)],points=[]
  let changed=false
  for(let i=0;i<chain.length;i++){
    const t=chain[i],off=basicOffset(s,t)
    const p=along(s,t,off)
    const issue=conflict(p)
    if(!issue||!visible(p)){
      points.push([t,off])
      continue
    }
    changed=true
    if(issue==='road')road++
    else walk++
    const alternative=replacement(s,t,off,points.at(-1)?.[0]??-Infinity,chain[i+1]??Infinity,issue)
    if(alternative){
      points.push(alternative)
      relocated++
    }else omitted++
  }
  if(changed)plan[s.id]=points
  placed+=points.length
}
const payload=JSON.stringify({source:w.sourceSha256,plan})+'\n'
const dest=new URL('../../src/geo/lamp-offsets.json',import.meta.url)
if(process.argv.includes('--write'))writeFileSync(dest,payload)
else if(readFileSync(dest,'utf8')!==payload)throw Error('Обновите таблицу фонарей с --write')
console.log({road,walk,relocated,omitted,placed,segments:Object.keys(plan).length,bytes:payload.length,vyatka:plan[4348]})
