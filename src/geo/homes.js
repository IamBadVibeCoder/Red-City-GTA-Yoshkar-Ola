import {edge} from './blocks.js'

// Kirova 25 has public entrances at both ends of each vestibule. Local
// offsets are estimates and no flat or entrance numbers are inferred.
// Numbered through halls are paired separately by pairPorches().
export function throughEntrances(world){
  const b=world.layers.buildings.at(2765.7,-793.3).find(b=>
    b.addr==='улица Кирова, 25'&&b.p.length===12&&b.p[0]===2765.7&&b.p[1]===-793.3)
  if(!b)return
  b.kirov=true
  b.year??=2024
  b.type='apartments'
  const make=(i,e,u,side)=>{
    const {nx,nz}=e
    const porch={...e.point(u),nx,nz,i,u,estimated:true,side}
    return {...e.point(u,1.091),nx,nz,b,extra:true,tenants:[],
      label:'Подъезд · '+(side==='court'?'со двора':'с улицы'),theme:'residential',porch}
  }
  for(const [i,j,positions] of [[0,2,[14.63,38.573,69.216,94.668]],[5,3,[14.789,45.563]]]){
    const a=edge(b.p,i),c=edge(b.p,j)
    for(const u of positions){
      const A=make(i,a,u,'court')
      const v=(A.x-c.x)*c.nz-(A.z-c.z)*c.nx
      const B=make(j,c,v,'street')
      if([A,B].some(p=>world.blocked(p.x,p.z,.528)||
        world.blocked(p.x+1.91*p.nx,p.z+1.91*p.nz,.544)||
        b.doors.some(d=>Math.hypot(p.x-d.x,p.z-d.z)<4.378)))continue
      A.opposite=B;B.opposite=A
      for(const d of [A,B]){
        d.id=world.doors.length
        world.doors.push(d)
        b.doors.push(d)
        b.porches.push(d.porch)
        world.layers.doors.insert(d,d.x,d.z)
      }
    }
  }
}
