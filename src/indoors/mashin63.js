import {displayCase,glass,trays} from './food-cases.js'
import {display,desk} from './retail-fixtures.js'
import {plaque,monitor} from './hardware-desk.js'
import {booth} from './care-booth.js'
import {shelfRows} from './food-merchandise.js'
import {text,css} from './press.js'
import {aisleStop} from './food-supermarket-front.js'
import {localMenu} from './refreshment.js'

const pi=Math.PI,both=[-1,1],white=0xf5f2e8,charcoal=0x323336,steel=0x959c9b
function staffDoor(f,u,color,label){
  f.box(white,u,1.139,.046,1.242,2.273,.076)
  f.box(0x988e87,u,1.106,.094,1.059,2.198,.034)
  f.box(0xe5e2d9,u,1.109,.117,1.021,2.167,.026)
  f.box(steel,u+.362,1.003,.161,.161,.021,.054)
  plaque(f,u,1.631,.159,.776,.173,label,color)
}

export function unitReception63(r){
  const {kit:k,width:w,depth:d,height:h,zCounter:z,profile:p}=r
  const wine=p.accent,bench=p.bench
  const back=display(r,0,-d/2)
  back.box(wine,0,h*.5,.014,w-.082,h-.035,.039)
  for(const s of both){
    staffDoor(back,s*3.574,wine,s<0?'КАБИНЕТ 1':'КАБИНЕТ 2')
    const u=s*1.57
    back.box(0x85335f,u,1.693,.064,1.812,1.317,.059)
    for(let i=0;i<5;i++){
      const y=2.113-i*.214
      back.box(white,u-.458,y,.103,.621,.038,.014)
      back.box(white,u+.528,y,.103,.436,.041,.014)
    }
    const f=display(r,s*(w/2-.022),-.078,-pi/2*s)
    f.box(wine,-s*4.782,h/2,.017,3.456,h-.044,.036)
    staffDoor(f,s*2.559,wine,s===-1?'ПРИЁМНАЯ':'КОРИДОР')
    staffDoor(f,-s*3.623,wine,s===1?'ТЕРАПЕВТ':'КАБИНЕТ 3')
    plaque(f,-s*1.788,1.766,.054,.763,.224,'ПРИЁМ  →',wine)
    f.box(white,-s*2.526,1.608,.055,.504,.642,.026)
    for(let j=0;j<9;j++)f.box(0xc8b7b2,-s*2.526,1.834-j*.051,.083,.392,.009,.011)
    f.box(0xc3b7b1,0,.079,.036,d-.299,.145,.041)
  }
  const left=display(r,-w/2+.198,.313,pi/2)
  left.box(0x463d3a,0,.171,.29,3.187,.34,.546)
  for(let i=-2;i<=2;i++){
    const u=i*.646
    left.box(bench,u,.396,.311,.639,.158,.674)
    left.box(bench,u,.727,.049,.639,.647,.136,0,0,-.074)
    left.box(0x612b2c,u,.351,.647,.629,.053,.019)
    if(i===2||i===-1){
      const [x,,a]=left.point(u,.46,.401)
      ;(r.waiting??=[]).push({x,z:a,yaw:pi/2,variant:i===2?12:19,seated:.476,phase:i*2.327,speed:0})
    }
  }
  left.block(0,.348,3.246,.798)
  for(const s of both){
    left.box(0x19181a,s*.917,2.417,.025,1.312,.752,.126)
    left.box(0x242325,s*.917,2.413,.098,1.249,.664,.019)
  }
  plaque(left,0,1.334,.049,2.216,.143,'←  ГАРДЕРОБ      •      РЕГИСТРАТУРА  →',wine)
  const counter=display(r,0,z)
  counter.box(0xe0d4c8,0,.516,0,4.244,1.029,.892)
  counter.box(white,0,1.067,0,4.321,.082,.935)
  counter.box(0x88796b,0,.064,.444,4.224,.117,.045)
  for(const s of both){
    const x=s*1.455
    counter.box(white,x,.662,.413,1.122,.536,.091)
    for(const j of [0,1])counter.box(0xb9ac9c,x,.741-j*.194,.468,1.021,.096,.043)
    monitor(counter,x*.66,1.11,-.121)
  }
  counter.block(0,.03,4.37,.987)
  plaque(counter,0,.647,.467,1.425,.346,'РЕГИСТРАТУРА',wine)
  const hall=display(r,0,z+1.754)
  hall.box(wine,0,2.716,0,3.318,.524,.072)
  for(const s of both)hall.rod(steel,s*1.352,(h+2.956)/2,0,.016,h-2.956,.016)
  plaque(hall,0,2.716,.049,3.264,.471,'ПОЛИКЛИНИКА   ·   МСЧ № 1',wine,'←   КАБИНЕТЫ      ↑   РЕГИСТРАТУРА')
  booth(r)
}

