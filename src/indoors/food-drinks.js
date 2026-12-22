import {ruemPinta66} from './ruem-pinta66.js'
import {workBar65} from './work-bar65.js'
import {draughtDecor64,counter64} from './draught64.js'
import {draughtDecor,regionalCounter} from './draught63.js'
import {retailDrinks} from './bottles62.js'
import {compactDrinks,drinksBay} from './taprooms62.js'
import {css,print,text} from './press.js'
import {desk,display} from './retail-fixtures.js'
import {localMenu} from './refreshment.js'
import {shelfRows} from './food-merchandise.js'
import {aisleStop,board} from './food-supermarket-front.js'
import {glass as pane,closeGlass} from './food-cases.js'

const pi=Math.PI,turn=pi/2,both=[-1,1]
const yellow=0xf5c62a,slate=0x323234,coal=0x202021,cream=0xf2eee6,glass=0xaacacf
const oak=0x9d6943,walnut=0x673f24,steel=0x9ea0a0
const paints={
  tealand:[0xb22632,0xf5c345,'Тилэнд'],
  teaShop:[0x4b623f,0x927456,''],
  local:[yellow,0x211e21,'Медведевское'],bristol:[0xc01c27,0xd3cfc5,'Бристоль'],
  red:[0x992d21,0x875338,'Красное & Белое'],tap:[0xb72727,0x644633,'Пивоман'],
  cellar:[0x493534,0xc0a37a,''],village:[0x3e6044,0xd8b363,''],yeti:[0x6a4830,0x6d5038,'Чайный Йети']
}
export function drinkLayout(d,t,layout){
  const key=t.name,kind=retailDrinks(t),rus=t.draft62==='rusalka'
  if(t.pivteka63==='work'&&d.b.id===6339&&key==='На работе'){
    // The bakery occupies the opposite corner of this building.
    const width=7.21,depth=6.733,height=3.237
    const profile={code:'work65',family:'drinks',brand:key,tap:true,kind,hyper:true,
      w:width,d:depth,h:height,evidence:'part',linear:true,grid:.605,entryPositions:[0],
      color:0xd9cdb6,accent:0x452a24,trim:0xf2bb32,tiles:0x9e8d76,
      ceiling:0xc9c5b7,rib:0xaaa18f}
    return {...layout,width,depth,height,profile}
  }
  if(rus||t.draft62==='pivteka'){
    const width=rus?12.56:11.7,depth=rus?6.68:6.7,height=3.21
    const profile={code:t.draft62,family:'drinks',brand:key,tap:!rus,kind,
      w:width,d:depth,h:height,evidence:rus?'hall':'part',linear:true,grid:.602,wood:rus,
      hyper:true,entryPositions:rus?[-3.8,3.8]:[-.94],tiles:rus?0x967655:0xd9d3c7,
      color:rus?0xeee9d9:0xe4ddca,rib:0xbdb6a9,accent:rus?0x2765aa:0xb32626,
      trim:rus?0xffffff:0xe4ac20,ceiling:rus?0xe1dcc8:0xe8e5df}
    return {...layout,width,depth,height,profile}
  }
  const code=t.semUnit==='pint15'?'tap':key==='Медведевское'?'local':key==='Бристоль'?'bristol':
    /красное.?(?:и)?\s?белое/iu.test(key)?'red':key==='Пивоман'?'tap':
      t.type==='tea'?key==='Чайный Йети'?'yeti':key==='Тилэнд'?'tealand':'teaShop':kind==='tap'?'village':'cellar'
  const [accent,trim,name]=paints[code]
  const tap=code==='local'||code==='tap'||code==='village'
  const height=Math.min(3.49,layout.height),width=Math.min(tap?9.12:12.32,layout.width)
  const depth=Math.min(tap?10.43:13.97,layout.depth)
  const wood=code==='yeti'||code==='red'||code==='tap'
  const profile={code,kind,w:width,d:depth,h:height,family:'drinks',wood,accent,trim,brand:t.semUnit==='pint15'?key:name||key,
    evidence:code==='yeti'?'part':code==='cellar'||code==='village'||code==='teaShop'?'analogue':'chain',
    tap,linear:true,grid:code==='bristol'?.742:.609,hyper:code!=='yeti',route:code==='yeti'?'table':null,
    tiles:wood?0x967555:0xd9d3c7,color:code==='yeti'?0x453531:code==='red'?0xd1a688:0xe9e6db,
    ceiling:code==='yeti'||code==='bristol'?0x373435:0xe6e1d7,
    rib:code==='red'?0xe2dbcf:code==='bristol'||code==='yeti'?0x4b4949:0xc2bdb4}
  if(t.name==='Пивтека')Object.assign(profile,{accent:0xb12326,trim:0xfac544,tiles:0xd9d3c7,
    color:0xeee7d6,ceiling:0xeeeae0,brand:'ПИВТЕКА',evidence:'chain'})
  if(t.semUnit==='pint15')Object.assign(profile,{accent:0x322e2a,trim:0xeabb47,ceiling:0x252327,evidence:'part'})
  if(t.poleUnit==='draft')Object.assign(profile,{accent:0x452922,trim:0xe8a04a,tiles:0xddd2bb,
    ceiling:0xe6ded7,rib:0x655144,evidence:'hall'})
  if(t.petrovaUnit==='cat')Object.assign(profile,{accent:0x49332b,trim:0x607cb6,color:0xf0e8dd,tiles:0xcabeb0,
    ceiling:0xf7eee3,rib:0xece5db,evidence:'hall',blueTaps:true})
  if(t.semUnit==='beer16')Object.assign(profile,{accent:0xe0b72f,trim:0x252525,evidence:'hall'})
  draughtDecor(profile,t,d)
  draughtDecor64(profile,t)
  if(d.b.id===20427&&key==='Пинта Хаус'&&kind==='tap')Object.assign(profile,{
    ruemPinta:true,evidence:'part',tiles:0xe9ddd1,color:0x292320,rib:0x574743,ceiling:0x36302f,
    accent:0x292425,trim:0xf9b233})
  return {...layout,width,depth,height,profile}
}

