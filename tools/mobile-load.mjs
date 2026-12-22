// Download measurements use a clean, anonymous Chromium profile with a
// shaped connection. They do not measure graphics throughput on hardware.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const mbps=Number(process.env.DOWNLOAD||15),delay=Number(process.env.DELAY||80)
const url=process.env.BASE_URL||'http://127.0.0.1:4187/'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
try{
  const c=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,deviceScaleFactor:2,isMobile:true})
  for(const visit of ['first','repeat']){
    const p=await c.newPage()
    p.setDefaultTimeout(128000)
    const errors=[]
    const session=await c.newCDPSession(p)
    await session.send('Network.enable')
    await session.send('Network.emulateNetworkConditions',{
      offline:false,latency:delay,downloadThroughput:mbps*125000,uploadThroughput:375000,connectionType:'cellular4g'
    })
    await p.addInitScript(()=>{
      performance.setResourceTimingBufferSize(1500)
      addEventListener('city-loaded',()=>performance.mark('menu-ready'),{once:true})
    })
    p.on('pageerror',err=>errors.push(err.message))
    p.on('response',resp=>{if(resp.status()>=400)errors.push([resp.status(),resp.url()])})
    await p.goto(url,{waitUntil:'domcontentloaded'})
    await p.locator('#story').waitFor()
    const report=await p.evaluate(()=>{
      const ready=performance.getEntriesByName('menu-ready')[0]?.startTime
      const assets=performance.getEntriesByType('resource').filter(a=>a.startTime<=ready)
      const byType={},large=[]
      for(const a of assets){
        const path=new URL(a.name).pathname
        const kind=path.slice(path.lastIndexOf('.')+1)
        byType[kind]=(byType[kind]||0)+a.transferSize
        if(a.transferSize>280000)large.push([path,a.transferSize])
      }
      return {ready:Math.round(ready),files:assets.length,cached:assets.filter(a=>a.encodedBodySize&&!a.transferSize).length,
        total:assets.reduce((n,a)=>n+a.transferSize,0),byType,large,entry:document.querySelector('script[type=module][src]').getAttribute('src'),
        packed:assets.filter(a=>a.name.endsWith('.bin')).map(a=>new URL(a.name).pathname)}
    })
    console.log(JSON.stringify({visit,mbps,delay,...report,errors}))
    assert.ok(report.ready>0)
    assert.deepEqual(errors,[])
    assert.ok(report.packed.includes('/cast-1.bin')&&report.packed.includes('/data/world-1.bin'))
    await p.close()
  }
}finally{await browser.close()}
