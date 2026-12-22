import {chromium,webkit} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,folder='../red-city-qa/edges/'+(web?'wk':'ch')
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width:704,height:352},screen:{width:704,height:352},isMobile:true,hasTouch:true,
 userAgent:'Mozilla/5.0 (Android 15; Mobile; rv:148.0) Gecko/148.0 Firefox/148.0'})
p.setDefaultTimeout(128000)
await mkdir(folder,{recursive:true})
const errors=[]
p.on('pageerror',err=>errors.push(err.message))
await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,audio:false,voice:false,music:false,full:false})))
const shot=async label=>p.screenshot({path:folder+'/'+label+'.jpg',quality:94})
const tap=async sel=>p.locator(sel).first().tap()
const check=async(sel,side)=>{
  const report=await p.evaluate(({sel,side})=>{
    const missed=[]
    let count=0
    const l=side==='left'?48:0,r=innerWidth-(side==='right'?48:0),t=side?24:0,b=innerHeight-(side==='bottom'?24:0)
    for(const node of document.querySelectorAll(sel)){
      const rect=node.getBoundingClientRect()
      if(rect.width<=0||rect.height<=0)continue
      const pt=document.elementFromPoint(rect.x+.5*rect.width,rect.y+.5*rect.height)
      const visible=node.contains(pt)
      const key=node.id||node.dataset.pad||node.dataset.action||node.ariaLabel
      if(!visible||rect.top<t-1||rect.left<l-1||rect.right>r+1||rect.bottom>b+1)missed.push([key,visible,[rect.x,rect.y,rect.right,rect.bottom].map(Math.round)])
      count++
    }
    return {count,missed}
  },{sel,side})
  if(report.missed.length)errors.push([side,sel,report.missed])
  console.log(side,JSON.stringify(report))
}
try{
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#settings')
  const auto=await p.evaluate(()=>[document.documentElement.dataset.bars,screen.width,screen.height,innerWidth,innerHeight])
  console.log('auto',auto)
  assert.ok(auto[0])
  await tap('#settings')
  await tap('#screenBars')
  assert.equal(await p.locator('#screenBars small').innerText(),'Справа')
  await tap('[data-close]')
  await tap('#free')
  await p.waitForSelector('#radar')
  await p.evaluate(()=>{window.rc.step=()=>{}})
  for(const [side,width,height] of [['right',704,352],['left',568,320],['right',568,320],['bottom',704,352],['left',812,375],['',844,390]]){
    const tag=side+width
    await p.setViewportSize({width,height})
    await p.evaluate(async side=>{
      const g=window.rc
      g.settings.bars=side||'off'
      g.adjust()
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
    },side)
    await shot('play-'+tag)
    await check('#radar,#stick,#mission,#hotbar button,[data-pad]',side)
    await tap('#radar')
    await p.waitForSelector('.rc-atlas')
    await check('.rc-atlas .rc-top button,.rc-atlas .rc-controls button,.rc-atlas input',side)
    await shot('atlas-'+tag)
    await tap('.rc-categories button[data-filter="1"]')
    await p.waitForSelector('.rc-reset')
    await tap('.rc-top button')
    await p.waitForSelector('.rc-atlas',{state:'hidden'})
  }
  assert.deepEqual(errors,[])
}finally{await b.close()}
