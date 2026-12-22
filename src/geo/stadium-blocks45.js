import {frontage,movePoint} from './branches.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'
import {sections} from './edge-homes43.js'
import survey from './stadium-blocks45.json' with {type:'json'}

// The driving school sign is above the walk-through. Its door faces
// the yard, in the south wing of the same address, not stairwell 6.
const locations=[
  [1314,10497,10498,1,26.2,[-1115.679,-616.356,'Форсаж-К','car_parts']],
  [792,3409,3409,0,31.23,[-1018.284,-467.912,'Атлант','sports_centre']],
  [601,1249,1249,0,40.5,[-1027.581,-571.814,'Ozon','outpost']],
  [612,1268,1268,1,35.08,[-910.844,-533.169,'Кот и пёс','veterinary']],
  [411,794,19282,3,3.29,[-568.998,-748.361,'Прованс','hairdresser']]
]
export const earlierStadiumShops=locations.map(([id,,,,,before])=>[id,before])
function alignShops(w,contains){
  for(const [id,host,next,i,u,[ox,oz,name,type]] of locations){
    const d=w.doors[id],b=w.buildings[next],t=d?.tenants?.[0]
    if(!b||d?.b!==w.buildings[host]||b.addr!==d.b.addr||
       t?.name!==name||t.type!==type||d.tenants.length!==1||Math.hypot(d.x-ox,d.z-oz)>.004)continue
    const p=frontage(w,b,i,u)
    if(!p)continue
    const {x,z,nx,nz}=p,X=+(x-nx*2.35).toFixed(3),Z=+(z-nz*2.35).toFixed(3)
    if(!contains(X,Z,b))continue
    if(b!==d.b){
      d.b.doors.splice(d.b.doors.indexOf(d),1)
      b.doors.push(d)
    }
    movePoint(w.layers.doors,d,{x,z,nx,nz,b,estimated:true})
    movePoint(w.layers.pois,t,{x:X,z:Z,building:b.id,estimated:true,savedTill:[t.x,t.z,t.name].join('|')})
    // 612 is retained for compatibility. The current directory doesn't
    // verify its tenant; use a clear commercial bay away from a stair.
    if(id===612)t.unverifiedLocation=true
    if(id===1314)Object.assign(t,{type:'driving_school',branchHours:'Mo-Fr 09:00-20:00',addr:'Ленинский проспект, 68'})
  }
}

export function stadiumBlocks(w,contains,box){
  if(w.doors.length!==survey.first)return
  // Two attached wings have no separate street address in the source.
  const extensions=[[19282,794,-585.6],[8010,3267,-1319.7]]
  if(extensions.some(([id,main,x])=>w.buildings[id]?.p[0]!==x||w.buildings[id].addr||
    w.buildings[main]?.addr!==survey.profiles.find(row=>row[0]===id)?.[1]))return
  // 16В has one residential entrance, confirmed independently by the
  // register and the courtyard pin. Keep 5922 as the first missing
  // entrance at No. 18. An old indoor save at its prior coordinates
  // must still open at No. 16В, regardless of the new door label.
  const a=w.buildings[10537],b=w.buildings[226],d=w.doors[5922],lobby=w.doors[5921]
  if(d?.b!==a||lobby?.b!==a||a?.surveyedPorches!==1||!d.porch?.estimated||
    d.tenants.length||a.addr!=='улица Машиностроителей, 16В'||b?.addr!=='улица Машиностроителей, 18')return
  const doors=a.doors,porches=a.porches
  a.doors=doors.filter(x=>x!==d)
  a.porches=porches.filter(x=>x!==d.porch)
  d.b=b
  for(const [id,main] of extensions)w.buildings[id].addr=w.buildings[main].addr
  indexNumberedHomes(w,survey,'stadium45')
  if(a.suburbHome!=='stadium45'){
    for(const [id] of extensions)delete w.buildings[id].addr
    a.doors=doors
    a.porches=porches
    d.b=a
    return
  }
  b.doors.push(d)
  b.porches.push(d.porch)
  b.porches.sort((a,b)=>a.stairNo-b.stairNo)
  d.previousLobby=lobby.id
  for(const [id] of survey.profiles){
    const b=w.buildings[id]
    b.surveyedPorches??=b.porches.length
    b.type='apartments'
    if(id===1197)for(const d of b.doors)if(d.porch)d.label='Общежитие №'+d.porch.stairNo+' МарГУ'
  }
  alignShops(w,contains)
  // Sverdlova 32 has a low retail wing wrapping the base of a tower.
  // Use the two OSM outlines for the roof and the camera obstruction.
  const corner=w.buildings[30188]
  if(corner?.parts?.length===2&&corner.parts[0].h===27.9&&corner.parts[1].h===3.1){
    sections(corner,box,contains)
    for(const part of corner.volumes)part.suburbHome='stadium45'
  }
}

// Northern court of Pobedy 12–14. The former service road ran across
// all eight front steps. Keep the four nodes shared by both driveways,
// the cross alley and the terminating footpath.
const bends=[
  // Inside corner of Leninskiy 64Б, opposite the unnumbered grass paths.
  [-1011.3,-477.7,-1012.3,-479.04,[4149,4,5052,0]],
  [-997.5,-487.7,-1000.19,-487.69,[4149,6]],
  [-1014.1,-509.2,-1015.53,-508.06,[4149,8,15622,2]],
  [-1039.1,-457,-1039.98,-458.2,[5052,2,15624,4]],
  [-911.7,-540.2,-913.35,-540.8,[2082,2,15643,2]],
  [-920.8,-517.2,-921.83,-517.55,[2082,4]],
  [-611.5,-552.7,-610.68,-554.96,[13514,2]],
  [-675.5,-576.6,-674.41,-579.54,[13514,4,1695,0,1699,4]],
  [-689.4,-581.8,-688.31,-584.77,[13514,6,1698,10]],
  // The foot link to Ryabinina 9 runs between two end walls. Keep
  // both intersections on one continuous line beside the pavement.
  [-758.7,-607.6,-760.73,-604.83,[13528,2,14494,2]],
  [-735.8,-599.1,-734.87,-600.76,[13514,8,13522,0,13528,0]]
]
export function stadiumDrives(w){
  if(w.buildings[292]?.addr!=='бульвар Победы, 14')return
  const queue=[]
  for(const [x,z,X,Z,refs] of bends)for(let k=0;k<refs.length;k+=2){
    const road=w.roads[refs[k]],i=refs[k+1]
    if(road?.p[i]!==x||road.p[i+1]!==z)return
    queue.push({road,i,X,Z})
  }
  for(const {road,i,X,Z} of queue){
    road.p=road.p.slice()
    road.p[i]=X
    road.p[i+1]=Z
  }
}
