import { chromium } from 'playwright'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'

const presets=[
  'med-bench:med:1:985:8:bench:.53:2.99:.242:46',
  'park-bench:park:1:985:12:bench:-.82:2.91:.267:47',
  'rain2:quay:0:930:52:umbrella:.27:3.37:.184:48',
  'photo:quay:2:985:42:cameraLift:1.817:2.46:.131:48',
  'run2:park:1:490:28:jog:-.43:3.35:.171',
  'rain-night:med:1:1108:48:umbrella:.39:3.45:.106',
]
const [,,out='/tmp/red-city-visitors',...names]=process.argv
const base=process.env.QA_URL||'http://127.0.0.1:5187'
const shots=names.length?presets.filter(s=>names.includes(s.split(':')[0])):presets
if(!shots.length)throw Error('Choose a preset from '+presets.map(s=>s.split(':')[0]).join(', '))
await mkdir(out,{recursive:true})
const c=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const view=await c.newPage({viewport:{width:1088,height:596}})
const errors=[]
view.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
view.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-270))})
const places={med:'-5338,84,1.4,.061,985',patr:'1064,-302,-.21,.08,978',quay:'1228.05,-46.8,.20,-.017,978',park:'-12.15,-244.1,.19,.014,916',stop:'1177,-414,3.54,.063,985'}
try{
  for(const inp of shots){
   const [name,spot='med',q='1',minute='985',wait='8',who,side='0',distance='2.9',pitch='.18',zoom='47']=inp.split(':')
   await view.goto(base+'/qa.html?q='+q+'&pos='+places[spot])
   await view.waitForFunction(()=>window.s&&window.render,null,{timeout:100000})
   const state=await view.evaluate(async({q,minute,wait,who,side,distance,pitch,zoom})=>{
     const {s,rc}=window
     const {Life}=await import('/src/life/index.js')
     const {forecast}=await import('/src/render/sky.js')
     const parked=s.life.cars.filter(c=>c.parked)
     const life=new Life(rc.world,{quality:+q,fixture:(x,z,r)=>s.fixtures.at(x,z,r)})
     s.life=life
     life.cars=parked
     life.minutes=s.minutes=+minute
     s.weather=forecast(+minute)
     life.rain=s.weather.rain
     for(let i=0;i<+wait;i++){s.life.update(1/30,s.player);s.t+=1/30}
     const group=life.people.slice().sort((a,b)=>Math.hypot(s.player.x-a.x,s.player.z-a.z)-Math.hypot(s.player.x-b.x,s.player.z-b.z))
     const pick=group.find(n=>n[who])
     if(who&&pick){
      const y=pick.yaw+Math.PI+(+side)
      s.cameraYaw=y;s.pitch=+pitch;s.photo=true;s.zoom=+zoom
      Object.assign(s.player,{x:pick.x-Math.sin(y)*distance,z:pick.z+Math.cos(y)*distance,yaw:y,ground:pick.ground})
     }
     for(let i=0;i<3;i++){window.render();s.t+=1/30}
     const stats=rc.film.stats
     const data=pick&&rc.playerModels.get(pick)?.userData
     return {rain:life.rain,seats:group.filter(n=>n.bench).length,runners:group.filter(n=>n.jog).length,canopies:group.filter(n=>n.umbrella>.3).length,
       actor:pick&&[pick.variant,pick.bench?.phase,pick.reading,pick.shade,pick.umbrella,pick.gesture,pick.x,pick.z,pick.yaw,data?.skin,data?.lod],
       err:rc.renderer.getContext().getError(),calls:stats.calls,triangles:stats.triangles}
   },{q,minute,wait,who,side,distance,pitch,zoom})
   if(!state.actor||state.err)errors.push(name+' actor or WebGL context unavailable')
   console.log(name,JSON.stringify(state))
   await view.screenshot({path:join(out,name+'.jpg'),quality:92})
  }
}finally{await c.close()}
if(errors.length){console.log(errors.slice(0,5));process.exitCode=1}
