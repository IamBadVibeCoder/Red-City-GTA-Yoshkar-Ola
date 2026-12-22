// Input reaches Run through the real keyboard or touch controls. The
// swimmer only starts near his chosen craft. Cinematic closeups use a
// separate camera, preserving the actual geometry and character poses.
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const [,,out='/tmp/red-city-river',...args]=process.argv
const widths=args.length?args.map(Number):[568,1152]
const url=process.env.QA_URL||'http://127.0.0.1:5187'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const issues=[]
await mkdir(out,{recursive:true})

async function prepare({width,i,sun,bank=false}){
  const g=window.rc
  if(!window.pausedFrame){
    g.suspend('test',true)
    g.frame=()=>{}
    window.pausedFrame=true
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    document.getElementById('splash').hidden=true
    g.started=true
    g.ui.root.hidden=false
    g.suspend('test',false)
  }
  g.menu=null
  g.ui.root.hidden=false
  const {restoreWater}=await import('/src/swimming.js')
  const {boarding,mooring}=await import('/src/boating.js')
  const {surfaceY}=await import('/src/geo/water.js')
  const shore={x:943.997,z:-373.654,yaw:-1.2602}
  g.load(true,{explore:{location:bank?shore:boarding,day:bank?1:0,view:bank?shore.yaw:0,minutes:sun,money:2100}})
  document.getElementById('hint').hidden=true
  g.input.layout()
  const dt=1/30,p=g.player,rc=g.graphics,b=g.boats[i]
  g.cinema=g.menu=null
  window.defaultCamera??=rc.lens.bind(rc)
  rc.lens=window.defaultCamera
  const orient=b.yaw+(i===1?.13:Math.PI-.155)
  if(!bank)restoreWater(g,{swimming:true,location:{x:b.x+2.86*Math.cos(orient),z:b.z+2.86*Math.sin(orient),
    yaw:orient-Math.PI/2}})
  g.cameraYaw=p.yaw
  g.pitch=.181
  const tick=()=>g.step(dt,g.input.read())
  tick()
  const money=g.money
  const local=(x,y,z)=>[b.x+x*Math.cos(b.yaw)-z*Math.sin(b.yaw),surfaceY+y,
    b.z+x*Math.sin(b.yaw)+z*Math.cos(b.yaw)]
  const shown=el=>!!el?.getBoundingClientRect().width
  const pad=key=>document.querySelector('[data-pad="'+key+'"]')
  const box=el=>el.getBoundingClientRect()
  const overlap=(a,b)=>{
    if(!shown(a)||!shown(b))return 0
    const l=box(a),r=box(b)
    return Math.max(0,Math.min(l.right,r.right)-Math.max(l.left,r.left))*
      Math.max(0,Math.min(l.bottom,r.bottom)-Math.max(l.top,r.top))
  }
  window.inspectTour=()=>({
    i,b:g.boats[i]===b,aboard:p.boat===b,guest:!!b.guest,inside:!!b.inside,swimming:p.swimming,
    phase:b.change?.mode,stage:b.change?.age/b.change?.duration,wanted:g.life.wanted,
    pending:g.life.pending?.event,speed:b.speed,yaw:b.yaw,gap:Math.hypot(p.x-b.x,p.z-b.z),charge:g.money-money,
    label:g.rideTarget?.label,action:g.interaction?.[0],driver:g.driverTarget?.label,
    overlap:overlap(pad('act'),pad('car')),car:shown(pad('car')),act:shown(pad('act')),
    gas:shown(pad('gas')),button:pad('car')?.dataset.driver,
    people:rc.boat.visitors[i]?.rigs.filter(v=>v.rig.visible).length,
    near:Math.hypot(p.x-mooring.x,p.z-mooring.z)<256,spare:!!rc.boat.docked?.visible,hull:!!rc.boat.visitors[i]?.ship?.visible,
    gl:rc.renderer.getContext().getError()
  })
  window.nextTour=({frames=0,fraction=0,from,target=[0,.735,.061],fov=26,look,opaque=false})=>{
    if(fraction)for(let k=0;k<200&&b.change&&b.change.age/b.change.duration<fraction;k++)tick()
    for(let k=0;k<frames;k++)tick()
    if(look!=null){g.cameraYaw=b.yaw+look;g.lookAt=g.t}
    rc.lens=from?s=>{
      defaultCamera(s)
      const cam=rc.camera
      cam.position.set(...local(...from))
      cam.lookAt(...local(...target))
      cam.fov=fov
      cam.updateProjectionMatrix();cam.updateMatrixWorld()
      if(opaque)rc.boat.canopyOpacity=1
    }:defaultCamera
    g.ui.root.hidden=!!from
    for(const id of ['hint','subtitle']){
      const el=document.getElementById(id)
      if(el)el.style.visibility=from?'hidden':''
    }
    g.fixtures.refresh(p)
    rc.terrain.update(p,g.t,g.weather.wet,true,g.cameraYaw,g.weather.wind)
    rc.draw(g,dt)
    if(!from)g.ui.update()
    return inspectTour()
  }
  if(bank){
    let entered=0
    window.crossing=goal=>{
      for(let k=0;k<440;k++){
        if(p.swimming){
          entered||=g.t
          if(goal==='swim')break
          if(g.t-entered>1.3)g.cameraYaw=Math.atan2(b.x-p.x,p.z-b.z)
          if(goal==='turn'&&b.meet)break
          if(g.rideTarget?.vehicle===b)break
        }
        tick()
      }
      return {...inspectTour(),entered,now:g.t,meet:b.meet}
    }
  }
  return {...nextTour({}),paused:g.paused,width,mobile:g.mobile}
}

