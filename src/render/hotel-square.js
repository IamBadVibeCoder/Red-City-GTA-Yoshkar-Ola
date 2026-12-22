import {frontGate,prospect} from '../geo/soviet.js'
import {side,face,sash,stone,ivory,iron,lead,cream,timber} from './academic-base.js'
import {venueWall,flank,doors,pavement,caption} from './venue-parts.js'
import {panel} from './retail-base.js'
import {residenceSeed} from './home-lights.js'
import {tileUV} from './district-textures.js'
import {AC} from './crossroads.js'

const bronze=0x393e3b,salmon=0xffd0c8,tea=0xffdcc5,patina=0x454947,shadow=0x756861
const glass=0x94a2ac,gun=0x393534,turquoise='#138986'

// Four volumes sharing one eaves level. The west corner is a triangular
// cadastral join, not a third ridge cutting through the neighbouring wall.
function pitchedRoof(g,b,detail){
  const at=i=>[b.p[2*i],13.698,b.p[2*i+1]]
  const r=[-44.617,15.466,394.494],t=[-.741,15.466,410.884],q=[62.914,15.466,434.568],l=[53.665,15.466,460.114]
  const slant=(a,b,c,d=c)=>g.use('district').quad(0x64645b,a,b,c,d,tileUV(10),.846)
  if(b.soviet==='east'){
    slant(at(3),at(4),t,q)
    slant(at(5),at(0),q,t)
    slant(at(0),at(1),l,q)
    slant(at(1),at(2),l)
    slant(at(2),at(3),q,l)
  }else if(b.soviet==='west'){
    slant(at(2),at(3),r,t)
    slant(at(0),at(1),t,r)
    slant(at(3),at(0),r)
  }else{
    slant(at(1),at(2),r)
    slant(at(2),at(3),r)
    slant(at(3),at(0),r)
    slant(at(0),at(1),r)
  }
  g.use('plain').horizontal(shadow,b,13.686)
  if(detail){
    const i=b.soviet==='west'?2:b.soviet==='east'?3:1
    const w=side(g,b,detail,b.p,i)
    for(let x=6;x<w.len-2;x+=14.314){
      w.box(0x8e7962,x,15.058,-9.41,1.597,1.748,.927)
      w.box(patina,x,15.938,-9.41,1.756,.14,1.092)
    }
  }
}

