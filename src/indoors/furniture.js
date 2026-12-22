import { decor, fixture, besideDesk } from './fixtures.js'
import { fittings } from './architecture.js'
import { sign } from './finish.js'

function mallAtrium(room) {
  const {kit:k,width:w,depth:d,height:h} = room
  for(const s of [-1,1]) {
    const x=s*(w/2-.55)
    k.box(0x536576,x,h-.79,0,1.08,.174,d)
    k.box(0x8db6bc,x-s*.479,h-.53,0,.065,.51,d)
    k.box(0x44484d,x-s*.48,h-.276,0,.094,.084,d)
    k.lamp(0xffe6bc,x-s*.54,h-.879,0,.027,.063,d)
  }
  if(h>4.5) {
    k.lamp(0xc9d9e8,0,h-.19,0,Math.min(3.2,w*.26),.046,d-.8)
    for(let i=0;i<8;i++)k.box(0xa6afa6,0,h-.227,(i-3.5)*d/8,Math.min(3.2,w*.26),.059,.063)
  }
}

function posters(room) {
  const {shop,width:w,depth:d,accent,kit:k,height:h} = room
  const sideLabels = {
    bank:['Обмен валют','Кредиты'], pharmacy:['Витамины','Уход'], grocery:['Хлеб и выпечка','Молоко и сыр'],
    clothes:['Новая коллекция','Примерочная'], bridal:['Вместе','Свадебная коллекция'], mall:['Кинозал','Фуд-корт'],
    cafe:['Домашняя кухня','Кофе с собой'], bakery:['Свежая выпечка','К столу'], station:['Прибытие','Отправление'],
    parcel:['Получение','Возврат'], gallery:['Республика Марий Эл','Искусство края'], gym:['Тренировки','Абонементы'],
    police:['Дежурный','Информация'], education:['Расписание','Информация'], medical:['Запись','Приём пациентов'],
    garage:['Приёмка','Сервис'], hotel:['Регистрация','Свободные номера'],
  }[shop.category]
  if (!sideLabels) return
  const y=Math.min(h-.65,2.52)
  for(const s of [-1,1]) {
    const x=s*(w/2-.178)
    const z=d*.19
    const width=Math.min(3.35,d*.37)
    k.box(accent,x,y,z,.095,.64,width)
    sign(room,x-s*.056,y,z,width-.08,.6,-s*Math.PI/2,accent,sideLabels[s===1?1:0])
  }
}

export function furnish(room) {
  const {width:w,depth:d,shop,kit:k,block,zCounter} = room
  const cafe = shop.category==='cafe'||shop.category==='bar'
  const mall = shop.category==='mall'
  room.labels = 0
  if(mall) mallAtrium(room)
  posters(room)
  besideDesk(room)
  fittings(room)
  const aisle = Math.max(1.02,Math.min(mall?3.5:2.1,w*.133))
  const span = w/2-aisle-.19
  const cols = Math.max(1,Math.min(3,Math.floor(span/(mall?6:3.58))))
  const low = zCounter + (cafe?1.63:1.55)
  const high = d/2 - (cafe?1.75:1.56)
  const rows = Math.max(1,Math.min(cols===3?4:6,Math.round((high-low)/(cafe?3.18:3.58))+1))
  const bay = span/cols
  const width = Math.min(mall?5.8:3.42,bay*(cols===1?.93:.79),cols>1?bay-1:Infinity)
  const depth = cafe?2.12:mall?1.38:['gym','education','office','government','police'].includes(shop.category)?1.67:1.12
  let i=0
  for(let row=0;row<rows;row++){
    for(let col=0;col<cols;col++){
      const z=rows===1?(low+high)*.5:low+row*(high-low)/(rows-1)
      for (const s of [-1,1]) {
        const x=s*(aisle+bay*(col+.5))
        // A clear central aisle always connects the entrance to the main desk.
        const planters = w>8 && d>10 && row===rows-1 && col===0 && (mall || room.wood || shop.category==='bank')
        if (planters) {
          decor(room,x,z,i)
          block(x,z,.81,.81)
        } else {
          const footprint = cafe?1.04:width
          k.box(room.wood?0x9e7756:0x9e9a92,x,.005,z,footprint+.07,.01,depth+.07)
          fixture(room,x,z,width,i++)
          block(x,z,footprint,depth)
        }
      }
    }
  }
  if (shop.category==='bank' && w>7 && d>9) {
    for(const s of [-1,1]){
      const x=s*1.08
      const length = Math.min(d-6,5.4)
      for(let j=0;j<=2;j++){
        const z=zCounter+1.6+j*length*.5
        k.rod(0x333b43,x,.52,z,.065,1.02,.065)
        k.rod(0x333b43,x,.033,z,.36,.065,.36)
        k.ball(0xb39b64,x,1.07,z,.132,.132,.132)
      }
      k.box(room.accent,x,.958,zCounter+1.6+length*.5,.035,.092,length)
      block(x,zCounter+1.6+length*.5,.32,length+.32)
    }
  }
}
