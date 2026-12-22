import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'

const [,,out='/tmp/red-city-elevations',...names]=process.argv
const cases=names.length?names:['west','east','north','south','varaksa']
const presets={west:[92,-24.76,'7'],east:[92,6.58,'7'],north:[2618,-24.77,'10'],south:[2618,5.63,'10'],varaksa:[117,5.73,'6-П']}
const base=process.env.QA_URL||'http://127.0.0.1:5187'
const q=Number(process.env.Q||1)
const errors=[]
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const view=await browser.newPage({viewport:{width:1088,height:596}})
view.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
view.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-270))})
try{
  await view.goto(base+'/qa.html?q='+q+'&pos=543,620,.7,.04,985')
  await view.waitForFunction(()=>window.s&&window.render,null,{timeout:100000})
  for(const name of cases){
    const [which,angle='14']=name.split('_')
    const [id,v,ref]=presets[which]
    const state=await view.evaluate(async({q,id,v,ref,angle})=>{
      const {s,rc}=window
      const {Life}=await import('/src/life/index.js')
      const {publicLines}=await import('/src/life/transit.js')
      const {yawTo}=await import('/src/life/math.js')
      const world=rc.world,b=world.sites.roadBridges[id],middle=b.length*.5
      const spot=b.at(middle,v)
      const dir=v<0?-1:1
      const p=s.player={...spot,ground:b.height(spot.x,spot.z),yaw:0,hp:100,speed:0}
      const life=s.life=new Life(world,{quality:q,fixture:(x,z,r)=>s.fixtures.at(x,z,r)})
      life.serviceLines=publicLines.filter(l=>l.ref===ref)
      Object.assign(life,{minutes:s.minutes,rain:s.weather.rain})
      s.photo=true;s.zoom=63;s.partner=null
      s.fixtures.refresh(p)
      let bus,side
      for(let f=0;f<1200;f++){
        life.update(1/30,p)
        bus??=life.cars.find(c=>c.transit)
        if(!bus)continue
        side=(bus.z-b.z0)*b.c-(bus.x-b.x0)*b.s
        const u=(bus.x-b.x0)*b.c+(bus.z-b.z0)*b.s
        const sign=Math.sin(bus.yaw)*b.c-Math.cos(bus.yaw)*b.s
        if(bus.ground>.4&&Math.abs(u-middle)<=Math.abs(angle)&&Math.sign(sign)===Math.sign((middle-u)*angle))break
      }
      const look=bus&&bus.ground>.25?bus:b.at(middle-dir*34,v-dir*4.4)
      s.cameraYaw=p.yaw=yawTo(p,look)
      s.pitch=.012
      s.t=life.time
      rc.terrain.update(p,s.t,s.weather.wet,true,s.cameraYaw)
      for(let i=0;i<2;i++){window.render();s.t+=1/30}
      const tips=rc.cars.get(bus)?.userData.vehicle.collectors?.tips||[]
      return {id,g:p.ground,ref,side,y:bus?.ground,t:life.time,contacts:tips.filter(t=>Number.isFinite(t.score)).length,
        actors:life.cars.filter(c=>c.ground).length,walk:life.people.filter(n=>n.ground).length,
        err:rc.renderer.getContext().getError(),calls:rc.film.stats.calls}
    },{q,id,v,ref,angle:+angle})
    if(state.err)errors.push(name+' WebGL error')
    console.log(name,JSON.stringify(state))
    await view.screenshot({path:join(out,name+'.jpg'),quality:92})
  }
}finally{await browser.close()}
if(errors.length){console.log(errors.slice(0,5));process.exitCode=1}
