import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import assert from 'node:assert/strict'

// Use the same first-person camera and real road, cast and weather as the game.
const [out='../red-city-qa/cabins23/latest',...names]=process.argv.slice(2)
await mkdir(out,{recursive:true})
const problems=[]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
  const viewport=process.env.MOBILE?{width:844,height:390}:{width:1152,height:648}
  const page=await browser.newPage({viewport})
  await page.routeWebSocket(/127\.0\.0\.1:/,()=>{})
  await page.route('**/favicon.ico',r=>r.fulfill({status:204}))
  page.on('pageerror',err=>problems.push(err.message))
  page.on('response',resp=>{if(resp.status()>=400)problems.push(resp.url())})
  const base=process.env.QA_URL||'http://127.0.0.1:5187/qa.html'
  await page.goto(base+'?pos=2450.92,-480.78,1.894,.084,956&q='+(process.env.MOBILE?'0&mobile=1':'1'))
  await page.waitForFunction(()=>window.render,null,{timeout:90000})
  const list=names.length?names:['trolley','nefaz','vega','vector','midCab','stepCab','lineCab','trolley-drive','taxi','taxi-look','taxi-street','tipper','retro']
  for(const name of list){
    const info=await page.evaluate(async name=>{
      const [style,mode]=name.split('-')
      const {s,rc}=window
      const {life}=s
      const p=s.player={role:'Даня',x:2450.92,z:-480.78,yaw:1.894,speed:0,hp:100}
      life.cars.length=0
      life.reset()
      life.player=p
      s.fixtures.refresh(p)
      const routeNumber=({trolley:'7',nefaz:'24-П',vega:'24-П',vector:'3-П',lineCab:'17К',midCab:'22К',stepCab:'22К'})[style]
      const hired=style==='taxi'
      const passenger=hired||!!routeNumber&&mode!=='drive'
      const c={x:p.x,z:p.z,yaw:p.yaw,speed:0,hp:100,quality:rc.q,brake:true,driven:!passenger}
      if(routeNumber)Object.assign(c,{variant:4,transit:true,bus:style!=='trolley',
        shortBus:!['nefaz','trolley','midCab'].includes(style),routeNumber,riders:[],seized:!passenger,
        next:{name:'Бульвар Ураева'},stopName:'Бульвар Чавайна'})
      else if(hired)Object.assign(c,{variant:0,cab:true,hired:true,color:0xffbb29,passengers:1,fares:[0]})
      else{
        const {catalogue}=await import('/src/garage.js')
        Object.assign(c,catalogue.find(v=>v.key===style).shape)
      }
      life.cars.push(c)
      if(passenger)p.passenger=c
      else p.car=c
      s.vehicleView=['street','front'].includes(mode)?'outside':'inside'
      s.cameraYaw=p.yaw+(mode==='look'?-1.26:mode==='street'?.91:mode==='right'?.959:routeNumber?.759:0)
      s.pitch=mode==='street'?.24:hired?.169:.619
      for(let i=0;i<2;++i){s.t+=.074;window.render()}
      if(mode==='front'){
        const {camera}=rc
        camera.position.set(c.x+Math.sin(c.yaw)*3.54,1.311,c.z-Math.cos(c.yaw)*3.54)
        camera.lookAt(c.x,1.075,c.z)
        camera.fov=27
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
        rc.film.render(rc.renderer,rc.scene,camera,rc.q)
      }
      const data=rc.cars.get(c).userData.vehicle
      const occupants=(data.cabin?.occupants||data.crew||[]).map(o=>o?.actor.visible&&[o.person.appearance||o.person.variant,o.person.motorist||false])
      return {style:data.style,wheels:data.wheels.visible,inside:!!data.cabin,occupants}
    },name)
    await page.screenshot({path:join(out,name+'.jpg'),quality:95})
    console.log(name,info)
    if(!process.env.BEFORE){
      assert.equal(info.inside,!/-(street|front)$/.test(name))
      assert.notEqual(info.wheels,info.inside)
      if(name==='taxi-look')assert.equal(info.occupants[0][1],true)
    }
  }
  assert.deepEqual(problems,[])
}finally{
  await browser.close()
}
