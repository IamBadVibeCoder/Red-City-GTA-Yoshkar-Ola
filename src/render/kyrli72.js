import {side,officeGlass} from './academic-base.js'
import {caption,doors,steps} from './venue-parts.js'

const white=0xece9df,iron=0x5e625f,zinc=0x989893,shade=0x635c51
const tile=0xd6bc85,green=0x038559,glass=0x7f9199,red=0xc62d26

function brick(w,bottom,top,color,tone){
  const n=w.len
  w.rect(color,n*.5,(top+bottom)*.5,.009,n,top-bottom+.012)
  if(!w.detail)return
  const lines=Math.round((top-bottom)/.093)
  // Low-contrast horizontal joints behind the projecting frames and sill.
  for(let i=1;i<lines;i++)w.rect(tone,n*.5,bottom+(top-bottom)*i/lines,.014,n,.009)
}

function arch(w,x,y,d,width,h,door=false){
  const spring=y+h-width*.5
  w.arch(shade,x,y-.044,d,width+.183,h+.105)
  w.arch(white,x,y,d+.011,width+.031,h)
  w.arch(door?0x485553:0x798486,x,y+.062,d+.026,width-.089,h-.117)
  w.rect(white,x,spring,d+.041,width,.057)
  if(door){
    doors(w,x,y,d+.046,width,spring-y,white,glass,2)
    w.rect(white,x,spring+.303,d+.053,.049,.635)
  }else if(w.detail){
    w.rect(white,x,(y+spring)*.5,d+.059,.042,spring-y)
    w.box(zinc,x,y-.041,d+.067,width+.11,.068,.134)
    w.ring(0xe4c593,x,spring,d+.048,width*.5+.123,width*.5+.024,11,0,Math.PI)
  }
}

function brand(w,u){
  const y=3.485
  w.box(0x076243,u+.65,y,.123,7.23,1.049,.101)
  for(const z of [[white,.879],[red,.792]])w.ring(z[0],u-2.962,y,.246,z[1],0,28)
  caption(w,u-2.957,y,.276,.891,1.114,'5','#cf2f27','#fff5e3')
  caption(w,u+1.379,y,.233,6.947,1.143,'Пятёрочка','#02754e','#fffbea')
}

function shopRow(g,b,detail,part){
  for(const i of [0,1,2]){
    const w=side(g,b,detail,part.p,i),n=w.len
    brick(w,.062,3.012,tile,0xbfa977)
    w.rect(0x818082,n/2,.172,.037,n,.349)
    w.box(green,n/2,3.475,.092,n+.057,1.079,.229)
    w.box(0x5d5c56,n/2,4.039,.094,n+.129,.091,.337)
    w.box(0x434a45,n/2,2.918,.076,n+.092,.056,.284)
    if(i!==1)continue
    for(let j=1;j<67;j++)w.rect(0x036d48,j*n/67,3.487,.212,.013,1.034)
    w.rect(0x006a48,n/2,3.476,.217,n,.017)
    const find=key=>part.doors.find(d=>d.kyrli72.key===key).kyrli72.u
    const a=find('drug'),p=find('five'),q=find('ples'),beer=find('beer')
    const centre=(p+q)*.5
    for(const x of [1.341,3.18,5.013,10.38,12.232,14.088])
      arch(w,x,.427,.059,1.232,2.145)
    w.rect(0x807558,a,1.422,.062,2.951,2.897)
    w.rect(0xbb9a69,a,1.36,.068,2.802,2.821)
    doors(w,a,.027,.082,1.336,2.165,white,glass,1)
    if(detail){
      w.rect(0x215891,a,1.326,.149,.429,.601)
      w.box(zinc,a,.054,.224,1.534,.098,.389)
    }
    caption(w,a-1.752,3.461,.242,5.682,.736,'Здравсити','#00835c','#fffcf4')
    caption(w,a+2.329,3.444,.244,2.385,.728,'АПТЕКА','#00835c','#fffaed')
    w.rect(white,a+.968,3.468,.258,.141,.682)
    w.rect(white,a+.968,3.468,.26,.671,.143)
    for(const j of [16.52,20.44,24.363,28.287,39.824,43.748,47.671,51.594,55.517]){
      w.rect(0x717270,j,1.511,.058,3.486,2.41)
      officeGlass(w,11,j,1.526,.079,3.38,2.28,glass,.937)
      if(!detail)continue
      w.rect(white,j,1.611,.093,3.398,.049)
      for(const s of [-1,1])w.rect(white,j+s*.552,1.49,.104,.052,2.311)
    }
    w.rect(0x6d695c,centre,1.435,.057,6.184,2.895)
    w.rect(0xc5ac78,centre,1.357,.064,5.941,2.755)
    for(const x of [p,q]){
      doors(w,x,.013,.087,2.499,2.293,zinc,glass,2)
      if(detail)w.rect(0xffefb5,x,1.475,.178,2.371,.053)
    }
    brand(w,centre)
    for(const x of [58.77,60.879,62.981,64.952,68.514,70.577,72.66,74.737])
      arch(w,x,.379,.05,1.377,2.264)
    arch(w,beer,.035,.092,1.487,2.793,true)
    w.box(green,beer,3.599,.259,5.132,.786,.048)
    caption(w,beer,3.471,.301,4.636,.691,'ПИВТОРГ','#076442','#ffdb62')
    for(let j=-1;j<2;j++)caption(w,beer-4.248+j*.463,3.459,.282,.431,.748,'‹','#00845b','#eeeadc')
    if(detail)for(const x of [a-1.867,centre-3.348,beer+1.139]){
      w.cylinder(0x484742,x,.308,.356,.169,.613)
      w.cylinder(0x797363,x,.604,.356,.191,.043)
    }
  }
  g.use('plain').horizontal(0x746e64,part,part.h)
}

