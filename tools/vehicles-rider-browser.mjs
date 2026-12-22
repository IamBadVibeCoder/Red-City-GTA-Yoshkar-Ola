// Exercise the real key / mobile pad on a live rider in a city scene.
// The observer is moved next to the rider. No NPC is created or reposed.
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const [,,out='/tmp/red-city-grab',...args]=process.argv
const widths=args.length?args.map(Number):[568,1152]
const url=process.env.QA_URL||'http://127.0.0.1:5187'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const issues=[]
await mkdir(out,{recursive:true})

async function prepare({width,kind}){
  const g=window.rc
  if(!window.pausedFrame){
    g.suspend('test',true)
    g.frame=()=>{}
    window.pausedFrame=true
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    document.getElementById('splash').hidden=true
    g.started=true
    g.ui.root.hidden=false
    g.suspend('test',false)
  }
  g.menu=null
  g.ui.root.hidden=false
  const road=g.world.segments[51364]
  const location={x:road.a.x+road.dx*road.len*.39,z:road.a.z+road.dz*road.len*.39,
    yaw:Math.atan2(road.dx,-road.dz)}
  g.load(true,{explore:{location}})
  g.input.layout()
  g.day=0;g.minutes=997
  const dt=1/30,p=g.player,l=g.life
  const rc=g.graphics
  g.step(dt,{})
  window.defaultCamera??=rc.lens.bind(rc)
  rc.lens=window.defaultCamera
  g.cinema=g.menu=null
  const tick=()=>g.step(dt,{})
  let chosen=null,direction=0
  search:for(let i=0;i<330;i++){
    for(const s of l.scooters){
      if(!s.ai||s.kind!==kind||s.speed<.56||s.walking)continue
      for(const side of [1,-1]){
        const test={...p,x:s.x+1.49*side*Math.cos(s.yaw),z:s.z+1.49*side*Math.sin(s.yaw),
          yaw:s.yaw-side*Math.PI*.5,ground:s.ground,y:0}
        if(l.nearRider(test)!==s)continue
        const original={...p}
        Object.assign(p,test)
        if(g.rideTarget?.vehicle===s){chosen=s;direction=side;break search}
        Object.assign(p,original)
      }
    }
    tick()
  }
  if(!chosen)throw new Error('No eligible rider '+kind+' '+JSON.stringify(l.scooters.filter(s=>s.ai).map(s=>[s.model,s.speed])))
  const s=chosen,n=s.rider
  window.money=g.money
  window.inspectRide=()=>({same:p.scooter===s&&s.rider===p,original:l.people.includes(n),still:n.scooter===s,
    waiting:!!s.handover,charge:g.money-money,stage:s.handover?.progress,old:n.unseated?.progress,
    model:s.model,angle:p.yaw,dist:Math.hypot(n.x-p.x,n.z-p.z),speed:s.speed,pending:!!l.pending,wanted:l.wanted,
    error:rc.renderer.getContext().getError()})
  g.cameraYaw=s.yaw-.83*direction
  g.pitch=.17
  g.fixtures.refresh(p)
  rc.terrain.update(p,g.t,g.weather.wet,true,g.cameraYaw,g.weather.wind)
  rc.draw(g,dt);g.ui.update()
  const at={x:s.x,z:s.z,yaw:s.yaw},u=Math.sin(at.yaw),v=Math.cos(at.yaw)
  const local=(x,y,z)=>[at.x+x*v-z*u,y,at.z+x*u+z*v]
  window.nextShot=(fraction,exterior=true)=>{
    g.ui.root.hidden=exterior
    if(exterior)rc.lens=state=>{
      defaultCamera(state)
      const cam=rc.camera
      cam.position.set(...local(2.84*direction,1.58,-4.62))
      cam.lookAt(...local(0,.965,0))
      cam.fov=27
      cam.updateProjectionMatrix();cam.updateMatrixWorld()
    }
    else rc.lens=defaultCamera
    for(let i=0;i<50&&s.handover&&s.handover.progress<fraction;i++)tick()
    if(fraction>1)for(let i=0;i<26;i++)g.step(dt,{gas:1})
    rc.draw(g,dt)
    if(!exterior)g.ui.update()
    return inspectRide()
  }
  return {...inspectRide(),label:g.rideTarget?.label,paused:g.paused,mobile:g.mobile,kind,width}
}

