import {indexNumberedHomes} from './medvedevo-homes41.js'
import {attachPoint,listedBranches} from './branches.js'
import apartments from './surok48.json' with {type:'json'}

// Surok is appended after the complete v47 table. Local IDs refer to the
// survey in south48, never to the OSM order of another village.
export function surok(w,contains){
  const sheet=w.sites.south48
  if(!sheet||sheet.firstBuilding==null)return
  const {firstBuilding:first,firstPoi:poi}=sheet
  const profiles=apartments.map(([key,...data])=>[first+key,...data])
  indexNumberedHomes(w,{first:w.doors.length,profiles},'surok')
  const shops=w.sites.surok=[],entries=w.sites.surokEntries=[]
  function open(id,unit,hours,i,u,name,type,index){
    const b=w.buildings[first+id]
    if(!b)return
    let d,t
    if(index!=null){
      t=w.pois[poi+index]
      if(!t||t.building!=null)return
      d=attachPoint(w,b,t,i,u)
      if(!d)return
      Object.assign(t,{name,type})
    }else{
      const side=u==null?b.doors.find(q=>q.surok===i)?.id:i
      if(side==null)return
      t=listedBranches(w,contains,[[name,type,'surok48',[[b.id,b.addr,side,u]]]])[0]
      if(!t)return
      d=b.doors.find(q=>q.tenants.includes(t))
    }
    if(!d.surok){
      d.surok=unit
      d.noGlass=true
      if(id>=1146&&!b.surokShell)b.surokShell=unit
      entries.push(d)
    }
    t.surok=unit
    if(hours)t.branchHours=hours
    shops.push(t)
  }
  open(1146,'ozon','09:00-21:00',1,5.9,'Ozon','outpost',7)
  open(1146,'build','09:00-19:00',1,13.3,'Строительный магазин','doityourself')
  open(1146,'hazar','08:00-22:00',1,21.5,'Хазар','convenience')
  open(1146,'pharmacy','Mo-Fr 08:30-16:30',1,29.3,'Марийфармация','pharmacy')
  open(1147,'bristol','08:00-22:00',3,18.5,'Бристоль','alcohol',8)
  open(1147,'yola','Mo-Sa 08:00-13:00,13:30-19:00; Su 08:00-13:00,13:30-18:30',3,5.8,'Йола Маркет','convenience',9)
  open(1148,'five',null,3,11.1,'Пятёрочка','supermarket',3)
  open(1149,'meat','08:00-20:00',1,6.6,'Звениговский','butcher',1)
  open(1129,'wb','10:00-20:00',1,25.6,'Wildberries','outpost')
  open(1129,'zven','08:00-20:00',1,5.6,'Звениговский','butcher')
  open(1131,'dent',null,1,55.6,'Стоматология','dentist')
  const mail='Tu-Fr 09:00-13:00,14:00-18:00; Sa 09:00-17:00'
  open(1137,'sber',null,3,53.35,'Сбербанк','bank',5)
  open(1137,'mail',mail,3,36.8,'Почта России · Сурок 424901','post_office')
  open(1137,'postWb',mail,'mail',null,'Wildberries','outpost')
}
