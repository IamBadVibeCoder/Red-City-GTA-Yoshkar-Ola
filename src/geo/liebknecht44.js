import {indexNumberedHomes} from './medvedevo-homes41.js'
import survey from './liebknecht44.json' with {type:'json'}
import near from './michurina44.json' with {type:'json'}

function apply(w,group){
  indexNumberedHomes(w,group,'liebknecht44')
  for(const [id] of group.profiles){
    const b=w.buildings[id]
    if(b?.suburbHome!=='liebknecht44')continue
    b.type='apartments'
    b.surveyedPorches??=b.porches.length
  }
}

// Карла Либкнехта, 69А. One central entrance serves all 154 flats.
// Its two old side doors were estimates. Retain the array slots with
// verified entrances 1 and 4 at No. 71. A previous indoor snapshot at
// either earlier location belongs to 69А regardless of today's labels.
export function liebknechtCourts(w){
  if(w.doors.length!==survey.first)return
  const a=w.buildings[467],b=w.buildings[468],centre=w.doors[3621]
  const move=[w.doors[3620],w.doors[3622]]
  if(centre?.b!==a||a?.addr!=='улица Карла Либкнехта, 69А'||b?.addr!=='улица Карла Либкнехта, 71'||
     move.some(d=>d?.b!==a||!d.porch?.estimated||d.tenants.length))return
  const original=a.doors,porches=a.porches
  a.doors=original.filter(d=>!move.includes(d))
  a.porches=porches.filter(p=>!move.some(d=>d.porch===p))
  for(const d of move)d.b=b
  apply(w,survey)
  if(a.suburbHome!=='liebknecht44'){
    for(const d of move)d.b=a
    a.doors=original
    a.porches=porches
    return
  }
  for(const d of move){
    b.doors.push(d)
    b.porches.push(d.porch)
    d.previousLobby=centre.id
  }
  b.porches.sort((a,b)=>a.stairNo-b.stairNo)
}
export function nearbyCourts(w){
  if(w.doors.length===near.first)apply(w,near)
}
// The apron follows the court-side walls. Keep all incident links
// attached to the same point and preserve the OSM road and segment IDs.
const junctions=[
  [3389,-274.5,3391.1,-276.42,[1230,2,4207,16]],
  [3374.8,-290.2,3377.11,-292.34,[1230,4,18317,0]],
  [3319,-352,3320.98,-353.8,[1230,6,18308,2]],
  [3294.9,-318,3296.07,-319.06,[1231,2,18334,0]],
  [3358.5,-247.5,3360.01,-248.88,[1231,4,4207,14]],
  [3610.1,-774.6,3610.18,-776.2,[1599,4,2787,14]],
  [3693.2,-771.2,3693.29,-773.04,[2787,16,18388,0]],
  [3201.8,42.3,3202.18,42.57,[7032,2]],
  [3234.5,59.6,3231.11,59.45,[7032,6]],
  [3214.2,88.5,3212.68,87.38,[4147,4,7032,8]],
  // The drive between Michurina 40 and Pavlenko 60 used to cut the
  // foundation at the west corner. Follow the shared pedestrian node.
  [2928.1,-128.4,2928.98,-129.62,[3381,2,16908,2]],
  [2948.4,-113.7,2949.28,-114.92,[3381,4]],
  [2871.9,41.4,2869.68,39.86,[18229,2]],
  [2851.5,71.1,2849.27,69.55,[18229,4]]
]
export function correctCourtRoads(w){
  if(w.buildings[404]?.addr!=='улица Карла Либкнехта, 98')return
  const queue=[]
  for(const [x,z,X,Z,refs] of junctions)for(let k=0;k<refs.length;k+=2){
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
