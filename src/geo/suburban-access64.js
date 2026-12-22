import {courtApron} from './court-aprons.js'

// In metres. All incident road polylines share one node, including at a
// cul-de-sac joined to a path. Coordinates refer to the unmodified map.
export const suburbBends64=[
  // Oraya 53. Move the shared vertex with the crossing lane, including the dead end.
  [[3764,16316],350.1,-1322.5,351.154,-1322.108],
  [[16316],338.9,-1292.2,339.953,-1291.809],
  [[17008],4218,-679.5,4217.471,-679.532],
  [[5190,5192],4325.8,-1232.9,4325.57,-1232.692],
  [[5236],4348.2,-437.5,4347.62,-436.53],
  [[5190],4367.3,-1199.8,4366.965,-1199.499],
  [[1433],4640.7,-2159.7,4640.39,-2159.708],
  [[12394],4774.2,-1619,4774.245,-1619.623],
  [[4189],5381.1,-416.6,5382.602,-417.121],
  [[15704],5466.5,260.8,5466.834,260.388],
  [[17689],5548.3,-1835.5,5547.714,-1835.282],
  [[7132],-7939.6,628.6,-7939.573,628.291],
  [[4478,5132],-7065.9,-914.3,-7065.756,-914.025],
  [[4478,5133],-7081.4,-899.2,-7081.078,-898.59],
  [[5126,5133],-7093.4,-886.5,-7093.236,-886.237],
  [[6261],-6351,-202,-6350.691,-201.972],
  [[6768],-5243.3,-459.9,-5244.108,-459.84],
  [[17723],-5110.8,320.1,-5113.314,320.465],
  [[5020,16846],-4983.3,-318.1,-4983.609,-318.078],
  [[13160],-5071.3,-131.2,-5073.218,-130.987],
  [[7162],-4912.7,107.8,-4912.591,108.415],
  [[17727],-4911.6,55.7,-4911.731,55.089],
  [[18421],-4835.5,236.7,-4835.368,237.311],
  [[4990],-4544.6,97.4,-4544.292,97.364],
  [[14593],-4552.5,1484.5,-4552.15,1482.949],
  [[12378],-5031.2,247.5,-5032.359,247.444],
  [[12738],5635.4,-203.6,5635.597,-202.567],
  [[12738],5569.9,-191.1,5570.097,-190.067],
  [[5209,5212],4831.9,321.6,4832.064,322.321],
  [[17692,17705],5638.5,-1428.8,5636.657,-1428.363],
  [[17707],5666.5,-1428.7,5666.653,-1428.044],
  [[17713],5684.7,-1437.8,5684.852,-1437.151],
  [[10257,10260,10261],-8312.3,-413.5,-8312.194,-411.528],
  [[10261],-8312.4,-415.1,-8314.37,-414.974],
  [[2512,17306,17314],3558.4,837.5,3559.732,837.645],
  [[2512,17282],3549.4,920.4,3550.772,920.549],
  [[3679,13599,13603],-528.9,141.7,-528.436,140.475],
  [[3683,3689,9081],-503,151.4,-502.84,150.972],
  [[2769,4300],4920.7,-1980.8,4920.791,-1980.821],
  [[4300],4904.3,-2051.3,4906.158,-2051.999],
  [[17911,17915],3549.7,323.9,3550.407,324.414],
  [[17911,17912],3526.5,355.8,3526.866,356.066],
  [[3745],304.6,-1073,305.159,-1072.799],
  [[3745,15236],327.8,-1137.6,328.302,-1137.42],
  [[2731,4464],3277.4,1144.8,3277.511,1143.741],
  [[5042],-5331.3,-407.2,-5331.354,-407.873],
  [[5042,16572],-5237.4,-414.7,-5237.409,-414.809],
  [[12990,12992],259.2,111,259.335,110.663],
  [[12990,14824],248,106.5,248.132,106.172],
  [[6376,17658],2786.8,1096,2787.33,1095.1]
]

// A sign stays on its boarding marker. Only the sidewalk centre line
// goes round it. Preserve all the pre-existing nodes and link numbers.
export const walkBends64={
  83610:[[43],[47,.756],[54,.756],[57]], // ПМК, Гагарина
  69791:[[35],[40,-1.16],[47,-1.16],[52]], // Советская (Почта)
  59639:[[124],[127,1.055],[130.1,1.055]], // sign by the junction
  38790:[[11],[16,-1.76],[24,-1.76],[32,-.88],[43]]
}
const walls={
  89928:[42.74,55.37], // two approaches outside the school footbridge
  59898:[6.31,11.67]   // covered link between the two low wings
}
export function deferSuburb64(w,s,index){
  if(s.r.drive)return false
  // At Loginova 10 the indoor retail aisle retains
  // both original endpoints. Trim only the approach to each exterior wall.
  if(s.id===73377||s.id===73386){
    ;(w.access64??=[]).push({s,index,rule:s.id===73377?.625:-.625})
    return true
  }
  const turns=walkBends64[s.id],cut=walls[s.id]
  if(!turns&&!cut)return false
  const at=(u,d=0)=>[s.a.x+s.dx*u-s.dz*d,s.a.z+s.dz*u+s.dx*d]
  const rule=turns?[null,...turns.map(o=>at(...o)),null]:[null,at(cut[0])]
  const far=cut?{b:s.b,start:at(cut[1])}:null
  ;(w.access64??=[]).push({s,index,rule,far})
  return true
}

