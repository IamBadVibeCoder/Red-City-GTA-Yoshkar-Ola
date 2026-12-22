import {ruemField,schoolPitch,schoolHardCourt} from './school70.js'
import {arena} from './druzhba.js'
import {eastNurseryIndex,eastRoof} from './nursery-east44.js'
import {nurseryIndex,shadeGeometry} from './nursery44.js'
import {awning,localFrame} from './civic-square.js'
import {gardenSeat} from './parkway.js'
import {amusements,rideClearance} from './rides.js'
import data from './recreation.json' with {type:'json'}
import {avenueClearance,centralPark} from './park.js'
import {clubForecourt} from './victory-park.js'
import {courtSets,courtDetails,flowerBed,playPad} from './courts42.js'
export {spruceRows} from './park.js'

// Send the same dimensions to collisions, planting and the mesh builder.
export function gamePoint(p,u,d){
  return {x:p.x+p.c*u-p.s*d,z:p.z+p.s*u+p.c*d}
}
export const goalHeight=p=>p.kind==='rink'?1.31:goalHalf(p)>2.66?2.45:2.071
export const goalHalf=p=>Math.max(1.13,Math.min(p.kind==='rink'?1.25:3.66,p.depth*.129))
export const petrovFence=[
  [-21.08,-9.6,-21.08,9.6],[21.08,-9.6,21.08,9.6],
  [-21.08,-9.6,-15.86,-9.6],[-13.24,-9.6,21.08,-9.6],
  [-21.08,9.6,13.24,9.6],[15.86,9.6,21.08,9.6]
]
// Side gates face the footpaths. Along each touchline the gap stays
// at least 2.5 m wide, including on the shorter basketball court.
function enclosure(p){
  const X=p.width*.5+1.57,Z=p.depth*.5+1.01
  const lines=[]
  for(const k of [-1,1]){
    const u=X*.47*k,d=Z*k
    lines.push([k*X,-Z,k*X,Z],[-X,d,u-1.29,d],[u+1.29,d,X,d])
  }
  return lines
}

