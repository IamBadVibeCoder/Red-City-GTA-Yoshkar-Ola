import {bitvyHouses49} from './bitvy-houses49.js'
import homes from './shiryaykovo49.json' with {type:'json'}
import {indexNumberedHomes} from './medvedevo-homes41.js'
import {installWings} from './wings46.js'

// The shop at 91 Lunacharskogo occupies a low wing. The easternmost
// two vertices of the upper part differ from the parent by 10–22 cm.
// Reuse those parent corners and preserve the street and entrance IDs.
function lunacharskogoWing(b,box){
  if(b?.addr!=='улица Луначарского, 91'||b.p.length!==32||b.parts?.length!==2)return
  const p=b.parts[0].p.slice()
  if(p[12]!==638.6||p[13]!==1786.6||p[14]!==626.9||p[15]!==1780.6)return
  p.splice(12,4,...b.p.slice(4,8))
  const adjusted={...b,parts:[{...b.parts[0],p},b.parts[1]]}
  const installed=installWings(adjusted,box,[30210,16.1,606,1789.7,[
    [15.5,[],[-2,-2,-2,-2,0,1,2,3,4,5,6,7,8,9,10,11,-2,-2]],
    [3.1,[],[15,-1,-1,-1,-1,-1,-1,12,13,14]]
  ]])
  if(installed){
    b.volumes=adjusted.volumes
    b.wingHeights=adjusted.wingHeights
  }
}

export function shiryaykovo49(w,box){
  if(!w.sites.hillside49||w.sites.shiryaykovo49)return
  const {profiles}=homes,first=w.doors.length
  // Address photos confirm two rows of windows on each. Only one
  // level was mapped for the walk-ups at 5 and 3. The housing
  // register also confirms two storeys and 16 flats at Tsetkin 15.
  if(profiles.some(([id,name])=>w.buildings[id]?.addr!==name))return
  for(const [id]of profiles)if([3027,3019,6257].includes(id)){
    const b=w.buildings[id]
    b.levels=2
    b.h=6.8
  }
  indexNumberedHomes(w,{first,profiles},'shiryaykovo49')
  if(w.doors.length===first)return
  for(const [id]of profiles){
    const b=w.buildings[id]
    if(b.plot)b.plot.home=false
    if(id===6257){
      // A short dog-leg to the existing picket gate keeps the fence
      // intact and leaves the service drive free beyond the gate.
      const d=b.doors.find(d=>d.porch?.stairNo===1)
      if(d)d.measuredWalk={depth:.956,road:w.segments[74678],path:[
        {x:d.x,z:d.z},{x:1124.72,z:1845.88},{x:1124.98,z:1843.77},
        {x:1127.1,z:1844.014},{x:1126.348,z:1849.652}
      ]}
    }
    if(id===3032||id===6257){
      b.surveyedTimber=true
      b.structure='wood'
    }
    b.structure??=(id===321||id===6260)?'panel':'brick'
  }
  lunacharskogoWing(w.buildings[30210],box)
  bitvyHouses49(w,box)
  w.sites.shiryaykovo49={first,count:w.doors.length-first}
}
