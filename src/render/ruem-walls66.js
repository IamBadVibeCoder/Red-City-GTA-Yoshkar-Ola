import {edge} from '../geo/blocks.js'
import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'
import {entryFrame,outerWalls,panes,white,equipment} from './arrival-parts.js'
import {doors,steps,caption,venueWall} from './venue-parts.js'
import {entryWalk} from './entry-walk45.js'
import {panel} from './retail-base.js'

const metal=0x5e6462,shadow=0x383c41,glass=0x869998,cream=0xe6cc9a
const tile=0x833e37,clay=0xc7664f,amber=0xe4b374,light=0xeed6aa
function label(w,u,y,d,a,h,text,c,ink='#fffefa'){
  w.box(c,u,y,d-.082,a,h,.172)
  if(w.detail&&text)caption(w,u,y,d+.02,a-.052,h-.026,text,'#'+c.toString(16).padStart(6,'0'),ink)
}
function door(w,key){
  return w.b.doors.find(d=>d.ruem66?.key===key)
}
function glassDoor(w,key,offset=.13,W=1.61,H=2.27,n=2){
  const d=door(w,key)
  if(!d)return
  const u=d.ruem66.u
  if(d.stairs)steps(w,u,d.stairs,key==='spring')
  doors(w,u,d.stairs?.height||.025,offset,W,H,white,glass,n)
}

// Four hipped corners, with an offset ridge on oblong wings. The
// eaves and ridge are in the same frame as the masonry at the portal.
function hip(w,y,x1,x2,d1,d2,h,c=tile){
  const a=(x1+x2)/2,b=(d1+d2)/2
  const i=Math.max(0,(x2-x1-d2+d1)/2),j=Math.max(0,(d2-d1-x2+x1)/2)
  const p=w.point(x1,y,d1),q=w.point(x1,y,d2),r=w.point(x2,y,d2),s=w.point(x2,y,d1)
  const m=w.point(a-i,y+h,b-j),n=w.point(a+i,y+h,b+j)
  w.batch.quad(c,p,q,j?n:m,m)
  w.batch.quad(c,q,r,n,i?m:n)
  w.batch.quad(c,r,s,j?m:n,n)
  w.batch.quad(c,s,p,m,i?n:m)
  w.bar(0x743c37,[a-i,y+h,b-j],[a+i,y+h,b+j],.082,5)
}
function schoolWindow(w,x,h,size=1.46){
  const d=.179
  w.rect(light,x,h,d-.028,size+.38,1.966)
  panes(w,x,h,d,size,1.726,white,0xa7aab0)
  if(!w.detail)return
  w.box(cream,x,h-.987,.221,size+.51,.118,.332)
  w.box(cream,x,h+1.025,.203,size+.398,.134,.22)
  w.rect(white,x-size*.224,h,d+.086,.051,1.565)
}
function rodnichok(w,e,h,i){
  const L=e.length,l=L/2,side=i===14||i===18,main=i===16
  const upper=side?10.46:9.58
  w.rect(clay,l,2.52,.012,L,4.92)
  w.rect(0x684d44,l,.516,.025,L,1.061)
  w.rect(amber,l,(upper+4.9)/2,.014,L,upper-4.9)
  w.box(cream,l,4.86,.044,L+.092,.241,.15)
  w.box(tile,l,upper-.132,.122,L+.332,.27,.374)
  w.box(light,l,upper-.39,.068,L+.253,.234,.22)
  if(side){
    // Wide pilasters and paired small attic lights flank the central recess.
    for(const x of [.55,l,L-.55]){
      w.box(amber,x,upper/2,.079,.715,upper-.091,.29)
      for(const y of [1.01,4.854,9.515])w.box(cream,x,y,.223,.879,.203,.239)
      if(w.detail)w.rect(0xcd7551,x,5.211,.231,.318,7.969)
    }
    for(const x of [l-1.566,l+1.566]){
      schoolWindow(w,x,2.971,1.88)
      schoolWindow(w,x,6.496,1.88)
      w.arch(clay,x,7.986,.046,2.259,1.492,.843)
      panes(w,x,8.527,.106,.637,.649,light,glass,false)
      if(w.detail)w.ring(cream,x,8.408,.131,1.17,1.05,10,0,Math.PI,.93)
    }
    hip(w,upper,-.345,L+.345,-6.8,.342,1.31)
    return
  }
  if(main){
    const u=door(w,'spring').ruem66.u
    for(const x of [u-4.331,u+4.331]){
      schoolWindow(w,x,2.974,1.728)
      schoolWindow(w,x,6.462,1.728)
    }
    w.rect(clay,u,6.3,.063,5.093,6.967)
    w.ring(clay,u,9.69,.062,2.565,0,16,0,Math.PI,.592)
    w.ring(tile,u,9.69,.152,2.66,2.457,16,0,Math.PI,.62)
    for(const s of [-1,1]){
      w.box(amber,u+s*2.347,5.082,.139,.387,9.276,.292)
      w.box(cream,u+s*2.347,5.061,.267,.592,.228,.201)
      if(w.detail)w.cylinder(0x804d40,u+s*2.616,0,.207,.068,9.61,.083,6)
    }
    schoolWindow(w,u,6.345,2.353)
    w.arch(light,u,7.673,.034,2.43,1.126,1.05)
    w.ring(0x806253,u,7.75,.113,1.131,0,14,0,Math.PI,.85)
    panes(w,u,9.67,.184,.727,.82,cream,glass,false)
    glassDoor(w,'spring',.226,2.183,2.374)
    w.box(tile,u,4.096,.76,4.117,.23,1.924)
    w.box(cream,u,3.966,.767,3.95,.104,1.72)
    if(w.detail){
      for(const s of [-1,1]){
        w.cylinder(shadow,u+s*1.686,1.39,1.453,.046,2.57,.052,6)
        w.cylinder(0xece7c2,u+s*1.539,3.347,.343,.193,.22,.187,6)
      }
      label(w,u,4.005,1.781,3.394,.389,'РОДНИЧОК',0x455b63)
      label(w,u-1.603,2.962,.228,.754,.531,'№ 3',0x2d6691)
    }
    return
  }
  const n=Math.floor(L/3.6)
  if(L<4.6)return
  for(let k=0;k<n;k++){
    const x=(k+.5)*L/n
    for(const y of [2.945,6.444])schoolWindow(w,x,y)
    if(w.detail&&k%2===0)w.box(amber,x,8.21,.061,1.784,.382,.181)
  }
  if(i===5)hip(w,h,-.33,L+.33,-19.58,.342,2.368)
  if(i===10)hip(w,h,-26.49,L+.29,-8.314,.312,1.655)
}

