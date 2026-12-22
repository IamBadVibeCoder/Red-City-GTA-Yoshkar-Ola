import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

// Usage with Vite running on the project's normal port.
// node tools/vehicles-gallery.mjs /tmp/fleet taxi cross pickup
const [, ,out='/tmp/red-city-vehicles',...names]=process.argv
const cars={
  wagon:[0,0x802829],liftback:[0,0x384353],executive:[0,0x181a1b],city:[1,0x758a4a],touring:[1,0x916138],sport:[1,0x234385],
  van:[2,0xcacdd0],
  taxi:[0,0x72232c],retro:[0,0xdfd7b8],cross:[1,0x466343],pickup:[2,0x738281],
  patrolVan:[2,0xaab3bd],special:[2,0x283241],patrol:[3,0xe9ebed],hatch:[1,0x37678d],
}
// model, quality, clock minutes, angle relative to the vehicle, location,
// camera. Detail shots use the city's actual renderer with a closer lens.
// For trains the fourth number gives seconds of elapsed simulation
// before the frame. The camera moves independently only for detail shots.
const shots={
  ...Object.fromEntries(['wagon','liftback','executive','city','touring','sport'].map((m,i)=>[m,[m,1,979,i%2?-.74:2.33,'home','detail']])),
  cockpit:['taxi',1,975,0,'home','inside'],
  wetCab:['taxi',1,1310,0,'home','inside'],
  impact:['van',1,977,0,'home','inside'],
  turn:['cross',1,979,-.31,'home','inside'],
  rider:['taxi',1,975,1.22,'home','inside'],
  compact:['hatch',0,975,0,'home','inside'],
  mobileCab:['taxi',0,975,0,'home','inside'],
  passenger:['',0,975,0,'stop','inside'],
  roadPass:['',1,975,5.75,'event','road'],
  roadHelp:['',1,975,8.48,'event','road'],
  roadClear:['',1,975,15.92,'event','road'],
  roadPhone:['',0,975,8.48,'event','road'],
  rail:['',1,975,27,'station','walk'],
  railDay:['',1,975,23,'station','rail'],
  railNight:['',1,1260,25,'station','rail'],
  railMobile:['',0,975,27,'station','walk'],
  railApproach:['',1,966,12,'station','walk'],
  railLong:['',1,946,6,'station','railway'],
  taxi:['taxi',1,956,-.84,'home','detail'],
  retro:['retro',1,956,2.24,'home','detail'],
  cross:['cross',1,956,2.41,'home','detail'],
  pickup:['pickup',1,956,-.88,'home','detail'],
  patrolVan:['patrolVan',1,956,2.16,'home','detail'],
  special:['special',1,1066,-.95,'home','detail'],
  patrol:['patrol',1,1066,-.85,'home','detail'],
  hatch:['hatch',1,956,.88,'home','detail'],
  night:['taxi',2,1300,2.46,'square','detail'],
  street:['retro',2,944,-.97,'square','detail'],
  mobile:['cross',0,972,-.85,'home','follow'],
  drive:['taxi',1,974,.245,'home','follow'],
  med:['',1,985,0,'med','street'],
}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
let page,lastKey
let errors=[]
try{
  for(const name of names.length?names:Object.keys(shots)){
    const [type,q,minutes,angle,location,lens]=shots[name]
    const key=q+location
    if(!page||key!==lastKey){
      if(page)await page.close()
      lastKey=key
      page=await browser.newPage({viewport:q===0?{width:896,height:414}:{width:1280,height:720}})
      page.on('pageerror',err=>{errors.push(String(err));console.error(err.message)})
      page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
      const base=process.env.QA_URL||'http://127.0.0.1:5187/qa.html'
      const coord=location==='event'?'-185.61,710.63,-1.9,.072,975':location==='stop'?'1177.4,-414.5,0,.118,975':location==='station'?'-632,1344,2.83,.078,975':location==='med'?'-5338,84,1.4,.061,985':location==='square'?'1087.62,-339.39,.375,.104,1300':'2435.96,-483.84,1.894,.084,956'
      await page.goto(base+'?q='+q+'&pos='+coord+(q===0?'&mobile=1':''))
      await page.waitForFunction(()=>window.s&&window.render,null,{timeout:90000})
    }
    const stats=await page.evaluate(async({name,type,spec,q,minutes,angle,location,lens})=>{
      const {s,rc}=window
      const {forecast}=await import('/src/render/sky.js')
      let c=null
      s.q=q
      s.life.quality=q
      s.vehicleView=lens==='inside'?'inside':'outside'
      s.minutes=minutes
      s.weather=forecast(minutes)
      s.life.rain=s.weather.wet
      if(type){
        const [variant,color]=spec
        const police=type==='special'||type==='patrolVan'||type==='patrol'
        const [x,z,yaw]=location==='square'?[1087.62,-339.39,.375]:[2435.96,-483.84,1.894]
        s.life.cars.length=0
        s.life.reset()
        s.life.seed=0x121026
        s.player={role:'Даня',x,z,yaw,speed:0}
        s.cameraYaw=yaw+angle
        s.pitch=type==='pickup'?.193:.082
        c={x,z,yaw,model:type,variant,hp:100,color,cab:type==='taxi',speed:0,driven:true,police,siren:police}
        s.life.cars.push(c)
        s.player.car=c
        s.t=25.2
        s.fixtures.refresh(s.player)
      }
      if(location==='stop'){
        s.life.cars.length=0
        s.life.reset()
        s.life.seed=0x121026
        s.t=s.life.time=0
        const p=s.player={role:'Даня',x:1177.4,z:-414.5,yaw:0,speed:0}
        s.life.cameraYaw=0
        for(let i=0;i<34*60&&!s.life.nearTransit(p);i++)s.life.update(1/60,p)
        const bus=s.life.board(p)
        if(!bus)throw Error('Missing trolleybus on Патриаршая площадь')
        p.passenger=bus
        for(let i=0;i<60*15;i++){
          s.life.update(1/60,p)
          Object.assign(p,{x:bus.x,z:bus.z,speed:bus.speed,yaw:bus.yaw})
        }
        s.t=s.life.time
        s.cameraYaw=p.yaw
        s.pitch=.118
        s.fixtures.refresh(p)
      }
      if(location==='event'){
        const {makeCar}=await import('/src/life/traffic.js')
        const {makePerson}=await import('/src/life/people.js')
        const {point,yawTo}=await import('/src/life/math.js')
        const sim=s.life
        const {s:road}=sim.world.nearest(-185.61,710.63,16,l=>l.r.name==='проспект Гагарина'&&l.len>96)
        const t=Math.min(56,road.len-36)
        const p=s.player={role:'Даня',...point(road,t+8,-road.r.width*.5-1.6),speed:0,yaw:yawTo(road.a,road.b)}
        sim.cars.length=0
        sim.reset()
        sim.refreshAt=Infinity
        sim.nextRoad=0
        sim.seed=0xac13
        sim.time=0
        const add=(behind,v,variant)=>{
          const car=makeCar(sim,road,t-behind,1,variant)
          car.speed=v
          sim.cars.push(car)
        }
        add(0,7,road.id%3);add(16,9,1);add(42,11,0);add(53,12,1)
        const n=makePerson(sim,road,t+18,1,1)
        n.walk.offset=road.r.width*.5+1.3
        Object.assign(n,point(road,t+18,n.walk.offset))
        sim.people.push(n)
        sim.update(1/30,p)
        const e=sim.roadEvent
        if(!e)throw Error('Missing accident location on проспект Гагарина')
        for(let i=1;i<30*angle;i++)sim.update(1/30,p)
        if(!e.at||sim.pending||sim.wanted)throw Error('Road event failed')
        s.accident=e
        s.t=sim.time
        s.cameraYaw=p.yaw=yawTo(p,e.stop)
        s.pitch=.102
        s.fixtures.refresh(p)
      }
      if(location==='station'){
        s.life.cars.length=0
        s.life.reset()
        s.life.seed=0x121026
        s.t=s.life.time=0
        for(let i=0;i<30*angle;i++){
          s.life.update(1/30,s.player)
          s.t+=1/30
        }
        s.fixtures.refresh(s.player)
      }
      s.life.cameraYaw=s.cameraYaw
      s.life.update(1/30,s.player)
      const mirror=[]
      const renderer=rc.renderer,draw=renderer.render
      if(c&&lens==='inside'){
        c.wheelAngle=name==='turn'?-.34:name==='impact'?.122:name==='wetCab'?-.037:0
        c.speed=s.player.speed=name==='turn'?13:name==='impact'?7:9
        c.rain=name==='wetCab'||name==='impact'?.92:0
        c.passengers=name==='wetCab'||name==='rider'?2:0
        s.pitch=.118
        if(name==='impact'){
          const {hurtCar}=await import('/src/vehicles/index.js')
          hurtCar(c,c.x+3*Math.sin(c.yaw),c.z-3*Math.cos(c.yaw),76,'impact')
        }
        renderer.render=function(scene,camera){
          const result=draw.call(this,scene,camera)
          const target=this.getRenderTarget()
          if(target&&rc.cars.get(c)?.userData.vehicle.cabin?.mirror?.target===target)
            mirror.push({w:target.width,h:target.height,calls:this.info.render.calls,triangles:this.info.render.triangles})
          return result
        }
      }
      try{for(let i=0;i<4;i++){window.render();s.t+=1/30}}finally{renderer.render=draw}
      const model=c&&rc.cars.get(c)
      if(model?.userData.vehicle.style&&model.userData.vehicle.style!==type)throw Error('wrong style')
      let cabin
      if(lens==='inside'){
        const vehicle=(model||rc.cars.get(s.player.passenger)).userData.vehicle
        const d=vehicle.cabin
        if(!d||!d.screen.transparent||c&&vehicle.driver.visible)throw Error('Cockpit camera or glass missing')
        const people=d.occupants?.filter(p=>p?.actor.visible).length||0
        if(name==='rider'&&!people)throw Error('Passenger seat empty')
        cabin={people,mirror,kmh:d.gauge?.speed,stop:s.player.passenger?.next?.name}
      }
      return {weather:s.weather.label,totalCars:s.life.cars.length,models:rc.cars.size,stats:rc.film.stats,cabin}
    },{name,type,spec:cars[type],q,minutes,angle,location,lens})
    await page.waitForTimeout(330)
    await page.evaluate(({lens,type})=>{
      const {s,rc}=window
      window.render()
      const {camera}=rc
      if(lens==='road'){
        const e=s.accident
        const at=(d,b,h)=>[e.stop.x+d*e.ux-b*e.uz,h,e.stop.z+d*e.uz+b*e.ux]
        camera.fov=38
        camera.position.set(...at(5,-9.6,2.77))
        camera.lookAt(...at(-2.44,-.7,.76))
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
        rc.film.render(rc.renderer,rc.scene,camera,rc.q)
        return
      }
      if(lens==='rail'||lens==='railway'){
        const train=s.life.trains[0]
        if(!train||rc.trains.models.length!==2)throw Error('Railcar mesh missing')
        const c=train.coaches[0]
        const anchor=(forward,right,y)=>[c.x+c.ux*forward-c.uz*right,y,c.z+c.uz*forward+c.ux*right]
        const close=lens==='rail'
        camera.fov=close?42:31
        if(close)camera.position.set(...anchor(20,5.86,1.96))
        else camera.position.set(-650,9.3,1336)
        camera.lookAt(...anchor(close?9:0,.025,2.13))
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
        rc.film.render(rc.renderer,rc.scene,camera,rc.q)
        return
      }
      if(lens!=='detail')return
      const car=s.player.car
      camera.fov=car.variant===2?38:34
      camera.lookAt(car.x,car.variant===2?1.1:.786,car.z)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      rc.film.render(rc.renderer,rc.scene,camera,rc.q)
    },{lens,type})
    await page.screenshot({path:join(out,name+'.jpg'),quality:92})
    console.log(JSON.stringify({name,...stats}))
    if(errors.length){
      console.error(errors.splice(0,errors.length).join('\n').slice(0,900))
      process.exitCode=1
    }
  }
}finally{await browser.close()}
