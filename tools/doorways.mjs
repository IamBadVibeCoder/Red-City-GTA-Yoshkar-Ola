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
  const interact=()=>desk?p.keyboard.press('e'):tap('#prompt button')
  const redraw=()=>p.evaluate(async()=>{for(let i=0;i<3;i++)await advance(.1)})
  for(const [id,title,minutes] of [[7605,'Лента',917],[7607,'ReLab',1098],[5022,'Подъезд № 2',921]]){
    const first=await p.evaluate(async ({id,minutes})=>{
      const g=rc,d=g.world.doors[id]
      g.day=0;g.minutes=minutes
      g.travel({x:d.x+d.nx*1.092,z:d.z+d.nz*1.092,yaw:Math.atan2(-d.nx,d.nz)})
      g.firstPerson=true;g.pitch=.018
      await advance(.09)
      return [g.interaction?.[0],g.interaction?.[1],g.interaction?.[2]?.id,g.player.ground]
    },{id,minutes})
    console.log(id,first)
    assert.equal(first[2],id)
    assert.ok(first[0].includes(title))
    await redraw()
    await save(id+'-street')
    await interact()
    await p.waitForFunction(()=>rc.room!=null)
    await redraw()
    const result=await p.evaluate(()=>[rc.door.id,rc.tenant.name,rc.room.home?.hasLift,rc.room.profile?.hyper,
      rc.room.directory?.length,document.querySelector('#task').textContent,rc.otherExit?.id])
    await save(id+'-hall')
    console.log(result)
    assert.equal(result[0],id)
    if(id===7605){
      assert.ok(result[3])
      assert.ok(result[4]>=6)
      assert.match(result[5],/Касса/)
    }
    if(id===5022)assert.equal(result[2],false)
    if(id===7607)assert.equal(result[6],1723)
    const expected=await p.evaluate(async()=>{
      const dest=rc.otherExit||rc.door
      Object.assign(rc.player,{x:rc.room.exit.x,z:rc.room.exit.z})
      await advance(.1)
      return [dest.x,dest.z]
    })
    await interact()
    if(result[6]!=null){
      await save(id+'-choice')
      await tap('[data-btn=exit1]')
    }
    await redraw()
    const out=await p.evaluate(()=>[rc.door?.id,rc.player.x,rc.player.z])
    console.log(out)
    assert.ok(out[0]==null&&Math.hypot(out[1]-expected[0],out[2]-expected[1])<4)
    await save(id+'-out')
  }
  assert.deepEqual(issues,[])
}finally{
  if(issues.length)console.error(issues)
  await browser.close()
}
