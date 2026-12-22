import {torgExterior} from './torg58.js'
import {services,serviceDoor} from './household56.js'
import {planet,zelen,lenta} from './retail-west.js'
import {Wall} from './masonry.js'
import {white,stone,graphite,trim,cyan,blue,grey,lights,iron,byDoor,
  apron,plane,panel,detail,label,stock,glass,surround,ledge,entrance,body} from './retail-base.js'

function mosaic(w,x,y,d,width,h,n){
  const step=width/n
  for(let i=0;i<n;i++)
    panel(w,32+(i%4),x+(i+.5)*step-width*.5,y,d,step+.016,h,i%3?0xe2f3df:0xf4ffec)
}
function essenLetters(w,u,y,d,scale=1){
  // Separate freestanding roof letters and their steel support frame.
  const strokes={
    'Э':[[0,.86,.27,1],[.27,1,.75,1],[.75,1,.96,.77],[.96,.77,.96,.244],
      [.96,.244,.72,0],[.72,0,.23,0],[.23,0,0,.149],[.28,.512,.96,.512]],
    'С':[[.9,.881,.69,1],[.69,1,.262,1],[.262,1,.039,.791],[.039,.791,.039,.213],
      [.039,.213,.248,0],[.248,0,.68,0],[.68,0,.92,.162]],
    'Е':[[.89,0,.046,0],[.046,0,.046,1],[.046,1,.89,1],[.046,.511,.826,.511]],
    'Н':[[.045,0,.045,1],[.89,0,.89,1],[.045,.501,.89,.501]]
  }
  const text='ЭССЕН'
  w.box(iron,u,y-.22,d,12.747*scale,.138,.139)
  for(let i=0;i<text.length;i++){
    const x=u+(i-2.4)*2.517*scale
    w.box(iron,x+.766*scale,y+.714,d-.195,.077,2.216*scale,.069)
    for(const [a,b,c,t] of strokes[text[i]])
      w.bar(0xdc342b,[x+a*1.937*scale,y+2.526*b*scale,d],[x+c*1.937*scale,y+2.526*t*scale,d],.227*scale,5)
  }
}
function portal(w,u,width,h,d){
  const l=u-width*.5,r=u+width*.5
  glass(w,u,.099,width,3.54,h-2.799,Math.ceil(width/2.871),0xa8bdd8)
  stock(w,u,.114,width,.228,3.55,-1)
  w.box(blue,u,4.75,.287,width,2.015,.616)
  w.box(0x143a5e,u,3.676,.379,width,.179,.83)
  w.box(cyan,u-1.773,(h-2.441)*.5,.394,.791,h-2.441,.777)
  ledge(w,u,d+.21,width,11.319,0x597581)
  w.box(0x337365,u,h-1.413,d*.5,width,3.126,d)
  mosaic(w,u,h-1.419,d+.017,width,3.17,Math.ceil(width/4.919))
  for(const [x,side] of [[l,-1],[r,1]]){
    const wide=side===-1?4.636:1.889
    const center=x+.5*wide*side
    w.box(0x356d65,center,(h+.097)*.5,.173,wide,h+.1,.361)
    mosaic(w,center,h*.5,.363,wide,h,1)
    w.box(0x28746c,center,h-1.457,d*.5,wide,3.175,d)
    mosaic(w,center,h-1.458,d+.021,wide,3.174,1)
  }
  essenLetters(w,u,h+.413,.291)
  if(w.detail){
    for(let i=0;i<7;i++){
      const x=u+width*(i-3)/7.75
      w.box(graphite,x,h-.049,d*.5,.114,.201,d+.29)
      w.box(lights,x,h-.196,d-.081,.255,.077,.263)
    }
  }
}
function essen(g,b,detail){
  const h=b.h
  for(let i=0;i<b.p.length/2;i++){
    const w=plane(g,b,i,detail),L=w.width
    body(w,h,i>17&&i<44?5:3)
    if(i===15){
      const center=-9.014
      stock(w,0,.076,L,.254,3.61,-1)
      glass(w,0,.047,L,5.613,10.223,Math.ceil(L/3.727))
      portal(w,center,41.41,h,1.821)
      for(const [u,t,bg] of [[23.34,'Спортмастер','#165597'],[34.79,'СИН','#a32f26'],[-37.654,'М.Видео','#c22529']]){
        label(w,u,u<0?12.967:11.86,u<0?.589:.241,u<0?5.532:10.092,1.472,t,bg,true)
      }
      for(let j=0;j<4;j++){
        const X=center-24.96-1.797*j
        const height=[10.627,11.821,9.844,10.624][j]
        w.box(white,X,height*.5,.314,1.352,height,.312)
        panel(w,56+j,X,height*.5,.479,1.167,height-.679)
      }
    }else if(i===7){
      stock(w,0,.088,L,.14,3.551,-1)
      glass(w,0,.09,L,5.284,h-1.146,7)
      w.box(blue,0,4.368,1.412,L,1.402,3.014)
      w.box(0x376a61,0,h-1.604,1.259,L,2.629,2.596)
      mosaic(w,0,h-1.573,2.586+.026,L,2.625,4)
      essenLetters(w,0,h+.277,.331,.938)
    }else if([1,5,9,13,14,43].includes(i)){
      w.rect(0xba5535,0,h*.5,.041,L,3.244)
      w.rect(0x5b412f,0,h*.5+1.655,.061,L,.166)
      if(L>20){
        glass(w,0,.075,L*.86,3.891,5.371,Math.ceil(L/3.255),0x6d899a)
        if(i===1||i===13)label(w,0,9.689,.171,15,2.16,i===1?'М.Видео':'Перекрёсток',i===1?'#af2828':'#307a4b',true)
      }
    }else if(i===3||i===11){
      glass(w,0,.131,L,3.648,h-1.157,5)
      w.box(0x134566,0,3.829,.077,L,.488,.375)
    }else if(i===19||i===42||i===44){
      const n=Math.floor(L/6.63)
      for(let j=0;j<n;j++){
        const x=L*((j+.5)/n-.5)
        panel(w,36,x,2.118,.07,4.207,4.236)
        detail&&w.rect(iron,x,.526,.108,4.207,.128)
        surround(w,trim,x,.094,4.251,4.418,0)
      }
    }
  }
  const east=plane(g,b,7,detail)
  east.box(0x6b787b,23.587,h+.733,-41.37,182.664,1.569,57.865)
  if(detail){
    for(let i=0;i<10;i++)east.box(0xc3c2b9,12.932+i*8.404,h+2.037,-35.829,5.02,1.092,3.188)
  }
}

