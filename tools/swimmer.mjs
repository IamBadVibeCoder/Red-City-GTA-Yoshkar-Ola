import {chromium,webkit} from 'playwright'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,q=Number(process.env.Q||0)
const dest='../red-city-qa/pool/'+(process.argv[2]||'tuning')+'-'+(web?'wk':'ch')+q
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
    window.position=(stroke,crawl,speed,yaw,pitch,minutes,where)=>{
      const b=s.world.sites.riverBridges[0]
      const a=where?b.at(b.length*.5):{x:940,z:-254}
      s.minutes=minutes||978;s.weather=forecast(s.minutes)
      Object.assign(s.player,a,{ground:-4.55,yaw:.34,swimming:true,swimDepth:1.35,swimMix:1,speed,stroke,crawl})
      s.cameraYaw=yaw;s.pitch=pitch;s.t+=.42
      rc.terrain.update(s.player,s.t,s.weather.wet,true)
      rc.landmarks.update(s.player,s.minutes,s.t)
      render();render()
      const rig=rc.playerModels.get(s.player)
      const r=rc.renderer,gl=r.getContext()
      const coords={}
      for(const id of ['head','handR','handL','footL']){
        const bone=rig.userData.bones[id]
        coords[id]=Math.round(1000*(bone.matrixWorld.elements[13]+3.2))
      }
      return {coords,y:rc.camera.position.y,err:gl.getError(),calls:rc.film.stats.calls,triangles:rc.film.stats.triangles,
        jpg:r.domElement.toDataURL('image/jpeg',.965)}
    }
  })
  for(const [name,...args] of [
    ['scull',.26,0,1.56,.335,.16],['glide',.914,0,1.52,1.772,.36],['front',.45,0,1.51,3.55,.056],
    ['crawl',.731,1,2.44,.37,.075],['arm',.28,1,2.45,5.247,.228],['idle',.122,0,0,3.61,.045],
    ['sky',.47,1,2.44,2.88,.521,1135],['bridge',.91,0,1.53,.1,.036,968,true]
  ]){
    const {jpg,...result}=await p.evaluate(v=>position(...v),args)
    await writeFile(dest+'/'+name+'.jpg',Buffer.from(jpg.split(',')[1],'base64'))
    console.log(name,JSON.stringify(result))
    assert.equal(result.err,0)
  }
  assert.deepEqual(errors,[])
}finally{await b.close()}
