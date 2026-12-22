import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'

// Real steering and powertrain on an empty deck. Invoke from the project
// directory while the QA server is running. No position writes after spawn.
const [,,out='/tmp/red-city-bridges',...only]=process.argv
const base=process.env.QA_URL||'http://127.0.0.1:5187'
const q=Number(process.env.QUALITY??1)
const rows=[
  ['theatre',4557,1,0,false],['moto',4557,-1,0,true],
  ['centre',92,1,3.376,false],['centre-back',92,-1,-19.383,false],
  ['north',2618,1,3.199,false],['north-back',2618,-1,-16.379,false],
  ['varaksa',117,1,1.53,false],['varaksa-back',117,-1,-1.53,true]]
const cases=rows.filter(([key])=>!only.length||only.includes(key))
if(!cases.length||![0,1,2].includes(q))throw Error('Use QUALITY=0/1/2 and one or more names from '+rows.map(row=>row[0]).join(', '))
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const errors=[]
try{
  const page=await browser.newPage({viewport:{width:1032,height:596}})
  await page.routeWebSocket(/127\.0\.0\.1:5187/,()=>{})
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await page.goto(base+'/qa.html?q='+q+'&pos=1024,141,-1.17,.147,983'+(q?'':'&mobile=1'))
  await page.waitForFunction(()=>window.s&&window.render,null,{timeout:100000})
  for(const row of cases){
    const info=await page.evaluate(async({row,q})=>{
      const [name,id,dir,v,bike]=row,{s,rc}=window
      const {world}=rc
      const {Life}=await import('/src/life/index.js')
      const {driveCar}=await import('/src/vehicles/index.js')
      const {matchDeck}=await import('/src/vehicles/deck.js')
      const {ridingZone}=await import('/src/life/scooter-map.js')
      const {link,blankScooter,rideScooter}=await import('/src/life/scooter-motion.js')
      const b=world.sites.riverBridges.find(o=>o.id===id)
      const yaw=Math.atan2(b.c*dir,-b.s*dir)
      const life=s.life=new Life(world,{quality:q})
      const start=b.at(dir>0?-7:b.length+7,v)
      const p=s.player={role:'Даня',...start,yaw,hp:100,speed:0,ground:0}
      s.q=q
      s.partner=null
      s.t=life.time=0
      life.player=p
      life.rain=s.weather.rain
      if(bike){
        const ride=blankScooter(p,'probe','road')
        life.scooters.push(ride)
        link(ride,p,ridingZone(world,ride))
      }else{
        const car=p.car=s.car={...start,yaw,hp:100,speed:0,variant:0,driven:true,owned:true,color:0x9e2619}
        life.cars.push(car)
      }
      const dt=1/30,samples=[]
      let stage=0,altitude=0,peak=0,jump=0,offset=0
      const times=[.044,.282,.509,.756,.969]
      for(let j=0;j<1800;j++){
        s.t=life.time=j*dt
        const old=p.ground
        const gas=Math.max(0,Math.min(1,((bike?6.96:10.91)-p.speed)*.72+.16))
        const input={gas,steer:0}
        if(bike){
          peak=Math.max(peak,rideScooter(life,p,input,dt)||0)
          if(!p.scooter)break
        }else{
          const c=p.car
          peak=Math.max(peak,driveCar(c,input,dt,world,life))
          matchDeck(world,c)
          Object.assign(p,{x:c.x,z:c.z,speed:c.speed,yaw:c.yaw,ground:c.ground||0})
        }
        const t=(p.x-b.x0)*b.c+(p.z-b.z0)*b.s
        const along=dir>0?t:b.length-t
        const lateral=(p.z-b.z0)*b.c-(p.x-b.x0)*b.s
        altitude=Math.max(altitude,p.ground)
        jump=Math.max(jump,Math.abs(old-p.ground))
        offset=Math.max(offset,Math.abs(lateral-v))
        if(along>=times[stage]*b.length){
          s.cameraYaw=stage===1?yaw+.456:stage===3?yaw-.42:yaw
          s.pitch=stage===2?.117:.177
          s.fixtures.refresh(p)
          rc.terrain.update(p,s.t,s.weather.wet,true,s.cameraYaw)
          render(-1)
          samples.push({h:p.ground,eye:rc.camera.position.y,at:along,angle:p.yaw,
            image:rc.renderer.domElement.toDataURL('image/jpeg',.924).split(',')[1]})
          stage++
        }
        if(along>b.length+5)return {name,j,peak,offset,jump,altitude,samples,ok:true}
      }
      return {name,peak,offset,jump,altitude,samples,ok:false}
    },{row,q})
    let k=0
    for(const frame of info.samples){
      await writeFile(join(out,info.name+'-'+(k++)+'.jpg'),Buffer.from(frame.image,'base64'))
      delete frame.image
    }
    console.log(JSON.stringify(info))
    if(!info.ok||k!==5||info.jump>.14||info.peak>1.3||info.offset>.75)errors.push(row[0])
  }
}finally{await browser.close()}
if(errors.length)throw Error(errors.join(', '))
