import {chromium,webkit} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {vehicleEntry} from '../src/garage.js'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,q=+process.env.QUALITY||0,width=+process.env.WIDTH||(q?1152:844)
const dir='../red-city-qa/fuel/'+(process.argv[2]||'first')+'-'+(web?'wk':'ch')+width
const entries=process.argv.length>3?process.argv.slice(3):['652:cab','1109:importLux:reverse']
await mkdir(dir,{recursive:true})
const browser=web?await webkit.launch({executablePath:web}):await chromium.launch({
  executablePath:process.env.CHROMIUM,args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const page=await browser.newPage({viewport:{width,height:width===568?320:q?648:390},hasTouch:!q,isMobile:!q})
page.setDefaultTimeout(75000)
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-1100))})
async function click(selector){
  console.log('press',selector)
  const el=page.locator(selector)
  if(q)await el.click()
  else await el.tap()
}
try{
  await page.addInitScript(quality=>localStorage.setItem('red-city-prefs',JSON.stringify({quality,auto:false,fuel:false,audio:false})),q)
  await page.goto('http://127.0.0.1:5187/')
  await page.waitForSelector('#free')
  for(const entry of entries){
    const [id,key='cab',reverse]=entry.split(':')
    const name=entry.replaceAll(':','-')
    const shot=type=>page.screenshot({path:dir+'/'+name+'-'+type+'.jpg',quality:94})
    const meta=await page.evaluate(async({shape,id,reverse,web})=>{
      const g=rc,v=g.graphics
      g.settings.fuel=false
      g.started=true;g.ui.root.hidden=false
      document.getElementById('splash').hidden=true
      const b=g.world.doors[id].fuelPump
      g.load(true,{explore:{driving:true,car:{...shape,x:b.x,z:b.z,yaw:b.yaw+(reverse?Math.PI:0),litres:3.3,punctures:1,hp:79},money:2618}})
      g.input.layout()
      g.step(.03,{})
      g.minutes=946
      v.terrain.update(g.player,g.t,g.weather.wet,true,g.cameraYaw)
      window.display=async()=>{
        for(let i=0;i<(web?3:1);i++){
          v.draw(g,.016);g.ui.update()
          if(web)v.renderer.getContext().finish()
          await new Promise(resolve=>requestAnimationFrame(resolve))
        }
      }
      await display()
      return {id,b,price:g.money,speed:g.player.speed,action:g.interaction?.slice(0,2)}
    },{shape:vehicleEntry(key).shape,id,reverse,web:!!web}).catch(e=>{throw e})
    await shot('approach')
    console.log(name,meta.action?.[1])
    assert.equal(meta.action?.[1],'pump')
    if(q)await page.keyboard.press('e')
    else await click('[data-pad=act]')
    await shot('menu')
    await click('[data-pump=mode]')
    await shot('fuel')
    await click('[data-service=five]')
    await shot('confirm')
    await click('[data-pump=return]')
    assert.equal(await page.evaluate(()=>rc.money),2618)
    await click('[data-service=five]')
    await click('[data-pump=pay]')
    const fill=await page.evaluate(async()=>{
      if(!rc.filling)return false
      for(let i=0;i<45;i++)rc.step(1/30,{})
      await window.display()
      return rc.graphics.hose?.mesh.visible
    })
    assert.equal(fill,true)
    await shot('hose')
    const voice=await page.evaluate(()=>{
      const g=rc,n=g.life.people.find(n=>n.attendant?.job===g.filling)
      const title=document.querySelector('#subtitle').getBoundingClientRect()
      const buttons=document.querySelector('#hotbar').getBoundingClientRect()
      return {pose:n?.pumpReach,id:g.subtitle?.id,y:title.bottom,overlap:title.right-buttons.left}
    })
    console.log(voice)
    if(id==='652'||id==='1109'){
      assert.ok(voice.pose>.95)
      assert.ok(voice.id?.startsWith('street-refuel-'))
      assert.ok(voice.y<110&&voice.overlap<0)
    }
    const intact=await page.evaluate(async()=>{
      for(let i=0;i<55;i++)rc.step(1/30,{})
      await window.display()
      return !rc.graphics.hose&&!rc.filling
    })
    assert.ok(intact)
    await shot('receipt')
    if(q)await page.keyboard.press('e')
    else await click('[data-pad=act]')
    await click('[data-service=rain]')
    await shot('tyres')
    await click('[data-pump=pay]')
    await click('[data-close]')
    const data=await page.evaluate(async()=>{
      await window.display()
      const g=rc,c=g.car
      return {money:g.money,hp:c.hp,tyres:c.tyres,fuel:c.litres,enabled:g.settings.fuel,punctures:c.punctures,stopped:g.paused}
    })
    await shot('paid')
    console.log(name,data)
    assert.equal(data.hp,79)
    assert.equal(data.tyres,'rain')
    assert.equal(data.punctures,0)
    assert.equal(data.money,2618-(key==='cab'?290:315)-540)
    assert.ok(Math.abs(data.fuel-8.3)<.002)
    assert.ok(data.enabled&&!data.stopped)
    assert.deepEqual(errors,[])
  }
}finally{await browser.close()}
