import {autumn} from './graphics.js'
import {desk,display} from './retail-fixtures.js'
import {aisleStop,board,lane} from './food-supermarket-front.js'
import {browseRetail} from './retail-desk.js'
import {openParcels} from './parcel-orders.js'
import {text,css} from './press.js'
import {closedAt} from '../geo/opening-hours.js'

const both=[-1,1],pi=Math.PI,white=0xf5f2e9,black=0x202126,oak=0xd7b28b,steel=0x9ca8a7
const green=0x137141,red=0xc23a2d,pink=0xe52f77,blue=0x0950b8
const toys=[0xe1662d,0xc45c76,0x55b3ae,0xd18eee,0x789641,0x5275c7]

function label(f,title,u,y,v,w,h,bg,ink='#fff',glow=false){
  f.label('lieb65'+title+bg,Math.max(108,Math.min(354,Math.round(w/h*51))),56,(g,W,H)=>{
    g.fillStyle=css(bg);g.fillRect(0,0,W,H)
    text(g,title,W/2,H*.54,W*.917,'900 37px sans-serif',ink)
  },u,y,v,w,h,!glow)
}

// The first long wall faces the shared steps. The short wall runs
// perpendicular at its left end. Preserve the difference between the
// measured door offsets instead of spacing three exits uniformly.
function entrances(r,main){
  const half=r.width*.5,front=r.depth*.5
  r.shopDoors=[]
  for(const d of main.b.doors){
    if(d!==main&&d.alternate!==main.id)continue
    if(!d.liebRow64||!d.tenants.includes(r.tenant))continue
    const end=d.liebRow64.i===7
    const x=end?-half:d.liebRow64.u-half,z=end?front-(21.66-d.liebRow64.u):front
    const yaw=end?pi/2:pi
    const f=display(r,x,z,yaw)
    r.shopDoors.push({door:d,x:end?x+.58:x,z:end?z:z-.58,
      entry:{x:end?x+2.22:x,z:end?z:z-2.22,yaw:end?pi/2:0}})
    const w=d===main?1.91:1.41
    f.box(white,0,1.176,.068,w,2.351,.128)
    f.lamp(0xa6b8bf,0,1.221,.139,w-.132,2.108,.015)
    for(const s of both){
      autumn(r,...f.point(s*w*.232,1.228,.149),w*.423,2.104,s,yaw)
      f.box(white,s*w*.476,1.157,.159,.05,2.32,.042)
      f.box(steel,s*.127,1.19,.224,.036,.457,.044)
      f.box(s<0?0xc0c6b8:0xacb9bc,s*w*.232,.542,.157,w*.438,.755,.019)
      f.box(s<0?0xbd2322:green,s*w*.24,1.377,.168,w*.423,.092,.032)
    }
    f.box(white,0,1.118,.163,.068,2.224,.053)
    f.box(white,0,.917,.163,w,.085,.057)
    f.box(green,0,2.553,.086,1.343,.31,.169)
    label(f,'ВЫХОД',0,2.554,.174,1.26,.295,green,white,true)
    f.box(black,0,.008,.858,w+.19,.016,1.52)
    for(let i=0;i<8;i++)f.box(0x474647,0,.019,.235+i*.181,w+.162,.006,.071)
  }
}

export function terminal(r,main,name,x,station){
  const seller=main.tenants.find(t=>t.name===name)
  if(!seller)return
  const prompt=name+' · '+(station==='locker'?'Мои заказы':'Игрушки')
  ;(r.objects??=[]).push({x,z:r.depth/2-1.562,yaw:pi,ground:0,seller,prompt,station,
    read(g){
      const info=closedAt(g,main,seller)
      if(info)return name+' · '+info.label
      if(station==='locker')openParcels(g.ui,main,seller,this)
      else browseRetail(g.ui,this)
      return ''
    }})
}

