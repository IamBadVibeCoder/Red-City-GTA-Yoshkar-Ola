import {chromium} from 'playwright'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await browser.newPage({viewport:{width:1080,height:600}})
p.on('console',m=>console.log(m.type(),m.text().slice(-1100)))
p.on('pageerror',e=>console.log('FAIL',e.stack))
try{
 await p.goto('http://127.0.0.1:5187/qa.html',{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.render!=null,undefined,{timeout:45000})
 await p.waitForTimeout(1700)
 for(const i of [-1,0,1,2,3]){
  await p.evaluate(i=>{if(i===3){s.player.x=1065;s.player.z=-311;s.cameraYaw=2.24;render(-1)}else render(i)},i)
  await p.waitForTimeout(500)
  await p.screenshot({path:'../red-city-qa/square'+i+'.jpg',quality:87})
 }
}finally{await browser.close()}
