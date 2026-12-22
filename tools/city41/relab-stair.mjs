import {inspect} from './local-browser.mjs'
import assert from 'node:assert/strict'

await inspect('relab-stair',async({name,p,shot})=>{
  await p.evaluate(()=>{
    const g=window.rc,d=g.world.doors[1723]
    g.minutes=1093
    g.enter(d,d.tenants[0])
    g.pitch=.025
  })
  // The production build loads the room module on demand. A fast click
  // can beat prefetch, especially on cold WebKit starts.
  await p.waitForFunction(()=>!window.rc.loadingDoor,null,{timeout:15000})
  assert.equal(await p.evaluate(()=>window.rc.room?.balcony&&window.rc.door?.id),1723)
  for(const [label,t,eye,side] of [['rise',.39,false,.015],['mid',.585,true,0],['head',.905,false,-.026],['down',.85,true,Math.PI],['atrium',1.125,false,-1.67]]){
    const status=await p.evaluate(async ([t,eye,side])=>{
      const g=window.rc,r=g.room,b=r.balcony,p=g.player
      const x=b.x,z=b.start+(b.end-b.start)*t,ground=r.floor(x,z,b.rise*Math.min(1,t))
      Object.assign(p,{x,z,yaw:side,ground})
      g.firstPerson=eye
      g.cameraYaw=side
      g.pitch=eye?(side?.298:-.179):.025
      const gfx=g.graphics
      for(let f=0;f<18;f++)gfx.lens(g)
      for(let f=0;f<3;f++){
        g.step(1/30,g.input.read())
        gfx.draw(g,1/30)
        await new Promise(resolve=>requestAnimationFrame(resolve))
      }
      return {id:g.door.id,y:p.ground,blocked:r.blocked(p.x,p.z,.33,p.ground),eye:!!g.eyeActive}
    },[t,eye,side])
    console.log(name,label,status)
    assert.equal(status.id,1723)
    assert.equal(status.blocked,false)
    await shot(label)
  }
})