// Both glazed sides share the deep grey rainscreen and recessed
// transoms. The signs on the short shop front face the pedestrian mall.
function front(w,u,a,n=3){
  w.rect(0x282e33,u,1.43,.047,a+.213,2.911)
  w.rect(0xe4e1d8,u,1.345,.059,a,2.704)
  for(let i=0;i<n;++i){
    const x=u+a*((i+.5)/n-.5)
    panel(w,8+i%6,x,1.225,.083,a/n-.078,2.19,0xc3b19c)
    w.rect(0x758281,x,2.476,.088,a/n-.064,.287)
  }
  if(w.detail)w.box(0x31343b,u,2.783,.127,a+.173,.138,.235)
}
function market(w,e,h,i){
  const L=e.length,l=L/2
  w.box(0x2d3035,l,h-.063,.052,L+.136,.151,.199)
  w.rect(0x4b4e56,l,.116,.016,L,.231)
  if(w.detail){
    const n=Math.ceil(L/1.41)
    for(let k=1;k<n;k++)w.rect(0x22262b,L*k/n,h/2,.021,.022,h)
    for(const y of [.84,1.72,2.68,3.54])w.rect(0x202428,l,y,.024,L,.017)
  }
  if(i===3){
    w.rect(0x191c20,1.22,1.16,.045,1.156,2.31)
    w.rect(0x373a40,1.256,1.043,.056,1.003,2.079)
    w.rect(0xb9c0bf,5.553,1.293,.04,2.33,2.468)
    front(w,10.26,4.382,4)
    front(w,22.94,3.89)
    glassDoor(w,'night',.124)
    glassDoor(w,'max',.125,1.117,2.29,1)
    label(w,10.26,3.192,.229,5.34,.539,'МАГАЗИН ПРОДУКТОВ',0x35383f)
    label(w,22.94,3.291,.255,4.376,.714,'максавит',0xad2128)
    if(w.detail){
      label(w,11.876,1.672,.149,.663,.367,'24',0xbd2521)
    }
  }else if(i===4){
    for(const u of [3.41,8.61,14.23,19.37])front(w,u,3.739)
    glassDoor(w,'cheese',.134,1.881)
    label(w,3.41,3.294,.245,4.238,.712,'СЕМОЛ',0x3a3b44)
    w.box(0x22252c,14.07,3.528,.177,15.601,.945,.34)
    label(w,8.214,3.532,.406,3.477,.741,'Сернур',0x282c3a)
    label(w,12.328,3.555,.406,3.839,.704,'шокта',0x282c3a)
    label(w,17.967,3.541,.406,6.182,.581,'Сернурский сырзавод',0x282c3a)
    if(w.detail){
      w.ring(0x223465,6.61,3.594,.465,.356,0,9)
      w.ring(white,6.61,3.594,.47,.256,.171,9)
      for(let k=0;k<3;k++)w.ring([0xd57d2f,0x6799ba,0xce4236][k],4.594+k*.294,3.276,.295,.13,0,7)
      w.box(0xcf262c,.145,3.46,.46,.115,.905,.302)
      w.box(0xcf262c,.145,3.46,.46,.114,.262,.882)
    }
  }else if(w.detail&&i===1){
    for(const x of [3.31,7.77])equipment(w,x,2.237,.039)
  }
}
function villageShop(w,e,h,i){
  const L=e.length,l=L/2,food=w.b.id===23089
  const pine=0x407169
  w.rect(0x8b8170,l,.217,.024,L,.452)
  w.box(0xf3ecd8,l,h-.137,.109,L+.239,.144,.358)
  w.box(pine,l,h-.048,.092,L+.39,.149,.381)
  if(w.detail){
    for(let x=1.18;x<L;x+=1.18)w.rect(0xa6a090,x,h/2,.019,.019,h)
    for(let y=.687;y<h;y+=.681)w.rect(0xa79c89,l,y,.02,L,.018)
  }
  if(!food&&i===3){
    glassDoor(w,'bristol',.136,1.176,2.257,1)
    w.box(0x9b272e,2.871,2.595,.427,2.771,.126,.881)
    label(w,2.892,2.934,.328,3.468,.566,'БРИСТОЛЬ',0x9e1528)
  }
  if(i===2){
    hip(w,h,-.434,L+.434,food?-11.782:-13.001,.397,food?1.801:2.021,pine)
    if(food){
      panes(w,1.527,1.781,.048,1.79,1.221)
      panes(w,7.592,1.783,.048,1.22,1.221)
      glassDoor(w,'butcher',.117,1.366,2.274,1)
      label(w,4.151,2.586,.27,2.974,.568,'ЗВЕНИГОВСКИЙ',0xba171c)
      glassDoor(w,'smoke',.119,1.143,2.313,1)
      label(w,5.736,3.569,.528,3.565,.582,'Smoke Shop',0x633333)
      label(w,7.593,1.79,.154,1,.902,'SMOKE',0x9b3733)
    }else{
      for(const x of [1.01,6.651])panes(w,x,1.769,.065,1.23,1.544)
      glassDoor(w,'zdrav',.166,1.112,2.266,1)
      label(w,2.132,3.241,.285,3.867,.846,'Здравсити',0xf3f1e7,'#2276bc')
      w.rect(0x574744,4.534,1.157,.081,1.186,2.325)
      label(w,5.982,3.221,.282,3.443,.824,'ПРОДУКТЫ',0x6a4635)
      for(const x of [8.917,11.551,14.018]){
        label(w,x,1.965,.167,1.882,1.103,'',0xe8ddca)
        w.rect(0xb53229,x,2.374,.211,1.785,.274)
        w.ring(0xc03a2d,x,1.869,.222,.541,0,9,0,Math.PI,.687)
      }
      if(w.detail)for(const x of [7.715,10.288,12.879])equipment(w,x,2.804,.089,.784)
    }
  }
}
function shops8(w,e,h,i){
  const L=e.length,l=L/2
  const high=i===2||i===0
  if(high){
    const a=14.84,start=i===2?L-a:0,x=start+a/2
    w.box(0x874631,x,4.898,-5.578,a,3.096,11.1)
    w.rect(0x32528c,x,4.898,.008,a,3.096)
    w.box(white,x,6.332,.042,a+.39,.18,.333)
    for(const delta of [-5.2,-1.89,1.89,5.2])panes(w,x+delta,4.871,.075,1.501,1.976)
    if(i===2)hip(w,6.37,start-.286,L+.265,-11.584,.235,1.126,0x394977)
  }
  w.rect(0x743c30,l,.387,.058,L,.778)
  w.box(0x573d37,l,3.154,.267,L+.531,.883,.724)
  if(i!==2)return
  for(let x=1.188;x<L-.89;x+=1.639){
    if([3.8,16,30.23,35.04].some(u=>Math.abs(x-u)<1.364))continue
    panes(w,x,1.762,.094,1.545,1.714,white,0x97a5a9,false)
    if(x>35.44){
      w.rect(0x355083,x,1.74,.216,1.445,1.565)
      if(w.detail)for(let k=0;k<4;k++)w.rect(white,x,1.454+k*.16,.226,1.029,.056)
    }
  }
  for(const u of [3.8,16,30.23,35.04]){
    w.rect(shadow,u,1.392,.166,2.053,2.713)
    w.rect(0x7d8a84,u,2.475,.171,1.955,.306)
  }
  glassDoor(w,'fix',.19,1.881)
  glassDoor(w,'bolts',.19,1.87)
  glassDoor(w,'pint',.19,1.827)
  glassDoor(w,'plus',.202,1.052,2.236,1)
  label(w,3.886,3.187,.731,6.817,.971,'FIX price',0x277c38)
  label(w,36.98,3.225,.739,6.519,.976,'Аптека Плюс',0x244989)
  label(w,16,3.262,.761,2.641,.729,'КРЕПЕЖ',0xb6372b)
  label(w,16,2.518,.281,3.483,.327,'ХОЗТОВАРЫ',0xb52e23)
  label(w,30.228,3.214,.758,5.833,.989,'ПИНТА   ХАУС',0x242329,'#feb835')
  if(w.detail){
    w.bar(0xe4ac4e,[30.292,2.938,.802],[30.082,3.399,.802],.078,6)
    w.bar(0xe4ac4e,[30.082,3.399,.802],[30.027,3.559,.802],.038,6)
    for(const x of [28.092,32.416]){
      w.box(0xe4ac4e,x,2.548,.282,1.558,.039,.037)
      w.box(0xe4ac4e,x,.867,.282,1.558,.039,.037)
      for(const d of [-.775,.775])w.box(0xe4ac4e,x+d,1.705,.284,.037,1.71,.042)
    }
    for(let x=1.27;x<L-1;x+=3.724){
      w.bar(shadow,[x,3.424,.276],[x,3.991,1.158],.031,5)
      w.box(shadow,x,3.954,1.106,.151,.078,.351)
    }
  }
  label(w,23.321,3.19,.728,5.436,.915,'ЦВЕТЫ',0xece7df,'#b4547f')
  if(w.detail)label(w,35.047,1.628,.271,.484,.413,'8–20',0x344c88)
}

