import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const w=+(process.env.WIDTH||844),h=+(process.env.HEIGHT||390),wk=process.env.WEBKIT,desk=!!process.env.DESK
const folder=(process.env.QA_DIR||'../red-city-qa/practice19/browser')+'/'+(wk?'wk':'ch')+w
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
  await open()
  await tap('[data-filter="0"]')
  await press(p.locator('[data-item]').filter({hasText:'Автодром'}))
  await save('place')
  await tap('[data-action=travel]')
  await p.evaluate(async()=>{await advance(.33);await advance(.33)})
  await save('gate')
  assert.equal(await p.evaluate(()=>rc.interaction?.[1]),'autodrome')
  if(desk)await p.keyboard.press('e')
  else await tap('[data-pad=act]')
  await p.evaluate(async()=>{await advance(.18);await advance(.16)})
  await p.waitForFunction(()=>!rc.canvas.getAnimations().length)
  assert.ok(await p.evaluate(()=>!!rc.practice))
  await save('start')
  await p.evaluate(async desk=>{
    const g=window.rc,{digitalPilot}=await import('/tools/course-driver.js')
    const pads={}
    const active=new Set()
    const state={stage:0,i:0}
    const frame=1/30,interval=3
    for(const [id,key] of ['stick','gas','brake','handbrake'].entries()){
      if(desk)continue
      const el=document.querySelector('[data-pad='+key+']')
      const a=el.getBoundingClientRect(),x=a.x+a.width/2,y=a.y+a.height/2
      if(!a.width||document.elementFromPoint(x,y)?.closest('[data-pad]')!==el)throw Error('Control occluded '+key)
      pads[key]={el,id:30+id,x,y,w:a.width}
    }
    const change=(name,down,value=0)=>{
      const held=active.has(name)
      if(down===held&&name!=='stick')return
      if(down)active.add(name)
      else active.delete(name)
      if(desk)document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:name,bubbles:true,cancelable:true}))
      else{
        const {el,id,x,y,w}=pads[name]
        el.dispatchEvent(new PointerEvent(down?held?'pointermove':'pointerdown':'pointerup',{
          pointerType:'touch',pointerId:id,clientX:x+w*.335*value,clientY:y,
          button:0,buttons:down?1:0,cancelable:true,bubbles:true}))
      }
    }
    window.runTest=(n,max=4800)=>{
      let j=0
      while(g.practice&&g.practice.index<=n&&g.practice.time<152&&j<max){
        if(j++%interval===0){
          const c=g.player.car
          const {gas,steer,handbrake}=digitalPilot(c,state,!desk)
          if(desk){
            change('KeyA',steer<0);change('KeyD',steer>0)
          }else change('stick',true,steer)
          change(desk?'KeyW':'gas',gas>0)
          change(desk?'KeyS':'brake',gas<0)
          change(desk?'Space':'handbrake',handbrake)
          const cmd=g.input.read()
          if(Math.abs(cmd.steer-steer)>.01||cmd.gas!==gas||cmd.handbrake!==handbrake)throw Error('Input disagreement '+JSON.stringify([cmd,steer,gas,handbrake]))
        }
        g.step(frame,g.input.read())
      }
      const c=g.player.car
      return {i:g.practice?.index,at:g.practice?.time,cones:g.practice?.cones,x:c.x,z:c.z,stage:state.stage,
        score:g.practiceBest,health:c.hp,stars:g.life.wanted}
    }
  },desk)
  for(const [point,name] of [[0,'snake'],[4,'turn'],[6,'parallel'],[7,'parked'],[9,'square'],[11,'gate2'],[12,'box'],[13,'done']]){
    const data=await p.evaluate(n=>window.runTest(n),point)
    console.log(name,data)
    await p.evaluate(async()=>{await advance(0);await advance(0)})
    await save(name)
    if(point===6||point===12){
      const help=await p.evaluate(async i=>{
        const state=window.runTest(i+1,i===6?114:171)
        await advance(0);await advance(0)
        return {state,visible:rc.graphics.tracks.visible,weight:rc.practice?.overhead}
      },point)
      console.log('backing',help)
      assert.ok(help.visible&&help.weight>.9)
      await save(name+'-reverse')
    }
    assert.equal(data.health,100)
    assert.equal(data.stars,0)
    if(point<13)assert.equal(data.i,point+1)
    else assert.ok(data.score>0)
  }
  const saved=await p.evaluate(()=>{
    rc.input.clear()
    const before=rc.practiceBest
    rc.load(true,JSON.parse(JSON.stringify(rc.runs)))
    return {before,after:rc.practiceBest}
  })
  assert.equal(saved.before,saved.after)
  await open()
  await tap('[data-filter="0"]')
  await press(p.locator('[data-item]').filter({hasText:'Автодром'}))
  assert.match(await p.locator('.rc-picked').innerText(),/Рекорд .*Премия за сегодня получена/)
  await save('record')
  assert.deepEqual(issues,[])
  console.log('ok',w,h,saved)
}finally{
  if(issues.length)console.error(issues)
  await browser.close()
}
