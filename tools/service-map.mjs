import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const touch=!process.argv.includes('pc')
const width=+(process.env.WIDTH||(touch?667:1152)),height=+(process.env.HEIGHT||(touch?375:648))
const wk=process.env.WEBKIT
const b=wk?await webkit.launch({executablePath:wk}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:+(process.env.DPR||1)})
const failures=[],out=process.env.QA_DIR||'../red-city-qa/fuel/map'
mkdirSync(out,{recursive:true})
p.setDefaultTimeout(48000)
p.on('pageerror',e=>{failures.push(e.message);console.error(e.message)})
p.on('console',m=>{if(m.type()==='error')failures.push(m.text().slice(-110))})
const shot=name=>p.screenshot({path:out+'/map-'+(wk?'wk':'ch')+width+'-'+name+'.jpg',quality:90})
const press=loc=>touch?loc.tap():loc.click()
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
    g.refresh=()=>{
      g.graphics.draw(g,1/30);g.ui.update()
      const gl=g.graphics.renderer.getContext(),pixel=new Uint8Array(4*32*32)
      gl.readPixels(Math.floor(gl.drawingBufferWidth*.5),Math.floor(gl.drawingBufferHeight*.45),32,32,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      return [pixel.reduce((a,b,i)=>a+(i%4===3?0:b),0)/3072,gl.getError()]
    }
    g.updateHUD=()=>{g.ui.update();return g.interaction?.[1]}
    g.updateHUD()
    g.refresh()
  })
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r(rc.refresh()))))
  await shot('start')
  const L=a=>p.locator(a)
  const click=a=>press(L(a))
  const map=()=>p.evaluate(()=>rc.ui.map())
  async function search(key){
    await L('.rc-atlas input').fill(key)
    const result=L('.rc-results [data-item]').first()
    await result.waitFor()
    console.log(key,await result.innerText())
    await press(result)
  }
  await map()
  await L('[data-filter="11"]').scrollIntoViewIfNeeded()
  await shot('filters')
  for(const [filter,length] of [[11,25],[9,38],[10,16]]){
    await click('[data-filter="'+filter+'"]')
    assert.ok(await L('[data-item]').count()>=length)
    await click('[data-item="0"]')
    if(filter!==11)assert.equal(await L('[data-bay="0"]').getAttribute('aria-pressed'),'true')
    if(filter===9){
      await click('[data-bay="1"]')
      await shot('choice')
      await click('[data-bay="0"]')
      await click('[data-action="route"]')
      assert.equal(await p.evaluate(()=>rc.pin.service),undefined)
      await map()
    }else{
      await click('[data-action="back"]')
      await click('[data-filter="-1"]')
    }
  }
  await click('[data-action="close"]')
  await p.evaluate(()=>{rc.load(true,{explore:{driving:true}});rc.input.layout();rc.refresh()})
  await map()
  await search('Робомойка')
  assert.equal(await L('[data-bay="1"]').getAttribute('aria-pressed'),'true')
  await click('[data-bay="2"]')
  await shot('second')
  await click('[data-action="route"]')
  const pin=await p.evaluate(()=>rc.pin)
  assert.equal(pin.lane,2);assert.equal(pin.site,2030)
  assert.equal(pin.service,'car_wash')
  console.log(pin)
  await map()
  await search('Лукойл Кирова')
  await click('[data-bay="2"]')
  await shot('nozzle')
  await click('[data-action="travel"]')
  const mark=await p.evaluate(()=>{
    const g=rc
    g.ui.radarAt=0
    g.refresh()
    const frame=g.refresh()
    const {x,z,yaw}=g.player.car
    const to=g.pin
    return {frame,span:g.ui.mapView.view.span,pin:to,along:Math.cos(yaw)*(z-to.z)-Math.sin(yaw)*(x-to.x),
      lateral:Math.sin(yaw)*(z-to.z)+Math.cos(yaw)*(x-to.x)}
  })
  console.log(mark)
  assert.equal(mark.pin.service,'fuel')
  assert.equal(mark.pin.lane,2)
  assert.ok(mark.span<=35)
  assert.ok(mark.along>2.7&&mark.along<6&&Math.abs(mark.lateral)<.01)
  assert.ok(mark.frame[0]>2&&mark.frame[1]===0)
  const presented=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>{
    rc.refresh()
    requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))
  })))
  await presented()
  await shot('placed')
  const pose=await p.evaluate(()=>{
    const g=rc,c=g.car,at=g.pin
    const delta=()=>Math.hypot(at.x-c.x,at.z-c.z)
    for(let i=0;i<120;i++){
      const d=delta()
      g.step(1/30,{gas:d>1.91?1:0,handbrake:d<1.91})
      if(d<1.65&&Math.abs(c.speed)<.01)break
    }
    g.refresh()
    return {at:delta(),interaction:g.interaction?.[1],hp:c.hp,pin:g.pin,arrived:g.ui.mapView.view.arrived}
  })
  console.log(pose)
  assert.equal(pose.pin,null)
  assert.equal(pose.arrived,true)
  assert.equal(pose.hp,100)
  assert.equal(pose.interaction,'pump')
  await presented()
  await shot('parked')
  assert.deepEqual(failures,[])
}finally{await b.close()}
