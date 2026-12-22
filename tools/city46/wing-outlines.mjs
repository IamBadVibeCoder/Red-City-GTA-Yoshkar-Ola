// Dump just the geometry and doors of mapped parts. Run from the game
// directory with Node >=22, then pass the output to wing-layout.py.
import {World} from '../../src/geo/index.js'
import data from '../../public/data/world.json' with {type:'json'}
const w=new World(data)
const blocks=w.buildings.filter(b=>b.parts?.length).map(b=>({
  id:b.id,addr:b.addr,k:b.type,n:b.levels,h:b.h,p:b.p,holes:b.holes,
  parts:b.parts.map(p=>({p:p.p,h:p.h,b:p.base||0,roof:p.roofHeight||0})),
  year:b.year,structure:b.structure,shape:b.roofShape,arch:b.spans?.length,
  doors:b.doors.map(d=>({id:d.id,name:d.tenants[0]?.name,x:d.x,z:d.z,resident:!!d.porch,nx:d.nx,nz:d.nz}))
}))
console.log(JSON.stringify(blocks))
