import assert from 'node:assert/strict'
import {play} from './session.mjs'

await play('rail-riders',async({page,shot})=>{
  await page.evaluate(async()=>{
    const g=window.rc
    const {waitRail}=await import('/src/life/rail-boarding.js')
    const s=g.life.trains[0].route.stations[0],a=s.platforms[0]
    const loc={x:a.x+2.55*a.dx-1.6*a.dz,z:a.z+2.55*a.dz+1.6*a.dx,yaw:Math.atan2(-a.dx,a.dz)}
    g.load(true,{explore:{location:loc,minutes:814,hp:100,money:1300}})
    g.input.layout()
    if(!waitRail(g,1))throw Error('Старт у вагона недоступен')
    await Promise.all(g.canvas.getAnimations().map(a=>a.finished))
    g.cameraYaw=Math.atan2(a.x-g.player.x,g.player.z-a.z)
    g.pitch=.054
  })
  for(const on of [false,true])for(const fraction of [.24,.76]){
    const record=await page.evaluate(([on,fraction])=>{
      const g=window.rc,t=g.life.trains[0]
      let n
      for(let f=0;f<1200;f++){
        g.step(1/30,g.input.read())
        n=g.life.people.find(n=>n.rail?.train===t&&!!n.rail.waiting===on&&n.rail.pose&&
          n.rail.progress>=fraction&&n.rail.door===t.station.platforms[0])
        if(n)break
      }
      if(!n)return null
      return {variant:n.variant,progress:n.rail.progress,height:n.rail.pose.ground,err:g.interiorStep().error}
    },[on,fraction])
    console.log(record)
    assert.ok(record&&record.err===0)
    await shot('rail-'+(on?'boarding':'leaving')+'-'+Math.round(fraction*100))
  }
})
