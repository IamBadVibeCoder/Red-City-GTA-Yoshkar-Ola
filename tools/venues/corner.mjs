import assert from 'node:assert/strict'
import {play,WIDE} from './session.mjs'

await play('neighbourhood',async({page,shot,act})=>{
  const press=sel=>WIDE?page.locator(sel).click():page.locator(sel).tap()
  async function visit(id,branch,name){
    const summary=await page.evaluate(([id,branch])=>{
      const g=rc,d=g.world.doors[id]
      if(g.menu)g.ui.close()
      if(g.room)g.leave()
      const t=d.tenants.find(t=>t.name===branch)
      Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,ground:0})
      g.enter(d,t)
      const r=g.room
      return {...g.interiorStep(3),w:r.width,d:r.depth,objects:r.objects?.length||0,tris:r.scene.children.filter(c=>c.isMesh)
        .reduce((a,c)=>a+(c.count||1)*(c.geometry.index?.count||c.geometry.attributes.position.count)/3,0)}
    },[id,branch])
    console.log(id,branch,summary.room,summary.objects,summary.tris)
    assert.equal(summary.error,0)
    assert.ok(summary.tris<39000)
    if(name)await shot(name)
    return summary
  }
  async function sample(name,x,z,yaw,pitch=.014){
    const s=await page.evaluate(([x,z,yaw,pitch])=>{
      const g=rc,r=g.room,p=g.player
      if(typeof x==='string'){
        const o=r.objects.find(o=>o.prompt===x)
        x=o.x;z=o.z
      }
      Object.assign(p,{x,z,yaw,ground:0})
      g.cameraYaw=yaw;g.pitch=pitch
      g.interiorStep(5,false)
      return {...g.interiorStep(2),blocked:r.blocked(x,z,.35)}
    },[x,z,yaw,pitch])
    console.log(name,x,z,s.interaction,s.blocked)
    assert.equal(s.error,0)
    assert.equal(s.blocked,false)
    if(name)await shot(name)
    return s
  }
  const py=await visit(1475,'Пятёрочка','ann')
  await sample('fresh',.063,py.d/2-5.22,.427,-.048)
  // Hold a shopper in the line of sight to make the shoulder-camera
  // check independent of the current visitor wandering phase.
  const check=await page.evaluate(()=>{
    const g=rc,r=g.room,p=g.player
    const n={variant:2,x:.653,z:1.824,yaw:0,speed:0}
    Object.assign(p,{x:0,z:0,yaw:0});g.pitch=0;g.cameraYaw=0
    r.visitors.push(n)
    g.interiorStep(0)
    const gap=g.graphics.camDist
    p.z=1.27;p.x=n.x
    const blocked=!g.open(p.x,p.z+.129)
    g.firstPerson=true
    g.cameraYaw=p.yaw=Math.PI
    g.interiorStep(0)
    const visible=g.graphics.eyes&&g.graphics.playerModels.get(n)?.visible
    g.firstPerson=false
    r.visitors.pop()
    return {gap,blocked,visible}
  })
  console.log('Перед объективом',check)
  assert.ok(check.gap<1.46&&check.blocked&&check.visible)
  await sample('bakery',.455,-py.d/2+4.621,-.116,.003)
  await page.evaluate(()=>{rc.firstPerson=true})
  await sample('bakery-eyes',.455,-py.d/2+4.621,-.116,.003)
  assert.ok(await page.evaluate(()=>rc.eyeActive&&rc.graphics.eyes))
  await page.evaluate(()=>{rc.firstPerson=false})
  await sample('coffee',py.w/2-4.811,py.d/2-3.116,2.733,-.02)
  const at=await sample('stand','Выбрать кофе',0,Math.PI,-.024)
  assert.equal(at.interaction[1],'look')
  await act()
  await page.waitForSelector('[data-choice=coffee]')
  await press('[data-choice=coffee]')
  await press('[data-add]')
  await press('[data-close]')
  const reg=await sample('till','Касса № 1',0,.073,.02)
  assert.equal(reg.interaction[1],'look')
  await act()
  await page.waitForSelector('[data-pay]')
  await press('[data-pay]')
  assert.equal(await page.evaluate(()=>rc.inventory['Капучино']),1)
  await visit(7608,'Победа','victory')
  await sample('stock',-.13,5.119,-.372,-.044)
  const bird=await visit(1206,'Чижик','bird')
  await sample('case',.165,bird.d/2-4.87,.59,-.085)
  if(!process.env.FEATURED_ONLY){
    for(const [id,title,file] of [[864,'Фасоль','fasol'],[553,'Пятёрочка','stroi'],[2007,'Smart','smart'],[1975,'Светофор','light']]){
      await visit(id,title,file)
    }
  }
  console.log('Кофейный автомат и касса у входа проверены')
})
