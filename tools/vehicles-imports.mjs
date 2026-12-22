import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const [, ,out='/tmp/red-city-imports',...names]=process.argv
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
let page,lastKey
const errors=[]
try{
  for(const name of names.length?names:['importSedan-front','importLux-front','importSuv-front','importExtra-front','importSedan-rear','importLux-seat','importSuv-mobile']){
    const [model,mode]=name.split('-')
    const q=mode==='mobile'?0:1
    if(!page||q!==lastKey){
      if(page)await page.close()
      lastKey=q
      page=await browser.newPage({viewport:q===0?{width:896,height:414}:{width:1216,height:728}})
      page.on('pageerror',err=>{errors.push(String(err));console.error(err.message)})
      page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
      const base=process.env.QA_URL||'http://127.0.0.1:5187/qa.html'
      const coord='2450.92,-480.78,1.894,.084,956'
      await page.goto(base+'?q='+q+'&pos='+coord+(q===0?'&mobile=1':''))
      await page.waitForFunction(()=>window.s&&window.render,null,{timeout:90000})
    }
    const stats=await page.evaluate(async({model,mode,q})=>{
      const {s,rc}=window
      const {forecast}=await import('/src/render/sky.js')
      const life=s.life
      s.q=life.quality=q
      s.t=life.time=0
      life.cars.length=0
      life.seed=0x121026
      life.reset()
      s.minutes=mode==='lights'?1297:978
      s.weather=forecast(s.minutes)
      const p=s.player={role:'Даня',x:2450.92,z:-480.78,yaw:1.894,speed:0,hp:100}
      s.cameraYaw=p.yaw
      s.pitch=.11
      s.fixtures.refresh(p)
      const {imports,commuters}=await import('/src/vehicles/chassis.js')
      const colors={importSedan:0x9e3431,importLux:0x4c5569,importSuv:0xbac6cb,importExtra:0x335965}
      const commuter=commuters[model]
      const tint={sport:0,touring:3,city:0,liftback:0,wagon:0,executive:2}
      const c={x:p.x,z:p.z,yaw:p.yaw,variant:(commuter||imports[model]).variant,model,driven:true,
        color:commuter?commuter.colors[tint[model]]:colors[model],
        speed:0,hp:100,quality:q,brake:true,rain:mode==='lights'?.45:0}
      if(mode.startsWith('door'))c.pickupDoors=[0,1,0,1]
      if(mode==='crash'){
        const {hurtCar}=await import('/src/vehicles/damage.js')
        hurtCar(c,c.x+2*Math.sin(c.yaw)+.61*Math.cos(c.yaw),c.z-2*Math.cos(c.yaw)+.61*Math.sin(c.yaw),47,'impact')
      }
      life.cars.push(c)
      s.player.car=c
      life.player=s.player
      window.ride=c
      s.vehicleView=mode==='mobile'||mode==='seat'?'inside':'outside'
      for(let i=0;i<3;i++){window.render();s.t+=.124}
      if(mode.startsWith('door'))for(let i=0;i<6;i++)rc.sync(s,.084)
      const data=rc.cars.get(c).userData.vehicle
      if(data.style!==model)throw Error(data.style+' != '+model)
      return {style:data.style,triangles:data.detailed.index.count/3,middle:data.roadside.geometry.index.count/3,far:data.far.geometry.index.count/3,stats:rc.film.stats}
    },{model,mode,q})
    await page.waitForTimeout(170)
    await page.evaluate(({mode,model})=>{
      const {rc,ride}=window
      window.render()
      if(mode==='seat'||mode==='mobile')return
      const {camera}=rc
      const at=(d,b,h)=>[ride.x+d*Math.sin(ride.yaw)+b*Math.cos(ride.yaw),h,ride.z-d*Math.cos(ride.yaw)+b*Math.sin(ride.yaw)]
      const k=['importLux','executive'].includes(model)?1.085:1
      const cameraPos={
        side:[.509,5.024*k,1.173],doorRear:[-2.95,5.34*k,1.72],doorSide:[.16,4.92*k,1.43],rear:[-4.569*k,3.985*k,1.379],hood:[4.124,1.129,.781],
        far:[5.236,4.117,1.322],middle:[5.236,4.117,1.322],
      }
      camera.fov=mode==='hood'?36:mode==='side'?35:29
      const pos=cameraPos[mode]||[4.896*k,3.933*k,1.312]
      camera.position.set(...at(...pos))
      camera.lookAt(...at(mode==='side'?0:mode==='rear'?-.251:mode==='hood'?1.906:.317,0,mode==='hood'?.568:.762))
      if(mode==='far'||mode==='middle'){
        const lod=rc.cars.get(ride).userData.vehicle.lod
        lod.autoUpdate=false
        lod.levels.forEach((v,index)=>v.object.visible=index===(mode==='far'?2:1))
      }
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      rc.film.render(rc.renderer,rc.scene,camera,rc.q)
    },{mode,model})
    await page.screenshot({path:join(out,name+'.jpg'),quality:92})
    console.log(JSON.stringify({name,...stats}))
    if(errors.length)throw Error(errors.join('\n').slice(0,1024))
  }
}finally{await browser.close()}