// The unnumbered link to the supermarket shares the retail strip.
function endOfRow(w,e,h,i){
  const L=e.length,l=L/2
  w.rect(0x865b49,l,.248,.041,L,.528)
  w.box(white,l,h-.067,.107,L+.32,.114,.278)
  if(i!==2)return
  hip(w,h,-.14,L+.109,-15.977,.353,1.256,0x596877)
  w.box(0x583f35,3.349,3.155,.248,6.697,.9,.647)
  for(const x of [1.01,2.629,4.261,5.889])panes(w,x,1.728,.127,1.435,1.593)
  for(let n=0;n<21;n++)w.rect(0x8c8580,7+n*.492,1.811,.051,.041,3.448)
}
export function ruemWalls66(g,b,detail){
  if(b.id===10378){
    const w=venueWall(g,b,detail,edge(b.p,2))
    return outerWalls(w,b,b.h,0xadada1,endOfRow,metal)
  }
  const w=entryFrame(g,b.doors[0],detail)
  if(detail)for(const d of b.doors)entryWalk(g,d,b,false)
  if(b.id===29919)return outerWalls(w,b,b.h,clay,rodnichok,tile)
  if(b.id===13272)return outerWalls(w,b,b.h,0x41444b,market,shadow)
  if(b.id===20427)return outerWalls(w,b,3.546,0xc8bcac,shops8,0x6a6867)
  return outerWalls(w,b,b.h,0xccc6b8,villageShop,0x3d7564)
}
// The shop at each end is directly under a continuous stack of
// glazed balconies. Shop, stair landing and storey seams share one
// horizontal and vertical datum, including on the short south return.
function balcony(v,s,face,u,y,width,k,i){
  const n=width>5?6:4,slot=width/n,d=.736
  face(v,1,0xe3b664,u,y+.618,d,width,1.121)
  face(v,1,0xc57850,u,y+.618,d+.011,1.299,1.121)
  s.box(0x95836f,u,y+.039,.341,width+.065,.133,.857)
  s.rect(white,u,y+1.846,d,width,1.394)
  for(let j=0;j<n;j++){
    const seed=residenceSeed(s.b.id,i,Math.floor(u)+j,k)
    face(v,20+seed%10,0xe6e5de,u-width/2+(j+.5)*slot,y+1.852,d+.017,slot-.034,1.394,1,seed)
  }
  for(const z of [-1,1]){
    s.box(cream,u+width*z*.5,y+1.464,.379,.073,2.919,.814)
    if(s.detail)s.rect(white,u+(width-.107)*z*.5,y+1.843,d+.033,.063,1.452)
  }
  face(v,1,0xd7ac66,u,y+2.791,d,width,.598)
}
export function entrance66(s,d){
  const {key,u}=d.ruem66,h=d.stairs.height
  const p=key==='pivteka',bird=key==='bird',home=key==='rodina'
  const color=p?0x734633:bird?0x803e25:home?0x385137:0xcd423e
  const x=p?u-2.614:u+(bird?-.68:.11)
  const title=p?'ПИВТЕКА':bird?'ПТИЦА +':home?'МАГАЗИН У ДОМА':'Любимый'
  steps(s,u,d.stairs,true)
  s.rect(0x443a34,u,h+1.159,.162,2.073,2.386)
  doors(s,u,h,.181,1.742,2.195,home||bird?0x544238:white,0x948e80)
  label(s,x,h+2.582,.554,p?3.443:4.683,.588,title,color,p||!home&&!bird?'#ebbb4e':'#f1e7d5')
  if(p){
    panes(s,u-2.821,2.178,.162,1.884,1.346)
    s.box(0x85573f,u,h+2.401,.892,2.389,.137,1.81)
    equipment(s,u-4.555,2.725,.137)
  }else if(bird){
    s.rect(0xebe4cf,u-2.227,h+1.181,.175,1.855,1.389)
    s.rect(0xafa696,u-2.217,h+1.871,.226,2.042,.058)
  }else if(home)panes(s,u+3.625,h+1.401,.182,2,1.392)
  if(!s.detail)return
  label(s,u+1.248,h+1.756,.271,.496,.331,home?'РОДИНА':p?'18+':bird?'8–21':'ВХОД',color)
  s.box(0xffedb5,u,h+2.263,.25,.441,.104,.215)
}
function flats66(g,b,e,i,detail,face,shop){
  const s=venueWall(g,b,detail,e),v=new Wall(g.use('district'),e.x,e.z,e.angle)
  const L=e.length,l=L/2,south=i===1,main=b.id===21043
  const base=3.773,pitch=(b.h-base)/4
  const porches=b.porches.filter(p=>p.i===i)
  const u=shop.ruem66.u,bay=u<8?5.119:u>L-7?L-5.127:u
  const stacks=south?[]:main?[5.115,21.418,38.328,bay]:[5.111,26.721,52.98]
  const n=Math.max(2,Math.floor(L/3.39)),width=L/n
  const clear=(x,r)=>porches.every(p=>Math.abs(p.u-x)>r+.291)&&Math.abs(u-x)>r
  for(let j=0;j<n;j++){
    const x=(j+.5)*width
    face(v,1,0xc47a5f,x,base*.501,0,width,base+.102)
    if(!south&&clear(x,4.876))face(v,20+j%10,0xdad7ca,x,2.103,.051,1.512,1.452)
    for(let k=0;k<4;k++){
      const y=base+k*pitch,seed=residenceSeed(b.id,i,j,k+1)
      face(v,1,south||j%6===4?0xdb995c:0xedbf72,x,y+pitch*.5,.014,width,pitch+.062)
      if(south||stacks.some(u=>Math.abs(x-u)<4.095))continue
      face(v,20+seed%10,white,x,y+1.636,.067,j%3?1.437:2.071,1.496,1,seed)
      if(detail&&k===1&&j%5===3)equipment(s,x+.372,y+.51,.118,.673)
    }
  }
  for(let k=0;k<4;k++){
    const y=base+k*pitch
    s.rect(0xd78853,l,y+.103,.032,L,.154)
    for(const x of stacks)balcony(v,s,face,x,y,6.18,k,i)
  }
  if(!south)for(const x of [1.731,L-1.727]){
    for(let k=0;k<4;k++)face(v,20+k,white,x,base+1.435+pitch*k,.093,1.062,1.336,1,residenceSeed(b.id,i,2,k))
  }
  if(south){
    for(let k=0;k<4;k++)face(v,20+k,white,4.698,base+1.536+pitch*k,.057,1.586,1.597,1,residenceSeed(b.id,i,2,k))
  }
  for(const depth of [.193,.795,1.398])s.rect(0xe4b978,l,depth,.073,L,.093)
  s.rect(0x78584d,l,.329,.082,L,.658)
  s.box(0xb78d64,l,base-.144,.047,L+.032,.197,.224)
  s.box(0xc9beac,l,b.h-.069,.096,L+.117,.142,.332)
  if(detail)for(const x of [1.224,L-1.236]){
    if(!clear(x,1.963))continue
    s.cylinder(0x9c6f5f,x,.425,.183,.092,b.h-.488,.103,6)
    for(let k=0;k<4;k++)s.cylinder(0xe9d5a5,x,2.13+pitch*k,.182,.113,.083,.111,5)
  }
  if(main&&i===2){
    label(s,4.532,3.126,.238,3.18,.477,'ПИВТЕКА',0x783822,'#ffd174')
    if(detail)for(const x of [2.229,6.821])equipment(s,x,2.704,.092)
  }
  entrance66(s,shop)
}
function tower(g,b,e,i,detail,face){
  const s=venueWall(g,b,detail,e),v=new Wall(g.use('district'),e.x,e.z,e.angle)
  const L=e.length,l=L/2,short=i%2,cols=short?4:9,step=L/cols,pitch=b.h/8
  for(let j=0;j<cols;j++){
    const u=(j+.5)*step
    for(let k=0;k<8;k++){
      const seed=residenceSeed(b.id,i,j,k)
      const y=(k+.5)*pitch
      face(v,1,k>1?0xc88062:0xd9b668,u,y,0,step,pitch+.008)
      face(v,1,0xe0b065,j*step+.428,y,.028,.812,pitch+.008)
      if(k<1&&(i===2&&j===0||i===0&&j===4))continue
      if(k>1){
        if(!short&&[1,2,6,7].includes(j)){
          face(v,1,0xe0ad74,u,y-.932,.356,step,1.273)
          for(const d of [-1,1])face(v,20+seed%10,white,u+d*.973,y+.342,.36,1.943,1.446,1,seed)
          s.box(0x9d8b7b,u,y-.298,.176,step+.071,.091,.47)
        }else face(v,20+seed%10,0xefebe0,u+.137,y+.086,.084,2.064,1.537,1,seed)
      }else panes(s,u+.204,y+.072,.082,1.878,2.214,0x403736,0x6a6b63)
    }
  }
  s.rect(0x5d4637,l,.205,.037,L,.471)
  for(const k of [1,2,8])s.box(k===1?0xb5a070:0xb38054,l,k*pitch-.093,.027,L+.066,.157,.186)
}

export function ruemReserve(g,b,e,i,detail,face){
  if(b.id===30824){
    tower(g,b,e,i,detail,face)
    return true
  }
  if(b.id!==21043&&b.id!==13265)return false
  const shop=b.doors.find(d=>d.ruem66?.i===i)
  if(!shop)return false
  flats66(g,b,e,i,detail,face,shop)
  return true
}