export function locker(r,main,x){
  const f=display(r,x,r.depth/2,pi),slate=0x303443,sand=0xdfc689
  terminal(r,main,'5Post',x,'locker')
  f.block(0,.381,1.923,.797)
  f.box(slate,0,1.087,.371,1.903,2.174,.723)
  for(const y of [.113,.489,.72,.891,1.079,1.584,1.747,2.073])
    f.box(sand,0,y,.738,1.86,.017,.021)
  for(let i=-2;i<=2;i++)f.box(sand,i*.462,1.093,.736,.017,1.96,.024)
  f.box(black,.225,1.32,.763,.402,.388,.058)
  f.lamp(0x6da9b5,.225,1.34,.798,.334,.271,.019)
  f.lamp(0x1aba55,.236,1.157,.8,.151,.02,.02)
  label(f,'5POST',-.459,1.334,.77,.809,.354,slate)
  label(f,'Получайте здесь',0,1.924,.756,1.626,.249,slate,sand)
}

export function prizeBox(r,x,phone,name='LOVE CLIP'){
  const tone=phone?red:0x9bb64b,f=display(r,x,r.depth/2,pi)
  f.block(0,.392,.786,.818)
  f.box(tone,0,.422,.381,.762,.816,.688)
  f.box(black,0,1.249,.063,.76,.898,.057)
  for(const s of both){
    f.box(tone,s*.361,1.248,.379,.042,.835,.689)
    f.lamp(phone?0xffbe94:0xdcf8a6,s*.352,1.248,.731,.021,.848,.027)
    f.box(steel,s*.114,.679,.744,.142,.197,.028)
    f.box(black,s*.114,.708,.763,.094,.035,.02)
  }
  f.box(tone,0,1.791,.377,.76,.228,.701)
  label(f,phone?'TELEPHONE':name,0,1.796,.742,.689,.143,phone?white:0x2a4b22,phone?red:white,true)
  f.box(black,.032,.278,.743,.324,.193,.026)
  f.box(steel,0,1.655,.392,.619,.026,.031)
  for(let i=0;i<4;i++){
    const u=(i-1.5)*.151,y=1.315+i%2*.179
    f.rod(steel,u,(1.646+y)/2,.392,.008,1.646-y,.008)
    f.ball(toys[i],u,y,.4,.124,.179,.119)
    f.box(white,u,y-.025,.462,.035,.024,.016)
  }
  for(let i=0;i<9;i++){
    const u= (i%3-1)*.201
    f.ball(toys[(i+2)%6],u,.922+(i%2)*.035,.199+Math.floor(i/3)*.204,.219,.172,.181)
  }
  if(!phone)label(f,'20 ₽',0,.783,.751,.204,.09,white,black)
}

