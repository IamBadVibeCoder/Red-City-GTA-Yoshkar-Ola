import {chromium,webkit} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'

const tests={
  'uraeva4-entry':[2868], 'uraeva4-lift':[2868,1,.072,-.348,Math.PI*.5,.01,0,true],
  'uraeva4-cabin':[2868,1,2.966,-.311,Math.PI*.5,.084,0,true],
  'uraeva4-stair':[2868,1,-4.621,1.732,0,-.183],
  'uraeva4-turn':[2868,1,-4.578,-3.22,Math.PI*.5,.009,1.519],
  'uraeva4-upper':[2868,6,-3.116,1.274,-Math.PI,.083],
  'uraeva4-return':[2868,6,-2.628,-1.47,0,.37,-.98],
  'kirov25-court':[7439], 'kirov25-street':[7440],
  'kirov25-lift':[7439,1,1.434,-.393,Math.PI*.5,.001],
  'kirov25-return':[7439,1,-.521,6.573,Math.PI,.139]
}
const browser=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT}):
  await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const page=await browser.newPage({viewport:{width:1088,height:612},hasTouch:true})
const out=process.env.QA_DIR||'../red-city-qa/architecture'
mkdirSync(out,{recursive:true})
let fail=0
page.on('pageerror',e=>{fail++;console.error(e.message)})
page.on('console',m=>{if(m.type()==='error'){fail++;console.error(m.text().slice(-800))}})
try{
  await page.routeWebSocket(/127\.0\.0\.1:5187/,()=>{})
  await page.goto((process.env.HOST_URL||'http://127.0.0.1:5187')+'/qa.html?q=0&mobile=1')
  await page.waitForFunction(()=>window.render!=null,undefined,{timeout:65000})
  for(const [name,test] of Object.entries(tests)){
    if(process.argv.length>2&&!process.argv.slice(2).includes(name))continue
    const result=await page.evaluate(async([id,floor=1,x,z,yaw,pitch=.071,ground=0,called=false])=>{
      const {makeRoom}=await import('/src/indoors/index.js')
      s.room?.dispose()
      const d=rc.world.doors[id]
      const r=s.room=makeRoom(d,{name:d.label,type:'residential',floor})
      const {lift}=r.home,p=s.player
      Object.assign(p,r.start,{speed:0,ground})
      if(x!=null)Object.assign(p,{x,z,yaw})
      if(called)lift.call()
      lift?.update(1,p)
      if(r.blocked(p.x,p.z,.29,ground))throw new Error('Bad test pose')
      s.partner=null;s.cameraYaw=p.yaw;s.pitch=pitch;s.t+=1
      render();render()
      return {stats:[rc.film.stats.calls,rc.film.stats.triangles,...rc.camera.position.toArray().map(n=>n.toFixed(2))],
        pixels:rc.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]}
    },test)
    console.log(name,result.stats)
    writeFileSync(out+'/'+name+'.jpg',Buffer.from(result.pixels,'base64'))
  }
}finally{await browser.close()}
if(fail)process.exitCode=1
