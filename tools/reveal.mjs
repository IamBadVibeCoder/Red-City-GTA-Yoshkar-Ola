import {chromium,webkit} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,quality=Number(process.env.QUALITY)||0
const dir='../red-city-qa/initial/'+(process.argv[2]||'first')+'-'+(web?'wk':'ch')+quality
await mkdir(dir,{recursive:true})
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,
  args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:quality?{width:1152,height:648}:{width:812,height:375},hasTouch:!quality,isMobile:!quality})
p.setDefaultTimeout(155000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-476))})
try{
  await p.addInitScript(q=>{
    localStorage.setItem('red-city-prefs',JSON.stringify({audio:false,music:false,full:false,quality:q,auto:false}))
  },quality)
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#free')
  await p.evaluate(()=>{
    const g=window.rc,frame=g.frame
    const reveal=document.querySelector('#splash')
    // Hold on the actual first frame exposed by the unmodified menu.
    const timings=window.timings=[]
    const start=performance.now()
    g.frame=ts=>{
      if(!reveal.hidden||window.next){
        window.next=false
        frame(ts)
        timings.push([Math.round(ts-start),Math.round(performance.now()-start),reveal.hidden])
      }else window.waiting=true
    }
    window.advance=()=>{
      window.next=true;window.waiting=false
      requestAnimationFrame(g.frame)
    }
  })
  const menu=p.locator(process.argv.includes('--story')?'#story':'#free')
  if(quality)await menu.click()
  else await menu.tap()
  for(let i=0;i<5;i++){
    await p.waitForFunction(()=>window.waiting)
    await p.screenshot({path:dir+'/frame-'+i+'.jpg',quality:90})
    console.log(i,await p.evaluate(()=>[window.timings,rc.graphics.film.stats.calls,rc.t]))
    if(i<4)await p.evaluate(()=>advance())
  }
  assert.deepEqual(errors,[])
}finally{await b.close()}