function lobby(r,main){
  const front=r.depth/2
  locker(r,main,-12.732)
  prizeBox(r,-15.08,false)
  prizeBox(r,-16.809,true)
  terminal(r,main,'Love Clip',-15.08,'goods')
  const f=display(r,-15.945,front,pi)
  f.block(0,.321,1.176,.624)
  f.lamp(0xe7eadc,0,1.65,.093,2.924,1.892,.12)
  for(const s of both){
    f.box(white,1.45*s,1.615,.189,.11,2.007,.1)
    f.box(steel,.514*s,.486,.513,.043,.958,.041)
  }
  f.box(white,0,.982,.368,1.185,.063,.544)
  for(let i=0;i<9;i++)f.box(0x938776,.11*(i-4),.45,.115,.071,.566,.164)
  label(f,'Вы потерялись?',0,2.207,.169,.922,.166,0xf1ad37,black,true)
  label(f,'Мы поможем!',0,2.044,.169,.913,.156,0xf1ad37,black,true)
  // The actual foyer has a window with a narrow ledge between machines.
  for(const s of both)autumn(r,...f.point(.596*s,1.724,.155),1.182,1.383,s)
  f.box(white,0,1.663,.168,.042,1.277,.041)
  const a=display(r,-20.465,front,pi)
  a.block(0,.54,1.042,1.058)
  a.box(green,0,1.069,.374,.965,2.125,.713)
  a.box(0x498739,0,.557,.846,.972,1.114,.316)
  a.box(black,0,1.404,.745,.686,.479,.054)
  a.lamp(0x638d76,0,1.405,.78,.573,.377,.022)
  a.box(steel,.175,1.12,.832,.242,.031,.17)
  a.box(black,0,.818,1.009,.522,.08,.019)
  label(a,'СБЕРБАНК',0,1.931,.745,.885,.231,0x498739,white,true)
  label(a,'СБЕР',0,.423,1.016,.677,.231,green,white)
  // The other wall holds a glazed notice board and a green entrance frame.
  const info=display(r,-r.width/2,.726,pi/2)
  info.box(green,0,1.538,.07,2.933,1.422,.129)
  for(let i=0;i<4;i++){
    const u=(i-1.5)*.688
    info.box(white,u,1.413,.152,.615,.981,.027)
    info.box(i%2?red:green,u,1.804,.173,.521,.096,.018)
    for(let j=0;j<8;j++)info.box(steel,u,1.66-j*.087,.171,j%3===0?.34:.53,.017,.017)
  }
  label(info,'Информация для покупателей',0,2.081,.169,2.81,.243,green)
  for(const s of both){
    const u=-18.578+s*1.497
    r.kit.box(steel,u,.531,2.917,.067,1.038,.077)
    r.kit.box(steel,u,.531,1.561,.067,1.038,.077)
    r.kit.box(steel,u,1.049,2.239,.079,.078,1.414)
    r.kit.box(steel,u,.276,2.239,.068,.07,1.414)
    r.block(u,2.239,.086,1.489)
  }
}

function portal(r,main,unit,x){
  const tenant=main.tenants.find(t=>t.marketUnit65===unit),wall=-r.depth/2
  if(!tenant)return
  r.directory.push({door:main,tenant})
  r.portals.push({door:main,tenant,x,z:wall+1.236,ground:0,r:1.284})
  const f=display(r,x,wall)
  if(unit==='panda'){
    f.box(0xbfd2aa,0,1.066,.118,2.322,2.132,.173)
    for(let i=0;i<22;i++)f.box(0x9ab088,0,.058+.095*i,.213,2.254,.011,.021)
    for(const s of both)f.box(white,1.164*s,1.056,.138,.074,2.112,.239)
    label(f,'ПАРИКМАХЕРСКАЯ',0,2.282,.202,2.32,.293,0x383675,white,true)
    label(f,'ПАНДА  •  одежда  игрушки  шары',0,2.596,.202,2.32,.327,0x7dac3a,white,true)
    f.box(oak,.953,.638,.63,.574,1.26,.071)
    label(f,'Новое поступление',.953,.813,.679,.524,.135,black)
    label(f,'ИГРУШЕК',.953,.639,.679,.524,.206,black,0xf2da5f)
    f.block(.953,.555,.585,.343)
    return
  }
  f.box(0xc8d7dc,0,1.177,.122,4.889,2.352,.166)
  for(let i=-2;i<=2;i++)f.box(white,1.192*i,1.22,.224,.071,2.446,.122)
  f.box(white,0,.911,.218,4.849,.076,.114)
  f.box(white,0,2.395,.191,4.833,.12,.19)
  f.box(steel,-.159,1.169,.336,.043,.53,.066)
  for(const s of both){
    label(f,'OZON',1.815*s,1.587,.228,1.07,.435,blue)
    f.box(pink,1.813*s,1.339,.234,1.067,.053,.041)
  }
  label(f,'OZON',0,2.678,.239,2.719,.527,blue,white,true)
}

