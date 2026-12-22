import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const [, ,out='/tmp/red-city-two-wheel',...names]=process.argv
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
let page,lastKey
const errors=[]
try{
  for(const name of names.length?names:['go-front','go-side','go-walk','go-bay','go-mobile']){
    const [model,mode]=name.split('-')
    const slope=['steps','descent','slope','hill','crest','deck','slim'].includes(mode)
    const q=mode==='mobile'||mode==='slim'?0:1
    if(!page||q!==lastKey){
      if(page)await page.close()
      lastKey=q
      page=await browser.newPage({viewport:q===0?{width:896,height:414}:{width:1216,height:728}})
      page.on('pageerror',err=>{errors.push(String(err));console.error(err.message)})
      page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
      const base=process.env.QA_URL||'http://127.0.0.1:5187/qa.html'
      const coord=slope?'861,-360,1.64,.09,978':'2436.35,-477.43,2.55,.09,972'
      await page.goto(base+'?q='+q+'&pos='+coord+(q===0?'&mobile=1':''))
      await page.waitForFunction(()=>window.s&&window.render,null,{timeout:90000})
    }
    const stats=await page.evaluate(async({model,mode,q,slope})=>{
      const {s,rc}=window
      const {forecast}=await import('/src/render/sky.js')
      const {blankScooter,link}=await import('/src/life/scooter-motion.js')
      const {Scooters}=await import('/src/vehicles/scooters.js')
      const life=s.life
      s.q=life.quality=q
      s.t=life.time=0
      life.cars.length=0
      life.seed=0x121026
      life.reset()
      s.minutes=mode==='lights'?1297:978
      s.weather=forecast(s.minutes)
      const p=s.player={role:'Даня',x:2436.35,z:-477.43,yaw:1.9,speed:0,hp:100}
      if(slope){
        const deck=life.world.sites.riverBridges.find(b=>b.id===
          (mode==='slope'?4242:mode==='deck'?4557:3045))
        const dir=mode==='descent'||mode==='slope'?-1:1
        const at=['deck','crest'].includes(mode)?deck.length*.5:-6
        const pos=deck.at(at,mode==='slope'?-.68:0)
        Object.assign(p,pos,{ground:life.world.walkSpan(pos.x,pos.z),yaw:Math.atan2(deck.c*dir,-deck.s*dir)})
      }
      s.cameraYaw=p.yaw
      s.pitch=.141
      s.fixtures.refresh(p)
      life.update(1/30,p)
      let ride=life.scooters.find(u=>u.model===model&&u.parked)
      if(slope){
        const {ridingZone}=await import('/src/life/scooter-map.js')
        ride=blankScooter(p,'probe',model)
        life.scooters.push(ride)
        link(ride,p,ridingZone(life.world,ride))
        ride.speed=ride.kind==='motorcycle'?5:1.41
        ride.footDown=0
        for(let i=0;i<6;i++){
          life.rideScooter(p,{gas:1},1/30)
          life.update(1/30,p)
        }
        rc.terrain.update(p,0,s.weather.wet,true)
      }else if(mode==='traffic'){
        for(let i=0;i<60;i++)life.update(1/30,p)
        ride=life.scooters.find(u=>u.model===model&&u.ai)
        if(!ride)throw Error('Rider missing')
        s.cameraYaw=Math.atan2(ride.x-p.x,p.z-ride.z)
      }else if(mode!=='bay'){
        const unit=blankScooter(p,'test',model)
        life.scooters.push(unit)
        link(unit,p,{walking:mode==='walk',limit:5.5})
        unit.speed=p.speed=mode==='walk'?1.4:5
        unit.footDown=0;unit.crank=1.22
        if(mode==='turn'){unit.lean=-.17;unit.turn=.34}
        if(mode==='lights')unit.braking=true
        ride=unit
      }
      window.ride=ride
      const display=rc.scooters||(window.visual??=new Scooters(rc.scene))
      display.update(life,s.t,.4)
      let triangles=0,parts=0
      for(const m of display.group.children)if(m.count>0){
        parts++;triangles+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3*m.count
      }
      for(let i=0;i<3;i++){window.render();s.t+=1/30}
      return {people:life.people.length,fleet:life.scooters.length,parts,triangles,quality:q,grade:ride?.grade,ground:ride?.ground,walking:ride?.walking}
    },{model,mode,q,slope})
    await page.waitForTimeout(170)
    await page.evaluate(({mode,slope})=>{
      const {rc,ride}=window
      window.render()
      if(mode==='mobile'||mode==='follow')return
      const {camera}=rc
      const at=(d,b,h)=>[ride.x+d*Math.sin(ride.yaw)+b*Math.cos(ride.yaw),h,ride.z-d*Math.cos(ride.yaw)+b*Math.sin(ride.yaw)]
      const parked=mode==='bay'
      camera.fov=parked?37:38
      camera.position.set(...at(parked?1.83:mode==='side'?-.54:2.81,parked?-2.25:mode==='side'?3.88:2.54,parked?1.43:1.31))
      camera.lookAt(...at(0,mode==='walk'?.19:0,parked?.58:1.02))
      if(slope){
        const wide=['crest','deck'].includes(mode)
        camera.fov=wide?37:51
        const eye=wide?3.7:mode==='descent'?2.08:mode==='slope'?2.17:mode==='hill'?2.51:-2.34
        const side=wide?1.69:mode==='slope'?-2.64:mode==='hill'?-1.82:2.08
        camera.position.set(...at(eye,side,ride.ground+1.12+Math.sin(ride.grade)*eye))
        camera.lookAt(...at(0,ride.walking?.2:0,ride.ground+.92))
      }
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      rc.film.render(rc.renderer,rc.scene,camera,rc.q)
    },{mode,slope})
    await page.screenshot({path:join(out,name+'.jpg'),quality:92})
    console.log(JSON.stringify({name,...stats}))
    if(errors.length)throw Error(errors.join('\n').slice(0,1024))
  }
}finally{await browser.close()}
