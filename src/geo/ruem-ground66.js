import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'

// Parking is registered before the surveyed doors. Use the same
// outline in both passes without reassigning historical door IDs.
export function ruemOutline({id,p}){
  if(id===29919)return p.map((q,i)=>q+(i%2?-8.82:.84))
  if(id===13272){
    const q=edge(p,3).point(25.98)
    return [-8063.11,305.27,-8062.06,289.48,-8048.8,290.37,...p.slice(6,8),q.x,q.z,-8075.93,304.39]
  }
  if(id===20427)return [...p.slice(0,4),-7929.22,291.84,-7931.92,332.04]
  if(id===10378)return [...p.slice(0,4),-7931.92,332.04,-7932.93,349.83]
  if(id===23088){
    const a=edge(p,2).point(15.06),c=edge(p,3).point(4.47)
    return [...p.slice(0,6),a.x,a.z,c.x,c.z]
  }
  return p
}
export function ruemGround66(w){
  if(!w.sites.remLots65||w.sites.ruemGround66)return []
  const site=w.sites.ruemGround66={first:w.parking.length,count:0,groups:[],pads:[]},out=[]
  const pad=(id,i,material,coords,kerbs,access)=>{
    const e=edge(ruemOutline(w.buildings[id]),i)
    const p=coords.flatMap(([u,d])=>{const a=e.point(u,d);return [a.x,a.z]})
    site.pads.push(courtApron(w,{p,material,kerbs,access}))
  }

  // The north side faces the minibus terminus. Only the return on
  // Pobedy has perpendicular spaces, divided by the milk shop entrance.
  pad(13272,3,'stone',[[0,0],[0,2.23],[27.83,2.23],[27.83,0]])
  pad(13272,3,'tar',[[-3.4,2.23],[-.65,11.27],[27.85,11.27],[31.9,10.26],[31.9,2.23]])
  pad(13272,4,'stone',[[0,0],[.005,1.85],[23.97,1.85],[23.97,0]])
  pad(13272,4,'stone',[[6.98,1.85],[6.98,7.99],[10.61,7.93],[10.61,1.85]],undefined,true)
  const id=17794,s=w.segments[id],angle=Math.atan2(s.dz,s.dx)+Math.PI
  for(const [t,n] of [[18.71,2],[31.75,3]]){
    const d=-6.088
    out.push([-13272,s.a.x+t*s.dx-d*s.dz,s.a.z+t*s.dz+d*s.dx,angle,n,true,'unmarked',.72])
    site.groups.push({house:13272,id,t,d,n})
    site.count+=n
  }

  // Kooperativnaya is a through road. The unmarked gravel shoulder
  // and loading patch are drivable but are not scheduled parking bays.
  pad(20427,2,'stone',[[-.49,0],[-.49,2.111],[40.3,2.111],[40.3,0]])
  pad(20427,2,'grit',[[-.49,2.111],[-1.95,11.353],[40.3,10.848],[40.3,2.111]],[],true)
  pad(23088,2,'stone',[[-.3,0],[-.3,14.33],[6.294,14.31],[8.403,7.84],[7.141,2.562],[6.75,0]],[[1,0,6.1]])
  pad(23088,3,'stone',[[0,0],[-.51,2.211],[5.711,3.54],[6.1,0]])
  pad(23089,2,'tar',[[.69,0],[-.034,5.313],[-3.553,8.48],[-4.241,14.657],[3.624,14.611],[7.226,6.682],[6.847,0]])
  // The aerial view shows a narrow service loop with rounded corners
  // around Rodnichok, independent of the footway from the middle gate.
  const west=edge(ruemOutline(w.buildings[29919]),16)
  const ring=points=>points.flatMap(([u,d])=>{const {x,z}=west.point(u,d);return [x,z]})
  const p=ring([[-24.16,4.73],[-24.16,-43.1],[-19.17,-51.47],[-12.48,-55.47],
    [16,-55.47],[24.33,-51.97],[33.05,-28.73],[33.05,4.64],[31.66,9.43],[27.83,11.818],
    [-18.1,11.818],[-22.392,9.46]])
  const inner=ring([[-20.22,4.47],[-20.22,-42],[-16.41,-48.47],[-11.47,-51.41],
    [15.43,-51.41],[21,-48.773],[29.21,-27.377],[29.21,4.04],[28.673,6.51],[26.878,7.833],
    [-17.711,7.833],[-19.727,6.233]])
  site.pads.push(courtApron(w,{p,holes:[inner],access:false}))
  pad(29919,16,'stone',[[4.293,0],[4.293,7.833],[8.422,7.833],[8.422,0]])
  pad(29919,16,'stone',[[4.063,11.818],[3.628,19.73],[7.881,19.73],[8.11,11.818]])
  return out
}
