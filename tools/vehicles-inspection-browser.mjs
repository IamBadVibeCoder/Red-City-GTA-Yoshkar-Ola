import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'

const [,,out='/tmp/red-city-inspection',...names]=process.argv
const cases=names.length?names:['foot_8','papers_8','cab_25']
const base=process.env.QA_URL||'http://127.0.0.1:5187'
const q=Number(process.env.Q||1)
const errors=[]
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const view=await browser.newPage({viewport:{width:1088,height:596}})
view.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
view.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-270))})
try{
  await view.goto(base+'/qa.html?q='+q+'&pos=543,620,.7,.04,985')
  await view.waitForFunction(()=>window.s&&window.render,null,{timeout:100000})
  for(const name of cases){
    const [mode,id='8',side='1']=name.split('_')
    const state=await view.evaluate(async({q,mode,id,side})=>{
      const {s,rc}=window
      const {Life,localModel}=await import('/src/life/index.js')
      const {makeCar}=await import('/src/life/traffic.js')
      const {Parking}=await import('/src/life/bays.js')
      const {yawTo,gap,sin,cos}=await import('/src/life/math.js')
      const world=rc.world,dt=1/30
      if(mode==='post'||mode==='lane'||mode==='zoom'){
        const {point}=await import('/src/life/math.js')
        const road=world.segments.find(r=>r.id===id)
        const yaw=Math.atan2(side*road.dx,-side*road.dz)
        const p=s.player={...point(road,road.len*.5,side*(road.r.oneway?0:Math.min(1.9,road.r.width*.25))),
          yaw,speed:17,hp:100,role:'Даня',ground:0}
        const life=s.life=new Life(world,{quality:q,fixture:(x,z,r)=>s.fixtures.at(x,z,r)})
        Object.assign(life,{minutes:s.minutes,rain:s.weather.rain,player:p,cameraYaw:yaw,refreshAt:Infinity})
        p.car={...p,variant:0,cab:true,owned:true,driven:true,color:0x73202a}
        life.cars.push(p.car)
        s.photo=false;s.zoom=63;s.partner=null
        s.fixtures.refresh(p)
        life.report('mission',p,5,true)
        Object.assign(life,{seen:true,blockAt:0,scanAt:Infinity,dispatchAt:Infinity,lastContact:0})
        for(let i=0;i<30;i++)life.update(dt,p)
        const site=life.cordon
        if(!site)throw Error('Missing road post '+id)
        const u=sin(site.yaw),v=-cos(site.yaw)
        const at=(d,k=0)=>({x:site.x-u*d-v*k,z:site.z-v*d+u*k})
        const lane=mode==='lane'
        Object.assign(p,at(lane?22:31),{yaw:site.yaw})
        Object.assign(p.car,at(lane?22:31),{yaw:site.yaw})
        s.fixtures.refresh(p)
        if(mode==='zoom')life.refreshAt=0
        life.lastContact=life.time;life.scanAt=0
        life.update(dt,p)
        s.cameraYaw=site.yaw;s.pitch=.045;s.t=life.time
        rc.terrain.update(p,s.t,s.weather.wet,true,s.cameraYaw)
        for(let i=0;i<3;i++){window.render();s.t+=1/30}
        const {camera}=rc
        const shot=lane?at(29.3,-1.8):mode==='zoom'?at(16,3.8):at(21.3,.25),target=at(lane?2:0)
        camera.fov=lane?38:mode==='zoom'?34:29
        camera.position.set(shot.x,lane?3.5:1.75,shot.z)
        camera.lookAt(target.x,lane?.77:1.23,target.z)
        camera.updateProjectionMatrix();camera.updateMatrixWorld()
        rc.sync(s,.033)
        rc.film.render(rc.renderer,rc.scene,camera,rc.q)
        return {id,street:world.location(site.x,site.z).street,x:site.x,z:site.z,
          cars:site.cars.length,crew:life.people.length,err:rc.renderer.getContext().getError(),calls:rc.film.stats.calls}
      }
      const list=(await import('/src/cab-stops.json')).default
      const goal=list[id],yaw=goal.yaw
      const driver=mode==='cab'||mode==='car'
      const p=s.player={...(driver?{x:goal.x+cos(yaw)*1.6,z:goal.z+sin(yaw)*1.6}:goal.curb),
        yaw,speed:0,hp:100,role:'Даня',ground:0}
      if(mode==='yard'){
        const t=id*.01
        Object.assign(p,{x:1256.9-23.5*t,z:42.6-8.7*t})
      }
      const life=s.life=new Life(world,{quality:q,fixture:(x,z,r)=>s.fixtures.at(x,z,r)})
      Object.assign(life,{minutes:s.minutes,rain:s.weather.rain,player:p})
      s.photo=mode==='yard';s.zoom=63;s.partner=null
      s.fixtures.refresh(p)
      if(driver){
        p.car={...p,variant:0,cab:true,owned:true,driven:true,color:0x73202a}
        life.cars.push(p.car)
      }
      let n,patrol
      if(mode!=='yard'){
        const pos=world.nearest(goal.x,goal.z)
        const dir=sin(yaw)*pos.s.dx-cos(yaw)*pos.s.dz>0?1:-1
        const dist=Math.min(16,(dir>0?pos.t:pos.s.len-pos.t)-.3)
        patrol=makeCar(life,pos.s,pos.t-dir*dist,dir,3)
        patrol.speed=Math.min(7.7,dist*.47)
        life.cars.push(patrol)
      }
      new Parking().update(life,p,localModel)
      life.update(dt,p)
      if(mode!=='yard'){
        life.report('hit',{...goal.curb,hp:0,kind:'stop'})
        for(let i=0;i<750&&life.inspection;i++){
          life.update(dt,p)
          n=life.inspection?.officer
          if(mode==='walk'&&n&&gap(n,p)<5.2)break
          if(life.inspection?.phase==='offer'){
            if(mode==='papers'||mode==='car')life.answerInspection(p)
            for(let j=0;j<21;j++)life.update(dt,p)
            break
          }
        }
        if(!n)throw Error('Missing patrol '+id)
      }
      s.cameraYaw=p.yaw=yawTo(p,n||{x:1233.4,z:33.9})
      s.pitch=.047;s.t=life.time
      rc.terrain.update(p,s.t,s.weather.wet,true,s.cameraYaw)
      for(let i=0;i<2;i++){window.render();s.t+=1/30}
      const {camera}=rc
      if(n){
        const u=(p.x-n.x)/gap(p,n),v=(p.z-n.z)/gap(p,n)
        const x=(p.x+n.x)*.5,z=(p.z+n.z)*.5,depth=driver?4.5:3.1
        camera.fov=driver?44:39
        camera.position.set(x+u*1.78-v*depth*side,1.56,z+v*1.78+u*depth*side)
        camera.lookAt(x,1.08,z)
      }else{
        camera.fov=65
        camera.position.set(p.x,1.74,p.z)
        camera.lookAt(1233.4,1.77,33.9)
      }
      camera.updateProjectionMatrix();camera.updateMatrixWorld()
      rc.sync(s,.033)
      rc.film.render(rc.renderer,rc.scene,camera,rc.q)
      return {id,phase:life.inspection?.phase,officer:n?.unit,cars:life.cars.length,
        err:rc.renderer.getContext().getError(),calls:rc.film.stats.calls}
    },{q,mode,id:+id,side:+side})
    if(state.err)errors.push(name+' WebGL error')
    console.log(name,JSON.stringify(state))
    await view.screenshot({path:join(out,name+'.jpg'),quality:92})
  }
}finally{await browser.close()}
if(errors.length){console.log(errors.slice(0,5));process.exitCode=1}
