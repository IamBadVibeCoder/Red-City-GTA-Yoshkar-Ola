import {chromium,webkit} from 'playwright'
import {mkdirSync} from 'node:fs'
const useWebkit=!!process.env.WEBKIT
const b=useWebkit?await webkit.launch({executablePath:process.env.WEBKIT}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true})
const out=process.env.QA_DIR||'../red-city-qa/venues'
mkdirSync(out,{recursive:true})
let fail=0
p.on('pageerror',e=>{fail++;console.error(e.message)})
p.on('console',m=>{if(m.type()==='error'){fail++;console.error(m.text().slice(-800))}})
try{
  await p.goto('http://127.0.0.1:5187/qa.html?q=0&mobile=1')
  await p.waitForFunction(()=>window.render!=null,undefined,{timeout:65000})
  const list=await p.evaluate(async()=>{
    window.make=(await import('/src/indoors/index.js')).makeRoom
    const {identify}=await import('/src/indoors/profiles.js')
    return rc.world.doors.flatMap(d=>d.tenants.map((t,i)=>{
      const r=identify(d,t)
      return r&&[r.code||r.family,d.id,i]
    }).filter(Boolean))
  })
  const seen=new Set()
  for(const [name,id,i] of list){
    if(seen.has(name))continue
    seen.add(name)
    if(process.argv.length>2&&!process.argv.slice(2).includes(name))continue
    const results=await p.evaluate(([id,i])=>{
      s.room?.dispose()
      const d=rc.world.doors[id]
      const room=s.room=make(d,d.tenants[i])
      Object.assign(s.player,room.start,{speed:0,ground:0})
      room.update(.016,s.player,982)
      s.partner=null;s.cameraYaw=0;s.pitch=.093;s.t=10
      render()
      render()
      return {...rc.film.stats,width:room.width,depth:room.depth,visitors:room.visitors.length}
    },[id,i])
    console.log(name,JSON.stringify(results))
    await p.screenshot({path:out+'/inside-'+name+'.jpg',quality:94})
  }
}finally{await b.close()}
if(fail)process.exitCode=1
