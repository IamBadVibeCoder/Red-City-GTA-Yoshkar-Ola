import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const base=process.env.BASE_URL||'http://127.0.0.1:4291/'
const browser=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']})
try{
  for(const name of ['initial','resumed']){
    const p=await browser.newPage({viewport:{width:812,height:375},hasTouch:true,isMobile:true})
    if(name==='resumed')await p.addInitScript(()=>localStorage.setItem('red-city-1',JSON.stringify({explore:{barber:{cut:1,beard:2,tint:3}}})))
    const files=[],errors=[]
    p.on('response',response=>{if(/\/assets\/hair-.*\.js/.test(response.url()))files.push(response.status())})
    p.on('pageerror',err=>errors.push(err.message))
    await p.goto(base,{waitUntil:'commit'})
    await p.locator('#story').waitFor({timeout:60000})
    const info=await p.evaluate(()=>{
      const stats=performance.getEntriesByType('resource')
      const detail=stats.reduce((t,e)=>t+e.decodedBodySize,0)
      const transfer=stats.reduce((t,e)=>t+e.transferSize,0)
      return [stats.length,detail,transfer,Math.round(performance.now())]
    })
    console.log(name,files,info)
    await p.close()
    assert.deepEqual(errors,[])
    assert.deepEqual(files,name==='resumed'?[200]:[])
  }
}finally{await browser.close()}
