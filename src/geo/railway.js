import {stationStair} from './station-square47.js'
import forms from './railway-data.json' with {type:'json'}
import {crossingIndex} from './rail-crossings.js'
import {centreline} from './rail-platforms.js'

// Measured lines at the station. The lower and upper flights in the covered
// stairwells overlap in plan. Use the previous deck height at the overlap,
// including where vehicular traffic passes underneath the southern span.
const high=7.28,half=high*.5
const line=[
  [-638.3,1326.5,0],[-621.3,1313.2,half],[-626.1,1307.2,half],
  [-642.9,1320.6,high],[-639,1325.6,high],[-642.1,1328.2,high],
  [-691.8,1368.8,high],[-693.5,1397,high],[-695.8,1403,high],
  [-680.1,1422.8,half],[-675.7,1419.5,half],[-691.1,1399.6,0]
].map(([x,z,y])=>({x,z,y}))
const clamp=t=>Math.max(0,Math.min(t,1))
function piece(a,b){
  const len=Math.hypot(b.x-a.x,b.z-a.z)
  const dx=(b.x-a.x)/len,dz=(b.z-a.z)/len
  return {a,b,len,dx,dz,angle:Math.atan2(dz,dx),x:(a.x+b.x)*.5,z:(a.z+b.z)*.5}
}
const flights=line.slice(1).map((b,i)=>piece(line[i],b))
function joint(p,i){
  const s=flights[i-1]||flights[i],t=flights[i]||flights[i-1]
  const nx=-s.dz-t.dz,nz=s.dx+t.dx
  const factor=1.392/(nz*t.dx-nx*t.dz)
  return [1,-1].map(k=>({x:p.x+k*nx*factor,z:p.z+k*nz*factor,y:p.y}))
}
const offsets=line.map(joint)
for(let i=0;i<flights.length;i++){
  const s=flights[i]
  s.elevated=i>=3&&i<=7
  s.sides=offsets[i].map((p,j)=>piece(p,offsets[i+1][j]))
}
// Footway 28108 turns across the mouth of the first stair. Set the
// platform-side handrail and bollard back into the level bottom landing.
const first=flights[0],entry=first.sides[0],inset=.916
first.sides[0]=piece({x:entry.a.x+first.dx*inset,z:entry.a.z+first.dz*inset,y:0},entry.b)
const posts=[]
for(const [i,t] of [[0,.01],[flights.length-1,.99]]){
  const s=flights[i]
  for(const k of [-.817,.817]){
    const distance=i===0&&k>0?inset:t*s.len
    posts.push({x:s.a.x+distance*s.dx-k*s.dz,z:s.a.z+distance*s.dz+k*s.dx})
  }
}
const columns=[]
for(const [i,d] of [[5,12.12],[5,29.28],[5,49.44],[6,3.54],[6,13.97]]){
  const s=flights[i]
  columns.push({x:s.a.x+d*s.dx,z:s.a.z+d*s.dz,r:.421})
}
export const overpass={line,flights,posts,columns,high}
export const nearSpan=(x,z)=>x>-701&&x< -616&&z>1302&&z<1429
function along(x,z,s){
  return clamp(((x-s.a.x)*s.dx+(z-s.a.z)*s.dz)/s.len)
}
function dist2(x,z,s,t){
  return (x-s.a.x-s.dx*t*s.len)**2+(z-s.a.z-s.dz*t*s.len)**2
}
function height(s,t){
  // Leave the mitred joints level across their entire width.
  const k=clamp((s.len*t-1.583)/(s.len-3.166))
  return s.a.y+(s.b.y-s.a.y)*k
}
export function bridgeFloor(x,z,prev){
  let score=Infinity,y=0
  for(const s of flights){
    const t=along(x,z,s),d=dist2(x,z,s,t)
    if(d>3.169)continue
    const h=height(s,t)
    if(prev==null)return 1
    if(s.elevated&&prev<5.6)continue
    const k=d+Math.abs(h-prev)*.79
    if(k<score){score=k;y=h}
  }
  return y
}
export function hitBridge(x,z,r,ground){
  const raised=ground>5.6
  if(!raised){
    for(const p of posts)if((x-p.x)**2+(z-p.z)**2<(r+.083)**2)return true
    for(const p of columns)if((x-p.x)**2+(z-p.z)**2<(r+p.r)**2)return true
  }
  for(const flight of flights){
    if(flight.elevated&&!raised)continue
    for(const s of flight.sides){
      const t=along(x,z,s)
      if(dist2(x,z,s,t)>=(r+.087)**2)continue
      // The top landing folds over the northern entrance.
      if(raised&&height(s,t)<ground-1.96)continue
      return true
    }
  }
  return false
}

function split(p,send){
  let offset=0
  for(let i=2;i<p.length;i+=2){
    const [x,z,u,v]=p.slice(i-2,i+2),len=Math.hypot(u-x,v-z)
    if(len<.05)continue
    const n=Math.ceil(len/51)
    for(let k=0;k<n;k++){
      const pt=t=>({x:x+(u-x)*t/n,z:z+(v-z)*t/n})
      const s=piece(pt(k),pt(k+1))
      send(s,offset)
      offset+=s.len
    }
  }
}

export function railGround(world,x,z,r){
  const layer=world.layers.railGround
  const nearby=r<=3?layer.at(x,z):layer.around(x,z,r)
  for(const s of nearby){
    const t=along(x,z,s)
    if(dist2(x,z,s,t)<(r+s.halfWidth)**2)return true
  }
  return false
}

