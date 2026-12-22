import {installRetail} from './retail47.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'

export const volkovaEntries=[
  [66,'Красноармейская улица, 17',6,2,[[3,4.629,2912],[3,19.472,2913]]],
  [839,'Красноармейская улица, 12',5,2,[[5,8.938,4195],[5,25.328,null],[9,2.692,null]]],
  [6224,'улица Пушкина, 15',4,2,[[3,62.112,5488],[3,39.307,5487],[3,21.18,null],[3,6.851,5486]]],
  [705,'улица Волкова, 139',5,2,[[2,2.521,null],[0,8.672,null]],5],
  [8023,'улица Волкова, 125',2,1,[[0,10.459,5733],[0,32.265,5734]]],
  [10488,'улица Волкова, 131',5,2,[[3,9.449,5897],[3,28.488,null],[3,45.787,5898]],2],
  [10492,'улица Пушкина, 18',4,2,[[2,11.705,5899]]],
  [10484,'улица Волкова, 133',4,2,[[0,1.67,5895],[0,11.056,5896],[0,31.836,null]],2]
]

export function volkova60(w){
  if(!w.sites.parkHomes59||w.sites.volkova60)return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:volkovaEntries},'volkova60')
  if(w.buildings[66].suburbHome!=='volkova60')return
  // The cadastral boundary between the two staircases cuts across
  // a continuous OSM wall. Retain the old building IDs for apartment saves.
  // The western wing was tagged building=yes. The two stairwells
  // are part of the same brick block as Pushkina 15.
  w.buildings[705].structure??='brick'
  for(const d of w.buildings[705].doors){
    if(d.porch?.suburb==='volkova60')d.porch.lobbyAddress=w.buildings[6224].addr
  }
  for(const d of w.buildings[10484].doors){
    if(d.porch?.suburb!=='volkova60')continue
    const north=d.porch.stairNo===4
    d.porch.lobbyAddress=w.buildings[north?10488:10492].addr
    if(north){
      d.porch.stairNo=1
      d.label='Подъезд № 1'
    }
  }
  w.sites.volkova60={first,count:w.doors.length-first}
}

export function beautyHouse60(w,contains){
  if(!w.sites.volkova60||w.sites.beautyHouse60)return []
  w.sites.beautyHouse60={doors:[],earlier:[]}
  const out=[]
  installRetail(w,w.buildings[66],[
    [0,'salon',1,19.147,[['Бьюти Хауз','Mo-Fr 09:00-20:00; Sa-Su 09:00-18:00','hairdresser']]]
  ],contains,out,'beautyHouse60',{},[])
  return out
}
