import {exhaust} from './road-audio.js'
import {revs} from './vehicles/revs.js'
import {StreetCues} from './life/street-audio.js'
import {radioLines} from './story/radio.js'

export const stations=['Выключить','Кокшага FM','Ночной бульвар']
export const tracks=['','На другом берегу','Полночь у кольца','Красный коридор']
const files=['','river','boulevard','pursuit']
// Stream the music. Decoding the complete soundtrack to stereo floating
// point audio would tie up tens of megabytes on a phone.
export class Broadcast{
  constructor(sound){
    this.sound=sound
    this.decks=new Map()
    this.recent=[]
    this.track=0;this.nextDJ=0
  }
  deck(id){
    if(this.decks.has(id))return this.decks.get(id)
    const sound=this.sound,c=sound.ctx
    const media=new Audio()
    media.loop=true;media.preload='none'
    const gain=c.createGain();gain.gain.value=0
    const source=c.createMediaElementSource(media)
    source.connect(gain)
    // Only the two radio streams pass through these shelves. The DJ,
    // character dialogue, ambient sounds and pursuit score bypass them.
    if(id!==3&&!this.tone&&c.createBiquadFilter){
      const bass=c.createBiquadFilter(),air=c.createBiquadFilter()
      bass.type='lowshelf';bass.frequency.value=138;bass.gain.value=0
      air.type='highshelf';air.frequency.value=3400;air.gain.value=0
      bass.connect(air);air.connect(sound.master)
      this.tone={bass,air,bits:0}
    }
    gain.connect(id===3?sound.master:this.tone?.bass||sound.master)
    media.src='./music/'+files[id]+'.mp3'
    const deck={id,media,gain:gain.gain,source,tried:-10}
    this.decks.set(id,deck)
    return deck
  }
  pause(){
    for(const d of this.decks.values())if(!d.media.paused)d.media.pause()
  }
  selectLine(game,id){
    const dark=game.minutes>=1080||game.minutes<402
    const pool=radioLines.filter(l=>l.station===id&&!this.recent.includes(l.id)&&
      (l.when==='any'||l.when===(dark?'night':'day')||l.when==='rain'&&game.rain>.25))
    if(!pool.length)return null
    const weather=pool.filter(l=>l.when==='rain')
    const choices=weather.length&&Math.random()<.54?weather:pool
    const line=choices[Math.floor(Math.random()*choices.length)]
    this.recent.push(line.id)
    if(this.recent.length>6)this.recent.shift()
    return line
  }
  update(game,now){
    const sound=this.sound,p=game.player
    const tense=!!(game.life.wanted||game.chase?.active||game.combat||game.raid)
    const station=sound.settings.music&&sound.settings.audio?
      tense?3:p.car||p.passenger&&!p.rail||game.equipment?.stereo&&!p.swimming&&!game.show&&!game.cinema?sound.radio:0:0
    if(station!==this.track){
      this.track=station
      if(station)this.deck(station)
      this.nextDJ=now+21
      if(game.subtitle?.station){
        game.subtitle=null;sound.stopVoice()
      }
    }
    if(game.paused||document.hidden){this.pause();return}
    const kit=station>0&&station<3&&!game.room&&p.car&&p.car===game.car?p.car.audioKit&3:0
    if(this.tone&&this.tone.bits!==kit){
      this.tone.bits=kit
      this.tone.air.gain.setTargetAtTime(kit&1?2.8:0,now,.095)
      this.tone.bass.gain.setTargetAtTime(kit&2?4.2:0,now,.095)
    }
    for(const [id,d] of this.decks){
      const on=id===station
      if(on&&d.media.paused&&now-d.tried>1.8){
        d.tried=now
        d.media.play().catch(()=>{})
      }
      const volume=sound.speaking||game.dialogue?.064:id===3?.255:.311
      const value=on?volume:0
      if(value!==d.request){
        d.gain.setTargetAtTime(value,now,on?.26:.18)
        d.request=value
      }
      if(!on&&d.gain.value<.001&&!d.media.paused)d.media.pause()
    }
    if(!station||station===3||!sound.settings.voice||sound.settings.radioDJ===false||game.dialogue||game.photo||now<this.nextDJ||
        game.subtitle||sound.speaking||this.decks.get(station).media.paused)return
    const line=this.selectLine(game,station)
    if(line)game.line(null,line)
    this.nextDJ=now+65+Math.random()*38
  }
}

