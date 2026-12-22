// Controlled views of actual game rooms. Run with the normal Vite QA server.
// Example: QA_DIR=../red-city-qa/tech node tools/venues/tech.mjs hardmode vtb88
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'

const output=process.env.QA_DIR||'../red-city-qa/tech'
mkdirSync(output,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,
  args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto('http://127.0.0.1:5187/qa.html?q=0&mobile=1')
  await page.waitForFunction(()=>window.render!=null,undefined,{timeout:65000})
  const list=await page.evaluate(async()=>{
    window.make=(await import('/src/indoors/index.js')).makeRoom
    const {identify}=await import('/src/indoors/profiles.js')
    const choices=new Map()
    for(const d of rc.world.doors)for(const [i,t] of d.tenants.entries()){
      const p=identify(d,t)
      if(!p?.lobby&&p?.family!=='tech')continue
      const code=p.lobby?.code||p.code
      if(!choices.has(code))choices.set(code,[code,d.id,i])
    }
    return [...choices.values()]
  })
  for(const [code,id,i] of list){
    if(process.argv.length>2&&!process.argv.slice(2).includes(code))continue
    const stats=await page.evaluate(([id,i])=>{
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
    console.log(code,id,JSON.stringify(stats))
    await page.screenshot({path:output+'/inside-'+code+'.jpg',quality:94})
    await page.evaluate(()=>{
      const r=s.room,w=r.width*.5,d=r.depth*.5
      const bank=!!r.profile.lobby,play=r.profile.kind==='arena',large=r.profile.kind==='large'
      const X=bank?w-2.565:play?2.36:large?w-3.417:1.074
      const Z=bank?d-3.06:play?d-4.9:large?2.362:.938
      rc.camera.position.set(X,1.44,Z)
      rc.camera.lookAt(bank?w-.534:play?3.04:w-.553,bank?.998:play?.889:1.213,bank?d-2.254:play?d-6.284:Z-1.719)
      rc.film.render(rc.renderer,r.scene,rc.camera,rc.q)
    })
    await page.screenshot({path:output+'/detail-'+code+'.jpg',quality:94})
  }
  if(errors.length)throw Error(errors.join('\n'))
}finally{await browser.close()}
