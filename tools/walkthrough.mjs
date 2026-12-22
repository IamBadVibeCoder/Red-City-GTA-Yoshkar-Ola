// Fixed timestep capture of the actual free game. For recording the
// renderer only. It must not be used to measure interactive frame rate.
import {webkit} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir=process.env.QA_DIR||'../red-city-qa/capture22/shore'
const shot=process.env.SHOT||'shore'
const width=Number(process.env.WIDTH||1152),height=Number(process.env.HEIGHT||648)
const duration=Number(process.env.SECONDS_RC||12),quality=Number(process.env.QUALITY||1)
const b=await webkit.launch({executablePath:process.env.WEBKIT})
const p=await b.newPage({viewport:{width,height}})
const errors=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
try{
  await mkdir(dir,{recursive:true})
  await p.addInitScript(q=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:q,audio:false,auto:false})),quality)
  await p.addInitScript(shot=>{
    window.shot=shot
    if(shot==='square'||shot==='night'){
      const square=shot==='square'
      const location=square?{x:1036,z:-300,yaw:.43}:{x:1228.05,z:-46.8,yaw:.351}
      localStorage.setItem('red-city-1',JSON.stringify({last:'explore',savedAt:Date.now(),explore:{
        location,minutes:square?984:1162,view:location.yaw
      }}))
    }
    if(shot==='pickup'){
      const location={x:3939.518-.137309*9.4,z:1416.079+.990528*9.4,yaw:.137744}
      localStorage.setItem('red-city-1',JSON.stringify({last:'explore',savedAt:Date.now(),explore:{
        location,minutes:1034,view:location.yaw
      }}))
    }
    if(shot==='drive'){
      const location={x:2439.49,z:-486.47,yaw:1.8957}
      localStorage.setItem('red-city-1',JSON.stringify({last:'explore',savedAt:Date.now(),explore:{
        location,minutes:1104,view:location.yaw,car:{...location,variant:0,color:7480108,hp:100,cab:true},driving:true
      }}))
    }
  },shot)
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#free')
  await p.evaluate(()=>{
    const g=window.rc,real=g.frame
    g.frame=ts=>{
      if(!document.getElementById('splash').hidden){g.last=ts-1000/30;real(ts)}
      else window.ready=true
    }
  })
  await p.locator('#free').click()
  await p.waitForFunction(()=>window.ready)
  await p.evaluate(async()=>{
    const g=window.rc
    if(window.shot==='shore'){
      g.cameraYaw=.20
      g.pitch=-.017
      g.minutes=978
    }
    if(window.shot==='square')g.pitch=.068
    if(window.shot==='night')g.pitch=.085
    if(window.shot==='drive')g.pitch=.21
    if(window.shot==='pickup')g.pitch=.045
    await document.fonts.ready
    for(let i=0;i<8;i++){
      g.step(.02,g.input.read())
      g.graphics.draw(g,.02)
      await new Promise(requestAnimationFrame)
    }
  })
  const start=Date.now()
  for(let i=0;i<duration*25;i++){
    const [frame,t]=await p.evaluate(i=>{
      const g=window.rc
      const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
      for(let j=0;j<2;j++){
        const s=(i+j*.5)/25
        if(window.shot==='square'||window.shot==='night'){
          const square=window.shot==='square'
          const yaw=square?.43:.351
          const camera=square?.43+.67*ease((s-.6)/6.7):.21-.88*ease(s/5)
          const strength=square?.42+.29*ease(s/1.65):.422*(1-ease((s-2.1)/1.5))
          g.cameraYaw=camera
          if(square)g.pitch=.068-.133*ease((s-3)/4)
          g.input.stick.x=strength*Math.sin(yaw-camera)
          g.input.stick.y=-strength*Math.cos(yaw-camera)
          g.step(.02,g.input.read())
          continue
        }
        if(window.shot==='pickup'){
          if(!g.room&&s>4.35&&g.interaction?.[0]?.includes('Вайлдберриз')){
            g.action()
            window.entered=s
          }
          if(g.room){
            const u=s-window.entered
            g.input.stick.y=-.428*(1-ease((u-1.6)/.55))
            g.cameraYaw=0-.58*ease((u-2.1)/1.7)
          }else g.input.stick.y=-.422
          g.step(.02,g.input.read())
          continue
        }
        if(window.shot==='drive'){
          const speed=g.player.car.speed
          if(i===168&&!j)g.changeView()
          if(speed<14.8&&i<258)g.input.keys.add('KeyW')
          else g.input.keys.delete('KeyW')
          g.step(.02,g.input.read())
          continue
        }
        const camera=.2+.106*ease((s-.8)/3.1)-.45*ease((s-4)/4)+.397*ease((s-8.6)/3.2)
        const stick=.424*(1-ease((s-10.8)/.8))
        g.cameraYaw=camera
        g.input.stick.x=stick*Math.sin(.356-camera)
        g.input.stick.y=-stick*Math.cos(.356-camera)
        g.step(.02,g.input.read())
      }
      g.graphics.draw(g,.04);g.ui.update()
      const c=g.graphics.renderer.domElement
      const stats=[c.width,c.height,g.player.x,g.player.z,g.player.speed,g.cameraYaw,g.pitch,g.minutes,g.tenant?.name||g.interaction?.[0]]
      return [c.toDataURL('image/jpeg',.965).split(',')[1],stats]
    },i)
    await writeFile(dir+'/'+String(i).padStart(4,'0')+'.jpg',Buffer.from(frame,'base64'))
    if(i%25===0||i===duration*25-1)console.log(i,((Date.now()-start)/1000).toFixed(2),JSON.stringify(t))
    assert.deepEqual(errors,[])
  }
}finally{await b.close()}
