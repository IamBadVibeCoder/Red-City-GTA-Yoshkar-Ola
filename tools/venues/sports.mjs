import assert from 'node:assert/strict'
import {play} from './session.mjs'

await play('athletics',async({page,shot,act})=>{
  const ids=process.argv.slice(2).map(Number)
  const step=(n,wait='',paint=true)=>page.evaluate(([n,wait,paint])=>rc.interiorStep(n,paint,wait),[n,wait,paint])
  for(const id of ids.length?ids:[2145,899,1287,1915,957,900,8260]){
    const before=await page.evaluate(id=>{
      const g=window.rc,d=g.world.doors[id]
      if(g.room)g.leave()
      const t=d.tenants.find(t=>['stadium','sports_centre','sports_hall','fitness_centre','dance'].includes(t.type))
      g.enter(d,t)
      const o=g.room.objects[0]
      Object.assign(g.player,{x:o.x,z:o.z,yaw:Math.PI*.5})
      g.cameraYaw=Math.PI*.5;g.pitch=.028
      return g.interiorStep(1)
    },id)
    assert.equal(before.interaction?.[1],'look',id)
    assert.ok(!before.error)
    await act()
    const mode=before.mode
    const prompt=({gymnastics:'Поймать!',pitch:'Бей!',rink:'Бей!',hoops:'Бросай!',tennis:'Вернуть мяч!',swim:'Греби!'})[mode]||'В такт!'
    const mid=await step(100,prompt)
    console.log(id,mid)
    assert.equal(mid.interaction?.[0],prompt)
    assert.equal(mid.interaction?.[1],'look')
    assert.equal(mid.view,0)
    await shot(id+'-ready')
    await act()
    const h=await step(({pitch:14,rink:13,hoops:27,tennis:16,swim:10})[mode]||1)
    assert.notEqual(h.interaction?.[0],prompt)
    if(mode==='swim'){
      for(let i=0;i<8;i++){await step(35,'Греби!',false);await act()}
      await step(1)
    }
    await shot(id+'-active')
    const after=await step(mode==='tennis'?20:mode==='swim'?72:mode==='gymnastics'?11:22)
    console.log(id,after.score)
    if(['hoops','pitch','rink','swim'].includes(mode)){
      assert.match(after.score,/Гол|В кольцо|Победа/)
    }else if(mode==='tennis')assert.match(after.score,/Рекорд  1/)
    else if(mode==='gymnastics')assert.match(after.score,/Серия  1/)
    else assert.match(after.score,/Точно/)
    assert.equal(after.error,0)
    await shot(id+'-score')
    const ok=await page.evaluate(()=>{
      const old=rc.room
      Object.assign(rc.player,old.exit)
      rc.interiorStep(1,false)
      return rc.interaction?.[1]==='exit'
    })
    assert.ok(ok)
  }
})
