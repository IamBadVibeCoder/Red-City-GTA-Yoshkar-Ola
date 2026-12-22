import assert from 'node:assert/strict'
import {play} from './session.mjs'

await play('night',async({page,shot,act})=>{
  const ids=process.argv.slice(2).map(Number)
  const step=(n,wait='',paint=true)=>page.evaluate(([n,wait,paint])=>rc.interiorStep(n,paint,wait),[n,wait,paint])
  for(const id of ids.length?ids:[0,1839,2027]){
    const before=await page.evaluate(id=>{
      const g=window.rc,d=g.world.doors[id]
      if(g.room)g.leave()
      const t=d.tenants.find(t=>['bar','pub','nightclub','hookah_lounge'].includes(t.type))
      g.enter(d,t)
      const o=g.room.objects[0]
      Object.assign(g.player,{x:o.x,z:o.z,yaw:Math.PI*.5})
      g.cameraYaw=Math.PI*.5;g.pitch=.028
      return g.interiorStep(3)
    },id)
    assert.equal(before.interaction?.[1],'look',id)
    assert.equal(before.error,0)
    await shot(id+'-before')
    await act()
    if(before.mode==='bowl'){
      const mid=await step(32)
      console.log(mid)
      assert.equal(mid.interaction[0],'Бросай!')
      await shot(id+'-ready')
      await act()
      await step(18)
      await shot(id+'-rolling')
      await step(39)
      await shot(id+'-rack')
      await step(9)
      await shot(id+'-impact')
      const final=await step(44)
      console.log(id,final)
      await shot(id+'-score')
      assert.equal(final.error,0)
      assert.match(final.score,/Страйк!/)
      assert.equal(final.interaction[1],'look')
      assert.equal((await step(78)).view>0,true)
      continue
    }
    const mid=await step(120,'В такт!')
    console.log(id,mid)
    assert.equal(mid.interaction?.[0],'В такт!')
    assert.equal(mid.interaction?.[1],'look')
    assert.equal(mid.view,3)
    await shot(id+'-ready')
    for(let i=0;i<16;i++){
      if(i){
        const score=await step(29,'В такт!',false)
        assert.equal(score.interaction?.[0],'В такт!')
      }
      await act()
      const moment=await step(6,'',i===4||i===15)
      assert.match(moment.score,new RegExp('^'+(i+1)+' / 16'))
      if(i===4)await shot(id+'-active')
    }
    await shot(id+'-last')
    const after=await step(15)
    assert.match(after.score,/Бис!/)
    assert.equal(after.error,0)
    await shot(id+'-score')
    console.log(id,after.score)
    const ok=await page.evaluate(()=>{
      const old=rc.room
      Object.assign(rc.player,old.exit)
      rc.interiorStep(1,false)
      return rc.interaction?.[1]==='exit'&&!rc.player.task?.inside
    })
    assert.ok(ok)
  }
})
