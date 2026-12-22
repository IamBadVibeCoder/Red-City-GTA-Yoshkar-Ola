import {edge} from './blocks.js'

const nagornaya='Нагорная улица, ',engels='улица Энгельса, '
const labour='Профсоюзная улица, '
const houses=[
  [23052,'улица 8 Марта, 16',1,'wood','#3e7177','#186154',3.13,3,1.08,0x184936],
  [23053,'улица 8 Марта, 18/16',1,'wood','#6d9db3','#8c4943',2.24,5,1.18,0x754937,true],
  [21430,'улица Тельмана, 15/1',1,'siding','#d0ccb2','#49614d',2.24,3,1.306,0x214737],
  [2102,'улица Тельмана, 16/41',1,'siding','#e9d3ae','#64564c',2.17,3,6.14,0x793f35],
  [23078,'улица Тельмана, 17/2',1,'wood','#9e8058','#777369',2.19,1,1.36,0x714037,true],
  [23262,nagornaya+'46',2,'brick','#bd7352','#844f3f',1.805,0,3.352,0x904635,true],
  [6405,labour+'30',1,'siding','#d0cdc1','#787065',1.711,0,3.108,0x71352d,true],
  [6431,labour+'33',2,'brick','#b48a63','#6e4c3a',1.857,4,.611,0x52342a,true],
  [6410,labour+'40',2,'siding','#e2d7b6','#7f3833',2.067,0,4.69,0x8c362e,true],
  [6407,labour+'45',2,'brick','#bb6e42','#8b4935',2.146,8,.62,0x593324,true],
  [6336,nagornaya+'38',1,'wood','#6696a4','#984731',2.219,0,6.11,0x596857],
  [6335,nagornaya+'42',2,'brick','#bd8650','#6d3942',1.736,2,2.426,0x8c3324,true],
  [6439,nagornaya+'45',1,'wood','#b6ad78','#ac9b85',2.348,0,8.514,0x597789,true],
  [6545,engels+'43/49',1,'brick','#b69a7f','#59483d',2.55,1,4.267,0x54382d,true],
  [6562,engels+'47',1,'wood','#325b74','#72685c',2.45,5,9.599,0x4c4940,true]
]

export function hillHomes(w){
  const homes=[]
  for(const [id,address,levels,material,color,roof,cottageRise,index,u,fence,hip]of houses){
    const b=w.buildings[id]
    if(b?.addr!==address||b.parts||b.doors.length||b.volumes||b.year||b.structure||b.bitvy51)continue
    const e=edge(b.p,index)
    if(u<0||u>e.length)continue
    Object.assign(b,{type:'house',levels,h:levels===2?6.48:3.58,material,color,roof,cottageRise,
      roofShape:hip?'hipped':'gabled',bitvy51:true,lebedeva52:true})
    if(id===23052)b.roofShape='gambrel'
    if(id===23053)b.ridgeEdge=5
    b.bitvyNumber={...e.point(u),nx:e.nx,nz:e.nz}
    if(fence&&b.plot){
      const {x,z,angle}=b.plot
      for(const p of w.layers.plotFence.around(x,z,11)){
        if(!p.origin&&p.angle===angle&&Math.hypot(p.x-x,p.z-z)<11){
          p.color=fence
          p.finish=1
        }
      }
    }
    homes.push(id)
  }
  return homes
}
