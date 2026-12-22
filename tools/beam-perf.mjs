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
    const car={x:2437,z:-477,yaw:1.88,speed:0,cab:true,color:0x72232c,variant:0,hp:100,driven:true}
    s.life.cars=[car]
    s.life.people=[]
    s.player.car=car
    Object.assign(s.player,{x:car.x,z:car.z,yaw:car.yaw,speed:0})
    s.cameraYaw=car.yaw;s.pitch=.157
    const l=rc.beams.light,gl=rc.renderer.getContext(),buffer=new Uint8Array(4)
    window.sample=(show,mode)=>{
      s.vehicleView=mode;s.t+=.00001
      l.visible=show
      const t=performance.now()
      render()
      gl.readPixels(3,3,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buffer)
      return [performance.now()-t,l.intensity,rc.film.stats.calls,gl.getError()]
    }
  })
  for(const view of ['follow','inside']){
    const on=[],off=[]
    for(let i=-3;i<Number(process.env.N||10);i++){
      for(const light of i%2?[false,true]:[true,false]){
        const v=await p.evaluate(([l,view])=>sample(l,view),[light,view])
        assert.equal(v[3],0)
        if(i>=0)(light?on:off).push(v[0])
      }
    }
    const median=a=>{a.sort((x,y)=>x-y);return (a[Math.floor(a.length/2)]+a[Math.floor((a.length-1)/2)])/2}
    const a=median(on),z=median(off)
    console.log(JSON.stringify({view,on,off,median:[a,z],relative:a/z}))
  }
  assert.deepEqual(errors,[])
}finally{await b.close()}
