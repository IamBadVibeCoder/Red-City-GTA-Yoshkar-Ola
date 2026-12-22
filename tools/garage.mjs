import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const width=Number(process.env.WIDTH||844),height=Number(process.env.HEIGHT||390)
const touch=!process.argv.includes('pc'),browser=process.env.WEBKIT,full=process.argv.includes('--full')
const b=browser?await webkit.launch({executablePath:browser}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
const failures=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>{failures.push(e.message);console.error(e.stack)})
p.on('console',e=>{if(e.type()==='error')failures.push(e.text().slice(-570))})
const shot=async label=>{await p.screenshot({path:'../red-city-qa/cars/garage-'+(browser?'wk':'ch')+width+'-'+label+'.jpg',quality:94})}
const hit=async css=>touch?await p.locator(css).tap():await p.locator(css).click()
const btn=name=>hit('[data-btn='+name+']')
const next=async()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
const open=async()=>{
  if(touch)await hit('#openPhone')
  else await p.keyboard.press('t')
  if(await p.locator('[data-btn=services]').count())await p.locator('[data-btn=services]').click()
  await btn('app6')
  await p.waitForSelector('.motor canvas[data-ready=true]')
}
try{
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false})))
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#story')
  await p.evaluate(()=>{
    const g=window.rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    g.load(true,null)
    g.graphics.draw(g,1/30)
    g.ui.update()
    g.input.layout()
  })
  await open()
  await shot('cab')
  const keys=await p.locator('.motor option').evaluateAll(a=>a.map(v=>v.value))
  assert.equal(keys.length,20)
  const metrics=[]
  for(const key of full?keys:['tipper','importLux','importSuv','importSedan']){
    await p.selectOption('.motor select',key)
    await next()
    const result=await p.evaluate(()=>{
      const view=document.querySelector('.motor canvas'),c=view.getContext('2d')
      const area=c.getImageData(0,0,view.width,view.height)
      const pixels=new Uint32Array(area.data.buffer)
      const bg=pixels[0]
      let n=0
      for(const q of pixels)if(q!==bg)n++
      const el=document.querySelector('.motor .pane-body')
      return {filled:n/pixels.length,scroll:el.scrollHeight-el.clientHeight,overflow:el.scrollWidth-el.clientWidth,
        calls:rc.graphics.renderer.info.render.calls,triangles:rc.graphics.renderer.info.render.triangles}
    })
    metrics.push({key,...result})
    assert.ok(result.filled>.095&&result.overflow<3,key+JSON.stringify(result))
    if(full||key!=='importLux')await shot(key)
  }
  console.log(JSON.stringify(metrics))
  await p.selectOption('.motor select','importSedan')
  await hit('.motor-paint button:nth-child(3)')
  await hit('[data-spin="1"]')
  await next()
  await shot('side')
  await btn('call')
  const check=await p.evaluate(()=>{
    const g=rc
    g.step(1/30,{})
    g.graphics.draw(g,.016);g.ui.update()
    return [g.currentCar,g.car.model,g.car.color,g.car.owned,g.player.car,g.money,g.menu]
  })
  assert.deepEqual(check,['importSedan','importSedan',0x862629,true,null,2200,null])
  await open()
  await p.selectOption('.motor select','cab')
  await btn('call')
  assert.equal(await p.evaluate(()=>rc.car.cab),true)
  await p.evaluate(()=>{
    const g=rc
    g.load(false,{story:{money:23000}})
    for(let i=0;i<30&&g.dialogue;i++)g.advance(g.dialogue.choice?0:undefined)
    g.graphics.draw(g,.016);g.ui.update()
  })
  await open()
  await p.selectOption('.motor select','importExtra')
  await btn('call')
  await btn('cancel')
  assert.equal(await p.evaluate(()=>rc.money),23000)
  await btn('call')
  await btn('accept')
  assert.equal(await p.evaluate(()=>rc.money),7400)
  assert.equal(await p.evaluate(()=>rc.car.model),'importExtra')
  assert.deepEqual(failures,[])
  console.log('Garage OK',width,height)
}catch(e){console.error(e,failures);await shot('failed');process.exitCode=1}
finally{await b.close()}
