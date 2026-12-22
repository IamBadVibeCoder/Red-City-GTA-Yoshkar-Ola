import {frontage,movePoint} from './branches.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'

// Both addresses have a separate low public wing and a west-facing
// entrance into the residential tower. In older saves the school and
// hardware shop occupied precisely those two west-facing entrances.
export const earlierTowers50=[
  [2114,[2381.337,67.192,'Галактика','hardware']],
  [2115,[2317.423,43.464,'Синяя птица','school']]
]
const street='улица Воинов-Интернационалистов, '
const homes=[
  [29761,street+'19',17,2,[[34,4.67,null]]],
  [29762,street+'21',17,2,[[37,3.35,null]]]
]
export const towerWings50=[[21,2.51],[24,7.77]]

export function twinTowers50(w){
  if(!w.sites.kirova50||w.sites.towers50)return
  const plans=[]
  for(const [k,[id,[x,z,name,type]]]of earlierTowers50.entries()){
    const b=w.buildings[homes[k][0]],d=w.doors[id]
    if(b?.volumes?.length!==2||b.doors.length!==1||d.b!==b||b.porches.length||
       d.x!==x||d.z!==z||d.tenants.length!==1||d.tenants[0].name!==name||d.tenants[0].type!==type)return
    const [low,tower]=b.volumes
    if(low.levels!==1||low.doors.length||tower.levels!==17||tower.doors[0]!==d||
       !low.outerWall.includes(towerWings50[k][0])||!tower.outerWall.includes(homes[k][4][0][0]))return
    const p=frontage(w,b,...towerWings50[k])
    if(!p)return
    plans.push({b,d,p,low,tower})
  }
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:homes},'towers50')
  if(w.doors.length!==first+plans.length)return
  for(const [k,{b,d,p,low,tower}]of plans.entries()){
    const {x,z,nx,nz}=p,home=w.doors[first+k]
    movePoint(w.layers.doors,d,{x,z,nx,nz,estimated:true})
    if(k===0){
      b.otherAddress=street+'19А'
      d.annexAddress=d.tenants[0].addr=b.otherAddress
    }
    low.doors.push(d)
    low.towerAnnex50=true
    tower.doors[0]=home
    tower.porches.push(home.porch)
    tower.suburbHome=b.suburbHome
    tower.structure=b.structure??='panel'
  }
  w.sites.towers50={first,count:plans.length}
}
