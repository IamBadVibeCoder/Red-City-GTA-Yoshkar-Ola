import {venue} from './venues.js'

// One public room is represented at each business. The evidence field
// refers to the hall, independently of confirmation of the address.
const records={
  'Вирджиния|Первомайская улица, 101':['photo101','portrait',10.46,10.96,0x793939,0xddd4c6,0xbfae92],
  'Дело вкуса|бульвар Чавайна, 15Б':['taste15','cooking',10.55,12.76,0x305b3e,0xeee3d7,0xb27241,'part'],
  'ГТРК "Марий Эл"|улица Машиностроителей, 7А':['tele7','television',12.46,12.59,0x193b78,0x252c48,0x2d3e51,'part'],
  'Пульс-Радио|бульвар Победы, 15А':['pulse15','radio',8.4,8.29,0x97262c,0x454954,0x766558],
  'Авторадио|бульвар Победы, 15А':['auto15','radio',8.22,8.72,0x2f5491,0x444757,0x75563e],
}
export function mediaPlan(d,t){
  if(venue(t).category!=='photo')return
  const match=records[t.name+'|'+(t.addr||d.b?.addr)]
  const signs=t.type==='advertising_agency'
  if(!match&&!signs&&t.type!=='copyshop')return
  const [code,mode,w,depth,accent,color,tiles,evidence='analogue']=match||
    (signs?['signs','print',8.37,8.86,0xb15525,0xe3dbd1,0xaba9a4]:
      ['press','print',8.64,9.54,0x345975,0xdbe2de,0xc0bca7])
  const stage=mode==='radio'||mode==='television'
  return {family:'media',mode,code,evidence,w,d:depth,h:mode==='television'?4.14:stage?3.29:3.64,
    grid:stage?1.279:.738,rib:stage?0x343646:0xd9d3c9,wood:mode==='cooking',
    accent,color,tiles,ceiling:stage?0x1e2330:0xe9e3dd}
}
