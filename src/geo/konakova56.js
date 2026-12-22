import {indexNumberedHomes} from './medvedevo-homes41.js'
import {installWings} from './wings46.js'

const name='Первомайская улица, 79'
// The two shells share one stair sequence. The anchor for no. 9 is
// inside the tower, facing the courtyard at the bend in the block.
export const konakovaProfiles=[
  [29886,name,5,3,[
    [5,2.64,null],[5,16.58,7112],[5,31.22,7113],[5,45.35,null],[5,61.03,7114]]],
  [29885,name,9,3,[
    [1,4.66,null],[1,20.53,7110],[1,33.43,7111],[3,2.981,null,4],[6,5.54,null],[6,18.27,null]],6],
  [5182,'улица Конакова, 62',9,2,[[2,4.43,null]]],
  [5122,'улица Конакова, 62',9,2,[[2,1.67,null]],2]
]

// A five-storey wing continues from the first footprint to the tower,
// passing over the driveway. The upper floor's traced footprint fixes
// both reveals of the arch. Do not change the through road or its joins.
export function konakova56(w,box){
  if(!w.sites.eastHomes55||w.sites.konakova56)return
  const south=w.buildings[29886],corner=w.buildings[29885],first=w.doors.length
  if(south?.addr!==name||corner?.addr!==name||south.p.length!==12||corner.p.length!==52||
    south.parts?.[0]?.h!==15.5||corner.volumes||corner.parts?.length!==4||corner.spans?.length!==1)return
  const [tower,east,shop,bridge]=corner.parts
  if(tower.h!==27.9||east.h!==15.5||shop.h!==3.1||bridge.base!==3.1||bridge.h!==15.5)return
  const low=bridge.p
  const sp=[low[0],low[1],(low[0]+low[6])/2,(low[1]+low[7])/2,...south.p.slice(4)]
  const cp=[...corner.p.slice(0,-4),low[4],low[5],(low[4]+low[2])/2,(low[5]+low[3])/2]
  const west={p:[...cp.slice(0,6),...tower.p.slice(2,4),...cp.slice(-6)],h:15.5,base:0}
  const split={...corner,p:cp,parts:[tower,east,shop,west],spans:[],doors:[],porches:[]}
  const rule=[corner.id,corner.h,cp[0],cp[1],[
    [27.9,[],[-4,-4,2,3,4,5,-2,-3,-3,-3,-3,-3,-3,-3]],
    [15.5,[],[7,8,-3,-1,6]],
    [3.1,[],[-4,-1,-1,-1,-1,-1,-1,-1,-1,-2,9,10,11,12,13,14,15,16,17,18,19,20,21,22]],
    [15.5,[],[0,1,-1,-3,23,24,25]]
  ]]
  if(!installWings(split,box,rule))return
  const original=[south.p,corner.p,south.levels]
  south.p=sp
  south.levels=5
  corner.p=cp
  indexNumberedHomes(w,{first,profiles:konakovaProfiles},'konakova56')
  if(w.doors.length===first){
    [south.p,corner.p,south.levels]=original
    return
  }
  const brick={structure:'brick',material:'brick',year:1981,color:'#e6decb',roofShape:'flat'}
  Object.assign(south,box(sp),brick,{h:16,pervoSide:'south'})
  Object.assign(corner,box(cp),brick,{volumes:split.volumes,wingHeights:split.wingHeights})
  Object.assign(corner.spans[0],box(low),{p:low,h:16,silicateBridge:true})
  const names=['tower','east','shop','west']
  for(const [j,v]of corner.volumes.entries()){
    const doors=corner.doors.filter(d=>v.outerWall.includes(d.porch.i))
    Object.assign(v,brick,{pervoSide:names[j],pervoSpan:corner.spans[0],suburbHome:'konakova56',doors,porches:doors.map(d=>d.porch)})
  }
  for(const id of [5182,5122]){
    const b=w.buildings[id]
    Object.assign(b,{type:'apartments',year:2021,konakovaTower:true,color:'#e6ca82',roofShape:'flat'})
  }
  w.sites.konakova56={first,count:w.doors.length-first}
}
