import {stage,stageAt} from './landing-stage.js'

// North to south, from the square towards the Theatre Bridge. This follows
// the central OSM pedestrian line and is shared by paving, lamps and railings.
const path=[
  [1159.7,-309.6],[1197.8,-295.5],[1297.5,-258.9],[1302.4,-248.8],
  [1288.1,-210.1],[1255.2,-121.8],[1216.3,-16.9],[1214.8,-14.4],
  [1213.1,-12.5],[1206.3,-7.4],[1204.5,-5.4],[1203.4,-3],
  [1195.2,19.3],[1161.4,105.6],[1155.7,120.1],[1147.6,141],
  [1144.2,149.7],[1141.3,157.7]
]
export const corridor=path.map(([x,z])=>({x,z}))
export const halfWidth=3.2
const dirs=corridor.slice(1).map((b,i)=>{
  const a=corridor[i],x=b.x-a.x,z=b.z-a.z,h=Math.hypot(x,z)
  return {x:x/h,z:z/h}
})
// Intersect the two offset lines at each bend for crack-free joins.
export function bank(offset){
  return corridor.map(({x,z},i)=>{
    const a=dirs[Math.max(0,i-1)],b=dirs[Math.min(dirs.length-1,i)]
    const d=offset/(1+a.x*b.x+a.z*b.z)
    return {x:x-(a.z+b.z)*d,z:z+(a.x+b.x)*d}
  })
}
export const railing=bank(halfWidth)
// The first section starts south of the pedestrian centreline. The fence
// follows OSM 596656479 around a short projecting corner here.
railing[0]={x:1178,z:-298.4}
export const lamps=[]
export const railSpans=[]
let distance=0
for(let i=1;i<railing.length;i++){
  const a=railing[i-1],next=railing[i],u=next.x-a.x,v=next.z-a.z
  const full=Math.hypot(u,v),dx=u/full,dz=v/full,angle=Math.atan2(v,u)
  // End the last cast section at the northern rail of the Theatre Bridge.
  // Leave the paving and the retaining wall underneath the abutment intact.
  const length=full-(i===railing.length-1?3.262:0)
  const b={x:a.x+dx*length,z:a.z+dz*length}
  railSpans.push({a,b,dx,dz,angle,length,start:distance})
  distance+=length
}
const at=railSpans[5]
const axis=at.start+(1234.2-at.a.x)*at.dx+(-60-at.a.z)*at.dz
for(let s=axis-22.1-22*13;s<distance-1;s+=22){
  if(s<.6)continue
  const piece=railSpans.find(p=>p.start+p.length>=s)
  const {a,dx,dz,angle,start}=piece
  lamps.push({x:a.x+dx*(s-start),z:a.z+dz*(s-start),y:6.62,angle,along:s})
}

// Keep the concrete bank continuous underneath the stairs to the second
// pier, but open the parapet and move its lamp to the last full panel.
{
  const before=railSpans[13],after=railSpans[14]
  const lamp=lamps.find(p=>Math.abs(p.along-after.start)<.2)
  before.length-=1.23
  before.b={x:before.a.x+before.dx*before.length,z:before.a.z+before.dz*before.length}
  after.length-=1.48
  after.start+=1.48
  after.a={x:after.a.x+after.dx*1.48,z:after.a.z+after.dz*1.48}
  if(lamp)Object.assign(lamp,{x:before.b.x-before.dx*.29,z:before.b.z-before.dz*.29,
    angle:before.angle,along:before.start+before.length-.29})
}