function worn(w,x,y,scale,flip){
  // Irregular missing plaster up the risers and below leaking downpipes.
  for(const [a,b,c,d] of [[0,0,.445,.527],[-.114,.378,.359,.23],[.121,.579,.24,.347],[-.159,-.44,.491,.379],[.09,-.612,.19,.207]]){
    const u=x+a*scale*flip,v=y+b*scale
    face(w,0xb39784,u,v,.013,c*scale+.121,d*scale+.146,3,.655)
    face(w,0xc37856,u,v,.016,c*scale,d*scale,0,.632)
  }
}
function shell(w,front,site){
  const l=w.len,m=l*.5
  const n=Math.max(Math.round(l/4.347),1)
  for(let i=0;i<n;i++){
    const u=l*(i+.5)/n
    face(w,front?salmon:0xe6d6c6,u,3.376,0,l/n+.003,6.886,3,.911)
    face(w,front?tea:0xdbcac0,u,10.204,0,l/n+.003,7,3,.927)
    if(w.detail)face(w,0x927769,u,.114,.017,l/n+.004,.354,7,.738)
  }
  if(w.detail&&front){
    const cells=Math.ceil(l/1.741),pitch=l/cells
    for(let i=0;i<13;i++){
      const y=.526+i*.482
      w.rect(0xf8dccc,m,y,.009,l,.018)
      for(let j=1;j<cells;j++)w.rect(0xf3d9cb,(j-(i%2)*.5)*pitch,y-.241,.009,.014,.483)
    }
  }
  if(w.len>3.918){
    w.box(0x897a6b,m,6.482,.017,l+.069,.109,.13)
    w.box(0xe9ded2,m,6.597,.036,l+.101,.162,.232)
    if(w.detail)w.box(0xfff0d7,m,6.711,.039,l+.155,.076,.279)
  }
  const cap=site&&front?patina:ivory
  w.box(0x8f8475,m,12.795,.037,l+.034,.162,.166)
  w.box(cap,m,13.098,.089,l+.262,.574,.414)
  w.box(cap,m,13.479,.127,l+.531,.236,.74)
  w.box(bronze,m,13.666,.137,l+.741,.133,.816)
  if(!w.detail)return
  if(!site&&front)for(let x=.568;x<l-.32;x+=1.169)w.box(cream,x,13.306,.33,.31,.233,.361)
  if(site&&front){
    for(let x=.332;x<l-.214;x+=3.261)w.rect(iron,x,14.052,.199,.037,.812)
    for(let y=13.865;y<14.481;y+=.292)w.rect(iron,m,y,.202,l,.031)
  }
}
function drain(w,x,scar=true){
  if(!w.detail)return
  if(scar){
    worn(w,x-.096,11.947,1.148,1)
    worn(w,x+.121,6.483,.893,-1)
    w.rect(0xbaa898,x+.083,8.205,.019,.157,8.973)
  }
  w.cylinder(lead,x,.212,.244,.082,13.349,.088,6)
  for(let i=1;i<=13;i+=3)w.cylinder(iron,x,i,.244,.089,.056,.091,6)
  w.bar(lead,[x,.356,.244],[x,.098,.519],.089)
}
function pilaster(w,x){
  w.box(ivory,x,9.743,.051,.592,5.931,.188)
  if(w.detail){
    w.box(stone,x,6.821,.085,.775,.143,.247)
    w.box(cream,x,12.679,.104,.771,.113,.297)
  }
}
function lights(w,x,i,old=false){
  for(const [j,y] of [5.016,8.218,11.473].entries()){
    const k=residenceSeed(w.b.id,Math.round(w.angle*44),i,j)
    const wide=j===1?1.362:1.347,high=j===1?2.061:1.768
    const site=old&&w.b.soviet==='east'
    const tile=site?[20,21,23,24,25,26,29][k%7]:20+k%10
    w.rect(shadow,x,y,.033,wide+.071,high+.072)
    face(w,site?0xbbb5b6:0xf8f4ec,x,y,.055,wide,high,tile,.983,site?0:k)
    if(w.detail){
      w.rect(0xefe7dc,x,y-high*.508,.087,wide+.156,.087)
      w.rect(site?0xbdb9ad:ivory,x,y+high*.243,.084,wide-.128,.058)
    }
  }
}
function archBay(w,u,shop=false){
  const y=2.218,r=.819
  w.arch(shadow,u,.409,.028,2.067,2.798,.984)
  w.arch(ivory,u,.456,.044,1.986,2.53,.877)
  w.arch(0x343d3e,u,.612,.065,r*2,2.276,.681)
  panel(w,shop?18:8,u,1.425,.081,1.586,1.574,shop?0xf9d9ba:glass)
  if(!w.detail)return
  w.ring(cream,u,y,.095,1.046,.985,10,0,Math.PI,.848)
  w.rect(ivory,u,y,.105,1.646,.102)
  w.rect(ivory,u,1.441,.103,.071,1.683)
  w.box(stone,u,.577,.064,1.914,.087,.243)
}

