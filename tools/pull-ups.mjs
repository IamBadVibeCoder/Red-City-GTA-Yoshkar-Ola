import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const w=process.env.WEBKIT,touch=!process.argv.includes('pc')
const width=+(process.env.WIDTH||(touch?568:1152)),height=+(process.env.HEIGHT||(touch?320:648))
const dir='../red-city-qa/workout'
await mkdir(dir,{recursive:true})
const name=dir+'/'+(w?'wk':'ch')+width+(process.env.LADDER?'-frame':'-park')
const b=w?await webkit.launch({executablePath:w}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
const failures=[]
p.on('pageerror',err=>{failures.push(err.message);console.log(err.message)})
p.on('console',e=>{if(e.type()==='error')failures.push(e.text().slice(-270))})
p.setDefaultTimeout(95000)
const step=count=>p.evaluate(count=>advanceExercise(count),count)
const press=()=>touch?p.locator('#prompt button').tap():p.keyboard.press('e')
const drop=()=>touch?p.locator('[data-pad=car]').tap():p.keyboard.press('f')
const shot=async label=>{
  const stats=await p.evaluate(async()=>{
    const r=rc.graphics
    rc.ui.update()
    for(let i=0;i<4;i++){
      await new Promise(resolve=>requestAnimationFrame(resolve))
      r.draw(rc,1/30)
      r.renderer.getContext().finish()
      await new Promise(resolve=>setTimeout(resolve,115))
    }
    for(let i=0;i<3;i++)await new Promise(resolve=>requestAnimationFrame(resolve))
    return {calls:r.film.stats.calls,triangles:r.film.stats.triangles,dist:r.camDist}
  })
  console.log(label,stats)
  assert.ok(stats.dist>2.91)
  if(w)await p.waitForTimeout(330)
  await p.screenshot({path:name+'-'+label+'.jpg',quality:94})
}
try{
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false})))
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#free')
  const init=await p.evaluate(async ladder=>{
    const {matPoint}=await import('/src/pull-up.js')
    const g=window.rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    g.load(true,null)
    const b=g.world.sites.pullUps.find(bar=>bar.kind===(ladder?'ladder':'park'))
    const at=matPoint(b)
    if(!g.travel({...at,label:'Спортплощадка'}))throw Error('Travel')
    g.player.hp=73;g.cameraYaw=b.yaw+.37;g.pitch=.062
    g.input.layout()
    window.advanceExercise=count=>{
      for(let i=0;i<count;i++)g.step(1/60,{})
      g.ui.update()
      const a=g.player.pullUp
      return {interaction:g.interaction?.[1],phase:a?.phase,count:a?.count,hp:g.player.hp,best:g.workout.best}
    }
    const result=advanceExercise(1)
    g.graphics.terrain.update(g.player,g.t,g.weather.wet,true)
    g.graphics.draw(g,1/30)
    return {b,result}
  },!!process.env.LADDER)
  console.log('arrival',init)
  assert.equal(init.result.interaction,'workout')
  await shot('start')
  await press()
  const hanging=await step(88)
  assert.equal(hanging.phase,'hang')
  await shot('hang')
  await press()
  const top=await step(33)
  assert.equal(top.phase,'pull')
  await shot('top')
  await step(18)
  await press()
  const second=await step(46)
  assert.equal(second.count,1)
  assert.equal(second.phase,'pull')
  await p.evaluate(()=>{rc.cameraYaw=rc.player.yaw+1.49;rc.pitch=.014})
  await shot('side')
  await step(58)
  for(let i=3;i<=6;i++){
    await press()
    const result=await step(93)
    assert.equal(result.count,i)
  }
  await shot('goal')
  await drop()
  const finish=await step(44)
  console.log('finish',finish)
  assert.equal(finish.hp,79)
  assert.equal(finish.best,6)
  assert.equal(finish.interaction,'workout')
  assert.deepEqual(failures,[])
}finally{await b.close()}
