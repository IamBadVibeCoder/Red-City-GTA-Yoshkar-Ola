import {seatFrame,footLevel} from './seat-frame.js'
import {clamp} from '../life/math.js'
import {importInterior} from './import-shape.js'

// Local to the sprung chassis. Each hip is the centre of the pelvis,
// not the bottom of the mesh. The backrest and steering column on the
// imported designs and trucks have independent positions.
export function layout(data,car,index,mount){
  const [pilot,h,d]=mount
  const rear=index>=2,driver=!index,side=driver||index===3?-1:1
  const imported=importInterior[data.style],van=data.variant===2
  const large=van||data.heavy
  const k=large?.99:rear?.863:.91
  const pos=seatFrame(mount,rear,side,car.model,large,data.heavy,!!imported)
  if(driver&&car.cab)pos.y+=.034
  pos.scale=k
  pos.floor=footLevel(mount,car.model,large)
  pos.legroom=driver?.54:rear?.347:.451
  // The bonneted timber truck has front wheel housings in both footwells.
  // Offset the lower legs towards the transmission tunnel, keeping the
  // steering column and the driver camera on the measured centreline.
  if(car.model==='lorry')pos.pedals=-side*.137
  if(!driver)return pos
  // Keep the outside elbow inside the trim when turning the rim.
  pos.leftElbow=.215
  const turn=-clamp((data.steer||0)*2,-.63,.63)
  if(data.heavy)pos.wheel=[pilot,data.asset.sill+.084,d-.441,.17,-.62,turn]
  else if(van)pos.wheel=[-.421,1.372,-1.787,.145,.49,turn]
  else if(imported)pos.wheel=[pilot,data.spec.sill+.084,d-.443,.152,.52,turn]
  else{
    const z0=data.spec.z0??(car.model==='cross'?-1.053:[-1.12,-1.05,-1.59,-1.15][data.variant])
    pos.wheel=[-.363,data.detailed.userData.sill+.137,Math.max(-.586,z0+.562),.152,.536,turn]
  }
  return pos
}
