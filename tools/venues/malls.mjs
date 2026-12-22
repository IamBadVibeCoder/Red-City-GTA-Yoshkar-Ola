import assert from 'node:assert/strict'
import {play,WIDE} from './session.mjs'

await play('malls',async({page,shot,act})=>{
  const visit=async id=>page.evaluate(id=>{
    const g=rc,d=g.world.doors[id]
    if(g.menu)g.ui.close()
    if(g.room)g.leave()
    Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,car:null,ground:0})
    g.enter(d,d.tenants.find(t=>t.type==='mall'||t.type==='department_store'))
    const r=g.room,b=r.balcony
    return {...g.interiorStep(3),portals:r.portals.length,stores:r.directory.length,h:r.height,
      w:r.width,d:r.depth,steps:b&&{x:b.x,start:b.start,end:b.end,rise:b.rise},
      tris:r.scene.children.filter(c=>c.isMesh).reduce((a,c)=>a+(c.count||1)*(c.geometry.index?.count||c.geometry.attributes.position.count)/3,0)}
  },id)
  const pose=async (name,x,z,yaw,pitch=.018,eyes=false,ground=0)=>{
    const result=await page.evaluate(([x,z,yaw,pitch,eyes,ground])=>{
      const g=rc,p=g.player
      if(x!=null)Object.assign(p,{x,z,ground})
      g.firstPerson=eyes
      g.cameraYaw=p.yaw=yaw
      g.pitch=pitch
      g.graphics.camDist=0
      g.interiorStep(4,false)
      return {...g.interiorStep(2),blocked:g.room.blocked(p.x,p.z,.33,p.ground),ground:p.ground}
    },[x,z,yaw,pitch,eyes,ground])
    console.log(name,result.room,result.blocked,result.ground,result.interaction)
    assert.equal(result.error,0)
    assert.equal(result.blocked,false)
    if(name)await shot(name)
    return result
  }
  async function walk(x,z){
    const p=await page.evaluate(([x,z])=>{
      const g=rc,p=g.player
      g.firstPerson=false
      for(let i=0;i<354&&Math.hypot(p.x-x,p.z-z)>.084;i++){
        g.cameraYaw=Math.atan2(x-p.x,p.z-z)
        g.step(1/36,{forward:1})
      }
      return {x:p.x,z:p.z,ground:p.ground}
    },[x,z])
    assert.ok(Math.hypot(p.x-x,p.z-z)<.12,'Остановка у '+[p.x,p.z,p.ground]+' на пути к '+[x,z])
    return p
  }
  const plan=await visit(1451),b=plan.steps
  console.log('Баумана, 16',plan)
  assert.ok(plan.tris<67000)
  await shot('opening')
  await walk(0,b.start+1.66)
  await pose('atrium',null,null,-.35,-.238)
  await walk(b.x,b.start+1.66)
  await pose('stairs',null,null,-.021,-.245)
  await walk(b.x,(b.start+b.end)*.5)
  await pose('rail',null,null,.256,-.127)
  const p=await walk(b.x,b.end-.83)
  assert.equal(p.ground,b.rise)
  await walk(b.x,-11.94)
  await pose('upper',null,null,1.953,-.05,true)
  const lift=await page.evaluate(()=>{
    const u=rc.room.portals.find(q=>q.ground&&q.tenant?.level===3)
    return {x:u.x,z:u.z,name:u.tenant.name}
  })
  await walk(lift.x,-11.94)
  await walk(lift.x,lift.z)
  const at=await pose('lift',null,null,.013,-.156)
  assert.equal(at.interaction[1],'unit')
  await act()
  const dest=await page.evaluate(()=>({name:rc.tenant.name,x:rc.room.exit.x,z:rc.room.exit.z}))
  assert.equal(dest.name,lift.name)
  await walk(dest.x,dest.z)
  const back=await pose('dns',null,null,Math.PI,.04)
  assert.equal(back.interaction[1],'exit')
  await act()
  assert.equal(await page.evaluate(()=>rc.player.ground),b.rise)
  await walk(lift.x,-11.94)
  await walk(b.x,-11.94)
  await walk(b.x,b.start+1.472)
  await walk(0,b.start+1.472)
  await pose('return',null,null,.848,-.049,true)
  await walk(0,plan.d/2-.58)
  await pose(null,null,null,Math.PI)
  await act()
  assert.equal(await page.evaluate(()=>rc.room),null)
  if(!process.env.FEATURED_ONLY){
    for(const [id,code,x,z,yaw,pitch] of [
      [1748,'plaza',-.084,5.977,.592,-.024],
      [2060,'zelen',-.139,6.982,.743,-.058],
      [1107,'aurora',.06,5.371,-.037,.03],
      [2452,'ananas',-.262,7.236,.118,-.041],
      [2193,'smena',-.271,4.873,-.745,-.047],
      [1373,'furniture',.113,5.339,.647,-.064],
    ]){
      const hall=await visit(id)
      console.log(id,code,hall.portals,hall.stores,hall.tris)
      await pose(code,x,z,yaw,pitch,true)
      if(code==='ananas'){
        const m=await page.evaluate(()=>{
          const o=rc.room.objects.find(o=>o.menu==='machine')
          return {x:o.x,z:o.z,before:rc.money}
        })
        const test=await pose('machine',m.x,m.z,0,-.076)
        assert.equal(test.interaction[1],'look')
        await act()
        const press=sel=>WIDE?page.locator(sel).click():page.locator(sel).tap()
        await press('[data-choice=coffee]')
        await press('[data-confirm]')
        assert.equal(await page.evaluate(()=>rc.money),m.before-115)
      }
    }
  }
  console.log('Лестница, лифты, переход в ДНС и обратно прошли')
})
