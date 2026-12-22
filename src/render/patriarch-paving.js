import {packFacade,restoreFacade} from './facade-data.js'
import {facadeChunks} from './shadow-range.js'
import {cityInscription} from './river-margin.js'
import * as T from 'three'
import {DistrictBatch as Batch} from './district-batch.js'
import {random} from './mesh.js'
import {Wall,metal,turn} from './masonry.js'

function lamp(b,lit,x,z,a){
  const f=new Wall(b,x,z,a)
  f.cylinder(metal,0,.01,0,.22,.21,.21)
  f.cylinder(metal,0,.22,0,.175,.42,.13)
  f.cylinder(metal,0,.64,0,.09,3.83,.065)
  f.cylinder(metal,0,4.42,0,.134,.18,.065)
  for(const s of [-1,1]){
    f.bar(metal,[0,3.57,0],[s*.52,4.01,0],.039)
    f.bar(metal,[0,4.15,0],[s*.52,4.01,0],.046)
  }
  for(const s of [-1,0,1]){
    const y=s===0?4.56:4.04,u=s*.52
    f.cylinder(metal,u,y-.13,0,.056,.127,.168,5)
    lit.cylinder(0xffdfac,...f.point(u,y,0),.146,.46,.217,5,a)
    f.cylinder(metal,u,y+.44,0,.286,.19,.065,5)
    f.cylinder(metal,u,y+.61,0,.055,.16,.012,5)
    for(const dir of [-1,1]){
      const dx=dir*.13
      f.bar(metal,[u+dx,y,0],[u+dir*.2,y+.46,0],.019,3)
    }
  }
}

function rail(b,{a,b:z,c,d,length,angle}){
  const f=new Wall(b,(a+c)*.5,(z+d)*.5,angle)
  f.box(0x9d8b7e,0,.11,0,length+.18,.22,.46)
  for(const y of [.29,.92,1.08])f.box(metal,0,y,0,length+.14,.051,.056)
  const n=Math.ceil(length/2.42)
  for(let i=0;i<=n;i++){
    const u=(i/n-.5)*length
    f.box(metal,u,.69,0,.103,1.18,.106)
    f.box(metal,u,1.196,0,.174,.071,.173)
    if(i===n)continue
    for(let k=1;k<=5;k++){
      const v=u+k*length/(6*n)
      f.rect(metal,v,.681,0,.036,.808)
      if(k===3){
        f.ring(metal,v,.61,0,.24,.207,8)
        f.ring(metal,v,.61,0,.09,0,4)
      }
    }
  }
}

function planter(b,x,z,rand){
  b.cylinder(0x644337,x,.02,z,.43,.44,.69,8)
  b.cylinder(0xaf8073,x,.46,z,.74,.12,.74,8)
  b.cylinder(0x463023,x,.58,z,.67,.031,.67,8)
  for(let j=0;j<12;j++){
    const u=x+Math.sin(j*turn/12)*.48,v=z+Math.cos(j*turn/12)*.48
    b.cylinder(j%2?0x344c31:0x6a873f,u,.45,v,.07,.29+rand()*.05,.2,4)
    b.cylinder(j%3===0?0xf9b130:0xa94731,u,.73,v,.09,.13*rand()+.04,.156,5)
  }
}

function lights(group,lit){
  const mat=new T.MeshBasicMaterial({vertexColors:true})
  const o=lit.build(mat,group)
  if(!o){mat.dispose();return}
  o.userData.ownMaterial=true
  return lightCycle(mat)
}
function lightCycle(mat){
  return minutes=>{
    const night=minutes<425||minutes>=1070
    mat.color.setScalar(night?1.71:.62)
  }
}

import {pierObjects} from './pier.js'
export function square(b,world,group){
  if(world.sites.pier)pierObjects(b,true)
  const {square,fences,lamps,planters}=world.sites
  if(!square)return
  cityInscription(b,true)
  const lit=new Batch(),rand=random(72440)
  for(const f of fences)rail(b,f)
  for(const p of lamps)lamp(b,lit,p.x,p.z,p.angle)
  for(const p of planters)planter(b,p.x,p.z,rand)
  return lights(group,lit)
}

// Only geometry inputs travel to the worker. Lamp objects in the world
// can also carry references to destructible props and the street graph.
export function pavingPlan({sites:s}){
  if(!s.square||!s.lamps?.length)return null
  return {square:true,pier:!!s.pier,
    fences:s.fences.map(({a,b,c,d,length,angle})=>({a,b,c,d,length,angle})),
    lamps:s.lamps.map(({x,z,angle})=>({x,z,angle})),
    planters:s.planters.map(({x,z})=>({x,z}))}
}
export function preparePaving(sites){
  const b=new Batch(),group=new T.Group()
  square(b,{sites},group)
  b.build(new T.MeshLambertMaterial(),group,true)
  facadeChunks(group,Infinity)
  return group.children.map(m=>packFacade(m.geometry))
}
export function installPaving(group,base,[bulbs,stone]){
  const lamp=new T.MeshBasicMaterial({vertexColors:true})
  const glass=restoreFacade(bulbs,lamp,false)
  glass.userData.ownMaterial=true
  group.add(glass,restoreFacade(stone,base))
  return lightCycle(lamp)
}
