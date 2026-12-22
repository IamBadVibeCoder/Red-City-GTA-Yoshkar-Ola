import {surface} from './retail-surface.js'
import {display,desk} from './retail-fixtures.js'
import {doll,nesting,miniatures} from './gift-toys.js'
import {partyRoom} from './gift-party.js'
import {both,walnut,ink,ivory,gold,oak} from './inn-fit.js'
import {plaque,ticket} from './hardware-desk.js'
import {study,textile} from './gallery-art.js'
import {toiletries} from './beauty-stock.js'
import {displayCase,closeGlass} from './food-cases.js'
import {text} from './press.js'

const pi=Math.PI
const colors=[0xb81f35,0xd97521,0xf5bf45,0x518445,0x146f85,0x28496e,0x654989,0xbf4a84]
const names={dolls:'Роспись',cups:'Кружки',towels:'Узоры',honey:'Мёд',cards:'Открытки',
  perfume:'Парфюм',stamp:'Награды',paint:'Карандаши',paper:'Для творчества'}
const scents=['Кедр и хвоя','Цветочные','Янтарные','Озоновые','Мускус','Пряности']

function mug(f,u,y,v,i){
  const c=colors[i%8]
  f.rod(ivory,u,y+.098,v,.173,.196,.173)
  f.rod(c,u,y+.199,v,.177,.012,.177)
  f.rod(walnut,u,y+.207,v,.154,.005,.154)
  for(const a of [-1,1])f.box(c,u+.117,y+.098+a*.059,v,.086,.029,.026,0,-.224*a)
  f.box(c,u+.16,y+.098,v,.024,.126,.024)
  f.label('study'+i,156,192,study(i),u,y+.1,v+.088,.106,.141)
}

function laurels(f,u,y,v,i){
  const a=i%3===0?0xbcc9cb:i%3===1?0xd39b3d:0xc57944
  f.box(ink,u,y+.023,v,.172,.046,.169)
  f.rod(a,u,y+.097,v,.074,.119,.074)
  f.flare(a,u,y+.207,v,.176,.144,.176)
  for(const s of both){
    f.box(a,u+s*.096,y+.21,v,.031,.106,.021,0,s*.508)
    f.box(a,u+s*.101,y+.256,v,.081,.017,.024)
  }
  f.rod(a,u,y+.279,v,.195,.017,.195)
  f.rod(walnut,u,y+.289,v,.17,.004,.17)
}

function jar(f,u,y,v,i){
  const a=[0xd38f2c,0xa75220,0xeaab37][i%3]
  f.rod(a,u,y+.129,v,.184,.236,.184)
  f.rod(gold,u,y+.249,v,.175,.038,.175)
  f.rod(0x875530,u,y+.271,v,.179,.012,.179)
  f.label('label-honey',91,83,(c,W,H)=>{
    c.fillStyle='#ffedb9';c.fillRect(0,0,W,H)
    text(c,'✧',W*.5,19,57,'bold 28px Georgia',0xc53621)
    text(c,'МЁД',W*.5,45,77,'bold 27px Georgia',0x563222)
    text(c,'ЛУГОВОЙ',W*.5,68,73,'bold 13px Arial',0x755622)
  },u,y+.114,v+.093,.118,.112)
}
function supplies(f,u,y,v,i,paper){
  if(paper){
    for(let j=0;j<5;j++){
      f.box(colors[(i+j)%8],u,y+.015+j*.036,v,.245,.031,.216,.047*(j%3))
      f.box(0xf3ebd7,u-.066,y+.017+j*.036,v+.119,.081,.021,.01)
    }
    return
  }
  f.rod(i%2?ivory:0x394850,u,y+.082,v,.14,.164,.14)
  for(let j=0;j<6;j++){
    const a=pi*j/3,b=.29*Math.sin(a),dy=.223+j%3*.009
    f.box(colors[(i+j)%8],u+b*.164,y+dy,v+.047*Math.cos(a),.024,.213,.023,0,-b)
    f.box(0xe4c082,u+b*.271,y+dy+.107,v+.047*Math.cos(a),.013,.028,.012,0,-b)
  }
}

