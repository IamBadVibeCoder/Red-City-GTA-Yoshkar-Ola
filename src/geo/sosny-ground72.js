import {clearanceTools} from './civic-square.js'
import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'

const wall=(e,u,v)=>[e.x+u*e.nz+v*e.nx,e.z-u*e.nx+v*e.nz]
const point=(s,t,d)=>[s.a.x+s.dx*t-s.dz*d,s.a.z+s.dz*t+s.dx*d]

// The islands leave gaps for the shop stairs and the diagonal path to
// the rink. Rear parking kerbstones already belong to the bay renderer.
export function sosnyGround(w){
  const site=w.sites.sosny72
  if(!site||site.pads.length)return
  const utility=w.buildings[23207]
  if(utility?.type==='yes'&&utility.p[0]===-8486.3&&!utility.doors.length){
    utility.utility72=true
    utility.h=5.162
    utility.levels=1
    utility.material='brick'
    utility.roofShape='gabled'
  }
  function pad(points,kerbs,material='tar'){
    const p=courtApron(w,{p:points.flat(),material,kerbs,access:false})
    site.pads.push(p)
  }
  function apron(id,from,to,d,back=false){
    const s=w.segments[id],side=Math.sign(d)
    const v=(t,d)=>point(s,t,d*side)
    pad([v(from-1.21,2.117),v(from,3.291),v(from+.21,Math.abs(d)-.424),
      v(from+.82,Math.abs(d)),v(to-.82,Math.abs(d)),v(to-.21,Math.abs(d)-.424),
      v(to,3.291),v(to+1.21,2.117)],back?[0,1,2,3,4,5,6]:[0,1,2,4,5,6])
  }
  apron(76031,13.114,48.821,8.934)
  apron(76031,54.351,71.491,8.934)
  apron(1055,6.693,66.836,-8.92)
  apron(1056,32.797,76.051,-8.92)
  apron(1056,80.358,90.415,-10.085)
  apron(84191,4.27,22.64,-8.92)
  apron(84192,8.588,31.516,-8.92)
  apron(47105,18.42,46.804,9.192)
  apron(47103,8.776,38.39,5.368,true)
  apron(47106,6.691,53.656,5.581,true)
  apron(85606,4.85,29.24,-5.535,true)
  apron(85607,4.127,53.974,-5.598,true)

  // Each paved strip meets the bottom of the physical steps. Short
  // branches cross the lawn towards the nearest unmarked driveway.
  function border(e,a,c,lo,hi,kerbs,material){
    pad([wall(e,a,lo),wall(e,c,lo),wall(e,c,hi),wall(e,a,hi)],kerbs,material)
  }
  function branch(e,u,v,inner,id){
    const s=w.segments[id],dot=-e.nx*s.dz+e.nz*s.dx
    const to=t=>{
      const [x,z]=wall(e,t,0)
      const mid=((z-s.a.z)*s.dx-(x-s.a.x)*s.dz)/dot
      return -mid-2.116/Math.abs(dot)
    }
    const a=to(u),b=to(v)
    pad([wall(e,u,inner),wall(e,v,inner),wall(e,v,b),wall(e,u,a)],[[1,0,b-inner-.271],[3,.271,a-inner]])
  }
  function terrace(b,i,lo,hi,end=.16){
    const e=edge(b.p,i)
    border(e,.16,e.length-end,lo,hi)
    return e
  }
  function steps(b,i,inner){
    const e=edge(b.p,i)
    for(const p of b.porches){
      if(p.i===i)border(e,p.u-1.203,p.u+1.203,.163,inner)
    }
  }

  // Number 14. The fronts meet at a right angle. Keep two edges at
  // the same vertices so the diagonal joint has neither overlap nor grass.
  const b=w.buildings[21043],r=edge(b.p,0),e=edge(b.p,5)
  const lo=2.477,hi=4.522
  const p=wall(e,e.length-lo,lo),q=wall(e,e.length-hi,hi)
  pad([wall(e,.16,lo),p,q,wall(e,.16,hi)],[[0,.44,3.72],[0,8.74,20.79],[0,25.89,38.74],3])
  pad([p,q,wall(r,r.length-.15,hi),wall(r,r.length-.15,lo)],[[3,.44,5.67],[3,10.79,16.98],[3,22.19,34.26],[3,39.11,49.42],2])
  steps(b,0,lo)
  steps(b,5,lo)
  for(const u of [6.25,23.25])branch(e,u-1.17,u+1.17,hi,47103)
  for(const u of [22,39.25,50.5])branch(r,u-1.24,u+1.24,hi,47105)
  pad([wall(e,39.724,hi),q,wall(r,8.528,hi),[-8469.69,472.78],[-8470.23,470.49],[-8475.776,469.877]])

  // The street entrances to the three shops. The south stair stands
  // above the pavement while the north-east shop faces the crossroads.
  for(const d of b.doors){
    if(!d.ruem66)continue
    const i=d.ruem66.i,h=edge(b.p,i),u=d.ruem66.u
    if(i===1){
      border(h,-5.655,h.length-.16,.052,4.744,[1],'stone')
      border(h,6.932,10.931,4.744,7.26,undefined,'stone')
    }
    if(i===2){
      // The pavement runs behind the lawns and turns towards both shops.
      // Keep the crossing in the break between the parking rows.
      const end=edge(b.p,1),north=edge(b.p,3)
      pad([wall(h,-4.744,7.62),wall(h,h.length,7.62),wall(north,-7.62,12.83),
        wall(north,-9.452,14.683),wall(h,h.length,9.452),wall(h,-4.744,9.452)],undefined,'stone')
      pad([wall(end,end.length-.16,2.747),wall(end,end.length-.16,4.744),
        wall(h,-4.744,7.62),wall(h,-2.747,7.62)],undefined,'stone')
      border(h,u-3.831,u+3.831,.052,7.62,undefined,'stone')
      pad([wall(h,u+1.236,9.452),wall(h,u+3.606,9.452),
        [-8430.181,454.34],[-8430.321,457.19]],undefined,'stone')
      pad([wall(h,-4.744,9.452),wall(h,-2.747,9.452),
        point(w.segments[1056],25.92,-2.119),point(w.segments[1056],23.97,-2.119)],undefined,'stone')
    }
    if(i===3){
      border(h,50.25,h.length-.226,.052,5.534,[[1,0,2.411],3],'stone')
      pad([wall(h,h.length-.226,3.01),wall(h,h.length-.226,5.534),
        point(w.segments[47101],13.61,-2.116),point(w.segments[47101],17.02,-2.116)],undefined,'stone')
      border(h,u-1.581,u+1.581,5.534,14.683,[[1,.46,7.296],[3,1.853,9.149]],'stone')
      pad([wall(h,u-1.581,12.83),wall(h,u-1.581,14.683),
        wall(h,-9.452,14.683),wall(h,-7.62,12.83)],undefined,'stone')
      border(h,u+1.581,h.length+6.78,12.83,14.683,undefined,'stone')
    }
  }

  const sixteen=w.buildings[23205],seventeen=w.buildings[23206]
  const side=terrace(sixteen,2,1.96,3.794)
  steps(sixteen,2,1.96)
  border(side,43.75,59.33,3.794,7.38,[[2,0,11.339],1])
  const front=terrace(seventeen,0,1.93,4.075)
  steps(seventeen,0,1.93)
  for(const u of [11.73,27.75,60.35])branch(front,u-1.48,u+1.48,4.075,u>50?85606:85607)
  branch(front,40.431,47.87,4.075,85606)
  border(front,41.884,44.446,.152,1.93)
  terrace(seventeen,2,1.973,3.769)
  const rear=edge(sixteen.p,0)
  pad([wall(rear,-3.63,5.9),wall(rear,rear.length,5.9),point(w.segments[84192],26.08,2.117),
    point(w.segments[84192],27.986,2.117),wall(rear,rear.length,7.8),wall(rear,-3.63,7.8)])
  // The crossing in front of No.16 keeps a 4 m break in the parking.
  // Both posts face approaching traffic and leave the centreline clear.
  const street=w.segments[1055],centre=36.21,angle=Math.atan2(street.dx,-street.dz)
  const [x,z]=point(street,centre,0)
  const sosnyPosts=[1,-1].map(side=>{
    const [x,z]=point(street,centre-side*1.961,side*3.13)
    return {x,z,angle:angle+(side<0?Math.PI:0)}
  })
  const mark=site.crossing={x,z,sosnyPosts}
  w.crossings=[...w.crossings,mark]
  w.layers.crossings.insert(mark,x,z)
  const meet=t=>{
    const [x,z]=point(street,t,0)
    return wall(rear,(x-rear.x)*rear.nz-(z-rear.z)*rear.nx,7.8)
  }
  pad([meet(34.56),meet(37.86),point(street,37.86,-8.92),point(street,34.56,-8.92)])
  pad([point(street,34.56,2.127),point(street,37.86,2.127),
    point(street,37.86,4.918),point(street,34.56,4.918)])
  const south=edge(sixteen.p,3)
  pad([wall(south,south.length-.11,1.81),wall(south,south.length-.11,3.63),
    wall(rear,-3.63,5.9),wall(rear,-1.81,5.9)])
  border(south,.21,south.length-.11,1.81,3.63,[0])
}

