import {edge} from '../geo/blocks.js'
import {entryFrame,equipment,panes} from './arrival-parts.js'
import {caption,doors,steps,venueWall} from './venue-parts.js'
import {glazing,texture} from './suburb-venues41.js'

const white=0xefece2,pale=0xe6e5df,steel=0x40494c,stone=0xafafa9,blue=0x316097,red=0x93424a
const signs=['#ffffff','#fff6db']
const pair=[-1,1]
const uOf=(e,d)=>(d.x-e.x)*e.nz-(d.z-e.z)*e.nx
const clear=(b,e,u,width)=>!b.doors.some(d=>e.nx*d.nx+e.nz*d.nz>.97&&Math.abs(u-uOf(e,d))<width*.5+1.336)
function triangle(w,x,y,d,width,rise,tone){
  const apex=w.point(x,y+rise,d)
  w.batch.quad(tone,w.point(x-width*.5,y,d),w.point(x+width*.5,y,d),apex,apex)
  for(const s of pair)w.bar(steel,[x,y+rise,d+.046],[x+s*width*.5,y,d+.046],.067)
}

// Sovietskaya 10A. The administration, reception and district constable
// share the stair beside the stop. The bank retains its own street door.
function offices(w,e,i,h){
  const L=e.length,m=L*.5,n=i%2?5:3
  texture(w,L,h,0xd3c2c2,2)
  w.rect(0x736363,m,.27,.043,L,.563)
  w.box(0xd1cbca,m,h-.077,.082,L+.134,.155,.258)
  w.rect(0xb9aeaf,m,3.051,.045,L,.238)
  for(let j=0;j<n;j++){
    const u=(j+.5)*L/n
    w.rect(0xe5ded7,u,3.227,.048,2.994,6.178)
    for(let k=0;k<2;k++){
      if(!k&&!clear(w.b,e,u,1.926))continue
      panes(w,u,1.798+k*3.085,.06,1.886,1.546,white,0x939fa1)
      if(!k&&w.detail)for(let f=-4;f<=4;f++)w.rect(0xabaaa4,u+f*.202,1.792,.154,.019,1.54)
    }
  }
  if(i===1){
    const c=0x948f86
    for(const s of pair){
      const a=m+s*(m+.163),b=m+s*(m-6.187),top=h+1.731
      w.batch.quad(c,w.point(a,h,.316),w.point(b,top,-6.97),w.point(b,top,-6.97),w.point(a,h,-14.399))
      for(const d of [.316,-14.399])
        w.batch.quad(c,w.point(a,h,d),w.point(m,h,d),w.point(m,top,-6.97),w.point(b,top,-6.97))
      if(w.detail){
        w.box(0x929092,m+s*2.761,h+1.077,.127,.069,2.2,.063)
        w.box(0xa6a5a0,m+s*2.771,h-1.217,.127,.107,2.62,.143)
      }
    }
    w.rect(pale,m,h-1.629,.128,5.471,3.273)
    triangle(w,m,h-.021,.15,5.73,1.804,0xddd8d0)
    w.ring(0x393e3d,m,h+.574,.208,.578)
    w.ring(0x666a6a,m,h+.574,.225,.39)
    panes(w,m,h-1.401,.169,1.628,1.539)
    if(w.detail){
      caption(w,m,3.319,.268,3.974,.771,'Семёновское управление','#efedeb','#784743')
      equipment(w,m-3.273,4.619,.133)
    }
  }
}

// The entrance hall is an OSM annex of the main classroom block. The
// previous nominal heights were one and two floors respectively.
function school(w,e,i,h,entry){
  const L=e.length,m=L*.5
  w.rect(white,m,h/2,.016,L,h)
  w.rect(blue,m,.354,.038,L,.718)
  if(entry){
    if(i===2){
      for(const u of [1.476,3.62,10.629,13.42,16.198])panes(w,u,1.927,.058,1.686,1.427,white)
      w.box(red,6.918,3.122,.096,5.208,.174,.26)
    }
    return
  }
  const n=Math.max(2,Math.floor(L/3.96))
  w.box(0xa2a39e,m,h-.071,.104,L+.255,.176,.307)
  for(let j=0;j<n;j++){
    const u=L*(j+.5)/n
    const stripe=j%4===0?red:blue
    w.rect(stripe,j*L/n+.268,h/2,.044,.39,h)
    w.rect(stripe,u,h/2,.046,2.717,h-.221)
    for(let k=0;k<4;k++){
      if(i===1&&!k&&Math.abs(u-L*.5)<11)continue
      const y=h*(k+.54)/4
      panes(w,u,y,.075,2.419,1.942,white,0x9ca6ad)
      w.rect(0xdee3e0,u,y+1.206,.073,2.391,.304)
    }
  }
}

