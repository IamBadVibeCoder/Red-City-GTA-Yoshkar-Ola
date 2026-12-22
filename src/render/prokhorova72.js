import {Wall} from './masonry.js'
import {course} from './grade-bands52.js'
import {caption,doors,steps,venueWall} from './venue-parts.js'
import {panel} from './retail-base.js'

const ivory=0xe6e1d8,iron=0x5d5a55,cream=0xe3be7e,brick=0xb96144
const tile=0xd6ac79,grey=0x989891,blue=0x2d5a97,steel=0x726651

function windowRow(w,u,y,width,h,n,d=.086,grille=false){
  w.rect(ivory,u,y,d,width,h)
  panel(w,8+Math.floor(u+20)%6,u,y,d+.014,width-.126,h-.133,0xacb9bc)
  for(let i=1;i<n;i++)w.rect(ivory,u+width*(i/n-.5),y,d+.041,.055,h)
  if(!w.detail)return
  w.box(0xbab5a8,u,y-h*.5,d+.049,width+.081,.045,.112)
  w.rect(ivory,u,y+h*.258,d+.037,width,.048)
  if(grille){
    const count=Math.floor(width/.18)
    for(let i=1;i<count;i++)w.rect(iron,u+width*(i/count-.5),y,d+.082,.019,h)
    w.rect(iron,u,y,d+.087,width,.018)
  }
}

function solid(w,u,y,d,width,c){
  w.box(0x342f2b,u,y+1.068,d,width+.16,2.146,.107)
  w.rect(c,u,y+1.033,d+.071,width,2.047)
  if(!w.detail)return
  w.rect(0x4c3a2a,u-.233*width,y+1.042,d+.079,.019,2.06)
  w.box(0x92867c,u-.143*width,y+1.06,d+.098,.027,.29,.037)
  w.rect(ivory,u+.138,y+1.539,d+.082,.21,.128)
}

function pharmacies(w,m,i,L,face){
  const {plus,vita}=w.g.world.sites.prokhorova72.gates
  course(face,m,1,cream,L,1.862,.012,3.722)
  course(face,m,7,grey,L,.249,.024,.52)
  w.box(blue,L*.5,3.568,.061,L,.245,.21)
  if(i===7){
    const x=L*.5
    w.arch(ivory,x,.413,.074,L-.55,3.241,.755)
    w.arch(0x515459,x,1.984,.095,L-.994,1.495,.624)
    w.rect(ivory,x,2.933,.123,L-1.026,.092)
    w.rect(ivory,x,2.63,.127,.072,1.506)
    if(w.detail)w.rect(0x926137,x,2.211,.141,L-.26,.418)
    return
  }
  if(i===8){
    for(let q=3.193;q<L-1.8;q+=4.476){
      if(w.b.doors.some(d=>Math.hypot(d.x-w.point(q,0)[0],d.z-w.point(q,0)[2])<3.41))continue
      windowRow(w,q,1.71,2.71,1.636,3)
    }
    return
  }
  if(i!==6)return
  const p=plus.prokhorova72.u,v=vita.prokhorova72.u
  for(const q of [16.474,18.818]){
    windowRow(w,q,1.745,1.695,1.451,2)
    w.rect(0xb9b4a1,q,1.462,.151,1.634,.823)
    if(w.detail)for(let k=-2;k<3;k++){
      const tx=q+k*.296
      for(const side of [-.149,.149])
        w.bar(iron,[tx,1.926,.164],[tx+side,2.42,.164],.011)
    }
  }
  w.box(blue,L*.5,3.226,.128,L,.573,.27)
  for(const q of [p,v])doors(w,q,0,.123,1.183,2.163,ivory,0x82979d,1)
  w.rect(0x154684,p-.971,1.403,.106,.689,2.061)
  w.rect(0x315eae,p+.946,1.694,.105,.414,1.049)
  caption(w,p,3.045,.305,4.876,.955,'АптекаПлюс ✚','#194ca2','#f6f7ed')
  w.rect(0xda4c1c,v-.749,3.021,.309,5.324,.968)
  caption(w,v-2.111,3.023,.318,2.411,.734,'АПТЕКА','#d84e1d','#fff6e2')
  caption(w,v+.704,3.023,.319,1.982,.793,'ВИТА','#d84e1d','#fff6e2')
  w.ring(0x20ae61,v-.551,3.002,.341,.338,.028,15)
  w.ring(ivory,v-.551,3.002,.349,.342,.305,15)
  if(w.detail){
    caption(w,20.037,3.898,.163,.909,.426,'31Б','#165fc6')
    caption(w,p,2.411,.147,1.549,.274,'8:00 – 21:00','#1d4b8d')
    for(const x of [p-1.18,v+1.697]){
      w.box(0xb8b4ad,x,2.491,.271,.713,.437,.425)
      w.ring(0x696963,x+.123,2.495,.494,.18,.051,12)
    }
  }
  for(const s of [-1,1]){
    const x=v+s*1.273
    w.bar(0xdc5826,[x,.517,.957],[x,.517,3.717],.043)
    w.bar(0xe86b29,[x,.171,.957],[x,.171,3.717],.044)
    for(const z of [.957,3.717])w.cylinder(0x9c7660,x,.006,z,.038,.532,.038,6)
    if(w.detail)w.box(0xe6752a,v+s*.842,1.164,.344,.202,1.919,.089)
  }
}

