import access from './access41.json' with {type:'json'}
import {towerAngle,towerAt} from './beach.js'

// A trim stops the pavement just before a wall. It never relocates a
// door. An array starts and ends with the original nodes (null) or the
// surveyed junction adjusted for the obstruction. Other pairs add bends.
const routes={
  28105:-.62,73584:.62,63758:-.62,63767:-.62, // Station entrances
  77867:.62,77878:.62,77883:-.55, // Царьградский 37
  69736:-.62,70769:-.62, // School and university

  // Theatre's front steps and two returns in the embankment railings.
  66022:[[1123.15,-303.12],[1123,-302.74]],66023:[[1123,-302.74],null],
  46366:[null,[1069.05,-314.42]],46367:[[1069.05,-314.42],null],
  50727:[null,[1069.05,-314.42]],
  45404:[null,[1018.69,-476.53]],45405:[[1018.69,-476.53],null],
  45708:[null,[1018.69,-476.53]],
  69303:[null,[967,438.4]],69304:[[967,438.4],null],

  // Keep the west tunnel clear of the abutment and reconnect the two
  // stairs on the east side of Voznesensky at their common top landing.
  28461:[null,[510,611.9],[512.14,612.114]],81183:[null,[512.14,612.114]],
  46192:[[512.14,612.114],[531.55,567.61],null],
  73340:[null,[1016,-520.903]],73341:[[1016,-520.903],null],
  62238:[[1016,-520.903],[1018.05,-520.17],null],

  // Ленина: avoid the monument, handrails and two flights of steps.
  19130:[null,[-49.7,330.9],null],
  29596:[null,[-49.1,322.3],[-48.2,323.3],null],
  65863:[null,[64.8,296.7],[78,293.9],null],
  65864:[null,[89.1,305.2],[90.1,306.2],null],
  80737:[null,[-178.1,345.7],[-189.7,341.8],null],
  86776:[null,[662.8,91.8],[672.4,102.4],null],
  20110:[null,[562.12,493.06],[564.04,488.74],null],

  // Медведево: the square's four benches and a fence.
  87143:[[-5323.2,88.3],null],87160:[null,[-5323.2,88.3]],
  87147:[null,[-5325.5,77.4]],87148:[[-5325.5,77.4],null],
  87151:[null,[-5316.4,75.9]],87152:[[-5316.4,75.9],null],
  87156:[null,[-5315.1,87]],87157:[[-5315.1,87],null],
  89713:[null,[-5128.5,80.7],[-5128.5,81.7],null],
  78683:[[-3863.17,171.43],[-3871.81,167.11],null],

  // Keep the walk around the western corner of Форум and its front door.
  50325:[null,[404.8,592.3],[401.9,595.2],[400,599.5]],
  50326:[[400,599.5],null],
  84840:[null,[-2278.6,-1102.6],[-2265.7,-1108.3],null],
}

export function deferFootway(w,s,index){
  if(s.r.drive||w.sourceSha256!==access.source)return false
  let rule=routes[s.id]
  if(s.id>=88521&&s.id<=88530){
    // The survey follows the outside handrail. Put the navigation line
    // halfway across the existing treads, keeping the pavement endpoint.
    const centre=p=>{
      const {x,z}=towerAt(towerAngle(p.x,p.z))
      return [x,z]
    }
    rule=[centre(s.a),s.id===88530?null:centre(s.b)]
  }
  if(!rule)return false
  const pending=w.pendingWalks??=[]
  pending.push({s,index,rule})
  return true
}

export function finishFootways(w,vertex){
  if(!w.pendingWalks)return
  // Rebuild these few links only after assigning every existing node and
  // segment ID. Appended bends cannot renumber stored car or transit routes.
  // Edit each polyline tail first so the earlier offsets stay valid.
  for(const {s,index,rule} of w.pendingWalks.reverse()){
    const r=s.r
    const at=t=>[s.a.x+s.dx*t,s.a.z+s.dz*t]
    const path=typeof rule==='number'?(rule>0?[at(rule),null]:[null,at(s.len+rule)]):rule
    const nodes=path.map((p,i)=>p?vertex(...p):i?s.b:s.a)
    let a=nodes[0]
    for(let i=1;i<nodes.length;i++){
      const b=nodes[i],len=Math.hypot(b.x-a.x,b.z-a.z)
      const part=i===1?s:{id:w.segments.length,r,freight:0,walkOrigin:s.id}
      Object.assign(part,{a,b,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len})
      if(part!==s)w.segments.push(part)
      a.links.push(part)
      b.links.push(part)
      w.layers.segments.insert(part,a.x,a.z,b.x,b.z,r.width*.5)
      a=b
    }
    r.p.splice(index-2,4,...nodes.flatMap(v=>[v.x,v.z]))
  }
  delete w.pendingWalks
}
