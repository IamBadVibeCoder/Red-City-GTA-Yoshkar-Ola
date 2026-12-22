import {movePoint} from './branches.js'
import {edge} from './blocks.js'
import {installRetail} from './retail47.js'

const evenings='Mo-Th,Su 12:00-01:00; Fr-Sa 12:00-02:00'
const grand=[
  [0,'atmosfera',9,16.68,[['Atmosfera Lounge',evenings,'hookah_lounge']]]
]
const smena=[
  [0,'ketchup',10,21.424,[['Кетчуп','Mo-Th,Su 11:00-23:00; Fr-Sa 11:00-24:00','cafe']]],
  [0,'hookah',10,9.254,[['HookahPlace',evenings,'hookah_lounge']]]
]
export function boulevard67(w,contains){
  const out=[],c=w.buildings[879],d=w.buildings[29876]
  if(!w.sites.bar66||!c?.grand66||!d?.service55||w.sites.boulevard67)return out
  w.sites.boulevard67={first:w.doors.length,earlier:[],doors:[]}
  for(const [b,rows] of [[c,grand],[d,smena]])
    installRetail(w,b,rows,contains,out,'boulevard67',{},[])
  for(const t of out){
    t.streetAccessOnly=true
    t.searchAlias=t.boulevard67==='atmosfera'?'Атмосфера лаунж бар кальянная':
      t.boulevard67==='ketchup'?'Ketchup кафе бургеры кетчуп':'Хука Плейс ХукаПлейс кальянная'
  }
  // At HookahPlace the vestibule opens along the flank towards Ketchup.
  // Leave the service road, and 0.35 m either side of the door line, clear.
  const entrance=w.sites.boulevard67.doors.find(d=>d.boulevard67.key==='hookah')
  if(entrance){
    const {i,u}=entrance.boulevard67,wall=edge(d.p,i),v=.792
    movePoint(w.layers.doors,entrance,{...wall.point(u,v),nx:wall.nz,nz:-wall.nx})
    for(const depth of [.421,1.063]){
      const a=wall.point(u-1.773,depth),b=wall.point(u-.9,depth)
      const s={a,b,len:.873,dx:wall.nz,dz:-wall.nx}
      w.layers.fixed.insert({s,r:.357,top:3.214,boulevard67:true},a.x,a.z,b.x,b.z,4.93)
    }
  }
  const cafe=w.sites.boulevard67.doors.find(d=>d.boulevard67.key==='ketchup')
  if(cafe){
    const wall=edge(d.p,cafe.boulevard67.i)
    for(const delta of [-2.701,-4.071]){
      const {x,z}=wall.point(cafe.boulevard67.u+delta,.415)
      w.layers.fixed.insert({x,z,r:.342,top:.895,boulevard67:true},x,z,x,z,4.82)
    }
  }
  return out
}
