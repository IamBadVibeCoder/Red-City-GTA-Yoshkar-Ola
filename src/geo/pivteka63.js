import {edge} from './blocks.js'
import {installRetail} from './retail47.js'
import {indexNumberedHomes,placeNumberedPorch} from './medvedevo-homes41.js'

// The long south front of No. 1 is entirely commercial. Numbering starts
// at the east return and ends on the west one, inside the U-shaped yard.
export const baumanaPorches=[
  [3,9.38,null],[3,28.41,null],[4,15.45,6946],[4,34.22,6945],
  [4,52.45,6944],[5,11.66,6943],[5,29.88,null],[5,48.09,null]
]
const mapped=[
  [6151,2684,3,21.49317,5],
  [1006,2661,2,54.71128,4],[1006,2662,2,39.06669,4],
  [1006,2663,2,23.42904,4],[1006,2664,2,7.78446,4]
]
const previous={
  1895:[-3693.775,-211.538],2057:[-2765.842,-1280.458],2058:[-2764.79,-1265.066],
  2059:[-2759.853,-1253.775],7515:[-2677.889,-1259.203],980:[-203.99,784.305],
  1139:[-185.088,-1176.374],1026:[3217.348,-23.677]
}
const beer='Пивтека',late='11:00-22:00'
const groups=[
  [29655,[
    [2057,'vita',0,12.61,[['Вита Экспресс','08:00-21:00']]],
    [2058,'yola',7,62.22,[['Йола-маркет','Mo-Sa 08:00-13:00,13:30-20:00; Su 08:00-13:00,13:30-19:30']]],
    [2059,'ozon',0,46.83,[['Ozon','09:00-21:00']]],
    [7515,'ples',7,44.49,[['Плёс','08:00-20:00']]]
  ],[
    [0,'baumana',0,4.04,[[beer,late,'alcohol']]],
    [0,'red',0,33.25,[['Красное&Белое','09:00-22:05','alcohol']]],
    [0,'svet',7,28.20,[['Светофор','09:00-20:00','supermarket']]]
  ]],
  [8049,[[1139,'chekhova',3,15.83,[[beer,'Mo-Fr 14:00-02:00; Sa-Su 12:00-02:00']]]]],
  // The Gagarina address pin falls beyond the corner. The photographs
  // show the yellow entrance under the last loggia on the long west face.
  [6237,[[980,'gagarina',2,116.58,[[beer,late]]]]],
  [22122,[[1895,'pizhanka',0,4.71,[['Пижанка']]]],[
    [0,'vasileva',0,10.55,[[beer,'Mo-Fr 14:00-22:00; Sa-Su 12:00-22:00','alcohol']]]
  ],'улица Васильева, 6'],
  [284,[],[[0,'dimitrova',10,5.04,[[beer,'Mo-Fr 12:00-22:00; Sa-Su 11:00-22:00','alcohol']]]]],
  // The marquees face the yard on Krastynya and the diagonally cut
  // short corner on Liebknecht. Both are open through the night.
  [23162,[],[[0,'vali',3,4.96,[['Нали вали','24/7','alcohol']]]]],
  [6339,[[1026,'antoshka',4,4.71,[['Антошка']]]],[
    [0,'work',5,3.376,[['На работе','24/7','alcohol']]]
  ],'улица Карла Либкнехта, 63А']
]
export function pivteka63(w,contains){
  const out=[]
  if(!w.sites.druzhby62||w.sites.pivteka63)return out
  const site=w.sites.pivteka63={first:w.doors.length,doors:[],earlier:[],porches:[]}
  indexNumberedHomes(w,{first:site.first,profiles:[
    [29655,'улица Баумана, 1',9,1,baumanaPorches]
  ]},'pivteka63')
  // Keep the five original numbered OSM doors and their exact coordinates.
  for(const [id,key,i,u,count] of mapped){
    const d=w.doors[key],b=d?.b,p=d?.porch
    if(b?.id!==id||!p?.ref||p.estimated||p.suburb)continue
    const q=edge(b.p,i).point(u)
    if(Math.hypot(p.x-q.x,p.z-q.z)>.002)continue
    placeNumberedPorch(w,b,i,u,+p.ref,key,count,'pivteka63')
    site.porches.push(d)
  }
  for(const [id,old,add=[],addr]of groups){
    const b=w.buildings[id]
    // Move existing counters first. The old Ozon estimate occupied the
    // actual taproom entrance and Pizhanka was midway between both doors.
    for(const rows of [old,add])if(rows.length)
      installRetail(w,b,rows,contains,out,'pivteka63',previous,[])
    if(addr&&b.pivteka63)b.otherAddress=addr
    // Vasilyeva 6. The four dormers belong to this extension, not to
    // the apartment building behind it. The top has a flat fenced crown.
    if(id===22122&&b.pivteka63)Object.assign(b,{h:6.36,levels:2,roofShape:'flat',mansard63:true})
  }
  for(const d of site.doors){
    const t=d.tenants[0]
    if(d.b.otherAddress)t.addr=d.b.otherAddress
    if(t.name===beer||t.name==='Нали вали'||t.name==='На работе')t.draft62='tap'
  }
  return out
}

const stairs={
  vita:[3,1.42],ozon:[3,1.56],baumana:[2,1.46],red:[5,1.52],
  gagarina:[4,1.284],vasileva:[5,1.785],pizhanka:[4,1.167],
  vali:[3,3.546],work:[3,1.36]
}
export function pivtekaSteps63(w,steps){
  for(const d of w.sites.pivteka63?.doors||[]){
    const key=d.pivteka63.key,q=stairs[key]
    if(!q)continue
    const [n,h]=q,start=key==='vali'?1.621:1.05
    steps(d,start,start+.291*n,h,.144*n,n,d,['red','gagarina','vasileva','pizhanka'].includes(key))
  }
}
