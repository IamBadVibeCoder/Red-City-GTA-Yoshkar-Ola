import {board} from './food-supermarket-front.js'
import {css,print,text} from './press.js'

const both=[-1,1]
const coal=0x272527,stone=0xbcb7af,bone=0xf2eee6,glass=0xa9bbc0,brass=0xb38349
const outfits=[0x963c37,0x29354a,0xe3cebc,0xc2833b,0x386758,0x512638,0x6a7281]
const brand={
  Smart:0x124b96,'Оза':0xc32c26,'Фан Кидс':0x58ab3c,Warpoint:0x29389f,'Аура':0x296aba,
  'Здравсити':0x05885b,'DDX Fitness':0x25222c,'М.Косметик':0xc52c52,'Хан Казан':0xbf2e2e,
  'Томас':0xee8b2e,'Ананас Сервис':0x223355,'Сбербанк':0x20844f,'Бристоль':0xa82625,
  'Хлебница':0x9c663c,'Офисмаг':0xc72d22,'Эконом':0x3c393c,'Вкус морей':0x285678,
  'Магнит':0xc7222f,'М.Видео':0xca2131,'ДНС':0xcf4917,'Билайн':0xe9a71b,'МТС':0xc3202a,
  'Мегафон':0x066138,'Вита Экспресс':0x25708a,'Сернурский сырзавод':0x205245,
  'Линии Любви':0xb31f31,'Простая еда':0x8c3227,'Плёс':0x036396,'Coffee Like':0x201e1c,
  'Ozon':0x0542cd,'Sunlight':0xc82035,'Sokolov':0x222325,'Читай-город':0x006698,
  'Gloria Jeans':0x36333b,'36,6':0x157185,'Ладушка':0x143c66,'S Parfum&Cosmetics':0x423a3c,
  'Fix Price':0x314692,'Рубль Бум':0xb02923,'Народная столовая':0xb12f1c,
  'Сашенька':0xc7427a,'Faberlic':0x3e3134,'Юничел':0x294278,'Максавит':0x047773,
}
function department(t){
  if(!t)return 'map'
  const type=t.type
  if(type==='cinema')return 'cinema'
  if(/curtain|fabric|dry_cleaning/.test(type))return 'cloth'
  if(/shoe/.test(type))return 'shoes'
  if(type==='toys'||type==='baby_goods'||type==='indoor_playground')return 'toys'
  if(type==='hardware'||type==='doityourself')return 'tools'
  if(type==='jewelry'||type==='pawnbroker'||type==='optician')return 'jewel'
  if(/clothes|bag|shoe|tailor|outdoor/.test(type))return 'style'
  if(/electronics|computer|mobile_phone|hifi|telecommunication/.test(type))return 'phones'
  if(/fast_food|cafe|bar|restaurant|tea|bakery/.test(type))return 'coffee'
  if(/furniture|bed|doors/.test(type))return 'furniture'
  if(/pharmacy|clinic|beauty|hairdresser|chemist|cosmetics/.test(type))return 'health'
  if(/pet|seafood|dairy|grocery|food|supermarket|butcher|convenience|books|outpost|houseware|stationery|variety_store/.test(type))return 'shelves'
  return 'office'
}

