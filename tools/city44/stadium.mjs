import {inspect} from '../city41/local-browser.mjs'
import {fieldPoint,sectionPoint} from '../../src/geo/druzhba.js'
import assert from 'node:assert/strict'

// Fixed timestep, normal player controller, no camera overrides. Approach,
// climb an actual aisle, look back from the landing and return to the oval.
await inspect('stadium',async({name,p,shot})=>{
  const flight=await p.evaluate(()=>{
    const g=window.rc
    g.minutes=14*60
    g.day=0
    g.player.car=null
    return g.world.sites.druzhba.parts.find(a=>a.name==='mariel'&&a.aisle&&a.u0>20)
  })
  const at=t=>sectionPoint(flight,.5,t)
  const entrance=fieldPoint(3,202),front=fieldPoint(3,114),gate=fieldPoint(3,92),field=fieldPoint(2.86,64.68)
  const camera=fieldPoint(0,0)
  async function pose(label,where,to,eye=false,y=0,walk=false){
    const value=await p.evaluate(async ({where,to,eye,y,walk})=>{
      const g=window.rc,hero=g.player,graphics=g.graphics
      const yaw=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)
      const delta=()=>Math.hypot(hero.x-where.x,hero.z-where.z)
      let n=0
      if(walk){
        while(delta()>.12&&n++<1210){
          g.cameraYaw=yaw(hero,where)
          g.go(1/30,{forward:1,sprint:true})
          g.t+=1/30
          graphics.lens(g)
          const cam=graphics.camera.position
          if(cam.y<=g.world.floor(cam.x,cam.z,hero.ground))throw new Error('Камера под трибуной '+JSON.stringify([cam,hero.ground]))
        }
      }else if(!g.travel(where))throw new Error('Переход')
      if(delta()>.22)throw new Error('Маршрут '+JSON.stringify([hero.x,hero.z,where,hero.ground,delta()]))
      g.cameraYaw=hero.yaw=yaw(hero,to)
      g.pitch=y
      g.firstPerson=eye
      for(let j=0;j<20;j++)graphics.lens(g)
      for(let j=0;j<5;j++){
        g.step(1/30,g.input.read())
        graphics.draw(g,1/30)
        g.ui.update()
        await new Promise(resolve=>requestAnimationFrame(resolve))
      }
      const gl=graphics.renderer.getContext()
      return {at:[hero.x,hero.z],steps:n,level:hero.ground,eye:!!g.eyeActive,eyeY:graphics.camera.position.y,
        error:gl.getError(),where:g.world.location(hero.x,hero.z).street}
    },{where,to,eye,y,walk})
    console.log(name,label,JSON.stringify(value))
    assert.equal(value.error,0)
    assert.equal(value.eye,eye)
    assert.ok(value.eyeY>value.level)
    await shot(label)
    return value
  }
  await pose('gate',entrance,gate,false,.055)
  await pose('plaza',front,gate,false,.05,true)
  await pose('field',field,camera,false,.064)
  await pose('approach',at(-.218),at(.68),false,-.062)
  const top=await pose('landing',at(.796),camera,false,.147,true)
  assert.ok(top.level>4.22&&top.eyeY<8.67)
  const below=await pose('under-roof',at(.39),camera,true,.076,true)
  assert.ok(below.level<3&&below.level>2)
  const left=await pose('return',at(-.12),camera,false,.061,true)
  assert.equal(left.level,0)
})
