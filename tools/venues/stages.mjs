import assert from 'node:assert/strict'
import {play,WIDE} from './session.mjs'

await play('stages',async({page,shot,act})=>{
  const ids=process.argv.slice(2).map(Number)
  for(const id of ids.length?ids:[3,64]){
    const before=await page.evaluate(id=>{
      const g=window.rc,d=g.world.doors[id]
      if(g.room)g.leave()
      const t=d.tenants.find(t=>['cinema','community_centre','theatre'].includes(t.type))
      g.enter(d,t)
      Object.assign(g.player,g.room.counter)
      g.cameraYaw=0;g.pitch=.028
      return g.interiorStep(1)
    },id)
    assert.equal(before.interaction?.[1],'counter',id)
    assert.equal(before.error,0)
    await shot(id+'-booth')
    await act()
    const ticket=page.locator('[data-btn=buy]')
    if(WIDE)await ticket.click()
    else await ticket.tap()
    const times=before.mode==='film'?[1.86,8.15,11.76,14.61,18.05,21.39,29.24,34]:[2,7.54,12,17.86,25.17,31.54,33.23]
    for(const seconds of times){
      const scene=await page.evaluate(time=>{
        const g=window.rc,s=g.room.screen
        const elapsed=s.duration-s.remaining
        if(elapsed>time)s.play()
        g.interiorStep(Math.round((time-s.duration+s.remaining)*30))
        return [s.playing,s.cue,s.remaining]
      },seconds)
      assert.ok(scene[0])
      await shot(id+'-'+Math.round(seconds*10))
    }
    const after=await page.evaluate(()=>{
      rc.interiorStep(107)
      const g=rc
      return {elapsed:g.room.screen.remaining,seat:g.player.seated,prompt:g.interaction?.[1],movie:!!g.cinema}
    })
    console.log(id,before.mode,after)
    assert.equal(after.movie,false)
    assert.equal(after.prompt,'counter')
    assert.equal(after.seat,0)
    await page.evaluate(()=>{
      const g=rc
      Object.assign(g.player,{x:-.531,z:g.room.start.z,yaw:1.04})
      g.cameraYaw=1.04;g.pitch=.049
      g.interiorStep(2)
    })
    await shot(id+'-wide')
  }
})
