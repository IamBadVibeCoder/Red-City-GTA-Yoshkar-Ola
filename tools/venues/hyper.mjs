import assert from 'node:assert/strict'
import {play,WIDE} from './session.mjs'

await play('hyper',async({page,shot,act})=>{
  const press=sel=>WIDE?page.locator(sel).click():page.locator(sel).tap()
  async function visit(id,name,frame){
    const state=await page.evaluate(([id,name])=>{
      const g=rc,d=g.world.doors[id]
      if(g.menu)g.ui.close()
      if(g.room)g.leave()
      const t=d.tenants.find(o=>o.name===name)
      Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,ground:0})
      const start=performance.now()
      g.enter(d,t)
      const elapsed=performance.now()-start
      const r=g.room
      const n=r.scene.children.filter(c=>c.isMesh).reduce((a,c)=>a+(c.count||1)*(c.geometry.index?.count||c.geometry.attributes.position.count)/3,0)
      return {...g.interiorStep(3),m2:r.width*r.depth,triangles:n,ms:Math.round(elapsed),objects:r.objects?.length||0,wait:r.waiting.length,children:r.scene.children.length}
    },[id,name])
    console.log(id,name,state)
    assert.equal(state.error,0)
    assert.ok(state.triangles<70000)
    if(frame)await shot(frame)
  }
  async function sample(label,x,z,yaw,pitch=.014){
    const state=await page.evaluate(([x,z,yaw,pitch])=>{
      const g=rc,r=g.room,p=g.player
      Object.assign(p,{x,z,yaw,ground:0})
      g.cameraYaw=yaw;g.pitch=pitch
      g.interiorStep(6,false)
      return {...g.interiorStep(3),blocked:r.blocked(x,z,.35)}
    },[x,z,yaw,pitch])
    console.log(label,state.interaction,state.error,state.blocked)
    assert.equal(state.error,0)
    assert.equal(state.blocked,false)
    if(label)await shot(label)
    return state
  }
  await visit(1466,'Лента','entrance')
  await sample('cashiers',-3.414,25.084,-1.194,-.029)
  await sample('fresh',.338,19.776,.309,.024)
  await sample('counter',-.145,21.21,-1.364,.086)
  await sample('promo',-6.526,19.595,-.769,.079)
  await sample('sweets',6.782,17.249,.917,.082)
  await sample('bakery',6.144,10.479,1.336,.041)
  await sample('grocery',-5.704,10.94,.907,-.106)
  await sample('market',-.084,-1.404,-1.471,-.012)
  await sample('fridge',5.744,-26.223,1.929,.051)
  await sample('return',.132,15.92,Math.PI,-.033)
  const sale=await sample('till',2.509,22.808,-1.28,.074)
  assert.equal(sale.interaction[1],'look')
  await act()
  assert.ok(await page.locator('[data-choice]').count()>170)
  await page.evaluate(()=>rc.ui.close())
  const shelf=await sample('fruits',3.36,19.184,0,.052)
  assert.equal(shelf.interaction[1],'look')
  await act()
  await page.waitForSelector('[data-choice=apple]')
  assert.equal(await page.locator('[data-choice=ln25]').count(),0)
  await press('[data-choice=apple]')
  await press('[data-mode="1"]')
  await shot('box')
  const money=await page.evaluate(()=>rc.money)
  await press('[data-confirm]')
  assert.deepEqual(await page.evaluate(()=>[rc.money,rc.inventory['Яблоки из сада']]),[money-105,1])
  const cafe=await page.evaluate(()=>{
    const r=rc.room,p=r.portals.find(o=>o.tenant?.type==='cafe')
    return [p.x,p.z]
  })
  const atCafe=await sample('cafe',...cafe,Math.PI)
  assert.equal(atCafe.interaction[1],'unit')
  await act()
  assert.equal(await page.evaluate(()=>rc.tenant.type),'cafe')
  await page.evaluate(()=>rc.leave())
  assert.equal(await page.evaluate(()=>rc.room.profile.code),'lenta')
  if(!process.env.LENTA_ONLY){
    for(const [id,title,frame] of [[2038,'Перекрёсток','cross'],[1451,'Магнит','magnit'],[2088,'Eurospar','eurospar'],[836,'Светофор','warehouse'],[2026,'Smart','smart']]){
      await visit(id,title,id===2038?frame+'-entrance':null)
      const z=await page.evaluate(()=>rc.room.depth/2-7.857)
      await sample(frame,.33,z,.138,.018)
    }
  }
  if(process.env.PARK_SHOP){
    await visit(7604,'Весёлая затея','zatey')
    await sample('zatey-balloons',-.42,-.33,.44,-.095)
    await page.evaluate(()=>{Object.assign(rc.player,rc.room.counter);rc.cameraYaw=0;rc.interiorStep(3)})
    await act()
    await press('[data-btn="buy"]')
    assert.deepEqual(await page.evaluate(()=>[rc.money,rc.inventory['Набор воздушных шаров']]),[money-225,1])
  }
  console.log('Касса, отдел и кафе пройдены')
})
