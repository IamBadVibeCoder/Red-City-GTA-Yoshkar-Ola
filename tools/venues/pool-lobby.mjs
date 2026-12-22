import assert from 'node:assert/strict'
import {play} from './session.mjs'

await play('pool-lobby',async({page,shot})=>{
  const view=async(label,yaw,pitch=.073)=>{
    const stats=await page.evaluate(([yaw,pitch])=>{
      const g=window.rc,{player:p}=g
      g.cameraYaw=yaw;g.pitch=pitch
      const {error}=g.interiorStep(2)
      const cam=g.graphics.camera.position
      return {x:p.x,z:p.z,height:cam.y,error}
    },[yaw,pitch])
    console.log(label,stats)
    assert.equal(stats.error,0)
    assert.ok(stats.height<3.12)
    await shot(label)
    return stats
  }
  const walk=async(key,frames)=>{
    await page.keyboard.down(key)
    await page.evaluate(n=>rc.interiorStep(n,false),frames)
    await page.keyboard.up(key)
  }
  for(const id of [1110,1116]){
    await page.evaluate(id=>{
      const g=window.rc,d=g.world.doors[id]
      if(g.room)g.leave()
      g.enter(d,d.tenants[0])
      g.cameraYaw=0
    },id)
    await walk('w',17)
    const start=await view(id+'-lobby',-1.19)
    assert.ok(Math.abs(start.z-23.72)<.105)
    await page.evaluate(()=>{rc.cameraYaw=0})
    await walk('a',56)
    const lounge=await view(id+'-coats',.266)
    assert.ok(Math.abs(lounge.x+6.46)<.105)
    await view(id+'-sofas',-1.533,.23)
    await view(id+'-canopy',0,.91)
  }
})
