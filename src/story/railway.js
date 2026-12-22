import {recording} from './lines.js'

const names=['Девяносто второй километр','Куяр','Йошкар-Ола','Интеграл','Аксаматово','Нолька','Лесная']
const voice=Object.create(null)
// MP3 lengths, in milliseconds, including the final frame padding.
const span={
  alert:2856,'coming-east':4680,'coming-short':2808,'coming-west':2856,coming:3120,
  ticket:2328,tour:3408,turn:2928,protest:2088,
  next:[3432,2112,2832,2304,2616,2280,2016],stop:[4248,2328,2808,2328,2784,2376,3552],
}
function add(id,text,speaker='Громкая связь'){
  const line=recording('rail-'+id,speaker,text)
  line.voice='voices/train/'+line.voice.slice(7)
  line.remote=speaker==='Громкая связь'
  line.duration=(span[id]??span[id.split('-')[0]][Number(id.at(-1))])/1000
  voice[id]=line
}
for(const [i,name] of names.entries()){
  add('next-'+i,'Следующая остановка — '+name+'.')
  const last=i===0||i===names.length-1
  add('stop-'+i,name+(last?'. Конечная. Не забывайте свои вещи.':'. Выход на платформу.'))
}
add('coming-short','К первой платформе прибывает прогулочный поезд.')
add('coming-east','Ко второй платформе прибывает поезд до остановки Девяносто второй километр.')
add('coming-west','Ко второй платформе прибывает поезд до Лесной.')
add('coming','Прибывает поезд. Отойдите от края платформы.')
add('turn','Возвращаемся в Йошкар-Олу на первую платформу.')
add('tour','Смотрите в окно слева. Там наш вокзал, как на открытке.','Проводница')
add('ticket','Ваш билетик? Спасибо, проходите.','Проводница')
add('alert','В кабине посторонний! Вызовите полицию!','Машинист')
add('protest','Вы куда? Мы ещё не приехали!','Проводница')

export const railLines=Object.values(voice)
export const railLine=id=>voice[id]||null
