import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'

const touch=!process.argv.includes('pc')
const width=+(process.env.WIDTH||(touch?568:1152)),height=+(process.env.HEIGHT||(touch?320:648))
const wk=process.env.WEBKIT
const b=wk?await webkit.launch({executablePath:wk}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
const failures=[],out=process.env.QA_DIR||'../red-city-qa/dispatch'
mkdirSync(out,{recursive:true})
p.setDefaultTimeout(28000)
p.on('pageerror',e=>{failures.push(e.message);console.error(e.message)})
p.on('console',m=>{if(m.type()==='error')failures.push(m.text().slice(-110))})
const shot=name=>p.screenshot({path:out+'/trip-'+(wk?'wk':'ch')+width+'-'+name+'.jpg',quality:90})
const press=loc=>touch?loc.tap():loc.click()
const loc=s=>p.locator(s)
const click=s=>press(loc(s))
const phone=()=>touch?click('#openPhone'):p.keyboard.press('t')
const trip=async()=>{await phone();await click('[data-btn=taxi]')}
const layout=()=>p.evaluate(()=>[...document.querySelectorAll('#cab-work,#cab-work aside,.cab-trip,.cab-rhs,.cab-bid,.cab-accept')].filter(e=>e.scrollWidth-e.clientWidth>3||e.getBoundingClientRect().right>innerWidth+1).map(e=>[e.className,e.scrollWidth,e.clientWidth]))
const status=()=>p.evaluate(()=>{
  const g=rc
  return {job:g.cabJob?.client.name,stage:g.side?.step,who:g.life.customer?.actor?.variant,fares:g.passengers,
    money:g.money,count:g.cabStats.rides,seats:g.car.pendingSeats,car:g.player.car===g.car,
    log:g.cabStats.log,goal:g.goal?.name,voice:g.rideChat?.id}
})
try{
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false})))
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#free')
  await p.evaluate(()=>{
    const g=window.rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    g.load(true,null)
    g.input.layout()
    g.ui.update()
    g.place=(back=0)=>{
      const q=g.goal
      const pos={x:q.x-Math.sin(q.yaw)*back,z:q.z+Math.cos(q.yaw)*back,yaw:q.yaw,speed:0}
      Object.assign(g.player,pos);Object.assign(g.car,pos)
      g.cameraYaw=q.yaw;g.pitch=.224
    }
    g.refresh=(n,draw=false)=>{
      for(let f=0;f<n;f++)g.step(1/30,{})
      if(draw)g.graphics.draw(g,1/30)
      g.ui.update()
    }
  })
  const photo=!!process.env.VISUAL
  await phone()
  await shot('phone')
  await click('[data-btn=taxi]')
  await loc('#cab-work').waitFor()
  await shot('order')
  assert.deepEqual(await layout(),[])
  assert.equal(await loc('[data-bid]').count(),3)
  for(const i of [1,2,0]){
    const offer=loc('[data-bid="'+i+'"]')
    await offer.scrollIntoViewIfNeeded()
    await press(offer)
    assert.equal(await offer.getAttribute('aria-pressed'),'true')
    assert.deepEqual(await layout(),[])
  }
  await click('[data-desk=take]')
  const initial=await status()
  console.log(initial)
  assert.equal(initial.stage,0)
  const controller=touch&&!wk?await p.context().newCDPSession(p):null
  if(controller){
    const box=await loc('#stick').boundingBox()
    const finger={id:1,x:box.x+box.width*.5,y:box.y+box.height*.5}
    await controller.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger]})
    await controller.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...finger,y:finger.y-box.height*.68}]})
  }else if(!touch)await p.keyboard.down('w')
  const walk=await p.evaluate(([manual,draw])=>{
    const g=rc,p=g.player,points=[]
    for(let i=0;i<1400&&!g.nearCar;i++){
      const target=g.vehicleTurn||g.pin||g.car
      const step=manual?g.input.read():{forward:1,sprint:true}
      if(!i&&step.forward<.3)throw Error('Joystick not pressed')
      g.cameraYaw=Math.atan2(target.x-p.x,p.z-target.z)
      g.step(1/30,step)
      if(!points.length||Math.hypot(p.x-points.at(-1).x,p.z-points.at(-1).z)>5)points.push({x:p.x,z:p.z})
    }
    g.refresh(0,draw)
    return {path:points.length,near:g.nearCar===g.car,x:p.x,z:p.z}
  },[!touch||!!controller,photo])
  console.log(walk)
  if(controller)await controller.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  else if(!touch)await p.keyboard.up('w')
  assert.ok(walk.near)
  if(photo)await shot('garage')
  if(touch)await click('[data-pad=car]')
  else await p.keyboard.press('f')
  await p.evaluate(()=>rc.refresh(67))
  assert.equal((await status()).car,true)
  await p.evaluate(draw=>{rc.place(12);rc.refresh(6,draw)},photo)
  if(photo)await shot('waiting')
  const waiting=await status()
  assert.ok(Number.isInteger(waiting.who))
  await p.evaluate(draw=>{rc.place();rc.refresh(35,draw)},photo)
  if(photo)await shot('board')
  const board=await status()
  console.log(board)
  assert.equal(board.stage,1)
  await p.evaluate(()=>rc.refresh(205))
  assert.equal((await status()).seats,0)
  await trip()
  assert.equal(await loc('[data-bid]').count(),1)
  await shot('current')
  assert.deepEqual(await layout(),[])
  await click('[data-desk=take]')
  await p.evaluate(()=>{
    rc.load(true,JSON.parse(JSON.stringify(rc.runs)))
    rc.input.layout();rc.ui.update()
  })
  const again=await status()
  assert.equal(again.fares,1)
  assert.equal(again.goal,board.goal)
  assert.equal(again.voice,board.voice)
  await p.evaluate(draw=>{rc.place();rc.refresh(22,draw)},photo)
  if(photo)await shot('out')
  const result=await status()
  console.log(result)
  assert.equal(result.fares,0)
  assert.equal(result.count,1)
  assert.equal(result.money-initial.money,result.log[0].paid)
  assert.equal(result.log[0].grade,5)
  await trip()
  await click('[data-desk=stats]')
  await shot('receipt')
  assert.deepEqual(await layout(),[])
  await click('[data-desk=history]')
  const before=await loc('#cab-work aside').innerText()
  await click('[data-desk=next]')
  assert.notEqual(await loc('#cab-work aside').innerText(),before)
  await click('[data-desk=take]')
  await trip()
  await click('[data-desk=drop]')
  assert.ok(!(await status()).job)
  assert.deepEqual(failures,[])
}finally{await b.close()}
