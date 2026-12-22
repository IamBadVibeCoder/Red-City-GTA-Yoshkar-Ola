import {inspect} from '../city41/local-browser.mjs'
import assert from 'node:assert/strict'

// Set CHECK_BRICK_LOSS=1 to take an extra photo with the older brick
// canvas deliberately black. The simulated failure applies to this page
// only, after capturing the ordinary path from both sides of the arch.
await inspect('polevaya74',async({name,p,shot})=>{
  const views=[
    ['east-night',-5306.42,-470.14,-1.426,-.246,27],
    ['east',-5306.42,-470.14,-1.426,-.246,846],
    ['west',-5340.624,-467.12,1.489,-.289,925],
    ['number3',-5271.69,-466.55,3.124,-.237,27],
    ['through',-5326.333,-468.211,1.491,-.093,673,true],
  ]
  if(process.env.CHECK_BRICK_LOSS==='1')views.push(['east-no-brick',...views[0].slice(1)])
  for(const [key,x,z,yaw,pitch,minutes,fp]of views){
    const pose=await p.evaluate(async({key,x,z,yaw,pitch,minutes,fp})=>{
      const g=window.rc
      if(g.menu)g.ui.close()
      if(key==='east-no-brick'){
        const map=g.graphics.terrain.material.brickwork.map
        const ctx=map.image.getContext('2d')
        ctx.fillStyle='#000'
        ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height)
        map.needsUpdate=true
      }
      g.day=3
      g.minutes=minutes
      g.travel({x,z,yaw})
      Object.assign(g.player,{x,z,yaw,ground:g.world.floor(x,z),speed:0,car:null})
      g.fixtures.refresh(g.player)
      g.input.layout()
      g.firstPerson=!!fp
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
      return {blocked:g.world.blocked(x,z,.4),street:g.world.location(x,z).street,
        camera:[c.x,c.y,c.z],height:g.world.clearance(x,z,.4)}
    },{key,x,z,yaw,pitch,minutes,fp})
    await shot(key)
    assert.equal(pose.blocked,false)
    assert.ok(pose.camera.every(Number.isFinite))
    if(key==='through'){
      assert.equal(pose.height,3.8)
      assert.ok(pose.camera[1]>1.4&&pose.camera[1]<2)
    }
    console.log(name,key,pose)
  }
})