async function scene(width){
  const mobile=width<=900
  const page=await browser.newPage({viewport:{width,height:Math.round(width*9/16)},isMobile:mobile,hasTouch:mobile})
  page.on('pageerror',e=>{issues.push(e.message);console.error(e.message)})
  await page.addInitScript(settings=>localStorage.setItem('red-city-prefs',JSON.stringify(settings)),
    {quality:mobile?0:2,steering:Number(process.env.ARROWS)||0,audio:false,full:false})
  await page.routeWebSocket(/127\.0\.0\.1:5187/,()=>{})
  await page.goto(url+'/')
  await page.waitForSelector('#free',{timeout:140000})
  const snap=name=>page.screenshot({path:join(out,width+'-'+name+'.jpg'),quality:95})
  const at=()=>page.evaluate(()=>inspectTour())
  const show=async(name,options={})=>{
    const r=await page.evaluate(opts=>nextTour(opts),options)
    console.log(width,name,JSON.stringify(r))
    assert.ok(r.b&&r.gl===0&&!r.charge,JSON.stringify(r))
    if(r.aboard)assert.ok(r.people&&r.spare===r.near&&!r.hull,'The craft or crew changed')
    if(!options.from)assert.equal(r.overlap,0,'Overlapping passenger / driver controls')
    await snap(name)
    return r
  }
  const pad=key=>page.locator('[data-pad="'+key+'"]')
  const press=async(key,button)=>{
    if(!mobile)return page.keyboard.press(key)
    await (button==='eye'?page.locator('#carView'):pad(button)).tap({timeout:4200})
  }
  const throttle=async(held)=>{
    if(!held){
      if(mobile)return cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      await page.keyboard.up('d')
      await page.keyboard.up('w')
      return
    }
    const r=mobile?await pad('gas').boundingBox():null
    if(mobile)assert.ok(r,'Pedals hidden')
    const gas=r&&{x:r.x+r.width/2,y:r.y+r.height/2,id:1}
    if(!mobile)await page.keyboard.down('w')
    else await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[gas]})
    await page.evaluate(()=>{
      for(let j=0;j<68;j++)rc.step(1/30,rc.input.read())
    })
    if(!mobile)return page.keyboard.down('d')
    const stick=await pad('stick').boundingBox(),at=stick||await pad('right').boundingBox()
    assert.ok(at,'Steering hidden')
    const steer={x:at.x+at.width/2,y:at.y+at.height/2,id:2}
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[gas,steer]})
    if(stick)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[gas,{...steer,x:steer.x+.305*at.width}]})
  }
  const cdp=mobile?await page.context().newCDPSession(page):null
  const modes=(process.env.TOUR||'guest,direct').split(',')
  for(const kind of modes){
    const guest=kind!=='direct',i=guest?1:mobile?0:2
    if(kind==='bank'){
      const bank=await page.evaluate(prepare,{width,i:0,sun:960,bank:true})
      assert.ok(!bank.swimming&&!bank.aboard,JSON.stringify(bank))
      await snap('bank')
      if(mobile){
        const thumb=await pad('stick').boundingBox()
        const point={x:thumb.x+thumb.width/2,y:thumb.y+thumb.height/2,id:2}
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]})
        await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...point,y:point.y-.45*thumb.height}]})
      }else{
        await page.keyboard.down('Shift')
        await page.keyboard.down('w')
      }
      for(const stage of ['swim','turn','meet']){
        const r=await page.evaluate(goal=>crossing(goal),stage)
        console.log('route',JSON.stringify(r))
        assert.ok(r.swimming&&r.now<11.5,JSON.stringify(r))
        if(stage==='meet')assert.ok(r.label&&r.driver)
        await show('bank-'+stage)
      }
      if(mobile)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      else{await page.keyboard.up('Shift');await page.keyboard.up('w')}
      await press('e','act')
      const r=await show('bank-aboard',{fraction:1,frames:22})
      assert.ok(r.aboard&&r.guest&&!r.pending&&!r.wanted&&r.people===1)
      await show('bank-pair',{frames:6,from:[-2.51,1.21,-4.91],opaque:true})
      continue
    }
    const r=await page.evaluate(prepare,{width,i,sun:Number(process.env.SUN)||960})
    console.log(width,kind,JSON.stringify(r))
    await snap(kind+'-approach')
    assert.ok(r.swimming&&!r.aboard&&r.driver&&!r.paused&&r.b&&r.i===i&&r.mobile===mobile)
    assert.equal(!!r.label,guest)
    if(mobile)assert.ok(r.car&&r.button==='true'&&r.act===guest&&!r.overlap)
    if(guest){
      await press(kind==='leave'?'e':'f','act')
      assert.equal((await at()).phase,'guest')
      if(kind!=='leave'){
        await show('climb',{fraction:.683,from:[4.18,1.67,-3.39],target:[.31,.671,.12]})
        const r=await show('passenger',{fraction:1,frames:22})
        assert.ok(r.guest&&r.aboard&&!r.wanted&&!r.pending&&r.speed>.71)
        if(mobile)assert.ok(r.car&&r.act&&!r.gas)
        await show('front',{frames:13,from:[1.875,1.07,-5.61],opaque:true})
        await show('seats',{frames:16,from:[.11,1.08,-3.31],fov:25,opaque:true})
        await show('guest-controls')
        await press('v','eye')
        const view=await show('passenger-eye',{frames:7})
        assert.ok(view.inside)
        await show('passenger-turn',{frames:7,look:-1.47})
        await press('g','car')
        assert.equal((await at()).phase,'swap')
        await show('passing',{fraction:.396,from:[-4.1,1.65,-3.1],target:[-.07,.726,.24]})
        await show('swap',{fraction:.615,from:[-1.6,1.28,-4.88],opaque:true})
      }else{
        await show('visit',{fraction:1,frames:65})
        await press('f','act')
        const d=await show('return',{fraction:1,frames:27})
        assert.ok(d.swimming&&!d.aboard&&!d.wanted&&!d.pending)
        continue
      }
    }else{
      await press('g','car')
      assert.equal((await at()).phase,'seize')
      if(process.env.POSES){
        for(const [j,fraction] of [.071,.131,.178,.232,.269,.304,.355,.416,.49,.559,.66,.732,.816,.899,.995].entries()){
          const rear=j>2&&j<9
          await show('frame-'+String(j).padStart(2,'0'),{fraction,
            from:rear?[-3.568,1.825,2.52]:[-3.04,1.64,-2.636],
            target:rear?[-.635,.685,.91]:[-.641,.557,.29],fov:31,opaque:true})
        }
        continue
      }
      await show('resist',{fraction:.239,from:[-4.62,1.86,3.8],target:[-.55,.605,.281]})
      await show('hands',{fraction:.69,from:[-4.28,.92,-3.38],target:[-.348,.514,.116]})
    }
    const driver=await show(kind+'-helm',{fraction:1,frames:13})
    assert.ok(!driver.guest&&driver.aboard&&(driver.wanted||driver.pending))
    if(mobile)assert.ok(driver.act&&!driver.car&&driver.gas)
    await throttle(true)
    const drive=await show(kind+'-drive',{frames:25})
    await throttle(false)
    assert.ok(drive.speed>2&&drive.wanted===1,JSON.stringify(drive))
    assert.ok(drive.yaw-driver.yaw>.22,'Steering did not reach hull')
    if(!guest){
      await show('three',{frames:6,from:[-4.93,1.256,-2.36],fov:31,opaque:true})
      await show('stern',{frames:4,from:[-1.47,1.16,4.52],target:[0,.702,.61],opaque:true})
      await show('driving')
      await press('v','eye')
      await show('captain',{frames:7})
      await show('captain-turn',{frames:7,look:1.425})
    }
    await press('e','act')
    assert.equal((await at()).phase,'leave')
    if(!guest)await show('overboard',{fraction:.53,from:[-3.85,1.72,-3.6]})
    const gone=await show(kind+'-water',{fraction:1,frames:7})
    assert.ok(gone.swimming&&!gone.aboard&&gone.gap<3.12)
    if(!guest)await show('restored',{frames:49,from:[-3.2,1.568,-5.27],fov:32,opaque:true})
  }
  await page.close()
}
try{
  for(const width of widths)await scene(width)
  assert.deepEqual(issues,[])
}finally{await browser.close()}
