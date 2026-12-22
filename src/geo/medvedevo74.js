import {installRetail} from './retail47.js'
import {movePoint} from './branches.js'

const previous={1168:[-5360.238,-307.384],8894:[-5366.2808,-358.76719],8895:[-5366.91381,-364.15010],8896:[-5369.0196,-382.0567]}
const regular='08:00-19:00',fresh='Mo-Sa 08:00-19:00; Su 08:00-18:00'
const units=[
  [8895,'yola',5,14.45,[['Йола-маркет'],['Сладкий мир']]],
  [8896,'lunch',5,111.836,[['Доброланч']]],
  [0,'semol45',6,2.486,[['Семол',regular,'dairy'],['Новый табачок',regular,'tobacco']]],
  [0,'malt45',5,102.13,[['Хмель и солод','10:00-23:00','alcohol']]],
  [0,'fish45',6,18.692,[['Дары моря',fresh,'seafood'],['Овощи и фрукты',fresh,'greengrocer']]],
  [0,'zdrav45',5,32.353,[['Здравсити','24/7','pharmacy']]],
  // The north-facing staircase is between the dairy and the
  // next glazed shop. Retain the old ID and the original till.
  [8894,'king',6,13.626,[['King Smoke']]],
  [1168,'butcher',5,21.73,[['Звениговский'],['Общественная приёмная','We 11:00-15:00','office']]]
]
export function medvedevo74(w,contains){
  const b=w.buildings[8290],prior=w.doors[8895]
  if(!w.sites.oraya74||w.sites.medvedevo74||prior?.b!==b||prior?.trade48?.key!=='yola'||
    b?.addr!=='Советская улица, 45')return []
  const site=w.sites.medvedevo74={first:w.doors.length,earlier:[],doors:[],gates:{}},out=[]
  installRetail(w,b,units,contains,out,'medvedevo74',previous,[])
  for(const d of site.doors){
    const p=d.medvedevo74
    d.trade48=p
    site.gates[p.key]=d
  }
  const entry=site.gates.butcher
  if(entry)for(const t of entry.tenants){
    if(t.type==='office')t.searchAlias='приёмная депутата Казанкова С. И.'
    if(t.type==='butcher'){
      const x=entry.x-entry.nx*2.83,z=entry.z-entry.nz*2.83
      if(contains(x,z,b))movePoint(w.layers.pois,t,{x,z,savedTill:t.savedTill??[t.x,t.z,t.name].join('|')})
    }
  }
  // Keep the 74–76 fish market and produce counters on the same
  // save keys when making room for the dark door next to Semol.
  const fish=site.gates.fish45
  if(fish)for(const t of fish.tenants){
    const old={id:fish.id,name:t.name,type:t.type,x:-5385.669206029979,z:-404.07567857306555}
    t.savedTill=[-5385.34,-401.265,t.name].join('|')
    site.earlier.push({old,d:fish,t})
  }
  for(const {d,t} of site.earlier){
    if(d.id===8894)t.searchAlias='Король дыма Кинг Смоук'
    const x=d.x-d.nx*2.83,z=d.z-d.nz*2.83
    if(contains(x,z,b))movePoint(w.layers.pois,t,{x,z,savedTill:t.savedTill??[t.x,t.z,t.name].join('|')})
  }
  return out
}

export function medSteps74(w,steps){
  const site=w.sites.medvedevo74
  if(!site)return
  for(const d of site.doors){
    if(d.id<site.first)continue
    const n=d.trade48.i===5?6:5
    steps(d,1.21,1.21+.288*n,1.218,.151*n,n,d,true)
  }
}
