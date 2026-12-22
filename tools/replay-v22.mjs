import {readFileSync,readdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {isDeepStrictEqual as same} from 'node:util'
import assert from 'node:assert/strict'
globalThis.innerWidth=812;globalThis.innerHeight=375
const src=resolve(process.argv[2]||'.')
const old=resolve(process.argv[3]||'../red-city-qa/snapshot22')
const saves=resolve(process.argv[4]||'../red-city-qa/journeys17/v22final')
async function load(path){
  const {Run}=await import(path+'/src/run.js')
  const {World}=await import(path+'/src/geo/index.js')
  const world=new World(JSON.parse(readFileSync(path+'/public/data/world.json')))
  return save=>{
    const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(false,structuredClone(save),save.last==='wedding')
    const s=g.runs[g.phase]
    return JSON.parse(JSON.stringify({...s,revision:undefined,hire:s.hire||undefined,goal:g.goal?.id,phase:g.phase,vehicle:g.currentCar}))
  }
}
const a=await load(old),b=await load(src)
let count=0,issues=0,driving=0,interior=0
for(const dir of ['d0','d1','d2','w0','w1','w2']){
  let done=0
  for(const name of readdirSync(saves+'/'+dir).filter(f=>f.endsWith('.json'))){
    const save=JSON.parse(readFileSync(saves+'/'+dir+'/'+name))
    const slot=save[save.last]
    assert.equal(slot.revision,22)
    const v22=a(save),v23=b(save)
    count++;done++
    if(v22.driving)driving++
    if(v22.interior)interior++
    if(v23.campaign.id!==slot.campaign.id||!same(v22,v23)){
      if(issues++<10){
        const diffs=Object.keys({...v22,...v23}).filter(k=>!same(v22[k],v23[k]))
        console.log(dir,name,slot.campaign.id,v23.campaign.id,diffs)
      }
    }
  }
  console.log(dir,done,count,issues,new Date().toISOString())
}
console.log({count,issues,driving,interior})
assert.equal(count,734);assert.equal(issues,0)
