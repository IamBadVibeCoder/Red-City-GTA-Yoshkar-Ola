import {residenceSeed} from './home-lights.js'
import {venueWall,flank,caption,doors,steps} from './venue-parts.js'
import {panel} from './retail-base.js'
import {face,sash,soffitLamp} from './academic-base.js'

const iron=0x323234,glass=0x91a6aa,ash=0x6d6964,pale=0xe6e1d3,rust=0x714338,
  cream=0xe1c697,blue=0x243b80,stone=0xb9afa1,gray=0x898482,orange=0xe9631e
const turns=[-1,1]
function board(w,title,x,y,z,width,height,bg,ink='#fff'){
  w.box(iron,x,y,z-.043,width+.024,height+.021,.08)
  if(w.detail)caption(w,x,y,z+.009,width,height,title,bg,ink)
  else w.rect(parseInt(bg.slice(1),16),x,y,z,width,height)
}

function rails(w,u,p,sign,color=iron,from=.078){
  const x=u+sign*p.half,y=p.height
  for(const h of [.455,.906]){
    if(from<p.start)w.bar(color,[x,h+y,from],[x,h+y,p.start],.023)
    w.bar(color,[x,h+y,p.start],[x,h,p.depth],.023)
  }
  for(const z of [from,p.start,p.depth-.055]){
    if(z===from&&p.start-from<.08)continue
    const base=z>p.start?0:y
    w.cylinder(color,x,base,z,.023,.91,.023,5)
  }
}

function ramp(w,u,q,r,color){
  const side=flank(w,u-q.half,.728,Math.PI/2),{depth:L,height:h,half:a}=r
  const p=(x,z,y=0)=>side.point(x,h*(1-z/L)+y,z)
  side.batch.quad(gray,p(-a,0),p(a,0),p(a,L),p(-a,L))
  for(const s of turns){
    const x=s*a
    side.batch.quad(color,p(x,0),p(x,L),p(x,L,-.103),p(x,0,-.103))
    if(!w.detail)continue
    for(let i=0;i<6;i++){
      const z=L*i/5
      side.cylinder(color,x,-.011,z,.022,h*(1-i/5)+.899,.022,5)
    }
    for(const y of [.102,.46,.881])side.bar(color,[x,h+y,0],[x,y,L],.022)
  }
}

function cycleStand(w,u){
  for(let i=0;i<4;i++){
    const x=u+4.26+1.436*i
    for(const k of turns)w.bar(orange,[x+k*.344,.011,.697],[x+k*.344,.352,.697],.035)
    for(let j=0;j<7;j++){
      const p=a=>[x+Math.cos(a)*.344,.352+Math.sin(a)*.437,.697]
      w.bar(orange,p(j*Math.PI/7),p((j+1)*Math.PI/7),.035)
    }
  }
  // The bike and its wheel spokes share the metal batch with the second hoop.
  const x=u+5.9,z=.813
  for(const k of turns){
    w.ring(iron,x+.537*k,.357,z,.361,.316,18)
    w.ring(0x9ca1a1,x+.537*k,.357,z,.316,.305,18)
    for(let i=0;i<7;i++){
      const a=i*Math.PI/3.5
      w.bar(ash,[x+k*.537,.357,z],[x+k*.537+.313*Math.cos(a),.358+.313*Math.sin(a),z],.006,3)
    }
  }
  const cr=[x-.063,.331,z],seat=[x-.186,.794,z],head=[x+.382,.749,z]
  for(const [a,b] of [[cr,seat],[head,seat],[head,cr],[seat,[x-.533,.356,z]],
    [cr,[x-.533,.356,z]],[head,[x+.539,.356,z]],[head,[x+.301,.972,z]]])w.bar(0x56352a,a,b,.023)
  w.bar(iron,seat,[x-.201,.94,z],.021)
  w.bar(iron,[x+.301,.972,z-.271],[x+.301,.972,z+.271],.019)
  w.box(iron,x-.201,.952,z,.244,.056,.153)
}

function windowRun(w,a,b,n){
  const step=(b-a)/n
  for(let i=0;i<n;i++){
    const x=a+step*(i+.5)
    panel(w,21+(i%2)*8,x,1.816,.072,step-.024,2.095,i%3===0?0xc2d0d4:0xd9e1d9)
    w.rect(iron,x-step/2,1.844,.106,.064,2.207)
    if(w.detail)w.rect(0xa6b8bf,x-step/2+.033,1.844,.115,.012,2.184)
  }
  w.rect(iron,(a+b)/2,2.618,.132,b-a,.061)
  w.rect(iron,(a+b)/2,.761,.105,b-a,.083)
}

