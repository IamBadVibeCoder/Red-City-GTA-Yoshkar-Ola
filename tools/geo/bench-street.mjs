// Fixed views and explicit read-back to compare render cost before/after a
// facade change. This measures a software GL context, not a phone benchmark.
import {chromium} from 'playwright'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:640,height:360}})
  const url=process.env.QA_URL||'http://127.0.0.1:5187/qa.html'
  await page.routeWebSocket(/127\.0\.0\.1/,()=>{})
  page.on('pageerror',err=>console.error(err))
  const views=process.argv.includes('--clock')?
    [['Благовещенская',805.052,48.811,-.736,-.31,721],['Часы',985.99,-337.3,.889,-.197,719.9],
      ['Шествие',985.99,-337.3,.889,-.197,723.4]]:
    process.argv.includes('--roads')?
    [['Вятка',9203.208,-2225.17,-.0928],['Колея',11733.665,9863.25,-1.5172],
      ['Мышино',-3587.636,-2042.74,.7305],['Щебень',-5022.893,6520.47,.4158]]:
    [['Ракета',3788.66,1721.48,.913],['Склады',95.87,2131.09,-1.73]]
  for(const [name,x,z,yaw,pitch=.082,minutes=953] of views){
    await page.goto(url+'?mobile=1&q=0&pos='+[x,z,yaw,pitch,minutes].join(','),{waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>window.rc!==undefined)
    const result=await page.evaluate(async()=>{
      const {renderer,camera,scene}=rc
      const gl=renderer.getContext()
      const samples=[],pixel=new Uint8Array(4)
      for(let i=0;i<17;i++){
        await new Promise(resolve=>requestAnimationFrame(resolve))
        const before=performance.now()
        s.t+=1/45
        if(s.minutes>723&&s.minutes<724)s.minutes+=.01
        s.cameraYaw+=.001
        rc.draw(s,1/45)
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
        if(i>=5)samples.push(performance.now()-before)
      }
      const median=samples.sort((a,b)=>a-b)[samples.length>>1]
      return {ms:+median.toFixed(2),fps:+(1000/median).toFixed(2),buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],
        webgl:gl.getError(),render:renderer.info.render}
    })
    console.log(name,result)
  }
}finally{await browser.close()}
