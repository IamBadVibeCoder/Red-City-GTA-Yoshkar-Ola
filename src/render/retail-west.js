import {Wall} from './masonry.js'
import {plane,panel,label,stock,glass,ledge,body,byDoor,graphite,white,iron,stone} from './retail-base.js'

const lime=0x8dbd29, coal=0x223845, chalk=0xe6e5df

// At the intersection the curtain wall turns a full semicircle. Its mullions
// follow the OSM vertices. A single flat sign spans the middle three bays.
function zelenCrown(g,b,detail){
  const w=plane(g,b,16,detail),h=b.h
  const y=h+2.777
  w.box(iron,0,h+1.785,-.742,7.759,.074,.061)
  for(let i=0;i<6;i++)w.box(iron,(i-2.5)*1.383,h+1.48,-.751,.071,3,.093)
  if(detail)for(let i=0;i<5;i++){
    const u=(i-2)*1.383
    w.bar(iron,[u-.7,h+.035,-.758],[u+.7,y,-.758],.023,4)
  }
  const glyphs=[
    [[-.526,.811,.542,.811],[.541,.811,-.501,-.736],[-.508,-.748,.546,-.748]],
    [[-.47,-.21,.437,-.21],[.437,-.207,.39,.189],[.39,.189,.115,.428],[.115,.428,-.241,.392],
      [-.241,.392,-.468,.194],[-.468,.194,-.468,-.452],[-.468,-.452,-.161,-.723],
      [-.161,-.723,.216,-.714],[.216,-.714,.469,-.613]],
    [[-.148,.8,-.148,-.727],[-.15,-.727,.203,-.727]],
    null,
    [[-.393,.411,-.393,-.72],[-.393,.231,.076,.386],[.076,.386,.402,.262],[.402,.262,.402,-.72]]
  ]
  glyphs[3]=glyphs[1]
  for(let i=0;i<glyphs.length;i++){
    const x=(i-2)*1.532
    glyphs[i].forEach(([a,t,c,v],j)=>
      w.bar(i===0&&j===1?0x5ab731:0x075737,[a+x,y+t,-.577],[c+x,y+v,-.577],.174,5))
  }
}

export function zelen(g,b,detail) {
  const part=(b.parts||[]).find(p=>p.h<18)
  if(part){
    // Inward-facing return between the higher atrium and lower east wing.
    const wall=plane(g,part,0,detail),h=b.h
    wall.rect(0x75797c,0,(h+part.h)/2,.012,wall.width,h-part.h)
    const stem=plane(g,part,1,detail)
    stem.rect(0x626568,0,(h+part.h)/2,.012,stem.width,h-part.h)
  }
  for(const p of b.parts||[])g.use('plain').horizontal(0x858585,p,p.h)
  for(let i=0;i<b.p.length/2;i++){
    const w=plane(g,b,i,detail),L=w.width
    const front=i===12,round=i<4||i>=13
    const h=i===9||i===10?15:b.h
    body(w,h,round||front?1:i===9?0:7)
    if(front||round){
      const n=front?21:Math.max(1,Math.round(L/1.76))
      stock(w,0,.088,L,.025,4.089,front?1:4)
      glass(w,0,.114,L+.021,5.51,16.243,n,0xb7d2fa)
      w.box(chalk,0,17.091,.134,L+.179,1.987,.516)
      w.box(chalk,0,4.862,.32,L+.31,1.933,.728)
      w.box(0x344656,0,3.966,.29,L+.203,.19,.834)
      if(front){
        w.box(lime,-L*.5+1.268,8.981,.152,2.527,17.96,.367)
        w.box(lime,L*.5-1.837,8.047,.149,3.695,16.09,.34)
        for(let j=0;j<=6;j++){
          const x=(j-3)*7.071-.526
          w.box(coal,x,10.925,.192,.362,10.451,.417)
          if(detail){
            w.rect(iron,x,6.047,.434,.34,.565)
            w.rect(iron,x,15.791,.434,.34,.546)
          }
          if(!byDoor(w,x))w.box(coal,x,1.935,.123,.175,3.879,.287)
        }
        label(w,3.719,4.856,.705,7.663,.622,'GLORIA JEANS','#384659')
        label(w,16.22,4.856,.705,5.635,.644,'Магнит','#b32b26',true)
      }
      if(i===3)label(w,0,4.856,.717,4.69,.591,'Sinsay','#687471')
      if(i===1||i===14)w.cylinder(white,0,0,.403,.186,3.893,.167,7)
      if(detail&&round)w.box(0xffe6bc,0,3.833,.371,.244,.056,.285)
    }
    if(i===9||i===5){
      const l=7.283
      w.box(lime,L*.5-l*.5,h*.5,.087,l,h,.196)
      w.box(chalk,L*.5-l,h*.5,.127,2.027,h,.273)
      if(i===9){
        stock(w,-l*.5,.082,L-l,.029,3.861,-1)
        glass(w,-l*.5,.099,L-l-4.713,5.341,13.264,12)
        w.box(chalk,-l*.5,4.483,.437,L-l,1.547,.976)
        panel(w,52,-3.471,4.521,.949,6.423,1.082)
      }else if(detail){
        for(let k=0;k<4;k++)panel(w,36,-23.9+k*7.021,2.106,.084,4.76,4.21)
      }
    }
    if(i===11)stock(w,0,.081,L,.271,3.8,1)
  }
  zelenCrown(g,b,detail)
}