function pizzeria(w,a,b,door){
  const u=(a+b)*.5,width=b-a,wood=0x614539
  w.box(iron,u,1.8,0,width,3.6,.083)
  w.box(0x8c817b,u,.348,.079,width,.712,.214)
  if(w.detail){
    const n=Math.ceil(width/.788)
    for(let i=0;i<n;i++)w.rect(0x625754,a+i*width/n,.35,.193,.018,.701)
    w.rect(0x736962,u,.193,.195,width,.019)
  }
  w.box(wood,u,3.244,.113,width,.787,.299)
  for(const y of [2.841,3.633])w.box(iron,u,y,.121,width+.04,.057,.342)
  if(w.detail)for(let i=1;i<6;i++)w.rect(0x402c24,u,2.841+i*.13,.271,width,.021)
  if(!door){
    windowRun(w,a,b,6)
    board(w,'ПИЦЦЕРИЯ',u,3.245,.309,4.216,.526,'#634738')
    return
  }
  const p=door.stairs,x=door.sverdlova51.u
  windowRun(w,a,x-.957,6)
  windowRun(w,x+.957,b,7)
  doors(w,x,p.height,.094,1.914,2.084,iron,glass)
  for(const delta of [-.242,.242])w.ring(0xe4b326,x+delta,2.126,.18,.062,0,9)
  board(w,'ДОДО ПИЦЦА',x,3.243,.322,4.208,.556,'#634738')
  for(const e of [a+2.982,b-3.601])board(w,'ПИЦЦЕРИЯ',e,3.228,.322,3.617,.469,'#634738')
  // Orange medallion and white pan pictogram, drawn in the façade batch.
  w.ring(orange,x-2.552,3.245,.321,.374,0,18)
  w.ring(pale,x-2.552,3.245,.339,.245,.21,16)
  for(const k of turns)w.ring(pale,x-2.549+.088*k,3.244-.091*k,.347,.042,0,7)
  steps(w,x,p,false)
  ramp(w,x,p,door.ramp51,iron)
  if(!w.detail)return
  rails(w,x,p,1)
  rails(w,x,p,-1,iron,p.start)
  cycleStand(w,x)
  for(const dx of [-5.056,4.543]){
    w.rect(orange,x+dx,1.617,.134,.595,.814)
    w.ring(pale,x+dx,1.667,.144,.247,0,12)
    w.ring(0xe4a051,x+dx,1.667,.155,.187,0,12)
    for(let i=0;i<6;i++)w.ring(0x9a3e26,x+dx+.124*Math.sin(i),1.667+.111*Math.cos(i),.165,.033,0,6)
  }
  for(let i=0;i<6;i++)soffitLamp(w,a+(i+.5)*width/6,2.809,.193,.482,.149)
}

function storefront(w,end){
  const left=w.b.doors.find(d=>d.sverdlova51?.key==='passage')
  const right=w.b.doors.find(d=>d.sverdlova51?.key==='tasty')
  const a=left.sverdlova51.u,b=right.sverdlova51.u,x=(a+b)*.5,mid=end*.5
  w.box(cream,mid,1.721,.012,end,3.443,.117)
  w.rect(0x8c352c,mid,.188,.087,end,.376)
  for(const c of [2.17,5.334,7.672,14.431]){
    const width=c<6?2.75:c<10?1.569:2.196
    sash(w,c,2.262,.093,width,.861,c|0,0xb6c1be,true)
  }
  if(w.detail){
    for(let i=1;i<19;i++)w.rect(0xb39c80,i*end/19,1.704,.092,.019,2.665)
    for(let j=0;j<4;j++)w.rect(0xb39c80,mid,.867+j*.706,.093,end,.017)
  }
  w.box(pale,mid,3.261,.147,end,.707,.358)
  w.box(iron,mid,2.91,.191,end,.048,.442)
  board(w,'АПТЕКА',2.219,3.271,.398,3.473,.598,'#f8f2de','#a51725')
  board(w,'МАКСАВИТ',5.04,3.255,.397,1.928,.384,'#a32a30')
  board(w,'ЭМГУДО',7.432,3.265,.397,2.64,.518,'#f8f2de','#a51725')
  board(w,'TASTY TOWN',x,3.251,.388,2.894,.48,'#292929')
  board(w,'ВЕТЕРИНАРНАЯ АПТЕКА',14.583,3.273,.391,4.509,.403,'#f8f2de','#932536')
  const p=left.stairs
  w.box(ash,x,2.893,.912,5.592,.048,1.841)
  board(w,'ЗВЕНИГОВСКИЙ',x-.471,2.684,.285,2.823,.313,'#5d2821','#f5d69c')
  board(w,'АТЕЛЬЕ',x+2.176,2.246,.292,1.155,.298,'#f3e8cd','#982732')
  for(const u of [a,b])doors(w,u,p.height,.171,1.292,1.721,pale,glass,1)
  steps(w,x,{...p,half:p.half*2},false)
  ramp(w,a,p,left.ramp51,rust)
  if(!w.detail)return
  rails(w,a,p,-1,rust,p.start)
  rails(w,b,p,1,rust)
  for(const sign of turns)w.bar(rust,[x+sign*2.444,.692,1.321],[x+sign*2.444,2.881,1.321],.021)
  for(const k of turns)soffitLamp(w,x+k*.969,2.866,.949,.691,.195)
}

