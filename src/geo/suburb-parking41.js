import survey from './suburb-homes41.json' with {type:'json'}

// Parking is visible in the street views, but individual bay centres are
// estimated. Tie every row to its actual aisle rather than to a facade.
// House, OSM segment index, offset along the segment, side, bay count.
const rows=[
  // Руэм, Лесная 13–17
  [16933,47099,15.2,-1,6],
  [16932,47100,33,-1,7],
  [16932,47100,62,-1,6],
  [21043,1056,43,-1,6],
  [21043,1056,68,-1,5],
  [21043,84192,20,-1,7],
  [23205,1055,24,-1,5],
  [23205,1055,47,-1,4],
  [23206,84191,13.4,-1,5],
  // Лесная 18–20
  [23208,76031,38,1,7],
  [23208,76031,63.4,1,5],
  [29981,56864,22,-1,5],
  [29981,76016,22,-1,5],
  // Шумелёва, 25 и 31
  [8937,42418,109.8,-1,3],
  [13266,36994,30,-1,5],
  [13266,42405,55,1,6],
  // Знаменский, Черепанова 4А и 6А
  [21037,64321,7.8,1,3],
  [21037,64321,9.3,-1,3],
  [21037,64316,13.85,-1,6],
  [21037,64316,36.9,-1,5],
  [21037,64316,21.5,1,4],
  [21037,64316,40.5,1,3],
  [13299,43170,19,-1,6],
  [13299,43170,44,-1,5],
  [13299,43163,46.6,-1,5],
]
export function suburbParking(w){
  if(w.sourceSha256!==survey.source)return []
  const list=[]
  for(const [house,index,t,side,count] of rows){
    const s=w.segments[index]
    if(!w.buildings[house]||s?.r.type!=='service'||s.r.width!==4.5)continue
    const x=s.a.x+t*s.dx-side*5.935*s.dz,z=s.a.z+t*s.dz+side*5.935*s.dx
    list.push([-house,x,z,Math.atan2(side*s.dz,side*s.dx),count,true,house===23205||index===76031?'concrete':'unmarked'])
  }
  return list
}
