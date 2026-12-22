import {indexNumberedHomes} from './medvedevo-homes41.js'
import {attachPoint,listedBranches} from './branches.js'

// Local indices in the north sheet. The entrance numbers are in walking
// order along each facade, including the bend of Sovetskaya 9. There are
// five numbered entrances on the map there, six in the housing register.
const apartments=[
  [797,'Фабричная улица, 1',3,2,[[1,9.98],[1,22.54],[1,35.1]]],
  [799,'Октябрьская улица, 4',2,2,[[2,9.34]]],
  [900,'Центральная улица, 1',3,2,[[0,8.18],[0,21.97],[0,36.28]]],
  [1226,'Фабричная улица, 3',5,3,[[0,8.15],[0,24.59],[2,7.58],[2,22.28],[4,7.48],[4,20.76]]],
  [1486,'Советская улица, 11',3,2,[[3,9.08],[3,22.9],[3,37.44]]],
  [1764,'Зелёная улица, 2',2,2,[[1,9.94],[1,30.89]]],
  [1771,'Центральная улица, 2',3,2,[[1,10.99],[1,24.06],[1,36.09]]],
  [1946,'Зелёная улица, 3',2,2,[[1,6.69],[1,19.99],[1,35.01]]],
  [1947,'Советская улица, 9',5,3,[[6,9.75],[6,27.74],[6,54.5],[7,10.69],[7,24.47]]],
  [1978,'Советская улица, 8',3,2,[[3,7.63],[3,24.64],[3,38.46]]],
  [2015,'Зелёная улица, 1',2,2,[[3,8.96],[3,23.98]]],
  [2089,'Советская улица, 10',3,2,[[3,11.87],[3,24.94],[3,38.72]]],
  [2224,'Октябрьская улица, 14',2,2,[[0,8.73],[0,26.21]]],
  [2240,'Советская улица, 5',3,2,[[7,8.6],[7,25.54],[7,40.22]]]
]

export function azanovo(w,contains){
  const sheet=w.sites.north46
  if(!sheet||sheet.firstBuilding==null)return
  const {firstBuilding:first,firstPoi:poi}=sheet
  const profiles=apartments.map(([key,...data])=>[first+key,...data])
  indexNumberedHomes(w,{first:w.doors.length,profiles},'azanovo')
  const shops=[],entries=w.sites.azanovoEntries=[]
  function open(id,unit,hours,i,u,name,type){
    const b=w.buildings[first+id]
    const existing=unit==='mail'?1:unit==='ozon'?2:0
    let d,t
    if(existing){
      t=w.pois[poi+existing]
      d=attachPoint(w,b,t,i,u)
      if(!d)return
      t.name=name
    }else{
      const side=u==null?b.doors.find(q=>q.azanovo===i)?.id:i
      if(side==null)return
      const tenants=listedBranches(w,contains,[[name,type,'azanovo46',[[b.id,b.addr,side,u]]]])
      t=tenants[0]
      if(!t)return
      d=b.doors.find(q=>q.tenants.includes(t))
    }
    if(!d.azanovo){
      d.azanovo=unit
      entries.push(d)
      if(unit==='ozon'){d.b.azanovoPickup=true;d.noGlass=true}
    }
    t.azanovo=unit
    if(hours)t.branchHours=hours
    shops.push(t)
  }
  open(1226,'mail','Mo-Fr 09:00-19:00; Sa 09:00-16:00',2,28.57,'Почта России · Азаново 425225')
  open(1226,'mfc','Tu-Sa 09:00-13:00,14:00-17:00',2,13.43,'МФЦ Республики Марий Эл','government')
  open(1454,'ozon','09:00-19:00',1,6.98,'Ozon')
  open(2240,'wb','10:00-20:00',7,16.9,'Wildberries','outpost')
  open(743,'elf','09:00-20:00',1,15.59,'Эльф','convenience')
  open(1391,'garden','Mo-Fr 07:00-17:30',8,22.26,'Детский сад «Колосок»','kindergarten')
  open(1001,'club',null,7,9.14,'Азановский центр культуры','community_centre')
  open(1001,'books',null,'club',null,'Азановская сельская библиотека','library')
  open(1001,'arts','Mo-Fr 13:00-20:00; Sa 09:00-15:00','club',null,'Азановская детская школа искусств','music_school')
  w.sites.azanovo=shops
}
