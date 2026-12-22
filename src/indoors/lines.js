import { recording } from '../story/lines.js'

// Record both timbres for a line. Each visit uses one clerk consistently,
// including their everyday remarks, the transaction and an alarm reaction.
const dialogue = {
  hi: [
    'Здравствуйте! Я за стойкой, если что.',
    'Добрый день! Чем могу помочь?',
    'Здравствуйте! Осторожно, пол мокрый.',
  ],
  evening: ['Добрый вечер! Проходите.', 'Добрый вечер! Ещё работаем.'],
  bye: ['Спасибо, хорошего дня!', 'Готово. Всего доброго!', 'До свидания, заходите ещё!'],
  food: ['Заберите чек, пожалуйста.', 'Пакет нужен?', 'Хорошего дня, заходите ещё!'],
  lunch: ['Приятного аппетита!', 'Ваш заказ готов, приятного аппетита!'],
  grocery: ['Свежий хлеб у нас слева.', 'Корзинку возьмите, так удобнее.'],
  cafe: ['Куртку можно оставить у входа.', 'Можно заказывать, мы открыты.'],
  bank: ['Банкоматы в зале. За остальным ко мне.', 'Здравствуйте. Подойдите к окну.'],
  medical: ['Здравствуйте. Вы по записи?', 'Покажите документы, пожалуйста.'],
  mall: ['Вам подсказать, где какой отдел?', 'По всем вопросам на стойку информации.'],
  all: ['Только не стреляй!', 'Ладно! Забирайте всё!', 'Не надо! Я сейчас открою!'],
  alarm: ['Охрана! Сюда!', 'У него оружие!', 'Тревога! Вызывайте полицию!'],
  guest: ['Извините, можно пройти?', 'Ой, простите.'],
  queue: ['Вы последний?', 'А я за вами, хорошо?'],
  receipt: ['А скидка сегодня ещё действует?', 'Мне без пакета, пожалуйста.'],
  waiting: ['Свободно здесь?', 'У вас который час?'],
  table: ['А можно чай в стаканчике?', 'Подождите, я ещё выбираю.'],
  trail: ['Мне сказали на первый этаж.', 'А где тут выход к остановке?'],
}

export const indoorLines=[]
const lines={}
for(const [key,words] of Object.entries(dialogue)){
  lines[key]=[0,1].map(female=>words.map((text,i)=>{
    const speaker=female?'Женщина':'Мужчина'
    const line=recording('indoor-'+key+'-'+(female?'f':'m')+i,speaker,text)
    indoorLines.push(line)
    return line
  }))
}

export function phrase(key,n,number=0){
  const pool=lines[key][n.variant%2]
  const line=pool[number%pool.length]
  return {...line,role:n.clerkName||'Посетитель'+(n.variant%2?'ница':'')}
}
