import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const w=+(process.env.WIDTH||844),h=+(process.env.HEIGHT||390),wk=process.env.WEBKIT,desk=!!process.env.DESK
const folder=(process.env.QA_DIR||'../red-city-qa/practice19/browser')+'/'+(wk?'wk':'ch')+w
const browser=wk?await webkit.launch({executablePath:wk}):await chromium.launch({
  executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await browser.newPage({viewport:{width:w,height:h},isMobile:!desk,hasTouch:!desk})
const issues=[]
const split=!!process.env.DEDICATED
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
  await p.addInitScript(split=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,audio:false,auto:false,...split?{}:{separateReverse:false}})),split)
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
  await open()
  await tap('[data-filter="0"]')
  await press(p.locator('[data-item]').filter({hasText:'Автодром'}))
  await save('place')
  await tap('[data-action=travel]')
  await p.evaluate(async()=>{await advance(.33);await advance(.33)})
  await save('gate')
  assert.equal(await p.evaluate(()=>rc.interaction?.[1]),'autodrome')
  if(desk)await p.keyboard.press('e')
  else await tap('[data-pad=act]')
  await p.evaluate(async()=>{await advance(.18);await advance(.16)})
  await p.waitForFunction(()=>!rc.canvas.getAnimations().length)
  assert.ok(await p.evaluate(()=>!!rc.practice))
  await save('start')
  if(desk){
    await p.keyboard.press('Escape')
    await tap('[data-btn=settings]')
    await tap('[data-pref=keyboardReverse]')
    await save('settings')
    await tap('[data-close]')
    await tap('[data-btn=resume]')
    assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('red-city-prefs')).keyboardReverse),true)
    const key=async(name,down,t)=>{
      await p.keyboard[down?'down':'up'](name)
      return p.evaluate(async t=>{
        await advance(t)
        return rc.player.car.speed
      },t)
    }
    assert.ok(await key('w',true,1.3)>3)
    await key('w',false,.02)
    assert.ok(await key('r',true,.2)>2)
    assert.ok(Math.abs(await key('s',true,1.9))<.01)
    assert.ok(Math.abs(await key('s',false,.35))<.01)
    await key('r',false,.02)
    await p.waitForTimeout(1200)
    assert.ok(await key('r',true,1.3)<-1)
    await save('reverse')
    assert.match(await p.locator('#kb span').innerText(),/R +Назад/)
    assert.ok(Math.abs(await key('s',true,1.9))<.01)
    assert.ok(Math.abs(await key('s',false,.3))<.01)
    await key('r',false,.02)
    assert.ok(await key('w',true,.7)>1)
    console.log('Keyboard W S R, blocked at speed, stopped in both directions, release, restart passed')
    assert.deepEqual(issues,[])
  }else{
    await p.evaluate(async desk=>{
      const g=window.rc,{digitalPilot}=await import('/tools/course-driver.js')
      const pads={}
      const active=new Set()
      const state={stage:0,i:0}
      const frame=1/30,interval=3
      for(const [id,key] of ['stick','gas','brake','handbrake',...g.settings.separateReverse?['reverse']:[]].entries()){
        if(desk)continue
        const el=document.querySelector('[data-pad='+key+']')
        const a=el.getBoundingClientRect(),x=a.x+a.width/2,y=a.y+a.height/2
        if(!a.width||document.elementFromPoint(x,y)?.closest('[data-pad]')!==el)throw Error('Control occluded '+key)
        pads[key]={el,id:30+id,x,y,w:a.width}
      }
      const change=(name,down,value=0)=>{
        const held=active.has(name)
        if(down===held&&name!=='stick')return
        if(down)active.add(name)
        else active.delete(name)
        if(desk)document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:name,bubbles:true,cancelable:true}))
        else{
          const {el,id,x,y,w}=pads[name]
          el.dispatchEvent(new PointerEvent(down?held?'pointermove':'pointerdown':'pointerup',{
            pointerType:'touch',pointerId:id,clientX:x+w*.335*value,clientY:y,
            button:0,buttons:down?1:0,cancelable:true,bubbles:true}))
        }
      }
      window.secondBrake=async down=>{
        const {el,x,y}=pads.brake
        el.dispatchEvent(new PointerEvent(down?'pointerdown':'pointerup',{
          pointerType:'touch',pointerId:96,clientX:x+1,clientY:y+2,
          button:0,buttons:down?1:0,cancelable:true,bubbles:true}))
        await advance(.08)
      }
      window.pressPedal=async(name,down,time)=>{
        change(name,down)
        await advance(time)
        return [g.player.car.speed,pads.gas.el.dataset.glyph,pads.brake.el.dataset.glyph,document.querySelector('#speed small').innerText]
      }
    },false)
    const pedal=(key,down,t)=>p.evaluate(([key,down,t])=>pressPedal(key,down,t),[key,down,t])
    const first=await pedal('gas',true,1.34)
    await save('forward')
    assert.ok(first[0]>3&&first[2]==='brake')
    await pedal('gas',false,.04)
    if(split){
      const denied=await pedal('reverse',true,.23)
      assert.ok(denied[0]>2)
      assert.equal(await p.evaluate(()=>rc.input.read().gas),0)
    }
    const stopped=await pedal('brake',true,2.2)
    await save('braking')
    assert.ok(Math.abs(stopped[0])<.01&&stopped[2]==='brake')
    await p.evaluate(()=>secondBrake(true))
    const extra=await pedal('brake',false,.15)
    assert.ok(Math.abs(extra[0])<.01&&extra[2]==='brake')
    await p.evaluate(()=>secondBrake(false))
    if(split)await p.waitForTimeout(1100)
    const ready=await pedal('brake',false,.1)
    await save('ready')
    let back,rest
    if(split){
      assert.equal(ready[2],'brake')
      assert.ok(Math.abs(ready[0])<.01)
      await pedal('reverse',false,.1)
      const again=await pedal('brake',true,.69)
      assert.ok(Math.abs(again[0])<.01)
      await pedal('reverse',true,.14)
      assert.ok(Math.abs((await pedal('brake',false,.58))[0])<.01)
      await pedal('reverse',false,.06)
      await p.waitForTimeout(1100)
      back=await pedal('reverse',true,1.1)
      await save('reverse')
      assert.ok(back[0]<-1&&back[1]==='throttle'&&back[2]==='brake'&&back[3].includes('R'))
      rest=await pedal('brake',true,1.8)
      await save('stopped')
      assert.ok(Math.abs(rest[0])<.01&&rest[2]==='brake')
      assert.ok(Math.abs((await pedal('brake',false,.6))[0])<.01)
      await pedal('reverse',false,.04)
    }else{
      assert.equal(ready[2],'reverse')
      back=await pedal('brake',true,1.1)
      await save('reverse')
      assert.ok(back[0]<-1&&back[1]==='brake'&&back[3].includes('R'))
      await pedal('brake',false,.04)
      rest=await pedal('gas',true,1.8)
      await save('stopped')
      assert.ok(Math.abs(rest[0])<.01&&rest[1]==='brake'&&rest[2]==='reverse')
      const restart=await pedal('gas',false,.08)
      assert.equal(restart[1],'throttle')
    }
    const go=await pedal('gas',true,.9)
    assert.ok(go[0]>1)
    console.log({first,stopped,ready,back,rest,go})
    if(process.env.SWITCH){
      await pedal('gas',false,.02)
      await pedal('brake',true,1.4)
      await pedal('brake',false,.08)
      for(const enabled of [!split,split]){
        await tap('#openPause')
        await tap('[data-btn=settings]')
        await tap('[data-pref=separateReverse]')
        if(enabled)await save('settings')
        await tap('[data-close]')
        await tap('[data-btn=resume]')
        await p.evaluate(()=>advance(.06))
        assert.equal(await p.locator('[data-pad=reverse]').isVisible(),enabled)
        assert.equal(await p.getAttribute('[data-pad=brake]','data-glyph'),enabled?'brake':'reverse')
        assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('red-city-prefs')).separateReverse),enabled)
        await save(enabled?'standalone':'combined')
      }
      if(split)await p.evaluate(()=>{
        const reverse=document.querySelector('[data-pad=reverse]'),car=document.querySelector('[data-pad=car]')
        const a=reverse.getBoundingClientRect()
        rc.settings.layout.car={x:(a.x+a.width/2)/innerWidth,y:(a.y+a.height/2)/innerHeight}
        rc.input.layout()
        for(const el of [reverse,car]){
          const r=el.getBoundingClientRect()
          if(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('[data-pad]')!==el)
            throw Error('R and exit overlap on custom layout')
        }
      })
      console.log('Both layouts persisted in preferences')
    }
    assert.deepEqual(issues,[])
  }
}finally{
  if(issues.length)console.error(issues)
  await browser.close()
}