// Both the white brick vault and the two blue doors are visible at the
// turn beyond No.16. Only this late pass appends the building. Inserting
// it during the road correction would change the IDs of earlier shops.
export function transformer72(w,box){
  const site=w.sites.sosny72
  if(!site||site.transformer)return
  const p=[-8457.82,650.76,-8457.49,645.84,-8463.91,645.42,-8464.24,650.34]
  const b={id:w.buildings.length,p,...box(p),h:6.914,levels:1,type:'service',
    material:'brick',roofShape:'flat',estimated:true,transformer72:true,doors:[],porches:[]}
  site.transformer=b
  w.buildings.push(b)
  w.layers.buildings.insert(b,b.left,b.top,b.right,b.bottom,5)

  const {post,barrier}=clearanceTools(w)
  site.poles=[]
  const support=(x,z,dx,dz)=>{
    const pole={x,z},foot={x:x+dx,z:z+dz}
    site.poles.push({pole,foot})
    post(pole,.142,7.86)
    // Only the base of an inclined brace is within head height.
    barrier(foot,{x:x+.697*dx,z:z+.697*dz},.129,2.184)
  }
  support(-8453.894,653.036,-1.741,2.397)
  support(-8452.359,640.698,-2.073,1.215)
  support(-8429.35,610.877,1.684,-2.383)

  const edge0=edge(p,0)
  const pad=ps=>site.pads.push(courtApron(w,{p:ps.flat(),access:false}))
  pad([wall(edge0,.16,.02),wall(edge0,edge0.length-.16,.02),
    wall(edge0,edge0.length-.16,2.184),wall(edge0,.16,2.184)])
  const s=w.segments[76011]
  pad([wall(edge0,1.323,2.184),wall(edge0,3.271,2.184),[-8450.877,646.72],
    point(s,11.38,-2.088),point(s,9.441,-2.088),[-8449.149,647.728]])
  // Footpath from the service lane to the central gate of Lesnaya 22.
  const west=edge(w.buildings[29919].p,16),road=w.segments[1055]
  const at=(t,d)=>point(road,t,d)
  const lo=4.918,hi=6.881
  pad([at(-2.082,lo),at(71.11,lo),at(71.11,hi),at(-2.082,hi)])
  const t=u=>{
    const [x,z]=wall(west,u,19.73)
    return (x-road.a.x)*road.dx+(z-road.a.z)*road.dz
  }
  const left=t(7.881),right=t(3.628)
  pad([at(left,hi),at(right,hi),wall(west,3.628,19.73),wall(west,7.881,19.73)])
  pad([at(left,2.118),at(right,2.118),at(right,lo),at(left,lo)])
}
