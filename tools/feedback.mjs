// Regressions at Lebedeva 29 and the phone on the ground during the
// opening. Use real Web Audio nodes and the ordinary start button.
import {chromium,webkit} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,wide=+process.env.WIDTH||844,high=+process.env.HEIGHT||390
const base=process.env.QA_DIR||'../red-city-qa/feedback18'
const dir=base+'/'+(web?'wk':'ch')+wide
await mkdir(dir,{recursive:true})
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,
 args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width:wide,height:high},isMobile:true,hasTouch:true})
const errors=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>errors.push(String(e)))
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-270))})
const shot=async label=>p.screenshot({path:dir+'/'+label+'.jpg',quality:94})
try{
  await p.addInitScript(()=>{
    localStorage.setItem('red-city-1',JSON.stringify({story:{campaign:{version:2,id:'phones',choices:{}},
       minutes:1147,location:{x:3937.864,z:1420.703,yaw:.141},hp:90}}))
    localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:true,music:false,voice:true,aim:true}))
  })
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#story')
  await p.evaluate(()=>{
    const g=window.rc,real=g.frame,a=g.sound,note=a.note.bind(a)
    window.events=[]
    a.note=(...v)=>{
      if(v[6]&&v[6]===a.ringer?.input)events.push(v[0])
      note(...v)
    }
    g.frame=ts=>{
      if(!document.getElementById('splash').hidden){
        g.last=ts-1000/30
        real(ts)
      }else window.ready=true
    }
    window.draw=async ()=>{
      g.graphics.draw(g,1/30)
      g.ui.update()
      await new Promise(resolve=>requestAnimationFrame(resolve))
    }
    window.keys=()=>Array.from(document.querySelectorAll('#pads button:not([hidden])')).map(el=>{
      const r=el.getBoundingClientRect(),x=r.x+r.width*.5,y=r.y+r.height*.5
      const a=el.getAttribute('aria-label')
      if(x<0||x>innerWidth||y<0||y>innerHeight||document.elementFromPoint(x,y)?.closest('[data-pad]')!==el)
        throw new Error('inaccessible '+a)
      return [el.dataset.pad,el.dataset.glyph,el.innerText,a]
    })
  })
  await p.locator('#story').tap()
  await p.waitForFunction(()=>window.ready)
  const start=await p.evaluate(async()=>{
    const g=window.rc,q=g.goal,p=g.player
    g.cameraYaw=p.yaw=.141;g.lookAt=g.t;g.pitch=.038
    await draw();await draw()
    return {goal:q.id,metres:Math.hypot(q.x-p.x,q.z-p.z),audio:g.sound.ctx?.state,tones:events.length,keys:keys()}
  })
  console.log('Лебедева',start)
  assert.equal(start.goal,'phones')
  assert.ok(start.metres>2000)
  assert.equal(start.tones,0)
  assert.equal(start.keys.find(k=>k[0]==='fire')?.[1],'fist')
  await shot('wb')
  await p.locator('[data-pad=fire]').tap()
  assert.ok(await p.evaluate(()=>rc.input.read().fire))
  const audio=await p.evaluate(async()=>{
    const g=rc,p=g.player,q=g.goal,a=g.sound
    const nap=ms=>new Promise(r=>setTimeout(r,ms))
    const {mixNearby}=await import('/src/local-audio.js')
    const {npcLine}=await import('/src/story/street.js')
    const at=(d,car=null)=>{
      p.x=q.x+d;p.z=q.z;p.car=car
      g.t+=.2
      mixNearby(a,g,a.ctx.currentTime)
      return [events.length,a.ringer?.input.gain.value??0]
    }
    const last=at(27),near=at(2)
    const ring=a.ringer
    const exit=at(40)
    await nap(280)
    const faded=ring.input.gain.value
    const away=at(2400)
    const returned=at(1)
    const car={x:q.x,z:q.z,speed:5}
    const closed=at(1,car)
    const waitFor=async ok=>{
      for(let i=0;i<80;i++){if(ok())return true;await nap(30)}
      return false
    }
    const n={x:p.x,z:p.z+.5,gender:'m'}
    g.t+=10
    const muted=g.line(n,npcLine('greetings','m',0),'greetings')
    const sub=g.subtitle?.text
    p.car=null
    const speaking=g.line(n,npcLine('greetings','m',0),'greetings')
    const began=await waitFor(()=>a.voiceBus&&a.current)
    const bus=a.voiceBus
    p.car=car
    mixNearby(a,g,a.ctx.currentTime)
    const stopped=!a.current&&!a.speaking
    await nap(200)
    const fadeSpeech=bus?.input.gain.value
    const cop={x:p.x+7,z:p.z,police:true,gender:'m'}
    const warn=g.line(cop,npcLine('pursuit','m',1),'pursuit')
    const loud=await waitFor(()=>a.voiceBus?.source.pa&&a.current)
    return {last,near,exit,faded,away,returned,closed,muted,sub,speaking,began,stopped,fadeSpeech,
      warn,loud,voice:a.voiceBus?.input.gain.value,cutoff:a.voiceBus?.low.frequency.value}
  })
  console.log('Звук',audio)
  assert.deepEqual(audio.last,[0,0])
  assert.ok(audio.near[0]===4&&audio.near[1]>.6)
  assert.ok(audio.exit[1]===0&&audio.away[0]===4&&audio.faded<.001)
  assert.ok(audio.returned[0]===8&&audio.closed[1]===0)
  assert.ok(!audio.muted&&!audio.sub&&audio.began&&audio.stopped&&audio.fadeSpeech<.001)
  assert.ok(audio.loud&&audio.voice>.3&&audio.cutoff<4000)
  console.log('За рулём',await p.evaluate(async()=>{
    const g=rc
    g.sound.stopVoice()
    g.load(false,{story:{campaign:{version:2,id:'phones',choices:{}},driving:true}})
    await draw();await draw();await draw();return keys()
  }))
  await p.waitForTimeout(360)
  await shot('drive')
  const history=await p.evaluate(()=>{
    const g=rc
    const at=()=>Math.hypot(g.goal.x-g.player.x,g.goal.z-g.player.z)
    const start=at(),count=events.length
    for(let i=0;i<720&&at()<35;i++){
      g.step(1/30,{...g.input.read(),gas:1})
      if(!(i%30))g.sound.tick(g)
    }
    g.sound.tick(g)
    return {start,finish:at(),tones:events.length-count,goal:g.goal?.id}
  })
  console.log('Выезд с Ураева',history)
  assert.ok(history.start<20&&history.finish>20&&history.goal==='phones'&&!history.tones)
  assert.deepEqual(errors,[])
}finally{
  if(errors.length)console.log(errors)
  await b.close()
}
