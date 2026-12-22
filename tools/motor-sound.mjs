import {chromium,webkit} from 'playwright'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM})
const p=await b.newPage({viewport:{width:812,height:375},hasTouch:true,isMobile:true})
const failures=[]
p.on('pageerror',err=>failures.push(err.message))
const output='../red-city-qa/initial/engines'
await mkdir(output,{recursive:true})
try{
  await p.goto('http://127.0.0.1:5187/credits.txt')
  const rows=await p.evaluate(async()=>{
    const {driveSound}=await import('/src/road-audio.js')
    const {catalogue}=await import('/src/garage.js')
    const {twoWheel}=await import('/src/life/two-wheel.js')
    const list={...Object.fromEntries(catalogue.map(q=>[q.key,q.shape])),
      trolley:{transit:true,bus:false},coach:{transit:true,bus:true},
      ...Object.fromEntries(Object.entries(twoWheel).map(([id,q])=>['bike-'+id,{...q,model:id}]))}
    const rows=[]
    window.clips={}
    const rate=24000,duration=10
    for(const [name,shape] of Object.entries(list)){
      const ctx=new OfflineAudioContext(1,rate*duration,rate),master=ctx.createGain()
      master.gain.value=.76;master.connect(ctx.destination)
      const noise=ctx.createBuffer(1,rate*3,rate),w=noise.getChannelData(0)
      let seed=339033
      for(let i=0;i<w.length;i++)w[i]=((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648)-1
      const sound={ctx,master,noise,settings:{audio:true}}
      const c={...shape,speed:0,hp:100,engineLoad:0}
      const player=c.kind?{scooter:c}:c.transit?{passenger:c}:{car:c}
      const s={player,sound,weather:{wet:0}}
      const shifts=[]
      let current=0
      for(let i=0;i<30*duration;i++){
        const t=i/30
        player.speed=c.speed=Math.max(0,Math.min(c.limit||25,(t-1)*6.25))
        c.engineLoad=t>1&&t<5?.98:.135
        s.weather.wet=t>=6?1:0
        c.rough=t>=7
        c.punctures=t>=7.32?1:0
        if(t>=8){c.hp=0;player.speed=c.speed=0}
        s.paused=t>=9
        driveSound(sound,s,t)
        if(sound.motor&&sound.motor.gear!==current)shifts.push(current=sound.motor.gear)
      }
      const result=await ctx.startRendering(),data=result.getChannelData(0)
      const rms=(a,b)=>Math.sqrt(data.slice(Math.round(a*rate),Math.round(b*rate)).reduce((acc,v)=>acc+v*v,0)/((b-a)*rate))
      const peak=data.reduce((acc,v)=>Math.max(acc,Math.abs(v)),0)
      const metrics=[peak,rms(.5,.97),rms(2,4.92),rms(5.5,5.98),rms(6.5,6.99),rms(7.5,7.99),rms(8.82,8.99),rms(9.4,9.98)]
      rows.push({name,metrics,shifts})
      if(['sport','tipper','importLux','cab','bike-road','trolley','bike-enduro'].includes(name)){
        let text=''
        const raw=new Uint8Array(Int16Array.from(data,x=>Math.max(-32767,Math.min(32767,Math.round(x*32767)))).buffer)
        for(let i=0;i<raw.length;i+=4192)text+=String.fromCharCode(...raw.subarray(i,i+4192))
        window.clips[name]=btoa(text)
      }
    }
    return rows
  })
  for(const entry of rows){
    const {name,metrics,shifts}=entry
    console.log(name,metrics.map(n=>n.toFixed(5)).join(' '),shifts.join(''))
    const [peak,idle,pull,road,rain,gravel,off,end]=metrics
    assert.ok(peak>.005&&peak<.36&&pull>.001&&road>.0005&&rain>road&&gravel>rain,name)
    assert.ok(off<.00005&&end===0)
    if(['trolley','bike-city','bike-trail','bike-go'].includes(name))assert.equal(idle,0)
    else assert.ok(idle>.002&&pull>idle)
  }
  for(const key of await p.evaluate(()=>Object.keys(window.clips))){
    const clip=await p.evaluate(key=>window.clips[key],key)
    await writeFile(output+'/'+key+(web?'-wk':'-ch')+'.s16le',Buffer.from(clip,'base64'))
  }
  const stereo=await p.evaluate(async()=>{
    const {PassingCars}=await import('/src/broadcast.js')
    const rate=24000
    const ctx=new OfflineAudioContext(2,rate*6,rate),master=ctx.createGain()
    const noise=ctx.createBuffer(1,rate*3,rate),w=noise.getChannelData(0)
    for(let i=0;i<w.length;i++)w[i]=Math.sin(i*.639+.018*i*i)
    master.connect(ctx.destination)
    const mix=new PassingCars({ctx,master,noise,settings:{audio:true}})
    const p={x:0,z:0,speed:3,yaw:0}
    const car={x:-5,z:0,speed:9,yaw:Math.PI*.5,hp:100,variant:0,cab:true}
    const life={cars:[car],scooters:[]},game={life,player:p,weather:{wet:0},cameraYaw:0}
    for(let i=0;i<60;i++){
      const now=i*.1
      car.x=-9+now*9
      if(i===22){
        life.cars=[{...car,x:6,transit:true,bus:false,cab:false}]
      }
      if(i===31){
        life.cars=[]
        life.scooters=[{...car,x:-4,kind:'motorcycle',model:'enduro',cab:false}]
      }
      if(i===42)game.paused=true
      mix.mix(game,now)
    }
    const result=await ctx.startRendering()
    return [0,1].map(index=>{
      const data=result.getChannelData(index)
      const energy=(a,b)=>Math.sqrt(data.slice(Math.round(a*rate),Math.round(b*rate)).reduce((acc,v)=>acc+v*v,0)/((b-a)*rate))
      return [energy(.2,.8),energy(1.3,1.94),energy(2.6,3),energy(3.55,4),energy(5.3,5.91)]
    })
  })
  console.log('Stereo',stereo)
  const [a,z]=stereo
  assert.ok(a[0]>z[0]*2&&a[1]*2<z[1]&&a[2]*2<z[2]&&a[3]>z[3]*2)
  assert.ok(a[4]+z[4]<.00001)
  assert.deepEqual(failures,[])
}finally{await b.close()}
