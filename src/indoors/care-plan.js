import {childCarePlan} from './child-hospital56.js'
import {careMode} from './refreshment.js'

// The descriptor is for the public room at this entrance only. Images are
// classified per branch, never promoted from the chain to a specific door.
const named=new Map()
function register(name,address,code,evidence,w,d,color,accent,bench,front,tiles=0xccc6bd,h=3.23){
  named.set(name+'|'+address,{code,evidence,w,d,h,color,accent,bench,front,tiles})
}
const hall='hall',part='part',chain='chain',ivory=0xeee7db
register('Стоматология на Медицинской','Медицинская улица, 10Б','medten',hall,6.53,7.88,0xeee7d9,0x934e66,0x43332a,0xdfcec3,0xcead84,3.235)
register('Здраваки','улица Йывана Кырли, 21А','zdravaki70',part,8.122,10.718,0xffedb3,0xcf5027,0xcf925c,0xf3ebde,0xc0b89b,3.33)
register('Поликлиника МСЧ №1','улица Машиностроителей, 32','unit63',hall,10.031,13.421,0xf2dad8,0x973665,0x853538,0xeae5e2,0xd7d0bc,3.396)
register('СитиМед','улица Карла Маркса, 140','marx',hall,8.35,11.44,0xd4e7e5,0xe68c22,0x93bd4d,0xcacbc8,0xb5998b,3.54)
register('СитиМед','улица Петрова, 14А','petrov',hall,7.72,12.14,0xf5f5ee,0x5bbbc5,0xaab9b8,0xe1ccad,0xe5ddd7)
register('СитиМед','улица Лобачевского, 1','lobach',hall,12.4,11.64,0xf5edde,0xa18653,0xe5d1b3,0xe6d7bf,0xe6decb,3.47)
register('МНТК Микрохирургия глаза им. С.Н.Фёдорова','Воскресенская набережная, 8','mtk',hall,8.7,10.05,0xf1f0eb,0x1967b7,0x4788ab,0xe9eaed,0x9b9187)
register('Клиника №1','Пролетарская улица, 14','mrt',part,8.24,9.23,0xe9ecf4,0x316aa0,0x8190b6,0xc6bed5,0xdedbd6)
register('Альфа-Дент','улица Панфилова, 33','alpha',hall,6.45,10.22,0xecebe6,0x293340,0xf3dcad,0xe7e9e9,0x756f69)
register('Белая стоматология','Комсомольская улица, 118','belaya',hall,7.6,9.89,0xf4ebda,0xb98a42,0xcab39b,0xf1eadf,0xdfd7ca)
for(const name of ['Галерея улыбок','МЕДалеДЕНТ'])
  register(name,'Красноармейская улица, 40','medal',hall,6.5,9.43,0xf2eee8,0xbf3422,0xdf3e2e,0xf8f2ed,0xe2ddd8)
register('Интерстом','Пролетарская улица, 46','inter',part,7.18,10.35,0xecefea,0x1e5187,0x52699a,0xd0a276)
register('Айболит','улица Кирова, 13','kirova',hall,7.64,10.25,0xf0ede2,0x427342,0x985e75,0xc6ae98)
register('Айболит','улица Йывана Кырли, 15','kyrli',hall,9.15,10.84,0xf3f0e2,0x626034,0x6e326d,0xd9bfa8)
register('Айболит','Пролетарская улица, 46','aibolit',chain,8.41,11.33,0xf4ede1,0x387444,0xaa737c,0xcfb695)
register('Детская поликлиника','улица Шумелёва, 19','kids','analogue',8.55,10.95,0xecece4,0x478549,0x99ac54,0xc3b69e)
register('Студия Слуха','Советская улица, 105','hearing',part,6.68,7.45,0xf3f2e7,0x1a75a2,0x527288,0xc7ac96)
register('ДокторВет','Первомайская улица, 90','vet-clock',part,6.85,8.54,0xdde8a1,0x68873b,0x968632,0xf1e8be)
register('Зоосфера','улица Йывана Кырли, 10','zoo','historic',7.54,9.66,0xe2eafb,0x386898,0x477f96,0xededeb)
register('Багира','улица Дружбы, 77','bagira','analogue',9.67,10.36,0xe8ecde,0x327870,0x3e7d77,0xe9e5d7)
register('Поликлиника №1','улица Петрова, 13А','petrova13','building',11.24,12.65,0xeef1e5,0x216977,0x738a87,0xb5c8bc)
register('Поликлиника №4','улица Прохорова, 18','prohorova','building',12.22,12.44,0xeff3e6,0xb5582d,0x528965,0xf2f1e4)
register('Станция переливания крови','Пролетарская улица, 66','donors','address',9.74,11.28,0xfaeee8,0xb03733,0x856562,0xeddfdd)
register('Республиканская клиническая больница','Больничная улица, 22','rkb',chain,13.32,14.7,0xeaf0e7,0x7d7237,0x71777c,0xf0eee4,0xa7a29c,3.46)

