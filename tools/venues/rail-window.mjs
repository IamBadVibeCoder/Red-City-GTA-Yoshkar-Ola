import assert from 'node:assert/strict'
import {play,WIDE} from './session.mjs'

const door=Number(process.env.RAIL_SEAT??1)
const story=process.env.RAIL_LETTER||'stamp'
const short=!!process.env.RAIL_QUICK
const quality=process.env.RAIL_FULL?1:0
const from=story==='stamp'?0:2,dir=from===2?-1:1
await play('rail-window',async({page,shot,act})=>{
  page.setDefaultTimeout(17500)
  if(process.env.RAIL_NARROW)await page.setViewportSize({width:568,height:320})
  const press=async sel=>WIDE?page.locator(sel).click():page.locator(sel).tap()
  if(process.env.RAIL_MAP){
    await page.evaluate(()=>window.rc.ui.album())
    await press('[data-btn="station-book"]')
    await press('[data-stamps]')
    await shot('ticket-empty')
    await press('[data-platform]')
    const pick=page.locator('.rc-picked')
    await pick.waitFor()
    assert.match(await pick.innerText(),/Йошкар-Ола · путь 2/i)
    await shot('ticket-tracks')
    await page.evaluate(()=>window.rc.ui.close())
  }
  const until=async(message,extra=0,paint=true)=>{
    const state=await page.evaluate(([message,extra,paint])=>{
      const g=window.rc,t=g.life.trains[1]
      const ready=()=>message[0]==='!'?g.interaction?.[1]===message.slice(1):g.subtitle?.id===message
      let i=0
      while(!ready()&&i++<1790)g.step(1/30,g.input.read())
      if(!ready())throw Error([message,g.interaction?.[1],t.at,t.station.name,t.hold,g.player.rail?.mode,g.subtitle?.id].join('/'))
      const report=g.interiorStep(extra,paint),r=g.player.rail
      const model=g.graphics.trains.models.find(m=>m.saloon?.conductor)
      const conductor=model?.saloon?.conductor
      const body=conductor?.rig.userData.rig.geometry
      return {interaction:g.interaction?.[1],prompt:g.interaction?.[0],voice:g.subtitle?.id,
        count:g.inventory['Значок «У окна»'],ticket:g.stationStories.ticket,money:g.money,error:report.error,
        onboard:g.player.passenger===t,at:t.station?.name,inside:g.inCabin,visit:r?.visit,
        card:!!conductor?.ticket?.visible,
        conductor:conductor&&[conductor.rig.userData.skin,conductor.n.speaking,conductor.n.seatLOD,
          Math.min(body.drawRange.count,body.index.count)/3]}
    },[message,extra,paint])
    console.log(message,JSON.stringify(state))
    assert.equal(state.error,0)
    return state
  }
  const listen=async(id,label)=>{
    const q=await until(id,15)
    assert.ok(q.inside&&q.onboard&&q.visit>.91)
    assert.equal(q.money,1225)
    assert.ok(q.conductor&&q.conductor[1]===!id.endsWith('-1'))
    assert.equal(q.conductor[2],quality?0:1)
    assert.equal(q.card,id==='ticket-stamp-0'||id==='ticket-thanks-0')
    // The test simulates several seconds per frame. Fare hints and the
    // short fade after a trip cut follow the wall clock in the browser.
    await page.evaluate(()=>Promise.all(window.rc.canvas.getAnimations().map(a=>a.finished)))
    const notice=await page.locator('#hint').boundingBox()
    if(notice)assert.ok(notice.y+notice.height < page.viewportSize().height*.23,
      'fare notice covers the conductor at '+id)
    await shot('ticket-'+label)
  }
  await page.evaluate(([from,door,story,quality])=>{
    const g=window.rc,s=g.life.trains[1].route.stations[from],d=s.platforms[door]
    const location={x:d.x+d.dx*.43,z:d.z+d.dz*.43,ground:d.ground,yaw:Math.atan2(-d.dx,d.dz)}
    const inventory=story==='stamp'?{}:{'Акварель «Палыч»':1}
    g.load(true,{explore:{location,minutes:616,hp:100,money:1300,vehicleView:'inside',inventory}})
    if(quality)g.quality(quality)
    if(story==='photo'){
      g.interiorStep(3)
      g.stationStories.printShot={at:600,pic:g.snapshot(false)}
    }
    g.input.layout()
    g.interiorStep(2)
  },[from,door,story,quality])
  await act()
  await press('[data-rail-direction="'+dir+'"]')
  await page.evaluate(()=>Promise.all(window.rc.canvas.getAnimations().map(a=>a.finished)))
  await until('!rail',2)
  await act()
  await listen('ticket-'+story+'-0',story+'-hello')
  if(story!=='stamp')await listen('ticket-'+story+'-1',story+'-reply')
  if(short)return
  await until('!railSkip')
  await act()
  await listen('ticket-kuyar-0','port')
  await listen('ticket-kuyar-1','question')
  const first=await until('rail-stop-1',32)
  assert.ok(first.ticket.kuyar&&!first.ticket.aksamatovo&&!first.count)
  await page.evaluate(()=>{
    const g=window.rc
    g.save()
    g.load(true,structuredClone(g.runs))
    g.input.layout()
  })
  // From 92 km follow the remaining three stages. A short photo probe
  // ends before this point on the way to the opposite terminus.
  assert.equal(from,0)
  for(const stop of [2,3,4]){
    await until('!railSkip',0)
    await act()
    if(stop===4)await listen('ticket-aksamatovo-2','music')
    await until('rail-stop-'+stop,39)
  }
  await listen('ticket-thanks-0','present')
  await until('!rail')
  await act()
  const done=await page.evaluate(()=>{
    const g=window.rc
    g.interiorStep(59)
    const result={count:g.inventory['Значок «У окна»'],money:g.money,aboard:!!g.player.rail,
      release:g.graphics.trains.models.every(m=>!m.saloon?.conductor)}
    g.ui.album()
    return result
  })
  assert.deepEqual(done,{count:1,money:1225,aboard:false,release:true})
  await press('[data-btn="station-book"]')
  await shot('ticket-notebook')
  await press('[data-stamps]')
  const ticket=page.locator('[data-rail-ticket]')
  const print=()=>ticket.evaluate(c=>c.toDataURL())
  const front=await print()
  await shot('ticket-face')
  await press('[data-turn]')
  const back=await print()
  assert.notEqual(back,front)
  await shot('ticket-reverse')
  await press('[data-turn]')
  assert.equal(await print(),front)
  await press('[data-return]')
  assert.ok((await page.locator('[data-stamps]').innerText()).includes('2/2'))
  console.log('PASS',JSON.stringify(done))
})