function cellar(g,b,detail,part){
  const hi=part.h
  for(const i of [0,1,2]){
    const w=side(g,b,detail,part.p,i),n=w.len,m=n*.5
    w.rect(0xe1caaa,m,hi*.5,0,n,hi+.033)
    w.box(white,m,hi-.048,.063,n+.264,.182,.238)
    w.box(iron,m,hi+.038,.077,n+.288,.069,.285)
    if(i===1){
      doors(w,m,.02,.031,1.633,2.219,white,0x959b98)
      w.rect(white,m,.581,.084,1.596,1.039)
      w.box(0x8c8173,m,.052,.228,1.739,.103,.461)
      w.rect(0x595246,m,2.477,.072,.296,.092)
      if(detail)w.box(white,m,2.493,.099,.206,.061,.084)
    }
  }
  g.use('plain').horizontal(0x887f73,part,hi)
}

function landing(w,u){
  const dark=0x49332b
  w.rect(0x62544b,u,1.164,.041,1.947,2.384)
  w.rect(dark,u,1.11,.048,1.688,2.227)
  w.rect(0x211c1a,u+.291,1.117,.067,.017,2.167)
  w.box(0xae9e87,u+.139,1.103,.103,.034,.337,.078)
  w.box(iron,u,2.429,.681,2.288,.114,1.493)
  w.box(0x4c4947,u,2.532,.662,2.316,.098,1.514)
  w.rect(0x7c7163,u,2.611,.044,2.265,.302)
  w.box(0xf1dfbd,u,2.317,.663,.279,.08,.129)
  for(const s of [-1,1])w.box(0x60564a,u+s*.946,2.246,.187,.059,.325,.322)
}

function balcony(w,u,y,palette){
  const c=[0xc3b79c,0xa7a297,0xdfd5c8,0xb8c3c0,0xd2c2a8][palette%5]
  w.box(0x948979,u,y,.577,3.193,.16,1.213)
  w.box(0x989083,u,y+.512,.565,3.084,.923,1.152)
  w.rect(c,u,y+.541,1.159,3.058,.904)
  w.box(0xe5d6b7,u,y+.997,1.113,3.166,.054,.143)
  if(palette%5!==0){
    w.box(0x737574,u,y+1.772,.558,3.02,1.582,1.142)
    officeGlass(w,10,u,y+1.765,1.155,2.977,1.441,0x788591,.793)
    w.box(0xb1a692,u,y+2.59,.563,3.226,.099,1.252)
    if(w.detail)for(let i=-2;i<=2;i++)w.rect(palette%4?white:shade,u+i*.726,y+1.759,1.177,.066,1.567)
  }
  if(w.detail&&palette%3===0)for(let j=-7;j<=7;j++)w.rect(0xaca190,u+j*.206,y+.55,1.184,.02,.894)
}

