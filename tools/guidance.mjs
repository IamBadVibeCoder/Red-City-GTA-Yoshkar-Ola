import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const web=process.env.WEBKIT,q=web?0:1,width=Number(process.env.WIDTH)||(web?568:1152)
const dir='../red-city-qa/initial'
await mkdir(dir,{recursive:true})
const name=dir+'/navigator-'+(web?'wk':'ch')+width
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width,height:width===568?320:width===812?375:648},hasTouch:!!web,isMobile:!!web})
p.setDefaultTimeout(128000)
const errors=[],requests=[]
p.on('pageerror',err=>errors.push(err.message))
p.on('response',r=>{if(r.url().includes('/voices/nav-'))requests.push([r.url().split('/').pop(),r.status()])})
try{
  await p.addInitScript(q=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:q,music:false,audio:true,voice:true,auto:false})),q)
  await p.goto('http://127.0.0.1:5187/')
  await p.locator('#free')[web?'tap':'click']()
  await p.waitForSelector('#radar')
  await p.evaluate(()=>{
    const g=window.rc,c=g.car,p=g.player
    const a=g.world.nodes[44082],b=g.world.nodes[44084]
    g.life.cars=[c]
    g.pin=g.world.doors[445]
    g.step=()=>{}
    g.sound.stopVoice()
    g.subtitle=null
    p.car=c
    window.toLeg=next=>{
      const yaw=next?Math.atan2(b.x-a.x,a.z-b.z):Math.atan2(a.x-1110.5,281-a.z)
      const meters=next?-4:51
      const info={x:a.x-Math.sin(yaw)*meters,z:a.z+Math.cos(yaw)*meters,yaw,speed:8,ground:0}
      Object.assign(c,info,{hp:100,parked:false,driven:true,engineLoad:.58})
      Object.assign(p,info)
      g.t+=next?6.7:.6
      g.cameraYaw=yaw
      g.ui.radarAt=0
      if(!next)g.plan()
    }
    toLeg(false)
  })
  for(const key of ['left','right']){
    if(key==='right')await p.evaluate(()=>toLeg(true))
    await p.waitForSelector('#turn[data-key='+key+']')
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))))
    const data=await p.evaluate(()=>{
      const turn=document.getElementById('turn'),r=turn.getBoundingClientRect()
      const radar=document.getElementById('radar').getBoundingClientRect()
      const hit=document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5)?.closest('button')?.id
      const b=document.querySelector('#bearing b'),label=b.getBoundingClientRect()
      const range=document.createRange()
      range.selectNodeContents(b)
      return {lines:range.getClientRects().length,margin:Math.min(label.left,innerWidth-label.right),text:turn.innerText,key:turn.dataset.key,width:r.width,radar:radar.width,hit}
    })
    console.log(data)
    assert.equal(data.lines,1)
    assert.ok(data.margin>=0)
    assert.equal(data.hit,'radar')
    assert.ok(data.width<1.01*data.radar)
    await p.screenshot({path:name+'-'+key+'.jpg',quality:94})
  }
  await p.locator('#radar')[web?'tap':'click']()
  await p.waitForSelector('.rc-atlas')
  console.log(requests)
  assert.ok(requests.some(([clip,status])=>clip.startsWith('nav-left50')&&status===200))
  assert.deepEqual(errors,[])
}finally{await b.close()}
