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
const shot=name=>p.screenshot({path:out+'/exits-'+(wk?'wk':'ch')+width+'-'+name+'.jpg',quality:90})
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
    g.travel(g.world.doors[7466])
    g.refresh()
  })
  for(const [from,to] of [[7466,7468],[7468,7466]]){
    const sample=await p.evaluate(from=>{
      const g=window.rc,d=g.world.doors[from]
      Object.assign(g.player,{x:d.x+.87*d.nx,z:d.z+.87*d.nz})
      g.player.ground=g.world.floor(g.player.x,g.player.z,0)
      g.refresh()
      return g.interaction?.[2]?.id
    },from)
    assert.equal(sample,from)
    await act()
    assert.equal(await p.evaluate(()=>rc.room?.door.id),7466)
    await p.evaluate(from=>{
      Object.assign(rc.player,from===7466?rc.room.exit:rc.room.counter)
      rc.refresh()
    },from)
    await act()
    if(from===7468)await press(p.locator('[data-btn=leave]'))
    await p.waitForSelector('[data-btn=exit1]')
    const title=await p.locator('[data-btn=exit1] span').innerText()
    assert.ok(title.toLowerCase().includes(from===7466?'набережн':'эшкинин'),title)
    await shot('from-'+from)
    await press(p.locator('[data-btn=exit1]'))
    const actual=await p.evaluate(to=>{
      const d=rc.world.doors[to]
      rc.refresh()
      return {out:!rc.room,delta:Math.hypot(d.x-rc.player.x,d.z-rc.player.z)}
    },to)
    console.log(from,to,title,actual)
    assert.ok(actual.out&&actual.delta<3.6)
  }
  assert.deepEqual(failures,[])
}finally{await b.close()}
