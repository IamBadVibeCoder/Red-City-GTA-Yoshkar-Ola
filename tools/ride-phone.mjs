import {chromium,webkit} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,width=+process.env.WIDTH||844,height=+process.env.HEIGHT||390
const base=process.env.QA_DIR||'../red-city-qa/feedback18'
const touch=!process.env.DESK
const dir=base+'/'+(web?'wk':'ch')+width
await mkdir(dir,{recursive:true})
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
const errors=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>errors.push(String(e)))
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-270))})
const shot=async label=>p.screenshot({path:dir+'/'+label+'.jpg',quality:94})
const action=async (pad,k)=>{
  if(touch)await p.locator('[data-pad='+pad+']').tap({timeout:9500})
  else await p.keyboard.press(k)
}
try{
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,audio:false,auto:false})))
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#free')
  await p.evaluate(()=>{
    const g=window.rc,real=g.frame;window.tickPassenger=()=>real(g.last+117)
    g.frame=ts=>{
      if(!document.getElementById('splash').hidden){
        g.last=ts-1000/30
        real(ts)
      }else window.ready=true
    }
    window.draw=async ()=>{
      g.graphics.draw(g,.14)
      g.ui.update()
      await new Promise(resolve=>requestAnimationFrame(resolve))
    }
    window.setupVehicle=async style=>{
      const {readyBus}=await import('/tools/transit-scene.mjs')
      g.load(true,{})
      g.life.reset()
      const {c}=readyBus(g,style)
      window.bus=c
      for(let i=0;i<5;i++)await draw()
      const keys={}
      for(const el of document.querySelectorAll('button[data-pad]')){
        if(el.hidden||!el.offsetHeight)continue
        const rect=el.getBoundingClientRect()
        const target=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)
        keys[el.dataset.pad]=[el.getAttribute('aria-label'),target?.closest('[data-pad]')===el]
      }
      return {style,driver:g.driverTarget?.label,passenger:g.rideTarget?.label,act:g.interaction?.[0],
        hint:document.querySelector('#kb span').innerText,keys,money:g.money}
    }
    window.result=()=>({passenger:rc.player.passenger===bus,car:rc.player.car===bus,
      wanted:g.life.wanted,money:g.money,riders:bus.riders.length})
  })
  if(touch)await p.locator('#free').tap()
  else await p.locator('#free').click()
  await p.waitForFunction(()=>window.ready)
  for(const style of process.argv.slice(2)){
    const state=await p.evaluate(style=>setupVehicle(style),style)
    console.log('prepared',state)
    await shot(style+'-front')
    assert.ok(state.driver&&state.passenger&&state.act?.includes('40'))
    if(touch)assert.ok(state.keys?.car?.[1]&&state.keys?.act?.[1])
    else assert.ok(state.hint?.includes('G')&&state.hint?.includes('F'))
    await action('act','f')
    const paid=await p.evaluate(()=>result())
    console.log('paid',paid)
    assert.ok(paid.passenger&&!paid.car&&paid.money===state.money-40&&!paid.wanted)
    const tap=sel=>touch?p.locator(sel).tap():p.locator(sel).click()
    await p.evaluate(()=>{rc.changeView();tickPassenger()})
    await tap('#openPhone')
    const before=await p.evaluate(()=>{
      const now=rc.t
      tickPassenger();tickPassenger()
      return [rc.paused,rc.phoneOnRide,rc.t-now,rc.player.passenger.at]
    })
    assert.deepEqual(before.slice(0,2),[false,true])
    assert.ok(before[2]>.222)
    await shot(style+'-phone')
    if(await p.locator('[data-btn=services]').count())await p.locator('[data-btn=services]').click()
    await tap('[data-btn=app4]')
    const d=await p.evaluate(()=>{
      const g=rc
      let i=0
      while(bus.doorsOpen&&i++<300)g.step(1/30,{})
      for(let j=0;j<90;j++)g.step(1/30,{})
      tickPassenger()
      return {at:bus.at,m:g.menu,phone:g.phoneOnRide,stopped:bus.doorsOpen}
    })
    console.log(style,before,d)
    assert.ok(d.phone&&!d.stopped&&Math.abs(d.at-before[3])>1)
    await shot(style+'-feed')
    await tap('[data-btn=back]')
    if(await p.locator('[data-btn=services]').count())await p.locator('[data-btn=services]').click()
    await tap('[data-btn=app5]')
    const name=await p.evaluate(()=>{
      const g=rc
      const next=bus.next?.name
      let i=0
      while(g.phoneOnRide&&!bus.doorsOpen&&i++<5400)g.step(1/30,{})
      tickPassenger()
      return {next,label:document.querySelector('#onboard span')?.innerText,i}
    })
    console.log(style,name)
    assert.ok(name.label?.includes(name.next))
    await shot(style+'-arrived')
    if(touch)await tap('#onboard button')
    else await p.keyboard.press('f')
    assert.deepEqual(await p.evaluate(()=>[!!rc.player.passenger,!!rc.phoneOnRide,!!rc.menu]),[false,false,false])
  }
  assert.deepEqual(errors,[])
}finally{
  if(errors.length)console.log(errors)
  await b.close()
}
