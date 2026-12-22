import {pipes69} from './stroiteley69.js'
import fence from './suburb-fences41.json' with {type:'json'}
import {awning,clearanceTools,localFrame} from './civic-square.js'
import {edge} from './blocks.js'

// Only the spans visible in street views. The line bends up at vehicle
// crossings. Each span uses its real centre line for rendering and hits.
const pipes=[
  // Semyonovka. The run is along the fenced gardens at Internatskaya
  // 8, 6, 4. Lift the two parts spanning the service entrances.
  [1775,5189.81,-2063.08,5173.44,-2086.83,0x574b43,[.1,10.1,19.5,28.7]],
  [1775,5173.44,-2086.83,5163.49,-2102.98,0x574b43,[9.49]],
  [1799,5163.49,-2102.98,5133.34,-2148.83,0x624b41,[.2,11,22,32,44,54.7],32,44],
  [1807,5133.34,-2148.83,5114.32,-2180.69,0x65554d,[10,21,34.4,36.8],21,34.4],
  // Ruem. The heating pipes are raised across the driveway into the
  // Shumelyova 25 yard, and on the way to the school behind number 16.
  [8945,-8144,482.5,-8258,475.2,0xa6a7a4,[0,9,21,28,37,44,55,59,68,76,82,89,101,110],89,101],
  [7398,-8175.5,367,-8132,369.8,0x899e9c,[2,11,22,32,43],32,43],
  [8944,-8120,531,-8126.3,612,0x999e9e,[0,10,20,30,39,49,59,69,80]],
  [7403,-8300.8,437,-8285.9,437.9,0xc29d43,[3.2,12.9],0,0,true],
  [7400,-8318,44,-8218,50,0x645c4b,[5,16,27,38,49,60,70,78,90,99],78,90,true],
  // Znamenskiy, Novaya 10. The paired run is in the garden strip.
  [5922,5794,-1396,5805,-1352,0x735443,[0,10,20,31,42]],
  // OSM 1524812005, ул. Строителей. Keep the two U-shaped
  // compensators, with the roadside end stopping before the turn.
  [17722,5398.68,-1282.81,5412.49,-1229.92,0xb3b6b0,[.4,10,21,32,41,53.8]],
  [17722,5412.49,-1229.92,5409.79,-1229.21,0xb3b6b0,[]],
  [17722,5409.79,-1229.21,5410.82,-1225.56,0xb3b6b0,[1.7]],
  [17667,5410.82,-1225.56,5413.45,-1226.23,0xb3b6b0,[]],
  [17667,5413.45,-1226.23,5428.17,-1169.89,0xb3b6b0,[.8,11,22,33,45,57.4]],
  [17667,5428.17,-1169.89,5424.91,-1169,0xb3b6b0,[]],
  [30093,5424.91,-1169,5426.15,-1164.82,0xb3b6b0,[2.1]],
  [30093,5426.15,-1164.82,5429.29,-1165.61,0xb3b6b0,[]],
  [30093,5429.29,-1165.61,5445.41,-1103.87,0xb3b6b0,[.65,11,21,31,41,52,63]],
  [30093,5445.41,-1103.87,5448.1,-1104.54,0xb3b6b0,[]],
  [30093,5448.1,-1104.54,5456.94,-1071.31,0xb3b6b0,[.8,11,22,34]],
  // Double run in front of Tyulenina 19, alongside the service road.
  [2583,3134.05,-622.85,3119.75,-608.92,0xb4b8b8,[.34,10.76,19.65],0,0,false,3.183],
  // The return along the blind end of 8 Marta 59A runs below the
  // window line. It ends before the walk to the first entrance.
  [1279,4601.61,-810.78,4615.65,-810.23,0x787777,[.09,4.59,9.23,13.97],0,0,false,1.644],
  // Paired lines along the edge of the playground in the Druzhby 77
  // yard. Keep the perpendicular driveway and the slide approaches clear.
  [14,-2236.41,-1893.52,-2240.426,-1917.31,0xb7b5a9,[.16,7.42,15.46,24.08],7.42,15.46,false,2.553],
  [14,-2240.426,-1917.31,-2258.91,-1914.191,0xb7b5a9,[6.01,12.855,18.632],0,0,false,2.553],
  ...pipes69,
  // Nolka 45 and 49. Individual lines cross above two gravel drives.
  // Leave the narrow concrete walk and entrances clear of the legs.
  [18996,916.01,5133.554,927.373,5135.838,0x645947,[.08,1.76,9.41,11.44],1.76,9.41,true,2.372],
  [19001,979.091,5146.527,995.228,5149.77,0x9b803b,[.09,4.17,12.41,16.3],4.17,12.41,true,2.412],
  // Nolka 1A. Gas line over the lane between the sawmill and the cottage.
  [5591,42.253,4358.753,55.006,4367.287,0x704438,[.05,2.71,11.53,15.29],2.71,11.53,true,2.796]
]

