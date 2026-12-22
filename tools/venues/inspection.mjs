import assert from 'node:assert/strict'
import {play} from './session.mjs'

const ids=process.argv.slice(2).map(Number)
await play('inspection',async({page,shot,act})=>{
  await page.evaluate(()=>{
    rc.visitShop=id=>{
      if(rc.room)rc.leave()
      const d=rc.world.doors[id]
      Object.assign(rc.player,{x:d.x+d.nx*1.65,z:d.z+d.nz*1.65,ground:0,y:0,speed:0})
      rc.enter(d,d.tenants.find(t=>t.type==='car_repair'))
      Object.assign(rc.car,{hp:86,punctures:9,tyres:'rain',metres:87420,mud:.49,
        litres:14.3,lightsOut:2,glassOut:12})
      rc.pitch=.04;rc.cameraYaw=0
      return {id,...rc.interiorStep(3)}
    }
    rc.place=()=>{
      const o=rc.room.objects.find(a=>a.station==='inspection')
      Object.assign(rc.player,{x:o.x,z:o.z,yaw:o.wheel?.081:-Math.PI/2})
      rc.cameraYaw=rc.player.yaw;rc.pitch=.108
      return {wheel:o.wheel,...rc.interiorStep(3)}
    }
  })
  let first=true
  for(const id of ids.length?ids:[1097,1481,739,1091]){
    const label='test-'+id
    const initial=await page.evaluate(id=>rc.visitShop(id),id)
    assert.equal(initial.error,0)
    await shot(label+'-lobby')
    if(initial.room.startsWith('diag')){
      await page.evaluate(()=>{
        Object.assign(rc.player,{x:-1.106,z:2.144,yaw:-1.103})
        rc.cameraYaw=rc.player.yaw;rc.pitch=.043
        rc.interiorStep(53)
      })
      await shot(label+'-mechanic')
    }
    const station=await page.evaluate(()=>rc.place())
    assert.equal(station.interaction?.[0],'Диагностика машины')
    await shot(label+'-station')
    await act()
    const screen=await page.evaluate(()=>{
      const view=rc.interiorStep(9)
      const gl=rc.graphics.renderer.info.render
      return {...view,data:rc.interaction?.[2]?.report,gl:[gl.calls,gl.triangles]}
    })
    assert.equal(screen.view,0)
    assert.equal(screen.data.flat,2)
    assert.equal(screen.data.tread,'Дождевые')
    assert.equal(screen.data.hp,86)
    await shot(label+'-diagnosis')
    await act()
    if(station.wheel){
      for(let j=0;j<3;j++){
        const step=await page.evaluate(n=>rc.interiorStep(186,true,'Совместить · '+n+'/3'),j+1)
        assert.equal(step.view,0)
        assert.equal(step.error,0)
        assert.equal(step.interaction?.[0],'Совместить · '+(j+1)+'/3')
        if(first)await shot(label+'-aim'+j)
        await act()
        await page.evaluate(()=>rc.interiorStep(3))
      }
      const result=await page.evaluate(()=>rc.interiorStep(11))
      assert.equal(result.interaction?.[0],'Результат · Закрыть')
      if(first)await shot(label+'-result')
      await act()
    }
    const final=await page.evaluate(()=>({...rc.interiorStep(5),hp:rc.car.hp,flat:rc.car.punctures}))
    assert.equal(final.interaction?.[0],'Диагностика машины')
    assert.equal(final.hp,86)
    assert.equal(final.flat,9)
    first=false
    console.log(id,initial.room,screen.data.name,screen.gl,station.wheel?'3/3':'Компактный терминал')
  }
})
