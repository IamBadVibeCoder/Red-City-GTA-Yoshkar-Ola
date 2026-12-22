import {chromium} from 'playwright'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const [name='shore',q='1',site='shore',script='']=process.argv.slice(2)
const mobile=process.env.MOBILE
const p=await browser.newPage({viewport:mobile?{width:844,height:390}:{width:1280,height:720},hasTouch:!!mobile})
let errors=0
p.on('console',m=>{if(m.type()==='error')errors++;console.log(m.type(),m.text().slice(-2700))})
p.on('pageerror',e=>{errors++;console.log('FAIL',e.stack)})
try{
 await p.goto('http://127.0.0.1:5187/qa.html?q='+q+'&'+site+(mobile?'&mobile=1':''),{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.render!=null,undefined,{timeout:45000})
 await p.waitForTimeout(1100)
 if(script)await p.evaluate(script)
 await p.evaluate(()=>{render();render();console.log('camera',JSON.stringify(rc.camera.position))})
 await p.waitForTimeout(340)
 await p.screenshot({path:'../red-city-qa/'+name+'.jpg',quality:94})
 if(errors)process.exitCode=1
}finally{await browser.close()}
