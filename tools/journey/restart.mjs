import {readFileSync,existsSync} from 'node:fs'
import {PerspectiveCamera} from 'three'
import {World,dist} from '../../src/geo/index.js'
import {Run} from '../../src/run.js'
import {headless,read} from './controls.js'
import {Graphics} from '../../src/render/graphics.js'
import data from '../../public/data/world.json' with {type:'json'}
import {Journey} from './player.js'
import {canFit} from '../../src/life/road-space.js'
import {vehicleWidth,vehicleLength} from '../../src/life/math.js'

const folder=process.argv[2]||'/tmp/rc-journey',seeds=Number(process.argv[3]||2)
const world=new World(data)
globalThis.innerWidth=844;globalThis.innerHeight=390
const rounded=n=>Math.round(n*10)/10
function lane(g){
  const c=g.car,y=c.yaw,r=vehicleWidth(c)*.51
  for(let d=.4;d<=18;d+=.4){
    const p={x:c.x+d*Math.sin(y),z:c.z-d*Math.cos(y)}
    if(!canFit(world,c,p,y))return {d,why:'wall'}
    p.x+=Math.sin(y)*(vehicleLength(c)*.5-r)
    p.z-=Math.cos(y)*(vehicleLength(c)*.5-r)
    const post=g.fixtures.at(p.x,p.z,r)
    if(post)return {d,why:post.kind}
  }
  return {d:18}
}
const run=(saved,wedding,quality,index)=>{
  let reset=false,ready=false
  const g=new Run({world,mobile:!quality,settings:{quality,aim:true,auto:false,fuel:true},sound:{fx(){},speak(){},stopVoice(){}},
    hint(text){if(ready&&text?.includes('контрольной точке'))reset=true}})
  g.load(false,structuredClone(saved),wedding)
  headless(g)
  g.ui={}
  g.graphics=Object.assign(Object.create(Graphics.prototype),{world,camera:new PerspectiveCamera(55,innerWidth/innerHeight,.08,1200)})
  g.life.seed=0x121026+index*7919
  g.recover()
  ready=true
  const {player:p,car}=g
  const from={x:car.x,z:car.z},start=dist(p,car)
  const {d,why}=lane(g)
  const pilot=new Journey(g)
  const id=g.goal.id
  while(!reset&&(!p.car||p.ride?.hero)&&g.goal?.id===id&&g.t<15)pilot.tick()
  const at=g.t
  let issue=reset?'arrest':!p.car?'walk':p.car!==car?'changed':null
  if(!issue){
    while(!reset&&p.car&&dist(p,from)<12&&g.t-at<4){
      g.step(1/30,read(g,pilot.buttons,{gas:1}))
    }
    if(reset||dist(p,from)<12)issue=reset?'arrest':'blocked'
  }
  return {id,index,quality,car:[rounded(from.x),rounded(from.z)],start:rounded(start),clear:rounded(d),why,at:rounded(at),meters:rounded(dist(p,from)),limit:rounded(g.t),issue}
}
let passed=0,total=0
for(const slot of ['d2','w1']){
  for(const id of slot==='d2'?['d15-g6','d24-g4','d49-g5','d55-g5']:['alone','raid']){
    const file=folder+'/'+slot+'/'+id+'.json'
    if(!existsSync(file))continue
    const saved=JSON.parse(readFileSync(file,'utf8'))
    const rows=[]
    for(let i=0;i<seeds;i++)for(let q=0;q<3;q++){
      const row=run(saved,slot==='w1',q,i)
      rows.push(row)
      if(!i||row.issue)console.log(JSON.stringify(row))
    }
    const groups=Object.groupBy(rows,r=>r.issue||'pass')
    total+=rows.length
    passed+=groups.pass?.length||0
    console.log(id,rows.length,Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v.length])))
  }
}
if(!total)throw Error('No compatible checkpoint saves in '+folder)
console.log({passed,total})
if(process.env.CHECK_START&&passed!==18*seeds)process.exitCode=1
