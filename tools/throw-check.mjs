import {chromium,webkit} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const wk=process.env.WEBKIT
const folder=(process.env.QA_DIR||'../red-city-qa/throw25')+(wk?'/webkit':'/chromium')
await mkdir(folder,{recursive:true})
const b=wk?await webkit.launch({executablePath:wk}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']})
try{
  const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-190))})
  const snap=name=>p.screenshot({path:folder+'/'+name+'.jpg',quality:94})
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,audio:false,auto:false})))
  await p.goto(process.env.QA_URL||'http://127.0.0.1:5187/')
  await p.locator('#free').tap({timeout:75000})
  await p.waitForSelector('#radar',{timeout:60000})
  const start=await p.evaluate(async()=>{
    const g=window.rc
    g.suspend('check',true)
    g.equip(9)
    g.pitch=.1;g.aiming=g.lockAim=true
    const l=g.life
    l.refreshAt=l.nextFoot=l.lotNext=Infinity
    l.people.length=0
    g.player.yaw=g.cameraYaw
    window.renderCheck=()=>{g.graphics.draw(g,1/30);g.ui.update()}
    renderCheck()
    const view=g.graphics.items
    return {path:view.path.at(-1),dots:view.dots.count}
  })
  await snap('aim')
  assert.ok(start.dots>=4)
  const finish=await p.evaluate(()=>{
    const g=window.rc
    g.step(1/30,{fire:true})
    for(let i=0;i<54;i++)g.step(1/30,{fire:true})
    renderCheck()
    const b=g.blasts[0]
    return {x:b.x,z:b.z,y:b.y,flash:g.graphics.items.flash.count,ammo:g.clip[9]+g.rounds[9]}
  })
  await snap('blast')
  console.log({start,finish})
  assert.ok(finish.flash>0)
  assert.equal(finish.ammo,1)
  for(const k of ['x','z','y'])assert.ok(Math.abs(start.path[k]-finish[k])<.01)
  await p.evaluate(()=>{
    const g=window.rc
    for(let i=0;i<42;i++)g.step(1/30,{})
    renderCheck()
  })
  assert.equal(await p.evaluate(()=>rc.graphics.items.flash.count),0)
  assert.deepEqual(errors,[])
}finally{await b.close()}
