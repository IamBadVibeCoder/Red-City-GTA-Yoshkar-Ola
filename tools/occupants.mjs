import {chromium,webkit} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir='../red-city-qa/occupants/'+(process.argv[2]||'detail')
await mkdir(dir,{recursive:true})
const web=process.env.WEBKIT,q=Number(process.env.Q||0)
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:q?{width:1072,height:606}:{width:844,height:390},hasTouch:!q})
const errors=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>errors.push(e.message))
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-395))})
try{
  await p.goto('http://127.0.0.1:5187/qa.html?q='+q+'&pos=2435.96,-483.84,1.894,.084,'+(process.env.MINUTE||956)+(q?'':'&mobile=1'))
  await p.waitForFunction(()=>window.render)
  const names=await p.evaluate(async wet=>{
    if(wet)Object.assign(s.weather,{rain:1,cloud:1,wet:1})
    const {catalogue}=await import('/src/garage.js')
    window.catalogue=catalogue
    s.life.cars.length=0;s.life.reset()
    s.player={role:'Даня',x:2435.96,z:-483.84,yaw:1.894,speed:0}
    s.partner=null;s.t=10
    s.fixtures.refresh(s.player)
    const orig=rc.lens.bind(rc)
    window.mount=(key,mode)=>{
      const cut=mode
      if(cut.startsWith('inside'))mode='inside'
      const entry=catalogue.find(c=>c.key===key)
      const police=key==='police'
      const transit=['vector','vega','nefaz','trolley'].includes(key)
      const c={...(entry?.shape||{variant:police?3:4,police}),x:s.player.x,z:s.player.z,yaw:1.894,parked:false,
        speed:7.2,hp:100,rain:wet?1:0,driven:mode==='inside'||mode==='hero',passengers:3,quality:s.q,wheelAngle:.117}
      if(transit)Object.assign(c,{transit,bus:key!=='trolley',shortBus:key==='vector'||key==='vega',routeNumber:key==='trolley'?'10':key==='vector'?'2А':'24-П',
        riders:[{variant:2},{variant:3},{variant:4}],next:{name:'Первомайская улица'}})
      // Keep the observer outside the car when staging an NPC encounter.
      s.player.x=2435.96;s.player.z=-483.84;c.x=s.player.x;c.z=s.player.z
      if(!c.driven){s.player.x-=.4;s.player.z+=5.5}
      s.player.car=c.driven&&!transit?c:null
      s.player.passenger=c.driven&&transit?c:null
      s.life.people.length=0
      s.life.cars=[c]
      if(mode.startsWith('boarding')||mode.startsWith('exit')){
        const t=parseInt(mode.replace(/[^0-9]/g,''))/100
        const enter=mode.startsWith('boarding')
        c.speed=0;c.passengers=enter?0:1
        s.life.taxiStop(c,enter?1:0)
        const n=s.life.people.find(n=>n.ride)
        if(!n)throw Error('Missing passenger')
        Object.assign(n,n.ride.door,{seated:t>.08?.47:0})
        n.ride.progress=t;c.pickupDoors[n.ride.key]=1
      }
      s.subtitle=null
      if(cut==='insideTalk'){
        c.fares=['Соня',4,7]
        s.subtitle={ride:true,speaker:'Даня',seat:-1}
        s.t=3.16
      }
      if(cut==='insideWindow')s.t=9.18
      if(cut==='insideLap')s.t=13.1
      if(cut==='insideBrake'){s.t=9.18;c.brake=true}
      if(cut==='stopped'){c.speed=0;c.doorsOpen=true;mode='front'}
      s.vehicleView=mode==='inside'?'inside':'follow'
      s.cameraYaw=c.yaw+(c.driven?1.32:0)
      s.pitch=.098
      rc.lens=state=>{
        orig(state)
        if(mode==='inside')return
        const camera=rc.camera,v=entry?.spec
        const h=transit?(key==='vector'?1.84:1.7):v?.eye?.[1]??(c.variant===2?1.59:key==='touring'||key==='importSuv'?1.33:1.15)
        const z=transit?({vector:-2.916,vega:-3.636,nefaz:-5.227,trolley:-5.255})[key]:v?.eye?.[2]??(c.variant===2?-1.27:-.12)
        const world=(x,y,d)=>[c.x+Math.cos(c.yaw)*x-Math.sin(c.yaw)*d,y,c.z+Math.sin(c.yaw)*x+Math.cos(c.yaw)*d]
        camera.position.set(...(c.pickupDoors?world(4.88,h+.37,z+2.49):mode==='front'?world(-.71,h+.26,z-3.27):mode==='left'?world(-2.01,h+.09,z-.27):mode==='right'?world(2.15,h+.115,z-.15):world(-2.49,h+.2,z-2.27)))
        camera.lookAt(...world(c.pickupDoors?.length?.838:mode==='front'?-.05:mode==='right'?.374:-.34,h-.059,z+.006))
        camera.fov=27
        camera.updateProjectionMatrix();camera.updateMatrixWorld()
      }
      window.render();s.t+=1/30;window.render()
      const d=rc.cars.get(c).userData.vehicle
      if(c.pickupDoors){
        for(let i=0;i<4;i++){s.t+=.123;window.render()}
        if(!d.apertures)throw Error('Door not open')
      }
      return {id:key,mode,driver:d.driver?.visible,crew:d.crew?.length,seated:d.cabin?.occupants?.filter(q=>q?.actor.visible).length,triangles:rc.film.stats.triangles}
    }
    return catalogue.map(e=>e.key)
  },!!process.env.RAIN)
  const jobs=process.argv.slice(3)
  for(const keymode of jobs.length?jobs:names.map(k=>k+'-front')){
    const info=await p.evaluate(v=>mount(...v),keymode.split('-'))
    console.log(JSON.stringify(info))
    assert.ok(!info.driver,'Silhouette overlap in '+keymode)
    if(!['trolley','nefaz','vega','vector'].includes(info.id)){
      if(info.mode==='inside')assert.ok(info.seated>0,'Missing front passenger')
      else assert.ok(info.crew>=1,'Missing driver')
    }
    if(process.env.DOME){
      const metric=await p.evaluate(async()=>{
        const {bakeDome}=await import('/src/render/environment.js')
        const {renderer:r,scene,camera,film}=rc,gl=r.getContext()
        const original=scene.environment
        if(!original.image.src?.endsWith('/dome-v1.webp'))throw Error('Missing precomputed reflection')
        const pixels=env=>{
          scene.environment=env
          film.render(r,scene,camera,rc.q)
          const b=new Uint8Array(gl.drawingBufferHeight*gl.drawingBufferWidth*4)
          gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,b)
          return b
        }
        window.beforeDome??=bakeDome(scene)
        const old=pixels(window.beforeDome),fresh=pixels(original)
        let total=0,max=0,outliers=0,light=0
        for(let i=0;i<old.length;i++)if(i%4!==3){
          const d=Math.abs(old[i]-fresh[i])
          light+=old[i]
          total+=d*d
          max=Math.max(max,d)
          if(d>3)outliers++
        }
        const n=old.length*.75
        return {rms:Math.sqrt(total/n),max,over3:outliers/n,brightness:light/n}
      })
      console.log(keymode,JSON.stringify(metric))
      assert.ok(metric.brightness>12&&metric.rms<1.6&&metric.over3<.005)
    }
    const path=dir+'/'+keymode+'.jpg'
    if(web){
      const jpg=await p.evaluate(()=>{window.render();return rc.renderer.domElement.toDataURL('image/jpeg',.95)})
      await writeFile(path,Buffer.from(jpg.split(',')[1],'base64'))
    }else await p.screenshot({path,quality:94})
  }
  assert.deepEqual(errors,[])
}finally{await b.close()}
