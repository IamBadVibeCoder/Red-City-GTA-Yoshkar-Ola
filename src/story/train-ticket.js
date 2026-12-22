import {recording} from './lines.js'

const script={
  kuyar:[
    'В Куяре на вокзале круглое окно. Я в детстве думала, это иллюминатор.',
    'И куда плыли?',
    'К бабушке на блины. А капитаном у нас был дед.',
  ],
  aksamatovo:[
    'Мой дед в Аксаматово с гармошкой ездил. Играть не умел.',
    'А брал зачем?',
    'Одно место деду. Второе гармошке. А посерединке я.',
  ],
  album:[
    'Это вы Кате альбом вернули?',
    'Меня что, по громкой связи объявили?',
    'Хуже. Она вас нарисовала.',
  ],
  photo:[
    'У Кати на выставке поезд ваш?',
    'Снимок мой. А поезд я пока не покупал.',
    'Я там в окошке сижу. Хоть на фотографии отдохнула.',
  ],
  stamp:[
    'А вы билет не выбрасывайте. Я ставлю печати в Куяре и Аксаматово.',
  ],
  thanks:[
    'Обе печати на месте. А теперь переверните билет!',
  ],
}

// Timing is measured from the local streams, including their MP3 frame padding.
const span={
  kuyar:[4608,984,3096],aksamatovo:[3552,960,4032],
  album:[1560,1872,1872],photo:[1776,2448,3216],
  stamp:[4584],thanks:[3240],
}
export const ticketTalk=Object.fromEntries(Object.entries(script).map(([key,texts])=>[
  key,texts.map((text,i)=>{
    const line=recording('ticket-'+key+'-'+i,i===1?'Даня':'Проводница',text)
    line.voice='voices/ticket/'+line.voice.slice(7)
    line.chat=key
    line.duration=span[key][i]/1000
    return line
  }),
]))
export const ticketLines=Object.values(ticketTalk).flat()
