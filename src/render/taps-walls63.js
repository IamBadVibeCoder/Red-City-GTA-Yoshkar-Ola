import {Wall} from './masonry.js'
import {panel} from './retail-base.js'
import {venueWall,caption,doors,steps} from './venue-parts.js'
import {bays} from './grade-bands52.js'

const white=0xe7e7de,iron=0x323336,bronze=0x59443b,glass=0x758795
const red=0xb92f22,green=0x207e52,teal=0x236955,cream=0xe5d6b3,yellow=0xf5c939
function insetPane(w,x,y,d,a,h,c=white,n=2){
  w.rect(c,x,y,d,a,h)
  for(let j=0;j<n;j++){
    const u=x+a*((j+.5)/n-.5)
    panel(w,8+j%6,u,y,d+.017,a/n-.091,h-.137,glass)
  }
  if(w.detail)w.rect(c,x,y+h*.262,d+.028,a,.055)
}
function board(w,x,y,d,a,h,color,ink,text){
  w.box(color,x,y,d-.062,a,h,.127)
  if(w.detail)caption(w,x,y,d+.009,a-.045,h-.025,text,'#'+color.toString(16).padStart(6,'0'),ink)
}
function tiles(w,x,y,d,a,h,c,step=.68){
  w.rect(c,x,y,d,a,h)
  if(!w.detail)return
  const n=Math.max(1,Math.round(a/step)),m=Math.max(1,Math.round(h/step))
  for(let i=1;i<n;i++)w.rect(0x736a5f,x+a*(i/n-.5),y,d+.012,.011,h)
  for(let j=1;j<m;j++)w.rect(0x736a5f,x,y+h*(j/m-.5),d+.012,a,.011)
}
function handrail(w,p,c){
  if(!w.detail)return
  const {start,depth,height,half}=p
  for(const a of [-half,half]){
    w.bar(c,[a,height+.93,.181],[a,height+.93,start],.042)
    w.bar(c,[a,height+.93,start],[a,.93,depth],.042)
    for(let i=0;i<8;i++){
      const d=.154+i/7*(depth-.185)
      const h=height*Math.min(1,(depth-d)/(depth-start))
      w.cylinder(c,a,h+.41,d,.021,.994,.021,5)
    }
  }
}
function kyrliRow(w,L,H,i){
  // Dark glazed storefronts open onto the eastern birch walk. The bakery
  // occupies the street-facing corner, under the same aluminium cornice.
  bays(L,(u,l)=>{
    tiles(w,u,1.823,.007,l,3.664,0xac632e,.657)
    tiles(w,u,4.245,.025,l,1.217,0xe5e2dc,.647)
    w.rect(iron,u,.094,.035,l,.19)
    w.rect(0x98938f,u,4.804,.041,l,.067)
  })
  if(i===0){
    insetPane(w,3.019,1.449,.061,5.206,2.786,iron,5)
    board(w,2.965,3.104,.219,5.41,.577,0x443329,'#fff7eb','ПЕКАРНЯ')
    if(w.detail)w.box(0x818482,5.261,.382,.328,.87,.631,.433)
  }
  if(i===3)insetPane(w,2.307,1.449,.061,4.203,2.786,iron,4)
}
function kyrliShop(w,key){
  const flower=key==='flower',milk=key==='milk',bread=key==='bread'
  const color=flower?0x804d3f:milk?0xd4d0c8:bread?0x443329:yellow
  const label=flower?'СИЯЙ   ЦВЕТЫ':milk?'Шокта':bread?'НАСТОЯЩАЯ ПЕКАРНЯ':'МЕДВЕДЕВСКОЕ'
  const width=flower?4.71:bread?3.103:milk?3.675:4.119
  insetPane(w,0,1.453,.079,width,2.806,iron,4)
  doors(w,0,0,.137,1.681,2.36,iron,glass,2)
  board(w,0,3.183,.219,bread?4.025:width-.324,.542,color,
    milk?'#233767':flower||bread?'#fff7eb':'#262421',label)
  if(!w.detail)return
  if(milk)caption(w,0,2.54,.199,1.779,.378,'МОЛОЧНЫЕ ПРОДУКТЫ','#ddd8cf','#34343e')
  if(key==='kyrli')w.box(yellow,1.966,3.167,.321,.112,.622,.737)
  if(flower)w.box(0xeee239,2.219,.248,.466,.458,.496,.478)
}
function stripMall(w,L,H,i){
  bays(L,(u,l)=>{
    w.rect(0xd2c497,u,H/2,0,l,H)
    w.rect(0x1e463c,u,.419,.015,l,.834)
    w.box(0xb8a781,u,H-.39,.09,l,.784,.219)
    if(i===1&&u>30&&u<52)w.box(red,u,3.682,.197,l,.916,.568)
    if(i===1&&u>52&&u<62)w.box(0xd9b232,u,3.682,.197,l,.916,.568)
  })
  if(i!==1)return
  for(let u=30.9;u<49;u+=2.402)insetPane(w,u,1.911,.089,2.139,1.416,white,2)
  for(let u=77.3;u<101;u+=3.015)insetPane(w,u,1.952,.089,2.831,2.161,green,2)
}
function mallEntry(w,key,h){
  const supermarket=key==='super',parcel=key==='parcel'
  const c=supermarket?green:parcel?green:yellow
  if(!parcel)tiles(w,0,1.614,.077,5.207,3.22,supermarket?0x918d81:cream)
  insetPane(w,0,1.464+h,.127,2.526,2.895,white,3)
  doors(w,0,h,.167,1.686,2.369,supermarket?green:white,glass,2)
  if(parcel){
    w.box(c,0,h+2.831,.577,3.11,.189,1.28)
    board(w,0,h+2.81,1.223,2.447,.633,0x343546,'#fdeddc','OZON')
    return
  }
  board(w,supermarket?-4.068:0,3.658,.567,supermarket?8.423:5.21,.886,supermarket?red:yellow,
    supermarket?'#fff6dc':'#33291e',supermarket?'5   Пятёрочка':'МЕДВЕДЕВСКОЕ')
}
function barbershop(w,h){
  const c=0x202126,span=4.28
  tiles(w,0,1.589,.173,span,3.178,white,.43)
  insetPane(w,-1.463,h+1.384,.203,.967,1.669,white,2)
  doors(w,0,h,.216,1.346,2.361,white,glass,1)
  w.rect(0xc9c9c6,0,.282,.206,4.28,.564)
  w.box(c,0,3.088,.458,span,.748,.998)
  board(w,0,3.081,1.005,4.235,.721,c,'#efeee7','АЛИБРО   Парикмахерская')
  if(w.detail)for(let k=0;k<6;k++)w.box([red,white,0x4168a5][k%3],1.853,2.646+.14*k,1.036,.138,.14,.121)
}
// The red panel cornice is continuous across the low shopping row. The
// shallow alcove below the raised central sign is in the Magnet unit only.
export function shoppingRow63(g,b,e,i,detail){
  const w=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  w.detail=detail
  const L=e.length,H=b.h
  if(b.kyrli63||b.id===2843){
    const row=venueWall(g,b,detail,e)
    return b.kyrli63?kyrliRow(row,L,H,i):stripMall(row,L,H,i)
  }
  bays(L,(u,l)=>{
    tiles(w,u,H/2,0,l,H,0xc49f6f)
    w.rect(0x74948e,u,3.669,.024,l,.525)
    w.rect(bronze,u,.207,.026,l,.422)
    w.box(0xb22c24,u,H-.341,.097,l,.686,.227)
  })
  if(i===5&&!b.doors.some(d=>d.cherry64)){
    insetPane(venueWall(g,b,detail,e),4.271,1.678,.112,5.768,2.416,white,5)
  }
  if(i===5||i===3)return
  if(i===4||i===7)for(let k=2;k<L-1;k+=4.24)w.rect(0xe4c89e,k,1.976,.021,1.96,2.127)
}
function plaza(w,key){
  const med=key==='local',magnit=key==='magnit',pharm=key==='rx',pet=key==='pet'
  const color=magnit||pharm||key==='meat'?red:med?yellow:green
  const label=magnit?'МАГНИТ':pharm?'АПТЕКА  МАКСАВИТ  ЭМГУДО':med?'МЕДВЕДЕВСКОЕ':pet?'МАУГЛИ':'ЙОЛА   Вкусное есть полезно'
  if(magnit){
    tiles(w,0,2.374,.107,5.024,4.748,0x4f3d37)
    for(const k of [-1,1])w.box(0x5c453a,k*2.236,2.239,.284,.56,4.47,.665)
    insetPane(w,0,2.609,.201,3.881,.667,white,3)
    doors(w,0,0,.207,3.881,2.351,white,glass,4)
    w.rect(red,0,1.167,.279,.57,2.325)
    w.box(red,0,4.739,.347,5.772,1.388,.759)
    board(w,0,4.753,.789,4.591,.91,red,'#fff9ef',label)
    return
  }
  const shift=med?.18:pharm?.648:pet?-.905:-1.129
  const size=med?4.337:pharm?4.172:pet?4.31:4.472
  const x=shift<0?.65:-.65
  insetPane(w,shift,1.687,.064,size,2.531,white,4)
  insetPane(w,x,1.664,.117,.591,2.447,white,1)
  doors(w,0,0,.121,1.313,2.382,white,0xa9bbc0,1)
  if(pharm||pet){
    if(w.detail)for(let i=0;i<3;i++)w.rect(pharm?0xc4403b:0x9bd06f,shift+size*(i-1)*.276,1.378,.131,.587,.775)
  }
  board(w,shift,3.667,.236,size,.826,color,med?'#26251e':'#fffbef',label)
  if(pharm){
    w.box(red,shift-size*.5-.147,3.694,.355,.183,.619,.228)
    w.box(red,shift-size*.5-.147,3.694,.357,.615,.183,.226)
  }
}
function friendship(w,h){
  // The door is recessed between the small green cash window and the
  // projecting cream bay. The two sides of the tiled eave follow the bay.
  w.rect(cream,.844,1.953,.114,7.683,3.861)
  w.rect(0x76504a,.844,.339,.133,7.683,.69)
  w.rect(0x1e6753,-.773,h+1.141,.163,3.832,2.282)
  insetPane(w,-1.701,h+1.414,.183,1.525,1.317,white,3)
  doors(w,0,h,.167,1.16,2.213,0x304236,0x617878,1)
  w.box(cream,2.837,2.091,.373,3.456,3.557,.617)
  w.box(0x744e46,2.837,.323,.379,3.463,.646,.639)
  insetPane(w,2.756,2.131,.702,2.615,1.46,white,3)
  w.box(0x7d382e,.817,3.957,.438,7.941,.334,.997)
  for(const x of [1.097,4.588])w.box(0x7d382e,x,4.049,.646,.217,.369,1.106)
  if(w.detail)for(let k=0;k<51;k++)w.box(0x933c31,-3.02+k*.151,4.048,.865,.065,.285,.236)
  board(w,-.779,3.393,.598,3.635,.661,0xc89847,'#145e45','ПИВПУНКТ')
}
function redMall(w,h){
  // The white cladding frames full-height brown glazing on both floors.
  tiles(w,1.084,3.169,.126,6.214,6.291,white,.78)
  insetPane(w,1.226,5.241,.178,4.948,1.634,bronze,4)
  insetPane(w,1.201,1.969,.178,4.932,2.385,bronze,4)
  doors(w,0,h,.221,1.553,2.363,bronze)
  w.rect(0x4e5053,1.077,.351,.149,6.191,.719)
  for(const x of [-1.361,3.281])w.rect(0x268977,x,3.724,.244,.72,.166)
  board(w,.953,3.749,.251,3.66,.646,white,'#258241','ПИВПУНКТ')
}
function cherry(w){
  // The long strip window, two AC units and blue pharmacy letters belong
  // to the same white vestibule door. No second step through the window.
  const brick=0xa6644b,sand=0xc6bba8
  w.box(brick,1.77,1.472,.121,8.558,2.964,.337)
  w.rect(iron,1.77,.106,.296,8.558,.213)
  w.box(sand,1.77,3.221,.133,8.558,1.081,.316)
  if(w.detail){
    for(let i=1;i<30;i++)w.rect(i<21?0xbb8665:0x938a79,1.77,i*.124,.297,8.546,.009)
    for(let i=0;i<5;i++)w.rect(sand,1.77,1.417+i*.224,.309,8.558,.098)
  }
  insetPane(w,-1.944,1.882,.318,1.074,.796,white,2)
  insetPane(w,3.858,1.882,.318,3.387,.812,white,4)
  doors(w,0,.02,.322,1.329,2.341,white,glass,2)
  board(w,.517,3.241,.417,2.925,.701,sand,'#176896','ЗДРАВСИТИ')
  board(w,4.163,3.344,.413,2.749,.513,sand,'#13673f','ПИВПУНКТ')
  w.ring(green,2.492,3.298,.422,.277)
  w.ring(0xffcc37,2.492,3.298,.425,.195)
  w.ring(green,2.492,3.332,.429,.083)
  if(w.detail){
    for(const [x,y]of [[1.522,2.242],[4.912,1.117]]){
      w.box(white,x,y,.462,.65,.467,.274)
      w.ring(iron,x-.065,y,.603,.181)
      w.ring(0x697079,x-.065,y,.607,.152,.093,10)
    }
    w.rect(green,1.024,1.231,.318,.261,.356)
    w.rect(0x2373ac,-.937,1.19,.318,.302,.385)
    w.box(iron,-1.208,1.83,.355,.043,3.667,.062)
    w.box(red,-1.208,3.226,.491,.155,.497,.104)
    w.box(red,-1.208,3.226,.49,.457,.167,.106)
  }
}
function pointEntry(w,key,h){
  if(key==='cherry')return cherry(w)
  if(key==='friend')return friendship(w,h)
  if(key==='red')return redMall(w,h)
  const blue=key==='marx',lib=key==='lib',p=key==='petrova',f=key==='fest',esh=key==='esh'
  const cladding=blue?0x47658a:p?0xd9b378:f?0xa64c3c:lib?0xe8ebe5:esh?0xd0c2ae:0xc2d5bf
  const sign=blue||esh||key==='soldier'?0xecb746:green
  const left=blue?-4.292:lib?-3.941:esh?-1.824:-1.605
  const width=blue?5.854:lib?5.638:esh?3.648:3.433
  const cx=left+width/2
  tiles(w,cx,1.592+h*.48,.139,width,3.21+h,cladding,lib?.244:1.04)
  if(blue)w.box(0x466285,cx,3.482,.19,width,.554,.248)
  if(blue||lib)insetPane(w,-2.383,1.548,.177,2.387,1.764,white,2)
  doors(w,0,h,.191,lib?1.286:1.546,2.261,white,glass,2)
  if(f||p||key==='soldier')w.box(sign,0,h+2.586,.703,3.497,.151,1.391)
  const depth=p||f||key==='soldier'?1.416:.286
  board(w,cx,h+2.794,depth,width-.171,.661,sign,sign===green?'#f7f6d8':'#146043','ПИВПУНКТ')
  if(w.detail)caption(w,-.16,h+1.473,.275,.522,.208,esh||lib?'10–22':'11–22','#25644f','#f3eee1')
}
function malt(w,key,h){
  const black=key==='polzun',width=black?4.087:4.724
  w.box(black?0xc3ac88:0x5f4b42,.451,h*.5+1.533,.062,width+.528,3.073+h,.242)
  doors(w,0,h,.221,1.76,2.29,black?iron:white)
  w.box(iron,.26,h+2.621,.558,width,.733,1.18)
  board(w,.261,h+2.633,1.169,width-.143,.639,iron,'#5dcd75','ХМЕЛЬ   СОЛОД')
  if(w.detail&&!black)caption(w,0,h+2.067,.257,1.455,.29,'11–22','#f7f5de','#274733')
}
function one(w,key,h){
  const corner=key==='oneCorner',door=corner?0x56352a:white
  tiles(w,0,h*.5+1.605,.144,corner?6.83:4.214,3.273+h,corner?0x88c5cd:0xcfbb95)
  doors(w,0,h,.195,1.454,2.304,door,glass,2)
  if(corner)for(const k of [-1,1]){
    w.arch(white,k*2.197,h+.341,.172,1.311,2.027,.585)
    w.arch(glass,k*2.197,h+.473,.183,1.144,1.83,.483)
  }
  w.box(iron,0,h+2.664,.45,corner?6.984:4.424,.783,.913)
  board(w,0,h+2.675,.92,3.973,.698,iron,'#ebc848','ПИВНОЙ №1')
  if(w.detail&&key==='oneNorth')caption(w,.33,h+1.423,.267,.428,.332,'11–22','#252220','#e5c573')
}
function pivoman(w,key,h){
  const hill=key==='hill',street=key==='mira'
  const base=hill?0xb7afaa:street?0xc7b99f:0xd9c7a6
  tiles(w,.281,1.558+h*.5,.142,4.188,3.182+h,base,.662)
  if(hill)insetPane(w,1.528,h+1.44,.188,1.396,1.358)
  doors(w,0,h,.173,1.433,2.29,white)
  w.box(street?0x952833:iron,.181,h+2.747,.449,4.481,.756,.899)
  board(w,.173,h+2.699,.914,4.154,.727,street?white:iron,street?'#b33327':'#ff794e','ПИВОМАН')
}
function remBeer(w,h){
  w.rect(0x57534c,0,h*.5+1.411,.109,2.224,2.812+h)
  doors(w,0,h,.178,1.375,2.257,0x574a39,glass,2)
  w.box(0x676455,0,h+2.439,.626,2.683,.103,1.272)
  board(w,0,h+2.486,1.276,2.734,.373,iron,'#ffde65','МЕДВЕДЕВСКОЕ')
  board(w,1.884,h+2.473,.151,1.43,.169,yellow,'#382616','МАГАЗИН')
  if(!w.detail)return
  w.ring(0xe4c260,3.162,h+2.46,.21,.349,0,18)
  w.ring(0xffeba3,3.162,h+2.46,.24,.302,.262,18)
  caption(w,.137,h+1.61,.251,.574,.251,'10–22','#2a2723','#fdf8e8')
}
function local(w,key,h){
  if(key==='lib80'&&w.b.remzavod65)return remBeer(w,h)
  const dark=key==='medical'||key==='friend111'||key==='ura4'
  const c=dark?0x514846:key==='chav'?0xab5341:key==='ura6'?0x9d6c58:0x786447
  const recess=dark?.849:key==='ura6'?.423:.246
  const width=key==='ura6'?3.57:4.264
  w.rect(c,0,h*.5+1.482,.08,width,3.201+h)
  for(const k of [-1,1]){
    w.box(c,k*(width*.25+.493),h*.5+1.373,recess*.5,width*.5-.986,2.783+h,recess)
    if(dark&&w.detail)for(let j=1;j<26;j++)w.rect(0x6a6360,k*(width*.25+.493),j*.11,recess+.003,width*.5-.986,.014)
  }
  doors(w,0,h,.137,1.455,2.36,dark?bronze:white,glass,2)
  w.box(c,0,h+2.801,recess*.5,width,.593,recess+.077)
  board(w,0,h+2.933,recess+.203,width+.171,.721,dark?iron:yellow,dark?'#ffde65':'#3e2e1a','МЕДВЕДЕВСКОЕ')
  if(dark&&w.detail)w.ring(0xffe6aa,0,h+2.593,.158,.061)
}
export function tapEntrances63(g,b,detail){
  for(const d of b.doors){
    if(!d.tap63)continue
    const {key,count}=d.tap63,w=venueWall(g,b,detail,{...d,angle:Math.atan2(-d.nx,d.nz)})
    const h=d.stairs?.height||0
    if(h){
      const painted=['friend','esh','soldier','red'].includes(key)
      steps(w,0,d.stairs,count>=3&&!painted,painted?0xa69485:0xa8a298)
      if(painted)handrail(w,d.stairs,teal)
    }
    const name=d.tenants[0].name
    if(key==='alibro')barbershop(w,h)
    else if(b.kyrli63)kyrliShop(w,key)
    else if(b.id===2843)mallEntry(w,key,h)
    else if(b.id===23162)plaza(w,key)
    else if(name==='Пивпункт')pointEntry(w,key,h)
    else if(name==='Хмель и солод')malt(w,key,h)
    else if(name==='Пивной №1')one(w,key,h)
    else if(name==='Пивоман')pivoman(w,key,h)
    else local(w,key,h)
  }
}
