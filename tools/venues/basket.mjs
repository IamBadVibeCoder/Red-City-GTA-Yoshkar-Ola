import assert from 'node:assert/strict'
import {play,WIDE} from './session.mjs'

await play('basket',async({page,shot,act})=>{
  if(process.env.TINY)await page.setViewportSize({width:568,height:320})
  const press=sel=>WIDE?page.locator(sel).click():page.locator(sel).tap()
  const check=async label=>{
    await shot(label)
    const problems=await page.evaluate(()=>{
      const view=document.querySelector('.order-card:not([hidden])')
      return [...view.querySelectorAll('button:not([data-choice]),input,select')].filter(o=>{
        if(!o.offsetWidth)return false
        const rect=o.getBoundingClientRect()
        return rect.left<0||rect.right>innerWidth||rect.top<0||rect.bottom>innerHeight||
          o.scrollWidth>o.clientWidth+1||!o.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2))
      }).map(o=>o.textContent.slice(0,30))
    })
    assert.deepEqual(problems,[],'Все кнопки видны · '+label)
  }
  await page.evaluate(()=>{
    const d=rc.world.doors[1466],t=d.tenants.find(t=>t.name==='Лента')
    Object.assign(rc.player,{x:d.x+d.nx,z:d.z+d.nz,ground:0})
    rc.enter(d,t)
    rc.interiorStep(3)
  })
  const visit=async section=>{
    const location=await page.evaluate(section=>{
      const g=rc,r=g.room,p=g.player
      const spot=r.objects.find(o=>section?o.sections?.includes(section):o.prompt==='Касса № 8')
      Object.assign(p,{x:spot.x,z:spot.z,yaw:0,ground:0})
      g.cameraYaw=0;g.pitch=.045
      return g.interiorStep(5)
    },section)
    console.log(section||'Касса',location.interaction)
    assert.equal(location.error,0)
    assert.equal(location.interaction[1],'look')
    await act()
  }
  const wallet=()=>page.evaluate(()=>[rc.money,rc.inventory['Яблоки из сада']||0,rc.inventory['Молоко «365 дней» 2,5%']||0,rc.room.basket?.length||0])
  const [m]=await wallet()
  await visit('Овощи и фрукты')
  await press('[data-choice=apple]')
  await check('apples')
  await press('[data-add]')
  await press('[data-add]')
  await press('[data-basket]')
  await check('defer')
  assert.equal(await page.locator('[data-pay]').isVisible(),false)
  await press('[data-close]')
  assert.deepEqual(await wallet(),[m,0,0,2])

  await visit('Молоко')
  await page.locator('[data-find]').fill('365')
  await press('[data-choice=ln25]')
  await press('[data-add]')
  await check('milk')
  await press('[data-basket]')
  assert.equal(await page.locator('[data-more=apple]').isEnabled(),false)
  await press('[data-more=ln25]')
  assert.equal(await page.locator('[data-more=ln25]').isEnabled(),false)
  await check('contents')
  await press('[data-continue]')
  assert.equal(await page.locator('[data-find]').inputValue(),'365')
  await press('[data-close]')
  assert.deepEqual(await wallet(),[m,0,0,4])

  await visit(null)
  await page.waitForSelector('[data-pay]')
  await press('[data-remove=ln25]')
  await check('checkout')
  await press('[data-pay]')
  assert.deepEqual(await wallet(),[m-286,2,1,0])
  await page.evaluate(()=>rc.interiorStep(3))
  await shot('paid')

  await visit('Овощи и фрукты')
  await press('[data-choice=apple]')
  await press('[data-mode="1"]')
  await press('[data-confirm]')
  assert.deepEqual(await wallet(),[m-391,3,1,0])
  console.log('Два отдела, изменение количества, касса и прямая покупка',await wallet())
})
