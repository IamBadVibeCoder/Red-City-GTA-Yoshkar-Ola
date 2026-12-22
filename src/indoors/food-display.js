import {chalk} from './food-print.js'

export const steel=0x9ca5a5,oak=0xba8655,nut=0x653d27,black=0x242527,ivory=0xffefd7,brass=0xc58b42
const crust=[0xe99d3d,0xc17b35,0xdb8f3f,0xeeae53,0xb66a31]
const foliage=[0x3f703e,0x598845,0x7d9e50]

export function register(k,x,y,z){
  k.box(black,x,y+.027,z,.33,.054,.24)
  k.box(steel,x,y+.132,z,.069,.17,.074)
  k.box(black,x,y+.275,z,.356,.226,.041,0,0,-.18)
  k.lamp(0x7fd9bb,x,y+.256,z+.033,.21,.046,.006)
  k.box(black,x+.26,y+.05,z+.19,.11,.08,.173,0,0,-.15)
  k.lamp(0x679aae,x+.26,y+.101,z+.161,.088,.012,.06)
  for(let i=0;i<3;i++)k.box([0x53b087,0xc0ad67,0xd95144][i],x+.23+i*.03,y+.093,z+.24,.021,.009,.023)
}

export function espresso(k,x,y,z,accent){
  k.box(black,x,y+.263,z,.58,.526,.394)
  k.box(steel,x,y+.392,z+.202,.545,.216,.041)
  k.box(steel,x,y+.049,z+.127,.577,.069,.42)
  for(const s of [-1,1]){
    k.rod(black,x+s*.125,y+.281,z+.237,.089,.059,.089)
    k.rod(black,x+s*.125,y+.26,z+.303,.032,.15,.032,0,0,1.57)
    k.lamp(0x9deea7,x+s*.125,y+.419,z+.227,.071,.019,.01)
    k.flare(ivory,x+s*.125,y+.142,z+.24,.123,.119,.123,0,Math.PI)
    for(let i=0;i<4;i++)k.flare(i%2?ivory:accent,x+s*.189,y+.594+i*.027,z,.135,.14,.135)
  }
  k.rod(black,x,y+.582,z,.134,.097,.134)
  k.flare(0x644232,x,y+.701,z,.21,.167,.21,0,Math.PI)
  k.rod(black,x,y+.789,z,.223,.026,.223)
}

export function pendant(k,x,h,z,color=ivory,low=2.2,pleats=false){
  const gap=h-low-.32
  if(gap<=0)return
  k.rod(black,x,h-gap/2,z,.015,gap,.015)
  k.rod(black,x,h-gap,z,.12,.08,.12)
  k.flare(color,x,low+.155,z,.44,.319,.44)
  k.rod(0xffe7b0,x,low-.005,z,.411,.013,.411,0,0,0,false)
  if(pleats)for(let i=0;i<12;i++){
    const a=2*Math.PI*i/12
    k.box(0xdac6a4,x+.158*Math.sin(a),low+.153,z+.158*Math.cos(a),.017,.322,.016,a,0,-.323)
  }
}

export function plant(k,x,y,z,size=1,flowers=false){
  k.flare(0x98603f,x,y+.135*size,z,.317*size,.27*size,.317*size,0,Math.PI)
  k.rod(0x4c3824,x,y+.27*size,z,.29*size,.015*size,.29*size)
  for(let i=0;i<7;i++){
    const a=i*2.39,b=.11+.06*(i%2)
    k.ball(foliage[i%3],x+b*size*Math.sin(a),y+size*(.52+i*.018),z+b*size*Math.cos(a),
      .13*size,(.65+i*.026)*size,.08*size,a,0,.435+.15*(i%2))
    if(flowers)k.ball(i%2?0xa92d27:ivory,x+b*size*Math.sin(a),y+size*(.85+i*.036),z+b*size*Math.cos(a),.157*size,.11*size,.157*size)
  }
}

