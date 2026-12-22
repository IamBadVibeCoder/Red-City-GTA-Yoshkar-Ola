import {chromium} from 'playwright'
import {mkdir, writeFile} from 'node:fs/promises'
import {catalogue} from '../src/garage.js'

const [, ,out='/tmp/red-city-exits',...modes]=process.argv
const q=Number(process.env.Q||0)
const scenes=modes.some(name=>/^d\d+-/.test(name))?
  (await import('./vehicles-boardings.mjs')).fareScenes():[]
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const errors=[]
try{
  const page=await browser.newPage({viewport:q?{width:1152,height:648}:{width:844,height:390},hasTouch:!q})
  page.on('pageerror',e=>errors.push(String(e)))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-460))})
  page.setDefaultTimeout(75000)
  await page.addInitScript(quality=>localStorage.setItem('red-city-prefs',JSON.stringify({quality,auto:false,audio:false})),q)
  await page.goto(process.env.GAME_URL||'http://127.0.0.1:5187/')
  await page.waitForSelector('#free')
  await page.evaluate(async()=>{
    const g=window.rc
    const {doorPoint}=await import('/src/life/door-room.js')
    const {vehicleWidth}=await import('/src/life/math.js')
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    // Keep the entire sequence synchronous and step at a fixed cadence.
    window.fareFrame=({setup,stage})=>{
      g.load(false,{story:setup.data})
      g.input.layout()
      const a=g.car,p=g.player,life=g.life,rc=g.graphics
      const {x,z,yaw}=a,u=Math.cos(yaw),v=Math.sin(yaw)
      const local=(r,h,d)=>[x+u*r-v*d,h,z+v*r+u*d]
      rc.terrain.update(p,g.t,g.weather.wet,true,g.cameraYaw)
      g.step(1/30,{})
      const emerging=setup.after.length<setup.before.length
      const actors=life.people.filter(n=>n.ride?.car===a&&!n.ride.driver)
      if(life.meeting)actors.push(life.meeting.person)
      actors.sort((m,n)=>m.ride.seat-n.ride.seat)
      if(!actors.length)throw Error('missing fare '+setup.id)
      const rider=actors[0]
      const side=rider.ride.key&1?1:-1
      const boarding=stage==='door'
      const errand=['salon','call','courtyard','bride'].includes(stage)
      const crossing=stage==='zebra'||stage==='signal'
      const meeting=stage==='meet'||errand||crossing
      if(meeting)g.ride()
      const frames=crossing?1720:errand?237:meeting?93:boarding?62:106
      for(let i=0;i<frames;i++){
        g.step(1/30,{})
        if(!errand&&!crossing||i<60||crossing&&rider.crossing?.phase===2)rc.sync(g,1/30)
        if(crossing&&rider.crossing){
          const j=rider.crossing
          if(stage==='signal'&&j.phase===1&&life.time-j.waiting>.5)break
          const d=Math.hypot(rider.x-j.zebra.x,rider.z-j.zebra.z)
          if(stage==='zebra'&&j.phase===2&&d<1.346)break
        }
        if(boarding&&rider.ride&&(emerging?rider.ride.progress<=.54:rider.ride.progress>=.446))break
      }
      if(errand){
        const q=g.goal
        const title=q.venue
        if(q.id!=='d41-g4'||g.partner||life.meeting?.person!==rider||g.guidance!==q)
          throw Error('street contact drift at '+q.id)
        const d=g.world.near(q.x,q.z,8,'doors').find(t=>t.tenants.some(f=>f.name===title))
        if(!d)throw Error('missing '+title)
        // Skip the walk to the shop. Exercise the real interior, counter,
        // phone call, exit, guidance and outdoor conversation.
        Object.assign(p,g.world.safe(d.x+1.11*d.nx,d.z+1.11*d.nz))
        g.enter(d,d.tenants.find(t=>t.name===title))
        if(!g.atMissionShop)throw Error('wrong counter')
        for(let i=0;i<30*36;i++)g.step(1/30,{})
        rc.sync(g,1/30)
        if(Math.hypot(rider.x-life.meeting.target.x,rider.z-life.meeting.target.z)>.4)
          throw Error('street contact failed to advance during shop scene')
        if(rc.playerModels.has(rider))throw Error('outdoor actor appears inside')
        if(stage!=='salon'){
          Object.assign(p,{x:g.room.counter.x,z:g.room.counter.z})
          if(g.interaction?.[1]!=='shop')throw Error('missing suit')
          g.action()
          if(!g.dialogue?.remote)throw Error('missing call')
          g.step(1/30,{})
          if(stage!=='call'){
            while(g.dialogue)g.advance()
            if(g.partner!==rider)throw Error('changed cast during errand')
            g.leave()
            if(g.guidance?.id!=='d42-g1')throw Error('missing courtyard guidance')
            if(stage==='bride'){
              const next=g.world.safe(rider.x+1.213,rider.z+.52)
              Object.assign(p,next)
              g.step(1/30,{})
              if(g.interaction?.[1]!=='mission')throw Error('could not start conversation')
              g.action()
              for(let i=0;i<38;i++)g.step(1/30,{})
            }
          }
        }
        rc.draw(g,1/30)
        g.ui.update()
        if(g.room&&rc.playerModels.has(rider))throw Error('indoor duplicate')
        const count=[...rc.playerModels].filter(([a])=>a.appearance===rider.appearance).length
        if(count!==(g.room?0:1))throw Error('actor count: '+count)
        const position=Math.hypot(rider.x-life.meeting.target.x,rider.z-life.meeting.target.z)
        return {id:g.dialogue?.id||g.goal?.id,errand:true,count,position,
          jpg:rc.renderer.domElement.toDataURL('image/jpeg',.942)}
      }
      rc.draw(g,1/30)
      const lens=rc.camera
      let fov=29,eye=local(0,1.31,-2.62),aim=local(0,1.101,-.024)
      if(boarding){
        eye=local(side*4.76,1.769,2.246);aim=local(side*1.072,.954,-.052)
        fov=36
      }
      if(meeting){
        eye=[rider.x+u*5.16,2.134,rider.z+v*5.16]
        aim=[rider.x,.891,rider.z];fov=31
      }
      if(crossing){
        const j=rider.crossing
        if(!j||j.phase!==(stage==='signal'?1:2))throw Error('missed zebra')
        const {dx,dz}=j.zebra.s
        const camera=(offset,side,h)=>[rider.x+dx*offset-dz*side,h,rider.z+dz*offset+dx*side]
        eye=stage==='signal'?camera(5.1,-3.6,2.1):camera(6.7,-3.86,2.94)
        aim=stage==='signal'?camera(0,-1.34,.822):camera(0,.63,.818)
        fov=stage==='signal'?39:37
      }
      lens.position.set(...eye);lens.lookAt(...aim);lens.fov=fov
      lens.updateProjectionMatrix();lens.updateMatrixWorld()
      rc.sync(g,1/30)
      rc.film.render(rc.renderer,rc.scene,lens,rc.q)
      const data=rc.cars.get(a).userData.vehicle
      const faces=data.crew?.map(s=>s?.actor.visible?s.person.appearance??s.person.variant:null)
      const visible=actors.filter(n=>rc.playerModels.get(n)?.visible)
      if(boarding&&!visible.includes(rider))throw Error('missing actor at door')
      if(meeting&&(rider!==life.meeting?.person||life.people.includes(rider)))throw Error('duplicate at meeting')
      if(!emerging&&!boarding&&a.pendingSeats)throw Error('pending seat after '+frames+' frames')
      return {id:setup.id,people:actors.length,visible:visible.length,
        faces,phase:rider.crossing?.phase,placement:rider.ride?.progress,who:rider.appearance||rider.variant,
        jpg:rc.renderer.domElement.toDataURL('image/jpeg',.942)}
    }
    window.boardingFrame=({shape,stage,side})=>{
      const c={...shape,x:2450.92,z:-480.78,yaw:1.894,speed:0,hp:100,parked:true,uncrewed:true,owned:true}
      const theft=stage==='grab'||stage==='claim'||stage==='witness'||stage==='group'
      const fire=['fire','rescue','transfer','back'].includes(stage)
      const exit=stage==='leave'||fire||stage.startsWith('tightOut')
      const crowded=stage.startsWith('tight')
      const start={x:c.x+side*1.77*Math.cos(c.yaw)-.69*Math.sin(c.yaw),
        z:c.z+side*1.77*Math.sin(c.yaw)+.69*Math.cos(c.yaw),yaw:c.yaw-side*1.31}
      g.load(true,{explore:{car:c,location:start,driving:exit,minutes:985}})
      g.input.layout()
      const a=g.car,p=g.player,life=g.life,rc=g.graphics
      Object.assign(a,c)
      if(crowded){
        const spacing=vehicleWidth(a)+.826
        const adjacent={...c,x:c.x+side*spacing*Math.cos(c.yaw),z:c.z+side*spacing*Math.sin(c.yaw),
          color:0x345870,parked:true,owned:false,borrowed:true}
        life.cars.push(adjacent)
        if(!exit)Object.assign(p,doorPoint(c,+(side>0),.376,-.4))
      }
      if(theft)Object.assign(a,{owned:false,parked:false,uncrewed:false,driverVariant:11})
      if(stage==='group')Object.assign(a,{passengers:2,fares:[5,9],civilianSeats:true})
      if(exit)Object.assign(a,{parked:false,uncrewed:false,driven:true})
      if(fire){
        g.fareCar=a
        g.fares=a.fares=['Соня',4]
        g.passengers=a.passengers=2
      }
      g.cameraYaw=c.yaw-side*(crowded?.362:1.23)
      g.pitch=.157
      g.step(1/30,{})
      rc.terrain.update(p,g.t,g.weather.wet,true,g.cameraYaw)
      rc.draw(g,1/30)
      if(fire){
        a.hp=7;a.fire=a.smoke=true
        for(let i=0;i<9;i++){g.step(1/30,{});rc.sync(g,1/30)}
      }
      g.ride()
      if(!p.ride?.hero)throw Error('missing transfer '+JSON.stringify([stage,p.x,p.z,p.car?.model,a.x,a.z]))
      let target=a
      if(stage==='transfer'||stage==='back'){
        for(let i=0;i<58;i++){g.step(1/30,{});rc.sync(g,1/30)}
        target={x:c.x-5.8*Math.cos(c.yaw),z:c.z-5.8*Math.sin(c.yaw),yaw:c.yaw,variant:0,
          model:'liftback',color:0x315072,speed:0,hp:79,uncrewed:true,parked:true,borrowed:true}
        life.cars.push(target)
        Object.assign(p,doorPoint(target,0,.68))
        g.ride()
        if(p.car!==target)throw Error('missing replacement car')
      }
      const {duration,key}=p.ride
      const length={walk:.101,seat:.52,grab:.305,claim:.985,witness:1.74,drive:1.26,
        leave:.539,fire:.345,rescue:1.38,group:.39,reach:.85,
        tight:.542,tightStart:.223,tightEnd:.886,tightDrive:1.087,tightOutStart:.2167,
        tightOut:.583,tightOutEnd:.877,transfer:1.31,back:3.74}[stage]
      let prior,maxStep=0,last=0,drivers=0
      function actors(i){
        const car=rc.cars.get(target)?.userData.vehicle
        const street=rc.playerModels.get(p)
        const cab=car?.crew?.[0]
        const driver=cab?.actor.visible&&cab.person.appearance==='Даня'?cab.actor:null
        const total=+!!street?.visible+ +!!driver
        if(total>1)throw Error('dupe at '+i)
        if(total===0&&i<Math.round(30*duration)-1&&p.ride?.hero)throw Error('missing driver at '+i)
        const model=street?.visible?street:driver
        if(!model)return
        const hip=model.userData.bones.torso.getWorldPosition(model.position.clone())
        if(prior&&i===last+1)maxStep=Math.max(maxStep,prior.distanceTo(hip))
        prior=hip;last=i
        drivers++
      }
      for(let i=0;i<Math.round(30*length);i++){
        g.step(1/30,{})
        rc.sync(g,1/30)
        actors(i)
      }
      if(crowded&&drivers!==Math.round(30*length))throw Error('missing actor in a narrow row')
      if(stage==='transfer'||stage==='back'){
        g.cameraYaw=c.yaw+Math.PI*.323
        g.pitch=.49
      }
      rc.draw(g,1/30)
      g.ui.update()
      const data=rc.cars.get(target).userData.vehicle
      const current=p.ride
      return {duration,key,drivers,maxStep,angle:data.swing?.[key]?.angle,pose:current?.stage,frac:current?.fraction,progress:current?.progress,
        door:data.swing?.[key]?.progress,people:life.people.filter(n=>n.ride||n.call>life.time||n.alarm>life.time)
          .map(n=>[n.variant,n.gesture,n.ride?.progress]),
        hero:rc.playerModels.get(p)?.visible,driver:!!data.crew?.[0]?.actor.visible,
        jpg:rc.renderer.domElement.toDataURL('image/jpeg',.942)}
    }
  })
  for(const name of modes.length?modes:['cab-seat','liftback-grab','liftback-claim','liftback-witness','cab-leave','sport-seat-r']){
    const setup=scenes.find(s=>name.startsWith(s.id+'-'))
    if(setup){
      const stage=name.split('-').at(-1)
      const {jpg,...data}=await page.evaluate(opts=>fareFrame(opts),{setup,stage})
      console.log(JSON.stringify({name,...data}))
      await writeFile(out+'/'+name+'.jpg',Buffer.from(jpg.split(',')[1],'base64'))
      if(errors.length)throw Error(errors.join('\n'))
      continue
    }
    const [key,stage,r]=name.split('-')
    const shape=catalogue.find(c=>c.key===key).shape
    const {jpg,...data}=await page.evaluate(opts=>boardingFrame(opts),{shape,stage,side:r?1:-1})
    console.log(JSON.stringify({name,...data}))
    if(data.driver&&data.hero)throw Error('duplicate actor '+name)
    await writeFile(out+'/'+name+'.jpg',Buffer.from(jpg.split(',')[1],'base64'))
    if(errors.length)throw Error(errors.join('\n'))
  }
}finally{await browser.close()}
