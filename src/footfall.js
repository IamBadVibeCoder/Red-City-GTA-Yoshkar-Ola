import {shoeSurface} from './geo/shoe-surface.js'
export {shoeSurface}

// Contact phase is shared with the animation, including a backwards walk.
// A normal simulation frame advances by at most .275 of one gait cycle.
function heelTime(grounded,reverse){
  const heel=Math.min(grounded*.18,.069)
  return reverse?grounded-heel:heel
}
export function footAt(phase,grounded,delta,reverse,previous=grounded){
  if(!(delta>0&&delta<.5))return 0
  const contact=heelTime(grounded,reverse)
  // Measure the crossing relative to the heel in BOTH consecutive poses.
  // The contact window itself shortens when a walk becomes a sprint.
  if(previous!==grounded)delta+=(reverse?-1:1)*(heelTime(previous,reverse)-contact)
  if(!(delta>0&&delta<.5))return 0
  const t=((reverse?contact-phase:phase-contact)+1)%1
  if(t<delta)return 1
  if(t>=.5&&t<.5+delta)return -1
  return 0
}

export function stepping(n){
  return Math.abs(n.speed||0)>.475&&!n.ride&&!n.seated&&!n.pullUp&&!n.ragdoll&&
    !n.car&&!n.passenger&&!n.rail&&!n.boat&&!n.swimming&&!n.terrace?.climbing&&
    !n.wheelPass?.aboard&&!n.scooter&&!n.y&&n.hp!==0&&n.gesture!=='down'
}

export function soleWetness(surface,wet){
  return surface==='grass'||surface==='earth'?0:Math.min(1,Math.max(0,(wet-.31)*1.6))
}

// Original takes and mixing recipe in tools/audio/make-steps.py. One small
// request for all surfaces. Each G.711 μ-law contact decodes only on demand.
const kinds=['tar','stone','tile','wood','metal','grass','grit','sand','earth','carpet','wet']
const level=[.95,.89,.82,.92,.72,.84,.78,.62,.85,.66,.8]
const rate=22050,size=6615,variants=6
const magic='RCSTEP01'
const pcm=Float32Array.from({length:256},(_,byte)=>{
  const u=255-byte,amp=(((u&15)*8+132)<<((u>>4)&7))-132
  return (u&128?-amp:amp)/32768
})

export function warmSteps(audio){
  if(!audio.settings?.audio||audio.soles)return
  if(audio.loadingSteps)return audio.loadingSteps
  // A bad response must not block starting a game or poison the next retry.
  audio.loadingSteps=fetch('./steps-v1.bin').then(async response=>{
    if(!response.ok)return
    const bytes=new Uint8Array(await response.arrayBuffer())
    if(bytes.length!==magic.length+size*variants*kinds.length||
      String.fromCharCode(...bytes.subarray(0,magic.length))!==magic)return
    audio.soles=bytes.subarray(magic.length)
    audio.steps?.clear()
  }).catch(()=>{}).finally(()=>{audio.loadingSteps=null})
  return audio.loadingSteps
}

// A quiet filtered sole scuff for devices still fetching the recordings.
// No oscillators, pitched grains or repeated toe taps.
export function soleWave(surface,variant,hz=rate){
  const k=Math.max(0,kinds.indexOf(surface))
  const wave=new Float32Array(Math.round(hz*.221))
  const soft=k>=5
  const filter=[.4,.56,.63,.24,.71,.44,.67,.29,.26,.17,.62][k]
  let seed=(k+18)*71413+variant*3637,body=0,edge=0
  for(let i=0;i<wave.length;i++){
    const t=i/hz
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const n=seed/2147483648-1
    body+=.057*(n-body);edge+=filter*(n-edge)
    const attack=Math.min(1,t*(soft?74:225)),fade=Math.min(1,(wave.length-i-1)/270)
    wave[i]=Math.tanh((body*1.35+(edge-body)*.38)*attack*fade*Math.exp(-t*(soft?16:31)))
  }
  return wave
}

