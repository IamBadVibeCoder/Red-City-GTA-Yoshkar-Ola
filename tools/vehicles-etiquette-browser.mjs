import {chromium,webkit} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const [,,out='/tmp/red-city-etiquette',selection='all',...profiles]=process.argv
const widths=profiles.length?profiles.map(Number):[568,1152]
const stages=selection==='all'?['phone','cross','merge','alert','park','crowd']:selection.split(',')
const base=process.env.QA_URL||'http://127.0.0.1:5187'
const wk=process.env.WEBKIT
const browser=wk?await webkit.launch({executablePath:wk}):await chromium.launch({
  executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const issues=[]
await mkdir(out,{recursive:true})

async function phone(page,width,capture){
  const mobile=width<=900
  await page.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({audio:false,quality:0,full:false})))
  await page.goto(base+'/')
  await page.waitForSelector('#free',{timeout:140000})
  const info=await page.evaluate(async()=>{
    const g=window.rc
    g.suspend('test',true)
    g.started=true
    g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    g.load(true,{explore:{location:{x:1228.05,z:-46.8,yaw:.351}}})
    g.input.layout()
    g.fines=[{day:0,at:862,reason:'Повреждена ограда',amount:250}]
    g.day=1
    g.step(1/30,{})
    g.graphics.draw(g,1/30)
    g.ui.update()
    g.ui.phone()
    return {day:g.day,life:g.life.day}
  })
  await page.waitForSelector('#device header, #ks header')
  const box=await page.evaluate(()=>{
    const b=document.querySelector('#device header b, .ks-date')
    return {lines:b.getClientRects().length,height:b.offsetHeight,text:b.textContent,overflow:document.documentElement.scrollWidth>innerWidth}
  })
  console.log(JSON.stringify({width,info,box}))
  await capture('phone')
  assert.equal(info.day,info.life)
  assert.ok(!box.overflow&&box.height<24&&box.text.includes('Сб, 3 окт'))
  if(await page.locator('[data-btn=services]').count())await page.locator('[data-btn=services]').click()
  const btn=page.locator('[data-btn="app5"]')
  if(mobile)await btn.tap()
  else await btn.click()
  await page.getByText('Квитанции патруля',{exact:true}).waitFor()
  const receipt=page.locator('article').filter({hasText:'Квитанции патруля'}).first()
  await receipt.scrollIntoViewIfNeeded()
  assert.match(await receipt.innerText(),/Пт, 2 окт 14:22/u)
  await capture('bank')
}

