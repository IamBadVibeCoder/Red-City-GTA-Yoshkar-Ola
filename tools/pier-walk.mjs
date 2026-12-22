import {jog,run} from '../src/pace.js'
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
const shot=async label=>{await p.screenshot({path:'../red-city-qa/foreshore/route-'+w+'-'+label+'.jpg',quality:90})}
const center=async id=>{const box=await p.locator('[data-pad='+id+']').boundingBox();assert.ok(box,id);return {x:box.x+box.width/2,y:box.y+box.height/2}}
const frame=async (n,render=false)=>p.evaluate(([n,render])=>rc.advanceQA(n,render),[n,render])
try{
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false})))
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#story')
  const session=await p.context().newCDPSession(p)
  const fingers=(type,points=[])=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points.map((a,i)=>({...a,id:i+1}))})
  await p.evaluate(async()=>{
    const {stageAt,stageLocal}=await import('/src/geo/landing-stage.js')
    const g=window.rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    const location={...stageAt(0,21),yaw:Math.atan2(-14.3,-10.5)}
    g.load(true,{explore:{location}})
    g.cameraYaw=location.yaw;g.pitch=.197
    g.graphics.terrain.update(g.player,g.t,g.weather.wet,true)
    g.advanceQA=(n,render)=>{
      for(let i=0;i<n&&!g.menu;i++)g.step(1/30,g.input.read())
      if(render)g.graphics.draw(g,1/30)
      g.ui.update()
      const a=g.player
      return {...stageLocal(a.x,a.z),ground:a.ground,x:a.x,z:a.z,wet:g.world.wet(a.x,a.z),speed:a.speed,
        err:g.graphics.renderer.getContext().getError()}
    }
    g.advanceQA(0,true)
    g.input.layout()
  })
  const press=async(key,distance,label,u,d)=>{
    if(touch){
      const o=await center('stick')
      const [dx,dy]={w:[0,-47],s:[0,47],d:[47,0],a:[-47,0]}[key]
      await fingers('touchStart',[o]);await fingers('touchMove',[{x:o.x+dx,y:o.y+dy}])
    }else await p.keyboard.down(key)
    const result=await frame(Math.round(distance/(touch?run:jog)*30),true)
    if(touch)await fingers('touchEnd')
    else await p.keyboard.up(key)
    console.log(label,JSON.stringify(result))
    if(label)await shot(label)
    assert.ok(Math.hypot(result.u-u,result.d-d)<.45,label)
    assert.ok(!result.wet&&!result.err)
  }
  await press('w',20,'base',0,1)
  await press('d',5.86,'west',-5.86,1)
  await press('w',9.59,'down',-5.86,-8.59)
  await press('a',12,'pontoon',6.14,-8.59)
  await press('s',9.59,'return',6.14,1)
  await press('d',6.14,'mid',0,1)
  await press('s',20,'back',0,21)
  assert.deepEqual(failures,[])
}finally{await b.close()}
