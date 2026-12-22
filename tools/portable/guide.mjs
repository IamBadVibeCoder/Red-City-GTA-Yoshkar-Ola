// Run from the project root after preparing the screenshots in docs/.
import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {strict as assert} from 'node:assert'

const site='https://redcity12.pw/'
const scenes=[
  ['Водила 12','Йошкар-Ола   /   Осень 2026','release/shore.png','Набережная Брюгге после дождя',[
    ['Ночная смена','Таксист Даня приезжает на бульвар Ураева. У пятого дома лежат человек и четыре телефона. Один из них звонит. «Ты водила?»'],
    ['Первый звонок','Выберите «Начать сюжет». Подойдите к телефонам, коснитесь «Ответить» или нажмите E. Выберите реплику. Дальше маршрут покажет радар.'],
    ['После вступления','Зацепки ищите в телефоне. В приложении «Задания» можно перейти к истории «Горько!» или свободной игре, когда герой в безопасности.']
  ]],
  ['За рулём','Управление   /   Движение','release/public-reverse.jpg','Автодром. Отдельные кнопки газа, тормоза и R',[
    ['На телефоне','Поверните экран горизонтально. Наберите скорость, зажмите тормоз до полной остановки. Отпустите тормоз. Чтобы поехать назад, удерживайте R.'],
    ['Если кнопки R нет','В настройках включите «Задний ход отдельно». Это пригодится тем, кто раньше менял расположение кнопок вручную.'],
    ['На компьютере','W — газ, S — тормоз, A и D — поворот, пробел — ручник. Для отдельной передачи включите «Задний ход на R». Вид из салона открывается клавишей V.']
  ]],
  ['Поездка по городу','Общественный транспорт   /   20 номеров','release/plan.jpg','На Тельмана можно доехать без пересадки на 17К',[
    ['Проложите маршрут','Откройте карту, найдите нужное место и сравните варианты. У одного номера бывают разные направления. Обратите внимание на конечную остановку.'],
    ['У двери','Дождитесь открытия дверей. Для поездки пассажиром нажмите кнопку с ценой или E. Билет стоит 40 игровых рублей. При пересадке нужен новый билет.'],
    ['В салоне','Откройте телефон, посмотрите ленту или задания. Следите за остановками и запросите выход заранее. Поздно вечером на линии остаётся меньше машин.']
  ]],
  ['Пешком по городу','Свободная игра   /   Три места','release/pickup.jpg','Пункт выдачи Wildberries на улице Лебедева, 29',[
    ['Бульвар Ураева, 4','Найдите дом на карте. Попробуйте проехать через арку во двор, а затем обойти квартал от первого лица. Для смены камеры нажмите V или значок глаза.'],
    ['Улица Лебедева, 29','Если у двери несколько заведений, выберите нужное. У пункта выдачи свои окна, посылки и стойка. Перед поездкой проверьте часы работы.'],
    ['Улица Ползунова, 25А','Загляните в Wow Land. Пройдите по светящимся клеткам. В «Народной столовой» можно сделать заказ и дождаться его за столиком.']
  ]],
  ['Под рукой','Управление   /   Персонаж','release/begin.jpg','Бульвар Ураева. Начало первой смены',[
    ['Движение и действия','WASD и мышь или левый джойстик и палец справа. E — действие, F — сесть или выйти. Значок кулака отвечает за удар, щит — за блок.'],
    ['Телефон и вещи','T — телефон, M — карта, J — задания, P — фото. Для инвентаря нажмите I или значок рюкзака. Удерживайте его для быстрого выбора.'],
    ['Экран и качество','Пауза — Esc. Полный экран — Alt + Enter или значок со стрелками, если браузер его поддерживает. Для слабого устройства начните с профиля «Экономно».']
  ]],
  ['Вызвать такси','Такси 12   /   Заказ','update23/quote.jpg','Путь по дорогам и цена до вызова машины',[
    ['Укажите адрес','Выйдите на улицу пешком. В телефоне нажмите «Вызвать такси», затем «Выбрать на карте». Найдите нужный вход и нажмите «Ехать сюда».'],
    ['Сколько стоит','К 85 ₽ прибавьте по 32 ₽ за километр пути. Итог округляется вверх до 5 ₽. Например, три километра обойдутся в 185 ₽.'],
    ['Где ждать','Ищите жёлтый «Спутник» у дороги. Деньги спишутся при посадке. До этого можно бесплатно отменить вызов.']
  ]],
  ['В салоне','Такси 12   /   Поездка','update23/inside.jpg','Вид с пассажирского места в такси',[
    ['Посмотрите в окно','Включите камеру от первого лица кнопкой смены вида или клавишей V. Она работает и в автобусе, и в троллейбусе.'],
    ['Если торопитесь','Коснитесь «Пропустить» или нажмите E. Подтвердите доплату 90 ₽. Чтобы выйти по пути, нажмите F или «Остановить».'],
    ['Перерыв в пути','Можно открыть телефон и выбрать следующее задание. При загрузке сохранённой поездки оплачивать её второй раз не придётся.']
  ]],
  ['По полям','У Яшкова   /   Испытание','tyres/field-retro.jpg','«Жар-птица 03» на сухом поле после 20 секунд разгона',[
    ['Попробуйте на седане','Сбавьте скорость перед съездом с асфальта. На траве колёса легче срываются в скольжение, особенно в поворотах.'],
    ['Смените автомобиль','За 20 секунд на одном участке седан набрал 34 км/ч, а «Север 4×4» разогнался до 70 км/ч. На грунтовке результат будет другим.'],
    ['Дождитесь дождя','В мокром поле седан за то же время набрал 24 км/ч. Оставляйте больше места для торможения и плавно поворачивайте руль.']
  ]],
  ['Уличный конфликт','Набережная Брюгге   /   Горожане','update23/block.jpg','Удерживайте щит, чтобы прикрыться от встречного удара',[
    ['У каждого свой характер','Один прохожий бросится бежать и позовёт на помощь. Другой защитится и ударит в ответ. Ранения и оружие меняют реакцию.'],
    ['На дороге','После столкновения водитель может посигналить, попытаться уехать или остановиться и выйти для выяснения отношений.'],
    ['При угоне','Разозлённый хозяин может подойти к водительской двери. Если вы резко тронетесь, он отступит. Свидетели могут позвонить в полицию.']
  ]],
  ['Как продолжить','Сохранения   /   Версия 23','update23/history.jpg','В паузе откройте «Загрузить игру»',[
    ['Автосохранение','Откройте прежнюю ссылку в том же браузере и профиле. У каждой истории и свободной игры своя запись. В паузе можно сохранить ещё одну точку.'],
    ['Вернуться к старой точке','Выберите «Загрузить игру» и проверьте дату, место и деньги. Вариант «До версии 23» доступен, если хватило места для копии.'],
    ['Где хранится прогресс','Не очищайте данные сайта. Локальная копия на компьютере и сайт хранят разные сохранения. Между устройствами записи автоматически не переносятся.']
  ]]
]
const pageMarkup=scenes.map(([title,tag,file,caption,items],i)=>{
  const src='data:image/'+(file.endsWith('.png')?'png':'jpeg')+';base64,'+readFileSync('docs/'+file).toString('base64')
  return '<section><header><b>RED CITY</b> КОРОЛИ УЛИЦ <span>'+String(i+1).padStart(2,'0')+' / '+scenes.length+'</span></header><aside>'+tag+'</aside><h1>'+title+'</h1><figure><img src="'+src+'"><figcaption>'+caption+'</figcaption></figure>'+
    items.map(([name,desc])=>'<article><h2>'+name+'</h2>'+desc+'</article>').join('')+
    '<footer><a href="'+site+'">Открыть игру ↗</a><span>БЕЗ РЕГИСТРАЦИИ</span></footer></section>'
}).join('')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
  const page=await browser.newPage({viewport:{width:640,height:1060}})
  await page.setContent(`<!doctype html><html lang="ru"><meta charset="utf-8"><title>Red City — короли улиц. Путеводитель</title><style>
  @page{size:640px 1060px;margin:0}*{box-sizing:border-box}body{margin:0;color:#242225;background:#f7f3eb;font:19px/1.38 "DejaVu Sans",sans-serif}section{width:640px;height:1060px;padding:35px 36px;position:relative;break-after:page}section:last-child{break-after:auto}
  header,footer{display:flex;align-items:center;font-size:14px;letter-spacing:1.6px}header b{font-size:23px;margin-right:13px;font-weight:bold;color:#a52a21;letter-spacing:-.7px}span{margin-left:auto;font-size:14px}
  aside{border-top:1px solid #b5aaa2;padding-top:22px;margin-top:12px;font-size:15px;text-transform:uppercase;letter-spacing:1.8px;color:#8f2e21}h1{font-size:44px;line-height:1.16;margin:5px 0 18px;letter-spacing:-1.6px}
  figure{margin:0}img{display:block;width:100%;height:288px;object-fit:contain;background:#17171b}figcaption{font-size:14px;margin-top:6px;color:#625b55}article{margin-top:19px}h2{font-size:21px;margin:0 0 3px;color:#8f2e21;letter-spacing:-.35px}
  footer{position:absolute;bottom:32px;left:36px;right:36px;border-top:1px solid #b5aaa2;padding-top:17px}a{background:#a52a21;color:white;font-size:18px;text-decoration:none;padding:11px 22px;letter-spacing:0;font-weight:bold}</style>${pageMarkup}</html>`)
  await page.evaluate(()=>Promise.all(Array.from(document.images,img=>img.decode())))
  const gaps=await page.locator('section').evaluateAll(nodes=>nodes.map(el=>el.querySelector('footer').getBoundingClientRect().top-el.querySelector('article:last-of-type').getBoundingClientRect().bottom))
  console.log('Footer clearance',gaps)
  if(process.env.PREVIEW)await page.locator('section').nth(1).screenshot({path:process.env.PREVIEW})
  assert(gaps.every(n=>n>6))
  const pdf=await page.pdf({path:resolve(process.argv[2]||'red-city-guide.pdf'),preferCSSPageSize:true,printBackground:true})
  const bytes=pdf.toString('latin1')
  assert.equal(bytes.match(/\/Type\s*\/Page\b/g)?.length,scenes.length)
  assert(bytes.includes(site))
  console.log('Validated '+scenes.length+' pages with a link to the game',pdf.length)
}finally{await browser.close()}
