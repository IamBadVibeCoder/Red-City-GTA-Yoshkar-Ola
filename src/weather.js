const clamp01=x=>Math.min(1,Math.max(0,x))
function front(t){
  return .5+Math.sin(t*(2.1/61)+.2)*.35+Math.sin(t*(4.32/61)-1.42)*.18
}
const rainAt=cloud=>clamp01((cloud-.62)*3.1)
const recent=new Map()

// Integrate from a fixed horizon for both an active trip and a restored
// checkpoint. No per-frame history to lose during sleep or fast travel.
// The previous 4 1/2 hours bound midnight accumulation. An extra taper
// on the oldest samples prevents a kink when they leave the interval.
function pavement(minute){
  const found=recent.get(minute)
  if(found!==undefined)return found
  let wet=0
  for(let i=270;i>0;i-=3){
    const t=minute-i+1.5
    const cloud=clamp01(front(t)),rain=rainAt(cloud)
    const daylight=clamp01(Math.sin((t-384)*Math.PI/720)*2.1)
    const wind=clamp01(.51+.31*Math.sin(t*.0204)+.24*Math.sin(t*.0527)+rain*.29)
    const evaporation=.0044+.0038*wind+.010*daylight*(1-.79*cloud)
    // Filling slows as the surface saturates. Sun, dry air and wind
    // evaporate the remaining film during breaks in the rain.
    const add=rain*.32*Math.min(1,(273-i)/36)
    const rate=add+evaporation
    const balance=add/rate
    wet+=(balance-wet)*(1-Math.exp(-rate*3))
  }
  if(recent.size>=32)recent.delete(recent.keys().next().value)
  recent.set(minute,wet)
  return wet
}

export function forecast(minutes,day=0){
  const t=minutes+day*1440
  const whole=Math.floor(t),phase=t-whole
  const cloud=clamp01(front(t)),rain=rainAt(cloud)
  const wet=pavement(whole)*(1-phase)+pavement(whole+1)*phase
  const wind=clamp01(.51+.31*Math.sin(t*.0204)+.24*Math.sin(t*.0527)+rain*.29)
  return {cloud,rain,wet,wind,label:rain>.26?'Дождь':cloud>.46?'Пасмурно':'С прояснениями'}
}

// Rainfall influences visibility straight away. Standing water still
// affects braking when the wipers have stopped and the sky is clearing.
export function roadWetness(life){
  return clamp01(Math.max(life.rain||0,.48*(life.roadWater||0)))
}
