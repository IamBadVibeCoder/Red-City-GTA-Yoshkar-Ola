import {edge} from './blocks.js'
import {localFrame,awning,clearanceTools} from './civic-square.js'
import {courtApron} from './court-aprons.js'
import {listedBranches} from './branches.js'

// The shop windows look towards Stroiteley. Coordinates run along the face
// of No 19, then outwards. Keep the existing pedestrian lane behind the
// shelter and in front of the newsagent, with a connection at each end.
const booths=[
  ['19/2','Пресса','newsagent','07:00-19:00',9.862,20.273,4.104,3.349,2.911],
  ['19/1','Каравай','bakery','08:00-20:00',20.107,27.761,3.971,2.184,2.573]
]
export function prokhorova71(w,contains,box){
  const out=[],house=w.buildings[1088],q=w.stops[102]
  if(!w.sites.stroiteley70||!w.sites.stopPosts57||w.sites.prokhorova71||
    q?.name!=='улица Прохорова'||house?.addr!=='улица Строителей, 19')return out
  const side=edge(house.p,3),f=localFrame(side.x,side.z,side.angle)
  const {at}=f,{barrier,reserve}=clearanceTools(w)
  const site=w.sites.prokhorova71={...f,id:102,first:w.doors.length,houses:[],doors:[]}
  for(const [suffix,name,type,hours,u,d,width,depth,h] of booths){
    const addr='улица Строителей, '+suffix,a=u-width/2,b=u+width/2
    const p=[at(a,d),at(b,d),at(b,d-depth),at(a,d-depth)].flatMap(p=>[p.x,p.z])
    const booth={id:w.buildings.length,addr,p,...box(p),h,type:'retail',levels:1,doors:[],porches:[],
      estimated:true,roofShape:'flat',stall71:site.houses.length+1}
    w.buildings.push(booth)
    w.layers.buildings.insert(booth,booth.left,booth.top,booth.right,booth.bottom,5)
    site.houses.push(booth)
    const [t]=listedBranches(w,contains,[[name,type,'prokhorova71',[[booth.id,addr,0,width/2+(booth.stall71===1?.181:0)]]]])
    const door=booth.doors[0]
    if(!t||!door)continue
    t.branchHours=hours
    door.stall71=booth.stall71
    // The street-side counter faces the stopping bay. Route customers
    // back to the footway around the left end, not through the bus lane.
    if(booth.stall71===2)door.measuredWalk={depth:.958,road:w.segments[70673],path:[
      at(u,d+.958),at(u,29.073),at(16.627,29.073),at(16.627,23.703)]}
    site.doors.push(door)
    out.push(t)
  }
  // The kiosk and the bench share a single blue sheet-metal roof.
  const left=22.102,right=26.114,back=25.642,front=27.688
  Object.assign(site,{left,right,back,front})
  barrier(at(left,back),at(right,back),.054,2.571)
  barrier(at(right,back),at(right,front),.058,2.571)
  barrier(at(left+.517,back+.477),at(right-.517,back+.477),.227,.464)
  awning(w,f,17.913,26.374,25.322,28.167,2.567,3.267)
  reserve(at(17.932,26.793),at(26.347,26.793),2.886)
  w.sites.stopPosts57.set(q,{sign:q,bin:at(27.081,27.655)})
  const paved=(points,material,kerbs)=>courtApron(w,{p:points.flatMap(([u,d])=>{
    const p=at(u,d)
    return [p.x,p.z]
  }),material,kerbs})
  paved([[6.337,22.731],[7.573,20.589],[7.573,16.498],[12.711,16.498],[12.711,22.724],
    [18.354,22.724],[18.354,16.508],[21.69,16.508],[21.69,22.724],[32.215,22.724],
    [41.744,22.724],[41.744,32.488],[9.153,32.378],[7.95,29.272]],'stone')
  const asphalt=paved([[6.722,36.809],[9.153,32.378],[41.744,32.488],[47.699,37.081]],'tar',[0,1,2])
  if(asphalt)asphalt.stopMark=true
  return out
}