function linen(f,x,i){
  const j=i%2,y=1.513,h=1.679
  f.box(j?ivory:0xa9241e,x,y,.301,.407,h,.063)
  f.label('gift-linen'+j,78,243,textile(j),x,y,.334,.389,h)
  for(let n=0;n<12;n++)
    f.box(j?0xefd59e:0xd75435,x+(n-5.5)*.032,y-h*.5-.045,.315,.019,.106,.018)
}
function shelf(room,f,w,kind,g,seed){
  const {accent}=room.profile
  const perfume=kind==='perfume',timber=perfume?ink:room.wood?walnut:0xdee3e4
  f.block(0,.281,w,.567)
  f.box(perfume?0xffead8:0xe8cda3,0,1.42,.067,w,2.496,.104)
  f.box(timber,0,.269,.292,w,.527,.544)
  f.box(0x1f1b1b,0,.053,.302,w,.089,.548)
  f.box(accent,0,2.539,.263,w,.239,.49)
  const header=perfume?scents[seed%6]:names[kind]
  plaque(f,0,2.506,.515,Math.min(w,1.639),.229,header,accent)
  for(const s of both){
    f.box(timber,s*(w*.5-.026),1.405,.273,.052,2.385,.497)
    f.box(gold,s*(w*.5-.026),1.428,.533,.026,2.201,.018)
  }
  f.lamp(0xffefd5,0,2.381,.436,w-.117,.027,.049)
  if(kind==='towels'){
    const n=Math.floor(w/.5)
    for(let i=0;i<n;i++)linen(f,(i+.5-n*.5)*.508,seed+i)
    f.box(0x744d30,0,2.302,.278,w,.04,.114)
    return
  }
  const rows=perfume?5:4
  for(let j=0;j<rows;j++){
    const y=.562+j*(perfume?.358:.456)
    f.box(timber,0,y-.027,.301,w,.054,.525)
    f.box(gold,0,y-.027,.571,w,.014,.011)
    const n=Math.floor((w-.12)/(kind==='dolls'?.464:kind==='cups'?.367:kind==='cards'?.344:.289))
    for(let i=0;i<n;i++){
      const u=(i+.5-n*.5)*(w-.119)/n,k=(seed+i+j*4)%16,v=.371
      if(kind==='dolls')doll(g,f,u,y,v,.267+(k%4)*.048,k)
      else if(kind==='stamp')laurels(f,u,y,v,k)
      else if(kind==='honey')jar(f,u,y,v,k)
      else if(kind==='cups')mug(f,u,y,v,k)
      else if(kind==='cards')miniatures(f,u,y+.171,v,.309,.341,k)
      else if(perfume){
        g.carton(f,u+.052,y,.244,'scent',k,true)
        g.bottle(f,u-.041,y,.435,'scent',k,true)
      }else supplies(f,u,y,v,k,kind==='paper')
      if(i%3===1)ticket(f,u,y-.022,.586,k)
    }
  }
}

function row(room,side,items,stock){
  const {width:w,depth:d}=room,theta=-side*pi*.5
  const start=-d*.5+1.077,end=d*.5-1.153
  const step=Math.min(2.36,(end-start)/items.length)
  for(const [i,kind] of items.entries()){
    if(!kind)continue
    const z=(start+end)*.5+(i+.5-items.length*.5)*step
    shelf(room,display(room,side*w*.5,z,theta),step-.034,kind,stock,room.door.id+i*5+(side<0?3:0))
  }
}

