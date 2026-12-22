import assert from 'node:assert/strict'
import {play,WIDE} from './session.mjs'

const ids=process.argv.slice(2).map(Number)
const paid=!!process.env.PAID
await play('dealer',async({page,shot,act})=>{
  const click=sel=>WIDE?page.locator(sel).click():page.locator(sel).tap()
  await page.evaluate(paid=>{
    if(paid){
      rc.load(false,null)
      for(let i=0;rc.dialogue&&i<20;i++)rc.advance(rc.dialogue.choice?0:undefined)
      rc.money=125000
      rc.life.reset()
      rc.input.layout()
    }
    rc.enterMotor=(id,type='car')=>{
      if(rc.room)rc.leave()
      const d=rc.world.doors[id]
      Object.assign(rc.player,{x:d.x+d.nx*1.65,z:d.z+d.nz*1.65,ground:0,y:0,speed:0})
      rc.graphics.terrain.update(rc.player,rc.t,rc.weather.wet,true)
      rc.graphics.draw(rc,0)
      rc.enter(d,d.tenants.find(t=>t.type===type)||d.tenants[0])
      return rc.interiorStep(3)
    }
    rc.station=station=>{
      const o=rc.room.objects.find(o=>o.station===station)
      Object.assign(rc.player,{x:o.x,z:o.z,yaw:station==='dealer'?.7:station==='paint'?-1.445:0})
      rc.cameraYaw=rc.player.yaw
      rc.pitch=.046
      return rc.interiorStep(4)
    }
  },paid)
  const buy=async()=>{
    await click('[data-btn="call"]')
    if(paid)await click('[data-btn="accept"]')
  }
  const advance=frames=>page.evaluate(n=>rc.interiorStep(n),frames)
  const visit=async key=>{
    const v=await page.evaluate(a=>rc.station(a),key)
    assert.equal(v.interaction?.[1],'look')
    await act()
    const result=await advance(4)
    assert.equal(result.error,0)
    return result
  }
  for(const id of ids.length?ids:[2025]){
    const first=await page.evaluate(id=>rc.enterMotor(id),id)
    assert.equal(first.error,0)
    await shot(id+'-arrival')
    const stations=await page.evaluate(()=>rc.room.objects?.map(o=>o.station)||[])
    if(!stations.includes('spin'))continue
    const pose=await visit('spin')
    assert.equal(pose.interaction?.[0],'Сесть за руль')
    assert.equal(pose.view,0)
    await advance(19)
    await shot(id+'-feature')
    await advance(149)
    await shot(id+'-turntable')
    await act()
    const wheel=await advance(35)
    assert.equal(wheel.interaction?.[0],'Выйти из машины')
    assert.equal(wheel.view,0)
    await shot(id+'-cockpit')
    await act()
    assert.ok((await advance(3)).view>0)
    if(stations.includes('paint')){
      const {view}=await visit('paint')
      assert.equal(view,0)
      await shot(id+'-paint')
    }
    const selected=await page.evaluate(async()=>{
      const k=rc.room.objects.find(q=>q.station==='dealer')
      const {vehicleEntry,quote}=await import('/src/garage.js')
      return {color:k.paint,key:k.feature,price:quote(rc,vehicleEntry(k.feature)).price,bank:rc.money,id:rc.currentCar}
    })
    await visit('dealer')
    await page.waitForSelector('.pane.motor')
    await shot(id+'-order')
    assert.equal(await page.locator('.motor select').inputValue(),selected.key)
    if(id===2025){
      await page.evaluate(()=>{
        const near=rc.world.near
        rc.world.near=function(x,z,r,key){return key==='segments'?[]:near.call(this,x,z,r,key)}
        rc.undoProbe=()=>rc.world.near=near
      })
      await buy()
      const blocked=await page.evaluate(()=>{
        rc.undoProbe()
        return [rc.room?.profile.code,rc.currentCar,rc.money]
      })
      assert.deepEqual(blocked,[first.room,selected.id,selected.bank])
      await visit('dealer')
    }
    await buy()
    const reached=await page.evaluate(()=>{
      const g=rc
      return {state:g.interiorStep(1),key:g.currentCar,color:g.car.color,bank:g.money,delivered:g.pin?.vehicle}
    })
    assert.equal(reached.state.room,undefined)
    assert.equal(reached.key,selected.key)
    assert.equal(reached.color,selected.color)
    assert.equal(reached.bank,selected.bank-selected.price)
    assert.ok(reached.delivered)
    await shot(id+'-delivery')
    console.log(id,selected.key,'from',selected.id,'paint',selected.color.toString(16))
  }
})
