// Cinematic reference captures on the development server (BASE_URL with window.rc).
import {chromium,webkit} from 'playwright'
import {resolve,sep} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const root=resolve(process.argv[2]||'dist')
const url=process.env.BASE_URL||'http://127.0.0.1:38735/'
const wk=process.env.WEBKIT,desk=!!process.env.DESK
const width=+(process.env.WIDTH||(desk?1152:844)),height=+(process.env.HEIGHT||(desk?648:390))
const out=resolve(process.env.QA_DIR||'../red-city-qa/blues26-dev',(wk?'wk':'ch')+(desk?'-desktop':'-touch')+'-'+width)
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
p.on('console',m=>{if(m.type()==='error')console.warn(m.text().slice(0,200))})
await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:1,audio:false,auto:false})))
try{
  await p.goto(url,{waitUntil:'domcontentloaded'})
  await p.locator('#story').click({timeout:40000})
  await p.waitForSelector('#dialogtext')
  await p.waitForTimeout(1200)
  for(let i=0;i<5;i++){
    console.log(await p.evaluate(()=>({t:rc.t,id:rc.dialogue?.id,n:rc.film?.actors?.length,c:rc.graphics.camera.position.toArray(),name:rc.goal?.label})))
    await p.screenshot({path:out+'/intro'+i+'.jpg',quality:94})
    if(i<4)await p.locator('#answers button').first().click()
    await p.waitForTimeout(430)
  }
  console.log('faults',faults)
}finally{await browser.close()}
