import survey from './suburb-homes41.json' with {type:'json'}

// Measured from the road centreline, never from the building centre.
// The survey identifies the parking banks and side of the street.
// The number of spaces is limited by the actual clear lengths in the game.
const rows=[
  // Полевая, 17 и 15А
  [1141,12035,46.75,1,7],[1141,12035,21.5,1,6],
  [23164,59966,14,-1,6],[23164,59966,36,-1,5],[23164,59966,57,-1,6],
  // Коммунистическая, 10 и 16. Разрывы до площадки с качелями.
  [1182,12009,68.6,-1,4],[1182,12009,94,-1,6],[1182,12009,117,-1,6],
  [1097,12008,44,1,6],[1097,12008,65,1,4],
  [1306,11950,80,-1,5],
  // Чехова 23, 25Б и 25В
  [15546,28967,24,-1,7],[12838,28968,43,-1,6],[12838,28968,66,-1,6],
  [12837,31037,17,1,6],[12837,31037,39,1,6],
  // Мира, 16 и 20
  [12629,30890,16.5,-1,7],[12628,30890,44.5,1,4],
  [1145,30929,44.25,-1,3],[1145,30929,59.35,-1,3],
  // Сергея Жилина, 4
  [12812,36570,21.5,-1,5],[12812,36570,50,-1,4],[12812,36571,17,-1,6],[12812,36571,41,-1,7],
  // Дмитрия Средина, 9, 9А и 3. Белая разметка у 3 и 9, разрыв напротив ворот.
  [23167,49997,13,-1,6],[23167,49997,32,-1,6],[23167,49997,82,-1,5],
  [29814,83574,42,1,5],[29814,83574,64,1,5],
  [30228,78805,22,1,7],[30228,78805,53,1,5],[30228,78805,85,1,6],
  [30228,78805,114,1,5],[30228,78805,128,1,4],
]
export function medvedevoParking(w){
  if(w.sourceSha256!==survey.source)return []
  const list=[]
  for(const [house,index,t,side,count] of rows){
    const s=w.segments[index]
    if(!w.buildings[house]||!s?.r.drive||!['service','residential'].includes(s.r.type))continue
    const d=side*(s.r.width*.5+3.685)
    const x=s.a.x+t*s.dx-d*s.dz,z=s.a.z+t*s.dz+d*s.dx
    list.push([-house,x,z,Math.atan2(side*s.dz,side*s.dx),count,true,house===30228||house===23167?'concrete':'unmarked'])
  }
  return list
}
