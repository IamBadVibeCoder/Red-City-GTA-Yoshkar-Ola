// Exercise two unmodified production bundles at one simulated origin. Serve
// only local files, with a fresh browser profile. No player data or debug API.
// node tools/upgrade23.mjs path/to/new/dist [path/to/old/dist]
import {chromium,webkit} from 'playwright'
import {resolve,sep} from 'node:path'
import {readFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'

const previous=resolve(process.argv[3]||'../red-city-qa/backup-pre23/dist')
const next=resolve(process.argv[2]||'dist')
const origin='http://127.0.0.1:38023'
const baseline=!!process.env.BASELINE
const targetVersion=baseline?22:23
const wk=process.env.WEBKIT,desk=!!process.env.DESK,noDB=!!process.env.NO_DB
const key='red-city-1'
const output=resolve(process.env.QA_DIR||'../red-city-qa/upgrade23',
  (wk?'wk':'ch')+(desk?'-desktop':'-touch')+(noDB?'-fallback':'')+(baseline?'-baseline':''))
await mkdir(output,{recursive:true})
const html=async root=>readFile(resolve(root,'index.html'),'utf8')
assert.ok((await html(previous)).includes('index-SvkL7azt.js'),'Use the published version 22 as the baseline')
if(!baseline)assert.notEqual(await html(previous),await html(next),'Candidate is identical to v22')

const modes=['story','wedding','explore']
const campaigns={
  story:{version:2,id:'d17-g2',choices:{witness:1,bargain:1,pass:1}},
  wedding:{version:1,id:'west',choices:{fare:1,truth:1}}
}
const prefs={quality:0,audio:false,auto:false,keyboardReverse:true,separateReverse:true,
  layout:{gas:{x:.887,y:.825}},sensitivity:1.25,streetChat:false}
const seed={last:'story',campaign:true,campaignNumber:4,savedAt:Date.now()}
for(const [i,mode] of modes.entries()){
  const location=[{x:2450.92,z:-480.78,yaw:1.894},{x:2232.2,z:1012.4,yaw:-2},{x:1228.05,z:-46.8,yaw:.351}][i]
  seed[mode]={
    revision:21,location,minutes:985,day:4,driving:!i,campaign:campaigns[mode],
    money:14107+i*315,bank:42104-i*230,hp:79+i,found:[0,7,9],inventory:{'Вода':3+i,'Аптечка':1},
    photos:[{label:'Снимок '+mode,at:915,pic:'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=='}],
    owned:[true,true,true,true],rounds:[0,72,17,49],clip:[0,8,2,18],completeJobs:i===2?[0,5,11]:[],
    car:{x:2450.92,z:-480.78,yaw:1.894,model:'retro',variant:0,cab:false,color:0x8b9b82,
      hp:66,litres:21.33,tyres:'trail',audioKit:2,metres:701.3},
    garage:{cross:{x:0,z:0,yaw:0,model:'cross',color:0x4c5546,hp:81,tyres:'rain'}}
  }
}
const browser=wk?await webkit.launch({executablePath:wk}):await chromium.launch({
  executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const page=await browser.newPage({viewport:desk?{width:1152,height:648}:{width:812,height:375},hasTouch:!desk,isMobile:!desk})
page.setDefaultTimeout(50000)
const faults=[]
let root=previous
page.on('pageerror',err=>faults.push(err.message))
page.on('response',resp=>{if(resp.status()>=400)faults.push(resp.status()+' '+resp.url())})
await page.route('**/*',async route=>{
  const u=new URL(route.request().url())
  const path=resolve(root,u.pathname==='/'?'index.html':decodeURIComponent(u.pathname.slice(1)))
  if(u.origin!==origin||!path.startsWith(root+sep))return route.abort()
  try{await route.fulfill({path})}
  catch(e){if(e.code!=='ENOENT')throw e;await route.fulfill({status:404})}
})
if(noDB)await page.addInitScript(()=>Object.defineProperty(window,'indexedDB',{value:undefined}))
// Seed once. From here on only the game mutates the profile.
await page.addInitScript(({key,seed,prefs})=>{
  if(sessionStorage.seeded)return
  sessionStorage.seeded='1'
  localStorage.setItem(key,JSON.stringify(seed))
  localStorage.setItem('red-city-prefs',JSON.stringify(prefs))
},{key,seed,prefs})
const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
async function points(){
  return page.evaluate(async key=>{
    const prefix=key+'-',out={}
    for(const k of Object.keys(localStorage))if(k.startsWith(prefix))out[k.slice(prefix.length)]=JSON.parse(localStorage.getItem(k))
    if(!window.indexedDB)return out
    const db=await new Promise((ok,fail)=>{
      const req=indexedDB.open('red-city-saves',1)
      req.onsuccess=()=>ok(req.result)
      req.onerror=()=>fail(req.error)
    })
    const rows=await new Promise((ok,fail)=>{
      const req=db.transaction('games').objectStore('games').getAll()
      req.onsuccess=()=>ok(req.result)
      req.onerror=()=>fail(req.error)
    })
    db.close()
    for(const row of rows)if(row.mode&&row.kind)out[row.mode+'-'+row.kind]=row
    return out
  },key)
}
const shot=name=>page.screenshot({path:resolve(output,name+'.jpg'),quality:92})
const button=name=>'[data-btn="'+name+'"]'
const tap=async name=>{
  const target=page.locator(name.startsWith('#')?name:button(name))
  // Skip pointer animation on slow software rasterizers. INPUT=1 also
  // checks hit areas and actual touch (or DESK=1 mouse) dispatch.
  if(process.env.INPUT)return target[desk?'click':'tap']()
  await target.waitFor({state:'visible'})
  await target.evaluate(el=>el.click())
}
const paused=async()=>{
  await tap('#openPause')
  await page.waitForSelector(button('store'))
}
const switchTo=async mode=>{
  await tap('jobs')
  await tap(mode)
  await paused()
}
const saveManual=async()=>{
  await tap('store')
  await page.waitForSelector(button('store')+':has-text("Сохранено")')
}
const apply=async kind=>{
  await tap('load-'+kind)
  await tap('apply-point')
  await page.waitForSelector(button('apply-point'),{state:'hidden'})
  await paused()
}
const checkSlot=(after,before,mode)=>{
  for(const field of ['money','bank','hp','found','inventory','photos','garage','campaign','owned','clip','rounds','completeJobs','driving','firstPerson','vehicleView','day']){
    assert.deepEqual(after[field],before[field],mode+' '+field)
  }
  assert.ok(Math.hypot(after.location.x-before.location.x,after.location.z-before.location.z)<.06,mode+' position')
  for(const field of ['model','variant','hp','color','litres','tyres','audioKit','cab']){
    assert.deepEqual(after.car[field],before.car[field],mode+' car '+field)
  }
  assert.ok(Math.hypot(after.car.x-before.car.x,after.car.z-before.car.z)<.06,mode+' car position')
}
try{
  await page.goto(origin)
  await tap('#story')
  await paused()
  await saveManual()
  await tap('resume')
  await tap('#carView')
  await paused()
  assert.equal((await read()).story.vehicleView,'inside')
  await tap('load-point')
  await apply('manual')
  assert.equal((await read()).story.vehicleView,'follow')
  await tap('resume')
  await tap('#carView')
  await paused()
  for(const mode of ['wedding','explore']){
    await switchTo(mode)
    await saveManual()
  }
  const old=await read(),snapshots=await points()
  assert.equal(old.last,'explore')
  for(const mode of modes){
    const slot=old[mode]
    assert.equal(slot.revision,22)
    assert.equal(slot.money,seed[mode].money)
    assert.deepEqual(slot.photos,seed[mode].photos)
    assert.deepEqual(slot.campaign,campaigns[mode])
    assert.equal(slot.driving,seed[mode].driving)
    assert.equal(snapshots[mode+'-manual'].slot.revision,22)
    assert.equal(snapshots[mode+'-upgrade'].slot.revision,21)
  }
  assert.equal(snapshots['story-before'].slot.vehicleView,'inside')
  assert.equal(old.story.vehicleView,'inside')
  console.log('Prepared v22',Object.keys(snapshots))
  root=next
  await page.reload()
  await page.waitForSelector('#free')
  assert.equal(await page.locator('#launch button').first().getAttribute('id'),'free')
  const afterReload=await read()
  assert.deepEqual({...afterReload,savedAt:old.savedAt},old)
  await tap('#settings')
  for(const name of ['auto','audio','streetChat',desk?'keyboardReverse':'separateReverse']){
    assert.equal(await page.locator('[data-pref="'+name+'"]').getAttribute('aria-pressed'),String(prefs[name]))
  }
  assert.equal(await page.locator('#dialogs [type=range]').inputValue(),String(prefs.sensitivity))
  await tap('#dialogs [data-close]')
  await tap('#free')
  await paused()
  for(const mode of ['explore','wedding','story']){
    if(mode!=='explore')await switchTo(mode)
    const current=await read()
    assert.equal(current.last,mode)
    const slot=current[mode]
    assert.equal(slot.revision,targetVersion)
    for(const name of modes)checkSlot(current[name],old[name],name)
    console.log('Resumed',mode,slot.campaign?.id,slot.money,slot.location,slot.car.model,slot.driving)
  }
  const fresh=await points()
  for(const [name,snapshot] of Object.entries(snapshots))assert.deepEqual(fresh[name],snapshot,name)
  if(!baseline)for(const mode of modes)assert.deepEqual(fresh[mode+'-upgrade23'].slot,old[mode],mode+' backup')
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('red-city-prefs'))),prefs)
  await tap('load-point')
  const kind=baseline?'manual':'upgrade23'
  await page.waitForSelector(button('load-'+kind))
  for(const id of ['manual','before','upgrade'])assert.equal(await page.locator(button('load-'+id)).count(),1)
  await shot('points')
  if(!baseline){
    await page.locator(button('load-upgrade')).evaluate(el=>el.scrollIntoView({block:'end'}))
    await shot('history')
    await apply('manual')
    assert.equal((await read()).story.vehicleView,'follow')
    await tap('load-point')
    await apply('upgrade23')
    checkSlot((await read()).story,old.story,'restored story')
  }
  await page.reload()
  await tap('#story')
  await paused()
  const final=await read()
  for(const mode of modes)checkSlot(final[mode],old[mode],mode)
  const restored=await points()
  for(const [name,snapshot] of Object.entries(fresh)){
    if(name!=='story-before')assert.deepEqual(restored[name],snapshot,name)
  }
  assert.deepEqual(faults,[])
  console.log('Passed v22 → v'+targetVersion,output,Object.keys(restored).length,'points preserved')
}catch(e){
  console.warn(faults)
  await shot('failed').catch(()=>{})
  throw e
}finally{await browser.close()}
