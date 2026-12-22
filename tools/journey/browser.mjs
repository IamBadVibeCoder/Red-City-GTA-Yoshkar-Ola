import {chromium,webkit} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
import {inspectArchive} from './scan.mjs'

const flags=Object.fromEntries(process.argv.slice(2).map(i=>i.replace(/^--/,'').split('=')))
const {QA_DIR,QA_URL,WEBKIT,CHROMIUM,WIDE}=process.env
const wedding='wedding'in flags,branch=Number(flags.branch||0)
const name=(WEBKIT?'wk':'ch')+(WIDE?'pc':'mobile')+'-'+(wedding?'w':'d')+branch
const dir=(QA_DIR||'../red-city-qa/journey')+'/'+name
await mkdir(dir,{recursive:true})
const browser=WEBKIT?await webkit.launch({executablePath:WEBKIT}):await chromium.launch({
  executablePath:CHROMIUM,
  args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const viewport=WIDE?{width:1280,height:720}:{width:844,height:390}
  const page=await browser.newPage({viewport,hasTouch:!WIDE,isMobile:!WIDE})
  page.setDefaultTimeout(75000)
  const issues=[]
  const issue=msg=>{issues.push(msg);console.error(msg)}
  page.on('pageerror',err=>issue(err.stack||err.message))
  page.on('console',m=>{if(m.type()==='error')issue(m.text())})
  page.on('response',r=>{if(r.status()>=400)issue(r.url()+' '+r.status())})
  await page.addInitScript(quality=>{
    localStorage.setItem('red-city-prefs',JSON.stringify({quality,full:false,audio:false,voice:false,
      music:false,navigator:false,fuel:true,auto:false,aim:true}))
    // Freeze only the game clock. The browser compositor, menus, splash
    // and loading of the map and meshes still run at browser speed.
    const raf=window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame=fn=>window.rc?.frame===fn?0:raf(fn)
  },Number(flags.q||0))
  await page.goto(QA_URL||'http://127.0.0.1:5187/',{waitUntil:'domcontentloaded'})
  await page.locator(wedding?'#free':'#story').click()
  await page.waitForSelector('#splash',{state:'hidden'})
  if(wedding){
    await page.keyboard.press('j')
    await page.locator('[data-btn=wedding]').click()
  }
  await page.evaluate(async opts=>(await import('/tools/journey/browser-driver.js')).begin(opts),
    {wedding,branch,frames:!('noFrames'in flags),until:flags.until,observe:flags.observe,onFoot:'on-foot'in flags})
  for(let i=0;i<1320;i++){
    const {logs,shot,error,done}=await page.evaluate(()=>journey.next())
    for(const [event,data] of logs)console.log(event,JSON.stringify(data))
    if(error)throw Error(error)
    if(shot){
      const result=await page.evaluate(()=>journey.draw())
      console.log('screen',JSON.stringify({shot,...result}))
      assert.ok(!result.error&&!result.lost,'WebGL at '+shot)
      await page.screenshot({path:dir+'/'+shot+'.jpg',quality:92})
    }
    if(done)break
    if(i===1319)throw Error('Missing finale')
  }
  if(!wedding&&!flags.until&&'evidence'in flags)await inspectArchive(page,dir)
  assert.deepEqual(issues,[])
}finally{await browser.close()}
