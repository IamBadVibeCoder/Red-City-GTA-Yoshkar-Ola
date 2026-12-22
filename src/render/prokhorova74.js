import {Wall} from './masonry.js'
import {bays,course} from './grade-bands52.js'
import {caption,doors,steps,venueWall} from './venue-parts.js'
import {panel} from './retail-base.js'

const ivory=0xefece3,blue=0x345f89,wheat=0xe0c584,steel=0x747674,cream=0xe4ddca
const dark=0x29272b,red=0xab3830,cocoa=0x53332c,sill=0x918b85

function fan(w,u,y){
  if(!w.detail)return
  w.box(cream,u,y,.297,.806,.51,.51)
  w.ring(steel,u+.118,y,.558,.203,.037,12)
  w.ring(0x9c9b96,u+.118,y,.571,.135,.119,12)
  w.bar(0xdad7cf,[u-.334,y-.202,.354],[u-.334,y-.672,.131],.027)
}

function shutter(w,u,y,width,height,lower=false){
  w.rect(steel,u,y,.078,width+.114,height+.118)
  panel(w,11,u,y,.09,width,height,0x939fa1)
  if(lower)w.rect(0xece7dc,u,y-.241,.106,width,height-.523)
  if(w.detail){
    w.box(0xbcb8ae,u,y-height*.5-.035,.13,width+.16,.069,.189)
    for(let i=1;i<5;i++){
      const x=u+width*(i*.2-.5)
      w.rect(0x655e5b,x,y+(lower?height*.5-.24:0),.116,.016,lower?.481:height)
    }
  }
}

// The barrel caps sit above the blue eaves. Return the sheet into
// the pitched roof so the curved end is closed when viewed obliquely.
function barrel(w,u,width,wall,top,depth){
  const y=3.482,r=width*.5,h=top-y
  w.arch(wall,u,.014,depth,width,top-.014,h,12)
  const n=w.detail?12:6
  for(let i=0;i<n;i++){
    const a=Math.PI*i/n,b=Math.PI*(i+1)/n
    const l=u+r*Math.cos(a),q=u+r*Math.cos(b)
    const p=y+h*Math.sin(a),z=y+h*Math.sin(b)
    w.batch.quad(blue,w.point(q,z,depth+.172),w.point(l,p,depth+.172),
      w.point(l,p,-1.69),w.point(q,z,-1.69))
    w.batch.quad(blue,w.point(q,z,-1.69),w.point(l,p,-1.69),
      w.point(l,y,-1.69),w.point(q,y,-1.69))
    w.batch.quad(blue,w.point(l,p,depth+.173),w.point(q,z,depth+.173),
      w.point(q,z-.104,depth+.173),w.point(l,p-.104,depth+.173))
  }
}

function bakery(w,u,d){
  barrel(w,u,3.686,wheat,4.788,.088)
  w.arch(0xeee7d9,u,2.911,.109,2.881,1.594,.429)
  w.arch(0x4b5357,u,2.97,.121,2.727,1.442,.383)
  w.rect(ivory,u,3.742,.138,2.74,.083)
  w.rect(ivory,u,3.736,.139,.081,1.356)
  steps(w,u,d.stairs,false,0xb3937b)
  const y=d.stairs.height
  w.rect(0xf4eee2,u,1.367,.161,3.61,2.616)
  doors(w,u,y,.22,.955,2.067,0x49332b,0x9b9380,1)
  w.box(cocoa,u,2.719,.269,3.807,.574,.306)
  caption(w,u,2.724,.434,3.592,.481,'Пекарня  Хлебница','#4d3025','#fffbeb')
  if(!w.detail)return
  for(const s of [-1,1]){
    const x=u+s*1.168
    w.rect(0xe59325,x,.441,.188,1.257,.137)
    caption(w,x,1.961,.197,.974,.213,s<0?'Выпечка':'Пироги','#ede6d9','#523930')
    for(let q=0;q<4;q++){
      const a=x+(q%2-.5)*.454,b=.786+Math.floor(q/2)*.299
      w.ring(q===2?0xa64c22:0xd08b37,a,b,.194,.244,0,9,0,2*Math.PI,.684)
      w.rect(0xf7ca71,a,b+.039,.202,.16,.026)
    }
  }
  for(let k=-8;k<=8;k++)w.ring(0xf6ebd6,u+k*.209,2.441,.428,.109,0,5,Math.PI,Math.PI*2,.68)
}

