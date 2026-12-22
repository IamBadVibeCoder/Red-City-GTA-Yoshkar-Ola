import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'

const [,,out='/tmp/red-city-photos',...names]=process.argv
const cases=names.length?names:['med_pair','med_back','med_pose','med_phone','med_far']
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
    const [where,mode='pair',side='1',time='4.02',seed]=name.split('_')
    const result=await view.evaluate(async({q,where,mode,side,time,seed})=>{
      const {s,rc}=window
      const {Life,localModel}=await import('/src/life/index.js')
      const {Parking}=await import('/src/life/bays.js')
      const {gap,yawTo,sin,cos}=await import('/src/life/math.js')
      const world=rc.world,dt=1/30,{camera}=rc
      const [x,z]=({tower:[5208,-2288],med:[-5191,172],clock:[819,23],wheel:[59,-203],drama:[729,-55]})[where]
      const p=s.player={x,z,yaw:0,speed:0,hp:100,role:'Даня',ground:0}
      s.photo=true;s.zoom=63;s.partner=null
      s.vehicleView='outside'
      s.cameraYaw=0;s.pitch=.15
      s.weather.rain=0
      s.minutes=997
      s.fixtures.refresh(p)
      const life=s.life=new Life(world,{quality:q,seed,fixture:(x,z,r)=>s.fixtures.at(x,z,r)})
      Object.assign(life,{rain:0,minutes:s.minutes,cameraYaw:p.yaw,peopleRange:[92,128,155][q],carRange:[165,220,285][q]})
      const parking=s.parking=new Parking()
      let talk
      const testing=mode==='pivot'||mode==='turn'
      if(testing){
        if(where!=='tower')throw Error('Use tower for the turntable')
        const {makePerson}=await import('/src/life/people.js')
        life.refreshAt=Infinity
        const person=(x,z,v)=>{
          const {s,t}=world.nearest(x,z,24,s=>s.r.waterTower)
          const n=makePerson(life,s,t,1,v)
          Object.assign(n,{x,z,nextChat:Infinity})
          life.people.push(n)
          return n
        }
        const man=person(5203.2,-2278.2,28),woman=person(5204.9,-2279,3)
        const a=yawTo(man,woman)
        man.yaw=a-2.95
        woman.yaw=a+.15
        talk=man.chat=woman.chat={man,woman,start:life.time,until:life.time+7,index:0}
      }
      for(let i=0;!talk&&i<30*68;i++){
        parking.update(life,p,localModel)
        life.update(dt,p)
        talk=life.people.find(n=>n.chat?.photo)?.chat
        if(talk)break
      }
      if(!talk)return {error:'no encounter'}
      const {man:m,woman:w,photo:f}=talk,axis=yawTo(m,f?.q||w),stamp=Math.round(time/dt)
      s.cameraYaw=yawTo(p,m)
      rc.terrain.update(p,s.t,s.weather.wet,true,s.cameraYaw)
      const place=()=>{
        let aim,target,fov,h,y
        const follow=(a,b)=>({x:m.x+sin(axis)*a+cos(axis)*b,z:m.z-cos(axis)*a+sin(axis)*b})
        if(mode==='pivot'){
          aim=m;target=follow(-.03,1.52*side);h=.364;y=.237;fov=24
        }else if(mode==='turn'){
          aim=follow(.938,0);target=follow(.967,3.54*side);h=1.22;y=.943;fov=36
        }else if(mode==='city'){
          aim=m;target=p;h=1.62;y=1.37;fov=47
        }else if(mode==='pose'){
          aim=w;target=follow(.311,1.08*side);h=1.41;y=1.19;fov=36
        }else if(mode==='phone'){
          aim=m;target=follow(1.48,1.37*side);h=1.49;y=1.382;fov=33
        }else if(mode==='back'){
          aim=w;target=follow(-1.26,.782*side);h=1.605;y=1.28;fov=41
        }else if(mode==='far'){
          aim=follow(1.7,0);target=follow(-4.07,8.35*side);h=1.53;y=1.128;fov=33
        }else{
          aim=follow(1.7,0);target=follow(-.12,4.192*side);h=1.485;y=1.112;fov=36
        }
        camera.position.set(target.x,h,target.z)
        camera.lookAt(aim.x,y,aim.z)
        camera.fov=fov
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
      }
      if(testing){
        window.render()
        place()
        rc.sync(s,dt)
      }
      for(let i=0;i<stamp;i++){
        parking.update(life,p,localModel)
        life.update(dt,p)
        s.t=life.time
        if(!testing&&i===Math.max(0,stamp-14))window.render()
        if(testing||i>=stamp-14){place();rc.scooters.update(life,s.t,rc.sky.night);rc.sync(s,dt)}
      }
      rc.film.render(rc.renderer,rc.scene,camera,rc.q)
      const a=rc.playerModels.get(m)?.userData,b=rc.playerModels.get(w)?.userData
      return {err:rc.renderer.getContext().getError(),calls:rc.film.stats.calls,
        variant:[m.variant,w.variant],index:talk.index,at:+talk.start.toFixed(2),distance:+gap(w,m).toFixed(2),phone:m.cameraLift,pose:w.snapshot,shutter:f?.shutter,
        pivot:a?.pivotLift,step:a?.pivotPhase,pair:!!w.chat,people:life.people.length,lod:[a?.lod,b?.lod],size:[innerWidth,innerHeight],triangles:rc.film.stats.triangles}
    },{q,where,mode,side:+side,time:+time,seed:+seed||0x121026})
    console.log(name,JSON.stringify(result))
    if(result.err||result.error)errors.push(name)
    await view.screenshot({path:join(out,name+'.jpg'),quality:92})
  }
}finally{await browser.close()}
if(errors.length){console.log(errors.slice(0,5));process.exitCode=1}