function balcony(w,x){
  w.box(0x957664,x,6.773,.36,2.372,.174,.855)
  w.box(cream,x,7.621,.637,2.342,.111,.193)
  for(let i=-3;i<=3;i++){
    const u=x+i*.316
    w.cylinder(stone,u,6.843,.642,.093,.692,.055,5)
    if(w.detail)w.cylinder(ivory,u,7.242,.64,.117,.233,.048,5)
  }
}
function portico(w,x){
  w.box(0xf1c6bf,x,6.518,.066,13.64,13.088,.26)
  // Render the central three pairs of openings in front of this projection.
  for(let i=-2;i<=2;i++){
    const p=x+i*2.559
    for(let j=0;j<2;j++)sash(w,p,8.137+j*3.191,.247,1.332,j===0?2.151:1.865,i+6*j,glass,true)
    if(i===2||i===-2){
      sash(w,p,4.994,.239,1.36,1.701,i,glass,true)
      sash(w,p,1.816,.239,1.248,1.799,i,glass,true)
    }
  }
  w.arch(0xb19389,x,.037,.263,4.437,5.984,1.787)
  w.arch(ivory,x,.143,.294,4.295,5.896,1.749)
  w.arch(0x414140,x,.128,.321,3.551,5.572,1.397)
  timber(w,x,.132,.368,2.158,3.204)
  w.box(cream,x,3.853,.433,3.829,.19,.31)
  w.box(stone,x,3.591,.437,3.498,.266,.318)
  if(w.detail)for(let a=Math.PI/8;a<3.12;a+=Math.PI/8){
    w.bar(stone,[x,4.112,.375],[x+Math.cos(a)*1.823,4.112+Math.sin(a)*1.633,.379],.027,4)
  }
  for(const k of [-1,1]){
    w.box(ivory,x+k*1.632,1.753,.494,.443,3.419,.336)
    w.box(cream,x+k*1.626,.356,.485,.554,.508,.419)
    balcony(w,x+2.571*k)
    for(const a of [1.315,3.836,6.318]){
      const u=x+k*a
      w.cylinder(cream,u,6.968,.257,.361,5.654,.312,w.detail?9:6)
      w.box(ivory,u,6.858,.309,.787,.214,.79)
      w.box(stone,u,12.691,.333,.751,.272,.641)
      if(w.detail)for(const y of [6.974,7.073,12.452,12.57])w.cylinder(0xefe9dc,u,y,.271,.394,.071,.399)
    }
  }
  w.box(0x444742,x,13.648,.406,14.037,1.667,1.002)
  w.box(0x292f2f,x,13.064,.512,14.27,.262,1.128)
  const l=x-7.016,r=x+7.016,base=14.475,peak=16.714
  w.batch.quad(patina,w.point(l,base,.785),w.point(x,peak,.785),w.point(r,base,.785),w.point(x,base,.785))
  for(const u of [l,r]){
    w.batch.quad(bronze,w.point(u,base,.8),w.point(x,peak,.8),w.point(x,peak,-5),w.point(u,base,-5))
    w.bar(0x333632,[u,base,.917],[x,peak,.917],.108,5)
  }
  w.ring(bronze,x,13.814,.978,1.922,0,16,0,Math.PI,.869)
  w.ring(0x5d665f,x,13.814,1.032,2.054,1.905,16,0,Math.PI,.87)
  if(w.detail)w.ring(0x292e2d,x,13.814,1.041,1.533,1.343,16,0,Math.PI,.817)
}

function shutter(w,a,b){
  const width=Math.hypot(a.x-b.x,a.z-b.z),half=.5*width
  const v=venueWall(w.g,w.b,w.detail,{x:a.x,z:a.z,angle:Math.atan2(b.z-a.z,b.x-a.x)})
  v.box(0x999486,half,1.059,0,width+.046,2.213,.081)
  const n=Math.ceil(width/2.144),each=width/n
  for(const k of [-1,1])for(let i=0;i<n;i++){
    const u=(i+.5)*each
    face(v,0xcecdca,u,1.061,.049*k,each+.001,2.182,10,.854)
    if(k>0&&w.detail){
      v.rect(0x86867a,u,.093,.058,each,.197)
      for(const y of [.256,1.856])v.rect(0x615e56,u+.887*each/2,y,.069,.021,.027)
    }
  }
  v.box(0x7d7a70,half,2.154,0,width+.054,.033,.12)
}

// The only shop behind the corrugated fence still open to the public.
// Its canopy and the two supports use the same local coordinates as the
// clearance volume in geo/soviet.js. The area under the ridge stays open.
function gate(w){
  const {u,half,depth}=frontGate
  const y=2.723
  doors(w,u,.024,.094,1.978,2.419,ivory,0xc5c5b9)
  w.box(gun,u,y,.17,4.637,.179,.331)
  for(const k of [-1,1]){
    const v=u+k*half
    w.box(gun,v,1.344,depth,.149,2.761,.143)
    w.box(gun,v,2.634,1.053,.145,.096,2.114)
    w.batch.quad(bronze,w.point(v+k*.232,y,-.021),w.point(v+k*.232,y,2.137),
      w.point(u,3.711,2.137),w.point(u,3.711,-.021))
    w.bar(lead,[v+k*.241,y,2.136],[u,3.718,2.136],.038,5)
    if(w.detail){
      w.bar(gun,[v,2.138,depth],[v,2.603,depth-.569],.043,4)
      w.box(0x423e39,v,.228,depth,.221,.436,.222)
    }
  }
  w.batch.quad(gun,w.point(u-half-.19,y,2.126),w.point(u+half+.19,y,2.126),
    w.point(u,3.693,2.126),w.point(u,3.693,2.126))
  w.box(gun,u,y-.094,2.08,4.248,.433,.121)
  w.box(0xf6b02f,u,y-.452,2.081,4.235,.355,.118)
  caption(w,u-.66,y-.085,2.155,1.636,.395,'ПРОСТАЯ','#302f2b')
  caption(w,u+.703,y-.085,2.155,.908,.399,'ЕДА','#312f2d','#ffcb39')
  caption(w,u,y-.441,2.152,2.519,.29,'МЫ ОТКРЫТЫ','#ffbf26','#372316')
  for(const k of [-1,1])w.rect(0xffc127,u+k*1.926,y-.086,2.147,.253,.414)
}