function buffer(audio,index,variant){
  const key=index*variants+variant,store=audio.steps??=new Map()
  if(store.has(key))return store.get(key)
  const fallback=audio.soles?null:soleWave(kinds[index],variant)
  const sample=audio.ctx.createBuffer(1,fallback?.length||size,rate)
  const data=sample.getChannelData(0)
  if(fallback)data.set(fallback)
  else{
    const offset=key*size
    for(let i=0;i<size;i++)data[i]=pcm[audio.soles[offset+i]]
  }
  store.set(key,sample)
  return sample
}

export function playStep(audio,surface,speed,splash,hero,distance=0,pan=0,side=0){
  if(!audio?.ctx||!audio.settings?.audio||audio.ctx.state!=='running')return
  const ctx=audio.ctx,t=ctx.currentTime
  if(!hero&&(distance>=7||t<(audio.otherStep||0))||hero&&t<(audio.heroStep||0))return
  if(hero)audio.heroStep=t+.14
  else audio.otherStep=t+.185
  const pace=Math.min(1,Math.abs(speed)/5.65),hush=Math.min(1,Math.abs(speed)/2.4)
  const strength=(.105+.074*pace)*(.46+.54*hush)*(hero?1:.36*(1-distance/7)**2)
  playSole(audio,surface,hero,side,pan,strength,.948+pace*.111,splash>.13?Math.min(1,splash)*(.18+.21*pace):0)
}

// The sign of the physical vertical velocity distinguishes the toe push
// from the impact. Neither may be lost to the running heel cooldown.
export function playJump(game,vertical){
  const audio=game.sound,p=game.player
  if(!vertical||!audio?.settings?.audio||audio.ctx?.state!=='running')return
  const now=audio.ctx.currentTime,landing=vertical<0
  const surface=shoeSurface(game,p,p.x,p.z)
  const soaked=soleWetness(surface,game.room?0:game.weather?.wet||0)
  const wet=soaked>.13?soaked:0
  const force=Math.min(1,Math.abs(vertical)/7.5)
  if(landing){
    // Physics can run several substeps before the next animated stride.
    // Gate on game time too if a slow render outlasts the audio cooldown.
    p.nextHeel=game.t+.18
    audio.heroStep=now+.18
    playSole(audio,surface,true,0,0,.115+.156*force,.996-.177*force,wet*(.27+.39*force),force)
  }else{
    const justStepped=now<audio.heroStep
    audio.heroStep=now+.14
    playSole(audio,surface,true,0,0,(.102+.075*force)*(justStepped?.67:1),1.18,wet*.21)
  }
}

function playSole(audio,surface,hero,side,pan,strength,rate,splash,impact=0){
  const ctx=audio.ctx,t=ctx.currentTime
  // Adjacent feet use separate takes. A nearby pedestrian cannot change
  // the hero's sequence or cause a second hit on the same foot.
  const right=side?side>0:!!(audio.alternateFoot=!audio.alternateFoot)
  const last=audio.lastSole??=[-1,-1,-1,-1]
  const lane=(hero?0:2)+Number(right)
  const take=last[lane]=(last[lane]+1+Math.floor(Math.random()*2))%3
  const variant=2*take+Number(right)
  const floor=Math.max(0,kinds.indexOf(surface))
  const gain=ctx.createGain()
  gain.gain.value=strength*level[floor]*(.94+Math.random()*.1)
  if(ctx.createStereoPanner){
    const stereo=ctx.createStereoPanner()
    stereo.pan.value=Math.min(.91,Math.max(-.91,pan))
    gain.connect(stereo).connect(audio.master)
  }else gain.connect(audio.master)
  const pitch=rate+(Math.random()-.5)*.045
  const fire=(index,node,time,take=variant,speed=pitch)=>{
    const source=ctx.createBufferSource()
    source.buffer=buffer(audio,index,take)
    source.playbackRate.value=speed
    source.connect(node);source.start(time)
  }
  fire(floor,gain,t)
  if(impact){
    // The second sole takes some weight just behind the leading foot.
    const weight=ctx.createGain()
    weight.gain.value=.18+.22*impact
    weight.connect(gain);fire(floor,weight,t+.022,variant^1,pitch*.81)
  }
  if(splash>0&&surface!=='carpet'&&surface!=='sand'&&surface!=='wet'){
    const water=ctx.createGain()
    water.gain.value=Math.min(1,splash)
    water.connect(gain);fire(kinds.indexOf('wet'),water,t+.016)
  }
}
