import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'

const [,,out='/tmp/red-city-papers',...names]=process.argv
const cases=names.length?names:['card','return','badge','inside','foot','dismount','aboard','stairs']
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
  await view.goto(base+'/qa.html?q='+q+(mobile?'&mobile=1':'')+'&pos=543,620,.7,.04,985')
  await view.waitForFunction(()=>window.s&&window.render,null,{timeout:100000})
  for(const name of cases){
    const [mode,model='cab',at,side='1',time]=name.split('_')
    const state=await view.evaluate(async({q,mode,model,id,side,frame})=>{
      const {s,rc}=window
      const {Life,localModel}=await import('/src/life/index.js')
      const {makeCar}=await import('/src/life/traffic.js')
      const {Parking}=await import('/src/life/bays.js')
      const {catalogue}=await import('/src/garage.js')
      const {yawTo,gap,sin,cos}=await import('/src/life/math.js')
      const world=rc.world,dt=1/30
      const {camera}=rc
      const place=(point,h,aim,y,fov)=>{
        camera.position.set(point.x,h,point.z)
        camera.lookAt(aim.x,y,aim.z)
        camera.fov=fov
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
      }
      const render=()=>{
        s.t=s.life.time
        rc.sync(s,dt)
        rc.film.render(rc.renderer,rc.scene,camera,rc.q)
      }
      const list=(await import('/src/cab-stops.json')).default
      const goal=list[id],yaw=goal.yaw
      const shot=mode==='photo'
      const deck=mode==='stairs'||mode==='pontoon'||shot
      const driver=!mode.startsWith('foot')&&!deck
      const inside=mode.startsWith('inside')
      const entry=mode==='dismount'||mode==='aboard'||mode==='ride'
      const offer=mode==='badge'||mode==='footbadge'||mode==='insideBadge'
      const p=s.player={...(driver?{x:goal.x+cos(yaw)*1.6,z:goal.z+sin(yaw)*1.6}:goal.curb),
        yaw,speed:0,hp:100,role:'Даня',ground:0}
      const life=s.life=new Life(world,{quality:q,fixture:(x,z,r)=>s.fixtures.at(x,z,r)})
      Object.assign(life,{minutes:s.minutes,rain:s.weather.rain,player:p})
      s.photo=false;s.zoom=63;s.partner=null
      s.vehicleView=inside?'inside':'outside'
      s.cameraYaw=yaw;s.pitch=.14
      if(deck){
        const {coffeeSteps:t}=await import('/src/geo/coffee-pier.js')
        const {makePerson}=await import('/src/life/people.js')
        const flight=world.nearest(2279,-1226.2,8,g=>g.r.coffeePier).s
        Object.assign(p,t.stairs.at(-2,0),{yaw:t.stairs.angle+Math.PI/2})
        life.people.push(makePerson(life,flight,1,1,0),makePerson(life,flight,4,1,1))
        s.fixtures.refresh(p)
        const stairs=mode==='stairs'||shot
        const aim=stairs?t.stairs.at(3.2,0):t.landing.at(3.7,-1.7)
        const point=stairs?t.stairs.at(-.8,side*1.23):t.landing.at(2,-7)
        s.cameraYaw=yawTo(point,aim)
        s.photo=true
        if(shot)s.zoom=+model
        rc.terrain.update(p,s.t,s.weather.wet,true,s.cameraYaw)
        life.refreshAt=Infinity
        const n=frame|| (shot?104:stairs?58:342)
        for(let i=0;i<n;i++){
          life.update(dt,p)
          s.t=life.time
          if(i===n-14)window.render()
          if(i>n-15){
            if(shot){
              const near=life.people[0]
              s.cameraYaw=yawTo(p,near)
              s.pitch=Math.atan2(1.67-near.ground-1.11,gap(p,near))
              rc.lens(s)
            }else place(point,stairs?1.64:-1.31,aim,stairs?-.43:-1.81,stairs?46:32)
            rc.sync(s,dt)
          }
        }
        if(shot)window.render()
        else render()
        return {deck:life.people.map(n=>[n.variant,n.ground,n.cameraLift,rc.playerModels.get(n)?.userData.lod,
          +gap(camera.position,n).toFixed(2)]),size:[innerWidth,innerHeight],calls:rc.film.stats.calls,
          triangles:rc.film.stats.triangles,err:rc.renderer.getContext().getError()}
      }
      s.fixtures.refresh(p)
      if(driver){
        const shape=catalogue.find(c=>c.key===model).shape
        p.car={...p,...shape,owned:true,driven:true,color:shape.color||0x73202a}
        life.cars.push(p.car)
      }
      const pos=world.nearest(goal.x,goal.z)
      const dir=sin(yaw)*pos.s.dx-cos(yaw)*pos.s.dz>0?1:-1
      const dist=Math.min(16,(dir>0?pos.t:pos.s.len-pos.t)-.3)
      const patrol=makeCar(life,pos.s,pos.t-dir*dist,dir,3)
      patrol.speed=Math.min(7.7,dist*.47)
      life.cars.push(patrol)
      new Parking().update(life,p,localModel)
      life.update(dt,p)
      life.report('hit',{...goal.curb,hp:0,kind:'stop'})
      let n
      for(let i=0;i<1000&&life.inspection;i++){
        life.update(dt,p)
        n=life.inspection?.officer
        if(mode==='dismount'&&n?.exitUntil||mode==='ride'&&life.time>.2)break
        if(life.inspection?.phase==='offer')break
      }
      if(!n&&mode!=='ride')return {id,status:'No visit'}
      if(mode==='aboard'){
        life.answerInspection(p)
        for(let i=0;i<1000&&!n.enterAt;i++)life.update(dt,p)
        if(!n.enterAt)return {id,status:'No boarding'}
      }
      const sideOfWindow=p.car?.inspectorSide||-1
      s.cameraYaw=inside?yaw+sideOfWindow*1.27:n?yawTo(p,n):yaw
      s.pitch=inside&&model==='tipper'?.5:inside&&model==='lorry'?.29:.085
      s.t=life.time
      rc.terrain.update(p,s.t,s.weather.wet,true,s.cameraYaw)
      window.render()
      const aim=()=>{
        if(inside){rc.lens(s);return}
        if(entry){
          const c=patrol,face=mode==='ride'?1:n.key?1:-1
          const at=(d,k)=>({x:c.x+sin(c.yaw)*d+cos(c.yaw)*k*face,
            z:c.z-cos(c.yaw)*d+sin(c.yaw)*k*face})
          if(mode==='ride')place(at(4.44,-.68),1.63,at(.11,0),1.04,31)
          else place(at(-2.87*side,4.91),1.383,at(.15,1.1),1.04,33)
          return
        }
        const u=(p.x-n.x)/gap(p,n),v=(p.z-n.z)/gap(p,n)
        const x=(p.x+n.x)*.5,z=(p.z+n.z)*.5
        if(driver){
          const wide=model==='tipper'||model==='lorry',heavy=p.car.variant===2
          const a=Math.sin(yaw),b=Math.cos(yaw)
          const at=(d,k)=>({x:n.x+d*a+sideOfWindow*k*b,z:n.z-d*b+sideOfWindow*k*a})
          const focus=wide?1.57:heavy?1.36:1.13
          place(at(2.94*side,1.94),focus+.458,at(-.108,-.45),focus,31)
        }else place({x:x-.12*u-v*2.7*side,z:z-.12*v+u*2.7*side},1.6,{x,z},1.24,34)
      }
      const advance=frames=>{
        for(let j=0;j<frames;j++){
          life.update(dt,p)
          s.t=life.time
          aim()
          rc.sync(s,dt)
        }
      }
      if(!entry&&!offer){
        advance(28)
        if(!life.answerInspection(p))return {id,status:'Did not accept'}
      }
      advance(frame||(entry?mode==='dismount'?10:mode==='ride'?2:8:offer?28:mode==='return'?56:19))
      if(inside)window.render()
      else {aim();render()}
      const data=p.car?rc.cars.get(p.car)?.userData.vehicle:null
      const docs=rc.papers
      return {id,phase:life.inspection?.phase,officer:n?.unit,cars:life.cars.length,
        partner:rc.cars.get(patrol)?.userData.vehicle.crew?.filter(s=>s?.actor.visible).length,
        lowered:data?.pane?.amount,side:p.car?.inspectorSide,book:docs?.wallet.visible,card:docs?.card.visible,
        contact:docs?.card.visible?Math.round(docs.giver.distanceTo(docs.receiver)*1000):undefined,
        err:rc.renderer.getContext().getError(),calls:rc.film.stats.calls}
    },{q,mode,model,id:at?+at:mode.startsWith('foot')?8:25,side:+side,frame:+time})
    if(state.err||state.status)errors.push(name+' '+JSON.stringify(state))
    if(mode==='photo'&&!time&&state.deck){
      const target=state.deck[0]
      if(state.size[0]!==width||model==='50'&&target[3]!==1||
          model==='22'&&target[3]!==Number(q===0))errors.push(name+' focus or viewport changed')
    }
    if(!time&&state.side===-1&&state.phase==='check'){
      if(model==='tipper'?state.card:state.contact!==92)errors.push(name+' hand contact')
    }
    console.log(name,JSON.stringify(state))
    await view.screenshot({path:join(out,name+'.jpg'),quality:92})
  }
}finally{await browser.close()}
if(errors.length){console.log(errors.slice(0,5));process.exitCode=1}
