import {inspect} from '../city41/local-browser.mjs'
import assert from 'node:assert/strict'

// Both gestures run through Input and the normal indoor movement step.
await inspect('visits',async({name,p,touch,shot})=>{
  for(const id of [529,531,8682,8508,8509,8512,2047]){
    await p.evaluate(id=>{
      const g=window.rc,d=g.world.doors[id]
      if(g.room)g.leave()
      g.day=4
      g.minutes=676
      Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,car:null,ground:0})
      g.enter(d,d.tenants[0])
    },id)
    await p.waitForFunction(()=>!window.rc.loadingDoor,null,{timeout:15000})
    const before=await p.evaluate(()=>{
      const g=window.rc
      g.cameraYaw=0
      g.pitch=0
      g.ui.update()
      g.input.layout()
      return [g.door?.id,g.player.x,g.player.z,g.menu?.kind]
    })
    assert.equal(before[0],id)
    const drag=type=>p.locator('#stick').evaluate((node,type)=>{
      const r=node.getBoundingClientRect()
      node.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:48,buttons:type==='pointerup'?0:1,clientX:r.x+r.width/2,clientY:r.y+r.height/2-(type==='pointerdown'?0:54)}))
    },type)
    if(touch){
      await drag('pointerdown')
      await drag('pointermove')
    }else await p.keyboard.down('w')
    const after=await p.evaluate(async ()=>{
      const g=window.rc
      for(let i=0;i<22;i++)g.step(1/30,g.input.read())
      for(let f=0;f<18;f++)g.graphics.lens(g)
      g.ui.update()
      for(let i=0;i<3;i++){
        g.graphics.draw(g,1/30)
        await new Promise(resolve=>requestAnimationFrame(resolve))
      }
      await new Promise(resolve=>requestAnimationFrame(resolve))
      return [g.door?.id,g.player.x,g.player.z,g.room?.blocked(g.player.x,g.player.z,.29,g.player.ground),g.input.stick.y]
    })
    if(touch)await drag('pointerup')
    else await p.keyboard.up('w')
    console.log(name,id,before,after)
    await shot('visit-'+id)
    assert.equal(after[0],id)
    assert.equal(after[3],false)
    if(touch)assert.ok(after[4]<-.5)
    assert.ok(before[2]-after[2]>.5)
  }
})
