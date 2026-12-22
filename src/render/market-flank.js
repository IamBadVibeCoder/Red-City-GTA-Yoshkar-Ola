import {venueWall,flank,doors,steps,caption,glint} from './venue-parts.js'
import {ballroom} from '../geo/clock.js'
import {Wall} from './masonry.js'

// Eastern shopping wing of Tsargradsky 37, adjoining the clock gallery.
// Fractions are measured along individual OSM edges, not a rotated box.
const brick=0xd47846,panel=0xc4522d,plinth=0x875546,chalk=0xffeed9
const lintel=0xe6bc80,pale=0xf0d0a6,ember=0xb0332b,glass=0x27323b
const brass=0xb5a58b,warm=0x7d6954,iron=0x272b2c,wood=0x4c3b34
const points=[[1025.4,-350.6],[1038.9,-360.1],[1049.1,-346.6],[1069.1,-339.4],[1078,-364.4],[1088.1,-391.5]]
function edge(batch,i,far){
  const [x,z]=points[i], [u,v]=points[i+1]
  const w=new Wall(batch,x,z,Math.atan2(v-z,u-x),.197)
  w.len=Math.hypot(u-x,v-z)
  w.far=far
  return w
}
function bands(w,l,r,h,c=brick){
  const a=(l+r)/2,width=r-l
  w.box(c,a,h*.5-.017,-.089,width+.015,h+.053,.18)
  w.box(0x924337,a,h-.42,-.403,width+.026,.874,.863)
  w.rect(plinth,a,.296,.057,width,.599)
  w.rect(0x6a483d,a,.072,.062,width,.135)
  w.rect(pale,a,.611,.084,width,.046)
  w.box(pale,a,h-.272,.067,width+.084,.307,.264)
  w.rect(pale,a,h-1.304,.095,width,.202)
  if(w.far)return
  w.rect(0xa04329,a,h-.555,.112,width,.083)
  w.rect(lintel,a,h-.911,.123,width,.631)
  const n=Math.max(2,Math.round(width/.62))
  for(let i=0;i<n;i++){
    const u=l+width*(i+.5)/n
    w.rect(pale,u,h-1.026,.144,width/n*.51,.446)
    w.rect(0x93492d,u,h-.887,.151,.093,.149)
    w.rect(0xe4c191,u,h+.039,.123,width/n*.55,.402)
  }
}
function lancet(w,u,y,width,h,rise=.65){
  if(w.far){
    w.rect(glass,u,y+h*.5,.221,width,h)
    w.rect(lintel,u,y+h+.056,.232,width,.192)
    return
  }
  const sill=y+h-rise,mid=(sill+y)/2
  const segments=width>1.494?7:5,light=Math.cos(u*7.315+y*11.943)
  w.arch(lintel,u,y,.163,width+.28,h+.295,rise+.243,segments)
  w.arch(wood,u,y,.185,width+.119,h+.081,rise+.069,segments)
  w.arch(glass,u,y+.063,.196,width,h-.082,rise,segments)
  w.rect(light<.31?0x464646:0x806344,u,y+.429,.201,width,.612)
  w.rect(light<.31?0x586365:0x906b41,u,sill-.249,.201,width,.419)
  w.rect(light<.31?0xafb1a3:0xffe5a9,u+width*.057,sill-.331,.204,width*.301,.052)
  w.rect(light<.31?0xb5976b:0xf8c788,u-width*.228,y+.629,.203,width*.271,.049)
  w.rect(iron,u,sill,.212,width,.072)
  w.rect(iron,u,mid,.214,width,.074)
  w.rect(iron,u,y+h*.5,.216,.086,h)
  w.rect(brass,u+.035,y+h*.5,.217,.022,h)
  w.box(chalk,u,y-.046,.201,width+.397,.111,.169)
  if(h<2.1)return
  for(let i=-4;i<=4;i++){
    const p=(j,r)=>w.point(u+Math.sin(j*.316)*(width*.5+r),sill+Math.cos(j*.316)*(rise+r),.221)
    w.batch.quad(i%2?pale:lintel,p(i-.233,.183),p(i+.233,.183),p(i+.244,i? .513:.59),p(i-.244,i?.513:.59))
  }
}
function turret(w,u,h,round=false){
  if(!w.far){
    w.box(brick,u,h-.669,.189,.672,1.956,.547)
    for(const dy of [-1.322,-.773,-.28])w.box(lintel,u,h+dy,.213,.697,.145,.559)
  }
  if(round)w.cylinder(brick,u,h-1.544,.029,.631,1.676,.65)
  w.box(pale,u,h+.142,.112,.873,.38,.936)
  if(!w.far)for(const d of [-.235,.235])w.box(lintel,u+d,h+.399,.177,.176,.274,.631)
}
function corner(w,u,width){
  const l=u-width*.5,r=l+width
  bands(w,l,r,8.292,panel)
  lancet(w,u,.813,3.396,1.829,.71)
  lancet(w,u-1.011,3.855,1.303,1.796,.64)
  lancet(w,u+1.011,3.855,1.303,1.796,.64)
  w.rect(chalk,u,3.693,.218,width,.161)
  turret(w,l+.24,8.482)
  turret(w,r-.24,8.482)
  if(w.far)return
  w.ring(pale,u,6.785,.162,.371,.211,11)
  for(const k of [-1,1])w.ring(lintel,u+1.571*k,6.814,.183,.212,.12,8)
}
function gate(w,u,size,h,top=true){
  if(top){
    bands(w,u-size*.5,u+size*.5,h)
    for(const k of [-1,1])turret(w,u+k*(size*.5-.298),h+.146)
    w.rect(lintel,u,4.412,.191,4.686,2.088)
    w.rect(glass,u,4.462,.206,4.067,1.481)
    w.rect(0x677278,u,4.911,.219,4.001,.432)
    w.rect(warm,u,4.077,.219,4.008,.421)
    w.rect(iron,u,4.776,.246,4.128,.074)
    for(let i=-1;i<=1;i++)w.rect(iron,u+i,4.45,.249,.075,1.48)
    w.box(ember,u,6.431,.258,size-.411,.886,.202)
  }
  w.rect(iron,u,1.593,.219,4.26,3.186)
  w.rect(glass,u,1.524,.237,4.101,2.975)
  w.box(chalk,u,3.21,.663,4.867,.498,1.321)
  w.rect(0x94897c,u,3.004,1.335,4.598,.069)
  if(w.far)return
  for(const k of [-1,1]){
    w.rect(0x60534d,u+k*1.526,1.337,.268,.781,2.481)
    w.rect(0xac9273,u+k*1.522,1.584,.287,.783,.676)
    w.box(chalk,u+k*2.186,1.542,.316,.231,3.084,.294)
    w.box(iron,u+k*.463,1.204,.289,.899,2.396,.061)
    w.rect(0x455158,u+k*.455,1.312,.336,.803,1.946)
    w.rect(warm,u+k*.452,1.608,.347,.789,.517)
    w.box(brass,u+k*.117,1.206,.371,.052,.551,.039)
  }
  w.rect(iron,u,2.421,.274,4.21,.064)
  w.rect(0x704732,u,2.642,.287,2.632,.326)
}

