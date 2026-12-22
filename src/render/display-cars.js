// Compact static demonstration cars. The wheel arches, paint, glazing and
// light clusters are separate parts of the same neighbourhood mesh, so an
// entire showroom can survive a tile rebuild without live vehicle objects.
import {shade} from './mesh.js'
import {flank} from './venue-parts.js'

const paints=[0xebe9df,0xa73223,0x35485d,0x949c9d,0x1e363e,0xdedacc,0x8c4c33]
const black=0x182127,steel=0x979e9f,chrome=0xc3c6c1,glass=0x283942
export function displayCar(w,u,d,yaw,i){
  const a=flank(w,u,d,yaw)
  const colour=paints[i%paints.length]
  const dark=shade(colour,.51)
  const tall=i%3===0,roof=tall?1.755:1.524,h=tall?1.163:1.012
  const p=(x,y,z)=>a.point(x,y+.153,z)
  const plate=(c,...q)=>a.batch.quad(c,...q.map(v=>p(...v)))
  // Cross-sections run from front to tail. A shorter rear roof and a
  // longer boot distinguish the sedan from the high-roof display model.
  const body=[
    [2.148,.774,.76],[1.874,.888,.862],[1.041,.924,h],[-1.137,.927,h+.043],
    [-1.946,.867,h+.005],[-2.116,.797,h-.107]
  ]
  const rear=tall?-1.563:-1.002
  const lid=[[1.013,.88,h],[.299,.69,roof-.047],[-.275,.694,roof],
    [rear,.68,roof-.023],[tall?-1.96:-1.807,.844,h+.051]]
  const section=([z,x,y],k)=>[k*x,y,z]
  const top=(l,r,c)=>plate(c,section(l,-1),section(l,1),section(r,1),section(r,-1))
  for(let n=0;n<body.length-1;n++)top(body[n],body[n+1],colour)
  for(let n=0;n<lid.length-1;n++)top(lid[n],lid[n+1],n===0||n===3?glass:colour)
  for(const k of [-1,1]){
    for(let n=0;n<body.length-1;n++){
      const l=body[n],r=body[n+1]
      plate(n===0?dark:colour,[k*l[1],.226,l[0]],[k*r[1],.226,r[0]],section(r,k),section(l,k))
    }
    const base=([z])=>[.897*k,h+.043*(1.013-z)*.396,z]
    for(let n=0;n<4;n++){
      const l=lid[n],r=lid[n+1]
      plate(n===3?dark:glass,base(l),base(r),section(r,k),section(l,k))
    }
    if(w.detail){
      const x=.924*k
      plate(chrome,[x,.927*h,1.052],[x,.97*h,-1.546],[x,1.001*h,-1.546],[x,.96*h,1.052])
      plate(black,base([-.229]),base([-.337]),[.702*k,roof-.011,-.337],[.701*k,roof-.011,-.229])
      a.box(colour,1.004*k,h+.339,.773,.245,.113,.154)
      a.box(chrome,.938*k,h+.07,-.147,.038,.06,.231)
    }
    const side=flank(a,.907*k,0,-k*Math.PI/2)
    for(const z of [-1.347,1.36]){
      const x=-z*k
      const n=w.detail?11:7
      side.ring(black,x,.509,.032,.369,0,n)
      side.ring(steel,x,.509,.047,.239,0,n)
      if(!w.detail)continue
      side.ring(black,x,.509,.05,.191,.069,n)
      for(let j=0;j<5;j++){
        const angle=j*1.257-.3
        side.ring(chrome,x,.509,.056,.204,.063,1,angle,angle+.482)
      }
    }
  }
  for(const [k,z,top] of [[1,2.14,.763],[-1,-2.116,h-.104]]){
    const t=flank(a,0,z,k>0?0:Math.PI)
    t.rect(dark,0,.572,0,1.549,.394)
    t.rect(colour,0,(top+.59)*.5+.135,.005,1.549,top-.517)
    t.rect(black,0,.652,.016,k>0?.979:1.501,k>0?.443:.235)
    for(const j of [-1,1]){
      const x=.609*j
      t.rect(k>0?0xeaf0e8:0xb3202a,x,top+.033,.037,.394,.114)
      if(w.detail)t.rect(k>0?chrome:0xea5a4a,x*.89,top+.119,.041,.421,.041)
    }
    if(w.detail){
      t.rect(chrome,0,.607,.042,.575,.169)
      t.rect(0x2a3433,0,.607,.047,.526,.136)
      t.rect(chrome,0,.607,.049,.289,.067)
    }
  }
  // An opaque, shallow patch is enough behind the shopfront to ground the
  // wheels without a dynamic shadow map for each stationary vehicle.
  a.box(0x484644,0,.151,0,1.989,.016,4.244)
}
