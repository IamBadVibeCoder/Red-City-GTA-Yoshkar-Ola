import {chromium,webkit} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT, dest=process.env.QA_DIR||'../red-city-qa'
const url=process.env.BASE_URL||'http://127.0.0.1:5187/'
const mobile=process.argv.includes('mobile'),portrait=process.argv.includes('portrait')
const browser=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const width=Number(process.env.WIDTH)||(mobile?844:1366),height=Number(process.env.HEIGHT)||(mobile?390:768)
const p=await browser.newPage({viewport:portrait?{width:height,height:width}:{width,height},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1})
const prefix=(web?'wk':'ch')+(mobile?'touch':'pc')+width+'-'
const errors=[],castRequests=[],cityRequests=[]
p.on('request',req=>{
  const file=new URL(req.url()).pathname.split('/').pop()
  if(file==='world-1.bin'||file==='world.json')cityRequests.push(file)
  if(file==='cast-1.bin'||file==='actors-v6.json')castRequests.push(file)
})
p.setDefaultTimeout(80000)
p.on('pageerror',e=>{errors.push(e.message);console.error('FAIL',e.stack)})
p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(-1100))})
p.on('response',resp=>{if(resp.status()>=400)console.log('HTTP',resp.status(),resp.url())})
const delay=ms=>p.waitForTimeout(ms)
const shot=async label=>{await delay(240);await p.screenshot({path:dest+'/'+prefix+label+'.jpg',quality:90});console.log('screen',label)}
const click=async selector=>{console.log('click',selector);await p.locator(selector)[mobile?'tap':'click']()}
const state=()=>p.evaluate(()=>window.rc&&({t:rc.t,mode:rc.menu,dlg:rc.dialogue?.id,goal:rc.goal?.id,x:rc.player.x,z:rc.player.z,frames:rc.graphics.film.stats}))
try{
  await mkdir(dest,{recursive:true})
  const at=performance.now()
  await p.addInitScript(q=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:q,auto:false})),+(process.env.QUALITY??(mobile?0:1)))
  await p.goto(url,{waitUntil:'domcontentloaded'})
  await p.waitForSelector('#story')
  console.log('load',Math.round(performance.now()-at))
  console.log('actor library',castRequests,'map',cityRequests)
  if(process.env.CHECK_MESH){
    const stream=await p.evaluate(()=>typeof DecompressionStream==='function')
    assert.deepEqual(castRequests,[stream?'cast-1.bin':'actors-v6.json'])
    assert.deepEqual(cityRequests,[stream?'world-1.bin':'world.json'])
  }
  if(portrait){
    await p.waitForSelector('#rotate');await shot('rotate')
    await p.setViewportSize({width,height})
    await p.waitForSelector('#rotate',{state:'hidden'})
  }
  await shot('intro')
  await click('#settings')
  await shot('settings')
  await click('[data-close]')
  if(process.argv.includes('free'))await click('#free')
  else{
    await click('#story')
    await p.waitForSelector('#answers button')
    console.log(await state())
    await shot('dialog')
    if(!process.env.FAST){
      await click('#answers button')
      await p.waitForFunction(()=>document.querySelector('#dialogtext').textContent.includes('дышит'))
      await shot('phones')
      await click('#answers button')
      await p.waitForSelector('#radar')
      await shot('objective')
      if(mobile){
        const stick=await p.locator('#stick').boundingBox()
        const x=stick.x+stick.width/2,y=stick.y+stick.height/2
        if(web){
          await p.evaluate(({x,y})=>{
            const el=document.querySelector('#stick')
            const emit=(type,dy)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerType:'touch',pointerId:5,clientX:x,clientY:y+dy}))
            emit('pointerdown',0);emit('pointermove',-37)
            window.finishTouch=()=>emit('pointerup',-37)
          },{x,y})
        }else{
          const session=await p.context().newCDPSession(p)
          const finger=(type,dy)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:y+dy,id:1}]})
          await finger('touchStart',0)
          await finger('touchMove',-39)
          await p.waitForSelector('[data-pad=act]:has-text("Ответить")')
          await finger('touchEnd',0)
        }
        if(web){
          await p.waitForSelector('[data-pad=act]:has-text("Ответить")')
          await p.evaluate(()=>finishTouch())
        }
      }else{
        await p.keyboard.down('w')
        await p.waitForSelector('[data-pad=act]:has-text("Ответить")')
        await p.keyboard.up('w')
      }
      console.log(await state())
      await click('[data-pad=act]')
      await p.waitForSelector('#answers button')
      await shot('answer')
      for(let i=0;i<6;i++)await click('#answers button')
    }
  }
  if(!process.env.FAST){
    await p.waitForSelector('#radar')
    await shot('play')
    console.log(await state())
    await click('#openPhone')
    await shot('phone')
    if(await p.locator('[data-btn=callLog]').count()){
      await click('[data-btn=callLog]')
      await shot('calls')
      await click('[data-btn=call2]')
      await click('[data-btn=back]')
    }
    if(await p.locator('[data-btn=services]').count())await p.locator('[data-btn=services]').click()
    await click('[data-btn=app3]')
    await shot('jobs')
    if(process.argv.includes('free')){
      await click('[data-btn=orders]')
      await click('[data-btn=type2]')
      await shot('orders')
      await click('[data-btn=job13]')
      await click('[data-btn=take]')
    }else{
      await click('[data-close]')
    }
    await click('#openPhone')
    if(await p.locator('[data-btn=services]').count())await p.locator('[data-btn=services]').click()
    await click('[data-btn=app4]');await shot('feed')
    await click('[data-close]')
    await click('#radar')
    await shot('map')
    await p.keyboard.press('Escape')
    await click('#openPause');await shot('paused')
  }
  assert.deepEqual(errors,[])
} catch(e){
  console.log(e.stack);await shot('error');console.log((await p.locator('body').innerText()).slice(0,440))
  process.exitCode=1
}finally{await browser.close()}
