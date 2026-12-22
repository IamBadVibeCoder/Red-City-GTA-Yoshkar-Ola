import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'
import {movePoint} from './branches.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'
import {refreshWingDoors} from './wings46.js'

const street='Красноармейская улица, '
const profiles=[
  [29782,street+'42',9,2,[[6,13.54,null]]],
  [29783,street+'40',9,2,[[6,12.99,null]]]
]

// The trading halls face the street. Both residential lobbies are on the
// short return facing the yard. Keep till keys, saved room IDs and POIs.
export function redTowers58(w){
  const first=w.doors.length,a=w.buildings[29782],b=w.buildings[29783]
  if(!w.sites.torg58||a?.volumes?.length!==2||b?.volumes?.length!==2||a.porches.length||
     b.porches.length!==1||b.porches[0].ref!=='1'||b.doors.some(d=>d.porch)||
     w.doors[2128]?.b!==a||w.doors[2129]?.b!==a||w.doors[2128].tenants[0]?.type!=='bank')return
  const old=b.porches[0]
  indexNumberedHomes(w,{first,profiles},'redTowers58')
  if(first===w.doors.length)return
  b.porches.splice(b.porches.indexOf(old),1)
  const wall=edge(a.p,7)
  for(const [id,u] of [[2128,18.67],[2129,37.51]]){
    const d=w.doors[id]
    movePoint(w.layers.doors,d,{...wall.point(u),nx:wall.nx,nz:wall.nz})
  }
  for(const building of [a,b]){
    refreshWingDoors(building)
    for(const q of [building,...building.volumes]){
      Object.assign(q,{year:1975,structure:'brick',redTower58:true})
    }
  }
  w.sites.redTowers58={first,count:2}
}

export function towerLots58(w){
  if(!w.sites.redArmyParking||w.sites.towerLots58||!profiles.every(([id,name])=>w.buildings[id]?.addr===name))return []
  const site=w.sites.towerLots58={first:w.parking.length,count:0,areas:[]}
  const out=[]
  function pad(points,material='stone'){
    const p=points.flatMap(({x,z})=>[x,z])
    site.areas.push(courtApron(w,{p,material,access:false}))
  }
  for(const id of [29782,29783]){
    const b=w.buildings[id],front=edge(b.p,7),side=edge(b.p,6)
    // The light strip under each shop window ends at the path towards the stop.
    pad([front.point(0,-.04),front.point(front.length,-.04),front.point(front.length,5.63),front.point(0,4.173)])
    pad([side.point(2,.03),side.point(side.length,.03),side.point(side.length,3.54),side.point(2,3.54)])
    if(id===29783){
      const rear=edge(b.p,5)
      pad([rear.point(-.35,.03),rear.point(rear.length,.03),rear.point(rear.length,4.718),rear.point(-.35,4.718)])
    }
  }
  for(const [id,u,d,n] of [[81643,8.48,-5.51,3],[9391,12.72,5.53,4]]){
    const s=w.segments[id],angle=Math.atan2(s.dz,s.dx)
    const at=(t,v)=>({x:s.a.x+s.dx*t-s.dz*v,z:s.a.z+s.dz*t+s.dx*v})
    const c=at(u,d),a=n*1.42+.32,side=Math.sign(d)
    out.push([-id,c.x,c.z,angle+(d<0?Math.PI:0),n,true,'unmarked',.82])
    site.count+=n
    pad([at(u-a,1.98*side),at(u+a,1.98*side),at(u+a,d+side*2.844),at(u-a,d+side*2.844)],'tar')
  }
  return out
}