async function start(){
  const {s,rc}=window
  const world=s.world
  // Reuse the Vite version already imported by the active scene. A
  // second module URL would create an unrelated table of visual cues.
  const sceneModule=path=>import(performance.getEntriesByType('resource').find(e=>
    new URL(e.name).pathname===path)?.name||path)
  const {Life,localModel}=await sceneModule('/src/life/index.js')
  const {Parking}=await sceneModule('/src/life/bays.js')
  const {makeCar,drive}=await sceneModule('/src/life/traffic.js')
  const {crossingLook,watching}=await sceneModule('/src/vehicles/road-watch.js')
  const {forecast}=await sceneModule('/src/weather.js')
  const {catalogue}=await sceneModule('/src/garage.js')
  const {indicatorOn}=await sceneModule('/src/vehicles/flasher.js')
  const {distance2}=await sceneModule('/src/life/math.js')
  const q=rc.q,dt=1/30
  const orig=rc.lens.bind(rc)
  function setup(p,quality=q){
    const fixture=(x,z,r)=>s.fixtures.at(x,z,r)
    const l=new Life(world,{quality,fixture})
    Object.assign(s,{life:l,partner:null,t:0,minutes:995,day:0,weather:forecast(995),vehicleView:'follow',
      cameraYaw:p.yaw,pitch:.102,parking:new Parking(),player:p,photo:false})
    Object.assign(p,{role:'Даня',speed:0,hp:100})
    s.fixtures.refresh(p)
    Object.assign(l,{minutes:s.minutes,player:p})
    return l
  }
  function tick(l,p){
    s.parking.update(l,p,localModel)
    l.update(dt,p)
    for(const c of l.cars)if(!c.uncrewed&&!c.parked&&distance2(c,p)<34**2)
      crossingLook(c,l,p,l.time)
  }
  function relative(c,x,y,z){
    return [c.x+Math.cos(c.yaw)*x-Math.sin(c.yaw)*z,y+(c.ground||0),c.z+Math.sin(c.yaw)*x+Math.cos(c.yaw)*z]
  }
  function frame(c,mode,input={}){
    s.t=s.life.time
    const h=input.h??(c?.variant===2?1.667:1.174)
    const inside=mode==='inside'
    s.vehicleView=inside?'inside':'follow'
    if(c){
      const look=relative(c,mode==='left'?-.44:4.5,0,4)
      Object.assign(s.player,inside?{x:c.x,z:c.z,car:c,yaw:c.yaw}:
        {x:look[0],z:look[2],car:null,yaw:c.yaw})
      s.cameraYaw=c.yaw+(inside?1.39:0)
      s.pitch=.076
    }
    const position={front:[-.928,h+.147,-3.756],left:[-2.081,h+.133,-.37],
      wide:[-4.1,h+.49,-8.56],rear:[-1.6,h+.38,6.42],side:[-4.12,h+.548,-1.741]}
    const target={front:[-.17,h-.069,0],left:[-.27,h-.077,-.063],wide:[0,h-.19,-2.14],
      rear:[0,h-.59,.71],side:[-.15,h-.306,.03]}
    rc.lens=state=>{
      orig(state)
      if(!position[mode])return
      const cam=rc.camera
      cam.position.set(...relative(c,...position[mode]))
      cam.lookAt(...relative(c,...target[mode]))
      cam.fov=input.fov??(mode==='front'?23:mode==='wide'?37:mode==='left'?32:36)
      cam.updateProjectionMatrix()
      cam.updateMatrixWorld()
    }
    rc.terrain.update(s.player,s.t,s.weather.wet,true,s.cameraYaw,s.weather.wind)
    window.render()
    window.render()
    const model=c&&rc.cars.get(c)?.userData.vehicle
    const crew=model?.crew||model?.cabin?.occupants
    const states=crew?.map(a=>a&&[a.person.variant,a.actor.visible,+a.person.glance.toFixed(2),+(a.person.waveThrough||0).toFixed(2),+(a.person.tension||0).toFixed(2)])
    return {...input,mode,at:c&&[+c.x.toFixed(2),+c.z.toFixed(2)],time:+s.t.toFixed(3),
      waiting:c?.wait,phase:c?.parkingMove?.phase,states,error:rc.renderer.getContext().getError(),
      triangles:rc.film.stats.triangles}
  }
  function spectator(x,z){
    s.fixtures.refresh({x,z})
    for(const d of [23,34,41])for(let i=0;i<18;i++){
      const a=2*Math.PI*i/18,u=x+d*Math.sin(a),v=z+d*Math.cos(a)
      if(world.blocked(u,v,.6)||world.wet(u,v)||s.fixtures.at(u,v,.6))continue
      const road=world.nearest(u,v,24,s=>s.r.drive&&s.r.type!=='track'&&!s.r.retreat&&!s.training)
      if(road&&road.d>road.s.r.width*.5+.6&&road.d<road.s.r.width*.5+4.5)
        return {x:u,z:v,yaw:Math.atan2(x-u,v-z),speed:0,hp:100}
    }
    throw Error('No safe vantage point')
  }
  function crossing(){
    // Find a complete unscripted stop. The observer remains at the
    // kerb throughout the replay and only moves for the camera shot.
    for(const [x,z] of [[90,76],[-3816,-95],[2178,977]]){
      const p=spectator(x,z),l=setup(p,2)
      Object.assign(l,{cameraYaw:p.yaw,peopleRange:155,carRange:285})
      for(let i=0;i<1760;i++){
        tick(l,p)
        for(const c of l.cars){
          const seen=watching.get(c)
          if(!seen?.lastWave?.crossing||!(l.time-seen.raised>.493&&l.time-seen.raised<.598)||
            c.speed>.08||c.flinch>0||c.variant>1)continue
          window.halt=c
          return frame(c,'front',{segment:c.route?.s.id,phase:seen.lastWave.crossing.phase,
            ledge:[seen.lastWave.x,seen.lastWave.z]})
        }
      }
    }
    throw Error('No crossing in replay')
  }
  function merge(exited=false){
    const road=world.segments[81683],a=world.segments[11765],out=world.segments[11766]
    const node=[road.a,road.b].find(n=>n.links.includes(a)&&n.links.includes(out))
    const dir=road.a===node?-1:1,turn=a.a===node?-1:1
    const p={x:node.x,z:node.z,yaw:0,hidden:true}
    const l=setup(p)
    Object.assign(l,{seed:239902971,time:1.074,rain:.87,roadWater:.87})
    const c=makeCar(l,road,dir<0?8.21:road.len-8.21,dir,1)
    const b=makeCar(l,a,turn<0?9.72:a.len-9.72,turn,1)
    Object.assign(b,{speed:0,wait:.72,brake:true})
    c.speed=1.1
    l.cars.push(b,c)
    drive(l,b,p,dt)
    drive(l,c,p,dt)
    for(let i=0;i<30*9;i++){
      l.time+=dt
      drive(l,c,p,dt)
      drive(l,b,p,dt)
      crossingLook(b,l,p,l.time)
      const seen=watching.get(b)
      if(!exited&&seen?.lastWave===c&&l.time-seen.raised>.46)return frame(b,'front',{side:road.id})
      if(exited&&c.thankFor>0&&indicatorOn(c,l.time)){
        return frame(c,'rear',{seconds:c.thankFor,road:a.id})
      }
    }
    throw Error('No merge')
  }
  function park(door){
    const p={x:-4494,z:-509,yaw:0,speed:0}
    const l=setup(p,1)
    for(let i=0;i<30*28;i++){
      tick(l,p)
      l.lotNext=Infinity
      for(const j of l.lotJobs){
        if(!j.arrival||j.phase!==(door?'stop':'shift')||l.time-j.began<.49)continue
        return frame(j.car,'left',{slot:j.key,check:j.status.look})
      }
    }
    throw Error('No active parking')
  }
  function alert(mode){
    const inside=mode==='inside'
    const p={x:2435.96,z:-483.84,yaw:1.894}
    const l=setup(p)
    const car={...catalogue.find(o=>o.key==='cab').shape,x:p.x,z:p.z,yaw:p.yaw,driverVariant:14,
      hp:100,speed:6.25,driven:inside,brake:!inside,passengers:3,fares:[5,9,10],civilianSeats:true}
    const b=relative(car,inside?2.16:4.7,0,inside?11:-4.13)
    const other={x:b[0],z:b[2],yaw:car.yaw+(inside?0:-Math.PI*.5),hp:100,variant:inside?3:1,
      siren:inside,police:inside,speed:inside?12.4:9.1,color:inside?0xeeeeee:0x394765}
    l.cars.push(car,other)
    for(let i=0;i<17;i++){
      l.time+=dt
      crossingLook(car,l,p,l.time)
    }
    if(!watching.get(car)?.source)throw Error('Missing hazard')
    return frame(car,mode,{siren:inside})
  }
  function crowd(day,minutes){
    const p={x:1228.05,z:-46.8,yaw:.351}
    const l=setup(p)
    Object.assign(s,{minutes,day,cameraYaw:.2,pitch:-.017,weather:forecast(minutes,day)})
    Object.assign(l,{minutes,day,cameraYaw:.2,rain:s.weather.rain,roadWater:s.weather.wet})
    for(let i=0;i<10;i++)tick(l,p)
    return frame(null,'crowd',{day,minutes,people:l.people.length,cars:l.cars.filter(c=>!c.parked).length})
  }
  window.frame18={
    cross:crossing,context:()=>frame(window.halt,'wide'),
    merge:()=>merge(false),thanks:()=>merge(true),
    park:()=>park(false),shoulder:()=>park(true),
    side:()=>alert('front'),siren:()=>alert('inside'),
    morning:()=>crowd(0,477),night:()=>crowd(0,214),saturday:()=>crowd(1,844)
  }
}
try{
  for(const width of widths){
    const mobile=width<=900
    const page=await browser.newPage({viewport:{width,height:Math.round(width*9/16)},isMobile:mobile,hasTouch:mobile})
    page.setDefaultTimeout(75000)
    await page.addInitScript(()=>performance.setResourceTimingBufferSize(4000))
    const capture=async name=>page.screenshot({path:join(out,width+'-'+name+'.jpg'),quality:94})
    page.on('pageerror',e=>{issues.push(e.stack);console.error(e.message)})
    if(stages.includes('phone')){
      try{await phone(page,width,capture)}
      catch(e){issues.push(e.message);console.error(e.message);await capture('phone-failure')}
    }
    if(stages.some(t=>t!=='phone')){
      await page.goto(base+'/qa.html?q='+(mobile?'0':'2')+'&pos=90,76,.7,.08,995&mobile='+(mobile?'1':'0'))
      await page.waitForFunction(()=>window.render,null,{timeout:140000})
      await page.evaluate(start)
      const shots={cross:['cross','context'],merge:['merge','thanks'],park:['park','shoulder'],
        alert:['side','siren'],crowd:['morning','night','saturday']}
      for(const stage of stages)for(const name of shots[stage]||[]){
        try{
          const info=await page.evaluate(name=>window.frame18[name](),name)
          console.log(JSON.stringify({width,name,...info}))
          await capture(name)
          assert.equal(info.error,0)
          if(name==='cross'||name==='merge')assert.ok(info.states?.[0]?.[3]>.72)
          if(name==='side')assert.ok(info.states[0][4]>.49)
          if(name==='siren')assert.ok(info.states.some(n=>n?.[2]>.81))
        }catch(e){issues.push(name+' '+e.message);console.error(width,name,e.message)}
      }
    }
    await page.close()
  }
}finally{await browser.close()}
if(issues.length)throw Error(issues.join('\n'))