const veterinary=new Set(['veterinary','pet_grooming','veterinary_pharmacy'])
const supply=new Set(['medical_supply','hearing_aids'])
function type(t,station){
  if(veterinary.has(t.type))return t.type==='pet_grooming'?'groom':t.type==='veterinary'?'pets':'vetshop'
  if(supply.has(t.type))return /слуха/iu.test(t.name)?'audio':'ortho'
  if(!station)return
  if(station==='smile')return 'dental'
  if(station==='sight')return 'optics'
  if(station==='focus')return 'lab'
  if(t.type==='blood_donation')return 'donor'
  if(/детск|перинаталь|айболит/iu.test(t.name))return 'family'
  if(/ФАП|амбулатор/iu.test(t.name))return 'rural'
  if(t.type==='hospital'||/поликлини|диспансер|травмпункт/iu.test(t.name))return 'clinic'
  return 'office'
}
const templates={
  pets:[7.4,8.62,0x468d87,0xdae2ca],vetshop:[6.5,8.52,0x34799b,0xd0e1e2],groom:[7.02,8.3,0x84824d,0xe8dac0],
  audio:[6.3,8.1,0x2d6798,0xceecee],ortho:[7.5,9.73,0x397591,0xe7ebd8],dental:[7.6,9.29,0x50709d,0xe6e1d8],
  optics:[7.62,10.21,0x324674,0xe2e4df],lab:[6.82,8.55,0x277c7a,0xe2eee8],
  donor:[9.06,9.91,0x9a2c39,0xefe4e2],family:[8.8,11.4,0x50876f,0xede9d5],
  rural:[6.05,7.36,0x4c766b,0xe4ebe2],clinic:[10.66,12.3,0x527387,0xe6e8df],office:[7.71,9.23,0x6e6188,ivory]
}
export function carePlan(d,t){
  if(!t)return
  const station=careMode(t),mode=type(t,station)
  if(!mode)return
  if(d?.b?.id===12787&&t.type==='medical_supply'&&t.name==='МедПрокат 12')return {
    family:'care',mode,station,code:'medprokat72',w:5.34,d:7.61,h:3.24,evidence:'hall',
    accent:0x056441,color:0x086844,bench:0x252631,front:0xe1e0d9,tiles:0xd9bf9f,rib:0x0c5a37
  }
  if(d?.baumana==='dent12'&&t.type==='dentist')return {
    family:'care',mode,station,code:'dent12',w:8.37,d:10.46,h:3.26,evidence:'part',
    accent:0x267488,color:0xbbd8db,bench:0x327e96,front:0xe9eff0,tiles:0xd9d3ca,rib:0xbab9b2
  }
  const addr=t.addr||d.b?.addr
  if(t.trade48==='lab'&&addr==='Советская улица, 45'&&t.type==='laboratory')return {
    family:'care',mode,station,code:'lab45',w:6.84,d:8.512,h:3.231,evidence:'hall',
    accent:0x168459,color:0xc9e6cd,bench:0xd77932,front:0xf3efe9,tiles:0x995441,
    ceiling:0xe5e5e5,rib:0xbcbeb5,grid:.461
  }
  const specific=named.get(t.name+'|'+addr)||(mode==='family'&&childCarePlan(d.b?.id,addr))
  const [w,z,accent,color]=templates[mode],v=(d.id||0)%5
  const family='care',code=mode
  const main=/гемотест/iu.test(t.name)?0x10864d:/инвитро/iu.test(t.name)?0x018a9b:
    /ситилаб/iu.test(t.name)?0x1b5b95:accent
  const other={
    code,evidence:['rural','donor'].includes(mode)?'type':'analogue',
    w:w+.204*v,d:z+.264*((v*3)%5),h:3.26+v*.061,
    color,accent:main,bench:v===2?0x777e89:main,front:v%2?0xcbb997:0xe7e6e2,tiles:0xd9d3ca,
  }
  return {family,mode,station,rib:0xc2c4be,...(specific||other)}
}
