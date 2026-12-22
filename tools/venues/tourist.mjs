import assert from 'node:assert/strict'
import {play} from './session.mjs'

await play('tourist',async({page,shot,act})=>{
  const before=await page.evaluate(()=>{
    const d=rc.world.doors.find(d=>d.tenants.some(t=>t.type==='information'&&t.source==='i-ola-visit'))
    if(rc.room)rc.leave()
    rc.photos=[]
    for(const [id,label] of [[7567,'Пол-неба'],[737,'Большое Чикаго']]){
      const door=rc.world.doors[id]
      rc.enter(door,door.tenants[0])
      rc.interiorStep(3)
      rc.photos.push({pic:rc.snapshot(),label,at:rc.minutes})
      rc.leave()
    }
    rc.enter(d,d.tenants[0])
    window.printState=()=>{
      const f=rc.room.scene.getObjectByName('Фотовыставка горожан')
      return f.material.map.version
    }
    return rc.interiorStep(2)
  })
  assert.equal(before.room,'tourist')
  await page.waitForFunction(()=>window.printState()>1)
  await page.evaluate(()=>rc.interiorStep(3))
  await shot('desk')
  const near=await page.evaluate(()=>{
    const [,o]=rc.room.objects
    Object.assign(rc.player,{x:o.x,z:o.z,yaw:0})
    return rc.interiorStep(3)
  })
  assert.equal(near.interaction[1],'look')
  let previous=null
  for(let i=0;i<2;i++){
    const version=await page.evaluate(()=>printState())
    await act()
    await page.evaluate(()=>rc.interiorStep(3))
    await page.waitForFunction(v=>window.printState()>v,version)
    const result=await page.evaluate(()=>{
      const scene=rc.interiorStep(8)
      const f=rc.room.scene.getObjectByName('Фотовыставка горожан')
      return {scene,pic:f.material.map.image.toDataURL(),count:rc.photos.length}
    })
    assert.equal(result.scene.interaction[0],'Следующий снимок')
    assert.equal(result.scene.view,0)
    assert.equal(result.scene.error,0)
    assert.equal(result.count,2)
    assert.notEqual(result.pic,previous)
    previous=result.pic
    await shot('screen'+i)
  }
  const pamphlets=await page.evaluate(()=>{
    const [o]=rc.room.objects
    Object.assign(rc.player,{x:o.x,z:o.z,yaw:0})
    return rc.interiorStep(4)
  })
  assert.ok(pamphlets.view>0)
  assert.equal(pamphlets.interaction[0],'Выбрать прогулку')
  await act()
  const e=await page.evaluate(()=>rc.interiorStep(3))
  assert.equal(e.error,0)
  await shot('maps')
  console.log('Галерея с двумя собственными кадрами, смена ракурса и буклеты проверены.')
})
