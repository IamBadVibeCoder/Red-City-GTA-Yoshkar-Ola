// End-to-end street purchase through the same action as the E/touch control.
import {chromium,webkit} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {WEBKIT,CHROMIUM,QA_DIR,WIDE,QA_URL}=process.env
const out=QA_DIR||'../red-city-qa/inns/stands'
await mkdir(out,{recursive:true})
const browser=WEBKIT?await webkit.launch({executablePath:WEBKIT}):await chromium.launch({
  executablePath:CHROMIUM,args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const page=await browser.newPage({viewport:WIDE?{width:1280,height:720}:{width:844,height:390},hasTouch:!WIDE,isMobile:!WIDE})
  page.setDefaultTimeout(75000)
  const issues=[]
  const issue=msg=>{issues.push(msg);console.error(msg)}
  page.on('pageerror',err=>issue(err.stack||err.message))
  page.on('console',m=>{if(m.type()==='error')issue(m.text())})
  page.on('response',r=>{if(r.status()>=400)issue(r.url()+' '+r.status())})
  await page.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,full:false,audio:false})))
  await page.goto(QA_URL||'http://127.0.0.1:5187/',{waitUntil:'domcontentloaded'})
  const prefix=(WEBKIT?'wk':'ch')+(WIDE?'pc':'touch')
  const shot=async label=>{
    await page.waitForTimeout(100)
    await page.screenshot({path:out+'/'+prefix+'-'+label+'.jpg',quality:90})
  }
  const press=s=>page.locator(s)[WIDE?'click':'tap']()
  await press('#free')
  await page.waitForFunction(()=>window.rc?.started&&rc.player)
  // Avoid simulating traffic for arbitrary amounts of time while the software
  // renderer reads a screenshot. Render each new checkpoint explicitly.
  await page.evaluate(()=>rc.suspend('stand',true))
  const all=process.argv.slice(2).map(Number)
  for(const id of all.length?all:[7560,1422,2082,2473,2476,2480,2488,2490]){
    const interaction=await page.evaluate(id=>{
      const g=window.rc,p=g.player,d=g.world.doors[id]
      if(g.menu)g.ui.close()
      if(g.room)g.leave()
      if(p.car){p.car.driven=false;p.car=null}
      const h=d.foodTruck?d:d.streetCounter
      if(!h)throw Error('Missing stand '+id)
      const offset=d.foodTruck?-.577:.366
      Object.assign(p,{x:h.x+h.nx*1.175+h.nz*offset,z:h.z+h.nz*1.175-h.nx*offset,speed:0,y:0,ground:0,hp:43,yaw:Math.atan2(-h.nx,h.nz)})
      g.cameraYaw=p.yaw
      g.pitch=.092
      g.money=1800
      g.inventory={}
      g.minutes=862
      g.ui.radarAt=0
      g.graphics.terrain.update(p,g.t,g.weather.wet,true)
      g.graphics.draw(g,.12)
      g.graphics.draw(g,.12)
      g.canvas.getContext('webgl2')?.finish()
      g.ui.update()
      return g.interaction?.slice(0,2)
    },id)
    console.log(id,interaction)
    if(interaction?.[1]!=='streetFood')throw Error('Street prompt missing at '+id)
    await page.waitForTimeout(205)
    await shot(id+'-street')
    const opened=await page.evaluate(()=>{
      rc.action()
      return [rc.menu,!!rc.room]
    })
    assert.deepEqual(opened,['menu',false])
    await shot(id+'-counter')
    const data=await page.locator('#dialogs .pane-body').evaluate(p=>[p.scrollWidth-p.clientWidth,p.scrollHeight-p.clientHeight])
    assert.deepEqual(data,[0,0])
    const item=await page.locator('[data-choice]').first().getAttribute('data-choice')
    await press('[data-mode="1"]')
    await press('[data-choice="'+item+'"]')
    await press('[data-confirm]')
    const state=()=>page.evaluate(()=>[rc.money,rc.player.hp,Object.keys(rc.inventory).length,rc.menu,!!rc.room])
    const [money,hp,count,menu,room]=await state()
    assert.ok(money<1800&&money>0)
    assert.deepEqual([hp,count,menu,room],[43,1,null,false])
    await page.evaluate(()=>rc.ui.bag())
    await press('[data-gear=food]')
    await press('[data-btn=packed]')
    await press('[data-confirm]')
    const after=await state()
    assert.ok(after[1]>hp)
    assert.deepEqual(after.slice(2),[0,null,false])
    assert.equal(after[0],money)
    await page.evaluate(()=>rc.action())
    await press('[data-return]')
    assert.deepEqual(await state(),after)
    if(id===7560)continue
    const doorway=await page.evaluate(id=>{
      const g=window.rc,p=g.player,d=g.world.doors[id]
      Object.assign(p,{x:d.x+d.nx*.82,z:d.z+d.nz*.82,yaw:Math.atan2(-d.nx,d.nz)})
      g.cameraYaw=p.yaw
      const type=g.interaction?.[1]
      if(type==='door')g.action()
      return [type,!!g.room]
    },id)
    assert.deepEqual(doorway,['door',true])
  }
  assert.deepEqual(issues,[])
}finally{await browser.close()}