// Matching points on the OSM water edge. The ground mask must additionally
// cut out the land between these points and the handrail.
function interpolate(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
const edgeA=[1175.1,-290.1],edgeB=[1285.9,-249.8],edgeC=[1288.9,-243.9],
  edgeD=[1208.9,-28.9],edgeE=[1204.3,-29.5],edgeF=[1201.6,-29.2],
  edgeG=[1145.6,118],edgeH=[1137.3,140.4]
export const waterline=[
  edgeA,interpolate(edgeA,edgeB,.155),edgeB,edgeC,
  interpolate(edgeC,edgeD,.14),interpolate(edgeC,edgeD,.546),
  edgeD,interpolate(edgeD,edgeE,.48),edgeE,edgeF,
  interpolate(edgeF,edgeG,.068),interpolate(edgeF,edgeG,.103),
  interpolate(edgeF,edgeG,.27),interpolate(edgeF,edgeG,.888),edgeG,
  interpolate(edgeG,edgeH,.668),interpolate(edgeG,edgeH,.877),edgeH
].map(([x,z])=>({x,z}))
// Continue the sloped concrete apron along the square's curved shore.
// Keep the two open ends beside the steps and the pedestrian bridge.
const edgeP=[1037.2,-243],edgeQ=[1059.5,-235.9],edgeR=[1081.2,-234.4]
const edgeS=[1121.8,-243.9],edgeT=[1141,-255.1],edgeV=[1157.2,-267.8]
export const arcFoot=[
  [998.8,-267.4],[1004.9,-261.8],[1018.2,-252.6],edgeP,interpolate(edgeP,edgeQ,.534),
  edgeQ,interpolate(edgeQ,edgeR,.583),edgeR,[1103.7,-237.3],edgeS,
  interpolate(edgeS,edgeT,.443),edgeT,edgeV,interpolate(edgeV,edgeA,.51),
  interpolate(edgeV,edgeA,.747),interpolate(edgeV,edgeA,.977),edgeA
].map(([x,z])=>({x,z}))
// The 2026 railing from the landing to the river sign is mapped as
// 596656503. Keep the existing join at the landing and set the central
// plinth just in front of the fence. The lower edge remains the OSM bank.
// The pier and the first apron face meet along the right retaining wall.
// Starting the apron at the old foot of the pier cut through its slab.
const corner=stageAt(stage.right,stage.high)
export const arcRail=[
  [corner.x,corner.z],[1010.6,-277.9],[1023.9,-267.6],[1036.3,-260.8],[1048.2,-255.6],
  [1060.5,-252],[1073.3,-250.6],[1086.2,-250.6],[1101.5,-252.6],[1115,-257.4],
  [1123.879,-261.27],[1129.6,-265.3],[1147.5,-279.1],[1155.4,-287],
  [1162.6,-295.7],[1175.2,-291.4],[railing[0].x,railing[0].z]
].map(([x,z])=>({x,z}))
export const slope={p:[...arcRail.slice(0,-1),...railing,...waterline.slice().reverse(),
    ...arcFoot.slice(0,-1).reverse()].flatMap(({x,z})=>[x,z])}

// Front elevations. The endpoints are OSM vertices. Counts and decorative
// bays are estimates from public views and the supplied visual reference.
// Unit fields are number of window axes, facade type and optional door use.
const rows=[
  [33,1172.9,-320.7,1194.9,-312.5,[[3,3],[3,4],[3,3]]],
  [1,1208.3,-305,1318,-264.4,[[2,7],[3,0],[3,1],[3,0],[5,4,'office'],[2,0],[3,6],[2,0],[4,2,'gallery'],[2,3],[3,5],[2,3],[4,2,'office'],[2,7]]],
  [1,1318,-264.4,1297.6,-209.5,[[3,7],[4,2],[5,1,'gallery'],[4,2],[5,5,'office']]],
  [2,1295.6,-203.9,1283.9,-173.6,[[3,1],[5,4,'cafe'],[3,1]]],
  [2,1283.9,-173.6,1263.1,-119.9,[[3,4],[3,3],[5,5,'office'],[3,1],[3,2],[3,6]]],
  [3,1262.3,-117.9,1248.1,-81.2,[[3,7],[3,2],[5,1,'office'],[3,3]]],
  [3,1248.1,-81.2,1234.2,-45.1,[[3,4],[3,2,'gallery'],[3,0],[5,5]]],
  [3,1234.2,-45.1,1221.2,-12.1,[[3,3],[3,0],[3,6,'office'],[3,3]]],
  [3,1221.2,-12.1,1208.1,23,[[4,1],[5,2,'retail'],[4,1]]],
  [4,1198.2,27.7,1169.7,104.5,[[3,2],[3,0],[5,6,'office'],[3,0],[3,4],[3,3],[5,1,'office'],[3,5]]],
  [5,1165.8,111.1,1155.9,138.2,[[3,1],[3,2,'cafe'],[3,0]]]
]
const uses={office:'Приёмная',gallery:'Выставочный зал',cafe:'Кафе',retail:'Магазин'}
export const elevations=rows.map(([house,x,z,X,Z,styles],index)=>{
  const length=Math.hypot(X-x,Z-z),dx=(X-x)/length,dz=(Z-z)/length
  const pitch=length/styles.reduce((s,[n])=>s+n,0)
  const angle=Math.atan2(dz,dx),nx=-dz,nz=dx
  const point=(u,d)=>({x:x+dx*u+nx*d,z:z+dz*u+nz*d})
  let cursor=0
  const units=styles.map(([count,style,theme])=>{
    const width=pitch*count,u=cursor+width/2
    cursor+=width
    const front=.25+[.31,.03,.18,.42,.09,.16,.45,.53][style]
    const staircase=front+2.56
    return {count,style,theme,width,u,front,staircase}
  })
  // The actual portal of the north wing is a five-arch gallery. Keep
  // the existing door records, centred on its left, middle and right bays.
  if(house===1){
    const cuts=index===1?[0,5.553,12.126,20.033,28.707,36.071,42.673,51.016,57.768,64.58,70.22,75.86,81.5,89.697,97.823,106.413,length]
      :[0,4.95,12.68,18.889,22.88,28.58,34.28,41.484,50.89,length]
    const uses=index===1?{10:'office',11:'gallery',12:'office'}:{5:'gallery',6:'office'}
    units.length=0
    for(let i=1;i<cuts.length;i++){
      const width=cuts[i]-cuts[i-1]
      units.push({width,u:cuts[i-1]+width*.5,theme:uses[i],front:.448,staircase:.579})
    }
  }
  const addr=house===33?'Царьградский проспект, 33':'набережная Брюгге, '+house
  return {x,z,X,Z,index,addr,length,dx,dz,angle,nx,nz,point,pitch,units}
})

export function extraEntrances(world){
  for(const e of elevations){
    const b=world.layers.buildings.at(e.x,e.z).find(b=>b.quayRow===e.index||b.addr===e.addr&&b.p.some((x,i)=>i%2===0&&x===e.x&&b.p[i+1]===e.z)
      &&b.p.some((x,i)=>i%2===0&&x===e.X&&b.p[i+1]===e.Z))
    if(!b)continue
    for(const unit of e.units){
      const {u,theme,staircase}=unit
      if(!theme)continue
      const {x,z}=e.point(u,staircase),{nx,nz}=e
      const d={x,z,nx,nz,theme,label:uses[theme],extra:true,b,id:world.doors.length,tenants:[]}
      world.doors.push(d)
      b.doors.push(d)
      world.layers.doors.insert(d,x,z)
      if(b.id===23647){
        d.estimated=true
        d.lyceum=e.index
        continue
      }
      // A low collision step in front of the projecting stone stairs.
      // Keep the doorway and a clear landing in front of it outside.
      const a=e.point(u-1.88,staircase-1.17),c=e.point(u+1.88,staircase-1.17)
      const segment={a,b:c,dx:e.dx,dz:e.dz,len:3.76}
      world.layers.fixed.insert({s:segment,r:.51},a.x,a.z,c.x,c.z,6)
    }
  }
}
