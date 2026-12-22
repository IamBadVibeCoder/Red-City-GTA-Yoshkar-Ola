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
  const testColor=async(sel,color)=>p.locator(sel).evaluate((q,rgb)=>{
    const ctx=q.getContext('2d')
    const data=ctx.getImageData(0,0,q.width,q.height).data
    let matches=0
    for(let i=0;i<data.length;i+=4)if(rgb.every((v,n)=>Math.abs(data[i+n]-v)<4))matches++
    return matches
  },color)
  const place=async id=>p.evaluate(async id=>{
    const d=rc.world.doors[id]
    const {x,z,nx,nz}=d
    rc.travel({x:x+nx*53,z:z+nz*53,yaw:Math.atan2(-nx,nz)})
    rc.ui.radarAt=rc.ui.mapView.lastRadar=0
    for(let i=0;i<3;i++)await advance(.1)
    return {x,z}
  },id)
  const pt=await place(213)
  const purple=[199,156,255]
  const mini=await testColor('#radar canvas',purple)
  await save('mini')
  assert.ok(mini>8,'no parcel icon on radar '+mini)
  await open()
  await save('full')
  const named=await testColor('.rc-atlas canvas',purple)
  assert.ok(named>40,'no parcel icon on district map '+named)
  await press(p.locator('.rc-categories button').filter({hasText:'ПВЗ'}))
  await save('parcels')
  const dot=await p.locator('.rc-atlas canvas').evaluate((q,pt)=>{
    const {x,z}=rc.player,r=q.getBoundingClientRect()
    return [r.left+q.clientWidth*.5+(pt.x-x)*.8,r.top+q.clientHeight*.5+(pt.z-z)*.8]
  },pt)
  if(desk)await p.mouse.click(...dot)
  else await p.touchscreen.tap(...dot)
  await save('parcel')
  assert.equal(await p.locator('.rc-picked h2').textContent(),'Вайлдберриз')
  await tap('[data-action=route]')
  assert.equal(await p.evaluate(()=>rc.pin.label),'Вайлдберриз')
  await place(9)
  await open()
  await p.locator('.rc-atlas input').fill('Вита Экспресс')
  await press(p.locator('[data-item]').filter({hasText:'Вита Экспресс'}).first())
  await save('shared')
  await press(p.locator('[data-tenant]').filter({hasText:'Йола-маркет'}))
  await tap('[data-action=route]')
  assert.equal(await p.evaluate(()=>rc.pin.label),'Йола-маркет')
  console.log({mini,named})
  assert.deepEqual(issues,[])
}finally{
  if(issues.length)console.error(issues)
  await browser.close()
}
