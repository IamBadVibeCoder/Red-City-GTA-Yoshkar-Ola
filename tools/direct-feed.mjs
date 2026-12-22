import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const pc=process.argv.includes('pc')
const width=+(process.env.WIDTH||(pc?1152:667)),height=+(process.env.HEIGHT||(pc?648:375))
const wk=process.env.WEBKIT
const out=(process.env.QA_DIR||'../red-city-qa/molod/cinema')+'/'+(wk?'wk':'ch')+width
mkdirSync(out,{recursive:true})
const b=wk?await webkit.launch({executablePath:wk}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width,height},isMobile:!pc,hasTouch:!pc})
const failures=[]
p.on('pageerror',e=>{failures.push(e.message);console.error(e.stack)})
p.on('console',e=>{if(e.type()==='error')failures.push(e.text().slice(-178))})
p.setDefaultTimeout(75000)
const shot=async label=>p.screenshot({path:out+'/'+label+'.jpg',quality:94})
try{
  await p.addInitScript(pc=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:pc?2:0,auto:false,audio:false})),pc)
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#story')
  const ready=await p.evaluate(async(minutes)=>{
    const {Campaign}=await import('/src/story/driver.js')
    const {forecast}=await import('/src/render/sky.js')
    const g=rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    const story=new Campaign()
    while(story.goal?.id!=='d52-g1'&&!story.done){
      if(story.goal)story.complete()
      else story.next(story.dialogue.choice?0:undefined)
    }
    const s={campaign:story.snapshot(),location:story.goal,car:{x:story.goal.x,z:story.goal.z,yaw:-.189},driving:true,owned:[true,true,true,true],clip:[0,12,6,24],rounds:[0,36,18,72]}
    g.load(false,{story:s})
    g.minutes=minutes;g.weather=forecast(minutes)
    g.cameraYaw=.71;g.pitch=.091
    g.graphics.terrain.update(g.player,g.t,g.weather.wet,true,g.cameraYaw)
    const scene=g.directFeed
    if(!scene)throw Error('Missing stage')
    g.feedStep=(frames,action)=>{
      if(action==='ride')g.ride()
      else if(action==='walk'){
        for(let i=0;i<151&&!g.combat;i++){
          const goal=g.goal
          g.cameraYaw=i<29?g.car.yaw-.09:Math.atan2(goal.x-g.player.x,g.player.z-goal.z)
          g.graphics.lens(g)
          g.step(1/30,{forward:1})
        }
        if(!g.combat)throw Error('Approach blocked '+JSON.stringify([g.player.x,g.player.z]))
      }else if(action)g.action()
      for(let i=0;i<frames;i++)g.step(1/30,{})
      if(g.combat){
        g.cameraYaw=Math.atan2(scene.bus.x-g.player.x,g.player.z-scene.bus.z)
        g.pitch=.083
      }
      g.graphics.draw(g,1/30);g.ui.update()
      return {id:g.dialogue?.id||g.goal?.id,crew:g.crowd?.actors.length,enemies:g.enemies.length,elapsed:scene.start?+(g.t-scene.start).toFixed(2):0,
        actors:scene.actors.map(({n,at})=>[+(n.x-scene.bus.x).toFixed(2),+(n.z-scene.bus.z).toFixed(2),+n.ground.toFixed(2),n.hp,at])}
    }
    return g.feedStep(1)
  },+(process.env.MINUTES||1025))
  console.log(ready)
  for(const [tag,n,action] of [['wide',29,false],['table',24,true],['exit',55,true],['road',26,true],['foot',64,'ride'],['reach',22,'walk'],['down',47,false],['flee',38,false],['away',101,false]]){
    const value=await p.evaluate(([n,action])=>rc.feedStep(n,action),[n,action])
    console.log(tag,value)
    if(tag==='wide')assert.equal(value.id,'d52-live1')
    if(tag==='table')assert.equal(value.id,'d52-live2')
    if(tag==='exit')assert.equal(value.id,'d52-live3')
    if(tag==='road')assert.equal(value.id,'d52-g2')
    if(tag==='away')assert.ok(value.actors.every(a=>a[4]>0&&a[2]===0))
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>{
      rc.feedStep(0,false);requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))
    })))
    await shot(tag)
  }
  assert.deepEqual(failures,[])
}finally{await b.close()}