function dresser(room,m,x,z,side){
  const f=display(room,x,z,-side*.22)
  const code=(room.door.id+side+2)%5
  for(const s of both)for(const d of both)f.box(walnut,s*.572,.423,d*.271,.078,.846,.094)
  f.box(oak,0,.787,0,1.348,.147,.637)
  f.box(walnut,0,.877,0,1.404,.091,.765)
  f.box(ivory,0,.927,0,1.181,.012,.777)
  for(const d of both){
    const front=display(room,x,z,-side*.22+(d===1?0:pi))
    front.box(ivory,0,.716,.376,1.186,.438,.03)
    front.label('gift-rug'+(code%2),182,74,textile(code%2),0,.722,.395,1.182,.427)
    for(let i=0;i<19;i++)front.box(code%2?ivory:0xcf632e,(i-9)*.061,.446,.379,.027,.114,.019)
  }
  f.block(0,0,1.413,.809)
  if(side<0){
    for(let i=0;i<5;i++){
      const n=(code+i)%5
      doll(m,f,(i-2)*.245,.936,.034,.627-i*.091,n)
    }
  }else{
    for(let i=-2;i<=2;i++){
      miniatures(f,i*.233,1.169,-.109,.261,.414,(12+code+i)%16)
      mug(f,i*.225,.932,.181,(i+8)%16)
    }
    f.box(ink,0,.989,-.068,1.165,.112,.156)
  }
}
function pantry(room){
  for(const s of both){
    const x=-room.width*.5,z=1.66*s
    displayCase(room,x+.62,z,3.187,pi*.5,s>0?'cheese':'sausage',0x733727,3,true)
    const f=display(room,x,z,pi*.5)
    f.box(0xa3673a,0,1.956,.053,3.19,1.142,.092)
    plaque(f,0,2.018,.114,2.287,.426,s>0?'Сыры':'Колбасы',0x703723)
    f.lamp(0xffedc4,0,2.514,.173,3.109,.041,.203)
  }
  closeGlass(room)
}

export function giftRoom(room){
  const {profile:p,width:w,depth:d,zCounter:z}=room
  if(p.mode==='party')return partyRoom(room)
  const {mode,small}=p
  const h=d*.5
  const perfume=mode==='perfume',toy=mode==='toy',deli=mode==='honey'
  const rows={
    local:small?[['dolls','towels'],['cups','cards']]:[['cards','dolls','towels'],['cups','towels','dolls']],
    toy:[['dolls','towels','cards'],['dolls',null,null,'cups']],
    stamp:[['stamp','cups','cards'],['cards','cups','stamp']],
    honey:[[],['honey','cups','dolls','cards']],
    paint:[['paint','paper','cards'],['paper','paint','paper']],
    perfume:[['perfume','perfume','perfume'],['perfume','perfume','perfume']],
  }
  desk(room,p.accent,perfume?ink:oak,small?2.36:3.024)
  const back=display(room,0,-h)
  const title=room.tenant.name
  const panel=Math.min(4.49,w-.946)
  back.box(walnut,0,2.243,.092,panel,.938,.132)
  plaque(back,0,2.243,.17,panel-.047,.878,title,p.accent,
    deli?'СЫРЫ    ·    МЁД    ·    ПОДАРКИ':mode==='stamp'?'НАГРАДЫ   ·   ГРАВИРОВКА':mode==='paint'?'ДЛЯ ТВОРЧЕСТВА':'Й О Ш К А Р - О Л А')
  back.lamp(0xffedce,0,2.745,.182,panel,.029,.16)
  const stock=perfume?toiletries(room):
    (toy||deli||mode==='local'?surface(room,'Сувениры из Марий Эл'):null)
  const sides=rows[mode]
  for(const s of both){
    row(room,s,sides[s<0?0:1],stock)
    if(!small){
      const x=s*(w*.25+panel*.25-.08)
      miniatures(back,x,1.749,.091,.93,1.365,(room.door.id+(s+1)*3)%16)
    }
  }
  if(toy){
    nesting(room,stock)
    dresser(room,stock,2.36,-1.617,1)
    dresser(room,stock,-2.36,-1.617,-1)
  }
  if(deli)pantry(room)
  const till=display(room,0,z)
  if(perfume)for(let i=0;i<4;i++)stock.bottle(till,.328+i*.181,1.009,.095,'scent',i,true)
  else if(mode==='paint')supplies(till,.517,1.009,.061,6,false)
  else if(deli)jar(till,.451,1.009,.038,0)
  else if(mode==='stamp')laurels(till,.659,1.009,.104,2)
  else doll(stock,till,.548,1.009,.043,.402,room.door.id)
  stock?.finish()
}