function marketArch(w,x,width,h){
  const base=h-2.671,r=width*.43
  glass(w,x,.116,width*.88,4.372,base,3,0xe2f3ff)
  w.ring(0x728da1,x,base,.125,r,0,13,0,Math.PI,1.472/r)
  w.ring(trim,x,base,.174,r+.267,r,13,0,Math.PI,1.482/r)
  for(const k of [-1,1])detail(w,iron,x+k*width*.145,base-.967,.142,.043,4.296)
  detail(w,iron,x,base+.073,.16,width*.879,.051)
  w.box(stone,x,4.112,.294,width*.882,.648,.664)
  w.box(trim,x,4.453,.355,width*.898,.109,.723)
}
function market(g,b,detail){
  const h=b.h
  for(let i=0;i<4;i++){
    const w=plane(g,b,i,detail),L=w.width
    body(w,h,0)
    stock(w,0,.081,L,.146,3.469,-1)
    const n=i%2?8:9,step=L/n
    for(let j=0;j<n;j++){
      const x=(j+.5)*step-L*.5
      if(i!==2||Math.abs(x)>1.42*step)marketArch(w,x,step,h)
      for(const k of [-1,1]){
        const u=x+k*(step*.5-.624)
        if(i===2&&Math.abs(u)<step*1.436)continue
        const near=byDoor(w,x+k*step*.5,2.94)
        const y=near?3.705:0,high=11.882-y
        w.box(0x566367,x+k*step*.5,y+high*.5,.224,.468,high,.429)
        if(detail){
          w.cylinder(0xdcd9ce,u,y+.133,.244,.202,9.416-y,.169,8)
          w.cylinder(0xc9d1cc,u,9.518,.244,.227,.332,.143,7)
        }
      }
    }
    if(i===2){
      const width=step*2.867
      const base=4.112
      glass(w,0,.337,width,base,h-.913,10)
      w.box(grey,0,h+.254,-1.386,width+1.31,1.327,4.229)
      for(let j=0;j<10;j++)w.box(trim,width*(j-4.5)/10,h-.761,.457,.172,.434,.367)
      ledge(w,0,1.886,width+1.184,3.689,trim)
      w.box(white,0,4.012,.916,width+1.146,.52,1.836)
      w.box(trim,0,4.265,1.052,width+1.237,.107,1.938)
      panel(w,40,0,12.09,.748,15.731,1.655)
      for(const k of [-1,1])w.cylinder(white,7.344*k,h+.31,0,.036,4.278,.036,5)
      for(const k of [-1,1]){
        const u=7.344*k+1.267
        w.rect(white,u,h+3.487,.056,2.514,1.345)
        for(let j=0;j<4;j++)w.rect([0x328451,0x67a942,0xe8a429,0xd9902d][j],u+(j%2-.5)*.546,
          h+3.728-(j>>1)*.528,.075,.506,.483)
      }
      label(w,25.61,4.102,.693,7.14,.718,'Бургер Кинг','#a33524')
    }else if(i===1){
      panel(w,40,17.114,7.73,.468,11.972,1.356)
      label(w,16.79,4.157,.799,6.17,.648,'Мука и фартук','#89553a')
    }
  }
}

