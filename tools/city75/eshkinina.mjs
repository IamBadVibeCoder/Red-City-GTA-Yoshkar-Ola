import {inspect} from '../city41/local-browser.mjs'
import assert from 'node:assert/strict'

// Sample the courtyard on the built site, including the two different
// floors below the same nominal 3.8 m ceiling. Camera heights are local.
await inspect('eshkinina75',async({name,p,shot})=>{
  const views=[
    ['drive',1029.05,641.26,.742,-.172,790],
    ['passage',1017.94,550.74,1.562,-.161,790],
    ['notary',1034.02,505.86,1.947,-.138,884],
    ['porches',1078,585,-2.262,-.197,784,false],
    ['road-fp',1045.01,622.69,.345,-.035,709],
    ['road-third',1045.01,622.69,.345,-.115,993,false],
    ['walk-fp',1041.45,549.95,1.919,-.064,833],
    ['walk-third',1041.45,549.95,-1.222,-.081,975,false]
  ]
  for(const [key,x,z,yaw,pitch,minutes,fp=true] of views){
    const pose=await p.evaluate(async({x,z,yaw,pitch,minutes,fp})=>{
      const g=window.rc
      if(g.menu)g.ui.close()
      g.day=3
      g.minutes=minutes
      g.travel({x,z,yaw})
      const ground=g.world.floor(x,z)
      Object.assign(g.player,{x,z,yaw,ground,speed:0,car:null})
      g.fixtures.refresh(g.player)
      g.input.layout()
      g.firstPerson=fp
      for(let f=0;f<18;f++){
        g.pitch=pitch
        g.cameraYaw=yaw
        g.graphics.lens(g)
      }
      g.ui.update()
      for(let f=0;f<8;f++){
        g.pitch=pitch
        g.cameraYaw=yaw
        g.graphics.draw(g,1/30)
        await new Promise(resolve=>requestAnimationFrame(resolve))
      }
      const c=g.graphics.camera.position
      return {blocked:g.world.blocked(x,z,.4),camera:[c.x,c.y,c.z],
        height:g.world.clearance(x,z,.4),ground}
    },{x,z,yaw,pitch,minutes,fp})
    await shot(key)
    console.log(name,key,pose)
    assert.equal(pose.blocked,false)
    assert.ok(pose.camera.every(Number.isFinite))
    if(key.startsWith('walk-')||key.startsWith('road-')){
      assert.equal(pose.height,3.8)
      assert.equal(pose.ground,key.startsWith('walk-')?1.029:0)
      assert.ok(pose.camera[1]>pose.ground+1.1&&pose.camera[1]<pose.height-.046)
    }
  }
})
