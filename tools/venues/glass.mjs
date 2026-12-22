import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {World} from '../../src/geo/index.js'
import data from '../../public/data/world.json' with {type:'json'}
const wk=process.env.WEBKIT
const b=wk?await webkit.launch({executablePath:wk}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true})
const world=new World(data),errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-800))})
try{
  const args=process.argv.slice(2)
  for(const entry of args.length?args:['2390','1185','2052']){
    const [id,minutes='970']=entry.split('-')
    const {x,z,nx,nz}=world.doors[id]
    const q=process.env.QUALITY||0
    await p.goto('http://127.0.0.1:5187/qa.html?q='+q+'&mobile=1&pos='+(x+nx*1.6)+','+(z+nz*1.6)+',.12,.12,'+minutes)
    await p.waitForFunction(()=>window.render!=null,undefined,{timeout:65000})
    const meta=await p.evaluate(async id=>{
      const {makeRoom}=await import('/src/indoors/index.js')
      const d=rc.world.doors[id],r=s.room=makeRoom(d,d.tenants[0])
      Object.assign(s.player,r.start,{speed:0,ground:0})
      r.update(.016,s.player,s.minutes)
      s.partner=null;s.cameraYaw=r.profile?.sideEntry?.31:Math.PI;s.pitch=.057;s.t=10
      render()
      const frame=rc.renderer.info.render.frame
      render()
      const passCount=rc.renderer.info.render.frame-frame
      return {passCount,frame,name:d.tenants[0].name,panes:r.glass?.uGlass.value.z,views:rc.windows.view?.width}
    },id)
    assert.ok(meta.panes>0&&meta.views>=512)
    assert.ok(meta.passCount<3)
    const save=suffix=>p.screenshot({path:'../red-city-qa/venues/window-'+(wk?'wk':'ch')+entry+'-'+suffix+'.jpg',quality:94})
    await save('main')
    await p.evaluate(()=>{s.cameraYaw=s.room.profile?.sideEntry?1.57:Math.PI+.36;render()})
    await save('angle')
    console.log(meta)
    assert.deepEqual(errors,[])
  }
}finally{await b.close()}
