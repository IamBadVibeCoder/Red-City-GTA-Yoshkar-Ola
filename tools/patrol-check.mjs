import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'

const touch=!process.argv.includes('pc')
const width=+(process.env.WIDTH||(touch?568:1152)),height=+(process.env.HEIGHT||(touch?320:648))
const wk=process.env.WEBKIT
const b=wk?await webkit.launch({executablePath:wk}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
const failures=[],out=process.env.QA_DIR||'../red-city-qa/dispatch'
mkdirSync(out,{recursive:true})
p.setDefaultTimeout(28000)
p.on('pageerror',e=>{failures.push(e.message);console.error(e.message)})
p.on('console',m=>{if(m.type()==='error')failures.push(m.text().slice(-110))})
const shot=async name=>{
  if(wk){
    await p.evaluate(async()=>{
      // The WebKit compositor presents an earlier backbuffer when a
      // screenshot is taken before the software GL queue has drained.
      if(!rc.paused){
        rc.graphics.draw(rc,1/30)
        rc.graphics.renderer.getContext().finish()
      }
      for(let i=0;i<3;i++)await new Promise(resolve=>requestAnimationFrame(resolve))
    })
    await p.waitForTimeout(340)
  }
  return p.screenshot({path:out+'/inspection-'+(wk?'wk':'ch')+width+'-'+name+'.jpg',quality:90})
}
const press=loc=>touch?loc.tap():loc.click()
const loc=s=>p.locator(s)
const click=s=>press(loc(s))
const phone=()=>touch?click('#openPhone'):p.keyboard.press('t')
try{
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false})))
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#free')
  const phases=await p.evaluate(async()=>{
    const {inspectCar}=await import('/tools/inspect-car.mjs')
    const g=window.rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    const stages=inspectCar(g)
    for(let i=0;i<42;i++)g.step(1/30,{})
    g.input.layout();g.ui.update()
    g.graphics.draw(g,.08)
    g.graphics.draw(g,.13)
    g.graphics.draw(g,.13)
    return stages
  })
  assert.deepEqual(phases,['stop','approach','offer'])
  const drop=await p.evaluate(()=>{
    const button=document.querySelector('#prompt button')
    const b=button.getBoundingClientRect()
    const hit=document.elementFromPoint(b.x+b.width*.5,b.y+b.height*.5)?.closest('button')
    const visible=e=>e.getBoundingClientRect().width>0
    const overlaps=[...document.querySelectorAll('#hud button,#speed,#subtitle,#mission,#deadline')].filter(o=>{
      if(!visible(o)||o===button)return false
      const r=o.getBoundingClientRect()
      return r.left<b.right-1&&r.right>b.left+1&&r.top<b.bottom-1&&r.bottom>b.top+1
    })
    return {visible:visible(button),correct:hit===button,overlaps:overlaps.map(o=>o.id||o.dataset.pad),message:button.innerText}
  })
  console.log(drop)
  await shot('papers')
  assert.ok(drop.visible)
  if(touch)assert.ok(drop.correct)
  assert.deepEqual(drop.overlaps,[])
  assert.match(drop.message,/80/)
  if(process.env.CABIN){
    await p.evaluate(()=>{
      rc.vehicleView='inside';rc.cameraYaw=rc.player.yaw;rc.pitch=.118
      for(let i=0;i<54;i++)rc.step(1/30,{})
      rc.graphics.draw(rc,1/30)
    })
    assert.ok(await p.evaluate(()=>rc.graphics.cabin===rc.player.car))
    await shot('driver')
  }
  if(touch)await click('#prompt [data-pad=act]')
  else await p.keyboard.press('e')
  assert.equal(await p.evaluate(()=>rc.life.inspection.phase),'check')
  const status=await p.evaluate(()=>{
    const g=rc
    for(let i=0;i<94;i++)g.step(1/30,{})
    g.load(true,JSON.parse(JSON.stringify(g.runs)))
    g.input.layout();g.ui.update()
    return [g.money,g.fines.length,!!g.life.inspection,g.life.wanted,g.canTravel]
  })
  assert.deepEqual(status,[2120,1,false,0,true])
  await phone()
  if(await p.locator('[data-btn=services]').count())await p.locator('[data-btn=services]').click()
  await click('[data-btn=app5]')
  const text=await loc('body').innerText()
  assert.match(text,/Квитанции патруля/)
  assert.match(text,/Повреждена остановка/)
  await shot('bank')
  assert.deepEqual(failures,[])
  console.log('passed',width,height)
}finally{await b.close()}
