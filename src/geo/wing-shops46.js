import {listedBranches} from './branches.js'

// Group tenants by their public landing. An office in the arcade is
// reached through the actual shared door, not a row of fictitious doors.
const addresses=[
  [29829,5,2.77,'flowers',[
    ['Цветы','florist','08:00-21:00'],
    ['Королевский размер','clothes','Mo-Sa 10:00-19:00; Su 10:00-18:00']
  ]],
  [29829,11,5.08,'tea',[
    ['Тилэнд','tea','Mo-Fr 08:00-19:45; Sa-Su 08:00-18:45'],
    ['Профкосметика','cosmetics','Mo-Fr 09:30-19:00; Sa-Su 10:00-18:00'],
    ['Канцелярский городок','stationery','Mo-Fr 10:00-19:00; Sa-Su 10:00-18:00']
  ]],
  [29829,14,8.35,'salon',[['Чио Чио','hairdresser','Mo-Sa 08:00-19:45; Su 08:00-18:45']]],
  [29829,0,2.64,'nitka',[['Нитка','craft','09:00-19:00']]],
  [29829,3,8.84,'parts',[['Ё-партс','car_parts','Mo-Fr 10:00-18:00; Sa 10:00-14:00']]],
  [30313,0,11.02,'cards',[['Автокард','company','Mo-Th 08:00-17:00; Fr 08:00-16:00']]],
  [30313,0,26.73,'radio',[
    ['МариМедиа','office','Mo-Fr 09:00-13:00,14:00-18:00'],
    ['Медиа Траст Йошкар-Ола','advertising_agency','Mo-Fr 09:00-18:00'],
    ['Русское Радио','studio','Mo-Fr 09:00-18:00'],
    ['Европа Плюс','studio','Mo-Fr 09:00-18:00'],
    ['Ретро FM','studio','Mo-Fr 09:00-18:00'],
    ['Пи FM','studio','Mo-Fr 09:00-18:00']
  ]],
  [30313,0,51.98,'office',[['Офисмаг','stationery','09:00-21:00']]],
  [29800,0,16.02,'cinema',[['Кино-кафе Синема','cinema','Mo-Fr 14:00-02:00; Sa-Su 11:00-02:00']]],
  [29800,0,26.94,'wb',[['Wildberries','outpost','10:00-21:00']]],
  [29800,0,34.74,'april',[
    ['Апрель','pharmacy','08:00-20:00'],['Бор','hookah_lounge','Mo-Th 12:00-02:00; Fr-Su 12:00-03:00']
  ]],
  [29800,0,49.21,'red',[
    ['Красное&Белое','alcohol','09:00-22:05'],['Ботаник бар','florist','08:00-21:00']
  ]]
]

export function wingShops(w,contains){
  if(!w.sites.wingEntries||w.sites.wingShops)return
  const doors=w.sites.wingShops=[],first=w.doors.length
  for(const [id,i,u,key,list] of addresses){
    const b=w.buildings[id]
    let d
    for(const [name,type,hours] of list){
      const row=d?[id,b.addr,d.id]:[id,b.addr,i,u]
      const [t]=listedBranches(w,contains,[[name,type,'wing46',[row]]])
      if(!t)continue
      t.branchHours=hours
      if(d)continue
      d=w.doors.at(-1)
      d.wingShop=key
      doors.push(d)
    }
  }
  w.sites.wingShopRange={first,count:w.doors.length-first}
  for(const [id,bid,name,key,hours] of [
    [2162,29829,'Аякс','ajax','Mo-Sa 08:00-20:00; Su 08:00-19:00'],
    [2142,29800,'Best Мангал','best','Mo-Th 11:00-23:00; Fr-Sa 11:00-24:00; Su 11:00-23:00']
  ]){
    const d=w.doors[id]
    if(d?.b.id!==bid||d.stairs||d.tenants[0]?.name!==name)continue
    d.wingShop=key
    d.tenants[0].branchHours=hours
    doors.push(d)
  }
}

export function wingShopSteps(w,steps){
  for(const d of w.sites.wingShops||[]){
    if(d.b.id===29800){
      // Five double-sided steel stairs along the wall. Both halves meet
      // on the landing. Keep the centre of the adjacent sidewalk clear.
      const {x,z,nx,nz}=d,reach=.856,half=.837
      d.wingFlights=[]
      for(const sign of [-1,1]){
        const p={x:x+nx*reach,z:z+nz*reach,nx:sign*nz,nz:-sign*nx}
        const at=steps(p,1.034,2.551,half,.864,6,p,false)
        const stairs=p.stairs,inner=sign*half,outer=-inner
        stairs.elevated=true
        // Ease the front handrail inwards across the shared landing so
        // the wider treads leave the centre of the pavement unobstructed.
        // Each run is also the centre line of the rendered steel rail.
        stairs.rails=[
          [[inner,0],[inner,stairs.start],[inner,stairs.depth]],
          [[-sign*(1.404-reach),0],[outer,.83],[outer,stairs.start],[outer,stairs.depth]]
        ]
        for(const run of stairs.rails)for(let i=1;i<run.length;i++){
          const a=at(...run[i-1]),b=at(...run[i]),dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)
          const s={a,b,dx:dx/len,dz:dz/len,len}
          w.layers.fixed.insert({s,r:.044,thinRail:stairs},a.x,a.z,b.x,b.z,5.08)
        }
        d.wingFlights.push(stairs)
      }
      d.stairs={...d.wingFlights[1],entryDepth:.916,approach:0}
    }else if(d.b.id===30313){
      // The vestibules sit directly against the pavement. Limit the
      // stairs to the free strip between the building and the path.
      const office=d.wingShop==='office'
      steps(d,office?.799:.901,office?1.374:1.647,office?2.16:1.818,office?.319:.459,office?2:3,d,false)
    }else if(d.wingShop==='flowers'||d.wingShop==='ajax'){
      steps(d,1.315,3.291,1.694,1.026,7,d)
    }else{
      steps(d,1.083,2.766,1.14,.873,6,d)
    }
  }
}
