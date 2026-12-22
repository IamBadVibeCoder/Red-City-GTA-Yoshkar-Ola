import assert from 'node:assert/strict'
import {inspect} from '../city41/local-browser.mjs'

// DIST and QA_DIR select one locally built distribution and its screenshots.
// Example: QA_DIR=/tmp/kyrli node tools/city72/kyrli.mjs webkit
await inspect('kyrli',async({name,p,touch,shot,click})=>{
  const use=()=>touch?click('#prompt [data-pad="act"]'):p.keyboard.press('e')
  const shops=await p.evaluate(()=>{
    const w=window.rc.world,site=w.sites.kyrli72
    return [...site.doors,w.doors[9416]].flatMap(d=>d.tenants.map((t,index)=>
      [d.id,index,t.name,d.tenants.length]))
  })
  assert.equal(shops.length,34)
  assert.equal(new Set(shops.map(s=>s[0])).size,13)
  assert.ok(shops.some(([id,,n])=>id===9416&&n==='МедПрокат 12'))

  // The local harness holds the frame loop between inputs. Advance camera,
  // animated customers and register prompts together before every capture.
  const inside=async(id,label)=>{
    await p.waitForFunction(id=>window.rc.door?.id===id&&!!window.rc.room,id,{timeout:24000})
    const after=await p.evaluate(async()=>{
      const g=window.rc
      g.input.layout()
      g.ui.update()
      for(let f=0;f<18;f++)g.graphics.lens(g)
      for(let i=0;i<5;i++){
        g.step(1/30,g.input.read())
        g.graphics.draw(g,1/30)
        await new Promise(resolve=>requestAnimationFrame(resolve))
      }
      const seller=g.interaction?.[2]?.seller
      return [g.door.id,seller?.hallStand?seller.name:g.tenant.name,
        g.room.blocked(g.player.x,g.player.z,.329,g.player.ground)]
    })
    assert.deepEqual(after,[id,label,false])
  }
  const stand=async kind=>{
    const action=await p.evaluate(kind=>{
      const g=window.rc,room=g.room
      const spot=kind==='unit'?room.portals.find(q=>q.door.id===7517):room.exit
      Object.assign(g.player,{x:spot.x,z:spot.z,ground:0,speed:0})
      g.input.layout()
      g.ui.update()
      return g.interaction?.[1]
    },kind)
    assert.equal(action,kind)
    await use()
  }
  for(const [id,index,label,count] of shops){
    const prompt=await p.evaluate(id=>{
      const g=window.rc,d=g.world.doors[id]
      g.day=3
      g.minutes=913
      const x=d.x+d.nx,z=d.z+d.nz,yaw=Math.atan2(-d.nx,d.nz)
      g.travel({x,z,yaw})
      Object.assign(g.player,{x,z,yaw,speed:0,car:null,ground:g.world.floor(x,z)})
      g.fixtures.refresh(g.player)
      g.input.layout()
      g.ui.update()
      return [g.interaction?.[2]?.id,g.interaction?.[0]]
    },id)
    assert.equal(prompt[0],id,String(prompt))
    await use()
    if(count>1){
      await p.locator('[data-btn="room0"]').waitFor()
      if(!index)await shot('shared-'+id)
      await click('[data-btn="room'+index+'"]')
    }
    await inside(id,label)
    await shot(id+'-'+index)
    if(id===514&&!index){
      await stand('unit')
      await inside(7517,'Плёс')
      assert.equal(await p.evaluate(()=>window.rc.lobby?.door.id),514)
      await shot('514-ples')
      await stand('exit')
      await inside(514,'Пятёрочка')
      assert.equal(await p.evaluate(()=>window.rc.interaction?.[1]),'unit')
    }
    await stand('exit')
    const result=await p.evaluate(id=>{
      const g=window.rc,d=g.world.doors[id],a=g.player
      return [!g.room&&!g.lobby,!g.world.blocked(a.x,a.z,.337),Math.hypot(d.x-a.x,d.z-a.z)<4]
    },id)
    assert.deepEqual(result,[true,true,true],id+' '+label)
    console.log(name,id,index,label)
  }
})
