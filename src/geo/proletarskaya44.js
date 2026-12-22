import {edge} from './blocks.js'

// The OSM footway is split into three short segments at each overlap.
// Above ground the two blocks keep their full footprints. Below the
// lintel the side of each block steps back toward its own stairwells.
export const courtPassages=[
  [735,7847,81972],[725,7846,81977],[743,7845,81982],[742,7844,81987]
]
const base=3.08,half=1.36

function recess(w,b,index,other,box){
  const ring=b.p,q=ring.slice(),front=edge(ring,index),a=index*2,c=(a+2)%8
  function move(i,k){
    const x=ring[k]-ring[i],z=ring[k+1]-ring[i+1]
    const fraction=half/Math.abs(front.nx*x+front.nz*z)
    q[i]+=fraction*x
    q[i+1]+=fraction*z
  }
  move(a,(a+6)%8)
  move(c,(c+2)%8)
  // Road nodes are rounded to decimetres and adjacent walls are not
  // perfectly parallel. The two ceiling halves overlap slightly.
  const dx=front.nx*.066,dz=front.nz*.066
  const p=[ring[a]+dx,ring[a+1]+dz,ring[c]+dx,ring[c+1]+dz,q[c],q[c+1],q[a],q[a+1]]
  const beam={p,...box(p),base,h:b.h}
  const trim=i=>(other.p[i]-front.x)*front.nz-(other.p[i+1]-front.z)*front.nx
  const ends=index===3?[trim(4),trim(2)]:[trim(0),trim(6)]
  b.courtPassage={index,half,ends}
  b.groundWings=[{p:q,...box(q),h:base}]
  b.upperVias=[beam]
  w.layers.ceilings.insert(beam,beam.left,beam.top,beam.right,beam.bottom,5)
}

export function proletarskayaPassages(w,box){
  for(const [a,b,id] of courtPassages){
    const north=w.buildings[a],south=w.buildings[b]
    if(north?.suburbHome!=='address44'||south?.suburbHome!=='address44'||
      north.p.length!==8||south.p.length!==8||north.groundWings||south.groundWings)continue
    const points=[[north,6],[south,4],[north,0],[south,2]]
    if(!points.every(([house,i],j)=>{
      const s=w.segments[id+Math.min(j,2)],p=j===3?s?.b:s?.a
      return s?.r.type==='footway'&&p.x===house.p[i]&&p.z===house.p[i+1]
    }))continue
    recess(w,north,3,south,box)
    recess(w,south,1,north,box)
  }
}
