// Isolate streaming stalls from graphics driver latency. This deliberately
// measures main-thread work, not GPU rendering or end-to-end frame rate.
import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
p.on('pageerror',e=>console.error(e.stack))
try{
  const q=Number(process.env.QUALITY||0)
  await p.addInitScript(q=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:q,auto:false,audio:false})),q)
  await p.goto(process.env.QA_URL||'http://127.0.0.1:5187/')
  await p.waitForSelector('#story',{timeout:95000})
  const report=await p.evaluate(async ({rural,speed,rate,continued,hill})=>{
    const g=window.rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    const location=hill?{x:2531,z:1116,yaw:1.75}:rural?{x:5983,z:-2254,yaw:2.144}:{x:2370.44,z:-508.62,yaw:1.894}
    // By default test a sudden relocation away from the warmed splash
    // location. CONTINUE=1 follows the actual Continue startup path.
    if(continued)await g.prepare({location,view:location.yaw})
    g.load(true,{explore:{location,car:{...location,variant:0,hp:100},driving:true}})
    const p=g.player,r=g.graphics,terrain=r.terrain
    const frames=[],tileTimes=[],planTimes=[],warm=[],landmarks=[]
    const borderQueue=[]
    const coverage={maxQueue:0,updates:0,finished:0,closest:1e4,detail:1e4,late:0,lateDetail:0}
    const {dist}=await import('/src/geo/index.js')
    const goals=hill?[{x:3065,z:1293},{x:3753,z:1379},{x:3091,z:1299},{x:2441,z:1068}]:rural?[{x:5261,z:-2928},{x:6124,z:-2167},{x:6781,z:-1541},{x:5789,z:-3249}]:[{x:2844,z:-350},{x:2065,z:-184},{x:929,z:-476},{x:230,z:175},{x:-587,z:1314}]
    let meter=0
    const route=[location]
    for(const to of goals){
      const road=g.world.path(route.at(-1),to)
      if(!road?.length)throw Error('Missing course')
      route.push(...road)
    }
    const now=()=>performance.now()
    const tile=terrain.tile.bind(terrain),plan=terrain.plan.bind(terrain)
    terrain.tile=(...args)=>{
      const start=now(),v=tile(...args)
      tileTimes.push({ms:now()-start,i:args[0],j:args[1],detail:args[2]})
      coverage.updates++
      if(v)coverage.finished++
      return v
    }
    terrain.plan=(...args)=>{
      const start=now(),v=plan(...args)
      planTimes.push({ms:now()-start,x:p.x,z:p.z});return v
    }
    const dt=1/rate
    g.ui.update()
    const timings={radar:0,patch:0,copy:0,street:0}
    const instrument=(object,key,name)=>{
      const old=object[key]
      object[key]=function(...args){
        const t=now(),out=old.apply(this,args)
        timings[name]+=now()-t
        return out
      }
    }
    const mp=g.ui.mapView
    instrument(mp,'radar','radar')
    instrument(g.world,'location','street')
    instrument(document.querySelector('#radar canvas').getContext('2d'),'drawImage','copy')
    let lastHud=-1
    for(let i=1;i<route.length;i++){
      const a=route[i-1],b=route[i],len=dist(a,b)
      if(len<.1)continue
      const yaw=Math.atan2(b.x-a.x,a.z-b.z)
      for(let d=0;d<len;d+=speed*dt){
        const x=a.x+(b.x-a.x)*d/len,z=a.z+(b.z-a.z)*d/len
        meter++
        if(meter%60===0)await new Promise(resolve=>setTimeout(resolve,1))
        Object.assign(p,{x,z,yaw,speed});Object.assign(p.car,{x,z,yaw,speed})
        g.cameraYaw=yaw;g.t+=dt
        const start=now()
        g.fixtures.refresh(p);g.fixtures.tick(dt,g.life);g.viewRanges();g.stage()
        const fixture=now()
        g.life.update(dt,p)
        const life=now()
        r.lens(g)
        const lens=now()
        terrain.update(p,g.t,g.weather.wet,false,yaw)
        const land=now()
        r.ground.update(r.camera.position)
        const ground=now()
        r.fixtures.update(g.fixtures,.55)
        const decor=now(),index=r.scene.children.length
        r.landmarks.update(p,1010,g.t)
        const point=now()
        if(r.scene.children.length!==index||point-decor>4||meter===2670)landmarks.push({
          at:meter,x,z,duration:point-decor,names:r.scene.children.slice(index).map(o=>o.name)})
        r.trains.update(g.life,g.t,0)
        const props=now()
        const image=mp.patch
        if(meter-lastHud>2){g.ui.update();lastHud=meter}
        if(image!==mp.patch)timings.patch=timings.radar
        const end=now()
        coverage.maxQueue=Math.max(coverage.maxQueue,terrain.queue.length)
        for(const t of terrain.queue){
          const d=Math.hypot(Math.max(0,Math.abs((t.i+.5)*128-p.x)-64),Math.max(0,Math.abs((t.j+.5)*128-p.z)-64))
          const layer=terrain.active.has(t.id)?(t.detail?'detail':null):'base'
          const limit=layer==='detail'?terrain.detailEdge.value.y:terrain.edge.value.y
          if(layer&&d<limit){
            const dx=(t.i+.5)*128-p.x,dz=(t.j+.5)*128-p.z
            const bearing=Math.atan2(dx,-dz)-yaw
            const angle=Math.round(Math.abs(Math.atan2(Math.sin(bearing),Math.cos(bearing)))*180/Math.PI)
            const half=Math.atan(Math.tan(r.camera.fov*Math.PI/360)*r.camera.aspect)*180/Math.PI
            const radius=Math.asin(Math.min(1,Math.sqrt(2)*64/Math.hypot(dx,dz)))*180/Math.PI
            borderQueue.push({layer,id:t.id,at:meter,dist:+d.toFixed(2),limit,angle,half:Math.round(half),radius:Math.ceil(radius),
              inHeading:angle<=half+radius,x:Math.round(p.x),z:Math.round(p.z)})
          }
          if(!terrain.active.has(t.id)){
            coverage.closest=Math.min(coverage.closest,d)
            if(d<terrain.edge.value.y)coverage.late++
          }else if(t.detail){
            coverage.detail=Math.min(coverage.detail,d)
            if(d<terrain.detailEdge.value.y)coverage.lateDetail++
          }
        }
        const record={x:Math.round(x),z:Math.round(z),m:meter,total:end-start,fixtures:fixture-start,traffic:life-fixture,lens:lens-life,terrain:land-lens,ground:ground-land,props:props-ground,furniture:decor-ground,landmarks:point-decor,trains:props-point,hud:end-props,...timings,stars:g.life.wanted}
        timings.radar=timings.copy=timings.street=timings.patch=0
        if(meter<60)warm.push(record)
        else frames.push(record)
      }
    }
    const stats=a=>{
      a.sort((a,b)=>a-b)
      const at=q=>+a[Math.floor((a.length-1)*q)].toFixed(2)
      return [a.length,at(.5),at(.95),at(.99),at(1),a.filter(n=>n>16.67).length,a.filter(n=>n>33.33).length]
    }
    const summary={order:['n','median','p95','p99','max','>16','>33']}
    for(const key of Object.keys(frames[0]).slice(3))summary[key]=stats(frames.map(f=>f[key]))
    summary.tiles=stats(tileTimes.slice(10).map(t=>t.ms))
    summary.plan=stats(planTimes.slice(1).map(t=>t.ms))
    return {summary,coverage,borderQueue,landmarks,warm,slow:frames.sort((a,b)=>b.total-a.total).slice(0,40),tiles:tileTimes.sort((a,b)=>b.ms-a.ms).slice(0,9),plan:planTimes.sort((a,b)=>b.ms-a.ms).slice(0,9)}
  },{hill:Boolean(process.env.HILL),continued:Boolean(process.env.CONTINUE),rural:Boolean(process.env.RURAL),speed:Number(process.env.SPEED||30),rate:Number(process.env.HZ||30)})
  console.log(report.summary)
  console.log(report.coverage)
  await writeFile('../red-city-qa/profile-'+(process.argv[2]||'cpu')+'-q'+q+'.json',JSON.stringify(report,null,2))
}finally{await browser.close()}
