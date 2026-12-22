import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
const w=Number(process.env.WIDTH||844),h=Number(process.env.HEIGHT||390)
const key=Number(process.env.HOTEL||2166)
const touch=!process.argv.includes('pc'),web=process.env.WEBKIT
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch})
const failures=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>{failures.push(e.message);console.error(e.stack)})
p.on('console',e=>{if(e.type()==='error')failures.push(e.text().slice(-270))})
const out='../red-city-qa/matinee'
await mkdir(out,{recursive:true})
const name=out+'/'+(web?'wk':'ch')+w+'-'+key+'-'
const shot=async label=>{
  if(web)await p.evaluate(async()=>{
    await new Promise(requestAnimationFrame)
    rc.graphics.draw(rc,0)
    await new Promise(requestAnimationFrame)
  })
  await p.screenshot({path:name+label+'.jpg',quality:90})
}
const act=()=>touch?p.locator('[data-pad=act]').tap():p.keyboard.press('e')
const click=selector=>touch?p.locator(selector).tap():p.locator(selector).click()
const advance=steps=>p.evaluate(n=>rc.advanceQA(n),steps)
try{
  await p.addInitScript(q=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:q,auto:false,audio:true,music:true,voice:false})),touch?0:1)
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#story')
  await p.evaluate(key=>{
    const g=window.rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    const d=g.world.doors[key],t=d.tenants.find(t=>t.type==='cinema')
    const at={x:d.x+1.57*d.nx,z:d.z+1.57*d.nz,yaw:0}
    g.load(true,{explore:{location:at,minutes:1290,hp:31}})
    g.life.reset()
    g.enter(d,t)
    g.input.layout()
    Object.assign(g.player,g.room.counter)
    g.advanceQA=n=>{
      for(let i=0;i<n&&!g.paused;i++)g.step(1/30,{})
      g.graphics.draw(g,1/30)
      g.graphics.draw(g,1/30)
      g.ui.update()
      g.sound.tick(g)
      return {id:g.interaction?.[1],cash:g.money,hp:g.player.hp,show:g.room.screen.playing,remaining:g.room.screen.remaining,
        error:g.graphics.renderer.getContext().getError(),calls:g.graphics.renderer.info.render.calls,
        song:!!g.sound.cue,seconds:g.sound.cueBuffer?.buffer?.duration}
    }
    g.advanceQA(1)
    document.addEventListener('pointerdown',()=>g.sound.unlock(),{once:true})
  },key)
  const open=async()=>{
    await act()
    await p.locator('[data-btn=buy]').waitFor()
    await shot('desk')
    await click('[data-btn=buy]')
    const info=await advance(45)
    console.log(info)
    assert.ok(info.show&&info.cash===1860&&info.hp===31&&!info.error)
    await p.waitForFunction(()=>rc.sound.cueBuffer?.buffer||rc.sound.cueBuffer?.failed)
    const current=await advance(1)
    assert.ok(current.song)
    assert.ok(Math.abs(current.seconds-36)<.1)
    await shot('opening')
  }
  await open()
  await click('#pauseFilm')
  const pause=await advance(3)
  assert.ok(!pause.song)
  await click('[data-btn=resume]')
  const resumed=await advance(0)
  assert.ok(resumed.song&&pause.remaining===resumed.remaining)
  if(touch)await click('#leaveFilm')
  else await p.keyboard.press('e')
  const left=await advance(3)
  assert.ok(!left.song&&!left.show&&left.hp===31&&left.cash===1860)
  await open()
  for(const [label,n] of [['city',168],['woman',174],['cab',155],['dawn',234],['titles',237]]){
    const status=await advance(n)
    console.log(label,status.remaining,status.song)
    assert.ok(!status.error&&status.song&&status.show)
    await shot(label)
  }
  const done=await advance(70)
  console.log('done',done)
  assert.ok(!done.error&&!done.song&&!done.show&&done.hp===43&&done.cash===1860)
  await shot('done')
  assert.deepEqual(failures,[])
}finally{await b.close()}
