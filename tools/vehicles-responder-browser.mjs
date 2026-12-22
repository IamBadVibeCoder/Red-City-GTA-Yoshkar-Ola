// Run real emergency crews on a mapped street. Only the initial fall is staged.
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'

const [,,out='/tmp/red-city-response',...names]=process.argv
const cases=names.length?names:['drive','unload','approach','assess','seat']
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
  await view.goto(base+'/qa.html?q='+q+(mobile?'&mobile=1':'')+'&pos=2390,405,.3,.04,997')
  await view.waitForFunction(()=>window.s&&window.render,null,{timeout:100000})
  for(const name of cases){
    const data=await view.evaluate(async({q,name})=>{
      const {s,rc}=window
      const {Life}=await import('/src/life/index.js')
      const {point,yawTo,sin,cos}=await import('/src/life/math.js')
      const {besideRoad}=await import('/src/life/people.js')
      const {fall}=await import('/src/ragdoll.js')
      const w=rc.world,dt=1/30,fixtures=s.fixtures
      const [take,key,ratio,timing,flip,live]=name.split(',')
      const id=Number(key||17328),at=Number(ratio||.4),traffic=live==='t'
      const count=Number(timing||({drive:83,unload:17,approach:36,assess:41,seat:12}[take]||1))
      const link=w.segments[id],mid=point(link,link.len*at,link.r.width/2+.63)
      fixtures.refresh(mid)
      const lines=[]
      const life=new Life(w,{quality:q,say:(n,l)=>lines.push(l.index),fixture:(x,z,d)=>fixtures.at(x,z,d)})
      const p=life.player={...point(link,link.len*at+2,link.r.width*.5+3.1),yaw:Math.atan2(link.dx,-link.dz),speed:0,role:'Даня',hp:100}
      life.cameraYaw=p.yaw
      if(!traffic)life.refreshAt=Infinity
      const victim=besideRoad(life,mid,1)
      if(victim){
        Object.assign(victim,mid,{speed:0,hp:34,hitUntil:5.2,down:2.3})
        fall(victim,0,-1,8,'car')
        life.people=[victim]
      }
      let last,hero,van,settled=0
      let phases=[]
      for(let i=0;i<30*58;i++){
        life.update(1/30,p)
        const e=life.emergency
        if(e&&e.phase!==phases.at(-1))phases.push(e.phase)
        if(e){
          van=e.car
          hero=e.actor
          const t=e.phase
          if(take===t&&++settled>=count)break
          last=e
        }else if(last||life.time>4)break
      }
      const info={street:link.r.name,id,at,traffic,q,phases,lines,blocked:w.blocked(mid.x,mid.z,.32)||!!fixtures.at(mid.x,mid.z,.32),time:+life.time.toFixed(1),embarked:!!hero?.embarked,health:victim?.hp,parked:van?.parked}
      if(!van||settled<count)return {...info,missing:'response'}
      s.life=life
      const side=Number(flip||-1)
      const looking=take==='assess'
      const target=looking?{x:(victim.x+hero.x)*.5,z:(victim.z+hero.z)*.5}:take==='drive'?van:
        take==='approach'?{x:hero.x*.72+van.x*.28,z:hero.z*.72+van.z*.28}:hero
      const u=sin(van.yaw),v=-cos(van.yaw)
      const lateral=side*({drive:4.7,assess:2.4,approach:4.6}[take]||3.2)
      const forward=({drive:5.2,assess:2.32,approach:3.74}[take]||3.02)
      Object.assign(p,{x:target.x-v*lateral+u*forward,z:target.z+u*lateral+v*forward})
      p.ground=w.floor(p.x,p.z)
      s.player=p
      s.photo=true;s.zoom=looking?37:take==='drive'?32:40
      s.partner=null
      s.vehicleView='outside'
      s.pitch=looking?.324:take==='drive'?.076:.178
      s.t=life.time
      life.cameraYaw=s.cameraYaw=p.yaw=yawTo(p,target)
      fixtures.refresh(p)
      info.pose=[hero?.crouch,hero?.treating]
      info.zone=[p.x,p.z]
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
