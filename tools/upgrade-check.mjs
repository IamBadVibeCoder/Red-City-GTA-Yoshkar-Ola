import {resolve} from 'node:path'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {World} from '../src/geo/index.js'
import {latestMode} from '../src/storage.js'
const previous=resolve(process.argv[2]||'../red-city-qa/snapshot19')
const folder=resolve(process.env.QA_DIR||'../red-city-qa/upgrade20')
await mkdir(folder,{recursive:true})
const {Run:Old}=await import(previous+'/src/run.js')
const {World:Orig}=await import(previous+'/src/geo/index.js')
const map=async dir=>JSON.parse(await readFile(resolve(dir,'public/data/world.json')))
const now=new World(await map('.')),old=new Orig(await map(previous))
const create=(Ctor,world)=>new Ctor({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
const json=v=>JSON.parse(JSON.stringify(v))
const check=(g,save,mode)=>{
  const t=create(Run,now)
  t.load(mode==='explore',json(save),mode==='wedding')
  const after=json(t.runs[mode]),before=save[mode]
  for(const key of ['campaign','completeJobs','money','bank','inventory','found','rounds','clip','owned','currentCar','outfit','closet','photos','hp','driving','fines','robbed','garage','car','location','day','minutes']){
    if(key==='location'){
      assert.ok(Math.hypot(before.location.x-after.location.x,before.location.z-after.location.z)<.06,mode+' '+JSON.stringify([before.location,after.location]))
    }else if(key==='car'){
      for(const field of Object.keys(before.car))assert.deepEqual(after.car[field],before.car[field],key+' '+field)
    }else assert.deepEqual(after[key],before[key],key+' '+mode)
  }
  assert.equal(latestMode(t.runs),mode)
  assert.equal(t.player.helmetPaint,0)
  assert.deepEqual(t.parcelOrders,[])
  assert.equal(t.goal?.id,g.goal?.id)
  return t
}
const g=create(Old,old)
let runs={}
for(const phase of ['story','wedding','explore']){
  const free=phase==='explore'
  g.load(free,runs,phase==='wedding')
  const door=old.doors[phase==='story'?213:phase==='wedding'?1478:1723]
  if(!free){
    let n=0
    while(!g.campaign.done&&(g.campaign.number<5||!g.campaign.goal||g.campaign.goal.kind!=='drive')&&n++<700){
      if(g.campaign.dialogue)g.campaign.next(g.campaign.dialogue.choice?0:undefined)
      else g.campaign.complete()
    }
    assert.ok(!g.campaign.done)
  }
  Object.assign(g.player,old.safe(door.x+door.nx*2,door.z+door.nz*2,.41),{hp:78,yaw:.7})
  g.money=57876;g.bank=21111
  g.found=[0,5,9]
  g.owned=[true,true,true,true]
  g.clip=[0,8,2,18];g.rounds=[0,72,17,49]
  g.inventory={'Вода':3,'Сувенир':1}
  g.photos=[{pic:'data:image/jpeg;base64,QQ==',label:'Набережная',at:g.minutes}]
  g.save();runs=json(g.runs)
  await writeFile(folder+'/'+phase+'.json',JSON.stringify(runs))
  const t=check(g,runs,phase)
  console.log(phase,t.campaign.number,t.goal?.id,t.world.location(t.player.x,t.player.z).street,t.player.hp,t.money)
}
const t=create(Run,now)
t.load(true,runs)
assert.equal(t.runs.story.campaign.id,runs.story.campaign.id)
const d=now.doors[213]
Object.assign(t.player,{x:d.x+d.nx,z:d.z+d.nz,yaw:-.58})
t.enter(d,d.tenants[0])
t.player.z-=.64
t.save()
const restored=create(Run,now)
restored.load(true,json(t.runs))
assert.equal(restored.door?.id,213)
assert.equal(restored.tenant.name,t.tenant.name)
assert.ok(Math.hypot(restored.player.x-t.player.x,restored.player.z-t.player.z)<.01)
console.log('interior',restored.tenant.name,restored.player.x,restored.player.z)
