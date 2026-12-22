import {inspect} from './local-browser.mjs'
import assert from 'node:assert/strict'
await inspect('paint',async({name,p,shot})=>{
  await p.evaluate(()=>{
    const g=window.rc
    g.player.car=null
    const road=g.world.nearest(3456,1000,60,s=>s.r.name?.includes('Сталинградской'))
    const s=road.s,x=(s.a.x+s.b.x)/2,z=(s.a.z+s.b.z)/2,yaw=Math.atan2(s.dx,-s.dz)
    if(!g.travel({x,z,yaw}))throw Error('Travel failed at '+[x,z])
    const c=g.car=g.player.car={x:g.player.x,z:g.player.z,ground:g.player.ground,yaw,variant:0,hp:100,speed:0,color:0x852d32,owned:true,driven:true}
    g.life.cars.push(c);g.minutes=660;g.day=0;g.firstPerson=false;g.vehicleView='outside';g.cameraYaw=yaw;g.pitch=.14
    g.life.wanted=1
    window.paint=c
  })
  for(const phase of ['clean','mud','dent','inside','back']){
    const stats=await p.evaluate(async phase=>{
      const g=window.rc,gfx=g.graphics,c=window.paint
      if(phase==='mud')c.mud=.58
      if(phase==='dent')c.hp=68
      if(phase==='inside')g.vehicleView='inside'
      if(phase==='back')g.vehicleView='outside'
      for(let f=0;f<3;f++){
        g.t+=1/30
        gfx.draw(g,1/30);g.ui.update()
        await new Promise(resolve=>requestAnimationFrame(resolve))
      }
      const d=gfx.cars.get(c).userData.vehicle
      const gl=gfx.renderer.getContext()
      const linked=material=>{
        const current=gfx.renderer.properties.get(material).currentProgram
        return current?gl.getProgramParameter(current.program,gl.LINK_STATUS):null
      }
      return [g.world.location(c.x,c.z).street,!!d.finish,d.body.visible,d.wheels.visible,linked(d.body.material),linked(d.wheels.material),gl.getError(),!!gfx.cabin]
    },phase)
    console.log(phase,stats)
    await shot(phase)
    if(phase!=='inside'&&phase!=='clean'&&!process.env.BEFORE){
      assert.deepEqual(stats.slice(1),[true,true,true,true,true,0,false])
    }
    if(process.env.BEFORE&&phase==='mud')break
  }
})
