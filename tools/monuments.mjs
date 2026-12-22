import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const w=+(process.env.WIDTH||844),h=+(process.env.HEIGHT||390),wk=process.env.WEBKIT,desk=!!process.env.DESK
const folder=(process.env.QA_DIR||'../red-city-qa/shops20/first')+'/'+(wk?'wk':'ch')+w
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
  const interact=()=>desk?p.keyboard.press('e'):tap('#prompt button')
  const redraw=()=>p.evaluate(async()=>{for(let i=0;i<3;i++)await advance(.1)})
  await p.evaluate(async()=>{
    const d=rc.world.doors[213]
    rc.day=0;rc.minutes=1417
    rc.travel({x:d.x+d.nx,z:d.z+d.nz,yaw:Math.atan2(-d.nx,d.nz)})
    await advance(.1)
  })
  await redraw()
  const visit=await p.evaluate(()=>rc.interaction?.slice(0,2))
  console.log(visit)
  assert.match(visit[0],/Откроется/)
  await save('shutter')
  await interact()
  await save('closed')
  await tap('[data-btn=stayHere]')
  assert.equal(await p.evaluate(()=>rc.day),0)
  await interact()
  await tap('[data-btn=untilOpen]')
  await p.waitForFunction(()=>rc.room!=null)
  await redraw()
  const inside=await p.evaluate(()=>[rc.tenant.name,rc.day,Math.floor(rc.minutes),rc.life.day])
  console.log(inside)
  assert.deepEqual(inside,['Вайлдберриз',1,480,1])
  await save('morning')
  await p.evaluate(()=>rc.leave(true))
  for(const id of ['n11991725136','gate','n1897843716']){
    const name=await p.evaluate(async id=>{
      const {monuments,monumentTarget}=await import('/src/geo/monuments.js')
      const card=monuments(rc.world).find(c=>c.id===id)
      rc.travel(monumentTarget(rc.world,card))
      await advance(.1)
      return card.name
    },id)
    await redraw()
    const nearby=await p.evaluate(()=>rc.interaction?.slice(0,2))
    console.log(id,name,nearby)
    assert.equal(nearby?.[1],'monument')
    await save(id+'-street')
    await interact()
    assert.ok((await p.locator('.rc-history p').innerText()).length>60)
    const source=await p.locator('.rc-history a').getAttribute('href')
    assert.match(source,/^https?:\/\//)
    await save(id+'-read')
    await tap('[data-btn=onMap]')
    await save(id+'-map')
    await tap('[data-action=history]')
    assert.equal(await p.locator('.rc-history a').getAttribute('href'),source)
    await tap('.pane [data-close]')
  }
  assert.deepEqual(issues,[])
}finally{
  if(issues.length)console.error(issues)
  await browser.close()
}