function trade(g,b,detail){
  for(let i=0;i<b.p.length/2;i++){
    const w=plane(g,b,i,detail),L=w.width
    const h=i>=3&&i<=5?9.3:b.h
    body(w,h,2)
    if(L<5)continue
    stock(w,0,.074,L,.047,3.55,i===6?4:7)
    const n=Math.max(2,Math.round(L/3.369))
    glass(w,0,.048,L,4.729,6.097,n,0xa4a3ab)
    if(i===5||i===6){
      w.box(0xa6a7a4,0,6.162,.317,L,.395,.714)
      w.box(white,0,4.628,.256,L,.263,.645)
      ledge(w,0,1.548,L,3.712,0x646e6d)
      w.rect(graphite,0,4.119,.174,L,.662)
      for(let j=0;j<n;j+=3){
        const x=L*(j/n-.5)
        if(!byDoor(w,x))w.box(0xd2cbbc,x,1.846,.091,.294,3.692,.448)
      }
    }
    if(i===6){
      panel(w,42,18.066,7.372,.038,16.319,1.569)
      for(const [x,t,color,len] of [[-36.424,'М.Видео','#c52b27',12.357],[-23.74,'Галамарт','#ce651e',11.183],
        [-13.155,'585 Золотой','#913625',7.225],[4.83,'Лэтуаль','#162b52',11.94],[32.929,'МТС','#c42e29',6.82]])
        label(w,x,4.081,.202,len,.613,t,color)
    }
  }
  for(const p of b.parts||[]){
    if(p.h<=b.h)continue
    g.use('plain').horizontal(0x858580,p,p.h)
    for(let i=0;i<p.p.length/2;i++){
      const w=plane(g,p,i,detail)
      w.rect(0xa4a69e,0,(p.h+b.h)*.5,0,w.width,p.h-b.h)
      w.box(0x89857e,0,p.h-.045,.068,w.width,.109,.212)
    }
  }
}

export function shoppingCenter(g,b,detail){
  if(!b.retailCentre)return false
  if(b.torg58)return torgExterior(g,b,detail)
  const build={forum,essen,market,trade,planet,zelen,lenta,services}[b.retailCentre]
  if(!build)return false
  if(!['zelen','services'].includes(b.retailCentre))g.use('plain').horizontal(0x898985,b,b.h)
  build(g,b,detail)
  apron(g,b,detail)
  if(detail){
    for(const d of b.doors)if(!d.extra||d.retailEntry){
      if(b.retailCentre==='services'&&serviceDoor(g,d))continue
      entrance(g,d,b.retailCentre==='forum'||b.retailCentre==='essen'&&d.mapped)
    }
    for(const d of b.porches){
      if(b.doors.some(v=>Math.hypot(v.x-d.x,v.z-d.z)<2.091))continue
      entrance(g,d,true)
    }
    if(b.addr){
      const d=b.doors[0],w=new Wall(g.use('details'),d.x,d.z,Math.atan2(-d.nx,d.nz))
      w.g=g;w.detail=true
      label(w,-2.16,2.185,.311,.742,.426,b.addr.split(', ').at(-1),'#234c7a')
    }
  }
  return true
}