function bottle(k,x,y,z,tone,id){
  const label=id===0?0xc33819:id===1?0xdeb05b:cream
  k.rod(tone,x,y+.107,z,.117,.211,.117)
  k.rod(label,x,y+.136,z,.122,.106,.122)
  k.flare(tone,x,y+.24,z,.121,.064,.121)
  k.rod(id===0?0x3d2923:0xf2c446,x,y+.286,z,.053,.044,.053)
  k.box(id===1?coal:cream,x,y+.147,z+.062,.057,.021,.009)
}

function packs(r,x,y,z,offset){
  const k=r.kit
  for(let n=0;n<6;n++){
    const u=x+(n-2.5)*.136,a=(n+offset)%3
    bottle(k,u,y,z,[0x533024,0x5d331c,0xa05d26][a],a)
  }
}
function drinksHeader(r,s,x,z,w,title){
  const p=r.profile,k=r.kit
  const marker=p.code==='local'?'#222':'#fff'
  const color=p.code==='red'?walnut:p.accent
  k.box(color,x,2.411,z,w,.348,.096,-s*turn)
  board(r,title,x-s*.053,2.41,z,w-.19,.277,color,-s*turn,marker,true)
}

function drinksBays({alcohol,wine,tap,cold}){
  if(!cold){
    if(wine)return [['Орехи',['nuts','nuts','nuts']],['Шоколад',['candy','candy','candy']],['Закуски',['nuts','candy','nuts']]]
    if(alcohol)return [
      ['Снеки',['nuts','crisps','jerky','crisps','jerky']],
      [tap?'Рыба и кальмар':'Закуски',['jerky','crisps','jerky','nuts','jerky']],
      ['Орехи и снеки',['nuts','crisps','nuts','jerky','nuts']]]
    return [['Закуски',['nuts','crisps','cookies','crisps','nuts']],
      ['Сладости',['candy','crisps','nuts','crisps','candy']],['Ужин',['tub','meat','cans','meat','tub']]]
  }
  const main=!alcohol?['Вода',['water','cola','water','juice','water']]:
    wine?['Вино  ·  18+',['vintage','spirits','vintage','spirits','vintage']]:
    tap?['Пиво  ·  18+',['lager','dark','lager','lager','lager']]:
    ['Алкоголь  ·  18+',['lager','vintage','spirits','vintage','lager']]
  const soft=wine?['Соки',['juice','juice','water','water','juice']]:['Квас и лимонад',['cola','cola','water','cola','cola']]
  return [main,soft,['Вода',['water','water','water','water','water']]]
}
function sides(r,stock,s){
  const {width:w,depth:d,profile:p}=r
  const cold=s>0,wide=w>=8.74
  const recess=w<6.6?1.421:0
  const x=s*(w/2-.117),span=d-1.228-recess*2
  const count=span>8?3:2
  const len=span/count
  const color=p.ruemPinta?0x232327:p.code==='red'?walnut:slate
  const bays=drinksBays({alcohol:!!p.kind,wine:p.kind==='wine',tap:p.tap,cold})
  const group=stock.filter(item=>drinksBay(item)===cold)
  for(let i=0;i<count;i++){
    const [title,rows]=bays[i]
    const z=recess+(i+.5-count*.5)*len
    const f=display(r,x,z,-s*turn)
    const fridge=cold&&(p.ruemPinta||!p.tap||p.fit64||p.fit63==='oak'||p.fit63==='med')
    shelfRows(f,len-.053,rows,{height:2.144,labels:wide,frame:color,cold:fridge,doors:fridge&&(i===0||p.ruemPinta),
      trim:!p.tap?color:i===0?p.accent:slate,offset:i})
    drinksHeader(r,s,x-.194*s,z,len-.018,title)
    for(const a of both){
      f.box(color,a*(len/2-.047),1.209,.181,.074,2.418,.579)
      if(fridge)f.lamp(0xd0eefc,a*(len/2-.097),1.21,.518,.019,1.996,.023)
    }
    const displayed=cold&&p.kind?group.filter(o=>i===0?o.alcohol:i===2?o.art==='water':!o.alcohol&&o.art!=='water'):group
    const item=displayed[(i+2)%displayed.length]
    if(item)f.label('tag-'+item.id,149,58,(g,W,H)=>{
      g.fillStyle='#ffed9d';g.fillRect(0,0,W,H)
      text(g,item.title,W*.315,23,W*.56,'bold 14px Arial',coal)
      text(g,item.unit,W*.315,39,W*.56,'11px Arial',slate)
      text(g,item.price+' ₽',W*.794,29,W*.331,'bold 29px Arial',coal)
    },.044,1.003,.585,.491,.192,false)
    if(i===1&&p.tap&&cold){
      f.box(p.accent,0,.131,.446,len-.08,.235,.284)
      f.box(p.accent,0,2.151,.379,len-.08,.137,.343)
    }
  }
  r.block(s*(w/2-.386),recess,.784,span+.103)
  const sections=[...new Set(group.map(item=>item.section))]
  const u=Math.max(1.418,w/2-1.506)
  const z=w<7.023?Math.max(r.zCounter+2.715,d*.128):d*.133
  const label=cold?'Выбрать напитки':p.kind?'Выбрать закуски':'Закуски и сладости'
  if(sections.length)aisleStop(r,s*u,z,label,sections)
}

