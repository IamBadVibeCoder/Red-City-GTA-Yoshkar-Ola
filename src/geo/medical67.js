import {indexNumberedHomes} from './medvedevo-homes41.js'
import {installRetail} from './retail47.js'
import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'

// Follow the north side of the fenced playground. The former diagonal ran
// straight through the swings, from the end of the car park to Sadovaya.
export const gardenJunctions=[
  [[5163],4614.8,-776.2,4614.8,-788.34],
  [[5163,6578],4588.5,-753.8,4589.8,-789.34]
]

export const yards67=[
  [2366,'Медицинская улица, 7',3,2,[
    [1,7.185,5088],[1,29.817,5087]
  ]],
  [2538,'Медицинская улица, 7А',5,2,[
    [0,5.18,5092],[0,36.653,5091]
  ]],
  [1275,'Медицинская улица, 13А',5,3,[
    [1,3.048,4934],[1,17.938,null],[1,32.289,4933],[1,46.609,4932]
  ]],
  [1281,'Медицинская улица, 9',5,4,[
    [2,6.391,4947],[2,22.93,4948],[2,40.028,null],[2,56.567,4949]
  ]],
  [19241,'Медицинская улица, 11А',5,2,[
    [0,10.338,6556],[0,34.082,6557]
  ]]
]

export const oldOzon67=[[617,[4561.057,-776.721,'Ozon','outpost']]]
const shops=[
  [617,'shelf',0,67.48,[['Ozon','09:00-21:00'],['Сайт покупок','09:00-21:00','outpost']]],
  [0,'kare',1,3.457,[['Каре','Mo-Fr 09:00-18:00; Sa 10:00-16:00; Su off','tailor']]],
  [0,'fasol',0,3.105,[['Фасоль','08:00-23:00','convenience']]]
]
export function medical67(w,contains){
  const out=[],house=w.buildings[1281],kiosk=w.buildings[20320]
  if(!w.sites.medicalLane||!w.sites.medical65||!w.sites.remzavod65||w.sites.medical67)return out
  const site=w.sites.medical67={first:w.doors.length,earlier:[],doors:[]}
  indexNumberedHomes(w,{first:site.first,profiles:yards67},'medical67')
  installRetail(w,house,shops,contains,out,'medical67',Object.fromEntries(oldOzon67),[])
  installRetail(w,kiosk,[[0,'bakery',2,5.02,[['Хлебница','08:00-21:00','bakery']]]],contains,out,'medical67',{},[])
  const grocery=site.doors.find(d=>d.medical67.key==='fasol')?.tenants[0]
  if(grocery)grocery.searchAlias='Авокадо Фасоль'
  // Both columns stood on the centre line of the path. Keep the keys
  // used by destruction saves, moving only their bases onto the verge.
  const west=w.segments[42120]
  if(west?.a.id===31120){
    west.poleChain=[[10,-4.98],[41,-5.34]]
    west.poleKeys={10:'lamp_45935_-7792',41:'lamp_45924_-7482'}
  }
  const path=(b,i,u,width,depth,material='tar')=>{
    const f=edge(b.p,i)
    const p=[[-1,0],[1,0],[1,depth],[-1,depth]].flatMap(([s,d])=>{
      const v=f.point(u+s*width*.5,d)
      return [v.x,v.z]
    })
    courtApron(w,{p,material,access:false})
  }
  path(house,0,8.107,16.3,4.379,'stone')
  path(house,0,66.1,12.312,5.762)
  path(house,1,6.115,12.77,4.176)
  path(kiosk,2,5.429,11.76,6.676)
  // Access to the bakery and two paved edges around the playground.
  for(const p of [
    [4592.86,-782.95,4594.16,-782.86,4593.22,-744.17,4591.64,-744.21],
    [4592.83,-785.93,4613.43,-785.06,4613.33,-783.44,4592.74,-784.32],
    [4611.31,-783.39,4612.83,-783.29,4611.94,-745.61,4610.34,-745.68],
    [4590.38,-736.15,4604.69,-735.74,4604.52,-730.26,4590.16,-730.69]
  ])courtApron(w,{p,material:'stone',access:false})
  return out
}
export function gardenSteps67(w,steps){
  for(const d of w.sites.medical67?.doors||[]){
    const key=d.medical67.key
    if(key==='kare')steps(d,1.281,2.638,1.077,.654,4,d,true)
    if(key==='shelf')steps(d,1.614,2.792,2.164,.565,4,d,true)
    if(key==='fasol')steps(d,.826,1.085,1.151,.113,1,d,false)
  }
}
