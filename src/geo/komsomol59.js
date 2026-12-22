import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'
import {movePoint} from './branches.js'
import {installWings} from './wings46.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'
import {entranceFrame,awning,clearanceTools} from './civic-square.js'

// The two fragments of street number 125А belong to one office. The
// three storeys over the passage are still part of the continuous wing.
export function officePassage(data,commonJunction){
  const office=data.buildings?.[10500],pier=data.buildings?.[10501],bridge=office?.spans?.[0]
  if(office?.p[12]!==453.4||pier?.p[4]!==448.1||bridge?.p[2]!==448.1||
    data.roads?.[152]?.p[4]!==452.6)return
  commonJunction(data,[152,8638],427,-799.1,427.31,-799.91)
  commonJunction(data,[152,14829],452.6,-789.8,453.28,-791.77)
  commonJunction(data,[152,3730],459.5,-787.3,460.07,-789.08)
  pier.p.splice(4,4,445.49,-782.62,447.92,-789.61)
  office.p.splice(12,4,456.09,-786.76,453.66,-779.77)
  bridge.p=[...pier.p.slice(6),...pier.p.slice(4,6),...office.p.slice(14,16),...office.p.slice(12,14)]
  bridge.base=6.45
}

export const volkovaProfiles=[
  [7908,'улица Волкова, 105',5,2,[[0,4.48,5715],[2,4.46,5716]]]
]
function onWall(p,i,u){
  const e=edge(p,i)
  return {...e.point(u),nx:e.nx,nz:e.nz,i,u}
}
function move(w,d,i,u){
  movePoint(w.layers.doors,d,onWall(d.b.p,i,u))
}
function depot(w,box){
  const door=w.doors[2345],b=door.b
  const tenant=door.tenants.find(t=>t.type==='fire_station')
  if(!tenant||b.id!==30063||b.parts?.length!==3)return
  // The one-storey side bays have two rows of windows. Their upper
  // lintels sit immediately above the blue garage shutters.
  const p=onWall(b.p,4,13.13)
  const d={...p,b,id:w.doors.length,tenants:[],label:tenant.name,theme:'fire_station',extra:true,
    retailEntry:{door,tenant,p},alternate:door.id,exitLabel:'Восточный выход'}
  const shell={...b,doors:[door,d],parts:b.parts.map((v,j)=>j?{...v,h:5.49}:v)}
  if(!installWings(shell,box,[30063,16.1,391.9,-259.9,[
    [15.5,[3,5,4,5,5,5],[1,-2,-2,5,5,-3,-3]],
    [5.49,[2,5],[4,5,-1,-1,2,3]],
    [5.49,[3,5],[0,-1,-1,5,6,7]]
  ]]))return
  // The mapped point stays on the wall for the mesh, steps and roof
  // checks. As on the nearby children's hospital, interact from the
  // clear landing in front, not the plane of the masonry itself.
  Object.assign(d,edge(b.p,4).point(p.u,.84))
  door.exitLabel='На улицу Волкова'
  door.station59=true
  Object.assign(b,{volumes:shell.volumes,wingHeights:shell.wingHeights,station59:true})
  for(const [j,v]of b.volumes.entries())Object.assign(v,{station59:true,depotSection:j,structure:'concrete',roof:'#73564e'})
  w.doors.push(d)
  w.layers.doors.insert(d,d.x,d.z)
  b.doors.push(d)
  return d
}

export function komsomol59(w,box){
  if(!w.sites.torg58||w.sites.komsomol59||w.doors[432]?.b.id!==810||w.doors[378]?.b.id!==736)return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:volkovaProfiles},'volkova59')
  const firstStair=w.doors[5715],edge105=edge(firstStair.b.p,0),road=w.segments[80072]
  if(firstStair.porch?.stairNo===1&&road?.b.x>400){
    // Leave the entrance square to the wall and turn behind both bays.
    firstStair.measuredWalk={depth:.956,road,path:[
      edge105.point(4.48,.956),edge105.point(4.48,8.94),edge105.point(12.74,9.74)
    ]}
  }
  const dorm=w.doors[432],main=w.doors[378],east=depot(w,box)
  move(w,dorm,3,19.67)
  move(w,main,7,2.83)
  w.sites.komsomol59={first,count:w.doors.length-first,east,dorm,main,aprons:ground59(w)}
  dorm.b.techDorm59=true
  main.b.agro59=true
  w.buildings[10500].agro59=true
  w.buildings[10501].agro59=true
  const {post}=clearanceTools(w)
  const f=entranceFrame(main)
  awning(w,f,-3.18,5.08,.04,3.126,3.308,3.751)
  post(f.at(-2.379,2.231),.361,3.35)
  const porch=entranceFrame(dorm)
  awning(w,porch,-3.298,3.298,0,3.97,3.134,3.384)
}
export function stairs59(w,steps){
  const p=w.sites.komsomol59
  if(!p)return
  steps(p.dorm,1.338,2.31,2.37,.518,4,p.dorm,false)
  if(p.east){
    const west=p.east.retailEntry.door
    steps(west,.919,1.334,1.134,.233,2,west,false)
    steps(p.east.retailEntry.p,.919,1.334,1.134,.233,2,p.east,false)
  }
}

// A generated pair of bays was across the first entrance of Volkova 105.
// Translate only this pair within the same parking apron. Keep the two
// persistent car slots and their orientation.
export function volkovaBays(world,rows){
  if(world.buildings?.[7908]?.p[0]!==399.6)return rows
  const i=rows.findIndex(([id,x,z])=>id===3760&&x===404.825&&z===-281.197)
  if(i<0)return rows
  const result=rows.slice()
  result[i]=[3760,415.04,-307.7,1.9386238,2]
  return result
}

function ground59(w){
  const built=[]
  function apron(id,i,ring,material='tar',kerbs=[]){
    const wall=edge(w.buildings[id].p,i)
    const p=ring.flatMap(([u,d])=>{
      const a=wall.point(u,d)
      return [a.x,a.z]
    })
    built.push(courtApron(w,{p,material,kerbs}))
  }
  apron(30063,1,[[0,0],[30.9,0],[30.87,6.86],[33.84,7.15],[33.92,14.4],[-3.24,14.23],[-3.15,7.05],[.061,6.23]])
  apron(810,3,[[15.68,0],[23.64,0],[23.64,4.52],[21.03,4.52],[21.03,7.22],
    [18.31,7.22],[18.31,4.52],[15.68,4.52]],'stone',[1,3,5,7])
  apron(810,3,[[18.28,8.05],[21.08,8.05],[21.25,18.55],[17.95,18.55]],'tar',[1,3])
  // One connected L-shaped pavement, from the recessed corner to the
  // two adjoining sidewalks. Streets and the office wing share a seam.
  apron(736,1,[[.014,-6.47],[-9.55,-6.56],[-9.53,-26.4],[-17.77,-26.41],[-17.66,10.38],
    [20.84,10.66],[20.86,3.98],[44.91,4.04],[45.11,.03],[.04,.025]],'stone',[2,5,6,7])
  apron(736,6,[[2.03,0],[39.86,0],[39.86,4.34],[2.03,4.38]],'stone',[1,2,3])
  apron(10500,1,[[.04,0],[30.96,0],[30.86,21.921],[.12,21.57]])
  apron(10500,5,[[16.31,1.52],[24.34,1.49],[24.3,-7.33],[24.33,-16.09],[16.27,-16.11]])
  return built
}