function coldCases(r,art,x,count,kind,title,bg){
  const z=-r.depth/2,step=2.28
  for(let i=0;i<count;i++){
    const u=x+step*(i-(count-1)*.5),f=display(r,u,z)
    f.block(0,.381,step,.804)
    f.box(0x454949,0,1.141,.342,step-.015,2.273,.635)
    art.face(i%2&&kind==='milk'?'cheese':kind,u,1.148,z+.669,step-.071,1.797,0)
    for(const s of both)f.box(white,s*1.105,1.137,.703,.046,2.277,.102)
    for(let row=0;row<5;row++){
      const y=.239+row*.358
      f.box(steel,0,y,.702,2.154,.037,.086)
      for(let j=0;j<4;j++)f.box(j===1?0xf9cd33:white,(j-1.5)*.505,y,.751,.169,.065,.016)
    }
    f.lamp(0xfffcf4,0,2.083,.716,step-.126,.039,.096)
    f.box(bg,0,2.355,.452,step,.468,.569)
    if(i===Math.floor(count/2))label(f,title,0,2.345,.752,step-.034,.433,bg)
  }
}

function oilRack(r,x){
  const f=display(r,x,-r.depth/2)
  f.block(0,.327,2.539,.701)
  f.box(0x8c836a,0,1.064,.074,2.495,2.105,.121)
  for(let row=0;row<5;row++){
    const h=.208+row*.361
    f.box(0xddd2bb,0,h,.381,2.474,.034,.536)
    f.box(0xc89331,0,h,.656,2.474,.066,.023)
    for(let j=0;j<14;j++){
      const u=(j-6.5)*.173,bottle=row>2?0x44301b:0xe1ad31
      f.rod(bottle,u,h+.151,.529,.125,.253,.123)
      f.rod(row>2?0x3e382a:0xf5c23f,u,h+.297,.529,.065,.055,.064)
      f.box(j%3===0?0x9ca74e:white,u,h+.151,.593,.094,.084,.013)
      if(j%2===0)f.box(j===4?0xfdd333:white,u,h,.673,.137,.057,.016)
    }
  }
  f.box(green,0,2.309,.309,2.474,.422,.551)
  label(f,'Масло и соусы',0,2.307,.594,2.413,.371,green)
}

function bins(r,x){
  const f=display(r,x,r.depth/2,pi)
  f.block(0,.392,6.395,.846)
  f.box(0x31332b,0,.331,.382,6.31,.662,.724)
  const tones=[0x92b634,0xcb3318,0x49862c,0xcf6031,0xc5291c,0x709a39,0xbd4826,0xda9239]
  for(let i=0;i<8;i++){
    const u=.784*(i-3.5)
    f.box(black,u,.876,.391,.744,.289,.612,0,0,.159)
    for(const s of both)f.box(0x424044,u+s*.351,.966,.406,.041,.273,.687,0,0,.159)
    for(let j=0;j<12;j++){
      const c=(j%4-1.5)*.144,v=Math.floor(j/4)
      f.ball(tones[i]+(j%3)*0x021302,u+c,1.122-.029*v,.213+v*.193,.166,.162,i===2?.231:.168)
    }
    f.box(0x484939,u,.892,.734,.747,.208,.034)
    f.box(i%3===0?0xffd534:white,u,.881,.761,.183,.092,.032)
  }
  f.box(0x527639,0,2.187,.169,6.31,.629,.265)
  label(f,'ФРУКТЫ   •   ОВОЩИ',0,2.184,.308,4.538,.558,0x527639)
}