function broadcast(w){
  const width=w.len
  bands(w,0,width,13.438,panel)
  w.box(0xba5531,width*.5,11.337,-4.755,width,4.23,9.407)
  w.box(0xe5cba4,width*.5,13.324,-4.755,width+.124,.251,9.604)
  w.box(0x346049,width*.5,13.509,-4.755,width+.168,.127,9.717)
  for(const k of [3.727,8.211,10.741])w.rect(k===10.741?chalk:lintel,width*.5,k,.119,width,.309)
  for(const x of [1.328,2.731,9.181,10.798,12.487,14.861]){
    for(const y of [.949,4.911,8.754])lancet(w,x,y,.766,1.44,.321)
  }
  const d=5.955
  w.box(0x9f462e,d,7.045,.022,4.312,14.079,.268)
  w.ring(0x9f462e,d,14.079,.112,1.138,0,9,0,Math.PI,.96)
  w.ring(chalk,d,14.121,.141,.49,0,8)
  for(const i of [-1,0,1]){
    const h=i?6.131:6.84
    w.arch(chalk,d+i*.791,3.093,.218,.811,h,.391,6)
    w.arch(glass,d+i*.791,3.113,.228,.584,h-.195,.29,5)
    w.rect(chalk,d+i*.791,6.041,.239,.045,5.78)
  }
  for(const i of [-1,1])w.rect(glass,d+i*.269,11.646,.214,.171,1.015)
  gate(w,d,4.273,0,false)
}

