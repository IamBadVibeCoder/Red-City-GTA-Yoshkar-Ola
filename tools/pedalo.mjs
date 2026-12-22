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
const shot=async label=>{await p.screenshot({path:'../red-city-qa/ship/route-'+w+'-'+label+'.jpg',quality:90})}
const center=async id=>{const box=await p.locator('[data-pad='+id+']').boundingBox();assert.ok(box,id);return {x:box.x+box.width/2,y:box.y+box.height/2}}
const frame=async (n,render=false)=>p.evaluate(([n,render])=>rc.advanceQA(n,render),[n,render])
try{
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:true})))
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#story')
  const session=await p.context().newCDPSession(p)
  const fingers=(type,points=[])=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points.map((a,i)=>({...a,id:i+1}))})
  await p.evaluate(async()=>{
    const {boarding}=await import('/src/boating.js')
    const g=window.rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    const location=boarding
    g.sound.unlock()
    g.load(true,{explore:{location,money:2200}})
    g.cameraYaw=location.yaw;g.pitch=.197
    g.graphics.terrain.update(g.player,g.t,g.weather.wet,true)
    g.advanceQA=(n,render)=>{
      for(let i=0;i<n&&!g.menu;i++)g.step(1/30,g.input.read())
      if(render)g.graphics.draw(g,1/30)
      g.ui.update()
      const a=g.player
      const model=g.graphics.playerModels.get(a)
      return {aboard:!!a.boat,eye:a.boat?.inside,view:document.querySelector('#carView').ariaPressed,steer:a.boat?.helm,speed:a.speed,
        launch:a.boat?.launch,confirm:a.boat?.confirm>g.t,racing:!!a.boat?.race,
        ground:a.ground,x:a.x,z:a.z,wet:g.world.wet(a.x,a.z),money:g.money,
        vest:!!model?.userData.vest?.visible,roll:model?.rotation.z,err:g.graphics.renderer.getContext().getError()}
    }
    g.advanceQA(0,true)
    g.input.layout()
  })
  const press=async(key,selector)=>touch?p.tap(selector):p.keyboard.press(key)
  const act=()=>press('e','#prompt [data-pad=act]'),back=()=>press('f','[data-pad=car]'),eye=()=>press('v','#carView')
  const step=async(n,name)=>{
    const r=await frame(n,true)
    console.log(name,JSON.stringify(r))
    assert.equal(r.err,0)
    await shot(name)
    return r
  }
  await step(1,'dock')
  await act()
  const embark=await step(24,'embark')
  assert.ok(embark.aboard&&embark.launch<1&&embark.money===2000)
  const sailing=await step(125,'start')
  assert.ok(sailing.launch===1&&sailing.vest)
  await act()
  await eye()
  const view=await step(10,'view')
  assert.ok(view.eye&&view.view==='true'&&view.racing)
  if(touch){
    const gas=await center('gas'),stick=await center('stick')
    await fingers('touchStart',[gas])
    await fingers('touchStart',[gas,stick])
    await fingers('touchMove',[gas,{x:stick.x+36,y:stick.y}])
  }else{await p.keyboard.down('w');await p.keyboard.down('d')}
  const turn=await step(26,'turn')
  if(touch)await fingers('touchEnd')
  else{await p.keyboard.up('w');await p.keyboard.up('d')}
  assert.ok(turn.steer>.5&&turn.speed>1.18)
  await eye()
  const race=await step(65,'race')
  assert.ok(!race.eye&&race.view==='false'&&race.racing)
  await p.evaluate(()=>{rc.save();rc.load(true,structuredClone(rc.runs))})
  const restored=await step(2,'restored')
  assert.ok(restored.racing&&restored.money===2000)
  await back()
  assert.ok((await step(2,'confirm')).confirm)
  await back()
  await step(41,'landing')
  const landed=await step(245,'landed')
  assert.ok(!landed.aboard&&!landed.vest&&!landed.wet&&Math.abs(landed.roll)<.02&&Math.abs(landed.ground+2.819)<.001&&landed.money===2000)
  if(!touch)await back()
  assert.ok(!(await frame(3)).aboard)
  assert.deepEqual(failures,[])
}finally{await b.close()}
