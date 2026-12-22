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
  await p.evaluate(async()=>{
    for(let i=0;i<3;i++){
      await new Promise(requestAnimationFrame)
      rc.graphics.draw(rc,0)
      rc.graphics.renderer.getContext().finish()
    }
  })
  await p.screenshot({path:folder+'/'+name+'.jpg',quality:94})
}
try{
  await mkdir(folder,{recursive:true})
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,audio:true,auto:false})))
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
  const result=await p.evaluate(async()=>{
    const g=rc,v=g.graphics,p=g.player
    const {shoeSurface}=await import('/src/footfall.js')
    window.walk=async(speed,steps)=>{
      const marks=[]
      p.speed=speed
      for(let i=0;i<steps;i++){
        const dt=1/30
        p.x+=dt*speed*Math.sin(p.yaw)
        p.z-=dt*speed*Math.cos(p.yaw)
        g.t+=dt
        v.steps.update(g)
        const before=v.steps.next
        v.sync(g,dt)
        const n=v.playerModels.get(p)?.userData
        if(n?.strike){
          const q=v.steps.batch.geometry.attributes.position
          const j=4*before
          marks.push([i,n.strike,before!==v.steps.next,+(q.getX(j)+q.getX(j+2)).toFixed(3)/2,
             +(q.getZ(j)+q.getZ(j+2)).toFixed(3)/2])
          if(g.sound.ctx)g.sound.heroStep=0
        }
      }
      v.draw(g,1/30)
      return marks
    }
    p.yaw=.356
    g.cameraYaw=p.yaw
    g.pitch=.329
    g.weather={...g.weather,rain:.23,wet:1}
    g.life.people.length=0
    const ground=shoeSurface(g,p,p.x,p.z)
    const marks=await walk(1.532,109)
    return {ground,marks,audio:g.sound.ctx?.state,sounds:[...g.sound.steps?.keys()||[]],count:v.steps.count}
  })
  console.log(result)
  await save('wet')
  await p.evaluate(()=>{
    rc.firstPerson=true
    rc.cameraYaw=rc.player.yaw+Math.PI
    rc.pitch=.819
    rc.graphics.draw(rc,0)
  })
  await save('pattern')
  await p.evaluate(()=>{rc.firstPerson=false;rc.cameraYaw=rc.player.yaw;rc.pitch=.24})
  assert.ok(result.count>=6)
  assert.ok(result.sounds.some(s=>s.startsWith('wet')))
  const back=await p.evaluate(()=>walk(-1.68,85))
  console.log('back',back)
  assert.ok(back.filter(m=>m[2]).length>=4)
  const gone=await p.evaluate(async()=>{
    rc.t+=6
    await walk(0,8)
    return [rc.graphics.steps.batch.visible,rc.graphics.renderer.getContext().getError()]
  })
  assert.deepEqual(gone,[false,0])
  await save('dry')
  const shop=await p.evaluate(async()=>{
    const g=rc,d=g.world.doors[213]
    g.minutes=913
    g.travel({x:d.x+d.nx,z:d.z+d.nz,yaw:Math.atan2(-d.nx,d.nz)})
    g.enter(d,d.tenants[0])
    g.sound.heroStep=0
    await walk(.946,35)
    return [g.graphics.steps.batch.visible,[...g.sound.steps.keys()]]
  })
  console.log(shop)
  assert.equal(shop[0],false)
  assert.ok(shop[1].some(s=>s.startsWith('tile')))
  assert.deepEqual(issues,[])
}catch(e){console.log(issues);throw e}
finally{await browser.close()}
