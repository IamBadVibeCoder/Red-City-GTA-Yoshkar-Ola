// Take an eye-level photograph of a naturally moving cyclist. The
// observer can approach the lane, but no vehicles or bystanders move
// except through Life.update. A separate close shot checks the sign.
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'

const [,,out='/tmp/red-city-cycleway',...names]=process.argv
const cases=names.length?names:['51355','51364','51388','plate']
const base=process.env.QA_URL||'http://127.0.0.1:5187'
const q=Number(process.env.Q||2)
const errors=[]
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const width=Number(process.env.WIDTH||1152),mobile=width<=900
const view=await browser.newPage({viewport:{width,height:Math.round(width*9/16)},isMobile:mobile,hasTouch:mobile})
if(mobile)await view.addInitScript(()=>document.addEventListener('DOMContentLoaded',()=>{
  const meta=document.createElement('meta')
  meta.name='viewport'
  meta.content='width=device-width, initial-scale=1'
  document.head.append(meta)
}))
view.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
view.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-270))})
try{
  await view.goto(base+'/qa.html?q='+q+(mobile?'&mobile=1':'')+'&pos=393,-122,.3,.04,997')
  await view.waitForFunction(()=>window.s&&window.render,null,{timeout:100000})
  for(const name of cases){
    const data=await view.evaluate(async({q,name})=>{
      const {s,rc}=window
      const {Life,localModel}=await import('/src/life/index.js')
      const {Parking}=await import('/src/life/bays.js')
      const {point,gap,yawTo,sin,cos}=await import('/src/life/math.js')
      const {dedicatedCycleway}=await import('/src/life/cycle-space.js')
      const world=rc.world,dt=1/30
      const life=s.life=new Life(world,{quality:q,fixture:(x,z,d)=>s.fixtures.at(x,z,d)})
      s.parking=new Parking()
      const p=s.player={x:2231.8,z:1011.6,yaw:0,speed:0,hp:100,role:'Даня',ground:0}
      s.photo=true;s.zoom=42;s.partner=null
      s.vehicleView='outside'
      Object.assign(life,{rain:0,minutes:997,peopleRange:[92,128,155][q],carRange:[165,220,285][q]})
      let actor,info={}
      const step=()=>{
        s.parking.update(life,p,localModel)
        life.update(dt,p)
        s.t=life.time
      }
      if(name==='plate'){
        s.fixtures.refresh(p)
        const o=[...s.fixtures.objects.values()].find(o=>o.kind==='stop'&&gap(o.signal,p)<.16)
        if(!o)return {missing:'stop'}
        p.x=o.x-o.sin*2.7+o.cos*.41
        p.z=o.z+o.cos*2.7+o.sin*.41
        s.cameraYaw=p.yaw=yawTo(p,o)
        s.pitch=-.095;s.zoom=25
        life.cameraYaw=p.yaw
        step()
        info.stop=o.signal.name
      }else{
        const link=world.segments[+name]
        const at=point(link,link.len*(link.dx<0?.29:.39))
        const foot=world.nearest(at.x,at.z,24,a=>a.r.type==='footway')
        p.x=foot.x;p.z=foot.z
        life.cameraYaw=p.yaw=Math.atan2(link.dx,-link.dz)
        s.fixtures.refresh(p)
        for(let i=0;i<30*58;i++){
          step()
          actor=life.people.find(n=>n.scooter?.ai&&n.walk?.segment&&dedicatedCycleway(n.walk.segment)&&
            !n.scooter.walking&&n.speed>1.3&&gap(n,p)<35&&n.walk.t>7&&n.walk.t<n.walk.segment.len-12)
          if(actor)break
        }
        if(!actor)return {missing:'rider'}
        const track=actor.walk.segment
        const camera=point(track,actor.walk.t+5.51,track.dx<0?2.54:-2.54)
        s.player=life.player={...p,x:camera.x,z:camera.z}
        s.cameraYaw=s.player.yaw=yawTo(camera,actor)
        s.pitch=.114
        info.rider=actor.scooter.model
        info.speed=actor.speed
        info.lane=track.id
      }
      // Warm the actor and terrain models without changing the observation.
      for(let i=0;i<2;i++){window.render();s.t+=dt}
      for(let i=0;i<16;i++)rc.sync(s,dt)
      window.render()
      return {...info,t:life.time,people:life.people.length,err:rc.renderer.getContext().getError(),
         calls:rc.film.stats.calls,triangles:rc.film.stats.triangles}
    },{q,name})
    console.log(name,JSON.stringify(data))
    if(data.err||data.missing){errors.push(name+' '+(data.err||data.missing));continue}
    await view.screenshot({path:join(out,name+'.jpg'),quality:92})
  }
}finally{await browser.close()}
if(errors.length){console.log(errors.slice(0,5));process.exitCode=1}
