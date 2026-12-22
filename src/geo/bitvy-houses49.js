import {edge} from './blocks.js'
import {installWings} from './wings46.js'

const street='улица Героев Сталинградской Битвы, '
// A brick front gable faces the street at No. 74. The grey metal
// roof of the adjoining gatehouse ends below the main eaves.
// The white house at No. 63 has a smaller red garage to its south.
function annex(b,box){
  const high=b.id===1386,p=b.p
  if(p.length!==(high?12:16))return
  const head=(...indices)=>indices.flatMap(i=>p.slice(2*i,2*i+2))
  const e=edge(p,4),t=e.nz*(p[2]-e.x)-e.nx*(p[3]-e.z)
  const {x,z}=e.point(t)
  const volumes=high?[
    [[...head(1,2,3,4),x,z],[1,2,3,4,-2]],
    [[...head(0,1),x,z,...head(5)],[0,-1,4,5]]
  ]:[
    [head(1,2,3,4,5),[1,2,3,4,-2]],
    [head(0,1,5,6,7),[0,-1,5,6,7]]
  ]
  const parts=volumes.map(([p],k)=>({p,h:k?2.79:b.h}))
  const split={...b,parts,roofShape:'flat'}
  const rule=volumes.map(([,sides],k)=>[parts[k].h,[],sides])
  if(!installWings(split,box,[b.id,b.h,p[0],p[1],rule]))return
  const [main,shed]=split.volumes
  main.roofShape=b.roofShape
  Object.assign(shed,{garage49:true,cottageRise:0,roof:'#898477',material:'brick'})
  b.volumes=split.volumes
  b.wingHeights=shed.h
}

export function bitvyHouses49(w,box){
  const homes=[
    [6329,61,1,'wood','#e0e1cd','#6f645a',2.93,'hipped'],
    [6340,63,1,'siding','#e5e3d6','#a18e78',2.06,'gabled'],
    [1390,70,2,'brick','#d1c7b1','#786b60',3.76,'hipped'],
    [1393,72,1,'wood','#735d4e','#655d58',2.87,'gabled'],
    [1386,74,1,'brick','#b76c50','#6c6862',3.48,'gabled']
  ]
  for(const [id,n,levels,material,color,roof,cottageRise,roofShape]of homes){
    const b=w.buildings[id]
    if(b?.addr!==street+n||b.structure||b.year||b.parts||b.doors.length)continue
    Object.assign(b,{type:'house',levels,h:(levels*31+6)/10,material,color,roof,roofShape,cottageRise,bitvy49:n})
    const [side,u]=({61:[2,4.14],63:[4,6.18],70:[2,.694],72:[0,4.23],74:[2,6.02]})[n]
    const edgeAt=edge(b.p,side)
    b.bitvyNumber={...edgeAt.point(u),nx:edgeAt.nx,nz:edgeAt.nz}
    if(b.plot){
      const {x,z,angle}=b.plot
      for(const f of w.layers.plotFence.around(x,z,11)){
        if(f.angle===angle&&!f.origin&&Math.hypot(f.x-x,f.z-z)<11){
          f.color=n===61?0x8c9492:n===63?0xc2c3ad:0x42715a
          f.finish=n===63?0:1
        }
      }
    }
    if(n===74||n===63)annex(b,box)
  }
}
