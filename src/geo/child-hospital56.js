import {edge} from './blocks.js'

// The entrance on Volkova serves the same lobby as the courtyard entrance.
// Keep the original marker, tenant and its save key on the inner wall.
export function childrenHospital56(world) {
  const door=world.doors[2244],b=door?.b,tenant=door?.tenants?.find(t=>t.type==='hospital')
  if(!world.sites?.service55||!tenant||b.id!==29916||b.childHospital56)return
  const i=13,u=9.9,e=edge(b.p,i),{nx,nz}=e
  const p={...e.point(u),nx,nz,i,u,estimated:true}
  const {x,z}=e.point(u,.943)
  const d={x,z,nx,nz,b,id:world.doors.length,tenants:[],label:'Детская городская больница',theme:'hospital',
    extra:true,retailEntry:{door,tenant,p},alternate:door.id,exitLabel:'На улицу Волкова'}
  door.exitLabel='Во двор'
  const first=world.doors[382],fifth=world.doors[1834]
  if(first?.b.id===740&&first.tenants[0]?.type==='clinic')first.tenants[0].addr='улица Чехова, 21'
  if(fifth?.b.id===20333&&fifth.tenants[0]?.type==='clinic')fifth.tenants[0].addr='улица Кирова, 11'
  if(first?.b.id===740)first.b.childClinic56='clinic'
  const republican=world.doors[673]
  if(republican?.b.id===2055)republican.b.childClinic56='republic'
  const schedules=[
    [382,'07:30','07:30-15:00'],[216,'07:30','08:00-13:00'],[2081,'07:30','08:00-15:00'],
    [2167,'08:00','08:00-15:00'],[1834,'08:00','08:00-15:00']
  ]
  for(const [id,open,sat] of schedules){
    const t=world.doors[id]?.tenants.find(t=>t.type==='clinic'&&t.name.startsWith('Детская поликлиника'))
    if(t)t.branchHours=`Mo-Fr ${open}-18:00; Sa ${sat}`
  }
  b.childHospital56=d
  world.doors.push(d)
  world.layers.doors.insert(d,x,z)
  b.doors.push(d)
}
