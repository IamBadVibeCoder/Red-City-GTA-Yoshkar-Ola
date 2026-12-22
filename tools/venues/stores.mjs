import {play,WIDE} from './session.mjs'
import assert from 'node:assert/strict'

await play('stores',async({page,shot,act})=>{
  const press=sel=>WIDE?page.locator(sel).click():page.locator(sel).tap()
  async function visit(id,title){
    const summary=await page.evaluate(([id,title])=>{
      const g=rc,d=g.world.doors[id]
      if(g.menu)g.ui.close()
      if(g.room)g.leave()
      const t=d.tenants.find(t=>t.name===title)
      if(!t)throw Error('d'+id+' '+title)
      Object.assign(g.player,{car:null,x:d.x+d.nx,z:d.z+d.nz,ground:0})
      g.firstPerson=false
      g.enter(d,t)
      const r=g.room
      return {...g.interiorStep(3),w:r.width,d:r.depth,money:g.money}
    },[id,title])
    console.log(id,title,summary.room,summary.w,summary.d,summary.money)
    assert.equal(summary.error,0)
    return summary
  }
  async function stand(x,z,yaw=0,pitch=.073,eyes=true){
    const result=await page.evaluate(([x,z,yaw,pitch,eyes])=>{
      const g=rc,r=g.room,p=g.player
      if(typeof x==='string'){
        const point=x==='desk'?r.counter:r.objects.find(o=>o.prompt.endsWith(x))
        x=point.x;z=point.z
      }
      Object.assign(p,{x,z,yaw})
      g.firstPerson=eyes;g.cameraYaw=yaw;g.pitch=pitch
      const step=g.interiorStep(3)
      if(!g.open(x,z))throw Error('Занята точка '+[x,z])
      return step
    },[x,z,yaw,pitch,eyes])
    assert.equal(result.error,0)
    return result.interaction?.[1]
  }
  if(!process.env.LATER){
    const before=await visit(75,'ВкусВилл')
    await shot('front')
    await stand(0,before.d/2-1.08,-.159,.148)
    await shot('start')
    await stand(-3.698,4.27,-.191,.12)
    await shot('fridge')
    assert.equal(await stand('Из козьего молока',0,-Math.PI/2,.447),'look')
    await shot('goat')
    await act()
    await press('[data-choice=vv-curd]')
    await press('[data-add]')
    await shot('curd')
    await press('[data-close]')
    assert.equal(await stand('desk',0,0,.175),'counter')
    await shot('checkout')
    await act()
    await press('[data-btn="offers"]')
    await press('[data-pay]')
    assert.deepEqual(await page.evaluate(()=>[rc.money,rc.inventory['Мягкий козий творог']]),[before.money-147,1])
    await visit(28,'Fix Price')
    assert.equal(await stand('Бакалея и сладости',0,Math.PI*.5,.252),'look')
    await shot('groceries')
    await act()
    await press('[data-choice=fp-oats]')
    await press('[data-mode="1"]')
    await shot('oats')
    await press('[data-confirm]')
    assert.deepEqual(await page.evaluate(()=>[rc.money,rc.inventory['Овсяное печенье «Хлебный Спас»']]),[before.money-147-69,1])
    await visit(1521,'Русалка')
    await stand(-.412,5.243,.293,.074)
    await shot('mermaid')
    await visit(23,'Византия')
    await stand(.122,.506,-1.384,.057)
    await shot('curtains')
    await visit(2080,'ГУМ')
    await stand(0,.45,-1.309,.119)
    await shot('toys')
  }
  if(!process.env.SUGAR){
    for(const [id,title,file] of [[33,'Медведевское','yellow'],[49,'Красное&Белое','red'],
      [1584,'Бристоль','bristol'],[2211,'Пивоман','tap'],[2193,'Чайный Йети','tea']]){
      const {d}=await visit(id,title)
      if(id===2193)await stand(0,.29,-1.571,.25)
      else await stand(.037,d/2-1.306,-.084,.156)
      await shot(file)
      if(id===2211){
        await stand(.314,2.139,1.31,.469)
        await shot('chiller')
      }
    }
    await visit(7609,'Народная столовая')
    await stand(.02,5.08,.04,.113)
    await shot('meal')
    await stand('Супы и второе',0,0,.382)
    await shot('serve')
    assert.equal(await stand('столиком № 12',0,.142,.159,false),'look')
    await act()
    await press('[data-choice=beet]')
    await press('[data-mode="0"]')
    await press('[data-confirm]')
    await page.evaluate(()=>rc.interiorStep(31))
    await shot('soup')
    assert.ok(await page.evaluate(()=>rc.room.waiting.some(o=>o.diningDani)))
    await page.evaluate(()=>rc.interiorStep(161))
    await visit(7609,'Wow Land')
    await shot('play')
    await act()
    await page.evaluate(()=>rc.interiorStep(3))
    await shot('first')
    const result=await page.evaluate(()=>{
      const g=rc,o=g.room.objects[0],p=g.player
      let n=0
      while(o.target&&n++<720){
        g.cameraYaw=Math.atan2(o.target.x-p.x,p.z-o.target.z)
        g.step(1/36,{forward:1})
      }
      return [n,o.remaining]
    })
    console.log('Пол',result)
    assert.ok(result[0]>45&&result[0]<720&&result[1]===0)
  }
  for(const [id,title,file] of [[398,'Алёнка','bar'],[96,'Акконд','akkond'],[51,'Сладкий мир','dessert'],
      [2158,'Любимая пекарня','bread']]){
    const {d}=await visit(id,title)
    await stand(0,d/2-.988,-.179,.128)
    await shot(file)
    if(id===2158){
      assert.equal(await stand('Пироги и слойки',0,0,.209),'look')
      await act()
      assert.ok(await page.locator('[data-choice=bunCurd]').count())
      await shot('pastry')
      await press('[data-close]')
    }
  }
})