function furniture(w,b){
  const door=b.doors.find(d=>d.kyrli72?.key==='mebel')
  const x=door.kyrli72.u,m=w.len*.5
  const top=door.stairs?.height??.011
  const blue=0x304568
  brick(w,0,3.376,0xd3b46b,0xbda77a)
  w.rect(0xada387,m,.327,.055,w.len,.696)
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const u=x+s*(6.419+i*6.912)
    w.rect(0x9d9a8f,u,1.617,.058,4.145,1.981)
    w.rect(0xbbaa8f,u,1.646,.066,3.812,1.604)
    w.rect(0x9b9d92,u,1.631,.078,3.09,1.206)
    w.rect(white,u,2.091,.084,2.875,.697)
    officeGlass(w,11,u,2.091,.097,2.779,.589,glass,.937)
    for(const j of [-.964,.964])w.rect(white,u+j,2.081,.11,.056,.62)
    w.box(zinc,u,1.743,.113,2.943,.065,.132)
  }
  w.box(0xada9a1,m,3.421,.159,w.len,.468,.377)
  for(let i=0;i<5;i++)w.rect(0xc9c6bf,m,3.23+i*.097,.354,w.len,.035)
  w.rect(0xa6a59b,x,1.426,.073,7.44,2.891)
  if(door.stairs)steps(w,x,door.stairs,false,0x93918a)
  for(const u of [x-1.837,x+1.837]){
    w.rect(0x372d29,u,top+.955,.091,1.458,1.977)
    w.rect(0x202426,u,top+.967,.103,1.345,1.906)
    w.rect(0x505150,u,top+1.144,.112,.045,1.753)
    w.rect(white,u,top+1.212,.123,.561,.356)
    w.box(0xc9b484,u+.457,top+.986,.145,.041,.302,.084)
    w.rect(white,u,top+2.104,.097,1.47,.365)
    officeGlass(w,11,u,top+2.104,.117,1.336,.261,glass)
  }
  w.rect(0x9b7952,x,1.498,.159,.721,.353)
  w.rect(0xcaa569,x,1.496,.179,.714,.301)
  caption(w,x,2.977,.149,7.45,.501,'МЕБЕЛЬ ДЛЯ ВАС','#eee9db','#203b6a')
  if(w.detail){
    caption(w,x,1.497,.193,.624,.261,'Режим работы','#c3a366','#302820')
    for(let i=0;i<29;i++)w.rect(0x99978c,x,.151+i*.093,.079,7.411,.012)
    w.rect(blue,w.len-1.129,2.122,.164,1.637,.449)
    caption(w,w.len-1.129,2.122,.184,1.53,.39,'Йывана Кырли  22','#26456e','#f7f5e9')
  }
}

function butcher(w,b){
  const x=b.doors.find(d=>d.kyrli72?.key==='zven').kyrli72.u
  w.rect(0xdecbb7,x,1.529,.103,3.598,3.1)
  doors(w,x,.028,.138,1.455,2.267,white,glass,1)
  w.box(zinc,x,.041,.239,1.77,.091,.421)
  caption(w,x,2.811,.152,3.587,.607,'ЗВЕНИГОВСКИЙ','#983126','#fff2c3')
}

