import {chromium,webkit} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import {catalogue} from '../src/garage.js'
import {driverBeats} from '../src/story/driver.js'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,q=Number(process.env.Q||0)
const dest='../red-city-qa/ride-cuts/'+(process.argv[2]||'first')+'-'+(web?'wk':'ch')+q
await mkdir(dest,{recursive:true})
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:q?{width:1152,height:648}:{width:844,height:390},hasTouch:!q})
const errors=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>errors.push(e.message))
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-520))})
try{
  await p.addInitScript(quality=>localStorage.setItem('red-city-prefs',JSON.stringify({quality,auto:false,audio:false})),q)
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#free')
  await p.evaluate(async styled=>{
    const g=window.rc
    if(styled)await import('/src/barber.js').then(m=>m.warmSalon())
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    window.mount=shape=>{
      g.load(false,{story:{barber:styled?{cut:3,beard:4,tint:2}:undefined,campaign:{version:2,id:'d03-g1',choices:{}},driving:true,car:shape}})
      g.input.layout()
      g.step(.03,{})
      g.graphics.terrain.update(g.player,g.t,g.weather.wet,true,g.cameraYaw)
      g.graphics.draw(g,1/30)
      g.ui.update()
    }
    window.show=({time,choice})=>{
      if(choice!=null)g.advance(choice===-1?undefined:choice)
      for(let i=0;i<time;i++)g.step(1/30,{})
      g.graphics.draw(g,1/30)
      g.ui.update()
      const v=g.graphics.cars.get(g.car)?.userData.vehicle
      const names=v?.crew?.map(x=>x?.actor.visible?x.person.appearance:null)
      return {style:v?.crew?.[0]?.actor.userData.style,id:g.dialogue.id,names,expected:g.car.pendingSeats,fov:g.graphics.camera.fov,jpg:g.graphics.renderer.domElement.toDataURL('image/jpeg',.962)}
    }
  },!!process.env.STYLED)
  const {x,z}=driverBeats.find(beat=>beat.id==='d03-g1')
  if(process.env.PLAY){
    const car=catalogue.find(c=>c.key==='cab')
    await p.evaluate(n=>window.noAdapt=n,!!process.env.FIXED)
    await p.evaluate(shape=>{
      const g=window.rc
      window.mount(shape)
      for(let i=0;i<160;i++)g.step(1/30,{})
      if(globalThis.noAdapt)g.graphics.adapt=()=>{}
      g.last=performance.now()
      requestAnimationFrame(g.frame)
    },{...car.shape,x,z,yaw:1.894})
    for(const [id,who] of [['d03-l1','Соня'],['d03-l2','Даня'],['d03-l3','Соня']]){
      await p.waitForFunction(([id,who])=>rc.dialogue?.id===id&&document.querySelector('#dialogtext b').textContent===who,[id,who])
      await p.evaluate(()=>new Promise(r=>{
        let n=0
        requestAnimationFrame(function tick(){if(++n<4)requestAnimationFrame(tick);else r()})
      }))
      for(let i=0;i<3;i++){
        const dims=()=>p.evaluate(()=>[rc.dialogue.id,rc.dialogue.speaker,rc.graphics.camera.fov,rc.graphics.scale,rc.graphics.frames,rc.canvas.width])
        const from=await dims()
        await p.screenshot({path:dest+'/'+id+'-'+i+'.jpg',quality:94})
        console.log(from,'to',(await dims()).slice(3))
      }
      if(id==='d03-l3')break
      const next=p.locator('#answers button').first()
      if(q)await next.click()
      else await next.tap()
    }
  }
  for(const entry of process.env.PLAY?[]:catalogue){
    if(process.argv.length>3&&!process.argv.includes(entry.key))continue
    await p.evaluate(shape=>window.mount(shape),{...entry.shape,x,z,yaw:1.894})
    for(const [label,time,choice] of [['door',25],['pair',128],['driver',24,0],['passenger',24,-1]]){
      const {jpg,...data}=await p.evaluate(args=>show(args),{time,choice})
      console.log(entry.key,label,JSON.stringify(data))
      if(label==='driver'&&process.env.STYLED)assert.equal(data.style,99)
      await writeFile(dest+'/'+entry.key+'-'+label+'.jpg',Buffer.from(jpg.split(',')[1],'base64'))
      assert.equal(data.id,label==='passenger'?'d03-l3':label==='driver'?'d03-l2':'d03-l1')
      if(entry.key==='cab'&&label!=='door'){
        // A compositor screenshot can trail the WebGL framebuffer by one
        // presentation in WebKit. Allow both layers to reach the display.
        await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>{
          const g=rc
          g.graphics.draw(g,0)
          requestAnimationFrame(()=>r())
        })))
        await p.screenshot({path:dest+'/screen'+(label==='pair'?'':'-'+label)+'.jpg',quality:94})
      }
      for(const who of label==='door'?[]:label==='pair'?['Даня','Соня']:label==='driver'?['Даня']:['Соня']){
        if(!data.names?.includes(who))errors.push([entry.key,label,'Вне кадра',who])
      }
    }
  }
  assert.deepEqual(errors,[])
}finally{await b.close()}
