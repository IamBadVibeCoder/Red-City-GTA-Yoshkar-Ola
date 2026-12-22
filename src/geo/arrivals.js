import {localFrame,clearanceTools,awning,entranceFrame} from './civic-square.js'

export const approaches={
  depot:localFrame(-687,1448,-.702),
  amaks:localFrame(-21,1261,-.459),
  yanalova:localFrame(-403,1527,.855),
  forecourt:localFrame(-565,1299,.91),
  coach:localFrame(2523,995,.339)
}

export function approachIndex(world){
  const {post,reserve,steps}=clearanceTools(world)
  const sites=world.sites.arrivals={}
  const first=world.buildings[29826],second=world.buildings[29827]
  if(first?.addr==='Советская улица, 174'&&first.parts?.length===2&&
     second?.addr==='Советская улица, 183'&&second.parts?.length===2){
    const f=approaches.forecourt
    for(const [name,b] of [['west',first],['east',second]]){
      sites[name]=b
      b.arrival='tower'
    }
    reserve(f.at(9.961,-93.78),f.at(5.612,-32.175),6.531)
    reserve(f.at(-19.1,-30.056),f.at(5.512,-28.954),6.62)
    reserve(f.at(55.48,-31.79),f.at(58.02,-91.419),6.834)
    reserve(f.at(55.494,-29.592),f.at(77.884,-28.833),6.911)
  }
  const old=world.buildings[599]
  if(old?.addr==='Кокшайский проезд, 19'&&old.parts?.length===2&&world.doors[306]?.b===old){
    const f=approaches.yanalova
    sites.old=old
    old.arrival='old'
    old.h=9.3
    awning(world,f,-21.308,3.216,-1.67,1.606,3.845,4.172)
    reserve(f.at(-35.472,-8.768),f.at(25.211,-8.768),16.634)
    reserve(f.at(-33.149,-4.631),f.at(-33.149,36.153),8.805)
    reserve(f.at(-31.228,36.81),f.at(25.278,37.235),4.092)
    reserve(f.at(25.759,-4.55),f.at(25.342,36.507),5.584)
  }
  if(world.sites.coach?.id===29651){
    const f=approaches.coach
    reserve(f.at(14.059,1.123),f.at(91.037,.338),62.94)
    reserve(f.at(23.073,27.761),f.at(82.376,27.146),8.663)
    reserve(f.at(83.539,26.721),f.at(84.012,65.015),11.748)
    reserve(f.at(-7.277,37.814),f.at(21.723,37.642),23.912)
  }
  const train=world.doors[1729]
  if(train?.b?.id===19120&&train.tenants[0]?.name==='Первый поезд'&&train.b.doors[1]?.id===1730){
    const f=approaches.depot
    const b=sites.depot=train.b
    b.arrival='depot'
    b.h=7.645
    steps(train,1.796,.359,3,1.186,2.117)
    awning(world,entranceFrame(train),-2.017,2.017,0,2.143,3.221,3.736)
    reserve(f.at(-35.264,-2.253),f.at(5.296,-2.253),4.744)
    reserve(f.at(-31.228,-11.116),f.at(10.429,-11.116),8.596)
    reserve(f.at(7.333,.16),f.at(7.333,13.336),5.676)
  }
  const main=world.doors[2241]
  if(main?.b?.id===29914&&main.tenants[0]?.name==='Амакс'&&main.b.doors[1]?.id===2242){
    const f=approaches.amaks
    const b=sites.amaks=main.b
    b.arrival='amaks'
    steps(main,2.348,.698,5,1.882,3.713)
    awning(world,entranceFrame(main),-3.666,3.666,0,3.412,3.429,3.781)
    for(const k of [-1,1])post(main.stairs.at(k*2.941,2.794),.083,3.784)
    reserve(f.at(-26.518,-2.662),f.at(10.201,-2.662),5.577)
    reserve(f.at(1.337,-5.429),f.at(1.337,-27.867),17.627)
    const club=world.doors[2242]
    reserve(club,{x:club.x+club.nx*8.367,z:club.z+club.nz*8.367},5.117)
  }
}