function eastFront(w){
  const center=w.len*.5
  for(const k of [-1,1]){
    for(let i=0;i<10;i++){
      const u=center+k*(8.598+2.854*i)
      lights(w,u,i,true)
      if(k<0&&Math.abs(u-frontGate.u)<2.359)continue
      if(i%2===0)archBay(w,u)
      else sash(w,u,1.754,.024,1.347,1.856,i,glass,true)
    }
    for(let j=1;j<=6;j++)pilaster(w,center+(7.121+j*2.853)*k)
    for(const n of [9.153,26.832])drain(w,center+k*n)
    if(w.detail)for(let j=0;j<7;j++){
      const x=center+k*(10.142+j*2.843)
      w.bar(lead,[x,9.348,.178],[x,9.326,.859],.023,4)
      w.bar(lead,[x,8.811,.152],[x,9.326,.859],.024,4)
    }
  }
  portico(w,center)
  AC(w,20.402,3.153)
  AC(w,26.192,2.904)
  gate(w)
  for(const p of w.b.hoarding)shutter(w,p.a,p.b)
}

function volkov(w){
  const m=w.len*.5
  for(let i=-6;i<=6;i++){
    const u=m+3.033*i
    lights(w,u,i,true)
    if(i===0)continue
    if(Math.abs(i)===6){
      w.arch(0x9f907c,u,.561,.018,2.214,2.961)
      w.arch(0xddd8c9,u,.685,.038,2.058,2.766)
    }else{
      sash(w,u,1.995,.027,1.343,1.82,i,glass,true)
      if(i%2!==0)AC(w,u-1.446,2.611)
    }
  }
  for(const n of [-4.5,-3.5,-1.5,-.5,.5,1.5,3.5,4.5])pilaster(w,m+n*3.033)
  for(const n of [-5.5,-2.5,2.5,5.5])drain(w,m+n*3.033)
  w.rect(iron,m,4.99,.116,1.229,1.765)
  for(let j=0;j<7;j++)w.rect(0x724b41,m-.55+j*.178,4.994,.133,.037,1.764)
  w.arch(ivory,m,1.119,.061,2.515,2.992,.622)
  w.arch(0x915c4c,m,1.123,.087,2.135,2.796,.501)
  timber(w,m,1.13,.089,1.777,2.387)
  w.box(iron,m,3.568,1.233,2.91,.197,2.524)
  // Evidence shows an old side entrance behind the works, not another
  // operational entrance. Both stair flights end inside the hoarding.
  w.box(stone,m,.56,1.051,2.211,1.157,2.168)
  for(const k of [-1,1]){
    w.cylinder(gun,m+k*1.193,1.091,1.99,.053,2.433)
    w.bar(iron,[m+1.141*k,2.112,2.09],[m+3.218*k,1.062,2.09],.037,4)
    for(let i=0;i<7;i++){
      const y=(7-i)*.163
      w.box(0x9c745a,m+k*(1.256+i*.3),y*.5,1.064,.304,y,2.033)
      w.cylinder(iron,m+k*(1.256+i*.3),y,2.062,.018,1.111,.018,4)
    }
  }
  if(w.detail){
    w.rect(0xe4cf62,m,1.574,2.17,2.369,.847)
    for(let i=0;i<5;i++)w.rect(iron,m,1.832-i*.113,2.185,1.451+(i%3)*.182,.035)
    w.bar(gun,[m-1.179,3.633,2.433],[m,3.944,2.433],.047)
    w.bar(gun,[m+1.179,3.633,2.433],[m,3.944,2.433],.047)
  }
  pavement(w,-.2,3.77,w.len+.049,3.77,7.672,0xcac1b1,-.005)
}

