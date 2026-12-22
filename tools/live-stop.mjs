import {webkit,chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const wk=process.env.WEBKIT,folder=process.env.QA_DIR||'../red-city-qa/live-stop'
const url=process.env.BASE_URL||'http://127.0.0.1:4187/'
const browser=wk?await webkit.launch({executablePath:wk}):await chromium.launch({
  executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const width=+(process.env.WIDTH||812),height=+(process.env.HEIGHT||375)
const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true})
const issues=[]
p.on('pageerror',err=>issues.push(err.message))
p.on('response',resp=>{if(resp.status()>=400)issues.push(resp.status()+' '+new URL(resp.url()).pathname)})
p.setDefaultTimeout(75000)
const tap=sel=>p.locator(sel).first().tap()
const shot=s=>p.screenshot({path:folder+'/'+s+'.jpg',quality:94})
const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('red-city-1'))?.explore)
try{
  await mkdir(folder,{recursive:true})
  // Open a pre-update slot within walking distance of the stop. Use the
  // public buttons and the running clock for the ride itself.
  await p.addInitScript(()=>{
    if(localStorage.getItem('red-city-1'))return
    const location={x:2232.2,z:1012.4,yaw:-2}
    localStorage.setItem('red-city-1',JSON.stringify({last:'explore',savedAt:Date.now(),explore:{
      location,view:-2,minutes:985,money:3800,bank:2400,hp:100
    }}))
  })
  await p.goto(url)
  await tap('#free')
  await p.waitForSelector('[data-pad=act]')
  console.log('Initial action',await p.locator('[data-pad=act]').innerText())
  await tap('[data-pad=act]')
  await p.waitForSelector('[data-line]')
  const services=await p.locator('[data-line] .line-tag').allTextContents()
  const opt=process.env.LINE
  if(opt&&services.includes(opt))await tap('[data-line="'+services.indexOf(opt)+'"]')
  const label=await p.locator('[data-line][aria-pressed=true] .line-tag').textContent()
  const verb=await p.locator('[data-wait]').innerText()
  console.log('Departures',services,'selected',label,verb)
  await shot('departures')
  await tap('[data-wait]')
  if(!verb.includes('Сесть')){
    await p.waitForSelector('[data-pad=act]:has-text("40 ₽")',{timeout:210000})
    const offered=await p.locator('[data-pad=act]').innerText()
    console.log('Arrived',offered)
    assert.ok(offered.includes(label))
    await shot('arrived')
    await tap('[data-pad=act]')
  }
  await tap('#openPhone')
  await p.waitForSelector('#onboard')
  console.log('Boarded',await p.locator('#onboard').innerText())
  assert.ok((await p.locator('#onboard b').textContent()).includes(label))
  if(await p.locator('[data-btn=services]').count())await p.locator('[data-btn=services]').click()
  await tap('[data-btn=app4]')
  await shot('feed')
  await p.waitForTimeout(4300)
  await shot('onboard')
  await tap('[data-close]')
  await tap('#openPause')
  await tap('[data-btn=store]')
  await p.waitForSelector('[data-btn=store]:has-text("Сохранено")')
  const save=await read()
  assert.equal(save.money,3760)
  assert.ok(save.transit)
  await p.reload()
  await tap('#free')
  await tap('#openPhone')
  await p.waitForSelector('#onboard')
  assert.ok((await p.locator('#onboard b').textContent()).includes(label))
  await shot('resume')
  await tap('#closePhone')
  await tap('#openPause')
  const loaded=await read()
  assert.equal(loaded.money,save.money)
  assert.ok(loaded.transit)
  assert.deepEqual(issues,[])
  console.log('Kept passenger after reload, one fare',loaded.money,label)
}catch(e){
  console.warn(issues)
  await shot('error').catch(()=>{})
  throw e
}finally{await browser.close()}