function market(w,m,i,L,face){
  const {green,home,bolts}=w.g.world.sites.prokhorova72.gates
  course(face,m,1,0xcac0a4,L,3.395,.009,6.807)
  course(face,m,7,0xecdbc9,L,1.779,.022,3.58)
  course(face,m,7,0xc59288,L,.233,.035,.475)
  if(i!==6)return
  const g=green.prokhorova72.u,h=home.prokhorova72.u,k=bolts.prokhorova72.u
  // Small brown facing tiles frame recessed showcases and the flower shop.
  for(const [x,width]of [[3.411,6.016],[18.646,17.92],[29.668,3.862],[36.125,2.411],[41.399,1.469]]){
    face(m,1,tile,x,2.104,.057,width,2.493)
    if(w.detail){
      const n=Math.floor(width/.387)
      for(let j=1;j<n;j++)w.rect(0xac8760,x+width*(j/n-.5),2.104,.068,.011,2.491)
      for(let j=1;j<7;j++)w.rect(0xac8760,x,.857+2.493*j/7,.07,width,.012)
    }
  }
  for(let j=0;j<14;j++)windowRow(w,1.547+j*3.017,5.269,2.636,1.704,3)
  for(const q of [3.99,11.148,14.738,18.4,22.07,25.74,29.153])
    windowRow(w,q,2.385,2.31,.943,2,.096,true)
  windowRow(w,40.953,1.951,1.841,1.789,2)
  w.box(0x416296,18.173,3.478,.295,34.872,.201,.784)
  steps(w,k,bolts.stairs,false)
  solid(w,k,bolts.stairs.height,.105,1.598,0x613a29)
  caption(w,k,3.045,.18,2.591,.589,'ЦЕНТР КРЕПЕЖА','#f3e567','#3a2c25')
  for(const side of [-1,1]){
    w.rect(0xe1cc63,k+side*1.067,1.701,.107,.394,1.99)
    if(w.detail)for(let j=0;j<10;j++)w.rect(0x79603b,k+side*1.067,.82+j*.184,.132,.264,.058)
  }
  for(const door of [green,home]){
    const u=door.prokhorova72.u,lawn=u===g,c=lawn?0x268341:0x264780
    steps(w,u,door.stairs,true)
    if(lawn)doors(w,u,door.stairs.height,.111,1.438,2.071,ivory,0x90a7a5)
    else solid(w,u,door.stairs.height,.107,1.297,0x22478e)
    for(const q of [-1.241,1.241])w.cylinder(lawn?c:0x994e34,u+q,0,1.961,.043,3.186,.042,6)
    w.box(0xc9c6b7,u,3.143,1.034,2.68,.176,2.067)
    w.box(c,u,3.305,2.011,2.68,.512,.127)
  }
  caption(w,g,3.318,2.097,2.501,.468,'ЗЕЛЁНЫЙ МИР','#378331')
  caption(w,h,3.318,2.097,2.612,.475,'НОВОСЁЛ','#204b9b')
  caption(w,40.867,3.037,.137,2.271,.551,'ЦВЕТЫ','#307e48','#ffe0d3')
}

function switchboard(w,m,i,L,face){
  if(i===w.b.attached69.i)return
  course(face,m,7,0xb7b4a9,L,1.844,.021,3.712)
  w.box(0x958f83,L*.5,3.627,.102,L,.104,.262)
  if(i!==0)return
  const u=w.g.world.sites.prokhorova72.gates.switch.prokhorova72.u
  w.box(0x63302c,u,1.518,.082,3.223,3.068,.151)
  w.rect(0x7f3b39,u-.772,1.493,.176,1.527,2.919)
  w.rect(0x844137,u+.759,1.493,.176,1.473,2.916)
  w.rect(ivory,u+.424,1.846,.196,.352,.108)
  for(const x of [15.731,18.502,20.64])windowRow(w,x,1.633,1.439,1.367,2,.105,true)
  if(w.detail){
    w.cylinder(0x9b4838,u+2.084,0,.265,.066,3.897,.065,7)
    w.cylinder(0x817e79,u+2.084,2.624,.337,.146,1.614,.147,8)
    w.bar(0x8e8d88,[u+2.084,2.775,.337],[u+2.517,2.775,.023],.149)
    for(const x of [u-3.928,u+3.717])w.box(0xc9c7bc,x,1.767,.087,.05,3.524,.043)
  }
  caption(w,u+.41,1.836,.202,.667,.14,'Электрощит','#e2dfd4','#473b35')
}

