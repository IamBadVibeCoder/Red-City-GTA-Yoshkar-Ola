import assert from 'node:assert/strict'
import {play} from './session.mjs'

await play('collections',async({page,shot,act})=>{
  const ids=process.argv.slice(2).map(Number)
  for(const id of ids.length?ids:[445,727,827,1099,1128,1478,1563,2286]){
    await page.evaluate(id=>{
      const g=window.rc,d=g.world.doors[id]
      if(g.room)g.leave()
      g.enter(d,d.tenants[0])
      g.cameraYaw=0;g.pitch=.028
    },id)
    const order=id===2286?[0,2,3,1,0]:[0]
    for(const slot of order){
      const before=await page.evaluate(i=>{
        const g=window.rc,o=g.room.objects[i]
        Object.assign(g.player,{x:o.x,z:o.z,yaw:Math.sign(o.x)*Math.PI*.5})
        g.cameraYaw=g.player.yaw
        return g.interiorStep(1)
      },slot)
      assert.equal(before.interaction?.[1],'look',id)
      assert.equal(before.error,0)
      await act()
      const current=await page.evaluate(()=>{
        const state=rc.interiorStep(42)
        return {...state,won:rc.inventory['Латунная ласточка']}
      })
      console.log(id,before.interaction[0],current.view,current.won)
      if(id===2286&&before.interaction[0]!=='Открыть шкатулку'){
        assert.equal(current.won,undefined)
        continue
      }
      if(id===2286)assert.equal(current.won,1)
      assert.equal(current.error,0)
      assert.equal(current.view,0)
      await shot(id+'-exhibit')
      const walk=await page.evaluate(()=>{
        rc.player.x+=rc.player.x>0?-.3:.3
        return rc.interiorStep(2)
      })
      assert.ok(walk.view>.05)
    }
  }
})
