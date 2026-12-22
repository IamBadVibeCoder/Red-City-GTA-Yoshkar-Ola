import {pointDemand} from '../point-demand.mjs'
import {play,WIDE} from './session.mjs'
import assert from 'node:assert/strict'
await play('jewels',async({page,shot,act})=>{
  for(const id of [341,347]){
    const view=async name=>{
      const stats=await page.evaluate(([id,name])=>{
        const d=rc.world.doors[id]
        if(rc.room?.door!==d){
          if(rc.room)rc.leave()
          rc.enter(d,d.tenants[0])
        }
        const {player:p,room:r}=rc
        const point=r.cases[1]
        const [x,z,yaw,pitch]=name==='entry'?[0,r.start.z-.012,.023,.1]:
          name==='counter'?[r.counter.x-.47,r.counter.z+.72,.13,.106]:
          [point.x-1.42,point.z+.88,1.095,.24]
        Object.assign(p,{x,z,yaw})
        rc.pitch=pitch;rc.cameraYaw=yaw
        const info=rc.interiorStep(3)
        return {...info,w:r.width,d:r.depth,door:r.door.id,cases:r.cases.length,blocked:r.blocked(x,z,.29)}
      },[id,name])
      console.log(id,name,JSON.stringify(stats))
      assert.equal(stats.error,0)
      assert.equal(stats.cases,2)
      assert.equal(stats.door,id)
      assert.equal(stats.blocked,false)
      await shot(id+'-'+name)
    }
    await view('entry')
    await view('side')
    await view('counter')
    if(id!==347)continue
    const initial=await page.evaluate(()=>{
      rc.equip(1)
      rc.interiorStep(3)
      return [rc.clip[1],rc.money]
    })
    await act()
    await pointDemand(page,!WIDE,shot)
    const aim=await page.evaluate(()=>{
      const c=rc.raid.cases[0],p=rc.player
      rc.cameraYaw=Math.atan2(c.x-p.x,p.z-c.z)
      return rc.interiorStep(20)
    })
    console.log('aim',aim)
    assert.equal(aim.error,0)
    await shot('aim')
    if(WIDE)await page.mouse.click(588,369)
    else await page.locator('[data-pad=fire]').tap()
    const impact=await page.evaluate(()=>{
      rc.interiorStep(5)
      const c=rc.raid.cases[0]
      return [rc.clip[1],c.broken,c.taken,rc.raid.taken,rc.money,rc.life.wanted]
    })
    assert.deepEqual(impact,[initial[0]-1,true,false,0,initial[1],3])
    await shot('glass')
    for(let i=0;i<2;i++){
      const label=await page.evaluate(i=>{
        const c=rc.raid.cases[i]
        Object.assign(rc.player,{x:c.x-c.side*1.03,z:c.z})
        rc.cameraYaw=c.side*Math.PI*.5
        return rc.interiorStep(15).interaction[0]
      },i)
      assert.equal(label,i?'Разбить витрину':'Забрать с витрины')
      await shot('before'+i)
      await act()
      const count=await page.evaluate(()=>{
        rc.interiorStep(Math.ceil((rc.player.caseReach.hit-rc.t)*30))
        return rc.raid.taken
      })
      assert.equal(count,i+1)
      await shot('after'+i)
      await page.evaluate(()=>{
        rc.cameraYaw+=.922
        rc.pitch=.326
        rc.interiorStep()
      })
      await shot('contact'+i)
      if(i===0)await page.evaluate(()=>rc.interiorStep(12,false))
    }
    await page.evaluate(()=>rc.interiorStep(95,false))
    const result=await page.evaluate(()=>[rc.money,rc.raid==null,rc.life.wanted])
    console.log('total',result)
    assert.deepEqual(result,[initial[1]+5900,true,3])
  }
})
