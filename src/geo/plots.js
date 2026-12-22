import links from './porch-links.json' with {type:'json'}
// Fences are breakable fixtures. They do not alter the underlying OSM road
// graph or the collision shapes of homes. Leave gates and driveways open.
const colours=[0x724935,0xa88b63,0x766653,0x6a7165,0xa2a089,0x355d59,0x596878,0x508061,0x853c2a,0x805242]

export const plotTint=id=>colours[(id*59+17)%colours.length]

export function* housePlots(world,align=true) {
  const segments=world.sites.plotFence=[]
  const index=world.layers.plotFence=new world.layers.fixed.constructor()
  let indexHouse=0
  for(const b of world.buildings){
    if(!(indexHouse++%320))yield 55+Math.floor(indexHouse*10/world.buildings.length)
    // The shared stair on Olega Koshevogo faces an open forecourt.
    if(b.id===2434&&b.addr==='улица Олега Кошевого, 34')continue
    // The low apartment blocks on Nolka have an open shared street edge.
    if(b.id===18996&&b.addr==='улица Нолька, 45'||b.id===19001&&b.addr==='улица Нолька, 49')continue
    if(b.id===6274&&b.addr==='улица Горького, 25')continue
    // Late retail surveys put doors in these two freestanding buildings.
    // Neither the bakery nor the fuel kiosk has a private garden gate.
    if(b.id===20320&&b.addr==='Медицинская улица, 9Б'||b.id===19219&&b.addr==='улица Строителей, 99Д')continue
    // The 24-hour grocery faces an open paved apron, no garden gate.
    if(b.id===3084&&b.addr==='улица Лебедева, 57Б')continue
    // The garage doors at no. 80 open straight onto a double apron.
    if(b.id===6555&&b.addr==='улица Героев Сталинградской Битвы, 80')continue
    // The chamfered pavilion sits next to the footway at no. 22A.
    if(b.id===16927&&b.addr==='улица Шумелёва, 22А')continue
    // The address is a freestanding shop with three street entrances.
    if(b.id===23211&&b.addr==='бульвар Ураева, 6/1')continue
    if(!b.addr||b.h>7.72||b.doors.length||b.porches.length||b.parts?.length||b.holes)continue
    if(!/^(yes|detached|house|residential|terrace)$/.test(b.type))continue
    const width=b.right-b.left,depth=b.bottom-b.top
    if(Math.min(width,depth)<4.4||Math.max(width,depth)>26.2)continue
    const street=world.nearest(b.x,b.z,33)
    if(!street||street.s.r.width<2.6)continue
    const {p}=b
    const repair=align&&links[b.id]
    let best=-1,u=0,v=0,ox=0,oz=0,length=0,edge=0,area=0
    for(let i=0;i<p.length;i+=2){
      area+=p[i]*p[(i+3)%p.length]-p[i+1]*p[(i+2)%p.length]
      if(repair&&repair[0]*2!==i)continue
      const x=p[i],z=p[i+1],dx=p[(i+2)%p.length]-x,dz=p[(i+3)%p.length]-z
      const len=Math.hypot(dx,dz)
      if(len<5.4)continue
      const facing=((street.z-z)*dx-(street.x-x)*dz)/len
      if(!repair&&facing<street.s.r.width*.5+4.124)continue
      const score=repair?1:facing+.397*len
      if(score>best){
        const position=repair?(repair[1]+.5)/Math.max(1,Math.round(len/3.033)):.5
        best=score;edge=i/2;u=dx/len;v=dz/len;ox=x+dx*position;oz=z+dz*position;length=len
      }
    }
    if(best<0)continue
    const color=plotTint(b.id)
    const angle=Math.atan2(v,u)
    const extent=Math.min(19.5,length+2.7),part=extent/2-1.11
    const n=Math.max(1,Math.floor(part/2.06)),section=Math.min(2.45,Math.max(2.04,part/n))
    const offset=repair?repair[2]*.001:Math.min(4.5,2.669+(b.id%8)*.21)
    let added=0
    for(const dir of [-1,1])for(let i=0;i<n;++i){
      // At Telmana 27 the east end is the garage frontage.
      if(b.id===2664&&edge===1&&dir<0)continue
      const along=dir*(1.134+section*(i+.5))
      const x=ox+along*u-offset*v,z=oz+along*v+offset*u
      if(world.blocked(x,z,1.63))break
      const road=world.nearest(x,z,9,s=>true)
      if(road&&road.d<road.s.r.width*.5+1.93)break
      if(world.layers.doors.at(x,z).some(d=>(x-d.x)**2+(z-d.z)**2<32))break
      if(index.at(x,z).some(q=>(x-q.x)**2+(z-q.z)**2<3.96))break
      const fence={x,z,angle,width:section,h:1.53,kind:'picket',color,finish:b.id%3}
      index.insert(fence,x,z,x,z,2.6)
      segments.push(fence);added++
    }
    if(added){
      const windows=Math.max(1,Math.round(length/3.033))
      const bay=repair?.[1]??Math.floor(windows/2)
      const bayShift=repair?0:((bay+.5)/windows-.5)*length
      const home=!b.year&&!b.structure&&!/администрация/i.test(b.name||'')&&b.levels<=2&&Math.abs(area)<636&&(b.levels!==1||Math.abs(area)>=68)
      b.plot={x:ox,z:oz,angle,offset,edge,bay,bayShift,home}
    }
  }
}
