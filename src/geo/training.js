import {localFrame,clearanceTools} from './civic-square.js'

// OpenStreetMap way 170188059. Axes match the long side of the fenced
// lot rather than magnetic north. Gates coincide with 21993 and 17272.
export const track=localFrame(1358.5,866.6,Math.atan2(7.8,107.9))
export const trackGates=[31.983,101.064]
export const trackFence=[
  [0,0,28.71,0],[35.25,0,97.91,0],[104.21,0,108.18,0],
  [108.18,0,108.18,47.12],[108.18,47.12,0,47.12],[0,47.12,0,0]
]
export function trackLocal(x,z){
  const u=x-track.x,d=z-track.z
  return {u:u*track.c+d*track.s,d:d*track.c-u*track.s}
}
export const trackPose=(u,d,yaw=0)=>({...track.at(u,d),u,d,yaw:track.angle+yaw})
export const trackStart=trackPose(10,37,Math.PI/2)
// Layout of the playable exercises. This part is designed for the
// in-game wheelbase; the actual current cone positions are not known.
export const snake=[24,43,62,81]
export const parkingBay={u:72,d:15.42,l:9.12,w:3.74}
export const garageBox={u:43,d:26,l:7.34,w:4.29}
export const turnPad={u:14,d:18,l:19,w:15.8}
export const practiceCones=[
  ...snake.map(u=>[u,37]),
  [67.44,17.29],[76.56,17.29],[67.44,13.55],[76.56,13.55],
  [4.5,10.1],[4.5,25.9],[23.5,10.1],[23.5,25.9],
  [40.855,22.33],[45.145,22.33],[40.855,29.67],[45.145,29.67]
].map(([u,d])=>trackPose(u,d))
export const practiceStops=[
  ...snake.map((u,i)=>trackPose(u,i%2?40.3:33.7,Math.PI/2)),
  trackPose(94,37,Math.PI/2),
  trackPose(86,19.65,-Math.PI/2),trackPose(62.85,19.65,-Math.PI/2),
  trackPose(72,15.42,-Math.PI/2),trackPose(52,19.65,-Math.PI/2),
  trackPose(19.8,19.65,-Math.PI/2),trackPose(14,18,Math.PI/2),
  trackPose(34.85,18,Math.PI/2),trackPose(43,9.85),trackPose(43,26)
]
export function trainingIndex(w){
  const door=w.doors[2253],b=door?.b
  if(!w.borderCore||b?.id!==29929)return
  const {reserve,barrier,steps}=clearanceTools(w)
  w.sites.training=track
  for(const [a,b,c,d] of trackFence)barrier(track.at(a,b),track.at(c,d),.073,1.976)
  reserve(track.at(0,23.57),track.at(108.18,23.57),47.64)
  for(const i of [17272,21993])w.segments[i].training=true
  b.drivingSchool=true
  b.addr=door.tenants[0].addr='Ленинский проспект, 11Г'
  door.noGlass=true
  steps(door,1.118,.915,6,1.259,3.126)
}

// Keep the asphalt grip even at the far end of the course. Its centre
// is intentionally more than one street search radius from traffic.
export function onDrivingPad(world,x,z){
  if(!world.sites?.training||x<1354||x>1466.5||z<866.54||z>921.64)return false
  const p=trackLocal(x,z)
  return p.u>=0&&p.u<=108.18&&p.d>=0&&p.d<=47.12
}

export const practiceEntry={label:'Автодром · Джек12',type:'autodrome',detail:'Ленинский проспект, 11Г',
  point:trackPose(31.98,5.25),yaw:track.angle+Math.PI,
  info:'В свободной игре заходите пешком или на легковой машине. Четыре упражнения без ограничения времени.'}
export const coursePrize=400
export function courseStatus(g){
  const best=g.practiceBest?'Рекорд '+String(g.practiceBest).replace('.',',')+' с. ':''
  return best+(g.practiceDay===g.day?'Премия за сегодня получена.':'Без сбитых конусов и повторов — '+coursePrize+' ₽ раз в день.')
}
