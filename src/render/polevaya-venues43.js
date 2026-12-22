import {edge} from '../geo/blocks.js'
import {polevayaCourses} from './polevaya-arch74.js'
import {entryFrame,equipment} from './arrival-parts.js'
import {caption,doors,steps,venueWall} from './venue-parts.js'
import {glazing,texture} from './suburb-venues41.js'
import {span} from './sem-shops43.js'

const white=0xefe9dd,metal=0x43484a,ink=0x282728,pale=0xdad7ce,glass=0xa9bbc0
const pair=[-1,1]
const panes={victory:0,red:0,mag:0,meat:0,wb:6,ym:6,max:2,health:2,grill:5,tap:5,draft:5,beer:5,yard:7}
const titles={
  auto:['АВАРИЙНЫЙ КОМИССАР','#233a37','#b8ec86'],office:['РОСРЕЕСТР','#722e25','#edd393'],
  five:['Пятёрочка','#c9282e'],hair:['ПАРИКМАХЕРСКАЯ','#80313d'],tailor:['РЕМОНТ ОДЕЖДЫ','#bc5b86'],
  victory:['ПОБЕДА','#b81f22'],wb:['WILDBERRIES','#94346f'],red:['Красное&Белое','#b21025'],
  beer:['МЕДВЕДЕВСКОЕ','#352825','#f1cd64'],max:['АПТЕКА • МАКСАВИТ','#322e2f'],
  grill:['ГРИЛЬ • МАРКЕТ','#3d312d','#ee9146'],meat:['ЙОЛА • МАРКЕТ','#953229'],
  yard:['Дачный дворик','#433839','#bddd77'],draft:['ПИВОМАН','#3d3031','#ff7349'],
  tap:['ПОЛТОРАШКА','#372d28','#ffcf59'],cloud:['Tasty Cloud','#24242a'],
  health:['ЗДРАВСИТИ','#225379'],ym:['Яндекс Маркет','#3b3030','#f8eab6'],cake:['СДОБНОВО','#634332','#ffe2ab'],
  mag:['МАГНИТ','#c3272a'],cos:['М.КОСМЕТИК','#a3286b']
}

function creativity(w,e,i,h){
  const L=e.length,m=L*.5
  texture(w,L,h,0xded3ba,0)
  w.rect(0x8c8173,m,.262,.074,L,.54)
  w.box(0x9e8d77,m,h-.163,.062,L+.13,.103,.188)
  const n=Math.max(2,Math.round(L/4.7))
  for(let j=0;j<n;j++){
    const u=L*(j+.5)/n
    if(i===0&&u<7)continue
    glazing(w,u,2.073,.07,1.576,1.939,3,white,glass)
    if(w.detail)w.rect(0xcbb490,u,3.257,.082,1.96,.237)
  }
  if(w.detail){
    w.box(0x934e44,m,h-.731,.088,L+.023,.097,.14)
    for(const x of [.43,L-.43])w.cylinder(0x935049,x,.075,.09,.078,h-.425,.078,6)
  }
}
function florist(w,e,i,h,bright){
  const L=e.length,m=L*.5,tone=bright?0xcc6634:0xd9d3bb,frame=bright?0x413731:pale
  w.rect(frame,m,h*.5,.014,L,h)
  w.rect(bright?0x875646:0x708071,m,.259,.072,L,.53)
  w.box(frame,m,h-.133,.085,L+.187,.244,.234)
  if(i===2){
    if(w.detail)equipment(w,m,2.649,.118)
    return
  }
  const n=i?5:3,width=(i?L-.47:bright?4.021:3.259)/n
  for(let j=0;j<n;j++){
    const x=(j+.5)*width+.22
    glazing(w,x,1.564,.079,width-.082,2.081,1,frame,0xacc4ba,8+j)
    if(w.detail){
      w.rect(0x93806a,x,1.007,.113,width-.051,.072)
      for(let k=0;k<3;k++){
        const a=x+(k-1)*width*.254
        w.rect(0x65583f,a,.76,.119,.182,.388)
        w.ring(k===2?0xa66066:k?0x91a36c:0xddc392,a,.986,.13,.159)
      }
    }
  }
  for(const s of pair)w.box(tone,m+s*(m-.112),1.571,.134,.206,3.14,.236)
  if(i!==0)return
  const depth=bright?.532:.817
  w.box(bright?0x5c4336:0x628967,m,3.081,depth*.49,L+.137,.533,depth)
  caption(w,m,3.106,depth+.022,bright?4.579:5.762,.502,bright?'7цветик • ЦВЕТЫ':'7цветик • 24 часа',
    bright?'#624538':'#e6e5d6',bright?'#ffd999':'#bf3245')
  if(!bright)for(let j=0;j<4;j++)w.rect(0x72966c,.29+j*.107,3.09,depth+.032,.068,.459)
}

