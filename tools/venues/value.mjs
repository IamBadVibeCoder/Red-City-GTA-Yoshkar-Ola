import {play,WIDE} from './session.mjs'
import assert from 'node:assert/strict'

await play('value',async({page,shot,act})=>{
  const press=selector=>WIDE?page.locator(selector).click():page.locator(selector).tap()
  async function visit(id,title='Fix Price'){
    const result=await page.evaluate(([id,title])=>{
      const g=rc,d=g.world.doors[id]
      if(g.menu)g.ui.close()
      if(g.room)g.leave()
      const t=d.tenants.find(t=>t.name===title)
      Object.assign(g.player,{car:null,x:d.x+d.nx,z:d.z+d.nz,ground:0})
      g.firstPerson=false
      g.enter(d,t)
      const r=g.room
      return {...g.interiorStep(3),w:r.width,d:r.depth,money:g.money}
    },[id,title])
    console.log(id,title,result.room,result.w,result.d)
    assert.equal(result.error,0)
    return result
  }
  async function stand(x,z,yaw,pitch=.057,eyes=true){
    return page.evaluate(([x,z,yaw,pitch,eyes])=>{
      const g=rc,r=g.room,p=g.player
      if(typeof x==='string'){
        const point=x==='desk'?r.counter:r.objects.find(o=>o.prompt.endsWith(x))
        x=point.x;z=point.z
      }
      Object.assign(p,{x,z,yaw})
      g.firstPerson=eyes;g.cameraYaw=yaw;g.pitch=pitch
      const step=g.interiorStep(4)
      if(!g.open(x,z))throw Error('Подход занят '+[x,z])
      return step.interaction
    },[x,z,yaw,pitch,eyes])
  }
  async function unit(name){
    const door=await page.evaluate(name=>{
      const portal=rc.room.portals.find(o=>o.tenant?.name===name)
      return {x:portal.x,z:portal.z,yaw:Math.sign(portal.x)*Math.PI/2}
    },name)
    const action=await stand(door.x,door.z,door.yaw,-.084,false)
    assert.equal(action[1],'unit')
    await shot(name==='Fix Price'?'blue-front':'red-front')
    await act()
    const r=await page.evaluate(()=>{
      rc.interiorStep(3)
      return {w:rc.room.width,d:rc.room.depth,money:rc.money,id:rc.door.id,name:rc.tenant.name,counter:rc.room.counter.z}
    })
    console.log(r)
    assert.equal(r.name,name)
    assert.equal(r.id,28)
    return r
  }
  async function leaveUnit(){
    const exit=await page.evaluate(()=>{
      if(rc.menu)rc.ui.close()
      return rc.room.exit
    })
    const action=await stand(exit.x,exit.z,Math.PI,.083,false)
    assert.equal(action[1],'exit')
    await act()
    assert.equal(await page.evaluate(()=>rc.tenant.name),'Радуга')
  }
  await visit(28,'Радуга')
  const main=await unit('Fix Price')
  await shot('main')
  await stand(.01,main.d/2-1.144,-.384,.119,true)
  await shot('shelves')
  const ticket=await stand('Для дома',0,.012,.274)
  assert.equal(ticket[1],'look')
  await act()
  const label=await page.evaluate(()=>{
    rc.interiorStep(1)
    return rc.room.objects[0].prompt
  })
  console.log(ticket,label)
  await shot('sticker')
  const counter=await stand('desk',0,0,.074,false)
  assert.equal(counter[1],'counter')
  await act()
  await press('[data-btn="retail"]')
  assert.equal(await page.locator('[data-good="foam"]').count(),0)
  await page.locator('[data-find]').fill('салф')
  await press('[data-good="mop"]')
  await shot('microfiber')
  await press('[data-parcel=buy]')
  assert.deepEqual(await page.evaluate(()=>[rc.money,rc.inventory['Салфетки из микрофибры']]),[main.money-149,1])
  console.log('Касса · салфетки из микрофибры · 149 ₽')
  await leaveUnit()
  const next=await unit('Рубль Бум')
  assert.notEqual(next.counter,main.counter)
  await shot('rubl')
  const chemist=await stand('desk',0,0,.074,false)
  assert.equal(chemist[1],'counter')
  await act()
  await press('[data-btn="retail"]')
  assert.equal(await page.locator('[data-good="thermos"]').count(),0)
  await press('[data-good="foam"]')
  await shot('foam')
  await press('[data-parcel=buy]')
  assert.deepEqual(await page.evaluate(()=>[rc.money,rc.inventory['Салфетки из микрофибры'],rc.inventory['Пенка для умывания']]),[main.money-548,1,1])
  console.log('Рубль Бум · пенка для умывания · 399 ₽')
  await leaveUnit()
  for(const [id,title,file] of [[2121,'Fix Price','white'],[2413,'Fix Price','dark'],[1245,'Рубль Бум','stroi']]){
    const r=await visit(id,title)
    await stand(.13,r.d/2-1.67,.226,.059)
    await shot(file)
  }
})
