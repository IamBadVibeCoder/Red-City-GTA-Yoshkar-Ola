// Observe moving traffic from the pavement, looking upstream. Cars and
// people come from the usual Life update, including parking and lamps.
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'

const [,,out='/tmp/red-city-lanes',...names]=process.argv
const cases=names.length?names:['17328','669','45361','61099']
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
      const {Life,localModel}=await import('/src/life/index.js')
      const {Parking}=await import('/src/life/bays.js')
      const {point,yawTo,sin,cos}=await import('/src/life/math.js')
      const w=rc.world,dt=1/30
      const life=s.life=new Life(w,{quality:q,fixture:(x,z,d)=>s.fixtures.at(x,z,d)})
      s.parking=new Parking()
      const [id,side=1,at=.67,take=0]=name.split(',').map(Number)
      const link=w.segments[id],mid=point(link,link.len*at)
      s.fixtures.refresh(mid)
      let camera
      for(const drift of [0,1.3,-1.3,3.8,-3.8,7.5,-7.5,13]){
        const place=point(link,link.len*at+drift,side*(link.r.width*.5+1.15))
        if(w.blocked(place.x,place.z,.6)||s.fixtures.at(place.x,place.z,.82))continue
        camera=place
        break
      }
      if(!camera)return {missing:'pavement'}
      const p=s.player={...camera,yaw:0,speed:0,hp:100,role:'Даня',ground:w.floor(camera.x,camera.z)}
      const target=point(link,link.len*at-19.5)
      s.photo=true;s.zoom=46;s.partner=null
      s.vehicleView='outside'
      s.pitch=.114
      life.cameraYaw=s.cameraYaw=p.yaw=yawTo(p,target)
      Object.assign(life,{rain:0,minutes:997,peopleRange:[92,128,155][q],carRange:[165,220,285][q]})
      let info={}
      for(let i=0;i<30*36;i++){
        s.parking.update(life,p,localModel)
        life.update(dt,p)
        s.t=life.time
        if(i<30*1.6)continue
        const seen=[]
        for(const c of life.cars){
          if(!c.route||c.parked||c.speed<.78)continue
          const x=c.x-p.x,z=c.z-p.z,ux=sin(p.yaw),uz=-cos(p.yaw)
          const depth=x*ux+z*uz
          if(depth<7||depth>46||Math.abs(x*uz-z*ux)>depth*.64)continue
          seen.push([c.model||c.variant,Math.round(c.speed*3.6),c.route.lane,Math.round(depth)])
        }
        info={street:link.r.name,lanes:link.r.lanes,seen}
        if(take?life.time>=take:seen.length>=(i>30*20?1:2)&&seen.some(n=>n[3]<20))break
      }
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
