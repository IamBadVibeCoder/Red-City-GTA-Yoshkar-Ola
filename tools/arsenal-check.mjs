// Guest profile using a four-slot arsenal and two street pickups.
import {chromium,webkit} from 'playwright'
import {resolve,sep} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const root=resolve(process.argv[2]||'dist')
const url=process.env.BASE_URL||'http://127.0.0.1:38735/'
const wk=process.env.WEBKIT,desk=!!process.env.DESK
const width=+(process.env.WIDTH||(desk?1152:844)),height=+(process.env.HEIGHT||(desk?648:390))
const out=resolve(process.env.QA_DIR||'../red-city-qa/arsenal25-prod',(wk?'wk':'ch')+(desk?'-desktop':'-touch')+'-'+width)
await mkdir(out,{recursive:true})
const browser=wk?await webkit.launch({executablePath:wk}):await chromium.launch({
  executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await browser.newPage({viewport:{width,height},hasTouch:!desk,isMobile:!desk})
p.setDefaultTimeout(45000)
const faults=[]
p.on('pageerror',e=>{faults.push(e.message);console.error(e.message)})
p.on('response',e=>{if(e.status()>=400)faults.push(e.status()+' '+new URL(e.url()).pathname)})
if(!process.env.BASE_URL)await p.route('**/*',async r=>{
  const u=new URL(r.request().url()),path=resolve(root,u.pathname==='/'?'index.html':decodeURIComponent(u.pathname.slice(1)))
  if(u.origin!==new URL(url).origin||!path.startsWith(root+sep))return r.abort()
  try{await r.fulfill({path})}catch(e){if(e.code!=='ENOENT')throw e;await r.fulfill({status:404})}
})
await p.addInitScript(()=>{
  if(sessionStorage.seeded)return
  sessionStorage.seeded='1'
  localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,audio:false,auto:false}))
  localStorage.setItem('red-city-1',JSON.stringify({last:'explore',savedAt:Date.now(),explore:{
    revision:23,location:{x:1228.05,z:-46.8,yaw:.351,ground:0},view:.2,
    minutes:884,day:4,bank:9900,money:2100,found:[0,15,46],weapon:2,
    clip:[0,8,2,14],rounds:[0,9,16,31],owned:[true,true,true,true],
    drops:[{x:1228.68,z:-46.33,ground:0,yaw:2.2,id:1,count:9,left:120},
      {x:1228.67,z:-47.28,ground:0,yaw:7.2,id:6,count:15,left:120}]}}))
})
const snap=name=>p.screenshot({path:out+'/'+name+'.jpg',quality:94})
const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('red-city-1')).explore)
const ready=async()=>{
  await p.locator('#free')[desk?'click':'tap']({timeout:80000})
  await p.waitForSelector('#radar',{timeout:60000})
  await p.waitForTimeout(1000)
}
try{
  await p.goto(url,{waitUntil:'domcontentloaded'})
  await ready()
  const action=p.locator('#prompt [data-pad=act]')
  await action.waitFor({state:'visible'})
  await p.waitForFunction(()=>JSON.parse(localStorage['red-city-1']).explore.rounds[1]===18)
  const a=await read()
  assert.deepEqual(a.clip.slice(0,4),[0,8,2,14])
  assert.equal(a.weapon,2)
  assert.equal(a.owned.length,10)
  assert.equal(a.drops.length,1)
  assert.match(await action.innerText(),/подобрать/i)
  await snap('pickup')
  if(desk)await p.keyboard.press('KeyE')
  else await action.tap()
  await p.waitForFunction(()=>JSON.parse(localStorage['red-city-1']).explore.weapon===6)
  const next=await read()
  assert.equal(next.clip[6],15)
  assert.equal(next.rounds[6],0)
  assert.equal(next.owned[6],true)
  assert.ok(!next.drops?.length)
  await p.reload({waitUntil:'domcontentloaded'})
  await ready()
  const last=await read()
  assert.equal(last.bank,9900);assert.equal(last.money,2100)
  assert.deepEqual(last.found,[0,15,46])
  assert.deepEqual(last.owned,next.owned)
  assert.deepEqual(last.clip,next.clip);assert.deepEqual(last.rounds,next.rounds)
  assert.equal(last.weapon,6)
  assert.ok(!last.drops?.length)
  assert.match(await p.locator('#ammo').innerText(),/15/)
  await snap('restored')
  assert.deepEqual(faults,[])
  console.log({url,wk:!!wk,desk,width,weapon:last.weapon,clip:last.clip,rounds:last.rounds,faults})
} catch(error){await snap('error').catch(()=>{});throw error}
finally{await browser.close()}
