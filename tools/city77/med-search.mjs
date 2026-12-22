import assert from 'node:assert/strict'
import {inspect} from '../city41/local-browser.mjs'

// The limit applies to visible results, never to the directory itself.
// Launch the real map from outside Medvedevo and verify the landing too.
await inspect('med-search77',async({name,p,touch,shot})=>{
  const map=p.locator('.rc-atlas')
  const rows=map.locator('.rc-results [data-item]')
  const press=el=>el.first()[touch?'tap':'click']({timeout:24000})
  const search=map.locator('input')
  const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))
  for(const [width,height] of touch?[[568,320],[844,390]]:[[1152,648]]){
    await p.setViewportSize({width,height})
    await p.evaluate(()=>{
      const g=window.rc
      g.travel({x:0,z:0,yaw:0})
      g.day=5
      g.minutes=690
      g.ui.map()
    })
    await map.waitFor()
    await search.fill('Советская 45')
    await settle()
    const first=await rows.count()
    const more=map.getByText('Показать ещё',{exact:true})
    if(await more.count())await press(more)
    const expanded=await rows.count()
    assert.ok(expanded>first)
    const dairy=rows.filter({hasText:'Семол'})
    assert.equal(await dairy.count(),1)
    await search.fill('Семол Советская 45')
    await settle()
    assert.equal(await rows.count(),1)
    await press(dairy)
    await settle()
    const picked=map.locator('.rc-picked')
    assert.match(await picked.innerText(),/Семол/i)
    assert.match(await picked.innerText(),/Советская.*45/i)
    await shot('semol-map-'+width)
    await press(map.locator('[data-action="travel"]'))
    await map.waitFor({state:'detached'})
    const state=await p.evaluate(()=>{
      const g=window.rc,d=g.world.doors[9466],pos=g.player
      g.fixtures.refresh(pos)
      g.input.layout()
      g.ui.update()
      return [g.interaction?.[2]?.id,Math.hypot(d.x-pos.x,d.z-pos.z),
        g.world.blocked(pos.x,pos.z,.35,pos.ground),!!g.fixtures.at(pos.x,pos.z,.35)]
    })
    console.log(name,{width,first,expanded,state})
    assert.equal(state[0],9466)
    assert.ok(state[1]<2.1&&!state[2]&&!state[3])
  }
})
