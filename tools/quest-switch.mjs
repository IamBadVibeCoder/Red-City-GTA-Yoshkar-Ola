// Branch from the second story objective, restore a route, and resume after reload.
import {chromium,webkit} from 'playwright'
import {resolve,sep} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const root=resolve(process.argv[2]||'dist')
const url=process.env.BASE_URL||'http://127.0.0.1:38735/'
const wk=process.env.WEBKIT,desk=!!process.env.DESK
const width=+(process.env.WIDTH||(desk?1152:844)),height=+(process.env.HEIGHT||(desk?648:390))
const out=resolve(process.env.QA_DIR||'../red-city-qa/quest28',(wk?'wk':'ch')+(desk?'-desktop':'-touch')+'-'+width)
await mkdir(out,{recursive:true})
const browser=wk?await webkit.launch({executablePath:wk}):await chromium.launch({
  executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await browser.newPage({viewport:{width,height},hasTouch:!desk,isMobile:!desk})
p.setDefaultTimeout(95000)
const faults=[]
p.on('pageerror',e=>{faults.push(e.message);console.error(e.message)})
p.on('response',e=>{if(e.status()>=400)faults.push(e.status()+' '+new URL(e.url()).pathname)})
if(!process.env.BASE_URL)await p.route('**/*',async r=>{
  const u=new URL(r.request().url()),path=resolve(root,u.pathname==='/'?'index.html':decodeURIComponent(u.pathname.slice(1)))
  if(u.origin!==new URL(url).origin||!path.startsWith(root+sep))return r.abort()
  try{await r.fulfill({path})}catch(e){if(e.code!=='ENOENT')throw e;await r.fulfill({status:404})}
})
p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,200));faults.push(m.text().slice(0,80))}})

import {readFileSync} from 'node:fs'
import {Run} from '../src/run.js'
import {World} from '../src/geo/index.js'
import data from '../public/data/world.json' with {type:'json'}

function profile(){
  if(process.env.PROFILE)return JSON.parse(readFileSync(process.env.PROFILE))
  const g=new Run({world:new World(data),mobile:!desk,edition:true,settings:{quality:0,auto:false},
    hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(false,{})
  for(let n=0;n<32&&g.campaign.main.id==='m_1_01';n++){
    if(g.goal)Object.assign(g.player,{x:g.goal.x,z:g.goal.z,ground:g.goal.ground||0,speed:0})
    g.advance(g.dialogue?.options?0:undefined)
  }
  g.save()
  return g.runs
}
const base=profile()
assert.equal(base.story.campaign.id,'m_1_02-g0')
base.story.pin={x:780,z:46,label:'Моя метка'}
await p.addInitScript(seed=>{
  if(sessionStorage.seeded)return
  sessionStorage.seeded='1'
  localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false,voice:false,full:false}))
  localStorage.setItem('red-city-v26-started','true')
  localStorage.setItem('red-city-blues-1',JSON.stringify(seed))
},base)
const read=()=>p.evaluate(()=>JSON.parse(localStorage['red-city-blues-1']).story)
const press=async id=>p.locator(id).first()[desk?'click':'tap']()
const phone=async()=>{
  if(desk)await p.keyboard.press('KeyT')
  else await press('#openPhone')
  await p.waitForSelector('#ks .ks-home')
  assert.equal(await p.locator('#device').count(),0)
}
const select=label=>press('#ks button[aria-label="'+label+'"]')
const shot=async label=>{if(!process.env.NO_SNAP)await p.screenshot({path:out+'/'+label+'.jpg',quality:90})}
const start=async()=>{
  await press('#story')
  await p.waitForSelector('#radar')
}
const active=async()=>{
  const s=await read()
  assert.equal(s.campaign.side?.id,'side_pvz_express')
  for(const key of ['id','i','line'])assert.equal(s.campaign.main[key],base.story.campaign.main[key])
  await p.waitForFunction(()=>/Доп/i.test(document.querySelector('#chapter')?.textContent))
  console.log('side',s.campaign.id,s.money)
}
const resumed=async()=>{
  const s=await read()
  assert.ok(!s.pin)
  assert.equal(s.campaign.side,null)
  assert.equal(s.campaign.id,base.story.campaign.id)
  assert.deepEqual(s.campaign.state.choices,base.story.campaign.state.choices)
  assert.deepEqual(s.checkpoint,base.story.checkpoint)
  assert.equal(s.money,base.story.money)
  await p.waitForFunction(()=>/Сюжет/i.test(document.querySelector('#chapter')?.textContent))
  console.log('story',s.campaign.id,s.money)
}
const take=async()=>{
  await phone()
  await select('ПВЗ-Трекер')
  await select('Начать')
  await p.waitForSelector('#ks .ks-confirm')
  assert.equal((await read()).campaign.side,null)
  await shot('confirm')
  await select('Взять задание')
  await p.waitForSelector('#ks',{state:'detached'})
  await active()
}
try{
  await p.goto(url,{waitUntil:'domcontentloaded'})
  await start()
  await phone()
  await select('Вызвать такси')
  await press('#taxi-app [data-hire=back]')
  await select('Сервисы')
  assert.equal(await p.locator('.ks-services button').count(),9)
  await select('Все приложения')
  await select('К цели сюжета')
  await resumed()
  await take()
  await p.reload({waitUntil:'domcontentloaded'})
  await start()
  await active()
  await phone()
  await shot('phone-side')
  await select('Вернуться к истории')
  await resumed()
  await take()
  if(desk)await p.keyboard.press('KeyJ')
  else await press('#mission')
  await p.waitForSelector('[data-btn=toMain]')
  await shot('jobs')
  await press('[data-btn=toMain]')
  await resumed()
  await p.reload({waitUntil:'domcontentloaded'})
  await start()
  await resumed()
  await phone()
  await shot('phone-main')
  assert.deepEqual(faults,[])
  console.log('RESTORE OK',width,height)
}catch(e){
  console.log('faults',faults,await p.locator('body').innerText().then(s=>s.slice(0,200)).catch(()=>'-'))
  await shot('error').catch(()=>{})
  throw e
}finally{await browser.close()}
