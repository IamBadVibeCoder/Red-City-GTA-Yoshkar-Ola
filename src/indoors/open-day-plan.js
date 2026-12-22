// The only space represented is a public demonstration room. The names
// identify businesses, not a reconstruction of actual floor plans or staff.
const schools=new Map([
  ['Джек12|Молодёжная улица, 17',['jack17',0xd8d7ce,0x353639,0xbfb8ab]],
  ['Англ&я|Молодёжная улица, 16А',['angl16',0xe8e5dd,0x738aa5,0xdedbd2]],
  ['Джек12|Комсомольская улица, 125',['jack125',0x373a3d,0x292931,0xd7b784]],
  ['Джек12|Красноармейская улица, 78В',['jack78',0x29292c,0xeeeeea,0xe4e0ce]],
  ['Джек12|улица Чернякова, 3',['jack3',0x343338,0x242527,0xd6d5d3]],
  ['Джек12|улица Воинов-Интернационалистов, 28Б',['jack28',0xe8e8e7,0xbcc0bf,0xb3b4b1]],
  ['Максимум|улица Анциферова, 46',['max',0xdaaa78,0x363539,0xdbd1be]],
  ['Лайв12|бульвар Чавайна, 40',['live',0xf3f0e9,0xebeae5,0xe0dcc5]],
  ['Go! English|Красноармейская улица, 43',['english',0xece9de,0xfffcf6,0xc0ad9b]],
])
const shades=[0x34716a,0x943751,0x2566ad,0x9c511b,0x584464]
export function openDayPlan(door,t){
  if(!t)return
  const {name='',type}=t,addr=t.addr||door.b?.addr
  const family='campus',frame=0xeeeae3
  if(door?.festival69?.key==='boom'&&(t.addr||door.b.addr)==='Фестивальная улица, 56'&&t.type==='childcare')
    return {family:'campus',mode:'family',code:'boom69',evidence:'part',
      w:8.617,d:9.691,h:3.263,accent:0xe6b768,desk:0xf7f5ed,frame:0x59443b,
      tiles:0xb68e68,color:0xefe9e1,wood:true,seatColors:[0xf6d874,0xf6efd1,0xe5cc73,0xf2eee6]}
  if(t.medCentres57==='novo'&&addr==='Коммунистическая улица, 15'){
    if(type==='driving_school'&&name==='Учебный центр')return {family,mode:'drive',code:'driving57',smart:true,
      evidence:'part',desk:0xe9aa72,chair:0x31343b,tiles:0xcbbea5,frame,w:8.69,d:9.55,h:3.223,
      accent:0x294384,color:0xdde9c6}
    if(type==='language_school'&&name==='EngLand')return {family,mode:'language',code:'england57',smart:false,
      evidence:'part',desk:0xce935c,seatColors:[0xbfb49a,0x287a98,0x56aa99,0x292a30],tiles:0xc2b7a2,
      frame,w:8.57,d:9.477,h:3.215,accent:0xb83236,color:0xadb5bc}
  }
  if(t.sverdlova51==='english'&&addr==='улица Свердлова, 34'&&type==='language_school')
    return {family,mode:'language',code:'study34',evidence:'part',smart:false,
      desk:0xf3efe4,chair:0xb8212b,tiles:0xe9dacb,frame,w:8.584,d:9.547,h:3.226,accent:0xac242c,color:0xf0e9dd}
  if(t.petrovaUnit==='language29'&&addr==='улица Петрова, 29'&&type==='language_school')
    return {family,mode:'language',code:'english29',evidence:'part',smart:true,
      desk:0x84bccc,chair:0x236392,tiles:0xe7dcd0,frame,w:8.66,d:9.58,h:3.261,accent:0x355d85,color:0xf1edeb}
  if(name==='Studio OK'&&addr==='улица Петрова, 23'&&type==='language_school')
    return {family,mode:'language',code:'ok23',evidence:'part',smart:true,
      desk:0x85c7de,chair:0xe64642,tiles:0xe0d5c3,frame,w:8.75,d:9.78,h:3.281,accent:0xb73031,color:0xf1edeb}
  if(type==='driving_school'||type==='driver_training'||type==='language_school'){
    const found=schools.get(name+'|'+addr)
    const [code,desk,chair,tiles]=found||[type==='language_school'?'study':'road',0xd3a873,0x345054,0xd7cfba]
    const evidence=!found?name==='Джек12'?'chain':'analogue':code==='live'?'chain':code==='english'?'part':'hall'
    const smart=code.startsWith('jack')||code==='live'
    return {family,mode:type==='language_school'?'language':'drive',code,evidence,smart,
      desk,chair,tiles,frame,w:code==='angl16'?8.55:code==='jack78'?8.55:9.78,d:code==='angl16'?9.48:code==='jack78'?9.48:11.54,h:3.35,
      accent:code==='english'?0x237757:code==='live'?0x53518c:code==='max'?0x16458b:0x31343b,
      color:code==='max'?0xf3dcb6:code==='live'?0xc9cdcf:0xefece7}
  }
  if(!['kindergarten','childcare','summer_camp'].includes(type))return
  const mood=Array.from(name+addr).reduce((a,b)=>Math.imul(a^b.codePointAt(0),151)>>>0,1)
  const hands=/Тёплые ладошки/u.test(name)&&addr?.includes('70-летия Победы')
  const sports=/изи патыр/iu.test(name)&&addr==='улица Прохорова, 40'
  const river=name.toLowerCase().includes('каменная речка')
  const baby=name==='Бэби-клуб'&&addr==='улица Машиностроителей, 61'
  const code=hands?'palms':sports?'sports':river?'stone':baby?'baby':type==='summer_camp'?'camp':type==='childcare'?'studio':
    /колокол|скрипк|нот|свирел|песен|гусл/iu.test(name)?'orchestra':['musicbox','forest','sketch','picture','folk'][mood%5]
  const mode=type==='summer_camp'?'club':'family'
  return {family,mode,code,evidence:hands||river||baby||sports?'part':'analogue',w:mode==='club'?11.48:9.42+mood%5*.21,
    d:mode==='club'?12.54:10.73+mood%4*.41,h:3.46,accent:shades[mood%5],frame,
    desk:0xe6bc8a,tiles:sports?0x466ba5:0xd9c4a4,ceiling:0xf7f5eb,wood:!baby&&!sports,color:mode==='club'?0xc18a55:
      hands?0xffead4:baby?0xeee9e1:[0xe6f1db,0xf5ebca,0xf4decc,0xf7e4c4][mood%4]}
}
