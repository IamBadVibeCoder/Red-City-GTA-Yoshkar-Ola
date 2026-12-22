import {inspect} from './local-browser.mjs'
import assert from 'node:assert/strict'

await inspect('hospitals',async({name,p,touch,shot,click})=>{
  const paint=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))
  const press=locator=>locator.first()[touch?'tap':'click']({timeout:13500})
  const map=p.locator('.rc-atlas')
  const rows=map.locator('.rc-results [data-item]')
  const search=map.locator('input')
  const selection=map.locator('.rc-picked')
  const check=async locator=>{
    assert.equal(await locator.evaluate(el=>el.scrollWidth>el.clientWidth+3),false)
  }
  for(const [width,height] of touch?[[568,320],[844,390]]:[[1152,648]]){
    await p.setViewportSize({width,height})
    await p.evaluate(()=>{
      const g=window.rc
      g.travel({x:243,z:-1470,yaw:0})
      g.minutes=12*60
      g.ui.map()
    })
    await map.waitFor()
    try{

      for(const label of ['Больницы','ТЦ']){
        await press(map.getByRole('button',{name:label,exact:true}))
        assert.ok(await rows.count()>1)
        await check(map.locator('.rc-results'))
        await click('[data-filter="-1"]')
      }
      await search.fill('дом быта')
      assert.match(await rows.nth(0).innerText(),/Красноармейская улица, 43/)
      assert.match(await rows.nth(1).innerText(),/Чавайна, 36/)
      await shot(width+'-centres')
      await search.fill('ДГБ')
      assert.match(await rows.first().innerText(),/Волкова, 104/)
      await press(rows)
      await check(selection)
      await paint()
      await shot(width+'-clinic')
      await click('[data-action="other-doors"]')
      await check(selection)
      await shot(width+'-two')
      await press(selection.locator('button[data-entry]').filter({hasText:'Со стороны улицы Волкова'}))
      await check(selection)
      assert.match(await selection.innerText(),/Волкова, 104/)
      await click('.rc-top [data-action="close"]')
      await map.waitFor({state:'detached'})
      console.log(name,width,'ok')
    }catch(error){
      await shot(width+'-error')
      console.error((await map.innerText()).slice(0,480))
      throw error
    }
  }
})
