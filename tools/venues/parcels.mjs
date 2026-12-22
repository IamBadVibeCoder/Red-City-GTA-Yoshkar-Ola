import assert from 'node:assert/strict'
import {play,WIDE} from './session.mjs'

await play('parcel-orders',async({page,shot,act})=>{
  if(process.env.TINY)await page.setViewportSize({width:568,height:320})
  const press=sel=>WIDE?page.locator(sel).click():page.locator(sel).tap()
  const check=async label=>{
    await shot(label)
    const result=await page.evaluate(()=>{
      const body=document.querySelector('#dialogs .pane-body'),pane=body?.parentElement
      const {x,y,right,bottom}=pane.getBoundingClientRect()
      return [document.querySelector('[data-parcel]:last-child')?.textContent,
        body.scrollWidth-body.clientWidth,body.scrollHeight-body.clientHeight,x,y,innerWidth-right,innerHeight-bottom]
    })
    console.log(label,result)
    assert.ok(result[1]<=2&&result[2]<=2&&result.slice(3).every(n=>n>=-.25),label)
  }
  await page.evaluate(()=>{
    rc.minutes=1428;rc.money=2200
    rc.interiorStep(1);rc.ui.phone()
  })
  if(await page.locator('[data-btn=services]').count())await page.locator('[data-btn=services]').click()
  await press('[data-btn="app7"]')
  await check('empty')
  await press('[data-parcel=create]')
  await check('places')
  await page.locator('[data-section]').selectOption({label:'Ozon'})
  await page.locator('[data-find]').fill('дружбы 77')
  await check('address')
  await press('[data-site]:visible >> nth=0')
  await check('catalogue')
  await page.locator('[data-find]').fill('рюКЗак')
  await check('item')
  await press('[data-parcel=submit]')
  await check('waiting')
  const [order,balance]=await page.evaluate(()=>[rc.parcelOrders[0],rc.money])
  assert.equal(order.door,12)
  assert.equal(order.id,'pack-day')
  assert.equal(balance,2200)
  await press('[data-parcel=pin0]')
  assert.match(await page.evaluate(()=>rc.pin.label),/Ozon/u)
  await page.evaluate(async()=>{
    const g=window.rc,o=g.parcelOrders[0],d=g.world.doors[o.door]
    const {advanceTime}=await import('/src/stay.js')
    advanceTime(g,110)
    g.pin=null
    Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,ground:0})
    g.enter(d,d.tenants[o.tenant])
    Object.assign(g.player,g.room.counter)
    g.interiorStep(3)
  })
  await act()
  await press('[data-btn=buy]')
  await check('collect')
  await press('[data-parcel=get0]')
  const after=await page.evaluate(()=>{
    rc.interiorStep(4)
    return [rc.parcelOrders.length,rc.inventory['Городской рюкзак'],rc.money,rc.menu]
  })
  assert.deepEqual(after,[0,1,2200-order.price,null])
  await shot('issued')
  console.log('Payment collected',after)
})