async function room(id){
  const g=window.rc
  if(!window.pausedFrame){
    g.suspend('test',true)
    g.frame=()=>{}
    window.pausedFrame=true
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    document.getElementById('splash').hidden=true
    g.started=true
    g.ui.root.hidden=false
    g.load(true,{explore:{location:{x:3938,z:1418,yaw:0}}})
    g.input.layout()
    g.suspend('test',false)
  }
  g.room?.dispose()
  const {makeRoom}=await import('/src/indoors/index.js')
  const d=g.world.doors[id]
  const t=d.tenants.find(a=>a.type==='outpost')
  if(!t)throw new Error('outpost missing at '+id)
  const r=g.room=makeRoom(d,t)
  g.door=d
  g.tenant=t
  g.outside={x:d.x,z:d.z,yaw:0}
  g.partner=null
  g.cameraYaw=0;g.pitch=.093
  g.player={...r.start,hp:100,role:'Даня',speed:0,ground:0}
  g.ui.root.hidden=true
  if(window.defaultCamera)g.graphics.lens=defaultCamera
  r.update(.016,g.player,982)
  g.graphics.draw(g,1/30)
  return {id,title:t.name,addr:d.b.addr,category:r.shop.category,item:r.shop.item,profile:r.profile.code,
    width:r.width,depth:r.depth,error:g.graphics.renderer.getContext().getError()}
}
try{
  for(const width of widths){
    const mobile=width<=900
    const page=await browser.newPage({viewport:{width,height:Math.round(width*9/16)},isMobile:mobile,hasTouch:mobile})
    page.on('pageerror',e=>{issues.push(e.message);console.error(e.message)})
    await page.addInitScript(q=>localStorage.setItem('red-city-prefs',JSON.stringify({audio:false,quality:q,full:false})),mobile?0:2)
    await page.goto(url+'/')
    await page.waitForSelector('#free',{timeout:140000})
    const capture=name=>page.screenshot({path:join(out,width+'-'+name+'.jpg'),quality:94})
    for(const kind of (process.env.RIDERS||'bicycle,scooter,motorcycle').split(',').filter(k=>k!=='none')){
      const data=await page.evaluate(prepare,{width,kind})
      console.log('before',JSON.stringify(data))
      assert.equal(data.paused,false)
      assert.ok(data.label?.includes('Забрать'))
      if(kind==='bicycle')await capture('button')
      if(mobile)await page.locator('[data-pad="car"]').tap({timeout:5000})
      else await page.keyboard.press('f')
      const first=await page.evaluate(()=>inspectRide())
      assert.ok(first.same&&first.original&&!first.still&&first.waiting&&!first.charge,JSON.stringify(first))
      for(const fraction of (kind==='bicycle'?[0,.26,.56,.79,1,2]:[.32,.68,2])){
        const r=await page.evaluate(f=>nextShot(f,f<=1),fraction)
        assert.ok(r.original&&r.same&&!r.charge&&r.error===0,JSON.stringify(r))
        if(fraction===2){
          assert.ok(!r.waiting&&r.speed>0,JSON.stringify(r))
          const overlap=await page.evaluate(()=>{
            const [a,b]=['#subtitle','#hint'].map(id=>document.querySelector(id).getBoundingClientRect())
            return Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*
              Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top))
          })
          assert.equal(overlap,0,'A notification covered a witness subtitle')
          console.log('after',JSON.stringify(r))
        }
        await capture(kind+'-'+Math.round(fraction*100))
      }
    }
    for(const key of (process.env.PARCELS||'213,366,1046,109,434').split(',').filter(k=>k!=='none')){
      const r=await page.evaluate(room,+key)
      console.log('pickup',JSON.stringify(r))
      assert.equal(r.category,'parcel')
      assert.equal(r.item,'Посылка')
      assert.equal(r.error,0)
      await capture('door-'+key)
    }
    await page.close()
  }
  assert.deepEqual(issues,[])
}finally{await browser.close()}