export function bottle(k,x,y,z,i){
  const c=[0x33654b,0x935433,0x358689,0x542a22,0x213f43,0x5e772e][i%6]
  k.rod(c,x,y+.098,z,.079,.196,.079)
  k.flare(c,x,y+.22,z,.079,.049,.079)
  k.rod(c,x,y+.269,z,.036,.057,.036)
  k.rod(i%3?brass:0x9a2732,x,y+.295,z,.041,.039,.041)
  k.box(i%2?ivory:0xd9b264,x,y+.091,z+.038,.054,.082,.007)
}

export function bakery(room,x,y,z,w,tiers=3,cake=false,tagged=true){
  // Open-sided display case. Narrow glass edges and reflections keep the
  // pastries legible without the sort artefacts of nested transparent panes.
  const k=room.kit,depth=.475
  for(const side of [-1,1]){
    k.box(steel,x+side*(w*.5-.026),y+.129*tiers,z-.213,.04,.258*tiers,.04)
    k.box(0xa6c0be,x+side*(w*.5-.026),y+.129*tiers,z+.199,.016,.258*tiers,.019)
  }
  const slots=Math.max(2,Math.floor(w/.383))
  for(let t=0;t<=tiers;t++){
    const yy=y+t*.258
    k.box(t===tiers?0x9bbdbd:0x463c32,x,yy,z,w,.017,t===tiers?.023:depth)
    k.box(0xaabdc1,x,yy,z+.223,w,.018,.02)
    if(t>0)k.lamp(0xffe3b2,x,yy-.018,z-.177,w-.063,.016,.021)
    if(t===tiers)break
    for(let s=0;s<slots;s++){
      const a=x+w*((s+.5)/slots-.5),u=w/slots-.04,kind=(s+t*3)%5
      k.box(ivory,a,yy+.018,z,u,.016,.405)
      const n=Math.max(1,Math.floor(u/.161))
      for(let f=0;f<n;f++)for(let row=0;row<2;row++){
        const X=a+u*((f+.5)/n-.5),Z=z+row*.195-.098
        if(cake){
          k.rod([0x712e19,0xf2bc74,ivory][kind%3],X,yy+.068,Z,.133,.084,.133)
          k.rod(ivory,X,yy+.113,Z,.137,.018,.137)
          for(let j=0;j<3;j++)k.ball(kind%2?0xb92f38:0x46242c,X+.044*Math.sin(j*2.094),yy+.134,Z+.044*Math.cos(j*2.094),.031,.03,.031)
        }else if(kind===1||kind===4){
          k.ball(crust[kind],X,yy+.065,Z,.138,.093,.198)
          for(let j=-1;j<=1;j++)k.box(0xffd68c,X,yy+.105-.014*Math.abs(j),Z+j*.042,.075,.009,.012,-.32)
        }else{
          k.rod(crust[kind],X,yy+.051,Z,.148,.053,.148)
          k.rod(kind===3?0xa21f1d:0x773c1a,X,yy+.081,Z,.083,.012,.083)
          k.ball(0xffdfa3,X,yy+.094,Z,.048,.03,.044)
        }
      }
      if(tagged){
        k.box(0x241e22,a,yy+.018,z+.239,.195,.089,.008)
        chalk(room,cake?['Пирожное','Тарт','Эклеры','Медовик','Десерт'][kind]:['Ватрушка','Батон','Шаньга','Слойка','Пирожок'][kind],a,yy+.018,z+.245,.185)
      }
    }
  }
}

