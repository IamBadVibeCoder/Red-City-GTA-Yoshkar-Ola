import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const w=+(process.env.WIDTH||844),h=+(process.env.HEIGHT||390),wk=process.env.WEBKIT,desk=!!process.env.DESK
const folder=(process.env.QA_DIR||'../red-city-qa/bridges19/first')+'/'+(wk?'wk':'ch')+w
const browser=wk?await webkit.launch({executablePath:wk}):await chromium.launch({
  executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await browser.newPage({viewport:{width:w,height:h},isMobile:!desk,hasTouch:!desk})
const issues=[]
p.setDefaultTimeout(58000)
p.on('pageerror',e=>{issues.push(e.stack?.slice(0,480)||String(e));console.log(issues.at(-1))})
p.on('console',e=>{if(e.type()==='error')issues.push(e.text().slice(-270))})
const press=loc=>desk?loc.click():loc.tap()
const tap=sel=>press(p.locator(sel))
const save=async name=>{
  await p.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res))))
  await p.screenshot({path:folder+'/'+name+'.jpg',quality:94})
}
const open=async()=>{
  if(desk)await p.keyboard.press('m')
  else await tap('#radar')
  await p.locator('.rc-atlas').waitFor({timeout:8000})
}
try{
  await mkdir(folder,{recursive:true})
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,audio:false,auto:false})))
  await p.goto(process.env.QA_URL||'http://127.0.0.1:5187/')
  await p.waitForSelector('#free')
  await p.evaluate(()=>{
    const g=window.rc,real=g.frame
    g.frame=ts=>{
      if(!document.getElementById('splash').hidden){g.last=ts-1000/30;real(ts)}
      else window.ready=true
    }
    window.advance=async seconds=>{
      for(let j=0;j<Math.round(seconds*30);j++)g.step(1/30,g.input.read())
      g.graphics.draw(g,1/30);g.ui.update()
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    }
  })
  await tap('#free')
  await p.waitForFunction(()=>window.ready)
  await p.evaluate(async()=>{rc.load(true,{explore:{}});rc.input.layout();await advance(.1)})
  // Drive the same UI the player uses. Read pixels on both canvases so
  // a hidden road cannot pass simply by being present in the world.
  const bridges=await p.evaluate(async()=>{
    const {bridgeMap}=await import('/src/geo/bridge-map.js')
    return bridgeMap(rc.world).entries
  })
  for(const row of bridges){
    const tag=row.label.split(' ')[0]
    await open()
    await p.locator('.rc-atlas input').fill(tag+' пешеходный мост')
    await press(p.locator('[data-item]').filter({hasText:row.label}).first())
    await save(tag+'-named')
    await tap('[data-action=minus]')
    await tap('[data-action=minus]')
    await save(tag+'-overview')
    await tap('[data-action=back]')
    await save(tag+'-plain')
    const deck=await p.evaluate(()=>{
      const el=document.querySelector('.rc-view canvas'),ctx=el.getContext('2d')
      const {width:w,height:h}=el
      const buf=ctx.getImageData(w/2-5,h/2-5,10,10).data
      let n=0
      for(let i=0;i<buf.length;i+=4)if(buf[i]>175&&buf[i+1]>138&&buf[i+2]>91&&buf[i]-buf[i+2]>36)n++
      const r=el.getBoundingClientRect()
      return {x:r.x+r.width*.5,y:r.y+r.height*.5,pixels:n}
    })
    console.log(tag,deck)
    assert.ok(deck.pixels>=9)
    if(desk)await p.mouse.click(deck.x,deck.y)
    else await p.touchscreen.tap(deck.x,deck.y)
    assert.equal(await p.locator('.rc-picked h2').innerText(),row.label)
    await tap('[data-action=travel]')
    const data=await p.evaluate(async r=>{
      const g=rc
      g.ui.radarAt=0
      await advance(.18);await advance(.24)
      const p=g.player
      const canvas=document.querySelector('#radar canvas')||document.getElementById('radar')
      const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data
      let warm=0
      for(let i=0;i<pixels.length;i+=4)if(pixels[i]>172&&pixels[i+1]>130&&pixels[i+2]>88&&pixels[i]>pixels[i+2]+38)warm++
      return {warm,ground:p.ground,wet:!!p.swimming,distance:Math.hypot(p.x-r.point.x,p.z-r.point.z)}
    },row)
    console.log(tag,data)
    await save(tag+'-radar')
    assert.ok(!data.wet&&data.distance<1&&data.warm>=18)
    if(tag==='Театральный'&&process.env.RIDE){
      await p.evaluate(async()=>{
        const {blankScooter}=await import('/src/life/scooter-motion.js')
        const g=rc
        g.life.people.length=0
        g.life.scooters=[blankScooter(g.player,111,'trail')]
        g.life.refreshAt=Infinity
        await advance(.18)
      })
      const mount=()=>desk?p.keyboard.press('f'):tap('[data-pad=car]')
      await mount()
      await p.evaluate(async()=>{await advance(.18);await advance(.09)})
      assert.equal(await p.evaluate(()=>rc.player.scooter?.model),'trail')
      const pedal=async(key,down)=>{
        if(desk)return p.keyboard[down?'down':'up'](key==='gas'?'w':'s')
        await p.locator('[data-pad='+key+']').evaluate((el,down)=>{
          const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
          if(!r.width||document.elementFromPoint(x,y)?.closest('[data-pad]')!==el)throw Error('Hidden pedal')
          el.dispatchEvent(new PointerEvent(down?'pointerdown':'pointerup',{pointerType:'touch',pointerId:45,
            clientX:x,clientY:y,button:0,buttons:down?1:0,cancelable:true,bubbles:true}))
        },down)
      }
      await pedal('gas',true)
      const ride=await p.evaluate(async r=>{
        await advance(6.7);await advance(.1)
        const s=rc.player.scooter
        return {speed:s.speed*3.6,mount:s.mount,walking:s.walking,wanted:rc.life.wanted,
          ground:s.ground,distance:Math.hypot(s.x-r.point.x,s.z-r.point.z)}
      },row)
      console.log('ride',ride)
      assert.ok(ride.speed>22&&ride.mount===1&&!ride.walking&&!ride.wanted&&ride.distance>26)
      await save('ride')
      await pedal('gas',false)
      await pedal('brake',true)
      await p.evaluate(async()=>{await advance(2.2);await advance(.19)})
      await pedal('brake',false)
      await mount()
      await p.evaluate(async()=>{await advance(.22);await advance(.16)})
      await save('dismount')
      assert.ok(await p.evaluate(()=>!rc.player.scooter&&rc.player.ground>.55&&rc.life.scooters[0].parked))
    }
  }
  assert.equal(bridges.length,5)
  assert.deepEqual(issues,[])
  console.log('ok',w,h)
}finally{
  if(issues.length)console.error(issues)
  await browser.close()
}