function till(r){
  const {width:w,depth:d,zCounter:z,profile:p,kit:k}=r
  const local=p.code==='local',bristol=p.code==='bristol'
  const body=p.code==='red'?walnut:bristol?0x572e27:p.accent
  const span=Math.min(w*.377,2.784),cap=p.tap?slate:0x43332a
  const titleColor=local?coal:cream
  const rear=-d/2
  desk(r,body,cap,span)
  if(local){
    const n=Math.floor(span/.096)
    for(let i=0;i<n;i++)k.box(0xd49815,((i+.5)/n-.5)*span,.476,z+.381,.027,.686,.021)
    k.box(coal,0,.52,z+.405,1.042,.491,.04)
    board(r,'МЕДВЕДЕВСКОЕ',0,.522,z+.435,.941,.451,coal,0,'#ffde6b',true)
  }else if(p.ruemPinta){
    ruemPinta66(r,span)
  }else if(p.blueTaps){
    for(let i=0;i<23;i++)k.box(i%2?0xc1a686:0xaf8e69,((i+.5)/23-.5)*span,.483,z+.403,span/23-.006,.799,.037)
    k.lamp(0x4562fb,0,.885,z+.433,span,.06,.02)
  }else if(p.tap){
    k.box(0x9a201e,0,.527,z+.412,span,.365,.071)
    k.box(glass,0,.798,z+.426,span,.051,.041)
    for(let i=0;i<5;i++){
      const u=(i-2)*span*.18
      k.box(cream,u,.52,z+.457,.166,.081,.017)
    }
  }else{
    k.box(body,0,.438,z+.427,span-.118,.514,.261)
    for(let i=0;i<9;i++){
      const u=(i-4)*span*.091
      k.box([0x4c7a32,0xc6432d,0xc58c31,cream][Math.floor(i/3)],u,.618,z+.552,span*.086,.265,.127)
      k.box(cream,u,.579,z+.617,span*.058,.048,.021)
      k.box(cream,u,.422,z+.603,span*.076,.079,.023)
    }
    k.box(steel,0,.493,z+.646,span-.041,.022,.023)
  }
  k.box(p.blueTaps?0xe8dbc4:p.tap?walnut:p.accent,0,1.416,rear+.112,w-.248,2.692,.137)
  const band=p.code==='red'?0x912820:p.accent
  const h=bristol?.657:.46,y=bristol?2.287:2.389
  k.box(band,0,y,rear+.188,w-.424,h+.065,.064)
  if(!p.ruemPinta)board(r,p.brand,0,y,rear+.227,Math.min(w*.643,4.78),h,band,0,css(titleColor),true)
  const count=Math.floor(Math.min(17,(w-2.033)/.428))
  if(p.tap){
    for(let i=0;i<count;i++){
      const u=(i-(count-1)*.5)*.408
      const tag=(i%2===0?yellow:cream)
      k.box(p.blueTaps?0xe8e5de:slate,u,1.143,rear+.222,.396,1.565,.074)
      if(p.blueTaps)k.box(0x4a73ad,u,1.822,rear+.268,.336,.479,.029)
      k.box(steel,u,1.469,rear+.328,.133,.107,.196)
      k.rod(slate,u,1.61,rear+.397,.071,.237,.071)
      k.rod(steel,u,1.377,rear+.386,.047,.115,.047)
      k.rod(tag,u,1.878,rear+.292,.255,.039,.255,0,0,turn)
      k.box(tag,u,1.146,rear+.289,.254,.133,.024)
      k.box(slate,u,1.176,rear+.305,.147,.025,.023)
    }
    k.box(steel,0,.851,rear+.287,count*.408,.097,.291)
  }else{
    const f=display(r,0,rear+.168)
    const rows=p.code==='tealand'||p.code==='teaShop'?['leaf','leaf','candy','leaf','leaf','candy']:p.kind?['vintage','spirits',p.kind==='wine'?'vintage':'lager','vintage','spirits','vintage']:['juice','cans','cola','dark','water','dark']
    shelfRows(f,w-1.907,rows,{base:.129,height:1.885,
      frame:body,labels:true,back:.193})
  }
  r.block(0,rear+.215,w-1.711,.442)
  if(span>2.31&&p.code!=='tealand'&&p.code!=='teaShop')packs(r,.683,1.015,z-.091,1)
  if(bristol){
    k.box(p.accent,0,2.563,z+.184,3.713,.459,.093)
    board(r,'Бристоль',0,2.558,z+.239,3.66,.434,p.accent,0,'#fff',true)
  }
}

