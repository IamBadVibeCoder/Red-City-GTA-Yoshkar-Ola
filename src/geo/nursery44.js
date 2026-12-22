import grounds from './nursery-grounds44.json' with {type:'json'}
import {edge} from './blocks.js'
import {localFrame,awning} from './civic-square.js'

// Open side as an edge of the source footprint. A long common roof
// shelters two neighbouring groups with a partition in the middle.
const rows=[
  [12630,[ // Мира, 22Б. The longer green block at the east corner is not identified.
    [28890,3,1],[28891,3,1],[28892,3,2],[28893,3,1],
    [28894,3,0],[28895,1,2],[28896,0,1],[28897,0,3],
    [28898,0,2],[28899,0,4],[28900,0,0]
  ]],
  [24667,[ // Бульвар 70-летия Победы, 4А
    [28839,1],[28840,1],[28841,2],[28842,2],[28843,2],
    [28844,2],[28845,0],[28846,2],[28847,0],[28848,0]
  ]],
  [24668,[ // Кирова, 15Б
    [28849,1],[28850,1],[28851,3],[28852,0],
    [28853,0],[28854,2],[28855,2],[28856,2]
  ]]
]

export function shadeHeight(p,d){
  return p.gable?3.794-.448*Math.abs(d):2.647-.081*d
}

export function shadeGeometry(w,p,line,post){
  const u=p.width/2,v=p.depth/2
  for(const k of [-1,1]){
    line(k*(u-.076),-v+.087,k*(u-.076),v-.043,.078,2.369)
    post(k*p.stanchion,-v+.139,.07,shadeHeight(p,-v+.139))
  }
  line(-u,v-.091,u,v-.091,.093,2.408)
  line(-u+.303,v-.455,u-.303,v-.455,.197,.47)
  // Narrow slabs let the camera rise toward the ridge but never leak
  // through either roof plane. Collision also covers the eaves.
  const frame=localFrame(p.x,p.z,p.ang)
  const n=p.gable?16:6
  for(let i=0;i<n;i++){
    const a=(v+.144)*(2*i/n-1),b=(v+.144)*(2*(i+1)/n-1)
    const h=shadeHeight(p,a),H=shadeHeight(p,b)
    awning(w,frame,-u-p.lip,u+p.lip,a,b,Math.min(h,H)-.131,Math.max(h,H))
  }
}

export function nurseryIndex(w,register){
  const list=w.sites.nurseryShelters=[]
  const fence=w.sites.nurseryFence=[]
  for(const [house,group] of rows){
    if(w.buildings[house]?.type!=='kindergarten')continue
    w.buildings[house].nurserySite=true
    for(const [id,side,tint] of group){
      const b=w.buildings[id]
      if(b?.type!=='yes'||b.levels!==1||b.p.length!==8||b.doors.length)continue
      const {x,z}=b,face=edge(b.p,side),opposite=edge(b.p,(side+2)%4)
      // Average both parallel edges to compensate for 10 cm OSM rounding.
      const ang=Math.atan2(face.nx-opposite.nx,opposite.nz-face.nz)
      const c=Math.cos(ang),s=Math.sin(ang)
      const cells=face.length>15?2:1
      const width=(face.length+opposite.length)*.5/cells
      const depth=(edge(b.p,(side+1)%4).length+edge(b.p,(side+3)%4).length)*.5
      if(width<5||width>11||depth<4||depth>5.9)continue
      b.openShelter=true
      b.nursery=[]
      for(let j=0;j<cells;j++){
        const d=width*(j-(cells-1)*.5)
        const p={kind:'shade',house,building:id,id:-2*id-j,x:x+c*d,z:z+s*d,ang,c,s,width,depth,
          stanchion:width/6,gable:tint===undefined,tint,lip:cells===2?.001:.135}
        register(w,p)
        list.push(p)
        b.nursery.push(p)
        // Keep the slab clear of plants without drawing a second playing surface.
        w.layers.playPads.insert({...p,pitch:true,style:0},p.x,p.z,p.x,p.z,Math.hypot(width,depth)*.5+1.6)
      }
    }
  }
  // The multicolour rails follow the mapped boundary and stop on
  // both sides of each measured driveway, footway and existing panel.
  const shades=[0xc75a3b,0x538953,0xd4ac46,0x46688a]
  for(const [house,a,b,c,d] of grounds.fences){
    if(!w.buildings[house]?.nurserySite)continue
    const L=Math.hypot(c-a,d-b),n=Math.ceil(L/2.42)
    const angle=Math.atan2(d-b,c-a)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,x=a+t*(c-a),z=b+t*(d-b)
      const color=house===12630?0x5c7691:shades[(house+i)%4]
      const p={x,z,angle,width:L/n,h:1.524,kind:'picket',finish:3,color}
      w.layers.plotFence.insert(p,x,z,x,z,2.6)
      fence.push(p)
    }
  }
}