function counters(w,m,face,L,g){
  const a=g.maksavit.prokhorova74.u,b=g.barber.prokhorova74.u
  const p=g.dairy.prokhorova74.u,c=g.canteen.prokhorova74.u
  const cut=b-1.583
  bays(L,(u,l)=>{
    face(m,u<cut?1:7,u<cut?wheat:ivory,u,1.847,.014,l,3.716)
    face(m,7,u<cut?sill:u<b+1.6?dark:u<c-3.63?red:cocoa,u,.239,.038,l,.502)
    w.box(blue,u,3.593,.067,l,.224,.19)
  })
  for(const x of [2.614,6.314,14.711])shutter(w,x,1.805,1.77,1.39,true)
  const vacancy=10.36
  w.box(blue,vacancy,2.456,.41,2.381,.124,1.015)
  w.rect(0x173b6d,vacancy,1.127,.106,1.141,2.261)
  if(w.detail){
    caption(w,vacancy,3.021,.151,1.813,.429,'АРЕНДА','#a73624','#ffffff')
    w.box(steel,vacancy,1.007,.143,.028,2.019,.042)
    w.box(cream,vacancy+.176,.97,.185,.021,.167,.044)
  }
  fan(w,16.527,2.181)
  doors(w,a,0,.142,1.26,2.124,ivory,0x92a19f,1)
  w.box(0x5b6165,a,2.344,.386,1.769,.072,.855)
  w.box(0x9b241e,a-1.357,2.967,.151,5.396,.681,.221)
  caption(w,a-1.357,2.968,.275,5.18,.589,'АПТЕКА  Максавит','#a82722','#fff5d5')
  barrel(w,b,3.193,ivory,4.338,.093)
  w.rect(dark,b,.207,.12,3.198,.398)
  doors(w,b,0,.163,1.131,2.203,ivory,0x99938c,2)
  caption(w,b,2.936,.174,3.172,.633,'ЧЁРНЫЙ КВАДРАТ','#232323','#ffffff')
  if(w.detail)caption(w,b,2.684,.18,2.48,.137,'МУЖСКАЯ ПАРИКМАХЕРСКАЯ','#232323','#fff4d7')
  w.box(red,30.417,2.937,.122,13.199,.422,.192)
  for(const x of [25.767,36.332,47.515])shutter(w,x,1.802,1.653,.677)
  // The earlier meat-counter leaf is shut on the summer panorama.
  const old=28.318
  w.rect(0xbeb9b2,old,1.057,.091,1.082,2.091)
  w.rect(0xf2eee5,old,1.058,.114,1.013,2.071)
  for(const x of [p,old])w.box(steel,x,2.273,.354,1.384,.068,.758)
  fan(w,29.418,2.095)
  doors(w,p,0,.132,1.267,2.108,ivory,0x8c9591,1)
  caption(w,29.456,3.024,.238,4.492,.602,'Йола  •  мясной магазин','#a32520','#fff3e0')
  caption(w,p,3.024,.242,2.823,.633,'СЕМОЛ','#232952','#fffafa')
  barrel(w,c,5.099,ivory,4.791,.108)
  w.box(cocoa,47.371,2.973,.141,21.164,.678,.161)
  w.rect(cocoa,c,.257,.142,5.101,.517)
  steps(w,c,g.canteen.stairs,true,0xa59585)
  doors(w,c,g.canteen.stairs.height,.178,1.172,2.133,cocoa,0xa49e92,1)
  caption(w,c,3.013,.245,4.415,.763,'Народная столовая','#4f3026','#f9d661')
  caption(w,51.358,2.986,.25,3.365,.443,'Кулинария','#4f3026','#ffe768')
  fan(w,44.879,2.142)
}