function tower(w,e,d){
  const p=d.stairs,u=(d.x-e.x)*e.nz-(d.z-e.z)*e.nx,april=d.sverdlova51.key==='april'
  if(april){
    const x=w.len-5.144
    w.box(0xe2ded0,x,1.68,.083,10.288,3.321,.384)
    w.rect(0xc28683,x,.371,.282,10.288,.742)
    for(const sign of turns){
      sash(w,u+sign*2.797,1.98,.308,1.481,1.401,3)
      if(w.detail)for(let j=-4;j<=4;j++)w.rect(gray,u+sign*2.797+j*.165,1.991,.354,.019,1.395)
    }
    doors(w,u,p.height,.323,1.724,2.03,ash,glass)
    w.box(blue,x,3.341,.267,10.361,.611,.601)
    board(w,'АПТЕКА     АПРЕЛЬ',x,3.341,.618,6.615,.499,'#223b91')
    for(const z of [.633,.639])w.rect(0xb52e8a,x+.198,3.356,z,z===.633?.415:.155,z===.633?.155:.415)
  }else{
    w.box(iron,u,2.167,.137,1.267,2.151,.231)
    w.rect(0x493326,u,2.139,.264,1.117,2.001)
    w.box(0xc0864a,u-.42,2.21,.294,.033,.326,.044)
    board(w,'РЕМОНТ ОБУВИ',u+.184,3.319,.282,1.975,.416,'#244586')
    w.bar(0xb58836,[u-5.393,2.979,.173],[w.len,2.979,.173],.033)
  }
  const color=april?0x9a9993:rust
  for(const sign of turns){
    const flight=sign===1?p:d.reverse51
    if(!flight){
      w.box(ash,u-p.start/2,p.height-.045,p.shift,p.start,.092,p.half*2)
      if(w.detail)for(const y of [.403,.891]){
        w.bar(color,[u-p.start,p.height+y,p.shift+p.half],[u,p.height+y,p.shift+p.half],.025)
        w.bar(color,[u-p.start,p.height+y,p.shift+p.half],[u-p.start,p.height+y,p.shift-p.half],.025)
      }
      continue
    }
    const side=flank(w,u,p.shift,-sign*Math.PI/2)
    side.box(ash,0,p.height-.043,p.start*.5,p.half*2,.087,p.start)
    const stride=(p.depth-p.start)/p.count
    for(let i=0;i<p.count;i++)side.box(color,0,p.height*(1-i/p.count)-.028,p.start+stride*(i+.5),p.half*2,.057,stride+.007)
    for(const k of turns)side.bar(color,[k*p.half,p.height-.075,p.start],[k*p.half,-.024,p.depth],.05)
    if(w.detail)rails(side,0,p,sign,color,0)
  }
  for(const sign of turns)w.cylinder(color,u+sign*.739,0,p.shift+p.half-.09,.041,p.height)
}

function studios(w,d){
  const {key,u}=d.sverdlova51,p=d.stairs
  const ozon=key==='ozon',english=key==='english',c=ozon?pale:english?gray:rust
  w.box(0x766c62,u,1.537,.092,1.621,3.082,.175)
  w.box(0x4a4b46,u,p.height+1.044,.188,1.02,2.093,.14)
  w.box(0xcbb693,u+.379,p.height+1.03,.276,.049,.189,.029)
  const width=english?2.654:3.26
  w.box(pale,u,3.171,.593,width,.524,1.196)
  for(const s of turns)w.cylinder(c,u+s*.835,p.height,1.082,.035,3.122-p.height)
  if(ozon)board(w,'OZON',u,3.188,1.261,1.789,.446,'#fcf8f2','#093c89')
  else if(english)board(w,'АНГЛИЙСКИЙ ЯЗЫК',u,3.176,1.261,2.613,.362,'#143e84')
  else board(w,'ГозПоддержка',u,3.184,1.261,2.479,.38,'#f6efe0','#872826')
  steps(w,u,p,false,c)
  if(w.detail)for(const s of turns)rails(w,u,p,s,c)
}

export function sverdlovaBands(b,i){
  if(b.id===228&&i===3)return [[20.9,28.718],[57.68,60.46]]
  if(b.id===30188){
    if(!i)return [[8.9,19.5]]
    if(i===1)return [[0,5.904],[16.924,20.47]]
  }
}

