import assert from 'node:assert/strict'
import {play,WIDE} from './session.mjs'

const ids=process.argv.slice(2).map(Number)
await play('gloss',async({page,shot,act})=>{
  const click=sel=>WIDE?page.locator(sel).click():page.locator(sel).tap()
  await page.evaluate(()=>{
    rc.enterWash=id=>{
      if(rc.room)rc.leave()
      const d=rc.world.doors[id]
      Object.assign(rc.player,{x:d.x+d.nx*1.65,z:d.z+d.nz*1.65,ground:0,y:0,speed:0})
      rc.enter(d,d.tenants.find(t=>t.type==='car_wash'))
      return rc.interiorStep(3)
    }
    rc.washMark=(aim,score=true)=>{
      const pane=rc.room.scene.getObjectByName('Блеск · капот')
      const a=pane.material.uniforms.guide.value
      let i=0
      if(aim)for(;i<120;i++){
        if(a.w&&(Math.abs(a.x-a.y)<a.z*.48)===score)break
        rc.interiorStep(1,false)
      }
      return {...rc.interiorStep(0),x:a.x,y:a.y,i}
    }
    rc.inventory={}
  })
  let first=true
  for(const id of ids.length?ids:[2030]){
    const label='wash-'+id
    const initial=await page.evaluate(id=>rc.enterWash(id),id)
    assert.equal(initial.error,0)
    await shot(label+'-lobby')
    const station=await page.evaluate(()=>{
      const o=rc.room.objects.find(o=>o.station==='gloss')
      Object.assign(rc.player,{x:o.x,z:o.z,yaw:.661})
      rc.cameraYaw=rc.player.yaw
      rc.pitch=.081
      return rc.interiorStep(3)
    })
    assert.equal(station.interaction?.[1],'look')
    await shot(label+'-station')
    await act()
    for(let i=0;i<3;i++){
      const state=await page.evaluate(()=>rc.washMark(true))
      assert.ok(state.i<120&&state.view===0&&state.error===0)
      if(first)await shot(label+'-aim'+i)
      await act()
      const progress=await page.evaluate(()=>rc.interiorStep(13))
      assert.equal(progress.error,0)
      if(first)await shot(label+'-sweep'+i)
    }
    const result=await page.evaluate(()=>{
      const g=rc,state=g.interiorStep(23)
      return {state,bag:g.inventory,cash:g.money}
    })
    assert.equal(result.state.interaction?.[0],'Сыграть ещё')
    assert.equal(result.bag['Жетон «Блеск»'],1)
    assert.equal(result.bag['Автошампунь'],first?1:2)
    if(first)await shot(label+'-prize')
    const desk=await page.evaluate(()=>{
      const o=rc.room.counter
      Object.assign(rc.player,{x:o.x,z:o.z,yaw:0})
      rc.cameraYaw=0;rc.car.hp=48
      return rc.interiorStep(3)
    })
    assert.equal(desk.interaction?.[1],'counter')
    if(first){
      await act()
      await click('[data-btn="buy"]')
      const purchased=await page.evaluate(()=>{
        const state=rc.interiorStep(3)
        return {state,bag:rc.inventory,hp:rc.car.hp,cash:rc.money}
      })
      assert.equal(purchased.bag['Автошампунь'],2)
      assert.equal(purchased.cash,result.cash-125)
      assert.equal(purchased.hp,48)
      await shot(label+'-cash')
    }
    first=false
    console.log(id,initial.room,'точно 3/3, жетон один')
  }
})