function arched(w,u,y,crown,small=false){
  const r=small?.387:.626,h=small?1.36:1.829,a=crown+.098
  const spring=y+h-r
  w.arch(0x71412f,u,y-.094,crown,2*r+.193,h+.186,r+.093)
  w.arch(0xc9c1ae,u,y-.031,crown+.015,2*r+.02,h+.043,r+.012)
  w.arch(0x4a5353,u,y,crown+.044,r*2-.094,h-.042,r-.046)
  w.rect(0xb7b8ac,u,spring,a,r*2,.063)
  w.rect(0xc3b9ab,u,y+(h-r)*.5,a,.059,h-r)
  w.box(iron,u,y-.063,a+.02,2*r+.169,.066,.215)
  if(!w.detail)return
  for(let k=0;k<11;k++)w.ring(k%2?0xa64c34:0xb45d40,u,spring,a,r+.187,r+.062,1,k*Math.PI/11,(k+1)*Math.PI/11-.012)
  if(!small){
    for(let k=-2;k<=2;k++)w.box(0x97442b,u+k*.197,y-.442,crown-.007,.079,.646,.13)
    if(y<2)for(let k=-4;k<=4;k++)w.rect(0x483e38,u+k*.119,y+.633,a+.045,.014,1.212)
  }
}

function parcelPorch(w,door){
  const u=door.prokhorova72.u,stairs=door.stairs
  const stone=0x9c9b8e
  steps(w,u,stairs,false,0xb7b3a5)
  w.rect(0x376c78,u,1.731,.073,3.793,2.489)
  solid(w,u,stairs.height,.172,1.365,0x542a24)
  for(const s of [-1,1]){
    w.box(stone,u+s*1.611,.672,.757,.202,1.366,1.478)
    w.box(0x998e81,u+s*1.611,1.379,.752,.218,.048,1.498)
  }
  w.box(0xbababb,u,3.052,1.058,3.821,.164,2.107)
  // The rounded section occupies the middle two thirds of the canopy.
  for(let k=0;k<14;k++){
    const a=2.292*(k/14-.5),b=a+2.292/14
    const l=u+1.592*Math.sin(a),r=u+1.592*Math.sin(b)
    const h=2.766+.866*Math.cos(a),t=2.766+.866*Math.cos(b)
    const p=(x,y,d)=>w.point(x,y,d)
    w.batch.quad(k%2?0xb1b1b2:0xbababc,p(l,3.129,2.086),p(r,3.129,2.086),p(r,t,2.086),p(l,h,2.086))
    w.batch.quad(0x767778,p(l,h,2.086),p(r,t,2.086),p(r,t,-.03),p(l,h,-.03))
    w.bar(iron,[l,h,2.09],[r,t,2.09],.029)
  }
  caption(w,u-4.25,3.177,.32,2.786,.733,'OZON','#273c9a')
  caption(w,u-4.217,3.823,.313,1.825,.411,'Прохорова 41','#284071')
  caption(w,u,9.122,.284,3.877,.584,'АРАНЕУС','#81412e')
  if(w.detail){
    caption(w,u+1.105,2.313,.133,.658,.218,'SIGVA','#e1e4dc','#173556')
    caption(w,u-.997,2.473,.133,.465,.271,'OZON','#1846bc')
    caption(w,u-.997,2.156,.136,.452,.247,'WB','#9824b7')
    w.rect(0xb4a69e,u,3.382,2.114,.919,.241)
    for(const z of [.378,.918,1.335])for(const x of [-1.711,1.711])
      w.box(0x827668,u+x,1.037,z,.013,.585,.018)
  }
}

