import {chromium,webkit} from 'playwright'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,q=Number(process.env.Q||0)
const dest='../red-city-qa/beams/'+(process.argv[2]||'tuning')+'-'+(web?'wk':'ch')+q
await mkdir(dest,{recursive:true})
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:q?{width:1088,height:612}:{width:844,height:390},hasTouch:!q})
const errors=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>errors.push(e.message))
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-520))})
try{
  await p.goto('http://127.0.0.1:5187/qa.html?q='+q+'&pos=2437,-477,1.88,.056,1197&mobile=1')
  await p.waitForFunction(()=>window.render)
  await p.evaluate(()=>{
    const g=rc,car={x:2437,z:-477,yaw:1.88,speed:0,cab:true,color:0x72232c,variant:0,hp:100,driven:true}
    const person={x:0,z:0,yaw:0,speed:0,variant:4,hp:100}
    s.life.cars=[car]
    s.life.people=[person]
    s.player.car=car
    const base=rc.beams.update.bind(rc.beams)
    window.inspect=(m,mode)=>{
      const h=mode==='wall'?2.36:1.88
      const x=2437,z=mode==='wall'?-467:-477
      Object.assign(car,{x,z,yaw:h,lightsOut:m})
      Object.assign(s.player,{x,z,yaw:h,speed:0})
      const step=mode==='wall'?6.89:11
      Object.assign(person,{x:x+Math.sin(h)*step,z:z-Math.cos(h)*step,yaw:h+Math.PI})
      s.cameraYaw=h
      s.vehicleView=mode==='inside'?'inside':'follow'
      s.pitch=mode==='wall'?.318:.123;s.t+=.39
      if(m===-1){
        car.lightsOut=0
        rc.beams.update=()=>{rc.beams.light.intensity=0}
      }else rc.beams.update=base
      window.render()
      const gl=g.renderer.getContext(),l=rc.beams.light
      return {id:mode,m,intensity:l.intensity,reach:l.distance,calls:g.film.stats.calls,triangles:g.film.stats.triangles,
        err:gl.getError(),jpg:g.renderer.domElement.toDataURL('image/jpeg',.965)}
    }
  })
  for(const view of ['follow','inside','wall']){
    for(const n of [-1,0,1,3]){
      const {jpg,...result}=await p.evaluate(([n,view])=>inspect(n,view),[n,view])
      await writeFile(dest+'/'+view+'-'+n+'.jpg',Buffer.from(jpg.split(',')[1],'base64'))
      console.log(JSON.stringify(result))
      assert.equal(result.err,0)
      if(view==='wall'&&n===0)assert.ok(result.reach<15&&result.reach>9)
      if(n===0||n===1)assert.ok(result.intensity>0)
      else assert.equal(result.intensity,0)
    }
  }
  assert.deepEqual(errors,[])
}finally{await b.close()}