function coldIsland(r,x,z,len){
  const {kit:k,profile:p}=r
  const local=p.code!=='tap'
  const width=local?1.13:1.27
  k.box(p.accent,x,.459,z,width,.901,len)
  k.box(coal,x,.093,z,width+.044,.159,len+.069)
  k.box(steel,x,.943,z,width+.086,.102,len+.086)
  const items=local?[]:localMenu({room:r,tenant:r.tenant}).filter(a=>
    ['salami','herring','pigtail','bacon'].includes(a.id))
  if(local)for(let i=0;i<16;i++){
    const u=x+((i+.5)/16-.5)*width
    k.box(p.code==='local'?0xd69823:walnut,u,.511,z+len/2,.031,.674,.031)
  }
  for(const s of both){
    if(local){
      for(let j=0;j<4;j++)packs(r,x,.992,z+s*(j+.5)*.178,j)
    }else{
      const v=x+s*.304
      for(let i=0;i<5;i++){
        const u=z+len*(i-2)/5,item=items[(i+(s>0?1:0))%items.length]
        const sausage=item?.id==='salami',fish=item?.id==='herring',cheese=item?.id==='pigtail'
        const color=sausage?0x9a3a29:fish?0x867969:cheese?0xf9cd7b:0xab5432
        k.box(0xedecef,v,1.021,u,.553,.063,len/5-.023)
        for(let l=-1;l<=1;l++)for(const a of both){
          const b=u+l*len*.054,y=1.089+(l===0?.016:0)
          if(fish){
            k.rod(cream,v+a*.124,y,b,.123,.068,.123)
            k.rod(color,v+a*.124,y+.04,b,.113,.015,.113)
          }else if(cheese)for(let j=-1;j<2;j++)
            k.box(j?color:cream,v+a*.124,y-j*.006,b+j*.03,.223,.032,.031,j*.19)
          else{
            k.rod(color,v+a*.127,y,b,.081,.226,.081,0,turn)
            k.rod(sausage?0xd59371:0xe9a786,v+a*.127+s*.114,y,b,.074,.006,.074,0,turn)
            k.rod(cream,v+a*.127,y,b,.084,.057,.084,0,turn)
          }
        }
        if(item)board(r,item.title+'   '+item.price+' ₽',x+s*(width*.5+.053),.889,u,
          len*.186,.108,cream,s*turn,'#36190f',true)
      }
      const high=x+s*.437,low=x+s*.652
      k.box(glass,high,1.429,z,.034,.027,len)
      k.lamp(0xfff9d5,high-s*.044,1.419,z,.026,.008,len)
      for(const q of [-1,0,1])k.box(steel,(high+low)*.5,1.206,z+len*q/2,
        .027,.486,.023,0,s*.457)
      const edge=z+len*.5,far=z-len*.5
      pane(r,[[low,.989,far],[low,.989,edge],[high,1.429,edge],[high,1.429,far]])
      pane(r,[[x,.989,edge],[low,.989,edge],[high,1.429,edge],[x,1.429,edge]])
      pane(r,[[x,.989,far],[low,.989,far],[high,1.429,far],[x,1.429,far]])
    }
  }
  if(!local){
    for(const j of [-1,0,1])k.box(steel,x,1.427,z+len*j*.5,.899,.027,.027)
    pane(r,[[x-.436,1.429,z-len/2],[x+.436,1.429,z-len/2],[x+.436,1.429,z+len/2],[x-.436,1.429,z+len/2]])
    closeGlass(r)
  }
  r.block(x,z,width+.096,len+.137)
}
function aisles(r){
  const {width:w,depth:d,profile:p,kit:k}=r
  if(p.tap){
    if(p.fit63||p.fit64)return
    if(w>8.91&&d>8.39)coldIsland(r,1.843,d*.146,Math.min(3.2,d*.236))
    return
  }
  const len=d-7.851
  if(len<1.53||w<8.667)return
  const timber=p.code==='red'?walnut:slate
  for(const s of both){
    const x=s*Math.min(2.292,w*.192)
    for(const a of both){
      const f=display(r,x+a*.036,.548,a*turn)
      const rows=p.kind==='wine'?s===1?['juice','water','vintage','vintage']:['nuts','candy','nuts','candy']:
        s===1?['cola','water','cola','lager','lager']:['crisps','nuts','jerky','crisps','nuts','jerky']
      shelfRows(f,len,rows,{base:.146,frame:timber,height:1.783,back:.421,labels:false})
    }
    const front=.548+len*.5
    k.box(timber,x,.956,.548-len*.5,1.118,1.912,.104)
    const f=display(r,x,front)
    shelfRows(f,1.122,s===1?['juice','water','water','water']:['nuts','nuts','nuts','nuts'],
      {base:.138,frame:timber,height:1.802,labels:true})
    board(r,s>0?'Напитки':'Снеки',x,1.866,front+.506,1.115,.137,p.accent,0,'#fff',true)
    r.block(x,.786,1.162,len+.608)
  }
}

