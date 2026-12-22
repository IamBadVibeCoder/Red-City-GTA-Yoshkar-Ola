import {inspect} from '../city41/local-browser.mjs'
import assert from 'node:assert/strict'

// Use the on-screen action and the keyboard to enter both sites of
// nursery 37, then verify the correct doorway at the other address.
await inspect('eshkinina77',async({name,p,touch,shot,click})=>{
  const use=()=>touch?click('#prompt [data-pad="act"]'):p.keyboard.press('e')
  const schools=await p.evaluate(()=>window.rc.world.sites.eshkinina77.schools.map(d=>[d.id,d.tenants[0].name]))
  assert.deepEqual(schools.map(s=>s[0]),[269,271,794])
  const homes=await p.evaluate(()=>window.rc.world.sites.eshkinina77.homes.map(d=>[d.id,d.label,true]))
  assert.equal(homes.length,9)
  for(const [id,label,home] of [...schools,...homes]){
    const key=(home?'home-':'nursery-')+id
    const capture=!home||id===9499||id===6776||id===3728
    if(id===271){
      await p.evaluate(async id=>{
        const g=window.rc,d=g.world.doors[id]
        const yaw=Math.atan2(-d.nx,d.nz),x=d.x+d.nx*8.5,z=d.z+d.nz*8.5
        g.travel({x,z,yaw})
        Object.assign(g.player,{x,z,yaw,ground:g.world.floor(x,z),speed:0,car:null})
        g.cameraYaw=yaw
        g.fixtures.refresh(g.player)
        for(let i=0;i<24;i++)g.graphics.lens(g)
        for(let j=0;j<3;j++){
          await new Promise(resolve=>requestAnimationFrame(resolve))
          g.graphics.draw(g,1/30)
          g.graphics.renderer.getContext().finish()
        }
      },id)
      await shot(key+'-ramp')
    }
    const landing=await p.evaluate(({id,touch})=>{
      const g=window.rc,d=g.world.doors[id]
      if(g.menu)g.ui.close()
      g.day=3
      g.minutes=657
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
      return [g.interaction?.[2]?.id,step,g.player.ground,d.porch?g.world.floor(g.player.x,g.player.z):d.stairs?.height??g.world.floor(x,z)]
    },{id,touch})
    assert.equal(landing[0],id,label+' '+landing)
    assert.ok(landing[1]<.17&&Math.abs(landing[2]-landing[3])<.025,label+' '+landing)
    if(capture){
      await p.evaluate(async()=>{
        const g=window.rc
        for(let i=0;i<20;i++)g.graphics.lens(g)
        for(let i=0;i<3;i++){
          await new Promise(resolve=>requestAnimationFrame(resolve))
          g.graphics.draw(g,1/30)
          g.graphics.renderer.getContext().finish()
        }
      })
      await shot(key+'-outside')
    }
    await use()
    await p.waitForFunction(()=>!!window.rc.room,null,{timeout:24000})
    const after=await p.evaluate(()=>{
      const g=window.rc
      g.ui.update()
      g.input.layout()
      for(let f=0;f<20;f++)g.graphics.lens(g)
      g.graphics.draw(g,1/30)
      return [g.door?.id,g.room.home?.levels??g.tenant?.name,g.room.blocked(g.player.x,g.player.z,.29,g.player.ground)]
    })
    assert.deepEqual(after,[id,home?9:label,false])
    if(capture){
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
      await shot(key+'-inside')
    }
    const choice=await p.evaluate(()=>{
      const g=window.rc,r=g.room
      Object.assign(g.player,{x:r.exit.x,z:r.exit.z,ground:0,speed:0})
      g.input.layout()
      g.ui.update()
      return [g.interaction?.[1],g.otherExit?.id]
    })
    assert.equal(choice[0],'exit',label)
    await use()
    if(choice[1]!=null)await click('[data-btn="exit0"]')
    await p.waitForFunction(()=>!window.rc.room,null,{timeout:15000})
    const exit=await p.evaluate(id=>{
      const g=window.rc,d=g.world.doors[id]
      const a=g.player
      return !g.room&&!g.world.blocked(a.x,a.z,.337,a.ground)&&Math.hypot(a.x-d.x,a.z-d.z)<3
    },id)
    assert.equal(exit,true,label)
    console.log(name,id,label,'ok',landing[1].toFixed(3))
  }
})