// Four fixed channels model the nearest rolling vehicles. Move voices
// between emitters at 10 Hz and ramp gains on the audio thread.
export class PassingCars{
  slots=[]
  constructor(sound){
    this.cues=new StreetCues(sound)
    this.sound=sound
    const ctx=sound.ctx
    for(let i=0;i<4;i++){
      const osc=ctx.createOscillator(),gain=ctx.createGain(),low=ctx.createBiquadFilter()
      const stereo=ctx.createStereoPanner?.()
      low.type='lowpass';low.frequency.value=166
      osc.type='triangle';osc.frequency.value=54;gain.gain.value=0
      osc.connect(low).connect(gain)
      if(stereo)gain.connect(stereo).connect(sound.master)
      else gain.connect(sound.master)
      osc.start()
      const hiss=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),spray=ctx.createGain()
      hiss.buffer=sound.noise;hiss.loop=true
      bp.type='bandpass';bp.frequency.value=756;bp.Q.value=.7
      spray.gain.value=0
      hiss.connect(bp).connect(spray).connect(stereo||sound.master)
      hiss.start(0,i*.71)
      this.slots.push({osc,gain:gain.gain,hiss:spray.gain,frequency:osc.frequency,filter:low.frequency,pan:stereo?.pan})
    }
  }
  mix(game,now){
    const p=game.player,inside=game.room||game.paused||globalThis.document?.hidden
    if(!inside&&this.next>now)return
    this.next=now+.096
    this.cues.mix(game,now,inside)
    const candidates=[]
    const vehicle=p.car||p.passenger||p.scooter
    const consider=c=>{
      if(c===vehicle||c.hp<=0||Math.abs(c.speed)<.61||c.parked||c.walking)return
      const d=Math.hypot(c.x-p.x,c.z-p.z)
      const reach=c.kind&&c.kind!=='motorcycle'?13:48
      if(d<reach){
        const slot=this.slots.find(a=>a.car===c)
        candidates.push({c,d,reach,slot,rank:d/reach*(slot?.875:1)})
      }
    }
    if(!inside&&this.sound.settings.audio){
      for(const c of game.life.cars)consider(c)
      for(const c of game.life.scooters||[])consider(c)
    }
    candidates.sort((a,b)=>a.rank-b.rank)
    if(candidates.length>this.slots.length)candidates.length=this.slots.length
    // Keep an emitter in its channel as two vehicles pass each other.
    // Swapping their oscillators discontinuously also swaps left and right.
    for(const slot of this.slots)slot.source=null
    for(const q of candidates)if(q.slot)q.slot.source=q
    for(const q of candidates)if(!q.slot)this.slots.find(a=>!a.source).source=q
    const ramp=(param,value,time=.076)=>param?.setTargetAtTime(value,now,time)
    for(const slot of this.slots){
      const q=slot.source
      if(!q){ramp(slot.gain,0,.042);ramp(slot.hiss,0,.042);slot.car=null;continue}
      const {c,d,reach}=q
      const dx=(c.x-p.x)/(d||1),dz=(c.z-p.z)/(d||1)
      const speed=Math.abs(c.speed)
      const cab=(p.car||p.passenger)&&game.vehicleView==='inside'
      const falloff=(1-d/reach)**2*(cab?.47:p.car?.71:1)
      const pan=(Math.cos(game.cameraYaw)*dx+Math.sin(game.cameraYaw)*dz)*.82
      const changed=c!==slot.car
      const {engine,gear,rpm,hz}=revs(c,changed?0:slot.gear)
      if(slot.engine!==engine){
        if(engine.cylinders)slot.osc.setPeriodicWave(exhaust(this.sound.ctx,engine))
        else slot.osc.type='sine'
        slot.engine=engine
      }
      slot.car=c;slot.gear=gear
      const bike=c.kind==='bicycle'||c.kind==='scooter'
      const pitch=engine.cylinders?rpm/120:hz
      const gain=engine.cylinders?(c.transit?.052:c.kind?.046:.039):rpm?(bike?.005:.013):0
      ramp(slot.gain,falloff*gain)
      ramp(slot.frequency,Math.max(1,pitch*doppler(c,vehicle||p,dx,dz)),changed?.019:.081)
      ramp(slot.filter,(cab?.63:1)*(206+10*speed+hz*1.76))
      ramp(slot.pan,pan,changed?.024:.062)
      ramp(slot.hiss,falloff*Math.min(.16,speed*(bike?.0025:.0047))*(1+game.weather.wet*.67))
    }
  }
}

// Project both velocities on the ray from listener to source. Two cars
// moving in convoy hear one another at the original pitch.
export function doppler(source,listener,dx,dz){
  const radial=q=>(q.speed||0)*(Math.sin(q.yaw||0)*dx-Math.cos(q.yaw||0)*dz)
  return Math.min(1.47,Math.max(.69,(343+radial(listener))/(343+radial(source))))
}
