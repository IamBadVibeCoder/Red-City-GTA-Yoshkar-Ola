import {edge} from './blocks.js'
import {movePoint} from './branches.js'
import {installRetail} from './retail47.js'

export const cafeCorner69=[
  [0,'bakery',0,7.23,[['Хлебница','07:30-21:00']]],
  [0,'smoking',0,18.33,[['Smoking Shop','10:00-22:00']]],
  [0,'apple',0,20.75,[['Яблоко','10:00-20:00']]]
]
export const flags69=[19.457,22.341]
export function sovetskaya69(w,contains){
  const front=w.doors[2193],b=front?.b
  if(!w.sites.friends68||!b?.friends68||b.id!==29876||w.sites.sovetskaya69)return
  const site=w.sites.sovetskaya69={first:w.doors.length,doors:[],earlier:[]}
  installRetail(w,b,cafeCorner69,contains,[],'sovetskaya69',{2193:[front.x,front.z]},[])
  if(site.doors.length!==3)return
  const e=edge(b.p,0)
  for(const d of site.doors){
    const t=d.tenants[0]
    const point=e.point(d.sovetskaya69.u,-1.543)
    if(!contains(point.x,point.z,b))continue
    const savedTill=t.savedTill??[t.x,t.z,t.tillName??t.name].join('|')
    movePoint(w.layers.pois,t,{...point,estimated:true,addr:b.otherAddress,savedTill})
  }
  for(const u of flags69){
    const p=e.point(u,.86)
    w.layers.fixed.insert({...p,r:.186,top:1.961,sovetskaya69:true},p.x,p.z,p.x,p.z,1.3)
  }
}
