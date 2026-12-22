import {song} from '../src/show.js'
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
const w=Number(process.env.WIDTH||844),h=Number(process.env.HEIGHT||390)
const piano=!!process.env.PIANO
const touch=!process.argv.includes('pc'),web=process.env.WEBKIT
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch})
const failures=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>{failures.push(e.message);console.error(e.stack)})
p.on('console',e=>{if(e.type()==='error')failures.push(e.text().slice(-270))})
const out='../red-city-qa/scene7'
await mkdir(out,{recursive:true})
const name=out+'/'+(web?'wk':'ch')+w+'-'
const shot=async label=>{await p.screenshot({path:name+label+'.jpg',quality:90})}
const frame=async (n)=>p.evaluate(n=>rc.advanceQA(n),n)
const press=(pad,key)=>touch?p.locator(pad).tap():p.keyboard.press(key)
try{
  if(process.env.ACTORS)await p.route('**/actors-v*.json',r=>r.fulfill({path:process.env.ACTORS,contentType:'application/json'}))
  await p.addInitScript(q=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:q,auto:false,audio:false})),touch?0:1)
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#story')
  const fee=await p.evaluate(()=>{
    const g=window.rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    const d=g.world.doors[479]
    g.load(true,{explore:{location:{x:d.x,z:d.z},minutes:1134}})
    g.life.reset()
    g.life.minutes=g.minutes
    g.fixtures.refresh(g.player)
    g.enter(d,d.tenants[0])
    g.advanceQA=n=>{
      for(let i=0;i<n&&!g.menu;i++)g.step(1/30,g.input.read())
      g.graphics.draw(g,1/30)
      g.graphics.draw(g,1/30)
      g.ui.update()
      return {id:g.dialogue?.id,shot:g.dialogue?.shot,answer:g.show?.answer,options:g.dialogue?.options?.length,
        inside:!!g.room,cash:g.money,err:g.graphics.renderer.getContext().getError(),calls:g.graphics.renderer.info.render.calls,
        triangles:g.graphics.renderer.info.render.triangles}
    }
    g.advanceQA(0)
    g.input.layout()
    return g.money
  })
  await shot('door')
  if(piano){
    const walk=async(label,points,yaw=0,pitch=.076)=>{
      const result=await p.evaluate(({points,yaw,pitch})=>{
        const g=rc,p=g.player
        for(const [x,z] of points){
          for(let i=0;i<220&&Math.hypot(p.x-x,p.z-z)>.09;i++){
            g.cameraYaw=Math.atan2(x-p.x,p.z-z)
            g.step(1/36,{forward:1})
          }
          if(Math.hypot(p.x-x,p.z-z)>.13)throw Error('walk '+[x,z,p.x,p.z,p.ground])
        }
        g.cameraYaw=yaw;g.pitch=pitch;g.advanceQA(0)
        return {height:p.ground,prompt:g.interaction?.[1]}
      },{points,yaw,pitch})
      await shot(label)
      return result
    }
    await walk('stair',[[-8.05,5.04]],0,-.224)
    await walk('stair-rise',[[-8.05,-.65]],.393,-.223)
    await walk('history',[[-8.05,-4.22]],-1.42,.015)
    await walk('hall',[[-4.8,-4.08]],1.261,-.128)
    const up=await walk('instrument',[[.34,-3.69]],-.143,.238)
    assert.equal(up.prompt,'piano')
    await press('#prompt [data-pad=act]','e')
    await p.waitForSelector('#freestyle')
    await shot('piano')
    const note=i=>press('[data-key="'+i+'"]','Key'+'AWSEDFTGYHUJK'[i])
    await note(1)
    for(const i of song)await note(i)
    assert.match(await p.locator('.ivory header p').textContent(),/ждёт/)
    await shot('gift')
    await press('#leavePiano','Escape')
    await walk('parterre',[[-8.05,-4.22],[-8.05,4.15],[0,4.15],[0,-4.28]])
  }else await p.evaluate(()=>{Object.assign(rc.player,rc.room.counter);rc.advanceQA(1)})
  await press('#prompt [data-pad=act]','e')
  await p.waitForSelector('[data-btn=buy]')
  assert.match(await p.locator('[data-btn=buy]').textContent(),piano?/Билет куплен/:/340/)
  await shot('ticket')
  if(touch)await p.locator('[data-btn=buy]').tap()
  else await p.locator('[data-btn=buy]').click()
  const shots=new Set(),choice=Number(process.env.CHOICE||0)
  for(let i=0;i<13;i++){
    const current=await frame(i===2?64:49)
    console.log(current.id,current.shot,current.calls,current.triangles)
    assert.equal(current.err,0)
    assert.ok(current.shot)
    if(i>3)assert.equal(current.answer,choice)
    if(!shots.has(current.shot)){
      shots.add(current.shot)
      await shot(current.shot)
      const data=await p.evaluate(()=>{
        rc.advanceQA(0)
        return rc.graphics.renderer.domElement.toDataURL('image/jpeg',.962)
      })
      await writeFile(name+'clean-'+current.shot+'.jpg',Buffer.from(data.split(',')[1],'base64'))
    }
    await press('#answers button:nth-child('+(current.options?choice+1:1)+')',current.options?String(choice+1):'e')
  }
  assert.equal(shots.size,7)
  const back=await frame(2)
  assert.ok(back.inside&&!back.shot&&back.cash===fee-(piano?0:340))
  await shot('back')
  assert.deepEqual(failures,[])
  console.log({touch,w,back})
}finally{await b.close()}