function lights(r){
  const {kit:k,width:w,depth:d,height:h,profile:p}=r
  const br=p.code==='bristol',red=p.code==='red'
  const n=Math.round(w/(br?1.521:2.04))
  const steps=Math.max(3,Math.floor(d/(br?1.574:2.52)))
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    if(red){
      k.box(steel,x,h-.049,0,.159,.079,d-.512)
      k.lamp(0xfffce9,x,h-.097,0,.113,.034,d-.548)
    }else for(let j=0;j<steps;j++){
      const z=d*((j+.5)/steps-.5),span=br?.788:.577
      k.box(steel,x,h-.041,z,span+.081,.073,span+.081)
      k.lamp(0xfff8ee,x,h-.091,z,span,.03,span)
    }
  }
}

function teaStore(r){
  const {width:w,depth:d,profile:p}=r
  lights(r)
  till(r)
  const span=Math.min(8.35,d-1.91)
  for(const s of both){
    const x=s*(w/2-.117)
    const f=display(r,x,0,-s*turn)
    const rows=s>0?['leaf','leaf','leaf','leaf','leaf']:['juice','cookies','candy','candy','cookies']
    shelfRows(f,span,rows,{height:2.144,labels:true,frame:cream,trim:p.accent})
    drinksHeader(r,s,x-.194*s,0,span,s>0?'Чай':'К чаю')
    r.block(s*(w/2-.386),0,.784,span+.103)
  }
  aisleStop(r,w/2-1.64,.053,'Чай и сладости')
}

