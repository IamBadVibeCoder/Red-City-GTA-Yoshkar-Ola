import {inspect} from './local-browser.mjs'
import assert from 'node:assert/strict'
await inspect('facades',async({name,p,shot})=>{
  // Building, edge, fraction along that edge, distance, height, lateral offset, aim height.
  const poses=process.env.POSES||'466:1:.5:8:1.75:-8:4,463:2:.5:6:1.7:1.3:2.5,448:2:.53:13:1.7:11:4.5,466:3:.55:28:2:17:7'
  for(const [idx,pose] of poses.split(',').entries()){
    const stats=await p.evaluate(async args=>{
      // Short form for a courtyard view, x:z:targetX:targetZ:h:targetHeight
      const free=args.length===6
      const [id,i,t,d,h,k,y=k]=args
      const g=window.rc,b=g.world.buildings[free?0:id],a=b.p,j=free?0:2*i
      const dx=a[(j+2)%a.length]-a[j],dz=a[(j+3)%a.length]-a[j+1]
      const L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L
      const X=free?t:a[j]+dx*t,Z=free?d:a[j+1]+dz*t
      const x=free?id:X+nx*d+nz*k,z=free?i:Z+nz*d-nx*k,yaw=Math.atan2(X-x,z-Z)
      g.travel({x,z,yaw})
      g.minutes=855;g.day=0;g.firstPerson=true;g.cameraYaw=yaw
      const gfx=g.graphics
      window.lens??=gfx.lens.bind(gfx)
      gfx.lens=s=>{
        window.lens(s)
        const c=gfx.camera
        c.position.set(x,h,z);c.lookAt(X,y,Z)
        c.fov=52;c.updateProjectionMatrix();c.updateMatrixWorld()
      }
      for(let f=0;f<6;f++){
        g.step(1/30,g.input.read())
        gfx.draw(g,1/30)
        await new Promise(resolve=>requestAnimationFrame(resolve))
      }
      return [free?'courtyard':b.addr,free?h:b.h,Math.round(x),Math.round(z),g.world.blocked(x,z,.1)]
    },pose.split(':').map(Number))
    console.log(idx,pose,...stats)
    await p.locator('canvas').first().evaluate(canvas=>{
      let el=canvas
      while(el!==document.body){for(const node of el.parentNode.children)if(node!==el)node.style.visibility='hidden';el=el.parentNode}
    })
    await shot(String(idx).padStart(2,'0')+'-'+pose.split(':')[0])
  }
})
