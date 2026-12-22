import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const base=process.env.BASE_URL||'http://127.0.0.1:4291/'
const browser=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']})
try{
 if(!process.env.MODULE||process.env.MODULE==='connection'){
  // The failed module can block DOMContentLoaded. Simulate a connection
  // closing, then a request which receives neither data nor an error.
  const page=await browser.newPage()
  const urls=[],errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  await page.addInitScript(()=>{
    window.menuCount=0
    addEventListener('city-loaded',()=>window.menuCount++)
  })
  await page.route(/\/assets\/index-[\w-]+\.js(?:\?rc_retry=\d+)?$/,route=>{
    urls.push(new URL(route.request().url()).search)
    if(urls.length===1)return route.abort('connectionclosed')
    if(urls.length===2)return
    return route.continue()
  })
  const target=base+'?smoke=1#test'
  await page.goto(target,{waitUntil:'commit'})
  await page.locator('#retry').waitFor({timeout:40000})
  assert.equal(await page.locator('#load').evaluate(node=>node.value),8)
  await page.click('#retry')
  await page.locator('#story').waitFor({timeout:90000})
  assert.deepEqual(urls,['','?rc_retry=1','?rc_retry=2'])
  assert.equal(page.url(),target)
  assert.equal(await page.evaluate(()=>window.menuCount),1)
  assert.deepEqual(errors,[])
  await page.close()
  console.log('Connection closed and stalled retry recovered')
 }
 for(const [which,failures] of [['index',1],['game',1],['index',3],['game',4],['traffic',1],['actors',1],['world',1],['ground',1]]){
  if(process.env.MODULE&&process.env.MODULE!==which)continue
  const page=await browser.newPage({viewport:{width:720,height:340},hasTouch:true})
  const host=new URL(base).origin
  if(process.env.TRACE){
   page.on('console',m=>console.log(m.type(),m.text().slice(0,200)))
   page.on('pageerror',m=>console.log('error',m.message))
   page.on('framenavigated',frame=>console.log('nav',frame.url()))
   await page.addInitScript(()=>window.addEventListener('vite:preloadError',ev=>console.log('preloadError',ev.payload?.message)))
  }
  const unexpected=[]
  page.on('console',m=>{if(/TypeError.*null|ReferenceError|Cannot access/.test(m.text()))unexpected.push(m.text())})
  let responses=0
  await page.route(/\/(?:assets\/(?:index|game|traffic)-[^/]+\.js|actors-v6\.json|cast-1\.bin|data\/world-1\.bin|data\/world\.json|ground\.webp)(?:\?rc_retry=\d+)?$/,async route=>{
    const filename=new URL(route.request().url()).pathname.split('/').pop().replace(/^cast-/,'actors-')
    if(process.env.TRACE)console.log(filename,route.request().url())
    if((filename.startsWith(which+'-')||filename.startsWith(which+'.'))&&++responses<=failures){
      return route.fulfill({status:200,headers:{'Cache-Control':'public, max-age=0, must-revalidate'},body:'<!doctype html>',contentType:'text/html'})
    }
    await route.continue()
  })
  await page.goto(base+'?smoke=1#test',{waitUntil:'commit'})
  if(failures===3){
    await page.locator('#retry').waitFor({timeout:30000})
    assert.equal(responses,3)
    await page.click('#retry')
  }
  await page.locator('#story').waitFor({timeout:100000}).catch(async e=>{
    console.error(await page.locator('#launch').innerText(),'replies',responses)
    throw e
  })
  assert.equal(page.url(),base+'?smoke=1#test')
  assert.equal(new URL(page.url()).origin,host)
  assert.equal(responses,failures+1)
  assert.deepEqual(unexpected,[])
  await page.close()
  console.log(which,failures,'recovered')
 }
}finally{await browser.close()}