// The train in the square is a memorial, separate from the active lines.
// Orient its smokebox towards Yanalova, on the south-east end of the way.
function steamMemorial(world){
  const item=forms.monuments.find(q=>q.way===1422232551)
  if(!item||item.p.length!==10)return
  const p=item.p
  const end=i=>({x:(p[i]+p[i+2])/2,z:(p[i+1]+p[i+3])/2})
  const a=end(0),b=end(4)
  const s=a.z>b.z?piece(b,a):piece(a,b)
  const at=(u,d)=>({x:s.x+u*s.dx-d*s.dz,z:s.z+u*s.dz+d*s.dx})
  const width=Math.hypot(p[0]-p[2],p[1]-p[3])
  world.sites.locomotive={...s,way:item.way,width,at}
  const obstacle=(x1,z1,x2,z2,r)=>{
    const line=piece(at(x1,z1),at(x2,z2))
    world.layers.fixed.insert({s:line,r},line.a.x,line.a.z,line.b.x,line.b.z,5+r)
  }
  const h=s.len/2,r=width/2
  const path=piece(at(-h+.49,0),at(h+2.32,0))
  path.halfWidth=4.31
  world.layers.railGround.insert(path,path.a.x,path.a.z,path.b.x,path.b.z,path.halfWidth+3)
  // The rounded granite steps continue beyond the rails at the front.
  obstacle(-h+r,0,h-.23,0,r)
  obstacle(-h+.154,.154-r,-h+.154,r-.154,.154)
  for(const k of [-1,1]){
    obstacle(-h+.154,k*(r-.138),-h+r,k*(r-.138),.138)
    for(const u of [-9.28,3.98]){
      const lamp=at(u,k*5.934)
      if(world.blocked(lamp.x,lamp.z,1.349))continue
      world.layers.fixed.insert({...lamp,r:.134},lamp.x,lamp.z,lamp.x,lamp.z,5.21)
      world.sites.civicLamps.push({...lamp,y:3.769,angle:s.angle+(k>0?Math.PI:0)})
      const bench=at(u+2.617,k*5.96)
      if(world.blocked(bench.x,bench.z,1.138))continue
      bench.angle=s.angle+(k<0?Math.PI:0)
      world.sites.railBenches.push(bench)
      world.layers.benches.insert(bench,bench.x,bench.z)
    }
  }
}

// Avoid testing every track in the republic when a new street tile loads.
export function railwayIndex(world,Layer){
  const layer=world.layers.railways=new Layer()
  const ground=world.layers.railGround=new Layer()
  const insert=s=>{
    layer.insert(s,s.x,s.z)
    if(s.a)ground.insert(s,s.a.x,s.a.z,s.b.x,s.b.z,s.halfWidth+3)
  }
  let sum=0,count=0
  const matches=(a,b)=>a[0]===b[0]&&a[1]===b[1]
  for(const p of world.rails||[]){
    const bridge=forms.bridges.find(b=>matches(b.p,p))
    split(p,(s,offset)=>{
      s.offset=offset
      s.halfWidth=1.862
      if(bridge){
        s.bridge=bridge.way
        s.r={width:3.72}
        world.layers.bridges.insert(s,s.a.x,s.a.z,s.b.x,s.b.z,2.4)
      }
      insert(s)
      count++
      sum+=s.len
    })
  }
  world.sites.railLength=sum
  world.sites.railCount=count
  if(!world.sites.station)return
  const staircases=world.buildings.filter(b=>
    matches(b.p,[-671.1,1419.6])||matches(b.p,[-639.8,1331.1]))
  if(staircases.length===2&&staircases.every(b=>!b.doors.length)){
    world.sites.overpass=overpass
    stationStair(world,staircases.find(b=>b.p[0]===-639.8))
    for(const b of staircases)b.walkbridge=b.openShelter=true
    for(const r of world.roads){
      if(matches(r.p,[-642.1,1328.2])||matches(r.p,[-693.5,1397]))r.walkbridge=true
    }
  }
  const space=p=>{
    let d=36
    for(const s of ground.around(p.x,p.z,9)){
      if(s.platform)continue
      const t=along(p.x,p.z,s),k=dist2(p.x,p.z,s,t)
      if(k<d){
        d=k
      }
    }
    return Math.max(.762,Math.min(3.92,Math.sqrt(d)-1.77))
  }
  // The added sheet extends the fixed railway bed past 92 км. It has
  // its own level crossing and passenger platform at Пемба.
  for(const platform of [...forms.platforms,...(world.railFurniture?.platforms||[])]){
    split(centreline(platform),(s,offset)=>{
      s.platform=platform.way
      s.a.w=space(s.a)
      s.b.w=space(s.b)
      s.halfWidth=Math.max(s.a.w,s.b.w)
      s.offset=offset
      insert(s)
    })
  }
  steamMemorial(world)
  crossingIndex(world,insert)
  for(const [x,z] of [...forms.crossings,...(world.railFurniture?.crossings||[])]){
    if(!world.sites.railCrossings.some(p=>Math.abs(p.x-x)<.25&&Math.abs(p.z-z)<.25))
      insert({x,z,crossing:true})
  }
  for(const [x,z] of forms.buffers)insert({x,z,buffer:true})
}
