// Run against a local Vite preview. A visible menu means Game.prepare resolved.
import {chromium,webkit} from 'playwright'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const webkitMode=process.argv.includes('--webkit')
const engine=webkitMode?webkit:chromium
const browser=await engine.launch({executablePath:webkitMode?process.env.WEBKIT:process.env.CHROMIUM,
  args:webkitMode?[]:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:840,height:440}})
  const errors=[],responses=[]
  page.on('pageerror',err=>errors.push(err.message))
  const ground=page.waitForResponse(resp=>new URL(resp.url()).pathname.endsWith('/road-soil.webp'),{timeout:90000})
  page.on('response',resp=>{
    if(new URL(resp.url()).pathname.endsWith('/town-workshop.webp'))responses.push(resp)
  })
  await page.addInitScript(()=>{
    const base=HTMLImageElement.prototype.decode
    window.decodedWorkshop=[]
    HTMLImageElement.prototype.decode=async function(){
      await base.call(this)
      if(this.src.endsWith('/town-workshop.webp'))
        window.decodedWorkshop.push([this.naturalWidth,this.naturalHeight])
    }
  })
  await page.goto(process.env.BUILD_URL||'http://127.0.0.1:4187/',{waitUntil:'domcontentloaded'})
  await page.locator('#story').waitFor({state:'visible',timeout:90000})
  const decoded=await page.evaluate(()=>window.decodedWorkshop)
  assert.deepEqual(errors,[])
  assert.equal(responses.length,1)
  assert.equal(responses[0].status(),200)
  const data=await responses[0].body()
  const soil=await (await ground).body()
  assert.ok(soil.equals(await readFile('public/road-soil.webp')))
  assert.ok(data.equals(await readFile('public/town-workshop.webp')))
  assert.deepEqual(decoded,[[1200,1200]])
  console.log(engine.name(),{menu:true,decoded,requests:responses.length,bytes:data.length,soil:soil.length})
}finally{await browser.close()}
