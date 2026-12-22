// Exercise a deployed client through its public UI. No private game objects,
// prepared progress, or simulation calls. Chromium uses native touch input.
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const wk=process.env.WEBKIT,desk=!!process.env.DESK
const folder=process.env.QA_DIR||'../red-city-qa/live-drive'
const name=(wk?'wk':'ch')+(desk?'-pc':'-touch')
const width=+(process.env.WIDTH||(desk?1152:844)),height=+(process.env.HEIGHT||(desk?648:390))
const url=process.env.BASE_URL||'http://127.0.0.1:4187/'
const browser=wk?await webkit.launch({executablePath:wk}):await chromium.launch({
  executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await browser.newPage({viewport:{width,height},hasTouch:!desk,isMobile:!desk})
const faults=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>faults.push(e.message))
p.on('response',e=>{if(e.status()>=400)faults.push(e.status()+' '+new URL(e.url()).pathname)})
const click=selector=>(typeof selector==='string'?p.locator(selector):selector)[desk?'click':'tap']()
const shot=s=>p.screenshot({path:folder+'/'+name+'-'+s+'.jpg',quality:94})
const metric=()=>p.evaluate(()=>[document.querySelector('#speed span').textContent,document.querySelector('#speed small').textContent,
  ...['gas','brake','reverse'].map(k=>document.querySelector('[data-pad='+k+']').dataset.glyph)])
let cdp
const change=async(key,down)=>{
  if(desk)return p.keyboard[down?'down':'up'](({gas:'w',brake:'s',reverse:'r'})[key])
  const pad=p.locator('[data-pad='+key+']')
  const box=await pad.boundingBox()
  assert.ok(box,key)
  const x=box.x+box.width/2,y=box.y+box.height/2
  if(cdp)return cdp.send('Input.dispatchTouchEvent',{type:down?'touchStart':'touchEnd',touchPoints:down?[{x,y,id:13,radiusX:5,radiusY:5,force:.8}]:[]})
  await pad.dispatchEvent(down?'pointerdown':'pointerup',{pointerType:'touch',pointerId:13,button:0,buttons:down?1:0,clientX:x,clientY:y})
}
const motion=sign=>p.waitForFunction(sign=>{
  const k=+document.querySelector('#speed span').textContent
  const back=document.querySelector('#speed small').textContent.includes('R')
  return sign? k>= (sign<0?3:7)&&back===(sign<0):k===0&&!back
},sign)
try{
  await mkdir(folder,{recursive:true})
  if(!wk&&!desk)cdp=await p.context().newCDPSession(p)
  await p.goto(url,{waitUntil:'domcontentloaded'})
  await click('#settings')
  if(desk)await click('[data-pref=keyboardReverse]')
  else assert.match(await p.locator('[data-pref=separateReverse]').textContent(),/Вкл/)
  await click('[data-close]')
  await click('#free')
  await p.waitForSelector('#radar')
  console.log('Free game ready',name)
  if(desk)await p.keyboard.press('m')
  else await click('#radar')
  await click('[data-filter="0"]')
  await click(p.locator('[data-item]').filter({hasText:'Автодром'}))
  await click('[data-action=travel]')
  await p.waitForSelector('[data-pad=act]:has-text("начать")')
  if(desk)await p.keyboard.press('e')
  else await click('[data-pad=act]')
  await p.waitForSelector(desk?'#kb span:has-text("Назад")':'[data-pad=reverse]')
  console.log('Vehicle ready')
  await shot('start')
  await change('gas',true)
  await motion(1)
  await change('gas',false)
  const forward=await metric()
  await change('brake',true)
  await motion(0)
  await p.waitForTimeout(720)
  assert.equal((await metric())[0],'0')
  await change('brake',false)
  await change('brake',true)
  await p.waitForTimeout(730)
  assert.equal((await metric())[0],'0')
  await change('brake',false)
  console.log('Stopped and braked twice',forward)
  await change('reverse',true)
  await motion(-1)
  const back=await metric()
  await shot('reverse')
  await change('reverse',false)
  await change('brake',true)
  await motion(0)
  await change('brake',false)
  await shot('stop')
  const rest=await metric()
  assert.equal(rest[0],'0')
  if(!desk)for(const m of [forward,back,rest])assert.deepEqual(m.slice(2),['throttle','brake','reverse'])
  assert.deepEqual(faults,[])
  console.log('Reversed and stopped',back,rest)
}catch(error){
  console.warn(faults)
  await shot('error').catch(()=>{})
  throw error
}finally{await browser.close()}
