import {saturnFront64} from './saturn64.js'
import {plane,apron,detail as trim,stock,glass,ledge,entrance} from './retail-base.js'
import {tenantProfile} from './retail.js'
import {Wall} from './masonry.js'

// Two storeys measured from the mapped footprints. The bay divisions
// and colours are an interpretation. Each sign follows its active door.
const panel=0xd6cbb7,bronze=0x594a44,slate=0x343a3b,edge=0x7d8480,white=0xe6e5df
const accents=new Map([
  [2189,0xc2272a],[7481,0x231e21],[2191,0x74324a],[2187,0x2e413b],
  [2184,0x2b3146],[2186,0x676c6b],[2190,0x6d6354],[2185,0x473b47],
  [2188,0x845c39],[2192,0xa05941]
])
function tenants(w){
  const ds=[]
  for(const d of w.b.doors){
    if(w.cos*d.nz-w.sin*d.nx<.994||!d.tenants.length)continue
    ds.push({d,u:(d.x-w.x)*w.cos+(d.z-w.z)*w.sin})
  }
  return ds.sort((a,b)=>a.u-b.u)
}
function plate(w,u,y,d,width,h,text,col,ink='#fff6e2'){
  if(!w.detail)return
  const [x,,z]=w.point(u,0,d)
  w.g.sign(text,x,y,z,-w.sin,w.cos,width,h,col,ink)
}
function canopy(w,d,u,l,r){
  const text=d.tenants[0].name,color=accents.get(d.id)??slate
  const width=Math.min(r-l-.55,Math.max(3.267,1.56+text.length*.372))
  const x=Math.max(l+.23+width/2,Math.min(r-.23-width/2,u))
  w.box(color,x,3.131,.224,width+.125,.771,.139)
  plate(w,x,3.138,.306,width,.719,text,'#'+color.toString(16).padStart(6,'0'))
  if(w.detail){
    entrance(w.g,d,true)
    trim(w,white,x,2.768,.303,width+.085,.024)
  }else{
    w.box(slate,u,1.404,.141,2.232,2.739,.189)
    glass(w,u,.244,1.981,.157,2.642,2)
  }
  // Signs flanking a double entrance describe the second business.
  if(d.tenants.length>1){
    const t=d.tenants[1],width=Math.min(r-l-.724,1.38+t.name.length*.333)
    w.box(bronze,x,6.314,.168,width+.21,.612,.165)
    plate(w,x,6.321,.264,width,.551,t.name,'#564343')
  }
}
function front(w){
  if(w.b.tract===127&&w.b.saturn64)return saturnFront64(w)
  const h=w.b.h,n=Math.round(w.width/3.08),step=w.width/n,L=w.width*.5
  const light=w.b.tract===125
  const metal=light?bronze:slate,color=light?0xd4c4ae:0xc2b7a4
  w.box(color,0,(h-.261)*.5,-.206,w.width+.029,h+.381,.452)
  w.box(metal,0,.261,.029,w.width+.045,.621,.119)
  w.box(edge,0,h-.028,.019,w.width+.24,.219,.324)
  w.rect(0x5c5143,0,h-.241,.072,w.width,.118)
  w.rect(metal,0,3.138,.069,w.width,.899)
  if(w.detail){
    for(let i=0;i<5;i++){
      const y=3.744+i*.522
      w.rect(0x91857b,0,y,.034,w.width,.015)
    }
    for(let i=1;i<n;i++)w.rect(0x927c6a,i*step-L,3.51,.035,.017,6.48)
  }
  for(let i=0;i<n;i++){
    const u=(i+.5)*step-L
    if(i===n-1&&w.id%2===1){
      w.rect(metal,u,4.865,.047,step-.563,1.736)
      if(w.detail)for(let k=-8;k<=8;k++)w.rect(edge,u,4.865+k*.095,.079,step-.682,.026)
      continue
    }
    w.rect(panel,u,4.893,.048,step-.313,2.032)
    w.rect(metal,u,4.893,.056,step-.398,1.962)
    glass(w,u,.077,step-.489,3.953,5.808,2,light?0xe7d9c6:0xdbddd8)
    if(w.detail){
      w.rect(metal,u,4.895,.12,.064,1.924)
      w.box(edge,u,3.941,.091,step-.34,.053,.172)
    }
  }
  const doors=tenants(w),dividers=[-L+.297]
  for(let i=1;i<doors.length;i++)dividers.push((doors[i-1].u+doors[i].u)*.5)
  dividers.push(L-.297)
  for(let i=1;i<dividers.length;i++){
    const a=dividers[i-1],b=dividers[i],m=(a+b)*.5
    const tenant=doors[i-1]
    if(tenant)stock(w,m,.093,b-a-.292,.286,2.731,tenantProfile(tenant.d)?.i??7)
    else glass(w,m,.089,b-a-.386,.422,2.713,Math.floor((b-a)/1.453))
  }
  for(const u of dividers)w.box(metal,u,1.531,.085,.244,2.998,.218)
  ledge(w,0,.506,w.width+.37,3.577,light?panel:edge)
  for(let i=0;i<doors.length;i++){
    const {d,u}=doors[i]
    canopy(w,d,u,dividers[i],dividers[i+1])
  }
  if(!w.detail)return
  if(w.id===0||w.id===2)for(const k of [-1,1]){
    const x=(L-.273)*k
    w.box(0x7b827a,x,3.164,.194,.112,6.37,.158)
    if(w.id===0&&k===1){
      plate(w,x-1.026,3.175,.216,1.499,.394,'Козьмодемьянский тракт','#274572')
      plate(w,x-1.026,2.485,.176,.947,.859,String(w.b.tract),'#274572')
    }
    for(let j=0;j<4;j++)w.rect(0x414f51,x,.638+j*1.721,.284,.133,.037)
  }
}

