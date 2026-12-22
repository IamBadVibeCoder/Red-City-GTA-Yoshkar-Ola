import cues from './diction.json' with {type:'json'}

// Rows control jaw travel, rounding, side stretch and contact between
// the lower lip and upper incisors. The time code is measured on the
// mixed MP3, so there is no dependency on syllable count or text speed.
const shapes=[
  null,
  [0,0,0,0],           // м, б, п
  [.74,.78,0,0],       // о, ё
  [.41,1,0,0],         // у, ю
  [1,.063,.17,0],      // а, я
  [.62,.024,.91,0],    // е, и, э, ы
  [.32,.58,0,.13],     // ш, щ, ж, ч
  [.23,.04,.16,1],     // в, ф
  [.24,.01,.59,.22],   // с, з, ц
  [.55,.19,.06,0],
]
const unit=v=>Math.min(1,Math.max(0,v))
const smooth=v=>(3-2*v)*v*v
export function cuesFor(clip,seconds,metadata){
  if(typeof clip!=='string'||!clip.startsWith('voices/')||!clip.endsWith('.mp3'))return []
  const data=cues[clip.slice(7,-4)]
  if(!data)return []
  const points=[]
  const bytes=atob(data)
  // 24 kHz MP3. Some Web Audio implementations expose the encoder
  // delay (1,105 samples) and final padding. Detect it per recording,
  // independent of browser, sound card rate and event loop timing.
  const length=(bytes.charCodeAt(0)+256*bytes.charCodeAt(1))*.001
  const gap=seconds-length
  const offset=gap>.043&&gap<.078?5:0
  if(metadata)metadata.offsetSeconds=offset*.01
  let tick=0
  for(let i=2;i<bytes.length;i++){
    const value=bytes.charCodeAt(i)
    tick+=Math.floor(value/10)
    if(value!==250)points.push({time:tick*2+1+offset,code:value%10})
  }
  return points
}

// Interpolate over the short interval between the previous and the next
// gesture. The gesture yields to the audio track across longer pauses.
// The tightest contact during a labial is held for an extra frame.
export function articulate(samples,clip,seconds){
  const info={}
  const points=cuesFor(clip,seconds,info)
  if(points.length===0)return samples
  const out=samples.slice()
  out.offsetSeconds=info.offsetSeconds
  const muscles=out.muscles=new Uint8Array(samples.length/3*2)
  let pos=0
  for(let i=0,k=0;i<samples.length;i+=3,k++){
    const volume=samples[i]/255
    if(!volume)continue
    while(pos<points.length&&points[pos].time<k)pos++
    const left=points[pos-1],right=points[pos]
    const before=left?k-left.time:Infinity,after=right?right.time-k:Infinity
    const a=left?.code,b=right?.code
    let l=left?1-smooth(unit((before-4)*.125)):0
    let r=right?1-smooth(unit((after-2)*.154)):0
    if(l&&r){
      const blend=smooth(unit(before/(before+after)))
      l*=1-blend;r*=blend
    }
    if(!l&&!r)continue
    const first=shapes[a]||shapes[9],last=shapes[b]||shapes[9]
    const close=a===1&&before<=1||b===1&&after<=1
    const base=1-l-r
    const power=unit(volume*3.13)
    const opening=l*first[0]+r*last[0]
    const round=l*first[1]+r*last[1]
    out[i]=close?0:Math.round(255*unit(volume*base+opening*(.82*volume+.24*power)))
    out[i+1]=close?0:Math.round(255*unit(base*samples[i+1]/255+power*round))
    if(!close){
      muscles[k*2]=Math.round(255*(l*first[2]+r*last[2])*power)
      muscles[k*2+1]=Math.round(255*(l*first[3]+r*last[3])*power)
    }
  }
  return out
}
