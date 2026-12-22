// OSM supplies the crossings, road widths and layer order. Heights and
// vertical curves are fitted to train, coach and trolley clearance in game.
function frame(x,z,dx,dz){
  const n=Math.hypot(dx,dz),c=dx/n,s=dz/n
  return {x,z,c,s,
    t:(u,v)=>(u-x)*c+(v-z)*s,
    v:(u,v)=>(v-z)*c-(u-x)*s,
    at:(t,v)=>({x:x+t*c-v*s,z:z+t*s+v*c})}
}

// Constant-grade middle, parabolic vertical transitions at either end.
function ease(x){
  if(x<=0)return 0
  if(x>=1)return 1
  const k=.168
  if(x<k)return x*x/(2*k*(1-k))
  if(x>1-k)return 1-(1-x)*(1-x)/(2*k*(1-k))
  return (x-k*.5)/(1-k)
}
function rise(t,start,end,a,b,top){
  if(t<a)return top*ease((t-start)/(a-start))
  if(t>b)return top*ease((end-t)/(end-b))
  return top
}
function interpolate(samples,t,j){
  let a=samples[0]
  if(t<=a[0])return a[j]
  for(let i=1;i<samples.length;i++){
    const b=samples[i]
    if(t<=b[0])return a[j]+(b[j]-a[j])*(t-a[0])/(b[0]-a[0])
    a=b
  }
  return a[j]
}
export const yard=frame(-278.53,1717.48,.931,.365)
export const railRiver=frame(2245.9,3046.2,154.3,81.2)
export const railPiers=[41.16,84.43,127.71,170.21]
export const pierOffsets=[-2.338,.438]
const outline=[
  [-258,-105,-27],[-250,-98,-27],[-200,-73,-7],[-150,-50,3.8],[-100,-29,12],
  [-80,-22.2,14.4],[-50,-17,18.55],[-34,-14.5,20.44],[-16,-12,21.64],[0,-9,21.96],[16,-8,19.65],
  [50,-4.7,17.82],[75,-3.6,17.58],[100,-3.4,20.37],[144,-.5,26],[210,5,38],[310,9.2,49]
]
yard.start=-258
yard.end=310
yard.top=7.459
yard.low=t=>interpolate(outline,t,1)
yard.high=t=>interpolate(outline,t,2)
yard.profile=t=>rise(t,yard.start,yard.end,-19.35,19.35,yard.top)
railRiver.start=-164
railRiver.end=343
railRiver.top=5.913
railRiver.profile=t=>rise(t,railRiver.start,railRiver.end,1,174.36,railRiver.top)
railRiver.axis=t=>Math.min(t*.0203,0,-.0381*(t-174.36))
railRiver.low=t=>railRiver.axis(t)-(t>=-10&&t<=171?4.537:2.399)
railRiver.high=t=>railRiver.axis(t)+2.307

// Outside these two embankments rails are at the common datum. Do not
// include the rest of the city in either expensive corridor test.
const yardZone=(x,z)=>x> -544&&x<34&&z>1497&&z<1871
const riverZone=(x,z)=>x>2093&&x<2562&&z>2959&&z<3218
export function trackHeight(x,z){
  const b=yardZone(x,z)?yard:riverZone(x,z)?railRiver:null
  if(!b)return 0
  const t=b.t(x,z),v=b.v(x,z)
  if(t<=b.start||t>=b.end||v<b.low(t)-1.12||v>b.high(t)+1.12)return 0
  return b.profile(t)
}

// The original pedestrian way ran down the track centre. Move its two
// shared vertices to the adjacent fenced walkway on the same structure.
export function riverWalk(data,joint){
  if(data.roads?.[8163]?.p[0]!==2238)return
  for(const [ids,x,z,t] of [[[8161,8163],2238,3041.9,-8.99],[[8162,8163,12090],2397,3125.7,170.74]]){
    const p=railRiver.at(t,-3.386)
    joint(data,ids,x,z,+p.x.toFixed(2),+p.z.toFixed(2))
  }
  for(const [x,z,t,v] of [[2398.3,3130.3,174.03,4.96],[2437.2,3149.2,217.26,5.08],[2589.3,3222.5,385.99,4.82]]){
    const p=railRiver.at(t,v)
    joint(data,[12090],x,z,+p.x.toFixed(2),+p.z.toFixed(2))
  }
}