const firstGate=15.611,sideGate=24.543,store=9.666,office=5.955
function structure(b,far){
  broadcast(edge(b,0,far))
  const a=edge(b,1,far),f=edge(b,2,far),s=edge(b,3,far),t=edge(b,4,far)
  bands(a,0,a.len,7.194)
  turret(a,8.241,7.988,true)
  for(let i=0;i<6;i++)lancet(a,1.482+2.791*i,1.017,1.364,2.965)
  bands(f,0,7.802,7.194)
  for(const k of [1.332,3.862,6.39])lancet(f,k,1.017,1.201,2.94)
  corner(f,10.247,4.89)
  gate(f,firstGate,5.834,8.861)
  // Carry the third bay around the corner return. The main entry and
  // cafe stay on their original two axes in the map.
  bands(f,18.529,f.len,8.292,panel)
  lancet(f,19.914,.816,1.967,1.946,.61)
  lancet(f,19.914,3.837,1.497,1.92,.718)
  turret(f,f.len-.273,8.482)
  corner(s,2.588,5.181)
  bands(s,5.18,21.642,7.194)
  for(let i=0;i<5;i++)lancet(s,6.997+i*3.19,1.011,1.516,3.011)
  gate(s,sideGate,5.802,8.882)
  bands(t,.907,t.len-5.302,7.194)
  for(const k of [2.529,5.809,13.689,16.989,20.33])lancet(t,k,1.011,1.517,3.011)
  gate(t,store,4.43,0,false)
  corner(t,t.len-2.65,5.302)
}
export function market(b){structure(b,false)}
export function distantMarket(b){structure(b,true)}

export function marketFrontage(g,detail,b){
  const d=b?.doors.find(t=>t.id===2090)
  if(d?.stairs)banquet(g,b,d,detail)
  const pave=g.use('paving')
  for(let i=0;i<5;i++){
    const w=edge(null,i,false),[x,,z]=w.point(-.14,0,1.938),[u,,v]=w.point(w.len+.53,0,1.938)
    pave.strip(0xdac6af,x,z,u,v,4.478,-.0149,3.719,.126)
  }
  if(!detail)return
  for(const [i,u,title] of [[0,office,'Телерадиоцентр Марий Эл'],[2,firstGate,'SPAR-кафе'],[3,sideGate,'EUROSPAR'],[4,store,'Mixtura']]){
    const w=edge(null,i,false)
    const sign=(text,y,d,width,h,background,ink)=>{
      const [x,,z]=w.point(u,y,d)
      g.sign(text,x,y,z,-w.sin,w.cos,width,h,background,ink)
    }
    sign(title,2.651,.348,2.629,.34,'#582f23','#fcf0d7')
    if(i===2||i===3)sign('EUROSPAR',6.429,.374,5.276,.836,'#bc2d2b','#fcf5e1')
  }
}

// Main windows, stepped entrance and sign of the first-floor restaurant.
// The darker timber doors sit behind a shallow white brick arch.
function banquet(g,b,d,detail){
  const w=venueWall(g,b,detail,ballroom),m=ballroom.u
  const p=d.stairs,{height:h,half,start,depth,count}=p
  steps(w,m,p,false,0xb7b4af)
  doors(w,m,h,.158,1.803,2.358,0x352a25,0x9cacbd)
  if(detail){
    for(let i=0;i<4;i++){
      const y=h+.127+i*.123
      w.ring(0xffe9bd,m,y+.218,.246,.756,.733,10,Math.PI,Math.PI*2,.372)
    }
    for(const i of [-1,0,1]){
      const x=m+i*4.912
      glint(w,x,6.921,.183,3.031,3.9,0x91bec8)
    }
    for(const u of [1.451,3.758,6.046,8.845,11.196,13.55,18.108,20.461,22.728])
      glint(w,u,2.959,.172,1.302,1.994,0xa7babd)
  }
  const arc=(i,d,up=false)=>w.point(m+1.462*Math.cos(i*Math.PI/12),up?4.617:3.573+.563*Math.sin(i*Math.PI/12),d)
  for(let i=0;i<12;i++){
    w.batch.quad(0x9c8b7f,arc(i,0),arc(i,.688),arc(i+1,.688),arc(i+1,0))
    w.batch.quad(chalk,arc(i,.688),arc(i+1,.688),arc(i+1,.688,true),arc(i,.688,true))
  }
  w.box(pale,m,4.676,.374,2.946,.202,.723)
  for(const k of [-1,1]){
    const x=m+k*1.319
    w.box(0xb55239,x,2.331,.363,.307,2.461,.611)
    for(let i=0;i<3;i++)w.box(pale,x,1.369+.724*i,.371,.311,.349,.613)
    w.box(iron,m+1.942*k,4.496,.29,.257,.152,.352)
    w.rect(0xe3b98e,m+1.942*k,4.451,.481,.212,.049)
    const rail=flank(w,m+half*k,0,Math.PI/2)
    rail.bar(iron,[.051,h+.937,0],[start,h+.937,0],.041)
    rail.bar(iron,[start,h+.937,0],[depth,.937,0],.041)
    for(let i=0;i<=count+6;i++){
      const u=i<6?.051+(start-.051)*i/6:start+(depth-start)*(i-6)/count
      const y=h*(1-Math.max(0,i-6)/count)
      rail.cylinder(iron,u,y,0,.023,.936,.021,5)
      if(detail&&i<count+6){
        const x=u+.141
        rail.ring(iron,x,y+.242,0,.131,.114,8)
        rail.ring(iron,x,y+.644,0,.129,.114,8)
      }
    }
  }
  if(detail){
    caption(w,m,4.487,.764,1.797,.394,'ЛУДО','#f6dfbd','#443831')
    caption(w,m,4.814,.774,1.19,.126,'РЕСТОРАН','#f4e3bf','#694122')
    w.rect(0xf7eed7,m+1.036,2.617,.219,.266,.351)
    for(let i=0;i<5;i++)w.rect(0x865644,m+1.035,2.563+i*.032,.222,.187,.016)
    caption(w,m,9.947,.471,8.638,.519,'GRAND CHÂTEAU','#fedfbc','#49362c')
  }
}

