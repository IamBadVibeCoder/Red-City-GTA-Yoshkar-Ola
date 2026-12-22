import {inspect} from '../city41/local-browser.mjs'
import assert from 'node:assert/strict'

// Set up a walk-in at the actual doorstep, then use the game's input path.
await inspect('west',async({name,p,touch,shot,click})=>{
  const use=()=>touch?click('#prompt [data-pad="act"]'):p.keyboard.press('e')
  const shops=await p.evaluate(()=>[9398,9399,9401,9408,9409,9410,9411,9412,1915,1946,1371,1373,1370].map(id=>{
    const d=window.rc.world.doors[id]
    if(d.retailEntry)return [id,0,d.retailEntry.tenant.name,1]
    const index=Math.max(0,d.tenants.findIndex(t=>t.type==='department_store'))
    return [id,index,d.tenants[index].name,d.tenants.length]
  }))
  assert.equal(shops.length,13)
  for(const [id,index,label,count] of shops){
    const prompt=await p.evaluate(id=>{
      const g=window.rc,d=g.world.doors[id]
      if(g.room)g.leave()
      if(g.menu)g.ui.close()
      g.day=3
      g.minutes=925
      const x=d.x+d.nx,z=d.z+d.nz,yaw=Math.atan2(-d.nx,d.nz)
      g.travel({x,z,yaw})
      Object.assign(g.player,{x,z,yaw,speed:0,car:null,ground:g.world.floor(x,z)})
      g.fixtures.refresh(g.player)
      g.input.layout()
      g.ui.update()
      return [g.interaction?.[2]?.id,g.interaction?.[0],g.minutes]
    },id)
    assert.equal(prompt[0],id,String(prompt))
    await use()
    if(count>1){
      await p.locator('[data-btn="room0"]').waitFor()
      if(index===0)await shot('shared'+id)
      await click('[data-btn="room'+index+'"]')
    }
    await p.waitForFunction(()=>!!window.rc.room,null,{timeout:24000})
    const after=await p.evaluate(async()=>{
      const g=window.rc
      g.ui.update()
      g.input.layout()
      for(let f=0;f<18;f++)g.graphics.lens(g)
      for(let i=0;i<6;i++){
        g.step(1/30,g.input.read())
        g.graphics.draw(g,1/30)
        await new Promise(resolve=>requestAnimationFrame(resolve))
      }
      const selected=g.interaction?.[2]?.seller?.hallStand?g.interaction[2].seller.name:g.tenant?.name
      return [g.door?.id,selected,g.room?.blocked(g.player.x,g.player.z,.29,g.player.ground)]
    })
    console.log(name,id,index,after)
    assert.deepEqual(after,[id,label,false])
    await shot(id+'-'+index)
    assert.equal(await p.evaluate(()=>{
      const g=window.rc
      if(g.lobby)g.leave()
      g.leave()
      return !g.room&&!g.world.blocked(g.player.x,g.player.z,.337)
    }),true)
  }
})