export function sverdlovaFacade(g,b,e,i,detail){
  const w=venueWall(g,b,detail,e)
  w.len=e.length
  if(b.id===30188&&b.levels===1){
    if(!i)pizzeria(w,0,w.len)
    else if(i===6){
      storefront(w,16.952)
      pizzeria(w,16.952,w.len,b.doors.find(d=>d.sverdlova51?.key==='dodo'))
    }else{
      face(w,cream,w.len/2,1.8,0,w.len,3.6,2)
      w.box(ash,w.len/2,3.51,.018,w.len,.136,.178)
    }
    return true
  }
  if(b.id===30188&&b.levels===9&&i===4){
    glazedTower(w)
    return true
  }
  if(b.id===228&&!i){
    const h=b.h/5
    for(let j=0;j<5;j++){
      face(w,j?0xf9cf86:0xf0af42,w.len*.5,(j+.5)*h,0,w.len,h+.002,1,.938)
      for(const s of [-1,1])punched(w,w.len*.5+s*2.174,(j+.634)*h,.036,1.194,1.317,s,j)
    }
    w.rect(0x593a30,w.len*.5,.249,.046,w.len,.502)
    return true
  }
  if(b.id===228&&i===3){
    // Only the two neighbouring bays under the parcel point and co-op
    // are painted ochre. The classroom at the east corner is pale brick.
    for(let j=0;j<4;j++)face(w,0xf5c05b,18.271+j*4.204,1.996,.023,4.211,2.968,0,.92)
    w.rect(0x624437,24.577,.238,.027,16.827,.482)
    w.box(0x735644,24.577,3.407,.077,16.92,.109,.186)
  }
  if(b.id===30188&&i===1){
    w.box(pale,2.886,1.627,.095,5.772,3.254,.386)
    w.rect(0xc28683,2.886,.371,.311,5.772,.742)
    w.box(blue,2.886,3.341,.267,5.774,.611,.601)
    board(w,'АПТЕКА   АПРЕЛЬ',2.91,3.342,.624,4.823,.458,'#223b91')
    sash(w,3.719,1.927,.313,1.28,1.407,4)
  }
  for(const d of b.doors)if(d.sverdlova51?.i===i){
    if(b.id===228)studios(w,d)
    else if(b.id===30188)tower(w,e,d)
  }
  return false
}

// A five-axis face looking over the low annex. The two projecting stacks
// flank the central kitchen window. The same apartment retains its light
// schedule while its frame and sill are simplified at distance.
function punched(w,u,y,z,width,height,j,k){
  const seed=residenceSeed(w.b.id,w.b.id===228?0:4,j,k),frame=seed%5===1?0xbaa898:pale
  const n=width>2.914?5:2
  w.rect(frame,u,y,z,width+.102,height+.099)
  face(w,seed%3===0?0xc1b8ad:0xc2cacf,u,y,z+.018,width,height,20+seed%10,.893,seed)
  if(!w.detail)return
  for(let i=1;i<n;i++)w.rect(frame,u+width*(i/n-.5),y,z+.041,.047,height+.021)
  if(n>2||seed%4===0)w.rect(frame,u,y+height*.228,z+.044,width,.043)
  w.box(frame,u,y-height*.5-.043,z+.044,width+.173,.065,.141)
}
function glazedTower(w){
  const span=w.len,h=w.b.h,pitch=(h-.327)/9
  for(let k=0;k<9;k++){
    const y=.327+k*pitch
    for(let i=0;i<5;i++){
      const u=span*((i+.5)/5)
      face(w,0xffd489,u,y+pitch*.5,0,span/5+.002,pitch+.001,1,.97)
      if(!k)continue
      if(i%2===0)punched(w,u,y+1.619,.041,1.396,1.452,i,k)
      else{
        const tone=[0xc3ac96,0x985139,0xe8dac1,0x89796d,0xbc8e67,0x706459][(k+i*2)%6]
        w.box(tone,u,y+.607,.582,3.396,.926,1.178)
        w.box(ash,u,y+.106,.591,3.46,.103,1.286)
        w.box(0x5a5756,u,y+1.982,.588,3.375,1.809,1.144)
        punched(w,u,y+1.971,1.164,3.297,1.649,i,k)
        w.box(stone,u,y+2.931,.602,3.449,.134,1.258)
        if(w.detail)for(let l=0;l<4;l++)w.rect(0x80695d,u,y+.259+.186*l,1.176,3.35,.032)
      }
    }
  }
  w.rect(ash,span*.5,.169,0,span,.341)
  if(w.detail)for(const [x,k] of [[6.05,2],[9.034,1],[9.383,6],[17.893,4]]){
    const y=k*pitch+.713
    w.box(0xdacdb9,x,y,.297,.742,.499,.534)
    w.ring(0x675e51,x-.104,y,.579,.211,0,10)
    for(let s=-2;s<=2;s++)w.rect(stone,x-.104,y+.082*s,.593,.414,.021)
  }
}
