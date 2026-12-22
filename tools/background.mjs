import {chromium,webkit} from 'playwright'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {sources} from '../src/render/landmark-source.js'
const count=Object.keys(sources).length
const web=process.env.WEBKIT,folder='../red-city-qa/threads'
await mkdir(folder,{recursive:true})
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width:740,height:360},hasTouch:true,isMobile:true})
const errors=[]
p.on('pageerror',e=>errors.push(String(e)))
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-340))})
p.on('worker',worker=>console.log('worker',worker.url()))
try{
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false})))
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#story',{timeout:75000})
  const m=await p.evaluate(async expected=>{
    const g=window.rc,f=g.graphics
    const cache=f.landmarks.prepared
    const start=performance.now()
    while((cache.ready<expected||!cache.quay||!cache.paving)&&!cache.errors.length&&performance.now()-start<18000)await new Promise(r=>setTimeout(r,23))
    if(cache.ready!==expected)return {...cache,timings:[]}
    const timings=[]
    const points=[[-161,270],[-602,1358],[1005,-367],[781,19],[1164,168],[792,-341],[762,-172]]
    for(const [x,z] of points){
      let t=performance.now()
      f.landmarks.update({x,z},720.84,4)
      timings.push(+(performance.now()-t).toFixed(2))
    }
    const names=[]
    f.scene.traverse(o=>{if(o.isMesh&&o.name&&o.visible)names.push(o.name)})
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    const location={x:-170.426,z:280.614,yaw:.375}
    g.load(true,{explore:{location,minutes:721.25}})
    g.cameraYaw=.372;g.pitch=-.35
    return {...cache,timings,names:names.filter(n=>n.includes('Галерея')||n.includes('двер'))}
  },count)
  console.log(m)
  assert.deepEqual(m.errors,[])
  assert.equal(m.ready,count)
  assert.equal(m.quay,4)
  assert.equal(m.paving,2)
  assert.equal(m.pavingUsed,true)
  assert.equal(m.used,count)
  const {image,gl}=await p.evaluate(()=>{
    rc.graphics.draw(rc,.016);rc.graphics.draw(rc,.016)
    return {image:rc.canvas.toDataURL('image/jpeg',.965),gl:rc.graphics.renderer.getContext().getError()}
  })
  assert.equal(gl,0)
  assert.deepEqual(errors,[])
  await writeFile(folder+'/clock-'+(web?'wk':'ch')+'.jpg',Buffer.from(image.split(',')[1],'base64'))
}finally{await b.close()}