const burgundy=0x8e3545,pearl=0xedeadf,brick=0xcabea7,lead=0x817874
function dormers(w,m,face,L,side){
  const y=15.972,h=w.b.h-y
  const sideWall=side%2
  // Continuous sheet skirt with metal folds. The street dormers and
  // living rooms below have separate axes at the four balcony stacks.
  course(face,m,10,burgundy,L,y+h*.5,.014,h)
  w.box(0x653630,L*.5,y,.159,L+.195,.131,.345)
  if(sideWall){
    face(m,23,pearl,L*.5,y+1.732,.124,1.562,1.373)
    return
  }
  for(let n=0;n<4;n++){
    const pitch=L/4
    for(const delta of [1.851,5.306,8.906,12.377,15.863]){
      const x=n*pitch+delta
      const small=delta===1.851||delta===15.863
      const width=small?1.373:2.923
      w.box(0x712430,x,y+1.737,.124,width+.253,1.682,.36)
      face(m,small?22:30,pearl,x,y+1.744,.312,width,1.237)
      if(!small&&w.detail){
        w.rect(lead,x,y+1.162,.333,width,.038)
        w.box(0x942c38,x,y+2.493,.253,width+.402,.096,.682)
      }
    }
  }
}

function apartments(w,m,face,L,side){
  const n=side?4:24,pitch=L/n,depth=.873
  for(let j=0;j<n;j++){
    const x=(j+.5)*pitch
    for(let k=1;k<=4;k++){
      const y=3.458+(k-1)*3.129
      face(m,1,brick,x,y+1.564,.008,pitch,3.132)
      const glazed=!side&&j%6===3
      if(side&&j!==1&&j!==2)continue
      const wide=j%3===0
      const variant=(j*5+k*7)%7
      if(glazed){
        const width=pitch*1.044
        w.box(variant%4===0?0x887568:0xd9d3c7,x,y+1.53,depth*.5,width,3.016,depth)
        face(m,30+variant,pearl,x,y+1.948,depth+.019,width-.096,1.641)
        if(w.detail)w.box(lead,x,y+.066,.479,width+.083,.156,1.039)
      }else face(m,(wide?30:20)+variant,pearl,x,y+1.647,.042,wide?2.102:1.415,1.48)
    }
  }
}

function pharmacy(w,d){
  const u=d.prokhorova74.u,tone=0xd9cbb5
  w.box(tone,u,1.712,.082,7.939,3.427,.197)
  const s=d.stairs,r=d.prokhorova74.ramp
  steps(w,u,s,false,0xa3928c)
  const a=u+s.half,b=a+r.depth,h=s.height
  const p=.74-r.half,q=.74+r.half
  const x=w.point(a,h,q),z=w.point(b,0,q)
  w.batch.quad(0x958680,x,z,w.point(b,0,p),w.point(a,h,p))
  w.batch.quad(0x716864,w.point(a,-.024,q),w.point(b,-.024,q),z,x)
  if(w.detail){
    for(const d of [p,q]){
      for(const y of [.48,.91])w.bar(steel,[a,h+y,d],[b,y,d],.032)
      for(let j=0;j<=4;j++)w.cylinder(steel,a+r.depth*j/4,h*(1-j/4),d,.031,.908,.031,6)
    }
    for(const k of [-1,1]){
      const x=u+s.half*k
      for(const y of [.48,.91]){
        w.bar(steel,[x,y+h,s.start],[x,y,s.depth],.032)
        if(k<0)w.bar(steel,[x,y+h,p],[x,y+h,s.start],.032)
      }
      w.cylinder(steel,x,0,s.depth,.031,.908,.031,6)
      if(k<0)for(const d of [p,q])w.cylinder(steel,x,h,d,.031,.908,.031,6)
    }
  }
  doors(w,u,d.stairs.height,.196,1.263,2.088,0x474648,0x695f60,2)
  w.box(0xc25414,u,3.078,.364,7.932,.754,.639)
  caption(w,u,3.077,.69,6.977,.632,'ЭМГУДО АПТЕКА','#c15b1b','#fffcec')
  for(const s of [-1,1]){
    w.rect(0xe17726,u+s*1.236,1.976,.219,.416,.479)
    if(w.detail)caption(w,u+s*1.236,1.967,.237,.364,.194,'8–20','#c35e1b','#fff9ec')
  }
}

