import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'

const wk=process.env.WEBKIT,desk=!!process.env.DESK
const quality=+process.env.QUALITY||0,width=+process.env.WIDTH||844,height=+process.env.HEIGHT||390
const folder=(process.env.QA_DIR||'../red-city-qa/rolling19/A')+'/'+(wk?'wk':'ch')+width
const stop=+(process.env.STOP??2),dir=+(process.env.DIR||1),clock=+(process.env.TIME||1034)
const browser=wk?await webkit.launch({executablePath:wk}):await chromium.launch({
  executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await browser.newPage({viewport:{width,height},isMobile:!desk,hasTouch:!desk})
const issues=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>issues.push(e.stack?.slice(0,480)||String(e)))
p.on('console',e=>{if(e.type()==='error')issues.push(e.text().slice(-270))})
const action=async (key,button)=>{
  if(desk)return p.keyboard.press(key)
  await p.locator(button==='eye'?'#carView':'[data-pad='+button+']').tap({timeout:8000})
}
const press=async (key,button,down)=>{
  if(desk)return down?p.keyboard.down(key):p.keyboard.up(key)
  const el=p.locator('[data-pad='+button+']')
  const rect=await el.boundingBox()
  assert.ok(rect,'Missing button '+button)
  await el.dispatchEvent(down?'pointerdown':'pointerup',{bubbles:true,cancelable:true,pointerType:'touch',
    pointerId:41,clientX:rect.x+rect.width/2,clientY:rect.y+rect.height/2,button:0,buttons:down?1:0})
}
const step=async(seconds,name)=>{
  let data=await p.evaluate(seconds=>advance(seconds),seconds)
  // WebKit can present the previous software-rendered WebGL canvas
  // alongside the latest DOM even after two animation callbacks.
  if(name&&wk)data=await p.evaluate(()=>advance(0))
  if(name){
    console.log(name,JSON.stringify(data))
    await p.screenshot({path:folder+'/'+name+'.jpg',quality:94})
  }
  assert.equal(data.error,0)
  return data
}
try{
  await mkdir(folder,{recursive:true})
  await p.addInitScript(quality=>localStorage.setItem('red-city-prefs',JSON.stringify({quality,audio:false,auto:false})),quality)
  await p.goto(process.env.QA_URL||'http://127.0.0.1:5187/')
  await p.waitForSelector('#free')
  await p.evaluate(()=>{
    const g=window.rc,real=g.frame
    g.frame=ts=>{
      if(!document.getElementById('splash').hidden){
        g.last=ts-1000/30
        real(ts)
      }else window.ready=true
    }
    window.advance=async seconds=>{
      for(let j=0;j<Math.round(seconds*30);j++)g.step(1/30,g.input.read())
      g.graphics.draw(g,1/30)
      g.ui.update()
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      if(document.getElementById('chapter').textContent.includes('undefined'))throw Error('Missing transit name')
      const {player:p}=g,t=p.rail?.train||window.train
      if(p.rail&&+document.querySelector('#speed span').textContent!==Math.round(t.speed*3.6))throw Error('Speed inconsistent')
      const pads={}
      for(const el of document.querySelectorAll('button[data-pad]')){
        if(!el.offsetHeight)continue
        const r=el.getBoundingClientRect()
        const target=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
        pads[el.dataset.pad]=[el.textContent,target?.closest('[data-pad]')===el]
      }
      const draw=g.graphics.film.stats,chairs={sent:0,full:0}
      for(const actor of g.graphics.trains.models){
        const s=actor.saloon
        if(!s?.room.visible)continue
        chairs.full+=s.seats.count*s.kit.meshes.seat.index.count/3
        if(s.seats.visible)chairs.sent+=s.seats.count*s.seats.geometry.index.count/3
      }
      return {passenger:g.rideTarget?.label,driver:g.driverTarget?.label,mode:p.rail?.mode,
        speed:+t.speed.toFixed(2),dir:t.dir,at:+t.at.toFixed(3),doors:t.doors,wanted:g.life.wanted,
        eye:g.inCabin,money:g.money,action:g.interaction?.[0],pads,tris:draw.triangles,
        calls:draw.calls,chairs,error:g.graphics.renderer.getContext().getError()}
    }
  })
  if(desk)await p.locator('#free').click()
  else await p.locator('#free').tap()
  await p.waitForFunction(()=>window.ready)
  await p.evaluate(async ({stop,dir,clock})=>{
    const g=window.rc
    const {restoreTrain}=await import('/src/life/trains.js')
    const stage=Math.max(0,stop)
    const slot=stop<0?0:1
    const station=g.life.trains[slot].route.stations[stage]
    const door=station.platforms[dir>0?0:2]
    const location={x:door.x+door.dx*.49,z:door.z+door.dz*.49,yaw:Math.atan2(-door.dx,door.dz)}
    g.load(true,{explore:{location,minutes:clock}})
    const t=window.train=g.life.trains[slot]
    if(!restoreTrain(t,{at:station.at,stage:slot?stage:dir>0?0:2,dir,speed:0,hold:21,pause:25,doors:1}))throw Error('Station fixture')
    t.riders=[3,8,2,7,10,9].map(variant=>({variant,hp:100}))
    Object.assign(g.player,location,{ground:door.ground})
    g.cameraYaw=location.yaw+.45;g.pitch=.181
    g.input.layout()
    for(let i=0;i<5;i++)await advance(0)
  },{stop,dir,clock})
  const start=await step(0,'edge')
  assert.ok(start.driver&&start.passenger)
  if(!desk)assert.ok(start.pads.car?.[1]&&start.pads.act?.[1])
  await action('f','act')
  assert.equal((await step(.84,'step')).mode,'boarding')
  const paid=await step(1,'paid')
  assert.ok(paid.mode==='passenger'&&!paid.wanted&&paid.money===start.money-(stop<0?40:75))
  await action('v','eye')
  assert.ok((await step(.033,'seat')).eye)
  await p.evaluate(()=>{rc.cameraYaw+=rc.player.rail.side*1.04;rc.lookAt=rc.t})
  await step(.04,'window')
  await action('g','car')
  const cab=await step(1.38,'cab')
  assert.ok(cab.mode==='driver'&&cab.wanted===2&&cab.money===paid.money)
  if(!desk)for(const button of ['left','right','gas','brake','handbrake'])assert.ok(cab.pads[button]?.[1],button)
  await press('w','gas',true)
  const rolling=await step(6.6,'rolling')
  await press('w','gas',false)
  assert.ok(rolling.speed>4&&rolling.doors===0)
  await action('r','right')
  assert.equal((await step(.04)).dir,dir)
  await action('v','eye')
  await step(2,'follow')
  await press('Space','handbrake',true)
  const stopped=await step(4,'brake')
  await press('Space','handbrake',false)
  assert.equal(stopped.speed,0)
  await action('r','right')
  const reversed=await step(.1,'reverse')
  assert.equal(reversed.dir,-dir)
  await action('v','eye')
  await step(.1,'other')
  await p.evaluate(()=>{rc.save();rc.load(true,rc.runs)})
  const restored=await step(.12,'save')
  assert.ok(restored.mode==='driver'&&restored.dir===-dir&&Math.abs(restored.at-reversed.at)<.04)
  await action('f','act')
  const out=await step(3,'leave')
  assert.ok(!out.mode)
  assert.deepEqual(issues,[])
}finally{
  if(issues.length)console.error(issues)
  await browser.close()
}
