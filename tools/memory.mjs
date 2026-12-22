import {chromium,webkit} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const w=+(process.env.WIDTH||568),h=+(process.env.HEIGHT||320),wk=process.env.WEBKIT,desk=!!process.env.DESK
const path=process.env.QA_DIR||'../red-city-qa/savepoints22'
const folder=path+'/'+(wk?'wk':'ch')+w
await mkdir(folder,{recursive:true})
const browser=wk?await webkit.launch({executablePath:wk}):await chromium.launch({
  executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const issues=[]
const context=await browser.newContext({viewport:{width:w,height:h},isMobile:!desk,hasTouch:!desk})
const url=process.env.QA_URL||'http://127.0.0.1:5187/'
async function enter(){
  const p=await context.newPage()
  p.setDefaultTimeout(75000)
  p.on('pageerror',e=>{issues.push(String(e));console.log('error',e.message)})
  p.on('console',e=>{if(e.type()==='error')issues.push(e.text().slice(-340))})
  await p.addInitScript(disable=>{
    if(disable)Object.defineProperty(window,'indexedDB',{value:undefined})
    localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false}))
  },!!process.env.NO_DB)
  await p.goto(url)
  await p.waitForSelector('#free')
  await p.evaluate(()=>{
    const real=rc.frame
    rc.frame=ts=>{
      if(!document.getElementById('splash').hidden){rc.last=ts-1000/30;real(ts)}
      else window.ready=true
    }
    window.paint=()=>{rc.graphics.draw(rc,1/30);rc.ui.update()}
  })
  await p.locator('#free')[desk?'click':'tap']()
  await p.waitForFunction(()=>window.ready)
  await p.evaluate(()=>paint())
  return p
}
let p
const tap=sel=>p.locator(sel.startsWith('#')?sel:'[data-btn="'+sel+'"]')[desk?'click':'tap']()
const shot=name=>p.screenshot({path:folder+'/'+name+'.jpg',quality:94})
const read=()=>p.evaluate(()=>[rc.phase,rc.money,rc.bank,rc.player.x,rc.player.z,rc.door?.id,rc.tenant?.name,rc.runs.wedding.money])
async function load(kind){
  await tap('#openPause');await tap('load-point')
  await tap('load-'+kind)
  await shot('review-'+kind)
  await tap('apply-point')
  await p.waitForFunction(()=>rc.menu===null&&!rc.failedSave)
  await p.evaluate(()=>paint())
}
try{
  p=await enter()
  await p.evaluate(()=>{
    rc.runs.wedding={money:91513}
    rc.minutes=1010
    rc.money=4441;rc.bank=7383
    const d=rc.world.doors[213]
    rc.travel({x:d.x+d.nx,z:d.z+d.nz,yaw:Math.atan2(-d.nx,d.nz)})
    rc.enter(d,d.tenants[0])
    rc.save()
    paint()
  })
  const first=await read()
  assert.equal(first[5],213)
  await tap('#openPause')
  await tap('store')
  await p.waitForFunction(()=>document.querySelector('[data-btn=store] span')?.textContent==='Сохранено')
  await shot('saved')
  await tap('resume')
  await p.evaluate(()=>{
    rc.leave()
    rc.travel({x:1228.05,z:-46.8,yaw:.351})
    rc.money=7111;rc.bank=10174
    rc.runs.wedding.money=93212
    rc.save()
    paint()
  })
  const next=await read()
  console.log(first,next)
  await load('manual')
  const restored=await read()
  assert.deepEqual(restored,[...first.slice(0,-1),next.at(-1)])
  await load('before')
  assert.deepEqual(await read(),next)
  await p.close()
  p=await enter()
  const prior=p
  await load('manual')
  assert.deepEqual(await read(),restored)
  console.log('recovered after reload',restored)
  p=await enter()
  await prior.waitForSelector('#other-session')
  assert.equal(await prior.evaluate(()=>{rc.money=1;return !!rc.save()}),false)
  await prior.screenshot({path:folder+'/inactive.jpg',quality:93})
  await prior.close()
  const second=await p.evaluate(()=>JSON.parse(localStorage.getItem('red-city-1')).explore.money)
  assert.equal(second,4441)
  await p.evaluate(()=>{rc.money=5600;rc.save()})
  await load('manual')
  assert.deepEqual(await read(),restored)
  assert.deepEqual(issues,[])
  console.log('passed',w,h,process.env.NO_DB?'local':'idb')
}catch(e){
  console.log('issues',issues)
  await shot('failed').catch(()=>{})
  throw e
}finally{await browser.close()}
