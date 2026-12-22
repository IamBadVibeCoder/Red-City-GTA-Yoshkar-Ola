import {schoolBadge} from './school-walls70.js'
import {victoryYard,terminusKiosk} from './pobedy-walls67.js'
import {edge} from '../geo/blocks.js'
import {lathe,crown} from './masonry.js'
import {tileUV} from './district-textures.js'
import {residenceSeed} from './home-lights.js'
import {entryFrame,panes,outerWalls,equipment,white,steel} from './arrival-parts.js'
import {venueWall,doors,steps,caption} from './venue-parts.js'
import {ruemLane} from './ruem-lane.js'
import {victoryShops} from './suburb-venues41.js'
import {healthPorch,healthWall} from './ruem-pobedy42.js'
import {varvara} from './varvara.js'

const rust=0xcd5030,cream=0xefe3c9,trim=0xdee1d8,earth=0x685e55,navy=0x2353a7
const orange=0xf76f2e,yellow=0xffce22,teal=0x12876d,shadow=0x594e46
const palette={post:0xe9cc99,institute:0xcacdd1,lyceum:0xd9cdae,school:0xe4e1d3,
  art:0xe1b786,block:0xd2c7af,brick:0xcecbbb,church:0xf0e3c9,chapel:0xcf9360}

function windowsAt(e,b){
  const u=[]
  for(const d of [...b.doors,...b.porches])if((d.nz*e.nz+d.nx*e.nx)>.976)
    u.push((d.x-e.x)*e.nz-(d.z-e.z)*e.nx)
  return u
}
function atlas(w,i,tint,x,y,d,width,h,seed=0){
  const a=x-width*.5,b=x+width*.5,t=y+h*.5,l=y-h*.5
  w.g.use('district').quad(tint,w.point(a,l,d),w.point(b,l,d),w.point(b,t,d),w.point(a,t,d),tileUV(i,seed),.868)
}
// Eastern elevation of Shumelyova 17, looking from the cranes. The south
// end is on the left. Paired loggias have a shared narrow brick pier,
// interrupted only by the two single stacks at the ends of the wall.
function victoryFlats(w,L,h){
  const {detail,b}=w,span=L/24,rise=(h-1.42)/b.levels
  const brick=0xdde6ef,ledge=0x938f86,parapet=h-.949
  w.rect(0xbab9b6,L*.5,h*.5,.014,L,h)
  w.rect(0x9b9ba0,L*.5,.249,.048,L,.526)
  w.box(steel,L*.5,h-.038,.051,L+.154,.085,.214)
  for(let j=0;j<24;j++){
    const u=(j+.5)*span,wide=j%4===0||j%4===3
    const face=wide?.407:.031,width=wide?span-.318:1.425
    if(wide){
      w.box(0xbcbab6,u,(parapet+.124)*.5,.192,span-.009,parapet-.124,.413)
      w.rect(0x777777,u,.234,.415,span-.01,.396)
      for(const s of [-1,1]){
        if(s<0&&j%4===0&&j>0)continue
        const x=u+s*(span*.5-.078)
        w.box(0xc9c7c1,x,h-.618,.182,.172,.745,.538)
        w.box(ledge,x,h-.22,.192,.251,.069,.598)
      }
    }else if(detail){
      for(const s of [-1,1])w.rect(0x625e55,u+s*.97,h-.72,.054,.068,.254)
    }
    if(detail){
      const step=(parapet-.5)/8
      for(let k=0;k<8;k++)atlas(w,1,brick,u,.5+step*(k+.5),face,span,step)
      atlas(w,1,brick,u,h-.4745,.031,span,.949)
      if(wide&&j%4===3){
        w.rect(0x434146,u,.213,.44,2.733,.264)
        w.rect(0xb5b3b0,u,.361,.45,2.838,.057)
      }
    }
    for(let k=0;k<b.levels;k++){
      const seed=residenceSeed(b.id,0,j,k),y=.5+rise*k+1.611
      const height=wide?1.716:1.531
      const brown=wide&&(j===3||j===4)&&k===4
      const pane=wide?(brown?35:30+seed%10):20+seed%10
      const d=face+.046
      w.rect(ledge,u,y+height*.5+.106,d,width+.223,.207)
      atlas(w,pane,brown?0xc0b5ac:0xf2f6ff,u,y,d+.013,width,height,seed)
      if(!detail)continue
      w.rect(0x716f6c,u,y+height*.5-.016,d+.025,width+.082,.054)
      w.rect(seed%6===1?0x847767:0xd9d8d1,u,y-height*.5-.025,d+.035,width+.121,.071)
      if(wide&&seed%7===1)w.rect(white,u,y-height*.5+.211,d+.051,width-.016,.055)
      if(!wide&&seed%4===0){
        const a=u+width*.42
        for(let i=0;i<3;i++)w.rect(0xad9280,a-i*.11,y-.935+i*.037,face+.012,.042,.261-i*.061)
      }
      if(k===0&&(j===4||j===5||j===16)){
        const n=wide?14:6
        for(let i=0;i<=n;i++)w.rect(steel,u+width*(i/n-.5),y,d+.075,.027,height)
        for(const z of [-.51,.51])w.rect(steel,u,y+z,d+.076,width,.031)
        for(let i=0;i<n;i+=2)w.ring(steel,u+width*((i+1)/n-.5),y,d+.081,.136,.11,8,0,Math.PI*2,1.53)
      }
    }
    if(detail&&!wide&&j%4===1){
      // Service cable suspended in the clear strip between storeys.
      const a=u+.749,t=span-1.498
      const point=k=>[a+t*k/3,(k===1||k===2 ? 3.453 : 3.546),.125]
      for(let n=0;n<3;n++)w.bar(0x524c48,point(n),point(n+1),.012,4)
      for(const x of [a,a+t])w.rect(steel,x,3.548,.128,.097,.119)
    }
  }
  if(detail)caption(w,.956,3.466,.515,.817,.481,'17','#124782','#f6f7fa')
}
function residential(w,e,h,i){
  const {b,detail}=w,L=e.length,bays=24
  if(i===0&&b.id===8943)return victoryFlats(w,L,h)
  if(i===0&&b.id===23209)return victoryShops(w,L,h)
  if(b.suburbHome==='pobedy67')return victoryYard(w,e,h,i,atlas)
  const older=b.ruem==='block',tone=older?0xd4cbbd:0xcacac2
  const n=Math.ceil(L/4.417),m=older?7:4
  if(detail)for(let k=0;k<m;k++)for(let j=0;j<n;j++)
    atlas(w,older?2:1,tone,L*(j+.5)/n,h*(k+.5)/m,.021,L/n+.004,h/m+.004)
  w.rect(earth,L*.5,.34,.037,L,.695)
  w.box(0xd0c8b7,L*.5,h-.202,.039,L+.156,.362,.298)
  w.box(older?steel:0x934135,L*.5,h,.127,L+.166,.077,.219)
  if(!older){
    for(let k=1;k<5;k++)w.rect(0x9e9a98,L*.5,.596+k*(h-.77)/5,.051,L,.072)
    if(i===0)for(let k=0;k<8;k++){
      const x=L*(k+.5)/8
      w.box(0x806057,x,h+.423,-1.34,.998,.877,.937)
      w.box(0x604741,x,h+.851,-1.34,1.34,.13,1.113)
    }
  }
  if(i%2!==0)return
  const keep=windowsAt(e,b),pitch=L/bays,rise=(h-.77)/b.levels
  for(let j=0;j<bays;j++){
    const u=pitch*(j+.5),tower=j%6===1||j%6===4
    if(detail&&!(j%6))w.box(0x958d82,j*pitch+.182,h*.471,.128,.097,h*.939,.137)
    if(i===0&&tower){
      w.rect(0x88847b,u,h*.5,.038,pitch-.086,h-.653)
      w.box(older?0xd1cabc:0xbbb7a9,u,h*.5,.208,pitch-.261,h-.636,.43)
    }
    for(let k=0;k<b.levels;k++){
      if(!k&&keep.some(x=>Math.abs(x-u)<2.141))continue
      const enclosed=tower&&i===0,seed=residenceSeed(b.id,i,j,k)
      const y=.583+rise*k,d=enclosed?.476:.111
      const width=enclosed?pitch-.468:(j%3===0?1.378:1.961)
      if(enclosed){
        const pane=seed%10
        w.rect(pane===6?0xa38e79:pane===3?0xbaaea2:0xb6b8b2,u,y+.534,d,width+.027,.934)
        w.box(trim,u,y+.042,d+.025,width+.424,.153,.187)
        atlas(w,30+pane,0xf6f1e8,u,y+1.878,d+.055,width,1.671,seed)
        if(detail&&k===0)for(let s=1;s<12;s++)w.rect(0x414345,u+width*(s/12-.5),y+1.848,d+.102,.026,1.663)
      }else{
        if(detail)w.rect(0x807567,u,y+1.594,d-.032,width+.212,1.784)
        atlas(w,20+seed%10,0xf9f1ea,u,y+1.598,d,width,1.603,seed)
        if(detail&&k<=2)w.box(0xe4dbce,u,y+.773,d+.049,width+.076,.072,.191)
        if(detail&&seed%13===0)equipment(w,u-1.397,y+.691,.044,.726)
      }
    }
  }
  if(detail&&i===0)caption(w,.956,2.669,.205,.817,.481,b.addr.split(', ')[1],'#124782','#f6f7fa')
}
function gradient(w,L,h){
  const n=w.detail?12:6,m=w.detail?15:7
  const bands=[0xf05a23,0xff842a,0xf8a739,0xf1cd66,0xe3cd8e,0x88af87,0x6a9c79,0xb7bd9e,0xd3cda9]
  for(let j=0;j<n;j++)for(let k=0;k<m;k++){
    const a=1.27*j/n+1.17*Math.sin(j*73.9+k*12.2)
    const b=Math.min(8,Math.max(0,Math.floor(10*k/m+a-1.48)))
    const width=L/n-.011,height=(h-.566)/m-.011
    w.rect(bands[b],L*(j+.5)/n,.556+(h-.566)*(k+.5)/m,.069,width,height)
  }
}
function schoolWing(w,e,h,i){
  const {b,detail}=w,L=e.length,x=L*.5
  const school=b.ruem==='school',lyceum=b.ruem==='lyceum',research=b.ruem==='institute',art=b.ruem==='art'
  const pillar=school?navy:lyceum?earth:research?0x545e69:0x735f56
  const panels=school||lyceum
  w.box(0x67696b,x,h-.019,.072,L+.145,.163,.247)
  w.rect(pillar,x,.296,.033,L,.612)
  if(lyceum&&i===2)return gradient(w,L,h)
  if(L<3.299)return
  if(school){
    w.rect(navy,x,1.764,.038,L,3.54)
    w.rect(orange,x,3.736,.039,L,.537)
    w.rect(orange,x,h-.324,.041,L,.429)
  }
  if(lyceum){
    w.rect(0xef6631,x,6.595,.047,L,.741)
    w.rect(0xdee4df,x,h-.327,.042,L,.376)
  }
  const lines=panels||art
  if(lines&&detail){
    const dark=school?0xafb6b5:0xb8a886
    const n=Math.round(L/.957)
    for(let j=1;j<n;j++)w.rect(dark,j*L/n,(h+1.147)/2,.049,.015,h-1.186)
    for(let j=1;j<14;j++)w.rect(dark,x,.61+j*.644,.052,L,.016)
  }
  const n=research?i%2===0?3:6:Math.floor((L+.156)/(panels?3.398:3.825))
  const pitch=L/(n+.153),rise=(h-.616)/b.levels
  const keep=windowsAt(e,b)
  for(let j=0;j<n;j++){
    const u=(j+.577)*pitch,accent=lyceum&&i===3
    if(research){
      w.box(0xdad7ce,u+pitch*.5,h*.48,.163,.343,h-.459,.333)
      w.rect(0x92989f,u,h*.504,.077,pitch*.68,h-.676)
    }
    for(let k=0;k<b.levels;k++){
      const gap=keep.reduce((n,x)=>Math.min(Math.abs(u-x),n),Infinity)
      if(k===0&&gap<(lyceum?4.451:school?10.185:research?4.519:2.584))continue
      const y=.597+rise*k+rise*.512
      if(accent)w.rect([orange,yellow,teal][k],u,y,.072,pitch-.15,2.707)
      const W=research?1.819:Math.min(pitch*.67,panels?2.365:1.738),H=panels?1.962:1.691
      if(detail)panes(w,u,y,.112,W,H,white,j%5===3?0x98a5ad:0xc1ccd2)
      else w.rect(0x59666e,u,y,.132,W,H)
    }
  }
  if(art&&i===4){
    for(let j=0;j<5;j++)w.rect(0x88473b,L*.5,6.308+j*.109,.108,L-.373,.025)
    for(const a of [-5.813,-2.712,3.004,5.738])w.ring(0x6b3932,L*.5+a,6.675+a*.034,.166,.167,0,9,0,Math.PI*2,.68)
  }
}
function publicWalk(w,d){
  if(!d.publicWalk||d.b.school70)return
  const {a,x,z,size}=d.publicWalk,p=w.g.use('paving')
  p.strip(0xe4ddcd,d.x,d.z,a.x,a.z,size,-.002,3.586,.124)
  p.strip(0xe4ddcd,a.x,a.z,x,z,size,-.001,3.586,.106)
}
export function ruemFront70(g,d,detail){
  const w=entryFrame(g,d,detail),type=d.b.school70?'school':d.b.ruem
  if(type==='post'&&d.id===1056){
    healthPorch(w,d)
    return publicWalk(w,d)
  }
  const school=type==='school',lyceum=type==='lyceum'
  const ni=d.id===7487,library=d.id===1292,post=d.id===1057
  const base=d.stairs.height,art=type==='art'
  const glass=library?0x95afb8:post?0x9ca5c3:0x96a6a2
  const width=school?19.454:lyceum?8.23:ni?10.394:4.312
  const top=school?3.396:3.184,T=school?yellow:lyceum?0xf9f6ec:ni?0x747e8a:post?0x124b98:library?teal:art?0xac5244:0xac3830
  steps(w,0,d.stairs,true,school?0x605e5a:ni?0x70ae9c:0xbcb2a5)
  doors(w,0,base,.211,school||lyceum?3.784:1.995,2.334,white,glass,school||lyceum?4:2)
  w.box(0x817c71,0,top-.134,.867,width+.038,.222,1.942)
  w.box(T,0,top+.087,.883,width,.417,1.937)
  if(school){
    w.box(yellow,0,5.833,.949,width,4.981,1.818)
    for(const s of [-1,1]){
      for(let j=0;j<3;j++)panes(w,s*(3.401+j*2.559),1.85,.141,2.374,2.254)
      for(const x of [2.4,8.925])w.box(0xeb4920,s*x,1.672,1.421,.443,3.34,.527)
    }
    if(detail){
      for(let j=1;j<19;j++)w.rect(0xdeaa1d,width*(j/19-.5),5.849,1.871,.019,4.883)
      for(let j=1;j<7;j++)w.rect(0xddab1f,0,3.328+4.978*j/7,1.873,width-.067,.019)
      schoolBadge(w,base)
      caption(w,0,5.998,1.887,7.813,.68,'РУЭМСКАЯ СРЕДНЯЯ',null,'#ae1b11')
      caption(w,0,5.104,1.887,13.153,.793,'ОБЩЕОБРАЗОВАТЕЛЬНАЯ ШКОЛА',null,'#ae1b11')
    }
  }else if(lyceum){
    for(const k of [-1,1]){
      panes(w,k*2.863,1.743,.176,1.824,2.381)
      w.box(white,k*3.956,1.565,.25,.307,3.207,.539)
    }
  }else if(ni){
    for(const s of [-1,1]){
      w.cylinder(0xdddcca,s*4.867,0,1.667,.099,3.18,.096,6)
      w.rect(teal,s*3.195,.394,.156,3.827,.789)
    }
  }
  if(detail&&!school){
    const sign=lyceum?'МНОГОПРОФИЛЬНЫЙ ЛИЦЕЙ-ИНТЕРНАТ':ni?'МАРИЙСКИЙ НИИСХ':library?'СЕЛЬСКАЯ БИБЛИОТЕКА':
      post?'ПОЧТА РОССИИ':art?'ШКОЛА ИСКУССТВ':'МОИ ДОКУМЕНТЫ'
    const bg=post?'#144d94':library?'#157465':lyceum?'#f7f4e9':ni?'#555c64':'#92362d'
    caption(w,0,top+.061,1.898,Math.min(width-.124,lyceum?7.46:4.176),.386,sign,bg,lyceum?'#6c4137':'#ffffff')
  }
  publicWalk(w,d)
}
function roof(w,H,W,L,tone){
  const p=(u,y,v)=>w.point(u,H+y,v)
  for(const s of [-1,1]){
    w.batch.quad(tone,p(s*(W+.227),0,.211),p(s*(W+.227),0,-L-.187),p(0,W*.562,-L-.187),p(0,W*.562,.211))
    w.batch.quad(0xd6c6a9,p(0,W*.562,.158),p(0,W*.562,.158),p(0,0,.158),p(s*(W+.154),0,.158))
    w.batch.quad(0xd6c6a9,p(0,W*.562,-L),p(0,W*.562,-L),p(0,0,-L),p(s*(W+.154),0,-L))
    w.bar(0x325346,[s*(W+.157),.021+H,.216],[0,H+W*.571,.216],.11,5)
  }
}
function shrine(g,b,detail){
  const main=b.ruem==='church',d=b.doors[0],w=entryFrame(g,d,detail)
  const W=3.162,L=12.639,H=3.511
  if(main)varvara(g,b,detail)
  else{
    outerWalls(w,b,H,palette[b.ruem],(v,e,h,i)=>{
      const l=e.length
      v.rect(0x69402c,l*.5,.412,.028,l,.823)
      v.box(0xfaf0d7,l*.5,h-.103,.074,l+.132,.221,.208)
      for(const x of [.36,l-.354])v.box(earth,x,h*.5,.061,.59,h,.258)
      if(i===2)return
      const n=i%2===0?1:3
      for(let j=0;j<n;j++)v.bay(l*(j+.5)/n,1.19,.084,1.064,1.797,cream,0x435665,detail)
    })
    roof(w,H,W,L,0x65443a)
    lathe(w,cream,0,4.65,-7.774,[[0,1.064],[.744,1.056],[1.326,.663]],8)
    crown(w.batch,...w.point(0,5.962,-7.774),.684,0x7d8d85,w.angle)
  }
  steps(w,0,d.stairs)
  w.arch(0x563724,0,d.stairs.height,.359,1.94,2.717,.666)
  w.rect(0x976441,0,1.739,.383,1.769,2.092)
  w.rect(0xd4a855,0,1.749,.399,.036,2.079)
  if(!main)w.box(0x65443a,0,3.362,.947,3.25,.182,2.074)
  publicWalk(w,d)
}
function grocery(g,b,detail){
  const d=b.doors[0],w=entryFrame(g,d,detail),cheese=b.id===13272
  const tint=cheese?0xf0cd88:b.id===10412?0xead8af:0xe9e4dc
  const brand=cheese?0x374779:b.id===10435?0x30815f:b.id===10395?0x993430:0x306791
  const color='#'+brand.toString(16)
  outerWalls(w,b,b.h,tint,(v,e,h,i)=>{
    const l=e.length
    v.rect(earth,l*.5,.286,.034,l,.583)
    v.box(brand,l*.5,h-.207,.075,l+.141,.433,.229)
    const n=Math.floor(l/3.089)
    if(!n)return
    if(cheese)v.rect(0x8e7567,l*.5,3.349,.113,l,.221)
    if(detail){
      const count=Math.floor(l/.847)
      for(let p=1;p<count;p++)v.rect(0xa58d75,p*l/count,h*.506,.058,.021,h-.655)
    }
    const shop=cheese?(i===3||i===4):b.id===10435?(i===1||i===2):i===2
    for(let k=0;k<n;k++){
      const u=l*(k+.5)/n
      const near=Math.hypot(e.point(u).x-d.x,e.point(u).z-d.z)<2.241
      if(cheese)panes(v,u,4.849,.087,1.577,1.621,white,0xa7bab8)
      if(near||!shop)continue
      const width=l/n-.529
      panes(v,u,1.653,.122,width,1.846,white,0xbfc4c1)
      v.rect(brand,u,1.064,.226,width-.137,.394)
      v.rect(0xe9cd84,u,1.101,.249,width-.218,.031)
    }
  })
  doors(w,0,.026,.139,1.999,2.438,white,0xaebed3,2)
  w.box(0x544e49,0,2.554,.446,5.793,.217,.978)
  w.box(brand,0,2.921,.744,5.781,.623,.412)
  if(detail){
    caption(w,0,2.923,.963,5.588,.593,d.tenants[0].name,color,'#fff6dc')
    if(b.addr)caption(w,-1.321,2.168,.181,.476,.353,b.addr.split(', ')[1],'#214579','#fcf7e8')
    if(cheese){
      w.rect(0x464342,-1.169,1.467,.215,.236,.357)
      caption(w,-1.17,1.466,.222,.212,.12,'СЫР','#394572','#f9eece')
    }
  }
  publicWalk(w,d)
}
export function ruemBuilding(g,b,detail){
  if(b.pobedy67&&b.id===10412)return terminusKiosk(g,b,detail)
  if(b.ruem==='shop')return grocery(g,b,detail)
  if(b.ruem==='church'||b.ruem==='chapel')return shrine(g,b,detail)
  const housing=b.ruem==='block'||b.ruem==='brick'
  const w=venueWall(g,b,detail,edge(b.p,0))
  outerWalls(w,b,b.h,palette[b.ruem],housing?residential:b.ruem==='post'?healthWall:schoolWing)
  if(!housing)for(const d of b.doors)ruemFront70(g,d,detail)
  if(b.ruemGreen)ruemLane(g,b,detail)
}