function stock(f,kind,a,t,index){
  const {box,bulb,ball,banner,span}=f
  const w=Math.min(span-.32,5.08)
  if(kind==='cinema'){
    box(0x572d73,0,1.23,-1.484,w,2.414,.108)
    box(0x6b4193,0,.488,-.734,w,.965,.541)
    box(0x271c2b,0,1.029,-.686,w,.088,.72)
    for(const s of both){
      box(coal,s*w*.194,1.448,-.925,.518,.337,.163)
      bulb(0xa6c0dc,s*w*.194,2.071,-1.033,.984,.392,.077)
    }
    banner('КАССЫ',0,.622,-.451,w*.634,.347,0x68328d)
    return
  }
  const each=(gap,count,cb)=>{for(let i=0;i<count;i++)cb((i-(count-1)*.5)*gap,i)}
  const tone=n=>outfits[(index+n)%outfits.length]
  if(t.century61&&['Геркулес','Царица'].includes(t.name)){
    const water=t.name==='Царица'
    for(let i=0;i<4;i++){
      const y=.35+i*.526
      box(bone,0,y,-.682,w,.063,.655)
      const n=water?7:11
      each((w-.193)/n,n,(u,j)=>{
        const shade=water?0x6eafcd:tone(i*3+j)
        ball(shade,u,y+.21,-.512,.249,.376,.22)
        box(water?0xc2ece4:bone,u,y+.222,-.416,.176,.094,.035)
      })
    }
  }else if(t.type==='fishing'){
    // Low grey vitrines and rod tubes above the windowsill of unit 6.
    for(const a of both){
      const x=a*w*.319
      box(0xb4b5af,x,.321,-.386,w*.337,.604,.533)
      for(const j of [0,1,2]){
        const y=.637+.476*j
        box(0xd7d8d1,x,y,-.379,w*.346,.029,.55)
        each(w*.038,8,(u,i)=>{
          const h=.123+.076*((i+j)%3)
          box(tone(i+j),x+u,y+.021+h*.5,-.232,.119,h,.143)
          box(0xf7ecc9,x+u,y+.064,-.156,.098,.039,.008)
        })
      }
    }
    each(w*.077,11,(x,i)=>{
      box(0x303636,x,1.156,-1.141,.036,2.227,.034)
      box(i%2?brass:0x7e9439,x,1.363,-1.139,.038,.057,.038)
    })
  }else if(kind==='cloth'){
    box(0xe4cdb0,0,1.228,-1.296,w,2.38,.211)
    box(brass,0,2.182,-.931,w,.073,.064)
    const count=Math.floor(w/.113)
    each(w/count,count,(x,i)=>{
      const cloth=tone(Math.floor(i*4/count))
      const short=i%2===1
      const h=t.type==='dry_cleaning'?1.11+(i%7)*.053:1.923
      box(brass,x,2.112,-.932,.015,.083,.013)
      box(cloth,x,2.081-h/2,short?-.993:-.919,w/count+.011,h,.096)
    })
    box(bone,0,.298,-.466,w,.544,.431)
    each(w/5,5,(x,i)=>{
      for(let j=0;j<3;j++)box(tone(i+j),x,.61+j*.112,-.465,w*.18,.097,.416)
    })
  }else if(kind==='shoes'){
    box(0x48322a,0,1.133,-1.489,w,2.283,.086)
    const repair=t.type==='shoe_repair'
    for(let j=0;j<3;j++){
      const z=j>0?-1.03:-.476,y=j>0?.791+.571*j:.716
      box(0xb18a5d,0,y,z,w,.071,.644)
      if(!j)box(0xab7852,0,y*.5,z,w,y,.579)
      each(w/6,6,(x,i)=>{
        const c=i%3===0?bone:(i+j)%3===1?coal:0x9a6348
        box(0xdac29e,x,y+.066,z,.29,.05,.149)
        box(c,x,y+.139,z,.283,.095,.145)
        box(c,x+.079,y+.202,z,.141,.156,.141)
      })
    }
    if(repair)banner('НАБОЙКИ   •   ПОДОШВЫ',0,.405,-.165,w*.934,.284,0x403530)
  }else if(kind==='tools'||kind==='toys'){
    const tools=kind==='tools'
    box(tools?0xa9a59e:0xf2dfa7,0,1.021,-1.41,w,2.049,.135)
    for(let j=0;j<3;j++){
      const y=.671+.532*j,z=j?-.943:-.426
      box(bone,0,y,z,w,.064,.703)
      if(!j)box(a,0,y*.5,z,w,y,.63)
      each(w/6,6,(x,i)=>{
        if(tools){
          const c=i%2===0?0xc7662e:0x466583
          box(c,x,y+.227,z,w*.126,.381,.269)
          box(stone,x,y+.286,z+.142,w*.091,.147,.024)
          box(coal,x,y+.177,z+.139,w*.089,.033,.012)
        }else if((i+j)%2===0){
          ball(tone(i+j),x,y+.202,z,.316,.329,.32)
          box(bone,x,y+.061,z,.276,.039,.249)
        }else{
          box(tone(i+j+2),x,y+.152,z,w*.13,.142,.263)
          box(tone(j+1),x,y+.249,z,w*.085,.126,.216)
          for(const s of both)ball(coal,x+s*w*.039,y+.102,z+.136,.079,.087,.042)
        }
      })
    }
  }else if(kind==='style'){
    // Coats on hangers behind the window mannequins.
    box(coal,0,1.928,-1.34,w,.044,.045)
    each(w/10,10,(x,i)=>{
      const h=.68+(i%4)*.078
      box(0xe1ded4,x,1.84,-1.34,.019,.19,.014)
      box(tone(Math.floor(i/3)),x,1.76-h/2,-1.34,w/10-.039,h,.163)
    })
    for(const s of both){
      const x=s*w*.257
      const color=tone(s>0?0:1)
      box(bone,x,.101,-.566,.603,.161,.578)
      for(const q of both){
        box(coal,x+q*.113,.572,-.566,.136,.853,.177)
        box(0x604536,x+q*.113,.212,-.513,.133,.113,.292)
        box(color,x+q*.247,1.211,-.57,.108,.574,.158,-q*.143)
      }
      box(color,x,1.222,-.569,.406,.633,.248)
      box(bone,x,1.565,-.568,.126,.159,.124)
      ball(bone,x,1.729,-.55,.238,.308,.241)
      box(coal,x,1.005,-.438,.407,.072,.018)
      box(brass,x,1.005,-.424,.093,.076,.022)
    }
  }else if(kind==='jewel'){
    box(0x85424c,0,1.38,-1.54,w,2.184,.086)
    box(bone,0,.433,-.705,w,.716,.857)
    box(a,0,.507,-.259,w,.439,.052)
    for(const j of [0,1]){
      const v=-.477-.413*j
      box(stone,0,.794+.123*j,v,w,.058,.399)
      each(w/6,6,(x,i)=>{
        const h=.189+.082*((i+j)%3)
        ball(j?coal:bone,x,.785+h*.47+.117*j,v,.307,h,.227)
        for(const s of both)box(brass,x+s*.044,.782+h*.53+.117*j,v+.114,.021,.143,.017,-s*.54)
        box(i%2?0xffd686:0xe9b358,x,.78+h*.31+.117*j,v+.117,.047,.047,.034,.754)
      })
    }
    for(const s of both)box(stone,s*(w/2-.034),1.052,-.288,.057,.597,.059)
    box(bone,0,1.37,-.69,w,.045,.902)
    bulb(0xffefd7,0,1.335,-.296,w,.017,.089)
  }else if(kind==='phones'){
    box(0xcfd4d7,0,1.38,-1.52,w,2.177,.066)
    if(t.type==='mobile_phone'||t.type==='electronics_repair'){
      for(let j=0;j<3;j++)each(w/9,9,(x,i)=>{
        box(tone(i+j),x,1.26+j*.371,-1.451,.185,.257,.065)
        box(coal,x-.057,1.34+j*.371,-1.413,.046,.069,.023)
      })
    }else{
      for(const s of both){
        box(coal,s*w*.241,1.62,-1.405,w*.465,.734,.063)
        bulb(s===1?0x345882:0x00717b,s*w*.241,1.62,-1.362,w*.443,.668,.026)
        banner(s===1?'4K • UHD':'SMART TV',s*w*.241,1.64,-1.343,w*.407,.28,s===1?0x345882:0x00717b)
      }
    }
    box(bone,0,.456,-.72,w,.896,.702)
    box(coal,0,.93,-.7,w+.13,.097,.823)
    box(a,0,.49,-.363,w-.077,.583,.019)
    each(w/6,6,(x,i)=>{
      box(0x676f78,x,1.043,-.66,.067,.211,.119)
      box(coal,x,1.189,-.643,.152,.322,.049)
      bulb(i%2?0x508acc:0x6d517a,x,1.196,-.61,.131,.279,.021)
      box(bone,x,.998,-.41,.166,.031,.087)
    })
  }else if(kind==='coffee'){
    box(0x3e3027,0,1.039,-1.49,w,2.077,.07)
    for(const s of both)banner(s===1?'НАВЫНОС':'МЕНЮ',w*.241*s,1.761,-1.44,w*.433,.557,coal)
    box(0xbe8f65,0,.487,-.728,w,.946,.674)
    box(coal,0,.458,-.362,w,.681,.062)
    box(coal,0,.995,-.721,w+.093,.082,.791)
    banner(t.name,0,.511,-.326,w*.72,.387,coal)
    for(const s of both){
      box(0x635852,w*.249*s,1.281,-.68,.64,.484,.519)
      box(coal,w*.249*s,1.288,-.411,.518,.181,.036)
      each(.168,3,(x,i)=>box(i%2?bone:a,w*.244*s+x,1.612,-.67,.132,.179,.137))
    }
  }else if(kind==='furniture'){
    box(tone(5),0,.317,-.821,w,.472,1.11)
    box(tone(5),0,.759,-1.305,w,.592,.22)
    for(const s of both){
      box(tone(5),s*(w*.5-.096),.681,-.776,.235,.391,1.059)
      box(bone,s*w*.281,.777,-1.093,.416,.431,.223,.348*s)
    }
    box(0xa38863,0,1.697,-1.512,w*.637,.803,.037)
    box(bone,0,1.698,-1.481,w*.607,.697,.028)
    for(const s of both)ball(tone(s===1?1:2),s*w*.062,1.713,-1.459,.513,.512,.077)
  }else if(kind==='shelves'||kind==='health'){
    const medicine=kind==='health'
    box(medicine?0xe1ede1:0x604632,0,1.103,-.918,w,2.136,.186)
    for(let j=0;j<4;j++){
      const y=.368+j*.435
      box(t.name==='Fix Price'?0x69b425:medicine?bone:0x544235,0,y,-.624,w,.062,.589)
      each(w/10,10,(x,i)=>{
        const h=.24+.074*((j+index+i>>1)%2)
        const c=medicine&&i%3?bone:tone(Math.floor((i+j)/3)+j)
        box(c,x,y+h*.5+.032,-.514,w*.089,h,.277)
        box(c===bone?0x459590:bone,x,y+.151,-.372,w*.067,.059,.013)
      })
    }
    if(t.type==='pharmacy'){
      for(const [w,h] of [[.147,.576],[.576,.147]])bulb(0x319447,.031,1.419,-.141,w,h,.064)
    }
  }else{
    for(const s of both){
      box(0x9ca5a7,w*.243*s,1.485,-1.411,w*.429,1.733,.047)
      for(let i=0;i<5;i++)box(0xd0d5d6,w*.243*s,.941+i*.248,-1.361,w*.429,.095,.028)
      box(a,w*.217*s,.507,-.716,w*.412,.798,.499)
      box(bone,w*.217*s,.944,-.696,w*.436,.084,.607)
      box(coal,w*.217*s,1.155,-.689,.419,.298,.05)
      box(bone,w*.217*s,1.027,-.47,.227,.072,.137)
    }
  }
}

