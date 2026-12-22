import {university49} from './university49.js'
// The accessible space represents a single public lecture or open day.
// Only the two iSpring hosts have address-specific equipment inventories.
const accents=[0x304267,0x23584e,0x77313a,0x285174]
export function campusPlan(door,t){
  const atrium=university49(door,t)
  if(atrium)return atrium
  if(t?.poleUnit==='arts'&&t.type==='educational_institution')
    return {family:'campus',mode:'art',code:'creative3',evidence:'building',
      w:10.997,d:12.269,h:3.587,accent:0x934032,desk:0xe6c393,frame:0xe4ded7,
      tiles:0xb5ab9e,color:0xebe6d3}
  if(t?.semUnit==='academy'&&t.type==='college')
    return {family:'campus',mode:'lab',code:'reserve43',evidence:'equipment',smart:true,
      w:7.67,d:9.33,h:3.34,accent:0x35518c,desk:0xd9c1a8,frame:0xdeddd5,
      tiles:0xbdb9b2,color:0xe9e9e3,ceiling:0xf0f0ec,grid:.605,rib:0xb0b1ad,linear:true}
  if(t?.type==='arts_centre'&&/^Детская школа искусств № 5$/.test(t.name)){
    const addr=t.addr||door.b?.addr,first=addr==='Молодёжная улица, 12'
    if(first||addr==='улица Чернышевского, 2')
      return {family:'campus',mode:first?'music':'art',code:first?'dshi5-m':'dshi5-c',evidence:'analogue',
        w:11.076,d:10.813,h:3.37,accent:first?0x74312e:0x295673,desk:0xe6c393,frame:0xe4ded7,
        tiles:0xb5ab9e,color:first?0xefe3c9:0xe8eae1}
  }
  if(t?.type==='office'&&t.name==='Бизнес-инкубатор РМЭ'&&(t.addr||door.b?.addr)==='улица Эшкинина, 10Б')
    return {family:'campus',mode:'seminar',code:'business',evidence:'building',
      w:9,d:11.4,h:3.33,color:0xe9c9b9,desk:0xb1815d,tiles:0xd9d3c7,accent:0x264f76,frame:0xe9e9df,windowRise:7.8}
  if(t?.type==='music_school'){
    const addr=t.addr||door.b?.addr,name=t.name||''
    const direct=addr==='Фестивальная улица, 75'&&name==='Детская школа искусств № 6'
    const stage=addr==='улица Пушкина, 34'&&name.includes('Чайковского')
    if(direct)return {family:'campus',mode:'music',code:'music75',evidence:'part',
      w:13.896,d:15.812,h:3.47,accent:0x324660,frame:0xeee9e0,desk:0xd9bf95,color:0xf0e9dd,
      chair:0xb9975a,tiles:0xdad7d1,grid:.604,ceiling:0xeeeae3,rib:0xbdb9b2}
    const code=stage?'concert':/барабан/iu.test(name)?'drums':
      /вокал/iu.test(name)?'vocal':/теарт/iu.test(name)?'acting':'piano'
    return {family:'campus',mode:'music',code,evidence:stage?'event':'analogue',
      w:stage?12:10.73,d:stage?11.2:10.4,h:3.484,color:0xefe3c9,desk:0xe4c49e,tiles:0xc2b7a4,
      accent:code==='drums'?0x332c32:0x6d2d31,frame:0xe5e4d8}
  }
  if(!['university','college','school','training','educational_institution'].includes(t?.type))return
  const address=t.addr||door.b?.addr,name=t.name||''
  const a=address==='улица Эшкинина, 8А',b=address==='улица Эшкинина, 8Б'
  const spring=(a||b)&&name==='Институт iSpring',lyceum=a&&name==='Лицей «Инфотех»'
  const mood=[...((address||'')+name)].reduce((i,c)=>Math.imul(i^c.codePointAt(0),151)>>>0,1)
  const tech=/ПГТУ|технологический|политех|радиомеханич|компьютер|инфосфер|KiberOne|^Top$/iu.test(name)
  const smart=spring||lyceum||tech
  const mode=spring?a?'lecture':'lab':lyceum?'demo':tech?'lab':t.type==='university'?'lecture':'school'
  const family='campus',w=9.4+mood%5*.31,d=9.61+(mood%7)*.428
  const p={family,code:mode,mode,w,d,h:3.37,evidence:'analogue',
    color:smart?0xefefed:0xeee7d7,tiles:smart?0xb7babe:0xbaa990,accent:accents[mood%4],
    frame:smart?0x353942:0xc2bdb2,desk:smart?0xf6f5f0:mood%2?0xe2bb85:0xe9ceae,smart}
  if(door.b?.school70&&t.source==='med-school'&&name==='Руэмская средняя общеобразовательная школа')
    return {...p,ruem70:true,checker:'linoleum',evidence:'part',tiles:0x995c3e,tileSpan:4.05,
      color:0xeeefed,accent:0x459e84,frame:0xf5f3ea,desk:0xe9cfa8,
      seatColors:[0xb58a5b,0xcca175,0xc7976c,0xae8451]}
  if(spring)return {...p,code:a?'spring-a':'spring-b',evidence:'equipment',
    w:a?10.3:9.55,d:a?12.56:11.2,h:3.64,accent:0xb33222,tiles:0xd9d3c7,windowRise:a?7.63:0}
  if(lyceum)return {...p,code:'infotech',evidence:'part',accent:0x008767,w:9.41,d:10.22,h:3.59}
  if(/школа искусств|художественн|^малевич|^арт-виза/iu.test(name)){
    const ruem=address==='улица Победы, 2'&&name.includes('Руэм')
    return {...p,code:ruem?'art2':'studio',evidence:ruem?'building':'analogue',mode:'art',w:11.48,d:10.34,
      accent:0x295673,desk:0xe3c699,tiles:0x8e9ba3,color:ruem?0xeed099:0xe9e4d7}
  }
  if(name.includes('Обыкновенное чудо')&&address==='улица Волкова, 126')
    return {...p,code:'chudo',evidence:'part',mode:'exhibition',accent:0x7d2821,color:0xecdec7,checker:true}
  if(t.type==='university'||t.type==='college')return {...p,w:w+1.01,d:d+1.2}
  return p
}
