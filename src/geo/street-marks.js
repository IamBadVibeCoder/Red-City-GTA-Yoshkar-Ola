import survey from './street-marks.json' with {type:'json'}

// OSM tags are indexed by the original road and crossing arrays. Appended
// streets, custom maps and practice courses retain their default layout.
const cache=new WeakMap()
function lookup(w){
  if(w.sourceSha256!==survey.source)return
  let tags=cache.get(w)
  if(!tags){
    tags=new WeakMap()
    for(const id in survey.sections)if(w.roads[id])tags.set(w.roads[id],survey.sections[id])
    for(let i=0;i<survey.crossings.length;i++)if(w.crossings[i])tags.set(w.crossings[i],survey.crossings[i])
    cache.set(w,tags)
  }
  return tags
}
const unpainted=[0,0,4],verge=[0,0,7]
export const streetMarks=(w,r)=>r.bareVerge?verge:r.unmarked?unpainted:lookup(w)?.get(r)
export const crossingMark=(w,c)=>lookup(w)?.get(c)??'a'
export const missingWalk=(w,r,side)=>!!(streetMarks(w,r)?.[2]&(side<0?1:2))

// The station crossing is painted wider than the typical city crossing.
export function crossingHalf(r){
  return r.name==='улица Яналова'?2.16:2
}
export const mainStreet=s=>s.r.drive&&s.r.width>4.5&&!s.r.bridge&&s.r.type!=='service'

// Avoid projecting markings from a path in a median onto the next parallel
// carriageway. Keep crossings directly on mapped service roads.
const projections=new WeakMap()
export function crossingRoad(w,c){
  if(projections.has(c))return projections.get(c)
  const drive=w.nearest(c.x,c.z,4.2)
  const main=drive&&!mainStreet(drive.s)&&w.nearest(c.x,c.z,4.2,mainStreet)
  const near=main&&main.d<=drive.d+.01?main:drive
  const road=near&&near.d<=Math.min(near.s.r.width*.5,.95)?near:null
  projections.set(c,road)
  return road
}

// A positive offset is on the right, looking down the way. A three-lane
// approach may have two forward lanes and one return lane, or vice versa.
export function dividingLine(w,r){
  if(r.oneway)return -r.width*.5
  const row=streetMarks(w,r)
  return row?.[0]&&row[1]?r.width*(row[1]/r.lanes-.5):0
}

// Move destructible signs away from the pedestrian centreline. The caller
// keeps the previous sign id as its save key, even when it has moved.
const posts=new WeakMap()
export function crossingPosts(w,c,roadway){
  if(posts.has(c))return posts.get(c)
  const road=crossingRoad(w,c)
  if(c.sosnyPosts&&road?.s.id===1055)return c.sosnyPosts
  if(!road||!mainStreet(road.s)||crossingMark(w,c)==='u')return
  const {s,x,z}=road,half=crossingHalf(s.r)
  const positions=[]
  for(const side of [1,-1]){
    for(const delta of [.32,.78]){
      const f=-(half+delta)*side,l=(s.r.width*.5+.97)*side
      const u=x+s.dx*f-s.dz*l,v=z+s.dz*f+s.dx*l
      if(w.blocked(u,v,.46)||roadway(w,u,v,null,s)||w.rail?.(u,v,.56)||
        w.onTurnPad?.(u,v,.35)||w.riverBank?.(u,v)<-.08)continue
      // Keep pedestrian and cycling centrelines clear, including the
      // separate paths that run across a traffic island.
      const walk=w.nearest(u,v,.66,r=>!r.r.drive)
      if(walk)continue
      positions.push({x:u,z:v,angle:Math.atan2(s.dx,-s.dz)+(side<0?Math.PI:0)})
      break
    }
  }
  posts.set(c,positions)
  return positions
}
