// Mono 16-bit PCM, 22.05 kHz. See tools/audio/make-river.py for the takes,
// crossfades and source recordings. Decode each sound only on first use.
const rate=22050
const groups={sweep:[5,900],crawl:[6,520],splash:[2,1140],hull:[2,780],
  bow:[1,6700],wake:[1,5360],chain:[1,2620]}
const clips={}
let samples=0
for(const [key,[count,ms]] of Object.entries(groups)){
  const size=rate*ms/1000
  clips[key]={count,size,start:samples}
  samples+=count*size
}

export function warmRiver(sound){
  if(sound.riverData||!sound.settings.audio||!sound.ctx||sound.ctx.currentTime<sound.riverRetry)return
  if(sound.riverLoad)return sound.riverLoad
  sound.riverLoad=fetch('./river-v1.bin').then(async response=>{
    if(!response.ok)return
    const raw=await response.arrayBuffer()
    if(raw.byteLength!==8+samples*2||String.fromCharCode(...new Uint8Array(raw,0,8))!=='RCWAVE01')return
    sound.riverData=new DataView(raw,8)
    sound.riverClips=new Map()
  }).catch(()=>{}).finally(()=>{
    sound.riverLoad=null
    if(!sound.riverData)sound.riverRetry=sound.ctx.currentTime+15
  })
  return sound.riverLoad
}

function buffer(sound,key){
  const {count,size,start}=clips[key]
  let offset=start
  if(count>1){
    const turns=sound.riverTurn??={}
    const n=turns[key]=((turns[key]??-1)+1+Math.floor(Math.random()*(count-1)))%count
    offset+=n*size
  }
  if(sound.riverClips.has(offset))return sound.riverClips.get(offset)
  const out=sound.ctx.createBuffer(1,size,rate)
  const data=out.getChannelData(0)
  for(let i=0;i<size;i++)data[i]=sound.riverData.getInt16(2*(offset+i),true)/32768
  sound.riverClips.set(offset,out)
  return out
}

function channel(sound,key,pan,loop){
  const c=sound.ctx,source=c.createBufferSource(),gain=c.createGain()
  source.buffer=buffer(sound,key)
  source.loop=loop
  gain.gain.value=0
  source.connect(gain)
  if(pan&&c.createStereoPanner){
    const panner=c.createStereoPanner()
    panner.pan.value=pan
    gain.connect(panner).connect(sound.master)
  }else gain.connect(sound.master)
  return {source,volume:gain.gain,rate:source.playbackRate}
}

function stop(layer,now){
  layer.volume.setTargetAtTime(0,now,.014)
  layer.source.stop(now+.08)
}

function stopBoat(sound){
  const v=sound.riverMix
  if(!v)return
  for(const layer of [v.bow,v.wake,v.chain])stop(layer,sound.ctx.currentTime)
  sound.riverMix=null
}

export function silenceRiver(sound){
  stopBoat(sound)
  if(sound.sprays?.size){
    for(const spray of sound.sprays)stop(spray,sound.ctx.currentTime)
    sound.sprays.clear()
  }
}

export function waterContact(sound,key,stroke){
  const ctx=sound.ctx
  if(!sound.settings.audio||ctx?.state!=='running')return
  // Do not play a stale splash later if the river bank was entered before
  // the pack finished loading.
  if(!sound.riverData){void warmRiver(sound);return}
  const now=ctx.currentTime
  let gain=key==='hull'?.146:.223,pitch=.98,pan=0
  if(key==='stroke'){
    if(now<sound.nextStroke)return
    sound.nextStroke=now+.25
    const {speed=1.55,side=0,view=0,depth=1}=stroke||{}
    const pace=Math.min(1,Math.abs(speed)/2.45)
    key=side?'crawl':'sweep'
    pan=side*.23*Math.cos(view)
    pitch=.899+pace*.135
    gain=(.11+.073*pace)*depth
  }else if(key==='splash')sound.nextStroke=now+.36
  const spray=channel(sound,key,pan,false)
  spray.rate.value=pitch+(Math.random()-.5)*.064
  spray.volume.value=gain*(.95+Math.random()*.1)
  const active=sound.sprays??=new Set()
  active.add(spray)
  spray.source.onended=()=>active.delete(spray)
  spray.source.start(now)
}

function loop(sound,key,pan){
  const layer=channel(sound,key,pan,true)
  layer.source.start(sound.ctx.currentTime)
  return layer
}

function blend(layer,volume,rate,now){
  layer.volume.setTargetAtTime(volume,now,.115)
  layer.rate.setTargetAtTime(rate,now,.095)
}

export function mixRiver(sound,g,now){
  if(!sound.settings.audio||g.paused||g.room||sound.ctx.state!=='running')return silenceRiver(sound)
  const p=g.player,b=p.boat
  if(!sound.riverData){
    // Use the existing spatial index. No extra download for an inland trip.
    if(!sound.riverLoad&&(b||p.swimming||p.ground<-.1||g.world?.layers?.water?.at(p.x,p.z).length))
      void warmRiver(sound)
    return
  }
  if(!b||b.transfer||b.change||Math.abs(b.speed)<.035)return stopBoat(sound)
  const mix=sound.riverMix??={bow:loop(sound,'bow',-.21),wake:loop(sound,'wake',.17),chain:loop(sound,'chain',0)}
  const speed=Math.min(1,Math.abs(b.speed)/3.13)
  const power=Math.min(1,g.pedalPower||0)
  const turn=Math.min(1,Math.abs(b.yawSpeed||0))
  const beat=.89+.11*Math.cos(2*b.crank)
  // The wash continues with inertia. The mechanical layer stops when the
  // rider lets go of the pedals, even with the propeller still turning.
  blend(mix.bow,Math.sqrt(speed)*(.099+.018*turn),.792+.303*speed,now)
  blend(mix.wake,speed*(.078+.041*power*beat),.783+.344*speed+.038*power,now)
  blend(mix.chain,power*(.015+.023*speed)*beat,.57+.435*speed+.057*power,now)
}