function trim(name,t,index,kind,r){
  if(t.coliseum62){
    if(t.name==='Книга+')return 0x23201c
    if(t.name==='Дом книги')return 0x316747
    if(t.name==='МебельЕР')return 0x902821
  }
  if(t.century61){
    const c={'Геркулес':0x22272d,'Царица':0x578bb1,'M-Cosmetics':0x61545d,'Яблоко':0x232938,
      'Пирожкофф':0xbd782b,'Оптика Хрусталик':0x364973,'Ленара':0x99373b,'Милавица':0x9b373b}[name]
    if(c)return c
  }
  if(r.profile.code==='aurora')return 0x3b5376
  if(r.profile.code==='zelen'&&kind==='style')return 0x5c1620
  return brand[name]??(kind==='jewel'?0x832530:kind==='style'?coal:outfits[(index+3)%outfits.length])
}
function emptyFront(f,r,index){
  const {box,banner,span:s}=f
  box(0xa3a5a6,0,1.288,-.189,s,2.462,.233)
  for(let i=0;i<22;i++)box(0x868887,0,.134+i*.108,-.056,s,.019,.043)
  box(r.accent,0,1.425,-.009,s*.774,1.127,.075)
  banner(index%2?'ИНФОРМАЦИЯ':'СХЕМА ТЦ',0,1.676,.033,s*.689,.384,r.accent)
  banner('У ВХОДА',0,1.263,.033,s*.588,.246,r.accent)
}