function overpass(id,axis,knots,a,b,top,width,half,under,outer){
  const bridge={...axis,id,knots,start:knots[0][0],end:knots.at(-1)[0],top,width,half,under,outer,railViaduct:true}
  bridge.offset=t=>interpolate(knots,t,1)
  bridge.span=t=>rise(t,bridge.start,bridge.end,a,b,top)
  bridge.left=t=>id===18649?half+2.18*ease(Math.min((t+43)/21,(51-t)/21)):half
  bridge.roadHalf=t=>id===879?3.5+2*ease((62-Math.abs(t))/32):width*.5
  bridge.skin=(t,v)=>{
    const y=bridge.span(t)
    if(!y)return 0
    const shoulder=Math.abs(v)-bridge.roadHalf(t)
    return y+Math.min(1,y*.79)*Math.min(.101,Math.max(0,shoulder*.386))
  }
  bridge.height=(x,z)=>{
    const t=axis.t(x,z),v=axis.v(x,z)-bridge.offset(t)
    return v>=-bridge.left(t)-.17&&v<=half+.17?bridge.skin(t,v):0
  }
  return bridge
}
// In the underpass at K. Marx the railway and a local driveway are
// above both trolley lanes. The upper street curves away on each side.
export const overpasses=[
  overpass(891,frame(-1128.45,755.9,76.9,-58.2),
    [[-143,1.51],[-48.21,0],[48.21,0],[121,.32]],-14,21,6.873,13.4,11.31,[-21,44],[83,891,11098,12612,12614,12615,14565,15516,15519]),
  overpass(879,frame(4630.45,5848.25,57.7,-18.7),
    [[-148,.718],[-30.33,0],[30.33,0],[145,.17]],-15,15,6.817,11,7.166,[-21,21],[878,879,880]),
  overpass(18649,yard,
    [[-63.28,-44.5],[-59.7,-40.4],[-54.8,-34.8],[-46.4,-29.2],[-33.5,-22.1],
     [-16.1,-17.7],[-11.8,-17],[16.1,-13.5],[18.9,-13.1],[61.2,-7.9],[69.5,-10.6]],
    -11.2,11.2,yard.top,6.5,4.92,[-10.35,10.35],[18644,18646,18649,7830])
]
function roadAt(x,z){
  if(x< -977&&x> -1278&&z>645&&z<877)return overpasses[0]
  if(x>4463&&x<4803&&z>5770&&z<5933)return overpasses[1]
  if(x> -344&&x< -193&&z>1637&&z<1746)return overpasses[2]
  return null
}
function below(b,t,ground,yaw){
  if(t<b.under[0]||t>b.under[1])return false
  // Heading distinguishes a *new* vehicle on one road from another.
  // Once wheel contact is known, swerving in the tunnel cannot lift the
  // chassis onto the carriageway six metres above it.
  if(ground!=null)return ground<3.12
  if(yaw!=null)return Math.abs(Math.sin(yaw)*b.c-Math.cos(yaw)*b.s)<.676
  return b.id===18649
}
export function viaductDeck(x,z,ground,yaw){
  const b=roadAt(x,z)
  if(!b)return null
  const t=b.t(x,z)
  if(t<b.start-8||t>b.end+8||below(b,t,ground,yaw))return null
  const v=b.v(x,z)-b.offset(t)
  return v>=-b.left(t)-1.6&&v<=b.half+1.6?b:null
}