export function polevayaPublic(g,b,detail){
  const art=b.poleShell==='arts'
  for(let i=0;i<b.p.length/2;i++){
    const e=edge(b.p,i),w=venueWall(g,b,detail,e)
    if(art)creativity(w,e,i,b.h)
    else florist(w,e,i,b.h,b.poleShell==='bloom4')
  }
  g.use('plain').horizontal(art?0x8d8982:0x5d5d59,b,b.h+.006)
  for(const d of b.doors)polevayaEntry(g,d,detail)
}

function teachingHall(w,y){
  w.box(white,0,3.702,.932,5.43,.524,2.018)
  w.box(0x887568,0,3.994,.932,5.51,.068,2.084)
  for(const s of pair){
    w.box(0xdbcdb2,s*2.355,1.771,1.578,.328,3.534,.418)
    glazing(w,s*1.392,y+1.655,.076,.781,2.033,1,white,glass)
  }
  w.rect(white,0,y+1.076,.08,1.804,2.156)
  w.rect(0x505c5b,0,y+1.037,.124,1.579,2.067)
  if(!w.detail)return
  w.rect(ink,.195,y+1.042,.131,.034,2.075)
  w.box(pale,-.044,y+1.087,.151,.034,.318,.074)
  caption(w,0,2.941,.16,1.642,.481,'Дом творчества','#782d28','#f7cc96')
}

function dental(w,y){
  const tone=0xe0dcd2
  w.box(0x55595a,0,3.141,1.05,5.968,.749,2.236)
  w.box(tone,0,2.765,1.05,5.813,.094,2.232)
  w.box(0x3f4546,0,3.538,1.05,6.277,.093,2.404)
  caption(w,0,3.232,2.187,5.744,.427,'СТОМАТОЛОГИЧЕСКОЕ ОТДЕЛЕНИЕ','#6c9ebd','#f2f1e7')
  caption(w,0,2.916,2.187,5.744,.208,'МЕДВЕДЕВСКАЯ ЦРБ','#6c9ebd','#f2f1e7')
  doors(w,0,y,.145,1.462,2.203,white,glass)
  for(const s of pair){
    w.box(tone,s*2.699,1.366,1.003,.409,2.748,2.019)
    const center=s*1.611
    glazing(w,center,1.379,.106,1.587,2.11,1,white,0x879597)
    if(!w.detail)continue
    for(let i=0;i<5;i++){
      const u=center-.625+i*.313
      for(let j=0;j<5;j++){
        const v=.632+j*.392
        for(const t of pair){
          w.bar(pale,[u,v-.193,.163],[u+t*.154,v,.163],.017)
          w.bar(pale,[u,v+.193,.163],[u+t*.154,v,.163],.017)
        }
      }
    }
  }
  if(w.detail)w.rect(0xe4cc6f,1.375,1.452,.194,.537,.347)
}