function register(world,p){
  function post(u,d,r=.097,top=2.3){
    const q=gamePoint(p,u,d)
    const o={...q,r,top,recreation:p.id}
    world.layers.fixed.insert(o,q.x,q.z,q.x,q.z,r+5)
  }
  function line(l,d,h,v,r=.085,top=1.36){
    const a=gamePoint(p,l,d),b=gamePoint(p,h,v)
    const len=Math.hypot(b.x-a.x,b.z-a.z)
    const s={a,b,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
    world.layers.fixed.insert({s,r,top,recreation:p.id},a.x,a.z,b.x,b.z,r+5)
  }
  const X=p.width*.5,Z=p.depth*.5
  if(p.enclosure)for(const edge of p.enclosure)line(...edge,.055,2.72)
  if(p.kind==='petrov')for(const edge of petrovFence)line(...edge,.056,5)
  switch(p.kind){
    case 'petrov':case 'football':case 'field':case 'multi':case 'rink':{
      const R=goalHalf(p),H=goalHeight(p)
      for(const k of [-1,1]){
        for(const z of [-R,R])line(k*X,z,k*(X+.93),z,.067,H+.056)
        line(k*(X+.93),-R,k*(X+.93),R,.054,H*.983)
      }
      break
    }
    case 'basket':case 'court':
      for(const k of [-1,1])post(k*(X+.51),0,.136,3.54)
      break
    case 'volley':case 'tennis':
      for(const k of [-1,1])post(0,k*(Z+.367),.069,p.kind==='tennis'?1.15:2.55)
      if(p.kind==='tennis')line(0,-Z,0,Z,.048,1.02)
      break
    case 'skate':line(-X*.6,0,X*.6,0,.634,.62);break
    case 'swing':case 'nest':
      for(const k of [-1,1])line(k*(X-.11),-.68,k*(X-.11),.68,.083,2.34)
      line(-X+.56,0,X-.56,0,p.kind==='nest'?.38:.216,.6)
      break
    case 'slide':
      line(-1.966,0,2.128,0,.567,1.33)
      post(-.876,0,.693,p.style===5?2.287:2.73)
      break
    case 'tower':post(0,0,.856,2.52);break
    case 'arcLadder':
      for(let j=0;j<6;j++){
        const a=j*Math.PI/6,b=a+Math.PI/6
        line(1.48*Math.cos(a),0,1.48*Math.cos(b),0,.498,1.39*Math.sin((a+b)*.5)+.058)
      }
      break
    case 'climb':
      for(const k of [-1,1]){
        post(k*1.551,-.478,.094)
        post(k*1.551,.478,.094)
      }
      break
    case 'archedShelter':case 'gableShelter':eastRoof(world,p,line,post);break
    case 'shade':shadeGeometry(world,p,line,post);break
    case 'veranda':{
      const frame=localFrame(p.x,p.z,p.ang)
      for(const k of [-1,1]){
        line(k*(X-.073),-Z+.052,k*(X-.073),Z-.052,.075,2.51)
        post(k*1.117,-Z+.091,.055,2.67)
      }
      line(-X,Z-.078,X,Z-.078,.08,2.323)
      line(-X+.31,Z-.46,X-.31,Z-.46,.224,.487)
      // Follow the shallow roof slope, also at the open front edge.
      for(let j=0;j<6;j++){
        const d0=(j/3-1)*(Z+.158),d1=((j+1)/3-1)*(Z+.158)
        awning(world,frame,-X-.154,X+.154,d0,d1,2.547-.079*d1,2.665-.079*d0)
      }
      break
    }
    case 'workout':
      post(-1.57,0,.073,2.45)
      post(0,0,.073,2.45)
      post(1.57,0,.073,2.11)
      break
    case 'yardFrame':{
      const frame=localFrame(p.x,p.z,p.ang)
      for(const k of [-1,1]){
        for(const z of [-Z,0,Z])post(k*X,z,.048,2.181)
        awning(world,frame,k*X-.041,k*X+.041,-Z,Z,2.132,2.202)
        awning(world,frame,-X,X,k*Z-.041,k*Z+.041,2.132,2.202)
      }
      break
    }
    case 'jump':post(0,0,1.23,1.623);break
    case 'drying':for(const k of [-1,1])post(k*1.7,0,.053,2.18);break
    case 'spinner':post(0,0,1.19,1.034);break
    case 'seesaw':line(-1.38,0,1.38,0,.225,.84);break
  }
}
export function recreationIndex(world,Layer,enable){
  const grid=world.layers.recreation=new Layer()
  const yards=world.layers.playYards=new Layer()
  const list=world.sites.recreation=[]
  const grounds=world.sites.playYards=[]
  if(!enable||world.sourceSha256!==data.source)return
  for(const rows of [data.rows,...courtSets.map(s=>s.rows)])for(const [kind,x,z,ang,width,depth,area,ref,style,fenced] of rows){
    const p={id:list.length,kind,x,z,ang,width,depth,area,ref,style,c:Math.cos(ang),s:Math.sin(ang)}
    if(area===1340&&kind==='football'){p.width=arena.half*2;p.depth=arena.side*2}
    if(p.area===1790)schoolPitch(world,p)
    if(rows===ruemField.rows&&kind==='veranda')p.house=8941
    const C=Math.abs(p.c),S=Math.abs(p.s)
    const dx=(p.width*C+p.depth*S)/2+2,dz=(p.depth*C+p.width*S)/2+2
    grid.insert(p,p.x-dx,p.z-dz,p.x+dx,p.z+dz,kind==='petrov'?25:2)
    list.push(p)
    if(rows!==data.rows)p.court=true
    if(fenced)p.enclosure=enclosure(p)
    if(kind==='swing'&&gardenSeat(ref)&&world.sites.elk)p.garden=true
    else register(world,p)
  }
  courtDetails(world,Layer)
  nurseryIndex(world,register)
  eastNurseryIndex(world,register)
  centralPark(world)
  if(world.sites.centralPark)amusements(world)
  world.trees=world.trees.slice()
  for(const [id,paths,trees,benches] of data.yards){
    const {x,z}=world.areas[id]
    const yard={id,x,z,paths}
    grounds.push(yard)
    yards.insert(yard,x,z)
    for(let i=0;i<trees.length;i+=2){
      const tree={x:trees[i],z:trees[i+1],yard:id}
      // Proletarskaya 40. Keep the same recorded tree on the grass strip
      // between the two play areas, outside the southern parking apron.
      if(id===40&&tree.x===7.08&&tree.z===-1399.75&&world.sites.proBays72){
        tree.x=1.48
        tree.z=-1416.16
      }
      if(rideClearance(tree.x,tree.z,.43))continue
      world.trees.push(tree)
      world.layers.trees.insert(tree,tree.x,tree.z)
    }
    for(let i=0;i<benches.length;i+=3){
      const bench={x:benches[i],z:benches[i+1],angle:benches[i+2],yard:id}
      world.benches.push(bench)
      world.layers.benches.insert(bench,bench.x,bench.z)
    }
  }
}
export function recreationClearance(w,x,z,r=.41){
  if(schoolHardCourt(w,x,z,r))return true
  if(flowerBed(w,x,z,r)||playPad(w,x,z,r))return true
  if(avenueClearance(x,z,r)||rideClearance(x,z,r)||w.sites.victoryClub&&clubForecourt(x,z,r))return true
  for(const p of w.layers.recreation?.at(x,z)||[]){
    const u=(x-p.x)*p.c+(z-p.z)*p.s
    const v=(z-p.z)*p.c-(x-p.x)*p.s
    if(p.kind==='petrov'&&((Math.abs(u)<24+r&&Math.abs(v)<13.7+r)||
      (Math.abs(u-Math.sign(v)*14.55)<1.9+r&&Math.abs(v)<(v<0?30:18.5)+r)))return true
    if(Math.abs(u)<p.width*.5+1.62+r&&Math.abs(v)<p.depth*.5+1.12+r)return true
  }
  return false
}