function panorama(f){
  // The snack bar has one multi-panel cityscape opposite the seats.
  for(let i=-2;i<=2;i++){
    const u=i*.396,H=1.301-Math.abs(i)*.152
    f.box(0x4a4240,u,1.729,.052,.372,H,.054)
    f.label('city-nocturne'+i,104,245,(g,w,h)=>{
      const shade=g.createLinearGradient(0,0,0,h)
      shade.addColorStop(0,'#1c2a43');shade.addColorStop(.55,'#ac6150');shade.addColorStop(1,'#2a2336')
      g.fillStyle=shade;g.fillRect(0,0,w,h)
      g.fillStyle='#ffeca0'
      if(!i){g.beginPath();g.arc(w*.63,h*.352,11,0,pi*2);g.fill()}
      for(let j=0;j<8;j++){
        const a=(i+2)*8+j,roof=h*(.313+.296*Math.abs(Math.sin(a*1.376)))
        g.fillStyle='#252324';g.fillRect(j*13,roof,14,h-roof)
        for(let l=0;l<12;l++){
          g.fillStyle=(j+l)%3?'#dda861':'#c56431'
          g.fillRect(j*13+2,roof+4+l*11,5,4)
        }
      }
      g.fillStyle='#efaa4e';g.fillRect(0,h*.827,104,2)
    },u,1.729,.083,.371,H-.005,false)
  }
}

export function tandyr63(r){
  const {kit:k,width:w,depth:d,zCounter:z}=r
  const f=display(r,-w/2,.382,pi/2)
  f.box(charcoal,0,1.047,.417,3.42,.067,.748)
  for(const s of both)f.box(charcoal,1.47*s,.516,.613,.052,1.035,.051)
  for(let j=0;j<3;j++){
    const u=(j-1)*.911
    f.rod(0x212224,u,.716,.903,.393,.065,.393)
    f.box(0x28272a,u,.912,1.041,.367,.386,.034)
    for(const s of both)for(const a of both)f.rod(charcoal,u+s*.138,.343,.906+a*.135,.031,.684,.031)
    f.rod(white,u+.131,1.145,.256,.068,.134,.068)
    f.rod(steel,u+.131,1.219,.256,.065,.024,.065)
  }
  f.block(0,.553,3.516,1.141)
  const wall=display(r,w/2,-.223,-pi/2)
  if(r.tenant.saturn64==='fast')priceList64(wall,r)
  else panorama(wall)
  desk(r,0x443938,charcoal,2.565)
  const rear=display(r,0,-d/2+.116)
  staffDoor(rear,-1.829,0x7d463c,'КУХНЯ')
  rear.box(steel,.381,1.147,.071,1.654,1.979,.085)
  for(let i=0;i<4;i++)rear.box(0xac5734,.294,1.181+i*.219,.131,1.316,.171,.04)
  rear.rod(steel,.43,1.069,.287,.042,1.877,.042)
  for(let i=0;i<19;i++)rear.rod([0x82421d,0xc37845,0xa86642][i%3],.43,.684+.067*i,.298,.205+i*.011,.071,.226+i*.008)
  rear.box(steel,.423,.498,.227,1.364,.135,.524)
  rear.block(.397,.207,1.427,.515)
  if(r.tenant.saturn64==='fast')plaque(rear,.136,2.498,.307,2.477,.418,'ШАУРМА ХАУС',0x272622,'ШАУРМА    •    ФРИ')
  else plaque(rear,.136,2.498,.307,2.477,.418,'ТАНДЫР ХАУС',0x56372e,'ШАУРМА    •    ВЫПЕЧКА')
  const fridge=display(r,w/2-.132,-d/2+.829,-pi/2)
  shelfRows(fridge,1.211,['cola','water','juice','cola'],{cold:true,doors:true,frame:charcoal,height:2.144})
  fridge.block(0,.264,1.288,.612)
  for(let j=0;j<2;j++){
    k.box(white,.535+j*.324,1.039,z+.137,.274,.037,.254)
    k.rod(0xe5b774,.531+j*.324,1.132,z+.137,.146,.26,.146,0,pi/2)
  }
}

