import {installRetail} from './retail47.js'

// The centre has a canopy over the parcel counter and a taller corner
// entrance. The attic has occupied offices, the cellar has its own row of
// small windows. Interior floor assignments without a unit number are estimates.
const novo=[
  ['Новый','Mo-Fr 07:00-22:00; Sa-Su 08:30-21:00'],
  ['38 попугаев','Mo-Fr 09:00-19:00; Sa 09:00-18:00; Su 09:00-17:00'],
  ['Оксана','Mo-Fr 08:30-18:00; Sa-Su 08:30-15:00','hairdresser'],
  ['Чудотворец','Mo-Fr 08:00-18:00; Sa-Su 09:00-14:00','craft'],
  ['Исполняем желания','Mo-Fr 10:00-18:00; Sa 12:00-15:00','gift'],
  ['Забава','10:00-21:00','indoor_playground'],
  ['Oriflame','10:00-20:00','cosmetics'],
  ['Учебный центр','Mo-Fr 10:00-18:00','driving_school'],
  ['Юрист','Mo-Fr 09:00-13:00,14:00-18:00','lawyer'],
  ['EngLand','10:00-18:00','language_school'],
  ['Студия загара','Mo-Fr 10:00-17:00','beauty'],
  ['Шаг за шагом','Mo-Fr 08:00-19:00','childcare'],
  ['Лайф','Mo-Fr 10:00-17:00','construction_company']
]
const med=[
  ['Медведево','Mo-Fr 09:00-19:00; Sa-Su 10:00-17:00'],
  ['Экономка','Mo-Fr 09:30-18:30; Sa 09:30-17:30; Su 09:30-16:30'],
  ['Акашево'],
  ['Непоседа','Mo-Fr 09:00-18:30; Sa 09:00-17:30; Su 09:00-17:00','clothes'],
  ['ФотоMania','Mo-Fr 09:00-19:00; Sa 10:00-14:00','photo'],
  ['Йола-маркет','Mo-Th 08:00-18:45; Fr 08:00-19:00; Sa-Su 09:00-17:45','convenience'],
  ['Рукодельница','Mo-Fr 09:00-19:00; Sa-Su 09:00-18:00','craft'],
  ['Mavy','Mo-Fr 09:00-19:00; Sa-Su 10:00-17:00','gift'],
  ['Уют','Mo-Fr 09:00-19:00; Sa-Su 10:00-17:00','clothes'],
  ['Ассорти','Mo-Fr 08:00-18:45; Sa-Su 09:00-17:45','variety_store']
]
const rooms={
  '38 попугаев':[-1],'Забава':[-1],'Oriflame':[2,'6'],'Учебный центр':[2,'9'],
  'EngLand':[2],'Юрист':[2],'Студия загара':[3,'3'],'Шаг за шагом':[3],'Лайф':[3]
}
const renamed=[[1306,'38','38 попугаев','toys'],[1156,'Хорошая аптека','Максавит','pharmacy'],
  [1156,'Экономка','Экономка','electrical','mobile_phone']]

export function medvedevCentres57(w,contains){
  const c=w.doors[1306],m=w.doors[1156]
  if(!w.sites?.service55||w.sites.medCentres57||c?.b?.id!==10494||m?.b?.id!==8251)return []
  const q=w.sites.medCentres57={doors:[],earlier:[]}
  const out=[],old={1306:[c.x,c.z],1156:[m.x,m.z]}
  installRetail(w,c.b,[
    [1306,'parcel',3,10.3,[['Ozon','09:00-21:00']]],
    [0,'novo',3,2.38,novo]
  ],contains,out,'medCentres57',old,renamed)
  if(c.b.medCentres57){
    Object.assign(c.b,{h:9.94,levels:3})
    for(const t of q.doors.find(d=>d.medCentres57.key==='novo').tenants){
      if(t.type==='mall')continue
      const [level,number]=rooms[t.name]||[1]
      t.level=level
      if(number)t.unit57=number
    }
  }
  installRetail(w,m.b,[
    [1156,'med',2,15.12,med],
    [0,'drug',2,25.22,[['Максавит','08:00-21:00']]]
  ],contains,out,'medCentres57',old,renamed)
  if(m.b.medCentres57)m.b.h=5.56
  return out
}

