import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'

const [, ,out='/tmp/red-city-parking',...modes]=process.argv
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
  const page=await browser.newPage({viewport:{width:1088,height:624}})
  page.on('pageerror',e=>{errors.push(String(e));console.error(e.message)})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  const base=process.env.QA_URL||'http://127.0.0.1:5187/qa.html'
  await page.goto(base+'?q=1&pos=-4494,-509,0,.081,985')
  await page.waitForFunction(()=>window.s&&window.render,null,{timeout:90000})
  for(const name of modes.length?modes:['walk','seat','out','reverse','leave','theft','witness']){
    const report=await page.evaluate(async(name)=>{
      const {s,rc}=window
      const {Life,localModel}=await import('/src/life/index.js')
      const {Parking}=await import('/src/life/bays.js')
      const life=s.life=new Life(rc.world,{quality:1,fixture:(x,z,r)=>s.fixtures.at(x,z,r)})
      const p=s.player={role:'Даня',x:-4494,z:-509,yaw:0,speed:0,hp:100}
      s.parking=new Parking()
      s.fixtures.refresh(p)
      let job,target,took=0
      for(let i=0;i<30*35;i++){
        s.parking.update(life,p,localModel)
        life.update(1/30,p)
        const arrival=name==='reverse'||name==='leave'
        job??=life.lotJobs.find(j=>j.arrival===arrival)
        if(!job)continue
        const c=job.car,r=job.ride
        const grab=name==='theft'||name==='witness'
        if(grab&&!took&&job.phase==='start'){
          if(!life.takeDriver(c))throw Error('occupied door')
          life.report('theft',c)
          s.parking.release(c)
          Object.assign(c,{driven:true,uncrewed:false,parked:false,speed:0,borrowed:true})
          Object.assign(p,{car:c,x:c.x,z:c.z,yaw:c.yaw})
          target=life.people.find(n=>n.ride?.car===c)
          took=life.time
        }
        if(grab&&took&&life.time-took>=(name==='theft'?.287:1.13)||
           name==='seat'&&job.phase==='walk'&&r.progress>.505||
           name==='walk'&&job.phase==='walk'&&!r.approach&&!r.near&&Math.hypot(job.n.x-r.door.x,job.n.z-r.door.z)<1.86||
           name==='out'&&job.phase==='out'&&job.at>5.32||
           name==='reverse'&&job.phase==='reverse'&&job.at<5.02||
           name==='leave'&&job.phase==='leave'&&r.progress<.43)break
        if(i===1049)throw Error('parking stage missed '+name+' '+job.phase)
      }
      if(!job)throw Error('No job '+name)
      const car=job.car
      if(!p.car){
        p.x=car.x+3.46*Math.sin(car.yaw)-5.8*Math.cos(car.yaw)
        p.z=car.z-3.46*Math.cos(car.yaw)-5.8*Math.sin(car.yaw)
      }
      s.cameraYaw=p.yaw=Math.atan2(car.x-p.x,p.z-car.z)
      s.pitch=.061
      s.t=life.time
      window.parkingTarget={car,target:target||job.n}
      window.render()
      for(let i=0;i<5;i++){s.t+=.09;rc.sync(s,.09)}
      const {camera}=rc
      const at=(d,b,h)=>[car.x+d*Math.sin(car.yaw)+b*Math.cos(car.yaw),h,car.z-d*Math.cos(car.yaw)+b*Math.sin(car.yaw)]
      const wide=name==='out'||name==='reverse'
      camera.fov=wide?49:38
      camera.position.set(...at(...(wide?[6.6,-5.7,3.8]:name==='walk'?[3.48,-5.27,1.57]:['leave','witness'].includes(name)?[-2.58,-4.41,1.53]:[2.62,-4.36,1.58])))
      camera.lookAt(...at(...(wide?[0,0,.77]:name==='walk'?[.68,-1.34,.93]:[0,-.84,.93])))
      camera.updateProjectionMatrix();camera.updateMatrixWorld()
      rc.sync(s,.033)
      rc.film.render(rc.renderer,rc.scene,camera,rc.q)
      const n=target||job.n
      return {name,phase:job.phase,model:car.model,progress:n?.ride?.progress,variant:n?.variant,action:n?.gesture,reported:!!life.pending,heat:life.wanted,
        loaded:rc.cars.has(car),door:rc.cars.get(car)?.userData.vehicle.swing?.[0]?.progress,frame:rc.film.stats}
    },name)
    await page.screenshot({path:join(out,'parking-'+name+'.jpg'),quality:91})
    console.log(JSON.stringify(report))
    if(errors.length)throw Error(errors.join('\n').slice(0,1024))
  }
}finally{await browser.close()}
