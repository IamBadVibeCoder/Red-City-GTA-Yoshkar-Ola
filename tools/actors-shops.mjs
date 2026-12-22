// Capture the real interior assets and lamps with a fixed portrait camera.
// QA_DIR=../red-city-qa/cast-v6/inside node tools/actors-shops.mjs
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {mkdir,readFile} from 'node:fs/promises'
import path from 'node:path'

const {QA_DIR,CHROMIUM,ACTOR_PATH,ACTOR_SHADER}=process.env
const output=path.resolve(QA_DIR||'../red-city-qa/cast-v6/inside')
const views=process.argv.slice(2)
const locations=views.length?views:['7466','455','2060.3','1451.2','15','36','1017','146','2359.4','440']
await mkdir(output,{recursive:true})
const browser=await chromium.launch({executablePath:CHROMIUM,args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
const issues=[]
try{
  const page=await browser.newPage({viewport:{width:1032,height:596}})
  page.setDefaultTimeout(75000)
  page.on('pageerror',err=>issues.push(err.message))
  page.on('console',m=>{if(m.type()==='error')issues.push(m.text())})
  if(ACTOR_PATH)await page.route(/actors-v\d+\.json/,r=>r.fulfill({path:path.resolve(ACTOR_PATH),contentType:'application/json'}))
  if(ACTOR_SHADER)await page.route(/\/src\/render\/people\.js\b/,async route=>{
    const response=await route.fetch(), imported=await response.text(), local=await readFile(ACTOR_SHADER,'utf8')
    const body=imported.slice(0,imported.indexOf('const roles'))+local.slice(local.indexOf('const roles'))
    await route.fulfill({response,body})
  })
  await page.goto('http://127.0.0.1:5187/qa.html?q=2')
  await page.waitForFunction(()=>window.render)
  await page.evaluate(async()=>{
    window.make=(await import('/src/indoors/index.js')).makeRoom
    s.life.cars.length=0
    s.life.reset()
    s.life.people.length=0
    s.partner=null
    s.t=2.113
    s.pitch=.06
    s.cameraYaw=0
    window.portrait=(n,guest)=>{
      const actor=rc.playerModels.get(n)
      assertPresent(actor)
      const scale=actor.userData.rig.scale.y
      const cam=rc.camera
      const shoulder=scale*(guest?1.31:1.425)
      const yaw=n.yaw+(guest?.315:.23)
      cam.position.set(n.x+2.013*Math.sin(yaw),1.57,n.z-2.013*Math.cos(yaw))
      cam.lookAt(n.x,shoulder,n.z)
      cam.fov=guest?35:27
      cam.updateProjectionMatrix()
      cam.updateMatrixWorld()
      rc.film.render(rc.renderer,s.room.scene,cam,rc.q)
      return [actor.userData.skin,actor.userData.lod,actor.userData.variant,actor.userData.rig.geometry.drawRange.count/3]
    }
    function assertPresent(actor){if(!actor?.visible)throw Error('Missing actor')}
  })
  for(const name of locations){
    const info=await page.evaluate(name=>{
      const [id,index=0]=name.split('.').map(Number)
      s.room?.dispose()
      const d=rc.world.doors[id]
      const room=s.room=make(d,d.tenants[index])
      Object.assign(s.player,room.start,{speed:0,ground:0})
      room.update(.016,s.player,956)
      if(!room.clerk)throw Error('Missing clerk in '+name)
      const focus=room.clerk
      Object.assign(s.player,{x:focus.x+.37,z:focus.z+3.018})
      room.update(.016,s.player,956)
      render()
      for(const actor of [room.clerk,...room.visitors]){
        const data=rc.playerModels.get(actor)?.userData
        if(data){data.seed=.742; data.phase=.19}
      }
      render()
      const staff=portrait(room.clerk,false)
      return {staff,count:room.visitors.length,tenant:d.tenants[index].name}
    },name)
    assert.equal(info.staff[1],0)
    await page.screenshot({path:output+'/desk-'+name+'.jpg',quality:94})
    if(info.count){
      info.customer=await page.evaluate(()=>{
        const guest=s.room.visitors[0]
        const st=Math.sin(guest.yaw),ct=Math.cos(guest.yaw)
        Object.assign(s.player,{x:guest.x+2.948*st,z:guest.z-2.948*ct})
        render()
        return portrait(guest,true)
      })
      assert.equal(info.customer[1],0)
      await page.screenshot({path:output+'/guest-'+name+'.jpg',quality:94})
    }
    console.log(name,JSON.stringify(info))
  }
  assert.deepEqual(issues,[])
}finally{await browser.close()}