// A long blue-and-white court, with a lower flat-roofed lobby on the
// north side. The curved sheet-metal roof meets a row of high windows.
function gym(w,e,i,h){
  const L=e.length,m=L*.5
  const side=i%2===0
  texture(w,L,h,0xd5dfe6,2)
  w.rect(blue,m,.922,.036,L,1.859)
  w.box(blue,m,h-.394,.093,L+.109,.654,.199)
  if(side){
    const start=i===0?L-17.02:0
    const n=10,span=(L-17.02)/n
    for(let j=0;j<n;j++){
      const u=(i===0?0:17.02)+span*(j+.5)
      glazing(w,u,4.772,.078,span-.52,2.12,3,white,0x9daeb6)
      w.rect(0xc3cdd5,u-span/2+.116,3.982,.065,.185,4.48)
    }
    w.rect(0xe3e6e5,start+8.51,2.109,.087,17.021,3.908)
    w.rect(blue,start+8.51,.849,.09,17.021,1.708)
    w.box(blue,start+8.51,3.963,.155,17.055,.279,.379)
    for(let j=0;j<5;j++){
      const u=start+(j+.5)*17.02/5
      if(clear(w.b,e,u,1.649))panes(w,u,2.134,.115,1.729,1.463)
    }
  }
  if(i!==1)return
  const rise=4.36,depth=69.57,segments=w.detail?22:12
  const curve=x=>h+rise*(1-(x/m-1)**2)
  for(let j=0;j<segments;j++){
    const a=L*j/segments,b=L*(j+1)/segments,y=curve(a),z=curve(b)
    w.batch.quad(0xb8c3ce,w.point(a,y,.099),w.point(b,z,.099),w.point(b,z,-depth),w.point(a,y,-depth))
    for(const v of [.099,-depth])w.batch.quad(0xeaeae4,w.point(a,h,v),w.point(b,h,v),w.point(b,z,v),w.point(a,y,v))
    if(w.detail){
      w.bar(blue,[a,y,.141],[b,z,.141],.085,4)
      w.bar(0xa2b4c5,[a,y,.084],[a,y,-depth],.032,4)
    }
  }
  for(const x of [3.122,8.514,L-8.514,L-3.122])panes(w,x,2.194,.127,2.171,1.568)
  glazing(w,m,5.736,.122,15.249,1.367,11,white)
}

// The two new shops use similar pale panels, charcoal aluminium, and
// vertical terra-cotta returns. The narrower front has continuous glass.
function market(w,e,i,h,small){
  const L=e.length,m=L*.5
  texture(w,L,h,pale,2)
  w.rect(steel,m,.234,.035,L,.481)
  w.box(0x656963,m,h-.045,.059,L+.121,.081,.204)
  if(w.detail){
    for(let a=.871;a<h;a+=.691)w.rect(0xafaead,m,a,.042,L,.018)
    for(let j=1;j<L/2;j++)w.rect(0xbdbdb5,j*2.01,h*.5,.042,.016,h-.1)
  }
  if(i===0){
    const n=small?8:11,pitch=L/n
    w.rect(0x394147,m,1.963,.051,L,3.819)
    for(let j=0;j<n;j++){
      const u=(j+.5)*pitch
      if(j===n-1||!small&&j%5===1){
        w.rect(0x925232,u,1.981,.101,pitch-.032,3.678)
        if(w.detail)for(let k=0;k<20;k++)w.rect(0x623d30,u,.258+k*.179,.119,pitch-.039,.024)
      }else if(clear(w.b,e,u,pitch*.45)){
        glazing(w,u,1.723,.086,pitch-.174,2.958,2,steel,0x737f83,10+j%3)
        w.rect(steel,u,1.472,.146,pitch-.063,.062)
      }
    }
  }else if(i===2){
    w.rect(0x828580,3.96,1.29,.052,2.034,2.487)
    if(w.detail)equipment(w,L-3.947,3.046,.058)
  }else if(i===3){
    w.rect(0xac653c,1.123,1.989,.051,2.034,3.347)
  }
}
export function semPublic(g,b,detail){
  const shell=b.semShell
  for(let i=0;i<b.p.length/2;i++){
    const e=edge(b.p,i),w=venueWall(g,b,detail,e)
    if(shell==='admin')offices(w,e,i,b.h)
    if(shell==='academy'||shell==='academyEntry')school(w,e,i,b.h,shell==='academyEntry')
    if(shell==='olympic')gym(w,e,i,b.h)
    if(shell==='market3'||shell==='market14')market(w,e,i,b.h,shell==='market14')
  }
  g.use('plain').horizontal(0xb1b2ac,b,b.h+.006)
  for(const d of b.doors)semEntry(g,d,detail)
}

