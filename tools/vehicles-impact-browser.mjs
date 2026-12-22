// Run against vite. Normal touch or keyboard input goes through the pump
// UI. The test pauses the frame clock to photograph the same impact on
// every chassis. No pose, geometry, animation or material is substituted.
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {catalogue} from '../src/garage.js'

const [,,out='/tmp/red-city-impact',...args]=process.argv
const widths=args.length?args.map(Number):[568,1152]
const url=process.env.QA_URL||'http://127.0.0.1:5187'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const issues=[]
const selection=[...catalogue,{shape:{variant:3,police:true},key:'police'},{shape:{variant:2,police:true,model:'patrolVan'},key:'patrolVan'}]
const chosen=process.env.VEHICLES?.split(',')
await mkdir(out,{recursive:true})

async function prepare({id,shape,service,empty=false}){
  const g=window.rc,rc=g.graphics
  if(!window.pausedFrame){
    g.suspend('test',true)
    g.frame=()=>{}
    window.pausedFrame=true
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    document.getElementById('splash').hidden=true
    g.started=true
    g.ui.root.hidden=false
    g.suspend('test',false)
  }
  g.menu=null
  g.ui.root.hidden=false
  const {hurtCar}=await import('/src/vehicles/damage.js')
  const {vehicleLength,vehicleWidth}=await import('/src/life/math.js')
  const pump=g.world.doors[id].fuelPump
  const {x,z,yaw}=pump
  const car={cab:false,...shape,x,z,yaw,hp:empty?63:100,litres:empty?0:7.6,tankDamage:empty?.62:0}
  g.load(true,{explore:{driving:true,car,money:empty?0:3000,day:0,minutes:934}})
  document.getElementById('hint').hidden=true
  g.settings.fuel=true
  g.input.layout()
  g.cinema=g.menu=null
  const dt=1/30,p=g.player,c=p.car
  window.defaultCamera??=rc.lens.bind(rc)
  rc.lens=window.defaultCamera
  const u=Math.cos(c.yaw),v=Math.sin(c.yaw),half=vehicleWidth(c)*.5,tail=vehicleLength(c)*.5
  const sign=(pump.nozzle.x-c.x)*u+(pump.nozzle.z-c.z)*v>0?-1:1
  const local=(x,y,z)=>[c.x+u*x-v*z,y,c.z+u*z+v*x]
  window.ticks=count=>{for(let i=0;i<count;i++)g.step(dt,g.input.read())}
  window.impactStrike=(amount=20,front=false)=>{
    const [x,y,z]=local(half*.73*sign,.618,(front?-1:1)*tail*.997)
    hurtCar(c,x,z,amount,'crash',y)
  }
  window.impactShow=({frames=0,close=false,before=false,front=false})=>{
    ticks(frames)
    rc.lens=close?s=>{
      defaultCamera(s)
      const cam=rc.camera
      const dir=front?-1:1
      const height=front&&tail>2.66?1.86:.93
      cam.position.set(...local(half*sign*1.41,height+.41,dir*(tail+2.56)))
      cam.lookAt(...local(half*sign*.12,height,dir*(tail-.34)))
      cam.fov=31
      cam.updateProjectionMatrix();cam.updateMatrixWorld()
    }:defaultCamera
    g.ui.root.hidden=close
    for(const id of ['hint','subtitle']){
      const el=document.getElementById(id)
      if(el)el.style.visibility=close?'hidden':''
    }
    g.fixtures.refresh(p)
    rc.terrain.update(p,g.t,g.weather.wet,true,g.cameraYaw,g.weather.wind)
    rc.draw(g,dt)
    if(!close&&!g.menu)g.ui.update()
    const pool=rc.impact
    const lens=rc.cars.get(c).userData.vehicle.lamps
    return {filling:!!g.filling,litres:c.litres,money:g.money,leak:c.tankDamage||0,hp:c.hp,
      label:g.interaction?.[1],flying:pool?.flying.length||0,faces:pool?.n/3||0,
      lights:c.lightsOut||0,window:c.glassOut||0,cracks:lens.fractures?.cracks.length||0,
      gl:rc.renderer.getContext().getError(),calls:rc.film.stats.calls}
  }
  ticks(1)
  if(!service)impactStrike()
  return impactShow({close:!service,frames:service?0:3})
}

