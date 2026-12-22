import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const w=Number(process.env.WIDTH||844),h=Number(process.env.HEIGHT||390)
const touch=!process.argv.includes('pc')
const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch})
const failures=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>{failures.push(e.message);console.error(e.stack)})
p.on('console',e=>{if(e.type()==='error')failures.push(e.text().slice(-270))})
const shot=async label=>{await p.screenshot({path:'../red-city-qa/pool/route-'+w+'-'+label+'.jpg',quality:90})}
const center=async id=>{const box=await p.locator('[data-pad='+id+']').boundingBox();assert.ok(box,id);return {x:box.x+box.width/2,y:box.y+box.height/2}}
const frame=async (n,render=false)=>p.evaluate(([n,render])=>rc.advanceQA(n,render),[n,render])
try{
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:true})))
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#story')
  const session=await p.context().newCDPSession(p)
  const fingers=(type,points=[])=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points.map((a,i)=>({...a,id:i+1}))})
  await p.evaluate(async()=>{
    const {swimDepth}=await import('/src/geo/water.js')
    const g=window.rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    const location={x:1139.67,z:1622.13,yaw:-.0698}
    g.sound.unlock()
    g.load(true,{explore:{location}})
    g.cameraYaw=location.yaw;g.pitch=.197
    g.graphics.terrain.update(g.player,g.t,g.weather.wet,true)
    g.advanceQA=(n,render)=>{
      for(let i=0;i<n&&!g.menu;i++)g.step(1/30,g.input.read())
      if(render)g.graphics.draw(g,1/30)
      g.ui.update()
      const a=g.player
      return {swimming:!!a.swimming,depth:a.swimDepth,speed:a.speed,crawl:a.crawl,
        armed:!!a.armed,hasAttack:!document.querySelector('[data-pad=fire]').hidden,
        savedWaves:g.sound.water?.filter(Boolean).length,ground:a.ground,x:a.x,z:a.z,wet:g.world.wet(a.x,a.z),
        err:g.graphics.renderer.getContext().getError()}
    }
    g.advanceQA(0,true)
    g.input.layout()
  })
  let active=false
  const move=async(direction=0,run=true)=>{
    if(touch){
      if(active)await fingers('touchEnd')
      active=!!direction
      if(direction){
        const o=await center('stick')
        await fingers('touchStart',[o])
        await fingers('touchMove',[{x:o.x,y:o.y-(run?48:19)*direction}])
      }
    }else{
      for(const key of ['w','s','Shift'])await p.keyboard.up(key)
      if(direction){if(run)await p.keyboard.down('Shift');await p.keyboard.down(direction>0?'w':'s')}
    }
  }
  async function step(n,name){
    const r=await frame(n,true)
    assert.equal(r.err,0)
    console.log(name,r)
    await shot(name)
    return r
  }
  await move(1)
  await step(33,'shore')
  const a=await step(33,'wade')
  const b1=await step(134,'crawl')
  assert.ok(a.swimming&&b1.swimming&&b1.depth>1.3&&b1.crawl>.91&&b1.speed>2.2&&!b1.armed)
  if(touch)assert.ok(!b1.hasAttack)
  assert.ok(b1.savedWaves===4)
  await move()
  const idle=await step(55,'stop')
  assert.ok(idle.speed<.12&&idle.swimming)
  await p.evaluate(()=>{rc.save();rc.load(true,structuredClone(rc.runs));rc.cameraYaw=rc.player.yaw=-.0698})
  const restored=await step(1,'restored')
  assert.ok(Math.hypot(restored.x-idle.x,restored.z-idle.z)<.03&&restored.depth>1.3)
  await move(-1)
  const dry=await step(306,'bank')
  await move()
  assert.ok(!dry.swimming&&!dry.wet&&Math.abs(dry.ground)<.02)
  assert.deepEqual(failures,[])
}finally{await b.close()}