const claret=0x7b2230,wood=0xc4aa86
const nuts=[0xecc88a,0x663425,0xf48236,0xa47345,0x96673c,0x51241d,0xce7d38]
function spiceWall(f,W,title,seed){
  const n=Math.floor(W/.449),pitch=W/n
  f.box(wood,0,1.209,.173,W,2.39,.36)
  for(let i=0;i<n;i++){
    const u=pitch*(i+.5-n*.5)
    f.box(0x967451,u,1.644,.364,pitch-.027,1.681,.019)
    for(let j=0;j<4;j++){
      const c=nuts[(j*3+i+seed)%7],y=.879+j*.393
      f.box(wood,u,y,.382,pitch-.009,.039,.266)
      f.rod(c,u,y+.176,.396,.216,.281,.216)
      f.rod(steel,u,y+.334,.396,.222,.047,.222)
      f.box(white,u,y+.168,.504,.139,.084,.013)
      f.box(0x705349,u,y+.182,.517,.077,.022,.014)
    }
  }
  f.box(claret,0,2.675,.231,W,.461,.156)
  plaque(f,0,2.653,.331,W-.072,.318,title,claret)
  f.block(0,.262,W,.565)
}

function looseNuts(f,w,n){
  f.box(wood,0,.468,0,w,.924,.829)
  f.box(0x6f553d,0,.073,.054,w,.132,.789)
  for(let j=0;j<2;j++)for(let i=0;i<n;i++){
    const pitch=w/n,x=pitch*(i+.5-n/2),z=(j-.5)*.381,c=nuts[(i+j*3)%7]
    f.box(0x9e9b91,x,.962,z,pitch-.013,.114,.368)
    f.box(c,x,1.02,z,pitch-.041,.064,.344)
    for(let a=0;a<5;a++)for(let b=0;b<3;b++)
      f.box(b===1&&a%2?0xc47830:c,x+pitch*.247*(b-1),1.064,z+(a-2)*.061,.068,.044,.055,a*.762)
    if(j){
      f.box(white,x,1.041,.384,pitch*.536,.098,.014)
      f.box(0x443831,x,1.046,.393,pitch*.237,.021,.014)
    }
  }
  f.block(0,0,w,.891)
}
function basket(f,u,y,v,i){
  f.flare(0xbf7a3d,u,y+.098,v,.372,.197,.372,0,0,pi)
  for(let q=0;q<8;q++){
    const a=pi*.25*q
    f.ball(nuts[(q+2*i)%7],u+Math.sin(a)*.138,y+.203,v+Math.cos(a)*.139,.109,.123,.114)
  }
  f.box(claret,u,y+.22,v+.078,.078,.37,.09)
  for(const s of both){
    f.box(0xbc7c35,u+s*.107,y+.342,v,.027,.41,.026,0,s*.508)
    f.ball(0xb41f33,u+s*.055,y+.391,v+.047,.121,.092,.064)
  }
}
export function almonds63(r){
  const {width:w,depth:d,zCounter:z}=r
  const back=display(r,0,-d/2+.085)
  spiceWall(display(r,w*.5-.093,0,-pi/2),d-.408,'ОРЕХИ     •     СПЕЦИИ     •     СУХОФРУКТЫ',3)
  spiceWall(display(r,-1.855,-d/2+.085),2.334,'СЛАДОСТИ',0)
  spiceWall(display(r,1.855,-d/2+.085),2.334,'ЧАЙ',1)
  const bulk=r.tenant.saturn64==='nuts',panel=bulk?0x523518:claret
  if(bulk)bulkShelves64(r)
  back.box(panel,0,1.446,.126,1.345,2.871,.227)
  back.label('almonds',244,209,(g,W,H)=>{
    g.fillStyle=css(panel);g.fillRect(0,0,W,H)
    for(const s of both)for(let i=0;i<3;i++){
      g.strokeStyle=i===1?'#e592a2':'#f9d4db';g.lineWidth=5
      g.beginPath();g.ellipse(W/2+s*29,68+i*8,30-i*4,11,-s*(.621-i*.401),0,pi*2);g.stroke()
    }
    text(g,r.tenant.name,W*.5,139,W-17,'bold 35px serif',white)
    text(g,'ОРЕХИ И СЛАДОСТИ',W*.5,173,W-18,'16px Arial',white)
  },0,1.894,.253,1.306,1.196,false)
  desk(r,wood,0xdbc2a1,2.712)
  const f=display(r,0,z)
  basket(f,.652,1.018,0,1)
  basket(f,1.066,1.018,0,6)
  looseNuts(display(r,1.936,z),1.09,3)
  looseNuts(display(r,2.066,.819,-pi/2),4.017,10)
  if(!bulk){
    const island=display(r,-w/2+.112,.322,pi/2)
    shelfRows(island,4.225,['nuts','candy','cookies','nuts','candy'],{frame:wood,trim:claret,labels:true})
    island.block(0,.263,4.241,.639)
  }
  const items=localMenu({room:r,tenant:r.tenant})
  const sections=[...new Set(items.map(item=>item.section))]
  aisleStop(r,1.011,.471,'Орехи и сухофрукты',sections)
}

