import {chromium,webkit} from 'playwright'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,q=Number(process.env.Q||0)
const dest='../red-city-qa/night/'+(process.argv[2]||'tuning')+'-'+(web?'wk':'ch')+q
await mkdir(dest,{recursive:true})
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:q?{width:1088,height:612}:{width:844,height:390},hasTouch:!q})
const errors=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>errors.push(e.message))
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-520))})
try{
  await p.goto('http://127.0.0.1:5187/qa.html?q='+q+'&pos=2437,-477,1.88,.056,1026&mobile=1')
  await p.waitForFunction(()=>window.render)
  await p.evaluate(async()=>{
    const {forecast}=await import('/src/render/sky.js')
    const {localHour}=await import('/src/render/home-lights.js')
    s.life.cars.length=0;s.life.people.length=0;s.player.speed=0
    window.expose=(minutes,move)=>{
      if(move){
        const [x,z,yaw,pitch]=move
        s.cameraYaw=yaw;s.pitch=pitch;Object.assign(s.player,{x,z,yaw})
        rc.terrain.update(s.player,s.t,s.weather.wet,true,s.cameraYaw)
      }
      s.minutes=minutes;s.weather=forecast(minutes)
      window.render()
      const img=rc.renderer.domElement
      const canvas=document.createElement('canvas')
      canvas.width=img.width;canvas.height=img.height
      const ctx=canvas.getContext('2d')
      ctx.drawImage(img,0,0)
      const bytes=ctx.getImageData(0,0,img.width,img.height).data
      let warm=0,cold=0
      for(let y=0;y<.358*img.height;y++)for(let x=0;x<.189*img.width;x++){
        const i=(y*img.width+x)*4
        if(bytes[i]>140&&bytes[i+1]>96&&bytes[i+2]+26<bytes[i])warm++
        if(bytes[i+2]>125&&bytes[i+1]>102&&bytes[i+2]>bytes[i]+4)cold++
      }
      return {warm,cold,hr:localHour.value,shot:canvas.toDataURL('image/jpeg',.962),err:rc.renderer.getContext().getError()}
    }
  })
  async function frame(id,minute,move){
    const {shot,...result}=await p.evaluate(([minute,move])=>expose(minute,move),[minute,move])
    await writeFile(dest+'/'+id+'.jpg',Buffer.from(shot.split(',')[1],'base64'))
    assert.equal(result.err,0)
    assert.equal(result.hr,minute/60)
    console.log(id,JSON.stringify(result))
    return result
  }
  await frame('day',970)
  await frame('dusk',1024)
  const busy=await frame('busy',1182)
  const late=await frame('late',1388)
  const dark=await frame('dark',202)
  await frame('dawn',390)
  const again=await frame('return',1182)
  assert.ok(busy.warm>late.warm&&late.warm>dark.warm)
  assert.ok(Math.abs(again.warm-busy.warm)<.07*busy.warm)
  await frame('estate',1197,[-5244,169,.113,.04])
  await frame('yard',1197,[-263,-58,1.324,.095])
  assert.deepEqual(errors,[])
}finally{await b.close()}