// The two banks sit on narrow returns of separate corner buildings.
// Keep the full central approach to the active steps clear of the cheeks.
function rural(w,y){
  w.rect(0xe4ddcd,0,1.653,.061,3.856,3.356)
  w.box(white,0,3.454,.864,3.846,.614,1.912)
  caption(w,-.126,3.442,1.844,3.353,.493,'Россельхозбанк','#245d45','#eee6ca')
  for(const s of pair)w.rect(0xe3c648,1.598+s*.067,3.453,1.873,.056,.473)
  doors(w,0,y,.085,1.536,2.016,0x373835,0x819196)
  for(const s of pair){
    w.box(white,s*1.47,1.562,1.269,.302,3.198,.309)
    w.box(white,s*1.296,.532,.844,.355,1.071,1.703)
    const A=y+.414,B=.347
    for(const x of [1.124,1.474])w.batch.quad(white,w.point(s*x,0,1.251),w.point(s*x,0,2.837),
      w.point(s*x,B,2.837),w.point(s*x,A,1.251))
    w.batch.quad(white,w.point(s*1.124,A,1.251),w.point(s*1.474,A,1.251),
      w.point(s*1.474,B,2.837),w.point(s*1.124,B,2.837))
    w.box(white,s*1.297,B*.5,2.821,.352,B,.032)
    if(!w.detail)continue
    w.box(0x333733,s*1.302,1.875,.656,.049,.063,1.245)
    for(let j=0;j<2;j++){
      const z=.411+j*.46
      for(const q of pair){
        w.bar(ink,[s*1.31,1.757,z],[s*1.31,1.449,z+q*.219],.026)
        w.bar(ink,[s*1.31,1.152,z],[s*1.31,1.449,z+q*.219],.026)
      }
    }
  }
  if(w.detail)w.rect(0xb7ce72,.941,y+1.642,.155,.39,.516)
}

function sovcom(w,y){
  const stone=0x873f38,cream=0xe6e1d7
  w.rect(stone,0,1.694,.074,4.762,3.405)
  w.box(cream,-.499,3.604,1.052,3.786,.607,2.329)
  w.cylinder(cream,1.231,3.301,1.054,1.164,.607,1.164,16)
  w.cylinder(0x90766c,1.748,0,1.163,.226,3.337,.226,8)
  w.box(stone,1.718,.524,.894,1.095,1.053,1.843)
  caption(w,-.774,3.623,2.251,2.036,.443,'СОВКОМ','#e6e1d7','#bc2a38')
  caption(w,.802,3.623,2.251,1.138,.443,'БАНК','#e6e1d7','#283967')
  doors(w,0,y,.143,1.469,2.197,ink,glass)
  if(!w.detail)return
  w.rect(0x253460,-1.566,2.163,.11,1.091,1.917)
  w.rect(0xb22d36,-1.566,1.642,.123,1.091,.862)
  caption(w,-1.566,2.447,.136,1.018,.283,'ХАЛВА','#253460','#f9f4e3')
  for(let i=0;i<4;i++)w.box(0xd0cec6,-1.581,3.481+i*.092,2.223,.232,.034,.029)
}

function arcade(w,key,y,left,right){
  const [text,bg,color='#fff8e7']=titles[key]
  const x=(right-left)*.5,W=right+left
  const dark=key==='wb'||key==='cloud'
  const fascia=key==='victory'||key==='mag'||key==='cos'
  const glaze=key==='victory'||key==='mag'||key==='cos'||key==='wb'
  const tint=fascia?Number.parseInt(bg.slice(1),16):0x493834
  w.rect(0x714f44,x,1.559,.081,W,3.126)
  w.rect(0x433833,x,.221,.095,W,.456)
  w.box(tint,x,2.964,.221,W,.664,.441)
  w.box(0x4a3831,x,3.322,.208,W+.044,.103,.515)
  for(const s of pair){
    const len=(s===1?right:left)-1.007
    if(len<.78)continue
    const n=Math.max(1,Math.round(len/3.44))
    for(let i=0;i<n;i++){
      const u=s*(1.009+(i+.5)*len/n)
      const width=len/n-.405,low=glaze?.309:.638,top=2.327
      w.rect(0xc8b79c,u,1.427,.118,width+.285,2.169)
      const tile=panes[key]===undefined?8+i%6:16+panes[key]+((i+(s===-1?1:0))%2)*8
      glazing(w,u,(top+low)*.5,.143,width,top-low,width>2.993?4:2,dark?metal:white,tile<16?glass:0xe9e0d4,tile)
      if(!w.detail)continue
      if(glaze||key==='red'){
        w.rect(key==='red'?0x9b211b:tint,u,.873,.178,width,.111)
        if(width>1.3)w.rect(0xe4ddca,u,.821,.18,width,.024)
      }
      if(i===1||s===-1&&(key==='beer'||key==='tap'))equipment(w,u,2.318,.227)
    }
  }
  doors(w,0,y,.178,1.761,2.196,dark?metal:white,glass)
  const width=Math.min(W-(key==='max'?1.866:key==='health'?1.831:.27),Math.max(3.256,.316*text.length+.588))
  const u=Math.min(right-width*.5-.061,Math.max(width*.5-left+.061,0))
  caption(w,u,2.981,.472,width,.471,text,bg,color)
  if(key==='victory'){
    caption(w,-11.331,2.986,.468,6.019,.499,'ПРОДСКЛАД',bg,color)
    caption(w,-23.931,2.986,.468,4.24,.488,'ПОБЕДА',bg,color)
  }
  if(key==='mag'){
    caption(w,4.207,2.987,.474,2.371,.484,'24 ЧАСА',bg,color)
    w.rect(0xc52529,-.448,y+1.123,.242,.646,.688)
    caption(w,-.448,y+1.141,.249,.493,.517,'М',bg,color)
  }
  if(key==='health'){
    w.rect(0x28844d,-1.89,2.973,.488,.145,.517)
    w.rect(0x28844d,-1.89,2.973,.493,.517,.142)
  }
  if(key==='max'){
    w.rect(0xc62d39,2.447,2.973,.488,.194,.637)
    w.rect(0xc62d39,2.447,2.973,.493,.607,.198)
    if(w.detail)for(let i=0;i<5;i++)w.bar(0xa93338,[.983,.469+i*.317,.151],[1.358,.707+i*.317,.151],.091)
  }
  if(key==='wb'||key==='ym'){
    w.rect(key==='ym'?0xffd747:key==='wb'?0xa73385:0x4168c1,-.433,y+1.47,.257,.388,.385)
    w.rect(key==='ym'?0xde3036:key==='wb'?0xea94da:0xf05677,-.433,y+1.47,.271,.388,.098)
  }
}

