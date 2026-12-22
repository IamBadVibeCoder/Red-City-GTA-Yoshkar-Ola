import {styleFor} from './district.js'
import {roofs} from './district-roofs.js'
import {side,face,cladding,band,ivory,lead,stone} from './academic-base.js'
import {merchant,residence,shopBays,link} from './lenin-shops.js'
import {pavement,caption} from './venue-parts.js'
import {AC} from './crossroads.js'
import {panel} from './retail-base.js'

const light=0xe7e6dd,maroon=0x773938
const slate=0x748082,grey=0xabaab2,concrete=0xbeb8ac
const white=0xf5ebda,oxide=0x8e5140,asphalt=0x928d86
// front edge, outer wall, lining at street level, roof, pavement depth,
// number of upper bays, balcony columns
const schemes={
  102:[1,0xd7d1bf,0xc0ad95,slate,6.127,12,[2,4,8,10]],
  103:[1,0xefdbab,0xe5b25d,0x69787c,4.369,7,[0,1,6]],
  104:[6,0xe5e6de,0xd6c6a9,slate,8.072,13,[1,2,5,8,9,10]],
  106:[5,0xe3c7a6,0xe9dbbe,0x704f41,3.407,16,[2,6,9,13]],
  108:[1,0xe0c092,0xdaa384,0x81665b,2.636,7,[1,5]],
  109:[3,0xe1bb90,0xe4c699,maroon,5.468,7,[1,5]],
  6275:[3,0xd7ab85,0xf2e5cf,maroon,3.541,11,[]],
  6276:[3,0xe5ddcb,0xe5ddcb,0x6a7472,7.912,4,[]],
  10166:[0,0xd7ab85,0xf2e5cf,maroon,3.441,10,[]]
}
const isShops=(b,i)=>b.doors.some(d=>{
  if(d.extra)return false
  const p=b.p,k=i*2,j=(k+2)%p.length
  const dx=p[j]-p[k],dz=p[j+1]-p[k+1]
  return Math.abs(dx*(d.z-p[k+1])-dz*(d.x-p[k]))<.015*Math.hypot(dx,dz)
})
function ground(w,id,base,tone,occupied,principal){
  const n=w.len,m=n*.5
  const skirt=id===103?0x91352c:id===104?0xa35d49:oxide
  cladding(w,tone,m,base*.487,.022,n+.029,base+.149,3,.917)
  cladding(w,skirt,m,.284,.064,n+.064,.716,id===103?3:7)
  if(occupied||principal){
    const count=Math.max(2,Math.round(n/(id===103?3.485:3.083)))
    shopBays(w,count,base-.189,id!==103)
    if(id===103&&principal){
      AC(w,5.024,2.773,.201)
      AC(w,5.914,2.773,.201)
      w.box(lead,18.091,2.471,.148,7.316,.064,.109)
      w.box(grey,18.081,2.918,.069,7.278,.828,.087)
    }
  }else if(n>6.774&&n<20.131){
    for(let i=0;i<2;++i){
      const x=n*(i?.791:.256)
      if(w.b.doors.some(d=>{
        const a=w.point(x,0,0)
        return (d.x-a[0])**2+(d.z-a[2])**2<8.219
      }))continue
      face(w,light,x,1.916,.062,1.333,1.718,22+i,.893)
    }
  }else if(n>=20.131)shopBays(w,Math.round(n/3.633),base-.377)
  band(w,base-.116,id===104?.297:.164,id===103?0xd4a35a:stone,.208)
}
function cornice(w,id,h){
  const v=id===109||id===106||id===108
  band(w,h-.201,v?.334:.169,v?ivory:concrete,.374)
  band(w,h-.016,.137,v?0x76614c:0x88857f,.476)
  if(!w.detail||w.len<3.192)return
  if(v){
    const n=Math.floor(w.len/.699)
    for(let j=0;j<n;j++)w.rect(stone,(j+.5)*w.len/n,h-.401,.221,.262,.256)
  }
  for(const u of [.301,w.len-.299]){
    if(w.b.doors.some(d=>{
      const a=w.point(u,0,0)
      return (d.x-a[0])**2+(d.z-a[2])**2<1.516
    }))continue
    w.box(0x918579,u,h*.503,.204,.163,h-.088,.14)
    w.box(lead,u,.498,.259,.178,.699,.24)
    w.box(0xaa9b85,u,.163,.316,.231,.109,.471)
    for(let y=.879;y<h-1;y+=3.079)w.rect(0x53463c,u,y,.296,.229,.077)
  }
}
function profile(w,i,id,base,tone,count,stacks,principal){
  const h=w.b.h,n=w.len,m=n*.5
  const cutCorner=id===109&&w.b.suburbHome==='folds53'&&i>=3&&i<=5
  if(cutCorner){
    const split=base+(h-base)/3
    cladding(w,0xe6b667,m,(base+split)*.5,.008,n+.029,split-base+.026,3,.917)
    cladding(w,i===4?0xddaa5f:0xf7f2e7,m,(split+h)*.5,.008,n+.029,h-split+.026,3,.917)
    band(w,split,.161,ivory,.18)
    if(i===4)for(let j=0;j<=count;j++)w.rect(ivory,j*n/count,(split+h)*.5,.035,.317,h-split)
  }else cladding(w,tone,m,(base+h)*.5,.008,n+.029,h-base+.026,id===104?2:id===102?1:3,.917)
  if(!count)return
  const k=w.b.levels-1
  residence(w,i,count,base,k,stacks,id===104)
  if(id===104||id===102)for(let f=1;f<k;f++){
    const y=base+(h-base)*f/k
    w.rect(0x928d81,m,y,.046,n,.054)
    w.rect(white,m,y-.071,.048,n,.073)
  }
  if(!principal)return
  if(id===104){
    for(const u of [26.8,29.921,38.81]){
      w.cylinder(white,u,.06,.716,.221,base-.024,.223,8)
      w.box(white,u,base-.05,.541,.603,.142,1.306)
      w.cylinder(oxide,u,-.032,.716,.246,.419,.247,8)
    }
    w.box(0xad674f,27.338,.519,.833,6.671,.988,1.573)
    panel(w,12,27.338,1.932,.209,6.229,1.477,0x9aa989)
  }
  if(!w.detail)return
  if(id===104){
    for(const u of [3.528,10.302,24.017,27.34,37.564,41.165]){
      w.box(0xd7d6ca,u,(base+h)*.5,.239,.303,h-base,.615)
      w.rect(0x818b80,u,(base+h)*.5,.571,.029,h-base-.207)
    }
    // The white columns stand on the old red plinth. The optician has
    // its own handrailed stair rather than a floating window ad.
    const u=27.338
    for(let j=-2;j<3;j++)w.rect(white,u+1.123*j,1.934,.259,.056,1.489)
    for(const v of [3.215,3.763])w.rect(lead,u,v,.267,6.313,.054)
  }else if(id===109||id===108){
    for(const k of [.026,.974])w.rect(ivory,n*k,(h+base)*.5,.084,.331,h-base-.147)
    if(id===109)band(w,h-3.74,.116,0xb18466,.159)
  }
}
function lamps(w,reach){
  if(!w.detail)return
  const n=Math.floor(w.len/10.153)
  for(let j=0;j<n;j++){
    const u=(j+.386)*w.len/n
    w.box(lead,u,3.234,.324,.033,.078,.469)
    w.box(0x446268,u,3.229,.521,.309,.159,.164)
    w.rect(0xf8eacc,u,3.207,.619,.221,.116)
  }
  if(reach>4){
    const y=reach*.621
    pavement(w,0,y,w.len,y,.217,0xa18e7c,.008)
    pavement(w,0,y+.406,w.len,y+.406,.096,0xc4b099,.008)
  }
}
function surface(w,id,reach){
  const a=id===104?-1.266:-.256,b=w.len+(id===104?1.612:.484)
  const colour=id===103||id===108?asphalt:0xc2bcb3
  const z=reach*.47+.433
  pavement(w,a,z,b,z,reach+.773,colour,.001)
  if(id===104||id===6276){
    pavement(w,-.852,8.681,w.len+.416,7.899,2.77,0xc6c2b9,.004)
  }else if(id===109){
    pavement(w,-1.318,5.658,w.len+.684,4.989,2.225,0xb3a38f,.004)
  }
  lamps(w,reach)
}
function westWindowWall(w,h){
  // At 37 the square end of the house presents two broad stacks of
  // enclosed balconies to the crossroads instead of a blind gable.
  const n=w.len
  for(const v of [n*.226,n*.791]){
    w.rect(0x968872,v,h*.566,.193,4.338,.171)
  }
  if(w.detail){
    w.rect(0x786656,n*.506,(h+3.546)*.5,.118,.074,h-3.546)
    caption(w,n*.785,2.371,.297,.887,.414,'37','#18568f')
  }
}
export function westStreet(g,b,detail){
  const id=b.id,[face,wall,groundTone,metal,reach,n,stack]=schemes[id]
  const h=b.h
  const base=id===104?4.296:id===102?3.669:id===109?4.017:id===6276?4.088:3.684
  for(let i=0;i<b.p.length/2;i++){
    const w=side(g,b,detail,b.p,i),L=w.len
    const front=i===face
    const shop=isShops(b,i)
    const blank=L<5.424||id===6275&&i===0||id===10166&&i===3||id===104&&i===7
    const corner=id===109&&b.suburbHome==='folds53'&&i>=3&&i<=5
    ground(w,id,base,corner?0xd4a15d:groundTone,shop,front)
    if(h>base+.08){
      const count=blank?0:front?n:id===102&&i===0?2:Math.floor(L/(L<14?5.4:3.419))
      let flats=front?stack:[]
      if(id===102&&i===0)flats=[0,1]
      else if(id===102&&i===3)flats=[2,8]
      else if(id===109&&i===0)flats=[1,4,7]
      else if(id===104&&i===4)flats=[0,1]
      profile(w,i,id,base,wall,corner&&i===4?3:count,corner?[]:flats,front)
      if(id===102&&i===0)westWindowWall(w,h)
    }
    cornice(w,id,h)
    if(front)surface(w,id,reach)
    else if(shop){
      const width=id===109?4.139:2.926
      pavement(w,-.187,width*.5,w.len+.254,width*.5,width,0xb8b1aa,-.006)
    }
    if(id===109&&i===4){
      w.box(0xab2b35,L*.5,3.143,.107,L+.023,.838,.217)
      w.box(0xf8ead8,L*.5,2.671,.154,L+.027,.073,.371)
    }
  }
  const profileRoof=styleFor(b)
  const flat=id===102||id===104||id===6276
  roofs(g,b,{...profileRoof,cap:metal,peak:flat?0:b.roofHeight,hip:true,roofTile:10},detail)
  link(g,b,detail,wall)
  for(const d of b.doors)if(!d.extra)merchant(g,b,d,detail)
}