export function finishSuburb64(w,vertex,finish){
  const paths=w.access64
  if(!paths)return
  w.pendingWalks=paths
  finish(w,vertex)
  delete w.access64
  const ends=w.sites.suburb64={}
  for(const {s,far} of paths)if(far){
    const {b,start}=far,a=vertex(...start),len=Math.hypot(b.x-a.x,b.z-a.z)
    const r={...s.r,p:[a.x,a.z,b.x,b.z]}
    const link=ends[s.id]={id:w.segments.length,r,a,b,len,freight:0,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
    w.roads.push(r)
    w.segments.push(link)
    a.links.push(link)
    b.links.push(link)
    w.layers.segments.insert(link,a.x,a.z,b.x,b.z,r.width*.5)
  }
}

// OSM 395397687. The grandstand is supported by five front columns
// and two returns at the rear. Keep the polygon above the opening so
// the ceiling, camera, sight lines and minimap all describe one building.
export function hippodrome64(w,box){
  const b=w.buildings[16939]
  if(b?.p[6]!==-8312.4||b.p[7]!==-415.1||b.p.length!==26||!w.sites.suburb64)return
  const angle=-.075854,x=b.p[6],z=b.p[7],c=Math.cos(angle),s=Math.sin(angle)
  const at=(u,d)=>[x+u*c-d*s,z+u*s+d*c]
  b.h=7.805
  const a=b.p,base=4.04
  const part=(p,h=base)=>({p,h,...box(p)})
  const pins=[[-4.139,-2.14],[-3.243,-1.586],[-.616,-.486],[2.015,-1.786],[2.81,-2.075],
    [-5.721,-7.76],[4.218,-7.66]]
  const posts=pins.map(([u,d])=>{
    const p=[],r=.232
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5
      p.push(...at(u+r*Math.sin(a),d+r*Math.cos(a)))
    }
    return {...part(p),u,d,r}
  })
  const west=part([...a.slice(0,4),...a.slice(20)])
  const east=part(a.slice(10,20))
  const span={...part([...a.slice(2,12),...a.slice(18,22)],b.h),base}
  b.groundWings=[west,east,...posts]
  b.upperVias=[span]
  w.layers.ceilings.insert(span,span.left,span.top,span.right,span.bottom,5)
  const park=b.hippodrome64=w.sites.hippodrome64={angle,x,z,base,posts,span}
  const ground=[[-32.32,-4.21],[-5.58,-4.47],[-6.72,-9.61],[-6.67,-16.78],
    [5.26,-16.53],[5.24,-9.54],[3.82,-4.35],[31.46,-4.06],[31.46,5.61],[20.88,5.64],
    [15.226,10.36],[9.46,13.835],[4.46,15.18],[1.24,15.74],[-2.03,15.74],
    [-6.031,15.017],[-12.56,12.924],[-17.42,9.938],[-21.383,5.63],[-32.32,5.63]]
  park.apron=courtApron(w,{p:ground.flatMap(o=>at(...o)),access:false,kerbs:[9,10,11,12,14,15,16,17]})
}

// Service lanes beside existing stairs, measured to the outside of
// both handrails. Retain the drive and the original OSM width on other
// sections of the same way, including at the cross streets.
export const porchWidths64={
  85310:3.119,88348:2.912,88364:3.15, // Single-lane drives by Oraya 53, 47 and 49
  17989:3.18,19650:3.29,19651:2.9,19652:3.65,23903:4.08,23904:3.02, // Героев Сталинградской Битвы
  24643:3.22,24658:3.19,24685:3.72,75144:3.68, // Ленинский, 32
  24892:3.31,24926:3.12,24959:3.54,24975:3.92, // Пролетарская
  27763:3.2,28914:5.46,31076:3.03,31077:3.26,72411:2.87,90478:3.04,
  12225:3.36,12226:3.36,25116:4.08,40734:4.22,41131:4.21,41384:3.83,43296:3.69,43480:3.72,48782:4.06,
  74719:3.69,79437:3.28,83202:4.18,88363:4.18,
  23630:3.216, // Single lane alongside the porches at Eshkinina 6A.
  23631:4.12,79037:4.12,79038:4.12,79039:4.12,79040:4.12, // Inside the courtyard on Eshkinina 6.
  80083:2.99 // Single-lane access behind Chavayna 36 alongside the corner vestibule.
}
export function approachWidth64(s){
  // These two short stretches have deep, separately paved parking
  // pockets. A vehicle can turn on the apron outside the travel lane.
  if(s.id===31076||s.id===19651)s.pavedPocket=true
  const width=porchWidths64[s.id]
  if(width&&s.r.drive&&s.r.width>width)s.r={...s.r,width,fitted:true}
}
