import assert from 'node:assert/strict'
import {play} from './session.mjs'

await play('barista',async({page,shot,act})=>{
  for(const id of [7567,7566]){
    await page.evaluate(id=>{
      if(rc.room)rc.leave()
      const d=rc.world.doors[id]
      rc.enter(d,d.tenants[0])
    },id)
    for(let i=0;i<3;i++){
      const before=await page.evaluate(i=>{
        const o=rc.room.objects[i%rc.room.objects.length]
        Object.assign(rc.player,{x:o.x,z:o.z,yaw:Math.PI*.5})
        rc.cameraYaw=Math.PI*.5;rc.pitch=.024
        return rc.interiorStep(3)
      },i)
      assert.equal(before.interaction[1],'look')
      await act()
      const after=await page.evaluate(()=>{
        const frame=rc.interiorStep(8)
        return {...frame,slide:rc.room.scene.getObjectByName('Имена города')?.userData.slide}
      })
      console.log(id,after.room,after.interaction[0],after.slide)
      if(id===7567)assert.equal(after.slide,['1584','1919','1928'][i])
      assert.equal(after.view,0)
      assert.equal(after.error,0)
      await shot(id+'-'+i)
    }
    const ok=await page.evaluate(()=>{
      Object.assign(rc.player,rc.room.exit)
      return rc.interiorStep(2).interaction?.[1]==='exit'
    })
    assert.ok(ok)
  }
})
