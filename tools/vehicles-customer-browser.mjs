import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import stops from '../src/cab-stops.json' with {type:'json'}

const [,,out='/tmp/red-city-order',...names]=process.argv
const cases=names.length?names:['79-wave','79-door','8-wave','8-door']
const base=process.env.QA_URL||'http://127.0.0.1:5187'
const q=Number(process.env.Q||1)
const errors=[]
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const view=await browser.newPage({viewport:{width:1088,height:596}})
view.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
view.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-270))})
try{
  let previous
  for(const name of cases){
    const [id,phase='door',time='985']=name.split('-')
    const stop=stops[id],minutes=+time
    if(previous!==id){
      await view.goto(base+'/qa.html?q='+q+'&pos='+[stop.x,stop.z,stop.yaw,.13,minutes].join(','))
      await view.waitForFunction(()=>window.s&&window.render,null,{timeout:100000})
      previous=id
    }
    const state=await view.evaluate(async({q,minutes,id,stop,phase})=>{
      const {s,rc}=window
      const {Life,localModel}=await import('/src/life/index.js')
      const {Parking}=await import('/src/life/bays.js')
      const {forecast}=await import('/src/render/sky.js')
      const {poseCar}=await import('/src/vehicles/index.js')
      const life=s.life=new Life(rc.world,{quality:q,fixture:(x,z,r)=>s.fixtures.at(x,z,r)})
      s.photo=false;s.vehicleView=phase==='cabin'?'inside':'outside';s.partner=null
      s.minutes=minutes;s.weather=forecast(minutes)
      Object.assign(life,{rain:s.weather.rain,minutes})
      const {x,z,yaw}=stop
      const u=Math.sin(yaw),v=Math.cos(yaw)
      const off=phase==='wave'?-3.9:-1.6
      const p=s.player={x:x+off*u,z:z-off*v,yaw,role:'Даня',hp:100,speed:0}
      const c=s.car=p.car={x:p.x,z:p.z,yaw,variant:0,hp:100,speed:0,color:0x852d32,cab:true,owned:true,driven:true}
      life.cars.push(c)
      s.fixtures.refresh(p)
      const parked=s.parking=new Parking()
      parked.update(life,p,localModel)
      const variant=id%24
      life.player=p
      const n=life.customerAt(stop,variant)
      if(!n)return {missing:true}
      life.update(1/30,p)
      s.t=life.time;s.cameraYaw=yaw+(phase==='wave'?-.42:phase==='cabin'?1.31:-2.09)
      s.pitch=.151
      rc.sync(s,1/30)
      const model=rc.cars.get(c)
      let seated
      for(let f=0;f<250;f++){
        if(f===23&&!life.taxiStop(c,1,[variant]))return {missing:true}
        if(f>=23)life.customerAt(null)
        life.update(1/30,p)
        s.t=life.time
        if(model)poseCar(model,c,s.t,0,false,minutes)
        if(n.embarked)seated??=f
        if(phase==='wave'?f===18:phase==='walk'?f===34:phase==='door'?n.ride?.progress>.29:f>seated+18)break
      }
      rc.terrain.update(p,s.t,s.weather.wet,true,s.cameraYaw)
      for(let i=0;i<2;i++){window.render();s.t+=1/30}
      return {actor:n.variant,gesture:n.gesture,progress:n.ride?.progress,inside:n.embarked,
        pending:c.pendingSeats,lost:life.customerLost,err:rc.renderer.getContext().getError(),calls:rc.film.stats.calls}
    },{q,minutes,id:+id,stop,phase})
    if(state.err||state.missing||state.lost)errors.push(name+' actor or WebGL error')
    console.log(name,JSON.stringify(state))
    if(!state.missing)await view.screenshot({path:join(out,name+'.jpg'),quality:92})
  }
}finally{await browser.close()}
if(errors.length){console.log(errors.slice(0,5));process.exitCode=1}
