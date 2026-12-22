import assert from 'node:assert/strict'

// The final approach follows the slope from in front of the bottom
// step. Verify the prompt, room identity, spawn and free exit using
// both the keyboard and the same touch button as the mobile UI.
export async function inspectEntrances({name,p,touch,shot,click},doors){
  const use=()=>touch?click('#prompt [data-pad="act"]'):p.keyboard.press('e')
  for(const [id,no,label,count] of doors){
    const landing=await p.evaluate(({id,touch})=>{
      const g=window.rc,d=g.world.doors[id]
      if(g.menu)g.ui.close()
      g.day=3
      g.minutes=731
      const yaw=Math.atan2(-d.nx,d.nz)
      const depth=d.porch?3.062:(d.stairs?.depth??1.07)+.68
      const x=d.x+depth*d.nx,z=d.z+depth*d.nz
      g.travel({x,z,yaw})
      Object.assign(g.player,{x,z,yaw,ground:g.world.floor(x,z),speed:0,car:null})
      g.fixtures.refresh(g.player)
      g.input.layout()
      let step=0
      const goal=d.porch?.16:Math.min(d.stairs?.start??1.021,.76)
      for(let f=0;f<200&&Math.hypot(g.player.x-d.x,g.player.z-d.z)>goal;f++){
        const h=g.player.ground
        g.cameraYaw=yaw
        g.step(touch?1/30:1/60,{forward:1})
        step=Math.max(step,Math.abs(h-g.player.ground))
      }
      g.ui.update()
      const a=g.player
      return [g.interaction?.[2]?.id,step,a.ground,g.world.steps(d.x,d.z)?.height??d.stairs?.height??0]
    },{id,touch})
    assert.equal(landing[0],id,id+' '+landing)
    assert.ok(landing[1]<.17&&Math.abs(landing[2]-landing[3])<.025,id+' '+landing)
    await use()
    if(count>1){
      await p.locator('[data-btn="room0"]').waitFor()
      await click('[data-btn="room0"]')
    }
    await p.waitForFunction(()=>!!window.rc.room,null,{timeout:24000})
    const after=await p.evaluate(()=>{
      const g=window.rc
      g.ui.update()
      g.input.layout()
      for(let f=0;f<20;f++)g.graphics.lens(g)
      g.graphics.draw(g,1/30)
      return [g.door?.id,g.room.home?.level??g.tenant?.name,g.room.blocked(g.player.x,g.player.z,.29,g.player.ground)]
    })
    assert.deepEqual(after,[id,no?1:label,false])
    if(no===1||no===3||!no)await shot('inside-'+id)
    const exit=await p.evaluate(()=>{
      const g=window.rc,d=g.door
      g.leave()
      const a=g.player
      return !g.room&&!g.world.blocked(a.x,a.z,.337,a.ground)&&Math.hypot(a.x-d.x,a.z-d.z)<3
    })
    assert.equal(exit,true,String(id))
    console.log(name,id,no,label,'ok',landing[1].toFixed(3))
  }
}
