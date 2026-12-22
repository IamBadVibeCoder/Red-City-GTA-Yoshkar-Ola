// Integration views. Vite must be running on the project's normal port.
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir=process.env.QA_DIR||'/tmp/red-city-heavy'
const level=Number(process.env.QUALITY||0)
await mkdir(dir,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,
  args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
try{
  const viewport=level?{width:1280,height:720}:{width:844,height:390}
  const page=await browser.newPage({viewport})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto('http://127.0.0.1:5187/qa.html?q='+level+'&pos=2436.61,-485.8,1.894,.093,955'+(level?'':'&mobile=1'))
  await page.waitForFunction(()=>window.s&&window.rc&&window.render,null,{timeout:90000})
  const models=process.argv.length>2?process.argv.slice(2):['bread','lorry','tipper']
  for(const model of models){
    await page.evaluate(({level,model})=>{
      const {s}=window
      const x=2436.61,z=-485.8,yaw=1.894
      s.life.cars.length=0
      s.life.reset()
      s.life.seed=0x121026
      s.q=s.life.quality=level
      const car={variant:2,model,x,z,yaw,quality:level,hp:100,speed:0,driven:true}
      s.player={role:'Даня',x,z,yaw,car,speed:0}
      s.life.cars.push(car)
      s.fixtures.refresh(s.player)
      s.t=25.2
      s.life.update(1/30,s.player)
    },{level,model})
    for(const view of ['follow','detail','inside']){
      const stats=await page.evaluate(({view,model})=>{
        const {rc,s}=window
        const c=s.player.car
        s.vehicleView=view==='inside'?'inside':'outside'
        s.cameraYaw=s.life.cameraYaw=c.yaw
        s.pitch=view==='inside'?.118:.298
        c.speed=s.player.speed=view==='inside'?9:0
        c.wheelAngle=.044
        for(let i=0;i<2;i++){s.t+=1/30;window.render()}
        const d=rc.cars.get(c)?.userData.vehicle
        if(!d?.heavy||d.style!==model)throw Error('Missing truck')
        if(view==='inside'&&(!d.cabin?.mirror?.target||d.driver.visible))throw Error('Missing cabin')
        if(view==='detail'){
          const a=c.yaw-.85,r=d.spec.length*1.122
          const cam=rc.camera
          cam.position.set(c.x+Math.sin(a)*r,2.351,c.z-Math.cos(a)*r)
          cam.lookAt(c.x,d.spec.height*.492,c.z)
          cam.fov=38
          cam.updateProjectionMatrix()
          cam.updateMatrixWorld()
          rc.film.render(rc.renderer,rc.scene,cam,rc.q)
        }
        return rc.film.stats
      },{view,model})
      await page.screenshot({path:dir+'/street'+level+'-'+model+'-'+view+'.jpg',quality:94})
      console.log(model,view,stats)
    }
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
