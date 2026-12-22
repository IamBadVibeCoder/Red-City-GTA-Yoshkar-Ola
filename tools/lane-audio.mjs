import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM})
const p=await b.newPage({viewport:{width:812,height:375},hasTouch:true,isMobile:true})
const failures=[]
p.on('pageerror',err=>failures.push(err.message))
p.setDefaultTimeout(68000)
try{
  await p.goto('http://127.0.0.1:5187/credits.txt')
  await p.evaluate(async()=>{
    const [{Soundscape},{Run},{loadWorld}]=await Promise.all([
      import('/src/sound.js'),import('/src/run.js'),import('/src/geo/index.js')
    ])
    const settings={auto:false,quality:0,audio:true,music:false,voice:false}
    const sound=new Soundscape(settings)
    const world=await loadWorld()
    const game=window.testRun=new Run({world,mobile:true,settings,sound,hint(){}})
    game.load(true,{explore:{}})
    const start=document.createElement('button')
    start.innerText='Боулинг'
    start.style='position:fixed;top:24px;left:40px;padding:24px;font-size:26px'
    document.body.prepend(start)
    start.onclick=()=>sound.unlock()
  })
  await p.locator('button').tap()
  const run=await p.evaluate(async()=>{
    const g=window.testRun,sound=g.sound,ctx=sound.ctx
    const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
    const events=[],play=sound.fx.bind(sound)
    sound.fx=(kind,count)=>{
      if(kind==='bowl'||kind==='pins')events.push({kind,count,t:g.t,at:ctx.currentTime})
      play(kind,count)
    }
    const door=g.world.doors[2027]
    g.enter(door,door.tenants.find(t=>t.name==='Мюллер Холл'))
    const o=g.room.objects[0]
    Object.assign(g.player,{x:o.x,z:o.z,yaw:Math.PI*.5})
    const meter=ctx.createAnalyser()
    meter.fftSize=2048
    sound.master.connect(meter)
    const data=new Float32Array(meter.fftSize)
    const rms=()=>{
      meter.getFloatTimeDomainData(data)
      return Math.sqrt(data.reduce((s,n)=>s+n*n,0)/data.length)
    }
    await wait(376)
    const initial=rms()
    o.read(g)
    for(let i=0;i<32;i++)g.step(1/30,{})
    const prompt=o.prompt
    o.read(g)
    const start=performance.now()
    let rolling=0,hit=0
    for(let i=0;i<105;i++){
      await wait(Math.max(0,start+(i+1)*1000/30-performance.now()))
      g.step(1/30,{})
      const value=rms()
      if(i>=2&&i<=53)rolling=Math.max(rolling,value)
      if(i>=61&&i<=89)hit=Math.max(hit,value)
    }
    const result={initial,prompt,rolling,hit,events,end:rms(),score:o.prompt}
    await ctx.close()
    return result
  })
  console.log(run)
  assert.equal(run.prompt,'Бросай!')
  assert.deepEqual(run.events.map(e=>e.kind),['bowl','pins'])
  const [roll,pins]=run.events
  assert.ok(pins.t-roll.t>1.82&&pins.t-roll.t<2.3)
  assert.ok(run.initial<.0002&&run.rolling>.01&&run.hit>.012&&run.end<.0002)
  assert.deepEqual(failures,[])
}finally{await b.close()}
