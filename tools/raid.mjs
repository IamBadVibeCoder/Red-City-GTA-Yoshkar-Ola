import {pointDemand} from './point-demand.mjs'
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const touch=!process.argv.includes('pc')
const width=+(process.env.WIDTH||(touch?667:1152)),height=+(process.env.HEIGHT||(touch?375:648))
const wk=process.env.WEBKIT
const b=wk?await webkit.launch({executablePath:wk}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
const failures=[],out=process.env.QA_DIR||'../red-city-qa/venues'
mkdirSync(out,{recursive:true})
p.setDefaultTimeout(48000)
p.on('pageerror',e=>{failures.push(e.message);console.error(e.message)})
p.on('console',m=>{if(m.type()==='error')failures.push(m.text().slice(-110))})
const shot=name=>p.screenshot({path:out+'/raid-'+(wk?'wk':'ch')+width+'-'+name+'.jpg',quality:90})
const press=loc=>touch?loc.tap():loc.click()
const act=()=>touch?press(p.locator('#prompt button')):p.keyboard.press('e')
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
    g.equip(1)
    const door=g.world.doors.find(d=>d.tenants.some(t=>t.name==='Эссен'))
    Object.assign(g.player,{x:door.x+door.nx,z:door.z+door.nz})
    g.enter(door,door.tenants.find(t=>t.name==='Эссен'))
    const kiosk=g.room.portals[0]
    Object.assign(g.player,{x:kiosk.x,z:kiosk.z-1.144})
    g.refresh()
  })
  await shot('approach')
  const report=()=>p.evaluate(()=>[rc.interaction?.slice(0,2),rc.menu,rc.suspended.size,document.querySelectorAll('button[data-btn^=unit]').length,document.getElementById('dialogs').innerText.slice(0,96)])
  console.log('before action',await report())
  await act()
  console.log('after action',await report())
  const dest=p.locator('button[data-btn^=unit]').filter({hasText:'Перекрёсток'}).first()
  await dest.waitFor({state:'attached',timeout:3300})
  assert.ok(await p.locator('button[data-btn^=unit]').count()>=65)
  await shot('directory')
  await press(dest)
  assert.equal(await p.evaluate(()=>{rc.refresh();return rc.tenant.name}),'Перекрёсток')
  await p.evaluate(()=>{Object.assign(rc.player,rc.room.counter);rc.step(.058,{});rc.refresh()})
  await act()
  await p.waitForSelector('[data-close]')
  await shot('counter')
  const before=await p.evaluate(()=>rc.money)
  await pointDemand(p,touch,shot)
  assert.ok(await p.evaluate(()=>{
    for(let i=0;i<34;i++)rc.step(1/30,{})
    rc.refresh()
    return rc.room?.clerk.handsUp>.47&&rc.raid&&rc.money>0
  }))
  await shot('alarm')
  const after=await p.evaluate(()=>{
    for(let i=0;i<170&&rc.raid;i++)rc.step(1/30,{})
    rc.refresh()
    return {cash:rc.money,wanted:rc.life.wanted,inside:!!rc.room,lobby:!!rc.lobby}
  })
  assert.ok(after.cash>before&&after.wanted===2&&!after.inside&&!after.lobby)
  await shot('outside')
  assert.deepEqual(failures,[])
  console.log({touch,width,height,before,...after})
}finally{await b.close()}
