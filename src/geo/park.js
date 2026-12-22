import {gateCourt} from './park-gate.js'

// The cenotaph and the commemorative star define the centre line of the park.
const east=98.6,south=35.6,len=Math.hypot(east,south)
export const avenue={x:-166.3,z:-342.8,c:east/len,s:south/len,angle:Math.atan2(south,east),len}
export const treeOfLife={x:69.1,z:-256,angle:avenue.angle-Math.PI/2}
export function parkPoint(u,d){
  const {x,z,c,s}=avenue
  return {x:x+u*c-d*s,z:z+u*s+d*c}
}
export const spruceRows=[]
for(const side of [-1,1]){
  const row=[[-.64,10.22,15.4],[8.52,10.88,12.85]]
  for(let i=0;i<6;i++)row.push([37.06+6.01*i,10.61,i===1?15.7:13.9])
  for(const [u,d,h] of row){
    const phi=(side+u)*3.11
    spruceRows.push({...parkPoint(u,d*side),h:h+.87*Math.sin(phi),angle:phi%(Math.PI*2)})
  }
}
export function avenueClearance(x,z,r){
  if(gateCourt(x,z,r))return true
  if(x< -227||x>198||z< -413||z> -182)return false
  const dx=x-avenue.x,dz=z-avenue.z
  const u=dx*avenue.c+dz*avenue.s,v=dz*avenue.c-dx*avenue.s
  if(u< -42-r||u>333+r)return false
  if(u<41+r)return Math.abs(v)<37+r
  if(u<83+r)return Math.abs(v)<15+r
  if(u<128+r)return Math.abs(v)<51+r
  if(u<169+r)return Math.abs(v)<8+r
  if(u>239-r&&u<263+r&&Math.abs(v)<12.4+r)return true
  return Math.abs(v-(u-168)*.027)<7.46+r
}

// Both side walls follow measured OSM bend points. They leave the side axis
// open from the star with a paved threshold just inside each approach.
export const memoryWalls=[
  [[92.7,28.3],[95.6,35.8],[102.3,41.3],[107.7,41.1],[114.8,36.1],[117.9,28.1]],
  [[92.4,-33.8],[95.5,-41.7],[102.5,-46.7],[107.9,-46.9],[114.6,-41.5],[117.5,-33.7]]
]
export const displays=[[35.7,-31.8,true],[35.2,31.6,false]]
export const plaques=[],bollards=[],lanterns=[],seating=[]
for(const side of [-1,1]){
  for(let i=0;i<10;i++)plaques.push([37.7+3.362*i,side*6.58])
  for(const d of [-1,1])bollards.push([avenue.len+side*7.14,d*1.42,avenue.len+side*7.14,d*5.45])
  for(const u of [16.3,34.77,52.8,70.1,85.93,124.44,144.6,169.6,195.6,222.4,242.12,260.99,283.2,307.4])
    lanterns.push([u,(u>168?(u-168)*.027:0)+side*(u>165?6.26:7.13)])
  for(const x of [98.26,111.42])for(const d of [16.13,26.8])lanterns.push([x,side*d])
  for(const u of [15.2,44.4,60.9])lanterns.push([u,side*22.2-.34])
  for(const u of [148,154,176,183,193,210.4,218.8,226.1,232.42,237.5,265,270,278,289,301.4,309.96]){
    const v=(u>168?(u-168)*.027:0)+side*(u>165?6.21:6.43)
    seating.push({...parkPoint(u,v),angle:avenue.angle+(u>168?.027:0)+(side>0?Math.PI:0)})
  }
}
export function centralPark(world){
  if(!world.sites.wheel||!world.pois.some(o=>o.name==='Монумент воинской славы'))return
  world.sites.centralPark=true
  const post=(p,r,top)=>{
    const {x,z}=p
    world.layers.fixed.insert({x,z,r,top,park:true},x,z,x,z,5+r)
  }
  function line(u,d,x,v,r,top){
    const a=parkPoint(u,d),b=parkPoint(x,v)
    const len=Math.hypot(u-x,d-v)
    const s={a,b,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
    world.layers.fixed.insert({s,r,top,park:true},a.x,a.z,b.x,b.z,5+r)
  }
  post(avenue,1.43,.61)
  line(-.13,0,.13,0,.74,25.9)
  post(treeOfLife,1.72,1.02)
  post(treeOfLife,1.06,3.54)
  post(treeOfLife,.22,4.85)
  post(parkPoint(avenue.len,0),1.72,.31)
  post(parkPoint(avenue.len,0),.44,.55)
  for(const k of [-1,1])for(let i=0;i<3;i++)post(parkPoint(250.91+23.74+i*5.38,1.72-k*6.37),.633,.69)
  for(const [u,d] of lanterns)post(parkPoint(u,d),.124,3.62)
  for(const [u,d] of plaques)line(u-.56,d,u+.56,d,.415,.78)
  for(const [u,d] of displays)line(u-2.16,d,u+2.16,d,1.68,2.44)
  for(const [u,d,x,v] of bollards)line(u,d,x,v,.064,.75)
  for(const ring of memoryWalls){
    for(let i=0;i<ring.length-1;i++)line(...ring[i],...ring[i+1],.536,i===2?3.58:2.87)
  }
  for(const bench of seating){
    if(world.structural(bench.x,bench.z,.97))continue
    world.benches.push(bench)
    world.layers.benches.insert(bench,bench.x,bench.z)
  }
}
