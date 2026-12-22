import assert from 'node:assert/strict'
import {play,WIDE} from './session.mjs'

await play('catalogue',async({page,shot,act})=>{
  if(process.env.TINY)await page.setViewportSize({width:568,height:320})
  const press=sel=>WIDE?page.locator(sel).click():page.locator(sel).tap()
  const check=async label=>{
    await shot(label)
    const result=await page.evaluate(()=>{
      const body=document.querySelector('#dialogs .pane-body'),pane=body?.parentElement
      const {x,y,right,bottom}=pane.getBoundingClientRect()
      const items=body.querySelector('.order-items')
      return [document.querySelector('[data-confirm]')?.textContent,
        body.scrollWidth-body.clientWidth,body.scrollHeight-body.clientHeight,x,y,innerWidth-right,innerHeight-bottom,
        items.clientHeight,items.scrollWidth-items.clientWidth]
    })
    console.log(label,result)
    assert.ok(result[1]<=2&&result[2]<=2&&result[8]<=2&&result[7]>50&&result.slice(3,7).every(n=>n>=-.25),label)
  }
  await page.evaluate(()=>{
    rc.money=6200;rc.player.hp=21
    rc.inventory={'Городской рюкзак':1}
  })
  const visit=async(id,name)=>{
    const state=await page.evaluate(([id,name])=>{
      const g=window.rc,d=g.world.doors[id]
      if(g.menu)g.ui.close()
      if(g.room)g.leave()
      const t=d.tenants.find(t=>t.name===name)
      Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,ground:0})
      g.enter(d,t)
      Object.assign(g.player,g.room.counter)
      return g.interiorStep(3)
    },[id,name])
    assert.equal(state.error,0)
    assert.equal(state.interaction[1],'counter')
    await act()
    await press('[data-btn="offers"]')
    return page.locator('[data-choice]').count()
  }
  const visible=()=>page.locator('[data-choice]:visible').count()
  const search=term=>page.locator('[data-find]').fill(term)
  const dept=label=>page.locator('[data-section]').selectOption({label})
  const bag=async()=>{
    await page.evaluate(()=>rc.ui.bag())
    await press('[data-gear=food]')
    await press('[data-btn=packed]')
  }
  const state=()=>page.evaluate(()=>[rc.money,rc.player.hp,rc.inventory])
  assert.ok(await visit(1466,'Лента')>140)
  await check('hyper')
  await dept('Йола · Нарезки')
  await check('sliced')
  await search('молоко')
  assert.equal(await visible(),0)
  assert.ok(await page.locator('[data-confirm]').isDisabled())
  await page.locator('[data-section]').selectOption({value:''})
  assert.ok(await visible()>0)
  await search('грЕЧКА')
  assert.equal(await visible(),2) // Groats and the prepared lunch.
  await search('грЕЧКА ядрица')
  assert.equal(await visible(),1)
  await press('[data-choice=cereal]')
  assert.equal(await page.locator('[data-mode="1"]').getAttribute('aria-pressed'),'true')
  assert.ok(await page.locator('[data-mode="0"]').isDisabled())
  await check('buckwheat')
  await press('[data-confirm]')
  assert.equal((await state())[2]['Гречка ядрица'],1)
  assert.equal((await state())[0],6124)
  await bag()
  assert.ok(await page.locator('[data-confirm]').isDisabled())
  await check('nocook')
  await page.evaluate(()=>{
    rc.ui.close()
    rc.leave()
    rc.inventory['Походная плитка']=1
  })
  await bag()
  await check('cook')
  await press('[data-confirm]')
  assert.equal((await state())[2]['Гречневая каша'],1)
  await bag()
  await check('dish')
  await press('[data-confirm]')
  assert.deepEqual((await state()).slice(0,2),[6124,43])
  assert.equal((await state())[2]['Гречневая каша'],undefined)
  assert.ok(await visit(9,'Вита Экспресс')>=20)
  await search('Pureplast')
  assert.equal(await visible(),3)
  await check('vitacatalogue')
  await press('[data-choice=pure2]')
  await press('[data-confirm]')
  assert.deepEqual((await state()).slice(0,2),[6006,62])
  assert.ok(await visit(9,'Йола-маркет')>=30)
  await check('yola')
  await search('Докторская')
  await check('doktor')
  await visit(9,'Акашево')
  await check('akashevo')
  await visit(1167,'Сернурский сырзавод')
  await check('sernur')
  await visit(16,'Ситора')
  await check('sitora')
  console.log('Final state',await state())
})
