import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'

const [,,out='/tmp/red-city-neighbours',...names]=process.argv
const cases=names.length?names:['porch_76','curb_76','walk_76','gate_76','home_76','flee_76']
const base=process.env.QA_URL||'http://127.0.0.1:5187'
const q=Number(process.env.Q||1)
const errors=[]
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const width=Number(process.env.WIDTH||1152),mobile=width<=900
const view=await browser.newPage({viewport:{width,height:Math.round(width*9/16)},isMobile:mobile,hasTouch:mobile})
if(mobile)await view.addInitScript(()=>document.addEventListener('DOMContentLoaded',()=>{
  const meta=document.createElement('meta')
  meta.name='viewport'
  meta.content='width=device-width, initial-scale=1'
  document.head.append(meta)
}))
view.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
view.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-270))})
try{
  await view.goto(base+'/qa.html?q='+q+(mobile?'&mobile=1':'')+'&pos=894,-794,.7,.04,985')
  await view.waitForFunction(()=>window.s&&window.render,null,{timeout:100000})
  for(const name of cases){
    const [mode,address='76',variant='1',kind='2',side='1',frame]=name.split('_')
    const result=await view.evaluate(async({q,mode,id,variant,kind,side,frame})=>{
      const {s,rc}=window
      const {Life,localModel}=await import('/src/life/index.js')
      const {Parking}=await import('/src/life/bays.js')
      const {makePerson}=await import('/src/life/people.js')
      const {gardenRoute,beginVisit,gardenClear}=await import('/src/life/neighbours.js')
      const {gap,yawTo,sin,cos}=await import('/src/life/math.js')
      const world=rc.world,dt=1/30,{camera}=rc
      const b=world.buildings.find(o=>o.id===id)
      const route=b&&gardenRoute(world,b)
      if(!route)return {error:'house'}
      const {door,gate,curb,s:segment,angle}=route
      const offset=(point,u,v)=>({x:point.x+v*segment.dx-u*segment.dz,z:point.z+u*segment.dx+v*segment.dz})
      const p=s.player={...offset(curb,0,-7),yaw:0,speed:0,hp:100,role:'Даня',ground:0}
      const yaw=p.yaw=yawTo(p,gate)
      s.photo=true;s.zoom=63;s.partner=null
      s.vehicleView='outside'
      s.cameraYaw=yaw;s.pitch=.15
      s.fixtures.refresh(p)
      const life=s.life=new Life(world,{quality:q,fixture:(x,z,r)=>s.fixtures.at(x,z,r)})
      Object.assign(life,{minutes:s.minutes,rain:s.weather.rain,player:p})
      const street=mode==='local'||mode==='street'
      if(street){
        s.parking=new Parking()
        s.parking.update(life,p,localModel)
        life.update(dt,p)
      }
      const n=street?life.people.find(o=>o.errand?.yard?.id===id)||
        life.people.find(o=>o.errand?.yard):makePerson(life,segment,route.t,1,variant)
      if(!street){
        if(!gardenClear(life,route))return {error:'closed'}
        life.refreshAt=Infinity
        life.people.push(n)
        Object.assign(n,curb,{yaw:yawTo(curb,gate),ground:world.floor(curb.x,curb.z)})
        beginVisit(life,n,route,mode==='porch',true,id)
        n.shopping=kind
      }
      const frames=frame||Math.round((mode==='porch'?.41:mode==='gate'?gap(gate,curb):
        mode==='home'?gap(door,curb)+1.4:mode==='walk'||mode==='flee'?3.74:mode==='curb'?.47:1.55)/(n?.pace||1)/dt)
      rc.terrain.update(p,s.t,s.weather.wet,true,s.cameraYaw)
      const facing=yawTo(curb,gate)
      const place=()=>{
        let aim,target,fov,h,y
        const follow=(a,f,r)=>({x:n.x+sin(a)*f+cos(a)*r,z:n.z-cos(a)*f+sin(a)*r})
        if(street){
          let tracked=n?.errand?.yard
          aim=mode==='street'&&tracked?n:gate
          target=p;h=1.61;y=mode==='street'?1.06:1.45;fov=mode==='street'?32:41
        }else if(mode==='porch'||mode==='home'){
          aim=n;target=follow(yawTo(door,gate),3.45,-.57*side);h=1.39;y=1.01;fov=36
        }else if(mode==='gate'){
          aim=n;target=follow(facing,-4.76,-1.62*side);h=1.36;y=1.03;fov=35
        }else{
          aim=n;target=follow(facing,1.31,-2.14*side);h=1.33;y=.935;fov=47
        }
        camera.position.set(target.x,h,target.z)
        camera.lookAt(aim.x,y,aim.z)
        camera.fov=fov
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
      }
      for(let f=0;f<frames;f++){
        if(mode==='flee'&&f===frames-12)life.shots={...gate,until:life.time+1}
        life.update(dt,p)
        s.t=life.time
        if(f===Math.max(0,frames-12))window.render()
        if(f>=frames-12){
          place()
          rc.scooters.update(life,s.t,rc.sky.night)
          rc.sync(s,dt)
        }
      }
      rc.film.render(rc.renderer,rc.scene,camera,rc.q)
      const d=n&&rc.playerModels.get(n)?.userData
      return {id,err:rc.renderer.getContext().getError(),calls:rc.film.stats.calls,
        variant:n?.variant,errand:n?.errand?.yard?.id,action:n?.gesture,people:life.people.length,
        bag:d?.market?.visible,budget:d?.market?.geometry?.index?.count/3,lod:d?.lod,
        size:[innerWidth,innerHeight],triangles:rc.film.stats.triangles}
    },{q,mode,id:+address,variant:+variant,kind:+kind,side:+side,frame:+frame})
    console.log(name,JSON.stringify(result))
    if(result.err||result.error||!['local','street'].includes(mode)&&kind!=='0'&&!result.bag)errors.push(name)
    await view.screenshot({path:join(out,name+'.jpg'),quality:92})
  }
}finally{await browser.close()}
if(errors.length){console.log(errors.slice(0,5));process.exitCode=1}
