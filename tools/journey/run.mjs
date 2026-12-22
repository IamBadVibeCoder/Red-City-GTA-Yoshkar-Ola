import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {PerspectiveCamera} from 'three'
import {World} from '../../src/geo/index.js'
import {Run} from '../../src/run.js'
import {headless} from './controls.js'
import {Graphics} from '../../src/render/graphics.js'
import data from '../../public/data/world.json' with {type:'json'}
import {Journey} from './player.js'

const flags=Object.fromEntries(process.argv.slice(2).map(i=>i.replace(/^--/,'').split('=')))
globalThis.innerWidth=844;globalThis.innerHeight=390
const start=performance.now()
const wedding='wedding'in flags
const root=flags.out||'/tmp/rc-journey',branch=+(flags.branch||0)
const folder=root+'/'+(wedding?'w':'d')+branch
mkdirSync(folder,{recursive:true})
const saved=flags.resume?JSON.parse(readFileSync(folder+'/'+flags.resume+'.json','utf8')):null
const log=(event,value)=>console.log(event,JSON.stringify(value))
const world=new World(data)
const quality=+(flags.q||0)
let pilot
const g=new Run({world,mobile:!quality,settings:{quality,aim:true,auto:false,fuel:true},sound:{fx(){},speak(){},stopVoice(){}},
  hint(text){
    if(text?.includes('контрольной точке'))pilot?.recover(text)
    if('detail'in flags&&text&&this.prev!==text)log('hint',text)
    this.prev=text
  }})
g.load(false,saved,wedding)
if(saved){
  const resume=g.campaign.snapshot()
  if(resume.id!==flags.resume)throw Error('Save opened at '+resume.id+' instead of '+flags.resume)
  log('resume',resume)
}
headless(g)
g.graphics=Object.assign(Object.create(Graphics.prototype),{world,camera:new PerspectiveCamera(55,innerWidth/innerHeight,.08,1200)})
g.snapshot=()=>'photo'
g.ui={
  directory(d){
    const t=d.tenants.find(t=>t.name===g.goal.venue)
    if(!t)throw Error('Missing '+g.goal.venue)
    g.enter(d,t)
  },
  exits(){g.leave()}
}
let at=0,steps=0,stop=false
function inspect(j,event){
  if(event==='start'){
    const o=j.current
    if(o.kind){
      log('start',{...j.sample(),label:o.label,wall:+((performance.now()-start)/1000).toFixed(2)})
      // Keep ordinary saves for replaying a failure. The default trial is
      // continuous, no reload takes place unless --resume=<id> is requested.
      if(!('noSave'in flags))writeFileSync(folder+'/'+o.id+'.json',JSON.stringify(g.runs))
      at=g.t+(+flags.trace||15)
      if(flags.until===o.id)stop=true
    }
  }else if(event==='step'){
    if(g.t>=at){log('trace',j.sample());at=g.t+(+flags.trace||15)}
  }else log(event,j.sample())
}
pilot=new Journey(g,{branch,log,inspect,dt:1/(Number(flags.hz)||30),fast:'fast'in flags,onFoot:'on-foot'in flags,until:flags.until})
try{
  while(!g.campaign.done&&!stop&&steps++<660000)pilot.tick()
  if(!stop&&!g.campaign.done)throw Error('Too many frames')
  log('result',{...pilot.done(),checkpoint:stop?pilot.id:undefined,
    steps,wall:+((performance.now()-start)/1000).toFixed(2)})
}catch(error){
  log('fail',{...pilot.sample(),last:g.prev})
  throw error
}
