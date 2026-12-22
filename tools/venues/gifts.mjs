import assert from 'node:assert/strict'
import {play} from './session.mjs'

await play('gifts',async({page,shot,act})=>{
  for(const id of [1557,2093]){
    const before=await page.evaluate(id=>{
      if(rc.room)rc.leave()
      const d=rc.world.doors[id]
      rc.enter(d,d.tenants.find(t=>t.name==='Йошки-матрёшки'))
      const o=rc.room.objects[0]
      Object.assign(rc.player,{x:o.x,z:o.z,yaw:Math.PI*.5})
      rc.cameraYaw=Math.PI*.5;rc.pitch=.024
      return rc.interiorStep(3)
    },id)
    assert.equal(before.interaction[1],'look')
    await shot(id+'-near')
    await act()
    for(const seconds of [2,4]){
      const after=await page.evaluate(dt=>{
        const frame=rc.interiorStep(dt*30)
        const lid=rc.room.scene.getObjectByName('Верхняя половина')
        const figure=rc.room.scene.getObjectByName('Внутри матрёшки')
        return {...frame,dy:lid.position.y,hidden:!figure.visible}
      },seconds)
      console.log(id,after.room,after.interaction[0],after.view,after.dy,after.hidden)
      assert.equal(after.hidden,seconds===4)
      assert.equal(after.view===0,seconds===2)
      assert.equal(after.error,0)
      await shot(id+(seconds===2?'-open':'-shut'))
    }
    const ok=await page.evaluate(()=>{
      Object.assign(rc.player,rc.room.exit)
      return rc.interiorStep(2).interaction?.[1]==='exit'
    })
    assert.ok(ok)
  }
})
