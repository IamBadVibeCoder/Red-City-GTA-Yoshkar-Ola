import {indexNumberedHomes} from './medvedevo-homes41.js'

// Surveyed court fronts. Units are metres along each OSM outline, in
// ascending stairwell number. A null slot is a new door, never a new house.
// The short recessed walls on Uraeva/51Г leave room for the porch jambs.
export const cityEntries={
  first:8191,
  profiles:[
    [511,'улица Павленко, 3',5,2,[[2,16.47,2625],[2,33.7,null],[2,49.2,null],[2,66.5,null]]],
    [369,'улица Лебедева, 39',5,2,[[0,11.38,3415],[0,27,3414],[0,42,null],[0,56.9,3413]]],
    [725,'Пролетарская улица, 23',5,2,[[0,11.38,null],[0,25.5,null],[0,40.7,null],[0,54.1,null]]],
    [7847,'Пролетарская улица, 25А',5,3,[[0,10.85,null],[0,26.7,null],[0,41.4,null],[0,57.7,null]]],
    [543,'бульвар Чавайна, 20',9,2,[
      [0,5.99,null],[0,32.3,null],[0,58.8,null],[2,9.4,null],[2,34.5,null],
      [4,10.3,3754],[4,35.9,3755],[4,60.7,3756],[6,8.9,null]
    ]],
    [13303,'бульвар Ураева, 8А',9,1,[[4,4.27,6272],[8,3.64,6271],[12,3.41,null],[16,3.41,6270]]],
    [378,'улица Кутрухина, 14',2,2,[[2,14.47,3442],[2,31.2,null]]],
    [10461,'улица Лебедева, 51В',10,2,[[4,2.5,5892],[8,3.4,5891]]],
    [11981,'улица Лебедева, 51Г',10,2,[[4,1.93,5990],[8,1.93,5989]]],
    [552,'улица Кирова, 3Б',10,2,[[5,5.14,3774]]]
  ]
}

export function indexCorrectedEntries(w){
  if(w.doors?.length!==cityEntries.first)return
  // Павленко, 3 had one unnumbered OSM node under the eastern balconies.
  // All four numbered entrances are on the west wall. Only supersede the
  // exact old node in this snapshot. Keep the original in previousPorch
  // so saves and the apartment key continue to refer to the first stair.
  const d=w.doors[2625],p=d?.porch
  if(d?.b?.id!==511||d.b.addr!==cityEntries.profiles[0][1]||d.b.porches?.length!==1||
    d.b.porches[0]!==p||p?.x!==3376.795||p.z!==392.609||p.type!=='yes'||p.ref||
    p.stairNo||p.estimated!=null||d.tenants?.length||d.opposite)return
  p.estimated=true
  indexNumberedHomes(w,cityEntries,'address44')
  if(!d.previousPorch){
    delete p.estimated
    return
  }
  for(const [id] of cityEntries.profiles){
    const b=w.buildings[id]
    if(b.type==='yes')b.type='apartments'
    if(id===725&&!b.structure&&!b.material)b.structure='brick'
  }
}
// The next two groups follow the last residential batch on Michurina.
// Preserve these boundaries when loading a map without the frontier sheet.
export const moreEntries={
  first:8226,
  profiles:[
    [29830,"бульвар Чавайна, 19",9,2,[[1,55.42,null],[1,32.38,null],[1,9.87,null],[7,166.87,7076],[7,145.58,7075],[7,122.74,7074],[7,100.73,null],[7,78.92,7073],[7,55.37,7072],[7,33.56,7071],[7,10.01,7070]]],
    [372,"улица Лебедева, 29",5,2,[[1,12.02,3422],[1,29.26,null],[1,44.85,3423],[1,58.73,3424],[1,73.7,null],[1,87.65,3425],[1,104.34,null],[1,120.4,3426]]],
    [1106,"улица Строителей, 27",5,2,[[2,4.1,null],[2,18.32,null],[2,34.42,null]]],
    [13192,"бульвар Ураева, 10А",10,1,[[4,4.36,6166],[8,4.45,6165]]],
    [6254,"улица Кирова, 15А",10,2,[[14,5.47,5510],[14,20.25,null]]],
    [455,"улица Лебедева, 53",9,2,[[5,8.36,null],[7,10.18,null],[9,11.28,3578],[9,37.48,3579],[9,64.42,3580],[9,86.42,3581]]],
    [3237,"бульвар Ураева, 10",10,2,[[28,3.95,null],[29,10.71,5178],[29,32.85,5179],[29,59.35,5180],[35,5.12,null]]],
    [373,"улица Лебедева, 41",5,2,[[1,12.73,3427],[1,29.41,3428],[1,43.84,null],[1,59.43,3429],[1,72.14,null],[1,90.54,3430]]]
  ]
}
export const passageEntries={
  first:8243,
  profiles:[
    [742,"Пролетарская улица, 19",6,3,[[0,12.23,null],[0,25.65,null],[0,40.29,null],[0,54.42,null]]],
    [7844,"Пролетарская улица, 19А",5,3,[[0,12.52,5680],[0,28.2,5681],[0,43.55,null],[0,58.71,5682]]],
    [743,"Пролетарская улица, 21",5,3,[[0,11.5,4037],[0,25.62,4038],[0,39.75,null],[0,53.68,4039]]],
    [7845,"Пролетарская улица, 21А",5,3,[[0,10.97,5683],[0,26.84,5684],[0,42.19,null],[0,56.32,5685]]],
    [7846,"Пролетарская улица, 23А",5,3,[[0,12.06,5686],[0,28.64,5687],[0,43.28,null],[0,58.44,5688]]],
    [735,"Пролетарская улица, 25",6,3,[[0,10.73,null],[0,24.14,null],[0,37.76,null],[0,52.4,null]]]
  ]
}
export function otherCityEntries(w){
  if(w.doors?.length!==moreEntries.first||!w.buildings)return
  indexNumberedHomes(w,moreEntries,'address44')
  indexNumberedHomes(w,passageEntries,'address44')
  for(const group of [moreEntries,passageEntries])for(const [id] of group.profiles){
    const b=w.buildings[id]
    if(b?.suburbHome!=='address44')continue
    if(b.type==='yes')b.type='apartments'
    if(!b.structure&&!b.material&&(group===passageEntries||id===3237))b.structure='brick'
  }
}
