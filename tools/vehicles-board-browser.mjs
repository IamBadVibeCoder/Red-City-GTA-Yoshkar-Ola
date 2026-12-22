import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'

const base=process.env.QA_URL||'http://127.0.0.1:5187'
const out=process.argv[2]||'/tmp/red-city-board'
const widths=process.argv.slice(3).map(Number)
if(!widths.length)widths.push(1152,568)
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const issues=[]
try{
  for(const width of widths){
    const mobile=width<=900
    const page=await browser.newPage({viewport:{width,height:Math.round(width*9/16)},isMobile:mobile,hasTouch:mobile})
    const capture=async name=>page.screenshot({path:join(out,width+'-'+name+'.jpg'),quality:90})
    page.on('pageerror',e=>{issues.push(e.stack);console.error(e.stack)})
    await page.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({audio:false,quality:0,full:false})))
    await page.routeWebSocket(/127\.0\.0\.1:5187/,()=>{})
    await page.goto(base+'/')
    await page.waitForSelector('#free',{timeout:140000})
    await page.click('#free')
    await page.waitForFunction(()=>window.rc?.started&&document.querySelector('#splash').hidden,null,{timeout:85000})
    if(process.env.PLATE){
      const sign=await page.evaluate(()=>{
        const g=window.rc,p=g.player
        g.suspend('test',true)
        const q=g.world.stops.find(s=>s.x===2230.7&&s.z===1011.2)
        Object.assign(p,{x:q.x+.4,z:q.z+.8,yaw:-2,speed:0,car:null,passenger:null})
        g.fixtures.refresh(p)
        const {camera,scene,renderer}=g.graphics
        g.graphics.draw(g,1/30)
        const o=[...g.fixtures.objects.values()].find(o=>o.kind==='stop'&&o.signal===q)
        if(!o)throw Error('Missing stop sign')
        camera.position.set(o.x-o.sin*1.6,1.66,o.z+o.cos*1.6)
        camera.lookAt(o.x,1.92,o.z)
        renderer.render(scene,camera)
        return {name:q.name,code:renderer.getContext().getError()}
      })
      console.log(width,'plate',sign)
      assert.equal(sign.code,0)
      await capture('plate')
    }
    const info=await page.evaluate(night=>{
      const g=window.rc,l=g.life,p=g.player
      g.suspend('test',true)
      l.reset()
      if(night)g.minutes=l.minutes=120
      l.seed=0x121026
      const q=g.world.stops.find(s=>s.x===2230.7&&s.z===1011.2)
      const rows=l.departures(q)
      Object.assign(p,{x:q.x+.4,z:q.z+.8,yaw:-2,speed:0,car:null,passenger:null})
      g.cameraYaw=l.cameraYaw=p.yaw
      l.update(.01,p)
      g.graphics.draw(g,0);g.ui.update()
      const what=g.interaction
      g.action()
      return {location:q.name,count:rows.length,prompt:what?.[0],type:what?.[1],menu:g.menu,amount:g.money}
    },!!process.env.NIGHT)
    console.log(width,info)
    await capture('board')
    assert.equal(info.menu,'departures')
    assert.equal(await page.locator('[data-line]').count(),info.count)
    const last=page.locator('[data-line]').last()
    if(mobile)await last.tap()
    else await last.click()
    const label=await last.locator('.line-tag').textContent()
    await capture('select')
    const confirm=()=>mobile?page.tap('[data-wait]'):page.click('[data-wait]')
    if(process.env.NIGHT){
      const quiet=await page.evaluate(()=>({minute:rc.minutes,count:rc.life.cars.filter(c=>c.transit).length,
        wait:document.querySelector('[data-wait]').textContent}))
      console.log(width,quiet)
      assert.equal(quiet.count,0)
      assert.ok(quiet.wait.includes('Дождаться'))
    }
    await confirm()
    if(process.env.NIGHT)assert.ok(await page.evaluate(()=>rc.minutes>=300&&rc.minutes<555))
    const chosen=await page.evaluate(()=>({num:rc.life.requested?.number,money:rc.money,menu:rc.menu}))
    assert.equal(chosen.num,label)
    assert.equal(chosen.money,info.amount)
    assert.equal(chosen.menu,null)
    await page.evaluate(()=>rc.action())
    await capture('chosen')
    await page.click('[data-cancel]')
    assert.equal(await page.evaluate(()=>rc.life.requested),null)
    await page.evaluate(()=>rc.action())
    await last.click()
    await confirm()
    const result=await page.evaluate(()=>{
      const g=window.rc,l=g.life,p=g.player
      const req=l.requested
      const {x,z}=p
      const actors=()=>l.cars.filter(c=>c.transit).map(c=>({
        ref:c.routeNumber,stop:c.next.name,hold:c.hold,speed:c.speed,at:c.at,yaw:c.yaw,x:c.x,z:c.z,offset:c.offset,aim:c.targetOffset,
        target:c.target,stuck:c.stuck,unsafe:c.unsafe,red:c.redHold,bend:c.bendHold,
        neighbors:[...l.cars,...l.people].filter(o=>o!==c&&Math.hypot(o.x-c.x,o.z-c.z)<14).map(o=>[o.parked?'parked':o.gesture||o.model||o.variant,o.yaw,o.x,o.z,o.wait,o.speed])}))
      const seed=l.seed,range=l.view.road,quality=l.quality,yaw=l.cameraYaw
      for(let i=0;i<30*120;i++){
        l.update(1/30,p)
        if(!l.nearTransit(p))continue
        const action=g.interaction
        g.action()
        return {num:p.passenger?.routeNumber,same:p.passenger?.lastPlatform===req.stop,amount:g.money,type:action?.[1],wait:l.time}
      }
      return {timeout:true,wait:g.interaction?.[0],x,z,yaw,range,quality,seed,actors:JSON.stringify(actors())}
    })
    console.log(width,result)
    assert.equal(result.num,label)
    assert.equal(result.same,true)
    assert.equal(result.amount,info.amount-40)
    await page.close()
  }
  assert.deepEqual(issues,[])
}finally{await browser.close()}