// Faceted glass end and two stone blades frame the east entrance at Baumana.
export function planet(g,b,detail) {
  const h=b.h
  for(let i=0;i<b.p.length/2;i++){
    const w=plane(g,b,i,detail),L=w.width
    const end=i>=11&&i<=16,flank=i===10||i===17
    body(w,h,end?0:flank?2:5)
    if(end){
      const shoulder=i===11||i===16
      const upper=shoulder?h-1.227:h-.482
      glass(w,0,.135,L+.023,3.947,upper,Math.max(2,Math.round(L/1.61)),0xb0d5ff)
      stock(w,0,.089,L,.165,3.903,i===11?0:i===16?5:1)
      w.box(iron,0,3.913,.207,L+.131,.166,.484)
      w.box(0x8e999e,0,upper+.12,.167,L+.137,.342,.417)
      if(shoulder){
        for(let j=0;j<4;j++)w.box(0xbbbdbe,0,h-2.056+j*.245,.232,L,.094,.462)
        w.box(0xbe8d73,0,h-.628,.128,L,1.18,.32)
        label(w,.167,h+1.27,.191,7.513,1.386,i===16?'Мираторг':'М.Видео',i===16?'#338443':'#b52423',true)
        for(const k of [-1,1])w.box(iron,2.16*k,h+.644,.116,.095,1.327,.105)
      }else if(i===12||i===15){
        for(const k of [-1,1])w.box(stone,k*L*.286,1.949,.118,.938,3.91,.326)
      }
    }else if(flank){
      const k=i===10?1:-1
      const x=k*(L*.5-7.973)
      stock(w,0,.097,L,.028,3.405,-1)
      glass(w,x,.129,15.942,3.95,h-1.57,8,0xc3dcff)
      ledge(w,0,1.64,L,3.751,0xa9a49a)
      w.box(0xb28168,-k*7.674,9.23,.118,L-15.69,10.592,.334)
      for(let j=0;j<=4;j++){
        const X=k*(L*.5-22.07-j*10.812)
        if(j<4)panel(w,56+j,X,9.611,.39,8.693,8.989)
        else glass(w,X,.382,6.482,4.461,h-3.706,3)
        if(detail)for(const d of [-1,1])w.box(iron,X+d*4.449,9.614,.233,.231,9.218,.42)
      }
      w.box(0x813752,0,15.647,.163,L,1.688,.419)
      panel(w,46,-7*k,15.673,.388,13.227,1.721)
      w.box(white,-7*k,15.231,.123,14.04,3.054,.441)
    }
  }
  const p=b.p,dx=p[30]-p[26],dz=p[31]-p[27],width=Math.hypot(dx,dz)
  const w=new Wall(g.use('plain'),(p[26]+p[30])/2,(p[27]+p[31])/2,Math.atan2(dz,dx))
  w.g=g;w.retail=g.use('retail');w.detail=detail
  for(const k of [-1,1]){
    w.box(0xdacdb9,k*width*.5,10.532,.196,1.876,21.092,1.357)
    if(detail){
      w.rect(0xe9e1d3,k*width*.5,10.51,.887,1.758,21.016)
      for(let i=1;i<12;i++)w.rect(0xa6a198,k*width*.5,i*1.758,.901,1.826,.018)
      panel(w,57,k*width*.5,1.688,.936,1.421,2.326)
    }
  }
  panel(w,46,0,19.812,.456,width-1.832,2.427)
  ledge(w,0,2.65,width,4.196,iron)
  for(let i=0;i<9;i++){
    const x=(i-4)*width*.119
    w.bar(0xc2cbcd,[x,4.429,2.692],[x,5.55,.612],.067,5)
  }
}

