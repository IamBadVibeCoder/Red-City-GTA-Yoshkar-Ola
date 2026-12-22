import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {play,WIDE,WEBKIT,QA_DIR} from './session.mjs'

await play('meal',async({page,shot,act})=>{
  const press=s=>page.locator(s)[WIDE?'click':'tap']()
  const step=(n=2)=>page.evaluate(n=>rc.interiorStep(n),n)
  const enter=async (id,unit)=>{
    const state=await page.evaluate(({id,unit})=>{
      const g=window.rc,p=g.player,d=g.world.doors[id]
      if(g.menu)g.ui.close()
      if(g.room)g.leave()
      if(p.car){p.car.driven=false;p.car=null}
      Object.assign(p,{x:d.x+d.nx,z:d.z+d.nz,speed:0,y:0,ground:0,hp:79})
      g.money=3200
      const byName=id===1951?'Братец Хо':id===2090?'Лудо':null
      g.enter(d,byName?d.tenants.find(t=>t.name===byName):d.tenants[0])
      if(unit){
        const o=g.room.portals.find(a=>a.food)
        Object.assign(p,{x:o.x,z:o.z})
      }
      return g.interiorStep(3)
    },{id,unit})
    if(unit){
      assert.equal(state.interaction[1],'directory')
      await act()
      const mode=page.getByText(unit,{exact:true})
      await mode[WIDE?'click':'tap']()
      await step()
    }
  }
  const stand=(station,i=0)=>page.evaluate(({station,i})=>{
    const g=window.rc,p=g.player
    const a=station==='exit'?g.room.exit:
      g.room.objects.filter(o=>station==='tank'?!o.station:station==='seller'?o.seller?.name===i:o.station===station)[typeof i==='number'?i:0]
    const yaw=['plate','tank','cruiser'].includes(station)?-Math.PI*.5:
      station==='dining'?Math.PI*.384:station==='duck'?Math.PI*.5:0
    Object.assign(p,{x:a.x,z:a.z,yaw})
    g.cameraYaw=yaw;g.pitch=.052
    return g.interiorStep(3)
  },{station,i})
  const order=async(id,label)=>{
    await act()
    await press('[data-choice="'+id+'"]')
    if(label)await shot(label+'-menu')
    await press('[data-confirm]')
    await step()
  }
  await enter(737)
  assert.equal((await stand('cruiser')).interaction[1],'look')
  await shot('neon')
  for(let i=0;i<2;i++){
    await act()
    const scene=await step(12)
    assert.equal(scene.view,0)
    assert.equal(scene.error,0)
    assert.equal(scene.interaction[0],'Сохранить фото в альбом')
    await shot('bike'+i)
    await act()
    await step(3)
    const result=await page.evaluate(()=>[rc.photos[0].label,rc.photos[0].pic,!!rc.room.photoSpot])
    assert.equal(result[0],'Большое Чикаго · Мотоцикл')
    assert.ok(result[1].length>1300)
    assert.equal(result[2],false)
    const prefix=(WEBKIT?'wk':'ch')+(WIDE?'pc':'touch')
    await writeFile((QA_DIR||'../red-city-qa/inns/meal')+'/'+prefix+'-album'+i+'.jpg',Buffer.from(result[1].split(',')[1],'base64'))
  }
  if(process.env.BIKE_ONLY)return
  await enter(2090)
  const duck=await stand('duck')
  assert.equal(duck.interaction[0],'Завести механическую реку')
  await act()
  await step(47)
  await shot('duck')
  await step(102)
  await shot('duck-home')
  assert.equal((await step(75)).interaction[0],'Завести механическую реку')
  await stand('dining')
  await order('beet','beet')
  await step(156)
  await shot('beet')
  if(process.env.RIVER_ONLY)return
  await enter(1951)
  assert.equal((await stand('tank')).interaction?.[1],'look')
  await act()
  assert.equal((await step(72)).view,0)
  await shot('fish')
  assert.equal((await stand('dining')).interaction?.[1],'look')
  await shot('seat')
  await order('pho','pho')
  assert.equal(await page.evaluate(()=>rc.player.hp),100)
  for(const [delta,label] of [[48,'walk'],[27,'lift'],[21,'pass'],[14,'plate'],[46,'spoon']]){
    const frame=await step(delta)
    assert.equal(frame.error,0)
    assert.equal(frame.view,0)
    await shot(label)
  }
  await step(93)
  assert.equal(await page.evaluate(()=>rc.room.waiting.some(n=>n.diningDani)),false)
  await order('lemon','lemon')
  await step(156)
  await shot('sip')
  await act()
  await step()
  assert.deepEqual(await page.evaluate(()=>[rc.money,rc.room.waiting.some(n=>n.diningDani),rc.menu]),[2785,false,null])
  await enter(1604)
  for(const i of [2,0,1]){
    assert.equal((await stand('plate',i)).interaction?.[1],'look')
    await act()
    await step()
    await shot('sheep'+i)
  }
  assert.equal(await page.evaluate(()=>rc.inventory['Оловянный барашек']),1)
  await enter(2040,'БлинБери')
  assert.equal(await page.evaluate(()=>rc.room?.profile?.route),'court')
  await shot('court')
  assert.equal((await stand('seller','Суши-Маркет')).interaction?.[1],'look')
  await shot('rolls')
  await order('cucumber','rolls')
  assert.equal(await page.evaluate(()=>rc.money),2975)
  await stand('seller','Coffee Like')
  await order('pumpkin','latte')
  assert.deepEqual(await page.evaluate(()=>[rc.money,rc.inventory['Тыквенный латте']]),[2810,1])
  assert.equal((await stand('exit')).interaction?.[1],'exit')
  await act()
  await step()
  assert.equal(await page.evaluate(()=>rc.tenant.name),'Эссен')
  await shot('atrium')
  await enter(65)
  assert.equal((await stand('foam')).interaction[1],'look')
  await act()
  await step(2)
  await shot('foam')
  for(let i=0;i<3;i++){
    const state=await page.evaluate(()=>rc.interiorStep(158,true,'Лить молоко'))
    assert.equal(state.interaction[0],'Лить молоко')
    assert.equal(state.view,0)
    await act()
    await step(30)
    await shot('leaf'+i)
  }
  assert.equal((await step(1)).interaction[0],'Полюбоваться и отойти')
  if(process.env.ALL_PATTERNS)for(const name of ['heart','tulip']){
    await act()
    await step(2)
    await act()
    for(let i=0;i<3;i++){
      const state=await page.evaluate(()=>rc.interiorStep(158,true,'Лить молоко'))
      assert.equal(state.interaction[0],'Лить молоко')
      await act()
      await step(30)
    }
    await shot(name)
  }
  await enter(1249)
  await stand('ticket')
  await act()
  await step(8)
  await shot('buffet')
  for(const i of [1,2,3]){
    const pan=await stand('pan',i)
    assert.match(pan.interaction[0],/^Взять/)
    await step(14)
    await act()
    const panel=await step(12)
    assert.equal(panel.view,0)
    await shot('tray'+i)
    await step(29)
  }
  assert.equal((await stand('ticket')).interaction[0],'Отдать собранный обед')
  await act()
  await step()
  assert.deepEqual(await page.evaluate(()=>[rc.money,rc.inventory['Значок «Обед на колёсах»']]),[3350,1])
  await shot('badge')
  console.log('Фото, заводная река, обед за столом, напиток, кормление, загадка, два меню, выход в атриум, рисунок на пене и помощь на раздаче проверены.')
})
