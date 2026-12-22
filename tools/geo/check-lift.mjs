import {chromium,webkit} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

// Use the real game, prompt, floor buttons and save path. Advance the fixed
// simulation clock manually so software-rendered WebGL is not a timing test.
const mobile=!process.argv.includes('pc')
const viewport={width:Number(process.env.WIDTH)||(mobile?667:1152),height:Number(process.env.HEIGHT)||(mobile?375:648)}
const dir=process.env.QA_DIR||'../red-city-qa/architecture'
mkdirSync(dir,{recursive:true})
const wk=process.env.WEBKIT
const b=wk?await webkit.launch({executablePath:wk}):await chromium.launch({
  executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const page=await b.newPage({viewport,hasTouch:mobile,isMobile:mobile})
const errors=[]
page.setDefaultTimeout(58000)
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-144))})
const shot=async name=>{
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>{
    // WebKit presents WebGL after the following compositor cycle.
    rc.refresh()
    requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))
  })))
  await page.screenshot({path:dir+'/lift-'+(wk?'wk':'ch')+viewport.width+'-'+name+'.jpg',quality:92})
}
const act=()=>mobile?page.locator('#prompt button').tap():page.keyboard.press('e')
const press=button=>mobile?button.tap():button.click()
try{
  await page.routeWebSocket(/127\.0\.0\.1:5187/,()=>{})
  await page.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false,full:false})))
  await page.goto(process.env.BASE_URL||'http://127.0.0.1:5187/')
  await page.waitForSelector('#free')
  await page.evaluate(()=>{
    const g=window.rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    g.load(true,null)
    g.input.layout()
    g.refresh=()=>{
      g.graphics.draw(g,1/30)
      g.ui.update()
    }
    g.simulate=n=>{for(let i=0;i<n;++i)g.step(1/30,{})}
    g.walk=(x,z)=>{
      const p=g.player
      for(let i=0;i<320;i++){
        const d=Math.hypot(x-p.x,z-p.z)
        if(d<.02)return
        g.cameraYaw=Math.atan2(x-p.x,p.z-z)
        g.step(1/30,{forward:Math.min(1,d*30/3.46)})
      }
      throw new Error('Movement interrupted')
    }
    const d=g.world.doors[7439]
    Object.assign(g.player,{x:d.x,z:d.z,speed:0,ground:0})
    g.ui.update()
  })
  await act()
  const call=await page.evaluate(()=>{
    const g=window.rc,lift=g.room.home.lift
    g.walk(0,lift.z)
    g.walk(lift.x-.673,lift.z)
    g.refresh()
    return g.interaction[1]
  })
  assert.equal(call,'lift')
  await shot('call')
  await act()
  assert.equal(await page.evaluate(()=>{
    rc.simulate(35)
    const l=rc.room.home.lift
    rc.walk(l.center,l.z)
    rc.refresh()
    return rc.interaction[1]
  }),'counter')
  for(const floor of [9,1]){
    await act()
    const selector=page.locator('[data-floor="'+floor+'"]')
    await selector.waitFor({state:'visible'})
    assert.equal(await page.locator('[data-floor]').count(),9)
    assert.equal(await page.locator('[data-floor]:disabled').count(),1)
    assert.equal(await page.locator('[data-btn="leave"]').count(),0)
    if(floor===9)await shot('buttons')
    await press(selector)
    const result=await page.evaluate(()=>{
      rc.simulate(137);rc.refresh()
      return [rc.room.home.level,rc.interaction?.[1],rc.room.home.lift.phase]
    })
    assert.deepEqual(result,[floor,'counter','open'])
    if(floor===9)await shot('ninth')
  }
  assert.equal(await page.evaluate(()=>{
    const h=rc.room.home
    rc.walk(0,h.lift.z)
    rc.walk(h.opposite.x,h.opposite.z)
    rc.refresh()
    return rc.interaction[2].id
  }),7440)
  await shot('exit')
  await act()
  assert.ok(await page.evaluate(()=>{
    const d=rc.world.doors[7440],p=rc.player
    return !rc.room&&Math.hypot(p.x-d.x,p.z-d.z)<2.13
  }))
  assert.deepEqual(errors,[])
  console.log({mobile,viewport,browser:wk?'WebKit':'Chromium',floors:[1,9,1],exit:7440})
}finally{await b.close()}