export function store(r,s,z,span,unit,i,ground=0){
  const {kit:k,profile:{hall,code}}=r
  const yaw=-s*Math.PI/2
  // Local u runs along the frontage. +v points out to the corridor.
  function solid(shape){
    return (color,u,y,v,w,h,d,tilt=0)=>k[shape](color,s*(hall-v),ground+y,z+s*u,w,h,d,yaw,tilt)
  }
  const box=solid('box'),bulb=solid('lamp'),ball=solid('ball')
  const banner=(name,u,y,v,w,h,c,ink='#fff')=>board(r,name,s*(hall-v),ground+y,z+s*u,w,h,c,yaw,ink,true)
  const f={box,bulb,banner,ball,span}
  const t=unit?.tenant,kind=department(t)
  const name=t?.name||r.scene.name
  const color=unit?trim(name,t,i,kind,r):r.accent
  const edge=code==='fresh53'||code==='aurora'||code==='ananas'?0xe8e5de:0x555353
  const width=span-.054
  const ceiling=ground===0&&code==='planet'?3.76:3.106
  box(bone,0,1.517,-1.612,span,3.019,.089)
  for(const a of both){
    box(bone,a*span*.5,1.54,-.862,.069,3.08,1.683)
    box(edge,a*(width*.5-.031),1.236,.008,.078,2.431,.112)
    box(edge,a*.656,1.225,.026,.057,2.442,.059)
    box(bone,a*.057,1.116,.061,.041,.417,.059)
  }
  box(edge,0,2.448,.011,width,.082,.14)
  box(edge,0,.071,.011,width,.091,.119)
  box(bone,0,2.779,-.838,width,.709,1.607)
  box(color,0,2.821,-.004,width,.669,.204)
  bulb(0xffedd5,0,2.403,-.346,width-.217,.034,.137)
  if(ceiling>3.32)box(bone,0,3.447,-.033,width,.575,.12)
  const floor=t?.level
  const heading=r.door.b.kyrliHall||code==='west46'||code==='century61'?name:floor<0?name+'   ↓   цоколь':floor>(ground?2:1)?name+'   ↑   '+floor+' этаж':name
  banner(heading,0,2.828,.104,width-.108,.621,color,name==='Билайн'?'#261f1d':'#fff')
  if(unit){
    stock(f,kind,color,t,i)
    r.windows.push([s*hall,z,ground,width])
    // Narrow door leaves and anti-collision strips across the glass.
    box(stone,0,1.201,.044,.025,2.342,.021)
    for(const a of both){
      box(color,a*.331,1.291,.054,.541,.041,.016)
      box(0xe4c56a,a*.431,1.417,.058,.098,.098,.008,.785)
    }
    const col=.873*width
    for(const a of both){
      const extent=Math.max(.157,(col-1.397)*.499)
      const x=a*(.778+extent*.5)
      box(glass,x,2.252,.031,extent,.019,.047)
      box(0xceccc4,x,.265,.031,extent,.031,.049)
    }
    // A projecting double-sided blade makes it possible to spot a tenant
    // while standing at the end of the arcade.
    const tip=s*(hall-.644),level=ground+2.335
    k.box(color,tip,level,z+s*.964,1.235,.487,.094)
    for(const a of both){
      const short=name.length>17?name.split(' ')[0]:name
      print(r,'blade'+name+color,162,61,(g,W,H)=>{
        g.fillStyle=css(color);g.fillRect(0,0,W,H)
        text(g,short,W*.5,H*.536,W*.945,'bold 34px sans-serif',name==='Билайн'?coal:bone)
      },tip,level,z+s*.964+.052*a,1.171,.461,a<0?Math.PI:0,false)
    }
    r.portals.push({...unit,x:s*(hall-.98),z,ground,r:1.291})
  }else emptyFront(f,r,i)
}
