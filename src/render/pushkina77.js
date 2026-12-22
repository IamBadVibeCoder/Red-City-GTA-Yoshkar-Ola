import {edge} from '../geo/blocks.js'
import {Wall} from './masonry.js'
import {course} from './grade-bands52.js'
import {caption,venueWall,steps,doors,glint} from './venue-parts.js'
import {residenceSeed} from './home-lights.js'

const ivory=0xefe9dc,chrome=0xc6c5b9,red=0xd1281e,cream=0xe0b56d,brick=0xb65a3e,concrete=0xada99e

// The two lower stairwells face one another across the access aisle.
// Rear gables have no side windows. Their red and grey pilasters and
// the basement vents are visible from Stroitelnaya.
export function pushkinHouse77(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const L=e.length,H=b.h,A=b.party[i]||0,side=b.outerWall[i]
  const n=b.levels,storey=(H-1.024)/n
  course(face,w,1,cream,L,(H+A)*.5,0,H-A)
  for(let k=1;k<n;k++){
    const y=1.024+storey*k
    if(y>A)course(face,w,1,brick,L,y,.024,.299)
  }
  if(A)return
  course(face,w,1,brick,L,2.06,.026,2.227)
  course(face,w,7,0xa29986,L,.489,.048,1.044)
  if(L<4.17)return
  const rear=side===(b.id===13155?6:2)
  if(rear){
    for(const dir of [-1,1]){
      s.rect(brick,L*(.5+dir*.123),H*.5+.569,.065,1.11,H-.965)
      if(detail)s.box(0x997d5c,L*(.5+dir*.343),.732,.267,1.651,.144,.586)
    }
    face(w,1,0x948b82,L*.5,H*.5+.987,.074,L*.151,H-1.887)
    if(detail){
      s.cylinder(0xd0a444,.308,1.536,.186,.06,H-1.556,.06,7)
      s.bar(0xd0a444,[.308,3.713,.196],[L-.122,3.713,.196],.041)
    }
    return
  }
  const stairs=b.porches.filter(p=>p.i===side).map(p=>(p.x-e.x)*e.nz-(p.z-e.z)*e.nx)
  const count=Math.max(2,Math.round((L-.662)/3.03)),step=(L-.662)/count
  for(let j=0;j<count;j++){
    const x=.331+(j+.5)*step
    if(stairs.some(u=>Math.abs(u-x)<2.009))continue
    const balcony=stairs.length?j%5===3:j%4===0||j%4===1
    const width=balcony?step-.238:1.524,h=balcony?1.711:1.43
    if(balcony)s.box(cream,x,(H+1.068)/2,.341,step,H-1.021,.739)
    for(let k=0;k<n;k++){
      const y=H-(n-k-.566)*storey,d=balcony?.732:.082
      const seed=residenceSeed(b.id,side,j,k)
      if(balcony)s.rect(k?brick:0x9d4736,x,y-1.094,d-.013,step,.801)
      face(w,20+seed%9,0xebe5db,x,y,d,width,h,.97,seed)
      if(detail){
        if(balcony)for(const dir of [-1,1])s.rect(ivory,x+dir*width/5,y,d+.019,.046,h)
        s.box(ivory,x,y-h/2-.022,d,width+.134,.054,.142)
        if(k===0&&!balcony)s.rect(0x554f4a,x,.58,.066,.788,.324)
      }
    }
  }
  for(const x of stairs){
    face(w,1,brick,x,H*.5+.522,.04,3.277,H-1.044)
    for(let k=1;k<n;k++)face(w,24,0xf7ecdc,x,H-(n-k-.08)*storey,.077,1.73,1.452,.9,42)
    if(detail)s.cylinder(0xa6a6a4,x+1.426,.41,.178,.068,H-.431,.068,7)
  }
}

function fan(w,x,y){
  w.box(0xaca89e,x,y,.285,1.019,.72,.44)
  w.ring(0x5d5c56,x-.132,y,.529,.257,0,13)
  for(let i=-2;i<=2;i++)w.rect(0x888780,x-.132,y+.072*i,.547,.434,.022)
}

