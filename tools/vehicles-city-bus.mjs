import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const [, ,out='/tmp/red-city-buses',...names]=process.argv
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
let page,lastKey
const errors=[]
try{
  for(const name of names.length?names:['vector-front','vega-front','nefaz-front','vector-seat','vega-seat','nefaz-seat']){
    const [model,mode,ref]=name.split('-')
    const q=mode==='mobile'||mode==='phone'?0:1
    if(!page||q!==lastKey){
      if(page)await page.close()
      lastKey=q
      page=await browser.newPage({viewport:q===0?{width:896,height:414}:{width:1216,height:728}})
      page.on('pageerror',err=>{errors.push(String(err));console.error(err.message)})
      page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
      const base=process.env.QA_URL||'http://127.0.0.1:5187/qa.html'
      const coord='2450.92,-480.78,1.894,.084,956'
      await page.routeWebSocket(/127\.0\.0\.1:5187/,()=>{})
      await page.goto(base+'?q='+q+'&pos='+coord+(q===0?'&mobile=1':''))
      await page.waitForFunction(()=>window.s&&window.render,null,{timeout:90000})
    }
    const stats=await page.evaluate(async({model,mode,ref,q})=>{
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
      s.pitch=.071
      s.fixtures.refresh(p)
      const c={x:p.x,z:p.z,yaw:p.yaw,variant:4,transit:true,bus:model!=='trolley',shortBus:model!=='nefaz'&&model!=='trolley'&&model!=='midCab'&&ref!=='1К',
        routeNumber:ref??(model==='lineCab'?'21К':(model==='stepCab'||model==='midCab')?'22К':model==='trolley'?'М11':model==='vector'?'3-П':'24-П'),
        riders:[2,5,11,16,19,4,21,6,9].map(variant=>({variant,hp:100,stops:2})),doorsOpen:mode==='doors'||mode==='board',next:{name:'Бульвар Ураева'},stopName:'Бульвар Чавайна',
        speed:0,hp:100,quality:q,brake:true,rain:mode==='lights'?.45:0}
      if(c.routeNumber.endsWith('К')){
        const {publicLines}=await import('/src/life/transit.js')
        c.line=publicLines.find(line=>line.ref===c.routeNumber)
        c.next=c.line.stops[2]
      }
      if(mode==='deadhead')c.offDuty=true
      life.cars.push(c)
      if(mode==='board'){
        const {riderEntry}=await import('/src/life/bus-riders.js')
        const {transitDoors}=await import('/src/life/transit-doors.js')
        const d=transitDoors(c)[0]
        riderEntry(c,c.riders[0],{x:c.x+d*Math.sin(c.yaw),z:c.z-d*Math.cos(c.yaw)},.464)
      }
      if(mode==='drive'){
        c.driven=c.seized=true
        c.riders=[]
        s.player.car=c
      }else s.player.passenger=c
      life.player=s.player
      window.ride=c
      s.vehicleView=['drive','mobile','seat','look','aisle','right'].includes(mode)?'inside':'outside'
      if(mode==='look'||mode==='right')s.cameraYaw+=mode==='look'?-1.31:1.31
      for(let i=0;i<(c.doorsOpen?7:2);i++){window.render();s.t+=.124}
      const data=rc.cars.get(c).userData.vehicle
      if((data.style||'trolley')!==model)throw Error(data.style+' != '+model)
      return {style:data.style,triangles:data.detailed.index.count/3,pages:data.doors.pages.length,open:data.doors.value,stats:rc.film.stats}
    },{model,mode,q,ref})
    await page.waitForTimeout(170)
    const pose=await page.evaluate(async({mode,model,q})=>{
      const {rc,ride}=window
      window.render()
      const cabin=['drive','look','seat','mobile','right'].includes(mode)
      const {camera}=rc
      const at=(d,b,h)=>[ride.x+d*Math.sin(ride.yaw)+b*Math.cos(ride.yaw),h,ride.z-d*Math.cos(ride.yaw)+b*Math.sin(ride.yaw)]
      const k=model==='midCab'?1.044:model==='lineCab'?.723:model==='stepCab'?.821:model==='vector'?.93:model==='vega'?1.04:1.27
      const {busPeople,busLayout}=await import('/src/vehicles/bus-people.js')
      const {transitDoors}=await import('/src/life/transit-doors.js')
      const bus=rc.cars.get(ride)
      if(!cabin){
        const {pilot}=busLayout(ride)
        const entry=transitDoors(ride)[0]
        camera.fov=mode==='side'?39:mode==='aisle'?67:34
        const positions={
          lettering:[-pilot.z+5.88,2.1,1.66],
          phone:[-pilot.z+7.82,4.27,1.805],
          deadhead:[-pilot.z+7.82,4.27,1.805],
          pilot:[-pilot.z+2.411,-.341,1.844],
          board:[entry+.437,5.227,1.372],
          side:[.874,9.835*k,2.04],
          doors:[5.97*k,8.448*k,1.974],
          rear:[-9.403*k,6.802*k,2.24],
          aisle:[-pilot.z+.09,.031,1.943],
          window:[-.359,-4.238,1.765],
        }
        const targets={lettering:[-pilot.z,0,1.854],phone:[-pilot.z+1,0,1.855],deadhead:[-pilot.z+1,0,1.855],pilot:[-pilot.z,-.54,1.55],board:[entry,1.076,1.464],side:[0,0,1.512],aisle:[-4.91,.039,1.527],window:[.119,-.76,1.522]}
        camera.position.set(...at(...(positions[mode]||[10.224*k,6.278*k,2.143])))
        camera.lookAt(...at(...(targets[mode]||[mode==='rear'?-.94:.946,0,1.521])))
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
      }
      busPeople(bus,ride,rc.cast,window.s.t,.031,camera,q,window.s.player)
      rc.film.render(rc.renderer,rc.scene,camera,rc.q)
      const state=bus.userData.vehicle.busPeople
      return {people:[...(state?.crew?.values()||[])].filter(r=>r.actor.visible).map(r=>[r.n.appearance||r.n.variant,r.n.seatLOD]),frame:rc.film.stats}
    },{mode,model,q})
    await page.screenshot({path:join(out,name+'.jpg'),quality:92})
    console.log(JSON.stringify({name,...stats,...pose}))
    if(errors.length)throw Error(errors.join('\n').slice(0,1024))
  }
}finally{await browser.close()}