function openLanding(w,d,steps,corner){
  const at=corner?steps(d,1.56,2.95,2.32,.78,5,d,false):steps(d,2.76,4.27,3.83,.56,4,d,false)
  const {start,depth,half,height}=d.stairs
  const rail=(u,v,r,t)=>{
    const a=at(u,v),b=at(r,t),len=Math.hypot(u-r,v-t)
    const s={a,b,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len,len}
    w.layers.fixed.insert({s,r:.044,thinRail:d.stairs},a.x,a.z,b.x,b.z,5.08)
  }
  rail(half,0,half,depth)
  rail(-half,start,-half,depth)
  if(corner){
    // A flat return along the corner joins the ramp on the north wall.
    const u=-half-.83,elbow={...at(u,0),nx:d.nx,nz:d.nz}
    steps(elbow,start,start,.83,height,0,elbow,false)
    rail(u-.83,start,-half,start)
    rail(u-.83,start,u-.83,0)
    const p={...at(u,0),nx:-d.nx,nz:-d.nz}
    steps(p,0,8.31,.83,height,0,p)
    d.corner57=elbow.stairs
    d.slope57=p.stairs
  }else{
    const p={...at(-half,1.153),nx:-d.nz,nz:d.nx}
    steps(p,0,6.45,.717,height,0,p)
    d.slope57=p.stairs
    for(const [u,v,r] of [[-3.308,2.38,.157],[3.308,2.38,.157],[2.5,.481,.402]]){
      const {x,z}=at(u,v)
      w.layers.fixed.insert({x,z,r,top:4.29},x,z,x,z,5.08)
    }
  }
}

export function medvedevSteps57(w,steps){
  for(const d of w.sites.medCentres57?.doors||[]){
    switch(d.medCentres57.key){
      case 'novo':openLanding(w,d,steps,true);break
      case 'parcel':steps(d,1.23,2.65,1.42,.78,5,d);break
      case 'med':openLanding(w,d,steps,false);break
      case 'drug':steps(d,1.19,2.28,1.06,.56,4,d);break
    }
  }
}

// A pre-57 customer can be in a sub-unit reached through the former lobby.
// Both door records must match their saved location, name and type. Ozon kept
// its old coordinates while the associated lobby moved to the corner.
export function formerMedvedevHall(w,data){
  const q=w.sites?.medCentres57,s=data.interior,lobby=s?.lobby
  if(!q||lobby?.type!=='mall'||![1156,1306].includes(lobby.id)||s.id!==lobby.id)return
  const valid=(o,p)=>o.id===p.id&&o.name===p.name&&o.type===p.type&&Math.hypot(o.x-p.x,o.z-p.z)<.004
  const hall=q.earlier.find(({old})=>valid(old,lobby))
  if(!hall||!(Math.hypot(lobby.x-data.location.x,lobby.z-data.location.z)<12))return
  const d=hall.d,link=q.earlier.find(({old})=>valid(old,s))
  const unit=link?.d??w.doors[s.id],t=link?.t??unit?.tenants.find(t=>valid({...unit,name:t.name,type:t.type},s))
  if(!t||unit.b!==d.b||t.type==='mall'||!unit.tenants.includes(t))return
  const yaw=Math.atan2(-d.nx,d.nz)
  return {...data,view:yaw,location:{x:d.x+d.nx*1.12,z:d.z+d.nz*1.12,yaw},
    interior:{...s,id:unit.id,x:unit.x,z:unit.z,name:t.name,type:t.type,lobby:{...lobby,x:d.x,z:d.z,id:d.id,relocated:true}}}
}
