import {venueWall,caption,doors,steps} from './venue-parts.js'
import {face,sash,soffitLamp} from './academic-base.js'
import {panel} from './retail-base.js'

const brick=0xb65f42,pale=0xe6d7b8,oak=0x9a6548,ivory=0xefe9d9,steel=0x777675,coal=0x403633
const gray=0x8c8173,red=0xb83229,kelp=0x255c4b
const pair=[-1,1]

function base(w,c,tile=0){
  const n=Math.max(1,Math.ceil(w.len/5.56)),m=w.b.levels,h=w.b.h/m
  for(let j=0;j<m;j++)for(let i=0;i<n;i++)
    face(w,c,(i+.5)*w.len/n,(j+.5)*h,0,w.len/n+.002,h+.002,tile,j?.942:.888)
  w.rect(gray,w.len/2,.116,.018,w.len,.232)
  w.box(steel,w.len/2,w.b.h-.047,.03,w.len+.12,.105,.17)
}
function logo(w,title,u,y,d,width,h,bg,ink='#fff'){
  w.box(coal,u,y,d-.049,width+.026,h+.022,.093)
  if(w.detail)caption(w,u,y,d+.011,width,h,title,bg,ink)
  else w.rect(parseInt(bg.slice(1),16),u,y,d,width,h)
}
function canopy(w,u,y,width,reach=1.38){
  w.box(steel,u,y,reach/2,width,.107,reach)
  w.rect(gray,u,y,reach+.008,width,.109)
  if(!w.detail)return
  for(const s of pair)w.bar(coal,[u+s*(width/2-.186),y,.92*reach],[u+s*(width/2-.186),y+.546,.041],.028)
  soffitLamp(w,u,y-.064,.58,Math.min(width-.37,.735),.18)
}
function serviceDoor(w,u,y,c=0x5c4d44,W=1.141){
  w.rect(coal,u,y+1.074,.146,W+.15,2.184)
  w.rect(c,u,y+1.039,.176,W,2.078)
  w.box(steel,u-W*.331,y+1.101,.21,.036,.416,.062)
}
function ribbon(w,u,y,width,height,n,seed){
  w.rect(steel,u,y,.053,width+.121,height+.106)
  const pitch=width/n
  for(let j=0;j<n;j++){
    const a=u+pitch*(j-(n-1)/2)
    face(w,j%3===0?0xc1dbce:0xe1e1dc,a,y,.078,pitch-.04,height,20+(seed+j)%10,.941,seed+j)
    if(w.detail)w.rect(ivory,a-pitch/2,y,.105,.05,height+.04)
  }
  if(w.detail){
    w.rect(ivory,u,y+height*.244,.107,width,.043)
    w.box(ivory,u,y-height*.5-.062,.104,width+.183,.111,.219)
  }
}
function front53(w){
  const piers=[.252,5.644,11.233,16.851,22.966,27.602,w.len-.252]
  for(let i=1;i<piers.length;i++){
    const a=piers[i-1],len=piers[i]-a,u=a+len*.5
    ribbon(w,u,4.914,len-.652,1.773,6,i*5)
    if(i<=3)ribbon(w,u,1.896,len-.807,1.206,4,i)
    if(i===5)face(w,pale,u,1.206,.026,len,2.414,2)
    for(const [y,h] of [[3.09,1.046],[6.278,.706]])face(w,pale,u,y,.058,len,h,2)
  }
  for(const [i,u]of piers.entries()){
    if(i!==5){
      w.box(brick,u,3.407,.116,.426,6.81,.272)
      face(w,brick,u,3.411,.262,.438,6.804,0)
      w.box(steel,u,6.838,.119,.511,.088,.308)
    }else{
      // Pale fluted pier and its stepped crown mark the last bay.
      for(let j=-1;j<=1;j++){
        const h=7.712-Math.abs(j)*.25
        w.box(pale,u+j*.534,h/2,.162,.52,h,.424)
        face(w,0xd3c5a5,u+j*.534,h/2,.381,.494,h,2)
        w.box(steel,u+j*.534,h,.163,.527,.056,.489)
      }
    }
  }
  for(const y of [2.611,3.556,3.762,5.931,6.719])w.rect(0xa58e74,w.len/2,y,.139,w.len,.062)
  logo(w,'Большой Мебельный',14.71,6.374,.338,14.946,.674,'#b31524','#fbedcf')
  logo(w,'Магазин',5.65,6.388,.33,2.474,.441,'#b31524')
  logo(w,'Мебель',23.826,6.388,.33,2.47,.441,'#b31524')
  logo(w,'Шарм',29.576,4.982,.143,1.714,1.177,'#95423a','#ffe8cb')
}
function wing53(w,i){
  base(w,i===1?pale:brick)
  if(i===3)return front53(w)
  if(i===2){
    ribbon(w,16.02,4.661,4.987,1.843,5,39)
    face(w,pale,16,6.26,.092,5.38,.954,2)
    return
  }
  if(i===1){
    for(let j=0;j<6;j++){
      const u=(j+.5)*w.len/6
      face(w,brick,u,4.701,.041,w.len/6,.931)
      w.rect(0xafb6b5,u,4.983,.063,1.368,.519)
      if(j!==2&&j!==3)ribbon(w,u,2.197,2.866,.71,3,j+29)
    }
    for(const u of [6.11,18.733,28.432])w.box(steel,u,3.328,.094,.1,6.618,.132)
    if(w.detail){
      w.box(0x513f36,8.678,1.303,.33,8.49,2.614,.661)
      w.box(0x40352f,8.678,2.632,.384,8.614,.123,.794)
      for(let j=0;j<11;j++)w.rect(0x768487,4.846+j*.765,2.169,.352+.324,.711,.647)
      for(const u of [5.26,6.42]){
        w.box(ivory,u,3.129,.199,.834,.56,.413)
        w.ring(steel,u-.161,3.129,.418,.189,.018,10)
      }
    }
    return
  }
  for(let j=0;j<3;j++){
    const u=(j+.5)*w.len/3
    ribbon(w,u,4.772,4.219,1.4,5,j+8)
    ribbon(w,u,1.951,4.17,.71,4,j)
    if(w.detail)for(let k=-8;k<=8;k++)w.rect(coal,u+k*.237,1.952,.13,.023,.756)
  }
  for(const y of [3.42,6.18])face(w,pale,w.len/2,y,.036,w.len,.86,2)
}
function wingEntries(w,d,u,y,key){
  if(key==='furniture'){
    w.rect(0x382d2e,u,y+1.194,.118,4.31,2.422)
    for(const s of pair){
      w.box(s>0?pale:brick,u+s*2.125,1.516,.419,.27,3.054,.847)
      face(w,s>0?pale:brick,u+s*2.125,1.502,.852,.271,3.013)
    }
    doors(w,u+.651,y,.158,1.941,2.192,ivory,0xc0caca)
    serviceDoor(w,u-1.159,y,0x56372e,1.124)
    canopy(w,u,3.024,4.461,1.406)
    logo(w,'Ozon',u,3.39,1.431,4.344,.647,'#3347af')
    logo(w,'Большой Мебельный',u+3.951,2.966,.29,2.626,.711,'#73478c')
    logo(w,'Экспресс',u-1.175,2.259,.25,.992,.265,'#744a39')
    if(w.detail)for(let j=0;j<9;j++)
      w.bar(0xc33683,[u-2.147+j*.453,3.078,1.417],[u-1.776+j*.453,3.695,1.417],.04)
  }else if(key==='ples'){
    w.rect(ivory,u,1.256,.108,3.814,2.53)
    doors(w,u,.02,.218,1.716,2.248,ivory,0xd5e1dc)
    for(const s of pair)doors(w,u+s*1.289,.022,.195,.816,2.27,ivory,0xb1bfc0,1)
    w.box(steel,u,2.507,.493,3.911,.142,1.058)
    logo(w,'Плёс',u,2.947,1.021,3.075,.766,'#393c72')
  }else if(key==='services'){
    w.rect(0xfff8df,u,1.513,.117,3.596,3.006)
    doors(w,u,.024,.168,1.76,2.189,ivory)
    ribbon(w,u,2.632,3.229,.706,3,33)
    for(const s of pair)for(let k=0;k<6;k++)w.rect(steel,u+s*(.94+.151*k),1.467,.243,.023,2.817)
    logo(w,'CLIPSO',u-1.13,3.403,.29,1.232,.52,'#f3eddf','#b43127')
    logo(w,'Натяжные потолки',u+.59,3.403,.29,2.211,.52,'#f3eddf','#293c55')
    logo(w,'Барон',u+1.334,1.96,.307,.759,.254,'#3363a0')
    logo(w,'Ремонт обуви',u+1.329,1.656,.312,.842,.265,'#eeeaca','#462616')
  }else if(key==='hardware'){
    w.rect(0xca7d28,u,1.682,.089,4.61,2.429)
    serviceDoor(w,u,y,0x8e452a)
    canopy(w,u,2.975,2.082,1.494)
    for(const s of pair){
      logo(w,s<0?'Инструмент':'Сантехника',u+s*1.503,2.163,.262,1.314,.361,'#e1b035','#743426')
      logo(w,s<0?'Крепёж':'Краски',u+s*1.503,1.551,.265,1.31,.377,'#a0452f')
    }
    logo(w,'Хозтовары',u,3.311,.327,2.536,.501,'#f8da60','#b13523')
  }else{
    serviceDoor(w,u,y,0x64666a,1.517)
    canopy(w,u,2.567,2.314,1.241)
    logo(w,'Гостиничные номера',u,1.613,.221,1.415,.354,'#a54733')
    logo(w,'в Нагорном',u,1.285,.221,1.408,.302,'#a54733')
  }
}
function nightshop(w,i){
  base(w,ivory,3)
  if(w.detail)for(let n=0;n<21;n++)w.rect(0xc9c6bd,w.len/2,.206+n*.147,.042,w.len,.024)
  if(i===3){
    for(const u of [1.341,3.174,7.223,8.912,12.598,14.127,15.711]){
      const W=u<4?1.708:1.474
      w.rect(ivory,u,1.56,.058,W+.117,1.704)
      panel(w,u<4?7:13,u,1.565,.073,W,1.545,u<4?0xf5bd74:0x84a890)
    }
    const u=10.8
    for(const [a,b,y,z]of [[4.943,3.122,2.59,3.387],[3.122,.013,3.387,4.669]])
      w.batch.quad(0xd0b75b,w.point(u-a/2,y,.972),w.point(u+a/2,y,.972),
        w.point(u+b/2,z,.972),w.point(u-b/2,z,.972))
    logo(w,'Нагорный',u,3.012,1.032,4.316,.64,'#d1b752','#ac2725')
    logo(w,'Круглосуточно',u,3.59,1.023,2.516,.379,'#e8c976','#ad2922')
  }
}
function shop17(w){
  base(w,0xdec493)
  for(let i=0;i<10;i++){
    const u=w.len*(i+.5)/10
    sash(w,u,4.985,.078,1.566,1.516,i)
    if(i===2||i===3||i===5||i===9)continue
    sash(w,u,1.522,.078,i===4?2.45:1.854,1.713,i+5)
    if(i===4||i===1){
      w.rect(0xc2bfb4,u,1.533,.134,1.931,1.595)
      if(w.detail)for(let j=0;j<25;j++)w.rect(ivory,u,.782+j*.06,.155,1.924,.028)
    }
  }
  logo(w,'33 Пирога',22.732,1.655,.305,1.504,1.083,'#b6382a')
}
function chemist(w,i){
  const north=w.b.id===13872
  base(w,north?0x805749:0xdfdace)
  if(north){
    for(const y of [1.021,2.816])w.rect(0xe4c679,w.len/2,y,.05,w.len,.114)
    if(i!==2)return
    for(const u of [1.4,4.13,7.886,11.121,17.886,21.64,24.437])
      sash(w,u,1.245,.124,2.497,2.05,Math.floor(u))
    logo(w,'Аптека',13.142,3.059,.341,4.52,.827,'#b12026')
    w.box(red,16.865,3.051,.193,3.046,.826,.324)
    for(const s of pair)w.box(0xd19a58,16.864,3.044+s*.419,.389,1.076,.277,.057,0,.053*s)
    logo(w,'Максавит',16.865,3.08,.424,2.597,.609,'#edc27a','#ad302a')
    w.rect(red,10.45,3.123,.323,.334,1.198)
    w.rect(red,10.45,3.123,.325,1.19,.324)
    return
  }
  if(i===5||i===4||i===0)w.box(red,w.len*.5,3.259,.099,w.len+.334,.657,.324)
  if(i!==4)return
  for(const u of [1.157,3.852,6.738])sash(w,u,1.609,.094,.927,1.663,2)
  logo(w,'Аптека     Максавит',w.len*.444,3.25,.331,w.len*.857,.531,'#b12026')
  if(w.detail){
    w.box(ivory,8.35,2.139,.249,.848,.594,.42)
    w.ring(steel,8.446,2.139,.475,.196,.03,14)
    for(let n=0;n<6;n++)w.rect(steel,8.079,1.951+n*.065,.467,.168,.026)
  }
  const x=w.len-.334
  w.box(red,x,3.286,.377,.274,1.153,.209)
  w.box(red,x,3.286,.399,1.156,.267,.205)
}
function entrance(w,d){
  const {key,u}=d.nagorny50,y=d.stairs?.height??0
  if(d.stairs)steps(w,u,d.stairs,key==='hardware',gray)
  if(w.b.id===218)return wingEntries(w,d,u,y,key)
  if(key==='nightshop'){
    serviceDoor(w,u,y,kelp)
    w.box(0xd3d0bb,u,2.474,.509,2.403,.118,1.014)
    logo(w,'Продукты  •  Бар',u,2.336,.284,1.771,.241,'#884e36')
    logo(w,'Круглосуточно',u,1.526,.268,.889,.255,'#2c5941')
  }else if(key==='ozon'){
    doors(w,u,y,.166,2.442,2.211,ivory)
    logo(w,'Ozon',u,2.914,.286,3.238,.826,'#314099')
  }else if(key==='pies'){
    serviceDoor(w,u,y,coal,1.088)
    canopy(w,u,2.444,1.62,.952)
    logo(w,'33 Пирога',u,3.077,.278,3.177,.724,'#4d2922','#fed468')
  }else if(key==='grocer'){
    serviceDoor(w,u,y,coal,1.472)
    logo(w,'Продукты',u,2.413,.265,2.697,.433,'#faf1e2','#be211e')
    logo(w,'Парикмахерская',u,2.958,.254,2.236,.343,'#6a432f')
  }else if(key==='pharmacy41'){
    serviceDoor(w,u,y,0x272324)
    logo(w,'Максавит',u,3.248,.323,2.345,.537,'#b12026')
    w.rect(red,u-.862,1.865,.133,.361,.442)
  }else{
    doors(w,u,y,.137,1.804,2.323,ivory)
    logo(w,'Эмгудо',u,2.315,.264,1.015,.266,'#b12026')
  }
}
export function nagornyFacade50(g,b,e,i,detail){
  const w=venueWall(g,b,detail,e)
  w.len=e.length
  if(b.id===218)wing53(w,i)
  else if(b.id===565&&i===2)shop17(w)
  else if(b.id===3084)nightshop(w,i)
  else if(b.id===30768||b.id===13872)chemist(w,i)
  else return false
  for(const d of b.doors)if(d.nagorny50?.i===i)entrance(w,d)
  return true
}
