import assert from 'node:assert/strict'
import {play,WIDE} from './session.mjs'

const origin=Number(process.env.RAIL_ORIGIN||2)
const dir=Number(process.env.RAIL_DIR||1)
const loop=!!process.env.RAIL_TOUR
const service=loop?0:1

await play('rail-ride',async({page,shot,act})=>{
  if(process.env.RAIL_NARROW)await page.setViewportSize({width:568,height:320})
  page.setDefaultTimeout(20000)
  const sample=async(n=0,mode='')=>page.evaluate(([n,mode,service])=>{
    const g=window.rc,t=g.life.trains[service],p=g.player
    if(mode==='restore'){
      g.save()
      const save=structuredClone(g.runs)
      g.load(true,save)
      g.input.layout()
    }
    const now=g.life.trains[service]
    if(mode==='forward'){
      g.cameraYaw=Math.atan2(now.x-p.x,p.z-now.z)
      g.pitch=.123
    }
    if(mode==='platform'){
      const d=now.station.platforms[1]
      g.cameraYaw=Math.atan2(-d.dx,d.dz)+.69
      g.pitch=.127
    }
    const report=g.interiorStep(n)
    const r=g.player.rail
    return {code:report.interaction?.[1],prompt:report.interaction?.[0],err:report.error,
      index:now.station?.index,at:+now.at.toFixed(2),speed:+now.speed.toFixed(1),hold:+now.hold.toFixed(1),
      wait:!!g.awaitRail,doors:+now.doors.toFixed(2),aboard:g.player.passenger===now,mode:r?.mode,
      name:now.station?.name,riders:now.riders.length,voice:g.subtitle?.id,
      cabin:g.inCabin,money:g.money,menu:g.menu,view:g.vehicleView}
  },[n,mode,service])
  const advance=async(type,limit)=>page.evaluate(([type,limit,service])=>{
    const g=window.rc,t=g.life.trains[service]
    const ready=()=>type==='arrive'?t.available&&t.doors>.99:type==='moving'?!t.available&&t.speed>3.1:
      type==='release'?!t.available&&!t.hold:t.hold&&t.hold<4.2
    let i=0
    while(!ready()&&i++<limit)g.step(1/30,g.input.read())
    if(!ready())throw Error('Не дождались состояния '+JSON.stringify([type,t.stage,t.at,t.speed,t.doors,t.hold]))
    return i
  },[type,limit,service])
  const view=async()=>WIDE?page.keyboard.press('v'):page.locator('#carView').tap()
  const tap=async sel=>WIDE?page.locator(sel).click():page.locator(sel).tap()
  const snap=async(title,n=0,mode='')=>{
    const state=await sample(n,mode)
    console.log(title,state)
    assert.equal(state.err,0,title)
    await shot('rail-'+title)
    return state
  }
  await page.evaluate(([service,origin])=>{
    const g=window.rc
    const station=g.life.trains[service].route.stations[service?origin:0]
    const a=station.approach,d=station.platforms[1]
    g.load(true,{explore:{location:{x:a.x,z:a.z,ground:a.ground,yaw:Math.atan2(-d.dx,d.dz)+.96},
      minutes:815,hp:100,money:1300,vehicleView:'follow'}})
    g.input.layout()
    g.cameraYaw=g.player.yaw;g.pitch=.117
  },[service,origin])
  const first=await sample(2)
  assert.equal(first.code,'waitRail',JSON.stringify(first))
  await shot('rail-request')
  await act()
  const options=await page.locator('[data-rail-direction]').count()
  assert.equal(options,loop||origin===0||origin===6?1:2)
  assert.ok(await page.locator('[data-rail-direction]').evaluateAll(nodes=>nodes.every(el=>{
    const r=el.getBoundingClientRect()
    return r.x>=0&&r.right<=innerWidth&&r.y>=0&&r.bottom<=innerHeight&&el.scrollWidth<=el.clientWidth
  })))
  await shot('rail-directions')
  if(WIDE)await page.keyboard.press('Escape')
  else await tap('[data-close]')
  assert.equal((await sample(2)).menu,null)
  await act()
  await tap('[data-rail-direction="'+(loop?1:dir)+'"]')
  // The cut fades in on the presentation clock, independent of Run.step.
  await page.evaluate(()=>Promise.all(window.rc.canvas.getAnimations().map(a=>a.finished)))
  const approaching=await sample(142,'forward')
  assert.ok(approaching.wait)
  assert.equal(approaching.money,1300)
  await snap('approach',44)
  await advance('arrive',1100)
  const platform=await snap('platform',9,'platform')
  assert.equal(platform.code,'rail')
  await act()
  const boarding=await snap('boarding',23)
  assert.equal(boarding.mode,'boarding')
  assert.ok(boarding.aboard)
  const fare=loop?40:75
  assert.equal(boarding.money,1300-fare)
  await snap('sill',6)
  const seated=await sample(88)
  assert.equal(seated.mode,'passenger')
  await view()
  const inside=await snap('saloon',4)
  assert.ok(inside.cabin)
  await advance('moving',1200)
  const moving=await snap('travel',90)
  assert.ok(moving.speed>0)
  const reload=await sample(2,'restore')
  assert.ok(reload.aboard&&reload.cabin)
  assert.equal(reload.money,1300-fare)
  assert.ok(Math.abs(reload.at-moving.at)<5)
  if(!loop){
    assert.equal(reload.code,'railSkip')
    await act()
    const near=await sample(4)
    assert.ok(near.aboard&&near.money===reload.money)
    assert.notEqual(near.code,'railSkip')
    assert.ok(Math.abs(near.at-reload.at)>340)
  }
  await view()
  await snap('near',111)
  await advance('arrive',loop?8100:1350)
  const arrive=await snap('stop',8)
  assert.equal(arrive.code,'rail')
  assert.equal(arrive.index,loop?0:origin+dir)
  await act()
  const leaving=await snap('leaving',18)
  assert.equal(leaving.mode,'exit')
  const out=await snap('out',49)
  assert.ok(!out.aboard)
  assert.equal(out.money,1300-fare)
  console.log('PASS',loop?'Прогулка':origin+' → '+(origin+dir),WIDE?'PC':'Touch')
})
