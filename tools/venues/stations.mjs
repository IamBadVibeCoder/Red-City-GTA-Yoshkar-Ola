import assert from 'node:assert/strict'
import {play,WIDE} from './session.mjs'

await play('stations',async({page,shot,act})=>{
  const frames=(n,paint=true)=>page.evaluate(([n,paint])=>rc.interiorStep(n,paint),[n,paint])
  const open=async(id)=>{
    const state=await page.evaluate(id=>{
      const g=window.rc,d=g.world.doors[id]
      if(g.room)g.leave()
      g.life.reset()
      Object.assign(g.player,{x:d.x+1.12*d.nx,z:d.z+1.12*d.nz,yaw:Math.atan2(-d.nx,d.nz),car:null})
      g.fixtures.refresh(g.player)
      g.enter(d,d.tenants[0]||d.retailEntry.tenant)
      g.pitch=-.013
      const {room:r}=g
      let tri=0
      r.scene.traverse(m=>{
        if(m.isMesh)tri+=(m.count||1)*(m.geometry.index?.count||m.geometry.attributes.position.count)/3
      })
      return {...g.interiorStep(9),visitors:r.visitors.length,seated:r.waiting.length,tri,exit:g.otherExit?.id}
    },id)
    assert.equal(state.error,0)
    assert.ok(state.tri<70000)
    console.log(id,state)
  }
  const go=async(x,z,yaw=0,pitch=.074)=>{
    const state=await page.evaluate(([x,z,yaw,pitch])=>{
      const g=window.rc,p=g.player,r=g.room
      if(typeof x==='string'){
        const o=x==='counter'?r.counter:r.objects.find(o=>o.station===x)
        if(!o)throw Error('Missing interaction '+x)
        x=o.x;z=o.z
      }
      if(r.blocked(x,z,.354))throw Error('Blocked at '+x+','+z)
      Object.assign(p,{x,z,yaw,speed:0})
      g.cameraYaw=yaw;g.pitch=pitch;g.graphics.lastCamPlayer=null
      return g.interiorStep(3)
    },[x,z,yaw,pitch])
    assert.equal(state.error,0)
    return state.interaction
  }
  const press=async(where,label,kind='look')=>{
    const f=await go(where)
    assert.equal(f?.[1],kind,where)
    await act()
    const result=await frames(14)
    assert.equal(result.error,0)
    const speaker=await page.evaluate(()=>rc.subtitle?.speaker)
    console.log(label,speaker,f?.[0],result.menu)
    if(label)await shot(label)
    return speaker
  }
  await open(7426)
  await shot('rail')
  await page.keyboard.down('w')
  await frames(37,false)
  await page.keyboard.up('w')
  const z=await page.evaluate(()=>rc.player.z)
  assert.ok(z<3)
  await go(1.502,.221,-1.191,-.241)
  await shot('waiting')
  await go(-.826,.561,3.073,-.348)
  await shot('windows')
  await go(.282,-3.212,-.74,-.182)
  await shot('rail-side')
  assert.equal(await press('traveller','kate'),'Катя')
  assert.equal(await press('shelf','album'),'Даня')
  assert.equal(await press('traveller','drawing'),'Катя')
  await frames(165,false)
  await press('timetable','rail-board')
  await frames(160,false)
  await press('screen','kiosk')
  assert.equal(await page.locator('[data-choice]').count(),3)
  await page.evaluate(()=>rc.ui.close())
  await open(2054)
  await shot('bus')
  await go(.944,-3.84,2.25,-.049)
  await shot('bus-waiting')
  assert.equal(await press('traveller','palich'),'Палыч')
  assert.equal(await press('shelf','tape'),'Даня')
  assert.equal(await press('traveller','return'),'Палыч')
  await frames(170,false)
  await press('timetable','bus-board')
  await open(306)
  await shot('old')
  assert.equal(await press('counter','keeper'),'Смотритель')
  assert.equal(await press('tape','listen'),'Лента')
  const rewards=await page.evaluate(()=>Object.keys(rc.inventory))
  assert.ok(rewards.includes('Календарик «Два вокзала»'))
  for(const id of [1695,1582,632,2479]){
    await open(id)
    await shot('local'+id)
    if(id!==2479){
      await go(.04,-1.035,-2.847,-.056)
      await shot('front'+id)
    }
    if(id===1582){
      await go(1.055,.248,-1.441,-.041)
      await shot('circle')
    }
    await press('postcard','postcard'+id)
  }
  assert.equal(await page.evaluate(()=>rc.inventory['Набор «Четыре станции»']),1)
  for(const [id,m] of [[196,1157],[2054,744]]){
    await page.evaluate(m=>{rc.minutes=m},m)
    await open(id)
    if(id===196)await go(1.34,.275,1.926,-.041)
    else await go(-.136,3.911,.354,.047)
    await frames(295)
    assert.equal(await page.evaluate(()=>rc.room.station.departure.phase),'walk')
    await shot('boarding'+id)
    await frames(411,false)
    assert.ok(await page.evaluate(()=>rc.room.station.departure.actor.offstage))
  }
  await page.evaluate(()=>{rc.leave()})
  console.log(WIDE?'keyboard':'touch',rewards)
})
