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
  await p.routeWebSocket(/127\.0\.0\.1:5187/,()=>{})
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#free')
  await p.evaluate(()=>{
    const g=window.rc,real=g.frame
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
  const controls=touch&&process.env.DRIVE?await p.context().newCDPSession(p):null
  async function pressGas(hold){
    if(!touch){
      for(const key of ['w','d'])await p.keyboard[hold?'down':'up'](key)
      return
    }
    const points=hold?await p.evaluate(()=>['gas',rc.settings.steering?'right':'stick'].map((pad,id)=>{
      const el=document.querySelector('[data-pad='+pad+']'),r=el.getBoundingClientRect()
      const x=r.left+r.width*(pad==='stick'?.87:.5),y=r.top+r.height/2
      if(!r.width||document.elementFromPoint(x,y)?.closest('[data-pad]')!==el)
        throw Error('Pedal unavailable: '+pad)
      return {id,x,y}
    })):[]
    await controls.send('Input.dispatchTouchEvent',{type:hold?'touchStart':'touchEnd',touchPoints:points})
  }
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
    await p.evaluate(style=>setupVehicle(style),style)
    await action('car','g')
    const driving=await p.evaluate(()=>result())
    console.log('driving',driving)
    assert.ok(!driving.passenger&&driving.car&&driving.money===state.money&&driving.wanted===1)
    if(process.env.DRIVE){
      await p.evaluate(async()=>{rc.input.layout();await draw()})
      await pressGas(true)
      const movement=await p.evaluate(async()=>{
        const {x,z,yaw}=bus
        const tick=()=>rc.step(1/30,rc.input.read())
        for(let i=0;i<240&&bus.busEvac;i++)tick()
        const input=rc.input.read()
        for(let i=0;i<41;i++)tick()
        await draw()
        return {gas:input.gas,steer:input.steer,empty:!bus.busEvac,driver:rc.player.car===bus,
          moved:Math.hypot(bus.x-x,bus.z-z),angle:Math.abs(bus.yaw-yaw),speed:bus.speed}
      })
      await pressGas(false)
      console.log('movement',style,movement)
      await shot(style+'-drive')
      assert.equal(movement.gas,1)
      assert.ok(movement.steer>.99)
      assert.ok(movement.driver&&movement.empty)
      assert.ok(movement.speed>1&&movement.moved>.58&&movement.angle>.004)
    }
  }
  assert.deepEqual(errors,[])
}finally{
  if(errors.length)console.log(errors)
  await b.close()
}