function narodny(g,b,detail,part){
  for(const i of [0,1,2]){
    const w=side(g,b,detail,part.p,i),n=w.len,m=n*.5
    const front=i===1
    w.rect(0xaaa99f,m,1.918,0,n,3.894)
    w.rect(0x6a6d6c,m,.249,.029,n,.51)
    w.box(0xab1b27,m,3.332,.138,n+.234,1.129,.332)
    w.box(0x625b5b,m,3.879,.132,n+.342,.093,.387)
    w.box(0x463d38,m,2.751,.148,n+.323,.081,.39)
    const k=front?40:2
    for(let a=0;a<k;a++){
      const u=n*(a+.5)/k
      if(front&&(Math.abs(u-48.14)<2.689||Math.abs(u-13.13)<1.674))continue
      w.rect(0x565757,u,1.46,.06,n/k-.008,2.576)
      officeGlass(w,11,u,1.46,.077,n/k-.135,2.421,u>51?0x9a4f51:0x78838b,.933)
      w.rect(0x6a6b69,u,1.893,.099,n/k,.062)
      w.box(zinc,u,.228,.109,n/k,.062,.197)
    }
    if(!front)continue
    for(let j=1;j<50;j++)w.rect(0x911b26,j*n/50,3.312,.317,.011,1.053)
    const x=48.14
    w.rect(0x336328,x,1.325,.142,5.183,2.649)
    for(const u of [x-1.15,x+1.15]){
      doors(w,u,.024,.193,2.089,2.319,0x488a36,0x46534a,2)
      w.rect(0x4d8737,u,.452,.253,1.977,.817)
      if(detail)for(const j of [-.537,.499])w.rect(white,u+j,1.307,.275,.553,j>0?.353:.576)
    }
    w.box(0x3c7c34,x,2.614,.502,5.936,.83,.957)
    w.box(0x696b5d,x,3.075,.51,5.983,.082,1.004)
    caption(w,x+.433,2.644,1.003,4.503,.766,'НАРОДНЫЙ','#418134','#f9d33c')
    caption(w,x-2.37,2.639,1.016,.86,.216,'КЕВЫТ','#418134','#f6f5ee')
    for(const [u,y,width,text,bg,ink]of [
      [56.263,3.343,5.31,'Бристоль','#aa1724','#f2eade'],
      [42.521,3.343,5.67,'Вкусно есть полезно','#ae1726','#fef9eb'],
      [38.033,3.343,2.63,'Йола','#f9f8eb','#ad2329'],
      [32.672,3.334,4.619,'СЕМОЛ','#af1926','#faf5ee'],
      [40.912,2.347,5.884,'СЕМОЛ','#242459','#fcf9f2'],
      [34.151,2.357,6.764,'КОТОФЕЙ   •   ЗООМАГАЗИН','#38765c','#f9e3b2'],
      [13.13,3.335,6.29,'ЧИЖИК','#ffce21','#171714']
    ])caption(w,u,y,y>3?.336:.137,width,y>3?.767:.686,text,bg,ink)
    w.rect(0x343431,13.13,1.337,.148,3.761,2.666)
    doors(w,13.13,.027,.169,3.306,2.375,0x434443,0x819190,2)
    if(detail){
      w.rect(0xf6d440,13.13,1.326,.238,3.236,.079)
      for(let j=0;j<7;j++){
        const u=3.256+j*2.886
        if(Math.abs(u-13.13)<2.037)continue
        w.ring(0xffcc18,u,1.434,.135,.38,0,14)
        w.ring(0x262525,u-.072,1.536,.142,.054,0,7)
      }
      for(const u of [45.442,50.838])w.box(iron,u,1.123,.849,.09,2.239,.091)
      w.box(zinc,44.015,2.437,.303,.978,.59,.403)
      w.ring(0x51524f,44.015,2.443,.517,.237,0,11)
      w.ring(0x999996,44.015,2.443,.523,.206,.175,11)
    }
  }
  g.use('plain').horizontal(0x797875,part,part.h)
}