function curvedAwning(w,u,width){
  const h=2.576,r=width*.5
  for(let i=0;i<7;i++){
    const arc=(t,d)=>w.point(u+r*Math.cos(t*Math.PI/7),h+.693*Math.sin(t*Math.PI/7),d)
    w.batch.quad(0x353639,arc(i,0),arc(i,.771),arc(i+1,.771),arc(i+1,0))
    w.batch.quad(iron,arc(i,.772),arc(i+1,.772),w.point(u,h,.772),w.point(u,h,.772))
  }
  w.box(bronze,u,h,.387,width+.032,.079,.799)
}
function smallSign(w,x,text,number){
  if(!w.detail)return
  caption(w,x,2.806,.149,1.176,.224,text,'#223456')
  caption(w,x+.777,2.806,.149,.315,.295,number,'#223456')
}
function dispenser(w,x,second=false){
  const color=second?0x4f5657:0xe9e9dc
  w.box(shadow,x,1.232,.026,1.986,2.491,.125)
  doors(w,x,0,.111,1.641,2.384,color,0xb7bbb4)
  curvedAwning(w,x,2.174)
  if(w.detail){
    w.box(0x847b6b,x,.017,.26,2.11,.052,.538)
    w.rect(0x333333,x-.97,1.428,.128,.294,.446)
    w.rect(0xefeee4,x-.976,1.39,.132,.247,.257)
  }
}
function signboard(w,u,y,width,h,color,words,bg,ink='#fff2dd'){
  w.box(color,u,y,.133,width+.121,h+.037,.219)
  caption(w,u,y,.26,width,h,words,bg,ink)
}
function gagarina(w){
  for(const [i,x] of [2.91,7.163,10.503,13.69,16.817].entries()){
    lights(w,x,i)
    if(i===0)archBay(w,x,true)
    if(i===2){
      sash(w,x,1.69,.06,1.21,1.94,i,glass,true)
      panel(w,24,x,1.663,.116,1.058,1.732,0xf5c1a8)
    }
  }
  for(const x of [8.862,12.126])pilaster(w,x)
  drain(w,5.154,false)
  for(const y of [2.207,1.547])AC(w,5.195,y)
  dispenser(w,7.081)
  smallSign(w,.997,'проспект Гагарина','1')
  signboard(w,3.116,3.633,4.121,.633,0x126b6f,'Дежурный Аптекарь',turquoise)
  w.ring(0x00a29c,5.808,3.652,.251,.448,0,10)
  caption(w,5.808,3.657,.268,.517,.342,'24',turquoise)
  signboard(w,7.417,3.663,1.881,.449,0x2559b1,'OZON','#1957ca')
  if(w.detail)caption(w,8.118,1.723,.141,.32,.443,'24 ч',turquoise)
  if(w.detail)curvedAwning(w,13.714,2.064)
  signboard(w,16.77,3.702,3.064,.565,0x473635,'Другая Еда','#533f32','#c6dc71')
  dispenser(w,16.972,true)
  pavement(w,-1.83,6.826,w.len+.189,6.826,13.792,0xd4c6ab,-.006)
}
function westernShops(w){
  for(let i=0;i<18;i++){
    const u=2.339+3.061*i
    lights(w,u,i)
    if(i>2&&i<15&&i%3!==0)pilaster(w,u+1.524)
    if(Math.abs(u-7.342)<2.06||Math.abs(u-23.9)<1.879||Math.abs(u-49.841)<1.973)continue
    if(i%2===1)archBay(w,u,i>12)
    else sash(w,u,1.782,.029,1.239,1.839,i,glass,true)
  }
  for(const u of [3.819,19.12,40.575,52.815])drain(w,u,false)
  for(const u of [5.218,28.336,43.545])AC(w,u,3.127)
  dispenser(w,7.341)
  signboard(w,7.341,3.652,2.868,.512,0x78292d,'АКАДЕМИЯ','#882832')
  if(w.detail)caption(w,7.341,3.211,.82,1.283,.204,'АВТОШКОЛА','#2d3034')
  dispenser(w,23.9,true)
  signboard(w,23.271,3.679,2.243,.535,0x32322f,'ПРОСТАЯ','#302d29')
  signboard(w,25.08,3.679,1.231,.535,0x302f2a,'ЕДА','#322f28','#bad64b')
  if(w.detail)caption(w,23.901,2.733,.806,1.406,.187,'КУЛИНАРМАРКЕТ','#33342f')
  if(w.detail)curvedAwning(w,49.839,2.024)
  signboard(w,50.344,3.681,3.635,.495,0x246e6f,'АПТЕКА № 2  →',turquoise)
  smallSign(w,55.871,'Ленинский проспект','23')
}

