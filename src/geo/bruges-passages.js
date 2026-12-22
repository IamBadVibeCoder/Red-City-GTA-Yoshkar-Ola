import {localFrame,entranceFrame,clearanceTools,awning} from './civic-square.js'
import {listedBranches} from './branches.js'

// Direction of each opening uses the actual OSM footway segment. Local
// +u points along the waterfront to the south, +d towards the river.
function portal(id,x,z,dx,dz,r,sill,front,back,top){
  return {id,frame:localFrame(x,z,Math.atan2(-dx,dz)),u:0,r,sill,front,back,top}
}
export const quayGates=[
  portal(49911,1262.7,-118.9,-14.8,-5.5,1.758,3.126,.536,-15.796,14.562),
  portal(49906,1207.7,24.1,-5.8,-2.2,1.294,2.569,.522,-6.196,14.317),
  portal(49908,1171,109.2,-9.6,-3.6,1.197,2.621,.19,-10.282,9.915)
]
// The footway in the opposite row uses its existing OSM cut-out.
export const arcade=portal(60059,1305.4,22.5,-12.2,-4.5,1.103,2.697,.147,-13.079,10.761)
function opening(gateway){
  const {frame:f,r,front,back,top:h,sill:base}=gateway
  const p=[f.at(-r,front),f.at(r,front),f.at(r,back),f.at(-r,back)].flatMap(p=>[p.x,p.z])
  return {p,base,h,gateway}
}
function end(b,i,q,u,d){
  const p=q.frame.at(u,d)
  b.p[2*i]=p.x
  b.p[2*i+1]=p.z
}
// Adjacent ways were split at a nominal footway width of 2.15 m. Move
// only the shared ends of those walls. Keep all path nodes and door IDs.
export function prepareQuayGates(data){
  const houses=data.buildings
  const [north,south,school]=quayGates
  const cafe=houses[23649],wing=houses[23650],hall=houses[23719],endWall=houses[23720]
  const college=houses[23653],side=houses[23655],apartments=houses[23656]
  if(cafe?.p[4]!==1263.1||wing?.p[0]!==1277.1||hall?.p[0]!==1215||endWall?.p[0]!==1213.1||
    !college?.gatewayCollege||college.spans?.length!==2||side?.p[0]!==1182.1||
    !apartments?.addr?.endsWith('Брюгге, 4'))return
  for(const [index,id] of [[4,23649],[5,23650],[6,23651],[7,23652],[8,23719],[9,23656]]){
    const b=houses[id]
    b.quayRow=index
    if(index!==9)b.h=14.136
  }
  end(cafe,2,north,-north.r,-.027)
  end(cafe,3,north,-north.r,north.back)
  if(cafe.parts?.[0]?.p[0]===1277.5){
    end(cafe.parts[0],0,north,-north.r,north.back)
    end(cafe.parts[0],3,north,-north.r,-.027)
  }
  end(wing,0,north,north.r,north.back)
  end(wing,1,north,north.r,.027)
  cafe.spans=[opening(north)]
  end(hall,4,south,-south.r,.016)
  end(hall,5,south,-south.r,-.02)
  end(hall,6,south,-south.r,south.back)
  end(endWall,0,south,south.r,south.back)
  end(endWall,1,south,south.r,.019)
  hall.spans[0]=opening(south)
  endWall.h=14.317
  endWall.quayEnd=south.id
  end(side,2,school,-school.r,.069)
  end(side,3,school,-school.r,-.023)
  end(side,4,school,-school.r,school.back)
  end(college,4,school,school.r,school.back)
  end(college,5,school,school.r,.117)
  college.spans[1]=opening(school)
  side.quayEnd=school.id
  const left=houses[28861],right=houses[28860]
  if(left?.p[4]===1305.8&&right?.p[0]===1317.2&&right.spans?.length===1){
    end(left,2,arcade,-arcade.r,.017)
    end(left,3,arcade,-arcade.r,-.061)
    end(left,4,arcade,-arcade.r,arcade.back)
    end(right,0,arcade,arcade.r,arcade.back)
    end(right,1,arcade,arcade.r,.012)
    right.spans[0]=opening(arcade)
  }
}
export const cafeTables=[-6.546,-11.214,-16.906,-21.574]
export const terraceRuns=[[-23.74,-14.978],[-13.139,-4.389]]
export const byCafe=(x,z)=>x>1257&&x<1268&&z> -129&&z< -118
export function quayIndex(w,contains){
  const d=w.doors[1963]
  if(d?.b.quayRow!==4||d.tenants[0]?.name!=='Простая еда')return
  const {reserve,post,steps,barrier}=clearanceTools(w)
  const f=entranceFrame(d)
  d.noGlass=true
  steps(d,2.264,1.359,9,2.116,4.924)
  awning(w,f,-2.349,2.349,.01,1.626,4.457,4.746)
  reserve(f.at(-25.73,2.489),f.at(2.954,2.489),5.42)
  for(const [a,b] of terraceRuns){
    barrier(f.at(a,4.818),f.at(b,4.818),.074,1.043)
    for(const x of [a,b])barrier(f.at(x,1.353),f.at(x,4.818),.073,1.043)
  }
  for(const x of cafeTables){
    post(f.at(x,3.013),.79,.889)
    post(f.at(x,3.013),.048,3.043)
    for(const k of [-1,1])post(f.at(x+k*1.058,3.013),.277,.967)
  }
  post(f.at(2.475,4.982),.166,1.381)
  for(const q of quayGates){
    reserve(q.frame.at(0,q.back-2),q.frame.at(0,8.429),q.r*2+.72)
    const n=q.id===49911?4:2
    for(let i=0;i<n;i++){
      const p=q.frame.at(0,q.back+(i+.5)*(q.front-q.back)/n)
      w.sites.civicLamps.push({...p,y:q.sill+q.r-.16,shop:true})
    }
  }
  w.sites.quayGates=quayGates
  return listedBranches(w,contains,[['Простая еда','cafe','prostayaeda',[[30091,'Первомайская улица, 115',2359]]]])
}