function lowerRoad(b,t,v){
  return b===yard?Math.abs(t)<10.35&&v>-25.8&&v<24.5:t>14.1&&t<31.45
}
export function belowTrack(x,z,ground=0){
  if(ground>3.18)return false
  if(yardZone(x,z))return lowerRoad(yard,yard.t(x,z),yard.v(x,z))
  if(riverZone(x,z))return lowerRoad(railRiver,railRiver.t(x,z),railRiver.v(x,z))
  return false
}
export function railCeiling(x,z,ground){
  const b=roadAt(x,z)
  if(b&&ground<3.12){
    const t=b.t(x,z),v=b.v(x,z)-b.offset(t)
    if(v>=-b.left(t)&&v<=b.half&&t>=b.under[0]&&t<=b.under[1])return b.span(t)-.829
  }
  return belowTrack(x,z,ground)&&trackHeight(x,z)?trackHeight(x,z)-.798:Infinity
}
export function overpassSolid(x,y,z){
  const b=roadAt(x,z)
  if(b){
    const t=b.t(x,z)
    if(t>b.start&&t<b.end){
      const v=b.v(x,z)-b.offset(t)
      if(v>=-b.left(t)&&v<=b.half){
        const h=b.skin(t,v)
        if(y<=h&&(y>=h-.829||t<b.under[0]||t>b.under[1]))return true
      }
    }
  }
  if(riverZone(x,z)&&y<5.13){
    const t=railRiver.t(x,z),v=railRiver.v(x,z)
    if(t>14.1&&t<174.36){
      for(const u of railPiers){
        if(Math.abs(t-u)>1.4)continue
        if(y>4.006&&Math.abs(v+1.121)<3.21)return true
        for(const d of pierOffsets)if((t-u)**2+(v-d)**2<(1.19-y*.051)**2)return true
      }
      return false
    }
  }
  const h=trackHeight(x,z)
  return y<=h&&(y>=h-.8||!belowTrack(x,z))
}
export function gradeIndex(w,Layer){
  if(!w.borderCore||w.rails?.[14]?.[0]!==2245.9)return
  w.sites.viaducts=overpasses
  for(const b of overpasses){
    for(const i of b.outer)w.roads[i].viaduct=b.id
  }
  for(const i of [8161,8162,8163,12090])w.roads[i].riverWalk=true
  const layer=w.layers.railFlights=new Layer()
  w.sites.railFlights=[]
  const heights={
    13916:[.13,0,6.14,5.86],
    14036:[0,.84,7.459,7.459,0],
    14037:[7.459,7.459,7.459,7.459,7.459,7.459,7.459,7.459,7.459],
    14038:[0,7.459,7.459,7.459,7.459,7.459,7.459,7.459,7.01,7.10],
    14414:[0,0,1.51,3.61],
    14415:[7.459,7.44,6.69,5.1,3.61,2.77,0],
    14497:[4.956,1.607,0],
    14498:[0,0,4.956,7.35],
    14500:[7.56,3.27,0],
    17586:[7.44,0],
    17587:[0,6.98,7,7.11,7.18,7.30,7.38,7.44],
    18599:[5.793,0],
    14607:[6.413,0],
    17590:[5.001,0],
    17591:[4.212,0]
  }
  for(const [id,levels] of Object.entries(heights)){
    const r=w.roads[id]
    r.railFlight=true
    for(let i=1;i<levels.length;i++){
      const x=r.p[i*2-2],z=r.p[i*2-1],u=r.p[i*2],v=r.p[i*2+1]
      const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
      const h=levels[i-1],y=levels[i]
      if(!h&&!y)continue
      const add=(start,finish,from,to)=>{
        const span=finish-start,m=x+dx*start,n=z+dz*start
        const count=Math.abs(from-to)/span>.145?Math.ceil(Math.abs(from-to)/.173):0
        const half=r.width*.5
        const step={x:m,z:n,len:span,dx,dz,h:from,y:to,count,half,side:false,
          point:(t,v=0)=>({x:m+t*dx-v*dz,z:n+t*dz+v*dx})}
        layer.insert(step,m,n,m+span*dx,n+span*dz,half+.35)
        w.sites.railFlights.push(step)
      }
      if(i===1&&(+id===17591||+id===14500)){
        const flat=+id===17591?4.94:2.367
        add(0,flat,h,h)
        add(flat,len,h,y)
      }else if(+id===14036&&i===4||+id===17586){
        add(0,len-1.727,h,0)
      }else add(0,len,h,y)
    }
  }
}

export function flightY(w,x,z,ground,surface=false){
  if(!w.layers.railFlights)return null
  let level=null,nearest=Infinity
  for(const a of w.layers.railFlights.at(x,z)){
    const u=x-a.x,v=z-a.z
    const t=Math.max(0,Math.min(a.len,u*a.dx+v*a.dz))
    const d=(u-t*a.dx)**2+(v-t*a.dz)**2
    if(d>(a.half+.14)**2||d>nearest)continue
    const y=a.h+(a.y-a.h)*(surface&&a.count?
      Math.min(1,(Math.floor(t/a.len*a.count)+.5)/a.count):t/a.len)
    if(ground!=null&&ground<3.12&&y>3.64&&belowTrack(x,z,ground))continue
    nearest=d
    level=y+(surface?.038:0)
  }
  return level
}


// Short stair flights are evaluated in the rail frame. The endpoints
// are the same mapped path vertices as the walking graph. One branch
// crosses the track at the eastern abutment.
export const footBridge=[
  [[-.65,-16.04,0],[-8.43,-5.51,5.02],[-8.99,-3.386,railRiver.profile(-8.99)]],
  [[-8.99,-3.386,railRiver.profile(-8.99)],[170.74,-3.386,railRiver.top]],
  [[170.74,-3.386,railRiver.top],[178.68,-9.39,4.264],[169.41,-29.37,0]],
  [[170.74,-3.386,railRiver.top],[174.03,4.96,railRiver.top],[217.26,5.08,0]]
].flatMap((a,row)=>a.slice(1).map(([v,f,y],i)=>{
  const [u,d,h]=a[i]
  const len=Math.hypot(v-u,f-d),along=(v-u)/len,lateral=(f-d)/len
  const side=row===1
  const count=side||h===y?0:Math.ceil(Math.abs(h-y)/.172)
  const half=side?1.047:.94
  return {row,u,d,h,v,f,y,len,along,lateral,side,count,half,
    point:(t,w=0)=>railRiver.at(u+t*along-w*lateral,d+t*lateral+w*along)}
}))
function stair(t,v,surface){
  let near=Infinity,y=0
  for(const a of footBridge){
    const u=t-a.u,d=v-a.d
    const l=Math.max(0,Math.min(a.len,u*a.along+d*a.lateral))
    const offset=(u-l*a.along)**2+(d-l*a.lateral)**2
    if(offset>near||offset>(a.half+.13)**2)continue
    near=offset
    const s=l/a.len
    y=a.h+(a.y-a.h)*(surface&&a.count?Math.min(1,(Math.floor(s*a.count)+.5)/a.count):s)
    if(a.side)y=railRiver.profile(t)
  }
  return y
}

