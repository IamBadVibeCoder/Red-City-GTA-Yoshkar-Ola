import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
const w=Number(process.env.WIDTH||844),h=Number(process.env.HEIGHT||390)
const touch=!process.argv.includes('pc'),web=process.env.WEBKIT
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch})
const failures=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>{failures.push(e.message);console.error(e.stack)})
p.on('console',e=>{if(e.type()==='error')failures.push(e.text().slice(-270))})
const out='../red-city-qa/parks'
await mkdir(out,{recursive:true})
const name=out+'/'+(web?'wk':'ch')+w+'-'
const shot=async label=>{await p.screenshot({path:name+label+'.jpg',quality:90})}
const frame=async (n)=>p.evaluate(n=>rc.advanceQA(n),n)
const press=(pad,key)=>touch?p.locator(pad).tap():p.keyboard.press(key)
try{
  await p.addInitScript(q=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:q,auto:false,audio:false})),touch?0:1)
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#story')
  await p.evaluate(async()=>{
    const {wheelTicket}=await import('/src/geo/wheel.js')
    const g=window.rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    g.load(true,null)
    Object.assign(g.player,{x:wheelTicket.x,z:wheelTicket.z,yaw:-1.42,ground:0})
    g.cameraYaw=-1.42;g.pitch=-.163
    g.life.reset()
    g.life.minutes=g.minutes
    g.fixtures.refresh(g.player)
    g.advanceQA=(n)=>{
      for(let i=0;i<n&&!g.menu;i++)g.step(1/30,g.input.read())
      g.graphics.draw(g,1/30)
      g.ui.update()
      return {pass:!!g.player.wheelPass,money:g.money,photo:g.photo,y:g.player.ground,photos:g.photos.length,
        position:[g.player.x,g.player.z],prompt:g.interaction?.[0],ride:g.player.wheelPass?.aboard}
    }
    g.advanceQA(0)
    g.input.layout()
  })
  const before=await frame(1)
  assert.ok(before.prompt?.includes('350'))
  assert.ok(await p.locator("#prompt span").evaluate(e=>e.scrollWidth<=e.clientWidth+1))
  await shot('ticket')
  await press('[data-pad=act]','e')
  const first=await frame(190)
  assert.ok(first.ride&&first.money===before.money-350&&first.y>4)
  await shot('first')
  const high=await frame(1009)
  assert.ok(high.y>36,JSON.stringify(high))
  await shot('view')
  await press('[data-pad=act]','e')
  assert.ok((await frame(1)).photo)
  await shot('capture')
  await press('#shutter','p')
  const after=await frame(5)
  assert.ok(!after.photo&&after.photos===1)
  const data=await p.evaluate(()=>rc.photos[0].pic)
  await writeFile(name+'photo.jpg',Buffer.from(data.split(',')[1],'base64'))
  await press('[data-pad=car]','f')
  const end=await frame(2)
  assert.ok(!end.pass&&end.y===0&&end.prompt.includes('350'))
  console.log('Wheel OK',w,h,first.y,high.y,end)
  assert.deepEqual(failures,[])
}finally{await b.close()}
