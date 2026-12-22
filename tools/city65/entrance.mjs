import {inspect} from '../city41/local-browser.mjs'
import assert from 'node:assert/strict'

// Set up a walk-in at the actual doorstep, then use the game's input path.
await inspect('entrance',async({name,p,touch,shot,click})=>{
  const use=()=>touch?click('#prompt [data-pad="act"]'):p.keyboard.press('e')
  for(const [id,index,label] of [[1022,0,'Пятёрочка'],[1022,1,'Ozon'],[1022,2,'Панда'],[1022,3,'5Post'],
      [1022,4,'Love Clip'],[1024,0,'Пятёрочка'],[1023,0,'Пятёрочка'],[1025,0,'Хлебница'],[1026,0,'Хлебница'],
      [9270,0,'На работе'],[9244,0,'Пивпункт'],
      [2180,0,'Ozon'],[2180,1,'Магнит'],[9304,0,'Йола-маркет'],[9304,1,'Сернурский сырзавод'],
      [9305,0,'Здравсити'],[9247,0,'Медведевское'],[7518,0,'Плёс']]){
    const prompt=await p.evaluate(id=>{
      const g=window.rc,d=g.world.doors[id]
      if(g.room)g.leave()
      if(g.menu)g.ui.close()
      g.day=3
      g.minutes=id===9270?103:916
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
    if([1022,2180,9304].includes(id)){
      await p.locator('[data-btn="room0"]').waitFor()
      if(index===0)await shot('shared')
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
    if([1022,9270,9244].includes(id))await shot(id+'-'+index)
    assert.equal(await p.evaluate(()=>{
      const g=window.rc
      if(g.lobby)g.leave()
      g.leave()
      return !g.room&&!g.world.blocked(g.player.x,g.player.z,.337)
    }),true)
  }
})