async function scene(width){
  const mobile=width<=900
  const page=await browser.newPage({viewport:{width,height:Math.round(width*9/16)},isMobile:mobile,hasTouch:mobile})
  page.on('pageerror',e=>{issues.push(e.message);console.error(e.message)})
  await page.addInitScript(settings=>localStorage.setItem('red-city-prefs',JSON.stringify(settings)),
    {quality:mobile?0:2,auto:false,fuel:true,audio:false,full:false})
  await page.routeWebSocket(/127\.0\.0\.1:5187/,()=>{})
  page.setDefaultTimeout(28000)
  await page.goto(url+'/',{timeout:100000})
  await page.waitForSelector('#free',{timeout:140000})
  const snap=name=>page.screenshot({path:join(out,width+'-'+name+'.jpg'),quality:96})
  const hit=async selector=>{
    const button=page.locator(selector)
    if(mobile)await button.tap()
    else await button.click()
  }
  const action=()=>mobile?hit('[data-pad=act]'):page.keyboard.press('e')
  const order=key=>hit('[data-service="'+key+'"]')
  const pay=()=>hit('[data-pump=pay]')
  const show=async(name,options={})=>{
    const r=await page.evaluate(opts=>impactShow(opts),options)
    console.log(width,name,JSON.stringify(r))
    assert.equal(r.gl,0)
    if(name)await snap(name)
    return r
  }
  if(!process.env.SKIP_EMPTY){
    const first=await page.evaluate(prepare,{id:652,shape:selection[0].shape,service:true,empty:true})
    assert.equal(first.label,'pump')
    assert.equal(first.litres,0)
    await action()
    await snap('empty')
    assert.ok(await page.locator('[data-service=tank]').isDisabled())
    assert.match(await page.locator('.pump-note').innerText(),/резерве/)
    await hit('[data-close]')
    if(mobile)await hit('[data-pad=car]')
    else await page.keyboard.press('f')
    const onFoot=await page.evaluate(()=>{
      ticks(60)
      rc.graphics.draw(rc,1/30)
      rc.ui.update()
      return !rc.player.car&&!rc.player.ride?.hero
    })
    assert.ok(onFoot)
    if(mobile)await hit('#openPhone')
    else await page.keyboard.press('t')
    if(await page.locator('[data-btn=services]').count())await page.locator('[data-btn=services]').click()
    await hit('[data-btn=app6]')
    await hit('[data-btn=nextCar]')
    await snap('garage')
    await hit('[data-btn=call]')
    const delivered=await page.evaluate(async()=>{
      const {level}=await import('/src/vehicles/fuel.js')
      rc.graphics.draw(rc,1/30)
      rc.ui.update()
      return {current:rc.currentCar,money:rc.money,litres:level(rc.car),saved:rc.garage.cab?.tankDamage}
    })
    console.log(width,'delivery',JSON.stringify(delivered))
    assert.ok(delivered.current==='sedan'&&delivered.money===0&&delivered.litres>0&&delivered.saved===.62)
    await snap('delivery')
  }
  if(!process.env.SKIP_PUMP){
    const first=await page.evaluate(prepare,{id:652,shape:selection[0].shape,service:true})
    assert.equal(first.label,'pump')
    await action()
    await order('five');await pay()
    const start=await show('started',{frames:42})
    assert.ok(start.filling)
    await page.evaluate(()=>impactStrike())
    const burst=await show('broken',{frames:4,close:true})
    assert.ok(burst.flying>0&&burst.leak>0&&burst.cracks>0)
    assert.equal(burst.filling,false)
    const stop=await show('interrupted',{frames:3})
    assert.ok(stop.litres<start.litres&&stop.litres>start.litres-.1)
    assert.equal(stop.money,start.money)
    await action()
    assert.equal(await page.locator('[data-service=fill]').count(),0)
    await snap('repair')
    await order('tank')
    await snap('confirm')
    await hit('[data-pump=return]')
    assert.equal(await page.evaluate(()=>rc.money),3000)
    await order('tank');await pay()
    await snap('receipt')
    const after=await page.evaluate(()=>({money:rc.money,hp:rc.player.car.hp,damage:rc.player.car.tankDamage}))
    assert.equal(after.damage,0)
    assert.equal(after.hp,stop.hp)
    assert.equal(after.money,2740)
    await order('five');await pay()
    const refilled=await show('refilled',{frames:102})
    assert.equal(refilled.money,2450)
    assert.equal(refilled.leak,0)
    assert.ok(refilled.litres>stop.litres+4.99)
    assert.ok(refilled.cracks>0&&!refilled.flying)
    assert.equal(refilled.filling,false)
    await show('lamp',{close:true})
    await page.evaluate(()=>impactStrike())
    const onRoad=await page.evaluate(()=>{
      for(let i=0;i<50;i++)rc.step(1/30,{gas:1})
      const r=impactShow({})
      const el=document.getElementById('fuelBar')
      return {text:el.textContent,width:el.getBoundingClientRect().width,low:el.classList.contains('low'),...r}
    })
    console.log(width,'leak',JSON.stringify(onRoad))
    assert.ok(onRoad.low&&onRoad.text.startsWith('Течь')&&onRoad.width>0)
    await snap('driving')
  }
  for(const entry of selection){
    if(chosen&&!chosen.includes(entry.key))continue
    const result=await page.evaluate(prepare,{id:652,shape:entry.shape})
    console.log(width,entry.key,JSON.stringify(result))
    assert.ok(result.flying&&result.cracks>0&&result.leak>0&&result.gl===0)
    assert.equal(result.faces,result.cracks+result.flying*2)
    await snap(entry.key)
    if(['tipper','bread','cab','importSuv','van','patrolVan','sedan','police','retro'].includes(entry.key)){
      await page.evaluate(()=>{ticks(60);impactStrike(21,true)})
      const front=await show(entry.key+'-front',{frames:5,close:true,front:true})
      assert.ok(front.window&16)
      assert.ok(front.flying>0&&front.cracks>result.cracks)
      assert.equal(front.faces,front.cracks+2*front.flying)
    }
  }
  await page.close()
}
try{
  for(const width of widths)await scene(width)
}finally{await browser.close()}
assert.deepEqual(issues,[])
