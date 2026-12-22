import assert from 'node:assert/strict'
import {play,WIDE} from './session.mjs'

await play('relab',async({page,shot,act})=>{
  const result=await page.evaluate(()=>{
    const g=window.rc,d=g.world.doors[1723]
    g.enter(d,d.tenants[0])
    g.money=1800
    g.pitch=.025
    return g.interiorStep(4)
  })
  assert.equal(result.room,'relab')
  assert.equal(result.error,0)
  await shot('entrance')
  const set=(x,z,yaw,up=false)=>page.evaluate(([x,z,yaw,up])=>{
    const g=window.rc,r=g.room,p=g.player
    Object.assign(p,{x,z,yaw,ground:up?r.balcony.rise:0})
    g.cameraYaw=yaw;g.pitch=.062
    // Let the same height easing used on the staircase settle between
    // sampled views, including the cut from downstairs to the upper bar.
    g.interiorStep(13,false)
    return {...g.interiorStep(4),blocked:r.blocked(x,z,.337,p.ground),ground:p.ground}
  },[x,z,yaw,up])
  for(const [label,x,z,yaw,up] of [['table',-.69,.193,-1.62],['bar',-.297,-1.32,.081],['stair',6.82,3.737,.024],['high',-.426,-.064,-Math.PI/2,true],['second',-5.67,0,-Math.PI/2,true]]){
    const state=await set(x,z,yaw,up)
    console.log(label,state)
    assert.equal(state.blocked,false)
    assert.equal(state.error,0)
    if(label==='bar')assert.equal(state.interaction[1],'counter')
    if(label==='second')assert.equal(state.interaction[1],'look')
    await shot(label)
  }
  await act()
  const tap=sel=>WIDE?page.locator(sel).click():page.locator(sel).tap()
  await page.waitForSelector('[data-choice="rl-pop"]')
  await shot('menu')
  await tap('[data-choice="rl-pop"]')
  await tap('[data-mode="1"]')
  await tap('[data-confirm]')
  const paid=await page.evaluate(()=>{
    rc.interiorStep(3)
    return [rc.money,rc.inventory['Кей-поп']]
  })
  assert.deepEqual(paid,[1475,1])
  await shot('receipt')
  console.log('ReLab',paid)
})
