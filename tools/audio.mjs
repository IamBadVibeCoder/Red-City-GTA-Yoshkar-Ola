import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT
const b=await (web?webkit:chromium).launch({executablePath:web||process.env.CHROMIUM})
const page=await b.newPage({viewport:{width:740,height:360},hasTouch:true,isMobile:true})
const failures=[]
page.on('pageerror',e=>failures.push(e.message))
page.on('response',r=>{if(r.status()>=400)failures.push(r.url()+' '+r.status())})
try{
  await page.goto('http://127.0.0.1:5187/credits.txt')
  await page.evaluate(async ()=>{
    const {Soundscape}=await import('/src/sound.js')
    const audio=window.snd=new Soundscape({audio:true,music:true,voice:true})
    const game=window.testState={
      player:{x:1,z:1,car:{hp:100,speed:13},speed:0},cameraYaw:0,minutes:1221,weather:{wet:1},rain:1,
      life:{wanted:0,cars:[]},closestSiren:999,
      line(n,line){this.subtitle=line;audio.speak(line)},
    }
    const button=document.createElement('button')
    button.textContent='Audio test'
    document.body.replaceChildren(button)
    button.onclick=()=>{
      audio.unlock()
      const a=audio.ctx.createAnalyser()
      window.scope=a
      audio.master.connect(a)
      audio.tick(game)
      window.clock=setInterval(()=>audio.tick(game),40)
    }
  })
  await page.locator('button').tap()
  await page.waitForFunction(()=>window.snd?.ctx?.state==='running')
  const measure=()=>page.evaluate(()=>{
    const d=snd.music.decks.get(snd.music.track)
    const bins=new Uint8Array(scope.frequencyBinCount)
    scope.getByteFrequencyData(bins)
    return {station:snd.music.track,title:testState.subtitle?.speaker,max:Math.max(...bins),
            media:d?.media.currentTime,code:d?.media.error?.code,playing:!d?.media.paused,loaded:snd.cache.size}
  })
  const check=async station=>{
    await page.waitForTimeout(1620)
    const s=await measure()
    console.log(s)
    assert.equal(s.station,station)
    assert.ok(s.playing&&s.max>22&&s.media>.1)
  }
  await check(1)
  await page.evaluate(()=>{snd.music.nextDJ=0})
  await page.waitForTimeout(490)
  const speech=await measure()
  console.log(speech)
  assert.ok(speech.loaded&&speech.title)
  await page.evaluate(()=>{snd.radio=2})
  await check(2)
  await page.evaluate(()=>{testState.life.wanted=4})
  await check(3)
  await page.evaluate(()=>{testState.paused=true})
  await page.waitForTimeout(200)
  assert.equal((await measure()).playing,false)
  await page.evaluate(()=>{testState.paused=false;testState.player.car=null;testState.life.wanted=0})
  await page.waitForTimeout(300)
  assert.equal((await measure()).station,0)
  const rail=await page.evaluate(async ()=>{
    const t={x:14,z:1,yaw:-Math.PI*.5,speed:14,brake:false}
    testState.life.trains=[t]
    snd.train(testState,t,'approach')
    snd.tick(testState)
    await new Promise(r=>setTimeout(r,350))
    const {pan,gain,motor}=snd.rail
    const values=[pan?.value??1,gain.value,motor.frequency.value]
    t.x=311
    await new Promise(r=>setTimeout(r,1150))
    return [...values,!snd.rail]
  })
  console.log('rail',rail)
  assert(rail[0]>.6&&rail[1]>.1&&rail[2]>85&&rail[3])
  const tower=await page.evaluate(async ()=>{
    const wait=ms=>new Promise(r=>setTimeout(r,ms))
    Object.assign(testState.player,{x:980,z:-367})
    testState.cameraYaw=0
    testState.minutes=720.548
    snd.tick(testState)
    const meter=snd.ctx.createAnalyser()
    snd.tower.channel.connect(meter)
    meter.smoothingTimeConstant=0
    testState.minutes=720.575
    snd.tick(testState)
    await wait(160)
    const bins=new Uint8Array(meter.frequencyBinCount)
    meter.getByteFrequencyData(bins)
    const peak=Math.max(...bins),right=snd.tower.stereo?.pan.value??.6
    testState.cameraYaw=Math.PI
    await wait(430)
    const left=snd.tower.stereo?.pan.value??-.6
    testState.player.z=30
    await wait(460)
    return {hits:snd.tower.hits,peak,right,left,quiet:snd.tower.channel.gain.value}
  })
  console.log('tower',tower)
  assert.ok(tower.hits===1&&tower.peak>60&&tower.right>.38&&tower.left<-.38&&tower.quiet<.005)
  const galleryClock=await page.evaluate(async ()=>{
    const wait=ms=>new Promise(r=>setTimeout(r,ms))
    Object.assign(testState.player,{x:-183,z:261})
    testState.cameraYaw=0
    testState.minutes=780.14
    snd.tick(testState)
    const meter=snd.ctx.createAnalyser()
    snd.galleryClock.channel.connect(meter)
    meter.smoothingTimeConstant=0
    testState.minutes=780.164
    snd.tick(testState)
    await wait(160)
    const bins=new Uint8Array(meter.frequencyBinCount)
    meter.getByteFrequencyData(bins)
    const peak=Math.max(...bins),right=snd.galleryClock.stereo?.pan.value??.6
    testState.cameraYaw=Math.PI
    await wait(430)
    const left=snd.galleryClock.stereo?.pan.value??-.6
    testState.player.z=30
    await wait(460)
    return {hits:snd.galleryClock.hits,peak,right,left,quiet:snd.galleryClock.channel.gain.value}
  })
  console.log('galleryClock',galleryClock)
  assert.ok(galleryClock.hits===1&&galleryClock.peak>60&&galleryClock.right>.38&&galleryClock.left<-.38&&galleryClock.quiet<.005)
  assert.deepEqual(failures,[])
  console.log('OK',web?'WebKit':'Chromium')
}finally{await b.close()}
