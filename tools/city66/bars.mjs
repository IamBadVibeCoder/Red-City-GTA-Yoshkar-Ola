import {inspect} from '../city41/local-browser.mjs'
import assert from 'node:assert/strict'

// Set up a walk-in at the actual doorstep, then use the game's input path.
await inspect('chavayna',async({name,p,touch,shot,click})=>{
  const use=()=>touch?click('#prompt [data-pad="act"]'):p.keyboard.press('e')
  const bars=await p.evaluate(()=>window.rc.world.sites.bar66.doors.map(d=>[d.id,d.tenants[0].name]))
  assert.deepEqual(bars.map(a=>a[1]),['Смена','Сангрита','На, стой-ка!'])
  bars.push([481,'Бульдог'])
  for(const [id,label] of bars){
    const prompt=await p.evaluate(async id=>{
      const g=window.rc,d=g.world.doors[id]
      if(g.room)g.leave()
      if(g.menu)g.ui.close()
      g.day=3
      g.minutes=1103
      const x=d.x+d.nx,z=d.z+d.nz,yaw=Math.atan2(-d.nx,d.nz)
      g.travel({x,z,yaw})
      Object.assign(g.player,{x,z,yaw,speed:0,car:null,ground:g.world.floor(x,z)})
      g.fixtures.refresh(g.player)
      g.cameraYaw=yaw
      for(let f=0;f<18;f++)g.graphics.lens(g)
      for(let f=0;f<5;f++){
        g.step(1/30,g.input.read())
        g.graphics.draw(g,1/30)
        await new Promise(resolve=>requestAnimationFrame(resolve))
      }
      g.input.layout()
      g.ui.update()
      return [g.interaction?.[2]?.id,g.interaction?.[0],g.minutes]
    },id)
    assert.equal(prompt[0],id,String(prompt))
    await shot('door-'+id)
    await use()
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
      const selected=g.tenant?.name
      return [g.door?.id,selected,g.room?.blocked(g.player.x,g.player.z,.29,g.player.ground)]
    })
    console.log(name,id,after)
    assert.deepEqual(after,[id,label,false])
    await shot('inside-'+id)
    assert.equal(await p.evaluate(()=>{
      const g=window.rc
      g.leave()
      return !g.room&&!g.world.blocked(g.player.x,g.player.z,.337)
    }),true)
  }
})