function flats(g,b,detail,part){
  const {h}=part
  for(let i=0;i<4;i++){
    const w=side(g,b,detail,part.p,i),n=w.len
    const colour=b.id===970?0xd0c697:b.id===973?0xe4ddca:0xd9c38b
    brick(w,0,h,colour,b.id===970?0xb9b489:0xc2b9a2)
    w.rect(b.id===970?0xb78d74:b.id===973?0xe0d5c1:0xddc486,n/2,1.74,.026,n,3.491)
    w.rect(0x968471,n/2,.214,.032,n,.444)
    w.box(zinc,n/2,3.495,.044,n,.119,.149)
    w.box(0xe4dec4,n/2,h-.455,.048,n,.71,.143)
    w.box(zinc,n/2,h+.012,.06,n+.125,.131,.217)
    const stairs=i===0?b.porches.map(p=>p.u+(b.id===970?6.85:0)):[]
    const count=i%2?4:24,pitch=n/count
    for(let j=0;j<count;j++){
      const u=(j+.5)*pitch
      if(i%2&&j!==1)continue
      if((b.id===254||b.id===973)&&i===2)
        w.rect(b.id===973?0xcfafa5:0xb99783,u,9.779,.02,pitch-.614,12.41)
      const stair=stairs.find(v=>Math.abs(v-u)<pitch*.5)
      const balconyBay=(b.id===970||i===0)&&!stair&&i%2===0&&[1,4,7,10,13,16,19,22].includes(j)
      for(let f=0;f<5;f++){
        if(!f&&(i===2||stair||b.id===970&&i===0&&(j===1||j===21||j===22)))continue
        const base=.544+f*3.052
        const x=stair||u,y=base+(stair?.269:1.524)
        const width=stair?1.291:j%5===1?2.143:1.574
        const high=stair?1.039:1.436
        w.rect(0x978c77,x,y,.041,width+.203,high+.195)
        w.rect(white,x,y,.054,width+.098,high+.11)
        officeGlass(w,10+j%5,x,y,.069,width,high,glass,.839)
        if(detail){
          w.rect(white,x+width*.103,y,.087,.069,high+.02)
          w.box(zinc,x,y-high/2-.068,.096,width+.171,.068,.188)
        }
        if(balconyBay&&f&&!(i===2&&f===1))balcony(w,u,base,i+j+f)
      }
    }
    if(b.id===254&&i===2)furniture(w,b)
    if(b.id===973&&i===3)butcher(w,b)
    if(b.id===973&&i===2){
      for(const pos of [68.225,70.597,72.968,75.341]){
        w.rect(white,pos,1.482,.059,1.829,1.576)
        officeGlass(w,10,pos,1.483,.075,1.716,1.445,glass)
      }
      caption(w,72.2,2.857,.119,5.092,.753,'ЗВЕНИГОВСКИЙ','#9e3725','#f8edbe')
      caption(w,76.226,2.751,.116,2.467,.466,'Йывана Кырли  24','#225481','#fff9ec')
    }
    if(!i)for(const [j,u]of stairs.entries()){
      landing(w,u)
      if(detail)caption(w,u+.352,1.784,.085,.276,.196,String(j+1),'#433c39','#f4e8d2')
    }
    if(detail)for(const u of [.249,n-.249])w.box(iron,u,h/2,.09,.089,h,.096)
  }
  g.use('plain').horizontal(0x897f71,part,part.h)
}

function salonHouse(g,b,detail){
  const d=b.doors.find(d=>d.kyrli72?.key==='uspekh'),stairs=d.stairs
  const u=d.kyrli72.u,top=stairs?.height??0
  for(let i=0;i<4;i++){
    const w=side(g,b,detail,b.p,i),n=w.len
    w.rect(0xe4e1d7,n/2,b.h/2,.006,n,b.h)
    w.rect(0xa9826d,n/2,.411,.025,n,.838)
    w.box(0x91857c,n/2,.861,.073,n,.055,.149)
    w.box(zinc,n/2,b.h,.055,n+.183,.166,.188)
    w.box(0x776b62,n/2,3.54,.079,n,.047,.061)
    for(let j=0;j<6;j++){
      const centre=n*(j+.5)/6,stair=i===0&&j===2
      if(i%2&&[1,2,4].includes(j))continue
      const x=stair?6.74:centre
      for(let f=0;f<9;f++){
        if(!f&&(stair||i===2&&j===5))continue
        const base=.422+3.06*f,y=base+(stair?.275:1.591)
        const width=stair?1.086:j%3===0?2.206:1.497,height=stair?1.046:1.485
        w.rect(0x91867b,x,y,.016,width+.22,height+.249)
        w.rect(white,x,y,.039,width+.108,height+.104)
        officeGlass(w,10,x,y,.059,width,height,glass)
        w.rect(white,x-.171,y,.087,.046,height)
        w.box(zinc,x,y-height*.5-.088,.079,width+.196,.042,.154)
        if(f&&((i===3&&j===5)||(i===2&&j===3)||(i===1&&j===0)||(!i&&j===4)))
          balcony(w,x,base-.027,f+j)
      }
    }
    if(i===0)landing(w,6.74)
    if(i!==2)continue
    if(stairs){
      steps(w,u,stairs,false,0x959592)
      const tan=(stairs.start-stairs.depth)/stairs.count
      for(const s of [-1,1]){
        const x=u+s*stairs.half
        for(const z of [.118,stairs.start,stairs.start-tan*3,stairs.depth]){
          const y=z<=stairs.start?top:(stairs.depth-z)*top/(stairs.depth-stairs.start)
          w.box(0x208568,x,y+.507,z,.051,1.08,.051)
        }
        for(const y of [.425,.976]){
          w.bar(0x228364,[x,y+top,.097],[x,y+top,stairs.start],.048)
          w.bar(0x228364,[x,y+top,stairs.start],[x,y,stairs.depth],.048)
        }
      }
    }
    doors(w,u,top,.061,1.586,2.175,white,glass,1)
    w.rect(white,u,top+.504,.139,1.51,.954)
    const y=top+2.416
    w.box(0xece7dd,u,y,.61,2.856,.134,1.357)
    w.box(0x6a4382,u,y+.265,1.291,2.922,.594,.085)
    for(const s of [-1,1])w.box(0x684087,u+s*1.396,y+.265,.636,.089,.587,1.356)
    caption(w,u,y+.47,1.356,2.637,.149,'ПАРИКМАХЕРСКАЯ','#573677','#ebe2f1')
    caption(w,u,y+.178,1.356,1.943,.393,'У С П Е Х','#573677','#fdf7ec')
    for(const s of [-1,1])w.box(0x297655,u+s*1.091,top+1.168,1.061,.057,2.391,.059)
  }
  g.use('plain').horizontal(0x847b6f,b,b.h)
}

