import {edge} from './blocks.js'
import {lay} from './walk.js'
import {listedBranches} from './branches.js'

// The service axes run only 1.71 and 3.66 m from the walls, across
// both landings on Osipenko. Keep the 4.5 m drive outside the treads.
// Move every occurrence of each junction before building the graph,
// including the path crossing at No. 60, in either map variant.
export function campusDrives49(w,join){
  if(w.buildings[909]?.addr==='улица Осипенко, 62')
    join(w,[15611,15638],-784,-951.8,-780.73,-950.58)
  if(w.buildings[345]?.addr==='улица Осипенко, 60')
    join(w,[15597,15618],-692.7,-998.4,-689.98,-997.38)
}

const weekday='Mo-Fr 08:00-12:00,13:00-17:00'
const halls=[
  [295,'Кремлёвская улица, 44',13,30.79,'mp','МарГУ, корпус П',weekday],
  [345,'улица Осипенко, 60',4,34.10,'mb','МарГУ, корпус Б',weekday],
  [3957,'улица Машиностроителей, 15',11,46.88,'me','МарГУ, корпус Е',weekday],
  [909,'улица Осипенко, 62',2,6.90,'md','МарГУ, корпус Д',weekday],
  [29891,'улица Карла Маркса, 120',1,2.38,'p7','Общежитие №7 ПГТУ',weekday,'dormitory'],
  [613,'улица Карла Маркса, 120А',5,7.85,'p8','Общежитие №8 ПГТУ',weekday,'dormitory'],
  [7693,'Красноармейская улица, 67',15,3.98,'m4','Общежитие №4 МарГУ','08:00-12:00,13:00-17:00','dormitory'],
  [7694,'Красноармейская улица, 65',15,3.98,'m5','Общежитие №5 МарГУ',weekday,'dormitory'],
  [7910,'Советская улица, 123',2,24.54,'m8','Общежитие №8 МарГУ',weekday,'dormitory'],
  [604,'улица Панфилова, 17',7,13.65,'c3','СтудПит','Mo-Fr 09:00-17:00','cafe'],
  [605,'улица Панфилова, 15',13,6.75,'p6','Общежитие №6 ПГТУ',weekday,'dormitory'],
]
// The vestibule of No. 9 is a one-storey, curved annex split into 2.26 m
// chords. A 1.64 m pair of leaves fits between the ends of face six.
function roundEntry(w,contains,attach,out){
  const b=w.buildings[30234],i=6,u=1.293
  const side=b?.volumes?.find(v=>v.levels===1&&v.outerWall?.includes(i))
  if(!side||b.addr!=='улица Панфилова, 15'||b.name!=='Общежитие №9 ПГТУ'||b.doors.length)return
  const e=edge(b.p,i),d={id:w.doors.length,...e.point(u),nx:e.nx,nz:e.nz,b,tenants:[],estimated:true}
  if(e.length<2.2||!lay(w,d))return
  const location=e.point(u,-1.29)
  if(!contains(location.x,location.z,b))return
  w.doors.push(d)
  const [t]=listedBranches(w,contains,[[b.name,'dormitory','university49',[[b.id,b.addr,d.id]]]])
  if(!t){w.doors.pop();return}
  b.doors.push(d)
  w.layers.doors.insert(d,d.x,d.z)
  if(w.coverage)w.coverage.entrances++
  side.doors.push(d)
  for(const v of b.volumes)v.university49=true
  attach(d,t,'p9',i,u,weekday)
  out.push(t)
}
// Reuse existing OSM points, keys and approaches. Learning spaces share
// corridors with other tenants. New points only when no facility was tagged.
export function university49(w,contains,box){
  const out=[]
  if(!w.sites.trade48)return out
  const site=w.sites.university49={first:w.doors.length,doors:[],earlier:[]}
  const attach=(d,t,key,i,u,hours)=>{
    if(i!=null){
      d.university49={key,i,u}
      d.b.university49=true
      site.doors.push(d)
    }
    t.university49=key
    if(hours)t.branchHours=hours
  }
  for(const [id,bid,name,key,i,u,hours,title] of [
    [2134,29787,'МарГУ, корпус А, Юридический факультет','ma',null,null,'Mo-Fr 08:00-17:00'],
    [2097,29740,'Поволжский государственный технологический университет','pg',null,null,'Mo-Sa 08:00-21:45'],
    [1068,7699,'Марийский государственный университет','ml',2,5.78,weekday,'МарГУ, учебно-лабораторный корпус'],
    [356,703,'Столоввая ПГТУ','ce',0,18.01,'Mo-Fr 10:00-16:00','Студпит'],
    [357,703,'Общежитие №3 ПГТУ','p3',4,4.32],
    [317,632,'Общежитие №5','p5',null,null,null,'Общежитие №5 ПГТУ']
  ]){
    const d=w.doors[id],t=d?.tenants.find(t=>t.name===name)
    if(d?.b.id!==bid||!t)continue
    if(title){
      site.earlier.push({old:{id,name,type:t.type,x:d.x,z:d.z},d,t})
      t.savedTill=[t.x,t.z,name].join('|')
      t.name=title
    }
    if(key==='ml'){
      t.addr=d.b.addr='Кремлёвская улица, 44'
      for(const aux of [7692,7702]){
        const b=w.buildings[aux]
        if(b?.type==='university'&&!b.addr)b.university49=true
      }
    }
    attach(d,t,key,i,u,hours)
  }
  for(const [id,address,i,u,key,name,hours,kind='university'] of halls){
    const b=w.buildings[id]
    if(b?.addr!==address)continue
    const [t]=listedBranches(w,contains,[[name,kind,'university49',[[id,address,i,u]]]])
    if(!t)continue
    out.push(t)
    const d=b.doors.find(d=>d.tenants.includes(t))
    attach(d,t,key,i,u,hours)
    if(key==='c3')canteenWing(w,b,d,box)
    if(key==='mp'||key==='mb')d.b.levels=3
  }
  roundEntry(w,contains,attach,out)
  return out
}

