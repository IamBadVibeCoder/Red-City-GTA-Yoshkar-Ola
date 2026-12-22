import assert from 'node:assert/strict'
import {play,WIDE} from './session.mjs'

await play('driver',async({page,shot})=>{
  const styleList=process.env.MODES?.split(',')||['trolley','vector','nefaz','vega']
  for(const style of styleList){
    const pre=await page.evaluate(async style=>{
      const g=window.rc,{readyBus}=await import('/tools/transit-scene.mjs')
      g.load(true,{explore:{location:{x:910,z:17,yaw:0},minutes:906,hp:99}})
      g.life.reset()
      const {c,last,stop}=readyBus(g,style,0,0,3)
      g.pitch=-.087
      g.input.layout()
      g.interiorStep(2)
      return [g.driverTarget?.label,g.rideTarget?.label,stop.name,last,c.routeNumber]
    },style)
    console.log(style,pre)
    assert.ok(pre[0])
    if(style===styleList[0])await shot('grab-option')
    if(WIDE)await page.keyboard.press('g')
    else await page.locator('[data-driver=true]').tap()
    const frame=async (n,mode='')=>page.evaluate(([n,mode])=>{
      const g=window.rc,p=g.player,c=p.car
      if(!c)throw Error('Control was not transferred')
      if(mode==='right'){g.cameraYaw=c.yaw-Math.PI*.44;g.pitch=.093}
      if(mode==='drive'){
        for(let i=0;i<34;i++)g.step(1/30,{gas:1,steer:.112})
      }
      if(mode==='view')g.changeView()
      const out=g.interiorStep(n)
      const model=g.graphics.cars.get(c),data=model.userData.vehicle
      const rosters=[...data.busPeople?.crew?.values()||[]].map(r=>[r.n.appearance||r.n.variant,r.actor.visible])
      return {rosters,error:out.error,driver:!!c.seized,remaining:c.riders?.length,evac:!!c.busEvac,
        inside:!!g.graphics.cabin&&!!data.cabin,heat:g.life.wanted,speed:c.speed,mount:data.cabin?.mount}
    },[n,mode])
    let s=await frame(19,'right')
    console.log('driver exit',s.rosters)
    if(style===styleList[0])await shot('grab-handoff')
    s=await frame(46,'right')
    console.log('riders',s.rosters)
    if(style===styleList[0])await shot('grab-queue')
    s=await frame(109)
    assert.equal(s.evac,false)
    assert.equal(s.remaining,0)
    assert.ok(s.heat>0)
    assert.equal(s.error,0)
    s=await frame(2,'drive')
    assert.ok(s.speed>0)
    await shot('grab-'+style)
    s=await frame(5,'view')
    assert.ok(s.inside)
    assert.equal(s.error,0)
    console.log('driving',s)
    await shot('cockpit-'+style)
  }
})