// The connecting aisle follows OSM 1328336097. Leave the public sidewalk
// continuous at its approach and paint the turning apron behind the shops.
function forecourt(g){
  const a=g.use('tar'),paint=g.use('stripes')
  const s=g.world.segments[76362],rear=g.world.segments[76355]
  const line=(u,v,x,z,width,hue,y=.028)=>{
    const at=(d,k)=>[s.a.x+s.dx*d-s.dz*k,s.a.z+s.dz*d+s.dx*k]
    const [x1,z1]=at(u,v),[x2,z2]=at(x,z)
    paint.strip(hue,x1,z1,x2,z2,width,y)
  }
  a.strip(0xbbb5b2,rear.a.x,rear.a.z,-2512,-814.084,8.194,.005,3.914)
  for(const k of [-1,1]){
    const x=18.313+k*10,z=k*1.56
    line(x-1.37*k,z,x+1.068*k,z,.143,0xede9c8)
    for(const dir of [-1,1])line(x+1.361*k,z,x+.416*k,z+dir*.43,.173,0xede9c8)
  }
  for(let k=0;k<6;k++)line(5.58+k*4.54,0,7.23+k*4.54,0,.115,0xcfceb4)
  for(const k of [-1,1]){
    line(6.52,k*2.914,30.967,k*2.914,.103,0xd5d4cb)
    // Set on the facade to keep both accessible sidewalks unobstructed.
    const b=g.world.buildings[k>0?29873:29874],i=k>0?1:3
    const p=plane(g,b,i,true,'venue')
    const u=(p.width*.5-2.875)*k
    p.box(0x343b44,u,2.241,.222,1.064,.996,.162)
    plate(p,u,2.237,.318,.893,.878,'P','#245da6')
    plate(p,u,1.551,.231,1.2,.338,'Во дворе','#245da6')
  }
}
export function tractStore(g,b,detail){
  const roof=g.use('venue')
  roof.horizontal(0x606468,b,b.h)
  for(let i=0;i<4;i++)front(plane(g,b,i,detail,'venue'))
  if(detail){
    const w=new Wall(roof,b.x,b.z,Math.atan2(-.051,1))
    for(const x of [-5.47,6.19]){
      w.box(edge,x,b.h+.344,2.51,1.43,.689,1.201)
      w.box(0xb9bdb9,x,b.h+.704,2.51,1.571,.109,1.381)
      for(let j=-2;j<=2;j++)w.rect(slate,x,b.h+.37+j*.102,3.12,1.273,.043)
    }
    if(b.tract===127)forecourt(g)
  }
  apron(g,b,detail)
}
