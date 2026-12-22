import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT
const urban=process.argv.includes("--city")
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const width=+(process.env.WIDTH||844),height=+(process.env.HEIGHT||390)
const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true})
const failures=[]
p.on('pageerror',e=>failures.push(e.stack))
p.on('console',e=>{if(e.type()==='error')failures.push(e.text().slice(-800))})
const shot=async label=>{
  // The simulator above advances many ticks in one JS task. Present
  // a complete frame at a natural animation boundary before reading it.
  await p.evaluate(async()=>{
    for(let i=0;i<3;i++){
      await new Promise(requestAnimationFrame)
      paint()
      rc.graphics.renderer.getContext().finish()
    }
    await new Promise(requestAnimationFrame)
  })
  await p.waitForTimeout(340)
  return p.screenshot({path:'../red-city-qa/bus-'+(urban?'city-':'')+(web?'wk':'ch')+width+'-'+label+'.jpg',quality:94})
}
p.setDefaultTimeout(75000)
try{
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false})))
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#free')
  const near=await p.evaluate(urban=>{
    const g=window.rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    const location={...(urban?{name:'Семейная',x:-1659.15,z:-1762.61}:g.world.stops[1]),yaw:1.55}
    g.load(true,{explore:{location}})
    let i=0
    while(!g.life.nearTransit(g.player)&&i++<1100)g.step(1/30,{})
    window.paint=()=>{
      g.graphics.draw(g,1/30)
      g.ui.update()
    }
    paint();g.input.layout()
    return [i,location.name,g.interaction?.[1],g.money,g.interaction?.[0]]
  },urban)
  console.log(near)
  assert.equal(near[2],'bus')
  if(urban)assert.match(near[4],/^Автобус 2А/)
  await p.locator('[data-pad=act]').tap()
  await p.evaluate(()=>paint())
  await p.locator('#carView').tap()
  const ride=await p.evaluate(()=>{
    let i=0
    while(Math.abs(rc.player.speed)<3&&i++<520)rc.step(1/30,{})
    paint()
    const {passenger:c}=rc.player
    const rect=document.querySelector('#mission').getBoundingClientRect()
    return {t:i,view:rc.inCabin&&c===rc.graphics.cabin,src:c.routeNumber,next:c.next.name,ride:rc.money,speed:c.speed,
      clear:rect.top>innerHeight*.224||rect.right<innerWidth*.285}
  })
  console.log(ride)
  await shot('aboard')
  assert.ok((await p.locator('#mission').innerText()).includes(ride.next))
  assert.ok(ride.view&&ride.ride===near[3]-40&&ride.speed>2.99&&ride.clear)
  await p.locator('[data-pad=car]').tap()
  assert.equal(await p.evaluate(()=>!!rc.player.passenger),true)
  const journey=await p.evaluate(()=>{
    const c=rc.player.passenger
    const x=c.x,z=c.z
    let i=0
    while(!c.doorsOpen&&i++<4500)rc.step(1/30,{})
    paint()
    return [i,Math.hypot(c.x-x,c.z-z),c.doorsOpen,rc.interaction?.[1]]
  })
  console.log(journey)
  assert.ok(journey[2]&&journey[3]==='bus'&&journey[1]>40)
  await p.locator('[data-pad=act]').tap()
  const out=await p.evaluate(()=>{
    paint()
    const p=rc.player
    return !p.passenger&&!rc.world.blocked(p.x,p.z,.33)&&!rc.graphics.cabin
  })
  assert.ok(out)
  await shot('exit')
  assert.deepEqual(failures,[])
  console.log('ok',width,height)
}catch(e){console.error(e,failures);await shot('failed');process.exitCode=1}
finally{await b.close()}
