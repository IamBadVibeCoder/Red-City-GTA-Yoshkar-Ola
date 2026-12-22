import assert from 'node:assert/strict'
import {play,WIDE} from './session.mjs'

const ids=process.argv.slice(2).map(Number)
await play('postmarks',async({page,shot,act})=>{
  const click=sel=>WIDE?page.locator(sel).click():page.locator(sel).tap()
  await page.evaluate(()=>{
    rc.fillAt=id=>{
      if(rc.room)rc.leave()
      const d=rc.world.doors[id]
      Object.assign(rc.player,{x:d.x+d.nx*1.65,z:d.z+d.nz*1.65,ground:0,y:0,speed:0})
      rc.enter(d,d.tenants.find(t=>t.type==='fuel'))
      rc.pitch=.04;rc.cameraYaw=0
      return rc.interiorStep(3)
    }
    rc.place=(type,yaw)=>{
      const o=type==='checkout'?rc.room.counter:rc.room.objects.find(a=>a.station===type)
      Object.assign(rc.player,{x:o.x,z:o.z,yaw})
      rc.cameraYaw=yaw;rc.pitch=.072
      return rc.interiorStep(3)
    }
    rc.inventory={}
  })
  let first=true
  for(const id of ids.length?ids:[1656,652,2381,1184,2495]){
    const label='pump-'+id
    const initial=await page.evaluate(id=>rc.fillAt(id),id)
    assert.equal(initial.error,0)
    await shot(label+'-lobby')
    const station=await page.evaluate(()=>rc.place('postmark',-Math.PI/2))
    assert.equal(station.interaction?.[1],'look')
    if(first)await shot(label+'-press')
    await act()
    const touch=await page.evaluate(()=>rc.interiorStep(15))
    assert.equal(touch.view,0)
    if(first)await shot(label+'-touch')
    const result=await page.evaluate(()=>{
      const state=rc.interiorStep(45)
      return {state,bag:rc.inventory,click:rc.room.objects[0].name}
    })
    assert.equal(result.state.error,0)
    assert.equal(result.state.interaction?.[0],'Убрать конверт')
    await shot(label+'-letter')
    console.log(id,initial.room,result.bag)
    await act()
    if(first){
      const till=await page.evaluate(()=>rc.place('checkout',0))
      assert.equal(till.interaction?.[1],'counter')
      await shot(label+'-checkout')
      await act()
      await click('[data-btn="offers"]')
      await click('[data-choice="dog"]')
      await shot(label+'-food')
      await click('[data-mode="1"]')
      await click('[data-confirm]')
      const coffee=await page.evaluate(()=>rc.place('screen',Math.PI/2))
      assert.equal(coffee.interaction?.[0],'Кофе и выпечка')
      await shot(label+'-coffee')
      await act()
      await click('[data-choice="coffee"]')
      await click('[data-mode="1"]')
      await click('[data-confirm]')
      const items=await page.evaluate(()=>rc.inventory)
      assert.equal(items['Капучино'],1)
      assert.equal(items['Хот-дог с горчицей'],1)
    }
    first=false
  }
  if(!ids.length){
    const bag=await page.evaluate(()=>rc.inventory)
    assert.equal(bag['Брелок «Четыре дороги»'],1)
    assert.equal(Object.keys(bag).length,3)
  }
})