// A freestanding letter frame above the yellow cladding. Each letter is
// drawn from the same few strokes, not a bitmap from the real sign.
function roofLetters(w,h){
  const sun=0xefbc1d,green=0x44772b
  const lines=[
    [[-.11,0,.27,1],[.24,1,.97,1],[.97,1,.97,0]],
    [[0,0,0,1],[0,0,.87,0],[0,.5,.75,.5],[0,1,.87,1]],
    [[0,0,0,1],[0,.5,.96,.5],[.96,1,.96,0]],
    [[-.08,1,1.08,1],[.5,1,.5,0]],
    [[-.04,0,.384,1],[.384,1,.591,1],[.591,1,1.044,0],[.19,.373,.825,.373]]]
  const y=h+.774
  for(let i=0;i<5;i++){
    const u=-4.191+i*2.452
    w.box(iron,u+.736,h+1.591,-.216,.061,3.187,.071)
    for(const [a,b,c,t] of lines[i]){
      const dx=(c-a)*1.781,dy=(t-b)*2.381,d=Math.hypot(dx,dy)
      const x=u+1.781*a,z=y+b*2.381,rx=dy*.267/d,ry=-dx*.267/d
      const pt=(k,s)=>w.point(x+k*dx+rx*s,z+k*dy+ry*s,.223)
      w.batch.quad(sun,pt(-.053,-1),pt(1.053,-1),pt(1.053,1),pt(-.053,1))
    }
  }
  for(const z of [.771,1.914,3.062])w.box(iron,0,h+z,-.124,13.787,.046,.062)
  const x=-6.088
  w.box(iron,x,h+1.21,-.151,.104,2.426,.121)
  w.bar(green,[x,h,.156],[x,h+2.446,.156],.092)
  w.ring(green,x-.355,h+.855,.144,.432,0,7,0,Math.PI*2,.294)
  w.ring(green,x+.355,h+1.393,.144,.445,0,7,0,Math.PI*2,.321)
  for(let j=0;j<12;j++){
    const t=j*Math.PI/6
    w.ring(sun,x+.916*Math.cos(t),h+3.031+.916*Math.sin(t),.163,.336,0,5)
  }
  w.ring(sun,x,h+3.031,.176,1.071,.592,18)
  w.ring(0x243b6b,x,h+3.031,.191,.619,0,16)
}
export function lenta(g,b,detail){
  const navy=0x203d85,yellow=0xf2bc2d
  for(let i=0;i<4;i++){
    const w=plane(g,b,i,detail),L=w.width,h=b.h
    body(w,h,i===0?5:6)
    if(i!==0){
      w.rect(yellow,0,h*.5+1.773,.031,L,h-3.553)
      if(detail)for(let k=1;k<35;k++){
        w.rect(0xd6a632,L*(k/35-.5),h*.5+1.773,.039,.037,h-3.553)
      }
    }
    if(i===2||i===1){
      const offset=i===1?22.27:0,width=i===1?L-44.54:L
      glass(w,offset,.073,width,.146,3.051,Math.floor(width/3.612),0x6a8297)
      for(let j=0;j<Math.ceil(width/4.01);j++){
        const a=offset-width*.5+(j+.5)*width/Math.ceil(width/4.01)
        if(byDoor(w,a,3.83))continue
        w.box(0x263345,a,1.562,.191,.176,2.956,.285)
        if(detail){
          w.rect(0x8197a9,a,1.588,.346,.083,2.739)
          w.rect(0xe0b44a,a,.541,.341,.174,.198)
        }
      }
      w.box(navy,offset,3.259,.137,width,.804,.377)
      if(detail)for(let k=0;k<Math.floor(width/3.631);k++){
        const x=offset-width*.5+(k+1)*3.631
        w.rect(iron,x,2.057,.128,.081,2.107)
        if(!byDoor(w,x,2.06))w.rect(0x617082,x,.649,.132,.096,1.24)
      }
    }
    if(i===2){
      const width=15.491
      glass(w,0,.089,width,3.624,h,6,0x879cb1)
      for(const sign of [-1,1]){
        w.box(navy,sign*width*.5,6.12,.112,.122,5.021,.239)
        const x=sign*18.581
        w.rect(0xe3dec7,x,6.421,.119,12.142,3.299)
        w.rect(0x264b92,x,6.421,.122,11.94,3.107)
        panel(w,sign>0?56:60,x-3.661,6.421,.178,4.417,3.017)
        label(w,x+2.167,6.909,.183,6.946,1.257,sign>0?'Доставка':'Гипермаркет','#264b92',true)
        label(w,x+2.167,5.691,.183,6.883,.606,sign>0?'В ДЕНЬ ЗАКАЗА':'КАЖДЫЙ ДЕНЬ','#264b92',true)
        if(detail){
          const u=sign*10.016
          w.box(0x6a7074,u,4.205,.139,.292,.302,.317)
          w.cylinder(0x313a3c,u,3.957,.238,.091,.137,.14,5)
        }
      }
      roofLetters(w,h)
      for(const [x,name] of [[-34.25,'Салон связи'],[-14.3,'Аптека'],[20.3,'Цветы'],[40.11,'Кафе']])
        label(w,x,3.395,.342,4.345,.398,name,'#1f3a75')
      if(detail){
        for(const x of [-39.61,-28.3,-17.369,-8.094,7.88,15.683,26.857,37.065]){
          w.box(0x3e4b54,x,4.392,.185,.199,.298,.362)
          w.bar(0x46515b,[x,4.421,.24],[x,4.81,1.214],.049)
          w.box(0x46515b,x,4.819,1.282,.731,.203,.32)
          w.rect(0xd4e7df,x,4.805,1.449,.595,.129)
        }
        for(const x of [-31,-27,34,38,42]){
          // Sheltered stacks of nested trolleys against the glazing.
          for(let k=0;k<5;k++){
            const u=x-.722+k*.276
            w.box(0x727d86,u,.338,.609,.733,.033,.438)
            w.box(0x313e52,u,.169,.623,.524,.105,.398)
            for(const z of [.376,.811])w.bar(0xa5abb2,[u-.344,.123,z],[u+.217,.964,z],.021,4)
            w.box(0xf1ba24,u+.239,.976,.603,.049,.053,.541)
            for(const h of [.496,.626,.747])w.rect(0xaeb6b8,u,h,.857,.769,.024)
          }
        }
      }
    }else if(i===1){
      glass(w,28,.096,26.716,3.755,h,10,0x879fbc)
      ledge(w,35.04,3.131,13.611,3.757,0x2d4376)
      panel(w,48,34.861,6.625,.261,10.48,1.751)
    }else if(i===3){
      w.rect(yellow,0,6.171,.064,L,4.411)
      glass(w,-35.827,.124,20.86,.284,3.578,7,0x768ca2)
      w.box(navy,0,3.75,.104,L,.512,.377)
      panel(w,48,-34.637,5.728,.183,6.469,1.617)
    }else{
      for(let j=-4;j<=4;j++){
        const u=j*7.547
        panel(w,36,u,2.631,.091,4.669,4.116)
        w.box(0x454947,u,.262,.111,5.306,.611,.244)
        ledge(w,u,1.421,5.931,4.891,iron)
      }
    }
  }
}
