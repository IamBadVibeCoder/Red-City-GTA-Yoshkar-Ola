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
const out='../red-city-qa/hotels'
await mkdir(out,{recursive:true})
const name=out+'/'+(web?'wk':'ch')+w+'-'+key+'-'
const shot=async label=>{await p.screenshot({path:name+label+'.jpg',quality:90})}
const frame=async (n)=>p.evaluate(n=>rc.advanceQA(n),n)
const press=(pad,key)=>touch?p.locator(pad).tap():p.keyboard.press(key)
try{
  if(process.env.ACTORS)await p.route('**/actors-v*.json',r=>r.fulfill({path:process.env.ACTORS,contentType:'application/json'}))
  await p.addInitScript(q=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:q,auto:false,audio:false})),touch?0:1)
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#story')
  await p.evaluate(key=>{
    const g=window.rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    const d=g.world.doors[key],t=d.tenants.find(t=>['hotel','guest_house','motel'].includes(t.type))
    if(!t)throw Error('Missing hotel')
    const at={x:d.x+1.57*d.nx,z:d.z+1.57*d.nz,yaw:0}
    g.load(true,{explore:{location:at,minutes:1290,hp:27}})
    g.life.reset()
    g.fixtures.refresh(g.player)
    g.graphics.terrain.update(g.player,0,g.weather.wet,true)
    g.graphics.landmarks.update(g.player,g.minutes,g.t)
    g.graphics.draw(g,1/30)
    g.enter(d,t)
    g.input.layout()
    g.advanceQA=id=>{
      if(id){
        const room=g.room
        const point=room.suite?.[id]||room[id]
        Object.assign(g.player,{x:point.x,z:point.z,yaw:point.yaw||0})
        g.cameraYaw=g.player.yaw
      }
      for(let i=0;i<2;i++){
        g.step(1/30,{})
        g.graphics.draw(g,1/30)
      }
      g.ui.update()
      return {id:g.interaction?.[1],name:g.tenant?.name,cash:g.money,water:g.inventory['Вода'],hp:g.player.hp,
        minutes:g.minutes,day:g.day,label:g.room?.suite?.label,level:g.room?.profile?.windowRise,glass:g.room?.glass?.uGlass.value.w,
        error:g.graphics.renderer.getContext().getError(),calls:g.graphics.renderer.info.render.calls,
        triangles:g.graphics.renderer.info.render.triangles}
    }
    g.advanceQA('counter')
  },key)
  const act=()=>press('[data-pad=act]','e')
  await act()
  await p.locator('[data-btn=buy]').waitFor()
  await shot('desk')
  if(touch)await p.locator('[data-btn=buy]').tap()
  if(!touch)await p.locator('[data-btn=buy]').click()
  const check=await frame()
  console.log('entry',check)
  assert.ok(check.label&&check.cash===1470&&check.hp===27&&!check.error)
  await shot('entry')
  const drink=await frame('pickup')
  assert.equal(drink.id,'water')
  await act();assert.equal((await frame()).water,1)
  await shot('bottle')
  assert.equal((await frame('bed')).id,'rest')
  await act()
  await p.locator('.wakeup').waitFor()
  await press('[data-btn=earlier]','ArrowLeft')
  assert.ok((await p.locator('[data-btn=sleep]').innerText()).includes('6 ч'))
  await shot('alarm')
  await press('[data-btn=sleep]','Enter')
  const after=await frame()
  assert.equal(after.day,1)
  assert.equal(Math.floor(after.minutes),210)
  assert.equal(after.hp,100)
  assert.equal(after.water,1)
  await shot('night')
  await act()
  await p.locator('.wakeup').waitFor()
  await press('[data-btn=sleep]','Enter')
  const morning=await frame('start')
  assert.equal(Math.floor(morning.minutes),630)
  assert.equal(morning.error,0)
  await shot('morning')
  const saved=await p.evaluate(()=>{
    rc.save()
    rc.load(true,structuredClone(rc.runs))
    return rc.advanceQA(null)
  })
  console.log('woke',morning,'restored',saved)
  assert.equal(saved.cash,1470)
  assert.equal(saved.water,1)
  assert.equal(saved.label,morning.label)
  assert.equal(saved.error,0)
  await shot('restored')
  assert.equal((await frame('exit')).id,'exit')
  await act()
  assert.equal((await frame()).label,undefined)
  await shot('return')
  assert.deepEqual(failures,[])
}finally{await b.close()}
