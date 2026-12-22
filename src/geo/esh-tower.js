import {listedBranches} from './branches.js'
import {edge} from './blocks.js'
import {clearanceTools,entranceFrame,localFrame,awning} from './civic-square.js'

// The residential tower and its two-storey annex share one OSM outline.
// Neither the annex nor the four suspended parts fill the main shaft.
export function towerIndex(world,box,contains){
  world.observation=[]
  const b=world.buildings[29722]
  if(b?.addr!=='улица Эшкинина, 2'||b.parts?.length!==6||b.parts[0].p.length!==50||
    b.parts[0].h!==49.6||b.parts[1].h!==6.2||b.parts[2].base!==49.6)return
  b.seventh=true
  b.h=b.parts[0].h
  Object.assign(b.parts[0],box(b.parts[0].p))
  for(const a of b.parts.slice(2)){
    Object.assign(a,box(a.p))
    world.layers.ceilings.insert(a,a.left,a.top,a.right,a.bottom,5)
  }
  const main=world.doors[6997],centre=world.doors[6998]
  if(main?.b!==b||centre?.b!==b||!main.porch?.estimated||!centre.porch?.estimated)return
  const {move,steps,reserve,barrier,post}=clearanceTools(world)
  // Two independent housing registers give a single residential entrance.
  // Keep the existing IDs and reuse the second generated western porch for
  // the public centre in the low wing. There is no through passage.
  const e=edge(b.p,5),u=2.183,p=e.point(u,.921)
  Object.assign(main.porch,e.point(u),{i:5,u,nx:e.nx,nz:e.nz})
  move(main,localFrame(p.x,p.z,e.angle))
  b.porches.splice(b.porches.indexOf(centre.porch),1)
  delete centre.porch
  delete centre.extra
  delete centre.label
  delete centre.theme
  const f=edge(b.p,18),q=f.point(14.86)
  move(centre,localFrame(q.x,q.z,f.angle))
  const t={...f.point(14.86,-4.21),name:'Республиканский центр «Доверие»',type:'social_facility',
    addr:b.addr,building:b.id,estimated:true,source:'doverie12'}
  centre.tenants.push(t)
  world.pois.push(t)
  world.layers.pois.insert(t,t.x,t.z)
  if(world.coverage){
    world.coverage.entrances++
    world.coverage.named++
    world.coverage.listed++
  }
  // The upper hall is a fictional visit. The historical project for a
  // restaurant is not evidence that a restaurant currently operates here.
  const list=listedBranches(world,contains,[
    ['Седьмое небо','events_venue','sky17',[[b.id,b.addr,0,3.094]]]
  ])
  if(list.length){
    list[0].level=17
    const a=edge(b.p,0)
    reserve(a.point(-.4,2.1),a.point(a.length+.33,2.1),5.08)
    awning(world,entranceFrame(world.doors.at(-1)),-3.123,3.123,0,1.98,3.395,3.705)
  }
  world.observation=[t,...list]
  steps(centre,2.638,.872,6,2.117,4.412)
  awning(world,entranceFrame(centre),-4.837,4.837,0,3.718,3.746,4.223)
  const wing=entranceFrame(centre)
  for(const k of [-1,1]){
    post(wing.at(k*4.354,3.323),.061,3.783)
    barrier(wing.at(k*3.491,.748),wing.at(k*4.031,.748),.719,1.138)
  }
  reserve(f.point(4,3.4),f.point(f.length,3.4),7.66)
  reserve(e.point(-1,1.3),e.point(6,1.3),2.88)
}
