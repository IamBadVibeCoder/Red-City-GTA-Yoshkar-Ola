import {chromium,webkit} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,q=Number(process.env.Q||0)
const dest='../red-city-qa/trees/'+(process.argv[2]||'trees')+'-'+(web?'wk':'ch')+q
await mkdir(dest,{recursive:true})
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:q?{width:1152,height:648}:{width:844,height:390},hasTouch:!q})
const errors=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>errors.push(e.message))
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-520))})
try{
  await p.goto('http://127.0.0.1:5187/qa.html?q='+q+'&pos=35,-222,-.21,.084,963'+(q?'':'&mobile=1'))
  await p.waitForFunction(()=>window.render)
  await p.evaluate(()=>{
    s.partner=null;s.t=10
    s.life.cars.length=0;s.life.reset()
    const old=rc.lens.bind(rc)
    window.gallery=(key,x,z,yaw,range,height=1.6,pitch=0,mode=false)=>{
      s.player.x=x;s.player.z=z;s.player.yaw=s.cameraYaw=yaw
      s.pitch=.047;s.photo=!mode;s.zoom=53
      s.fixtures.refresh(s.player)
      rc.terrain.update(s.player,s.t,s.weather.wet,true,yaw)
      rc.lens=state=>{
        old(state)
        if(mode)return
        const camera=rc.camera
        camera.position.set(x-Math.sin(yaw)*range,height,z+Math.cos(yaw)*range)
        camera.lookAt(x,height+Math.tan(pitch)*range,z)
        camera.fov=52;camera.updateProjectionMatrix();camera.updateMatrixWorld()
      }
      window.render();s.t+=1/30;window.render()
      const target=rc.terrain.crowns
      return {id:key,near:target?.visibleCount,draw:rc.film.stats.calls,tri:rc.film.stats.triangles,jpg:rc.renderer.domElement.toDataURL('image/jpeg',.965)}
    }
    const trees=[...rc.terrain.active.values()].flatMap(r=>r.mesh.userData.canopy).filter(a=>a[2]>2.5)
      .sort((a,b)=>Math.hypot(a[0]-35,a[1]+222)-Math.hypot(b[0]-35,b[1]+222))
    const [x,z,r]=trees[0]
    window.views=[
      ['memorial',-118,-325,-1.224,15,1.56,.128],
      ['spruce',-136,-343,-1.224,10,1.61,.511],
      ['alley',-82,-310,-1.224,17,1.68,.115],
      ['park',35,-222,-.21,6,1.56,.116],
      ['close',x,z,1.053,4.7,1.53,.357],
      ['canopy',x,z,1.76,3.7,1.56,.927],
      ['profile',x,z,.02,15,2.4,.15],
      ['far',x,z,.02,46,3.1,.021],
      ['top',x,z,-.75,16,24,-.872],
      ['ulica',2436,-484,1.894,0,1.67,.08,true],
      ['path',-5224,51,-.47,6,1.68,.143],
      ['station',-593,1355,.39,0,1.92,.1,true]
    ]
  })
  const jobs=await p.evaluate(()=>window.views)
  for(const entry of jobs){
    if(process.argv.length>3&&!process.argv.includes(entry[0]))continue
    const {jpg,...result}=await p.evaluate(v=>window.gallery(...v),entry)
    console.log(JSON.stringify(result))
    await writeFile(dest+'/'+entry[0]+'.jpg',Buffer.from(jpg.split(',')[1],'base64'))
  }
  assert.deepEqual(errors,[])
}finally{await b.close()}
