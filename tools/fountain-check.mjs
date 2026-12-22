// Start with an isolated v23 guest save where the old slope went below the square.
import {chromium,webkit} from 'playwright'
import {resolve,sep} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const root=resolve(process.argv[2]||'dist')
const url=process.env.BASE_URL||'http://127.0.0.1:38735/'
const wk=process.env.WEBKIT,desk=!!process.env.DESK
const width=+(process.env.WIDTH||(desk?1152:844)),height=+(process.env.HEIGHT||(desk?648:390))
const out=resolve(process.env.QA_DIR||'../red-city-qa/fountain24',(wk?'wk':'ch')+(desk?'-desktop':'-touch')+'-'+width)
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
const before=!!process.env.BEFORE
await p.addInitScript(()=>{
  if(sessionStorage.seeded)return
  sessionStorage.seeded='1'
  localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,audio:false,auto:false}))
  localStorage.setItem('red-city-1',JSON.stringify({last:'explore',savedAt:Date.now(),explore:{
    revision:23,location:{x:843.2,z:41.1,ground:-2.825,yaw:-Math.PI/2},view:-Math.PI/2,
    minutes:884,day:4,bank:9900,money:2100}}))
})
const snap=name=>p.screenshot({path:out+'/'+name+'.jpg',quality:94})
const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('red-city-1')).explore)
const ready=async()=>{
  await p.locator('#free')[desk?'click':'tap']({timeout:80000})
  await p.waitForSelector('#radar',{timeout:60000})
  await p.waitForTimeout(1400)
}
async function move(forward){
  if(desk){
    const key=forward?'w':'s'
    await p.keyboard.down(key)
    await p.waitForTimeout(forward?2400:4600)
    await p.keyboard.up(key)
  }else{
    const box=await p.locator('#stick').boundingBox()
    const x=box.x+box.width/2,y=box.y+box.height/2
    await p.evaluate(({x,y,dy})=>{
      const el=document.querySelector('#stick')
      const emit=(type,v)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerType:'touch',pointerId:5,clientX:x,clientY:y+v}))
      emit('pointerdown',0);emit('pointermove',dy)
      window.finishTouch=()=>emit('pointerup',dy)
    },{x,y,dy:forward?-40:40})
    await p.waitForTimeout(forward?2400:4600)
    await p.evaluate(()=>finishTouch())
  }
  await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
  return read()
}
try{
  await p.goto(url,{waitUntil:'domcontentloaded'})
  await ready()
  const a=await read()
  console.log('load',a.location,a.swimming)
  await snap('rim')
  assert.equal(a.money,2100)
  assert.equal(a.bank,9900)
  if(before)assert.ok(a.location.ground< -2)
  else{
    assert.equal(a.location.ground,0)
    assert.equal(a.swimming,false)
    const b=await move(true)
    console.log('against rim',b.location,b.swimming)
    assert.ok(b.location.x>=842.99&&b.location.x<=843.3&&!b.swimming)
    assert.equal(b.location.ground,0)
    const c=await move(false)
    console.log('away',c.location,c.swimming)
    assert.ok(c.location.x>844.2&&!c.swimming)
    assert.equal(c.location.ground,0)
    await snap('plaza')
    await p.reload({waitUntil:'domcontentloaded'})
    await ready()
    const d=await read()
    assert.equal(d.money,a.money)
    assert.equal(d.bank,a.bank)
    assert.equal(d.location.ground,0)
    assert.ok(Math.abs(d.location.x-c.location.x)<.12&&!d.swimming)
    console.log('restored',d.location,d.money,d.bank)
  }
  assert.deepEqual(faults,[])
} catch(error){await snap('error').catch(()=>{});throw error}
finally{await browser.close()}
