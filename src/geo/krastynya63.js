import {edge} from './blocks.js'
import {placeNumberedPorch} from './medvedevo-homes41.js'

// Distances run along the outward face in the original building polygon.
// At 4Б OSM already provides five exact wall points, four numbered. A
// cadastral count of seven is corroborated by the seven address pins.
export const krastynyaEntries=[
  [1148,'улица Яна Крастыня, 4Б',5,3,[
    [13,8.6,null],[1,14.8,2667],[3,8.09,2671],[3,24.92,2669],
    [3,32.81,null],[4,14.3,2670],[6,8.28,2668]]],
  [29704,'улица Яна Крастыня, 4Г',10,3,[
    [2,9.79,null],[2,26.33,6982],[4,18.09,6981],[4,51.78,6980],[4,86.03,6979]]],
  [12774,'улица Яна Крастыня, 6А',5,2,[
    [1,7.1,6073],[1,32.34,6074],[1,54.05,6075],[1,76.87,6076]]],
  [12776,'улица Яна Крастыня, 6В',10,3,[
    [2,13.50,null],[3,5.46,null],[3,16.93,6081],[3,36.22,6082],
    [3,55.96,6083],[3,76.02,6084],[3,104.8,6085]]],
  [1077,'улица Чернякова, 7В',5,2,[
    [3,7.5,4558],[3,32.36,4559],[3,60,4560],[3,85.42,4561]]]
]
function applicable(w,[id,address,levels,,entries]){
  const b=w.buildings[id]
  if(!b||b.addr!==address||b.levels!==levels||b.suburbHome)return false
  return entries.every(([i,u,key],n)=>{
    const wall=edge(b.p,i)
    if(u<1.6||u>wall.length-1.6)return false
    if(key==null)return true
    const d=w.doors[key],p=d?.porch
    if(!p||d.b!==b||d.theme!=='residential'||d.opposite||p.stairNo)return false
    if(id!==1148)return !!p.estimated
    const q=wall.point(u)
    return !p.estimated&&(!p.ref||+p.ref===n+1)&&Math.hypot(p.x-q.x,p.z-q.z)<.012
  })
}
export function krastynya63(w){
  if(!w.sites.druzhby62||w.sites.krastynya63||!krastynyaEntries.every(row=>applicable(w,row)))return
  const first=w.doors.length
  for(const [id,,,steps,entries]of krastynyaEntries){
    const b=w.buildings[id]
    b.suburbHome='krastynya63'
    entries.forEach(([i,u,key],n)=>placeNumberedPorch(w,b,i,u,n+1,key,steps,b.suburbHome))
  }
  w.sites.krastynya63={first,count:w.doors.length-first}
}
