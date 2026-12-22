import {edge} from './blocks.js'
import {courtApron} from './court-aprons.js'

const street='улица Героев Сталинградской Битвы'
// Only the surveyed stretches. In particular way 615 continues uphill
// into the signed, marked street. Do not edit the shared road object.
export function nagornyLane(s){
  const {id,a,r}=s
  if(!r.drive||r.bridge)return
  if((id===4816&&a.x===3344.7||id===4815&&a.x===3334.2)&&r.name===street){
    s.r={...r,bareVerge:true,width:6.7}
  }else if(id===11900&&a.x===3344.7&&r.name==='1-й Кирпичный проезд'){
    s.r={...r,bareVerge:true,width:4.66,surface:'earth'}
  }
}

// Frontages along the south-facing street. Roof tones are approximate.
// Cards 80 and 82 use the same camera. Keep the cadastral footprint order.
const moreHomes=[
  [6325,71,1,'wood','#73412e','#786454',2.03,2,1.346,0x34604c],
  [6718,75,1,'wood','#3b8c96','#969c9d',2.49,4,5.55,0x8c644a],
  [6557,77,2,'brick','#eacb9d','#54362d',2.39,2,1.77],
  [6568,79,1,'wood','#664131','#3b704a',2.51,2,1.13,0x644338],
  [6555,80,2,'brick','#944b36','#5c4137',1.879,0,9.495,0x4c372e],
  [6687,82,2,'brick','#d7c78e','#795a42',1.731,4,10.76],
  [6546,84,1,'siding','#beb6a3','#847461',1.67,2,1.28,0x634331],
  [6559,81,1,'brick','#cfaf70','#5a8b36',3.44,4,2.52],
  [6629,85,2,'siding','#d0a669','#603a34',1.78,2,2.26],
  [6646,86,1,'siding','#ddd2ae','#5c5144',2.85,0,1.873,0x58372d],
  [6573,87,2,'brick','#995239','#4f4747',2.76,8,2.1,0x813929],
  [6691,88,1,'wood','#4e9591','#7e7870',2.155,2,5.61,0x697361],
  [6613,92,1,'wood','#775338','#704c3e',2.48,0,4.745],
  [6683,96,1,'siding','#dad6bd','#665245',1.886,2,4.11,0x344a6e]
]
const houses=[
  [1402,78,2,'brick','#984b34','#766b5f',2.1,2,11.3],
  [6644,73,2,'brick','#b55639','#654038',2.16,8,2.1,0x743c2e],
  [6710,83,1,'siding','#e9d39f','#9a9c92',1.67,2,2.03],
  [6661,90,1,'siding','#eae4cf','#394b58',2.78,4,8.48,0x264477]
]
export function nagornyHomes(w){
  if(!w.sites.bitvy51||w.buildings[1402]?.addr!==street+', 78')return
  // Overhead distribution runs on both verges. The street lamps face
  // inward on the west row. The eastern row carries the service pair.
  // Distances are in metres from the south end of each directed link.
  const lower=w.segments[4815],upper=w.segments[4816]
  if(lower.r.bareVerge&&upper.r.bareVerge){
    lower.poleChain=[[14,-4.69,-1],[49.1,-4.71,-2],[82.4,-4.68,-3],[26,5.04,1],[57.5,4.96,2],[90.8,5.02,3]]
    upper.poleChain=[[15.8,-4.93,-4],[46.9,-4.79,-5],[79.4,-4.83,-6],[114.3,-4.87,-7],[149.5,-4.8,-8],
      [6.8,5.52,4],[37.4,5.05,5],[64.1,5.05,6],[99.7,5.01,7],[132.7,5.19,8],[158,5.04,9]]
    for(const s of [upper,lower])s.vergePoles=new Map(s.poleChain.map(([at,,key])=>[at,key]))
  }
  const homes=[],southern=[]
  for(const [id,no,levels,material,color,roof,cottageRise,index,u,fence]of [...houses,...moreHomes]){
    const b=w.buildings[id]
    if(b?.addr!==street+', '+no||b.parts||b.doors.length||b.volumes||b.year||b.structure)continue
    Object.assign(b,{type:'house',levels,h:levels===2?6.48:3.58,material,color,roof,cottageRise,
      roofShape:no===83?'hipped':'gabled',bitvy51:true})
    const e=edge(b.p,index)
    b.bitvyNumber={...e.point(u),nx:e.nx,nz:e.nz}
    if(fence&&b.plot){
      const {x,z,angle}=b.plot
      for(const p of w.layers.plotFence.around(x,z,11)){
        if(!p.origin&&p.angle===angle&&Math.hypot(p.x-x,p.z-z)<11){
          p.color=fence
          p.finish=1
        }
      }
    }
    if(no===73)b.ridgeEdge=8
    if([71,75,88,96].includes(no))b.roofShape='hipped'
    if(no===81)b.ridgeEdge=3
    if(no===82)b.ridgeEdge=4
    if(no===86)b.ridgeEdge=1
    if(no===77)b.ridgeEdge=1
    if(no===85)b.ridgeEdge=1
    if(no===87&&b.plot)b.plot.home=true
    if(no===80){
      courtApron(w,{p:[3349.38,1674.36,3350.74,1663.68,3358.15,1664.75,3356.84,1674.01],access:false})
    }
    if(no===85){
      courtApron(w,{p:[3355.8,1796.8,3348.23,1796.04,3348.7,1792.49,3356.27,1793.24],access:false})
      for(const p of w.layers.plotFence.around(3351,1805,14)){
        if(p.origin===3&&p.x>3349&&p.z>=1798&&p.z<=1816){
          p.color=0x66323a
          p.finish=1
        }
      }
    }
    if(no===78){
      courtApron(w,{p:[3352.02,1635.86,3353.32,1630.41,3364.37,1630.24,3363.64,1635.82],access:false})
    }
    if(houses.some(row=>row[0]===id))homes.push(id)
    else southern.push(id)
  }
  // A low blue street fence with a gap in line with the front garden
  // path. The default return at no. 96 is on the recessed garage wall.
  if(southern.includes(6683)){
    for(const [a,b,c,d,n] of [[3330.55,1823.11,3329.38,1831.25,4],[3328.86,1835.07,3327.32,1846.97,5]]){
      const angle=Math.atan2(d-b,c-a),width=Math.hypot(c-a,d-b)/n
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,x=a+(c-a)*t,z=b+(d-b)*t
        const part={x,z,angle,width,kind:'picket',h:1.41,finish:1,color:0x264372,house:6683}
        w.layers.plotFence.insert(part,x,z,x,z,2.6)
      }
    }
  }
  // The return of the fence around no. 83 is visible from both sides of
  // the dirt lane. Keep the corner clear for the turn from Bitvy.
  if(homes.includes(6710)){
    for(const [a,b,c,d,n] of [[3353.45,1778.43,3352.23,1785.6,3],[3352.23,1785.6,3359.1,1786.83,3]]){
      const angle=Math.atan2(d-b,c-a),width=Math.hypot(c-a,d-b)/n
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,x=a+(c-a)*t,z=b+(d-b)*t
        const part={x,z,angle,width,kind:'picket',h:1.53,finish:1,color:0x703732,house:6710}
        w.layers.plotFence.insert(part,x,z,x,z,2.6)
      }
    }
  }
  w.sites.nagorny51=homes
  w.sites.nagorny52=southern
}
