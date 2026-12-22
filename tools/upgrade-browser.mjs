import {chromium,webkit} from 'playwright'
import {readFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const w=+(process.env.WIDTH||568),h=+(process.env.HEIGHT||320),wk=process.env.WEBKIT,desk=!!process.env.DESK
const path=process.env.QA_DIR||'../red-city-qa/upgrade20'
const folder=path+'/'+(wk?'wk':'ch')+w
await mkdir(folder,{recursive:true})
const browser=wk?await webkit.launch({executablePath:wk}):await chromium.launch({
  executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const issues=[]
const context=await browser.newContext({viewport:{width:w,height:h},isMobile:!desk,hasTouch:!desk})
const seed=await readFile(path+'/explore.json','utf8')
const url=process.env.QA_URL||'http://127.0.0.1:5187/'
let p
async function open(n){
  p=await context.newPage()
  p.setDefaultTimeout(75000)
  p.on('pageerror',e=>issues.push(e.stack?.slice(0,480)||String(e)))
  if(!n)await p.addInitScript(seed=>{
    localStorage.setItem('red-city-1',seed)
    localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false}))
  },seed)
  await p.goto(url)
  await p.waitForSelector('#free')
  await shot('menu'+n)
}
const tap=sel=>desk?p.locator(sel).click():p.locator(sel).tap()
const shot=name=>p.screenshot({path:folder+'/'+name+'.jpg',quality:94})
const start=async mode=>{
  const id=await p.locator('#launch button').first().getAttribute('id')
  assert.equal(id,mode)
  if(desk)await p.keyboard.press('Enter')
  else await tap('#'+mode)
  await p.waitForFunction(()=>window.rc?.started&&document.querySelector('#splash').hidden)
}
const read=()=>p.evaluate(()=>({mode:rc.phase,story:rc.runs.story.campaign.id,wedding:rc.runs.wedding.campaign.id,
  x:rc.player.x,z:rc.player.z,door:rc.door?.id,hp:rc.player.hp,bank:rc.bank,money:rc.money,water:rc.inventory['Вода'],cam:rc.cameraYaw}))
const near=(a,b)=>{for(const k of Object.keys(a)){
  if(typeof a[k]==='number')assert.ok(Math.abs(a[k]-b[k])<.05,k+' '+JSON.stringify([a,b]))
  else assert.equal(a[k],b[k],k)
}}
try{
  await open(0)
  const latest=JSON.parse(seed).last
  const warm=await p.evaluate(()=>rc.graphics.terrain.focus)
  const spot=JSON.parse(seed)[latest||'story'].location
  assert.ok(Math.hypot(warm.x-spot.x,warm.z-spot.z)<.01,'Continue location was not preloaded')
  if(latest==='explore'){
    await start('free')
    const e=JSON.parse(seed).explore
    near({bank:e.bank,money:e.money,water:3,x:e.location.x,z:e.location.z,hp:78},await read())
    await p.evaluate(()=>{rc.load(false,rc.runs);rc.ui.update()})
  }else await start('story')
  const s=JSON.parse(seed).story,r=await read()
  near({story:s.campaign.id,bank:s.bank,money:s.money,water:3,x:s.location.x,z:s.location.z,hp:78},r)
  await p.evaluate(()=>{rc.load(true,rc.runs);rc.ui.update()})
  await tap('#openPause');await tap('[data-btn=store]')
  assert.equal(await p.locator('[data-btn=store] span').textContent(),'Сохранено')
  await tap('[data-btn=resume]')
  const first=await read()
  await p.close()
  await open(1);await start('free')
  near(first,await read())
  await p.evaluate(()=>{
    const d=rc.world.doors[213]
    Object.assign(rc.player,{x:d.x+d.nx,z:d.z+d.nz,yaw:-.58})
    rc.enter(d,d.tenants[0]);rc.player.z-=.64
    rc.cameraYaw=.71;rc.money+=39
  })
  const inside=await read()
  await p.reload()
  await p.waitForSelector('#free')
  await shot('continued')
  await start('free')
  near(inside,await read())
  await shot('back')
  const third=await p.evaluate(()=>{rc.load(false,rc.runs,true);rc.save();return rc.phase})
  assert.equal(third,'wedding')
  const wedding=await read()
  await p.close()
  await open(2);await start('wedding')
  near(wedding,await read())
  console.log('ok',w,h,{r,first,inside,wedding})
  assert.deepEqual(issues,[])
}catch(e){console.error(issues);await shot('failed').catch(()=>{});throw e}
finally{await browser.close()}