// Freestanding municipal visitor centre. The roof follows the four
// measured vertices, including the chamfer against the restaurant.
export function touristHall(g,b,detail){
  const mahogany=0x5b3527,copper=0x805241,ebony=0x33231f
  const p=b.p
  for(let i=0;i<4;i++){
    const x=p[2*i],z=p[2*i+1],dx=p[(2*i+2)%8]-x,dz=p[(2*i+3)%8]-z
    const l=Math.hypot(dx,dz)
    const w=venueWall(g,b,detail,{x,z,angle:Math.atan2(dz,dx)})
    const u=l/2,c=i===0?8.952:l
    w.box(mahogany,u,3.892,.121,l+.247,1.093,.393)
    w.box(ebony,u,3.426,.178,l+.113,.126,.408)
    w.box(ebony,u,.102,0,l,.277,.139)
    if(detail){
      for(let j=1;j<l/.954;j++)w.rect(0x513228,j*.954,3.931,.325,.013,.987)
      for(let j=.138;j<l-.054;j+=.197){
        const h=.062+.213*Math.abs(Math.sin(j*23.42))
        w.rect(iron,j,3.369-h/2,.281,.013,h)
        w.rect(0xdbd1b3,j,3.366-h,.285,.027,.049)
      }
    }
    const n=Math.max(Math.round(c/1.557),3)
    const pitch=c/n
    w.rect(0x382824,c/2,1.785,0,c,3.582)
    for(let j=0;j<n;j++){
      const u=(j+.5)*pitch
      w.rect(0x263230,u,1.819,.02,pitch-.077,2.994)
      glint(w,u,1.809,.041,pitch-.089,2.855,0x645e58)
      w.box(ebony,u-pitch*.5,1.764,.093,.083,3.251,.146)
    }
    w.rect(ebony,c/2,2.853,.133,c,.103)
    w.box(copper,.061,1.699,.095,.183,3.433,.198)
    if(i)continue
    for(const k of [.196,8.666]){
      w.box(copper,k,1.815,.149,.491,3.211,.209)
      if(detail)for(let j=-3;j<=3;j++)w.rect(mahogany,k+j*.063,1.763,.267,.026,3.195)
    }
    w.box(copper,c/2,3.159,.176,c,.423,.157)
    if(detail)for(let j=.23;j<c-.2;j+=.069)w.rect(mahogany,j,3.158,.261,.033,.403)
    caption(w,4.983,3.923,.343,8.712,.473,'ТУРИСТСКО-ИНФОРМАЦИОННЫЙ ЦЕНТР','#734736','#f8f2e7')
    w.box(ebony,10.899,1.619,-.06,l-c,3.659,.131)
    w.box(mahogany,l-.088,1.692,.091,.178,3.487,.228)
    const s=b.doors[0].stairs
    doors(w,10.764,s.height,.123,1.903,2.466,ebony,0x989d9a)
    steps(w,10.764,s,false,0xc3b194)
    w.box(ebony,10.764,2.826,.257,2.024,.083,.392)
    w.rect(0x564744,10.162,1.702,.204,.331,.511)
    if(detail){
      caption(w,10.17,1.741,.223,.319,.113,'ТИЦ','#302722')
      for(let k=0;k<4;k++)w.rect(0xd5c8ae,10.171,1.63-k*.028,.226,.194,.014)
    }
    for(const {u,v} of b.visitorCentre.pots){
      w.box(copper,u,.237,v,.724,.511,.728)
      w.box(0x493729,u,.501,v,.632,.039,.665)
      w.cylinder(0x574636,u,.514,v,.045,.597,.038,5)
      w.cylinder(0x36592c,u,.592,v,.284,1.26,.012,8)
      if(detail){
        for(let j=0;j<4;j++){
          const a=j*1.553
          w.cylinder(j===1?0x576927:0x555d2d,u+Math.cos(a)*.117,.592+j*.049,v+Math.sin(a)*.139,.149,.741+j*.085,.011,5)
        }
      }
    }
  }
  g.use('plain').horizontal(mahogany,b,b.h)
}