// The surveyed second-floor gallery is also recorded as a five-storey
// span with two protruding abutments in the original building export.
// Use its actual footprint for the ceiling. All coordinates remain in
// the same spatial bin as the old span. The other bridge is untouched.
function canteenWing(w,b,d,box){
  const main=w.buildings[603],span=main?.spans?.[0],annex=b.parts?.[0]
  if(main?.addr!==b.addr||main.p?.length!==68||b.p.length!==16||
    span?.p[0]!==-324.8||annex?.p[0]!==-330.6||annex?.base!==3.1)return
  b.roofShape='flat'
  b.levels=2
  b.h=7.484
  const p=annex.p.slice()
  Object.assign(span,{p,...box(p),base:annex.base,h:6.94})
  b.parts=[]
  b.p=[...b.p.slice(0,4),...b.p.slice(8)]
  main.p=main.p.slice(0,-4)
  d.university49.i=5
  w.sites.university49.gallery=span
}

const stairs={c3:[7,1.968],m8:[1,1.654],m4:[6,3.834],m5:[6,3.834],p6:[4,2.638],p9:[1,.891],p7:[3,1.016],p8:[4,1.14],mp:[3,4.928],mb:[7,4.027],md:[4,2.1],me:[6,3.711],ml:[5,2.127],ce:[4,1.323],p3:[2,1.079]}
export function universityStairs49(w,steps){
  for(const d of w.sites.university49?.doors||[]){
    const q=stairs[d.university49.key]
    if(!q)continue
    const [n,h]=q,start=n>=6?1.494:n>=3?1.11:.74
    const turn=['m4','m5'].includes(d.university49.key)
    if(!turn){steps(d,start,start+.292*n,h,.151*n,n,d,n>=3);continue}
    // No. 4 and 5 have a shared landing reached from two directions.
    // Model the tread returns around the open corner without crossing rails.
    const rise=.151,run=.292,top=2.06,side=h+run*n
    const at=steps(d,top,top+run*n,h,rise*n,n,d,false)
    const s=d.stairs
    s.turn=true
    const strip=(v,width,n)=>{
      const start=side-run*n
      const p={...at(h,v),nx:d.nz,nz:-d.nx}
      steps(p,start-h,side-h,width*.5,rise*n,n,null,false)
    }
    strip(top*.5,top,n)
    for(let i=0;i<n;i++)strip(top+run*(i+.5),run,n-i)
    const rail=(u,v,a,b)=>{
      const p=at(u,v),q=at(a,b),len=Math.hypot(a-u,b-v)
      const line={a:p,b:q,dx:(q.x-p.x)/len,dz:(q.z-p.z)/len,len}
      w.layers.fixed.insert({s:line,r:.045,thinRail:s},p.x,p.z,q.x,q.z,5.08)
    }
    rail(-h,.029,-h,s.depth)
    rail(h,.092,side,.092)
    rail(h,top,side,s.depth)
  }
}
