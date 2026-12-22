import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const w=+(process.env.WIDTH||844),h=+(process.env.HEIGHT||390),wk=process.env.WEBKIT,desk=!!process.env.DESK
const folder=(process.env.QA_DIR||'../red-city-qa/rolling19/rail-map')+'/'+(wk?'wk':'ch')+w
const browser=wk?await webkit.launch({executablePath:wk}):await chromium.launch({
  executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await browser.newPage({viewport:{width:w,height:h},isMobile:!desk,hasTouch:!desk})
const issues=[]
p.setDefaultTimeout(58000)
p.on('pageerror',e=>{issues.push(e.stack?.slice(0,480)||String(e));console.log(issues.at(-1))})
p.on('console',e=>{if(e.type()==='error')issues.push(e.text().slice(-270))})
const press=loc=>desk?loc.click():loc.tap()
const tap=sel=>press(p.locator(sel))
const save=async name=>{
  await p.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res))))
  await p.screenshot({path:folder+'/'+name+'.jpg',quality:94})
}
const open=async()=>{
  if(desk)await p.keyboard.press('m')
  else await tap('#radar')
  await p.locator('.rc-atlas').waitFor({timeout:8000})
}
try{
  await mkdir(folder,{recursive:true})
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,audio:false,auto:false})))
  await p.goto(process.env.QA_URL||'http://127.0.0.1:5187/')
  await p.waitForSelector('#free')
  await p.evaluate(()=>{
    const g=window.rc,real=g.frame
    g.frame=ts=>{
      if(!document.getElementById('splash').hidden){g.last=ts-1000/30;real(ts)}
      else window.ready=true
    }
    window.advance=async seconds=>{
      for(let j=0;j<Math.round(seconds*30);j++)g.step(1/30,g.input.read())
      g.graphics.draw(g,1/30);g.ui.update()
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    }
  })
  await tap('#free')
  await p.waitForFunction(()=>window.ready)
  await p.evaluate(async()=>{rc.load(true,{explore:{}});rc.input.layout();await advance(.1)})
  await open()
  await press(p.locator('.rc-categories button').filter({hasText:'Поезда'}))
  assert.equal(await p.locator('[data-item]').count(),8)
  await save('line')
  await press(p.locator('[data-item]').filter({hasText:'путь 2'}))
  await save('trip')
  await tap('[data-action=travel]')
  const prompt=await p.evaluate(async()=>{await advance(.2);await advance(.3);return rc.interaction?.slice(0,2)})
  console.log(prompt)
  assert.equal(prompt[1],'waitRail')
  await save('platform')
  if(desk)await p.keyboard.press('e')
  else await tap('[data-pad=act]')
  await p.waitForSelector('[data-rail-direction]')
  await save('time')
  await tap('[data-rail-direction="1"]')
  const board=await p.evaluate(async()=>{
    const g=window.rc
    for(let i=0;i<1800&&!g.rideTarget;i++)g.step(1/30,g.input.read())
    await advance(.09);await advance(.05)
    return g.rideTarget?.label
  })
  assert.match(board,/75/)
  await p.waitForFunction(()=>!rc.canvas.getAnimations().length)
  await save('train')
  if(desk)await p.keyboard.press('f')
  else await tap('[data-pad=act]')
  await p.evaluate(async()=>{await advance(1.95);await advance(.17)})
  assert.equal(await p.evaluate(()=>rc.player.rail?.mode),'passenger')
  await save('paid')
  await open()
  await save('town')
  await tap('.rc-controls [data-action=all]')
  await save('regional')
  assert.equal(await p.locator('[data-action=travel]').count(),0)
  await tap('[data-action=close]')
  assert.deepEqual(issues,[])
  console.log('ok',w,h)
}finally{
  if(issues.length)console.error(issues)
  await browser.close()
}