export function fiveWall77(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=venueWall(g,b,detail,e)
  const L=e.length,H=b.h
  course(face,w,6,0xc0b7a5,L,H*.5,0,H)
  if(i===4||i===3)return
  course(face,w,7,0x696257,L,.164,.03,.349)
  if(detail){
    for(let k=.571;k<L;k+=.568)s.rect(0xa49d90,k,H*.472,.013,.012,H*.892)
    for(let k=.603;k<H;k+=.568)s.rect(0xa79f92,L*.5,k,.013,L,.014)
  }
  if(i===0||i===1||i===5){
    s.box(red,L*.5,H-.383,.178,L+.351,.944,.395)
    s.box(0x902821,L*.5,H-.9,.116,L,.124,.284)
  }
  if(i===1){
    caption(s,8.483,H-.374,.394,5.363,.723,'⑤  Пятёрочка','#d5271a','#fff7e5')
    if(detail)for(const u of [7.634,10.252,12.898,15.612])
      glass(s,u,1.971,.078,1.683,1.755,0x718283)
  }
  if(i===5&&detail){
    for(const x of [L-3.747,L-2.418]){
      s.rect(ivory,x,2.553,.033,.589,.647)
      for(let j=0;j<6;j++)s.rect(0x8c867b,x,2.311+.093*j,.054,.516,.035)
    }
  }
  if(i===0){
    caption(s,L*.5+.811,H-.386,.394,6.617,.776,'Пятёрочка','#d5271a','#fff7e5')
    s.ring(ivory,L*.5-3.071,H-.371,.424,.609,0,30)
    s.ring(0xb11824,L*.5-3.071,H-.371,.428,.521,0,30)
    caption(s,L*.5-3.071,H-.369,.44,.605,.704,'5','#b91b20','#fffdf0')
    s.ring(0x589535,L*.5-2.833,H+.104,.462,.218,0,9,0,Math.PI*2,.43)
    if(detail){
      for(const x of [L-6.37,L-5.22])fan(s,x,H-1.463)
      for(const x of [4.51,7.23,9.97])s.rect(concrete,x,2.565,.046,.452,.339)
    }
  }
}

function glass(w,u,y,d,width,h,tint){
  w.rect(ivory,u,y,d,width,h)
  w.rect(0x576868,u,y,d+.015,width-.122,h-.122)
  if(w.detail)glint(w,u,y,d+.026,width-.13,h-.13,tint)
}

function fourLight(w,d){
  const cafe=d.pushkina77.key==='zebra',h=d.stairs.height
  steps(w,0,d.stairs,cafe,0xb7ab98,0x6a6561)
  const span=cafe?4.161:3.573
  w.box(cafe?0x918479:0xbdb099,0,1.912,.073,span+.637,3.846,.122)
  for(const dir of [-1,1]){
    glass(w,dir*(span*.25+.453),h+1.086,.16,span*.5-.874,2.235,0x9ba498)
    w.rect(ivory,dir*(span*.25+.453),h+.388,.259,span*.5-.865,.056)
    w.box(0xdccbaf,dir*(span*.5+.147),1.978,.216,.239,3.912,.415)
  }
  doors(w,0,h,.188,1.82,2.217,ivory,0x9ca5a1)
  glass(w,0,h+2.598,.161,span,.766,0x788783)
  w.box(0x9f907c,0,3.427,.582,span+.794,.224,1.182)
  if(cafe){
    w.box(0x423930,0,3.895,1.132,span+.731,1.001,.251)
    caption(w,.217,3.906,1.268,3.446,.676,'ZEBRA  Cafe','#423832','#f6f0e2')
    for(let j=0;j<4;j++)w.rect(ivory,-1.957+.114*j,3.856+.054*j,1.285,.056,.377)
  }else{
    caption(w,.014,3.464,1.217,3.203,.387,'Гарибальди','#472b1f','#fcf5e4')
    if(w.detail){
      w.rect(0x6b3930,1.346,1.052,.273,.723,.699)
      w.rect(0x6b3930,1.346,1.782,.273,.723,.598)
    }
  }
}

