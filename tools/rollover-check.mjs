import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {strict as assert} from 'node:assert'
import {chromium,webkit} from 'playwright'
const old=resolve(process.argv[2])
const url=process.env.QA_URL||'http://127.0.0.1:4291/'
const wk=process.env.WEBKIT
const browser=wk?await webkit.launch({executablePath:wk}):await chromium.launch({
  executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await browser.newPage({viewport:{width:720,height:340},hasTouch:true})
p.setDefaultTimeout(75000)
const errors=[],deferred=[]
let updated=false
try{
  const html=await readFile(resolve(old,'index.html'),'utf8')
  const files=JSON.parse(html.match(/const files = (\[.*?\])/)[1])
  const locate=prefix=>files.find(path=>path.startsWith('./assets/'+prefix+'-'))
  await p.route(url+'**',async route=>{
    const location=new URL(route.request().url()).pathname
    if(updated){
      if(location.endsWith('.js'))deferred.push('.'+location)
      return route.continue()
    }
    const path=resolve(old,location==='/'?'index.html':location.slice(1))
    if(!path.startsWith(old+'/'))return route.abort()
    return route.fulfill({path})
  })
  p.on('pageerror',err=>errors.push(err.message))
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false})))
  await p.goto(url)
  await p.waitForSelector('#free')
  updated=true
  const required={indoors:'makeRoom','evidence-app':'evidenceList',hair:'default'}
  for(const name in required){
    const path=locate(name)
    assert.ok(path)
    const loaded=await p.evaluate(async path=>Object.keys(await import(path)),path)
    assert.ok(loaded.includes(required[name]),path)
    assert.ok(deferred.includes(path),path+' was not fetched from newer deployment')
  }
  await p.locator('#free').tap()
  await p.waitForSelector('#radar')
  await p.locator('#openPause').tap()
  await p.waitForSelector('[data-btn=store]')
  const state=await p.evaluate(()=>JSON.parse(localStorage.getItem('red-city-1')))
  assert.ok(state.explore.location)
  await p.reload()
  await p.waitForSelector('#free')
  assert.match(await p.locator('#free').innerText(),/Продолжить/)
  const after=await p.evaluate(()=>JSON.parse(localStorage.getItem('red-city-1')))
  // The old release writes a final timestamp on pagehide.
  assert.ok(after.savedAt>=state.savedAt)
  assert.deepEqual({...after,savedAt:state.savedAt},state)
  await p.locator('#free').tap()
  await p.waitForSelector('#radar')
  await p.locator('#openPause').tap()
  const tap=key=>p.locator('[data-btn="'+key+'"]').tap()
  await tap('load-point')
  await p.waitForSelector('[data-btn=load-upgrade]')
  if(process.env.QA_DIR)await p.screenshot({path:process.env.QA_DIR+'/'+(wk?'wk':'ch')+'-previous.jpg',quality:94})
  await tap('load-upgrade')
  await tap('apply-point')
  await p.waitForSelector('[data-btn=apply-point]',{state:'hidden'})
  await p.locator('#openPause').tap()
  const resumed=await p.evaluate(()=>JSON.parse(localStorage.getItem('red-city-1')).explore)
  assert.equal(resumed.money,state.explore.money)
  assert.equal(resumed.bank,state.explore.bank)
  assert.ok(Math.hypot(resumed.location.x-state.explore.location.x,resumed.location.z-state.explore.location.z)<.1)
  await tap('load-point')
  await p.waitForSelector('[data-btn=load-before]')
  await p.waitForSelector('[data-btn=load-upgrade]')
  assert.deepEqual(errors,[])
  console.log('Older tab loaded all deferred modules, resumed on new release with identical save',deferred.slice(0,3))
}finally{await browser.close()}
