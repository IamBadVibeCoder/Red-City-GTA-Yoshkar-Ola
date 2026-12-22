import {localFrame,clearanceTools,awning} from './civic-square.js'

// Chainage runs south from the mapped crossing near no. 13. Offsets are
// positive towards the east building line. The four seats and the elk
// are surveyed points. The rest of the rhythm is fitted from street views.
export const promenade=localFrame(1308.4,-31.4,Math.atan2(.93456,-.35582))
export const parkPoint=(u,v)=>promenade.at(u,-v)
export function parkUV(x,z){
  const a=x-promenade.x,b=z-promenade.z
  return {u:a*promenade.c+b*promenade.s,v:a*promenade.s-b*promenade.c}
}
export const cycleAt=u=>3.084-u*.000371
export const gardenSeat=ref=>ref===14426047819||ref===14426047833||ref===14426047854||ref===14426047884
export const ornamentalBays=[-287.49,-244.31,-194.91,-125.92,-43.32,-14.77,42.23,97.93,146.52,188.41]
export const driveways=[-154.51,0,87.46]
export function parkwayIndex(w){
  if(!w.sites.elk||w.segments[62714]?.r.type!=='cycleway')return
  const {post,reserve,barrier}=clearanceTools(w)
  const {angle}=promenade
  const entries=w.sites.parkway={
    lights:[],arches:[],seats:[],trees:[],shrubs:[],beds:[],signs:new Map()
  }
  // The mapped crossing nodes mark the centre of each lane. Move only
  // the traffic signs out of the cycle and foot paths, keeping the marks.
  for(const u of driveways){
    const p=parkPoint(u,1.43)
    for(const q of w.near(p.x,p.z,2.4,'crossings')){
      if(Math.hypot(p.x-q.x,p.z-q.z)>2.4)continue
      const {v}=parkUV(q.x,q.z)
      const bike=v>1.5
      const pos=parkPoint(u+(bike?3.179:-3.174),bike?4.637:-3.37)
      entries.signs.set(q,{...pos,angle:angle+(bike?Math.PI:0)})
    }
  }
  const bay=(u,v)=>({...parkPoint(u,v),u,v})
  // Reserve the main paths and the paved shop apron. Do not mask planting or
  // pedestrian access at either end of the service road through the yard.
  for(let u=-318;u<204;u+=50)reserve(parkPoint(u,.521),parkPoint(Math.min(u+50,204),.521),7.914)
  for(let u=-302;u<196;u+=43)reserve(parkPoint(u,9.58),parkPoint(Math.min(u+43,196),9.58),11.087)
  for(const p of w.sites.recreation)if(p.garden){
    const s={x:p.x,z:p.z,angle,...parkUV(p.x,p.z),swing:p.ref}
    entries.seats.push(s)
    const f=localFrame(p.x,p.z,angle)
    for(const k of [-1,1])barrier(f.at(k*1.435,-.598),f.at(k*1.435,.598),.076,2.388)
    awning(w,f,-1.52,1.52,-.65,.65,2.187,2.453)
    w.benches.push(s)
    w.layers.benches.insert(s,s.x,s.z)
  }
  for(const [x,z] of [[1326,-92.5],[1313.2,-56.6],[1330.3,-105.1]]){
    const i=w.benches.findIndex(p=>p.x===x&&p.z===z)
    if(i===-1)continue
    const list=w.layers.benches.at(x,z),j=list.indexOf(w.benches[i])
    if(j===-1)continue
    // Keep source objects immutable, including on repeated World loads.
    const s={x,z,angle,...parkUV(x,z),mapped:true}
    entries.seats.push(s)
    list[j]=w.benches[i]=s
  }
  for(const u of [-302,-272,-202,-139,-98,-54,9,36,65,112,136,172,196]){
    const s={...bay(u,-4.71),angle}
    entries.seats.push(s)
    w.benches.push(s)
    w.layers.benches.insert(s,s.x,s.z)
  }
  for(const u of ornamentalBays){
    const s=bay(u,-.474)
    entries.arches.push(s)
    for(const k of [-1,1])post(parkPoint(u,s.v+k*2.186),.142,2.239)
    // Keep the walk and the adjacent bicycle lane free. Three spans
    // approximate the curved underside for the camera and projectiles.
    const f=localFrame(s.x,s.z,angle+Math.PI*.5)
    for(const k of [-1,1])awning(w,f,k*1.414,k*2.2,-.12,.12,2.271,3.349)
    awning(w,f,-1.415,1.415,-.12,.12,3.319,3.902)
  }
  for(const u of [-305.96,-292.81,-278.98,-259.21,-245.57,-231.38,-217.83,-203.34,-189.73,
    -175.69,-162.65,-149.21,-135.45,-121.37,-24.12,-10.11,4.35,18.48,32.14,46.27,60.09,73.43,
    81.51,94.47,108.57,122.34,136.22,150.17,164.31,178.56,192.85]){
    const s=bay(u,cycleAt(u)-1.667),bin=parkPoint(u+1.619,s.v)
    entries.lights.push(s)
    post(s,.096,4.122)
    post(bin,.33,.495)
    for(const k of [-1,1])w.sites.civicLamps.push({...parkPoint(u+k*.537,s.v),y:3.774,parkway:true})
  }
  const clear=(u,r)=>driveways.every(x=>Math.abs(u-x)>r+2.35)&&Math.abs(u+311)>r+1&&Math.abs(u-155.88)>r+4
  for(let j=0;j<68;j++){
    const u=-305.8+j*7.529
    if(!clear(u,2.7))continue
    const v=j%4===0?-8.56:-10.44
    const p=parkPoint(u,v)
    if(!w.structural(p.x,p.z,.653)&&!w.retailWalk(p.x,p.z,.47))
      entries.trees.push({...p,kind:j%3===0?3:j%5===1?1:2,angle:j*1.261,h:3.13+(j*47%13)*.205})
  }
  for(let j=0;j<89;j++){
    const u=-304.1+j*5.673
    if(!clear(u,2.42)||entries.seats.some(s=>Math.abs(u-s.u)<4.095))continue
    const bed=parkPoint(u,-4.355)
    if(w.retailWalk(bed.x,bed.z,.67))continue
    entries.beds.push(bay(u,-4.355))
    for(let i=0;i<5;i++){
      const v=-4.555+(i%2)*.391
      entries.shrubs.push({...parkPoint(u+(i-2)*.767,v),h:.56+((j*5+i*7)%11)*.047,kind:(i+j)%3===0?1:0,angle:j*.397+i*.824})
    }
  }
}