// High windows over an open soft-drink shelf and bottled beer. The ice chest
// has two sliding panes and a much lower profile than the lit fish counter.
export function seafood63(r){
  const {kit:k,width:w,depth:d,zCounter:z}=r
  const rear=-d/2,blue=0x294679
  const len=2.174
  displayCase(r,-.813-len/2,z,len,0,'fish',0x973528)
  const x=1.773,span=1.943
  k.box(white,x,.323,z,span,.636,.868)
  k.box(0x454451,x,.078,z,span,.123,.87)
  k.box(blue,x,.628,z,span,.073,.887)
  trays(r,x,.664,z,span-.065,'fish',1)
  for(const s of both){
    k.box(white,x+s*(span/2-.021),.757,z,.047,.438,.864)
    k.box(blue,x+s*(span/2-.022),1.004,z,.065,.066,.921)
    k.box(white,x,.759,z+s*.404,span-.031,.44,.066)
    k.box(blue,x,1.008,z+s*.411,span,.085,.094)
  }
  for(const u of [-.5,0,.5])k.box(blue,x+span*u,1.027,z,.039,.037,.811)
  for(const s of both){
    const U=x+s*span*.25,W=span*.25-.015
    glass(r,[[U-W,1.015,z-.402],[U+W,1.015,z-.402],[U+W,1.015,z+.402],[U-W,1.015,z+.402]])
  }
  r.block(x,z,span+.052,.939)
  const f=display(r,0,rear+.049)
  staffDoor(f,-1.471,blue,'СЛУЖЕБНОЕ')
  for(const u of [-.248,2.185]){
    f.lamp(0xbccedc,u,2.851,.036,1.928,.706,.041)
    for(const a of [-1,0,1])f.box(white,u+.958*a,2.851,.069,.056,.754,.071)
    for(const s of both)f.box(white,u,2.851+s*.357,.071,2.004,.053,.073)
  }
  shelfRows(display(r,1.477,rear+.117),3.657,['water','lager','dark','cans','juice','cola'],
    {height:2.178,labels:true,frame:0xf0f0eb,trim:steel,back:.382})
  r.block(1.477,rear+.291,3.664,.574)
  shelfRows(display(r,-2.698,rear+.105),1.108,['tub','tub','cans','tub','tub'],
    {height:2.123,labels:true,cold:true,doors:true,frame:charcoal,trim:charcoal,back:.399})
  r.block(-2.698,rear+.306,1.139,.621)
  for(const s of both){
    const f=display(r,s*(w/2-.109),1.441,-s*pi/2)
    shelfRows(f,1.712,s<0?['tub','cans','cans','cans','tub']:['water','lager','dark','cola'],
      {height:1.923,labels:true,cold:s<0,frame:steel,trim:0x9b4539,back:.42})
    f.block(0,.271,1.745,.603)
  }
}

