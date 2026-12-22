import {chromium,webkit} from 'playwright'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,q=Number(process.env.Q||0)
const dest='../red-city-qa/ship/'+(process.argv[2]||'tuning')+'-'+(web?'wk':'ch')+q
await mkdir(dest,{recursive:true})
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:q?{width:1088,height:612}:{width:844,height:390},hasTouch:!q})
const errors=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>errors.push(e.message))
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-520))})
try{
  await p.goto('http://127.0.0.1:5187/qa.html?q='+q+'&pos=928,-239,-2.208,.156,977&mobile=1')
  await p.waitForFunction(()=>window.render)
  await p.evaluate(async()=>{
    const {forecast}=await import('/src/render/sky.js')
    s.world=rc.world;s.life.cars=[];s.life.people=[]
    const {mooring,boarding}=await import('/src/boating.js')
    const {boardingStep,atSeat}=await import('/src/embark.js')
    window.position=(name,spin,speed,yaw,pitch,minutes)=>{
      const b=s.world.sites.riverBridges[0]
      const a=name==='bridge'?b.at(b.length*.5):name==='pier'||name.startsWith('boarding')?mooring:{x:940,z:-254}
      s.minutes=minutes||978;s.weather=forecast(s.minutes)
      const boat={...a,yaw:name==='pier'||name.startsWith('boarding')?mooring.yaw:.34,inside:name.startsWith('eye'),speed,crank:spin,helm:.157,
        race:name==='race'?{gate:0}:null}
      if(name.startsWith('boarding')){
        boat.crank=0;boat.speed=0
        boat.transfer=boardingStep({pitch:.17,cameraYaw:mooring.yaw},mooring,boarding)
        const o=boat.transfer
        o.age=spin<0?o.walk*(1+spin):o.walk+atSeat*spin
      }
      const place=name==='dock'?boarding:a
      Object.assign(s.player,place,{y:0,ground:place.ground||-3.2,yaw:name==='dock'?boarding.yaw:boat.yaw,boat:name==='dock'?null:boat,speed})
      s.cameraYaw=s.player.yaw+yaw;s.pitch=pitch;s.t+=.42
      rc.terrain.update(s.player,s.t,s.weather.wet,true)
      rc.landmarks.update(s.player,s.minutes,s.t)
      render();render()
      const rig=rc.playerModels.get(s.player)
      const r=rc.renderer,gl=r.getContext()
      const coords={}
      for(const id of ['head','handR','handL','footL','footR']){
        const bone=rig.userData.bones[id]
        const pos=bone.position.clone()
        bone.getWorldPosition(pos)
        rc.boat.model.worldToLocal(pos)
        coords[id]=pos.toArray().map(a=>Math.round(a*1000))
      }
      return {coords,y:rc.camera.position.y,err:gl.getError(),calls:rc.film.stats.calls,triangles:rc.film.stats.triangles,
        jpg:r.domElement.toDataURL('image/jpeg',.965)}
    }
  })
  const views=process.env.MOTION?[-.88,-.25,0,.135,.245,.35,.455,.561,.672,.78,.89,.999].map((t,i)=>['boarding'+String(i).padStart(2,'0'),t,0,0,.206]):[
    ['dock',0,0,0,.24],['pier',.23,1.51,0,.21],['side',1,2.4,1.46,.11],['front',2.41,1.51,3.54,.18],
    ['eye',.731,2.44,0,.088],['eyeDown',.28,1.71,.077,.64],['top',3.122,1.059,3.27,.71],
    ['back',.47,2.44,.0,.191],['race',.331,2.44,2.4,.31,1110],['bridge',5.81,1.53,.1,.036,968]
  ]
  for(const [name,...args] of views){
    const {jpg,...result}=await p.evaluate(v=>position(...v),[name,...args])
    await writeFile(dest+'/'+name+'.jpg',Buffer.from(jpg.split(',')[1],'base64'))
    console.log(name,JSON.stringify(result))
    assert.equal(result.err,0)
  }
  assert.deepEqual(errors,[])
}finally{await b.close()}