function courtyard(w,clinic,bay){
  const n=Math.floor(w.len/3.061)
  for(let i=0;i<n;i++){
    const x=(i+.5)*w.len/n
    if(bay&&Math.abs(x-27.78)<3.54)continue
    lights(w,x,i,true)
    if(!clinic||Math.abs(x-14.92)>2.287)sash(w,x,1.999,.021,1.204,1.648,i,0x82919b,true)
    if(w.detail&&i%6===1){
      worn(w,x-1.211,11.917,1.324,1)
      if(!clinic||Math.abs(x-14.92)>3.411)AC(w,x+1.368,3.033)
    }
  }
  if(n>2)drain(w,.4)
  if(n>6)drain(w,w.len-1.057)
  if(clinic){
    const u=14.921
    doors(w,u,.02,.083,1.997,2.393,ivory,0xc8d3df)
    w.box(lead,u,2.491,.537,2.911,.142,1.171)
    signboard(w,u,2.959,3.892,.488,0x2d6177,'ЛЕЧЕБНАЯ КОСМЕТОЛОГИЯ','#28557a')
    if(w.detail){
      caption(w,u-1.437,1.592,.106,.47,.23,'РКВД','#366597')
      w.rect(cream,u-1.438,1.308,.099,.411,.297)
    }
  }
  if(bay)courtyardBay(w,27.78)
  if(w.len>4)pavement(w,-.116,1.568,w.len+.113,1.568,3.234,0xb4a990,-.01)
}
function courtyardBay(w,m){
  const corners=[[-3.134,0],[-1.448,1.183],[1.448,1.183],[3.134,0]]
  for(let i=0;i<3;i++){
    const [u,d]=corners[i],[v,e]=corners[i+1]
    const b=flank(w,m+u,d,Math.atan2(e-d,v-u)),l=Math.hypot(u-v,d-e),x=l*.5
    face(b,0xdbcab8,x,6.902,0,l,13.899,3,.812)
    b.box(patina,x,13.761,.073,l+.146,.184,.259)
    b.box(shadow,x,3.208,.024,l+.184,.153,.177)
    if(i===1){
      b.arch(0xbaa98c,x,7.138,.044,1.763,5.499)
      b.arch(0x494442,x,7.262,.063,1.537,5.29)
      for(let j=0;j<2;j++)sash(b,x,8.448+j*2.166,.089,1.3,1.985,j,glass,true)
      sash(b,x,4.881,.033,1.3,2.011,1,glass,true)
      sash(b,x,1.741,.033,1.3,1.411,1,glass,true)
    }else lights(b,x,i,true)
  }
  w.batch.quad(patina,...corners.map(([u,d])=>w.point(m+u,13.801,d)))
}

function trees(w,key){
  const l=key==='east'?-4.936:-72.3,r=key==='east'?78.3:-4.936
  const p=venueWall(w.g,w.b,w.detail,prospect)
  pavement(p,l,-6.047,r,-6.047,11.639,0xd2c7af,-.007)
  const a=Math.max(l,-54.1),b=Math.min(r,66.1)
  const at=x=>p.point(x,0,-7.969-x*.00398)
  const [x,,z]=at(a),[u,,v]=at(b)
  p.g.use('soil').strip(0xb09d80,x,z,u,v,2.316,.012,3.967,0)
  for(const k of [-1,1]){
    const y=-7.969-(a+b)*.00199+k*1.162
    flank(p,(a+b)*.5,y,-.00398).box(0xb4a993,0,.022,0,b-a,.079,.105)
  }
}

export function formerHotel(g,b,detail){
  const key=b.soviet,east=key==='east',west=key==='west'
  pitchedRoof(g,b,detail)
  for(let i=0;i<b.p.length/2;i++){
    // The survey divides the inside of a building along two shared seams.
    if(east?i===4:west?i%2:i===0)continue
    const w=side(g,b,detail,b.p,i)
    const front=east?(i===2||i===3):west?i===2:i===1
    shell(w,front,east)
    if(!front)courtyard(w,west&&i===0,east&&i===5)
    else if(east&&i===2)volkov(w)
    else if(east) {eastFront(w);trees(w,key)}
    else if(west) {westernShops(w);trees(w,key)}
    else gagarina(w)
  }
}
