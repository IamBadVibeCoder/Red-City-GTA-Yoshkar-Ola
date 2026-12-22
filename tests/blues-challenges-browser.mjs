// Run with the local Vite server active (npm run dev).
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
async function run(mobile){
  const viewport=mobile?{width:568,height:320}:{width:1280,height:720}
  const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  await page.route('**/challenge-preview',route=>route.fulfill({contentType:'text/html',body:
    '<meta name="viewport" content="width=device-width, initial-scale=1"><main id="dialogs" hidden></main>'}))
  await page.goto('http://127.0.0.1:5187/challenge-preview')
  await page.evaluate(async mobile=>{
    await import('/src/base.css')
    await import('/src/panel.css')
    await import('/src/blues/challenges.css')
    const {startChallenge}=await import('/src/blues/challenges.js')
    window.g={mobile,sound:{fx(){}},count:0,advance(){this.count++},ui:{
      layer:document.querySelector('#dialogs'),
      open(m){g.menu=m;this.layer.hidden=false;return true},
      close(){this.cleanup();this.layer.replaceChildren();this.layer.hidden=true;g.menu=null}
    }}
    window.begin=task=>{
      g.goal={task,label:'Проверьте маркировку посылок',difficulty:3}
      return startChallenge(g)&&!startChallenge(g)
    }
  },mobile)
  const input=(selector,key)=>mobile?page.tap(selector):page.keyboard.press(key)
  const start=async task=>{
    assert.ok(await page.evaluate(task=>window.begin(task),task))
    const {diffH,diffW}=await page.locator('.bc-task').evaluate(el=>({diffH:el.scrollHeight-el.clientHeight,diffW:el.scrollWidth-el.clientWidth}))
    assert.ok(diffH<=1&&diffW<=1,JSON.stringify({task,diffH,diffW,viewport}))
    if(process.env.SCREENSHOTS)await page.screenshot({path:process.env.SCREENSHOTS+'/'+task+'-'+(mobile?'mobile':'pc')+'.png'})
  }
  const done=async n=>{
    await page.waitForSelector('.bc-task',{state:'detached',timeout:3000})
    assert.equal(await page.evaluate(()=>g.count),n)
    assert.deepEqual(errors,[])
  }
  await start('match')
  const code=()=>page.evaluate(()=>Array.from(document.querySelectorAll('.bc-cards strong')).findIndex(b=>b.textContent===document.querySelector('.bc-code').textContent))
  const wrong=(await code()+1)%3
  const choose=index=>input('[data-choice="'+index+'"]',String(index+1))
  for(let i=0;i<3;i++)await choose(wrong)
  await input('[data-again]','Enter')
  for(let i=0;i<3;i++)await choose(await code())
  await done(1)
  await start('range')
  for(let i=0;i<6;i++)await choose(Number(await page.locator('[aria-pressed=true]').getAttribute('data-choice')))
  await done(2)
  const strike=()=>input('[data-go]','Space')
  for(const [mode,count] of [['pulse',3],['rhythm',6]]){
    await start(mode)
    if(mode==='rhythm')await strike()
    for(let i=0;i<count;i++){
      await page.waitForFunction(()=>document.querySelector('.bc-ready'),null,{timeout:4400})
      await strike()
      await page.waitForFunction(()=>!document.querySelector('.bc-ready'),null,{timeout:900})
    }
    await done(mode==='pulse'?3:4)
  }
  await start('stealth')
  const touch=await page.context().newCDPSession(page)
  const box=await page.locator('[data-go]').boundingBox()
  const hold=async pressed=>{
    if(!mobile)return page.keyboard[pressed?'down':'up']('Space')
    await touch.send('Input.dispatchTouchEvent',{type:pressed?'touchStart':'touchEnd',
      touchPoints:pressed?[{x:box.x+box.width/2,y:box.y+box.height/2}]:[]})
  }
  for(let i=0;i<4;i++){
    await page.waitForSelector('.bc-ready',{timeout:3000})
    await hold(true)
    await page.waitForSelector('.bc-ready',{state:'detached',timeout:3000})
    await hold(false)
    if(!await page.locator('.bc-task').count())break
  }
  await done(5)
  await start('pulse')
  await input('[data-close]','Escape')
  await done(5)
  await page.close()
  console.log(viewport,'5 tasks + retry + cancel OK')
}
try{await Promise.all([run(true),run(false)])}finally{await browser.close()}