function office(w,m,i,L,face){
  const end=i===0||i===2,H=w.b.h
  course(face,m,0,brick,L,H*.5,.014,H)
  course(face,m,7,0x937763,L,.201,.026,.419)
  if(!end){
    for(const x of [3.119,12.715,20.56,28.735]){
      face(m,0,0xad5036,x,4.708,.054,.525,9.382)
      if(w.detail)w.box(0x863e2e,x,4.777,.077,.151,9.519,.132)
    }
  }
  // The two broad brick pilasters support the narrow upper arcade.
  const shift=end?(i===2?5.093:8.691):0
  if(end){
    face(m,0,brick,shift,H*.5,.089,4.927,H)
    for(const x of [shift-2.459,shift+2.459])w.box(0x9f4f3a,x,H*.5,.067,.095,H,.137)
  }
  for(const y of [6.821,7.049,9.585])w.box(0x8c412f,L*.5,y,.105,L,.085,.202)
  if(w.detail){
    const n=Math.floor(L/.463)
    for(let k=0;k<n;k++)w.box(0xae543a,L*(k+.5)/n,6.943,.16,.185,.194,.134)
  }
  const slots=end?[shift-1.024,shift+1.024]:[4.831,7.476,10.218,15.224,17.861,22.276,24.78,27.115]
  for(const x of slots){
    for(const y of [.931,4.166])arched(w,x,y,end?.148:.082)
    arched(w,x,7.61,end?.148:.082,true)
  }
  if(!end){
    for(const y of [4.996,8.231])windowRow(w,1.58,y,2.175,1.486,3)
    windowRow(w,31.307,4.902,2.549,1.806,3)
    if(i===1)parcelPorch(w,w.g.world.sites.prokhorova72.gates.parcel)
    if(w.detail){
      const x=12.947
      w.cylinder(steel,x,.115,.189,.06,9.601,.054,7)
      for(const u of [3.794,13.787,28.34]){
        w.box(0xc8c6b8,u,6.372,.238,.706,.441,.438)
        w.ring(0x7d7a72,u-.079,6.41,.462,.153,.026,10)
      }
    }
  }else if(i===2){
    caption(w,1.403,3.108,.133,1.833,.312,'ул. Прохорова 41','#20365d')
    w.box(0x957367,1.374,2.818,.159,2.024,.118,.374)
  }
}

function college(w,m,i,L,face){
  const b=w.b
  if(b.id===19552){
    // Weathered upper concrete band over the single-storey pharmacy roof.
    course(face,m,7,0x97918a,L,3.416,.007,6.866)
    w.box(0x776b5e,L*.5,6.745,.022,L,.109,.089)
    if(i===2){
      for(const x of [3.106,9.206,15.123])w.rect(0x595450,x,4.282,.067,1.12,.502)
      if(w.detail)for(const y of [5.738,6.436])w.rect(0x7d7771,L*.5,y,.074,L,.047)
    }
    return
  }
  if(b.id===19554){
    course(face,m,7,0xd1c4a8,L,1.855,.011,3.728)
    if(i===4){
      w.box(0xc8bc9e,4.447,3.176,.715,8.786,.865,1.443)
      caption(w,4.128,3.153,1.453,7.595,.681,'ВЫСШИЙ КОЛЛЕДЖ ПГТУ «ПОЛИТЕХНИК»','#d0c4aa','#4a3834')
    }
    return
  }
  for(let k=0;k<4;k++){
    const y=k*3.25
    if(i===2&&k<2)continue
    course(face,m,7,k?0xc7bba3:0xe0d5c4,L,y+1.625,.008,3.269)
    if(i===0||i===2){
      for(let j=0;j<5;j++)windowRow(w,1.667+3.208*j,y+1.67,2.751,1.745,3)
      continue
    }
    const cut=i===3?8.145:L-8.145
    face(m,0,0xd07146,cut,y+1.625,.116,3.926,3.255)
    windowRow(w,cut,y+1.149,.881,.447,3,.178)
    for(let j=0;j<27;j++){
      const u=(j+.5)*L/27
      if(Math.abs(u-cut)<3.017||i===3&&!k&&u<37.103)continue
      if(!k&&i===1&&Math.abs(u-61.618)<2.978)continue
      windowRow(w,u,y+1.635,2.747,1.852,3)
      if(j%2===0&&Math.abs(u+1.55-cut)>2.49)
        face(m,0,0xbf7051,u+1.597,y+1.666,.062,.386,1.917)
    }
  }
  w.box(0x806956,L*.5,12.919,.064,L,.151,.157)
}

export function prokhorovaWall72(g,b,e,i,detail,face){
  const fn=b.college72?college:b.id===10585?pharmacies:b.id===19555?market:b.id===11778?office:switchboard
  const m=new Wall(g.use('district'),e.x,e.z,e.angle)
  fn(venueWall(g,b,detail,e),m,i,e.length,face)
}
