// Use only the production interface, in an isolated guest browser.
// A test launch beside a kerb is used to avoid scripted walking.
import {chromium,webkit} from 'playwright'
import {resolve,sep} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const root=resolve(process.argv[2]||'dist')
const url=process.env.BASE_URL||'http://127.0.0.1:38735/'
const wk=process.env.WEBKIT,desk=!!process.env.DESK
const width=+(process.env.WIDTH||(desk?1152:844)),height=+(process.env.HEIGHT||(desk?648:390))
const out=resolve(process.env.QA_DIR||'../red-city-qa/taxi33',(wk?'wk':'ch')+(desk?'-desktop':'-touch')+'-'+width)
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
  localStorage.setItem('red-city-v26-started','true')
  localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,audio:false,auto:false}))
  localStorage.setItem('red-city-blues-1',JSON.stringify({last:'explore',savedAt:Date.now(),explore:{
    location:{x:1235,z:26,yaw:-2.8},revision:23,minutes:985,day:4,bank:9900,money:2100}}))
})
const snap=s=>p.screenshot({path:out+'/'+s+'.jpg',quality:92})
const click=s=>p.locator(s)[desk?'click':'tap']()
const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('red-city-blues-1')).explore)
const ready=async()=>{
  await click('#free')
  await p.waitForSelector('#openPhone')
}
const phone=()=>desk?p.keyboard.press('t'):click('#openPhone')
const act=()=>desk?p.keyboard.press('e'):click('[data-pad=act]')
const waitForSave=fn=>p.waitForFunction(fn)
try{
  await p.goto(url,{waitUntil:'domcontentloaded'})
  await ready()
  await phone()
  await snap('phone')
  await click('[data-btn=hire]')
  await snap('places')
  await click('[data-hire=map]')
  await p.locator('.rc-atlas input').fill('Лебедева 29')
  await p.locator('[data-item]').first()[desk?'click':'tap']()
  await p.waitForSelector('[data-entry], [data-action=taxi]')
  if(await p.locator('[data-entry]').count())await click('[data-entry="0"]')
  const pick=p.locator('[data-action=taxi]')
  await pick.scrollIntoViewIfNeeded()
  const b=await pick.boundingBox()
  await click('[data-action=taxi]')
  if(!desk){
    // The old layout put an express destination under this second tap.
    await p.waitForTimeout(110)
    await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2)
  }
  await p.waitForSelector('[data-hire=order]')
  assert.match(await p.locator('.hire-price').innerText(),/Лебедева/)
  await snap('address')
  await click('[data-hire=change]')
  await click('.rc-atlas [data-action=close]')
  assert.match(await p.locator('.hire-price').innerText(),/Лебедева/)
  await click('[data-hire=exit]')
  await phone()
  await click('[data-btn=hire]')
  assert.match(await p.locator('.hire-price').innerText(),/Лебедева/)
  await p.locator('[data-hire]').filter({hasText:'Патриаршая площадь'}).first()[desk?'click':'tap']()
  await snap('quote')
  await click('[data-hire=order]')
  const called=await read()
  console.log('ordered',called.hire?.target,called.hire?.price)
  assert.equal(called.money,2100)
  assert(called.hire&&!called.hire.paid)
  assert.equal(called.hire.target.label,'Патриаршая площадь')
  const {price,from}=called.hire
  await waitForSave(()=>JSON.parse(localStorage.getItem('red-city-blues-1')).explore.hire?.approach===0)
  // Restart at the door using a synthetic position, without modifying
  // money, the call, the route, or any of the subsequent game state.
  await p.evaluate(()=>{
    const s=JSON.parse(localStorage.getItem('red-city-blues-1')),c=s.explore.hire.pose
    s.explore.location={x:c.x+1.69*Math.cos(c.yaw),z:c.z+1.69*Math.sin(c.yaw),yaw:c.yaw-Math.PI/2}
    localStorage.setItem('red-city-blues-1',JSON.stringify(s))
  })
  const atDoor=await read()
  // Restore the door fixture once after the outgoing tab's pagehide write.
  await p.addInitScript(atDoor=>{
    if(sessionStorage.door)return
    sessionStorage.door='1'
    localStorage.setItem('red-city-blues-1',JSON.stringify({last:'explore',savedAt:Date.now(),explore:atDoor}))
  },atDoor)
  await p.reload({waitUntil:'domcontentloaded'})
  await ready()
  await p.waitForSelector('[data-pad=act]:has-text("Сесть в такси")')
  await snap('door')
  await act()
  await waitForSave(()=>JSON.parse(localStorage.getItem('red-city-blues-1')).explore.hire?.paid)
  const paid=await read()
  assert.equal(paid.money,2100-price)
  await p.waitForSelector('[data-pad=act]:has-text("Пропустить")')
  await p.waitForTimeout(540)
  await snap('drive')
  await click('#carView')
  await p.waitForSelector('#hud.inCabin')
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))))
  await snap('inside')
  await phone()
  await p.waitForSelector('#onboard')
  await snap('onboard')
  await click('#closePhone')
  await p.reload({waitUntil:'domcontentloaded'})
  await ready()
  await p.waitForSelector('[data-pad=act]:has-text("Пропустить")')
  const resumed=await read()
  console.log('resumed',resumed.money,resumed.hire?.at)
  assert.equal(resumed.money,paid.money)
  assert.equal(resumed.hire?.paid,true)
  await act()
  await p.waitForSelector('[data-hire=skip]')
  await snap('fee')
  await click('[data-hire=skip]')
  await waitForSave(()=>!JSON.parse(localStorage.getItem('red-city-blues-1')).explore.hire)
  const end=await read()
  assert.equal(end.money,2100-price-90)
  assert.equal(end.bank,9900)
  assert.ok(Math.hypot(end.location.x-from.x,end.location.z-from.z)>80)
  await p.waitForTimeout(650)
  await snap('arrive')
  await p.reload({waitUntil:'domcontentloaded'})
  await ready()
  const back=await read()
  assert.equal(back.money,end.money)
  assert.ok(!back.hire)
  assert.ok(Math.hypot(end.location.x-back.location.x,end.location.z-back.location.z)<.5)
  console.log('finished',back.location,back.money)
  assert.deepEqual(faults,[])
}catch(e){
  await snap('error').catch(()=>{})
  console.log((await p.locator('body').innerText()).slice(0,540))
  throw e
}finally{await browser.close()}
