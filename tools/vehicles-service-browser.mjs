// Take eye-level observations of a real service approaching a stop. The
// inspector follows the event by address and never repositions an NPC.
import {chromium} from 'playwright'
import {mkdir,readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {World} from '../src/geo/index.js'
import {publicLines} from '../src/life/transit.js'
import {boardingPoint} from './vehicles-transit.mjs'

const world=new World(JSON.parse(await readFile(new URL('../public/data/world.json',import.meta.url))))
const [,,out='/tmp/red-city-platforms',...names]=process.argv
const cases={
  station:['М12',17,1,985,'Вокзал'],
  market:['10',14,2,985,'Патриаршая площадь'],
  east:['6-П',20,0,985,'Интернатская улица'],
  rain:['7-П',31,2,930,'Микрорайон Юбилейный'],
  coach:['24-П',32,1,985,'Автобаза'],
  factory:['8',26,1,985,'Улица Машиностроителей'],
  hospital:['8',44,2,1108,'Госпиталь'],
}
const base=process.env.QA_URL||'http://127.0.0.1:5187'
const shots=names.length?names:['station-wave','station-doors','station-wires','east-wait','rain-doors','coach-wait']
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const view=await browser.newPage({viewport:{width:1088,height:596}})
const errors=[]
view.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
view.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-270))})
try{
  let previous
  for(const name of shots){
    const [spot,phase='doors',angle='0']=name.split('-')
    const [route,id,q,minutes,place]=cases[spot]
    const line=publicLines.find(l=>l.ref===route&&l.stops[id]?.name===place)
    if(!line)throw Error('Missing stop '+route+' '+place)
    const p=boardingPoint(world,line,line.stops[id])
    if(previous!==spot){
      await view.goto(base+'/qa.html?q='+q+'&pos='+[p.x,p.z,0,.072,minutes].join(','))
      await view.waitForFunction(()=>window.s&&window.render,null,{timeout:100000})
      previous=spot
    }
    const state=await view.evaluate(async({q,minutes,id,p,lineIndex,phase,angle})=>{
      const {s,rc}=window
      const {Life}=await import('/src/life/index.js')
      const {publicLines}=await import('/src/life/transit.js')
      const {forecast}=await import('/src/render/sky.js')
      const {gap,yawTo}=await import('/src/life/math.js')
      const {poseCar}=await import('/src/vehicles/index.js')
      const line=publicLines[lineIndex]
      const stop=line.stops[id]
      const player=s.player={...p,yaw:0,hp:100,speed:0}
      s.photo=true;s.zoom=57;s.partner=null
      s.minutes=minutes;s.weather=forecast(minutes)
      s.fixtures.refresh(p)
      const life=s.life=new Life(rc.world,{quality:q,fixture:(x,z,r)=>s.fixtures.at(x,z,r)})
      Object.assign(life,{rain:s.weather.rain,minutes,serviceLines:[line]})
      const goal=phase==='doors'?1.31:phase==='wait'?2.15:phase==='wires'?3.15:0
      let bus,at,wave,found=false
      for(let i=0;i<30*58;i++){
        life.update(1/30,player)
        if(!bus)bus=life.cars.find(c=>c.transit&&gap(c.next,stop)<14)
        if(!bus)continue
        if(!wave&&life.people.some(n=>n.gesture==='wave'&&n.stopLook?.bus===bus))wave=life.time
        if(!at&&bus.doorsOpen)at=life.time
        if(phase==='wave'?wave&&life.time-wave>.47:at&&life.time-at>=goal){found=true;break}
      }
      if(!found)return {missing:true}
      const u=Math.sin(bus.yaw),v=Math.cos(bus.yaw)
      const atBus=(ahead,side)=>({x:bus.x+u*ahead+v*side,z:bus.z-v*ahead+u*side})
      const look=life.people.find(n=>n.stopLook?.bus===bus&&n.gesture==='wave')
      const target=phase==='wave'?look||stop:phase==='wires'?atBus(-2,0):atBus(.15,2.1)
      const camera=phase==='wave'?{x:target.x+u*(4.15+angle)+v*2.36,z:target.z-v*(4.15+angle)+u*2.36}:
        phase==='wires'?atBus(-8.1-angle,10.6):atBus(5.43+angle,7.44)
      s.player={...player,...camera,yaw:yawTo(camera,target)}
      s.cameraYaw=s.player.yaw+(phase==='wave'?-.22:0)
      s.pitch=phase==='wires'?-.092:.059
      // Warm the same model through the time that the gates were open.
      // No extra simulation step or passenger transfer occurs while posing.
      s.t=life.time-Math.min(1,goal)
      rc.sync(s,1/30)
      const model=rc.cars.get(bus)
      if(!model)return {missing:true}
      for(let frame=0;frame<Math.min(1,goal)*30;frame++){
        s.t+=1/30
        poseCar(model,bus,s.t,0,false,minutes)
      }
      for(let i=0;i<2;i++){window.render();s.t+=1/30}
      const tips=model.userData.vehicle?.collectors?.tips||[]
      return {t:life.time,stop:stop.name,route:bus.routeNumber,wave:!!look,doors:bus.doorsOpen,
        aboard:bus.riders.length,boarding:life.people.filter(n=>n.board?.bus===bus).length,
        out:life.people.filter(n=>n.leaveBus?.bus===bus).length,contacts:tips.filter(t=>Number.isFinite(t.score)).length,
        err:rc.renderer.getContext().getError(),calls:rc.film.stats.calls,triangles:rc.film.stats.triangles}
    },{q,minutes,id,p,lineIndex:publicLines.indexOf(line),phase,angle:+angle})
    if(state.err||state.missing)errors.push(name+' actor or WebGL error')
    console.log(name,JSON.stringify(state))
    if(!state.missing)await view.screenshot({path:join(out,name+'.jpg'),quality:92})
  }
}finally{await browser.close()}
if(errors.length){console.log(errors.slice(0,5));process.exitCode=1}
