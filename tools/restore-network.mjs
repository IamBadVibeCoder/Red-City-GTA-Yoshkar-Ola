import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const base=process.env.BASE_URL||'http://127.0.0.1:4291/'
const browser=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']})
try{
  const c=await browser.newContext({viewport:{width:720,height:340},hasTouch:true})
  const p=await c.newPage()
  let counter=0
  p.on('framenavigated',frame=>console.log('nav',frame.url()))
  p.on('pageerror',err=>console.log(err.message))
  await p.route('**/actors-v6*.json*',async request=>{
    if(++counter===1){
      await c.setOffline(true)
      await request.abort('internetdisconnected')
    }else await request.continue()
  })
  await p.goto(base+'?smoke=1#offline',{waitUntil:'commit'})
  await p.locator('#retry').waitFor({timeout:18000})
  const message=await p.locator('#launch').innerText()
  console.log(message)
  assert.ok(message.includes('Нет соединения'))
  await c.setOffline(false)
  await p.locator('#story').waitFor({timeout:55000})
  assert.equal(p.url(),base+'?smoke=1#offline')
  assert.equal(counter,2)
  console.log('online',counter)
}finally{await browser.close()}
