import {footwell} from './footwell.js'
import {bucket} from './upholstery.js'
import {domesticEye,seatFrame} from './seat-frame.js'
import {commuters} from './chassis.js'

const rubber=0x171b21

// Keep the exterior furniture on exactly the same steering column and
// seat centres across the original and Blender-built domestic cars.
export function cabinFurniture(b,w,z0,z1,y0,y1,van,za,variant,style){
  // Dashboard and rear shelf are below the sight line of the glass.
  const seat=0x1e2022
  const base=y0+.049
  const eye=domesticEye(variant,style)
  footwell(b,eye,style,w*.89,y0+.024,z0,z1,van)
  b.box(0x1b2022,0,base,z0+.246,w*1.69,.097,.385)
  b.box(0x0d1114,0,y1-.089,za-.052,.24,.071,.036)
  if(!van)b.box(seat,0,base,z1-.216,w*1.72,.092,.361)
  const fabric=style==='retro'?0x58433a:style==='executive'?0x393332:variant===3?0x283045:0x303338
  for(const s of [-1,1]){
    bucket(b,seatFrame(eye,false,s,style,van),fabric,false,van)
    if(!van)bucket(b,seatFrame(eye,true,s,style),fabric,true)
  }
  for(let i=0;i<14;i++){
    const at=(a,r)=>[(van?-.421:-.363)+Math.cos(a)*r,(van?1.372:base+.077)+Math.sin(a)*r*.86,
      (van?-1.787:Math.max(-.586,z0+.562))+Math.sin(a)*r*.495]
    const a=i*Math.PI/7,d=(i+1)*Math.PI/7
    b.quad(rubber,at(a,.168),at(d,.168),at(d,.136),at(a,.136))
  }
}

export function commuterSeats(b,model){
  const s=commuters[model]
  cabinFurniture(b,s.width*.5,s.z0,s.z1,s.sill-.015,s.height-.051,false,s.za,s.variant,model)
}