export function railWalkY(w,x,z,ground,surface=false){
  if(!w.sites.viaducts)return 0
  if(riverZone(x,z)){
    const t=railRiver.t(x,z),v=railRiver.v(x,z)
    if(lowerRoad(railRiver,t,v)&&ground!=null&&ground<3.12)return 0
    const h=stair(t,v,surface)
    if(h)return h+(surface?.038:0)
    if(t>railRiver.start&&t<railRiver.end&&Math.abs(v-railRiver.axis(t))<=2.26)return railRiver.profile(t)+(surface?.039:0)
  }
  if(yardZone(x,z)){
    const t=yard.t(x,z),v=yard.v(x,z)
    if(lowerRoad(yard,t,v)&&(ground??0)<3.12)return 0
    if(t>yard.start&&t<yard.end&&v>=yard.low(t)&&v<=yard.high(t))return yard.profile(t)+(surface?.035:0)
  }
  return 0
}
export function railZone(x,z){
  return x> -1278&&x< -977&&z>645&&z<877||x>4463&&x<4803&&z>5770&&z<5933||
    yardZone(x,z)||riverZone(x,z)
}

// Keep the level of the moving vehicle or pedestrian at multi-storey
// crossings. The driving solver tests four discs along the chassis. Yaw
// disambiguates a car spawned in the middle of a bridge or in a tunnel.
export function gradeContact(w,x,z,r,ground,yaw){
  if(!w.sites?.viaducts||!railZone(x,z))return false
  const b=roadAt(x,z),vehicle=yaw!=null
  if(b){
    const t=b.t(x,z)
    if(t>b.start&&t<b.end){
      const v=b.v(x,z)-b.offset(t),left=b.left(t),right=b.half
      const low=ground!=null?ground<3.12:!vehicle||Math.abs(Math.sin(yaw)*b.c-Math.cos(yaw)*b.s)<.676
      const tunnel=t>=b.under[0]-r&&t<=b.under[1]+r
      if(low&&tunnel){
        if(v>=-left-.32&&v<=right+.32&&
           (t<b.under[0]+r+.32||t>b.under[1]-r-.32))return true
      }else if(b.span(t)>.661){
        const inner=vehicle&&b.id!==18649&&b.span(t)>1.11?b.roadHalf(t)+.24:0
        if(inner&&Math.abs(Math.abs(v)-inner)<r+.036)return true
        if(Math.min(Math.abs(v+left),Math.abs(v-right))<r+.049){
          if(!vehicle&&flightY(w,x,z,ground)!=null)return false
          return true
        }
      }
    }
  }
  if(yardZone(x,z)){
    const t=yard.t(x,z),v=yard.v(x,z)
    if(t<yard.start||t>yard.end||yard.profile(t)<.641)return false
    if(ground<3.12&&Math.abs(t)<10.35+r&&v> -11&&v<22){
      return Math.abs(t)>10.03-r
    }
    return vehicle&&Math.abs(t)>10.35&&Math.min(Math.abs(v-yard.low(t)),Math.abs(v-yard.high(t)))<r
  }
  if(riverZone(x,z)){
    const t=railRiver.t(x,z),v=railRiver.v(x,z)
    if(ground<3.12&&t>14.1-r&&t<174.36+r){
      for(const u of railPiers)for(const d of pierOffsets)
        if((t-u)**2+(v-d)**2<(1.19+r)**2)return true
      return false
    }
    if(t> -7.46&&t<169.9&&Math.abs(Math.abs(v+3.386)-1.047)<r+.036)return true
    if(t>1&&t<168&&Math.abs(v-2.307)<r+.036)return true
    if(vehicle&&railRiver.profile(t)>.629&&Math.min(Math.abs(v-railRiver.low(t)),Math.abs(v-railRiver.high(t)))<r)return true
  }
  return false
}
