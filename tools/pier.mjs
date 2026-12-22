import {chromium,webkit} from 'playwright'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,q=Number(process.env.Q||0)
const dest='../red-city-qa/foreshore/'+(process.argv[2]||'tuning')+'-'+(web?'wk':'ch')+q
await mkdir(dest,{recursive:true})
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:q?{width:1088,height:612}:{width:844,height:390},hasTouch:!q})
const errors=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>errors.push(e.message))
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-520))})
try{
  await p.goto('http://127.0.0.1:5187/qa.html?q='+q+'&pos=994,-294,-2.208,.156,977&mobile=1')
  await p.waitForFunction(()=>window.render)
  await p.evaluate(async()=>{
    const {stageAt}=await import('/src/geo/landing-stage.js')
    const {forecast}=await import('/src/render/sky.js')
    s.life.cars=[];s.life.people=[]
    window.position=(u,d,yaw,pitch,minutes)=>{
      const p=stageAt(u,d)
      s.minutes=minutes||978;s.weather=forecast(s.minutes)
      Object.assign(s.player,p,{ground:rc.world.floor(p.x,p.z),yaw,speed:0})
      s.cameraYaw=yaw;s.pitch=pitch;s.t+=.42
      rc.terrain.update(s.player,s.t,s.weather.wet,true)
      rc.landmarks.update(s.player,s.minutes,s.t)
      render();render()
      const r=rc.renderer,gl=r.getContext()
      return {p,y:s.player.ground,err:gl.getError(),calls:rc.film.stats.calls,triangles:rc.film.stats.triangles,
        jpg:r.domElement.toDataURL('image/jpeg',.965)}
    }
  })
  const h=Math.atan2(14.3,10.5)
  for(const [name,...args] of [
    ['side',-11,23,h+Math.PI-.47,.189],['top',0,20,h+Math.PI,.245],['bottom',0,.3,h,-.081],
    ['wood',6,.15,h-Math.PI/2,.014],['foot',-12,-8.6,h+Math.PI/2,.093],
    ['boat',12,-8.6,h-Math.PI*.73,.276],['sky',2,14,h+Math.PI,.114,1197],['across',-56,-113,h+.508,.055]
  ]){
    const {jpg,...result}=await p.evaluate(v=>position(...v),args)
    await writeFile(dest+'/'+name+'.jpg',Buffer.from(jpg.split(',')[1],'base64'))
    console.log(name,JSON.stringify(result))
    assert.equal(result.err,0)
  }
  assert.deepEqual(errors,[])
}finally{await b.close()}