function pyat(w,d){
  steps(w,0,d.stairs,false)
  w.box(0x529332,0,1.578,.335,4.851,3.116,.723)
  for(const k of [-1,1])glass(w,k*1.677,1.411,.717,1.346,2.17,0x608392)
  doors(w,0,d.stairs.height,.735,1.985,2.233,ivory)
  glass(w,0,2.81,.715,4.586,.569,0x8c9b9d)
  w.box(0x69ac42,0,3.393,.563,5.201,.652,1.283)
}

function corner(w,d){
  const magnit=d.pushkina77.key==='magnit',h=d.stairs.height
  steps(w,0,d.stairs,magnit,0xb0aaa2,chrome)
  const radius=magnit?2.156:1.74
  for(const dir of [-1,1]){
    const x=dir*(radius*.5+.501)
    glass(w,x,h+1.114,.131,radius-.904,2.273,0x8e9da1)
    w.rect(ivory,x,h+.415,.229,radius-.904,.074)
    if(!magnit)w.box(0xe4dcc9,dir*(radius+.136),1.703,.531,.143,3.369,.143)
  }
  doors(w,0,h,.174,1.911,2.251,ivory,0x889da2)
  glass(w,0,h+2.527,.125,2*radius,.557,0x8b9897)
  const tone=magnit?0xd0291f:0x1e4a95
  w.box(tone,0,3.43,.347,magnit?6.205:5.63,.628,.714)
  caption(w,0,3.433,.719,magnit?4.644:3.989,.528,
    magnit?'М  МАГНИТ':'◈  ПЛЁС',magnit?'#cf281d':'#16499c','#fffefa')
}

function lermontovaFront(w,d){
  const ozon=d.lermontova77.key==='ozon',h=d.stairs.height
  steps(w,0,d.stairs,true,0xb7afa4,0x897969)
  const span=ozon?5.143:6.378
  w.box(0x9d804f,0,1.616,.156,span,3.239,.351)
  for(const sign of [-1,1]){
    glass(w,sign*(span*.25+.514),h+1.05,.364,span*.5-1.228,2.122,0x93a7a5)
    w.box(0x926b53,sign*(span*.5-.021),1.779,.262,.312,3.402,.602)
  }
  doors(w,0,h,.386,1.886,2.179,0x776453,0x828e86)
  const sign=(x,L,tone,bg,label)=>{
    w.box(tone,x,3.25,.592,L,.856,1.286)
    caption(w,x,3.25,1.244,L*.872,.572,label,bg,'#f8f6ea')
  }
  if(ozon)sign(0,span,0x136691,'#126890','OZON')
  else{
    sign(-.999,4.38,0x275666,'#235461','Я  МАРКЕТ')
    sign(2.191,1.996,0x23262b,'#23262b','Надо!')
  }
}

export function pushkinShops77(g,b,detail){
  for(const d of b.doors){
    if(d.lermontova77){
      lermontovaFront(venueWall(g,b,detail,{...d,angle:Math.atan2(-d.nx,d.nz)}),d)
      continue
    }
    if(!d.pushkina77)continue
    const w=venueWall(g,b,detail,{...d,angle:Math.atan2(-d.nx,d.nz)})
    const key=d.pushkina77.key
    if(key==='garibaldi'||key==='zebra')fourLight(w,d)
    else if(key==='five')pyat(w,d)
    else corner(w,d)
  }
  if(!b.sovietEast76)return
  const west=edge(b.p,9),w=venueWall(g,b,detail,west)
  w.box(red,14.962,3.433,.189,30.033,.523,.278)
  caption(w,16.627,3.422,.354,4.613,.462,'←  М  МАГНИТ','#cf281d','#fffefa')
  const e=edge(b.p,8),s=venueWall(g,b,detail,e)
  s.box(red,e.length*.5,3.433,.193,e.length,.523,.279)
}
