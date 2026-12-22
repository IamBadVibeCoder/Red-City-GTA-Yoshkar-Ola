import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const touch=!process.argv.includes('pc')
const width=+(process.env.WIDTH||(touch?667:1152)),height=+(process.env.HEIGHT||(touch?375:648))
const wk=process.env.WEBKIT
const b=wk?await webkit.launch({executablePath:wk}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
const failures=[],out=process.env.QA_DIR||'../red-city-qa/entries'
mkdirSync(out,{recursive:true})
p.setDefaultTimeout(48000)
p.on('pageerror',e=>{failures.push(e.message);console.error(e.message)})
p.on('console',m=>{if(m.type()==='error')failures.push(m.text().slice(-110))})
const shot=name=>p.screenshot({path:out+'/map-'+(wk?'wk':'ch')+width+'-'+name+'.jpg',quality:90})
const press=loc=>touch?loc.tap():loc.click()
const session=touch&&!wk?await p.context().newCDPSession(p):null
const gas=async on=>{
  if(!touch)return on?p.keyboard.down('w'):p.keyboard.up('w')
  if(!session)return
  const pad=await p.locator('[data-pad=gas]').boundingBox()
  assert.ok(pad)
  return session.send('Input.dispatchTouchEvent',{type:on?'touchStart':'touchEnd',
    touchPoints:on?[{x:pad.x+pad.width/2,y:pad.y+pad.height/2,id:4}]:[]})
}
try{
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false})))
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#free')
  await p.evaluate(()=>{
    const g=window.rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    g.load(true,null)
    g.input.layout()
    g.refresh=()=>{g.graphics.draw(g,1/30);g.ui.update()}
    g.updateHUD=()=>{g.ui.update();return g.interaction?.[1]}
    g.updateHUD()
  })
  const L=a=>p.locator(a)
  const click=a=>press(L(a))
  const map=()=>p.evaluate(()=>rc.ui.map())
  await map()
  async function search(){
    await L('.rc-atlas input').fill('Ураева 4')
    const hit=L('.rc-results [data-item]').first()
    await hit.waitFor()
    await press(hit)
    await L('[data-entry="0"]').waitFor()
    assert.equal(await L('[data-entry]').count(),11)
  }
  await search()
  const pins=await p.evaluate(async()=>{
    const {spreadPins,clusterView,addressDoors}=await import('/src/geo/choose-entry.js')
    const entries=addressDoors(rc.world,rc.world.buildings[29756])
    const r=document.querySelector('.rc-view canvas').getBoundingClientRect()
    const v=clusterView(entries,r.width,r.height)
    return spreadPins(entries,v).map(p=>({x:r.x+p.x,y:r.y+p.y,id:p.entry.door.id,name:p.entry.label,tag:p.entry.tag}))
  })
  console.log(pins)
  assert.equal(pins.length,11)
  await shot('group')
  const go=async pin=>{
    console.log('pin',pin.tag,pin.x,pin.y,await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.tagName,pin))
    if(touch)await p.touchscreen.tap(pin.x,pin.y)
    else await p.mouse.click(pin.x,pin.y)
    await L('.rc-picked [data-action=travel]').waitFor({timeout:3500})
    const t=await L('.rc-picked h2').innerText()
    assert.equal(t,pin.name)
    const letter=await L('.rc-picked article small').innerText()
    assert.equal(letter,'ВХОД · '+pin.tag)
  }
  for(const pin of pins){
    await go(pin)
    await click('.rc-picked [data-action=back]')
  }
  const last=L('[data-entry="10"]')
  await last.scrollIntoViewIfNeeded()
  await press(last)
  await click('.rc-picked [data-action=back]')
  assert.equal(await last.getAttribute('aria-current'),'true')
  await shot('last')
  for(const [i,pin] of pins.filter(q=>q.name==='Подъезд').entries()){
    if(i>0){await map();await search()}
    await go(pin)
    if(i===0)await shot('flats')
    await click('.rc-picked [data-action=travel]')
    const at=await p.evaluate(()=>{
      rc.step(1/30,{})
      const q=rc.interaction
      return [q?.[1],q?.[2]?.id]
    })
    console.log('Дверь',pin.id,at)
    assert.deepEqual(at,['door',pin.id])
  }
  for(const [index,name] of ['Восточный въезд','Северный въезд','Западный въезд'].entries()){
    await p.evaluate(()=>{rc.load(true,{explore:{driving:true}});rc.updateHUD()})
    await map()
    await L('.rc-atlas input').fill('Ураева 4')
    await press(L('.rc-results [data-item]').first())
    await L('[data-access=gates]').waitFor()
    assert.equal(await L('[data-access=gates]').getAttribute('aria-pressed'),'true')
    if(!index){
      await click('[data-access=doors]')
      assert.equal(await L('[data-entry]').count(),11)
      await click('[data-access=gates]')
      await shot('gates')
    }
    assert.equal(await L('[data-entry]').count(),3)
    const button=L('[data-entry]').nth(index)
    await button.scrollIntoViewIfNeeded()
    await press(button)
    assert.equal(await L('.rc-picked h2').innerText(),name)
    await click('.rc-picked [data-action=travel]')
    await p.evaluate(()=>{rc.input.layout();rc.updateHUD()})
    await gas(true)
    const trip=await p.evaluate(async ([index,manual])=>{
      const {archways}=await import('/src/geo/arches.js')
      const a=archways[index],car=rc.player.car,hp=car.hp
      const state=()=>({d:(car.x-a.a.x)*a.nx+(car.z-a.a.z)*a.nz,u:(car.x-a.a.x)*a.nz-(car.z-a.a.z)*a.nx})
      const start=state()
      for(let f=0;f<210&&state().d>-a.length-3;f++)rc.step(1/30,manual?rc.input.read():{gas:1})
      return {start,end:state(),length:a.length,loss:hp-car.hp}
    },[index,!touch||!!session])
    await gas(false)
    if(!index){
      await p.evaluate(()=>rc.refresh())
      await shot('passed')
    }
    console.log(name,trip)
    assert.ok(trip.start.d>6&&trip.end.d< -trip.length)
    assert.equal(trip.loss,0)
  }
  assert.deepEqual(failures,[])
}finally{await b.close()}
