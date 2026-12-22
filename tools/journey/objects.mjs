// Isolate each of the ten inspect views at the real map point.
// A generated chapter save puts the player in front of the item to
// exercise its normal input, alert, camera and resource disposal paths.
import {strict as assert} from 'node:assert'
import {play} from '../venues/session.mjs'
import {Campaign,driverBeats} from '../../src/story/driver.js'
import {cases} from '../../src/story/evidence.js'

await play('journey-objects',async({page,shot,act})=>{
  const c=new Campaign()
  for(const id of cases.flatMap(o=>o.items)){
    while(!c.done&&c.goal?.id!==id){
      if(c.goal)c.complete()
      else c.next(c.dialogue.choice?1:undefined)
    }
    const o=driverBeats.find(b=>b.id===id)
    assert.equal(c.goal?.id,id)
    if(process.argv.length>2&&!process.argv.includes(id))continue
    const initial=await page.evaluate(({x,z,campaign})=>{
      const g=window.rc
      const spot=g.world.safe(x,z+1.6,.47)
      spot.yaw=Math.atan2(x-spot.x,spot.z-z)
      g.load(false,{story:{campaign,location:spot,minutes:902}})
      g.graphics.terrain.update(g.player,g.t,g.weather.wet,true,g.cameraYaw)
      const state=g.interiorStep(2)
      const current=g.world.location(g.player.x,g.player.z)
      return {...state,street:current.street,display:document.querySelector('#street').textContent}
    },{x:o.x,z:o.z,campaign:c.snapshot()})
    assert.match(initial.interaction?.[0]||'',/Улика/)
    if(initial.street)assert.ok(initial.display.startsWith(initial.street),JSON.stringify(initial))
    if(id==='d08-g1'||id==='d57-g4')await shot(id+'-near')
    await act()
    const result=await page.evaluate(frames=>{
      const brief=rc.interiorStep(frames)
      return {...brief,cam:rc.graphics.examining,
        glint:rc.graphics.clue?.children.find(n=>n.name.startsWith('Улика · '))?.name}
    },Math.max(3,Math.floor(o.duration*12)))
    assert.equal(result.error,0)
    assert.ok(result.glint,id)
    console.log(id,result.glint,result.cam)
    await shot(id+'-inspect')
  }
})
