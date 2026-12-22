import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,base=process.env.BASE_URL||'http://127.0.0.1:4291/'
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width:720,height:340},hasTouch:true})
const failures=[]
const early=new Promise(resolve=>{
  p.on('pageerror',e=>{failures.push(e.message);console.log(e.stack);resolve()})
})
try{
  await p.goto(base,{waitUntil:'domcontentloaded'})
  await Promise.race([early,p.waitForSelector('#story',{timeout:45000})])
  assert.deepEqual(failures,[])
  console.log('Меню игры загружено')
}finally{await b.close()}