export function semEntry(g,d,detail=true){
  const w=entryFrame(g,d,detail),k=d.semUnit,y=d.stairs?.height||0
  if(d.stairs)steps(w,0,d.stairs,k==='pyat16'||k==='admin'||k==='parcel3')
  if(k==='admin'){
    w.rect(0x9e867d,0,1.873,.159,3.071,3.697)
    doors(w,0,y,.178,1.352,2.165,0x594446,0x807d73)
    w.box(0x9a8f8c,0,3.242,.761,3.111,.31,1.647)
    if(!detail)return
    for(const [j,label] of ['Администрация','Мои документы','Участковый'].entries())
      caption(w,-1.23,2.63-j*.416,.208,.874,.328,label,'#703b39',signs[1])
    w.bar(steel,[-.93,3.373,.149],[-.93,5.204,1.57],.016)
    for(const [j,c] of [white,blue,red].entries())w.rect(c,-1.39,5.11-j*.18,1.574,.924,.181)
  }else if(d.id===925){
    doors(w,0,0,.146,1.347,2.225,0x544d4a)
    w.box(0xe3dfd3,0,2.51,.547,2.552,.189,1.233)
    if(detail)caption(w,0,2.821,.142,2.331,.49,'Сбербанк','#28814a',signs[0])
  }else if(k==='academy'||k==='olympic'){
    const halls=k==='olympic',u=halls?2.185:2.35
    for(const s of pair)glazing(w,s*1.637,y+1.194,.172,1.06,2.331,1,white,0xaab6b8)
    doors(w,0,y,.211,2.12,2.315,white,0xa9bbc0)
    w.box(halls?blue:pale,0,2.784,.68,u*2.1,.445,1.444)
    w.box(white,0,3.242,.741,u*2,.64,1.314)
    if(detail){
      caption(w,0,3.225,1.419,u*1.786,.512,halls?'Олимпийский':'Училище олимпийского резерва',
        halls?'#285b9d':'#f1f0eb',halls?'#ffffff':'#ab342c')
      w.rect(0x7d2229,-2.564,1.926,.216,.634,.512)
      caption(w,-2.564,1.928,.255,.565,.18,halls?'08–21':'09–17','#91322f','#f3d9ae')
    }
  }else if(k==='market3'||k==='market14'||k==='simple'){
    const cafe=k==='simple'
    w.rect(cafe?0xa64c2e:0x454947,0,1.713,.126,3.468,3.356)
    doors(w,0,y,.17,2.328,2.419,cafe?white:steel)
    w.box(cafe?0x2d3536:0xb6292d,0,3.603,.164,4.833,.888,.282)
    if(!detail)return
    caption(w,0,3.59,.334,4.368,.704,cafe?'ПРОСТАЯ ЕДА':'МАГНИТ',cafe?'#2d3536':'#b52931',cafe?'#bef2b0':signs[0])
    if(cafe)w.ring(0xf39829,-2.003,3.597,.358,.213)
  }else if(k==='pyat16'){
    w.rect(0xb8b1a1,0,2.227,.312,4.737,3.717)
    doors(w,0,y,.384,2.298,2.169,white)
    for(const s of pair)glazing(w,s*1.739,1.977,.385,1.035,2.069,1,white)
    w.box(0x318647,0,3.56,.489,5.277,.792,.342)
    caption(w,.196,3.56,.69,4.207,.564,'Пятёрочка','#267736',signs[0])
    w.ring(white,-2.123,3.576,.676,.353)
    w.ring(0xb93c36,-2.123,3.576,.687,.292)
  }else if(k==='parcel3'){
    w.rect(0xb69b87,0,1.887,.131,2.931,3.633)
    doors(w,0,y,.17,1.091,2.037,0x65402d,0x857663,1)
    w.box(0x286140,0,y+2.446,.728,2.272,.623,1.447)
    caption(w,0,y+2.449,1.486,2.136,.439,'Сайт покупок','#265e3d','#fffbdc')
  }
}