export function cooler(r){
  if(r.profile.code==='tealand'||r.profile.code==='teaShop')return teaStore(r)
  if(r.profile.code==='yeti')return tea(r)
  const stock=localMenu({room:r,tenant:r.tenant})
  lights(r)
  if(r.profile.code==='work65')return workBar65(r,stock)
  if(r.profile.entryPositions)return compactDrinks(r,stock)
  if(r.profile.fit64)counter64(r,stock)
  else if(r.profile.fit63)regionalCounter(r,stock)
  else till(r)
  for(const s of both)sides(r,stock,s)
  aisles(r)
}

function tea(r){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=r
  const brown=0x5c3122,petal=0xbd7143,leaf=0x556745
  desk(r,walnut,slate,2.426)
  k.box(walnut,0,1.821,-d/2+.102,w-.17,2.733,.166)
  board(r,r.tenant.name,0,2.513,-d/2+.201,3.737,.69,brown,0,'#ffd9a3',true)
  function cup(x,y,z,c){
    k.flare(c,x,y+.041,z,.139,.085,.139,0,0,pi)
    k.rod(0xbe733d,x,y+.086,z,.12,.005,.12)
  }
  function boardSet(x,y,Z){
    k.box(0x261d1b,x,y+.027,Z,.859,.054,.507)
    for(let i=0;i<15;i++)k.box(0x77412b,x+(i-7)*.055,y+.059,Z,.044,.023,.47)
    k.ball(petal,x-.177,y+.171,Z,.262,.18,.229)
    k.rod(brown,x-.177,y+.241,Z,.158,.039,.159)
    k.rod(petal,x-.177,y+.281,Z,.042,.049,.043)
    k.rod(brown,x-.049,y+.199,Z,.047,.155,.05,0,0,-.918)
    for(const a of both)cup(x+.176,y+.067,Z+a*.12,cream)
  }
  boardSet(.564,1.017,z+.022)
  for(const s of both){
    const x=s*(w/2-1.159)
    const f=display(r,x,.064,-s*turn)
    f.box(0x493729,0,.346,.12,3.266,.674,.756)
    f.box(0x625546,0,.733,.119,3.396,.101,.968)
    f.block(0,.134,3.42,1.034)
    for(let j=0;j<5;j++){
      const W=(w/2-2.013),u=s*(1.297+W*.5)
      const y=.381+j*.364
      k.box(0xbe8352,u,y,-d/2+.272,W,.059,.438)
      for(let i=0;i<11;i++){
        const a=u+W*(i-5)/11
        const c=[brown,leaf,0xd1a071,coal][(i+j)%4]
        k.rod(c,a,y+.149,-d/2+.256,.172,.221,.172)
        k.rod(0xce8c43,a,y+.274,-d/2+.256,.181,.028,.181)
        k.box(cream,a,y+.157,-d/2+.343,.083,.061,.012)
      }
    }
    for(const a of both){
      const u=x-.111*s,v=a*.764
      boardSet(u,.792,v)
      const y=h-.773
      k.rod(0x211d1d,u,y+.348,v,.029,.772,.028)
      k.flare(0x2b221e,u,y,v,.428,.216,.428)
      k.lamp(0xffc864,u,y-.117,v,.247,.043,.224)
    }
    r.block(x,-d/2+.193,2.774,.577)
  }
  const screenX=-w/2+.175
  k.box(coal,screenX,1.667,-.02,.105,1.16,2.19)
  print(r,'tea-canvas',325,177,(g,W,H)=>{
    const fade=g.createLinearGradient(0,0,0,H)
    fade.addColorStop(0,'#23244b');fade.addColorStop(.82,'#e99872');fade.addColorStop(1,'#615566')
    g.fillStyle=fade;g.fillRect(0,0,W,H)
    g.fillStyle='#ffdad9';g.beginPath();g.arc(W*.594,H*.417,22,0,pi*2);g.fill()
    for(let i=0;i<W;i+=3){
      const y=H*.75+Math.sin(i*.036)*9+Math.cos(i*.081)*6
      g.fillStyle='#412e46';g.fillRect(i,y,4,H-y)
    }
  },screenX+.057,1.669,-.02,2.111,1.096,turn,false)
  const waiting=r.waiting??=[]
  for(const s of both){
    const x=s*(w/2-2.274)
    k.box(0x31282b,x,.207,.079,.589,.414,2.921)
    k.box(0x62544b,x,.429,.073,.672,.11,2.981)
    r.block(x,.086,.686,3.022)
    waiting.push({x:x+s*.064,z:s*.783,yaw:s*turn,speed:0,variant:s<0?5:12,seated:.486,phase:s*.723})
  }
  ;(r.objects??=[]).push({x:w/2-3.435,z:.053,ground:0,station:'screen',menu:'yeti',seller:r.tenant,
    prompt:'Выбрать чай',read(g){g.ui.counter(this);return ''}})
  r.profile.windowRise=3.56
}
