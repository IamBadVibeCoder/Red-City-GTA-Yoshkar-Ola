import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM})
try{
  const p=await b.newPage()
  await p.goto('http://127.0.0.1:5187/credits.txt')
  const result=await p.evaluate(async()=>{
    const {washingSound}=await import('/src/vehicles/wash-sound.js')
    async function record(inCabin,cancel,gas=false){
      const rate=24000,duration=cancel?3:gas?5:9
      const ctx=new OfflineAudioContext(1,duration*rate,rate)
      const noise=ctx.createBuffer(1,rate*3,rate),data=noise.getChannelData(0)
      let seed=87350
      for(let i=0;i<data.length;i++)data[i]=(seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1
      const s={ctx,noise,master:ctx.destination,settings:{audio:true}}
      const stop=gas?129:252
      for(let i=0;i<=stop;i++){
        const time=i/30
        const wash=i===stop?null:{car:{variant:0},time,duration:stop/30}
        washingSound(s,{wash:gas?null:wash,filling:gas?wash:null,inCabin,paused:cancel&&time>2.3},time)
        if(cancel&&time>2.31)break
      }
      const output=await ctx.startRendering(),wave=output.getChannelData(0)
      let peak=0
      for(const v of wave)peak=Math.max(peak,Math.abs(v))
      function power(a,b){
        let e=0
        for(let i=Math.ceil(a*rate);i<b*rate;i++)e+=wave[i]*wave[i]
        return Math.sqrt(e/((b-a)*rate))
      }
      return {peak,active:power(1,2),end:power(duration-.26,duration-.1),stopped:!s.washer}
    }
    return Promise.all([record(false,false),record(true,false),record(true,true),record(false,false,true),record(true,false,true),record(false,true,true)])
  })
  console.log(result)
  for(const sample of result){
    assert.ok(sample.peak<.93&&sample.active>.012&&sample.end<.0002)
    assert.ok(sample.stopped)
  }
  assert.ok(result[0].active>result[1].active)
}finally{await b.close()}
