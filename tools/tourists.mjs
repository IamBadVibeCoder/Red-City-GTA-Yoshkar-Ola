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
p.on('console',e=>{if(e.type()==='error'){errors.push(e.text().slice(-520));console.log(e.text().slice(0,1200))}})
try{
  await p.goto('http://127.0.0.1:5187/qa.html?q='+q+'&pos=928,-239,-2.208,.156,977&mobile=1')
  await p.waitForFunction(()=>window.render)
  await p.evaluate(async()=>{
    const {forecast}=await import('/src/render/sky.js')
    s.world=rc.world;s.life.cars=[];s.life.people=[]
    const {riverLife,cruisePoint}=await import('/src/river-life.js')
    s.photo=true;s.minutes=978
    s.player.x=921;s.player.z=-343
    riverLife(s,0)
    window.inspectCrew=(i,direction,dist,spin)=>{
      const b=s.boats[i]
      const stretch=i===0?.767:i===1?.79:.386
      Object.assign(b,cruisePoint(i,b.length*stretch),{crank:spin,alert:0})
      s.t=1.44+spin*.32
      s.weather=forecast(s.minutes)
      const yaw=b.yaw+direction
      Object.assign(s.player,{x:b.x-Math.sin(yaw)*dist,z:b.z+Math.cos(yaw)*dist,yaw,ground:-3.2})
      s.cameraYaw=yaw;s.pitch=.045
      rc.terrain.update(s.player,s.t,s.weather.wet,true)
      rc.landmarks.update(s.player,s.minutes,s.t)
      rc.lens=()=>{
        rc.camera.position.set(s.player.x,-3.2+1.231+dist*.031,s.player.z)
        rc.camera.lookAt(b.x,-2.324,b.z)
        rc.camera.fov=39;rc.camera.updateProjectionMatrix();rc.camera.updateMatrixWorld()
      }
      render();render()
      const a=rc.boat.visitors[b.i],crew=[]
      for(const row of a.rigs){
        const {rig}=row,coords={}
        for(const id of ['head','handL','handR','footL','footR']){
          const bone=rig.userData.bones[id]
          const pos=bone.position.clone()
          bone.getWorldPosition(pos)
          a.ship.worldToLocal(pos)
          coords[id]=pos.toArray().map(a=>Math.round(a*1000))
        }
        crew.push(coords)
      }
      const r=rc.renderer,gl=r.getContext()
      return {crew,models:b.crew.length,err:gl.getError(),calls:rc.film.stats.calls,tri:rc.film.stats.triangles,
        jpg:r.domElement.toDataURL('image/jpeg',.965)}
    }
  })
  for(let i=0;i<3;i++)for(const [id,yaw,range,spin] of [['bow',3.47,3.8,1.507],['stern',-.47,4.7,3.45],['side',1.64,3.51,4.78],['far',1.6,49,.52]]){
    const {jpg,...result}=await p.evaluate(v=>inspectCrew(...v),[i,yaw,range,spin])
    const name=String(i)+'-'+id
    await writeFile(dest+'/'+name+'.jpg',Buffer.from(jpg.split(',')[1],'base64'))
    console.log(name,JSON.stringify(result))
    assert.equal(result.err,0)
    if(id!=='far')assert.equal(result.models,result.crew.length)
  }
  assert.deepEqual(errors,[])
}finally{await b.close()}
