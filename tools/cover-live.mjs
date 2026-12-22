import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const pc=process.argv.includes('pc')
const width=+(process.env.WIDTH||(pc?1152:667)),height=+(process.env.HEIGHT||(pc?648:375))
const wk=process.env.WEBKIT
const out=(process.env.QA_DIR||'../red-city-qa/fight/shelter')+'/'+(wk?'wk':'ch')+width
mkdirSync(out,{recursive:true})
const b=wk?await webkit.launch({executablePath:wk}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width,height},isMobile:!pc,hasTouch:!pc})
const failures=[]
p.on('pageerror',e=>{failures.push(e.message);console.error(e.stack)})
p.on('console',e=>{if(e.type()==='error')failures.push(e.text().slice(-178))})
p.setDefaultTimeout(75000)
const shot=async label=>p.screenshot({path:out+'/'+label+'.jpg',quality:92})
try{
  await p.addInitScript(pc=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:pc?1:0,auto:false,audio:false})),pc)
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#story')
  const ready=await p.evaluate(async()=>{
    const {Campaign}=await import('/src/story/driver.js')
    const {inPicture}=await import('/src/fight-behavior.js')
    const {touchesCar}=await import('/src/vehicles/index.js')
    const g=rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    const story=new Campaign()
    while(story.goal?.id!=='d52-g2'&&!story.done){
      if(story.goal)story.complete()
      else story.next(story.dialogue.choice?0:undefined)
    }
    const s={campaign:story.snapshot(),location:story.goal}
    for(let i=0;i<24;i++){
      g.load(false,{story:s})
      g.equip(3)
      const p=g.player,angle=i*Math.PI/12
      const x=Math.sin(angle),z=-Math.cos(angle)
      const q=(r,l)=>({x:p.x+x*r-z*l,z:p.z+z*r+x*l})
      // An owned sedan parked before the meeting. Try different headings
      // until there is room for the car and a dry path to the near side.
      const car=g.car
      Object.assign(car,q(8,1.77),{yaw:angle+Math.PI*.5,speed:0,parked:true})
      let clear=true
      for(const u of [-1.56,0,1.56]){
        const a=q(8,1.77+u)
        if(g.world.blocked(a.x,a.z,1,0,true)||g.fixtures.at(a.x,a.z,1))clear=false
      }
      if(!clear)continue
      g.cameraYaw=angle+Math.PI
      g.pitch=.054
      g.graphics.lens(g)
      g.step(1/30,{})
      const n=g.enemies.find(a=>a.refuge?.carRef===car)
      if(!n)continue
      const visible=inPicture(g,n)
      g.cameraYaw=Math.atan2(n.x-p.x,p.z-n.z)
      g.pitch=.067;g.lockAim=true;g.aiming=true
      g.graphics.lens(g)
      g.viewGuard=count=>{
        for(let i=0;i<count;i++)g.step(1/30,g.input.read())
        g.graphics.draw(g,1/30);g.ui.update()
        return {t:g.t,crouch:n.crouch,holding:n.refuge?.carRef===car,trigger:n.trigger,
          hit:touchesCar(car,n.x,n.z,.27),y:g.player.hp}
      }
      g.viewGuard(0)
      return {i,visible,safe:true}
    }
    throw Error('No dry position for the test sedan')
  })
  console.log(ready);assert.equal(ready.visible,false)
  for(const [tag,n] of [['low',14],['up',40],['fire',8],['back',13]]){
    const value=await p.evaluate(n=>rc.viewGuard(n),n)
    console.log(tag,value)
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>{
      rc.viewGuard(0);requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))
    })))
    await shot(tag)
    assert.ok(!value.hit)
    assert.ok(value.holding)
    if(tag==='low'||tag==='back')assert.ok(value.crouch>.85)
    if(tag==='up')assert.ok(value.crouch<.04)
  }
  assert.deepEqual(failures,[])
}catch(e){await shot('failed');throw e}
finally{await b.close()}