export function kyrliShops72(g,b,detail){
  if(b.id===1010)return salonHouse(g,b,detail)
  if(b.id===254)return flats(g,b,detail,b)
  if(b.id===973){
    flats(g,b,detail,b.volumes[0])
    return narodny(g,b,detail,b.volumes[1])
  }
  const [tower,west,east,row]=b.volumes
  flats(g,b,detail,tower)
  cellar(g,b,detail,west)
  cellar(g,b,detail,east)
  shopRow(g,b,detail,row)
}

export function flowerKiosk72(g,b,detail){
  const h=b.h
  for(let i=0;i<4;i++){
    const w=side(g,b,detail,b.p,i),n=w.len,m=n*.5
    w.rect(0xe0ddd2,m,h*.5,0,n,h)
    w.rect(0x656963,m,.159,.036,n,.327)
    w.box(0x888d90,m,2.973,.142,n+.328,.827,.355)
    w.box(0x4f5654,m,h-.047,.163,n+.391,.128,.429)
    for(const s of [-1,1])w.box(0x818682,m+s*(m-.063),1.344,.042,.127,2.559,.136)
    if(i===2||i===1){
      for(let j=1;j<11;j++)w.rect(0xb7b9ac,n*j/11,1.418,.043,.018,2.217)
      continue
    }
    const a=i===0?2.212:.332,width=n-a-.344,x=a+width/2
    w.rect(iron,x,1.437,.067,width+.164,2.154)
    officeGlass(w,10,x,1.426,.087,width,2.041,glass,.89)
    w.rect(white,x,2.032,.121,width,.064)
    for(let j=1;j<=2;j++)w.rect(white,a+width*j/3,1.443,.126,.055,2.039)
    w.box(zinc,x,.364,.099,width+.176,.057,.191)
    if(!i){
      const u=b.doors[0].kyrli72.u
      doors(w,u,.02,.059,1.255,2.38,white,glass,1)
      w.rect(0x3f8461,u,.588,.112,1.138,1.011)
      w.rect(0xe4e1d4,u,1.677,.111,.441,.332)
    }
    w.box(0x9ea0a0,m,2.659,.327,n+.12,.127,.65)
    const tones=['#c44661','#cd4d94','#9f5293','#5373ad','#4eb9be','#769939']
    w.box(white,m,3.557,.331,3.449,.695,.166)
    w.ring(white,m-1.339,3.764,.437,.729,0,20)
    caption(w,m-1.337,3.741,.468,.659,.767,'7','#fffff6','#56a059')
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3
      w.ring([0xd94747,0xf2bb32,0xc3b339,0x4ab483,0x6ab6cb,0x9756b8][j],m-1.337+.517*Math.cos(a),3.765+.517*Math.sin(a),.471,.12,0,8)
      caption(w,m-.635+.343*j,3.537,.448,.345,.599,'ЦВЕТИК'[j],'#fffff6',tones[j])
    }
  }
  g.use('plain').horizontal(0x797d72,b,h)
}
