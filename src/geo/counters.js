import {coffeeSteps} from './coffee-pier.js'
import {edge} from './blocks.js'
import {clearanceTools,awning,localFrame} from './civic-square.js'

// A short side wall leaves a separate interaction target at each existing
// public door. None of the counters projects into a motor traffic lane.
const stalls=[
  [1422,11975,6,'Coffee Like','Капучино',115],
  [2082,29720,6,'Coffee Like','Капучино',115],
  [2473,30900,0,'Мороженое','Пломбир',85],
  [2476,30903,0,'Хлеб','Бублик',75],
  [2480,30907,0,'Овощи, фрукты, сухофрукты','Яблоки',105],
  [2488,30915,0,'хочукофе','Капучино',115],
  [2490,30917,2,'Чебуречек','Чебурек',165]
]
export function counterIndex(w){
  const {reserve,barrier}=clearanceTools(w)
  if(w.sites.coffeePier){
    const {stairs}=coffeeSteps
    reserve(stairs.at(.25,0),stairs.at(10,0),3.84)
    reserve(stairs.at(.23,4.71),stairs.at(10.47,4.71),5.13)
  }
  for(const [id,bid,i,name,item,price] of stalls){
    const d=w.doors[id]
    if(d?.b.id!==bid||d.tenants[0]?.name!==name)continue
    if(id===2473)d.tenants[0].type='ice_cream'
    if(id===2488)d.tenants[0].addr=d.b.addr='Сернурский тракт, 21/2'
    const e=edge(d.b.p,i),p=e.point(e.length*.5)
    const f=localFrame(p.x,p.z,e.angle)
    d.streetCounter={...p,nx:e.nx,nz:e.nz,i,item,price}
    if(name==='Coffee Like'){
      d.tenants[0].type='cafe'
      d.b.octagonal=true
    }else d.b.streetStall=true
    reserve(f.at(-1.35,1.08),f.at(1.35,1.08),2.57)
    barrier(f.at(-.781,.319),f.at(.781,.319),.043,1.063)
    awning(w,f,-.9,.9,.084,.813,2.214,2.387)
  }
}
