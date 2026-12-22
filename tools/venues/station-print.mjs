import assert from 'node:assert/strict'
import {play,WIDE} from './session.mjs'

await play('stations',async({page,shot,act})=>{
  const click=async selector=>{
    const button=page.locator(selector).first()
    if(WIDE)await button.click()
    else await button.tap()
  }
  await page.evaluate(async()=>{
    const g=window.rc,{stops}=await import('/src/story/platform-postcards.js')
    for(const k of Object.keys(stops))g.inventory['Открытка · '+k]=1
    for(const k of ['Акварель «Палыч»','Кассета «Последний рейс»','Календарик «Два вокзала»'])g.inventory[k]=1
    g.ui.album()
  })
  const journal='[data-btn="station-book"]'
  await click(journal)
  await shot('journal')
  await click('[data-collection]')
  await shot('village')
  await click('[data-start]')
  await page.locator('.rc-picked').waitFor()
  await shot('platform-map')
  await click('[data-action=travel]')
  const arrive=await page.evaluate(async()=>{
    const g=window.rc
    const {cameraPlatform}=await import('/src/station-frame.js')
    const t=cameraPlatform(g)
    if(!t)throw Error('Not on platform '+g.player.x+' '+g.player.z)
    let i=0
    while(!(t.available&&t.doors>.9)&&i<4810){g.step(1/30,{});i++}
    const state=g.interiorStep(3)
    return {i,doors:t.doors,interaction:state.interaction,x:g.player.x,z:g.player.z,car:g.player.car?.variant,error:state.error}
  })
  console.log(arrive)
  assert.equal(arrive.error,0)
  assert.equal(arrive.interaction[1],'photo')
  await shot('platform')
  await act()
  const after=await page.evaluate(()=>{
    rc.interiorStep(4)
    return document.querySelector('#shootLabel').textContent
  })
  await shot('shutter')
  console.log(after)
  assert.match(after,/В кадре/)
  await click('#shutter')
  const pic=await page.evaluate(()=>{
    const g=window.rc
    g.interiorStep(2)
    if(!g.stationStories.printShot)return null
    g.ui.album()
    return g.stationStories.printShot.pic.length
  })
  assert.ok(pic>500)
  await click(journal)
  await page.locator('[data-train]').scrollIntoViewIfNeeded()
  await shot('rail-print')
  await page.evaluate(()=>{
    const g=window.rc
    g.ui.close()
    g.life.reset()
    const d=g.world.doors[306]
    Object.assign(g.player,{x:d.x+1.021*d.nx,z:d.z+1.021*d.nz,ground:0})
    g.enter(d,d.tenants[0])
    const f=g.room.objects.find(o=>o.station==='frame')
    Object.assign(g.player,{x:f.x,z:f.z,yaw:0,speed:0})
    g.cameraYaw=0;g.pitch=.028
    g.interiorStep(5)
  })
  await page.waitForTimeout(140)
  await act()
  const seen=await page.evaluate(()=>{
    const g=window.rc
    g.interiorStep(14)
    return {line:g.subtitle?.text,clip:g.room.station.framed}
  })
  assert.ok(seen.clip)
  console.log(seen,pic)
  await shot('my-photo')
})
