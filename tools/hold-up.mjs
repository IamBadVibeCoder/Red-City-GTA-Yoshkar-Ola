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
    g.branch=(type)=>{
      g.life.dismiss()
      const d=g.world.doors.find(d=>d.id%3===1&&d.tenants.some(t=>t.type===type))
      Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz})
      g.enter(d,d.tenants.find(t=>t.type===type))
      Object.assign(g.player,g.room.counter)
      g.refresh()
    }
    g.walk=(frames,keys={})=>{
      for(let i=0;i<frames&&g.raid;i++)g.step(1/30,keys)
      g.refresh()
    }
    g.branch('bank')
  })
  const rob=async()=>{
    await act()
    await p.waitForSelector('[data-close]')
    await pointDemand(p,touch,shot)
  }
  await rob()
  await p.evaluate(()=>rc.walk(30))
  await p.waitForSelector('#prompt button')
  assert.equal(await p.evaluate(()=>rc.raid.guards.length),2)
  await shot('guard')
  for(let i=0;i<2;i++){
    await act()
    await p.evaluate(()=>rc.walk(53))
  }
  await shot('quiet')
  const bank=await p.evaluate(()=>{
    rc.walk(140)
    return {cash:rc.money,wanted:rc.life.wanted,inside:!!rc.room}
  })
  console.log({touch,width,height,bank})
  assert.deepEqual(bank,{cash:10100,wanted:3,inside:false})
  await p.evaluate(()=>rc.branch('pawnbroker'))
  await rob()
  await p.evaluate(()=>rc.walk(15,{side:1,forward:-.73}))
  await p.waitForSelector('#prompt button')
  await shot('cabinet')
  await act()
  assert.equal(await p.evaluate(()=>{rc.walk(108);return rc.raid?.taken}),1)
  await shot('broken')
  if(touch)await press(p.locator('#raidLeave'))
  else await p.keyboard.press('f')
  const pawn=await p.evaluate(()=>({cash:rc.money,wanted:rc.life.wanted,inside:!!rc.room}))
  console.log({pawn})
  assert.ok(pawn.cash>10100&&pawn.cash<14550&&pawn.wanted===2&&!pawn.inside)
  assert.deepEqual(failures,[])
}finally{await b.close()}
