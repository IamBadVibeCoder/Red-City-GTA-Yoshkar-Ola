import {chromium,webkit}from 'playwright'
import {mkdir}from 'node:fs/promises'
import {join}from 'node:path'
import assert from 'node:assert/strict'
const base=process.env.QA_URL||'http://127.0.0.1:5187'
const out=process.argv[2]||'/tmp/red-city-trip'
const widths=process.argv.slice(3).map(Number)
if(!widths.length)widths.push(1152,568)
await mkdir(out,{recursive:true})
const wk=process.env.WEBKIT
const walk=!!process.env.WALK_TRANSFER
const audio=!!process.env.AUDIO_TRANSFER
const browser=wk?await webkit.launch({executablePath:wk}):await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const issues=[]
try{
  for(const width of widths){
    const mobile=width<=900
    const page=await browser.newPage({viewport:{width,height:Math.round(width*9/16)},isMobile:mobile,hasTouch:mobile})
    page.setDefaultTimeout(40000)
    const capture=async name=>page.screenshot({path:join(out,width+'-'+name+'.jpg'),quality:92})
    const press=async selector=>{
      const element=page.locator(selector).first()
      if(mobile)await element.tap()
      else await element.click()
    }
    page.on('pageerror',e=>{issues.push(e.stack);console.error(e.stack)})
    await page.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({audio:false,quality:0,full:false})))
    if(audio)await page.addInitScript(()=>document.addEventListener('pointerdown',()=>window.rc?.sound.unlock(),{once:true}))
    if(!wk)await page.routeWebSocket(/127\.0\.0\.1:5187/,()=>{})
    await page.goto(base+'/')
    await page.waitForSelector('#free',{timeout:140000})
    const initial=await page.evaluate(async walk=>{
      const g=window.rc
      g.suspend('test',true)
      g.started=true
      g.ui.root.hidden=false
      document.getElementById('splash').hidden=true
      const {connections}=await import('/src/life/connections.js')
      const a=connections(g.life).byKey.get(walk?'21/39':'5/25')
      const b=connections(g.life).byKey.get(walk?'18/17':'9/69')
      const end={...b.wait,label:b.stop.name}
      g.load(true,{explore:{location:{...a.wait,yaw:Math.atan2(-a.axis.u,a.axis.v)}}})
      g.input.layout()
      window.enterMap=()=>g.ui.map({point:end,label:b.stop.name,type:'pin'})
      window.refresh=()=>{
        g.graphics.draw(g,1/30)
        g.ui.update()
        const gl=g.graphics.renderer.getContext()
        return {code:gl.getError(),hint:document.querySelector('#task').innerText}
      }
      window.advanceTo=(what)=>{
        for(let i=0;i<30*290;i++){
          const p=g.player,l=g.life,c=p.passenger
          if(what==='board'&&!c&&l.nearTransit(p))return l.nearTransit(p).routeNumber
          if(what==='exit'&&c&&l.journey?.arrived&&c.doorsOpen)return c.stopName
          if(what==='move'&&c&&c.speed>4)return c.speed
          if(what==='announcement'&&c&&g.subtitle?.intercom)return g.subtitle.voice
          if(what==='last'&&!l.journey)return g.t
          if(what==='path'&&l.journey?.index===2&&l.journey.remaining<93)return l.journey.remaining
          const target=l.journey?.path?.[1]
          const keys={}
          if(!c&&target&&!l.requested&&Math.hypot(target.x-p.x,target.z-p.z)>.112){
            g.cameraYaw=Math.atan2(target.x-p.x,p.z-target.z)
            keys.forward=.92
          }
          g.step(1/30,keys)
        }
        throw Error('Timed out waiting for '+what+' on '+JSON.stringify(g.pin))
      }
      g.ui.map()
      return {budget:g.money,at:g.world.location(g.player.x,g.player.z).street}
    },walk)
    await press('.journey-toggle')
    const service='[data-line-index="'+Number(process.env.NETWORK_INDEX||5)+'"]'
    await page.waitForSelector(service)
    await capture('network')
    await press(service)
    await capture('line')
    await press('.journey-stations [data-place="21"]')
    await capture('place')
    await press('[data-action="close"]')
    await page.evaluate(()=>window.enterMap())
    await page.waitForSelector('[data-action="transit"]')
    await capture('point')
    await press('[data-action="transit"]')
    await page.waitForSelector('[data-ride="start"]')
    // More than one service now connects both platforms. Select by the
    // displayed numbers, independently of the order among similar fares.
    const options=await page.locator('.journey-options [data-choice]').evaluateAll(list=>
      list.map(item=>[item.dataset.choice,...Array.from(item.querySelectorAll('.journey-tag'),n=>n.textContent)]))
    const preferred=options.find(([,a,b])=>walk?a==='17К'&&b==='22К':a==='20К'&&b==='6-П')
    if(preferred)await press('[data-choice="'+preferred[0]+'"]')
    else if(options.length)throw Error('Missing interchange '+JSON.stringify(options))
    // The recommended walk includes a marked crossing between the two
    // shuttle platforms. Exercise a real interchange in the live network.
    const summary=await page.evaluate(()=>{
      const sheet=document.querySelector('.journey')
      const legs=[...sheet.querySelectorAll('.journey-leg')].map(n=>n.innerText)
      const spill=[...sheet.querySelectorAll('button,.journey-main,.journey-options')].filter(n=>
        n.scrollWidth>n.clientWidth+3).map(n=>[n.className,n.clientWidth,n.scrollWidth])
      const cost=sheet.querySelector('[data-ride="start"]').innerText
      return {legs,spill,cost}
    })
    console.log(width,summary)
    await capture('offer')
    if(!summary.cost.includes('80')){
      console.log(await page.locator('.journey-main').innerText())
      throw Error('A transfer is required between these platforms')
    }
    await press('[data-ride="start"]')
    const picked=await page.evaluate(()=>{
      const g=window.rc
      g.step(1/30,{})
      const before=g.money
      g.action()
      return {before,type:g.menu,ref:g.life.requested?.number}
    })
    console.log(width,'picked',picked)
    assert.equal(picked.before,initial.budget)
    assert.equal(picked.type,'departures')
    await page.waitForSelector('li.alight')
    await capture('platform')
    await press('[data-wait]')
    const boarded=await page.evaluate(audio=>{
      const g=window.rc,ref=window.advanceTo('board')
      const type=g.interaction
      g.action()
      if(audio){
        g.suspend('test',false)
        Object.assign(g.settings,{audio:true,voice:true,navigator:true,music:false})
        g.sound.apply()
      }
      window.advanceTo(audio?'announcement':'move')
      return {ref,type:type?.[1],budget:g.money,paid:g.player.passenger?.routeNumber,...window.refresh()}
    },audio)
    console.log(width,'boarded',boarded)
    assert.equal(boarded.budget,initial.budget-40)
    assert.equal(boarded.code,0)
    if(audio){
      await page.waitForFunction(()=>rc.sound.current&&rc.sound.motion?.samples)
      const report=await page.evaluate(()=>{
        const g=window.rc,{sound}=g
        const report={state:sound.ctx.state,duration:sound.current.buffer.duration,clip:sound.motion.clip,text:g.subtitle.text}
        g.suspend('test',true)
        return report
      })
      console.log(width,'voice',report)
      assert.equal(report.state,'running')
      assert.ok(report.duration>1&&report.duration<6)
      assert.match(report.clip,/^voices\/stops\/nav-stop-\d+\.mp3$/)
      assert.match(report.text,/Следующая остановка/)
    }
    if(process.env.HINT_CAPTURE){
      const hud=await page.evaluate(()=>{
        const g=window.rc
        g.hint('Проезд оплачен · −40 ₽')
        const box=s=>document.querySelector(s).getBoundingClientRect()
        const h=box('#hint'),t=box('#task')
        return {left:h.left,top:h.top,right:h.right,bottom:h.bottom,
          overlap:h.left<t.right&&t.left<h.right&&h.top<t.bottom&&t.top<h.bottom}
      })
      console.log(width,'receipt',hud)
      assert.ok(!hud.overlap)
      assert.ok(hud.left>=0&&hud.right<=width)
      assert.ok(hud.top>=0&&hud.bottom<=Math.round(width*9/16))
    }
    await capture('aboard')
    await page.evaluate(()=>rc.ui.map())
    await press('.journey-toggle')
    await capture('progress')
    await press('[data-ride="resume"]')
    const changed=await page.evaluate(()=>{
      const g=window.rc
      const stop=window.advanceTo('exit')
      const at=window.refresh()
      return {stop,type:g.interaction?.[1],budget:g.money,...at}
    })
    console.log(width,'change',changed)
    await capture('exit')
    await page.evaluate(()=>rc.action())
    if(walk){
      await page.evaluate(()=>{window.advanceTo('path');window.refresh()})
      await capture('foot')
      await page.evaluate(()=>rc.ui.map())
      await press('.journey-toggle')
      await press('[data-section="2"]')
      await capture('crosswalk')
      await press('[data-ride="resume"]')
    }
    const second=await page.evaluate(walk=>{
      const g=window.rc
      window.advanceTo('board')
      g.action()
      const line=g.player.passenger?.routeNumber
      if(line!==(walk?'22К':'6-П'))throw Error('Selected '+line+' at interchange')
      const stop=window.advanceTo('exit')
      g.action()
      window.advanceTo('last')
      return {line,stop,budget:g.money,route:g.pin?.label,...window.refresh()}
    },walk)
    console.log(width,'arrived',second)
    assert.equal(second.budget,initial.budget-80)
    assert.equal(second.stop,walk?'Еврокомфорт':'улица Некрасова')
    assert.equal(second.route,undefined)
    assert.equal(second.code,0)
    await capture('arrived')
    assert.deepEqual(summary.spill,[])
    await page.close()
  }
  assert.deepEqual(issues,[])
}finally{await browser.close()}