// A rounded three-storey street frontage with two coloured window bands,
// a brise-soleil at the entrance and five freestanding letters.
function forum(g,b,detail){
  const crown=0xe23232,ochre=0xc99c39
  const gray=0x9ca5aa,sky=0x4a80a8
  const h=b.h
  for(let i=0;i<b.p.length/2;i++){
    const w=plane(g,b,i,detail),L=w.width
    const curved=i>=25||i<=1
    const top=h
    body(w,top,[14,15,16,17].includes(i)?5:2)
    if(!curved){
      if(L>5.34){
        const n=Math.max(2,Math.round(L/4.179))
        glass(w,0,.074,L-.456,4.632,6.869,n,0xace3fa)
        glass(w,0,.071,L-.456,8.448,10.374,n,0xe2cca9)
        stock(w,0,.083,L-.335,.356,3.546,-1)
        w.box(gray,0,top-.074,.146,L,.144,.364)
        if(i===5||i===23){
          w.box(blue,0,3.895,.393,L,.668,1.127)
          if(i===5){
            const stores=[['МТС','#c21827'],['Спортмастер','#165287'],['Slavia','#803146'],['Модис','#295580']]
            for(const [j,[text,bg]] of stores.entries()){
              label(w,-18+j*11.571,7.625,.094,6.292,.985,text,bg,true)
            }
          }
        }
      }
      continue
    }
    const n=Math.max(1,Math.ceil(L/1.696))
    stock(w,0,.068,L-.05,.275,3.149,i%2?1:4)
    for(const [start,end,col] of [[4.377,6.925,sky],[8.574,10.797,ochre]]){
      glass(w,0,.082,L,start,end,n,0xb5c6e4)
      w.box(col,0,start-.146,.142,L+.063,.294,.541)
      w.box(col,0,end+.199,.151,L+.068,.397,.551)
    }
    w.box(blue,0,3.64,.52,L+.36,1.002,1.275)
    w.box(gray,0,3.144,.517,L+.413,.096,1.378)
    w.box(0x536e87,0,1.578,.143,L,.089,.286)
    w.box(0x65727c,0,h-.106,.113,L+.134,.211,.356)
    if(i%2===1){
      w.box(gray,-L*.5,top*.5,.221,.365,top+.444,.505)
      if(!byDoor(w,-L*.5,1.786))w.box(sky,-L*.5,1.831,.272,.698,3.666,.818)
    }
    if(i<28||i>32)continue
    const y=h+1.481
    const stroke=(x,a,j,b)=>w.bar(crown,[x,y+a,.046],[j,y+b,.046],.152,5)
    w.box(iron,0,h+.945,-.148,.082,2.51,.091)
    w.box(iron,0,h+.473,-.174,L+.03,.062,.059)
    if(i===28||i===29){
      w.ring(crown,0,y,.034,i===28?.948:1.021,i===28?.663:.713,detail?14:8,0,Math.PI*2,i===28?.785:.974)
      if(i===28)stroke(0,-1.066,0,1.066)
    }else if(i===30){
      stroke(-.608,-.993,-.608,.892)
      for(const d of [0,.894])stroke(-.613,d,.191,d)
      w.ring(crown,.189,y+.447,.043,.592,.31,8,-Math.PI/2,Math.PI/2,.987)
    }else if(i===31){
      stroke(-.821,.96,.04,-.137)
      stroke(.787,.974,-.517,-.93)
      stroke(-.51,-.916,-.894,-.881)
    }else{
      for(const k of [-1,1]){
        stroke(k*1.126,-.918,k*.984,.892)
        stroke(k*.984,.892,0,-.418)
      }
    }
  }
  const front=plane(g,b,30,detail)
  front.box(0x265581,0,3.643,1.211,4.829,.988,.33)
  label(front,0,3.655,1.389,4.083,.698,'Форум','#255381',true)
  front.cylinder(iron,0,h,-5.284,.086,4.076,.042,6)
  front.cylinder(0x938e86,0,h+2.335,-5.284,.169,1.234,.169,6)
  front.box(iron,0,h+.853,-3.874,2.176,1.812,1.548)
}