// A full wall of lit, divided bins along the left side in the shop in Medvedevo.
function bulkShelves64(r){
  const f=display(r,-r.width/2+.064,0,pi/2),L=r.depth-1.855
  const body=0xc8a27a,metal=0x342c28
  f.box(body,0,.457,.252,L,.887,.5)
  f.box(0xdcbf89,0,1.829,.054,L,1.942,.095)
  for(let i=0;i<5;i++)f.box(metal,L*(i/4-.5),1.812,.543,.031,1.934,.035)
  for(let i=0;i<4;i++){
    const u=L*(i/4-.375)
    f.box(0x926b52,u,.456,.501,.022,.782,.022)
    f.rod(metal,u+.124,.733,.516,.046,.057,.046)
  }
  for(let y=.945,j=0;j<4;j++,y+=.388){
    f.box(metal,0,y,.294,L,.035,.555)
    f.lamp(0xffe6aa,0,y-.027,.462,L-.066,.018,.036)
    for(let i=0;i<16;i++){
      const x=L*((i+.5)/16-.5),span=L/16
      f.box(nuts[(i+2*j)%nuts.length],x,y+.109,.287,span-.02,.176,.402)
      f.box(0xe9dbc5,x,y+.094,.5,span-.017,.053,.011)
      f.box(0xfffcd3,x,y+.04,.565,.174,.075,.014)
      f.box(metal,x,y+.041,.575,.069,.021,.011)
    }
  }
  f.block(0,.293,L,.596)
}

function priceList64(f,r){
  const menu=localMenu({room:r,tenant:r.tenant}),yellow=0xffdb72
  const bySection=[...new Set(menu.map(o=>o.section))]
  f.box(0x76513a,0,1.825,.047,3.546,1.819,.083)
  f.label('shauma64',759,379,(g,W,H)=>{
    g.fillStyle='#18202a';g.fillRect(0,0,W,H)
    text(g,'ШАУРМА ХАУС',W*.5,36,W-19,'bold 38px Georgia',yellow)
    for(let i=0;i<bySection.length;i++){
      const section=bySection[i],items=menu.filter(o=>o.section===section)
      const x=21+(i%2)*372,y=i<2?81:256
      text(g,section.toUpperCase(),x,y,338,'bold 21px Arial',yellow,'left')
      for(const [j,item] of items.entries()){
        const v=y+24+j*21
        text(g,item.title,x,v,265,'18px Arial',white,'left')
        text(g,item.price+' ₽',x+335,v,65,'bold 18px Arial',yellow,'right')
      }
    }
  },0,1.825,.095,3.466,1.735)
}