function utilities(w){
  const {post,reserve,barrier}=clearanceTools(w)
  const list=w.sites.suburbPipes=[]
  for(const [id,x,z,X,Z,colour,stands,start,end,single,level,bore] of pipes){
    const b=w.buildings[id]
    const f=localFrame(x,z,Math.atan2(Z-z,X-x))
    const L=Math.hypot(X-x,Z-z),height=level??(single?3.11:2.678),upper=5.31
    const radius=bore??(single?.045:.098),half=single?.074:Math.max(.324,2*radius+.093)
    const spans=start?[[0,start,height],[start,end,upper],[end,L,height]]:[[0,L,height]]
    for(const [a,b,y] of spans)if(b-a>.02)awning(w,f,a,b,-half,half,y-radius,y+radius)
    reserve(f.at(0,0),f.at(L,0),1.01)
    const posts=stands.map(t=>{
      const y=t===start||t===end?upper:height
      const p=f.at(t,0)
      if(bore){
        // A wide concrete support under the low pair. The two steel
        // uprights and their footing are set back from the kerb.
        const steel=y===upper
        barrier(f.at(t,-.364),f.at(t,.364),steel?.119:.264,y)
      }else post(p,single?.056:.083,y)
      return {...p,t,y}
    })
    const line={f,posts,colour,spans,height,single,radius,pedestals:!!bore}
    b.suburbPipe??=[]
    b.suburbPipe.push(line)
    list.push(line)
  }
}

// Shrubs at the outer edge of the lawn, or birches across a service
// driveway. The same filtered trees appear in the collision stream.
function gardens(w){
  const plants=w.layers.suburbPlants=new w.layers.fixed.constructor()
  function row(id,i,d,start,end,spacing,tree){
    const b=w.buildings[id],wall=edge(b.p,i)
    for(let n=0,u=start;u<=end;u+=spacing,n++){
      const v=d+.353*Math.sin(id+n*11.131)
      const p=wall.point(u+.256*Math.sin(i+3.712*n),v)
      if(b.porches.some(q=>q.i===i&&Math.abs(q.u-u)<(tree?3:2.21)))continue
      const h=tree?7.46+1.11*Math.sin(id+n):1.24+.332*Math.cos(id+n*2.7)
      const shrub={...p,kind:(id+n)%3,tree,angle:2.395*n,h}
      plants.insert(shrub,p.x,p.z)
    }
  }
  // Shumelyova 23 is surveyed in shumelyova-gardens73.json.
  row(7409,3,5.87,5,85,1.586)
  row(7409,3,7.23,9,85,14.61,true)
  row(8943,2,3.94,1,84,1.289)
  // Shumelyova 26 and 27 are in forest-tale-gardens74.json.
  // Lesnaya 11 is surveyed in lesnaya-gardens71.json.
  // Lesnaya 8–10 are surveyed in lesnaya-gardens70.json.
  row(1285,3,3.34,2,76,2.4)
  row(13297,0,3.571,6,47,1.293)
  row(5969,2,4.16,1,32,1.187)
  row(5974,1,3.81,3,32,1.187)
  row(9645,0,4.0,1,18,6.42,true)
  row(9660,0,6.1,1,14,7.76,true)
  for(const [id,i,last] of [[1807,1,23],[1799,0,34],[1775,1,29]]){
    row(id,i,6.61,1.52,last,1.521)
    row(id,i,4.76,3.54,last,8.589,true)
  }
}

export function suburbYards(w){
  if(w.buildings[8945]?.suburbHome!=='ruem'||w.buildings[1276]?.suburbHome!=='znamen')return
  gardens(w)
  rearPath(w)
  // Keep the walk to Mosolova clear of procedurally generated trees.
  clearanceTools(w).reserve({x:-8317.13,z:57.66},{x:-8315.79,z:35.68},1.617)
  utilities(w)
  mappedPanels(w)
}

// The rear of 11A has no OSM driveway. Take the four inner stairwells
// around the west wing to the public sidewalk on Novaya, leaving the
// easternmost entrance connected to the nearest street as before.
function rearPath(w){
  const b=w.buildings[30357],road=w.segments[89938]
  if(b?.suburbHome!=='znamen'||road?.r.type!=='footway'||road.a.x!==5883.8)return
  const side=edge(b.p,2),start=side.point(92,7.12)
  const t=(start.x-road.a.x)*road.dx+(start.z-road.a.z)*road.dz
  const end={x:road.a.x+t*road.dx-road.dz*.862,z:road.a.z+t*road.dz+road.dx*.862}
  for(const d of b.doors){
    const p=d.porch
    if(p?.i!==2||p.stairNo===1)continue
    const path=[side.point(p.u,.956),side.point(p.u,7.12),start,end]
    d.measuredWalk={path,road,depth:.956}
    for(let i=1;i<path.length;i++)clearanceTools(w).reserve(path[i-1],path[i],1.53)
  }
}

// Use the existing plot index so a shot or vehicle impact opens the
// very same gap in the visual, physics and saved damage layers.
function mappedPanels(w){
  if(w.sourceSha256!==fence.source||!w.layers.plotFence)return
  const lines=w.sites.suburbFences=[]
  for(const [way,x,z,dx,dz,count,finish,color] of fence.rows){
    const width=Math.hypot(dx,dz),angle=Math.atan2(dz,dx)
    for(let i=0;i<count;i++){
      const p={x:x+i*dx,z:z+i*dz,width,angle,h:1.53,kind:'picket',finish,color,way}
      w.layers.plotFence.insert(p,p.x,p.z,p.x,p.z,2.6)
      lines.push(p)
    }
  }
}
