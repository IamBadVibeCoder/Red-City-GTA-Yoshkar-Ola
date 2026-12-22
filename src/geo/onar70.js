import {movePoint} from './branches.js'
import {edge} from './blocks.js'
import {installRetail} from './retail47.js'
import {placeNumberedPorch} from './medvedevo-homes41.js'
import {courtApron} from './court-aprons.js'

export const portico70=[2.702,5.48,8.26,11.038],line70=2.37,centre70=6.87
// A shallow curved display window under the south balcony.
export const onarBay70={u:5.72,r:6.16,depth:1.393,steps:7}
export function curve70(){
  const {u,r,depth,steps}=onarBay70,a=Math.acos(1-depth/r)
  return Array.from({length:steps+1},(_,i)=>{
    const t=(i*2/steps-1)*a
    return [u+Math.sin(t)*r,depth-r+Math.cos(t)*r]
  })
}

function bay(w,e){
  let a
  for(const [u,v] of curve70()){
    const b=e.point(u,v)
    if(a){
      const len=Math.hypot(b.x-a.x,b.z-a.z)
      const s={a,b,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
      w.layers.fixed.insert({s,r:.091,top:4.29,onar70:true},a.x,a.z,b.x,b.z,2.4)
    }
    a=b
  }
}

export function onar70(w,contains,box){
  const b=w.buildings[3079],m=w.buildings[8016],r=w.buildings[29652]
  if(!w.sites.sovetskaya69||w.sites.onar70||w.doors[732]?.b!==b||w.doors[1124]?.b!==m||w.doors[2055]?.b!==r)return
  const site=w.sites.onar70={first:w.doors.length,earlier:[],doors:[]}
  const out=[],old={732:[470.582,-175.355],1124:[4611.284,-690.637],2055:[4639.26,-700.106]}
  installRetail(w,b,[
    [732,'letual',6,centre70,[["Л'Этуаль","10:00-21:00"]]],
    [0,'ceilings',10,7.23,[['Потолки12.рф','Mo-Fr 08:00-19:00; Sa-Su 09:00-18:00','office']]]
  ],contains,out,'onar70',old,[])
  if(!b.onar70)return
  b.h=8.12
  b.year=1938
  const t=w.doors[732].tenants[0]
  movePoint(w.layers.pois,t,{...edge(b.p,6).point(centre70,-2.61),estimated:true,
    addr:b.addr,savedTill:t.savedTill??[t.x,t.z,t.tillName??t.name].join('|')})
  b.porches??=[]
  placeNumberedPorch(w,b,10,4.264,1,null,3,'onar70')
  bay(w,edge(b.p,4))
  for(const u of portico70){
    const p=edge(b.p,6).point(u,line70)
    w.layers.fixed.insert({...p,r:.389,top:7.18,onar70:true},p.x,p.z,p.x,p.z,1.4)
  }
  courtApron(w,{p:[467.9,-168.6,474.2,-166.2,485.3,-191.7,473.1,-196.4,
    468.1,-183.6,473.1,-181.7],material:'stone',access:false})
  forecourts70(w,r,box)
  installRetail(w,m,[
    [1124,'clinic',1,5.65,[['Стоматология на Медицинской','Mo-Fr 08:00-18:00'],
      ['Звениговский','08:00-20:00','butcher'],['Wildberries','08:00-22:00','outpost']]],
    [0,'sauna',3,5.43,[['Сауна на Медицинской','24/7','sauna']]]
  ],contains,out,'onar70',old,[])
  installRetail(w,r,[[2055,'climate',1,15.12,[['Русклимат','09:00-18:00']]]],contains,out,'onar70',old,
    [[2055,'Магнит','Русклимат','supermarket','hvac']])
  const store=w.doors[2055].tenants[0]
  if(store?.onar70==='climate')movePoint(w.layers.pois,store,{...edge(r.p,1).point(14.03,-3.41),estimated:true})
  return out
}

function forecourts70(w,r,box){
  // The western leaf of the glass entry lands at 4632.3,-696.3.
  // Move the entire footprint, preserving its depth and service lane.
  const layer=w.layers.buildings
  for(const bin of layer.bins.values()){
    const at=bin.indexOf(r)
    if(at>=0)bin.splice(at,1)
  }
  r.p=r.p.map((q,i)=>q+(i%2?4.26:-.43))
  Object.assign(r,box(r.p))
  layer.insert(r,r.left,r.top,r.right,r.bottom,5)
  courtApron(w,{p:[4628.08,-696.51,4627.77,-701.23,4654.79,-699.68,4654.34,-694.69]})
  courtApron(w,{p:[4631.8,-701.18,4632.13,-707.11,4655.38,-705.41,4655.01,-699.28]})
  courtApron(w,{p:[4602.23,-694.83,4614.9,-694.3,4615.14,-692.93,4626.5,-692.37,4626.99,-701.56,4602.73,-702.54],material:'grit'})
  courtApron(w,{p:[4601.68,-678.43,4604.99,-678.31,4607.18,-709.09,
    4612.6,-723.9,4607.68,-724.11,4603.6,-710.01],material:'grit',access:true})
  courtApron(w,{p:[4601.72,-681.9,4601.19,-676.11,4606.24,-673.73,
    4620.22,-672.64,4620.47,-676.95,4607.11,-677.74,4605.1,-680.48],material:'grit'})
  // Around the gable of No. 8, the unsealed drive bends west at the trees.
  courtApron(w,{p:[4354.91,-740.35,4356.47,-730.26,4356.14,-708.99,4354.92,-693.88,
    4351.89,-673.88,4355.83,-673.52,4359.35,-693.29,4360.38,-709.1,
    4360.95,-731.88,4362.44,-739.77],material:'grit',access:true})
}
export function stoops70(w,steps){
  if(!w.sites.onar70)return
  const clinic=w.doors[1124],climate=w.doors[2055]
  if(clinic.onar70)steps(clinic,1.135,2.833,1.319,.898,6,clinic,true)
  if(climate.onar70)steps(climate,1.29,1.967,1.643,.272,2,climate,false)
}

// The previous centreline crossed the full width of the doorstep. Shift
// all arms of the same three junctions, including the crossing path.
export const onarLane=[
  [[14714,16660],447,-233.4,445.23,-234.099],
  [[14714,63],445,-228.3,443.09,-229.052],
  [[14714,13096,14712],425.6,-178.1,423.69,-178.844]
]