function college(w,d){
  const u=d.prokhorova74.u,H=d.stairs.height,mint=0xb3d2c7
  steps(w,u,d.stairs,true,0x807171)
  w.rect(mint,u,1.552,.089,3.574,3.122)
  w.box(cocoa,u,H+1.073,.126,1.218,2.146,.146)
  w.box(lead,u-.402,H+1.013,.228,.045,.276,.067)
  caption(w,u,H+1.857,.215,1.121,.354,'Медицинский колледж • 2','#752226','#ffdb95')
  w.box(mint,u-1.307,.574,1.341,.224,1.16,2.675)
  w.box(lead,u,3.188,1.399,3.555,.169,2.881)
  for(const s of [-1,1]){
    const a=u+s*1.321
    w.cylinder(mint,a,-.012,2.512,.062,3.187,.062,7)
    w.bar(cocoa,[u,3.655,2.79],[a,3.183,2.79],.06)
    const p=(x,y,z)=>w.point(u+x*s,y,z)
    const q=[p(0,3.701,2.858),p(1.742,3.153,2.858),p(1.742,3.153,-.014),p(0,3.701,-.014)]
    w.batch.quad(0x75463a,...(s===1?q:q.reverse()))
  }
}

function ground(w,m,face,L,i,g){
  course(face,m,1,brick,L,1.741,.012,3.493)
  course(face,m,7,sill,L,.283,.024,.591)
  if(i===1){
    const d=g.pickup,u=d.prokhorova74.u
    w.rect(0xdcd1ba,L/2,1.67,.04,L,3.383)
    for(const x of [1.824,5.148])shutter(w,x,1.753,3.041,2.173)
    steps(w,u,d.stairs,false,0xbba996)
    doors(w,u,d.stairs.height,.098,1.143,2.076,pearl,0x95a3a6,1)
    w.box(steel,L*.5,3.166,.184,L,.105,.487)
    caption(w,u,2.816,.406,2.216,.562,'OZON','#254db1','#f5f2eb')
    w.cylinder(cocoa,u+1.514,.25,.285,.087,15.731,.087,6)
    w.bar(cocoa,[u+1.514,.288,.285],[u+1.514,.132,.496],.089)
    return
  }
  if(i===3){
    const u=g.photo.prokhorova74.u
    doors(w,u,0,.097,1.084,2.168,ivory,0x667885,1)
    w.box(steel,u,2.603,.442,2.735,.087,1.019)
    caption(w,u,2.871,.098,2.583,.444,'ProFoto','#e2dfd1','#333033')
    return
  }
  for(let j=2;j<21;j++){
    const x=(j+.5)*L/24
    if(Math.abs(x-g.medical.prokhorova74.u)<2.948)continue
    face(m,20+j%7,pearl,x,1.953,.045,1.672,1.502)
  }
  const u=g.driving.prokhorova74.u
  doors(w,u,0,.081,1.213,2.195,ivory,0x687883,2)
  w.box(0x3e577d,u,2.511,.484,2.713,.122,1.038)
  caption(w,u,2.989,.126,3.375,.524,'Автошкола ДЖИМ','#1e5194','#ffffff')
  college(w,g.medical)
  pharmacy(w,g.chemist)
}

function house(w,m,face,L,i,g){
  // The courtyard portals still use the surveyed residential trim of 45.
  if(i===2){
    w.rect(burgundy,L/2,17.598,.033,L,3.208)
    return false
  }
  ground(w,m,face,L,i,g)
  apartments(w,m,face,L,i)
  dormers(w,m,face,L,i)
  return true
}

export function prokhorovaWall74(g,b,e,i,detail,face){
  const site=g.world.sites.prokhorova74
  if(b.id===1128&&site?.gates.medical)
    return house(venueWall(g,b,detail,e),new Wall(g.use('district'),e.x,e.z,e.angle),face,e.length,i,site.gates)
  if(b.id!==10585||i!==7&&i!==8||!site?.gates.canteen)return false
  const w=venueWall(g,b,detail,e)
  if(i===7){
    course(face,new Wall(g.use('district'),e.x,e.z,e.angle),1,wheat,e.length,1.847,.014,3.719)
    const d=site.gates.bakery
    bakery(w,d.prokhorova74.u,d)
  }else counters(w,new Wall(g.use('district'),e.x,e.z,e.angle),face,e.length,site.gates)
  return true
}
