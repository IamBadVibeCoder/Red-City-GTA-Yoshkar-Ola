import {edge} from './blocks.js'
import survey from './medvedevo-homes41.json' with {type:'json'}

// These OSM parts describe adjacent wings of the listed apartment blocks.
// All surveyed entrances are on the outside boundary of the parent outline.
const arched44=new Set([1235,104,23569,29713,29941,3216,6305,13193,13305,3241,12147,62,209,3951,5384,10497,1322,29766,51,611,3057,7825,335,29657,6251,550,555,48,28873,3234,29759,8186,6222,12772,91,19127,29885,10488])
const sectioned43=new Set([29713,29941,29782,29783,221,29901,29880,30037,30776,29937,29761,29762,23166,29810,29811,29812,29813,29926,30692,30253,165,19666,29707,29905,29908,29962,30325,10496,29802,30188,534,29766,29768,3057,21440,23539,29659,29896,29966,29993,29657,29658,29737,29801,29764,29765,29961,29907,29747,30210,29906,29759,29760,29934,29964,1034,29748,29974,29885,29886,29884,200])

// The sequence starts at №1 unless the address spans two footprints. Positions are
// distances along the game's OSM facade. Only null slots add new IDs.
function matches(w,[id,address,levels,,entries],region){
  const b=w.buildings[id]
  if(b?.addr!==address||b.levels!==levels||b.parts&&!sectioned43.has(id)&&region!=='wing46'||b.spans&&!arched44.has(id)||b.panelCourt||b.polevaya)return false
  for(const [i,u,key,,origin] of entries){
    // Antsiferova 12B has two adjacent doors within a single 4.7 m
    // recess and another in a narrow 2.9 m bay. Keep the existing wall.
    const inset=id===954&&(i===40||i===25)?1.13:1.6
    if(i*2>=b.p.length||u<inset||edge(b.p,i).length-u<inset)return false
    if(key==null)continue
    const d=w.doors[key]
    if(d?.b!==b||!d.porch||d.opposite||d.porch.ref||d.theme!=='residential')return false
    if(origin==='osm'){
      const point=edge(b.p,i).point(u)
      if(d.porch.estimated||Math.hypot(point.x-d.porch.x,point.z-d.porch.z)>.002)return false
    }else if(!d.porch.estimated)return false
  }
  return true
}

export function placeNumberedPorch(w,b,i,u,number,key,count,region){
  const wall=edge(b.p,i),{nx,nz}=wall
  const d=key==null?{id:w.doors.length,b,extra:true,tenants:[],theme:'residential',porch:{}}:w.doors[key]
  const p=d.porch
  const mapped=key!=null&&!p.estimated
  if(key==null){
    w.doors.push(d)
    b.doors.push(d)
    b.porches.push(p)
  }else if(!mapped){
    const bin=w.layers.doors.at(d.x,d.z),j=bin.indexOf(d)
    if(j>=0)bin.splice(j,1)
    d.previousPorch={x:d.x,z:d.z}
  }
  if(!mapped){
    Object.assign(p,wall.point(u),{nx,nz,estimated:true})
    Object.assign(d,wall.point(u,.956),{nx,nz})
    w.layers.doors.insert(d,d.x,d.z)
  }
  Object.assign(p,{i,u,stairNo:number})
  d.label='Подъезд № '+number
  if(!count)return

  // The mesh and the smooth rise used by pedestrians share the same
  // footprint. Higher staircases also have physical side rails.
  const {x,z}=p,half=1.02,start=1.04,depth=start+.268*count
  const at=(a,v)=>({x:x+nz*a+nx*v,z:z-nx*a+nz*v})
  const stair={x,z,nx,nz,at,half,start,depth,count,height:count*.144,porch:p}
  if(region)p.suburb=region
  else p.medvedevo=true
  w.sites.courtyardSteps.push(stair)
  if(count>=4)for(const side of [-1,1]){
    const a=at(half*side,0),b=at(half*side,depth)
    const s={a,b,dx:nx,dz:nz,len:depth}
    w.layers.fixed.insert({s,r:.044,thinRail:stair},a.x,a.z,b.x,b.z,5.08)
  }
}

// Polevaya 3 retains its existing canopies, steps and railings. Place
// these doors before entranceSteps builds the matching physical structures.
function alignPolevaya(w){
  const b=w.buildings[1349]
  if(!b?.polevaya)return
  const keys=[5021,5022,7606,5023],positions=[12,27.5,43,57.75]
  if(!keys.every((k,j)=>w.doors[k]?.b===b&&w.doors[k].porch?.stairNo===j+1))return
  keys.forEach((key,j)=>placeNumberedPorch(w,b,2,positions[j],j+1,key,0))
}

export function indexNumberedHomes(w,group,region){
  if(w.sourceSha256!==survey.source||w.doors.length!==group.first)return
  // Never splice a partially matched group into the persistent door table.
  if(!group.profiles.every(row=>matches(w,row,region)))return
  if(group===survey)alignPolevaya(w)
  for(const [id,,,count,entries,firstNumber=1] of group.profiles){
    const b=w.buildings[id]
    if(region)b.suburbHome=region
    else b.medvedevoHome=true
    // Lenina 18 was recorded as building=yes with no year or material.
    // The address card and the visible end wall agree on the brickwork.
    if(id===5806&&!b.structure&&!b.material)b.structure='brick'
    for(const [j,[i,u,key,steps=count]] of entries.entries())placeNumberedPorch(w,b,i,u,j+firstNumber,key,steps,region)
  }
}

export function indexMedvedevoHomes(w){
  indexNumberedHomes(w,survey)
}

// The second survey came after Nagorny and the shop group. Keep their
// ranges intact even if more neighbouring addresses are added later.
export function indexMoreMedvedevoHomes(w){
  indexNumberedHomes(w,survey.more)
}

// Both doors retain their permanent IDs. The ground-floor landing links
// the two external exits, while the other floors share one stairwell.
export function pairPorches(b){
  if(!b)return
  const court=b.doors.filter(d=>d.porch?.side==='court')
  for(const a of b.doors){
    if(a.porch?.side!=='street'||!a.porch.stairNo)continue
    const c=court.find(q=>q.porch.stairNo===a.porch.stairNo)
    if(!c||a.nx*c.nx+a.nz*c.nz>-.8)continue
    a.opposite=c
    c.opposite=a
    a.label='Подъезд № '+a.porch.stairNo+' · с улицы'
    c.label='Подъезд № '+c.porch.stairNo+' · со двора'
  }
}
