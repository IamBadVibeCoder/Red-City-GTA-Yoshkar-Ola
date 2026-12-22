// Use the browser's real decoder. Hold the audio clock after decoding to
// capture the same instants on software GL and on a real-time renderer.
import {chromium,webkit} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import {catalogue} from '../src/garage.js'
import {driverBeats} from '../src/story/driver.js'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,q=+process.env.QUALITY||0
const dir=(process.env.QA_DIR||'../red-city-qa/voices15')+'/'+(web?'wk':'ch')+q
const {x,z}=driverBeats.find(beat=>beat.id==='d03-g1')
const entry=catalogue.find(c=>c.key==='cab')
await mkdir(dir,{recursive:true})
const browser=web?await webkit.launch({executablePath:web}):await chromium.launch({
  executablePath:process.env.CHROMIUM,args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const page=await browser.newPage({viewport:q?{width:1280,height:720}:{width:844,height:390},hasTouch:!q})
page.setDefaultTimeout(75000)
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-460))})
try{
  await page.addInitScript(quality=>localStorage.setItem('red-city-prefs',JSON.stringify({quality,auto:false,audio:true,voice:true,music:false})),q)
  await page.goto('http://127.0.0.1:5187/')
  await page.waitForSelector('#free')
  await page.evaluate(car=>{
    const g=rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    document.addEventListener('pointerdown',()=>g.sound.unlock(),{once:true,capture:true})
    g.load(false,{story:{campaign:{version:2,id:'d03-g1',choices:{}},driving:true,car}})
    g.input.layout()
    g.step(.03,{})
    g.graphics.terrain.update(g.player,g.t,g.weather.wet,true,g.cameraYaw)
    for(let i=0;i<165;i++)g.step(1/30,{})
    g.graphics.draw(g,1/30)
  },{...entry.shape,x,z,yaw:1.894})
  if(q)await page.mouse.click(10,10)
  else await page.touchscreen.tap(10,10)
  await page.waitForFunction(()=>rc.sound.ctx?.state==='running')
  for(const [who,index] of [['Даня',0],['Соня',1]]){
    const data=await page.evaluate(async index=>{
      const g=rc,a=g.sound
      g.advance(index?undefined:0)
      for(let i=0;i<24;i++)g.step(1/30,{})
      await a.speak(g.dialogue)
      if(!a.motion?.samples)throw Error('Missing motion '+g.dialogue.voice)
      const {samples,clip}=a.motion
      let peak=0,loud=0,pause=0
      for(let i=0;i<samples.length;i+=3){
        if(samples[i]>samples[peak])peak=i
        if(samples[i]>107)loud++
        if(samples[i]<7)pause++
      }
      await a.ctx.suspend()
      return {id:g.dialogue.id,speaker:g.dialogue.speaker,clip,peak:peak/300,loud,pause,seconds:samples.length/300,shift:samples.offsetSeconds}
    },index)
    console.log(JSON.stringify(data))
    assert.equal(data.speaker,who)
    assert.ok(data.loud>8)
    const moments=[['phrase',data.peak],['pause',data.seconds+.21]]
    if(index===0&&data.id==='d03-l2')moments.push(['labial',.49+data.shift],['rounded',.67+data.shift],['wide',1.45+data.shift])
    for(const [phase,t] of moments){
      const {jaw,jpg,shape}=await page.evaluate(t=>{
        const g=rc,a=g.sound
        a.motion.start=a.ctx.currentTime-Math.min(.115,a.ctx.outputLatency||0)+.026-t
        g.graphics.draw(g,1/30)
        const v=g.graphics.cars.get(g.car).userData.vehicle
        const jaw=v.crew.slice(0,2).map(o=>{
          if(!o?.actor.visible)return 0
          const {bones,leg}=o.actor.userData
          return Math.round((leg.jaw-bones.jaw.position.y)*10000)/10
        })
        const {open,round,stretch}=a.voiceMotion()
        return {jaw,shape:{open,round,stretch},jpg:g.canvas.toDataURL('image/jpeg',.965)}
      },t)
      console.log(index,phase,jaw,shape)
      await writeFile(dir+'/'+index+'-'+phase+'.jpg',Buffer.from(jpg.split(',')[1],'base64'))
      assert.equal(jaw[1-index],0)
      if(phase==='pause'||phase==='labial')assert.equal(jaw[index],0)
      else if(phase==='rounded')assert.ok(jaw[index]>2&&shape.round>.85&&shape.stretch<.1)
      else if(phase==='wide')assert.ok(jaw[index]>4&&shape.round<.16&&shape.stretch>.81)
      else assert.ok(jaw[index]>=5.8)
    }
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
