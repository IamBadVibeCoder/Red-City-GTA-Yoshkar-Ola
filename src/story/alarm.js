import {recording} from './lines.js'

// For shop staff and witnesses, index 0 and 1 match the clerk/visitor gender
// convention. Both guards are male and retain their voice across their calls.
const guard=['Охранник','Охранник']
const roles=[
  ['warn',guard,'Охрана! Что здесь происходит?','Стойте! Отойдите от кассы!'],
  ['halt',guard,'Опустите оружие!','Оружие на пол! Сейчас же!'],
  ['hit',guard,'Я ранен! Нужна помощь!','Пришлите подмогу, скорее!'],
  ['escape',guard,'Он выбежал на улицу!','Всем постам, он ушёл!'],
  ['comply',['Продавец','Продавщица'],'Ладно, берите! Только тихо.','Вот, всё здесь. Не трогайте людей!'],
  ['freeze',['Кассир','Кассирша'],'Подождите, я… я не понял.','Секунду… руки трясутся.'],
  ['witness',['Посетитель','Посетительница'],'Алло! Здесь ограбление!','Я его запомнила!'],
  ['pawn',['Оценщик','Оценщица'],'Люди за этими вещами вернутся!','Да это же чужие кольца!'],
  ['jewel',['Консультант','Консультант'],'Там стекло! Отойдите все!','Пожалуйста, не бейте витрины!'],
  ['bank',['Сотрудник банка','Сотрудница банка'],'В зале клиенты! Осторожно!','Спокойно, я всё отдам.'],
]

const groups=new Map(roles.map(([event,names,...texts])=>[event,texts.map((text,i)=>({
  ...recording('alarm-'+event+'-'+i,names[i],text),
  gender:names!==guard&&i===1?'f':'m',event,
}))]))
export const alarmLines=[...groups.values()].flat()

export function alarmLine(event,index){
  const pool=groups.get(event)
  if(!pool)return null
  const i=Number.isSafeInteger(index)?index:Math.floor(Math.random()*pool.length)
  return pool[(i%pool.length+pool.length)%pool.length]
}