export function breadRack(room,x,z,w,seed=0){
  const k=room.kit
  k.box(0x80522e,x,1.04,z-.17,w,2.08,.1)
  for(const side of [-1,1])k.box(oak,x+side*(w/2-.044),1.04,z,.088,2.08,.404)
  k.box(nut,x,.31,z,w,.62,.43)
  for(let i=0;i<4;i++){
    const y=.676+.37*i
    k.box(0xd8a76a,x,y,z,w-.122,.052,.408,0,0,.189)
    k.box(oak,x,y+.012,z+.206,w-.131,.125,.033)
    const n=Math.floor((w-.16)/.23)
    for(let j=0;j<n;j++){
      const a=x+(w-.16)*((j+.5)/n-.5)
      const b=[0x6f3a1c,0xcd8645,0xe89a45,0x864221][(i+seed)%4]
      k.ball(b,a,y+.108,z+.031,.221,.204,.381,.05*(j%3),0,.227)
      for(let l=-1;l<=1;l++)k.box(0xfdd192,a,y+.188-.016*l*l-l*.013,z+.038+l*.074,.105,.015,.022,-.34)
    }
    const a=x+w*.256
    k.box(black,a,y,z+.229,.226,.092,.01)
    chalk(room,['Ржаной','Белый','Багет','С отрубями'][(i+seed)%4],a,y,z+.237,.209)
  }
}

export function griddle(k,x,y,z){
  k.box(steel,x,y+.097,z,.487,.194,.476)
  k.rod(0x333333,x,y+.217,z,.465,.064,.465)
  k.rod(0xffdf96,x,y+.252,z,.405,.009,.405)
  k.rod(oak,x-.048,y+.269,z,.023,.264,.023,0,1.571)
  k.rod(oak,x-.052,y+.307,z+.139,.025,.286,.025,0,0,1.32)
  k.rod(black,x-.11,y+.102,z+.247,.068,.036,.068,0,0,1.57)
  k.lamp(0xf06e3a,x+.127,y+.102,z+.239,.047,.021,.005)
}

export function kitchen(room,x,y,z,w,kind){
  const k=room.kit
  const grill=kind==='grill',sushi=kind==='sushi'
  if(grill){
    const h=room.height
    k.box(steel,x,h-(h-2.26)/2,z-.09,w*.44,h-2.26,.322)
    k.box(steel,x,2.25,z,w+.14,.244,.72)
    k.box(black,x,2.135,z,w,.049,.601)
    k.lamp(0xffe4b7,x,2.109,z+.21,w-.12,.014,.078)
  }
  const n=Math.max(3,Math.floor(w/.378))
  k.box(steel,x,y+.053,z,w,.106,.54)
  for(let i=0;i<n;i++){
    const a=x+w*((i+.5)/n-.5)
    k.box(0x192528,a,y+.107,z,w/n-.036,.019,.43)
    for(let j=0;j<4;j++){
      const b=z+(j-1.5)*.09
      if(grill){
        k.box(steel,a,y+.145,b,w/n-.011,.016,.023)
        for(let l=-1;l<=1;l++)k.box(l?0x863e26:0xce6526,a+l*.072,y+.145,b,.071,.089,.084,.14*(j%3),.07*l)
      }else if(sushi){
        for(let l=-1;l<=1;l++){
          k.rod(0x1e3324,a+l*.076,y+.147,b,.067,.067,.067)
          k.rod(ivory,a+l*.076,y+.183,b,.058,.006,.058)
          k.rod(l?0xe59173:0x779535,a+l*.076,y+.187,b,.025,.008,.025)
        }
      }else{
        k.ball([0xad5534,0x9ca335,0xd89a46,0xffcb70][i%4],a,y+.149,b,w/n-.082,.087,.108)
      }
    }
  }
  for(const s of [-1,1])k.box(steel,x+s*(w/2-.024),y+.298,z+.185,.041,.596,.039)
  k.box(steel,x,y+.587,z+.185,w,.03,.062)
  k.box(0xb9cdd2,x,y+.587,z+.003,w,.014,.023)
}

export function takeaway(k,x,y,z,color,n=3){
  for(let i=0;i<n;i++){
    const a=x+.11*i
    k.flare(color,a,y+.086,z,.107,.173,.107,0,Math.PI)
    k.rod(ivory,a,y+.169,z,.113,.016,.113)
    k.box(ivory,a,y+.106,z+.045,.051,.041,.011)
    k.rod(i%2?0x951e32:ivory,a,y+.237,z,.01,.129,.01,0,.122)
  }
}
