// Browser migration, real guest launch, story persistence and touch controls.
import {chromium,webkit} from 'playwright'
import {resolve,sep} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const root=resolve(process.argv[2]||'dist')
const url=process.env.BASE_URL||'http://127.0.0.1:38735/'
const wk=process.env.WEBKIT,desk=!!process.env.DESK
const width=+(process.env.WIDTH||(desk?1152:844)),height=+(process.env.HEIGHT||(desk?648:390))
const out=resolve(process.env.QA_DIR||'../red-city-qa/blues26-test',(wk?'wk':'ch')+(desk?'-desktop':'-touch')+'-'+width)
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
p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,200));faults.push(m.text().slice(0,80))}})
await p.addInitScript(()=>{
  if(sessionStorage.seeded)return
  sessionStorage.seeded='1'
  localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,audio:true,voice:true,auto:false,sensitivity:1.123}))
  const slot={location:{x:1200,z:100},money:9999999}
  const keys=['red-city-1','red-city-1-story-before','red-city-1-explore-manual','red-city-1-wedding-upgrade23']
  for(const key of keys)localStorage.setItem(key,JSON.stringify({campaign:true,last:'explore',story:slot,explore:slot,wedding:slot}))
  const req=indexedDB.open('red-city-saves',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('games')
  req.onsuccess=()=>{
    const tx=req.result.transaction('games','readwrite')
    for(const key of keys)tx.objectStore('games').put(slot,key)
    tx.objectStore('games').put({keep:true},'control')
    req.result.close()
  }
})
const snap=name=>p.screenshot({path:out+'/'+name+'.jpg',quality:92,timeout:85000})
const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('red-city-blues-1')))
const press=async id=>p.locator(id)[desk?'click':'tap']({timeout:80000})
const next=async()=>desk?p.keyboard.press('KeyE'):press('#answers button')
const show=async sel=>p.locator(sel).first().waitFor({state:'visible',timeout:85000})
const waitId=id=>p.waitForFunction(id=>JSON.parse(localStorage['red-city-blues-1'])?.story?.campaign?.id===id,id,{timeout:85000})
try{
  await p.goto(url,{waitUntil:'domcontentloaded'})
  await show('#story')
  const reset=await p.evaluate(async()=>{
    const keys=await new Promise(resolve=>{
      const r=indexedDB.open('red-city-saves',1)
      r.onsuccess=()=>{const q=r.result.transaction('games').objectStore('games').getAllKeys();q.onsuccess=()=>resolve(q.result)}
    })
    return [Object.keys(localStorage).filter(k=>k.startsWith('red-city-1')),keys,JSON.parse(localStorage['red-city-prefs']).sensitivity]
  })
  assert.deepEqual(reset,[[],['control'],1.123])
  assert.match(await p.locator('#story').innerText(),/Начать сюжет/)
  const voice=p.waitForResponse(r=>r.url().includes('voices/blues/d_1_01_01'),{timeout:80000})
  await press('#story')
  await show('#dialogtext')
  assert.ok((await voice).ok())
  const a=await read()
  assert.equal(a.story.money,14500)
  assert.equal(a.story.campaign.version,4)
  assert.ok(!a.wedding&&!a.explore)
  console.log('reset OK',reset)
  await snap('intro')
  await next()
  await waitId('d_1_01_02')
  await show('#answers button')
  await snap('answer')
  await p.evaluate(()=>{localStorage.setItem('red-city-1',JSON.stringify({last:'explore',story:{money:123}}))})
  await p.reload({waitUntil:'domcontentloaded'})
  await show('#story')
  assert.match(await p.locator('#story').innerText(),/Продолжить/)
  await press('#story')
  await show('#dialogtext')
  await waitId('d_1_01_02')
  assert.equal((await read()).story.money,14500)
  for(const id of ['d_1_01_03','d_1_01_note','m_1_01-g1']){
    await next()
    await waitId(id)
    await p.waitForTimeout(330)
  }
  await show('#radar')
  await snap('play')
  await press('#openPhone')
  assert.equal(await p.locator('#device').count(),0)
  await show('.ks-start')
  await snap('phone')
  assert.deepEqual(faults,[])
  console.log('play OK',url,desk?'desktop':'mobile',width,height)
} catch(e){
  console.error(faults,await p.locator('body').innerText().then(s=>s.slice(0,330)).catch(()=>'-'))
  await snap('error').catch(()=>{})
  throw e
} finally{await browser.close()}