function neighbourhood(w,key,y,left,right){
  const [text,bg,color='#f7f3e7']=titles[key]
  const office=key==='office'||key==='auto',five=key==='five',tailor=key==='tailor'
  const x=(right-left)*.5,W=right+left
  const tone=office?0xc28976:0xd9cfbf
  w.rect(tone,x,1.493,.114,W,2.999)
  w.rect(office?0x974f40:tailor?0xb0766f:0x836551,x,.243,.139,W,.493)
  if(!office)for(const s of pair){
    const len=(s>0?right:left)-1.389
    if(len<1.064)continue
    const count=Math.max(1,Math.round(len/2.98))
    for(let i=0;i<count;i++){
      const u=s*(1.263+(i+.5)*len/count)
      glazing(w,u,1.489,.154,len/count-.329,1.549,2,white,five?0xf0e3ca:glass,five?16+8*(i%2):8+i%4)
      if(five)w.rect(0xc13732,u,.884,.193,len/count-.367,.208)
    }
  }
  const shade=office?0x903b37:five?0xbf2828:0xbdb7a1
  const wid=office?3.622:five?7.362:3.333,deep=office?1.491:five?.945:.618
  w.box(shade,0,y+2.505,deep/2,wid,.481,deep)
  w.box(0x665a54,0,y+2.793,deep/2,wid+.127,.064,deep+.146)
  caption(w,0,y+2.496,deep+.029,wid-.112,.436,text,bg,color)
  if(tailor){
    w.rect(ink,0,y+1.103,.187,1.245,2.21)
    w.box(white,.454,y+1.094,.208,.039,.452,.064)
    for(const s of pair)w.rect(0xcb849c,s*.916,y+1.454,.17,.393,1.151)
  }else doors(w,0,y,.169,five?1.941:1.524,2.186,office?0x645b51:white,glass)
  if(office)w.rect(key==='office'?0x79382f:0x304938,1.157,y+1.71,.155,.607,.411)
  if(five){
    w.ring(0x438540,-2.681,y+2.53,deep+.06,.519)
    caption(w,-2.681,y+2.519,deep+.097,.636,.697,'5','#438540','#fff4dc')
  }
}

