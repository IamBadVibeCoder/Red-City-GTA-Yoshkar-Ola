import {inspect} from './local-browser.mjs'
import assert from 'node:assert/strict'
await inspect('terrain',async({name,p,shot})=>{
  const poses=process.env.POSES||'3040:1289:1.84:0,3490:1373:4.876:0,3172:1329:1.79:1,2750:1183:1.92:0,3313:1354:4.89:1'
  for(const [idx,pose] of poses.split(',').entries()){
    const stats=await p.evaluate(async ([x,z,yaw,first])=>{
      const g=window.rc,gfx=g.graphics,t=performance.now()
      g.player.car=null
      if(!g.travel({x,z,yaw}))throw Error('Travel failed at '+[x,z])
      g.vehicleView=first===2?'inside':'outside'
      if(first===2){
        const c=g.car=g.player.car={x:g.player.x,z:g.player.z,ground:g.player.ground,yaw,variant:0,hp:100,speed:0,color:0x852d32,cab:true,owned:true,driven:true}
        g.life.cars.push(c)
      }
      g.minutes=855;g.day=0;g.firstPerson=first===1;g.cameraYaw=yaw;g.pitch=first?.004:.10
      for(let f=0;f<6;f++){
        g.step(1/30,g.input.read())
        gfx.draw(g,1/30)
        await new Promise(resolve=>requestAnimationFrame(resolve))
      }
      if(first===2&&!gfx.cabin)throw Error("Camera is outside")
      return [g.world.location(x,z).street,g.world.altitude(x,z),g.world.roadGrade(x,z,yaw),
        g.world.blocked(x,z,.1),gfx.camera.position.toArray(),gfx.renderer.info.memory,Math.round(performance.now()-t)]
    },pose.split(':').map(Number))
    console.log(idx,pose,...stats)
    await p.locator('canvas').first().evaluate(canvas=>{
      let el=canvas
      while(el!==document.body){for(const node of el.parentNode.children)if(node!==el)node.style.visibility='hidden';el=el.parentNode}
    })
    await shot(String(idx).padStart(2,'0')+'-'+pose.split(':')[0])
  }
})