// Within the measured one-storey footprint reserve the rear strip for
// the two customer units and stock rooms. Keep a clear diagonal from
// the main steps to the bread counter through the shorter gondolas.
export function liebHall65(r,art,rack){
  const main=r.door.b.doors.find(d=>d.alternate==null&&d.tenants.includes(r.tenant))
  r.directory=[]
  r.portals=[]
  entrances(r,main)
  lobby(r,main)
  portal(r,main,'ozon',-17.683)
  portal(r,main,'panda',10.34)
  coldCases(r,art,-8.653,5,'milk','Молоко и сыр',0x699cbb)
  coldCases(r,art,3.994,1,'frozen','Замороженные продукты',0x418fa9)
  coldCases(r,art,16.22,4,'drink','Напитки',0x548138)
  oilRack(r,7.649)
  bins(r,6.254)
  aisleStop(r,-8.667,-4.88,'Выбрать · Молоко и сыр',['Молоко','Сыры','Кисломолочное'])
  aisleStop(r,3.994,-4.88,'Выбрать · Заморозка',['Заморозка'])
  aisleStop(r,15.675,-4.88,'Выбрать · Напитки',['Безалкогольные напитки'])
  aisleStop(r,6.271,4.878,'Выбрать · Овощи и фрукты',['Овощи и фрукты'])
  // Left of the two checkouts the vestibule opens onto the produce bins.
  lane(r,-4.91,2.744,1,true)
  rack(-13.938,-3.501,.429,2)
  rack(-10.913,-3.51,-.85,3)
  rack(-7.988,-3.479,-1.422,6)
  rack(-8.129,1.626,3.624,1)
  rack(-1.957,-1.325,3.451,0)
  rack(2.392,-3.003,2.868,7)
  rack(5.485,-3.033,2.685,4)
  rack(8.541,-3.032,2.694,5)
  rack(11.947,-3.023,3.548,2)
  rack(15.112,-2.945,3.116,1)
  rack(18.274,-3.153,3.145,3)
  const k=r.kit
  for(const x of [-18.549,-10.141,4.579,14.777]){
    const z=4.385
    k.box(0x4e5337,x,2.812,z,2.996,.448,.097)
    for(const s of both)k.box(steel,x+1.153*s,(r.height+2.812)*.5,z,.014,r.height-2.812,.015)
    board(r,x<0?'Пятёрочка':'Свежие продукты',x,2.812,z-.053,2.944,.427,green,pi)
    board(r,x<-15?'Выход':x<0?'Кассы     →':'Овощи и фрукты',x,2.812,z+.053,2.945,.424,green)
  }
}

function ozon(r){
  const left=-r.width/2,wall=-r.depth/2,z=r.zCounter
  const k=r.kit
  const body=r.tenant.medical65?white:oak
  r.block(0,z+.061,3.215,.956)
  for(const s of both){
    const u=s*.759
    k.box(body,u,.511,z,1.511,.977,.84)
    k.box(0xc6a588,u,.973,z,1.529,.041,.886)
    k.box(white,u,.087,z,1.511,.147,.887)
    k.box(black,u,1.197,z,.069,.378,.122)
    k.box(black,u,1.336,z,.468,.297,.102)
  }
  const f=display(r,.449,wall)
  f.label('ozon-tapes',276,298,(g,W,H)=>{
    g.fillStyle=css(blue);g.fillRect(0,0,W,H)
    g.lineWidth=28;g.strokeStyle=css(pink)
    for(let i=-1;i<8;i++){
      const y=i*74
      g.beginPath();g.moveTo(-26,y);g.lineTo(W+25,y-181);g.stroke()
    }
    text(g,'OZON',W*.5,H*.456,W*.97,'900 84px Arial')
  },0,1.486,.152,2.591,2.91)
  for(const s of both)f.box(steel,s*1.315,1.5,.099,.063,3,.171)
  // Two changing booths with a common rail and dark gathered curtains.
  const a=display(r,left,.778,pi/2)
  a.block(0,.643,2.917,1.327)
  for(let i=-1;i<=1;i++)a.box(white,i*1.416,1.333,.667,.083,2.666,1.292)
  a.box(white,0,2.515,1.259,2.901,.254,.198)
  for(let i=0;i<2;i++){
    const u=i*1.405-.703
    for(let j=0;j<12;j++){
      const tone=j%2?0x343336:0x24242c
      a.box(tone,u+(j-5.5)*.107,1.256,1.216+(j%2)*.056,.118,2.125,.081)
    }
    label(a,'ПРИМЕРОЧНАЯ',u,2.494,1.365,1.184,.148,white,black)
  }
  const right=display(r,-left,.684,-pi/2)
  right.block(0,.366,2.398,.769)
  right.box(oak,0,.95,.386,2.288,.085,.691)
  for(const s of both)right.box(oak,s*1.096,.451,.387,.059,.904,.676)
  right.box(black,0,1.064,.251,.079,.337,.071)
  right.box(black,0,1.257,.323,.622,.37,.075)
  right.lamp(0x89b8c2,0,1.261,.367,.554,.302,.027)
  right.box(black,0,1.016,.591,.515,.051,.172)
  label(right,'ОТКРОЙ НОВОЕ',0,1.78,.089,2.268,.513,blue)
  k.box(white,-1.908,1.266,wall+.066,1.951,2.531,.079)
  for(let j=0;j<12;j++)k.box(j%2?0x303034:0x262529,-2.719+j*.144,1.234,wall+.142+(j%2)*.053,.145,2.412,.067)
  k.box(0xacafac,2.367,1.129,wall+.104,1.103,2.258,.142)
  k.box(steel,1.948,.997,wall+.24,.152,.096,.178)
}