export function polevayaEntry(g,d,detail=true){
  const {key,i,n}=d.poleShop,w=entryFrame(g,d,detail),y=d.stairs?.height||0
  if(d.stairs)steps(w,0,d.stairs,n>=3,key==='sovcom'?0xbeb9b0:0xa7a19a)
  if(key==='arts')return teachingHall(w,y)
  if(key==='bloom4'||key==='bloom19')return doors(w,0,y,.173,1.454,2.372,key==='bloom4'?metal:white,glass)
  if(key==='tooth')return dental(w,y)
  if(key==='rural')return rural(w,y)
  if(key==='sovcom')return sovcom(w,y)
  const {left,right}=span(edge(d.b.p,i),d)
  if(key==='ozon'){
    const W=left+right,x=(right-left)*.5
    w.rect(0x664941,x,1.494,.084,W,2.998)
    w.rect(0xab977b,x,2.802,.107,W,.541)
    w.rect(0x2d2627,0,y+1.153,.143,1.411,2.306)
    w.box(white,.514,y+1.164,.191,.042,.426,.081)
    w.rect(0x2659ab,1.052,y+1.686,.177,.318,.483)
    w.rect(0xc42762,1.052,y+1.543,.192,.318,.153)
    w.box(0x513832,0,2.864,.383,2.946,.389,.828)
    caption(w,0,2.868,.813,1.919,.363,'OZON','#513832','#f6f7ee')
    for(const s of pair){
      glazing(w,s*2.613,1.544,.134,1.657,1.488,2,white,glass)
      w.cylinder(pale,s*3.732,0,.16,.069,3.396,.069,6)
    }
    return
  }
  if(d.b.id===23164||d.b.id===23165)return arcade(w,key,y,left,right)
  neighbourhood(w,key,y,left,right)
}

// Customer photographs also show the first four occupied floors directly
// above each canopy. Preserve the opposite entrance walls and courtyard.
export function bankElevation(g,b,e,i,detail,face){
  const rural=b.id===1327
  if(!b.poleGround||b.levels!==5||!(rural?[1,3,20].includes(i):b.id===1323&&[0,2,3,4,11].includes(i)))return false
  const w=venueWall(g,b,detail,e)
  const wall={batch:g.use('district'),point:(...p)=>w.point(...p)}
  const L=e.length,front=i===(rural?1:2),height=b.h,base=.724,pitch=(height-base)/5
  const brick=front&&rural?0xa64e3c:0xd9cbb6
  const panels=i===(rural?20:11)?Math.round(L/4.29):i===4?4:i===3&&!rural?3:1
  const width=L/panels
  face(wall,7,0x844638,L/2,.351,.012,L,base,.711)
  for(let floor=0;floor<5;floor++){
    for(let j=0;j<panels;j++){
      const u=(j+.5)*width,y=base+pitch*floor
      const balcony=rural?i===3||j===panels-1&&panels>1:front||i===3&&j>0||i===11
      if(rural)face(wall,0,balcony?0xd7d1b9:brick,u,y+pitch*.5,.014,width,pitch,.936)
      else{
        // The bank turns the corner. The wall along the drive to No. 3
        // has horizontal bands and no stack of projecting balconies.
        const pale=0xeee9e1,red=i===11||i===3&&!balcony?pale:0xc9603c
        polevayaCourses(wall,u,width,y,y+pitch,pitch,pale,red,balcony,.014)
        if(i===4)continue
      }
      if(!floor&&front)continue
      const rise=balcony?1.879:1.55,span=balcony?width-.428:Math.min(1.862,width*.548)
      const variant=(i*17+floor*7+j*3)%10,seed=variant===1?4:variant
      const center=balcony?y+pitch*.619:y+pitch*.535
      face(wall,(balcony?30:20)+seed,0xf2eee6,u,center,.067,span,rise,1,seed)
      if(!detail)continue
      w.box(white,u,center-rise*.5-.066,.053,span+.116,.076,.146)
      if(balcony){
        w.box(0xd0c3ac,u,y+.053,.1,width,.108,.223)
        if(!rural&&i!==11)for(let k=0;k<8;k++)w.rect(0x9f4f31,u+width*(k/8-.4375),y+.512,.046,.026,.841)
      }
    }
  }
  w.box(0x6a6157,L/2,height-.059,.076,L+.065,.129,.226)
  if(detail){
    for(const x of [.113,L-.113])w.rect(rural?0xe1d5bc:0xb86c43,x,height/2,.054,.173,height)
    if(i===3&&!rural)equipment(w,.716,2.117,.181)
  }
  return true
}
