import {recording} from './lines.js'

const commands={
  right:'Поверните направо.',
  left:'Поверните налево.',
  right100:'Через сто метров поверните направо.',
  left100:'Через сто метров поверните налево.',
  right50:'Через пятьдесят метров поверните направо.',
  left50:'Через пятьдесят метров поверните налево.',
  rightSlight:'Держитесь правее.',
  leftSlight:'Держитесь левее.',
  around:'Впереди разворот.',
  arrival:'Вы почти на месте.'
}

export const directions=Object.fromEntries(Object.entries(commands).map(([key,text])=>
  [key,recording('nav-'+key,'Навигатор',text)]))