function panda(r){
  const z=-r.depth/2
  desk(r,oak,green,2.41)
  const f=display(r,0,z)
  f.box(green,0,1.57,.087,3.97,1.158,.158)
  label(f,'ПАНДА',0,1.736,.171,3.697,.672,green)
  label(f,'одежда   •   игрушки   •   шары',0,1.259,.173,3.758,.271,green)
  for(const s of both){
    const a=display(r,s*r.width/2,.095,-s*pi/2)
    a.block(0,.371,5.375,.754)
    for(let i=0;i<3;i++){
      const u=(i-1)*1.776
      a.box(oak,u,1.098,.177,1.757,2.142,.274)
      for(let j=0;j<4;j++){
        const y=.229+j*.479
        a.box(white,u,y,.482,1.748,.051,.49)
        for(let l=0;l<5;l++){
          const x=u+(l-2)*.326,c=toys[(i+j+l)%6]
          if(j===3||s<0&&j===0){
            a.ball(c,x,y+.211,.509,.221,.313,.207)
            for(const sign of both)a.ball(c,x+sign*.092,y+.348,.526,.102,.102,.088)
            a.box(white,x,y+.236,.618,.04,.034,.019)
          }else{
            a.box(c,x,y+.173,.51,.288,.313,.306)
            a.box(white,x,y+.19,.674,.193,.068,.015)
          }
        }
      }
    }
    if(s>0){
      // A low rail of children's tops faces the gift shelves.
      const rail=display(r,1.927,z+.374)
      rail.block(0,.775,1.007,.709)
      rail.box(steel,0,1.692,.737,1.024,.049,.048)
      for(const sign of both)rail.box(steel,.496*sign,.859,.725,.034,1.711,.031)
      for(let j=0;j<4;j++){
        const c=toys[j+2],x=(j-1.5)*.216
        rail.box(steel,x,1.616,.727,.018,.167,.017)
        rail.box(c,x,1.231,.717,.109,.605,.411)
        rail.box(c,x,1.304,.936,.12,.366,.138,.3,0,-.179)
        rail.box(white,x,1.034,.945,.118,.053,.107)
      }
    }
    label(a,s<0?'ИГРУШКИ':'ПОДАРКИ',0,2.391,.223,2.226,.387,green)
    for(let j=0;j<4;j++){
      const x=s*1.771+(j-1.5)*.189,y=2.144+.267*(j%3)
      f.rod(steel,x,y*.5,.564,.011,y,.011)
      f.ball(toys[j+1],x,y,.564,.379,.451,.383)
    }
  }
}
export function liebUnit65(r){
  if(r.tenant.marketUnit65==='ozon')ozon(r)
  else panda(r)
}
