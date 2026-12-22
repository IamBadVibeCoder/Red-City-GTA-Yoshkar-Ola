// OSM 1328336097/8. These service ways have no width tag. Respect the
// existing centrelines, their three exits and node ids. The wider access
// runs between buildings 125 and 127 and reaches the stop by Zelyonaya.
export function prepareTract(data){
  const [a,b]=[data.buildings[29873],data.buildings[29874]]
  if(a?.p[0]!==-2578||b?.p[0]!==-2539.7)return
  const road=data.roads[13866],lane=data.roads[13867]
  if(road?.p[0]!==-2592.7||lane?.p[0]!==-2547.7)return
  road.width=5.84
  lane.width=6.28
  a.tract=125
  b.tract=127
  for(const id of [3961,5089,7752,9381,10143,1105,7218,5706,11502,11503,10140,4370,10123,5707]){
    const r=data.roads[id]
    // OSM ref=88К-002. Retain the distinct signed street names on the
    // western approach and label only the previously unnamed gaps.
    if(r?.type==='primary'&&r.p[0]<-3500&&r.p[0]>-7900){
      r.ref='88К-002'
      r.name??=r.ref
    }
  }
}

export function tractParking(w){
  if(w.buildings[29873]?.tract!==125)return []
  // The actual aisle limits and house outlines constrain these rows.
  // The individual bay markings and angles are approximate. Leave a
  // pedestrian gap at the existing path, and clear the bend to the east.
  const result=[]
  for(const [id,index,t,count] of [[-29873,76355,18.43,9],[-29874,76356,15.7,7]]){
    const s=w.segments[index]
    const x=s.a.x+t*s.dx+s.dz*6.43,z=s.a.z+t*s.dz-s.dx*6.43
    result.push([id,x,z,Math.atan2(s.dz,s.dx)+Math.PI,count,true])
  }
  return result
}
