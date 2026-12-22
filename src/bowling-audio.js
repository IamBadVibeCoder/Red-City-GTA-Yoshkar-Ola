// The ball first lands, slides on the oil and then grips the boards.
// Filter a common noise source into wooden rumble and the rolling hiss.
// The first pin has a low, heavy strike. Further pins hit each other and
// the boards at staggered times, with three short returns from the walls.
export function laneWave(ctx,count){
  const rate=ctx.sampleRate
  const buffer=ctx.createBuffer(1,Math.floor(rate*(count?.49:1.98)),rate)
  const wave=buffer.getChannelData(0)
  let seed=12731+count*31907
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1)
  if(!count){
    let body=0,air=0,floor=0
    const a=1-Math.exp(-1160/rate),h=1-Math.exp(-8250/rate),b=1-Math.exp(-390/rate)
    for(let i=0;i<wave.length;i++){
      const n=noise(),t=i/rate
      body+=a*(n-body);air+=h*(n-air);floor+=b*(body-floor)
      const skid=Math.min(1,t*3),turn=1+.22*Math.sin(t*(86-3.1*t))+.086*Math.sin(47*t)
      const roll=(body-floor)*.72+(air-body)*(.031+.055*skid)
      const drop=Math.exp(-t*28)*(.29*Math.sin((688-410*t)*t)+.18*air)
      const edge=Math.min(1,t*860,(1.98-t)*24)
      wave[i]=edge*(drop+turn*roll*(1-.37*t))
    }
  }else{
    const hit=(offset,hz,amplitude,wood)=>{
      const start=Math.floor(offset*rate)
      let x=0
      for(let j=0;j<.142*rate&&start+j<wave.length;j++){
        const t=j/rate
        x+=Math.min(.95,15200/rate)*(noise()-x)
        const p=6.283185*hz*t
        const ringing=(Math.sin(p)+.59*Math.sin(2.81*p)+.31*Math.sin(4.46*p))*Math.exp(-t*(wood?55:82))
        const snap=1.66*x*Math.exp(-t*135)
        wave[start+j]+=amplitude*Math.min(1,t*3160)*(snap+ringing)
      }
    }
    hit(0,231,.259,true)
    for(let i=0;i<count;i++){
      const at=.006+i*.014+Math.abs(noise())*(i?.035:.005)
      const volume=(1-i*.038)*(.134+noise()*.023)
      hit(at,610+noise()*170,volume,false)
      hit(at+.074+noise()*.046,331+noise()*68,volume*.76,true)
      hit(at+.158+noise()*.067,504+noise()*163,volume*.5,false)
    }
  }
  for(const [delay,gain] of [[.021,.17],[.038,.106],[.063,.055]]){
    const shift=Math.floor(delay*rate)
    for(let i=wave.length-1;i>=shift;i--)wave[i]+=wave[i-shift]*gain
  }
  for(let i=0;i<wave.length;i++)wave[i]*=Math.min(1,(wave.length-i-1)*90/rate)
  return buffer
}

export function laneSound(sound,pins,count=7){
  const ctx=sound.ctx
  if(!ctx||!sound.settings.audio)return
  const id=pins?Math.max(1,Math.min(10,count|0)):0
  const cache=sound.lane??=[]
  const source=ctx.createBufferSource()
  source.buffer=cache[id]??=laneWave(ctx,id)
  source.playbackRate.value=pins?.956+.084*Math.random():1
  source.connect(sound.master)
  source.start()
}
