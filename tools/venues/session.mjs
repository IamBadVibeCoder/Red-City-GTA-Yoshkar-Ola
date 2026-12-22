// Interaction test in the actual game. Halt the presentation clock between
// screenshots, while advancing Run.step and dispatching real key or tap input.
import {chromium,webkit} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
export const {WEBKIT,CHROMIUM,QA_DIR,WIDE,QA_URL}=process.env
export async function play(directory,probe){
  const out=QA_DIR||'../red-city-qa/inns/'+directory
  await mkdir(out,{recursive:true})
  const browser=WEBKIT?await webkit.launch({executablePath:WEBKIT}):await chromium.launch({
    executablePath:CHROMIUM,args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
  try{
    const page=await browser.newPage({viewport:WIDE?{width:1280,height:720}:{width:844,height:390},hasTouch:!WIDE,isMobile:!WIDE})
    page.setDefaultTimeout(75000)
    const issues=[]
    const issue=msg=>{issues.push(msg);console.error(msg)}
    page.on('pageerror',err=>issue(err.stack||err.message))
    page.on('console',m=>{if(m.type()==='error')issue(m.text())})
    page.on('response',r=>{if(r.status()>=400)issue(r.url()+' '+r.status())})
    await page.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,full:false,audio:false})))
    await page.goto(QA_URL||'http://127.0.0.1:5187/',{waitUntil:'domcontentloaded'})
    const prefix=(WEBKIT?'wk':'ch')+(WIDE?'pc':'touch')
    const shot=async label=>{
      if(WEBKIT)await page.evaluate(async()=>{
        await new Promise(requestAnimationFrame)
        rc.graphics.draw(rc,0)
        await new Promise(requestAnimationFrame)
      })
      await page.screenshot({path:out+'/'+prefix+'-'+label+'.jpg',quality:92})
    }
    const act=()=>WIDE?page.keyboard.press('e'):page.locator('[data-pad=act]').tap()
    await page.waitForSelector('#story')
    await page.evaluate(async()=>{
      await (await import('/src/venue-loader.js')).warmRooms()
      const g=window.rc
      g.started=true;g.ui.root.hidden=false
      document.getElementById('splash').hidden=true
      g.load(true,{explore:{location:{x:910,z:17,yaw:0},minutes:906,hp:79}})
      g.life.reset()
      g.input.layout()
      g.interiorStep=(max=0,paint=true,until='')=>{
        for(let j=0;j<max;j++){
          g.step(1/30,g.input.read())
          if(until&&g.interaction?.[0]===until)break
        }
        if(paint){
          g.graphics.draw(g,1/30)
          g.graphics.draw(g,1/30)
          g.ui.update()
          g.graphics.renderer.getContext().finish()
        }
        return {interaction:g.interaction?.slice(0,2),error:g.graphics.renderer.getContext().getError(),
          mode:g.room?.profile?.mode,view:paint?g.graphics.camDist:null,
          menu:g.menu,room:g.room?.profile?.code,score:g.room?.scene.children.find(n=>n.name.startsWith('Табло · '))?.userData.line}
      }
    })
    await probe({page,shot,act})
    assert.deepEqual(issues,[])
  }finally{await browser.close()}
}
