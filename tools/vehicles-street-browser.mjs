// Fixed eye-level views on the same pavements as vehicles-queue.mjs.
// Leave the actors, weather and the player's location unchanged during the exposure.
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'

const presets={
// quality, minutes since midnight, simulation ticks, observer x, z, yaw
  bridge:[1,985,384,812.6505783192808,-582.9939080863394,-1.7453292519943289],
  victory:[2,985,1038,-223,-324,0],
  petrov:[0,930,342,1709,331,3.141592653589793],
  pushkin:[0,985,498,90,99,0],
  lenin:[1,1108,390,2178,1000,0],
  chavaina:[2,930,420,1199,204,0],
  med:[1,985,276,-3816,-72,0],
  rail:[0,985,168,-344.3494216807192,1942.9939080863394,-1.396263401595464],
  stadium:[2,985,114,-926.0814157129579,-1190.5,-1.047197551196598],
  uraeva:[1,985,216,2458.6505783192806,-473.0060919136606,-1.3962634015954627],
}
const [,,out='/tmp/red-city-pavement',...names]=process.argv
const base=process.env.QA_URL||'http://127.0.0.1:5187'
const shots=names.length?names:Object.keys(presets)
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const view=await browser.newPage({viewport:{width:1088,height:596}})
const errors=[]
view.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
view.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-270))})
try{
  for(const name of shots){
    if(!(name in presets))throw Error('Choose a preset from '+Object.keys(presets))
    const [q,minutes,frames,x,z,yaw]=presets[name]
    await view.goto(base+'/qa.html?q='+q+'&pos='+[x,z,yaw,.072,minutes].join(','))
    await view.waitForFunction(()=>window.s&&window.render,null,{timeout:100000})
    const state=await view.evaluate(async({q,minutes,frames,x,z,yaw})=>{
      const {s,rc}=window
      const {Life,localModel}=await import('/src/life/index.js')
      const {Parking}=await import('/src/life/bays.js')
      const {forecast}=await import('/src/render/sky.js')
      const p=s.player
      Object.assign(p,{x,z,yaw,hp:100,speed:0})
      s.cameraYaw=yaw;s.pitch=.071;s.photo=true;s.zoom=54;s.partner=null
      s.minutes=minutes;s.weather=forecast(minutes)
      const life=s.life=new Life(rc.world,{quality:q,seed:0x121026,fixture:(x,z,r)=>s.fixtures.at(x,z,r)})
      const park=s.parking=new Parking()
      Object.assign(life,{rain:s.weather.rain,minutes,cameraYaw:yaw,peopleRange:[92,128,155][q],carRange:[165,220,285][q]})
      for(let i=0;i<frames;i++){park.update(life,p,localModel);life.update(1/30,p);s.t+=1/30}
      for(let i=0;i<3;i++){window.render();s.t+=1/30}
      const visible=c=>{
        const dx=c.x-x,dz=c.z-z,r=Math.hypot(dx,dz)
        return r<45&&Math.sin(yaw)*dx-Math.cos(yaw)*dz>r*.746
      }
      const people=life.people.filter(visible),cars=life.cars.filter(visible)
      return {people:people.length,crossing:people.filter(n=>n.crossing).length,umbrella:people.filter(n=>n.umbrella>.3).length,
        driving:cars.filter(c=>!c.parked).length,bus:cars.filter(c=>c.transit).length,rain:life.rain,
        err:rc.renderer.getContext().getError(),calls:rc.film.stats.calls,triangles:rc.film.stats.triangles}
    },{q,minutes,frames,x,z,yaw})
    if(state.err)errors.push(name+' WebGL error')
    console.log(name,JSON.stringify(state))
    await view.screenshot({path:join(out,name+'.jpg'),quality:92})
  }
}finally{await browser.close()}
if(errors.length){console.log(errors.slice(0,5));process.exitCode=1}
