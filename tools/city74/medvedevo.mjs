import {inspect} from '../city41/local-browser.mjs'
import assert from 'node:assert/strict'

// Walk from the base of each flight. Use the same interaction button
// that players see before checking the interior and exit.
await inspect('medvedevo74',async({name,p,touch,shot,click})=>{
  const use=()=>touch?click('#prompt [data-pad="act"]'):p.keyboard.press('e')
  const shops=await p.evaluate(()=>{
    const sites=window.rc.world.sites
    return sites.medvedevo74.doors.flatMap(d=>
      d.tenants.map((t,i)=>[d.id,i,t.name,d.tenants.length,d.medvedevo74.key]))
  })
  assert.deepEqual(shops.map(s=>s[0]),[8895,8895,8896,9466,9466,9467,9468,9468,9469,8894,1168,1168])
  for(const [id,index,label,n,key] of shops){
    const landing=await p.evaluate(({id,touch})=>{
      const g=window.rc,d=g.world.doors[id]
      if(g.menu)g.ui.close()
      g.day=5
      g.minutes=671
      const yaw=Math.atan2(-d.nx,d.nz)
      const depth=(d.stairs?.depth??1.07)+.68
      const x=d.x+depth*d.nx,z=d.z+depth*d.nz
      g.travel({x,z,yaw})
      Object.assign(g.player,{x,z,yaw,ground:g.world.floor(x,z),speed:0,car:null})
      g.fixtures.refresh(g.player)
      g.input.layout()
      let step=0
      for(let f=0;f<200&&Math.hypot(g.player.x-d.x,g.player.z-d.z)>1.03;f++){
        const h=g.player.ground
        g.cameraYaw=yaw
        g.step(touch?1/30:1/60,{forward:1})
        step=Math.max(step,Math.abs(h-g.player.ground))
      }
      g.ui.update()
      return [g.interaction?.[2]?.id,step,g.player.ground,d.stairs?.height??0]
    },{id,touch})
    assert.equal(landing[0],id,label+' '+landing)
    assert.ok(landing[1]<.17&&Math.abs(landing[2]-landing[3])<.025,label+' '+landing)
    await use()
    if(n>1){
      await p.locator('[data-btn="room0"]').waitFor()
      if(!index)await shot(key+'-list')
      await click('[data-btn="room'+index+'"]')
    }
    await p.waitForFunction(()=>!!window.rc.room,null,{timeout:24000})
    const after=await p.evaluate(()=>{
      const g=window.rc
      g.ui.update()
      g.input.layout()
      for(let f=0;f<20;f++)g.graphics.lens(g)
      g.graphics.draw(g,1/30)
      return [g.door?.id,g.tenant?.name,g.room.blocked(g.player.x,g.player.z,.29,g.player.ground)]
    })
    assert.deepEqual(after,[id,label,false])
    // Wait for the compositor too. WebKit may still show the last venue after draw().
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    await p.evaluate(async()=>{
      const g=window.rc
      for(let j=0;j<3;j++){
        await new Promise(resolve=>requestAnimationFrame(resolve))
        g.graphics.draw(g,1/30)
        g.graphics.renderer.getContext().finish()
      }
    })
    await shot(key+'-'+index)
    const exit=await p.evaluate(()=>{
      const g=window.rc,d=g.door
      g.leave()
      const a=g.player
      return !g.room&&!g.world.blocked(a.x,a.z,.337,a.ground)&&Math.hypot(a.x-d.x,a.z-d.z)<3
    })
    assert.equal(exit,true,label)
    console.log(name,id,index,label,'ok',landing[1].toFixed(3))
  }
})
